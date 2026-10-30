# DEPLOY-E: combined backend release (market data, Penny, Hibah schedule), then frontend release F

**Status:** plan, 30 October 2026, Asia/Kuala_Lumpur. Nothing below has been run yet.

**This document grants no authority.**

- Production steps need the owner's go-ahead, given directly to the worker. One go-ahead may cover the whole sequence, E0 to F.
- Once started, follow the stop rules in section 4.
- Report once, at the end, or at the first stop.

## 1. Why

Production's backend is still the 19 October build: kid-finance v22 and parent-finance v17, from source `d9ff9eb`. Three fixes are waiting for it. `analysis/BUG-HUNT-20261029.md` has the evidence.

| Fix | Effect in production today | Section in BUG-HUNT |
|---|---|---|
| Market data | Prices go stale. Daytime trades fail with "Market price is refreshing". | 1 |
| Penny cleaned questions | The AI cannot read the question. | 4 |
| Hibah schedule | Allowances are paid only when someone opens the app. | 3 |

DEPLOY-D, the market-only release, never ran. This release replaces it, so the functions ship once with every fix in them.

DEPLOY-D's commands, helper scripts, checks and rollback still apply, with the changes below. Read DEPLOY-D from the release commit:

    git show 67e8d55:analysis/DEPLOY-D-MARKET-DATA.md

## 2. Release commit

The release commit is `67e8d55`, the tip of branch `release/backend-e-20261030`. It is made of:

- live `dbb9fbe`;
- a merge of `b318a14`, which brings the market fix `efa00fc` and the DEPLOY-D plan;
- a merge of `79e6d50`, the Penny cleaned-question change;
- `af53632`, the Hibah schedule migration;
- `67e8d55`, which removes the browser trigger. This is a frontend change; it ships in F.

The orchestrator checked `67e8d55` on 30 October.

| Check | Result |
|---|---|
| tsc | exit 0 |
| Vitest | 39 files, 199 tests passed |
| Deno (`--allow-read --allow-env`, no network permission) | 109 passed, 0 failed |
| SQL replay | 137 of 137; without pg_cron, both new migrations only raise their notice |
| Hibah migration check (throwaway script, not committed) | See below |
| Vite build | OK |
| `twelve data` / `twelvedata` grep under `supabase/functions` | empty |
| `git diff --check dbb9fbe 67e8d55` | clean |
| Frontend-imported shared modules (`market-screening`, `market-calendar`, `market-types`, `penny-intents`) | unchanged |
| `supabase/` at `dbb9fbe` compared with `d9ff9eb` (the production source) | identical |

The Hibah migration check confirmed three things:

- without pg_cron, the migration only raises its notice;
- its statement schedules exactly `execute-due-hibahs`, every 15 minutes, running `select public.execute_due_hibahs()`;
- that command pays a due gift once, and a second run pays nothing.

## 3. What ships

### E (backend)

**Edge Functions:**

- `kid-finance`: market and Penny changes;
- `parent-finance`: the shared market code and the Penny change;
- `market-refresh`: new.

**Database:** two migrations, which only schedule jobs. Neither changes a table, grant or financial function.

- `20261026000000_market_close_refresh.sql`;
- `20261030000000_hibah_schedule.sql`.

**Secrets:**

- function secret `MARKET_REFRESH_TOKEN`;
- Vault secrets `market_refresh_url` and `market_refresh_token`.

The Penny change reads no new environment variable.

**Extensions:** `pg_net` and `pg_cron`.

### F (frontend)

- the signed-out `/parent` redirect (`a041c23`);
- the Penny disclaimer sentence (from `79e6d50`);
- the removal of the Hibah browser trigger (`67e8d55`).

### Not shipped

- `20261006100000_fund_ups_and_downs`;
- `20261009010000_market_selected_additions`.

Both stay deferred, by the owner's decision of 25 October.

## 4. Before any step

### Owner decisions: both settled

1. **Market data terms: accepted.**
   - The owner answered "Accept the risk" on 30 October 2026 at 02:56 +08:00. It is recorded in `BRIEF.md`.
   - The acceptance covers `analysis/MARKET-DATA-TERMS-RISK.md` (`git show 67e8d55:analysis/MARKET-DATA-TERMS-RISK.md`), for the final-year project and private family use only.
2. **Pre-release check: E and F ship without the full gate.**
   - The orchestrator decided this under the owner's delegation; it is recorded in `BRIEF.md`.
   - The gate stays open, to be re-aimed at the live line after F.

### Stop rules

1. **Stop at the first failed check or unexpected result.** Write what you saw, then report. Do not improvise a fix in production.
2. **A function that answers 5xx after E3:** roll the functions back at once (section 6, item 1), then stop.
3. **A production check that fails after F is promoted:** roll the frontend back at once (section 6, item 4), then stop.
4. **No other production change** than the steps below:
   - no `--include-all`, `--prune` or `--no-verify-jwt`;
   - no deploy from ROOT;
   - no GitHub push;
   - no change to Vercel project settings, domains or protection.
5. **No secrets or child data in output.** Never print, paste or commit a token, key, PIN, access code or secret value. Never write child names or usernames in records.

### Rules

These are DEPLOY-D section 3, unchanged:

- Run the Supabase CLI only through `C:\Users\ASUS\.supabase-centsibility\sb.cmd`.
- Run read-only SQL as a single SELECT, or inside `begin read only; ... rollback;`.
- Do not run E while another release is in progress.
- Until E6, do not merge `release/backend-e-20261030` into ROOT. F removes the browser trigger, so shipping it before the schedule is live would stop allowances.

### Selected backend folder

Build it the same way as DEPLOY-D section 3.1, with a new folder and the new commit:

    $rel = "C:\Users\ASUS\Documents\Projects\gilbertglob\FYP\4 - Copy\Centsibility\analysis\private\deploy-e-20261030"
    New-Item -ItemType Directory -Force "$rel\backend" | Out-Null
    git archive --format=tar --output "$rel\backend.tar" 67e8d55 -- supabase/config.toml supabase/functions supabase/migrations
    tar -xf "$rel\backend.tar" -C "$rel\backend"
    Remove-Item "$rel\backend\supabase\migrations\20261006100000_fund_ups_and_downs.sql", "$rel\backend\supabase\migrations\20261009010000_market_selected_additions.sql"
    New-Item -ItemType Directory -Force "$rel\backend\supabase\.temp" | Out-Null
    Set-Content -NoNewline -Encoding ascii "$rel\backend\supabase\.temp\project-ref" "uoghvqciodboxhfopuip"

Check that:

- the folder has no `supabase\functions\.env`;
- the last three migration files are `20261019050000_username_lowercase.sql`, `20261026000000_market_close_refresh.sql` and `20261030000000_hibah_schedule.sql`;
- `supabase\config.toml` contains `[functions.market-refresh]` with `verify_jwt = false`.

### Helper scripts

Save the three scripts from DEPLOY-D section 3.2 unchanged in `$rel\`: `make-token.mjs`, `call-refresh.mjs` and `vault-set.mjs`. They keep the token in `C:\Users\ASUS\.supabase-centsibility\deploy-d\`, which is outside the repository. Leave that path as it is.

## 5. Steps

### E0: read-only preflight

Run DEPLOY-D D0, with these changes:

- Expected functions: kid-finance 22 (`verify_jwt` false), parent-finance 17 (true), and no market-refresh.
- `migration list`: the local-only versions are exactly `20261026000000` and `20261030000000`.
- Add these two counts. They return counts only:

      select count(*) filter (where is_active) as active,
             count(*) filter (where is_active and next_run_at <= now()) as overdue
      from public.scheduled_hibahs;

Continue if everything matches. Otherwise stop.

### E1: provider reachability probe

Run DEPLOY-D D1 unchanged.

- **One provider parses:** continue, and note which one failed.
- **Neither parses:** follow DEPLOY-D's stop rule. Delete `market-refresh`, then stop.

### E2: native backup

Run DEPLOY-D D2 unchanged: take a fresh native backup, restore-check it, and record its path, size and SHA-256.

### E3: deploy kid-finance and parent-finance

1. Run DEPLOY-D D3 steps 1 and 2: deploy both functions, then check that each version went up by one and `verify_jwt` is unchanged.
2. Run the boot checks below instead of DEPLOY-D's owner smoke check. They need no sign-in.
   - **kid-finance:** this must print `401` with `"code":"session_invalid"`, never 5xx. It proves the function boots and routes. It uses `node` because PowerShell 5.1 mangles quotes in curl's JSON body.

         node -e "fetch('https://uoghvqciodboxhfopuip.supabase.co/functions/v1/kid-finance',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'market-symbols'})}).then(async r=>console.log(r.status,(await r.text()).slice(0,120)))"

   - **parent-finance:** this must return 200 or 204, never 5xx.

         curl.exe -s -o NUL -w "%{http_code}" -X OPTIONS https://uoghvqciodboxhfopuip.supabase.co/functions/v1/parent-finance

   - **Logs:** recent logs for both functions show no boot or import error. Read them in memory only and save no raw log lines.

### E4: schedules

Run DEPLOY-D D4, with these changes:

1. **Enable the extensions with SQL instead of the dashboard:**

       create extension if not exists pg_net with schema extensions;
       create extension if not exists pg_cron with schema pg_catalog;

   - Run this through `sb.cmd db query --linked --workdir "$rel\backend"`.
   - Then re-run the D0 extension query. Both must be listed before `db push`.
   - If the SQL is refused, stop and ask the owner to switch both on under Database, then Extensions, in the dashboard (about 2 minutes). Then continue.
2. Step 3, the dry run, must list exactly these two files:
   - `20261026000000_market_close_refresh.sql`
   - `20261030000000_hibah_schedule.sql`
3. After the push, run:

       select jobname, schedule, active from cron.job
       where jobname in ('execute-due-hibahs', 'market-close-refresh') order by jobname;

   It must return two active rows:
   - `execute-due-hibahs`, `*/15 * * * *`;
   - `market-close-refresh`, `*/15 17-23 * * 1-5`.

### E5: verify

**1. Hibah.** Check within 30 minutes of E4:

    select status, count(*) from cron.job_run_details
    where jobid = (select jobid from cron.job where jobname = 'execute-due-hibahs')
    group by status;

- Expect only `succeeded`.
- Re-run the E0 counts: `overdue` must be 0. A gift can fall due between runs, so if it is not 0, re-check after the next quarter hour.

**2. Market, now.** Run `node $rel\call-refresh.mjs`.

- Repeat it once a minute until a run reports `refreshed` as 0. Stop after at most 6 runs.
- Then, with read-only SQL, check that every active instrument in `market_quotes` has a `fetched_at` after the latest settled US close.
- Those closes are 20:00 UTC through Friday 30 October, and 21:00 UTC from Monday 2 November.

**3. Market, after the next close.** This is not a blocker for F; it goes in the follow-up section of the record.

- The schedule runs every 15 minutes from 17:00 to 23:59 UTC, Monday to Friday. 17:00 UTC is 01:00 Malaysia time the next morning.
- After the next close plus about 90 minutes, run DEPLOY-D D5 step 2's checks.
  - Friday's close: about 05:30 Malaysia time on Saturday.
  - From Monday 2 November: about 06:30 Malaysia time the next morning.

### E6: record and merge

1. Write `analysis/RELEASE-E-<date>.md`, with versions, check results and anything unresolved, and commit it alone.
2. Merge `release/backend-e-20261030` into ROOT's `codex/local-upgrade-rehearsal` with `git merge --no-ff`. This is a local step.
   - Stop if anything is staged.
   - Stop if a merged path is dirty: `supabase/`, `src/main.tsx`, `src/lib/edge.ts`, `src/features/penny/PennyChat.tsx`, `analysis/*.md` or `BRIEF.md`.
3. No push.

### F: frontend release

Run only after the E5 Hibah check has passed.

1. **Build and upload the preview.** Use release C's procedure (`analysis/RELEASE-C-20261027.md`), with R set to ROOT's new tip after E6.
   - Export a selected upload folder with `git archive`: `src/`, `public/`, the seven root files, and the four frontend-imported shared modules.
   - Add `.env.production`, holding only the two public values, and `.vercel/project.json`.
   - Never include `.vercelignore`. Never upload from ROOT.
   - Deploy the preview with the same `vercel deploy --environment preview --scope faizzzz ...` command, then wait until it is READY.
2. **Check the folder locally.** The preview itself is behind Vercel sign-in.
   - Build the same folder with Vite into a temp directory.
   - Its JavaScript must contain "Penny's AI sees your question with names and numbers removed."
   - It must not contain `execute-scheduled-hibahs`.
   - Run release C's forbidden-marker scan on that build.
3. **Promote** the preview with release C's `vercel promote ... --scope faizzzz` command, if the owner's go-ahead covers F. Otherwise wait for "promote".
4. **Check production.** Run release C's checks (`verify-production.mjs`), plus these three:
   1. Signed out, opening `/parent` lands on `/login`.
   2. For 10 seconds after loading `/`, there is no request to `parent-finance`.
   3. The landing theme switch is still 48 by 48 px and round (`check-round-switch.mjs`).
5. **Record F** by appending an F section to the release record, and commit it alone. No push.

## 6. Rollback

Run these when a stop rule calls for them, if the owner's go-ahead covers the run. Otherwise ask the owner first.

**1. Functions.** Run DEPLOY-D section 5.1, but export from `dbb9fbe` instead of `973eec0`. `supabase/` at `dbb9fbe` is identical to the production source `d9ff9eb`; confirm this with:

    git diff --quiet d9ff9eb dbb9fbe -- supabase

**2. Schedules.**

    select cron.unschedule('market-close-refresh');
    select cron.unschedule('execute-due-hibahs');

If F has already shipped, keep `execute-due-hibahs`. It does not depend on the market code, and without it, or the browser trigger F removed, no allowance is paid.

**3. Refresh function, Vault and secrets:** follow DEPLOY-D sections 5.3 and 5.4.

**4. Frontend.** Promote the release C production deployment back:

    vercel promote dpl_DeSNtNzHRWT9k4Mqcxc9zsoHcCgB --yes --timeout 60s --scope faizzzz

That brings the browser trigger back, which is harmless alongside the schedule.

## 7. Report and optional owner check

**Report to the owner once, in plain words.** Cover:

- what shipped;
- the function versions;
- the check results;
- the backup's SHA-256;
- the follow-up check time for the market sweep.

**Optional, about 3 minutes, on the owner's phone.** These are not gates.

1. Sign in as the test child, open Market, and see prices.
2. Ask Penny one question that contains an RM amount, and get an answer to that question.
3. Signed out, open `/parent` and land on the sign-in page.

## 8. Known limits

- DEPLOY-D section 6 applies.
- The unauthenticated `execute-scheduled-hibahs` action stays in parent-finance as a fallback for cached browsers. Remove it in a later backend release, once the schedule has run cleanly for a week.
- `execute_due_hibahs` pays one period per due gift per run. A gift that missed several periods therefore catches up one period every 15 minutes.
