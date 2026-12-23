import { normalizeTtsLang, normalizeTtsTone, synthesizeFishAudio } from "../_shared/fish-audio.ts";
import { PRIVACY_NOTICE_VERSION } from "../_shared/privacy-version.ts";
import { malaysiaDay, validChildBirthday, validChildName, validAvatar, validAmount, validHibahDate, HIBAH_FREQUENCIES } from "../_shared/final-check-input.ts";
import { normalizeUsername, isValidNewUsername } from "../_shared/username.ts";
import { revokeAllKidSessions } from "../_shared/kid-session.ts";
import { genCode } from "../_shared/access-code.ts";
import { actorLimit, pennyGlobalLimit } from "../_shared/rate-limit.ts";
import { enforceKidLimit } from "./kid-limit.ts";
import { logEvent } from "../_shared/log.ts";
import { familyPennyReply, getPennyKnownNames, minimizePennyQuestion, routePennyQuestion } from "../_shared/penny-minimization.ts";
import { filterPennyInput } from "../_shared/penny-safety.ts";
import { getVapidConfig, sendPushToSubscriptions } from "../_shared/web-push.ts";
// supabase/functions/parent-finance/index.ts
// Handles: all parent-initiated actions
// Runs server-side with access to the Service Role Key.

import { createClient } from "npm:@supabase/supabase-js@2.105.3";
import { encodeHex } from "https://deno.land/std@0.208.0/encoding/hex.ts";
import { isValidPinFormat, hashPin, verifyStoredPin } from "./pin.ts";
import { pinGateFailure, sha256 } from "./pin-gate.ts";
import { verifyKidOwnership, OwnershipError } from "./ownership.ts";
import { setMarketTracker } from "./market_tracker.ts";
import { getStatement, StatementError } from "./statement.ts";
import {
  buildPennyRequest,
  callPenny,
  PennyError,
  parentSystemPrompt,
  DEFAULT_PENNY_DAILY_LIMIT,
  MAX_MESSAGE_CHARS,
} from "../_shared/penny-ai.ts";
import {
  currentInvestmentValues,
  formatInvestmentList,
} from "../_shared/investments.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

    const body = await req.json();
    const { action, ...params } = body;

    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    // --- Authenticate the calling parent ---
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return jsonError("Missing Authorization header", 401);

    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: authError } = await userClient.auth.getUser();
    if (authError || !user) return jsonError("Unauthorized", 401);
    const parentId = user.id;
    const limited = await actorLimit(adminClient, "parent", parentId, action, corsHeaders);
    if (limited) return limited;

    if (PIN_GATED_ACTIONS.has(action)) {
      const pinFailure = await pinGateFailure(adminClient, parentId, action, params.pinSession);
      if (pinFailure) return jsonError(pinFailure.message, pinFailure.status);
    }

    switch (action) {
      case "deposit":
        return await handleDeposit(adminClient, parentId, params);
      case "get-statement":
        return await handleGetStatement(adminClient, parentId, params);
      case "get-profile":
        return await handleGetProfile(adminClient, parentId);
      case "create-kid":
        return await handleCreateKid(adminClient, parentId, params);
      case "delete-kid":
        return await handleDeleteKid(adminClient, parentId, params);
      case "update-kid":
        return await handleUpdateKid(adminClient, parentId, params);
      case "approve-request":
        return await handleApproveRequest(adminClient, parentId, params);
      case "resolve-reward":
        return await handleResolveReward(adminClient, parentId, params);
      case "set-pin":
        return await handleSetPin(adminClient, parentId, params);
      case "get-pin":
        return await handleGetPin(adminClient, parentId);
      case "pin-status": {
        const { data, error } = await adminClient.rpc("pin_account_status", { p_mode: "parent", p_id: parentId });
        return error ? jsonError("PIN status unavailable", 503) : jsonOk(data);
      }
      case "verify-pin":
        return await handleVerifyPin(adminClient, parentId, params);
      case "clear-pin":
        return await handleClearPin(adminClient, parentId, params);
      case "mark-notifications-read":
        return await handleMarkNotificationsRead(adminClient, parentId);
      case "set-avatar":
        return await handleSetAvatar(adminClient, parentId, params);
      case "reset-kid-pin":
        return await handleResetKidPin(adminClient, parentId, params);
      case "set-self-avatar":
        return await handleSetSelfAvatar(adminClient, parentId, params);
      case "get-self-avatar":
        return await handleGetSelfAvatar(adminClient, parentId);
      case "create-scheduled-hibah":
        return await handleCreateScheduledHibah(adminClient, parentId, params);
      case "get-scheduled-hibahs":
        return await handleGetScheduledHibahs(adminClient, parentId);
      case "deactivate-scheduled-hibah":
        return await handleDeactivateScheduledHibah(adminClient, parentId, params);
      case "set-kid-card-controls":
        return await handleSetKidCardControls(adminClient, parentId, params);
      case "transfer":
        return await handleTransfer(adminClient, parentId, params, user);
      case "penny-chat":
        return await handlePennyChat(adminClient, parentId, params, user);
      case "tts": {
        const text = typeof params.text === "string" ? params.text : "";
        const tone = normalizeTtsTone(params.tone);
        const lang = normalizeTtsLang(params.lang);
        try {
          const result = await synthesizeFishAudio(text, tone, fetch, lang);
          return jsonOk(result);
        } catch (err: unknown) {
          const e = err as { status?: number; code?: string; message?: string };
          return new Response(
            JSON.stringify({ error: e.message || "Voice service unavailable", code: e.code || "tts_unavailable" }),
            { status: e.status || 503, headers: { ...corsHeaders, "Content-Type": "application/json" } },
          );
        }
      }
      case "kid-investments":
        return await handleKidInvestments(adminClient, parentId, params);
      case "set-market-tracker":
        return await handleSetMarketTracker(adminClient, parentId, params);
      case "list-chores":
        return await handleListChores(adminClient, parentId);
      case "create-chore":
        return await handleCreateChore(adminClient, parentId, params);
      case "resolve-chore":
        return await handleResolveChore(adminClient, parentId, params);
      case "export-family-data":
        return await handleExportFamilyData(adminClient, parentId);
      case "delete-parent-account":
        return await handleDeleteParentAccount(adminClient, parentId, params);
      case "save-push-subscription":
        return await handleSavePushSubscription(adminClient, parentId, params);
      case "remove-push-subscription":
        return await handleRemovePushSubscription(adminClient, parentId, params);
      case "get-push-status":
        return await handleGetPushStatus(adminClient, parentId);
      default:
        return jsonError(`Unknown action: ${action}`, 400);
    }
  } catch (err) {
    console.error("parent-finance error:", err);
    if (err instanceof OwnershipError || err instanceof StatementError) {
      return jsonError(err.message, err.status);
    }
    return jsonError(err instanceof Error ? err.message : "Internal server error", 500);
  }
});

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
// Handlers take the service-role client; derive its type from a real call so
// generic defaults do not collapse the schema to `never`.
const makeAdmin = (url: string, key: string) => createClient(url, key);
type Admin = ReturnType<typeof makeAdmin>;

function jsonOk(data: unknown) {
  return new Response(JSON.stringify(data), { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 });
}
function jsonError(message: string, status = 400, code?: string) {
  if (status >= 500) {
    console.error("parent-finance:", message);
    message = "Something went wrong. Please try again.";
  }
  return new Response(JSON.stringify({ error: message, ...(code ? { code } : {}) }), { headers: { ...corsHeaders, "Content-Type": "application/json" }, status });
}

const PIN_GATED_ACTIONS = new Set([
  "deposit",
  "approve-request",
  "resolve-reward",
  "delete-kid",
  "create-kid",
  "update-kid",
  "create-scheduled-hibah",
  "deactivate-scheduled-hibah",
  "set-kid-card-controls",
  "reset-kid-pin",
  "penny-chat",
  "set-market-tracker",
  "create-chore",
  "resolve-chore",
  "export-family-data",
  "delete-parent-account",
]);

async function issuePinSession(admin: Admin, parentId: string): Promise<{ pinSession: string; pinSessionExpiresAt: string }> {
  const token = randomHex(32);
  const tokenHash = await sha256(token);
  const { data: expiresAt, error } = await admin.rpc("parent_pin_session_create", {
    p_parent_id: parentId,
    p_token_hash: tokenHash,
    p_ttl_minutes: 30,
  });
  if (error) {
    throw new Error(`Failed to create PIN session: ${error.message}`);
  }
  return {
    pinSession: token,
    pinSessionExpiresAt: String(expiresAt),
  };
}

function randomHex(bytes: number) {
  const array = new Uint8Array(bytes);
  crypto.getRandomValues(array);
  return encodeHex(array);
}

// ---------------------------------------------------------------------------
// Action Handlers
// ---------------------------------------------------------------------------

async function handleGetProfile(admin: Admin, parentId: string) {
  const { data } = await admin.from("profiles").select("id, email").eq("id", parentId).maybeSingle();
  return jsonOk(data ?? null);
}

async function handleCreateKid(admin: Admin, parentId: string, params: { name: string; username: string; birth_date?: string; consentVersion?: string }) {
  if (params.consentVersion !== PRIVACY_NOTICE_VERSION) return jsonError("Accept the current privacy notice to add a child.", 400);
  if (!validChildName(params.name)) return jsonError("Enter a valid child name.", 400);
  const username = typeof params.username === "string" ? normalizeUsername(params.username) : "";
  if (!isValidNewUsername(username)) return jsonError("Username must be 3-24 lowercase letters, numbers, dots, underscores or hyphens.", 400);
  const capacity = await enforceKidLimit(admin, parentId, corsHeaders);
  if (capacity) return capacity;
  const { data: existingName } = await admin.from("kids").select("id").eq("parent_id", parentId).ilike("name", params.name.trim()).maybeSingle();
  if (existingName) return jsonError("A child with this name already exists", 400);

  let birthDate: string | null = null;
  let birthYear: number | null = null;
  if (params.birth_date !== undefined) {
    if (!validChildBirthday(params.birth_date)) return jsonError("Enter a valid birthday for ages 6 to 17.", 400);
    birthDate = params.birth_date;
    birthYear = Number(birthDate.slice(0, 4));
  }

  let code = genCode();
  for (let i = 0; i < 5; i++) {
    const { data: existing } = await admin.from("kids").select("id").eq("login_code", code).maybeSingle();
    if (!existing) break;
    code = genCode();
  }

  const { data: existingUser } = await admin.from("kids").select("id").eq("username", username).maybeSingle();
  if (existingUser) return jsonError("Username already taken", 400);

  const insertData: Record<string, unknown> = {
    parent_id: parentId,
    name: params.name.trim(),
    username: username,
    login_code: code,
      login_code_expires_at: new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString(),
  };
  if (birthDate) {
    insertData.birth_date = birthDate;
    insertData.birth_year = birthYear;
  }

  const { error: consentError } = await admin.from("profiles").update({
    child_privacy_consent_at: new Date().toISOString(),
    child_privacy_consent_version: PRIVACY_NOTICE_VERSION,
  }).eq("id", parentId).select("id").single();
  if (consentError) return jsonError("Could not record consent.", 500);

  const { data: kid, error } = await admin.from("kids").insert(insertData).select().single();
  if (error?.message.includes("kid_limit")) return jsonError("You can have up to 10 children.", 400, "kid_limit");
  if (error) return jsonError(error.message, 500);

  await admin.from("goals").insert({ kid_id: kid.id, name: "My first Tabung", emoji: "🎯", target: 100 });
  return jsonOk({ kid });
}



async function handleDeleteKid(admin: Admin, parentId: string, params: { kidId: string }) {
  if (!params.kidId) return jsonError("kidId is required", 400);
  const { error } = await admin.rpc("delete_kid", {
    p_kid_id: params.kidId,
    p_parent_id: parentId,
  });
  if (error) return resolveError(error);
  return jsonOk({ ok: true });
}

async function handleUpdateKid(
  admin: Admin,
  parentId: string,
  params: {
    kidId: string;
    name: string;
    username?: string;
    birth_date?: string;
    birth_year?: number;
    age_group_override?: string | null;
    market_tracker_enabled?: boolean | string | null;
  }
) {
  const kid = await verifyKidOwnership(admin, params.kidId, parentId, "username");
  const username = typeof params.username === "string" ? normalizeUsername(params.username) : undefined;
  if (params.username !== undefined && username === undefined) return jsonError("Invalid username", 400);
  if (username !== undefined && username !== normalizeUsername(String(kid.username ?? ""))) {
    if (!isValidNewUsername(username)) return jsonError("Username must be 3-24 lowercase letters, numbers, dots, underscores or hyphens.", 400);
    const { data: existing, error } = await admin.from("kids").select("id").eq("username", username).neq("id", params.kidId).maybeSingle();
    if (error) return jsonError("Username check unavailable", 503);
    if (existing) return jsonError("Username already taken", 400);
  }

  if (params.name !== undefined && !validChildName(params.name)) return jsonError("Enter a valid child name.", 400);
  if (params.birth_date !== undefined && !validChildBirthday(params.birth_date)) return jsonError("Enter a valid birthday for ages 6 to 17.", 400);
  if (params.birth_year !== undefined && params.birth_date === undefined) {
    const age = Number(malaysiaDay().slice(0, 4)) - params.birth_year;
    if (!Number.isInteger(params.birth_year) || age < 6 || age > 17) return jsonError("Enter a valid birth year for ages 6 to 17.", 400);
  }

  const updates: Record<string, unknown> = {
    name: params.name?.trim(),
    username,
    birth_date: params.birth_date,
    birth_year: params.birth_date ? Number(params.birth_date.slice(0, 4)) : params.birth_year,
  };

  if (params.age_group_override !== undefined) {
    if (params.age_group_override === null || params.age_group_override === "") {
      updates.age_group_override = null;
    } else if (["6-9", "10-12", "13-17"].includes(params.age_group_override)) {
      updates.age_group_override = params.age_group_override;
    } else {
      return jsonError("Age group override must be '6-9', '10-12', '13-17', or empty.", 400);
    }
  }

  if (params.market_tracker_enabled !== undefined) {
    if (params.market_tracker_enabled === null || params.market_tracker_enabled === "") {
      updates.market_tracker_enabled = null;
    } else if (typeof params.market_tracker_enabled === "boolean") {
      updates.market_tracker_enabled = params.market_tracker_enabled;
    } else if (params.market_tracker_enabled === "true") {
      updates.market_tracker_enabled = true;
    } else if (params.market_tracker_enabled === "false") {
      updates.market_tracker_enabled = false;
    } else {
      return jsonError("market_tracker_enabled must be boolean or null", 400);
    }
  }

  const { error } = await admin.from("kids").update(updates).eq("id", params.kidId);
  if (error) return jsonError(error.message, 500);
  return jsonOk({ ok: true });
}

async function handleResetKidPin(admin: Admin, parentId: string, params: { kidId?: string }) {
  if (!params.kidId) return jsonError("kidId is required", 400);
  const { data: kid, error: kidErr } = await admin
    .from("kids")
    .select("id, name, username")
    .eq("id", params.kidId)
    .eq("parent_id", parentId)
    .maybeSingle();
  if (kidErr) return jsonError(kidErr.message, 500);
  if (!kid) return jsonError("Child account not found", 404);

  let code = genCode();
  for (let i = 0; i < 5; i++) {
    const { data: existing } = await admin.from("kids").select("id").eq("login_code", code).maybeSingle();
    if (!existing) break;
    code = genCode();
  }

  const { error: updateErr } = await admin
    .from("kids")
    .update({
      login_code: code,
      login_code_expires_at: new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString(),
      hashed_pin: null,
      failed_login_attempts: 0,
      locked_until: null,
    })
    .eq("id", kid.id);
  if (updateErr) return jsonError(updateErr.message, 500);

  await revokeAllKidSessions(admin, kid.id);
  return jsonOk({ ok: true, kidId: kid.id, name: kid.name, loginCode: code });
}

// Approvals and rewards resolve inside one database transaction (see
// migrations/20260927000000_atomic_approvals.sql). The SQL functions lock the
// request row, refuse anything already resolved, and roll back on any error.
const RESOLVE_ERRORS: Record<string, [string, number]> = {
  not_found: ["Not found", 404],
  already_resolved: ["Already resolved", 409],
  insufficient_balance: ["Insufficient balance", 400],
  insufficient_coins: ["Kid doesn't have enough coins", 400],
  missing_loan_terms: ["Loan terms missing", 400],
  unknown_kind: ["Unknown request type", 400],
  invalid_amount: ["Invalid amount", 400],
  invalid_type: ["Invalid type", 400],
  invalid_limit: ["Invalid limit", 400],
  invalid_note: ["Keep the note under 40 characters.", 400],
  self_transfer: ["You can't send money to yourself.", 400],
  not_family: ["You can only send money to your family.", 400],
  transfer_limit_exceeded: ["That's over today's transfer limit.", 403],
};

function resolveError(error: { message: string }) {
  const known = RESOLVE_ERRORS[error.message];
  return known ? jsonError(known[0], known[1]) : jsonError(error.message, 500);
}

// Loan requests carry their terms in the reason text: "<reason> (due 14d) :: SIG::<data url>".
function parseLoanTerms(reason: string) {
  const [reasonPart, sigPart] = reason.split(" :: SIG::");
  const dueMatch = reasonPart.match(/\(due (\d+)d\)/);
  const dueDays = dueMatch ? parseInt(dueMatch[1]) : 14;
  return {
    p_loan_due_date: malaysiaDay(new Date(Date.now() + dueDays * 86400000)),
    p_loan_reason: reasonPart.replace(/\(due \d+d\)$/, "").trim(),
    p_loan_signature: sigPart || null,
  };
}

async function handleApproveRequest(admin: Admin, parentId: string, params: { approvalId: string; decision: "approve" | "decline" }) {
  const approve = params.decision === "approve";
  const { data: ap, error: apErr } = await admin.from("approvals").select("kid_id, kind, reason").eq("id", params.approvalId).maybeSingle();
  if (apErr) return jsonError(apErr.message, 500);
  if (!ap) return jsonError("Not found", 404);
  const loanTerms = approve && ap.kind === "QARD" ? parseLoanTerms(ap.reason || "") : {};
  const { data, error } = await admin.rpc("resolve_approval", {
    p_approval_id: params.approvalId,
    p_parent_id: parentId,
    p_approve: approve,
    ...loanTerms,
  });
  if (error) return resolveError(error);
  if (ap.kid_id) {
    await sendPushToSubscriptions(admin, { kidId: String(ap.kid_id) }, {
      title: approve ? "Request approved" : "Request declined",
      body: approve ? "Your parent approved your request." : "Your parent declined your request.",
      url: "/kid/notifications",
      tag: `approval-${params.approvalId}`,
    });
  }
  return jsonOk(data ?? { ok: true });
}

async function handleResolveReward(admin: Admin, parentId: string, params: { rewardId: string; decision: "approve" | "decline" }) {
  const { data: rw } = await admin.from("rewards").select("kid_id, name").eq("id", params.rewardId).maybeSingle();
  const { error } = await admin.rpc("resolve_reward", {
    p_reward_id: params.rewardId,
    p_parent_id: parentId,
    p_approve: params.decision === "approve",
  });
  if (error) return resolveError(error);
  if (rw?.kid_id) {
    await sendPushToSubscriptions(admin, { kidId: String(rw.kid_id) }, {
      title: params.decision === "approve" ? "Reward approved" : "Reward declined",
      body: rw.name ? `${rw.name}` : "Check your rewards.",
      url: "/kid/rewards",
      tag: `reward-${params.rewardId}`,
    });
  }
  return jsonOk({ ok: true });
}

async function handleGetPin(admin: Admin, parentId: string) {
  const { data } = await admin.from("commander_pins").select("parent_id").eq("parent_id", parentId).maybeSingle();
  return jsonOk({ hasPin: !!data });
}

async function handleVerifyPin(admin: Admin, parentId: string, params: { pin?: string }) {
  const result = await checkParentPin(admin, parentId, params.pin);
  if (!result.ok) {
    if (result.status === 403 && result.attemptsLeft !== undefined) {
      return jsonOk({ valid: false, attemptsLeft: result.attemptsLeft });
    }
    return jsonError(result.error || "PIN verification failed", result.status || 400);
  }
  return jsonOk({ valid: true, ...result.session });
}

async function handleSetPin(admin: Admin, parentId: string, params: { pin?: string; currentPin?: string; pin_hash?: string }) {
  if ("pin_hash" in params) {
    return jsonError("Please refresh the app and try again", 400);
  }
  const pin = params.pin;
  if (!pin || !isValidPinFormat(pin)) {
    return jsonError("Invalid PIN format", 400);
  }

  const { data: existing, error: existErr } = await admin
    .from("commander_pins")
    .select("parent_id")
    .eq("parent_id", parentId)
    .maybeSingle();
  if (existErr) return jsonError(existErr.message, 500);

  if (!existing) {
    const newHash = await hashPin(pin);
    const { error: insErr } = await admin.from("commander_pins").upsert({
      parent_id: parentId,
      pin_hash: newHash,
      failed_attempts: 0,
      locked_until: null,
    }, { onConflict: "parent_id" });
    if (insErr) return jsonError(insErr.message, 500);
    const session = await issuePinSession(admin, parentId);
    return jsonOk({ ok: true, ...session });
  }

  if (!params.currentPin) {
    return jsonError("Current PIN required", 403);
  }

  const { data: attemptData, error: attemptErr } = await admin.rpc("parent_pin_begin_attempt", {
    p_parent_id: parentId,
  });
  if (attemptErr) return jsonError(attemptErr.message, 500);

  const status = attemptData?.status;
  if (status === "locked") {
    const secs = Number(attemptData.retry_after_seconds) || 900;
    const mins = Math.max(1, Math.ceil(secs / 60));
    return jsonError(`Too many attempts. Try again in ${mins} minute${mins === 1 ? "" : "s"}.`, 429);
  }
  if (status === "no_pin") {
    return jsonError("No PIN set", 404);
  }

  const storedHash = String(attemptData.pin_hash || "");
  const { valid } = await verifyStoredPin(params.currentPin, storedHash);
  if (!valid) {
    const attempt = Number(attemptData.attempt) || 1;
    const attemptsLeft = Math.max(0, 5 - attempt);
    return jsonError(`Incorrect current PIN. ${attemptsLeft} attempt${attemptsLeft === 1 ? "" : "s"} left.`, 403);
  }

  const newHash = await hashPin(pin);
  const { error: succErr } = await admin.rpc("parent_pin_attempt_succeeded", {
    p_parent_id: parentId,
    p_new_hash: newHash,
  });
  if (succErr) return jsonError(succErr.message, 500);
  await admin.rpc("parent_pin_sessions_clear", { p_parent_id: parentId });
  const session = await issuePinSession(admin, parentId);
  return jsonOk({ ok: true, ...session });
}

async function handleClearPin(admin: Admin, parentId: string, params: { currentPin?: string }) {
  if (!params.currentPin) {
    return jsonError("Current PIN required", 403);
  }

  const { data: attemptData, error: attemptErr } = await admin.rpc("parent_pin_begin_attempt", {
    p_parent_id: parentId,
  });
  if (attemptErr) return jsonError(attemptErr.message, 500);

  const status = attemptData?.status;
  if (status === "locked") {
    const secs = Number(attemptData.retry_after_seconds) || 900;
    const mins = Math.max(1, Math.ceil(secs / 60));
    return jsonError(`Too many attempts. Try again in ${mins} minute${mins === 1 ? "" : "s"}.`, 429);
  }
  if (status === "no_pin") {
    return jsonError("No PIN set", 404);
  }

  const storedHash = String(attemptData.pin_hash || "");
  const { valid } = await verifyStoredPin(params.currentPin, storedHash);
  if (!valid) {
    const attempt = Number(attemptData.attempt) || 1;
    const attemptsLeft = Math.max(0, 5 - attempt);
    return jsonError(`Incorrect current PIN. ${attemptsLeft} attempt${attemptsLeft === 1 ? "" : "s"} left.`, 403);
  }

  const { error: delErr } = await admin.from("commander_pins").delete().eq("parent_id", parentId);
  if (delErr) return jsonError(delErr.message, 500);
  await admin.rpc("parent_pin_sessions_clear", { p_parent_id: parentId });
  return jsonOk({ ok: true });
}

async function handleMarkNotificationsRead(admin: Admin, parentId: string) {
  await admin.from("notifications").update({ read: true }).eq("parent_id", parentId).eq("read", false);
  return jsonOk({ ok: true });
}

function avatarOrigin(): string | undefined {
  const url = Deno.env.get("SUPABASE_URL");
  if (!url) return undefined;
  try { return new URL(url).origin; } catch { return undefined; }
}

function isOwnedAvatarUrl(value: string, prefixes: string[]): boolean {
  if (!value.startsWith("https://")) return true;
  try {
    const parsed = new URL(value);
    const rel = parsed.pathname.slice("/storage/v1/object/public/avatars/".length);
    return prefixes.some((prefix) => rel.startsWith(prefix));
  } catch {
    return false;
  }
}

async function handleSetAvatar(admin: Admin, parentId: string, params: { kidId: string; avatar: string }) {
  const avatar = typeof params.avatar === "string" ? params.avatar.trim() : "";
  if (!validAvatar(avatar, avatarOrigin()) || !isOwnedAvatarUrl(avatar, [`${parentId}/`, `kids/${params.kidId}/`])) {
    return jsonError("Choose a valid avatar.", 400);
  }
  await verifyKidOwnership(admin, params.kidId, parentId, "id");
  const { error } = await admin.from("kids").update({ avatar }).eq("id", params.kidId);
  if (error) return jsonError(error.message, 500);
  return jsonOk({ ok: true });
}

async function handleSetSelfAvatar(admin: Admin, parentId: string, params: { avatar: string }) {
  const avatar = typeof params.avatar === "string" ? params.avatar.trim() : "";
  if (!validAvatar(avatar, avatarOrigin()) || !isOwnedAvatarUrl(avatar, [`${parentId}/`])) {
    return jsonError("Choose a valid avatar.", 400);
  }
  const { data: updated, error } = await admin
    .from("profiles")
    .update({ avatar })
    .eq("id", parentId)
    .select("id");
  if (error) return jsonError(error.message, 500);
  if (!updated || updated.length === 0) {
    const { error: upsertErr } = await admin
      .from("profiles")
      .upsert({ id: parentId, avatar }, { onConflict: "id" });
    if (upsertErr) return jsonError(upsertErr.message, 500);
  }
  return jsonOk({ ok: true });
}

async function handleGetSelfAvatar(admin: Admin, parentId: string) {
  const { data } = await admin.from("profiles").select("avatar").eq("id", parentId).maybeSingle();
  return jsonOk({ avatar: data?.avatar ?? null });
}

async function handleCreateScheduledHibah(admin: Admin, parentId: string, params: { kidId: string; amount: number; frequency: string; startDate: string; endDate?: string }) {
  if (!validAmount(params.amount) || !HIBAH_FREQUENCIES.includes(params.frequency) ||
    !validHibahDate(params.startDate) || malaysiaDay(new Date(params.startDate)) < malaysiaDay() ||
    (params.endDate !== undefined && (!validHibahDate(params.endDate) || params.endDate < params.startDate))) {
    return jsonError("Invalid Hibah amount, frequency or dates.", 400);
  }
  await verifyKidOwnership(admin, params.kidId, parentId, "id");
  const { data: hibah, error } = await admin.from("scheduled_hibahs").insert({
    parent_id: parentId, kid_id: params.kidId, amount: params.amount, frequency: params.frequency,
    start_date: new Date(params.startDate).toISOString(), end_date: params.endDate ? new Date(params.endDate).toISOString() : null,
    next_run_at: new Date(params.startDate).toISOString(), is_active: true,
  }).select().single();
  if (error) return jsonError(error.message, 500);
  return jsonOk({ ok: true, hibah });
}

async function handleGetScheduledHibahs(admin: Admin, parentId: string) {
  const { data } = await admin.from("scheduled_hibahs").select("*").eq("parent_id", parentId).eq("is_active", true).order("next_run_at", { ascending: true });
  return jsonOk({ scheduledHibahs: data ?? [] });
}

async function handleDeactivateScheduledHibah(admin: Admin, parentId: string, params: { hibahId: string }) {
  const { data: hibah } = await admin.from("scheduled_hibahs").select("*").eq("id", params.hibahId).eq("parent_id", parentId).maybeSingle();
  if (!hibah) return jsonError("Not found", 404);
  await admin.from("scheduled_hibahs").update({ is_active: false }).eq("id", params.hibahId);
  return jsonOk({ ok: true });
}

// ---------------------------------------------------------------------------
// Original Deposit/Withdraw and GetStatement
// ---------------------------------------------------------------------------
async function handleDeposit(admin: Admin, parentId: string, params: { kidId: string; amount: number; label?: string; type: "DEPOSIT" | "WITHDRAWAL" }) {
  const { kidId, amount, label, type } = params;
  if (!kidId || !validAmount(amount, 0.5)) return jsonError("Invalid input", 400);
  const { data: newBalance, error } = await admin.rpc("parent_move_money", {
    p_kid_id: kidId,
    p_parent_id: parentId,
    p_type: type,
    p_amount: amount,
    p_label: label,
  });
  if (error) return resolveError(error);
  return jsonOk({ newBalance });
}

async function handleGetStatement(admin: Admin, parentId: string, params: { kidId: string; from: string; to: string }) {
  return jsonOk(await getStatement(admin, parentId, params));
}

async function handleSetKidCardControls(
  admin: Admin,
  parentId: string,
  params: Record<string, unknown>
) {
  if (typeof params.kidId !== "string" || !params.kidId.trim()) {
    return jsonError("kidId is required", 400);
  }
  if (params.frozen !== undefined && typeof params.frozen !== "boolean") {
    return jsonError("Invalid frozen value", 400);
  }
  if (
    params.dailyLimit !== undefined &&
    !validAmount(params.dailyLimit)
  ) {
    return jsonError("Invalid dailyLimit value", 400);
  }
  if (params.onlineEnabled !== undefined && typeof params.onlineEnabled !== "boolean") {
    return jsonError("Invalid onlineEnabled value", 400);
  }
  if (params.locked !== undefined && typeof params.locked !== "boolean") {
    return jsonError("Invalid locked value", 400);
  }

  const { data, error } = await admin.rpc("parent_set_card_controls", {
    p_kid_id: params.kidId,
    p_parent_id: parentId,
    p_frozen: params.frozen ?? null,
    p_daily_limit: params.dailyLimit ?? null,
    p_online_enabled: params.onlineEnabled ?? null,
    p_locked: params.locked ?? null,
  });

  if (error) return resolveError(error);
  return jsonOk(data);
}

async function handleSetMarketTracker(
  admin: Admin,
  parentId: string,
  params: Record<string, unknown>
) {
  const res = await setMarketTracker(admin, parentId, params);
  if (!res.ok) {
    return jsonError(res.error || "Failed", res.status);
  }
  return jsonOk(res.data);
}

// ---------------------------------------------------------------------------
// Family Transfer Handlers
// ---------------------------------------------------------------------------

async function checkParentPin(
  admin: Admin,
  parentId: string,
  pin?: unknown,
  options?: { allowNoPin?: boolean }
): Promise<{ ok: boolean; error?: string; status?: number; session?: Record<string, unknown>; attemptsLeft?: number }> {
  if (typeof pin !== "string" || !pin) {
    if (options?.allowNoPin) {
      const { data: pinRow, error: pinErr } = await admin
        .from("commander_pins")
        .select("pin_hash")
        .eq("parent_id", parentId)
        .maybeSingle();

      if (pinErr) return { ok: false, error: pinErr.message, status: 500 };
      if (!pinRow || !pinRow.pin_hash) {
        return { ok: true };
      }
    }
    return { ok: false, error: "PIN is required", status: 400 };
  }

  if (!isValidPinFormat(pin)) {
    return { ok: false, error: "PIN must be 6 digits", status: 400 };
  }

  const { data: attemptData, error: attemptErr } = await admin.rpc("parent_pin_begin_attempt", {
    p_parent_id: parentId,
  });
  if (attemptErr) return { ok: false, error: attemptErr.message, status: 500 };

  const status = attemptData?.status;
  if (status === "no_pin") {
    if (options?.allowNoPin) return { ok: true };
    return { ok: false, error: "No PIN set", status: 404 };
  }
  if (status === "locked") {
    const secs = Number(attemptData.retry_after_seconds) || 900;
    const mins = Math.max(1, Math.ceil(secs / 60));
    return { ok: false, error: `Too many attempts. Try again in ${mins} minute${mins === 1 ? "" : "s"}.`, status: 429 };
  }
  if (status === "ok") {
    const storedHash = String(attemptData.pin_hash || "");
    const { valid, needsRehash } = await verifyStoredPin(pin, storedHash);
    if (valid) {
      const newHash = needsRehash ? await hashPin(pin) : null;
      const { error: succErr } = await admin.rpc("parent_pin_attempt_succeeded", {
        p_parent_id: parentId,
        p_new_hash: newHash,
      });
      if (succErr) return { ok: false, error: succErr.message, status: 500 };
      const session = await issuePinSession(admin, parentId);
      return { ok: true, session };
    } else {
      const attempt = Number(attemptData.attempt) || 1;
      const attemptsLeft = Math.max(0, 5 - attempt);
      return {
        ok: false,
        error: attemptsLeft > 0 ? `Incorrect PIN. ${attemptsLeft} attempts remaining.` : "Incorrect PIN.",
        status: 403,
        attemptsLeft,
      };
    }
  }
  return { ok: false, error: "Unknown attempt status", status: 500 };
}

async function resolveParentNameFromUser(admin: Admin, user: any): Promise<string> {
  const metaComfort = user?.user_metadata?.comfort_name;
  if (typeof metaComfort === "string" && metaComfort.trim()) {
    return metaComfort.trim();
  }
  const { data: prof } = await admin
    .from("profiles")
    .select("display_name")
    .eq("id", user?.id)
    .maybeSingle();
  if (prof?.display_name && typeof prof.display_name === "string" && prof.display_name.trim()) {
    return prof.display_name.trim();
  }
  return "Parent";
}

async function handleTransfer(
  admin: Admin,
  parentId: string,
  params: Record<string, unknown>,
  user: any
) {
  const kidId = typeof params.kidId === "string" ? params.kidId : typeof params.toKidId === "string" ? params.toKidId : "";
  if (!kidId) return jsonError("kidId is required", 400);

  const amount = Number(params.amount);
  if (isNaN(amount) || amount < 1.00 || amount > 1000.00) {
    return jsonError("Invalid amount", 400);
  }

  const pinCheck = await checkParentPin(admin, parentId, params.pin, { allowNoPin: true });
  if (!pinCheck.ok) {
    return jsonError(pinCheck.error || "PIN verification failed", pinCheck.status || 403);
  }

  const note = typeof params.note === "string" ? params.note.trim() : null;
  const parentName = await resolveParentNameFromUser(admin, user);

  const { data, error } = await admin.rpc("parent_send_to_kid", {
    p_parent_id: parentId,
    p_kid_id: kidId,
    p_amount: amount,
    p_note: note,
    p_parent_label: parentName,
  });

  if (error) return resolveError(error);
  return jsonOk(data ?? { ok: true });
}

async function handlePennyChat(
  admin: Admin,
  parentId: string,
  params: Record<string, unknown>,
  user: any
) {
  const message = typeof params.message === "string" ? params.message.trim() : "";
  if (!message) {
    return jsonError("Message cannot be empty", 400);
  }
  if (message.length > MAX_MESSAGE_CHARS) {
    return jsonError(`Message exceeds maximum length of ${MAX_MESSAGE_CHARS} characters`, 400);
  }

  const safety = filterPennyInput(message);
  if (safety) {
    logEvent({ intent: "sensitive", fields: [] });
    return jsonOk({ reply: safety.reply, thinking: false, intent: "sensitive" });
  }


  const rawDailyLimit = Deno.env.get("PENNY_DAILY_LIMIT");
  const dailyLimit = rawDailyLimit && !isNaN(Number(rawDailyLimit)) && Number(rawDailyLimit) > 0
    ? Number(rawDailyLimit)
    : DEFAULT_PENNY_DAILY_LIMIT;

  const rawMaxTokens = Deno.env.get("PENNY_MAX_TOKENS");
  const configuredMaxTokens = rawMaxTokens && !isNaN(Number(rawMaxTokens)) && Number(rawMaxTokens) > 0
    ? Number(rawMaxTokens)
    : undefined;


  const intent = routePennyQuestion(message);
  if (intent === "family") {
    const reply = await familyPennyReply(admin, parentId);
    logEvent({ intent, fields: [] });
    return jsonOk({ reply, thinking: false, intent });
  }
  let selectedKid = {};
  if (intent !== "education" && intent !== "navigation" && intent !== "memory") {
    if (typeof params.kidId !== "string") return jsonOk({ reply: "Choose one child before asking about their account.", thinking: false, intent });
    const { data, error } = await admin.from("kids").select("id, name, comfort_name, balance, streak, card_frozen, card_controls_locked").eq("id", params.kidId).eq("parent_id", parentId).maybeSingle();
    if (error || !data) return jsonError("Child not available", 404);
    selectedKid = data;
  }
  const plan = await minimizePennyQuestion(admin, selectedKid, message, params.context && typeof params.context === "object" ? params.context as Record<string, unknown> : {}, undefined, { asker: "parent", knownNames: () => getPennyKnownNames(admin, parentId, user) });
  logEvent(plan.audit);
  if (plan.localReply) return jsonOk({ reply: plan.localReply, thinking: false, intent: plan.intent });
  // 1. Check API key (503 if not set up; do not burn quota)
  const apiKey = Deno.env.get("DEEPSEEK_API_KEY");
  if (!apiKey || apiKey.trim() === "") {
    return jsonError("Penny AI is not set up yet", 503);
  }

  const contextLines = Object.keys(plan.fields).length ? [JSON.stringify(plan.fields)] : [];
  const system = parentSystemPrompt();

  const isThinking = params.thinking !== false;
  let requestParams;
  try {
    requestParams = buildPennyRequest({
      model: Deno.env.get("AI_MODEL"),
      thinking: isThinking,
      previousIntent: params.previousIntent,
      message: plan.question,
      systemPrompt: system,
      groundingData: contextLines,
      context: params.context as { page: string },
      maxTokens: configuredMaxTokens,
    });
  } catch (err: unknown) {
    return jsonError("Penny request settings are invalid", 400);
  }


  // 3. Consume parent quota atomically in DB AFTER request is validated
  const { data: remaining, error: quotaErr } = await admin.rpc("parent_consume_penny_quota", {
    p_parent_id: parentId,
    p_limit: dailyLimit,
  });
  if (quotaErr) {
    if (quotaErr.message?.includes("quota_exceeded")) {
      return jsonError("Penny needs a rest. Try again tomorrow.", 429);
    }
    return jsonError(`Quota check failed: ${quotaErr.message}`, 500);
  }

  // 4. Call DeepSeek via shared callPenny
  try {
    const limited = await pennyGlobalLimit(admin, corsHeaders);
    if (limited) return limited;
    const result = await callPenny(apiKey, requestParams);
    return jsonOk({
      reply: result.reply,
      intent: plan.intent,
      model: result.model,
      thinking: result.thinking,
      remaining: typeof remaining === "number" ? remaining : 0,
    });
  } catch (err: unknown) {
    if (err instanceof PennyError) {
      return jsonError(err.message, err.status);
    }
    const msg = err instanceof Error ? err.message : String(err);
    return jsonError(msg || "Penny AI service error", 500);
  }
}

async function handleKidInvestments(
  admin: Admin,
  parentId: string,
  params: Record<string, unknown>
) {
  let targetKidIds: string[] = [];

  if (params.kidId !== undefined && params.kidId !== null && params.kidId !== "") {
    const kid = await verifyKidOwnership(admin, String(params.kidId), parentId, "id");
    targetKidIds = [kid.id];
  } else {
    const { data: kids, error } = await admin
      .from("kids")
      .select("id")
      .eq("parent_id", parentId);
    if (error) return jsonError(error.message, 500);
    targetKidIds = (kids || []).map((k: { id: string }) => k.id);
  }

  const byKid: Record<string, unknown[]> = {};

  for (const kidId of targetKidIds) {
    await admin.rpc("kid_investments_settle", { p_kid_id: kidId });

    const { data: invs, error } = await admin
      .from("investments")
      .select("*")
      .eq("kid_id", kidId)
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) return jsonError(error.message, 500);

    const formattedList = await formatInvestmentList(admin, invs || []);
    byKid[kidId] = formattedList;
  }

  return jsonOk({ investmentsByKid: byKid, byKid });
}

async function handleListChores(admin: Admin, parentId: string) {
  const { data, error } = await admin
    .from("chores")
    .select("id, kid_id, title, amount, status, completed_at, resolved_at, created_at")
    .eq("parent_id", parentId)
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) return jsonError("Failed to fetch chores", 500);
  return jsonOk({ chores: data ?? [] });
}

async function handleCreateChore(admin: Admin, parentId: string, params: Record<string, unknown>) {
  const kid = await verifyKidOwnership(admin, String(params.kidId ?? ""), parentId, "id");
  const title = typeof params.title === "string" ? params.title.trim() : "";
  if (title.length < 1 || title.length > 80) return jsonError("Chore title must be 1 to 80 characters", 400);
  if (!validAmount(params.amount, 0.5, 10000)) return jsonError("Invalid chore amount", 400);

  const { data, error } = await admin.rpc("parent_create_chore", {
    p_parent_id: parentId,
    p_kid_id: kid.id,
    p_title: title,
    p_amount: Number(params.amount),
  });
  if (error) {
    const msg = error.message || "";
    if (msg.includes("invalid_title") || msg.includes("invalid_amount")) return jsonError("Invalid chore details", 400);
    if (msg.includes("not_found")) return jsonError("Not found", 404);
    return jsonError("Could not create chore", 500);
  }
  await sendPushToSubscriptions(admin, { kidId: kid.id }, {
    title: "New chore",
    body: `${title} (RM${Number(params.amount).toFixed(2)})`,
    url: "/kid/missions",
    tag: `chore-new-${data?.id ?? ""}`,
  });
  return jsonOk({ chore: data });
}

async function handleResolveChore(admin: Admin, parentId: string, params: Record<string, unknown>) {
  const choreId = typeof params.choreId === "string" ? params.choreId.trim() : "";
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(choreId)) {
    return jsonError("Invalid chore ID", 400);
  }
  const decision = typeof params.decision === "string" ? params.decision.trim().toUpperCase() : "";
  if (decision !== "APPROVED" && decision !== "DECLINED") {
    return jsonError("Invalid decision", 400);
  }

  const { data, error } = await admin.rpc("parent_resolve_chore", {
    p_parent_id: parentId,
    p_chore_id: choreId,
    p_decision: decision,
  });
  if (error) {
    const msg = error.message || "";
    if (msg.includes("not_found")) return jsonError("Not found", 404);
    if (msg.includes("already_resolved")) return jsonError("Already resolved", 409);
    return jsonError("Could not resolve chore", 500);
  }
  if (data?.kid_id) {
    await sendPushToSubscriptions(admin, { kidId: String(data.kid_id) }, {
      title: decision === "APPROVED" ? "Chore approved" : "Chore not approved yet",
      body: typeof data.title === "string" ? data.title : "Check your missions.",
      url: decision === "APPROVED" ? "/kid/history" : "/kid/missions",
      tag: `chore-${choreId}`,
    });
  }
  return jsonOk({ chore: data });
}

async function handleExportFamilyData(admin: Admin, parentId: string) {
  const { data, error } = await admin.rpc("parent_export_family_data", { p_parent_id: parentId });
  if (error) {
    if (error.message?.includes("not_found")) return jsonError("Account not found", 404);
    return jsonError("Could not export family data", 500);
  }
  return jsonOk({ family: data });
}

async function handleDeleteParentAccount(admin: Admin, parentId: string, params: Record<string, unknown>) {
  const confirmText = typeof params.confirmText === "string" ? params.confirmText.trim() : "";
  if (confirmText !== "DELETE") {
    return jsonError("Type DELETE to confirm account deletion.", 400);
  }

  const { data, error } = await admin.rpc("parent_delete_account_data", { p_parent_id: parentId });
  if (error) {
    if (error.message?.includes("not_found")) return jsonError("Account not found", 404);
    return jsonError("Could not delete family data", 500);
  }

  const avatarUrls = Array.isArray(data?.avatar_urls) ? (data.avatar_urls as unknown[]) : [];
  const avatarPaths = avatarUrls
    .filter((u): u is string => typeof u === "string" && u.includes("/avatars/"))
    .map((u) => {
      const idx = u.indexOf("/avatars/");
      return idx >= 0 ? u.slice(idx + "/avatars/".length).split("?")[0] : "";
    })
    .filter(Boolean);
  if (avatarPaths.length > 0) {
    await admin.storage.from("avatars").remove(avatarPaths);
  }

  const { error: authErr } = await admin.auth.admin.deleteUser(parentId);
  if (authErr) {
    return jsonError("Family records removed, but sign-in deletion failed. Contact support.", 500);
  }

  return jsonOk({ ok: true, deletedKids: Number(data?.deleted_kids ?? 0) });
}

function validatePushSubscription(params: Record<string, unknown>) {
  const sub = params.subscription as Record<string, unknown> | undefined;
  const endpoint = typeof sub?.endpoint === "string" ? sub.endpoint.trim() : "";
  const keys = sub?.keys as Record<string, unknown> | undefined;
  const p256dh = typeof keys?.p256dh === "string" ? keys.p256dh.trim() : "";
  const auth = typeof keys?.auth === "string" ? keys.auth.trim() : "";
  let parsed: URL | null = null;
  try {
    parsed = new URL(endpoint);
  } catch {
    parsed = null;
  }
  if (!parsed || parsed.protocol !== "https:" || !p256dh || !auth || endpoint.length > 1024) {
    return null;
  }
  return { endpoint, p256dh, auth };
}

async function handleSavePushSubscription(admin: Admin, parentId: string, params: Record<string, unknown>) {
  const valid = validatePushSubscription(params);
  if (!valid) return jsonError("Invalid push subscription", 400);
  const userAgent = typeof params.userAgent === "string" ? params.userAgent.slice(0, 200) : null;

  const { error } = await admin.from("push_subscriptions").upsert(
    {
      parent_id: parentId,
      kid_id: null,
      role: "parent",
      endpoint: valid.endpoint,
      p256dh: valid.p256dh,
      auth: valid.auth,
      user_agent: userAgent,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "endpoint" },
  );
  if (error) return jsonError("Could not save push subscription", 500);
  return jsonOk({ ok: true });
}

async function handleRemovePushSubscription(admin: Admin, parentId: string, params: Record<string, unknown>) {
  const endpoint = typeof params.endpoint === "string" ? params.endpoint.trim() : "";
  let q = admin.from("push_subscriptions").delete().eq("parent_id", parentId).eq("role", "parent");
  if (endpoint) q = q.eq("endpoint", endpoint);
  const { error } = await q;
  if (error) return jsonError("Could not remove push subscription", 500);
  return jsonOk({ ok: true });
}

async function handleGetPushStatus(admin: Admin, parentId: string) {
  const { count, error } = await admin
    .from("push_subscriptions")
    .select("id", { count: "exact", head: true })
    .eq("parent_id", parentId)
    .eq("role", "parent");
  if (error) return jsonError("Could not check push status", 500);
  return jsonOk({ count: count ?? 0, configured: Boolean(getVapidConfig()) });
}
