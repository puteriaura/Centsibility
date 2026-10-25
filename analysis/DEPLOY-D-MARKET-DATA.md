# DEPLOY-D: market data release plan

Status: plan only, 25 October 2026. No step below was executed during the build. Each numbered stage requires the owner's separate approval before execution. Build approval does not authorize deployment, provider probes, secret changes, Vault, extension changes or scheduling.

Source branch: `feat/market-keyless-quotes`, based on `fad245928c105e11e7d10ecda33e8309c38a59c0`. The build is backend-only. Review the worker's final test report and `analysis/MARKET-DATA-TERMS-RISK.md` first. Yahoo terms remain unchecked because direct retrieval was blocked.

## D0: read-only preflight

After approval, collect the market-cache and attempt-count evidence described in section 4 of `analysis/MARKET-DATA-PLAN-20261025.md`. List secret names only. Confirm the target project and deployed function versions without exposing values. Record the current backup and rollback identifiers.

## D1: provider reachability probe

After separate approval, prepare a selected `git archive` backend release folder and deploy only `market-refresh` with its shared dependencies. Do not deploy kid-finance yet. Never use an include-all migration operation; exclude the deferred `20261006100000` and `20261009010000` migrations.

Use the existing operator secret-setting workflow referenced in the approved plan to generate and set MARKET_REFRESH_TOKEN privately. Never print or commit its value. Call the authorized probe once, which makes one budgeted Yahoo request and one budgeted Nasdaq watchlist request and writes no quotes or closes. Record status, parsing result and price only. Stop if neither provider works from Supabase Edge. Return to the owner before continuing.

## D2: native backup

After approval, take and verify a native backup using the DEPLOY-A procedure. Preserve the exact selected release folder for rollback. No database change precedes the verified backup.

## D3: shared backend release

After approval, deploy kid-finance and parent-finance from the reviewed selected folder; both consume the shared market and investment modules. Do not ship frontend changes or unrelated migrations. Leave the existing provider secret untouched for rollback.

## D4: scheduled refresh

After approval, the operator checks pg_cron and pg_net availability and handles any required extension setup separately. The operator creates the market_refresh_url and market_refresh_token Vault entries privately in the SQL editor. Values must not be printed or stored in git.

Apply only `20261026000000_market_close_refresh.sql`. It schedules every 15 minutes from 17:00 through 23:59 UTC, Monday to Friday, when both extensions already exist. If either extension is absent, it prints a notice and schedules nothing. The migration does not enable extensions, modify financial functions or change tables.

## D5: verify after the close

After approval, run one authorized sweep and inspect provider-labelled market_api_calls rows and the scheduled job. One run has only six shared attempts available, so a 27-symbol catalogue cannot all finish in one run. Use subsequent scheduled runs or separately approved retries after the rolling-minute budget resets; verify every active instrument eventually has a settled post-close quote. Repeat verification the morning after the next US close.

Confirm that the child holding shows Market closed without Stale data, with the real price time, and that a daytime buy/sell refreshes only when its SQL age guard requires it. Do not create a real child trade without explicit authorization. Record any unavailable symbol or failed provider rather than fabricating data.

## D6: release record

Write `analysis/RELEASE-D-<date>.md` with actual versions, checks and unresolved issues and commit that record separately. A push needs its own approval.

## Rollback, only after approval

Use the approved plan's selected-folder rollback reference at `8b21db5` for kid-finance v22 and parent-finance v17, subject to rechecking the recorded deployed versions at D0. The old provider secret remains available. Unschedule market-close-refresh and remove the new refresh function through the approved operator workflow. No rollback command was run in this build.
