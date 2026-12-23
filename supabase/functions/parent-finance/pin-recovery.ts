import { encodeHex } from "https://deno.land/std@0.208.0/encoding/hex.ts";
import { constantTimeEqual } from "../_shared/constant-time.ts";
import { hit } from "../_shared/rate-limit.ts";
import { sha256 } from "./pin-gate.ts";
import { hashPin, isValidPinFormat } from "./pin.ts";

// Match the untyped Supabase fluent-query boundary used by the existing server helpers.
type Admin = {
  from(table: string): any;
  rpc(fn: string, args: Record<string, unknown>): any;
};

export type VerifiedAuthUser = {
  id: string;
  last_sign_in_at?: string | null;
};

export type RecoveryClaim = {
  v: 1;
  nonce: string;
  parentId: string;
  oldSessionId: string;
  startedAt: number;
  expiresAt: number;
};

export type PinRecoveryResult<T = Record<string, unknown>> =
  | { ok: true; data: T }
  | { ok: false; status: number; error: string };

const RECOVERY_TTL_MS = 10 * 60 * 1000;
const FRESH_AUTH_CLOCK_SKEW_MS = 5 * 1000;
const RECOVERY_USED_BUCKET = "parent-pin-recovery-used";
const RECOVERY_USED_WINDOW_SECONDS = 86400; // 24h >> 10m claim TTL

function randomHex(bytes: number): string {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return encodeHex(arr);
}

function base64UrlEncode(input: string): string {
  return btoa(input).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlDecode(input: string): string | null {
  try {
    const padded = input.replace(/-/g, "+").replace(/_/g, "/");
    const padLen = (4 - (padded.length % 4)) % 4;
    return atob(padded + "=".repeat(padLen));
  } catch {
    return null;
  }
}

async function hmacSha256Hex(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message));
  return encodeHex(new Uint8Array(sig));
}

function extractJwt(authHeader: string | null | undefined): string {
  if (!authHeader) return "";
  return authHeader.replace(/^Bearer\s+/i, "").trim();
}

function decodeJwtPayload(authHeader: string | null | undefined): Record<string, unknown> | null {
  const token = extractJwt(authHeader);
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const decoded = base64UrlDecode(parts[1]);
  if (!decoded) return null;
  try {
    const parsed = JSON.parse(decoded);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

async function extractSessionId(authHeader: string | null | undefined): Promise<string> {
  const payload = decodeJwtPayload(authHeader);
  if (payload && typeof payload.session_id === "string" && payload.session_id.trim()) {
    return await sha256(`sid:${payload.session_id.trim()}`);
  }
  const jwt = extractJwt(authHeader);
  return await sha256(`jwt:${jwt}`);
}

function extractAuthTimeMs(user: VerifiedAuthUser, authHeader: string | null | undefined): number | null {
  let maxMs: number | null = null;
  if (typeof user.last_sign_in_at === "string" && user.last_sign_in_at.trim()) {
    const parsed = Date.parse(user.last_sign_in_at);
    if (Number.isFinite(parsed)) {
      maxMs = maxMs === null ? parsed : Math.max(maxMs, parsed);
    }
  }
  const payload = decodeJwtPayload(authHeader);
  if (payload && Array.isArray(payload.amr)) {
    for (const entry of payload.amr) {
      if (entry && typeof entry === "object" && typeof (entry as { timestamp?: unknown }).timestamp === "number") {
        const tsMs = (entry as { timestamp: number }).timestamp * 1000;
        if (Number.isFinite(tsMs)) {
          maxMs = maxMs === null ? tsMs : Math.max(maxMs, tsMs);
        }
      }
    }
  }
  return maxMs;
}

export async function signRecoveryClaim(claim: RecoveryClaim, secret: string): Promise<string> {
  const body = base64UrlEncode(JSON.stringify(claim));
  const sig = await hmacSha256Hex(secret, `pin-recovery:${body}`);
  return `${body}.${sig}`;
}

export async function verifyRecoveryToken(token: unknown, secret: string): Promise<RecoveryClaim | null> {
  if (typeof token !== "string" || !token.includes(".")) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [body, providedSig] = parts;
  if (!body || !providedSig || !/^[0-9a-f]{64}$/.test(providedSig)) return null;

  const expectedSig = await hmacSha256Hex(secret, `pin-recovery:${body}`);
  if (!constantTimeEqual(providedSig, expectedSig)) return null;

  const decoded = base64UrlDecode(body);
  if (!decoded) return null;
  try {
    const parsed = JSON.parse(decoded) as Partial<RecoveryClaim>;
    if (
      parsed.v !== 1 ||
      typeof parsed.nonce !== "string" ||
      parsed.nonce.length < 16 ||
      typeof parsed.parentId !== "string" ||
      !parsed.parentId ||
      typeof parsed.oldSessionId !== "string" ||
      !parsed.oldSessionId ||
      typeof parsed.startedAt !== "number" ||
      typeof parsed.expiresAt !== "number"
    ) {
      return null;
    }
    return parsed as RecoveryClaim;
  } catch {
    return null;
  }
}

export async function validateRecoveryClaim(
  user: VerifiedAuthUser,
  authHeader: string | null | undefined,
  recoveryToken: unknown,
  secret: string,
  now = Date.now(),
): Promise<PinRecoveryResult<RecoveryClaim>> {
  const claim = await verifyRecoveryToken(recoveryToken, secret);
  if (!claim) {
    return {
      ok: false,
      status: 403,
      error: "Invalid recovery request. Please tap Forgot PIN and sign in with Google again.",
    };
  }
  if (claim.parentId !== user.id) {
    return {
      ok: false,
      status: 403,
      error: "Signed in with a different account. Please sign in with the same parent account.",
    };
  }
  if (now > claim.expiresAt) {
    return {
      ok: false,
      status: 403,
      error: "Recovery session expired. Please tap Forgot PIN and sign in with Google again.",
    };
  }

  const newSessionId = await extractSessionId(authHeader);
  if (newSessionId === claim.oldSessionId) {
    return {
      ok: false,
      status: 403,
      error: "Please sign out and sign in with Google again to reset your PIN.",
    };
  }

  const authTimeMs = extractAuthTimeMs(user, authHeader);
  if (
    authTimeMs === null ||
    authTimeMs < claim.startedAt - FRESH_AUTH_CLOCK_SKEW_MS ||
    now - authTimeMs > RECOVERY_TTL_MS
  ) {
    return {
      ok: false,
      status: 403,
      error: "Fresh Google sign-in required. Please tap Forgot PIN and sign in again.",
    };
  }

  return { ok: true, data: claim };
}

export async function startPinRecovery(
  admin: Admin,
  user: VerifiedAuthUser,
  authHeader: string | null | undefined,
  secret: string,
  now = Date.now(),
): Promise<PinRecoveryResult<{ ok: true; recoveryToken: string; expiresAt: string }>> {
  const parentId = user.id;
  const { data: existing, error: existErr } = await admin
    .from("commander_pins")
    .select("parent_id")
    .eq("parent_id", parentId)
    .maybeSingle();
  if (existErr) return { ok: false, status: 500, error: existErr.message };
  if (!existing) return { ok: false, status: 404, error: "No PIN set" };

  const startLimit = await hit(admin, "pin-recovery-start", parentId, 5, 3600);
  if (!startLimit.allowed) {
    return {
      ok: false,
      status: 429,
      error: "Too many PIN recovery requests. Please try again later.",
    };
  }

  const oldSessionId = await extractSessionId(authHeader);
  const claim: RecoveryClaim = {
    v: 1,
    nonce: randomHex(24),
    parentId,
    oldSessionId,
    startedAt: now,
    expiresAt: now + RECOVERY_TTL_MS,
  };
  const recoveryToken = await signRecoveryClaim(claim, secret);
  return {
    ok: true,
    data: {
      ok: true,
      recoveryToken,
      expiresAt: new Date(claim.expiresAt).toISOString(),
    },
  };
}

export async function checkPinRecovery(
  admin: Admin,
  user: VerifiedAuthUser,
  authHeader: string | null | undefined,
  params: { recoveryToken?: unknown },
  secret: string,
  now = Date.now(),
): Promise<{ valid: boolean; error?: string }> {
  const validated = await validateRecoveryClaim(user, authHeader, params.recoveryToken, secret, now);
  if (!validated.ok) {
    return { valid: false, error: validated.error };
  }

  const usedKey = await sha256(`${user.id}:${validated.data.nonce}`);
  const windowMs = Math.floor(now / (RECOVERY_USED_WINDOW_SECONDS * 1000)) * RECOVERY_USED_WINDOW_SECONDS * 1000;
  const { data: row } = await admin
    .from("rate_limits")
    .select("hits")
    .eq("bucket", RECOVERY_USED_BUCKET)
    .eq("key", usedKey)
    .eq("window_start", new Date(windowMs).toISOString())
    .maybeSingle();

  if (Number(row?.hits ?? 0) >= 1) {
    return {
      valid: false,
      error: "This recovery request was already used. Please tap Forgot PIN again.",
    };
  }

  return { valid: true };
}

export async function completePinRecovery(
  admin: Admin,
  user: VerifiedAuthUser,
  authHeader: string | null | undefined,
  params: { pin?: unknown; recoveryToken?: unknown; pin_hash?: unknown },
  secret: string,
  issuePinSessionFn: (admin: Admin, parentId: string) => Promise<{ pinSession: string; pinSessionExpiresAt: string }>,
  now = Date.now(),
): Promise<PinRecoveryResult<{ ok: true; pinSession: string; pinSessionExpiresAt: string }>> {
  if ("pin_hash" in params) {
    return { ok: false, status: 400, error: "Please refresh the app and try again" };
  }
  if (typeof params.pin !== "string" || !isValidPinFormat(params.pin)) {
    return { ok: false, status: 400, error: "Invalid PIN format" };
  }

  const validated = await validateRecoveryClaim(user, authHeader, params.recoveryToken, secret, now);
  if (!validated.ok) return validated;

  const parentId = user.id;
  const { data: existing, error: existErr } = await admin
    .from("commander_pins")
    .select("parent_id")
    .eq("parent_id", parentId)
    .maybeSingle();
  if (existErr) return { ok: false, status: 500, error: existErr.message };
  if (!existing) return { ok: false, status: 404, error: "No PIN set" };

  // Atomically consume the recovery claim nonce so it can never be replayed.
  const usedKey = await sha256(`${parentId}:${validated.data.nonce}`);
  const { data: consumeData, error: consumeErr } = await admin.rpc("rate_limit_hit", {
    p_bucket: RECOVERY_USED_BUCKET,
    p_key: usedKey,
    p_limit: 1,
    p_window_seconds: RECOVERY_USED_WINDOW_SECONDS,
  });
  if (consumeErr || !consumeData || typeof consumeData !== "object" || (consumeData as { allowed?: unknown }).allowed !== true) {
    return {
      ok: false,
      status: 403,
      error: "This recovery request was already used. Please tap Forgot PIN again.",
    };
  }

  const newHash = await hashPin(params.pin);
  const { error: succErr } = await admin.rpc("parent_pin_attempt_succeeded", {
    p_parent_id: parentId,
    p_new_hash: newHash,
  });
  if (succErr) return { ok: false, status: 500, error: succErr.message };

  await admin.rpc("parent_pin_sessions_clear", { p_parent_id: parentId });
  const session = await issuePinSessionFn(admin, parentId);
  return { ok: true, data: { ok: true, ...session } };
}
