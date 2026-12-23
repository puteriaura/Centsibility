import bcrypt from "npm:bcryptjs@3.0.3";
import { INVALID_ACCESS_CODE, isCodeUsable } from "../_shared/access-code.ts";
import { validChildBirthday } from "../_shared/final-check-input.ts";
import { issueKidSession } from "../_shared/kid-session.ts";
import { hashKey } from "../_shared/rate-limit.ts";
import { isValidNewUsername, normalizeUsername } from "../_shared/username.ts";
import { checkKidLoginPin } from "./pin.ts";

export type AuthHandlerResult<T = Record<string, unknown>> =
  | { ok: true; data: T }
  | { ok: false; status: number; error: string; detail?: unknown };

async function clearLoginUsernameLimit(admin: any, username: string | null) {
  if (!username || typeof admin?.from !== "function") return;
  try {
    await admin
      .from("rate_limits")
      .delete()
      .eq("bucket", "login-username")
      .eq("key", await hashKey(username));
  } catch {
    // Best-effort clear of prior pre-auth login-username rate-limit hits.
  }
}

export async function loginKid(
  admin: any,
  req: Request,
  params: Record<string, unknown>,
  requestId: string,
): Promise<AuthHandlerResult<{ kidId: string; name: string; username: string | null; code: string }>> {
  const username = typeof params.username === "string"
    ? normalizeUsername(params.username).replace(/^@+/, "")
    : "";
  const pin = typeof params.pin === "string" ? params.pin.trim() : "";
  if (!username || !pin) return { ok: false, status: 400, error: "Missing username or PIN" };
  if (pin.length < 6 || !/^\d{6}$/.test(pin)) {
    return {
      ok: false,
      status: 400,
      error: "PINs are now 6 digits. Ask your parent to tap Reset PIN for a new access code.",
    };
  }

  const { data: kid, error: kidErr } = await admin
    .from("kids")
    .select("*")
    .eq("username", username)
    .maybeSingle();
  if (kidErr) return { ok: false, status: 500, error: `DB error: ${kidErr.message}` };
  if (!kid) return { ok: false, status: 400, error: "Invalid username or PIN" };

  if (!kid.hashed_pin) {
    return {
      ok: false,
      status: 400,
      error: "Account setup incomplete. Please enter your one-time access code to set your 6-digit PIN.",
    };
  }

  const pinCheck = await checkKidLoginPin(admin, req, kid, pin, params.deviceId);
  if (!pinCheck.ok) {
    return {
      ok: false,
      status: pinCheck.status || 400,
      error: pinCheck.error || "Invalid username or PIN",
    };
  }

  const sessionToken = await issueKidSession(admin, kid.id, kid.hashed_pin);
  console.log(`[kid-finance][${requestId}] handleLogin success kid id=${kid.id}`);
  return {
    ok: true,
    data: {
      kidId: kid.id,
      name: kid.comfort_name || kid.name,
      username: typeof kid.username === "string" && kid.username.trim()
        ? normalizeUsername(kid.username)
        : null,
      code: sessionToken,
    },
  };
}

export async function verifyKidAccessCode(
  admin: any,
  params: Record<string, unknown>,
  requestId: string,
): Promise<AuthHandlerResult<{
  ok: true;
  kidId: string;
  username: string | null;
  needsUsername: boolean;
  name: string;
  needsBirthday: boolean;
}>> {
  const loginCode = typeof params.loginCode === "string" ? params.loginCode.trim().toUpperCase() : "";
  if (!loginCode) return { ok: false, status: 400, error: "Missing access code" };

  const { data: kid, error: kidErr } = await admin
    .from("kids")
    .select("id, name, comfort_name, username, hashed_pin, login_code, login_code_expires_at, birth_date, birth_year")
    .eq("login_code", loginCode)
    .maybeSingle();
  if (kidErr) return { ok: false, status: 500, error: `DB error: ${kidErr.message}` };
  if (!kid || !isCodeUsable(kid)) return { ok: false, status: 400, error: INVALID_ACCESS_CODE };

  const normalizedUsername = typeof kid.username === "string" && kid.username.trim()
    ? normalizeUsername(kid.username)
    : null;

  console.log(`[kid-finance][${requestId}] handleVerifyAccessCode success kidId=${kid.id}`);
  return {
    ok: true,
    data: {
      ok: true,
      kidId: kid.id,
      username: normalizedUsername,
      needsUsername: !normalizedUsername,
      name: kid.comfort_name || kid.name,
      needsBirthday: !kid.birth_date && !kid.birth_year,
    },
  };
}

export async function setKidInitialPin(
  admin: any,
  params: Record<string, unknown>,
  requestId: string,
): Promise<AuthHandlerResult<{
  ok: true;
  kidId: string;
  name: string;
  username: string | null;
  code: string;
}>> {
  const loginCode = typeof params.loginCode === "string" ? params.loginCode.trim().toUpperCase() : "";
  const pin = typeof params.pin === "string" ? params.pin.trim() : "";
  const comfortNameRaw = typeof params.comfortName === "string" ? params.comfortName.trim() : undefined;
  const birthDateRaw = typeof params.birthDate === "string" ? params.birthDate.trim() : undefined;

  if (!loginCode || !pin) return { ok: false, status: 400, error: "Missing access code or PIN" };
  if (pin.length < 6 || !/^\d{6}$/.test(pin)) {
    return { ok: false, status: 400, error: "PIN must be exactly 6 digits" };
  }

  let comfortName: string | null = null;
  if (comfortNameRaw !== undefined && comfortNameRaw !== "") {
    if (comfortNameRaw.length < 1 || comfortNameRaw.length > 30 || !/^[A-Za-z0-9 '\-]+$/.test(comfortNameRaw)) {
      return {
        ok: false,
        status: 400,
        error: "Comfort name must be 1-30 characters (letters, digits, spaces, ' and - only)",
      };
    }
    comfortName = comfortNameRaw;
  }

  let birthDate: string | null = null;
  let birthYear: number | null = null;
  if (birthDateRaw) {
    if (!validChildBirthday(birthDateRaw)) {
      return { ok: false, status: 400, error: "Enter a valid birthday for ages 6 to 17." };
    }
    birthDate = birthDateRaw;
    birthYear = Number(birthDateRaw.slice(0, 4));
  }

  const { data: kid, error: kidErr } = await admin
    .from("kids")
    .select("id, name, username, hashed_pin, login_code, login_code_expires_at, birth_date, birth_year")
    .eq("login_code", loginCode)
    .maybeSingle();
  if (kidErr) return { ok: false, status: 500, error: `DB error: ${kidErr.message}` };
  if (!kid || !isCodeUsable(kid)) return { ok: false, status: 400, error: INVALID_ACCESS_CODE };

  const existingUsername = typeof kid.username === "string" && kid.username.trim()
    ? normalizeUsername(kid.username)
    : null;
  let finalUsername = existingUsername;
  const updateData: Record<string, unknown> = {};

  if (!existingUsername) {
    const candidate = typeof params.username === "string"
      ? normalizeUsername(params.username).replace(/^@+/, "")
      : "";
    if (!isValidNewUsername(candidate)) {
      return {
        ok: false,
        status: 400,
        error: "Username must be 3-24 lowercase letters, numbers, dots, underscores or hyphens.",
      };
    }
    const { data: existing, error: existingErr } = await admin
      .from("kids")
      .select("id")
      .eq("username", candidate)
      .neq("id", kid.id)
      .maybeSingle();
    if (existingErr) return { ok: false, status: 503, error: "Username check unavailable" };
    if (existing) return { ok: false, status: 400, error: "Username already taken" };
    finalUsername = candidate;
    updateData.username = candidate;
  } else if (kid.username !== existingUsername) {
    updateData.username = existingUsername;
  }

  let hashedPin: string;
  try {
    hashedPin = await bcrypt.hash(pin, 10);
  } catch (e) {
    return { ok: false, status: 500, error: "Failed to hash PIN", detail: e };
  }

  updateData.hashed_pin = hashedPin;
  updateData.login_code = null;
  updateData.login_code_expires_at = null;
  updateData.failed_login_attempts = 0;
  updateData.locked_until = null;

  if (comfortName) {
    updateData.comfort_name = comfortName;
  }
  if (birthDate && !kid.birth_date && !kid.birth_year) {
    updateData.birth_date = birthDate;
    updateData.birth_year = birthYear;
  }

  const { data: updatedRows, error: updateErr } = await admin
    .from("kids")
    .update(updateData)
    .eq("id", kid.id)
    .is("hashed_pin", null)
    .eq("login_code", loginCode)
    .gt("login_code_expires_at", new Date().toISOString())
    .select("id, name, comfort_name, username");

  if (updateErr) {
    if (updateErr.code === "23505") {
      return { ok: false, status: 400, error: "Username already taken" };
    }
    return { ok: false, status: 500, error: `DB error: ${updateErr.message}` };
  }
  if (!updatedRows || updatedRows.length === 0) {
    return { ok: false, status: 400, error: INVALID_ACCESS_CODE };
  }

  const updatedKid = updatedRows[0];
  await clearLoginUsernameLimit(admin, finalUsername);

  const sessionToken = await issueKidSession(admin, kid.id, hashedPin);
  console.log(`[kid-finance][${requestId}] handleSetInitialPin success kidId=${kid.id}`);
  return {
    ok: true,
    data: {
      ok: true,
      kidId: kid.id,
      name: updatedKid.comfort_name || updatedKid.name,
      username: typeof updatedKid.username === "string" && updatedKid.username.trim()
        ? normalizeUsername(updatedKid.username)
        : finalUsername,
      code: sessionToken,
    },
  };
}
