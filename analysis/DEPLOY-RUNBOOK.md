# Deployment runbook — preparation only

No deployment is authorized or performed by this task. Worker B owns runtime checks; a human must separately authorize release. Commands below are for that approved operator in a reviewed clean checkout.

## Wrap-up candidate: preserve the original Fund engine

This section supersedes the blanket four-migration sequence below for the wrap-up requested by the owner. **CONFIRMED:** current source is consolidated in the project root on `codex/local-upgrade-rehearsal`. There has been no push, deployment, database reset or committed-migration edit.

Do **not** run `supabase db push --linked` from the repository root: it includes `20261006100000_fund_ups_and_downs`, which backfills existing Funds and changes new-opening rules. Keep that migration unchanged and excluded from this release. The proposed 85%/115% engine and reserve remain unimplemented. Existing weekly positions keep the original database valuation and early-closure rules; the server display now interprets absent legacy protection metadata as the original principal floor. No position is rewritten.

Prepare an isolated, git-ignored release directory locally:

```powershell
node analysis/prepare-wrapup-release.mjs --check
$wrapupDir = node analysis/prepare-wrapup-release.mjs
```

The directory includes all committed migrations through the confirmed remote baseline `20261005120000`, then only `20261008010000_account_pin_attempts`, `20261008020000_fix_quarter_settlement` and `20261008030000_market_catalogue_expansion`, plus the current function sources/config. It does not include local function env files. **CONFIRMED:** catalogue verification comes from server metadata and needs no Fund columns. Quarter compatibility uses the existing Fund path and does not update positions when installed. **BLOCKED:** this selected upgrade has not been rehearsed on real Postgres. Do not treat package preparation as release approval.

After real backend testing and explicit release approval, the approved operator must first complete the mandatory backup and confirm the project ref. Preview only this selected directory:

```powershell
supabase link --project-ref $env:RELEASE_PROJECT_REF --workdir $wrapupDir
supabase migration list --linked --workdir $wrapupDir
supabase db push --linked --dry-run --workdir $wrapupDir
```

The dry run must contain exactly the three selected pending migrations. Stop on any history mismatch or extra migration. In the coordinated PIN maintenance window, after separate release authorization:

```powershell
supabase db push --linked --workdir $wrapupDir
supabase secrets set --project-ref $env:RELEASE_PROJECT_REF --env-file $env:RELEASE_SECRETS_FILE --workdir $wrapupDir
supabase functions deploy kid-finance parent-finance --project-ref $env:RELEASE_PROJECT_REF --use-api --workdir $wrapupDir
```

Backend first, frontend last. Verify an authenticated `market-symbols` response has 27 rows, NVDA and `verified: true` with source/date; then test `market-quotes` separately with the server-only `TWELVEDATA_API_KEY`. Verify cached/closed/unavailable states, held MSFT valuation, existing Fund values at a fixed time, PIN counters and live synthetic AI. A passing catalogue does not prove quotes work. `DEEPSEEK_API_KEY` and optional `AI_MODEL` belong only in function secrets. No Docker is needed for API-bundled function deployment; real database concurrency tests still need real Postgres somewhere. A separately approved hosted synthetic test project is an alternative, not permission to test production children.

Keep commits off the Vercel production branch until backend verification passes. **SUSPECTED:** selected CLI execution should use the reviewed subset; only local selection and installed CLI flags are verified here. The deliberately omitted older Fund version will remain pending and needs its own future migration-order review; do not repair migration history or apply it silently later. Database rollback remains forward-fix only and requires the backup described below.

## Findings and release contents

**CONFIRMED:** the browsable catalogue comes from the active rows of the database table `market_symbols`, queried by `_shared/market.ts:getCuratedSymbols`. Code in `market-screening.ts` filters those rows against a dated verification registry and supplies source metadata. It does not manufacture missing database rows. The browser filters verified returned rows in `kid.invest.tsx`; `src/lib/market-search.ts` trims and lowercases the query, symbols and company names. An empty query returns every supplied row, irrespective of quote availability.

**CONFIRMED:** repository migrations include these already committed release changes, with no modified or uncommitted migration in this task:

- `20261006100000_fund_ups_and_downs.sql`: existing-row backfill and up/down Fund behavior; review `MIGRATION-IMPACT.md` before release.
- `20261008010000_account_pin_attempts.sql`: account-wide PIN attempts and RPC behavior.
- `20261008020000_fix_quarter_settlement.sql`: legacy quarterly settlement compatibility; keep it under direction A.
- `20261008030000_market_catalogue_expansion.sql`: 15 additional verified instruments, bringing the catalogue to 27.

The preceding committed `20261005120000_market_tracker.sql` seeds the original catalogue including NVDA. All earlier committed migrations must already be applied or included in the reviewed migration plan. Do not edit or repair history automatically.

**CONFIRMED:** Worker B's `remote-migration-list.txt` establishes that production `uoghvqciodboxhfopuip` ends at `20261005120000`; all four listed migrations are pending remotely. `remote-functions-list.txt` records kid-finance version 11 and parent-finance version 7, last updated on 6 October 2026. The owner/Worker B reports 12 market_symbols rows, including NVDA; the updated prod-inventory.json reports four active weekly Funds (RM30.00, RM18.59, RM10.00 and RM5.00; all four ticks), one RM5 MSFT Market position, zero quarterly rows, 15 kids and 6 parents with no PIN failures. **CONFIRMED:** the updated authenticated market-symbols capture returns HTTP 200 with 12 rows, NVDA present and no verified key, establishing the response-contract mismatch. The old local-module capture is superseded. Read `MIGRATION-IMPACT.md` for each position; exact private-seed values and deployed source equivalence remain **BLOCKED**, while the live inventory is established.

**CONFIRMED:** pending release contents include the updated `kid-finance` and `parent-finance` functions and their shared helpers: PIN status/attempt handling, quote-independent catalogue/visible quote cache, market calendar/quota states, AI minimization and the DeepSeek provider restoration. Commit history establishes source availability; Worker B must establish each remote deployment version. The pending committed Fund migration changes new-opening behavior and backfills old positions; it must be included in the reviewed impact plan. The proposed 85/115% engine and reserve are not implemented or authorized by this runbook. Frontend changes require a separate reviewed build release.

## CLI verification

Installed CLI help was read for `functions deploy`, `db push`, `migration list`, `link` and `secrets set` on 8 October 2026. Help confirms `--use-api` bundles functions server-side without Docker, `--dry-run` previews migration application, `--linked` selects the linked database and `--env-file` reads secrets from a file. CLI help initially encountered a local telemetry filesystem permission error; a help-only invocation outside the filesystem restriction succeeded. No remote command ran in this engineering task. Worker B performed the separately supplied remote read-only checks.

## Exact commands and order

Release order is **migrations, then functions, then frontend**. The frontend filters on `verified`, which is response metadata returned only by the updated functions, not a column added to `market_symbols`. Do not release the new frontend before verifying the function response shape and NVDA presence. Its updating/retry fallback is a compatibility warning, not permission to skip the backend release.

Complete the local restore rehearsal first; a separate staging project is optional and requires its own authorization. For a later expressly approved release, configure `RELEASE_PROJECT_REF` and `RELEASE_SECRETS_FILE` privately in the operator shell. The confirmed production ref is `uoghvqciodboxhfopuip`; recheck it against the running app and the linked ref before any remote command. The secrets file must be outside this repository, containing `DEEPSEEK_API_KEY`, optionally `AI_MODEL`, and the reviewed child-safety configuration when approved. Do not pass secret values on the command line, print them, or place them in handoff output. Authenticate the CLI through the operator's approved mechanism before these commands.

```powershell
supabase link --project-ref $env:RELEASE_PROJECT_REF
supabase migration list --linked
supabase db push --linked --dry-run
```

Review that plan against the handoff migration list and committed files. Do not use `--include-all`, history repair, `db reset` or seed inclusion to bypass a mismatch. After separate approval, use a coordinated release window. The PIN migration and updated functions ship together: put PIN-changing traffic into maintenance, apply the migration, immediately deploy both functions, then verify PIN RPCs/two connections/already-open sessions before restoring traffic. This sequence is coordinated rather than an atomic SQL/function deployment; if deployment fails, keep traffic paused and fix forward.

```powershell
supabase db push --linked
supabase secrets set --project-ref $env:RELEASE_PROJECT_REF --env-file $env:RELEASE_SECRETS_FILE
supabase functions deploy kid-finance parent-finance --project-ref $env:RELEASE_PROJECT_REF --use-api
supabase migration list --linked
```

`supabase/config.toml` disables gateway JWT verification only for `kid-finance`, which implements its child-session authentication. `parent-finance` keeps gateway JWT verification. Do not add a global `--no-verify-jwt` flag or `--prune`.

These linked database and API-bundled function commands are the CLI-supported no-Docker deployment path. They do not create a local Postgres test runtime. Worker B must verify migrations on fresh real Postgres, catalogue response and quote refresh, synthetic parent/child teardown, provider endpoint, 28 live cases and responsive screenshots. Record sanitized evidence in `analysis/handoff/`. The production target is established by the owner and handoff, not inferred from config.toml. No remote command in this task is authorized.

## When the CLI returns 403

**CONFIRMED:** the earlier `LegacyDbConfigLoginRoleStatusError` / 403 was an account/organization-role mismatch caused by the CLI login. The owner reports it cleared after logging into the account that owns the project, and the new handoff contains successful remote listings. A 403 does not imply missing migrations or a database failure.

Stop release commands. Compare the app URL's public project ref with `supabase/.temp/project-ref` before any remote operation. In the dashboard, the owner must verify that the CLI login belongs to the intended account and organization and has the required project/database access. Use the correct account via the normal CLI login flow or have the organization owner review the existing role. Never weaken database grants, paste access tokens, relink to a guessed project, or use migration repair/reset to bypass a 403. Once the mismatch is resolved, repeat only the read-only migration listing first.

## No-CLI verification using the dashboard

Open the dashboard project whose ref matches the running app (currently `uoghvqciodboxhfopuip`, independently confirmed; `config.toml` names a different ID and must not select the target). An authorized owner can run these read-only SQL statements in that project's SQL Editor:

```sql
select version
from supabase_migrations.schema_migrations
order by version;

select version
from supabase_migrations.schema_migrations
where version in ('20261005120000', '20261006100000', '20261008010000', '20261008020000', '20261008030000')
order by version;

select count(*) as total_rows,
       count(*) filter (where active) as active_rows
from public.market_symbols;

select symbol, name, active, halal_source, halal_checked_on
from public.market_symbols
where symbol = 'NVDA';
```

The committed seed plus expansion contains 27 distinct symbols (12 original plus 15 additions). Compare total/active rows and NVDA against the intended release; an independently deactivated row can legitimately affect the active count. Record versions and public catalogue fields only. A missing migration-history table or permission error is evidence of an unverified setup, not authorization to create or repair it.

Edge Function deployment dates are management-plane metadata, not authoritative rows in `schema_migrations` or `market_symbols`. Do **not** invent a SQL table for them. In Dashboard → Edge Functions, open both `kid-finance` and `parent-finance`, record the latest deployment timestamp/version and compare the deployed source with the approved commit. A recent timestamp alone does not prove correct contents. Finally, capture an authenticated `market-symbols` response: NVDA must be present and every returned row must carry boolean `verified` plus screening source/date. Remove auth headers, request tokens and account data from the capture. No-CLI inspection does not authorize a dashboard deployment.


## Vercel auto-deploy trap and review branch

**9 October verification update:** the linked centsibility project was inspected through Vercel CLI and a read-only project API GET. The current response contains no Git link or production-branch setting. Its latest READY production deployment records `claude/zen-keller-8fd5c6` in Git metadata, which alone does not establish a configured production branch or future auto-deploy behavior. This conflicts with the earlier owner report below; keep the auto-deploy risk precaution and do not push a guessed branch. The three selected backend migrations and both functions have now shipped; see `RELEASE-20261009.md`. Authenticated Market verification and frontend release remain pending.

**CONFIRMED owner fact:** pushing to the configured production Git branch deploys the frontend through Vercel. A source commit is not a backend deployment, but a Git push may deploy the incompatible frontend immediately. Do not push these commits to the production branch before the backend has shipped and passed its checks. Keep this work on `codex/local-upgrade-rehearsal` for review. A review-branch push can still create a Vercel preview: ensure that preview targets local/test data or has access protection, and do not treat it as production approval. **BLOCKED:** the exact Vercel production-branch name and preview environment settings have not been inspected.

Required approved sequence: back up; complete the local rehearsal and review legacy impact; coordinate migrations and both functions with money/PIN traffic paused; verify migration versions, legacy values/counters and the verified catalogue response; only then merge/push the reviewed frontend to the actual Vercel production branch. If backend verification fails, keep the frontend commits off that branch and fix forward. Do not use a frontend rollback to undo settled money.

## Backup before any release or Git push

These backup commands are operator instructions, **not executed by this task**. Reconfirm the linked production ref and authorized owner login first. Store backups in git-ignored `analysis/private/` (or a private folder outside the checkout). Check ignore behavior before creating files:

```powershell
New-Item -ItemType Directory -Force -Path analysis/private | Out-Null
git check-ignore analysis/private/schema.sql analysis/private/data.sql
supabase db dump --linked --schema public --file analysis/private/schema.sql
supabase db dump --linked --data-only --schema public,auth --file analysis/private/data.sql
```

The installed CLI help confirms `--linked`, `--schema`, `--data-only` and `--file` on 8 October 2026. Dump execution needs Docker for pg_dump. The first command backs up application schema; the second requests application and auth data, but managed tables may still be excluded by Supabase dump rules. Inspect the dump's table inventory privately, verify rows/counts and confirm the necessary auth parent IDs are restorable. A successful command alone is not proof of a complete backup. Keep keys, password hashes, child names, session tokens and raw data out of Git and handoff logs. Take a consistent maintenance-window snapshot and record capture time; do not export changing money tables independently under live traffic.

Without Docker, use Dashboard CSV exports of **kids, transactions, investments, goals, loans, approvals, rewards and scheduled_hibahs**, plus related ledger/approval tables if present. Export commander_pins and the relevant auth parent identity mapping privately for PIN/foreign-key rehearsal, and market_symbols for catalogue checks. Check actual schema for any added money tables; the listed set is the committed baseline, not a guarantee about schema drift. CSV exports do not back up functions, constraints, grants, triggers, auth-managed state or migration history, and separately exported tables are not automatically transaction-consistent. Archive the read-only migration/function metadata and schema separately. If a consistent, restorable backup cannot be demonstrated, stop the release. See `upgrade-rehearsal.md` for local SQL/CSV restore requirements and separation from synthetic AI tests.


## Rollback: database forward fixes and function source

### Verified private recovery artifacts — 9 October 2026

The approved wrap-up operation downloaded the exact deployed kid-finance and parent-finance source trees separately into `analysis/private/production-backup-20261008/deployed-kid/` and `deployed-parent/`, including shared imports. These private source artifacts supersede the suspected 40f8c94 candidate described below. Preserve their separate shared trees; do not merge one over the other. Keep the original gateway JWT configuration when preparing an approved rollback package. Use `supabase functions deploy kid-finance --project-ref uoghvqciodboxhfopuip --workdir analysis/private/production-backup-20261008/deployed-kid --use-api` and the corresponding parent-finance command against deployed-parent only after adding and verifying the original config.toml in each package. These are instructions, not executed rollback commands. An old-source rollback still needs compatibility review against the account-wide PIN migration and AI minimization safeguards.

The native no-Docker backup path is implemented by `analysis/native-backup.py`; it reads a privately saved CLI dump plan without executing its shell text, validates the target and uses pg_dump directly. The resulting custom archive includes public/auth/storage metadata/supabase_migrations/extensions. It was restored locally with `analysis/restore-native-backup.py`; local restore omits ACL/owner restoration and duplicate precreated schema entries for portability. Storage object contents, Edge Function secrets and cluster roles are not included. Native tooling stays in git-ignored analysis/private; no system installation or Docker was used.

The local upgrade rehearsal (`analysis/rehearse-wrapup.py`) passed for the three selected migrations, including the real two-connection PIN test. It is not a Supabase HTTP or Edge Function runtime test. Before release, recheck backup freshness and take a new snapshot if money rows have changed. As of the latest attempt, current CLI access cannot see the target and no production mutation has occurred; account access must be restored before following the release commands.

**CONFIRMED policy:** database changes are **forward-fix only**. The consistent, restorable **pre-push backup is mandatory**, before a backend release or any push that can trigger Vercel. If the backup is missing or its restore cannot be demonstrated, stop release. A backup is evidence and a recovery resource, not permission to replace live money data: restore it into an isolated local database to compare terms, counters and ledger effects, then prepare an approved new forward migration. Never run reverse/down migrations, migration repair, db reset or overwrite live production rows with an old snapshot. Settlements already posted require reconciliation, not an engine-only reversal. Preserve the original rules of both legacy positions and any positions opened after release.

**CONFIRMED handoff timestamps:** kid-finance **v11** updated at `2026-10-06T08:57:55.651Z`; parent-finance is **v7**, not v11, updated at `2026-10-06T08:58:14.955Z`. The owner's approximately 08:57 UTC deployment matches this window.

**SUSPECTED rollback source:** `40f8c94ae0ec51b7a3aee2ee1ea3f1c72967a283` (`40f8c94`, Investment funds and Market Tracker). It changes both functions and introduces the shared Market helper; its catalogue returns rows without verified, matching the captured deployed response. Its predecessor ccec1ab has no child market-symbols handler; the subsequent 950fc1b changes both functions on 7 October, after the recorded deployment. These source features make 40f8c94 the most likely complete source snapshot. Its commit time is **08:59:44 UTC**, after the deployment (about 1 minute 48 seconds after kid-finance), so the source could have been deployed from an uncommitted working tree before being committed. Timestamp proximity and matching response shape do **not** prove exact bundle equality.

**BLOCKED:** the exact deployed source was not downloaded or compared with the candidate. The supplied ezbr_sha256 values hash deployment bundles, not individual Git files; do not claim equality from a file/archive hash. Before treating this candidate as the approved rollback source, the owner must compare Dashboard deployed source/bundle and all shared imports, retain that artifact privately, and test it against the upgraded local schema. If a different deployed source is found, archive and use that verified source instead. No IDE transcript or log folder was used to infer this candidate: evidence is Git history and the explicitly supplied handoff files.

The following commands are **prepared operator instructions only**, not run by this task. They create a private source checkout without switching/resetting the review branch, include the complete shared-function tree and the original JWT configuration, and redeploy only the functions after separate emergency approval and candidate verification:

```powershell
$rollbackFolder = Join-Path (Get-Location) 'analysis/private/rollback-40f8c94'
New-Item -ItemType Directory -Force -Path $rollbackFolder | Out-Null
git archive --format=tar --output=analysis/private/rollback-40f8c94.tar 40f8c94 -- supabase/functions supabase/config.toml
tar -xf analysis/private/rollback-40f8c94.tar -C $rollbackFolder
supabase functions deploy kid-finance parent-finance --project-ref uoghvqciodboxhfopuip --workdir $rollbackFolder --use-api
```

The installed CLI help confirms functions deploy with --use-api and global --workdir; API bundling is the no-Docker function path. Explicit --project-ref must match the app and operator-approved project; the old config.toml project_id must not select the remote target. Do not add --no-verify-jwt or --prune. Keep existing server secrets private and verify the candidate uses DEEPSEEK_API_KEY; do not expose keys in archive names, commands or output.

A function rollback **does not revert database functions, backfilled rates, settlements or balances**. This old snapshot predates current account-wide PIN handling and AI data minimization, so keep affected PIN/money/Penny traffic paused until those regressions and RPC contracts have been reviewed. Rolling functions back while keeping the newest frontend leaves the catalogue without verified and PIN-status actions unsupported. Restore the previously compatible frontend deployment through the approved Vercel rollback procedure after checking its backend contract; do not push the newest production branch as a rollback shortcut. After any approved rollback, verify function versions/source, auth/PIN behavior, all four legacy Fund values/statuses, MSFT valuation states and catalogue response on the compatible frontend. Failure keeps traffic paused and requires an approved forward repair.


### Pending selected-catalogue UI revision — 9 October 2026

CONFIRMED local-only revision: new forward migration `20261009010000_market_selected_additions.sql` adds eight instruments to the 27-row catalogue (35 total). The shared `market-screening.ts` metadata and functions must accompany it so the new symbols receive dated verification fields. Do not include the excluded Fund engine migration. Release remains separately authorized: take the mandatory backup, apply this explicit catalogue migration, deploy updated kid-finance/parent-finance, verify 35 rows and dated verified responses using an authorized normal session, then release the frontend. This task did not push or deploy the UI revision. Keep it on the review branch until backend readiness; git push may trigger Vercel. Twelve Data reference coverage was checked for the eight additions, but live quote entitlement was not. Closed markets should retain explicitly labeled saved data rather than generate provider requests.


### Pending missing-price fix — 9 October 2026

Owner-approved exception in adcfdaa: the kid-finance market-symbol detail action may obtain the initial quote for an uncached instrument while the market is closed. List browsing and existing cached quotes retain the no-closed-refresh rule and all provider quota checks remain active. Frontend correction ee2ee82 labels closed/saved prices and suppresses absent timestamps. No migration is needed for this AMD fix. Release kid-finance before the frontend, with the normal backup and project checks; no deployment was performed for this fix. Live provider entitlement and response must be checked after approved release using an authorized normal session.


### Completed Market release — 9 October 2026

See RELEASE-MARKET-20261009.md. kid-finance v14 and frontend deployment dpl_8fhYStspfdwzc5E8HgEm1XE75wjJ are live; no migration was applied. Production public Supabase settings are configured. Future isolated frontend uploads must include the four client-imported public shared modules: market-screening.ts, market-calendar.ts, market-types.ts and penny-intents.ts. Trace all src imports and build the exact upload package before deployment. Exclude analysis/private, tests, node_modules and generated dist. Validate the candidate's public project reference and login-page rendering before primary-domain promotion. Never bypass Vercel's vulnerable-package block; use the patched locked TanStack Start release.
