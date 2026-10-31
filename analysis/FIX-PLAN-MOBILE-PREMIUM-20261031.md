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

**Mobile only** means a phone app installed from the web: the same Vercel deploy, launched from the home screen in standalone mode.

- Desktop keeps showing the phone-width layout.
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

## 7. Phase D

Nothing is open. Bklit was decided in B9 and C3.

## 8. Order and checks

1. **Phase A** goes on branch `feat/mobile-premium-20261031`. It stops at STOP A with the orchestrator's re-run checks: tsc, Vitest, guards, build, and the offline browser check for A3.
2. **Phase B** goes on the same branch and stops at STOP B with screenshots.
3. **Frontend release H:** A plus B, through the usual Vercel process.
4. **Phase C** goes on its own branch and ships as backend release G, with its own runbook modelled on DEPLOY-E.
5. **On the owner's iPhone after H:**
   - typing does not zoom;
   - "Open full chat" works;
   - the source opens;
   - the PDF reaches the share sheet;
   - the cards line up;
   - the eye hides amounts.
