# Centsibility design system

The single source of truth is `src/styles.css` (tokens at the top, components below). This file explains the
decisions; if the two disagree, the stylesheet wins and this file needs fixing.

Reference feel: AEON Bank Malaysia's mobile app (measured in `docs/design/aeon-bank-mobile-dna/dna.json`, kept
private). We match its *feel* (a neutral field with one bright action colour, flat white panels, outline icons in
white circles, a five-slot dock with one wide pill), never its brand, logo, mascot or assets.

The user also identified [AEON Bank's website](https://www.aeonbank.com.my/) as the initial reference for the whole app on 8 October 2026. Public pages follow its spacious, product-led composition: alternating copy and large product examples, clear pill actions, and expandable supporting details. Authenticated screens retain the mobile reference's practical density. Centsibility keeps its own cobalt identity, typography, Penny artwork, and imagery without humans.

## 1. Principles

1. **One loud thing per screen.** The blue balance card (or blue header) is the only saturated block. Everything
   else is white on grey.
2. **Colour means something.** Blue is action, selection and the balance. Green is money in. Red is money out
   that needs attention, errors and destructive actions. Amber is a warning. Nothing is coloured for decoration.
3. **Hierarchy through size and order, not boxes.** Section eyebrows, one big number, then lists. No grids of
   equally weighted cards.
4. **Flat.** Panels separate from the canvas by colour, not by shadow. Shadows exist only on things that float.
5. **Same words everywhere.** A dock label, the page title it opens and any link to it use the same word.

## 2. Colour

| Token | Value | Use | Contrast |
|---|---|---|---|
| `--canvas` | #F2F4F7 | App background | |
| `--surface` | #FFFFFF | Panels, sheets, dock | |
| `--surface-sunken` | #EAECF0 | Segmented-control track, neutral icon circles | |
| `--line` | #E4E7EC | Dividers, hairlines | |
| `--line-strong` | #868F9F | Input and outline-button borders | 3.2:1 on white |
| `--ink` | #0E1726 | Headings, amounts | 18:1 |
| `--text` | #1D2939 | Body | 14.7:1 |
| `--text-2` | #475467 | Secondary text, eyebrows | 7.7:1 |
| `--text-3` | #5B6575 | Captions, inactive dock items | 5.9:1 white, 5.3:1 canvas |
| `--action` | #1F4FD1 | Buttons, active states, balance card | white on it 6.8:1 |
| `--action-pressed` | #173CA6 | Pressed, brand-coloured text | 9.4:1 |
| `--action-tint` | #EEF3FE | Selected and tonal surfaces | |
| `--pos` / `--pos-bg` | #0E7A4E / #E6F4EC | Money in, success | 5.4:1 / 4.7:1 |
| `--neg` / `--neg-bg` | #C4302B / #FCEBEA | Errors, destructive, unread badges | 5.5:1 / 4.8:1 |
| `--warn` / `--warn-bg` | #A15C07 / #FDF1DE | Warnings, overdue | 5.2:1 / 4.6:1 |
| `--chart-1..6` | blue, teal, amber, violet, slate, rose | Chart categories only | |

Older token names (`--primary`, `--surface-pink`, `--brand-aqua`, `--accent-coral`...) are kept as aliases that
resolve onto these roles, so the Cobalt/Aqua/Amber/Coral accents of the previous attempt collapse into the
one-blue system. Do not add new uses of the aliases.

## 3. Type

Red Hat Display (headings, amounts, keypad digits) and Red Hat Text (everything else). Both have true tabular
figures, which money needs; Outfit, Inter and Poppins are not used. Four weights: 400, 500, 600, 700.

| Role | Size / line | Weight | Notes |
|---|---|---|---|
| Amount | 32 / 38 | 700 | Display, -0.02em, tabular |
| Page title | 22 / 28 | 700 | Display |
| Title | 18 / 24 | 700 | Card and sheet titles |
| Body | 16 / 24 | 400 | Inputs are 16px so iOS does not zoom |
| Label | 14 / 20 | 500 to 600 | Buttons, row titles |
| Caption | 12 / 16 | 400 to 600 | Dates, helper text |
| Eyebrow | 12, caps, +0.08em | 700 | Section labels only (AEON pattern) |

Tailwind's `text-xl` to `text-4xl` are remapped onto this scale and `font-extrabold` renders as 700, so older
markup lands on it. Nothing is smaller than 11px.

## 4. Space, radius, elevation

- **Space:** 4px grid. Page inset `clamp(20px, 6.4vw, 24px)` (AEON's 6.4%). 28px between sections, 12px inside.
- **Radius by role:** 12 tiles, inputs and inner blocks; 16 panels and lists; 20 the balance card; 24 sheets and
  dialogs; pills for buttons, chips and segmented controls. Tailwind's `rounded-*` scale is remapped to match.
- **Elevation:** none on panels. `shadow-2xs` to `shadow-md` are switched off on purpose. `--shadow-lg/xl/2xl`
  are for menus, toasts, dialogs and sheets. The sticky dock gets a hairline, not a shadow.
- **Signature:** an eight-point star (khatam) traced in white at 13% opacity, cropped on the right edge of the
  balance card and blue headers. Once per screen.

## 5. Components and states

- **Button** (pill, 44px minimum): `primary` filled blue, one per view; `secondary` tonal blue; `outline` white with
  a strong border; `ghost` blue text; `danger` red. Pressed darkens, disabled is 45% opacity, focus is a 2px blue
  outline offset by 2px.
- **Panel** (`Card`): flat white. `soft` is the pale blue notice panel. Panels inside white containers get a
  hairline.
- **List** (`.list-panel` + `.list-row`): one white panel, rows divided by hairlines, 40px icon circle, title,
  caption, value on the right. Used for updates, approvals previews, activity, settings.
- **Badge:** never solid; tinted background with matching text (`brand`, `success`, `warning`, `error`).
- **Segmented control** (`.tab-pills-container`): grey track, the selected segment turns white with blue text.
  **Underline tabs** (`.segment-tabs`) switch lists inside one page.
- **Chips** (`.kid-chip`): white with a hairline; selected is tint, blue border, blue text.
- **Inputs:** 48px, 12px radius, strong border, blue border plus a soft ring on focus, red border plus message on
  error, grey fill when disabled.
- **Keypads:** borderless digits, Display font, grey on hover, blue tint on press.
- **Toasts:** white, 16px radius, overlay shadow, above the dock.

## 6. Navigation model

- **Root destinations** sit in the dock and have a page title, no back arrow.
  Kid: Home, Wallet, Tabung (centre pill), Loans, Card. Parent: Home, Approvals, Transfer (centre pill), Insights,
  Settings.
- **Detail screens** have a back arrow that goes one level up (Quest to Missions, Statements to Insights, the rest
  to Home) and no dock, so flows and keypads get the whole screen. The parent's Transfer pill opens a focused flow
  the same way.
- **Home header:** avatar (opens the account menu: profile or settings, switch view, sign out), Ask Penny in the
  centre (the only element with a halo), notifications on the right. The parent bell opens Approvals > Activity.
- Full-page Penny chat and PIN screens have their own header and no dock.
- The map lives in `src/lib/navigation.ts` and is unit tested.

## 7. Voice

Sentence case. Actions are one to three words. No arrows or emoji welded to buttons, no em dashes, no space-theme
words. Money is `RM12.50`; hidden money is `RM*****` and says "Unlock to view".

## 8. Checks before shipping UI

### Landing page composition

The landing page uses the same cobalt (#1F4FD1), white, cool grey, Red Hat Display, and Red Hat Text as the app. A single amber (#EFBC56) accent identifies the bicycle savings goal. A custom generated photograph of a bicycle in a park forms the hero background, with no humans and a neutral white scrim behind the copy. The optimized WebP asset is stored locally at `public/images/bicycle-park.webp`. Styles are scoped to `.landing-page` in `src/features/landing/landing.css`; dashboard tokens and logic remain unchanged.

The opening pairs oversized, left-aligned type with a bicycle tabung example. Features alternate concise copy and large illustrative product states for savings, family loans, and giving. Native disclosures offer supporting explanations. Learning is a compact panel with Penny artwork, the parent/child views share a blue section, and the Islamic finance principles form a definition list. The hero has one coordinated entrance: the background settles, copy and actions enter, the goal appears, and the savings bar fills. Buttons lift slightly on hover and settle on press. All motion disables under reduced motion; there are no looping animations or repeated section reveals. Keep gradients limited to the neutral readability scrim, and avoid decorative badges or certification claims. Illustrative balances are labeled. The closing CTA uses existing sign-in destinations; the previous local-only signup form was removed because it did not store an email or send an invitation.

1. `npx tsc --noEmit`, the ESLint gate, `npx vitest run`, `npm run build`.
2. `node <avoid-ai-design>/scripts/detect.mjs src`: no P0. Deliberate exceptions carry an
   `avoid-ai-design-ignore` comment with the reason.
3. A contrast pass on real screens (every text pair 4.5:1, large text 3:1) and the 11px floor.
4. Look at the screen at 390px wide. A clean scan is necessary, not sufficient.
