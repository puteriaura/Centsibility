# Implementation and verification — 8 October 2026

Items 1, 2, 3, 7, 4, 5, and 6 have been implemented locally and committed in that order. Item 8 remains a proposal. No deployment was performed. Existing unrelated working-tree edits were preserved and excluded from these commits.

## Audit findings and delivered changes

| Item | Finding label | What was wrong | What changed | Verified evidence and limits |
| --- | --- | --- | --- | --- |
| 1 · PIN | **CONFIRMED** | The actual child verifier read an account snapshot and wrote its increment back. Controlled concurrent calls lost one attempt; an expired lock did not reset the child counter. Open screens retained old counts. | Server-only `kid_pin_result` locks the account row, guards against a changed PIN hash, counts each failed result, resets on success/expiry, and locks for 15 minutes at five failures. Child login reuses it. `pin-status` exposes the authenticated account count. Privacy, parent unlock, transfer, and chat PIN screens refresh every three seconds and on focus. Transfer errors no longer retain numeric attempt counts. | SQL regression submits two calls together and reads the same resulting count through two session views; checks lock, expiry, success, hash changes and grants. PGlite queues database calls, so this is not a two-connection PostgreSQL stress test. Independent deployed devices and open-screen polling are **BLOCKED BY NO RUNTIME ACCESS**. The existing single active child session-token model remains in place. |
| 2 · Market | **CONFIRMED** | The list only read the quote cache. Errors were swallowed; timestamps could be invented; four rigid columns crowded the picker. Missing quotes became entry prices and fabricated portfolio values. | Refreshes the list through the existing quote provider/cache budget, polls visible pages every minute and refreshes on focus, exposes request errors and retry, wraps the picker into three flexible columns plus a price row. Missing valuations remain null through holdings and family totals. Wallet-based Zakat calculation stops when its total is unavailable. Open/closed, stale, and unavailable remain separate. Provider price time is shown when available; retrieving an old open-market price does not make it fresh. Moon and info controls expose named, dated per-instrument screening evidence. | Actual helpers pass mocked-provider regression for refresh, unavailable values, totals, old provider timestamps, closed/stale independence, and DST cache windows. Existing ticker-and-name case-insensitive search was already correct and is retained. The production provider/key status and 360px/390px/desktop rendering are **BLOCKED BY NO RUNTIME ACCESS**. Provider failure/rate-limit as a deployed cause remains **SUSPECTED**, not confirmed. |
| 3 · Home | **CONFIRMED** | Greeting/name and header metadata duplicated information; the compact streak competed with the greeting. | A simple Home title and streak share the row directly above the balance carousel. Only header Hibah/Shariah displays were removed; rate data and logic remain. | TypeScript and production build pass. Source review confirms the header-only removal. Visual verification is **BLOCKED BY NO RUNTIME ACCESS**. |
| 7 · Card | **CONFIRMED** | The displayed number/CVV/expiry were samples, reveal was local and ungated, and the missing-session freeze path reported success without saving. | Honest Practice Card title/type; account-PIN verification before sample reveal; hide after 30 seconds or visibility change; serialized freeze submission with failure recovery; visible account activities covered by the controls; accurate parent PIN-reset guidance. Report became Help because no report is sent. | Seven SQL control tests pass: freeze/unfreeze, daily limits/day boundary, parent ownership, tightened settings and grants. TypeScript/build pass. Reveal/timeout interactions are **BLOCKED BY NO RUNTIME ACCESS**. |
| 4 · Recap | **CONFIRMED** | Solid backgrounds repeated; releasing a long hold advanced a slide; the timer ignored reduced motion. | Six original 720×1280 WebP backgrounds, seeded by child and recap period; unique permutation per recap; dark overlay; 9:16 card; hold release resumes without navigation; cancel cleanup; explicit previous/next; reduced-motion users advance manually. | Six decoded assets inspected as a contact sheet; each 32,900–68,380 bytes, below 150,000. Determinism, six unique selections, changed periods/users, and tap-versus-hold tests pass. Live pointer/viewport behavior is **BLOCKED BY NO RUNTIME ACCESS**. |
| 5 · Chat UI | **CONFIRMED** | Supplied components lacked a resize hook and Textarea, had untyped props/dynamic class construction, and used simulated loading timers. | Typed ShiningText, real-request AIInputWithLoading, resize hook and a local shadcn-style Textarea. Uses installed framer-motion/lucide; no dependency installation. Static Tailwind strings and inline dimensions. New checked replies reveal progressively; cached replies stay complete; reduced motion skips reveal; screen readers receive the full reply once. | TypeScript/build and existing provider/storage regressions pass. No `motion` package was installed. DOM interaction and resize verification are **BLOCKED BY NO RUNTIME ACCESS**. |
| 6 · AI brain | **CONFIRMED** | Client-supplied page detail entered the system prompt and the old sanitizer only changed style. | Server-only guide generated from 26 actual routes, relevant components and navigation; exact static/dynamic-choice button labels. Untrusted detail is dropped; account labels/data stay out of the system prompt; unsafe history is omitted. English/Malay input checks, prompt boundaries, sensitive-topic adult routing, output checks for unsafe advice/leaks/unknown paths or breadcrumbs. Existing atomic daily quotas and metadata logging are reused. | **40/40 deterministic input cases pass**, including 28 jailbreak/injection cases, Malay, parent impersonation, Unicode hiding and encoding requests. Five benign controls, six output attacks, known navigation, account-context isolation and the real SDK adapter against mocked HTTP pass. Live model behavior is **BLOCKED BY NO RUNTIME ACCESS**; these results are not a claim of universal jailbreak resistance. |
| 8 · Fund | **CONFIRMED / SUSPECTED** | Real accepted durations differ from the screenshot assumptions; quarterly settlement is defective; gains lack a funding counterpart. Catastrophic multi-week minute outcomes are not supported production combinations. | Proposal and analysis only: actual 39-combination baseline; proposed 36-combination comparison; weekly parameters, clamp/reserve/ledger design, exact UI copy and five approval decisions. | 200,000 paths per candidate combination. Maximum cross-speed median/p1/p5/p95/p99 difference RM0.04 per RM10, inside the stated RM0.05 tolerance. Only 12 requested durations align with accepted current RPC combinations; the other 24 before cells are explicitly unsupported. No Fund model or settlement change is implemented. |

## Card audit: supported versus decorative

Freeze, daily limits, parent ownership and the parent's settings lock are backed by existing database controls for sadaqah and cash withdrawal requests. The child can make locked controls stricter. Those behaviors remain functional.

Number, CVV and expiry are illustrative samples. They cannot pay; the page says so. The online-purchase switch persists a practice preference but has no payment rail; its existing explanatory copy remains. Help gives guidance and sends no report.

Skipped: issuer integration and real card credentials, biometrics, separate card PIN changes, per-card transactions, merchant category locks, and configurable/push low-balance alerts. The backend has no issuer/card identity, category enforcement, biometric system or alert thresholds/delivery. Account history is labelled account activity rather than pretending to be a bank-card ledger. Existing parent account-PIN reset is explained instead of inventing a separate card-PIN flow.

## Verification

- Production build: passed. Vite reports an existing large-chunk warning; no unrelated bundle refactor was made.
- Frontend TypeScript: passed.
- All non-test Edge Function TypeScript: passed using local npm equivalents for Deno npm imports and declarations for the existing Deno runtime/standard-library imports. This is a type check, not a deployed Deno execution test.
- Focused unit suites: **23 passed** across PIN session, investment, Penny provider/storage, recap, and unavailable market total tests.
- Focused database suites: **35 passed** across account PIN, parent PIN/session, card controls, market, child/parent Penny quota, and context columns.
- Market and AI runtime helper checks: passed with controlled database/provider adapters.
- Six recap assets: correct 9:16 dimensions, WebP format, distinct file hashes, each under 150KB; visual contact sheet inspected.
- Client bundle search: no previous-provider API-key variable, previous-provider endpoint, safety system prompt or generated server guide text found.

The development app started successfully. Browser navigation to localhost timed out, and the advertised network address also timed out. Therefore the requested responsive widths, two live device sessions, real Twelve Data refresh, live previous-provider replies, and interactive story/chat/card behavior are not signed off. No production credentials or deployments were inferred from local environment variables.

## References and files

The supplied Centsibility Home, Card and Investment screenshots and Aeon Home/story screenshots were available. The Aeon **card-page** reference was missing; the textual “[reattach]” did not attach another image. No reference was invented or branded asset copied. Recap art is original.

Streaming presentation follows the completed-text reveal approach from [Elements Streaming Text](https://www.tryelements.dev/docs/ai-elements/chat/streaming-text). Thinking ends with the real request; this does not claim network streaming. Full output checks occur before any reply is revealed.

Screening sources: [Wahed HLAL](https://www.wahed.com/hlal), [Wahed UMMA](https://www.wahed.com/umma), and individual SP Funds product pages for [SPUS](https://www.sp-funds.com/SPUS/), [SPWO](https://www.sp-funds.com/spwo/), [SPTE](https://www.sp-funds.com/spte/), [SPRE](https://www.sp-funds.com/spre/), [SPSK](https://www.sp-funds.com/spsk/). Stock evidence uses individually verified SPUS holdings dated 7 October 2026 and is described as holdings evidence, not permanent certification. Evidence review date: 8 October 2026. Unverified symbols receive no invented moon status.

Review `FUND-PROPOSAL.md`, `fund-proposed-36-combinations.csv`, `fund-current-39-combinations.csv`, `fund-proposal-validation.json`, `penny-red-team-results.json` and `recap-assets.json` for the full outputs. The original Phase 0 audit is in `PHASE0-AUDIT.md`.

## Commits

| Item | Main commit |
| --- | --- |
| PIN | `4edaf57` (verification correction: `478906c`) |
| Market | `d96cd7c` (unavailable-total regression: `26e7dec`; provider timestamp/guard correction: `76a08d9`) |
| Home | `b094a6f` |
| Card | `e2c89d0` |
| Recap | `6a7928d` |
| Chat UI | `1dc0024` |
| AI brain | `8c399c2` |

The PIN migration is saved locally and still needs to be applied together with the updated Edge Functions when deployment is authorized. Fund approval is separate; its five concrete model decisions are listed in the proposal.
