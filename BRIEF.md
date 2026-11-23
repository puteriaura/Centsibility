# Landing page redesign

## Owner delegation: finish and deploy, 30 October 2026, Asia/Kuala_Lumpur

**Status:** on 30 October 2026 (recorded 18:12 +08:00) the owner wrote "I want the app to be finished and deployed to vercel from A-Z, you decide everything".

**What this records:** the owner delegated the remaining release decisions to the orchestrator; those decisions are listed below. This entry grants no deployment authority. The go-ahead for production steps comes from the owner, directly to the worker.

**Decisions made under this delegation:**

1. **Pre-release check: E and F ship without the full pre-release gate.**
   - The gate targets `311afd7`, an older commit, and its phase 1 is unfinished.
   - Its backend phases need a staging project.
   - Release E has its own safety steps: read-only preflight, provider probe, fresh backup, boot checks, rollback.
   - The gate stays open, to be re-aimed at the live line after F.
2. **"Finished" means releases E and F.**
   - E: market data, Penny cleaned questions, and the Hibah schedule.
   - F: the signed-out `/parent` redirect, the Penny disclaimer, and removal of the browser Hibah trigger.
   - Nothing else ships now.
3. **Unchanged, on purpose:**
   - The deferred migrations `20261006100000` and `20261009010000`; the owner's 25 October decision stands.
   - The Fund preview's server range. The redesigned screen does not show it.
   - The landing menu button. It already has `aria-expanded`.
   - The inline theme script. It only matters once CSP is enforced.
4. **Signed-in owner checks are optional.** Market on the test child, and Penny, become an optional final step, not a gate.
5. **No GitHub push.** The Vercel release uploads a selected folder and does not need one.

## Releases G and J, 8 November 2026, Asia/Kuala_Lumpur

**Status:** decided by the orchestrator under the owner's 30 October delegation. This entry grants no deployment authority. The go-ahead for production steps comes from the owner, directly to the worker.

1. **G and J ship without the full pre-release gate**, as E, F, H and I did. Each has its own preflight, fresh backup, boot checks and rollback, in `analysis/DEPLOY-G-BACKEND-J-FRONTEND.md`.
2. **The held-symbol refresh falls under the accepted market data terms** (30 October): same providers, same shared budget of 6 attempts a minute.
3. **The owner approved statement PDF v2** on 7 November ("approved, just need to fix the Centsibility icon").
4. **Unchanged:** the deferred migrations `20261006100000` and `20261009010000`.
5. **G runs over HTTPS with no fresh native backup** (decided 8 November).
   - The owner's network blocks the Postgres ports, so `pg_dump`, `db push` and `db query` cannot connect.
   - SQL goes through the Management API instead.
   - Migration `20261107000000` only adds one function and one cron job, and changes no data. Unscheduling the job undoes it.
   - The last native backup is release E's, from 30 October.

## Fixes after the final check, 14 November 2026, Asia/Kuala_Lumpur

**Status:** decided by the orchestrator under the owner's 30 October delegation, after the owner asked to "fix and apply all these". This entry grants no deployment authority.

The details are decisions D1 to D11 in `analysis/FIX-PLAN-FINAL-CHECK-20261114.md`. In short:

1. Practice funds stay as production runs them, and their copy stops claiming they can lose. The fall-and-rise migration stays deferred, and the Market Tracker carries the lesson on risk.
2. Qard Hasan has no fee.
3. The Hibah percentage setting is removed. The scheduled Hibah is the only Hibah.
4. The nisab is a dated, sourced figure from PPZ-MAIWP.
5. Missed Hibah periods: pay one, skip the rest, tell the parent.
6. Sadaqah is a practice pledge, earns no points per ringgit, and the parent is asked to pass it on.
7. The cheapest reward costs at most 300 points, the smallest quest payout (batch T).
8. Every Islamic line has an exact source, in one file, for review.
9. Push notifications wait for the owner's yes on a new secret.

## Accepted market data terms risk, 30 October 2026, Asia/Kuala_Lumpur

Status: the owner accepted on 30 October 2026 (recorded 02:56 +08:00) with "Accept the risk", answering "Do you accept the market data terms risk for the final-year project and private family use?"

Scope:

- The acceptance covers the keyless Yahoo Finance and Nasdaq prices used by backend release E (`analysis/DEPLOY-E-COMBINED-BACKEND.md`). The risk is described in `analysis/MARKET-DATA-TERMS-RISK.md`; read it on the release commit with `git show 67e8d55:analysis/MARKET-DATA-TERMS-RISK.md`.
- It applies to the final-year project and private family use only, not a commercial launch.
- No data licence is held. Yahoo's terms could not be read, and Nasdaq's terms describe personal, non-commercial use. The app must never say or imply that the prices are licensed.

This settles the first of the two owner decisions in DEPLOY-E section 4. It authorizes no deployment step: each step from E0 onwards still needs the owner's own yes, and the pre-release check decision is still open.

## Approved landing page redesign, 26 October 2026, Asia/Kuala_Lumpur

Status: approved by the owner on 26 October 2026 (recorded 20:16 +08:00) with "add light/dark mode option on landing page, then approved". The owner then added "ask it to update the deployment in vercel after": once the build is verified, the worker releases it through the usual preview and "promote" gate.

The owner asked for the redesign "with /humanizer skill", so the copy was rewritten with the humanizer rules. The build specification is `analysis/LANDING-REDESIGN-SPEC-20261026.md`. The preview is `analysis/design/landing-preview.html` (desktop and phone, light and dark).

### Goal

Make the public landing page match the redesigned app, explain the product in plain human sentences, and work at every width and text size.

### Users

Parents deciding whether to use Centsibility, children aged 6 to 17, and final-year-project examiners.

### Must-have

1. **The app's look.**
   - Periwinkle and mustard tokens, Baloo 2 and Lexend, Hugeicons, and Penny's existing pose artwork.
   - The app icon replaces the "c." text mark.
   - Dark mode comes from the app's own tokens.
2. **Light and dark switch.**
   - A sun and moon button in the header, beside the sign-in links on desktop and beside the menu on phones.
   - It uses the app's existing appearance setting, so the landing page and the app always agree.
3. **Hero.** The bicycle photo stays, with no text over it and a tabung goal card on top. The headline is "Pocket money that teaches."
4. **Human copy.**
   - Every line is from the approved preview.
   - Plain sentences, concrete facts, straight quotes, no dashes, and no repeated slogan headlines.
   - Every claim matches what the app does.
5. **Inside the app.** The old phone mockup is replaced by the redesigned Home, Insights and Practice card screens, labelled as examples with made-up amounts.
6. **Same structure.**
   - The same sections and sign-in links: hero, facts, how it works, inside the app, family views, principles, call to action and footer.
   - Nothing the page explains today is dropped.
7. **Accessibility.**
   - AA text contrast in both themes.
   - No sideways scroll at 360 and 390px, including 200% text. This fixes the existing overflow.
   - 44px targets.
   - Only the hero animates, once on load, and reduced motion removes that too.

### Later or out of scope

- New pages, pricing, sign-up flow changes, and new illustrations beyond Penny's existing poses.

### Constraints

- Every rule of the whole-app redesign holds: tokens, Hugeicons, no pig and no "$" icons, no dashes in UI copy, and privacy.
- Example amounts are always labelled as made up.

### Deployment

- Built locally on `feat/landing-redesign`.
- After orchestrator verification, ROOT moves forward and the worker releases ROOT's tip to Vercel: preview first, production only after the owner replies "promote".
- If the earlier app release has not run yet, this release carries both the app redesign and the landing page.

## Approved redesign part 2 and Penny cleaned questions, 25 October 2026, Asia/Kuala_Lumpur

Status: approved by the owner on 25 October 2026 at 22:01 (+08:00) with "approve". Before approving, the owner made two revisions:
- added smooth Apple-style motion across the app;
- allowed GSAP.

This entry moves several "later" items of the whole-app redesign below into scope:
- the More page grid;
- premium Insights;
- the practice card explainer;
- the sign-in moment;
- fewer words.

It also records the owner's Penny decision. The worker builds it and the orchestrator verifies. The build specification is `analysis/REDESIGN-PART2-SPEC-20261025.md`. The previews are `analysis/design/part2-preview.html` and `analysis/design/motion-demo.html`.

### Goal

Make the child app feel fun from the moment of sign-in, with:
- premium Insights;
- a playful More page;
- an understandable practice card;
- fewer words;
- smooth Apple-style motion throughout.

Also let Penny answer the child's actual question after removing personal details.

### Users

Children aged 6 to 17, parents, and final-year-project examiners.

### Must-have

1. **Daily sign-in moment.** The first time a child opens Home each day:
   - Penny celebrates. With a streak of 2 or more the card says "Day N!", otherwise a short cheer.
   - It shows the streak flame and the "+RMx this week" tag, and a "Let's go" button.
   - It closes on a tap or after 4 seconds, and shows at most once a day.
2. **A fun empty Recent:** Penny, "Your first coins land here!", and an "Ask for pocket money" button.
3. **More page.**
   - A level card. The progress bar appears only if a level rule already exists in the code; none is invented.
   - Tile grids for Money (Tabung, Qard, Card, Invest, Sadaqah, Zakat, History) and Play and learn (Missions, Rewards, Quizzes).
   - Help tiles, and the settings rows kept as a list.
4. **Insights.**
   - A summary card with this month's spending, plus a comparison only when last month has real data.
   - A "This week" daily bar chart with today highlighted.
   - "Where it went" rows with name, percentage, amount and a colour bar.
   - A one-line Penny tip.
   - Masking is respected throughout.
5. **Practice card.**
   - A three-step explainer: Set a limit, Lock it, Try a tap.
   - A "Try a pretend tap" panel. It uses the real lock state and daily limit, never calls the server and never moves money, and is labelled "Pretend only. No money moves."
   - The long paragraphs move into Help and Penny.
6. **Fewer words.** On child screens, lines are 8 words or fewer and each card has one short sentence. The worst screens get exact rewrites.
7. **Smooth motion, Apple style.**
   - Press feedback on touch-down.
   - One critically damped spring (damping 1.0, response 0.4 s); a small bounce only for celebrations and drag releases.
   - Drill-down screens slide in from the right and back out the same way; tab switches cross-fade, using the browser View Transitions API.
   - Sliding highlight pills on the dock and segmented controls.
   - Sheets enter and leave along the same path.
   - Gentle content entrance, and skeleton-to-content cross-fades.
   - Progress fills from empty while money amounts stay instant, and a confirmed money change glows once.
   - Springy toggles, pretend-tap feedback and the welcome sequence.
   - A frosted dock, solid when the reduced-transparency setting is on.
   - Reduce animations (the app setting or the system setting) turns everything into short cross-fades, and also reaches framer-motion.
   - Only transform, opacity, stroke offsets and a brief shadow animate, and taps are never blocked.
8. **Penny reads a cleaned question.**
   - The child's or parent's question goes to the AI after the server removes known family names, emails, links, phone numbers, IC numbers, any run of 6 or more digits, street addresses and postcodes, and caps it at 280 characters.
   - Sensitive questions keep the safety reply. A question with too little left after cleaning gets "Ask again without names or numbers."
   - The child's age group is sent.
   - Question text is never logged.
   - The topic list is removed, so both chat chips work.
   - Penny shows one line: "Penny's AI sees your question with names and numbers removed."

### Later or out of scope

- Age-group looks.
- Illustrations.
- A parent on/off switch for Penny reading questions.
- Sound design beyond the existing effects.

### Constraints

- Every rule of the whole-app redesign still holds: tokens, Baloo 2 for amounts, Hugeicons, no pig and no "$" icons, AA contrast, 200% text, 44px targets, no dashes in UI copy, privacy masking, PIN gates.
- Money amounts never count or roll, and success is never implied before the server confirms it.

### Stack

- Motion uses framer-motion (already installed), CSS, and the browser View Transitions API.
- GSAP 3.15 (GreenSock standard no-charge licence) is allowed only where a multi-step timeline is clearly simpler. It must be lazy-loaded outside the main bundle and justified in the worker report.
- No other new dependency.

### Data and security notes

- The pretend tap is client-only.
- The welcome flag is a per-device convenience kept in local storage.
- The Penny change sends cleaned free text to the AI provider, DeepSeek.
  - This reverses the 19 October audit rule that no free-form text crosses the provider boundary. The owner accepted the residual risk that unknown names a child types may pass.
  - A decision note records it.

### Integrations

Same DeepSeek endpoint; nothing added.

### Deployment

- Built locally on separate branches: the frontend is `feat/redesign-part2` and the server change is `fix/penny-cleaned-questions`.
- The frontend ships in a later release from ROOT. The Penny server change ships in a backend release with the market update.
- Each release needs the owner's separate approval.

### Definition of done

- Everything in the part 1 definition of done.
- Unit tests for:
  - the weekly bars;
  - the pretend-tap decision;
  - the once-a-day welcome;
  - the question cleaner (each pattern, known names, the length cap, the too-little-left reply), plus a payload test proving raw text never reaches the AI.
- A Playwright check that Reduce animations removes movement.
- Screen recordings of five interactions: tab and drill-down, the welcome, the pretend tap, a sheet, and the glow after a confirmed money change.

### Assumptions

- [assumption] The welcome text uses no names: "Day N!", or a short cheer such as "Let's save!".
- [assumption] The Insights comparison pill stays neutral, so it does not judge spending as good or bad.
- [assumption] The existing Daily Wrap stays as a secondary button.

### Open risks

- Unknown names can pass the cleaner.
- iOS versions before 18 skip the screen transitions.
- Two server branches touch `kid-finance` (market and Penny) and must be merged in order before the backend release.

## Approved whole-app redesign, 25 October 2026, Asia/Kuala_Lumpur

Status: approved by the owner on 25 October 2026 at 02:13 (+08:00) with "Approved, give prompt for worker to continue". Before approving, the owner made three revisions in the same session:
- added dark mode;
- added colour-blind safety;
- changed the palette to the deuteranopia rendering of the wisteria-and-yellow proposal, and banned pig imagery.

This entry supersedes the 7 and 9 October assumptions that kept cobalt blue and Red Hat fonts; the owner said on 22 October that colours, layouts and fonts may change. The worker builds it and the orchestrator verifies. The build specification is `analysis/REDESIGN-PERIWINKLE-SPEC-20261025.md`.

### Goal

Restyle the whole child and parent app with:
- the Bright kid-bank layout;
- a periwinkle brand colour (#A0B0DA, which is wisteria #C9A0DC as seen with deuteranopia, chosen by the owner) instead of cobalt blue;
- mustard-yellow primary actions (#DDC518) in the Congkak board's chunky button style;
- the Congkak board's fonts (Baloo 2 for headings and amounts, Lexend for text);
- Hugeicons;
- no name greetings such as "Hi Siddiq!", and fewer words.

Keep it simple.

### Users

Children aged 6 to 17, parents, and final-year-project examiners.

### Must-have

1. **Colour roles.**
   - Periwinkle #A0B0DA is for brand surfaces (the balance card, with navy text #151E31 at 7.70:1), selected states and icon tiles.
   - Navy #344C7B is for brand text and icons (8.52:1 on white).
   - Mustard #DDC518, with text #262101 (9.28:1) and a bottom edge #A6930E, is for primary buttons and the centre dock button.
   - Money-in green and money-out red stay real green and red.
2. **Fonts.** Baloo 2 (700, 800) and Lexend (400, 500, 600), self-hosted, with no Google Fonts request. Every money amount uses Baloo 2 with tabular figures, because Lexend has none.
3. **Icons.** The Hugeicons free set, through the existing `AppIcon` map. lucide-react is removed.
4. **Greetings removed.**
   - The home header shows the avatar (which opens the account menu), the bell and, for children, Penny.
   - The PIN setup screen keeps the child's name and username but not "Hi" ("Setting PIN for Aiman (@aiman)").
   - The "Welcome back" toast and Penny's "Hi name!" opening are removed.
5. **Child home in the Bright layout.**
   - A balance card with a label, the amount, the amount to spend, a hide toggle, and a yellow "+RMx this week" tag. The tag comes from real incoming transactions and is hidden when it is zero.
   - Four shortcuts: Send, Tabung, Ask, More.
   - A streak tile and a top-goal ring tile.
   - Recent, showing three rows, with a short friendly empty state.
   - A yellow dock centre button labelled "Send".
6. **Parent home in the same pattern.**
   - A Family total card with the number of children and an "N to approve" tag.
   - Shortcuts: Send, Approve, Reports, Add child.
   - A "Needs you" list, then the children's cards.
   - Access codes on child cards stay hidden until tapped.
7. **Other screens.** They take the new colours, fonts, icons, buttons and cards through shared components and tokens. Any place that breaks is fixed.
8. **Dark mode.** Canvas #0F121A, cards #181C26, text #EEF0F8, accent #A0B0DA. The balance card and the yellow stay the same. Appearance keeps Light, Dark and System, with System as the default.
9. **Colour-blind safety.**
   - Money in and out always show + or − and an arrow.
   - The selected tab is bold as well as coloured.
   - Insights and Reports charts use a colour-blind-safe set and label every category by name.
10. **No pig imagery anywhere.** Tabung uses the sprout icon. No "$" icons in this Ringgit app.

11. Amendment, 25 October 2026: money-out amounts use dark text with the − sign and arrow, not red, so that saving and giving do not look like mistakes (owner decision).

### Later or out of scope

- Age-group looks (one look for all ages for now).
- The More page as a tile grid.
- A premium Insights redesign.
- The practice card explainer.
- Illustrations (worker Task 5).
- Backend, data and money logic.
- Deploys and pushes.

### Constraints

- Penny's look is unchanged.
- WCAG 2.2 AA contrast, readable at 200% text size, reduced motion honoured, and touch targets of at least 44px.
- No em or en dashes in user-facing copy.
- Demo values are never literals in src.
- Keep privacy masking, PIN gates and session behaviour as they are.

### Stack

- The existing React, TanStack Router, Vite, Tailwind v4 and CSS variables.
- New dependencies, at the owner's request: @hugeicons/react 1.1.10 and @hugeicons/core-free-icons 4.3.5, both MIT.
- Font files from Fontsource 5.3.0 (OFL-1.1), self-hosted with their licence files.
- lucide-react is removed.

### Data and security notes

- No data, schema or edge-function changes.
- Hiding access codes until tapped lowers the risk of a repeat of the 19 October code mix-up.
- New amounts go through the privacy-masking `Money` component.

### Integrations

The Google Fonts request is removed and nothing is added.

### Deployment

Local only, on branch `feat/redesign-periwinkle` in a worker worktree. No push, deploy or merge into the live branch without the owner's separate approval, which comes after DEPLOY-C and the pre-release gate.

### Definition of done

- `tsc`, Vitest, the production build, ESLint `rules-of-hooks` on touched files, and the copy and privacy guards all pass.
- Playwright screenshots at 360, 390, 430 and 1440 pixels, in light and dark, at 200% text size, and with reduced motion.
- A contrast check of every text and icon token pair.
- A colour-blind simulation (protan, deutan, tritan, greyscale) on every changed screen.
- The avoid-ai-design scanner.
- Bundle size compared with the base.
- `DESIGN.md` rewritten for the new system.
- The worker commits locally, and the orchestrator verifies before anything is merged.

### Assumptions

- [assumption] The shortcut says "Tabung" instead of "Save", because it is the app's own word.
- [assumption] The centre dock button is yellow.
- [assumption] The landing page takes the new colours and fonts without a layout change.
- [assumption] Money-in green and money-out red stay real colours because they carry meaning.
- [assumption] Stage 1 of the product-design playbook (user flow and wireframes) is covered by the approved preview, since no flow changes. The build specification is the stage 2 artifact, and the accessibility review is stage 3, done at verification.

### Open risks

- #A0B0DA is 2.16:1 on white, so it is only used as a fill with navy text.
- The icon package must tree-shake; the bundle comparison checks this.
- Rarely used screens may need touch-ups.
- Worker reports have been unreliable before, so the orchestrator re-runs every check.

## Approved application revision — 9 October 2026, Asia/Kuala_Lumpur

Status: approved by the owner with “Plan approved, start working”. This revision adds to the earlier landing brief; unrelated requirements below remain intact.

Goal: make Market understandable and mobile layouts consistent, add working appearance settings, and apply purposeful motion throughout the child and parent application.

Users: existing children and parents on mobile, with desktop support.

Must-have: maintain a selected verified catalogue, expand selectively toward 30–40 instruments only with dated screening evidence and provider coverage; explain that absent symbols are outside the learning catalogue, not a negative screening result. Remove developer quota counters from child UI and repeated price-state text. Keep closed/stale/unavailable separate. Remove the entire Card tips carousel and pagination, replacing it with one compact Penny tip and retaining other explanations in Help. Fix shared spacing, safe areas, bottom navigation clearance, and the Market sheet's scrolling/header/footer behavior. Add Light/Dark/System appearance, default System, persisted locally with shared color tokens and no first-load flash. Add an independent Reduce animations setting that always respects system reduced motion. Apply brief, calm motion to shared navigation, controls, sheets, feedback and content updates; reuse Penny expressions for rare confirmed achievements. Keep monetary amounts immediate and accurate, and never imply server success before confirmation. Preserve the requested ShiningText design and actual request lifecycle, adding accessible reduced-motion behavior.

Constraints/stack: existing React, TanStack Router, Tailwind, CSS variables and framer-motion; static Tailwind strings; no new motion or theme package. Preserve PIN-gated card details and exact 30-second auto-hide, parent controls, focus handling, keyboard interactions, Recap tapping/holding/back/close, and original financial rules. Do not modify committed migrations. Any catalogue schema/data addition uses a new forward migration.

Data/security/integrations: device-local appearance and motion preferences contain no account information. Retain Twelve Data's shared 15-minute quote cache, visible-row loading and conservative quota limits. Screening sources and dates are mandatory for new moon badges. No live child AI tests or credential extraction.

Deployment: local implementation and review before the remaining frontend release; this revision does not authorize a new remote schema operation or release of incomplete UI work.

Definition of done: focused component/unit checks, client/server types where relevant, production build, screenshots and interaction checks at 360, 390, 430 and 1440 pixels in Light/Dark and reduced motion, including keyboard/open-input layout and interrupted requests. Report CONFIRMED, SUSPECTED or BLOCKED findings and unresolved provider/runtime access limits.

Out of scope: whole-market search, streaming prices, Fund engine changes, new payment features and extra dependencies.

Assumptions: [assumption] keep Centsibility cobalt/Penny branding, current typography and existing page flows; [assumption] one compact daily-limit tip replaces the slider. Catalogue target is conditional on actual evidence, not permission to invent screening status.

Open risks: provider coverage/entitlement and display permissions require verification; mobile browser keyboards and safe areas differ by device; existing unrelated working-tree files must be preserved.

Status: implementation authorized by the user's direct request to read, explain, then implement. No separate approval requested, following the router's existing-authorization override.
Date: 7 October 2026, Asia/Kuala_Lumpur.

## Goal
Redesign the landing page so it feels deliberately designed rather than generic AI output.

## Users
[assumption, based on current app] Malaysian families; young savers aged 6 to 17 and their parents.

## Must-have
Break repetitive layouts; vary structure, scale, and density. Use one dominant color, at most one accent, and neutrals. Choose distinctive display and body fonts, excluding Inter, Roboto, Poppins, and system defaults. Use purposeful animation, subtle hover states, and specific app copy. Keep content and sections unless clearly dead weight; disclose cuts. Work on mobile.

User-authorized revision, 7 October 2026: add animations and a background image or video, with no humans in the image. [assumption] Use a custom photograph of a bicycle in a park as the hero background; choose an image over video for fast loading and a calm visual treatment. Add a short coordinated hero entrance and tactile button feedback. Preserve readable copy, reduced-motion behavior, mobile layout, and existing app logic.

User-supplied reference, 8 October 2026: https://www.aeonbank.com.my/ is the initial visual reference for the whole app. Apply its product-led visual rhythm to the landing page: generous whitespace, alternating copy and large product examples, clear pill actions, strong brand navigation, and expandable supporting details. Preserve Centsibility's own cobalt identity, fonts, content, no-human imagery, and existing application behavior. Dashboard redesign remains outside this landing-page task.

## Later/out of scope
App logic, authentication, finance calculations, new features, and dashboard redesign.

## Constraints
Keep existing stack and login destinations. [assumption] Preserve the established design system's cobalt and Red Hat Display/Text pairing. [assumption] Calm, encouraging, concrete voice. Keyboard focus, accessible landmarks, readable contrast, and reduced-motion support.

## Stack
Existing React, TanStack Router, Vite, Tailwind, and CSS. No new dependencies.

## Data and security notes
No data or security changes. Clearly label illustrative amounts. Avoid unsupported certification claims and guaranteed reward language.

## Integrations
Existing Google Fonts integration; no new integrations.

## Deployment
Local implementation and preview only.

## Definition of done
Updated landing components; responsive visual review; build, type, lint and existing unit checks. App logic untouched.

## Assumptions
- [assumption] Infer audience and product from existing page and repository.
- [assumption] The savings workbook motif fits the family financial education product.
- [assumption] Remove the local-only email form because it saves nothing and falsely implies an invitation will be sent; retain the closing CTA with existing sign-in routes.

## Open risks
Google Fonts needs network access. Existing unrelated working-tree changes and check failures must be reported without modifying them.


## Approved missing-price exception — 9 October 2026

The owner approved one initial quote fetch while the market is closed when a selected instrument has no cached quote, with a clear market-closed label. The exception applies to instrument details only; list browsing and existing cached prices still do not refresh while closed. Provider quotas remain enforced. This is implementation approval, not remote deployment approval.

## Approved market data revision — 25 October 2026, Asia/Kuala_Lumpur

Status: approved by the owner ("approve default") on `analysis/MARKET-DATA-PLAN-20261025.md`, with every decision in its section 5.8 at the recommended default. This is implementation approval only; each DEPLOY-D step needs the owner's own yes.

Goal: Market Tracker prices that move every day for children in Malaysia, without Twelve Data.

Must-have: replace Twelve Data with Yahoo Finance (primary) and Nasdaq's public API (fallback), keyless, adapted from quant-terminal with its MIT notice kept in the ported file. Refresh every active catalogue instrument at least once after each US close, through a scheduled job plus a catch-up on the first read after a close. A closed-market price fetched at least 20 minutes after the latest close is final, not stale, until the next session opens. Before a buy or sell, refresh the saved price when the database guard would refuse it. This supersedes the 9 October rule "existing cached prices still do not refresh while closed", for prices fetched before the latest close only. Keep the selected verified catalogue, the shared 15-minute cache, visible-row loading, the six-per-minute and 700-per-UTC-day attempt limits, separate closed, stale and unavailable labels, and the approved first fetch for an unpriced instrument.

Constraints: backend only; no change to `src/` or the frontend-imported shared files (`market-calendar.ts`, `market-screening.ts`, `market-types.ts`, `penny-intents.ts`). No change to financial database functions or committed migrations; one new forward migration for the schedule, skipped where pg_cron is unavailable. No new dependencies.

Data/integrations: no licence is held for Yahoo or Nasdaq data. Record the terms risk and never claim a licence. Leave `TWELVEDATA_API_KEY` in production, unused, for rollback. The attribution line moves to the redesign; the Fund preview mismatch is a separate decision.

Definition of done: fixture-only Deno tests run without network permission; Deno, Vitest, tsc and SQL replay green; no Twelve Data reference under `supabase/functions`; a terms-risk note; then a DEPLOY-D plan that waits for the owner.

## Batch T decisions, 16 November 2026

Status: built on `feat/batch-t-20261116`, not released.

Reward prices (D7): quests pay 300 to 500 points, so one quest must unlock something. The cheapest reward now costs 300 points. Every other price is the old price halved and rounded to the nearest 5: 300, 320, 345, 430, 430, 430, 645 and 855, in the old order. The server reads the price from the catalogue; the browser never sends one.

Appearance is stored per person on the device, as `<key>:parent` and `<key>:kid:<kidId>`, for the five appearance keys. A person who has chosen nothing yet follows the old shared value. Nothing is synced between devices.

Penny remembers a conversation for 24 hours. It is kept in local storage per person (`parent`, `kid:<kidId>`), expires message by message, and is cleared when that person signs out. The restored messages are sent to the server exactly as before.

Penny's meme jokes are a fixed list for children only. Each wrong-on-purpose line is followed at once by "Just kidding!" and the right answer. They never touch balances, amounts, requests, loans, rewards or faith content, and children under 10 only get the simplest ones. The parent's Penny never imports them.

The kid home header keeps two Penny pictures: the app icon at the top centre (now a button that opens Penny) and the walking Penny beside Speak. On screens 768 px and wider the top-centre icon is hidden by the existing layout, so the Penny button stays beside the bell there.
