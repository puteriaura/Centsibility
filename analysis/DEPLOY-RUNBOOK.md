# Deployment runbook — preparation only

No deployment is authorized or performed by this task. Worker B owns runtime checks; a human must separately authorize release. Commands below are for that approved operator in a reviewed clean checkout.

## Findings and release contents

**CONFIRMED:** the browsable catalogue comes from the active rows of the database table `market_symbols`, queried by `_shared/market.ts:getCuratedSymbols`. Code in `market-screening.ts` filters those rows against a dated verification registry and supplies source metadata. It does not manufacture missing database rows. The browser filters verified returned rows in `kid.invest.tsx`; `src/lib/market-search.ts` trims and lowercases the query, symbols and company names. An empty query returns every supplied row, irrespective of quote availability.

**CONFIRMED:** repository migrations include these already committed release changes, with no modified or uncommitted migration in this task:

- `20261008010000_account_pin_attempts.sql`: account-wide PIN attempts and RPC behavior.
- `20261008020000_fix_quarter_settlement.sql`: legacy quarterly settlement compatibility; keep it under direction A.
- `20261008030000_market_catalogue_expansion.sql`: 15 additional verified instruments, bringing the catalogue to 27.

The preceding committed `20261005120000_market_tracker.sql` seeds the original catalogue including NVDA. All earlier committed migrations must already be applied or included in the reviewed migration plan. Do not edit or repair history automatically.

**SUSPECTED:** deployment lag could explain missing catalogue rows or an older response without `verified`. Handoff files now exist: migration listing returned 403, and the capture contains local JavaScript module requests rather than a backend catalogue response. Neither establishes deployed state. A missing expansion alone does not explain missing NVDA: it belongs to the original seed. Confirm or reject deployment lag only with the checks below and an authenticated `market-symbols` response.

**CONFIRMED:** pending release contents include the updated `kid-finance` and `parent-finance` functions and their shared helpers: PIN status/attempt handling, quote-independent catalogue/visible quote cache, market calendar/quota states, AI minimization and the DeepSeek provider restoration. Commit history establishes source availability; Worker B must establish each remote deployment version. No new Fund engine is part of this release. Frontend changes require a separate reviewed build release.

## CLI verification

Installed CLI help was read for `functions deploy`, `db push`, `migration list`, `link` and `secrets set` on 8 October 2026. Help confirms `--use-api` bundles functions server-side without Docker, `--dry-run` previews migration application, `--linked` selects the linked database and `--env-file` reads secrets from a file. CLI help initially encountered a local telemetry filesystem permission error; a help-only invocation outside the filesystem restriction succeeded. No remote command ran.

## Exact commands and order

Release order is **migrations, then functions, then frontend**. The frontend filters on `verified`, which is response metadata returned only by the updated functions, not a column added to `market_symbols`. Do not release the new frontend before verifying the function response shape and NVDA presence. Its updating/retry fallback is a compatibility warning, not permission to skip the backend release.

Use a separate verified staging project first. Configure `STAGING_PROJECT_REF` and `STAGING_SECRETS_FILE` privately in the operator shell. The secrets file must be outside this repository, containing `DEEPSEEK_API_KEY`, optionally `AI_MODEL`, and the reviewed child-safety configuration when approved. Do not pass secret values on the command line, print them, or place them in handoff output. Authenticate the CLI through the operator's approved mechanism before these commands.

```powershell
supabase link --project-ref $env:STAGING_PROJECT_REF
supabase migration list --linked
supabase db push --linked --dry-run
```

Review that plan against the handoff migration list and committed files. Do not use `--include-all`, history repair, `db reset` or seed inclusion to bypass a mismatch. After separate approval, use a coordinated release window. The PIN migration and updated functions ship together: put PIN-changing traffic into maintenance, apply the migration, immediately deploy both functions, then verify PIN RPCs/two connections/already-open sessions before restoring traffic. This sequence is coordinated rather than an atomic SQL/function deployment; if deployment fails, keep traffic paused and fix forward.

```powershell
supabase db push --linked
supabase secrets set --project-ref $env:STAGING_PROJECT_REF --env-file $env:STAGING_SECRETS_FILE
supabase functions deploy kid-finance parent-finance --project-ref $env:STAGING_PROJECT_REF --use-api
supabase migration list --linked
```

`supabase/config.toml` disables gateway JWT verification only for `kid-finance`, which implements its child-session authentication. `parent-finance` keeps gateway JWT verification. Do not add a global `--no-verify-jwt` flag or `--prune`.

These linked database and API-bundled function commands are the CLI-supported no-Docker deployment path. They do not create a local Postgres test runtime. Worker B must verify migrations on fresh real Postgres, catalogue response and quote refresh, synthetic parent/child teardown, provider endpoint, 28 live cases and responsive screenshots. Record sanitized evidence in `analysis/handoff/`. No production project is inferred from the repository configuration.

## When the CLI returns 403

**CONFIRMED:** the last linked migration check returned `LegacyDbConfigLoginRoleStatusError` and HTTP 403 (insufficient privileges). **SUSPECTED:** CLI account/organization-role mismatch; the exact cause has not been established. A 403 does not imply missing migrations or a database failure.

Stop release commands. Compare the app URL's public project ref with `supabase/.temp/project-ref` before any remote operation. In the dashboard, the owner must verify that the CLI login belongs to the intended account and organization and has the required project/database access. Use the correct account via the normal CLI login flow or have the organization owner review the existing role. Never weaken database grants, paste access tokens, relink to a guessed project, or use migration repair/reset to bypass a 403. Once the mismatch is resolved, repeat only the read-only migration listing first.

## No-CLI verification using the dashboard

Open the dashboard project whose ref matches the running app (currently `uoghvqciodboxhfopuip`, independently confirmed; `config.toml` names a different ID and must not select the target). An authorized owner can run these read-only SQL statements in that project's SQL Editor:

```sql
select version
from supabase_migrations.schema_migrations
order by version;

select version
from supabase_migrations.schema_migrations
where version in ('20261005120000', '20261008010000', '20261008020000', '20261008030000')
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
