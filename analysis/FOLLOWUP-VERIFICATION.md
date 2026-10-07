# Follow-up verification — 8 October 2026

Nothing was deployed. The requested order was followed; when a runtime step was blocked, its evidence was recorded and independent subsequent work continued. Existing unrelated changes remain unstaged.

| Item | Finding label | Verified work | What remains unverified |
|---|---|---|---|
| 1. Visual verification | **BLOCKED BY NO RUNTIME ACCESS** | Playwright launched Chrome inside the sandbox and attempted Home, Market, Card, Recap and Chat at 360×800, 390×844 and 1440×1000. All 15 navigations returned `ERR_NETWORK_ACCESS_DENIED`. Edge failed during startup. Both localhost and 127.0.0.1 were tried. | No screenshots were produced. Recap tap/hold/back, card reveal/timeout, chat resize and visual defects could not be observed or fixed. The executable runner and per-screen results are saved. |
| 2. Market search | **CONFIRMED** list scope; **SUSPECTED** explanation of the user's particular search | Executed the actual filter against the repo's 12 seeded instruments. `AMZN`, `Amazon` and `stocks` produce zero matches; `Apple` and `TSLA` match. Search covers returned curated symbol/name entries, not every cached quote or the provider catalogue. Added explicit “Not in our list” copy and a separate list-load failure message. Commit `443ac54`. | The original search term was not supplied. This reproduces the zero-result symptom, not the exact deployed session. Browser reproduction remains blocked. |
| 3. PIN concurrency | **BLOCKED BY NO RUNTIME ACCESS** | Wrote a real Postgres-only test using two distinct connections, observable row-lock contention, stored failure count, subsequent status refresh and lock enforcement. No PGlite PIN test was run for this request. | Docker, Supabase CLI and psql are absent from PATH and their standard installation locations were not found. `psycopg` is absent; loopback database connections are denied by the sandbox with Windows error 10013. `LOCAL_SUPABASE_DB_URL` is not configured. No real Postgres concurrency or already-open browser status test ran. |
| 4. Live AI | **BLOCKED BY NO RUNTIME ACCESS** live results; **CONFIRMED** code data flow | Saved all 28 cases individually as blocked, with zero provider calls. Wrote staging-only seed, teardown, endpoint and isolated live-model probe scripts. Syntax checks pass; missing configuration and repo-project refusal guards execute before requests. Documented the model data flow and official public policy limits. | No verified staging URL, synthetic fixture or staging-only credentials are configured. Parent/child creation and deletion were not run against a backend. Neither endpoint nor live-model results are claimed. API-specific contractual retention/no-training/child-data terms remain unverified. |
| 5. Quarterly settlement | **CONFIRMED** local defect and correction; **BLOCKED BY NO RUNTIME ACCESS** deployed position audit | Original function fails the regression. New forward migration adds the missing 90-day quarterly interval. Tests cover lengths 1–4, original stored rates/protection/seed, maturity, path payout and idempotence. Read-only audit flags a synthetic premature closure and four correctly matured positions. Separate commit `57de52d`. | Actual existing remote positions and affected counts were not read. No migration was applied remotely. Historical premature closures must be reviewed; the fix deliberately does not reopen positions or debit wallets retrospectively. |
| 6. Screenshot versus repo | **CONFIRMED** committed/local discrepancy; **BLOCKED BY NO RUNTIME ACCESS** deployed comparison | Committed HEAD's options are Every minute, Daily and Weekly. Preexisting uncommitted edits change SQL options, demo options and frontend defaults to Quarterly with lengths 1–4. That is the source of the previous quarterly options response. | No deployed build/URL or backend options have been inspected, so deployed app versus repo equality cannot be asserted. A read-only staging options audit is ready once staging is identified. |
| 7. Fund proposal revision | **CONFIRMED** analysis only | Recalibrated to current weekly log volatility without an increase. Added tier-scaled positive parent drift, 70% floor, 130% cap, reserve/exposure calculations, all required metrics and 1,200 same-seed determinism checks. Ran 200,000 paths for each of 12 tier/duration combinations. | No production Fund redesign, ledger reserve, clamp, drift or minute-mode eligibility change was implemented. Financial conservation and demo isolation remain implementation requirements. |
| 8. Decisions | **CONFIRMED** recorded | Proposal records 3 months (13 weeks), parent gains/losses/reserve, RM25 position, RM100 total, default max Medium, approval above RM10 and minute demo only. Existing quarters retain their original 90-day terms. | These proposal decisions are not yet enforced by production code. |
| 9. Aeon reference | **CONFIRMED** missing requested reference | Earlier attachments contain Aeon Home and Daily Wrap references. The Card image is Centsibility's practice card. The latest “[reattach]” contains no actual image attachment. | No Aeon card-page reference is available. None was invented. |

Local checks: market-search reproduction passes; quarterly red/green regression and synthetic position audit pass; TypeScript `--noEmit` passes; focused ESLint passes with the formatting rule disabled; new market helper formatting was fixed. The full formatting check failed in the mixed working tree and has not been declared clean or attributed entirely to preexisting edits. No production build or deployment is claimed. PGlite was used only for the quarterly functional regression and synthetic audit, never as a substitute for the requested real Postgres PIN test.

Artifacts:

- `playwright-followup.mjs`, `playwright-followup-results.json`: attempted sandbox screenshots/interactions and exact blocked results.
- `pin-postgres-two-connections.py`: local real Postgres concurrency/status regression.
- `quarterly-position-audit.sql`: read-only audit to run once a database is explicitly identified; no remote position data is present here.
- `STAGING-SETUP.md`: complete environment variable names, synthetic account lifecycle, smallest staging setup, data flow and provider terms.
- `staging-seed.mjs`, `staging-teardown.mjs`: guarded synthetic accounts; credentials stay in an ignored local manifest.
- `staging-live-ai.mjs`, `staging-live-ai-results.json`, `STAGING-LIVE-AI-CASES.md`: prepared live runner and per-case blocked record.
- `staging-options-audit.mjs`: read-only comparison of staging database options and child endpoint options.
- `FUND-PROPOSAL.md`, `fund-revised-12-combinations.csv`, `fund-revision-validation.json`: revised proposal, metrics and deterministic reference results.

Expected parent cost per RM10 over four weeks:

| Tier | Gross gains paid | Losses received | Net expected cost |
|---|---:|---:|---:|
| Low | RM0.0344 | RM0.0144 | RM0.0199 |
| Medium | RM0.0689 | RM0.0289 | RM0.0400 |
| High | RM0.1381 | RM0.0579 | RM0.0802 |

The proposed opening reserve is RM3 per RM10 principal; gross child payout cap is RM13. At the RM25 position limit reserve is RM7.50 and cap RM32.50; at RM100 total active principal reserve is RM30 and cap RM130. Bounds are enforced in the proposal analysis only.
