# DEPLOY-E: combined backend release (market data, Penny, Hibah schedule)

**Status:** plan only, 30 October 2026, Asia/Kuala_Lumpur. Nothing below has been run. Each numbered step needs the owner's own yes for that step.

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
- `67e8d55`, which removes the browser trigger. This is a frontend change; it ships later, in release F.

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

**Extensions:** `pg_net` and `pg_cron`, enabled from the dashboard.

**Not shipped:**

- the frontend, which is release F, after E is verified;
- `20261006100000_fund_ups_and_downs`;
- `20261009010000_market_selected_additions`.

## 4. Before any step

### Owner decisions

Decision 1 is settled. Ask the owner for decision 2 and quote their exact words in your report. Do not assume it.

1. **Market data terms: accepted.** The owner answered "Accept the risk" on 30 October 2026 at 02:56 +08:00. It is recorded at the top of `BRIEF.md`. The acceptance covers `analysis/MARKET-DATA-TERMS-RISK.md` (`git show 67e8d55:analysis/MARKET-DATA-TERMS-RISK.md`), for the final-year project and private family use only.
2. **Pre-release check.** The gate in worktree `pre-release-gate-review-2ec086` is open at Phase 0. Its backend phases need a separate test Supabase project. Ask whether to run it first or to release E without it. Release C went out without it.

### Rules

These are DEPLOY-D section 3, unchanged:

- Run the Supabase CLI only through `C:\Users\ASUS\.supabase-centsibility\sb.cmd`.
- Never pass `--include-all`, `--prune` or `--no-verify-jwt`.
- Never deploy from ROOT.
- Never print, paste or commit a token, key or secret value.
- Run read-only SQL as a single SELECT, or inside `begin read only; ... rollback;`.

Also:

- Do not run E while another release is in progress.
- Until E6, do not merge `release/backend-e-20261030` into ROOT, and release no frontend. Release F removes the browser trigger, so shipping it before the schedule is live would stop allowances.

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

**Stop and report.**

### E1: provider reachability probe

Run DEPLOY-D D1 unchanged, including its stop rule if neither provider parses.

### E2: native backup

Run DEPLOY-D D2 unchanged.

### E3: deploy kid-finance and parent-finance

Run DEPLOY-D D3. Add one Penny check to the owner's smoke check, using the owner's test child:

1. Ask Penny one question that contains the child's own name and an RM amount, for example "Can <name> save RM50 for a bike by December?".
2. Expect an answer to that question rather than a generic savings reply, with no name in it.
3. Review recent function logs in memory only. They must contain no question text. Save no raw log lines.

Nobody makes a real trade.

### E4: schedules

Run DEPLOY-D D4, with these changes:

- **Enable `pg_net` and `pg_cron` first.** If `db push` runs without pg_cron, both migrations only print their notice, are recorded as applied, and never run again. Both schedule statements would then have to be run by hand, with a yes.
- Step 3, the dry run, must list exactly these two files. **Stop** on anything else.
  - `20261026000000_market_close_refresh.sql`
  - `20261030000000_hibah_schedule.sql`
- After the push, run:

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

**2. Market.** Run DEPLOY-D D5 across the first US close after E4.

- Until Friday 30 October, the close is 20:00 UTC (04:00 Malaysia time the next morning).
- From Monday 2 November, it is 21:00 UTC (05:00 Malaysia time the next morning).
- The 15-minute runs after the close refresh up to 6 instruments each, so all 27 are done within about an hour.

### E6: record and merge

1. Write `analysis/RELEASE-E-<date>.md`, with versions, check results and anything unresolved, and commit it alone.
2. Merge `release/backend-e-20261030` into ROOT's `codex/local-upgrade-rehearsal` with `git merge --no-ff`. This is a local step and needs a separate yes.
   - Stop if anything is staged.
   - Stop if a merged path is dirty: `supabase/`, `src/main.tsx`, `src/lib/edge.ts`, `src/features/penny/PennyChat.tsx`, `analysis/*.md` or `BRIEF.md`.
3. Do not push without a separate yes.

### F: frontend release (after E6; owner yes)

Follow the usual Vercel process: a selected upload folder exported from ROOT's new tip, a preview, then the owner says "promote". Never deploy from ROOT.

F ships three changes:

- the signed-out `/parent` redirect (`a041c23`);
- the Penny disclaimer sentence (from `79e6d50`);
- the removal of the Hibah browser trigger (`67e8d55`).

On the preview, add these checks to the usual checklist:

1. Signed out, opening `/parent` lands on the parent sign-in page.
2. Penny's chat, for both kid and parent, starts its disclaimer with "Penny's AI sees your question with names and numbers removed."
3. For 10 seconds after loading the landing page, there is no request to `parent-finance`.

**Do not run F before the E5 Hibah check passes.**

## 6. Rollback (each with the owner's yes)

**1. Functions.** Run DEPLOY-D section 5.1, but export from `dbb9fbe` instead of `973eec0`. `supabase/` at `dbb9fbe` is identical to the production source `d9ff9eb`; confirm this with:

    git diff --quiet d9ff9eb dbb9fbe -- supabase

**2. Schedules.**

    select cron.unschedule('market-close-refresh');
    select cron.unschedule('execute-due-hibahs');

If F has already shipped, keep `execute-due-hibahs`. It does not depend on the market code, and without it, or the browser trigger F removed, no allowance is paid. The alternative is to roll the frontend back too.

**3. Refresh function, Vault and secrets:** follow DEPLOY-D sections 5.3 and 5.4.

## 7. Known limits

- DEPLOY-D section 6 applies.
- The unauthenticated `execute-scheduled-hibahs` action stays in parent-finance as a fallback for cached browsers. Remove it in a later backend release, once the schedule has run cleanly for a week.
- `execute_due_hibahs` pays one period per due gift per run. A gift that missed several periods therefore catches up one period every 15 minutes.
