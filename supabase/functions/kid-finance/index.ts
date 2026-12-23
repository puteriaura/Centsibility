import { normalizeTtsLang, normalizeTtsTone, synthesizeFishAudio } from "../_shared/fish-audio.ts";
import { resolveRewardRequest } from "../_shared/reward-catalogue.ts";
import { isJokeRequest, jokeReply } from "../_shared/penny-jokes.ts";
import { malaysiaDay, validAmount, validChildBirthday, validDueDays, validSignature, SADAQAH_CAUSES } from "../_shared/final-check-input.ts";
import { normalizeUsername } from "../_shared/username.ts";
import { issueKidSession, resolveKidSession, revokeKidSession } from "../_shared/kid-session.ts";
import { isCodeUsable, INVALID_ACCESS_CODE } from "../_shared/access-code.ts";
import { preAuthLimit, actorLimit, pennyGlobalLimit, hit, hashKey, tooMany } from "../_shared/rate-limit.ts";
import { validateAvatarImage } from "../_shared/image.ts";
import { logEvent } from "../_shared/log.ts";
import { getPennyKnownNames, minimizePennyQuestion } from "../_shared/penny-minimization.ts";
import { filterPennyInput } from "../_shared/penny-safety.ts";
import { isKidSessionToken } from "../_shared/kid-session-token.ts";
import { getVapidConfig, sendPushToSubscriptions } from "../_shared/web-push.ts";
// supabase/functions/kid-finance/index.ts

import { createClient } from "npm:@supabase/supabase-js@2.105.3";
import bcrypt from "npm:bcryptjs@3.0.3";
import { checkKidLoginPin, checkKidPin } from "./pin.ts";
import {
  buildPennyRequest,
  callPenny,
  PennyError,
  kidSystemPrompt,
  DEFAULT_PENNY_DAILY_LIMIT,
  MAX_MESSAGE_CHARS,
  validateBirthdayUpdate,
} from "../_shared/penny-ai.ts";
import {
  getQuote,
  getDailyCloses,
  getCuratedSymbols,
  getVisibleQuotes,
} from "../_shared/market.ts";
import {
  currentInvestmentValues,
  formatInvestmentList,
} from "../_shared/investments.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-session-token",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

// ---------------------------------------------------------------------------
// Response helpers (Fixed - always include CORS headers)
// ---------------------------------------------------------------------------
function sessionInvalid(): Response {
  return new Response(JSON.stringify({
    error: "You were signed out. Please sign in again.",
    code: "session_invalid",
  }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
}

function jsonOk(data: unknown): Response {
  return new Response(JSON.stringify(data), {
    status: 200,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });
}

function jsonError(message: string, status = 400, detail?: unknown): Response {
  const body: Record<string, unknown> = { error: status >= 500 ? "Something went wrong. Please try again." : message };
  if (status < 500 && detail !== undefined) body.detail = String(detail);

  console.error(`[kid-finance] ${status}: ${message}`);

  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });
}

// ---------------------------------------------------------------------------
// Database client & error mapping
// ---------------------------------------------------------------------------
const makeAdmin = (url: string, key: string) => createClient(url, key);
type Admin = ReturnType<typeof makeAdmin>;
const requestKids = new WeakMap<Admin, NonNullable<Awaited<ReturnType<typeof resolveKidSession>>>>();

const RESOLVE_ERRORS: Record<string, [string, number]> = {
  not_found: ["Not found", 404],
  already_resolved: ["Already resolved", 409],
  insufficient_balance: ["Insufficient balance", 400],
  insufficient_coins: ["Kid doesn't have enough coins", 400],
  insufficient_invested: ["Insufficient invested balance", 400],
  invalid_amount: ["Invalid amount", 400],
  invalid_option: ["Pick an investment tier, frequency, and length from the options.", 400],
  limit_reached: ["You have reached the limit for open investments. Wait for one to finish.", 403],
  invalid_cause: ["Pick a cause from the list.", 400],
  invalid_type: ["Invalid type", 400],
  invalid_limit: ["Invalid limit", 400],
  missing_loan_terms: ["Loan terms missing", 400],
  unknown_kind: ["Unknown request type", 400],
  loan_closed: ["This loan is already repaid", 400],
  goal_complete: ["This Tabung is already full.", 400],
  invalid_goal: [
    "Check the Tabung name (1 to 40 characters) and target (RM1 to RM100,000). Up to 10 Tabung.",
    400,
  ],
  card_frozen: ["Your card is frozen. Unfreeze it on the Card page to continue.", 403],
  card_limit_exceeded: ["That is over your daily card limit.", 403],
  card_locked: ["Your parent manages these card settings. You can still make them stricter.", 403],
  quota_exceeded: ["Penny needs a rest. Try again tomorrow.", 429],
  self_transfer: ["You can't send money to yourself.", 400],
  not_family: ["You can only send money to your family.", 400],
  transfer_limit_exceeded: ["That's over today's transfer limit.", 403],
  invalid_note: ["Keep the note under 40 characters.", 400],
  quest_locked: ["Finish the quest before this one first.", 403],
  attempt_finished: ["This quest round is over. Start it again.", 409],
  already_answered: ["You already answered that one.", 409],
  invalid_choice: ["Pick one of the answers.", 400],
  wrong_kid: ["Forbidden.", 403],
  market_off: ["Market Tracker is switched off. Ask a parent to switch it on.", 403],
  invalid_symbol: ["Pick a symbol from the curated list.", 400],
  stale_quote: ["Market price is refreshing. Please try again in a moment.", 409],
};

function handleRpcError(error: { message: string }) {
  const known = RESOLVE_ERRORS[error.message];
  return known ? jsonError(known[0], known[1]) : jsonError(error.message, 500);
}

// ---------------------------------------------------------------------------
// Safe body parser
// ---------------------------------------------------------------------------
async function safeParseBody(req: Request): Promise<Record<string, unknown>> {
  try {
    const text = await req.text();
    if (!text || text.trim() === "") return {};
    const parsed = JSON.parse(text);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return {};
    return parsed as Record<string, unknown>;
  } catch {
    return {};
  }
}

// ---------------------------------------------------------------------------
// Actions that do NOT require a session token (pre-auth only)
// ---------------------------------------------------------------------------
const PRE_AUTH_ACTIONS = new Set(["login", "verify-access-code", "set-initial-pin"]);

// ---------------------------------------------------------------------------
// Main handler
// ---------------------------------------------------------------------------
Deno.serve(async (req: Request) => {
  const requestId = crypto.randomUUID().slice(0, 8);

  // ✅ ALWAYS handle CORS preflight first
  if (req.method === "OPTIONS") {
    return new Response("ok", {
      status: 200,
      headers: corsHeaders,
    });
  }

  // ❌ Block non-POST requests
  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      {
        status: 405,
        headers: corsHeaders,
      }
    );
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

  if (!supabaseUrl || !serviceRoleKey) {
    return jsonError("Server misconfiguration: missing environment variables", 500);
  }

  const body = await safeParseBody(req);
  const action = typeof body.action === "string" ? body.action : undefined;

  // Request bodies contain account session tokens and must never be logged.
  logEvent({ fn: "kid-finance", requestId, action });

  if (!action) return jsonError('Missing required field: "action"', 400);

  const admin = makeAdmin(supabaseUrl, serviceRoleKey);
  const params = { ...body } as Record<string, unknown>;
  delete params.action;

  if (PRE_AUTH_ACTIONS.has(action)) {
    const limited = await preAuthLimit(admin, req, action, params.username, corsHeaders);
    if (limited) return limited;
  }

  // ── Security gate ────────────────────────────────────────────────────────
  if (!PRE_AUTH_ACTIONS.has(action)) {
    const token = typeof params.code === "string" ? params.code.trim() : "";
    if (!isKidSessionToken(token)) {
      console.warn(`[kid-finance][${requestId}] Rejected action="${action}": missing session token`);
      return sessionInvalid();
    }

    const sessionLimit = await hit(admin, "kid-session", await hashKey(token), 120, 60);
    if (!sessionLimit.allowed) return tooMany(sessionLimit.retryAfter, corsHeaders);
    let kid;
    try { kid = await resolveKidSession(admin, token); }
    catch { return jsonError("Session check unavailable. Please try again.", 503); }
    if (!kid) return sessionInvalid();
    requestKids.set(admin, kid);
    const limited = await actorLimit(admin, "kid", kid.id, action, corsHeaders);
    if (limited) return limited;
  }

  try {
    switch (action) {
      case "logout":
        await revokeKidSession(admin, String(params.code).trim());
        return jsonOk({ ok: true });
      case "login":            return await handleLogin(admin, req, params, requestId);
      case "verify-access-code": return await handleVerifyAccessCode(admin, params, requestId);
      case "set-initial-pin":  return await handleSetInitialPin(admin, params, requestId);
      case "get-state":        return await handleGetState(admin, params, requestId);
      case "get-history":      return await handleGetHistory(admin, params, requestId);
      case "mark-notifications-read": return await handleMarkNotificationsRead(admin, params, requestId);
      case "sadaqah":          return await handleSadaqah(admin, params, requestId);
      case "loan-repay":       return await handleLoanRepay(admin, params, requestId);
      case "create-goal":      return await handleCreateGoal(admin, params, requestId);
      case "update-goal":      return await handleUpdateGoal(admin, params, requestId);
      case "delete-goal":      return await handleDeleteGoal(admin, params, requestId);
      case "contribute-goal":  return await handleContributeGoal(admin, params, requestId);
      case "claim-coins":      return await handleClaimCoins(admin, params, requestId);
      case "quest-board":      return await handleQuestBoard(admin, params, requestId);
      case "quest-start":      return await handleQuestStart(admin, params, requestId);
      case "quest-answer":     return await handleQuestAnswer(admin, params, requestId);
      case "invest-options":   return await handleInvestOptions(admin, params, requestId);
      case "invest-preview":   return await handleInvestPreview(admin, params, requestId);
      case "invest-list":      return await handleInvestList(admin, params, requestId);
      case "invest-open":      return await handleInvestOpen(admin, params, requestId);
      case "invest-close":     return await handleInvestClose(admin, params, requestId);
      case "market-symbols":   return await handleMarketSymbols(admin, params, requestId);
      case "market-quotes":    return await handleMarketQuotes(admin, params, requestId);
      case "market-symbol":    return await handleMarketSymbol(admin, params, requestId);
      case "market-open":      return await handleMarketOpen(admin, params, requestId);
      case "market-sell":      return await handleMarketSell(admin, params, requestId);
      case "request-approval": return await handleRequestApproval(admin, params, requestId);
      case "request-loan":     return await handleRequestLoan(admin, params, requestId);
      case "request-reward":   return await handleRequestReward(admin, params, requestId);
      case "set-card-controls": return await handleSetCardControls(admin, params, requestId);
      case "update-profile":   return await handleUpdateProfile(admin, params, requestId);
      case "upload-avatar":    return await handleUploadAvatar(admin, params, requestId);
      case "penny-chat":       return await handlePennyChat(admin, params, requestId);
      case "tts": {
        await getKid(admin, params.code, requestId);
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
      case "transfer-recipients": return await handleTransferRecipients(admin, params, requestId);
      case "transfer":         return await handleTransfer(admin, params, requestId);
      case "complete-chore":   return await handleCompleteChore(admin, params, requestId);
      case "save-push-subscription": return await handleSavePushSubscription(admin, params, requestId);
      case "remove-push-subscription": return await handleRemovePushSubscription(admin, params, requestId);
      case "get-push-status": return await handleGetPushStatus(admin, params, requestId);
      case "unlock":           return await handleUnlock(admin, params, requestId);
      case "pin-status": {
        const kid = await getKid(admin, params.code, requestId);
        const { data, error } = await admin.rpc("pin_account_status", { p_mode: "kid", p_id: kid.id });
        return error ? handleRpcError(error) : jsonOk(data);
      }
      default:
        return jsonError(`Unknown action: "${action}"`, 400);
    }
  } catch (err: unknown) {
    if (err instanceof Response) return err;
    const msg = err instanceof Error ? err.message : String(err);
    const stack = err instanceof Error ? err.stack : undefined;
    console.error(`[kid-finance][${requestId}] Unhandled error in action="${action}":`, msg, stack ?? "");
    return jsonError(`Internal error in "${action}": ${msg}`, 500);
  }
});

// ---------------------------------------------------------------------------
// Shared helpers
// ---------------------------------------------------------------------------





async function getKid(admin: Admin, _token: unknown, requestId: string, quiet = false) {
  const data = requestKids.get(admin);
  if (!data) throw sessionInvalid();
  if (!quiet) logEvent({ fn: "kid-finance", requestId, kidId: data.id });
  return data;
}

async function notifyParent(
  admin: Admin,
  parentId: string, kidId: string, kind: string, message: string, link?: string,
) {
  const resolvedLink = link ?? (["WITHDRAWAL","DEPOSIT","QARD","REWARD"].includes(kind) ? "/parent/approvals" : "/parent");
  const { error } = await admin.from("notifications").insert({ parent_id: parentId, kid_id: kidId, kind, message, link: resolvedLink });
  if (error) console.warn(`[kid-finance] notifyParent failed (non-fatal): ${error.message}`);
  await sendPushToSubscriptions(admin, { parentId }, {
    title: "New family request",
    body: message,
    url: resolvedLink,
    tag: `req-${kind}-${kidId}`,
  });
}

// ---------------------------------------------------------------------------
// Auth handlers (pre-auth)
// ---------------------------------------------------------------------------

async function handleLogin(admin: Admin, req: Request, params: Record<string, unknown>, requestId: string) {
  const username = typeof params.username === "string" ? normalizeUsername(params.username) : "";
  const pin = typeof params.pin === "string" ? params.pin.trim() : "";
  if (!username || !pin) return jsonError("Missing username or PIN", 400);
  if (pin.length < 6 || !/^\d{6}$/.test(pin)) {
    return jsonError("PINs are now 6 digits. Ask your parent to tap Reset PIN for a new access code.", 400);
  }

  const { data: kid, error: kidErr } = await admin.from("kids").select("*").eq("username", username).maybeSingle();
  if (kidErr) return jsonError(`DB error: ${kidErr.message}`, 500);
  if (!kid) return jsonError("Invalid username or PIN", 400);

  if (!kid.hashed_pin) {
    return jsonError("Account setup incomplete. Please enter your one-time access code to set your 6-digit PIN.", 400);
  }

  const pinCheck = await checkKidLoginPin(admin, req, kid, pin, params.deviceId);
  if (!pinCheck.ok) return jsonError(pinCheck.error || "Invalid username or PIN", pinCheck.status || 400);

  const sessionToken = await issueKidSession(admin, kid.id, kid.hashed_pin);
  console.log(`[kid-finance][${requestId}] handleLogin success kid id=${kid.id}`);
  return jsonOk({ kidId: kid.id, name: kid.comfort_name || kid.name, code: sessionToken });
}



async function handleVerifyAccessCode(admin: Admin, params: Record<string, unknown>, requestId: string) {
  const loginCode = typeof params.loginCode === "string" ? params.loginCode.trim().toUpperCase() : "";
  if (!loginCode) return jsonError("Missing access code", 400);

  const { data: kid, error: kidErr } = await admin
    .from("kids")
    .select("id, name, comfort_name, username, hashed_pin, login_code, login_code_expires_at, birth_date, birth_year")
    .eq("login_code", loginCode)
    .maybeSingle();
  if (kidErr) return jsonError(`DB error: ${kidErr.message}`, 500);
  if (!kid || !isCodeUsable(kid)) return jsonError(INVALID_ACCESS_CODE, 400);

  console.log(`[kid-finance][${requestId}] handleVerifyAccessCode success kidId=${kid.id}`);
  return jsonOk({
    ok: true,
    kidId: kid.id,
    username: kid.username,
    name: kid.comfort_name || kid.name,
    needsBirthday: !kid.birth_date && !kid.birth_year,
  });
}

async function handleSetInitialPin(admin: Admin, params: Record<string, unknown>, requestId: string) {
  const loginCode = typeof params.loginCode === "string" ? params.loginCode.trim().toUpperCase() : "";
  const pin = typeof params.pin === "string" ? params.pin.trim() : "";
  const comfortNameRaw = typeof params.comfortName === "string" ? params.comfortName.trim() : undefined;
  const birthDateRaw = typeof params.birthDate === "string" ? params.birthDate.trim() : undefined;

  if (!loginCode || !pin) return jsonError("Missing access code or PIN", 400);
  if (pin.length < 6 || !/^\d{6}$/.test(pin)) {
    return jsonError("PIN must be exactly 6 digits", 400);
  }

  let comfortName: string | null = null;
  if (comfortNameRaw !== undefined && comfortNameRaw !== "") {
    if (comfortNameRaw.length < 1 || comfortNameRaw.length > 30 || !/^[A-Za-z0-9 '\-]+$/.test(comfortNameRaw)) {
      return jsonError("Comfort name must be 1-30 characters (letters, digits, spaces, ' and - only)", 400);
    }
    comfortName = comfortNameRaw;
  }

  let birthDate: string | null = null;
  let birthYear: number | null = null;
  if (birthDateRaw) {
    if (!validChildBirthday(birthDateRaw)) return jsonError("Enter a valid birthday for ages 6 to 17.", 400);
    birthDate = birthDateRaw;
    birthYear = Number(birthDateRaw.slice(0, 4));
  }

  const { data: kid, error: kidErr } = await admin
    .from("kids")
    .select("id, name, username, hashed_pin, login_code, login_code_expires_at, birth_date, birth_year")
    .eq("login_code", loginCode)
    .maybeSingle();
  if (kidErr) return jsonError(`DB error: ${kidErr.message}`, 500);
  if (!kid || !isCodeUsable(kid)) return jsonError(INVALID_ACCESS_CODE, 400);

  let hashedPin: string;
  try {
    hashedPin = await bcrypt.hash(pin, 10);
  } catch (e) {
    return jsonError("Failed to hash PIN", 500, e);
  }

  const updateData: Record<string, unknown> = {
    hashed_pin: hashedPin,
    login_code: null,
    failed_login_attempts: 0,
    locked_until: null,
  };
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
    .select("id, name, comfort_name");

  if (updateErr) return jsonError(`DB error: ${updateErr.message}`, 500);
  if (!updatedRows || updatedRows.length === 0) {
    return jsonError(INVALID_ACCESS_CODE, 400);
  }

  const updatedKid = updatedRows[0];
  const sessionToken = await issueKidSession(admin, kid.id, hashedPin);
  console.log(`[kid-finance][${requestId}] handleSetInitialPin success kidId=${kid.id}`);
  return jsonOk({ ok: true, kidId: kid.id, name: updatedKid.comfort_name || updatedKid.name, code: sessionToken });
}



// ---------------------------------------------------------------------------
// Remaining handlers (unchanged except they now use fixed jsonOk/jsonError)
// ---------------------------------------------------------------------------

async function handleGetState(admin: Admin, params: Record<string, unknown>, requestId: string) {
  let kid = await getKid(admin, params.code, requestId);
  const today = malaysiaDay();
  const lastLogin = kid.last_login_date ?? null;
  if (lastLogin !== today) {
    let newStreak = 1;
    if (lastLogin) {
      const diffDays = Math.round((new Date(today).getTime() - new Date(lastLogin as string).getTime()) / 86400000);
      if (diffDays === 1) newStreak = (Number(kid.streak) || 0) + 1;
    }
    const { error } = await admin.from("kids").update({ streak: newStreak, last_login_date: today }).eq("id", kid.id);
    if (error) console.warn(`[kid-finance][${requestId}] streak update failed: ${error.message}`);
    kid = { ...kid, streak: newStreak, last_login_date: today };
  }

  // Settle investments first and refresh kid's balance
  await admin.rpc("kid_investments_settle", { p_kid_id: kid.id });
  const { data: refKid } = await admin.from("kids").select("balance").eq("id", kid.id).maybeSingle();
  if (refKid) kid.balance = refKid.balance;

  const [goalsRes, txsRes, rewardsRes, loansRes, approvalsRes, parentRes, notificationsRes, unreadRes, completionsRes, ageGroupRes, investRes, hibahRes, choresRes] = await Promise.all([
    admin.from("goals").select("*").eq("kid_id", kid.id).order("created_at"),
    admin.from("transactions").select("*").eq("kid_id", kid.id).order("created_at", { ascending: false }).limit(100),
    admin.from("rewards").select("*").eq("kid_id", kid.id).order("created_at", { ascending: false }),
    admin.from("loans").select("*").eq("kid_id", kid.id).order("created_at", { ascending: false }),
    admin.from("approvals").select("*").eq("kid_id", kid.id).order("created_at", { ascending: false }).limit(20),
    admin.from("profiles").select("display_name, email").eq("id", kid.parent_id as string).maybeSingle(),
    admin.from("kid_notifications").select("*").eq("kid_id", kid.id).order("created_at", { ascending: false }).limit(20),
    admin.from("kid_notifications").select("id", { count: "exact", head: true }).eq("kid_id", kid.id).eq("read", false),
    admin.from("quest_completions").select("id", { count: "exact", head: true }).eq("kid_id", kid.id),
    admin.rpc("kid_age_group", { p_kid_id: kid.id }),
    currentInvestmentValues(admin, kid.id),
    admin.from("scheduled_hibahs").select("amount, next_run_at").eq("kid_id", kid.id)
      .eq("is_active", true).order("next_run_at").limit(1).maybeSingle(),
    admin.from("chores").select("id, title, amount, status, completed_at, resolved_at, created_at").eq("kid_id", kid.id).order("created_at", { ascending: false }).limit(50),
  ]);

  const investmentsValue = investRes.totalValue;

  const safeKid = { ...kid };
  delete safeKid.hashed_pin;
  delete safeKid.login_code;
  delete safeKid.bridge_key_hash;

  return jsonOk({
    kid: safeKid,
    ageGroup: ageGroupRes.data ?? "10-12",
    questsCompleted: completionsRes.count ?? 0,
    goals: goalsRes.data ?? [],
    txs: txsRes.data ?? [],
    rewards: rewardsRes.data ?? [],
    loans: loansRes.data ?? [],
    approvals: approvalsRes.data ?? [],
    attempts: [],
    parent: parentRes.data ?? null,
    notifications: notificationsRes.data ?? [],
    unreadNotifications: unreadRes.count ?? 0,
    nextHibah: hibahRes.data ?? null,
    chores: choresRes.data ?? [],
    investmentsValue: investmentsValue === null ? null : Number(investmentsValue.toFixed(2)),
  });
}

async function handleGetHistory(admin: Admin, params: Record<string, unknown>, requestId: string) {
  const kid = await getKid(admin, params.code, requestId);
  const days = Number(params.days);
  if (![7, 30, 90].includes(days)) {
    return jsonError("Invalid period", 400);
  }

  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);

  const { data, error } = await admin
    .from("transactions")
    .select("id, type, amount, label, created_at")
    .eq("kid_id", kid.id)
    .gte("created_at", cutoff.toISOString())
    .neq("type", "INVEST_GAIN")
    .neq("type", "INVEST_LOSS")
    .order("created_at", { ascending: false })
    .limit(500);

  if (error) {
    console.error(`[kid-finance][${requestId}] handleGetHistory failed: ${error.message}`);
    return jsonError(`Failed to fetch history: ${error.message}`, 500);
  }

  return jsonOk({ txs: data ?? [] });
}

async function handleClaimCoins(admin: Admin, params: Record<string, unknown>, requestId: string) {
  const kid = await getKid(admin, params.code, requestId);
  const { data, error } = await admin.rpc("kid_claim_coins", {
    p_kid_id: kid.id,
  });
  if (error) return handleRpcError(error);
  return jsonOk({ claimed: Number(data ?? 0) });
}

async function handleQuestBoard(admin: Admin, params: Record<string, unknown>, requestId: string) {
  const kid = await getKid(admin, params.code, requestId);
  const { data, error } = await admin.rpc("kid_quest_board", {
    p_kid_id: kid.id,
  });
  if (error) return handleRpcError(error);
  return jsonOk(data);
}

async function handleQuestStart(admin: Admin, params: Record<string, unknown>, requestId: string) {
  const questId = typeof params.questId === "string" ? params.questId.trim() : "";
  if (!questId) return jsonError("Missing questId", 400);
  const kid = await getKid(admin, params.code, requestId);
  const { data, error } = await admin.rpc("kid_quest_start", {
    p_kid_id: kid.id,
    p_quest_id: questId,
  });
  if (error) return handleRpcError(error);
  return jsonOk(data);
}

async function handleQuestAnswer(admin: Admin, params: Record<string, unknown>, requestId: string) {
  const attemptId = typeof params.attemptId === "string" ? params.attemptId.trim() : "";
  const questionId = typeof params.questionId === "string" ? params.questionId.trim() : "";
  const selectedIndex = typeof params.selectedIndex === "number" ? params.selectedIndex : (params.selectedIndex !== undefined ? Number(params.selectedIndex) : NaN);

  if (!attemptId || !questionId) return jsonError("Missing attemptId or questionId", 400);
  if (isNaN(selectedIndex) || selectedIndex < 0) return jsonError("Pick one of the answers.", 400);

  const kid = await getKid(admin, params.code, requestId);
  const { data, error } = await admin.rpc("kid_quest_answer", {
    p_kid_id: kid.id,
    p_attempt_id: attemptId,
    p_question_id: questionId,
    p_choice: selectedIndex,
  });
  if (error) return handleRpcError(error);
  return jsonOk(data);
}

async function handleInvestOptions(admin: Admin, _params: Record<string, unknown>, _requestId: string) {
  const { data, error } = await admin.rpc("investment_fund_options");
  if (error) return handleRpcError(error);
  return jsonOk(data);
}

async function handleInvestPreview(admin: Admin, params: Record<string, unknown>, _requestId: string) {
  const tier = typeof params.tier === "string" ? params.tier.toLowerCase() : "";
  const frequency = typeof params.frequency === "string" ? params.frequency.toLowerCase() : "";
  const lockTicks = Number(params.lockTicks);
  const amount = Number(params.amount);

  if (!tier || !frequency || !Number.isInteger(lockTicks) || lockTicks <= 0 || !validAmount(params.amount, 1, 50)) {
    return jsonError("Pick an investment tier, frequency, and length from the options.", 400);
  }

  const rates: Record<string, [number, number]> = {
    low: [0.001, 0.010],
    medium: [0.001, 0.030],
    high: [0, 0.050],
  };

  const range = rates[tier];
  if (!range) {
    return jsonError("Pick an investment tier, frequency, and length from the options.", 400);
  }

  const [lo, hi] = range;
  const minVal = amount * Math.pow(1 + lo, lockTicks);
  const maxVal = amount * Math.pow(1 + hi, lockTicks);

  const intervalMs = frequency === "minute" ? 60000 : frequency === "day" ? 86400000 : 7 * 86400000;
  const endsAt = new Date(Date.now() + lockTicks * intervalMs).toISOString();

  return jsonOk({
    minValue: Number(minVal.toFixed(2)),
    maxValue: Number(maxVal.toFixed(2)),
    endsAt,
  });
}

async function handleInvestList(admin: Admin, params: Record<string, unknown>, requestId: string) {
  const kid = await getKid(admin, params.code, requestId);
  await admin.rpc("kid_investments_settle", { p_kid_id: kid.id });

  const { data: invs, error } = await admin
    .from("investments")
    .select("*")
    .eq("kid_id", kid.id)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) return jsonError(error.message, 500);

  const formattedList = await formatInvestmentList(admin, invs || []);

  return jsonOk({ investments: formattedList });
}

async function handleMarketSymbols(admin: Admin, params: Record<string, unknown>, requestId: string) {
  const kid = await getKid(admin, params.code, requestId);
  const symbols = await getCuratedSymbols(admin);
  const { data: ageGroup } = await admin.rpc("kid_age_group", { p_kid_id: kid.id });
  let enabled = kid.market_tracker_enabled;
  if (enabled === null || enabled === undefined) {
    enabled = ageGroup === "13-17";
  }
  return jsonOk({ symbols, enabled: Boolean(enabled), ageGroup: ageGroup || "10-12" });
}

async function handleMarketSymbol(admin: Admin, params: Record<string, unknown>, requestId: string) {
  await getKid(admin, params.code, requestId);
  const symbol = typeof params.symbol === "string" ? params.symbol.trim().toUpperCase() : "";
  if (!symbol) return jsonError("Missing symbol", 400);
  const catalogue = await getCuratedSymbols(admin);
  const instrument = catalogue.find(s => s.symbol === symbol);
  if (!instrument) return jsonError("Instrument not in our verified catalogue", 400);
  const { kind } = instrument;

  const quoteRes = await getQuote(admin, symbol, { allowClosedBootstrap: true, kind });
  const closesRes = await getDailyCloses(admin, symbol, { kind });

  return jsonOk({
    symbol,
    quote: quoteRes.quote,
    available: quoteRes.available,
    stale: quoteRes.stale,
    marketState: quoteRes.marketState,
    lastClose: quoteRes.lastClose,
    lastCloseAsOf: quoteRes.lastCloseAsOf,
    degradedReason: quoteRes.degradedReason,
    dailyCloses: closesRes.closes,
  });
}

async function handleMarketQuotes(admin: Admin, params: Record<string, unknown>, requestId: string) {
  await getKid(admin, params.code, requestId);
  try { return jsonOk(await getVisibleQuotes(admin, params.symbols)); }
  catch { return jsonError("Could not load the requested visible quotes", 400); }
}

async function handleMarketOpen(admin: Admin, params: Record<string, unknown>, requestId: string) {
  const kid = await getKid(admin, params.code, requestId);
  const symbol = typeof params.symbol === "string" ? params.symbol.trim().toUpperCase() : "";
  const amount = Number(params.amount);
  const clientRequestId = typeof params.clientRequestId === "string" && params.clientRequestId.trim() ? params.clientRequestId.trim() : null;

  if (!symbol) return jsonError("Missing symbol", 400);
  if (!validAmount(params.amount, 1)) return jsonError("Invalid amount", 400);

  // Refresh quote if stale
  await getQuote(admin, symbol, { forTrade: "open" });

  const { data, error } = await admin.rpc("kid_market_open", {
    p_kid_id: kid.id,
    p_symbol: symbol,
    p_amount: amount,
    p_client_request_id: clientRequestId,
  });

  if (error) return handleRpcError(error);
  return jsonOk(data);
}

async function handleMarketSell(admin: Admin, params: Record<string, unknown>, requestId: string) {
  const kid = await getKid(admin, params.code, requestId);
  const investmentId = typeof params.investmentId === "string" ? params.investmentId.trim() : "";
  if (!investmentId) return jsonError("Missing investmentId", 400);

  const { data: inv } = await admin
    .from("investments")
    .select("symbol")
    .eq("id", investmentId)
    .eq("kid_id", kid.id)
    .maybeSingle();

  if (!inv) return jsonError("Not found", 404);

  if (inv.symbol) {
    await getQuote(admin, inv.symbol, { forTrade: "sell" });
  }

  const { data, error } = await admin.rpc("kid_investment_close", {
    p_kid_id: kid.id,
    p_investment_id: investmentId,
  });

  if (error) return handleRpcError(error);
  return jsonOk(data);
}

async function handleInvestOpen(admin: Admin, params: Record<string, unknown>, requestId: string) {
  if (!(validAmount(params.amount, 1, 50))) return jsonError("Invalid amount", 400);
  const kid = await getKid(admin, params.code, requestId);
  const tier = typeof params.tier === "string" ? params.tier.toLowerCase() : "";
  const frequency = typeof params.frequency === "string" ? params.frequency.toLowerCase() : "";
  const lockTicks = Number(params.lockTicks);
  const amount = Number(params.amount);
  const clientRequestId = typeof params.clientRequestId === "string" && params.clientRequestId.trim() ? params.clientRequestId.trim() : null;

  const { data, error } = await admin.rpc("kid_investment_open", {
    p_kid_id: kid.id,
    p_tier: tier,
    p_frequency: frequency,
    p_lock_ticks: lockTicks,
    p_amount: amount,
    p_client_request_id: clientRequestId,
  });

  if (error) return handleRpcError(error);
  return jsonOk(data);
}

async function handleInvestClose(admin: Admin, params: Record<string, unknown>, requestId: string) {
  const kid = await getKid(admin, params.code, requestId);
  const investmentId = typeof params.investmentId === "string" ? params.investmentId.trim() : "";
  if (!investmentId) return jsonError("Missing investmentId", 400);

  const { data, error } = await admin.rpc("kid_investment_close", {
    p_kid_id: kid.id,
    p_investment_id: investmentId,
  });

  if (error) return handleRpcError(error);
  return jsonOk(data);
}

async function handleRequestApproval(admin: Admin, params: Record<string, unknown>, requestId: string) {
  const kind = typeof params.kind === "string" ? params.kind : "";
  const amount = Number(params.amount);
  const reason = typeof params.reason === "string" ? params.reason.trim() : "";
  if (!kind || !amount || !reason) return jsonError("Missing required fields: kind, amount, reason", 400);
  if (!["WITHDRAWAL", "DEPOSIT"].includes(kind)) return jsonError("Invalid request kind", 400);
  if (!validAmount(params.amount)) return jsonError("Invalid amount", 400);
  const kid = await getKid(admin, params.code, requestId);

  if (kind === "WITHDRAWAL") {
    const { error } = await admin.rpc("kid_request_withdrawal", {
      p_kid_id: kid.id,
      p_amount: amount,
      p_reason: reason,
    });
    if (error) return handleRpcError(error);
  } else {
    const { error } = await admin.from("approvals").insert({ kid_id: kid.id, kind, amount, reason });
    if (error) return jsonError(`Failed to create approval: ${error.message}`, 500);
  }

  const actionWord = kind === "DEPOSIT" ? "deposit" : "withdrawal";
  await notifyParent(
    admin,
    kid.parent_id as string,
    kid.id as string,
    kind,
    `${kid.name} asked for a ${actionWord} of RM${amount.toFixed(2)}: ${reason}`,
  );
  return jsonOk({ ok: true });
}

async function handleRequestLoan(admin: Admin, params: Record<string, unknown>, requestId: string) {
  const amount = Number(params.amount);
  const reason = typeof params.reason === "string" ? params.reason.trim() : "";
  const signature = typeof params.signature === "string" ? params.signature : "";
  const dueDays = params.dueDays ?? 14;
  if (!validDueDays(dueDays) || !validSignature(signature) || reason.includes(' :: SIG::')) {
    return jsonError("Invalid loan term or signature", 400);
  }
  if (params.amount === undefined || params.amount === null || !reason || !signature) {
    return jsonError("Missing required fields: amount, reason, signature", 400);
  }
  if (!validAmount(params.amount, 10, 500)) {
    return jsonError("Loan amount must be between RM10.00 and RM500.00", 400);
  }
  const kid = await getKid(admin, params.code, requestId);
  const { error } = await admin.from("approvals").insert({
    kid_id: kid.id, kind: "QARD", amount,
    reason: `${reason} (due ${dueDays}d) :: SIG::${signature}`,
  });
  if (error) return jsonError(`Failed to create loan request: ${error.message}`, 500);
  await notifyParent(admin, kid.parent_id as string, kid.id as string, "QARD",
    `${kid.name} requested a Qard loan of RM${amount}`);
  return jsonOk({ ok: true });
}

async function handleRequestReward(admin: Admin, params: Record<string, unknown>, requestId: string) {
  const resolved = resolveRewardRequest({ name: params.name, cost: params.cost });
  if (!resolved.ok) return jsonError(resolved.error, resolved.status);
  const { name: rewardName, cost } = resolved;
  const kid = await getKid(admin, params.code, requestId);

  // Prefer the atomic RPC (locks kid row, checks unlock gate, duplicates, and reserved budget).
  const { error: rpcErr } = await admin.rpc("kid_request_reward", {
    p_kid_id: kid.id,
    p_name: rewardName,
    p_cost: cost,
  });
  if (!rpcErr) {
    await notifyParent(admin, kid.parent_id as string, kid.id as string, "REWARD",
      `${kid.name} wants "${rewardName}" (${cost} pts)`);
    return jsonOk({ ok: true });
  }

  const rpcMsg = String(rpcErr.message || "");
  if (rpcMsg.includes("rewards_locked")) {
    return jsonError("Complete at least 1 quest to unlock rewards.", 403);
  }
  if (rpcMsg.includes("duplicate_pending_reward") || rpcErr.code === "23505") {
    return jsonError("You already requested this reward. Wait for your parent to review it.", 409);
  }
  if (rpcMsg.includes("insufficient_coins")) {
    return jsonError("Not enough available points for this reward.", 400);
  }
  if (rpcMsg.includes("invalid_reward_name") || rpcMsg.includes("invalid_reward_cost")) {
    return jsonError("Invalid reward name or points cost.", 400);
  }
  if (rpcErr.code !== "PGRST202" && !/could not find the function/i.test(rpcMsg)) {
    return jsonError(`Failed to create reward request: ${rpcMsg}`, 500);
  }

  // Fallback before migration 20261224000000_atomic_reward_request.sql is applied remotely.
  const quizCorrect = Number(kid.quiz_total_correct ?? 0);
  if (quizCorrect < 3) {
    const { count: questsCompleted, error: qErr } = await admin
      .from("quest_completions")
      .select("id", { count: "exact", head: true })
      .eq("kid_id", kid.id);
    if (qErr) return jsonError(`Failed to verify reward unlock: ${qErr.message}`, 500);
    if ((questsCompleted ?? 0) < 1) {
      return jsonError("Complete at least 1 quest to unlock rewards.", 403);
    }
  }

  const { data: pendingRows, error: pendingErr } = await admin
    .from("rewards")
    .select("name, cost")
    .eq("kid_id", kid.id)
    .eq("status", "requested");
  if (pendingErr) return jsonError(`Failed to check existing reward requests: ${pendingErr.message}`, 500);
  const existing = pendingRows ?? [];
  if (existing.some((row) => String(row.name || "").trim().toLowerCase() === rewardName.toLowerCase())) {
    return jsonError("You already requested this reward. Wait for your parent to review it.", 409);
  }
  const pendingCost = existing.reduce((sum, row) => sum + Number(row.cost || 0), 0);
  const currentCoins = Number(kid.coins);
  if (pendingCost + cost > currentCoins) {
    return jsonError(
      pendingCost > 0
        ? `Not enough available points (have ${currentCoins}, ${pendingCost} pending, need ${cost})`
        : `Not enough points (have ${currentCoins}, need ${cost})`,
      400,
    );
  }
  const { error } = await admin.from("rewards").insert({ kid_id: kid.id, name: rewardName, cost, status: "requested" });
  if (error) {
    if (error.code === "23505") {
      return jsonError("You already requested this reward. Wait for your parent to review it.", 409);
    }
    return jsonError(`Failed to create reward request: ${error.message}`, 500);
  }
  await notifyParent(admin, kid.parent_id as string, kid.id as string, "REWARD",
    `${kid.name} wants "${rewardName}" (${cost} pts)`);
  return jsonOk({ ok: true });
}

async function handleLoanRepay(admin: Admin, params: Record<string, unknown>, requestId: string) {
  if (!(validAmount(params.amount, 0.5))) return jsonError("Invalid amount", 400);
  const loanId = typeof params.loanId === "string" ? params.loanId : "";
  const amount = Number(params.amount);
  const kid = await getKid(admin, params.code, requestId);
  const { data, error } = await admin.rpc("kid_repay_loan", {
    p_kid_id: kid.id,
    p_loan_id: loanId,
    p_amount: amount,
  });
  if (error) return handleRpcError(error);
  return jsonOk({
    ok: true,
    paid: Number(data?.paid ?? amount),
    fullyRepaid: Boolean(data?.fullyRepaid),
    trustDelta: Number(data?.trustDelta ?? 0),
  });
}

async function handleSadaqah(admin: Admin, params: Record<string, unknown>, requestId: string) {
  const amount = Number(params.amount);
  const cause = SADAQAH_CAUSES.find((name) => name === params.cause);
  if (!cause) return jsonError("Choose a Sadaqah cause", 400);
  if (!validAmount(params.amount, 1, 10000)) return jsonError("Invalid amount", 400);
  const kid = await getKid(admin, params.code, requestId);
  const { data, error } = await admin.rpc("kid_give_sadaqah", {
    p_kid_id: kid.id,
    p_amount: amount,
    p_cause: cause || null,
  });
  if (error) return handleRpcError(error);
  return jsonOk({ ok: true, ...(data ?? {}) });
}

async function handleMarkNotificationsRead(admin: Admin, params: Record<string, unknown>, requestId: string) {
  const kid = await getKid(admin, params.code, requestId);
  const { error } = await admin
    .from("kid_notifications")
    .update({ read: true })
    .eq("kid_id", kid.id)
    .eq("read", false);

  if (error) {
    console.error(`[kid-finance][${requestId}] mark-notifications-read failed: ${error.message}`);
    return jsonError(`Failed to mark notifications read: ${error.message}`, 500);
  }

  return jsonOk({ ok: true });
}

async function handleContributeGoal(admin: Admin, params: Record<string, unknown>, requestId: string) {
  if (!(validAmount(params.amount))) return jsonError("Invalid amount", 400);
  const goalId = typeof params.goalId === "string" ? params.goalId : "";
  const amount = Number(params.amount);
  const kid = await getKid(admin, params.code, requestId);
  const { data, error } = await admin.rpc("kid_contribute_goal", {
    p_kid_id: kid.id,
    p_goal_id: goalId,
    p_amount: amount,
  });
  if (error) return handleRpcError(error);
  return jsonOk({
    ok: true,
    added: Number(data?.added ?? amount),
    saved: Number(data?.saved ?? 0),
  });
}

async function handleCreateGoal(admin: Admin, params: Record<string, unknown>, requestId: string) {
  if (!(validAmount(params.target, 1))) return jsonError("Invalid amount", 400);
  const name = typeof params.name === "string" ? params.name : "";
  const emoji = typeof params.emoji === "string" ? params.emoji : "🎯";
  const target = Number(params.target);
  const kid = await getKid(admin, params.code, requestId);
  const { data, error } = await admin.rpc("kid_create_goal", {
    p_kid_id: kid.id,
    p_name: name,
    p_emoji: emoji,
    p_target: target,
  });
  if (error) return handleRpcError(error);
  return jsonOk({ ok: true, goalId: data });
}

async function handleUpdateGoal(admin: Admin, params: Record<string, unknown>, requestId: string) {
  if (!(params.target === undefined || validAmount(params.target, 1))) return jsonError("Invalid amount", 400);
  const goalId = typeof params.goalId === "string" ? params.goalId : "";
  const name = typeof params.name === "string" ? params.name : "";
  const emoji = typeof params.emoji === "string" ? params.emoji : "🎯";
  const target = Number(params.target);
  const kid = await getKid(admin, params.code, requestId);
  const { data, error } = await admin.rpc("kid_update_goal", {
    p_kid_id: kid.id,
    p_goal_id: goalId,
    p_name: name,
    p_emoji: emoji,
    p_target: target,
  });
  if (error) return handleRpcError(error);
  return jsonOk({ ok: true, ...(data ?? {}) });
}

async function handleDeleteGoal(admin: Admin, params: Record<string, unknown>, requestId: string) {
  const goalId = typeof params.goalId === "string" ? params.goalId : "";
  const kid = await getKid(admin, params.code, requestId);
  const { data, error } = await admin.rpc("kid_delete_goal", {
    p_kid_id: kid.id,
    p_goal_id: goalId,
  });
  if (error) return handleRpcError(error);
  return jsonOk({ ok: true, ...(data ?? {}) });
}

async function handleSetCardControls(admin: Admin, params: Record<string, unknown>, requestId: string) {
  const kid = await getKid(admin, params.code, requestId);
  if (params.frozen !== undefined && typeof params.frozen !== "boolean") {
    return jsonError("Field 'frozen' must be a boolean", 400);
  }
  if (params.dailyLimit !== undefined && !validAmount(params.dailyLimit)) {
    return jsonError("Field 'dailyLimit' must be a number", 400);
  }
  if (params.onlineEnabled !== undefined && typeof params.onlineEnabled !== "boolean") {
    return jsonError("Field 'onlineEnabled' must be a boolean", 400);
  }

  const { data, error } = await admin.rpc("kid_set_card_controls", {
    p_kid_id: kid.id,
    p_frozen: params.frozen !== undefined ? params.frozen : null,
    p_daily_limit: params.dailyLimit !== undefined ? params.dailyLimit : null,
    p_online_enabled: params.onlineEnabled !== undefined ? params.onlineEnabled : null,
  });
  if (error) return handleRpcError(error);
  return jsonOk(data);
}

async function handleUpdateProfile(admin: Admin, params: Record<string, unknown>, requestId: string) {
  const kid = await getKid(admin, params.code, requestId);
  const updates: Record<string, unknown> = {};

  const check = validateBirthdayUpdate(kid as any, params);
  if (!check.allowed) {
    return jsonError(check.error || "Invalid birthday", 400);
  }
  if (check.updates && Object.keys(check.updates).length > 0) {
    Object.assign(updates, check.updates);
  }

  if (params.bio !== undefined) updates.bio = typeof params.bio === "string" ? params.bio.slice(0, 150) : null;
  if (Object.keys(updates).length > 0) {
    const { error } = await admin.from("kids").update(updates).eq("id", kid.id);
    if (error) return jsonError(`Failed to update profile: ${error.message}`, 500);
  }
  return jsonOk({ ok: true });
}

async function handleUploadAvatar(admin: Admin, params: Record<string, unknown>, requestId: string) {
  const base64Image = typeof params.base64Image === "string" ? params.base64Image : "";
  if (!base64Image) return jsonError("Missing base64Image", 400);
  const kid = await getKid(admin, params.code, requestId);
  const matches = base64Image.match(/^data:([A-Za-z-+/]+);base64,(.+)$/);
  if (!matches || matches.length !== 3) return jsonError("Invalid base64 image format", 400);
  const base64Data = matches[2];
  let bytes: Uint8Array;
  try {
    const binaryString = atob(base64Data);
    bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
  } catch (e) { return jsonError("Failed to decode base64 image", 400, e); }
  const image = validateAvatarImage(bytes);
  if (image.error) return jsonError(image.error, image.status);
  const contentType = image.contentType;
  const path = `kids/${kid.id}/${crypto.randomUUID()}.${image.extension}`;
  const { error: uploadError } = await admin.storage.from("avatars").upload(path, bytes, { contentType, upsert: false });
  if (uploadError) return jsonError(`Storage upload failed: ${uploadError.message}`, 500);
  const { data: publicUrlData } = admin.storage.from("avatars").getPublicUrl(path);
  const avatarUrl = publicUrlData?.publicUrl;
  if (!avatarUrl) return jsonError("Failed to get public URL after upload", 500);
  const { error: updateErr } = await admin.from("kids").update({ avatar: avatarUrl }).eq("id", kid.id);
  if (updateErr) return jsonError(`Failed to save avatar URL: ${updateErr.message}`, 500);
  if (typeof kid.avatar === "string") {
    let oldPath: string | undefined;
    try {
      const previous = new URL(kid.avatar);
      const current = new URL(avatarUrl);
      const prefix = "/storage/v1/object/public/avatars/";
      if (previous.origin === current.origin && previous.pathname.startsWith(prefix)) {
        const candidate = decodeURIComponent(previous.pathname.slice(prefix.length));
        if ((candidate.startsWith(`kids/${kid.id}/`) || candidate.startsWith(`${kid.id}-`)) &&
            !candidate.split("/").some(part => part === ".." || part === ".")) oldPath = candidate;
      }
    } catch { /* Previous avatar may be an emoji or an icon. */ }
    if (oldPath) {
      try {
        const { error } = await admin.storage.from("avatars").remove([oldPath]);
        if (error) logEvent({ event: "avatar-cleanup-failed", requestId, kidId: kid.id, status: 500 });
      } catch {
        logEvent({ event: "avatar-cleanup-failed", requestId, kidId: kid.id, status: 500 });
      }
    }
  }
  logEvent({ event: "avatar-saved", requestId, kidId: kid.id, status: 200 });
  return jsonOk({ avatarUrl });
}

async function handlePennyChat(admin: Admin, params: Record<string, unknown>, requestId: string) {
  const kid = await getKid(admin, params.code, requestId, true);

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


  // Meme jokes are a fixed set, so no AI call and no quota are used.
  if (isJokeRequest(message)) {
    const { data: jokeAge } = await admin.rpc("kid_age_group", { p_kid_id: kid.id });
    return jsonOk({ reply: jokeReply(jokeAge), thinking: false, intent: "education" });
  }

  const rawDailyLimit = Deno.env.get("PENNY_DAILY_LIMIT");
  const dailyLimit = rawDailyLimit && !isNaN(Number(rawDailyLimit)) && Number(rawDailyLimit) > 0
    ? Number(rawDailyLimit)
    : DEFAULT_PENNY_DAILY_LIMIT;

  const rawMaxTokens = Deno.env.get("PENNY_MAX_TOKENS");
  const configuredMaxTokens = rawMaxTokens && !isNaN(Number(rawMaxTokens)) && Number(rawMaxTokens) > 0
    ? Number(rawMaxTokens)
    : undefined;


  const plan = await minimizePennyQuestion(admin, kid, message, params.context && typeof params.context === "object" ? params.context as Record<string, unknown> : {}, undefined, { asker: "child", knownNames: () => getPennyKnownNames(admin, kid.parent_id) });
  logEvent(plan.audit);
  if (plan.localReply) return jsonOk({ reply: plan.localReply, thinking: false, intent: plan.intent });
  // 1. Check API key (503 if not set up; do not burn quota)
  const apiKey = Deno.env.get("DEEPSEEK_API_KEY");
  if (!apiKey || apiKey.trim() === "") {
    return jsonError("Penny AI is not set up yet", 503);
  }

  const isThinking = params.thinking !== false;
  const contextLines = Object.keys(plan.fields).length ? [JSON.stringify(plan.fields)] : [];
  const { data: ageGroup } = await admin.rpc("kid_age_group", { p_kid_id: kid.id });
  const system = kidSystemPrompt(ageGroup || "10-12");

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

  const limited = await pennyGlobalLimit(admin, corsHeaders);
  if (limited) return limited;

  // 3. Consume quota atomically in DB
  const { data: remaining, error: quotaErr } = await admin.rpc("kid_consume_penny_quota", {
    p_kid_id: kid.id,
    p_limit: dailyLimit,
  });
  if (quotaErr) {
    return handleRpcError(quotaErr);
  }


  // 4. Call DeepSeek via shared callPenny
  try {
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

// ---------------------------------------------------------------------------
// Family Transfer Handlers
// ---------------------------------------------------------------------------


async function resolveParentInfo(admin: Admin, parentId: string): Promise<{ id: string; name: string; avatar: string }> {
  let comfortName: string | null = null;
  try {
    const { data: authUser } = await admin.auth.admin.getUserById(parentId);
    if (authUser?.user?.user_metadata?.comfort_name) {
      comfortName = String(authUser.user.user_metadata.comfort_name).trim();
    }
  } catch (_e) {}

  const { data: profile } = await admin
    .from("profiles")
    .select("id, display_name, avatar")
    .eq("id", parentId)
    .maybeSingle();

  const name = comfortName || profile?.display_name || "Parent";
  const avatar = profile?.avatar || "👨‍👩‍👧";
  return { id: parentId, name, avatar };
}

export async function handleUnlock(admin: Admin, params: Record<string, unknown>, requestId: string) {
  const kid = await getKid(admin, params.code, requestId);
  const pinCheck = await checkKidPin(admin, kid, params.pin);
  if (!pinCheck.ok) {
    return jsonError(pinCheck.error || "PIN verification failed", pinCheck.status || 400);
  }
  console.log(`[kid-finance][${requestId}] handleUnlock kid=${kid.id}`);
  return jsonOk({ ok: true });
}

async function handleTransferRecipients(admin: Admin, params: Record<string, unknown>, requestId: string) {
  const kid = await getKid(admin, params.code, requestId);

  const { data: siblings, error: sibErr } = await admin
    .from("kids")
    .select("id, name, comfort_name, avatar")
    .eq("parent_id", kid.parent_id)
    .neq("id", kid.id)
    .order("name");

  if (sibErr) return jsonError(`DB error: ${sibErr.message}`, 500);

  const parent = kid.parent_id ? await resolveParentInfo(admin, kid.parent_id as string) : null;

  const { data: usedToday, error: usedErr } = await admin.rpc("kid_transfer_out_today", {
    p_kid_id: kid.id,
  });

  if (usedErr) return jsonError(`DB error: ${usedErr.message}`, 500);

  console.log(`[kid-finance][${requestId}] handleTransferRecipients kid=${kid.id} siblings=${siblings?.length ?? 0}`);

  return jsonOk({
    siblings: siblings ?? [],
    parent,
    balance: Number(kid.balance || 0),
    dailyLimit: 50,
    usedToday: Number(usedToday || 0),
  });
}

async function handleTransfer(admin: Admin, params: Record<string, unknown>, requestId: string) {
  const kid = await getKid(admin, params.code, requestId);

  const pinCheck = await checkKidPin(admin, kid, params.pin);
  if (!pinCheck.ok) {
    return jsonError(pinCheck.error || "PIN verification failed", pinCheck.status || 403);
  }

  const recipientKind = typeof params.recipientKind === "string" ? params.recipientKind : "";
  const recipientId = typeof params.recipientId === "string" ? params.recipientId : "";
  const amount = Number(params.amount);
  const note = typeof params.note === "string" ? params.note.trim() : null;

  if (!validAmount(params.amount, 1)) {
    return jsonError("Invalid amount", 400);
  }

  console.log(`[kid-finance][${requestId}] handleTransfer kid=${kid.id} kind=${recipientKind} recipient=${recipientId} amount=${amount}`);

  if (recipientKind === "kid") {
    if (!recipientId) return jsonError("Missing recipient ID", 400);
    const { data, error } = await admin.rpc("kid_send_to_sibling", {
      p_kid_id: kid.id,
      p_to_kid_id: recipientId,
      p_amount: amount,
      p_note: note,
    });
    if (error) return handleRpcError(error);
    return jsonOk({ ok: true, balance: data?.balance, status: "completed" });
  } else if (recipientKind === "parent") {
    if (recipientId && recipientId !== kid.parent_id) {
      return jsonError("You can only send money to your family.", 400);
    }
    const parentInfo = await resolveParentInfo(admin, kid.parent_id as string);
    const { data, error } = await admin.rpc("kid_send_to_parent", {
      p_kid_id: kid.id,
      p_amount: amount,
      p_note: note,
      p_parent_label: parentInfo.name,
    });
    if (error) return handleRpcError(error);
    return jsonOk({ ok: true, balance: data?.balance, status: "completed" });
  } else {
    return jsonError("Invalid recipient type", 400);
  }
}

async function handleCompleteChore(admin: Admin, params: Record<string, unknown>, requestId: string) {
  const kid = await getKid(admin, params.code, requestId);
  const choreId = typeof params.choreId === "string" ? params.choreId.trim() : "";
  if (!UUID_RE.test(choreId)) return jsonError("Invalid chore ID", 400);

  const { data, error } = await admin.rpc("kid_complete_chore", {
    p_kid_id: kid.id,
    p_chore_id: choreId,
  });
  if (error) return handleRpcError(error);
  if (kid.parent_id) {
    await sendPushToSubscriptions(admin, { parentId: String(kid.parent_id) }, {
      title: "Chore completed",
      body: `${String(kid.name ?? "Your child")} finished ${typeof data?.title === "string" ? data.title : "a chore"}`,
      url: "/parent/approvals",
      tag: `chore-done-${choreId}`,
    });
  }
  return jsonOk({ chore: data });
}

async function handleSavePushSubscription(admin: Admin, params: Record<string, unknown>, requestId: string) {
  const kid = await getKid(admin, params.code, requestId, true);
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
    return jsonError("Invalid push subscription", 400);
  }
  const userAgent = typeof params.userAgent === "string" ? params.userAgent.slice(0, 200) : null;
  const { error } = await admin.from("push_subscriptions").upsert(
    {
      parent_id: null,
      kid_id: kid.id,
      role: "kid",
      endpoint,
      p256dh,
      auth,
      user_agent: userAgent,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "endpoint" },
  );
  if (error) return jsonError("Could not save push subscription", 500);
  return jsonOk({ ok: true });
}

async function handleRemovePushSubscription(admin: Admin, params: Record<string, unknown>, requestId: string) {
  const kid = await getKid(admin, params.code, requestId, true);
  const endpoint = typeof params.endpoint === "string" ? params.endpoint.trim() : "";
  let q = admin.from("push_subscriptions").delete().eq("kid_id", kid.id).eq("role", "kid");
  if (endpoint) q = q.eq("endpoint", endpoint);
  const { error } = await q;
  if (error) return jsonError("Could not remove push subscription", 500);
  return jsonOk({ ok: true });
}

async function handleGetPushStatus(admin: Admin, params: Record<string, unknown>, requestId: string) {
  const kid = await getKid(admin, params.code, requestId, true);
  const { count, error } = await admin
    .from("push_subscriptions")
    .select("id", { count: "exact", head: true })
    .eq("kid_id", kid.id)
    .eq("role", "kid");
  if (error) return jsonError("Could not check push status", 500);
  return jsonOk({ count: count ?? 0, configured: Boolean(getVapidConfig()) });
}
