# DEPLOY-D: keyless market data release

Status: plan only, 25 October 2026, Asia/Kuala_Lumpur. Nothing below has been run. Each numbered step needs the owner's own yes for that step; approving the build did not approve any of them. This version replaces the worker's draft with exact commands, the orchestrator's verification and the known traps.

## 1. What was verified (orchestrator, 25 October)

The release commit is `efa00fc` (`feat/market-keyless-quotes`, 9 commits on `fad2459`, which sits on the redesign tip `973eec0`). The orchestrator checked the files, not the worker's report:

- **Diffs against the approved spec.** The orchestrator read every changed file and found them faithful to the plan and the worker prompt:
  - the provider module, with the full Quant Terminal MIT notice;
  - the staleness and refresh rules, the trade-guard mirror, the chain and its budgets;
  - the four kid-finance call sites, the one-line investments chart fix and the constant-time helper move;
  - the `market-refresh` function, which authorises before creating any client;
  - the `config.toml` entry;
  - the migration, byte-identical to the prompt.
- **Checks, re-run on `efa00fc` (detached).** All passed:

  | Check | Result |
  |---|---|
  | Deno | 91 passed, 0 failed, with no network permission |
  | SQL replay | 137 of 137; the new migration only prints its notice |
  | Vitest | 38 files / 192 tests |
  | tsc | exit 0 |
  | Retired-provider grep (`twelve data`, `twelvedata`, `TWELVEDATA`) under `supabase/functions` | empty |
  | Protected paths (`src`, `public`, `index.html`, `package.json`, `package-lock.json`, `vite.config.ts` and the four frontend-imported shared files) | unchanged |
  | Migrations | only `20261026000000_market_close_refresh.sql` added |
  | `git diff --check` | clean |

- **Mutation checks.** Five deliberate breakages were each caught by the tests (1, 3, 1, 1 and 1 failures), then restored:
  1. removing the post-close catch-up;
  2. using Yahoo's `chartPreviousClose`;
  3. skipping the token check;
  4. restoring the old three-hour closed staleness;
  5. letting the probe write a quote.
- **Entry points.** `kid-finance`, `parent-finance` and `market-refresh` `index.ts` type-check with `deno check`. The three npm packages are replaced by loose offline stand-ins, because the pinned `@supabase/supabase-js@2.105.3` is not in ROOT's `node_modules` (2.105.4 is). The npm APIs themselves are therefore not type-checked. The base `fad2459` passes the same check.

Not verifiable before D1: whether Yahoo and Nasdaq answer requests from Supabase's servers.

## 2. What ships

**Edge Functions:**

- `kid-finance`: market calls use the keyless chain and the new rules.
- `parent-finance`: shares `investments.ts` and `market.ts`, and the moved helper.
- `market-refresh`: new; scheduled refresh and probe.

**Database:** `20261026000000_market_close_refresh.sql`, which schedules the job only. There is no table, grant or financial function change.

**Secrets:**

- a new function secret `MARKET_REFRESH_TOKEN`;
- two new Vault secrets, `market_refresh_url` and `market_refresh_token`.

`TWELVEDATA_API_KEY` stays, unused, for rollback.

**Extensions:** `pg_net` and `pg_cron`, enabled from the dashboard.

**Not shipped:** frontend (no change), `20261006100000_fund_ups_and_downs`, `20261009010000_market_selected_additions`.

**No maintenance window is needed.** Request and response shapes are unchanged, and no table changes.

## 3. Before any step

1. **Owner decisions:**
   - Accept `analysis/MARKET-DATA-TERMS-RISK.md` for final-year-project and private family use. Yahoo's terms could not be read (HTTP 999). Nasdaq's terms describe personal, non-commercial use. D1 makes the first live provider calls, so this acceptance comes first.
   - Do not run DEPLOY-D while another release is in progress, such as the redesign frontend release.
2. **Supabase CLI only through `C:\Users\ASUS\.supabase-centsibility\sb.cmd`.**
   - Do **not** use the old `set-function-secret.mjs`: it calls plain `supabase` and would hit the wrong account.
   - Never pass `--include-all`, `--prune` or `--no-verify-jwt`.
   - Never deploy from ROOT.
3. **Never print, paste or commit a token, key or secret value.** Private files live in `C:\Users\ASUS\.supabase-centsibility\deploy-d\`, outside the repository.
4. **Read-only SQL** runs as a single SELECT, or inside `begin read only; ... rollback;`.

### 3.1 Selected backend folder (build once; every step uses it)

From ROOT in PowerShell. `git archive` reads committed objects only, so ROOT's dirty files are not involved.

    $rel = "C:\Users\ASUS\Documents\Projects\gilbertglob\FYP\4 - Copy\Centsibility\analysis\private\deploy-d-20261026"
    New-Item -ItemType Directory -Force "$rel\backend" | Out-Null
    git archive --format=tar --output "$rel\backend.tar" efa00fc -- supabase/config.toml supabase/functions supabase/migrations
    tar -xf "$rel\backend.tar" -C "$rel\backend"
    Remove-Item "$rel\backend\supabase\migrations\20261006100000_fund_ups_and_downs.sql", "$rel\backend\supabase\migrations\20261009010000_market_selected_additions.sql"
    New-Item -ItemType Directory -Force "$rel\backend\supabase\.temp" | Out-Null
    Set-Content -NoNewline -Encoding ascii "$rel\backend\supabase\.temp\project-ref" "uoghvqciodboxhfopuip"

Check:

- the folder has no `supabase\functions\.env`;
- the last two migration files are `20261019050000_username_lowercase.sql` and `20261026000000_market_close_refresh.sql`;
- `supabase\config.toml` contains `[functions.market-refresh]` with `verify_jwt = false`.

### 3.2 Helper scripts

Save these three scripts in `$rel\` (git-ignored). Run them with `node`. None of them prints a secret.

`make-token.mjs` creates the token file once and never overwrites it:

    import { existsSync, mkdirSync, writeFileSync } from "node:fs";
    import { randomBytes } from "node:crypto";
    const dir = "C:/Users/ASUS/.supabase-centsibility/deploy-d", file = dir + "/market-refresh.env";
    mkdirSync(dir, { recursive: true });
    if (existsSync(file)) console.log("Token file already exists; not replaced.");
    else { writeFileSync(file, `MARKET_REFRESH_TOKEN=${randomBytes(32).toString("hex")}\n`, { mode: 0o600 }); console.log("Token file created (value not shown)."); }

`call-refresh.mjs`: pass `probe` for the probe, or nothing for a sweep. It prints only the HTTP status and JSON.

    import { readFileSync } from "node:fs";
    const token = readFileSync("C:/Users/ASUS/.supabase-centsibility/deploy-d/market-refresh.env", "utf8").match(/^MARKET_REFRESH_TOKEN=([0-9a-f]{64})\s*$/m)?.[1];
    if (!token) { console.error("STOP: token file missing or malformed."); process.exit(1); }
    const res = await fetch("https://uoghvqciodboxhfopuip.supabase.co/functions/v1/market-refresh", {
      method: "POST", headers: { "Content-Type": "application/json", "x-market-refresh-token": token },
      body: JSON.stringify(process.argv[2] === "probe" ? { probe: true } : {}),
    });
    console.log(res.status, await res.text());

`vault-set.mjs`: pass the backend folder as its first argument. It creates or updates both Vault secrets through `sb.cmd db query`. The temporary SQL file is deleted, and CLI output is withheld because an error could echo the SQL.

    import { readFileSync, writeFileSync, rmSync, mkdtempSync } from "node:fs";
    import { tmpdir } from "node:os"; import { join } from "node:path"; import { execSync } from "node:child_process";
    const token = readFileSync("C:/Users/ASUS/.supabase-centsibility/deploy-d/market-refresh.env", "utf8").match(/^MARKET_REFRESH_TOKEN=([0-9a-f]{64})\s*$/m)?.[1];
    if (!token || !process.argv[2]) { console.error("STOP: token file or backend folder missing."); process.exit(1); }
    const url = "https://uoghvqciodboxhfopuip.supabase.co/functions/v1/market-refresh";
    const upsert = (name, value) => `do $v$ begin if exists (select 1 from vault.secrets where name = '${name}') then perform vault.update_secret((select id from vault.secrets where name = '${name}'), '${value}'); else perform vault.create_secret('${value}', '${name}'); end if; end $v$;`;
    const dir = mkdtempSync(join(tmpdir(), "vault-")), file = join(dir, "vault.sql");
    try {
      writeFileSync(file, upsert("market_refresh_url", url) + "\n" + upsert("market_refresh_token", token) + "\n", { mode: 0o600 });
      execSync(`"C:\\Users\\ASUS\\.supabase-centsibility\\sb.cmd" db query --linked --workdir "${process.argv[2]}" --file "${file}"`, { stdio: "pipe" });
      console.log("OK: Vault secrets set (values not shown).");
    } catch { console.error("FAILED: Vault secrets not confirmed (CLI output withheld because it may echo the SQL)."); process.exitCode = 1; }
    finally { rmSync(dir, { recursive: true, force: true }); }

## 4. Steps

### D0: read-only preflight

1. `sb.cmd projects list -o json` lists `uoghvqciodboxhfopuip`.
2. `sb.cmd functions list --project-ref uoghvqciodboxhfopuip`. Record the versions and `verify_jwt` (expected: kid-finance 22 false, parent-finance 17 true, no market-refresh).
3. `sb.cmd secrets list --project-ref uoghvqciodboxhfopuip`. Report **names only**; `MARKET_REFRESH_TOKEN` should be absent.
4. `sb.cmd migration list --linked --workdir "$rel\backend"`. Every local version is applied remotely, except `20261026000000`, which is local-only. There are no remote-only versions.
5. Read-only SQL through `sb.cmd db query --linked --workdir "$rel\backend" --file <file>`:
   - the evidence query in section 4 of `analysis/MARKET-DATA-PLAN-20261025.md`;
   - `select extname, extversion from pg_extension where extname in ('pg_cron', 'pg_net', 'supabase_vault');`
6. **Stop and report.**

### D1: provider reachability probe

These are the first live Yahoo and Nasdaq calls. Kids are not affected.

1. `node $rel\make-token.mjs`.
2. `sb.cmd secrets set --project-ref uoghvqciodboxhfopuip --env-file C:\Users\ASUS\.supabase-centsibility\deploy-d\market-refresh.env`.
3. `sb.cmd functions deploy market-refresh --project-ref uoghvqciodboxhfopuip --use-api --workdir "$rel\backend"`. `functions list` then shows it ACTIVE with `verify_jwt` false.
4. Gate checks. Neither needs the token:
   - a POST with no token header returns 401: `curl.exe -s -o NUL -w "%{http_code}" -X POST https://uoghvqciodboxhfopuip.supabase.co/functions/v1/market-refresh`;
   - the same URL with `-X GET` returns 405.
5. `node $rel\call-refresh.mjs probe` returns 200 with `yahoo` and `nasdaq` objects. It uses 2 of the shared 6-per-minute attempts.
   - **Both parsed:** continue.
   - **One parsed:** continue, and report which provider failed.
   - **Neither parsed:** stop. Delete the function with `sb.cmd functions delete market-refresh --project-ref uoghvqciodboxhfopuip` and report. Kid-finance stays on v22.

### D2: native backup

Take and restore-check a fresh native backup with the DEPLOY-A procedure (`analysis/native-backup.py`, `analysis/restore-native-backup.py`) before any database change. Record its path, size and SHA-256.

### D3: deploy kid-finance and parent-finance

1. `sb.cmd functions deploy kid-finance parent-finance --project-ref uoghvqciodboxhfopuip --use-api --workdir "$rel\backend"`.
2. `functions list`: both versions went up by one, with `verify_jwt` false (kid) and true (parent).
3. Owner smoke check:
   - the parent dashboard loads;
   - on the owner's test child, Market lists prices and the Invest page loads;
   - nobody makes a real trade.

   The first Market view after a settled close starts the catch-up for the visible rows (at most 6 per minute).

### D4: schedule the post-close refresh

1. The owner enables extensions in the dashboard: **Database → Extensions → pg_net** (schema `extensions`), and **Database → Extensions → pg_cron** (or **Integrations → Cron**).
   - Re-run the D0 extension query; both must be listed.
   - **Do this before step 3.** If `db push` runs without them, the migration only prints a notice, is still recorded as applied, and will not run again. The schedule statement would then have to be run by hand.
2. `node $rel\vault-set.mjs "$rel\backend"` prints "OK". Confirm with read-only SQL: `select name from vault.secrets where name in ('market_refresh_url', 'market_refresh_token');` returns both names (names only).
3. `sb.cmd db push --linked --dry-run --workdir "$rel\backend"` must list exactly `20261026000000_market_close_refresh.sql`. **Stop** on anything else.
4. `sb.cmd db push --linked --workdir "$rel\backend"`.
5. Verify with read-only SQL:
   - `select jobname, schedule, active from cron.job where jobname = 'market-close-refresh';` returns one row, `*/15 17-23 * * 1-5`, active;
   - `migration list` shows `20261026000000` applied.

   The schedule runs in UTC (pg_cron's default).

### D5: verify across a real close

1. **If a close has already settled when D4 finishes,** run `node $rel\call-refresh.mjs` once. Expect `{"ran":true,...}`, with `refreshed` at most 6.
2. **The next close** is Monday 26 October at 20:00 UTC (Tuesday 27 October, 04:00 Malaysia time). The scheduled runs from 20:30 UTC each refresh up to 6 instruments, so all 27 should be done by about 21:30 UTC (05:30 Malaysia time).

   After that, check with read-only SQL:
   - every active instrument in `market_quotes` has `fetched_at` after 20:20 UTC and a `price_time` near 20:00 UTC;
   - `market_api_calls` shows `yahoo:chart` rows, plus `nasdaq:watchlist` rows only if Yahoo failed;
   - `cron.job_run_details` shows runs every 15 minutes with status `succeeded`;
   - `net._http_response`, which keeps responses for six hours, shows HTTP 200 for the refresh calls.
3. **On the owner's test child:**
   - the MSFT holding shows "Market closed" without "Stale data", updated about 4:00 am;
   - the Market list shows "Market closed, showing last close".
4. **Optional, only with the owner's explicit yes and a disposable test child:** a daytime RM1 buy succeeds, because the price is refreshed before the trade.
5. **From 2 November** (US winter time) the close is 21:00 UTC (5:00 am Malaysia time). The schedule already covers it; re-check once that week.

### D6: release record

Write `analysis/RELEASE-D-<date>.md` with versions, check results and anything unresolved, and commit it alone.

### D7: merge into the live branch (local, separate yes)

Merge `claude/dazzling-kalam-768258` (which contains `efa00fc` and this plan) into ROOT's `codex/local-upgrade-rehearsal` with `git merge --no-ff`. It touches no file the live branch changed after `973eec0`.

Do this only after the C3 parking has been undone:

- `git merge` aborts while anything is staged;
- stop if `git status` shows a staged change, or a dirty file among the merged paths (`supabase/`, `analysis/*.md`, `BRIEF.md`).

Do not push without a separate yes.

## 5. Rollback (each with the owner's yes)

1. **Functions.**
   - Export the pre-release functions: `git archive --format=tar --output "$rel\rollback.tar" 973eec0 -- supabase/config.toml supabase/functions`, then extract the archive into `$rel\rollback` and write the same `.temp\project-ref`.
   - Run `sb.cmd functions deploy kid-finance parent-finance --project-ref uoghvqciodboxhfopuip --use-api --workdir "$rel\rollback"`.
   - `supabase/functions` at `973eec0` is identical to what production ran as v22 and v17: no function commits since `9dd961b`. Confirm against the D0 versions.
   - Twelve Data comes back automatically, because its secret is still set.
2. **Schedule:** `select cron.unschedule('market-close-refresh');`.
3. **Refresh function:** `sb.cmd functions delete market-refresh --project-ref uoghvqciodboxhfopuip`.
4. **Optional:**
   - `delete from vault.secrets where name in ('market_refresh_url', 'market_refresh_token');`
   - unset `MARKET_REFRESH_TOKEN` with `sb.cmd secrets unset`.
5. **Leave in place:**
   - the applied migration row (harmless once unscheduled);
   - quote rows written by the new code (same columns, readable by the old code).

## 6. Known limits

- Provider reachability from Supabase is unknown until D1. Yahoo's terms are unread, and Nasdaq's terms describe personal, non-commercial use (see the terms note).
- Nasdaq, the fallback only, may report a price that includes extended-hours trades. Yahoo excludes them (`includePrePost=false`).
- The shared budget (6 per minute) means the sweep takes about an hour to cover 27 instruments. A child browsing during a sweep may briefly see the "quote limit reached" note.
- pg_net holds the refresh token in `net.http_request_queue` until each request is sent (Supabase documents this). The token only triggers a budgeted refresh. To rotate it:
  1. delete the token file;
  2. re-run `make-token.mjs`;
  3. run `secrets set`;
  4. run `vault-set.mjs`.
- Unscheduled market closures are not detected. The calendar ends in 2028, after which nothing refreshes until it is extended.
- `market-refresh` answers 500 with no detail if something throws. If D1 or D5 shows a 500, the first fix is to add one error log line.
