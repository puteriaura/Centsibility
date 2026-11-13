# Fix plan after the owner's phone check, 31 October 2026

**Status:** plan only. Nothing here grants deployment authority; the owner gives the go-ahead to the worker directly.

**Source:**

- The owner's phone check on an iPhone, in Safari, on 31 October 2026.
- Ten reported items and nine screenshots. The screenshots contain real children's names and stay private.

**Owner direction:**

- "Plan to fix these".
- "take whats good from that skill. i want this app to be very smooth and premium". The skill is apple-design.
- "this should be mobile only, not web app".
- The 30 October delegation, "you decide everything", applies to the decisions below.

## 1. Platform decision

**Updated 7 November 2026.** The owner wrote: "Centsibility is a mobile-first web app, but i still want it to be responsive to desktop/tablet/phones". That replaces "mobile only".

**Mobile-first and responsive:**

- **Phone:** the primary design, installable from the same Vercel deploy and launched from the home screen in standalone mode.
- **Tablet and desktop:** real layouts of their own, specified in Phase R (section 9), not a phone column on a grey page.
- No native rewrite. A native app could not ship through the current Vercel release path.
- Apple's mobile conventions therefore apply alongside the web rules:
  - a tab bar for navigation;
  - sheets with a grabber and a close button;
  - safe areas;
  - 44 px targets;
  - 17 px body text.

## 2. Premium rules adopted from the apple-design skill

These apply to every change in this plan. Values marked "starting value" are not Apple specifications.

| Rule | Value | Where it comes from |
|---|---|---|
| Respond on press | Buttons and tappable cards react on pointer-down: `:active { transform: scale(0.97) }` with a 100 ms ease-out. Commit on release. | skill: motion-web 1 |
| Springs for anything a finger moves | framer-motion `type: "spring", bounce: 0, duration: 0.4` by default; `bounce: 0.2` only after a flick (starting value) | skill: motion-web 4 |
| Interruptible | Never lock input during a transition. Start new motion from the on-screen value. | skill: motion-web 3 |
| Second path for every gesture | Every sheet has a visible close button; Escape closes it; focus returns to the trigger. | HIG Accessibility (via the skill's accessibility floor) |
| Text | Body 17 px, secondary 15 px, footnote 13 px, never below 11 px. Large titles use `letter-spacing: -0.02em` and line-height 1.1. Body line-height 1.45. Money uses `font-variant-numeric: tabular-nums`. | HIG Accessibility; skill typography |
| Targets | At least 44 x 44 px, with about 12 px between bezelled controls | HIG Accessibility |
| Contrast | 4.5:1 for text up to 17 px; 3:1 at 18 px and bold. Measured in light and dark. | HIG Accessibility, WCAG 2.2 AA |
| Materials | Top bar and tab bar: canvas at about 72% opacity with `backdrop-filter: blur(20px) saturate(180%)`. Under `prefers-contrast: more` they become solid with a border. A scroll-edge fade replaces hard dividers. | skill materials |
| Reduced motion | Cross-fade instead of slide. Keep 1:1 drag tracking. No blur animation. | HIG Accessibility |
| Restraint | No decorative motion on frequent actions. One accent per screen. | HIG Motion; judgment |

## 3. Findings and root causes

| # | Owner's words | What is wrong | Root cause (evidence) | Fix | Phase |
|---|---|---|---|---|---|
| 1 | Layout not consistent | Parent home kid cards do not line up. A long name wraps to two lines, and balances sit at different heights. "Show code" appears on some cards only. Content shows through under the top bar while scrolling. | `src/features/parent/components/CrewMemberCard.tsx`: the meta row wraps chips ("PIN set", "Card frozen") with `flex-wrap`, and the footer action exists only for kids with a setup code. The top bar has no opaque or material background. | One fixed card anatomy (section 5, B1) and a material top bar | B |
| 2 | Screen zooming when typing | iOS zooms in when the share search box is focused. The panel then spills off-screen. | `src/routes/kid.invest.tsx:1461`: the search input uses `text-xs` (12 px). iOS Safari zooms into any input under 16 px and stays zoomed. The shared `Input` uses `text-base` and is fine. | A global 16 px floor for form controls, and the search box switched to the shared `Input` | A |
| 3a | The source go nowhere | "Read the source" in Halal screening does nothing on the phone | The URL itself works (`https://www.sp-funds.com/spus/` answers HTTP 200 on 31 October). The link is a small inline anchor inside a draggable sheet, so on iPhone the sheet's gesture handling can take the tap (likely; verify on device). | A 44 px link button marked `data-vaul-no-drag`, with an external-link icon, opening a new tab | A |
| 3b | One account fetches, the others reuse it | Already true: `market_quotes` is one shared cache for every family, and since release E the server refreshes all 27 instruments after each US close. Held positions still go stale during the US session, because nothing refreshes them unless someone opens the Market list (item 8). | `market-close-refresh` runs only 17:00 to 23:59 UTC and only for prices older than the last close | Adopt the owner's idea fully: during the US session the server, not the kids' screens, keeps held symbols fresh | C |
| 4 | Texts and layout not UI/UX friendly | Insights shows "RM75.00less than Sep". "This week" is a blank card while loading. Copy is uneven across screens. | `src/components/banking/BalanceCard.tsx:224` renders `tag` inside a flex container, and flexbox drops the whitespace-only text between `<Money>` and "less" | Wrap `tag` in a `<span>` in BalanceCard (fixes every caller). Add a skeleton for loading cards. Run a copy pass. | A (bug), B (copy) |
| 5 | Penny won't open | 1. Tapping "Open full chat" in the Penny sheet changes the route, but the sheet stays on screen and `body` keeps `pointer-events: none`, so every tap dies. 2. The owner's kid sheet showed an empty body. | 1. Reproduced 31 October on the offline dev server (parent demo): after the tap the path is `/parent/penny`, `.penny-drawer__content` is still in the DOM, and `body` has `style="pointer-events: none;"`. The vaul close animation and the route change, with its view transition, collide. 2. Likely: after iOS zoomed in (item 2), `src/lib/viewport.ts` set `--viewport-height` from the zoomed visual viewport, and the sheet height uses it (`styles.css:3112`). | 1. Close the sheet first, then navigate in vaul's `onAnimationEnd` when `open` becomes false. Also close Penny on every route change. 2. `observeViewport` ignores pinch zoom (`visualViewport.scale !== 1`). The sheet body keeps a minimum height and always shows the greeting. | A |
| 6 | Should we use RAG so the AI knows the account? | Penny says it cannot see numbers | By design: only the cleaned question reaches the AI (owner decision, 25 October), and account questions get a fixed local reply | **No RAG.** RAG retrieves documents, but account data is numbers, and sending a child's money data to an outside AI is a privacy risk for minors. Instead, the server answers account questions itself from the child's own data, with real numbers. Nothing extra leaves the app. | C |
| 7 | Add eye (hide) button | The Investment total (and other money heroes) has no hide toggle | The privacy system exists (`useMoney().toggleHidden`, `Money` masking, parent home's "Hide balance"), but not every hero shows the button | Add the same toggle to every money hero, and check that every amount renders through `Money` | A |
| 8 | Stale data? | The MSFT holding shows an orange "Stale data" badge at 00:41 Malaysia time, while the US market is open, with a price from 10:18 pm | Holdings only read the cache (`formatInvestmentList`). During the session, nothing refreshes a held symbol unless someone opens the Market list. The badge is jargon and alarming. | The server keeps held symbols fresh (3b). The copy becomes the neutral "Price from 10:18 pm". The warning style is kept for prices more than one trading day old. | B (copy), C (refresh) |
| 9 | Use bklit components where possible, and add extra visuals such as investment charts | The app's charts are plain Recharts areas and a pie. Investments, Insights, goals and the trust score have no visuals. | Docs read 31 October with the owner's yes: Bklit UI is MIT-licensed React chart components, installed shadcn-style as source copied into the app | Adopt the bklit charts listed in B9 (section 5). Replace every Recharts chart and remove `recharts`. Add the extra visuals the owner asked for. | B (B9), C (C3) |
| 10 | Redesign the PDF; why can't it download | The loan certificate looks unlike the app: pink and yellow double border, ornaments, ISO and long dates mixed, "RM 100.00" with a space. On iPhone it opens as a page instead of saving. | `src/features/loans/utils/loan-pdf.ts:110` calls jsPDF `doc.save()`, which iOS Safari opens in a tab | Share the file with `navigator.share({ files: [pdf] })` where `navigator.canShare` allows it (iOS share sheet: Save to Files, WhatsApp, Print). Otherwise fall back to `doc.save()`. Redesign it to the app's look (section 5, B6). | A (download), B (design) |

## 4. Phase A: bugs (frontend, about half a day of worker time)

**A1. No zoom when typing.**

- In `src/styles.css`, add one global floor:

      input, textarea, select { font-size: max(16px, 1rem); }

- Switch the share search box at `kid.invest.tsx:1457` to the shared `Input` component.
- Do not add `maximum-scale=1` or `user-scalable=no`. Pinch zoom stays available for low-vision users (WCAG 1.4.4).

**A2. Viewport height ignores pinch zoom.**

- In `src/lib/viewport.ts`, when `visualViewport.scale` is not 1, use `window.innerHeight` for `--viewport-height` and set the inset to 0.
- Add one unit test beside the existing `viewportGeometry` tests.

**A3. Penny sheet, "Open full chat".**

- In `PennyDrawer.tsx`, the link click calls `preventDefault`, stores the target and calls `closePenny()`.
- `Drawer.Root` gets `onAnimationEnd={(open) => { if (!open && target) navigate({ to: target }) }}`.
- `PennyProvider` closes the sheet on any pathname change.
- Acceptance on the offline dev server: after the tap the path changes, no `.penny-drawer__content` remains, and `body` has no `pointer-events` style.

**A4. Penny sheet body.**

- The greeting block always renders in the sheet, kid and parent alike.
- The sheet body keeps a minimum height of 40% of the sheet.
- Acceptance: the kid sheet is checked on the owner's phone in the release checklist.

**A5. Insights tag spacing.**

- In BalanceCard, render `<div className="balance-hero__tag"><span>{tag}</span></div>`.
- Acceptance: the Insights chip reads "RM75.00 less than Sep" with a space.

**A6. Source link.**

- In the Halal screening sheet, the link becomes a 44 px secondary button, "View SPUS holdings", with an external-link icon.
- It carries `target="_blank" rel="noreferrer" data-vaul-no-drag`.
- The screening line reads, for example, "In the SPUS Shariah ETF holdings dated 7 Oct 2026. Holdings can change."

**A7. Eye toggle everywhere money is large.**

- One shared `HideAmountsButton`, built from the existing parent-home button, goes on every money hero: kid home, Wallet, Investment, Goals, Insights and the parent home.
- A grep check confirms every rendered RM amount goes through `Money`.

**A8. PDF download.**

- In `loan-pdf.ts`, build `const blob = doc.output("blob")` and `new File([blob], name, { type: "application/pdf" })`.
- If `navigator.canShare?.({ files: [file] })`, call `navigator.share`. Otherwise call `doc.save(name)`.
- Catch `AbortError`, which is the user cancelling the share sheet, silently.

## 5. Phase B: premium mobile polish (frontend, about 1 to 2 days)

**B1. Kid card anatomy (parent home).**

- **Grid:** 2 columns, 12 px gap, `grid-auto-rows: 1fr`. Card padding 16 px, radius 20 px.
- **Rows:**
  1. A 40 px avatar and the name: 17 px semibold, one line with an ellipsis.
  2. One status line at 13 px, with its height always reserved. It shows exceptions only, by priority: "Card frozen" (with icon), then "Setup needed". Tapping "Setup needed" opens the setup code in a sheet.
  3. The balance: 22 px bold, tabular, `margin-top: auto`.
- No per-card footer, so every card in a row aligns.

**B2. Bars.** The top bar and tab bar use the material from section 2, with safe-area padding (`env(safe-area-inset-*)`) and a scroll-edge fade.

**B3. Press feedback.**

- The `:active` scale and timing from section 2 go on `Button`, tappable cards and tab items.
- A selector check confirms nothing has `transition` on transform for drag-driven elements.

**B4. Type scale.**

- Apply the section 2 sizes through the existing tokens.
- Measure contrast of secondary text on cards in both themes and fix anything under 4.5:1. Record the ratios.

**B5. Copy pass.**

- Plain words, sentence case and outcome-named buttons.
- One date format, "14 Oct 2026", and one money format, "RM100.00".
- Replace "Stale data" with "Price from <time>", plus a small "Refreshing" indicator when a refresh is due. Keep the warning style only for prices more than one trading day old.
- Empty and loading states point to the next step and use skeletons, not blank cards.

**B6. Kindness loan PDF redesign (A4 portrait, built-in Helvetica).**

- **Header band:** periwinkle, with the sprout mark (never a pig), the title "Kindness loan promise" and the subtitle "Qard Hasan · 0% interest".
- **Details:** a two-column table: Borrower, Amount, Reason, Issued, Pay back by. Dates and money use the B5 formats.
- **Promises:** a numbered list. The signature sits in a box with a hairline. Footer: "Made with Centsibility".
- No double borders and no ornaments.
- Colors come from the app tokens: hex values copied into the PDF code, with a comment naming each token.

**B7. Install as an app.**

- `manifest.webmanifest` `start_url` becomes `/launch`, a small route that sends a stored kid session to `/kid`, a parent session to `/parent`, and otherwise shows two buttons: "I'm a parent" and "I'm a young saver".
- Add `apple-mobile-web-app-status-bar-style` and the safe-area handling.
- A one-time "Add to Home Screen" hint for iOS Safari users goes in More and in Settings, not as a popup.

**B8. Sheets.**

- Every sheet: a grabber, a visible close button, Escape closes it, and focus returns to the trigger.
- Velocity-aware dismiss stays as vaul provides.
- Under reduced motion, cross-fade.

**B9. Bklit charts (picked by the orchestrator under the owner's "you pick", 31 October).**

**Picks.** Use the slug shown on each component's page at `https://bklit.com/docs/components/<name>`. Do not guess slugs.

| Screen | Today | Bklit component | Data (already loaded, unless noted) |
|---|---|---|---|
| Holding detail (a market position) | Recharts area (`kid.invest.tsx` near line 819) | **Profit/Loss Line**, with the entry price as the zero line, plus Tooltip and a Markers "Bought" point at the start date | `chartPoints` from `invest-list` |
| Share or ETF detail | Recharts area (near line 697) | **Area Chart** with Tooltip | the existing history for that symbol |
| Fund detail | Recharts area (near line 1598) | **Area Chart** with a **Deadline** marker on the end date | `path` from `invest-list` |
| Each investment card (new) | none | **Sparkline**, line form, coloured by gain or loss | `chartPoints` or `path` from `invest-list` |
| Investment total (new) | none | **Pie Chart** as a donut, "Where your money is": Funds and Shares, with Legend | the totals in `invest-list` |
| Kid Insights, This week | custom bars | **Bar Chart** (spring), with today marked by colour and a bold letter | the existing `week` |
| Kid Insights, where it went or came from (new) | list rows only | **Pie Chart** as a donut with Legend, above the existing list | the existing `topCategories` |
| Goals (new) | none | **Ring Chart**: one ring per goal, at most 3, with the percentage in the centre | the existing goals |
| Trust score (new) | text | **Gauge** | the existing trust score |
| Parent reports | Recharts pie (`parent.reports.tsx` near line 470) | **Pie Chart** as a donut | existing |

**Not used:**

- Candlestick: too advanced for children.
- Live Line: prices refresh every 15 minutes.
- Choropleth, Sankey, Sunburst, Radar, Scatter, Funnel, Radial, Composed and Heatmap.
- Bklit Studio, which is proprietary (`LICENSE-STUDIO.md`).

**Install:**

1. Add the registry to `components.json`:

       "registries": { "@bklit": "https://bklit.com/r/{name}.json" }

   `ui.bklit.com/r` now redirects there.
2. Run `npx shadcn@latest add @bklit/<slug>` for each pick. The CLI copies the source into the app and pulls in registry dependencies.
3. Add `d3-shape`, `d3-scale` and `d3-array`, with their `@types` packages. `line-chart` imports `d3-scale` and `d3-array` without declaring them.
4. Add `motion` at the same minor version as the installed `framer-motion` (12.38.x). The two packages then dedupe, and the root `MotionConfig` reduced-motion setting reaches bklit's `motion/react` components. Verify that with the reduced-motion check below.
5. Keep bklit's MIT notice in a header comment of the copied chart folder.
6. Remove `recharts` from `package.json` once its four uses are replaced.

**Fit rules:**

- **Touch.** Bklit sets `touchAction: "none"` on the chart container, which blocks page scrolling when a swipe starts on a chart. Pass `style={{ touchAction: "pan-y" }}` so vertical scroll works and horizontal scrubbing still shows the tooltip. Test with touch emulation, and then on the owner's iPhone.
- **Reduced motion.** With `prefers-reduced-motion: reduce`, charts appear without entry or tween animation (`animate={false}`, or duration 0). Check this explicitly; the bklit source read did not handle it.
- **Theme.**
  - Map `--chart-1` to `--chart-5`, `--chart-line-primary` and `--foreground` to the app tokens (periwinkle, mustard, positive, negative and ink) in light and dark mode.
  - Gain and loss never rely on colour alone: add the +/− sign and an arrow.
  - Contrast follows section 2.
- **Privacy.** When amounts are hidden (the eye toggle), charts keep their shape but show no values. Tooltip and axis numbers read "•••".
- **Accessibility.** Every chart has `role="img"` and an `aria-label` summary, for example "Fund value: up 1.83% since 29 Oct". Tooltip values are also reachable without hover, as visible numbers next to the chart.
- **Size.** Record the gzip size of the main entry before and after B9. The charts stay inside their route chunks.

**STOP B:** worker screenshots of the key screens at 390 px, light and dark, for the orchestrator and owner before release. The key screens are parent home, kid home, Investment, Insights, the Penny sheet, Halal screening and the PDF.

## 6. Phase C: backend (separate backend release)

**C1. Held symbols stay fresh during the US session.**

- `market-refresh` gains a `held` mode: refresh symbols with active market positions whose quote is at least 15 minutes old. Stalest first, at most 6 per run, within the shared budget.
- A new migration schedules it as `market-held-refresh` at `*/15 13-21 * * 1-5` (UTC), guarded like the other schedules. That window covers the US session across daylight saving.
- Kids' screens keep reading the one shared cache. This is the owner's idea: one fetch serves every account.

**C2. Penny answers account questions on the server.**

- Applies to these intents: balance, spending this week or month, goal progress, and "what do you know about me".
- `kid-finance` computes the answer from the signed-in child's own rows and replies with real numbers in Penny's voice, without calling the AI.
- Parent "How are my kids doing?" uses the same path, with per-child figures from the parent's own data.
- Nothing new is sent to DeepSeek.
- Deno tests cover each intent and the no-AI-call guarantee.

**C3. Sparklines on the share and ETF picker rows.**

- `market-quotes` returns the last 30 closes for each visible row, read only from `market_daily_closes`, with no provider call.
- The picker shows a bklit **Sparkline** per row.

**STOP C (verified 7 November).**

- **Checks re-run:** Deno 112, SQL replay 138, Vitest 207, tsc 0 and build OK.
- **C1:**
  - `market_held_refresh_candidates` runs as service_role only and returns at most 6 rows.
  - The `market-held-refresh` cron is guarded like the others.
  - The function returns early outside the NYSE session.
- **C2:**
  - The memory, family, balance, Tabung and spending answers are built on the server from the signed-in account's own rows.
  - None of them calls the AI.
  - Logs record the intent only.
  - Parent `penny-chat` is PIN-gated.

**C4. Correct statement balances (found 7 November).**

- **The bug.** `parent.reports.tsx` computes running balances backwards from the child's *current* balance (`stmt.kid.balance`). Every month other than the current one therefore shows wrong balances.
- **Server fix.** `get-statement` in parent-finance also returns `openingBalance` and `closingBalance` for the period:
  - `closingBalance` is the current balance minus the net of wallet transactions after the period end.
  - `openingBalance` is `closingBalance` minus the period's net.
  - Use the same wallet and debit rules as `src/lib/finance.ts` (`isWalletTransaction`, `isDebitTransaction`), shared rather than copied, so both sides agree.
- **Frontend fix.** `parent.reports.tsx` computes running balances back from `closingBalance`. If the field is missing (an old backend), hide the balance column and the opening and closing figures rather than showing wrong numbers.
- **Tests.**
  - Deno: a past month, the current month, and transactions after the period.
  - Vitest: the page falls back when the field is missing.

## 7. Phase D

Nothing is open. Bklit was decided in B9 and C3.

## 8. Order and checks

1. **Phase A** goes on branch `feat/mobile-premium-20261031`. It stops at STOP A with the orchestrator's re-run checks: tsc, Vitest, guards, build, and the offline browser check for A3. **Done:** verified 1 November.
2. **Phase B** goes on the same branch and stops at STOP B with screenshots. **Done:** reviewed 7 November.
3. **B-fix** (section 10) goes on the same branch and stops at STOP B2.
4. **Frontend release H:** A, B and B-fix, through the usual Vercel process.
5. **Phase R** (responsive, section 9) goes on the same branch after H, stops at STOP R, then ships as frontend release I.
6. **Phase C** goes on its own branch and ships as backend release G, with its own runbook modelled on DEPLOY-E.
7. **On the owner's iPhone after H:**
   - typing does not zoom;
   - "Open full chat" works;
   - the source opens;
   - the PDF reaches the share sheet;
   - the cards line up;
   - the eye hides amounts.

## 9. Phase R: responsive tablet and desktop (frontend, about 1 to 2 days)

Phase R stays mobile-first: the phone layout from A and B stays as it is. The CSS adds `min-width` layers on top of it.

| Size | Width |
|---|---|
| Phone | under 768 px |
| Tablet | 768 to 1179 px |
| Desktop | 1180 px and up |

**R1. Navigation.** One nav component with responsive CSS, not two components.

- **Phone:** the current bottom tab bar.
- **Tablet:** a compact left rail, 80 px wide, with an icon and a small label per item.
- **Desktop:** a 240 px left sidebar with labels.
- **Send** becomes the first and most prominent item at the top of the rail or sidebar.
- **Profile and notifications** move into the rail or sidebar.

**R2. Content width and grids.**

- **Main area** (`.app-shell__main`):
  - phone: full width with 16 px gutters;
  - tablet: at most 720 px;
  - desktop: at most 1120 px, centred in the space beside the sidebar.
- **Card lists** (kid cards, investment cards, goals) use `grid-template-columns: repeat(auto-fill, minmax(300px, 1fr))` with 16 px gaps.
- **Two columns on desktop:**
  - The pages are Home (kid and parent), Investment and Insights.
  - Use one `.page-split` helper: hero, quick actions and summary charts on the left (about 5/12), lists on the right (about 7/12).

**R3. Sheets and dialogs.**

- **Phone:** bottom sheets, as now.
- **Tablet and desktop:**
  - the shared `Modal` renders as a centred dialog, at most 560 px wide, with the same content;
  - Penny opens as a right side panel (vaul `direction="right"`, 420 px), so the page stays usable beside it.

**R4. Pointer and keyboard.**

- Hover styles only apply under `@media (hover: hover)`.
- Targets stay at least 44 px, and keyboard focus stays visible.
- Escape closes every sheet, dialog and panel.
- Charts show their tooltip on hover and on tap.

**R5. Landing page.** It is already responsive; leave it.

**R6. Checks and STOP R.**

- No horizontal scroll at 360, 390, 430, 768, 820, 1024, 1180 or 1440 px, nor at 200% text size at 390 and 1440 px.
- **STOP R screenshots:**
  - at 390, 820 and 1440 px, in light and dark;
  - screens: parent home, kid home, Investment, Insights, Penny (sheet on the phone, side panel on desktop) and one dialog.

## 10. STOP B review and B-fix (orchestrator, 7 November 2026)

**Verified:**

- tsc 0, Vitest 201/201 and build passing on the working tree. The main entry is 205.5 kB gzip.
- `recharts` was removed.
- `motion` is pinned to `~12.38.0`.
- The d3 packages and the bklit MIT notice are in.
- Charts use `pan-y` or `manipulation`, so the page scrolls on touch.
- `@base-ui/react` and `@number-flow/react` arrived with bklit's chart helpers. That is accepted.
- The A6 fix is correct: each symbol's own source, "View source" plus the host, and the formatted date.
- The PDF redesign and the Penny sheet look right in light and dark.

**Fix before release H.** Then stop at STOP B2 with screenshots of the changed screens, at 390 px in light and dark.

1. **Kid card names are cut to a few letters at 390 px.** Stack the avatar above the name so the name uses the full card width, with at most 2 lines (`line-clamp: 2`). Keep the status row reserved so balances still align.
2. **One date and time format:** "7 Nov, 2:57 am" for date-times and "8 Oct 2026" for dates.
   - `src/features/kid/MarketQuoteLine.tsx:12` lowercases the whole string, which gives "7 nov". Lowercase only am and pm.
   - The fund card pads the hour ("02:57 am").
   - `formatDate` pads the day ("08 Oct 2026", "07 Nov 2026" in the PDF).
   - Add one `formatDateTime` to `src/lib/format.ts`, use it for every date-time, unpad `formatDate`, and update the tests.
3. **Insights repeats itself.**
   - **This week:** remove the 7-row value table under the bars. Show the selected day's amount in a readout above the chart: tap a bar to select it, with today selected by default. Keep a visually hidden table for screen readers.
   - **Where it went:** the donut legend and the progress list repeat the same amounts. Keep the donut and one list (name, %, amount).
4. **Investment cards.**
   - Values at about 12 px read cramped. Use 15 px semibold tabular figures for values and 13 px for labels.
   - Use one label rule on every card: "Profit" when the change is 0 or more, "Loss" when it is less. Fund and share cards differ today.
5. **Eye button.** Right-align it in every hero. On Investment it sits next to the label, while on Family total it is right-aligned.
6. **Top bar.** Give the profile and bell buttons one icon-button style; one is filled and the other outlined.
7. **`/launch` has no test.** Add one unit test covering a kid session, a parent session and neither.

**STOP B2 (verified 7 November):**

- All seven fixes show correctly in the screenshots.
- Re-run on the working tree: tsc 0, Vitest 41 files and 203 tests, build OK, main entry 205.5 kB gzip.

## 11. Kindness loan PDF, version 2 (owner: "PDF need to be redesigned", 7 November)

**Reference:** `analysis/design/loan-pdf-preview.png`, with the matching `.pdf` and the `.html` source beside it. It uses demo data only.

**Status:** the build starts only after the owner approves the preview.

**Layout** (A4 portrait, 15 mm margins, top to bottom):

1. **Header.**
   - App icon and the wordmark "Centsibility" in Baloo 2 800 on the left.
   - "PROMISE NO. KL-XXXX" on the right: the first 4 characters of the loan id, uppercase, in Lexend 600 with wide tracking.
2. **Hero card.**
   - Periwinkle `#A0B0DA`, radius 8 mm, with two soft `#C7D0EA` circles clipped to the card.
   - Text:
     - eyebrow "Qard Hasan · a kindness loan";
     - title "My Kindness Promise" in Baloo 2 800 at about 34 pt;
     - "<name> borrowed";
     - the amount in Baloo 2 800 at about 44 pt, tabular;
     - a mustard chip "0% interest, always".
   - Penny's proud pose sits bottom right.
3. **Three tiles** (`#F1F3FB`, radius 5 mm), labelled "For", "Borrowed on" and "Pay back by". The reason is clamped to 2 lines.
4. **Term line** from the issue date to the due date, with a pill reading "N days to pay back". N is the loan's term, not a countdown, so it stays right after the due date.
5. **"My promises"**, five items with mustard check circles:
   - "I will pay back <amount> by <due date>."
   - "No interest and no late fees. This is a kindness loan (Qard Hasan)."
   - "Paying back on time grows my Trust Score."
   - "If I need more time, I will talk to my parent early."
   - "We both agree, with Centsibility as our witness."
6. **Two signature boxes**, anchored above the footer.
   - "Signed by me": the child's drawn signature image when present, the child's name and the issue date.
   - "Witnessed by my parent": an empty space for a handwritten signature, plus "Parent" and "Date".
7. **Footer:** a sprout mark (never a pig) and "Made with Centsibility · Qard Hasan means you pay back exactly what you borrowed."

**Build: vector jsPDF, matching the preview.** Text stays selectable and the file stays small.

- **Fonts.**
  - Embed Baloo 2 700 and 800 and Lexend 400, 500 and 600 as TTF.
  - Download the five latin TTFs once from the Fontsource CDN into `public/fonts/pdf/`, for example `https://cdn.jsdelivr.net/fontsource/fonts/baloo-2@latest/latin-800-normal.ttf`. They are OFL, and the licence texts are already in `public/fonts/`.
  - Fetch them only when exporting, and register them with `addFileToVFS` and `addFont`.
  - If a fetch fails, fall back to Helvetica and still produce the PDF.
- **Penny.** Rasterise `src/assets/penny/proud.svg` at export time: draw it to a canvas at 3x and add it with `addImage`. If that fails, leave Penny out.
- **Colours.** Use only app tokens: `#151E31` ink, `#22355B`, `#344C7B`, `#47629A`, `#A0B0DA`, `#C7D0EA`, `#E2E7F4`, `#F1F3FB`, `#DDC518` and `#A6930E`.
- **Metadata.** Title "Kindness loan promise", creator "Centsibility". File name `kindness-promise-<due date>.pdf`, without the child's name. Keep the A8 share-sheet flow.
- **Tests:**
  - fonts registered, and the Helvetica fallback when the fetch fails;
  - the term in days;
  - the reason clamp;
  - a signature both present and missing.

**STOP P.** Submit two side-by-side images, generated PDF and approved preview, rendered at the same size, from both a short and a long name and reason. Report the file size (target under 300 kB). Then release H can follow.

## 12. Parent monthly statement PDF, version 2 (owner: "Parent's report PDF need redesign too", 7 November)

**Reference:** `analysis/design/statement-pdf-preview-p1.png` and `-p2.png`, with the matching 2-page `.pdf` and the `.html` source. It uses demo data only.

**Status:** the owner approved the preview on 7 November ("approved, just need to fix the Centsibility icon"). The preview was re-rendered with the icon fix below.

**Today:** "Print / Save PDF" calls `window.print()` on the statement area. That is clumsy on iPhone and prints the on-screen card. The header also says "Centsibility Digital Bank" and "Official Statement", but the app is practice money, not a bank.

**Layout** (A4 portrait, 15 mm margins, as the loan PDF v2):

1. **Page 1 header.**
   - The app icon and "Centsibility" in Baloo 2 800 on the left.
   - Draw the app icon at 11 mm with rounded corners (2.6 mm radius), clipped exactly as in the loan PDF. A square-cornered icon reads as a dark block.
   - "MONTHLY STATEMENT" over the month on the right.
2. **Title.**
   - "<name>'s statement" in Baloo 2 800 at about 26 pt.
   - Subtitle: "<first> to <last day> · Spending wallet · Amounts in RM".
3. **Periwinkle hero card.**
   - Left: "Closing balance on <last day>" with the amount in Baloo 2 800 at about 38 pt.
   - Right: a white 72% panel with "Opening balance on <first day>", "Money in" (green, +), "Money out" (−), and a hairline above "Change this month".
4. **"Where the money went":** up to 6 categories, then "Other". Each row has a label with its share of money out in %, a rounded bar on `#E2E7F4` scaled to the largest category, and the amount. Bar colours in order: `#6B81B5`, `#DDC518`, `#0E7A4E`, `#A0B0DA`, `#344C7B`, `#C7D0EA`.
5. **"Transactions":** a table with Date, Description (the label, with the type label below in small text), Amount (green "+" for in, ink "−" for out) and Balance (muted). Rows are zebra-shaded `#F5F6FA` and listed newest first, as on screen.
6. **Pagination.**
   - The table continues on later pages under a compact header: "<name>'s statement · <month>" with "Continued".
   - The header row repeats on each page, and a row never splits across pages.
7. **Footer on every page:** the sprout, "Made with Centsibility · Practice money for families, not a bank account · Generated <date>", and "Page X of Y".

**Build.**

- **Reuse the loan PDF v2 module.** Use the same jsPDF approach: the embedded Fontsource TTFs with the Helvetica fallback, the app tokens only, and the share-sheet flow with `doc.save` as the fallback.
- **Files.**
  - Put the shared pieces (font loading, colours, header, footer, share) in one small module that both PDFs import.
  - File name: `statement-<yyyy-mm>.pdf`, without the child's name.
- **Data.**
  - Use the statement's wallet transactions (`isWalletTransaction`) and the same category labels as the page (`transactionTypeLabel`).
  - Balances come from C4's `openingBalance` and `closingBalance`. Without them, leave out the Balance column and the opening and closing figures.
- **Screen.**
  - The button becomes "Save PDF" and uses this PDF. Remove the `@media print` statement styles once nothing uses them.
  - Change the on-screen header copy from "Centsibility Digital Bank" and "Official Statement" to "Monthly statement" and "<name>'s statement".
- **Tests:**
  - pagination: a 40-row month spans pages, with the header repeated and no split rows;
  - category percentages and "Other";
  - the missing-balances fallback;
  - the file name.

**STOP C2:** Submit side-by-side images of the generated PDF next to the approved preview: page 1 and page 2 of a 22-transaction demo month, and page 1 of a 3-transaction month. Report the file size and the check results for C4.

### STOP C2 review (orchestrator, 8 November)

**Verified.** Phase C is committed as `dc58d52`. C4 and statement PDF v2 are uncommitted in ROOT.

- **Checks re-run:** Deno 115, SQL replay 138, Vitest 212, tsc 0, and the build. The PDF code is a lazy chunk; the entry chunk is 205.6 kB gzip.
- **PDF:** all three side-by-side pages match the preview, including the rounded icon. Every running balance adds up row by row. Both PDFs embed Baloo 2 and Lexend (5 font files), at 49,001 and 42,285 bytes. The category and type labels follow the app's own labels ("Withdrawal", "Hibah"), the same as on the Reports screen. That is accepted.
- **C4 against the database:** every final SQL function that changes `kids.balance` also writes a ledger row whose wallet sign matches `walletDeltaCents`. INVEST_GAIN and INVEST_LOSS only record the pot; the payout is in INVEST_OUT. No Edge Function writes `balance`, and `adjust_kid_balance` has no caller.
- **Loan PDF refactor:** the drawing calls are unchanged, including the footer sprout coordinates.

**Fix before committing** (`src/routes/parent.reports.tsx`, found on the offline dev server):

1. **Summary cards.**
   - At 375 px, five cards in two columns leave Closing Balance alone on the last row. At 820 px, three columns leave an empty cell.
   - Order the cards Opening Balance, Closing Balance, Total Deposits, Total Outflow, Net Change.
   - Grid: `grid grid-cols-2 gap-3`, plus `min-[1180px]:grid-cols-5` when there are balances, or `min-[1180px]:grid-cols-3` when there are none.
   - Net Change: `col-span-2 min-[1180px]:col-span-1`.
   - Give Opening Balance and Closing Balance the same number style as the other cards (`text-lg sm:text-xl font-bold`, ink colour).
   - Phones and tablets then show two even rows with Net Change full width below. Wide screens show one row.
2. **Child picker, live since release I.**
   - From 640 px the header row squeezes the picker to 38 px, so the child's name is hidden.
   - Add `shrink-0` to the picker and month wrapper (`flex items-center gap-2`), so the description wraps instead.
   - Measured offline: the picker grows to 140 px at 640 and 820 px, with no horizontal overflow.

**Checks for the fix:**

- Screenshots of the header and the summary cards at 375, 820 and 1440 px.
- Geometry: no card sits alone next to an empty cell, the picker is at least 120 px wide and shows the child's name, and nothing overflows horizontally.
- tsc, and the Vitest Reports test.

## 13. Kid to parent always asks for the PIN (owner, 8 November)

The owner wrote: "kid to parent account should always ask for pin code".

**Today, release J:**

- The kid menu's "Switch to parent view" signs the kid out and opens `/login`.
- `/login` sends a device that still holds the parent's Google session straight to `/parent` (`src/routes/login.tsx`, the effect on `session`).
- `ParentLayout` then skips the PIN while `parentSessionValidUntil` is still valid. That flag lasts 30 minutes, in this tab's sessionStorage (`src/routes/parent.tsx`, step 2).
- So a child who picks up the device within 30 minutes of the parent's unlock opens the parent account with no PIN. The server PIN token (`centsibility.parent.pinSession`) is still in sessionStorage too.

**Rule:** any kid screen ends the parent unlock on that tab. The next parent view then asks for the PIN.

1. **Add `endParentUnlock()` to `src/lib/admin-bypass.ts`.** It already imports from `edge.ts`, so this adds no new import cycle. It does exactly what `clearParentSession()` in `parent.tsx` does today:
   - remove `parentSessionValidUntil`;
   - call `clearParentPinSession()`;
   - call `setParentBypassed(false)`.

   `parent.tsx` then uses it instead of its local copy.
2. **Call it in two places:**
   - when the kid layout mounts (`src/routes/kid.tsx`, `KidLayout`, in an effect);
   - in `AppShell`'s `switchMode` for both directions, before it navigates. The parent branch already calls `setParentBypassed(false)`; replace that call.
3. **No other change.**
   - No parent screen opens a kid route, so parents are never locked out mid-flow. Checked: the only `/kid` links in shared code are kid-mode items.
   - A parent who stays in the parent view keeps the 30-minute unlock.
   - A parent with no PIN yet still gets the first-run setup.
   - The server needs no change: PIN-gated actions need the PIN token, which is now gone from the tab.

**Checks:**

- **Vitest:** a test that fails if a kid screen stops ending the parent unlock. Both sessionStorage keys must be gone after the kid layout mounts, and after `switchMode` in each direction.
- **Offline browser,** on a warm offline dev server (`analysis/private/release-g-j-20261108/orchestrator-reports/check-reports-orch.mjs` shows the pattern):
  - With the dev bypass, `parentSessionValidUntil` and a PIN session set, open any kid page. All three are cleared.
  - `/parent` then shows the sign-in or PIN screen, never the dashboard.
  - The demo parent bypass alone still opens the parent dashboard.
- tsc, Vitest and the build.

### Release K (frontend only)

1. **Build** on `feat/kid-parent-pin-20261108`, cut from the live branch.
2. **Release.** Use `analysis/DEPLOY-G-BACKEND-J-FRONTEND.md` J0 to J4 with these changes:
   - **Preflight:** production serves J, `dpl_9kn38hbhCAhFMiTFJZR6ym4VtKP9`, with entry `/assets/index-CJxNOxJp.js`.
   - **Selected folder:** export from the fix commit, with the same five shared modules. Compared with J's folder, changes may appear only in `src/`.
   - **Rollback:** promote J back.
3. **Record and merge.**
   - Write `analysis/RELEASE-K-<date>.md` and commit it alone.
   - Merge the branch into `codex/local-upgrade-rehearsal` with `git merge --no-ff`.
   - No push.

## 14. Release L: remove the unauthenticated Hibah trigger (backend)

**Why.** Release E kept the `execute-scheduled-hibahs` action in `parent-finance` as a fallback for cached browsers. The action runs before the parent check, so anyone holding the public anon key can call it. DEPLOY-E section 8 said to remove it once the schedule had run cleanly for a week.

**That condition is met.** The orchestrator checked on 8 November over HTTPS:

- `execute-due-hibahs` has 851 runs since 30 October 13:45 UTC, all succeeded;
- overdue gifts: 0;
- nothing in `src/`, `tests/` or the 95 served assets calls the action. Release F removed the browser trigger.

**Change** (`supabase/functions/parent-finance/index.ts` only):

- delete the `execute-scheduled-hibahs` branch before the parent check, and its comment;
- delete `handleExecuteScheduledHibahs`.

The cron job calls the SQL function `execute_due_hibahs` directly, so payment is unaffected.

**Checks:** Deno tests, the SQL replay, and a grep showing no remaining `execute-scheduled-hibahs` outside `supabase/migrations/`.

**Release.** Use `analysis/DEPLOY-G-BACKEND-J-FRONTEND.md`, all over HTTPS, for one function only.

1. **Preflight.** `functions list` shows parent-finance 20 (`verify_jwt` true). Production serves K, `dpl_7nzMiFQCBMdLXPcyLtYBftg8ra9r`.
2. **Selected backend folder.** Export from the fix commit as in DEPLOY-G, minus the two deferred migrations. No database change, so no backup and no migration step.
3. **Deploy:** `sb.cmd functions deploy parent-finance --project-ref uoghvqciodboxhfopuip --use-api --workdir "$rel\backend"`. The version goes up and `verify_jwt` stays true.
4. **Boot checks:**
   - `OPTIONS` returns 200 or 204.
   - A POST of `{"action":"execute-scheduled-hibahs"}` carrying the public anon key (read from `.env`, never printed) now returns 401 instead of 200.
   - `logs-check.mjs` shows a Boot event and no errors.
   - With `mgmt-sql.mjs`, overdue Hibahs are 0, and `execute-due-hibahs` runs in the last hour all succeeded.
5. **Rollback,** if any check fails or a 5xx appears: export `supabase/config.toml supabase/functions` from `2b4fc92` and redeploy parent-finance from it. `supabase/` there is release G's source: `git diff --quiet 64a8580 2b4fc92 -- supabase`.
6. **Record and merge.**
   - Write `analysis/RELEASE-L-<date>.md` and commit it alone.
   - Merge the branch into `codex/local-upgrade-rehearsal` with `git merge --no-ff`.
   - No push.

## 15. Responsive pass 2: every screen, small phone to large desktop (owner, 10 November)

The owner wrote: "This is mobile first app, but i still want it to be responsive to desktop/tablet/phone/etc."

**Orchestrator sweep, 10 November.** It ran on the offline dev server against live code `f5fdec4`.

- **Coverage:** 25 screens (public, kid and parent) at 320, 375, 430, 768, 1024, 1280 and 1920 px, which is 175 pages, plus phones held sideways at 667×375, 844×390 and 932×430.
- **Location:** the scripts, baseline results and contact sheets are in `analysis/private/responsive-20261110/`.

**What already works.**

- Nothing scrolls sideways at any width.
- The tablet rail, the 720 px tablet column, the desktop sidebar and the two-column Home, Investment and Insights pages all behave as Phase R specified.
- The only out-of-bounds elements are the decorative confetti on kid Home at 320 and 375 px. They are clipped and intended.

**What to fix.**

1. **Desktop, 1180 px and up: single-column pages stretch to 1040–1120 px.**
   - Affected: Wallet, Tabung, Missions, Sadaqah, Loans, History, Notifications, More, Approvals and Settings.
   - Rows run very long, and buttons such as Create Tabung, Agreement and Repay Now span about 500–1070 px (baseline `zoom-desktop.png`).
   - **Fix,** one rule in `src/responsive-shell.css` inside `@media (min-width: 1180px)`:

         .app-shell__main > :not(.page-wide):not(:has(.page-split)) {
           max-width: 760px;
           margin-inline: auto;
         }

   - Add `page-wide` to the root element of `parent.reports.tsx`, a data page with the five-card row and the table.
   - Pages that contain `.page-split` keep their two columns.
   - Pages that already cap themselves narrower stay as they are: Card, Send and both Penny chats.
   - Tablet is unaffected, because its column is already 720 px.
2. **Phones held sideways, 768–1179 px wide and short: the rail hides items.**
   - At 844×390 and 932×430 the rail scrolls internally, and the profile and notification buttons cover its bottom. Only Send and Home show.
   - Kid **More** and parent **Approvals**, **Insights** and **Settings** cannot be seen (baseline `parent_parent-844x390.png`).
   - **Fix,** in `@media (min-width: 768px) and (max-height: 560px)`, make the rail compact:
     - icon-only items, with labels visually hidden but still read by screen readers;
     - 44 px targets and smaller vertical gaps;
     - a smaller logo, or none;
     - account items at 44 px.
   - Every rail and account item must be fully visible with no rail scrolling.
   - Taller tablets and desktops are unchanged.
3. **Small phones, 320 px.**
   - **Reports:** the child picker shrinks until the name reads "Aim" (baseline `zoom-320.png`).
     - In the header, give the picker and month wrapper `flex-wrap`, with `sm:shrink-0` kept.
     - Give the picker `min-w-[8rem] flex-1` and the month input `min-w-[10rem] flex-1`.
     - They wrap to two full-width rows only when they don't fit, which is at 320 px; from 375 px they share one row.
   - **Kid Insights:** the month select between the arrows truncates to "November 202".
     - Give its `<label>` `flex-1 min-w-0 flex justify-center`, and the select `w-full max-w-[14rem]`. The full month and year then show from 320 px.

**Not changed.**

- The `/launch` chooser stays as a small centred card on desktop. It is clean, and it is the app's start screen.
- The landing page stays as it is, per R5.

**Checks.**

- Start the offline server with `node analysis/private/responsive-20261110/dev-offline.mjs` (port 4381). Load each screen once to warm it, using `resp-sweep.mjs <dir> warm`.
- Then run `resp-sweep.mjs <dir>`, `resp-landscape.mjs <dir>` and `resp-summary.mjs <dir>`, and build the contact sheets with `resp-sheets.mjs <dir> <width>`.
- **Pass criteria:**
  - no horizontal overflow at any of the 7 widths;
  - at 1280 and 1920 px, the affected single-column pages are at most 760 px wide and centred;
  - Home, Investment, Insights (kid and parent) and Reports keep their current widths;
  - in landscape, `belowFold` is empty at 844×390 and 932×430;
  - at 320 px, the Reports picker is at least 120 px wide and shows the whole name, and the Insights select shows "November 2026" in full;
  - at 375, 768, 1024 and 1280 px, the contact sheets show no other change from the baseline.
- tsc, Vitest and the build.

### Release M (frontend only)

1. **Build** on `feat/responsive-pass-20261110`, cut from the live branch.
2. **Release.** Use DEPLOY-G J0 to J4 with these changes:
   - **Preflight:** production serves K, `dpl_7nzMiFQCBMdLXPcyLtYBftg8ra9r`, with entry `/assets/index-Cc2mU26X.js`.
   - **Selected folder:** export from the fix commit, with the five shared modules. Compared with K's folder, changes may appear only in `src/`.
   - **Rollback:** promote K back.
3. **Record and merge.**
   - Write `analysis/RELEASE-M-<date>.md` and commit it alone.
   - Merge the branch into `codex/local-upgrade-rehearsal` with `git merge --no-ff`.
   - No push.

## 16. Release N: notifications reach the other person, and clearer names (owner, 13 November)

**The owner's notes for the final presentation,** translated from Malay:

- "History: change it to transactions or statements."
- "Notifications: check again that they really arrive once something is sent."
- "Make sure all the buttons work."

Their supervisor added three reminders:

- try every function;
- know what you are doing;
- examiners may ask the team to change some code to test their understanding.

Plan section 18's final check and viva guide cover those.

**Notification audit by the orchestrator.** It used the PGlite replay of all 47 migrations, reading the final function bodies.

| Action | SQL function | Child notified | Parent notified |
|---|---|---|---|
| Parent sends to child | `parent_send_to_kid` | yes | n/a |
| Child sends to parent | `kid_send_to_parent` | yes (sender) | yes |
| Child sends to sibling | `kid_send_to_sibling` | both children | yes |
| Sadaqah | `kid_give_sadaqah` | yes | yes |
| Quest reward | `kid_quest_answer` | yes | n/a |
| Investment settles | `kid_investments_settle` | yes | n/a |
| Child request (deposit, withdrawal, loan, reward) | kid-finance `notifyParent` | n/a | yes |
| Request approved or declined | `resolve_approval` | **TRANSFER only** | n/a |
| Reward approved or declined | `resolve_reward` | **no** | n/a |
| Scheduled Hibah paid | `execute_due_hibahs` | **no** | **wrong table** |
| Parent adds or removes money directly | `parent_move_money` | **no** | n/a |
| Child repays a loan | `kid_repay_loan` | n/a | **no** |

The Hibah row is a bug. The child's message, "You received RM… from your scheduled Hibah!", is written to the parent's `notifications` table, so the child never sees it and the parent reads a message meant for the child.

**Fix:** one migration, `supabase/migrations/20261113000000_family_notifications.sql`. It `create or replace`s each function below from its latest definition and adds only notification inserts, in the same transaction, after the money has moved.

1. **`execute_due_hibahs`:**
   - Insert a `kid_notifications` row for the child: "You received RM x Hibah", linking to the Transactions page (`/kid/history`).
   - Reword the parent's row: "RM x Hibah paid to <child's name>".
2. **`resolve_approval`:** notify the child on approve and on decline for WITHDRAWAL, DEPOSIT and QARD. TRANSFER already does this.
   - Messages read like "Your withdrawal of RM x was approved" or "… was declined".
   - Link to `/kid/wallet` or `/kid/loans`.
3. **`resolve_reward`:** notify the child on approve and on decline.
4. **`parent_move_money`:** notify the child: "Your parent added RM x" or "Your parent took out RM x".
5. **`kid_repay_loan`:** notify the parent: "<child's name> repaid RM x of a loan".

**Rules for the messages:**

- At most 300 characters; `kid_notifications` has a check constraint.
- Amounts formatted like the existing ones, with `to_char(amount, 'FM999999990.00')`.
- Never a PIN, code or token.
- Diff each new body against the previous one. Only the added inserts and the Hibah parent wording may differ.

**Tests:** `tests/sql/family-notifications.test.mjs`, with one test per table row above. Each asserts the exact rows in `kid_notifications` and `notifications`. The existing 138 tests still pass.

**Names** (frontend):

- The child's "History" becomes "Transactions":
  - the title map in `src/lib/navigation.ts`;
  - the More tile (`src/routes/kid.more.tsx`);
  - the Wallet shortcut (`src/routes/kid.wallet.tsx`);
  - any other user-facing "History" for the transaction list, such as Penny navigation text.
- Keep the route `/kid/history`, so existing links still work.
- The parent home quick action "Reports" becomes "Statements" (`src/routes/parent.index.tsx`). The page title already says "Statements".
- Update tests that assert the old labels.

### Release N

1. **Branch and checks.**
   - Branch `feat/notifications-names-20261113`, cut from the live branch.
   - Run the SQL replay (138 plus the new tests), Deno, Vitest, tsc and the build.
   - Offline browser: the child's More and Wallet show "Transactions", and the parent home shows "Statements".
2. **Backend: database only.** No Edge Function changes. Run it all over HTTPS with the DEPLOY-G helpers.
   1. **Backup.** Probe TCP 5432 to the pooler. If it connects, take a fresh native backup with the `MAINTENANCE-20261110` procedure into `analysis/private/release-n-<date>/backup`. If it is blocked, the 10 November backup stands.
   2. **Rollback file.** Save the current definitions of the five functions with `mgmt-sql.mjs` and `select pg_get_functiondef('public.<name>'::regproc)`, into the same private folder.
   3. **Apply.** Run `apply-migration.mjs` with `--print`, then without it.
   4. **Verify:**
      - 48 versions;
      - all five definitions contain the new inserts;
      - the three cron jobs are active;
      - overdue Hibah is 0, and `execute-due-hibahs` runs succeed after the next quarter hour.
   - **Rollback:** run the saved definitions through `mgmt-sql.mjs`, then delete the `20261113000000` history row.
3. **Frontend:** DEPLOY-G J0 to J4.
   - **Preflight:** production serves M, `dpl_2kr9wks8ckXtEWrBjxr2rEuuvKDN`, with entry `/assets/index-CrcKMveb.js`.
   - **Selected folder:** export from the fix commit, with the five shared modules. Changes may appear only in `src/`.
   - **Rollback:** promote M back.
4. **Record and merge.**
   - Write `analysis/RELEASE-N-<date>.md` and commit it alone.
   - Merge the branch into `codex/local-upgrade-rehearsal` with `git merge --no-ff`.
   - No push of this repo.

### 16b. Resume after the Vercel stop (13 November)

**Done and verified by the orchestrator over HTTPS:**

- Migration `20261113000000` is live, giving 48 versions.
- `execute_due_hibahs`, `resolve_approval`, `resolve_reward` and `parent_move_money` now write `kid_notifications`, and `kid_repay_loan` notifies the parent.
- All three cron jobs are active. There have been 12 successful Hibah runs since, with 0 overdue.
- The local fix is `42f405f`.

**Why the frontend stopped.** The Vercel CLI keeps one global login. The 12 November copy work left it signed in to the copy's account (team `miffy-s-projects1`), which cannot see team `faizzzz`.

**1. Separate Vercel logins,** in the same way `sb.cmd` and `sbc.cmd` are kept apart.

- Run `vercel login --global-config C:\Users\ASUS\.vercel-centsibility` in a terminal tab. The owner finishes the sign-in in the browser with the account that owns team `faizzzz` (`whoami` shows `masalahakukemasalahkauha-6889`).
- Check it with `vercel whoami --global-config C:\Users\ASUS\.vercel-centsibility` and `vercel teams ls --global-config C:\Users\ASUS\.vercel-centsibility`. The second must list `faizzzz`.
- From now on every source-project Vercel command carries `--global-config C:\Users\ASUS\.vercel-centsibility`. The copy keeps the default login.

**2. Penny's app guide still says "History".**

- `supabase/functions/_shared/penny-app-guide.ts` is generated from the route files by `analysis/generate-penny-guide.mjs`, and the Edge Functions use it.
- Run the generator on the N branch.
- Review the diff. It should show the label changes ("Transactions", "Statements") plus any button text that changed since the last run, and nothing else.
- Run Deno, then commit.
- Deploy **kid-finance and parent-finance** over HTTPS from a selected backend folder exported from that commit, as in DEPLOY-G G2.
- **Checks:** the boot checks, `logs-check.mjs`, and versions up by one with `verify_jwt` unchanged.
- **Rollback:** redeploy both from `3b72ec8`, whose `supabase/functions` is what production ran before N.

**3. Then resume** the frontend (J0 to J4 with section 16's preflight, using the isolated Vercel login), the record, the merge, and section 17.

**Change to section 17:** release N now also changes kid-finance and parent-finance. The copy sync must therefore deploy both to the copy project with `sbc.cmd functions deploy kid-finance parent-finance --project-ref fkpxrlbumxbmmcahzura --use-api --workdir <clone>`, after the database and before the push.

## 17. Copy sync after release N (owner, 13 November)

The owner wrote: "i copied the project to another vercel, github, and supabase account yesterday through CLI. Do the same thing."

The second-account copy was synced to release M on 12 November. After N, bring it to the new live commit the same way.

**Targets.** Never touch the source project (`uoghvqciodboxhfopuip`, Vercel team `faizzzz`) from copy work.

- **GitHub** `puteriaura/Centsibility`, private, branch `main`.
  - Its history is separate from this repo's.
  - Someone edits it outside these sessions, so always `git fetch` first and build on `origin/main`. Never force-push.
  - Commits there carry the puteriaura noreply identity and **no** Claude co-author line. The owner asked for that.
- **Vercel** team `miffy-s-projects1`, project `centsibility`, production https://centsibility-two.vercel.app.
  - It is Git-connected: a push to `main` deploys production in about a minute.
  - `vercel` is not on PATH. Use `C:\Users\ASUS\AppData\Local\npm-cache\_npx\69f9afb961c37556\node_modules\.bin\vercel.cmd` with `--scope miffy-s-projects1`.
- **Supabase** project `fkpxrlbumxbmmcahzura`, using the isolated login `C:\Users\ASUS\.supabase-centsibility-copy` (wrapper `sbc.cmd`).
  - `sbc.cmd projects list -o json` must list only the copy project.
  - For SQL, make copies of the DEPLOY-G helpers that use the copy's ref and the copy's token file, never the source token.
- **gh** holds three accounts, so check `gh api user --jq .login`.
  - Push with `git -c credential.helper= -c "credential.helper=!gh auth git-credential"`, to a remote URL that carries `puteriaura@`.

**Recipe** (the one that worked on 12 November):

1. **Prepare the clone.**
   - Clone the copy repo and set `core.autocrlf false` in it.
   - Replace its tree with a `git archive` of the live commit for the root config files, `public`, `src`, `supabase` and `tests`.
   - Keep the copy's `.gitignore`, `.vercelignore` and README.
   - Swap the source ref in `vercel.json` (CSP) for the copy ref.
   - Drop `supabase/.temp`, and drop the tests that need `analysis/` or `seed.ts`. Point the `penny-red-team.mjs` output at `test-results/`.
2. **Scan and check.**
   - Scan for secrets and for the source ref.
   - Run `tsc`, `vitest run tests/unit`, `node tests/sql/run.mjs` and `npm run build`.
3. **Database.**
   - Compare the copy's migration history with the live replay.
   - Apply only `20261113000000`, through the Management API with the copy helpers. Expect 48 versions.
   - Release N changes no Edge Function, so there is nothing to deploy. The 12 November sync left the copy's functions on M's code.
4. **Push and verify.**
   - Commit and push `main`. Order: database first, then the push.
   - Check that the routes on https://centsibility-two.vercel.app return 200, that the bundle references only the copy ref, and that "Transactions" and "Statements" appear.
5. **Record.** Write `analysis/COPY-SYNC-<date>.md` in this repo and commit it alone on the live branch. No push of this repo.

**Stop rules:**

- Stop at the first failure.
- Never print a token, key or connection string.
- Stop and ask before writing any secret. Release N needs none.

## 18. Final check and viva preparation (owner, 13 November)

After N and the copy sync, a separate model runs a very detailed, read-only final check. It also writes a viva guide for the team. The prompt is in `analysis/FINAL-CHECK-PROMPT.md`. Its findings come back to the orchestrator, which turns them into fixes.
