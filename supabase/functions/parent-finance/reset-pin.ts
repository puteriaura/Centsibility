import { genCode } from "../_shared/access-code.ts";
import { revokeAllKidSessions } from "../_shared/kid-session.ts";
import { hashKey } from "../_shared/rate-limit.ts";
import { normalizeUsername } from "../_shared/username.ts";

export type ResetKidPinResult =
  | {
    ok: true;
    data: {
      ok: true;
      kidId: string;
      name: string;
      username: string | null;
      loginCode: string;
    };
  }
  | { ok: false; status: number; error: string };

export async function resetKidPin(
  admin: any,
  parentId: string,
  params: { kidId?: string },
): Promise<ResetKidPinResult> {
  if (!params.kidId) return { ok: false, status: 400, error: "kidId is required" };
  const { data: kid, error: kidErr } = await admin
    .from("kids")
    .select("id, name, username")
    .eq("id", params.kidId)
    .eq("parent_id", parentId)
    .maybeSingle();
  if (kidErr) return { ok: false, status: 500, error: kidErr.message };
  if (!kid) return { ok: false, status: 404, error: "Child account not found" };

  let code = genCode();
  for (let i = 0; i < 5; i++) {
    const { data: existing } = await admin.from("kids").select("id").eq("login_code", code).maybeSingle();
    if (!existing) break;
    code = genCode();
  }

  // Note: has_pin is a generated column (hashed_pin is not null) and updates automatically.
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
  if (updateErr) return { ok: false, status: 500, error: updateErr.message };

  await revokeAllKidSessions(admin, kid.id);

  const normalizedUsername = typeof kid.username === "string" && kid.username.trim()
    ? normalizeUsername(kid.username)
    : null;
  if (normalizedUsername && typeof admin?.from === "function") {
    try {
      await admin
        .from("rate_limits")
        .delete()
        .eq("bucket", "login-username")
        .eq("key", await hashKey(normalizedUsername));
    } catch {
      // Best-effort clear of prior pre-auth login-username rate-limit hits.
    }
  }

  return {
    ok: true,
    data: { ok: true, kidId: kid.id, name: kid.name, username: normalizedUsername, loginCode: code },
  };
}
