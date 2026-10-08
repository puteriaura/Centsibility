# Wrap-up release candidate — 8 October 2026

**Latest status:** the approved backend release completed on 9 October; see `RELEASE-20261009.md`. PIN/quarter/catalogue migrations shipped, Fund engine excluded, kid-finance v13 and parent-finance v9 active. Existing money rows and four Fund valuation paths are unchanged; catalogue has 27 entries including NVDA. Normal-login HTTP catalogue/quote verification and frontend release are still pending. No Git push occurred.

## Update — 9 October 2026

The native production backup was successfully restored into real loopback PostgreSQL 17.11. The selected three-migration upgrade preserved all four active weekly Fund rows and their sampled value paths, preserved 22 other public tables, and expanded the catalogue to 27. The actual catalogue helper verified NVDA and screening metadata. The Fund engine migration remains excluded. Two simultaneous PostgreSQL connections reproduced lock waiting and verified atomic PIN attempts, lockout and an already-open session's next status read. These database checks are CONFIRMED; browser polling, Supabase HTTP runtime and live provider behavior are still unverified.

Commits ebde899 and 6145bf3 save the rehearsal evidence and remove authenticated request payload logging. The owner has approved the release, but a fresh CLI check cannot see the approved production project and linking returns an access error. Production release is BLOCKED by current account access. No maintenance deployment, migration application, function deployment or Git push has occurred. The historical table below records the earlier candidate state; its backup, PostgreSQL and approval blocks are superseded by this update. Production Market has not yet been repaired.

The current version is consolidated in the existing project root on `codex/local-upgrade-rehearsal`. No older checkout was copied over it. Older branches, the preserved quarterly WIP branch, unrelated documents and Worker B's handoff files remain intact. No push, deployment, production write, Docker installation or migration-history edit occurred.

## Verification

| Area | Label | Verified | Remaining |
|---|---|---|---|
| Root consolidation | CONFIRMED | Shared Penny assets, landing page, app icons, goal feedback and chat branding committed together; no missing source assets in the production build | Owner review of final presentation |
| Market search | CONFIRMED | Source and mocked server tests: 27 screened entries, empty-query browsing, case-insensitive NVDA/company names; visible-row quote requests only; 15-minute cache; closed/stale/unavailable separation; quota fallback; no entry-price substitute | Production still returns 12 old-shape entries with no `verified`; backend release and provider quote check BLOCKED |
| Market presentation | CONFIRMED | No-timestamp banner fixture omits the entire update clause; old-shape fixture shows updating plus Retry | Real provider configuration/entitlement, fresh quotes and actual held MSFT position not tested |
| Responsive UI | CONFIRMED | Local browser assertions and screenshots at 360, 390 and 1440 for Landing, Home, Chat, Market, Recap and Card; composer grows; no tested Home/Chat/Landing page-wide overflow; Recap tap/hold/resume/back/close; sample card hides at 30 seconds | Synthetic DEV data only, not production authentication or payments; reduced-motion behavior has source/component coverage rather than full browser interaction coverage |
| Primary pages | CONFIRMED | 22 child/parent route smoke checks at 390px; no page exceptions or horizontal overflow; Zakat/Rewards aliases reach the correct tabs | Route rendering is not end-to-end transaction persistence; real transfer/loan/goal/approval writes are BLOCKED |
| Legacy Funds | CONFIRMED | Absent legacy protection field displays original principal-floor/early-closure terms; original 90-day quarterly dates; explicit newer unprotected terms preserved; closed payout preserved; no raw-row mutation; mocked RPC regression passes | Exact live values require private seeds/runtime access; no engine, reserve or settlement redesign implemented |
| AI | CONFIRMED | 13 allowlist intents, 40 offline safety cases and 18 server helper cases pass; DeepSeek server config retained; provider-neutral disclosure; client boundary scan passes | 28 live-model cases, provider account/model availability, owner-approved child-safety configuration and real backend response BLOCKED |
| PIN | BLOCKED | Client/unit safeguards covered; no production demo-token/bypass/provider leakage in build scan | Two-connection real Postgres race and already-open real sessions not tested; PGlite is supplementary only |
| Build | CONFIRMED | Client TypeScript, server TypeScript with local Deno declarations, 165 unit tests, production build and 86-file boundary scan pass | Deployed Deno execution not tested; existing large-chunk build warning remains |
| Release | SUSPECTED | Local package selection and CLI help verified; prepared package excludes Fund engine migration, includes PIN/quarter/catalogue plus baseline and current functions | Selected migration upgrade on real Postgres, remote dry run, backup restore and release approval BLOCKED |

Evidence: `corrected-ui-results.json`, `corrected-ui/`, `route-smoke-results.json`, the runnable runtime suites, `MIGRATION-IMPACT.md`, and Worker B's existing `handoff/market-network-response.json` / `prod-inventory.json`. The initial cold dev-server navigation timed out once; rerunning after compilation with a navigation-specific timeout passed. Two initial smoke failures were intentional legacy route redirects; their destination and tab are now asserted. No unobserved production behavior is marked working.

## Demo sequence

1. Open the local development app and use its development-only synthetic account controls. Say clearly that these are demonstration responses, not live money or stock prices.
2. Show Home, Wallet and a Tabung goal; explain parent approval and limits.
3. Browse Market, search NVDA and NVIDIA, open the screening source/date, and explain closed/stale/unavailable pricing. Do not present cached demo prices as live quotes.
4. Open Daily Wrap; tap forwards, hold to pause, go back and close.
5. Open the practice card; explain unsupported bank payments, reveal sample details through the demo PIN, and show automatic hiding. Explain settings and Help.
6. Open Penny; show the disclosure and resizing input. Live AI is not signed off; use only synthetic/adult data in any later provider check.
7. Open the parent overview, approvals and reports. Do not claim real write persistence based on synthetic responses.

## Remaining release gate, without Docker on this laptop

The production Market issue cannot be resolved by a local frontend commit alone. An explicitly approved backend release and sanitized authenticated catalogue/quote checks are required. Keep this review branch off the Vercel production branch until then. Back up the production money tables first. Use the isolated wrap-up package in `DEPLOY-RUNBOOK.md`; never blindly push all pending migrations.

No verified separate test project is configured. The smallest alternative is an owner-approved hosted Supabase test project, with synthetic parent/child accounts and its own provider keys. Required names: `STAGING_PROJECT_REF`, `STAGING_SUPABASE_URL`, `STAGING_SUPABASE_SERVICE_ROLE_KEY`, `STAGING_SUPABASE_ANON_KEY`, `STAGING_DEEPSEEK_API_KEY`, and `STAGING_APP_URL` if using a hosted frontend. The test functions require server-only `DEEPSEEK_API_KEY`, `TWELVEDATA_API_KEY`, and optional `AI_MODEL`; configure values privately. Existing seed/teardown guards must still reject production. Real PIN concurrency additionally requires a direct disposable Postgres connection and an approved test runner; current local-only guards must not be bypassed to point at production or a pooler.

A hosted test project avoids Docker for app/function testing. It does not automatically satisfy the current local-only Postgres race gate or authorize any production child-data AI testing. Those remaining checks require a separate, concrete test approval. Source consolidation and offline verification are complete; full runtime/release sign-off remains BLOCKED.
