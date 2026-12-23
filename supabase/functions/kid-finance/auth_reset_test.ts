import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import bcrypt from "npm:bcryptjs@3.0.3";
import { loginKid, verifyKidAccessCode, setKidInitialPin } from "./auth.ts";
import { resetKidPin } from "../parent-finance/reset-pin.ts";
import { resolveKidSession, revokeKidSession, issueKidSession } from "../_shared/kid-session.ts";
import { preAuthLimit } from "../_shared/rate-limit.ts";

interface KidRow {
  id: string;
  parent_id: string;
  name: string;
  comfort_name: string | null;
  username: string | null;
  hashed_pin: string | null;
  login_code: string | null;
  login_code_expires_at: string | null;
  failed_login_attempts: number;
  locked_until: string | null;
  birth_date: string | null;
  birth_year: number | null;
  has_pin?: boolean;
}

interface SessionRow {
  id: string;
  kid_id: string;
  token_hash: string;
  created_at: string;
  last_seen_at: string;
  expires_at: string;
  revoked_at: string | null;
}

function makeFakeSupabase(initialKids: KidRow[]) {
  const kids: KidRow[] = initialKids.map((k) => ({ ...k }));
  const sessions: SessionRow[] = [];
  const rateLimits = new Map<string, number>();

  const withDerived = (k: KidRow): KidRow => ({ ...k, has_pin: k.hashed_pin !== null });

  const admin = {
    rpc(name: string, args: Record<string, unknown>) {
      if (name === "rate_limit_hit") {
        const bucket = String(args.p_bucket);
        const key = String(args.p_key);
        const limit = Number(args.p_limit);
        const windowSeconds = Number(args.p_window_seconds);
        const windowMs = Math.floor(Date.now() / (windowSeconds * 1000)) * windowSeconds * 1000;
        const composite = `${bucket}:${key}:${new Date(windowMs).toISOString()}`;
        const next = (rateLimits.get(composite) ?? 0) + 1;
        rateLimits.set(composite, next);
        return Promise.resolve({
          data: { allowed: next <= limit, hits: next, retryAfter: windowSeconds },
          error: null,
        });
      }
      if (name === "kid_session_create") {
        const kid = kids.find((k) => k.id === args.p_kid_id);
        if (!kid || !kid.hashed_pin || kid.hashed_pin !== args.p_expected_pin_hash) {
          return Promise.resolve({ data: null, error: { message: "session_invalid" } });
        }
        const nowIso = new Date().toISOString();
        sessions.push({
          id: crypto.randomUUID(),
          kid_id: kid.id,
          token_hash: String(args.p_token_hash),
          created_at: nowIso,
          last_seen_at: nowIso,
          expires_at: new Date(Date.now() + 30 * 86400_000).toISOString(),
          revoked_at: null,
        });
        return Promise.resolve({ data: null, error: null });
      }
      return Promise.resolve({ data: null, error: { message: `unexpected rpc ${name}` } });
    },
    from(table: string) {
      if (table === "rate_limits") {
        const filters: Record<string, string> = {};
        const builder: any = {
          select() { return builder; },
          delete() {
            const delBuilder: any = {
              eq(col: string, val: string) {
                filters[col] = val;
                return delBuilder;
              },
              then(resolve: (v: { error: null }) => void) {
                if (filters.bucket && filters.key) {
                  const prefix = `${filters.bucket}:${filters.key}:`;
                  for (const k of [...rateLimits.keys()]) {
                    if (k.startsWith(prefix)) rateLimits.delete(k);
                  }
                }
                return Promise.resolve({ error: null }).then(resolve);
              },
            };
            return delBuilder;
          },
          eq(col: string, val: string) {
            filters[col] = val;
            return builder;
          },
          maybeSingle() {
            const composite = `${filters.bucket}:${filters.key}:${filters.window_start}`;
            const hits = rateLimits.get(composite);
            return Promise.resolve({ data: hits !== undefined ? { hits } : null, error: null });
          },
        };
        return builder;
      }

      if (table === "kid_sessions") {
        const eqs: Record<string, unknown> = {};
        const isNulls: string[] = [];
        const gts: Array<[string, string]> = [];
        let mode: "select" | "update" = "select";
        let patch: Record<string, unknown> = {};

        const matches = (s: SessionRow) => {
          for (const [k, v] of Object.entries(eqs)) {
            if ((s as unknown as Record<string, unknown>)[k] !== v) return false;
          }
          for (const col of isNulls) {
            if ((s as unknown as Record<string, unknown>)[col] !== null) return false;
          }
          for (const [col, val] of gts) {
            if (Date.parse(String((s as unknown as Record<string, unknown>)[col])) <= Date.parse(val)) return false;
          }
          return true;
        };

        const execUpdate = () => {
          const hit = sessions.filter(matches);
          for (const s of hit) Object.assign(s, patch);
          return hit;
        };

        const builder: any = {
          select() { return builder; },
          update(data: Record<string, unknown>) {
            mode = "update";
            patch = data;
            return builder;
          },
          eq(col: string, val: unknown) { eqs[col] = val; return builder; },
          is(col: string, val: unknown) { if (val === null) isNulls.push(col); return builder; },
          gt(col: string, val: string) { gts.push([col, val]); return builder; },
          maybeSingle() {
            const rows = mode === "update" ? execUpdate() : sessions.filter(matches);
            return Promise.resolve({ data: rows[0] ? { ...rows[0] } : null, error: null });
          },
          then(resolve: (v: { data: SessionRow[]; error: null }) => void) {
            const rows = mode === "update" ? execUpdate() : sessions.filter(matches);
            return Promise.resolve({ data: rows, error: null }).then(resolve);
          },
        };
        return builder;
      }

      if (table === "kids") {
        const eqs: Record<string, unknown> = {};
        const neqs: Record<string, unknown> = {};
        const isNulls: string[] = [];
        const gts: Array<[string, string]> = [];
        let mode: "select" | "update" = "select";
        let patch: Record<string, unknown> = {};

        const matches = (k: KidRow) => {
          for (const [col, val] of Object.entries(eqs)) {
            if ((k as unknown as Record<string, unknown>)[col] !== val) return false;
          }
          for (const [col, val] of Object.entries(neqs)) {
            if ((k as unknown as Record<string, unknown>)[col] === val) return false;
          }
          for (const col of isNulls) {
            if ((k as unknown as Record<string, unknown>)[col] !== null) return false;
          }
          for (const [col, val] of gts) {
            const raw = (k as unknown as Record<string, unknown>)[col];
            if (!raw || Date.parse(String(raw)) <= Date.parse(val)) return false;
          }
          return true;
        };

        const execUpdate = () => {
          const hit = kids.filter(matches);
          if (typeof patch.username === "string") {
            const lower = patch.username.toLowerCase();
            for (const target of hit) {
              const clash = kids.find(
                (other) => other.id !== target.id && other.username?.toLowerCase() === lower,
              );
              if (clash) return { rows: null, error: { code: "23505", message: "duplicate username" } };
            }
          }
          for (const k of hit) Object.assign(k, patch);
          return { rows: hit.map(withDerived), error: null };
        };

        const builder: any = {
          select() { return builder; },
          update(data: Record<string, unknown>) {
            mode = "update";
            patch = data;
            return builder;
          },
          eq(col: string, val: unknown) { eqs[col] = val; return builder; },
          neq(col: string, val: unknown) { neqs[col] = val; return builder; },
          is(col: string, val: unknown) { if (val === null) isNulls.push(col); return builder; },
          gt(col: string, val: string) { gts.push([col, val]); return builder; },
          maybeSingle() {
            if (mode === "update") {
              const res = execUpdate();
              return Promise.resolve({ data: res.rows?.[0] ?? null, error: res.error });
            }
            const row = kids.find(matches);
            return Promise.resolve({ data: row ? withDerived(row) : null, error: null });
          },
          then(resolve: (v: { data: KidRow[] | null; error: { code?: string; message: string } | null }) => void) {
            if (mode === "update") {
              const res = execUpdate();
              return Promise.resolve({ data: res.rows, error: res.error }).then(resolve);
            }
            return Promise.resolve({ data: kids.filter(matches).map(withDerived), error: null }).then(resolve);
          },
        };
        return builder;
      }

      throw new Error(`unexpected table ${table}`);
    },
  };

  return { admin, kids, sessions, rateLimits };
}

Deno.test("parent reset -> old PIN rejected -> access code once -> set new PIN -> login, reload & logout/re-login", async () => {
  const oldHash = await bcrypt.hash("112233", 4);
  const { admin, kids } = makeFakeSupabase([
    {
      id: "kid-1",
      parent_id: "parent-1",
      name: "Aiman",
      comfort_name: "Aiman",
      username: "aiman",
      hashed_pin: oldHash,
      login_code: null,
      login_code_expires_at: null,
      failed_login_attempts: 2,
      locked_until: null,
      birth_date: "2015-05-10",
      birth_year: 2015,
    },
  ]);
  const req = new Request("https://example.test", { headers: { "x-real-ip": "203.0.113.10" } });

  // Existing session works before reset
  const oldSession = await issueKidSession(admin, "kid-1", oldHash);
  assertEquals((await resolveKidSession(admin, oldSession))?.id, "kid-1");

  // Parent resets PIN
  const reset = await resetKidPin(admin, "parent-1", { kidId: "kid-1" });
  assertEquals(reset.ok, true);
  if (!reset.ok) return;
  assertEquals(reset.data.username, "aiman");

  // Old session is revoked and old PIN reports incomplete setup
  assertEquals(await resolveKidSession(admin, oldSession), null);
  const beforeSet = await loginKid(admin, req, { username: "aiman", pin: "112233", deviceId: "dev-a" }, "r1");
  assertEquals(beforeSet.ok, false);
  if (!beforeSet.ok) assertEquals(beforeSet.error.includes("Account setup incomplete"), true);

  // Verify access code
  const verified = await verifyKidAccessCode(admin, { loginCode: reset.data.loginCode }, "r2");
  assertEquals(verified.ok, true);
  if (verified.ok) {
    assertEquals(verified.data.username, "aiman");
    assertEquals(verified.data.needsUsername, false);
  }

  // Child sets new PIN
  const setRes = await setKidInitialPin(admin, { loginCode: reset.data.loginCode, pin: "654321" }, "r3");
  assertEquals(setRes.ok, true);
  if (!setRes.ok) return;
  assertEquals(setRes.data.username, "aiman");
  assertEquals(kids[0].login_code, null);
  assertEquals(kids[0].login_code_expires_at, null);

  // Access code cannot be reused
  const reuse = await verifyKidAccessCode(admin, { loginCode: reset.data.loginCode }, "r4");
  assertEquals(reuse.ok, false);

  // Old PIN is rejected against the new hash
  const oldPinAttempt = await loginKid(admin, req, { username: "aiman", pin: "112233", deviceId: "dev-a" }, "r5");
  assertEquals(oldPinAttempt.ok, false);
  if (!oldPinAttempt.ok) assertEquals(oldPinAttempt.error.includes("That PIN isn't right"), true);

  // Fresh login with username + new PIN succeeds and survives reload
  const freshLogin = await loginKid(admin, req, { username: "aiman", pin: "654321", deviceId: "dev-a" }, "r6");
  assertEquals(freshLogin.ok, true);
  if (!freshLogin.ok) return;
  assertEquals((await resolveKidSession(admin, freshLogin.data.code))?.id, "kid-1");

  // Logout revokes token; signing back in with username + new PIN works again
  await revokeKidSession(admin, freshLogin.data.code);
  assertEquals(await resolveKidSession(admin, freshLogin.data.code), null);
  const reLogin = await loginKid(admin, req, { username: "aiman", pin: "654321", deviceId: "dev-a" }, "r7");
  assertEquals(reLogin.ok, true);
});

Deno.test("legacy kid with username null must pick a valid unique username before consuming access code", async () => {
  const { admin, kids } = makeFakeSupabase([
    {
      id: "kid-space",
      parent_id: "parent-1",
      name: "SpaceKid",
      comfort_name: "SpaceKid",
      username: null,
      hashed_pin: await bcrypt.hash("111111", 4),
      login_code: null,
      login_code_expires_at: null,
      failed_login_attempts: 0,
      locked_until: null,
      birth_date: "2015-06-15",
      birth_year: 2015,
    },
    {
      id: "kid-other",
      parent_id: "parent-2",
      name: "Other",
      comfort_name: "Other",
      username: "taken_name",
      hashed_pin: null,
      login_code: null,
      login_code_expires_at: null,
      failed_login_attempts: 0,
      locked_until: null,
      birth_date: "2015-01-01",
      birth_year: 2015,
    },
  ]);

  const reset = await resetKidPin(admin, "parent-1", { kidId: "kid-space" });
  assertEquals(reset.ok, true);
  if (!reset.ok) return;
  assertEquals(reset.data.username, null);

  const verified = await verifyKidAccessCode(admin, { loginCode: reset.data.loginCode }, "s1");
  assertEquals(verified.ok, true);
  if (verified.ok) {
    assertEquals(verified.data.username, null);
    assertEquals(verified.data.needsUsername, true);
  }

  // Missing, invalid, and taken usernames fail WITHOUT consuming the access code
  const missing = await setKidInitialPin(admin, { loginCode: reset.data.loginCode, pin: "246810" }, "s2");
  assertEquals(missing.ok, false);
  const invalid = await setKidInitialPin(admin, { loginCode: reset.data.loginCode, pin: "246810", username: "a" }, "s3");
  assertEquals(invalid.ok, false);
  const taken = await setKidInitialPin(admin, { loginCode: reset.data.loginCode, pin: "246810", username: "taken_name" }, "s4");
  assertEquals(taken.ok, false);
  assertEquals(kids[0].login_code, reset.data.loginCode);
  assertEquals(kids[0].hashed_pin, null);

  // Valid unique username succeeds (normalized lowercase without leading @)
  const okSet = await setKidInitialPin(
    admin,
    { loginCode: reset.data.loginCode, pin: "246810", username: " @SpaceKid.26 " },
    "s5",
  );
  assertEquals(okSet.ok, true);
  if (!okSet.ok) return;
  assertEquals(okSet.data.username, "spacekid.26");

  // Login works with plain username or @mixed-case
  const req = new Request("https://example.test", { headers: { "x-real-ip": "203.0.113.11" } });
  const loginRes = await loginKid(admin, req, { username: "@SpaceKid.26", pin: "246810", deviceId: "dev-s" }, "s6");
  assertEquals(loginRes.ok, true);
});

Deno.test("prior wrong-PIN lockout and login-username limit do not block login after reset + new PIN", async () => {
  const { admin } = makeFakeSupabase([
    {
      id: "kid-lock",
      parent_id: "parent-1",
      name: "Nadia",
      comfort_name: "Nadia",
      username: "nadia",
      hashed_pin: await bcrypt.hash("123456", 4),
      login_code: null,
      login_code_expires_at: null,
      failed_login_attempts: 0,
      locked_until: null,
      birth_date: "2014-03-01",
      birth_year: 2014,
    },
  ]);
  const devAReq = new Request("https://example.test", { headers: { "x-real-ip": "203.0.113.20" } });

  // Lock Device A with 5 wrong PINs
  for (let i = 0; i < 4; i++) {
    const r = await loginKid(admin, devAReq, { username: "nadia", pin: "999999", deviceId: "dev-a" }, "l-fail");
    assertEquals(r.ok, false);
    if (!r.ok) assertEquals(r.status, 400);
  }
  const fifth = await loginKid(admin, devAReq, { username: "nadia", pin: "999999", deviceId: "dev-a" }, "l-fail-5");
  assertEquals(fifth.ok, false);
  if (!fifth.ok) assertEquals(fifth.status, 403);

  // Exhaust pre-auth login-username bucket as well
  for (let i = 0; i < 20; i++) {
    await preAuthLimit(admin, devAReq, "login", "nadia", {});
  }

  // Parent resets PIN, child sets a new PIN on Device B
  const reset = await resetKidPin(admin, "parent-1", { kidId: "kid-lock" });
  assertEquals(reset.ok, true);
  if (!reset.ok) return;
  const setRes = await setKidInitialPin(admin, { loginCode: reset.data.loginCode, pin: "654321" }, "l-set");
  assertEquals(setRes.ok, true);

  // Device A immediately passes preAuthLimit and logs in with the new PIN
  const limitedAfter = await preAuthLimit(admin, devAReq, "login", "@nadia", {});
  assertEquals(limitedAfter, null);
  const devALogin = await loginKid(admin, devAReq, { username: "nadia", pin: "654321", deviceId: "dev-a" }, "l-ok");
  assertEquals(devALogin.ok, true);

  // 5 wrong attempts on the NEW PIN still lock Device A
  for (let i = 0; i < 4; i++) {
    const r = await loginKid(admin, devAReq, { username: "nadia", pin: "111111", deviceId: "dev-a" }, "l-new-fail");
    assertEquals(r.ok, false);
    if (!r.ok) assertEquals(r.status, 400);
  }
  const newFifth = await loginKid(admin, devAReq, { username: "nadia", pin: "111111", deviceId: "dev-a" }, "l-new-fail-5");
  assertEquals(newFifth.ok, false);
  if (!newFifth.ok) assertEquals(newFifth.status, 403);
});
