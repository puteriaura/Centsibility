# Deployment runbook — preparation only

No deployment is authorized or performed by this task. Worker B owns runtime checks; a human must separately authorize release. Commands below are for that approved operator in a reviewed clean checkout.

## Findings and release contents

**CONFIRMED:** the browsable catalogue comes from the active rows of the database table `market_symbols`, queried by `_shared/market.ts:getCuratedSymbols`. Code in `market-screening.ts` filters those rows against a dated verification registry and supplies source metadata. It does not manufacture missing database rows. The browser filters verified returned rows in `kid.invest.tsx`; `src/lib/market-search.ts` trims and lowercases the query, symbols and company names. An empty query returns every supplied row, irrespective of quote availability.

**CONFIRMED:** repository migrations include these already committed release changes, with no modified or uncommitted migration in this task:

- `20261008010000_account_pin_attempts.sql`: account-wide PIN attempts and RPC behavior.
- `20261008020000_fix_quarter_settlement.sql`: legacy quarterly settlement compatibility; keep it under direction A.
- `20261008030000_market_catalogue_expansion.sql`: 15 additional verified instruments, bringing the catalogue to 27.

The preceding committed `20261005120000_market_tracker.sql` seeds the original catalogue including NVDA. All earlier committed migrations must already be applied or included in the reviewed migration plan. Do not edit or repair history automatically.

**SUSPECTED:** deployment lag could explain a missing NVDA row, an older response without `verified` fields, or quote/list coupling. Neither `analysis/handoff/migration-list.txt` nor `analysis/handoff/market-network-response.json` exists at this review. There is no remote comparison, so committed is not synonymous with deployed. When those files arrive, compare remote migration versions and the exact `market-symbols` response (NVDA presence, `verified`, catalogue error versus quote error). A missing expansion alone does not explain missing NVDA: it belongs to the original seed. An older function may explain filtering of unmarked rows. Reject the hypothesis if the relevant migrations, current response shape and NVDA row are present.

**CONFIRMED:** pending release contents include the updated `kid-finance` and `parent-finance` functions and their shared helpers: PIN status/attempt handling, quote-independent catalogue/visible quote cache, market calendar/quota states, AI minimization and the Anthropic provider change. Commit history establishes source availability; Worker B must establish each remote deployment version. No new Fund engine is part of this release. Frontend changes require a separate reviewed build release.

## CLI verification

Installed CLI help was read for `functions deploy`, `db push`, `migration list`, `link` and `secrets set` on 8 October 2026. Help confirms `--use-api` bundles functions server-side without Docker, `--dry-run` previews migration application, `--linked` selects the linked database and `--env-file` reads secrets from a file. CLI help initially encountered a local telemetry filesystem permission error; a help-only invocation outside the filesystem restriction succeeded. No remote command ran.

## Exact commands and order

Use a separate verified staging project first. Configure `STAGING_PROJECT_REF` and `STAGING_SECRETS_FILE` privately in the operator shell. The secrets file must be outside this repository, containing `ANTHROPIC_API_KEY`, optionally `AI_MODEL`, and the reviewed child-safety configuration when approved. Do not pass secret values on the command line, print them, or place them in handoff output. Authenticate the CLI through the operator's approved mechanism before these commands.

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
