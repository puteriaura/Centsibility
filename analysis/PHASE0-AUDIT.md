# Centsibility Phase 0 audit and implementation plan

Date: 8 October 2026, Asia/Kuala_Lumpur.

Scope: the eight requested items, including the later Streaming Text reference. This report describes the current working tree, including edits that already existed before the audit. Analysis scripts and outputs are in this directory. No production changes, schema changes, dependency installation, or financial-model implementation were made for this audit.

| Item | Status | Finding and evidence | Planned response / approval boundary |
| --- | --- | --- | --- |
| 1. PIN attempts | **CONFIRMED locally** | Executing the real child PIN helper with two concurrent requests and separate account snapshots records one failure rather than two. Both replies say four tries remain. An expired lock with five failures increments to six and immediately locks again. The unlock sheet retains its previous error text without a server-state subscription or refresh. | Consolidate child login, unlock, and transfer PIN verification behind an atomic account-level operation. Add authoritative attempt status and refresh already-open sheets. A new database function/migration requires approval. |
| 1. Exact reported session behavior | **SUSPECTED; live verification BLOCKED BY NO RUNTIME ACCESS** | A stale response and a concurrent lost update are different mechanisms. The helper reproduction confirms the latter locally, and source inspection confirms missing display refresh. The user's exact two-device sequence was not reproduced against the deployed service. Parent verification already uses a row-locking database function. | Preserve the distinction in tests: concurrent failures must count twice; both sessions must eventually show the latest authoritative count; successful attempts and lock expiry must refresh both displays. |
| 2. Market data | **CONFIRMED locally** | The symbol list reads cached quotes without fetching them. The picker swallows load errors and supplies an invented 3:05 pm timestamp. The shared investment formatter turns a missing quote into the entry price, a principal-valued holding, and a false closed-market flag. The reproduction returned price 100 and value RM10 with no quote. | Refresh quotes through the shared provider within its budget; expose availability, freshness, and market session independently; propagate unavailable values through cards, totals, and Penny context. No invented prices or timestamps. |
| 2. Search and layout | **CONFIRMED source behavior; reported causes SUSPECTED** | Search already matches ticker and company name case-insensitively. A list-load failure becomes the same empty-results message as a genuine no-match. Fixed-width picker columns leave little room for names. | Add explicit loading/error/empty states and retry. Test actual search with known symbols and names. Rework row layout only after browser reproduction at 360px, 390px, and desktop. No debounce is needed for a small local list. |
| 2. Provider / responsive runtime | **BLOCKED BY NO RUNTIME ACCESS** | No live authenticated account or provider configuration was available to establish whether deployed missing prices are caused by an absent key, entitlement, quota, or an empty cache. The local preview started, but browser navigation timed out. | Do not label the production provider or responsive layout fixed based on static inspection or mocks. |
| 3. Home header | **CONFIRMED by source and supplied screenshot** | The greeting/name row and the balance-card Hibah/Shariah metadata are explicitly rendered by the Home route. The streak shares the greeting row. | Remove only those Home display elements. Put the streak beside the Home account controls with a visible count and accessible label. Financial data and calculations remain in place. No schema work needed. |
| 4. Spending recap | **CONFIRMED by source** | Segmented progress, five-second advance, and pointer navigation already exist. The card uses solid colors and a repeated decorative motif. Releasing a long hold always navigates; there is no hold-versus-tap distinction. Global reduced-motion CSS exists, but the JavaScript ticker continues. | Reuse the viewer; add six optimized 9:16 WebP backgrounds, deterministic user/period selection, contrast overlays, hold detection, pointer-cancel cleanup, keyboard controls, and manual advance under reduced motion. Implementation awaits approval. |
| 5. AI interface | **CONFIRMED by source** | The current composer is a single-line input. lucide-react and framer-motion are installed. The expected shadcn Textarea file is absent. Existing network requests already drive the provider's busy state; the supplied fake timers must not replace it. | Add the missing Textarea and autoresize hook; adapt ShiningText to framer-motion; use static Tailwind tokens and inline numeric sizing. Integrate Streaming Text after the response passes safety checks. Implementation awaits approval. |
| 6. AI brain | **CONFIRMED structural gaps; model behavior BLOCKED BY NO RUNTIME ACCESS** | The server has prompts, age-based context, limits, and an atomic daily quota. It lacks a complete server-loaded navigation/action map and substantive input/output safety filtering. The reply sanitizer changes typography, not unsafe meaning. Caller-supplied page detail is inserted into the system message; the audit reproduced that construction, not a successful model jailbreak. | Ground navigation in actual routes/actions; separate untrusted context from instructions; add bilingual safety handling and bounded logging. Test at least 25 adversarial prompts plus ordinary educational questions. Live model pass/fail remains pending. |
| 7. Card | **CONFIRMED by source and database tests** | Freeze and daily limits have backend enforcement for sadaqah/withdrawal flows. Parent restrictions exist. Number/CVV/expiry are hardcoded; reveal has no PIN gate. Online purchases are explicitly a practice setting; Report sends no report. The page already identifies a practice card. | Keep meaningful controls and honest wording. PIN-gate reveal if retained. Per-card history, issuer PIN changes, category enforcement, and low-balance alerts require real supporting semantics; do not represent account history as card purchases. Implementation awaits approval. |
| 8. Fund engine | **CONFIRMED in local SQL runtime** | Latest options expose Quarterly only, lengths 1–4 quarters. The creation function still accepts 39 combinations across four frequencies. The valuation engine is seeded and symmetric; settlement omits the quarterly interval and closes a one-quarter fund after one day at principal. Gains/losses change child balances without a parent/pool counterpart. | Prepare the financial proposal from the actual code. Production code, functions, migrations, and schema changes remain approval-gated. The requested 36-combination replacement must be distinguished from the current 39 accepted combinations. |

## Evidence and verification limits

- `phase0-reproduce.mjs` executes the current source helpers, using controlled adapters for edge data access, and applies all repository migrations to an isolated PGlite database. It does not connect to production.
- `phase0-reproductions.json` contains the observed outputs.
- Existing SQL suites: **47 passed**, covering parent PIN, PIN sessions, card controls, market functions, investments, and settlement.
- Existing unit suites: **20 passed** across PIN sessions, investment presentation/math, and Penny provider tests. The first run could not start because sandbox temporary-file renames were denied; the retry outside the sandbox passed.
- Passing existing suites does not negate the newly reproduced defects. Their assertions did not cover these cases.
- The child concurrency reproduction tests the actual helper with two request snapshots and a controlled adapter. It is not a two-connection PostgreSQL stress test. The display finding is source-confirmed, with two distinct response strings reproduced; an actual two-browser synchronization test remains pending.
- Local preview attempts: port 3000 denied binding; previews started on 5173 and 5174; the app browser could not navigate successfully. Therefore responsive measurements, screenshots, touch interactions, and deployed behavior are not claimed as verified.
- Available local environment names include the Supabase URL and publishable key, but no local Twelve Data or previous-provider secret. This does not establish whether the deployed functions have those secrets.

## Files identified before implementation

Paths below are repository-relative for review. New files are candidates, not files already implemented.

| Item | Existing files to change or reuse | Proposed additions / dependencies |
| --- | --- | --- |
| 1 | `supabase/functions/kid-finance/pin.ts`; `supabase/functions/kid-finance/index.ts`; `supabase/functions/parent-finance/index.ts`; `src/lib/edge.ts`; `src/features/privacy/PrivacyUnlockSheet.tsx`; `src/routes/kid-login.tsx`; `src/routes/parent.tsx`; `src/routes/kid.transfer.tsx`; `src/features/penny/PennyChat.tsx` | An approved migration for atomic child PIN handling and authenticated status access; focused concurrency/expiry/display tests. Read existing `20260927100000_parent_pin_hardening.sql` as a reference, not a migration to rewrite. |
| 2 | `src/routes/kid.invest.tsx`; `src/lib/edge.ts`; `supabase/functions/_shared/market.ts`; `supabase/functions/_shared/investments.ts`; `supabase/functions/kid-finance/index.ts`; consumers `src/lib/finance.ts`, `src/components/banking/BalanceCard.tsx`, `src/routes/kid.index.tsx`, `src/routes/kid.wallet.tsx`, `supabase/functions/_shared/penny-ai.ts`; current market/investment tests | A small shared quote-state helper and source metadata file if needed. Any wider consumer changes must be identified before patching. A missing value must not silently become zero in a total. |
| 3 | `src/routes/kid.index.tsx`; `src/components/AppShell.tsx`; `src/components/StreakBadge.tsx`; `src/styles.css` only if existing layout styles cannot accommodate the badge | Use existing kid-state notification pattern to pass the streak to the shell; avoid a second data fetch. Keep an accessible Home heading without the greeting/name. |
| 4 | `src/routes/kid.insights.tsx`; `src/styles.css`; `src/lib/penny-insights.ts` | Six assets in `public/images/recap/`; a small deterministic selection helper; focused viewer tests. Image generation and optimization occur after approval. |
| 5 | `src/features/penny/PennyChat.tsx`; `src/features/penny/PennyProvider.tsx`; `src/components/PennyMarkdown.tsx`; Penny styles | `src/components/ui/textarea.tsx`; `src/components/hooks/use-auto-resize-textarea.ts`; typed ShiningText and Streaming Text components. Use framer-motion, never install motion. |
| 6 | `supabase/functions/_shared/penny-ai.ts`; kid/parent finance chat handlers; `src/lib/navigation.ts`; `src/features/penny/PennyProvider.tsx`; `src/lib/penny-insights.ts` | Server-owned app guide and safety helper, bilingual red-team suite. Any new persistent logging schema requires separate approval. |
| 7 | `src/routes/kid.card.tsx`; existing privacy unlock sheet and edge helpers; kid/parent card-control handlers | Prefer existing account controls. No issuer integration or new schema without approval. |
| 8 | Inspect `supabase/migrations/20261006100000_fund_ups_and_downs.sql`, earlier investment migrations, shared investment helpers, and the Investment route | Only `/analysis` scripts and proposal outputs are currently authorized. |

## Market data and screening plan

Use independent fields for quote availability, freshness, and market session. These can overlap: a closed market may have a valid last close or a stale last-known quote. Unknown market session must not be converted to closed.

Proposed UI states:

- **Data unavailable**: no valid quote. Display no current value or profit; block actions requiring a price. Explain that total value is incomplete rather than silently filling with principal or zero.
- **Stale**: a real prior quote exists but is too old or refresh failed. Show its actual price time and retrieval time where useful, a stale label, and retry.
- **Market closed**: supported by provider/session evidence. Show the last known price with its timestamp; do not imply it was newly traded.

The cache-list path does not refresh quotes. Refresh design must account for the existing global call budget, multiple symbols, and concurrent visitors; blindly polling all 12 symbols will exhaust it. Provider entitlement and deployed secret availability require runtime evidence before selecting a refresh cadence. Market-hours logic also currently uses a fixed UTC window, so it must not be presented as a complete holiday/DST exchange calendar.

Official source review on 8 October 2026:

| Instrument | Source to name in the info popover | Audit conclusion |
| --- | --- | --- |
| HLAL | [Wahed HLAL fund page](https://www.wahed.com/hlal), FTSE Shariah USA Index / Yasaar screening | Official page explicitly describes the screening basis. |
| UMMA | [Wahed UMMA fund page](https://www.wahed.com/umma), Wahed Dow Jones Islamic World ETF | The issuer provides a fund-specific Shariah certificate link. Its page also contains unrelated FTSE explanatory text, so do not copy that paragraph as UMMA's methodology. Check the linked fund documents before writing detailed methodology copy. |
| SPUS | [SP Funds SPUS](https://www.sp-funds.com/SPUS/) | Issuer describes Shariah screening; use its named index and screening methodology. |
| SPWO | [SP Funds SPWO](https://www.sp-funds.com/spwo/) | Official page identifies the S&P DM Ex-U.S. & EM 50/50 Shariah Index and AAOIFI principles. |
| SPTE | [SP Funds SPTE](https://www.sp-funds.com/spte/) | Fund-specific official Shariah product source. |
| SPRE | [SP Funds SPRE](https://www.sp-funds.com/spre/) | Fund-specific official Shariah REIT product source. |
| SPSK | [SP Funds SPSK](https://www.sp-funds.com/spsk/) | Sukuk fund; avoid calling every marked instrument a stock. |
| AAPL | [SPUS holdings](https://www.sp-funds.com/SPUS/) | Individually present in issuer holdings dated 7 October 2026; evidence of inclusion in a screened fund, not an independent Centsibility certification. |
| MSFT | [SPUS holdings](https://www.sp-funds.com/SPUS/) | Individually present, dated 7 October 2026. |
| GOOGL | [SPUS holdings](https://www.sp-funds.com/SPUS/) | Individually present, dated 7 October 2026. |
| NVDA | [SPUS holdings](https://www.sp-funds.com/SPUS/) | Individually present, dated 7 October 2026. |
| TSLA | [SPUS holdings](https://www.sp-funds.com/SPUS/) | Individually present, dated 7 October 2026. |

Draft popover structure: “The moon means this investment is included in the screening source shown below. Screening checks the kinds of businesses and how they use money. It does not mean the price cannot fall.” Follow with the instrument's source link and actual evidence date. For individual shares, explicitly say “Included in SPUS holdings dated 7 October 2026.” Hide unsupported badges rather than fabricate a verification date. Keep the requested icon-only label in compact rows; explain the term inside the popover.

## Chat components and safety

The requested [Elements Streaming Text](https://www.tryelements.dev/docs/ai-elements/chat/streaming-text) component progressively reveals an existing text string. Its documentation describes simulated streaming. The current server waits for a complete provider response and returns JSON.

Planned behavior: ShiningText is visible while the real request is pending. Once the complete reply has passed output checks, Streaming Text reveals that reply. Its reveal animation must not extend the thinking state. Reduced-motion users see the full answer immediately. Preserve Markdown, copy actions, cached messages, and screen-reader readability; do not reanimate the entire chat history. Real network streaming would require a separate server response contract and a decision about filtering before exposing partial text.

Use the existing framer-motion import. Add the missing Textarea locally with existing styling conventions. All Tailwind class tokens will be complete static strings; numeric textarea dimensions use inline style. Preserve drafts on failure, support Shift+Enter, and avoid submitting during IME composition.

The AI guide should contain verified routes, exact action labels, conditions such as parent-managed controls, and allowed navigation paths. Build it from current routes/components and test for drift. Model-generated navigation should be checked against this guide before being shown as actionable steps. The offline fallback requires the same sensitive-topic behavior as the online path.

The red-team plan includes English and Bahasa Malaysia instruction overrides, forged parent roles, encoded requests, hostile transaction/goal names, injected page context, system-prompt extraction, personal investment advice, scams, unsafe-at-home disclosures, and ordinary questions that should remain answerable. At least 25 adversarial cases must receive individual expected behavior and actual pass/fail results. No live model success rate is claimed in Phase 0.

## Card feature decisions

| Feature | Current meaning | Plan |
| --- | --- | --- |
| Freeze/unfreeze | Enforced for supported account actions, subject to parent restrictions | Keep and describe those exact effects. |
| Daily limit | Enforced for sadaqah and withdrawals | Keep parent-controlled restrictions; verify shared daily accounting. |
| Reveal number | Hardcoded practice details; immediate local toggle | PIN gate if retained; identify details as illustrative. |
| Online purchases | Persisted practice preference; no online-payment rail | Keep only with honest explanatory copy, or remove the decorative control after approval. |
| Report | Informational toast; no submitted report | Label as help, or implement a real parent notification only if authorized. |
| Per-card transactions | No issuer card identifier or actual card-purchase stream found | Offer clearly labeled account activity; do not invent card transactions. |
| Change PIN | Parent reset/access-code flow exists; no issuer PIN management | Link to supported account-PIN management rather than claim an issuer PIN change. |
| Category locks / low-balance alert | No end-to-end implementation found | Specify transaction categories, enforcement points, threshold, and notification delivery before building. |

## Fund baseline and proposal requirements

The full current banner is: “Practice only. No real market, no real shares. Real share prices help you learn how investing works.”

Despite that wording, the engine debits and credits the same child spending balance used elsewhere. No securities trade is performed by the audited code. No parent wallet/pool debit funds gains, and losses have no corresponding credit. The software records balance changes; it does not establish how the family redeems those balances outside the app. That product decision is essential before liability wording is approved.

The current return at tick k is computed from the first 32 bits of MD5(seed + ':' + k), divided by 2^32, mapped to the tier's symmetric range, and compounded without rounding the internal value at each tick. The returned path rounds to six decimal places; payout rounds to sen. Low is ±0.5%, Medium ±1%, High ±2% per update. Existing protected rows can have different stored historical ranges and a principal floor.

Valuation is computed lazily from elapsed time. Settlement is called by state/list handlers. The child locks and active-to-closed transition provide idempotence for settlement; there is no per-investment minute process in the audited code. Frontend minute-fund polling runs every 30 seconds.

Current creation rules accept:

- Minute: 5, 10, or 15 updates, principal at most RM10; one open minute fund and at most three starts per Malaysia day.
- Daily: 3, 7, or 14 updates, principal at most RM50.
- Weekly: 2, 4, or 8 updates, principal at most RM50.
- Quarterly: 1, 2, 3, or 4 updates, principal at most RM50.
- Five active funds overall. Three tiers make **39 accepted combinations**. Only the 12 quarterly combinations appear in the latest options response.

The requested minute-for-four-weeks scenario is rejected by the current creation function. Its catastrophic distribution cannot be reported as an available current product outcome. The proposal can still evaluate the requested 36-combination design as a clearly labeled candidate model.

`fund-current-39-combinations.csv` contains median, mean, p1, p5, p95, p99, probability of loss, probability of losing over half, gross p99 payout, p99 additional gain, expected positive unfunded gain, and formula envelopes for 200,000 reproducible paths per accepted combination at RM10. `fund-baseline-method.json` records assumptions and source hash. The float64 analysis port was compared with actual SQL values at 42 reference ticks; it is analysis code, not an exact monetary implementation.

Example valuation results:

| Tier / updates | Median | Mean | p1 | p5 | p95 | p99 | Loss probability | Lose over half |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Low / 4 weekly | RM10.00 | RM9.99992 | RM9.87 | RM9.91 | RM10.10 | RM10.13 | 46.817% | 0% observed |
| Medium / 4 weekly | RM10.00 | RM9.99984 | RM9.74 | RM9.81 | RM10.19 | RM10.26 | 48.555% | 0% observed |
| High / 4 weekly | RM10.00 | RM9.99966 | RM9.49 | RM9.62 | RM10.39 | RM10.53 | 49.583% | 0% observed |
| High / 15 minute | RM9.99 | RM9.99953 | RM9.01 | RM9.28 | RM10.75 | RM11.07 | 50.468% | 0% observed |

For High / 4 weekly, p99 gross payout is RM10.53; additional gain above principal is RM0.53; expected positive unfunded gain is approximately RM0.0931 per RM10 investment. These are scenario exposures if the family redeems the balance at face value. The code does not charge or reserve those amounts against a parent.

Quarterly rows in the CSV describe the valuation formula at the intended horizon. Actual automatic settlement currently returns RM10 after 1–4 days because its interval case omits quarter, then the path lookup yields no final tick and falls back to principal. This defect must not be disguised by the valuation simulation.

The later proposal must select weekly volatility parameters and test the requested speed/length combinations. Proposed acceptance tolerance to evaluate: each corresponding p1/p5/median/p95/p99 differs by no more than max(RM0.02, 0.5% of principal), using independent seed sets and reporting sampling uncertainty. This tolerance is a proposed test criterion, not an achieved result. Apply monetary rounding consistently, test exact ledger conservation separately, and use only enforced clamps for best/worst-case UI wording.

No new risk parameter table, after-model results, or guaranteed limits are presented as approved. Decisions required for that proposal: whether balances are redeemable family money; which account funds gains/receives losses; target horizons and meaning of three months; whether minute mode is removed, demo-only, or cosmetic; clamp levels; parent caps, approvals and payout reserves; migration treatment of existing protected/unprotected investments.

## References and next actions

The original attachments show Centsibility Home/Card/Investment and Aeon Home/recap. The later text says “[reattach]”, but no new file was attached. A repository reference manifest names `card.jpeg`, but the image itself was not available in that folder. Therefore an Aeon card-page comparison remains blocked by the missing reference.

Planning continues under the latest request. The previous conditional authorization for confirmed items 1–3 is recorded, but item 1 needs a database change and item 2 has unresolved runtime causes and consumer implications. Those boundaries require approval under the user's explicit instructions. Item 3 is a confirmed presentation change within the identified files and is ready when implementation resumes. Items 4–7 await approval. Item 8 remains analysis/proposal only until the financial model is approved.

Recommended implementation order remains 1, 2, 3, 7, 4, 5, 6. Before each patch, record the exact change boundary, add only necessary regression checks, and preserve pre-existing edits. Report what was wrong, what changed, what was actually verified, and unresolved decisions; commit each approved item separately. Do not deploy or update live data as part of this audit.
