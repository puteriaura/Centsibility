# Build specification: periwinkle and mustard redesign (25 October 2026)

The owner approved this redesign on 25 October 2026. The approved brief is the top section of `BRIEF.md`; read it first, because it governs this file.

Reference files are in ROOT `analysis/handoff/redesign-periwinkle/`. They are untracked and must never be committed.
- `preview.html` opens in any browser and has a "Dark mode" button.
- `preview-light.png` and `preview-dark.png` are the approved look.
- `colour-blind-check.png` is the simulation sheet.
- `contrast.mjs`, `cvd-sim.py` and `chart-palette.py` are the checking tools.

The preview is the visual target for the child home and the parent home. Every other screen keeps its layout and takes the new look through shared tokens and components.

Line numbers below refer to the base commit and are approximate. Search for the quoted text before editing.

## 0. Setup

1. From ROOT, run:

   ```
   git worktree add analysis/private/redesign-periwinkle -b feat/redesign-periwinkle claude/app-design-wisteria-refresh-0ede06
   ```

   Its base is the live line `8b21db5`, plus the verified Penny chat fix `311afd7`, PRODUCT.md, and the approved brief and this file.
2. Work only in that folder.
   - Do not edit ROOT's working tree or any `.claude/worktrees/*` folder.
   - Do not commit `src/routeTree.gen.ts` churn, `analysis/private/` or `.impeccable/`.
3. Run `npm ci`.
4. Record the baseline before changing anything:
   - `npx tsc --noEmit`
   - `npx vitest run`, which is expected to give 37 files and 189 tests
   - `npm run build`, recording the sizes of the `dist/assets` files
5. Run `npm install @hugeicons/react@1.1.10 @hugeicons/core-free-icons@4.3.5`. Both are MIT; the PRO licence in the react package covers only `@hugeicons-pro/*`.

## 1. Colour tokens

### Cascade traps

- `src/reference-theme.css` is unlayered and wins over every rule in `@layer components` in `src/styles.css`, so change values in both places.
- Never define `--radius-*`, `--shadow-*` or `--text-*` theme names in an unlayered `:root`. Tailwind v4 maps those names onto utilities.
- `m-0` or `my-*` on a child cancels the parent's `space-y-*` gap.
- The base `button` rule is inline-flex and centred.

### Light values

In `styles.css` (about lines 77–82) and in `reference-theme.css` (lines 6 and 15):

| Token | Value | Use |
|---|---|---|
| `--blue-50` | #F1F3FB | tint |
| `--blue-100` | #E2E7F4 | strong tint, dock active pill, ring track |
| `--blue-200` | #C7D0EA | secondary button border |
| `--blue-300` (new) | #A0B0DA | brand card |
| `--blue-500` (new) | #6B81B5 | spare |
| `--blue-600` | #47629A | `--action` fills and focus; white text on it is 6.03:1 |
| `--blue-700` | #344C7B | `--action-text`, brand text and icons; 8.52:1 on white |
| `--blue-800` | #22355B | pressed |
| `--blue-900` (new) | #151E31 | text on the brand card; 7.70:1 |
| `--gray-100` | #F5F6FA | canvas |
| `--gray-900` | #151E31 | ink |
| `--gray-200` | #E4E7F1 | line |

Keep the other light greys as they are (#253652, #52627c, #58677e); they are already cool and pass AA.

Add these new tokens:

```
--brand-card: var(--blue-300);
--on-brand-card: var(--blue-900);
--sun: #DDC518;
--sun-edge: #A6930E;
--on-sun: #262101;   /* 9.28:1 on --sun */
--edge: #E4E7F2;     /* card bottom edge */
--tile-edge: #D9DEEE;
```

Set the light chart tokens (`--chart-1` to `--chart-6`, about line 136) to:

`#344C7B, #E69F00, #009E73, #CC79A7, #56B4E9, #1A1D24`

### Dark values

In `styles.css` (`:root[data-theme="dark"]`, about line 3079) and the dark line of `reference-theme.css`:

| Token | Value |
|---|---|
| `--gray-100` | #0F121A (canvas) |
| `--gray-0` | #181C26 (surface) |
| `--gray-50` | #1D212D (hover, tiles) |
| `--gray-200` | #252936 (line) |
| `--gray-500` | #959BAE (text-3) |
| `--gray-600` | #B0B6C6 (text-2) |
| `--gray-900` | #EEF0F8 (ink) |
| `--blue-50` | #202737 |
| `--blue-100` | #283145 |
| `--action-text` | #A0B0DA |
| `--focus` | #A0B0DA |
| `--edge` | #08090E |
| `--tile-edge` | #08090E |

- Set the dark chart tokens to `#A0B0DA, #E69F00, #009E73, #CC79A7, #F0E442, #D5D9E2`.
- Change `.penny-chat__header` dark from `rgb(24 34 49 / .92)` to `rgb(24 28 38 / .92)`.
- Leave the green, red and amber tokens unchanged in both themes; they carry meaning.
- The brand card keeps #A0B0DA with #151E31 text in dark mode too.
- The yellow is the same in both themes.

### Remove hardcoded blues

Replace every hardcoded blue with a token:
- `#1F4FD1`, `#1957e8`, `#1546bb`, `#123997`, `#163A9C` and `rgb(25 87 232 / …)` shadows.
- Known places: `styles.css` (about 9), `reference-theme.css` lines 6, 11, 19, 44 and 85, `src/features/landing/landing.css` (4), `kid.insights.tsx` and `parent.reports.tsx`.
- Brand shadows become `rgb(71 98 154 / .22)`.
- Afterwards, `grep -rniE "#1F4FD1|#1957e8|25 87 232" src` must return nothing.

### Checked contrast pairs

Every pair below is checked and passes AA:
- #151E31 on #A0B0DA: 7.70
- #344C7B on white: 8.52; on #E2E7F4: 6.88; on #F5F6FA: 7.89
- white on #47629A: 6.03
- #262101 on #DDC518: 9.28
- dark: #EEF0F8 on #181C26: 14.97; #B0B6C6: 8.40; #959BAE: 6.15; #A0B0DA on #181C26: 7.88; on #283145: 6.02

Re-run `contrast.mjs` on anything you add.

## 2. Fonts (Baloo 2 and Lexend, self-hosted)

1. In a temporary folder outside the repo, run `npm pack @fontsource/baloo-2@5.3.0 @fontsource/lexend@5.3.0` and unpack both.
2. Copy these files into `public/fonts/`:
   - `baloo-2-latin-700-normal.woff2`
   - `baloo-2-latin-800-normal.woff2`
   - `lexend-latin-400-normal.woff2`
   - `lexend-latin-500-normal.woff2`
   - `lexend-latin-600-normal.woff2`
3. Copy each package's `LICENSE` as `public/fonts/OFL-baloo-2.txt` and `public/fonts/OFL-lexend.txt`.
4. Delete the three `red-hat-*.woff2` files and Red Hat's `OFL.txt`, and update `public/fonts/README.md`.
5. `reference-theme.css` lines 2–4: replace the three Red Hat `@font-face` rules with five rules (Baloo 2 700 and 800; Lexend 400, 500 and 600), each with `font-display: swap`.
6. `index.html` lines 25–28: delete the Google Fonts preconnect and stylesheet links.
7. Tokens:
   - `--font-sans` and `--font-text` become `"Lexend", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif`.
   - `--font-display` becomes `"Baloo 2", ` followed by the same fallbacks.
   - The places are `styles.css` lines 31–32 and 144–145, plus `landing.css`.
8. `--font-weight-extrabold` and `--font-weight-black` (`styles.css` about line 46) become 800.
9. **Money amounts.** Lexend has no tabular figures (`tnum`) and Baloo 2 has them, so every amount must render in Baloo 2 with tabular figures.
   - Do it in one place: the `Money` component's output, plus a rule in the unlayered tail of `styles.css`: `.tabular-nums { font-family: var(--font-display); }`.
   - Check that no layout breaks.

## 3. Icons (Hugeicons through the existing map)

`src/components/ui/app-icon.tsx`: keep the exported API (`AppIcon`, `hasIcon`, `MediaPlaceholder`) and every existing key.

- Replace the values with Hugeicons free icons, rendered with:

  ```
  import { HugeiconsIcon } from "@hugeicons/react";
  ...
  <HugeiconsIcon icon={…} size color strokeWidth className aria-hidden />
  ```

- The default `strokeWidth` is 1.5. The dock keeps 1.75.
- Replace the `LucideProps` type with the component's own props.

These mappings are required. Every name below exists in 4.3.5:

| Keys | Icon |
|---|---|
| home | `Home01Icon` |
| wallet, transaction | `Wallet01Icon` |
| transfer, plus a new key send | `SentIcon` |
| reports, chart | `ChartHistogramIcon` |
| more | `MoreHorizontalIcon` |
| bell | `Notification03Icon` |
| show | `ViewIcon` |
| hide | `ViewOffIcon` |
| save, piggy, piggybank, sprout, piggy-like keys, plus a new key tabung | `SproutIcon` |
| deposit, plus a new key ask | `MoneyAdd01Icon` |
| check, approve | `CheckmarkCircle02Icon` |
| chevron, forward | `ArrowRight01Icon` |
| back, arrowleft | `ArrowLeft01Icon` |
| close | `Cancel01Icon` |
| plus | `PlusSignIcon` |
| minus, withdraw, withdrawal | `MinusSignIcon` |
| settings | `Settings01Icon` |
| userplus | `UserAdd01Icon` |
| flame | `FireIcon` |
| loan, handshake, agreement | `Agreement01Icon` |
| lock | `SquareLock01Icon` |
| copy | `Copy01Icon` |
| incoming rows | `ArrowDownLeft01Icon` |

For the other keys, pick the closest free icon, then check that the name exists in `node_modules/@hugeicons/core-free-icons/dist/esm`.

**Hard rules:**
- No `PiggyBankIcon` or any pig, anywhere.
- No icon showing "$". This is a Ringgit app, so `MoneySavingJarIcon` and `MoneyBag02Icon` are out.
- Unknown names must still fall back visibly.

**Remove lucide:**
1. Replace the lucide imports in `src/components/AIInputWithLoading.tsx` and `src/routes/kid.invest.tsx`.
2. Run `npm uninstall lucide-react`.
3. `grep -rn lucide src` must return nothing.

**Tests:**
- Update `tests/unit/app-icon.test.ts`. Keep one check that every map value is defined and that "piggy" resolves to the sprout.
- Check `tests/penny-brand.test.tsx` and `tests/runtime/design-matrix.mjs` for old expectations.

**Contact sheet:** render every map key at 24px on one page and screenshot it for the report.

## 4. Shared components

### Button (`src/components/ui/button.tsx` and `button[data-variant]` in `reference-theme.css`)

- **primary and brand:**
  - background `var(--sun)`, text `var(--on-sun)`;
  - display font at weight 800, radius 18px;
  - `box-shadow: 0 5px 0 var(--sun-edge)`;
  - pressed: `translateY(3px)` with `box-shadow: 0 2px 0 var(--sun-edge)`;
  - reduced motion: no movement;
  - the disabled style stays as it is.
- **secondary:** surface background, 2px border `var(--blue-200)`, text `var(--action-text)`.
- **ghost, outline and danger:** keep their roles.
- Update the comment at the top of `button.tsx`; it says "tonal blue".

### Cards and panels

- `--paper-shadow: 0 4px 0 var(--edge)`, which in dark is the dark `--edge`.
- `--r-panel: 22px`.
- Remove the soft blue glows.

### Quick tiles (`.quick-btn`, `.quick-circle`, `.quick-label`)

- 62px rounded squares with radius 22px and a surface background.
- `box-shadow: 0 5px 0 var(--tile-edge)`.
- 28px icons in `var(--action-text)`.
- Labels in Lexend 600 at 13.5px.

### Bottom dock (`.shell-bottomnav` and `src/lib/navigation.ts`)

- **Active item:**
  - `var(--action-text)`;
  - a `var(--blue-100)` pill behind the icon;
  - the bold label, which already exists; keep it, because it is the colour-blind cue.
- **Centre pill:**
  - background `var(--sun)` with the icon in `var(--on-sun)`;
  - `box-shadow: 0 5px 0 var(--sun-edge), 0 0 0 5px var(--surface)`.
- In `navigation.ts`, change the centre labels from "Transfer" to "Send" for both kid and parent. The routes stay the same.

### Balance card (`src/components/banking/BalanceCard.tsx` and `.balance-hero`)

- Background `var(--brand-card)`; all text and icons `var(--on-brand-card)`.
- The amount is Baloo 2 800 at about 44px.
- Two decorative circles from pseudo-elements: white at 22% and at 12%.
- The eye toggle sits top right, with a 44px target.
- A slot for the yellow tag sits bottom right: `var(--sun)` and `var(--on-sun)`, Baloo 2 700 at 14px, with a 3px bottom edge in `var(--sun-edge)`.

## 5. Screens

### 5.1 Home header (`src/components/AppShell.tsx`)

- Delete the `.shell-greeting` block (about lines 338–343). Keep the avatar button that opens the account menu.
- For kids, add the existing `PennyButton` beside the bell. Parents keep only the bell.

### 5.2 Greetings and copy

- `kid-login.tsx` about line 302: "Hi … (@…)! You'll use this PIN for all future logins." becomes "Setting PIN for **name** (@username)". The identity stays, because it is how a wrong code is noticed.
- `kid-login.tsx` about line 59: delete the "Welcome back" toast.
- `src/lib/penny-insights.ts` about line 191: drop the "Hi ${kidName}! " opening.
- `LandingShowcase.tsx` line 13: remove "Hi, Aiman.".
- Search `src` for any other name greeting and remove it.
- No em or en dashes. Keep children's text short.

### 5.3 Child home (`src/routes/kid.index.tsx`)

Target: `preview-light.png`, left phone.

**Balance card**
- Label "My balance", then the total.
- One line under it: "RMx to spend", using the existing `summary.spending`.
- The hide toggle works exactly as now.
- **Yellow tag "+RMx this week":**
  - the sum of the wallet transactions from the last 7 days where `!isDebitTransaction(t.type, t.label)` (from `src/lib/finance.ts`);
  - rendered through `<Money>`, so masking applies;
  - hidden when the sum is 0.

**Shortcuts** (the `SHORTCUTS` array): Send → `/kid/transfer`, Tabung → `/kid/goals`, Ask → `/kid/wallet`, More → `/kid/more`. Update the `FeatureIcon` keys to match.

**Two tiles**
- **Streak:** a small capitalised label "Streak", the value `k.streak` ("1 day" or "N days"), and a yellow 48px badge with `FireIcon`. Not a link.
- **Top goal:** the unfinished Tabung goal with the highest percentage.
  - The small capitalised label is the goal's name.
  - The value is "RMsaved / target", with both amounts through `<Money>`.
  - A 64px ring: track `var(--blue-100)`, progress `var(--blue-600)` (in dark, `#283145` and `#A0B0DA`), with the percentage in the middle.
  - Links to `/kid/goals`.
  - With no unfinished goal, show a "Start a goal" tile with `SproutIcon`.

**Waiting list**: keep the pending-approvals and loans block above Recent, restyled.

**Recent**
- At most 3 rows (currently 4), with "See all" going to `/kid/history`.
- Empty state: a small `PennyMascot`, "Nothing here yet.", and a secondary button "Ask for pocket money" going to `/kid/wallet`.

**Remove** the `paper-guidance` section ("A little saved, every day").

### 5.4 Parent home (`src/routes/parent.index.tsx`)

Target: `preview-light.png`, right phone.

- **Family card:** the `.deposit-hero` becomes the brand card.
  - Label "Family total", then the amount.
  - One line: "N children".
  - The yellow tag "N to approve" appears only when there are pending approvals. It is not a link, because it is too small to tap.
- **Shortcuts:** Send → `/parent/transfer`, Approve → `/parent/approvals`, Reports → `/parent/reports`, Add child → the existing `openRecruit`.
- **"Needs you":** the existing approvals and rewards list, at most 3 rows plus "See all".
- **"Children":** the existing `CrewMemberCard`s in the new card style.

### 5.5 Access codes (`src/features/parent/components/CrewMemberCard.tsx`, about lines 291 and 331)

- The code is no longer shown until the parent taps a 44px "Show code" button under the child's name.
- Once shown, there is a copy button.
- The code hides again when the card collapses.
- Never log the code or put it in test output.

### 5.6 Charts (`kid.insights.tsx` `CAT_COLORS`, line 30, and `parent.reports.tsx`, lines 48–55)

- Read the `--chart-*` tokens instead of hex values, so the light and dark sets above apply. Put them in `style` (for example `style={{ fill: "var(--chart-1)" }}` or `background`), not in SVG presentation attributes, where `var()` does not resolve reliably.
- Every slice or bar must have its category name and amount as text next to it, or in a legend row; colour is never the only cue.
- Simulated colour distances for the light set (dE): normal 33.1, protan 20.7, deutan 17.9, tritan 16.1.
- For the dark set: normal 23.6, protan 16.1, deutan 17.0, tritan 17.2.

### 5.7 Everything else

Sweep every kid and parent route, the login screens and the landing page in light and dark. Fix leftover hardcoded colours, contrast failures and broken layouts. Do not change flows.

## 6. Verification

Report exact commands and results for each item.

- `npx tsc --noEmit` exits 0.
- `npx vitest run` passes; list every test you changed and why.
- `npm run build` passes.
- ESLint `react-hooks/rules-of-hooks` on touched components adds no new errors. Compare against the base, because the base has known prettier errors.
- The copy guard (`tests/unit/copy-guard.test.ts`) and the privacy guard pass. Never add a `privacy-ok` annotation just to pass.

**Screenshots** (Playwright, demo bypass, all external requests blocked):
- Every kid and parent route, at 360, 390, 430 and 1440 pixels, in light and dark.
- Kid home and parent home again at 200% text and with reduced motion.

**Fidelity:** kid home and parent home side by side with `preview-light.png` and `preview-dark.png`.

**Contrast:** run `node contrast.mjs "label fg bg"` for every text and icon pair you introduce.

**Colour blindness:** run `python cvd-sim.py <light.png> <dark.png> <out.png>` on kid home and parent home. Note that its crop box assumes the preview's 2x layout, so adjust the crop for app screenshots.

**AI-look scanner:** `node C:/Users/ASUS/.agents/skill-library/avoid-ai-design/scripts/detect.mjs` on the touched files.

**Bundle:** compare the sizes of the `dist/assets` files with the baseline. If the main JavaScript grows by more than 40 kB gzip, stop and report, because the icons are not tree-shaking.

**Pig check:** `grep -rniE "piggybank|PiggyBank|🐷|🐖|🐽" src public` must return nothing except the `piggy` and `piggybank` alias keys.

## 7. Stops and commits

- **STOP A** after sections 1 to 4: commit `feat(design): periwinkle tokens, Baloo 2 and Lexend, Hugeicons` on `feat/redesign-periwinkle` and report.
- **STOP B** after section 5: commit and report.
- **Final:** rewrite `DESIGN.md` for the new system, finish section 6, commit and report.
- Never push, deploy, merge into the live branch, or run any Supabase command. Every release step needs the owner's separate approval.
