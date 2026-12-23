import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { hashPin, verifyStoredPin } from "./pin.ts";
import {
  startPinRecovery,
  checkPinRecovery,
  completePinRecovery,
} from "./pin-recovery.ts";

const TEST_SECRET = "test-service-role-secret-for-pin-recovery";

function makeFakeJwt(payload: Record<string, unknown>): string {
  const b64 = (obj: Record<string, unknown>) =>
    btoa(JSON.stringify(obj)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  return `Bearer ${b64({ alg: "HS256", typ: "JWT" })}.${b64(payload)}.fakesig`;
}

function makeFakeAdmin(parentId: string, initialHash: string) {
  const pins = new Map<string, { pin_hash: string; failed_attempts: number; locked_until: string | null }>([
    [parentId, { pin_hash: initialHash, failed_attempts: 5, locked_until: new Date(Date.now() + 900_000).toISOString() }],
  ]);
  const sessions = new Set<string>(["old-pin-session-1", "old-pin-session-2"]);
  const rateLimits = new Map<string, number>();

  const admin = {
    pins,
    sessions,
    rateLimits,
    from(table: string) {
      if (table === "commander_pins") {
        let eqParent = "";
        const builder: any = {
          select() { return builder; },
          eq(_col: string, val: string) { eqParent = val; return builder; },
          maybeSingle() {
            const row = pins.get(eqParent);
            return Promise.resolve({ data: row ? { parent_id: eqParent, ...row } : null, error: null });
          },
        };
        return builder;
      }
      if (table === "rate_limits") {
        const filters: Record<string, string> = {};
        const builder: any = {
          select() { return builder; },
          eq(col: string, val: string) { filters[col] = val; return builder; },
          maybeSingle() {
            const key = `${filters.bucket}:${filters.key}:${filters.window_start}`;
            const hits = rateLimits.get(key);
            return Promise.resolve({ data: hits !== undefined ? { hits } : null, error: null });
          },
        };
        return builder;
      }
      throw new Error(`unexpected table ${table}`);
    },
    rpc(name: string, args: Record<string, unknown>) {
      if (name === "rate_limit_hit") {
        const bucket = String(args.p_bucket);
        const key = String(args.p_key);
        const limit = Number(args.p_limit);
        const winSec = Number(args.p_window_seconds);
        const windowMs = Math.floor(Date.now() / (winSec * 1000)) * winSec * 1000;
        const composite = `${bucket}:${key}:${new Date(windowMs).toISOString()}`;
        const next = (rateLimits.get(composite) ?? 0) + 1;
        rateLimits.set(composite, next);
        return Promise.resolve({
          data: { allowed: next <= limit, hits: next, retryAfter: winSec },
          error: null,
        });
      }
      if (name === "parent_pin_attempt_succeeded") {
        const row = pins.get(String(args.p_parent_id));
        if (row) {
          row.failed_attempts = 0;
          row.locked_until = null;
          if (typeof args.p_new_hash === "string") row.pin_hash = args.p_new_hash;
        }
        return Promise.resolve({ data: null, error: null });
      }
      if (name === "parent_pin_sessions_clear") {
        sessions.clear();
        return Promise.resolve({ data: null, error: null });
      }
      return Promise.resolve({ data: null, error: { message: `unexpected rpc ${name}` } });
    },
  };

  const issueSession = async (_admin: any, _parentId: string) => {
    sessions.add("fresh-pin-session");
    return {
      pinSession: "fresh-pin-session",
      pinSessionExpiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
    };
  };

  return { admin, issueSession };
}

Deno.test("valid fresh OAuth sign-in resets PIN, clears lockout, revokes sessions, rejects old PIN and replay", async () => {
  const parentId = "parent-uuid-1";
  const oldHash = await hashPin("123456");
  const { admin, issueSession } = makeFakeAdmin(parentId, oldHash);

  const now = Date.now();
  const oldAuthHeader = makeFakeJwt({ session_id: "sess-old", amr: [{ timestamp: Math.floor((now - 600_000) / 1000) }] });
  const oldUser = { id: parentId, last_sign_in_at: new Date(now - 600_000).toISOString() };

  // 1. Start recovery while sitting at locked gate
  const started = await startPinRecovery(admin, oldUser, oldAuthHeader, TEST_SECRET, now);
  assertEquals(started.ok, true);
  if (!started.ok) return;

  // 2. Old session / refreshed token with same session_id cannot pass check or complete
  const sameSessionHeader = makeFakeJwt({ session_id: "sess-old", amr: [{ timestamp: Math.floor((now + 5_000) / 1000) }] });
  const sameCheck = await checkPinRecovery(
    admin,
    { id: parentId, last_sign_in_at: new Date(now + 5_000).toISOString() },
    sameSessionHeader,
    { recoveryToken: started.data.recoveryToken },
    TEST_SECRET,
    now + 5_000,
  );
  assertEquals(sameCheck.valid, false);

  // 3. Different parent account is rejected
  const freshNow = now + 30_000;
  const freshHeader = makeFakeJwt({ session_id: "sess-new", amr: [{ timestamp: Math.floor(freshNow / 1000) }] });
  const freshUser = { id: parentId, last_sign_in_at: new Date(freshNow).toISOString() };
  const wrongAccount = await completePinRecovery(
    admin,
    { id: "other-parent", last_sign_in_at: new Date(freshNow).toISOString() },
    freshHeader,
    { pin: "654321", recoveryToken: started.data.recoveryToken },
    TEST_SECRET,
    issueSession,
    freshNow,
  );
  assertEquals(wrongAccount.ok, false);
  if (!wrongAccount.ok) assertEquals(wrongAccount.status, 403);

  // 4. Stale last_sign_in_at (before recovery started) is rejected even with new session_id
  const staleUser = { id: parentId, last_sign_in_at: new Date(now - 60_000).toISOString() };
  const staleHeader = makeFakeJwt({ session_id: "sess-new-stale", amr: [{ timestamp: Math.floor((now - 60_000) / 1000) }] });
  const staleRes = await completePinRecovery(
    admin,
    staleUser,
    staleHeader,
    { pin: "654321", recoveryToken: started.data.recoveryToken },
    TEST_SECRET,
    issueSession,
    freshNow,
  );
  assertEquals(staleRes.ok, false);
  if (!staleRes.ok) assertEquals(staleRes.status, 403);

  // 5. pin_hash injection and invalid PIN format rejected
  const injRes = await completePinRecovery(
    admin,
    freshUser,
    freshHeader,
    { pin: "654321", pin_hash: "fake", recoveryToken: started.data.recoveryToken },
    TEST_SECRET,
    issueSession,
    freshNow,
  );
  assertEquals(injRes.ok, false);
  if (!injRes.ok) assertEquals(injRes.status, 400);

  const badFmt = await completePinRecovery(
    admin,
    freshUser,
    freshHeader,
    { pin: "1234", recoveryToken: started.data.recoveryToken },
    TEST_SECRET,
    issueSession,
    freshNow,
  );
  assertEquals(badFmt.ok, false);
  if (!badFmt.ok) assertEquals(badFmt.status, 400);

  // 6. Check passes for valid fresh Google sign-in
  const checkOk = await checkPinRecovery(
    admin,
    freshUser,
    freshHeader,
    { recoveryToken: started.data.recoveryToken },
    TEST_SECRET,
    freshNow,
  );
  assertEquals(checkOk.valid, true);

  // 7. Complete recovery succeeds, replaces hash, clears lockout, revokes old sessions, issues fresh session
  const done = await completePinRecovery(
    admin,
    freshUser,
    freshHeader,
    { pin: "654321", recoveryToken: started.data.recoveryToken },
    TEST_SECRET,
    issueSession,
    freshNow,
  );
  assertEquals(done.ok, true);
  if (!done.ok) return;
  assertEquals(done.data.pinSession, "fresh-pin-session");
  assertEquals(admin.sessions.has("old-pin-session-1"), false);
  assertEquals(admin.sessions.has("old-pin-session-2"), false);
  assertEquals(admin.sessions.has("fresh-pin-session"), true);

  const updatedRow = admin.pins.get(parentId)!;
  assertEquals(updatedRow.failed_attempts, 0);
  assertEquals(updatedRow.locked_until, null);
  assertEquals((await verifyStoredPin("123456", updatedRow.pin_hash)).valid, false);
  assertEquals((await verifyStoredPin("654321", updatedRow.pin_hash)).valid, true);

  // 8. Replaying the same recovery token is rejected
  const replay = await completePinRecovery(
    admin,
    freshUser,
    freshHeader,
    { pin: "999999", recoveryToken: started.data.recoveryToken },
    TEST_SECRET,
    issueSession,
    freshNow + 1_000,
  );
  assertEquals(replay.ok, false);
  if (!replay.ok) assertEquals(replay.status, 403);
});

Deno.test("missing, tampered, and expired recovery tokens are rejected", async () => {
  const parentId = "parent-uuid-2";
  const { admin, issueSession } = makeFakeAdmin(parentId, await hashPin("112233"));
  const now = Date.now();
  const oldHeader = makeFakeJwt({ session_id: "s1" });
  const freshHeader = makeFakeJwt({ session_id: "s2", amr: [{ timestamp: Math.floor((now + 2_000) / 1000) }] });
  const user = { id: parentId, last_sign_in_at: new Date(now + 2_000).toISOString() };

  const missing = await completePinRecovery(admin, user, freshHeader, { pin: "654321" }, TEST_SECRET, issueSession, now + 2_000);
  assertEquals(missing.ok, false);

  const started = await startPinRecovery(admin, user, oldHeader, TEST_SECRET, now);
  assertEquals(started.ok, true);
  if (!started.ok) return;

  const tampered = await completePinRecovery(
    admin,
    user,
    freshHeader,
    { pin: "654321", recoveryToken: started.data.recoveryToken.slice(0, -1) + (started.data.recoveryToken.endsWith("a") ? "b" : "a") },
    TEST_SECRET,
    issueSession,
    now + 2_000,
  );
  assertEquals(tampered.ok, false);

  const expired = await completePinRecovery(
    admin,
    user,
    freshHeader,
    { pin: "654321", recoveryToken: started.data.recoveryToken },
    TEST_SECRET,
    issueSession,
    now + 11 * 60 * 1000,
  );
  assertEquals(expired.ok, false);
});
