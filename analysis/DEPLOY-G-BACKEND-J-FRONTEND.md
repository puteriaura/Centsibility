# DEPLOY-G: backend release G (Phase C and statement balances), then frontend release J

**Status:** plan, 8 November 2026, Asia/Kuala_Lumpur. Nothing below has been run yet.

**This document grants no authority.**

- Production steps need the owner's go-ahead, given directly to the worker. One go-ahead may cover the whole sequence, step 0 to the merge.
- Once started, follow the stop rules in section 4.
- Report once, at the end, or at the first stop.

## 1. Why

Production runs backend E (kid-finance v24, parent-finance v19, market-refresh v1, from `67e8d55`) and frontend I (`dpl_HtDWCKTQhPFjLYq941ewGdN1agzR`). The owner's 31 October phone check left these items for the backend and the statement:

| Item | Effect in production today | Plan section |
|---|---|---|
| C1 held-symbol refresh | Holdings go stale during the US session; only the post-close sweep refreshes them. | 6 |
| C2 Penny account answers | Account questions go to the AI without the numbers. | 6 |
| C3 picker sparklines | The share picker has no price charts. | 6 |
| C4 statement balances | Reports compute past months' balances from today's balance, so they are wrong. | 6 |
| Statement PDF v2 | "Print / Save PDF" prints the screen, is clumsy on iPhone and says "Digital Bank". | 12 |

The plan is `analysis/FIX-PLAN-MOBILE-PREMIUM-20261031.md`.

## 2. Release commit

The release commit is the tip of `feat/backend-g-20261107` after step 0. Record its SHA as `$sha`. It is made of:

- live `d955f9d`;
- the plan commits up to this document;
- `dc58d52`, Phase C (C1 to C3), which the orchestrator verified at STOP C;
- the step 0 commit: C4, statement PDF v2 and the two Reports fixes. The orchestrator verified C4 and the PDF at STOP C2 (plan section 12, "STOP C2 review").

`supabase/` did not change between `67e8d55` (production's source) and `d955f9d`. Confirm with `git diff --quiet 67e8d55 d955f9d -- supabase`.

## 3. What ships

### G (backend)

**Edge Functions:**

- `kid-finance`: Penny account answers (C2);
- `parent-finance`: Penny family answers (C2) and statement opening and closing balances (C4);
- `market-refresh`: the held mode (C1).

**Database:** one migration, `20261107000000_market_held_refresh.sql`.

- It adds `market_held_refresh_candidates`, a read-only function that only `service_role` may execute.
- It schedules `market-held-refresh` (`*/15 13-21 * * 1-5`, UTC), which posts `{"mode":"held"}` to market-refresh.
- It changes no table, no existing grant and no financial function.

**Secrets:** none new. The job reuses the Vault secrets `market_refresh_url` and `market_refresh_token`.

### J (frontend)

- C3 sparklines on the share picker;
- C4 on Reports: Opening and Closing Balance, with running balances from the server;
- statement PDF v2, with **Save PDF** and the share sheet, instead of `window.print()`;
- the loan PDF on the shared PDF module (same output);
- the two Reports layout fixes.

J degrades safely on backend E: Reports hide the balances and the picker shows no charts. A G rollback therefore never forces a J rollback.

### Not shipped

- `20261006100000_fund_ups_and_downs`;
- `20261009010000_market_selected_additions`.

Both stay deferred, by the owner's decision of 25 October.

## 4. Before any step

### Decisions: settled

They are recorded in `BRIEF.md` ("Releases G and J"):

1. G and J ship without the full pre-release gate, as E, F, H and I did.
2. The held refresh falls under the market data terms the owner accepted on 30 October: same providers, same shared budget of 6 attempts a minute.

### Stop rules

1. **Stop at the first failed check or unexpected result.** Write what you saw, then report. Do not improvise a fix in production.
2. **A function that answers 5xx after G2:** roll the functions back at once (section 6, item 1), then stop.
3. **A production check that fails after J is promoted:** roll the frontend back at once (section 6, item 3), then stop.
4. **No other production change** than the steps below:
   - no `--include-all`, `--prune` or `--no-verify-jwt`;
   - no deploy from ROOT;
   - no GitHub push;
   - no change to Vercel project settings, domains, protection or Git integration.
5. **No secrets or child data in output.** Never print, paste or commit a token, key, PIN, access code or secret value. Never write child names or usernames in records.

### Rules

- Run the Supabase CLI only through `C:\Users\ASUS\.supabase-centsibility\sb.cmd`.
- Run SQL only through the two helpers in section 5, "Order since 8 November". They use the same private token file and never the shared Windows vault.
- Run read-only SQL as a single SELECT, or inside `begin read only; ... rollback;`.
- Do not run G or J while another release is in progress.
- Until the end, do not merge `feat/backend-g-20261107` into ROOT's live branch.

## 5. Steps

### Order since 8 November: everything over HTTPS

**Why.** G0 stopped twice because this network blocks outbound TCP 5432 and 6543. Probes to the Supabase pooler and to `portquiz.net:5432` time out, while HTTPS works.

- In CLI 2.109.0, `migration list`, `db push` and `db query --linked` all print "Initialising login role..." and then open a Postgres connection, so all three hang here. The native backup needs that port too.
- Function deploys, `secrets`, `link` and Vercel use HTTPS.
- The Management API runs SQL over HTTPS, at `POST https://api.supabase.com/v1/projects/uoghvqciodboxhfopuip/database/query`.

**Orchestrator check, 8 November, through that endpoint, read-only:**

- the remote history has 46 versions, which are the selected folder's 47 files minus `20261107000000`, with no remote-only version;
- the extensions `pg_cron`, `pg_net` and `supabase_vault` are present;
- `cron.job` has exactly `execute-due-hibahs` and `market-close-refresh`, both active, with the expected schedules;
- both Vault names are present;
- Hibah: active 0, overdue 0;
- `market_held_refresh_candidates` does not exist yet.

**Helpers.** Save these two scripts in `$rel\`. Both read the private token file `C:\Users\ASUS\.supabase-centsibility\access-token` (the same one `sb.cmd` uses) and never print it.

`mgmt-sql.mjs` runs one SQL file and prints the HTTP status and rows. Use it for read-only checks, one SELECT per file.

    import { readFileSync } from "node:fs";
    const token = readFileSync("C:/Users/ASUS/.supabase-centsibility/access-token", "utf8").trim();
    if (!/^sbp_[0-9a-f]{40}$/.test(token)) { console.error("STOP: access token missing or malformed (value not shown)."); process.exit(1); }
    const query = readFileSync(process.argv[2], "utf8");
    const res = await fetch("https://api.supabase.com/v1/projects/uoghvqciodboxhfopuip/database/query", {
      method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify({ query }),
    });
    console.log(res.status, (await res.text()).slice(0, 4000));
    process.exitCode = res.ok ? 0 : 1;

`apply-migration.mjs` applies one migration file and records it in `supabase_migrations.schema_migrations`, as `db push` does. It sends a single request:

- the migration's statements come first, and the history row last, so the row exists only if every statement succeeded;
- `--print` shows the SQL without sending it.

    import { readFileSync } from "node:fs";
    import { basename } from "node:path";
    const file = process.argv[2];
    const [, version, name] = basename(file ?? "").match(/^(\d{14})_([a-z0-9_]+)\.sql$/) ?? [];
    if (!version) { console.error("STOP: expected <version>_<name>.sql"); process.exit(1); }
    const body = readFileSync(file, "utf8");
    const tag = "$cli_migration_body$";
    if (body.includes(tag)) { console.error("STOP: the migration contains the quote tag"); process.exit(1); }
    const query = `${body.trimEnd()}\n;\ninsert into supabase_migrations.schema_migrations (version, name, statements)\nvalues ('${version}', '${name}', array[${tag}${body}${tag}])\non conflict (version) do nothing;\n`;
    if (process.argv.includes("--print")) { console.log(query); process.exit(0); }
    const token = readFileSync("C:/Users/ASUS/.supabase-centsibility/access-token", "utf8").trim();
    if (!/^sbp_[0-9a-f]{40}$/.test(token)) { console.error("STOP: access token missing or malformed (value not shown)."); process.exit(1); }
    const res = await fetch("https://api.supabase.com/v1/projects/uoghvqciodboxhfopuip/database/query", {
      method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify({ query }),
    });
    console.log(res.status, (await res.text()).slice(0, 2000));
    process.exitCode = res.ok ? 0 : 1;

The orchestrator ran the `--print` output of `20261107000000` twice on the PGlite replay, with a history table shaped like the CLI's. The first run recorded one row with the full 1,871-byte body. The second run changed nothing.

**Order:**

1. Step 0 is done: `64a8580`.
2. **G0:** steps 1 to 3 and 6 as written. In place of steps 4 and 5, use `mgmt-sql.mjs`:
   - The history query is `select version from supabase_migrations.schema_migrations order by version;`. It must return every local version except `20261107000000`, and nothing else.
   - Then run the step 5 checks in one SELECT, as the worker's `g0-https.ps1` already writes them.
3. **G1: no fresh native backup.**
   - `pg_dump` needs port 5432.
   - The migration only adds one function and one cron job, and changes no data. Section 6 item 2 undoes it.
   - The last native backup is release E's, from 30 October.
4. **G2** as written, without the held check.
   - **Logs.** The `logs.all` endpoint was removed on 23 September (HTTP 410). Use `logs-check.mjs` below. It queries the ClickHouse `logs` table through `GET .../analytics/endpoints/logs` with `source = 'function_logs'` and a range of 24 hours or less, and prints counts only.
   - **Done 8 November.**
     - G2 deployed kid-finance 25, parent-finance 20 and market-refresh 2, and every HTTP check passed.
     - The orchestrator ran the log check: each function logged one Boot event and no event message contained "error", "uncaught", "cannot find" or "failed to boot". There was no UncaughtException.
     - The only warning was the boot check's expected "missing session token".
     - Continue at step 5.

   `logs-check.mjs`, with the function ids from G2's `functions list`:

       import { readFileSync } from "node:fs";
       const token = readFileSync("C:/Users/ASUS/.supabase-centsibility/access-token", "utf8").trim();
       if (!/^sbp_[0-9a-f]{40}$/.test(token)) { console.error("STOP: access token missing or malformed (value not shown)."); process.exit(1); }
       const ids = { "5952f8d6-b947-47ca-bc1d-856cdebf278d": "kid-finance", "dd5a4da7-b0bd-4893-ba8f-5e5bf3011b17": "parent-finance", "64b74ea5-fb2b-4dbf-8322-2b593a592ddf": "market-refresh" };
       const end = new Date(), start = new Date(end.getTime() - Number(process.argv[2] ?? 120) * 60000);
       const sql = `select log_attributes['function_id'] as function_id, log_attributes['event_type'] as event_type, log_attributes['level'] as level, count() as n,
         countIf(positionCaseInsensitive(event_message, 'error') > 0 or positionCaseInsensitive(event_message, 'uncaught') > 0 or positionCaseInsensitive(event_message, 'cannot find') > 0 or positionCaseInsensitive(event_message, 'failed to boot') > 0) as error_like
         from logs where source = 'function_logs' group by function_id, event_type, level order by function_id, event_type, level`;
       const url = `https://api.supabase.com/v1/projects/uoghvqciodboxhfopuip/analytics/endpoints/logs?iso_timestamp_start=${encodeURIComponent(start.toISOString())}&iso_timestamp_end=${encodeURIComponent(end.toISOString())}&sql=${encodeURIComponent(sql)}`;
       const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
       const body = await res.json().catch(() => ({}));
       if (!res.ok || body.error) { console.log("STOP", res.status, JSON.stringify(body.error ?? body).slice(0, 300)); process.exit(1); }
       for (const r of body.result ?? []) console.log(ids[r.function_id] ?? "other", r.event_type, r.level, "n=" + r.n, "error_like=" + r.error_like);
5. **G3 over HTTPS.**
   1. Run `node $rel\apply-migration.mjs "$rel\backend\supabase\migrations\20261107000000_market_held_refresh.sql" --print` and read it. Expect the migration, then one `insert ... on conflict (version) do nothing`.
   2. Run it again without `--print`. Expect HTTP 201.
   3. Run G3 step 3's checks through `mgmt-sql.mjs`. The history must now have 47 versions, including `20261107000000`.
   - If the apply fails part way, re-running it is safe. Every statement is idempotent: `create or replace`, the grants, and `cron.schedule` by name. The history row comes last.
6. **The G2 held check,** now that the function exists. Outside US hours, expect `{"ran":false,"reason":"market_closed"}`.
7. **G4** through `mgmt-sql.mjs`.
8. **J0 to J4,** then the record and the merge.

**Later, when port 5432 is open.** This is not a blocker.

    $null | sb.cmd link --project-ref uoghvqciodboxhfopuip --workdir "$rel\backend"
    sb.cmd migration list --linked --workdir "$rel\backend"

The second command must show no difference.

### Open-network maintenance (10 November)

**The network now allows it.** On 10 November the orchestrator probed this network: TCP 5432 and 6543 to `aws-1-ap-southeast-1.pooler.supabase.com` both connected, and so did `portquiz.net:5432`. The direct host `db.<ref>.supabase.co` is still IPv6-only, which is why the link step is needed.

**These steps only read production.** No deploy, no migration push and no setting change.

1. **Probe.** A TCP connection to the pooler on port 5432 must connect within 8 seconds. If it does not, stop and report.
2. **Link** with `$rel = analysis\private\deploy-g-20261108`:

       $null | sb.cmd link --project-ref uoghvqciodboxhfopuip --workdir "$rel\backend"

   `.temp\pooler-url` must name the `aws-1-ap-southeast-1` pooler on port 5432 and hold no password.
3. **Migration history:**

       sb.cmd migration list --linked --workdir "$rel\backend"

   - Every local version must also be remote: 47, ending at `20261107000000`.
   - There must be no local-only and no remote-only version.
   - The folder has no new migration since `64a8580`; release L changed only `parent-finance`.
4. **Fresh native backup,** using release E's E2 procedure in a new private folder, `analysis\private\maintenance-20261110\backup`.
   1. Copy `analysis\private\deploy-e-20261030\save-dump-plan.mjs`. Change its two paths: the `--workdir` becomes `$rel\backend`, and the output becomes the new folder's `dump-command.private.txt`. Run it. It saves the dump plan privately and prints nothing secret.
   2. `python analysis\native-backup.py --directory analysis/private/maintenance-20261110/backup`.
   3. Restore-check the archive with `analysis\restore-native-backup.py` into an isolated loopback cluster, as release E did.
   4. Record the archive's path, size and SHA-256, and the restore counts.
   - Both scripts refuse to overwrite an archive and keep everything inside the ignored `analysis/private/`.
5. **Record.** Write `analysis/MAINTENANCE-20261110.md`, then commit it alone on the live branch. No push.

**Stop rules.** Stop at the first failure and report it. Never print or commit the dump plan, a password or a connection string. If the backup fails, the 30 October backup remains the last good one.

### Step 0: Reports fixes and the release commit (local)

1. Make the two fixes in plan section 12, "STOP C2 review", and run their checks. Save the screenshots and geometry results under `analysis/private/release-g-j-20261108/`.
   - **Done on 8 November.** The worker's browser check stalled on a cold dev server with Playwright request interception. The orchestrator then ran the same assertions on a warm offline dev server, without interception. All of them passed at 375, 820 and 1440 px, with each page loading in under 2 seconds. The only outside requests went to the blocked port 9.
   - The evidence and the script are in `analysis/private/release-g-j-20261108/orchestrator-reports/`.
2. Run tsc, Vitest, Deno and the SQL replay once more.
3. Restore `src/routeTree.gen.ts` with `git checkout -- src/routeTree.gen.ts` if a dev server changed it, and never commit it.
4. Commit C4, statement PDF v2 and the fixes on `feat/backend-g-20261107`. Stage only these files:
   - **Modified:**
     - `src/features/loans/utils/loan-pdf.ts`
     - `src/lib/edge.ts`
     - `src/lib/finance.ts`
     - `src/routes/parent.reports.tsx`
     - `src/types/domain.ts`
     - `supabase/functions/parent-finance/index.ts`
     - `supabase/functions/parent-finance/statement.ts`
     - `supabase/functions/parent-finance/statement_test.ts`
   - **New:**
     - `src/lib/pdf.ts`
     - `src/lib/statement-pdf.ts`
     - `src/lib/statement.ts`
     - `supabase/functions/_shared/wallet-transactions.ts`
     - `tests/unit/parent-reports.test.ts`
     - `tests/unit/statement-pdf.test.ts`

   Never stage `analysis/private/`, the owner's screenshot folder, `scratch/` or `docs/`.
5. Record the new tip as `$sha`.

### Selected backend folder

Build it as in DEPLOY-E section 4, with a new folder and the new commit:

    $rel = "C:\Users\ASUS\Documents\Projects\gilbertglob\FYP\4 - Copy\Centsibility\analysis\private\deploy-g-20261108"
    New-Item -ItemType Directory -Force "$rel\backend" | Out-Null
    git archive --format=tar --output "$rel\backend.tar" $sha -- supabase/config.toml supabase/functions supabase/migrations
    tar -xf "$rel\backend.tar" -C "$rel\backend"
    Remove-Item "$rel\backend\supabase\migrations\20261006100000_fund_ups_and_downs.sql", "$rel\backend\supabase\migrations\20261009010000_market_selected_additions.sql"
    New-Item -ItemType Directory -Force "$rel\backend\supabase\.temp" | Out-Null
    Set-Content -NoNewline -Encoding ascii "$rel\backend\supabase\.temp\project-ref" "uoghvqciodboxhfopuip"

Check that:

- the folder has no `supabase\functions\.env`;
- the last three migration files are `20261026000000_market_close_refresh.sql`, `20261030000000_hibah_schedule.sql` and `20261107000000_market_held_refresh.sql`;
- `supabase\config.toml` contains `[functions.market-refresh]` with `verify_jwt = false`.

### Helper script

Copy `call-refresh.mjs` from `analysis\private\deploy-e-20261030\` (DEPLOY-D section 3.2) into `$rel\`, and change only its `body` line, so that the argument `held` sends the held mode:

    body: JSON.stringify(process.argv[2] === "probe" ? { probe: true } : process.argv[2] === "held" ? { mode: "held" } : {}),

The token file stays where it is, in `C:\Users\ASUS\.supabase-centsibility\deploy-d\`. `make-token.mjs` and `vault-set.mjs` are not needed: the token and both Vault secrets already exist.

### G0: read-only preflight

1. `sb.cmd projects list -o json` lists `uoghvqciodboxhfopuip` as `ACTIVE_HEALTHY`.
2. `functions list`: kid-finance 24 (`verify_jwt` false), parent-finance 19 (true), market-refresh 1 (false).
3. `secrets list`, **names only**: `MARKET_REFRESH_TOKEN` is present.
4. `migration list --linked --workdir "$rel\backend"`: the only local-only version is `20261107000000`, and there are no remote-only versions.
5. Read-only SQL through `sb.cmd db query --linked --workdir "$rel\backend"`:

       select extname, extversion from pg_extension where extname in ('pg_cron', 'pg_net', 'supabase_vault');
       select jobname, schedule, active from cron.job order by jobname;
       select name from vault.secrets where name in ('market_refresh_url', 'market_refresh_token') order by name;
       select count(*) filter (where is_active) as active,
              count(*) filter (where is_active and next_run_at <= now()) as overdue
       from public.scheduled_hibahs;

   - All three extensions are listed.
   - `cron.job` has exactly two active rows: `execute-due-hibahs` (`*/15 * * * *`) and `market-close-refresh` (`*/15 17-23 * * 1-5`).
   - Both Vault names are listed.
6. Production still serves release I: deployment `dpl_HtDWCKTQhPFjLYq941ewGdN1agzR` with entry `/assets/index-CuOY73Aq.js`. This catches a stray deploy early.

Continue if everything matches. Otherwise stop.

### G1: native backup

Run DEPLOY-D D2 unchanged: take a fresh native backup with `analysis/native-backup.py`, restore-check it with `analysis/restore-native-backup.py`, and record its path, size and SHA-256.

### G2: deploy the three functions

1. Run:

       sb.cmd functions deploy kid-finance parent-finance market-refresh --project-ref uoghvqciodboxhfopuip --use-api --workdir "$rel\backend"

2. Run `functions list`. Each version went up; record the new numbers, since release E saw a bundling bump. `verify_jwt` is unchanged: false, true, false.
3. Boot checks. None needs a sign-in, and none may answer 5xx.
   - **kid-finance:** prints `401` with `"code":"session_invalid"`:

         node -e "fetch('https://uoghvqciodboxhfopuip.supabase.co/functions/v1/kid-finance',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'market-symbols'})}).then(async r=>console.log(r.status,(await r.text()).slice(0,120)))"

   - **parent-finance:** `OPTIONS` returns 200 or 204.
   - **market-refresh gate:** a POST with no token returns 401, and a GET returns 405 (DEPLOY-D D1 step 4).
   - **Sweep:** `node $rel\call-refresh.mjs` returns 200 with `"ran":true` and `"failed":0`. Friday's close has settled, so `refreshed` is probably 0.
   - **Held:** `node $rel\call-refresh.mjs held` returns 200. Outside US market hours, expect `{"ran":false,"reason":"market_closed"}`. During them, expect `"ran":true`, `"mode":"held"` and `"failed":0`.
   - **Logs:** recent logs for all three functions show no boot or import error. Read them in memory only and save no raw log lines.

### G3: schedule the held refresh

1. `sb.cmd db push --linked --dry-run --workdir "$rel\backend"` must list exactly `20261107000000_market_held_refresh.sql`.
2. `sb.cmd db push --linked --workdir "$rel\backend"`. Then `migration list` shows every local version applied.
3. Read-only checks:

       select jobname, schedule, active from cron.job order by jobname;
       select has_function_privilege('anon', 'public.market_held_refresh_candidates(timestamptz)', 'execute') as anon,
              has_function_privilege('authenticated', 'public.market_held_refresh_candidates(timestamptz)', 'execute') as authenticated,
              has_function_privilege('service_role', 'public.market_held_refresh_candidates(timestamptz)', 'execute') as service_role;

   - `cron.job` has three active rows: the two from G0 and `market-held-refresh` (`*/15 13-21 * * 1-5`).
   - The privileges are false, false, true.

### G4: verify

1. **Hibah:** re-run the G0 counts. `overdue` must be 0. A gift can fall due between runs, so if it is not 0, re-check after the next quarter hour.
2. **Held refresh, during the next US session.** This is not a blocker for J; it goes in the follow-up section of the record.
   - The next session opens Monday 9 November at 14:30 UTC (22:30 Malaysia time).
   - After 15:00 UTC, read-only:

         select d.status, count(*) from cron.job_run_details d
         join cron.job j on j.jobid = d.jobid
         where j.jobname = 'market-held-refresh' and d.start_time > now() - interval '1 hour'
         group by d.status;

     Expect only `succeeded`.
   - Then check that every symbol in an active market investment has a `market_quotes.fetched_at` within the last 30 minutes. Report counts only.
   - **How to run it,** written 8 November, after releases G to L.
     - Run the three queries below with `mgmt-sql.mjs`, one SELECT per file.
     - If it is earlier than 15:00 UTC on a US trading day (23:00 Malaysia time, Monday to Friday), stop and report the time instead. Before the session there is nothing to check.

         select d.status, count(*) from cron.job_run_details d join cron.job j on j.jobid = d.jobid
         where j.jobname = 'market-held-refresh' and d.start_time > now() - interval '1 hour' group by d.status;

         select status_code, count(*) from net._http_response
         where created > now() - interval '1 hour' group by status_code;

         select count(*) as held,
                count(*) filter (where q.fetched_at > now() - interval '30 minutes') as fresh
         from (select distinct symbol from public.investments where mode = 'market' and status = 'active') h
         left join public.market_quotes q using (symbol);

     - **Pass:**
       - the held job's runs are all `succeeded`;
       - every recent `net._http_response` row is 200;
       - `fresh` equals `held`. A shortfall of at most 6 is acceptable if the next quarter-hour run closes it. Re-check once 15 minutes later.
     - **Record:** append a "Follow-up" section to `analysis/RELEASE-G-J-20261108.md` and commit it alone on the live branch. No push.

### J0: frontend preflight

Run release I's preflight. Production serves `dpl_HtDWCKTQhPFjLYq941ewGdN1agzR` and `/assets/index-CuOY73Aq.js`, and the Git integration is still disconnected.

### J1: selected folder and preview

Use release I's procedure (`analysis/RELEASE-I-20261107.md`, with release C's commands), with these changes:

- Export from `$sha` into `analysis\private\release-j-20261108\frontend`.
- Five frontend-imported shared modules instead of four. Add `supabase/functions/_shared/wallet-transactions.ts`, because Reports and the statement PDF import it. Check that every `supabase/functions/_shared/` import under `src/` resolves inside the folder.
- Compared with release I's folder, changes may appear only in three places:
  - `src/`;
  - `supabase/functions/_shared/penny-intents.ts`, which `dc58d52` changed. It adds the `memory` and `family` intents and keeps both off the AI allowlist.
  - the new `wallet-transactions.ts`.
- As before: `.env.production` with only the two public values, plus `.vercel/project.json`. Never include `.vercelignore`, and never upload from ROOT.

Deploy the preview with the usual `vercel deploy --environment preview --scope faizzzz ...` command, then wait until it is READY.

### J2: check the folder locally

The preview itself is behind Vercel sign-in. Build the same folder with Vite into a temp directory.

- The build passes. The chunk-size warning already existed.
- The JavaScript contains "Practice money for families, not a bank account" and "Penny's AI sees your question with names and numbers removed."
- It contains neither "Centsibility Digital Bank" nor "Official Statement" nor `execute-scheduled-hibahs`.
- The 13-marker forbidden scan has 0 hits, and `uoghvqciodboxhfopuip` is the only backend referenced.

### J3: promote

1. Promote the preview with `vercel promote <preview> --yes --timeout 60s --scope faizzzz`.
2. Poll every 10 seconds for up to 5 minutes until production serves the new entry. Promoting a preview rebuilds a new production deployment, so a first answer of "still I" is normal.
3. If production still serves I after 5 minutes, stop and report. Do not promote twice.

### J4: check production

1. Run release I's production checks:
   - routes and security headers;
   - manifest and `/launch`;
   - the Baloo 2 font;
   - the forbidden-marker scan;
   - signed-out `/parent` lands on `/login`;
   - for 10 seconds after loading `/`, there is no request to `parent-finance`;
   - no horizontal overflow at 390, 820 and 1440 px.
2. Also check:
   - all five files under `/fonts/pdf/` return 200 and match the selected files byte for byte;
   - `/icons/app-192.png` returns 200, because the PDFs draw it.

### Record and merge

1. Write `analysis/RELEASE-G-J-<date>.md`. Include:
   - function versions and the backup's SHA-256;
   - the J deployment id and entry asset;
   - check results;
   - the G4 held-refresh follow-up time.

   Commit it alone.
2. Merge `feat/backend-g-20261107` into ROOT's `codex/local-upgrade-rehearsal` with `git merge --no-ff`. This is a local step.
   - Stop if anything is staged.
   - Stop if a merged path is dirty.
   - Leave ROOT on the live branch.
3. No push.

## 6. Rollback

Run these when a stop rule calls for them, if the owner's go-ahead covers the run. Otherwise ask the owner first.

**1. Functions.**

- Export `supabase/config.toml supabase/functions` from `d955f9d` into `$rel\rollback`, and write the same `.temp\project-ref`.
- Confirm that `supabase/` there is production's source, using the `git diff` in section 2.
- Run `sb.cmd functions deploy kid-finance parent-finance market-refresh --project-ref uoghvqciodboxhfopuip --use-api --workdir "$rel\rollback"`.

**2. Held schedule:** `select cron.unschedule('market-held-refresh');`.

- Leave `market_held_refresh_candidates` and the migration row in place. They are harmless once unscheduled.
- Never touch `execute-due-hibahs` or `market-close-refresh`.

**3. Frontend:** promote release I back with `vercel promote dpl_HtDWCKTQhPFjLYq941ewGdN1agzR --yes --timeout 60s --scope faizzzz`, then poll until `/assets/index-CuOY73Aq.js` is served.

## 7. Report and optional owner check

**Report to the owner once, in plain words.** Cover:

- what shipped;
- the function versions and J's deployment;
- the check results;
- the backup's SHA-256;
- the time of the held-refresh follow-up.

**Optional, about 3 minutes, on the owner's phone.** These are not gates.

1. As a parent, open Reports for October 2026. Opening and Closing Balance show, and **Save PDF** opens the share sheet with `statement-2026-10.pdf`.
2. On the phone, the summary cards sit in two even rows, with Net Change full width.
3. As the test child, the share picker shows small price charts on shares with stored price history.
4. Ask Penny "What is my balance?" The answer gives the spending balance at once, without the AI.

## 8. Known limits

- Statement balances are exact from October 2026. Earlier months can be off if a balance changed outside the ledger before direct writes were locked on 29 September.
- The held refresh covers at most 6 symbols every 15 minutes, oldest quotes first.
- The PDF fonts cover Latin text only, as in the loan PDF. A name in another script may not render in the PDF.
