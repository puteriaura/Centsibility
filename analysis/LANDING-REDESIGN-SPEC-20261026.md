# Build specification: landing page redesign (26 October 2026)

The approved brief is the top section of `BRIEF.md`, "Approved landing page redesign". Read it first; it governs this file. Every rule in `DESIGN.md` and in the part 1 and part 2 specs still applies.

The visual target is `analysis/design/landing-preview.html`. It is a static, self-contained mock showing the desktop page at 1280px and the phone page at 390px. Its Dark mode button and the in-page moon/sun switch both show dark mode. Build it in React with the app's real tokens and components; do not copy the mock's CSS variables.

Line numbers are approximate. Search for the quoted text before editing.

## L0. Setup

1. From ROOT, run:

   ```
   git worktree add analysis/private/landing-redesign -b feat/landing-redesign codex/local-upgrade-rehearsal
   ```

2. Run `npm ci` in the new worktree.
3. Record the baseline for tsc, Vitest (39 files / 199 tests), build and bundle sizes.
4. Restore `src/routeTree.gen.ts` after every build.

## L1. Today's page (verified 26 October)

- `src/routes/index.tsx` renders `LandingNav`, `LandingHero`, `LandingTrustStrip`, `LandingFeatures`, `LandingDualMode`, `LandingShowcase`, `LandingShariahPillars`, `LandingCTA` and `LandingFooter`.
  - The components live in `src/features/landing/components/`.
  - The page is styled by `src/features/landing/landing.css`, about 1,300 lines.
- `landing.css` has no dark-mode rules of its own.
- The brand mark is the text "c.".
- The hero lays copy over `/images/bicycle-park.webp`.
- `LandingShowcase` draws the old app, with a dock of Home, Wallet, Tabung, Loans and Card.
- With 200% text, the page scrolls sideways at 360 and 390px. At 360px its scroll width is 374px (FINAL2 `landing-baseline.json`).

## L2. Build

1. **Section order.** In `index.tsx` the order becomes: Nav, Hero, TrustStrip (facts), Features (how it works, ending with the Penny band), Showcase (inside the app), DualMode (family views), ShariahPillars (principles), CTA, Footer. This swaps DualMode and Showcase.
2. **Tokens.** Rewrite the components and replace `landing.css`. Use only the app's tokens:

   | In the preview | App token |
   |---|---|
   | canvas | `var(--canvas)` |
   | surface | `var(--surface)` |
   | ink | `var(--ink)` |
   | ink2 | `var(--text-2)` |
   | ink3 | `var(--text-3)` |
   | line | `var(--line)` |
   | accent | `var(--action-text)` |
   | tint | `var(--action-tint-strong)` |
   | tint2 | `var(--action-tint)` |
   | ring (goal ring, today's bar) | `var(--focus)` |
   | bar (other days) | `var(--blue-500)` |
   | brand card and its text | `var(--brand-card)`, `var(--on-brand-card)` |
   | yellow button, its edge and its text | `var(--sun)`, `var(--sun-edge)`, `var(--on-sun)` |
   | card and tile edges | `var(--edge)`, `var(--tile-edge)` |
   | paid green on its background | `var(--pos)` on `var(--pos-bg)` |
   | category colours | `var(--chart-1)`, `var(--chart-2)`, `var(--chart-3)` |
   | practice card navy | `var(--navy-dark)` |

   Dark mode then comes from the app's `:root[data-theme="dark"]` token values. Add no landing-specific dark rules, with two exceptions:
   - the phone mockups' frame colour, a landing-scoped custom property with a dark value;
   - the white secondary button inside the periwinkle call to action, which stays `#FFFFFF` with `var(--on-brand-card)` text in both themes.
3. **Brand.**
   - Use the app icon `/icons/centsibility-app.svg` (38px, radius 11px) with "Centsibility" in Baloo 2 800, in both the header and the footer.
   - Remove the "c." mark.
4. **Header.**
   - Desktop: the brand; the links "How it works", "Inside the app" and "Our principles" (anchors to `#how`, `#app` and `#principles`); the theme switch; "Young saver sign in" (a link to `/kid-login`); and "Parent sign in" (the yellow button to `/login`).
   - Phone (700px and narrower): the brand, the theme switch and the menu button.
   - Keep the existing mobile menu with its links and both sign-ins, and keep the skip link.
5. **Theme switch.** Add a new `LandingThemeToggle`:
   - Read `const { theme, setPreference } = useTheme()` from `src/lib/theme.ts`.
   - Render a 44px round button with `aria-label="Dark mode"` and `aria-pressed={theme === "dark"}`.
   - Show the AppIcon `moon` in light mode and `sun` in dark mode.
   - On click, call `setPreference(theme === "dark" ? "light" : "dark")`. The choice is saved in the app's existing `centsibility.appearance` setting, so the app follows it.
   - In `src/components/ui/app-icon.tsx`, map `moon` and `dark` to the crescent `Moon02Icon` instead of `Moon01Icon`.
6. **Hero.**
   - Copy and buttons as in L3. The primary button is "Parent sign in" (yellow) and the secondary is "Young saver sign in" (outlined).
   - **Photo:** `/images/bicycle-park.webp`.
     - Keep the alt text from L3 and the `width`/`height` attributes.
     - Desktop CSS: `height:auto; aspect-ratio:5/4; object-fit:cover; object-position:74% 50%; border-radius:34px`.
     - Phone CSS: `aspect-ratio:4/3.6; object-position:72% 60%; border-radius:26px`.
     - No text over the photo.
   - **Goal card:**
     - The Penny `saved` pose (`src/assets/penny/saved.svg`, decorative), the copy from L3, and an 87% progress bar.
     - On desktop it overlaps the photo's lower left edge. On phones it sits in the flow under the photo, overlapping it by 48px, so the caption below is never covered.
7. **Facts.** Three items, as in L3.
8. **How it works.**
   - Three rows (Tabung, Qard al-Hasan, Sadaqah and Zakat), alternating sides on desktop and stacking on phones. Each row has its mock card from the preview.
   - Then the Penny band: a brand card with the Penny `guide` pose and the chips Missions, Rewards and Ask Penny. The chips are static labels, not buttons.
9. **Inside the app.**
   - Build three phone mockups (Home, Insights and Practice card) as one static `LandingPhone` component with three variants, using AppIcon names and `PennyFace`.
   - Each mockup is `aria-hidden="true"` inside a `figure` with a visible `figcaption`.
   - Scale with CSS `zoom`: .62 on desktop, .58 on phones.
   - On phones the row scrolls sideways inside its own container, with scroll snap. The page itself never scrolls sideways.
10. **Family views, principles, call to action and footer** follow the preview. The call to action uses the Penny `welcome` pose.
11. **Clean-up.** Remove the old `PhoneMockup`, the old goal figure, and any landing CSS that no longer matches an element.

## L3. Copy (exact; do not paraphrase)

**Header and menu.** The links are "How it works", "Inside the app" and "Our principles". The sign-ins are "Young saver sign in" and "Parent sign in". The menu button's label is "Open menu" and the theme switch's label is "Dark mode".

**Hero**
- Kicker: "For kids aged 6 to 17"
- Heading: "Pocket money that teaches."
- Lead: "Your child saves for something they want, gives a little to others and borrows from family without interest. You see every step and approve what leaves their wallet."
- Goal card: "Aiman's tabung", "New bicycle", "RM174 of RM200", "RM26 to go"
- Caption: "Example goal. Amounts are made up."
- Photo alt text: "A child's blue bicycle with a yellow helmet, parked by a lake"

**Facts**
- "6 to 17" with "The ages it's made for."
- "RM0" with "Interest on a family loan. No late fees either."
- "Your say" with "Withdrawals, loans and rewards wait for a parent's OK."

**How it works**
- Kicker "How it works", heading "Save, borrow, give.", text "All three happen in one wallet that you can see."
- **Tabung row**
  - Label "Tabung", heading "A tabung for the thing they actually want."
  - Text: "They name the goal, set the price and watch the ring fill up with each deposit. You can top it up with a Hibah gift. It's a gift, never a promised return."
  - Card: "Tabung", "New bicycle", "87%", "saved", "RM174 of RM200", "+RM5 Hibah gift".
- **Qard al-Hasan row**
  - Label "Qard al-Hasan", heading "Borrowing from family, done properly."
  - Text: "Your child asks for a small loan. You agree on when it gets paid back, then you both sign. No interest, no late fees."
  - Card: "Loan agreement", "Borrow" with "RM20", "Pay back by" with "30 Nov", "Interest" with "RM0", "Aiman signed", "Parent signed".
- **Sadaqah and Zakat row**
  - Label "Sadaqah and Zakat", heading "Some of it goes to others."
  - Text: "Kids give Sadaqah to causes like local masjids and clean water projects. The Zakat calculator walks through Nisab and the 2.5% rate, one step at a time."
  - Card: "Sadaqah", "Clean water", "RM5", "From Aiman's wallet", "Zakat: 2.5% above Nisab".
- **Penny band**
  - Heading "Penny explains the tricky bits."
  - Text: "Missions and quick quizzes earn reward points. Penny answers money questions in plain words. Short verses and Hadith give the choices some context."
  - Chips: "Missions", "Rewards", "Ask Penny".

**Inside the app**
- Kicker "Inside the app", heading "What your child sees."
- Text: "Big buttons, very few words and a screen that feels like theirs. These are real screens with made-up amounts."
- Captions: "Home", "Insights", "Practice card".
- Mockup text: copy it from the preview. Every amount in it is made up.

**Family views**
- Kicker "For the whole family", heading "They save. You stay in the loop."
- **Young savers card**
  - Label "For young savers", heading "\"I'm saving for this.\""
  - Items: "Goals, streaks and reward points", "A practice card with its own daily limit", "Penny, for when they're stuck".
  - Link: "Young saver sign in".
- **Parents card**
  - Label "For parents", heading "\"I'm here to help.\""
  - Items: "Send pocket money and Hibah gifts", "Approve withdrawals, loans and rewards", "See each child's spending, month by month", "Lock the app with a PIN on shared phones".
  - Link: "Parent sign in".

**Principles**
- Kicker "Our principles", heading "The rules money follows here.", text "Four ideas from Islamic finance decide how money moves in Centsibility."
- "Qard al-Hasan", "Loans without interest": "Repay exactly what you borrowed. No interest, no penalty fees."
- "Hibah", "Gifts, not returns": "Parents can reward saving with a gift. It's voluntary, so no profit is promised."
- "Sadaqah", "Give what you can": "Small amounts count. Kids choose a cause and give from their own wallet."
- "Zakat", "Know what's due": "The calculator explains Nisab, the lunar year and the 2.5% rate."

**Call to action.** Heading "What are they saving for?", text "Sign in, then set up their first tabung together.", buttons "Parent sign in" and "Young saver sign in".

**Footer.** "Centsibility", "A family money app for kids in Malaysia.", "© 2026 Centsibility".

## L4. Motion

- On first load, the hero's text column and photo fade up 8px using `--ease-spring` and `--dur-spring`, with the photo starting 60ms after the text.
- Nothing else moves, and nothing is tied to scrolling.
- Reduced motion, from either the app setting or the system setting, means no movement.
- On `.landing-page`, the theme switch changes colours with the app's theme easing: background-color, color and border-color over `--motion-standard`.

## L5. Accessibility and layout

- **Contrast:** every text pair is at least 4.5:1 in both themes (large text at least 3:1). The switch icon is at least 3:1 against its button.
- **Targets:** 44px minimum, including the switch, the menu button and the header links.
- **Overflow:** no horizontal page scroll at 360, 390, 430, 1280 and 1440px in both themes, including 200% text at 360 and 390px. Below 700px, buttons wrap instead of overflowing (`white-space: normal`).
- **Headings:** one h1, section titles as h2, card titles as h3.
- **Images:** the photo has alt text. Penny and the mockups are decorative.
- Keep `id="landing-main"` on `main` and the skip link.

## L6. Checks and stop (STOP L1)

- tsc, Vitest (39 files / 199 tests, plus any you add), build, rules-of-hooks on every changed TS/TSX file, and the copy and privacy guards.
- **Screenshots (Playwright):**
  - the landing page at 360, 390, 430, 1280 and 1440px, in light and dark;
  - 200% text at 360 and 390px, in both themes;
  - reduced motion.

  Each capture asserts `document.scrollingElement.scrollWidth <= innerWidth`.
- **Theme switch:**
  1. Click it, reload, and confirm the theme persists.
  2. Open `/kid-login` and confirm it uses the same theme.
  3. Set the theme back.
- **Visual checks:**
  - contrast for every new pair in both themes;
  - colour-blind sheets in light and dark;
  - the AI-look scanner on `src/features/landing`, with each finding explained;
  - bundle size against the base.
- **Copy:**
  - Every section's rendered text matches L3 exactly.
  - No em or en dashes and no curly quotes in the new strings.
  - The forbidden-icon grep (pig, dollar, lucide) is clean.
- Commit `feat(landing): redesign with the app's look, human copy and a theme switch`. Then stop and report the commands, results, commit hash and screenshot paths.

## L7. Release (only after the owner replies "continue")

The orchestrator will have fast-forwarded ROOT `codex/local-upgrade-rehearsal` to include your commit. Confirm that ROOT's tip contains it; that tip is the release commit R. Then follow the release method in `analysis/RELEASE-B-20261019.md`:

0. **Gate question.** If no release has happened since 19 October (there is no `analysis/RELEASE-C-*.md`), first ask the owner exactly this, and wait for the answer: "Is the pre-release check finished for this release, or do you want to release the redesign without it?"
1. **Release folder.** Build `analysis/private/release-<R short hash>/frontend`, containing:
   - a `git archive` export of tracked `src/` and `public/` at R;
   - the seven root files at R: `index.html`, `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `vercel.json`, `components.json`;
   - the four `supabase/functions/_shared/{market-screening,market-calendar,market-types,penny-intents}.ts` files at R;
   - `.env.production`, containing only the two public `VITE_SUPABASE_*` values from ROOT `.env`;
   - `.vercel/project.json`.

   Never include `.vercelignore`, and never deploy from ROOT.
2. **Compare** the folder with the most recent release folder (a `release-c-*` folder if one exists, otherwise `release-b-a81ece64`), with line endings normalised.
   - Differences are allowed only under `src/` and `public/`, and in `index.html`, `package.json`, `package-lock.json` and `vite.config.ts`.
   - The four `_shared` files and the other root files must be identical.
   - List every differing path outside `src/` and `public/`. If anything else differs, stop.
3. **Preview.**
   - Record the current production deployment id as the rollback target.
   - Deploy a preview from inside the folder with `vercel deploy`.
   - Confirm team `faizzzz` and project `centsibility`, and leave deployment protection unchanged.
4. **Owner check.** Stop and give the owner the preview link with this checklist:
   1. The home page shows "Pocket money that teaches." beside the bicycle photo. Tap the moon: the page turns dark. Tap the sun to go back.
   2. On a phone, the page never scrolls sideways, and the menu button opens the links.
   3. Tap "Young saver sign in" and sign in as a child. The app uses the same light or dark choice. Penny's "Day N!" or "Let's save!" welcome appears once; tap to close it.
   4. Tap Wallet, Insights and More. Pages change with a short fade and nothing flashes.
   5. Card: in "Try a pretend tap", the Robot (RM60) is declined and the Ice cream is paid. No money moves.
   6. Insights shows the "This week" bars and "Where it went".
   7. Open Penny (the coin face, top right). The chat opens and long answers scroll.

   Parent screens cannot be opened on a preview, because Google sign-in jumps to the live site; they were checked locally. Reply "promote", or tell me what's wrong.
5. **Promote.** On "promote", promote the preview. Allow up to about five minutes, then run the production checks:
   1. The deployment is READY.
   2. A new entry asset.
   3. 200 on `/`, `/login`, `/kid-login` and `/kid`.
   4. The five headers.
   5. Backend ref `uoghvqciodboxhfopuip`.
   6. The new UI is present: `/fonts/baloo-2-latin-800-normal.woff2` returns 200, and the built JavaScript contains "Pocket money that teaches." and "Your first coins land here!".
   7. The forbidden-string scan is clean.
6. **Record.** Write `analysis/RELEASE-<letter>-<date>.md` and commit it alone. The letter is C if no earlier release ran in this round, otherwise D. Do not push.

## Hard rules

- Never push, never run any Supabase command, and never merge into the live branch. The only production change allowed is the promotion in L7, after the owner replies "promote".
- Never print or record codes, PINs, tokens or keys.
- Leave the protected ROOT files alone.
- No pig and no "$" icons.
- Penny's look is unchanged.
- No dashes in UI copy.
- Never add `privacy-ok` just to pass.
