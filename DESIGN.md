# Centsibility Design System

> The design system for Centsibility, a Shariah-compliant savings app for children and their parents.
>
> **Visual reference.** The mobile look follows the structure of the AEON Bank Malaysia app: a pale neutral canvas, flat white cards, one strong brand colour for actions, a four-column icon grid and a bottom dock with one wide centre pill. Those relationships were **measured** from screenshots and are recorded in [`docs/design/aeon-bank-mobile-dna/dna.json`](docs/design/aeon-bank-mobile-dna/dna.json) (tests T01–T12). Where this document gives a number, it is either a live token in `src/styles.css` or a measured DNA value; anything inferred is marked **[INFERRED]**.
>
> **Take the structure, not the identity.** Centsibility keeps its own palette, name, mascot (Penny) and copy. Never reuse AEON marks, product names (for example "Sensei", "Personal Financing-i", "Savings Pot"), mascots, partner logos or promotional copy.

## 1. Identity

Centsibility is **a friendly money app that is serious about the numbers**. Playfulness (Penny, stardust, missions) lives around the money, never on top of it.

- Pale neutral canvas; white cards carry the content.
- Cobalt marks the primary action, the selected state and the main balance. Aqua marks saving and growth. Amber marks rewards; Coral marks Penny and kid-only moments.
- Rounded, geometric type and shapes.
- One decorative exception: the assistant (Penny) may use a soft glow. Everything else is flat.

## 2. Principles

1. **Money first.** Balance, amounts and dates are the most legible things on every screen.
2. **Colour has meaning.** Cobalt = banking and primary actions. Aqua = saving, giving and growth. Amber = rewards and achievement. Coral = Penny and playful, kid-only moments. Red is reserved for errors and negative states, never decoration.
3. **Foreground follows surface.** Text on a solid, saturated fill (the balance card, dark navy surfaces, the Zakat header) is pure white. Text on a pale tint or a light card is ink. Never tinted-white text.
4. **Subtract before adding.** A home screen shows the balance, actions, one promotion and a short set of insights before anything else.
5. **Plain words for kids.** No borrowed banking jargon where a child-friendly phrase exists ("Loan balance", not "Total Outstanding Balance").

## 3. Colour

### 3.1 Brand palette (fixed)

| Token | Hex | Role |
|---|---|---|
| `--primary` (Cobalt) | `#3563E9` | Banking: primary fills, active nav, main balance card. White text on it is 5.1:1. |
| `--primary-hover` (Deep Cobalt) | `#2448B8` | Pressed states, dark fills that need white text (7.8:1). Doubles as `--primary-text`. |
| `--primary-soft` (Ice Blue) | `#DDEAFF` | Selected states, chips, the generic tinted card surface (`--surface-pink`). |
| `--secondary` (Aqua) | `#27C7B8` | Saving, giving, growth. Fills and icons only — `#0D8478` (`--secondary-text`) for text. |
| `--secondary-soft` (Pale Aqua) | `#DDF8F4` | Savings/growth card backgrounds (Growth Pot, the Sadaqah promo). |
| `--accent-amber` | `#FFC857` | Rewards, achievements, streaks. Fills and icons only — `#A6650A` (`--accent-amber-text`) for text. |
| `--accent-coral` | `#FF785A` | Penny and kid-only moments. Fills and icons only — `#C94420` (`--accent-coral-text`) for text. |

Every accent hue (Aqua, Amber, Coral) is too light to pass AA as small text or a white-on-fill button by itself (all under 2.6:1) — use the paired `-text` token, or the surface's own darker fill (e.g. `--brand-amber-deep` for the Zakat header), whenever the colour carries text.

### 3.2 Neutrals and roles

| Token | Value | Role |
|---|---|---|
| `--canvas` | `#F6F9FF` | Cool White: app background behind every card. |
| `--surface` | `#FFFFFF` | Cards, dock, sheets. |
| `--ink` | `#17233C` | Ink Navy: headings and amounts. |
| `--text-primary` | `#29344A` | Body text. |
| `--text-secondary` | `#586475` | Slate: labels, descriptions, inactive nav. Passes AA on every card tint, including Ice Blue. |
| `--text-muted` | `#657282` | Metadata and captions. Verified on white/canvas only — text sitting on a tinted card uses `--text-secondary` instead (see `kid.invest.tsx`'s risk-tier "rate" label). |
| `--success` | `#20A779` fill / `#187D5A` text | Money in. |
| `--error` | `#E5484D` | Fills, icons, borders (no text, 3.91:1 vs white). |
| `--error-strong` | `#C23D41` | Destructive fills under white text: 5.2:1. |
| `--error-strong-hover` | `#A33236` | Hover/pressed destructive fills under white text: 6.8:1. |
| `--error-text` | `var(--error-strong)` (`#C23D41`) | Text: 5.2:1 against white. |
| `--warning` | `#E9A23B` | Status warnings only (banners, borders) — not the same colour as the Amber accent. |
| `#A36808` | deep amber | Zakat header only. White text 4.6:1 (the flat Amber accent fails at 1.5:1). |

Rule: Flat `--error` only for icons, borders and dots; text uses `--error-text`; white text only on `--error-strong`.

Green means money in and red means money out. Do not use either as a decorative or chart-category colour.

### 3.3 Distribution

Roughly 70% neutral, 20% Cobalt, 10% the Aqua/Amber/Coral accents combined. Utility screens are quieter; the deposit screen is the documented colour-heavy exception. A new module on home must remove colour somewhere else.

### 3.4 Contrast is measured, not assumed

The reference app is not an accessibility specification: its white-on-magenta balance text is 3.75:1 and its income green is 2.62:1. Every text colour here is chosen to pass WCAG AA on the surface it sits on. Re-run the audit (section 16) after any colour change.

## 4. Typography

- **Family:** Outfit (Google Fonts), a rounded geometric sans chosen as the closest free match to the reference. Fallback `system-ui`. The reference typeface itself is unknown.
- **Weights:** 400, 500, 600, 700 (800 only for the largest numbers).
- **Section labels:** uppercase, 14px, 700, `letter-spacing: 0.15em` (`.section-tag`, `SectionTitle`). Write them in sentence case in code; CSS uppercases them.
- **Quick-action labels:** 14px, 500, ink. Never below 11px anywhere, including 320px phones.
- **Balance:** 28–30px bold. Amount-to-label ratio on home is about 1.7 (DNA T07: 1.5–1.8).
- Tabular numerals on amounts.

## 5. Layout and spacing

- **Side inset:** `--page-pad: clamp(20px, 6.4vw, 28px)`, 6.4% of width (DNA T01: 6–7%). Principal panels span about 87% of the width (T02).
- **Base unit:** 4px; primary spacing on 8px steps. Section gap about 28px above a section label.
- **Single column** on phones. Home order: header, greeting, balance card, 4 × 2 quick actions, one promotion, insights, missions, spending summary, then everything else.

## 6. Shape

- Cards, balance card, promos, product cards: **16px** radius (4.1% of a 390px screen; DNA T03: 4–5%).
- Pills: full radius. Sheets: 20–24px top corners.
- Quick-action circles: 40–48px (about 11% of width, DNA T10).

## 7. Surfaces and elevation

- Flat. Cards separate from the canvas by fill, not shadow. No shadow on cards, promos or product cards.
- **Sheet over header:** coloured page headers (`.deposit-hero`) end in a canvas sheet with rounded top corners that rises over the colour.
- **The one glow:** the Penny pill in the home header and the assistant screens (insights hero, chat) use a soft pink and cyan wash. Nothing else glows.
- Recap cards: dark navy gradient with a bright Cobalt-to-Aqua gradient rim (`.insights-recap`).

## 8. Navigation

### 8.1 Bottom dock (kid app)

Five slots: **Home, Deposit, Save, Loans, Card**. `Save` is the single wide filled Cobalt pill in the centre (about 21% of width × 52px, DNA T04/T05). It stays filled whatever tab is active. Other destinations are outline icons with labels; the active one turns Cobalt. The dock is white with 18px top corners and no border. The parent app keeps four slots and no pill.

### 8.2 Top bar

- **Kid home:** avatar initial (left), the Penny assistant pill (centre), parent switch and sign out (right).
- **Detail screens:** back button and title only. No extra toolbar icons.
- The top bar sits on the canvas colour, with no divider.

## 9. Components

- **Balance card:** Cobalt, white text, eye toggle, round forward button, secondary balance and Hibah rate.
- **Quick actions:** 4 × 2 grid of icon circles, each on a pale tint of its accent colour with a matching text-safe icon (see §3.1 and the "Colour has meaning" mapping table). Transfer, Secure and Loans are Cobalt; Goals and Sadaqah are Aqua; Zakat and Rewards are Amber; Penny is Coral. 14px labels, at most two lines.
- **Promotion:** one tinted panel, headline left two thirds, art right third, one pill button. No pagination dots unless there is a real carousel.
- **Product cards (deposit):** mostly pale surfaces with ink text and an accent badge — Main Wallet is Cobalt-tinted, Growth Pot is Aqua-tinted, Qard Hasan is neutral grey. Only the balance card and dark navy surfaces use white text.
- **Segment tabs:** full-width underline in Cobalt, selected label in `--primary-text`.
- **Transaction rows:** title, `DD Mon YYYY` date and type, amount right-aligned. Income `+RM25.00` in success green, outflow `−RM5.00` in ink.
- **PIN entry:** six rounded slots, 3 × 4 keypad, outline close and help icons, a text link to the password route, a pale wash background. No biometric key: browsers can't do Face ID.
- **Chat (Penny):** glow background, white prompt chips, 16px feedback icons in 44px buttons.
- **Toasts:** white, 16px radius, soft shadow, positioned above the dock.
- **Skeletons:** neutral grey (`#E8E8EB`), never brand pink.

## 10. Illustration and Penny

Penny is Centsibility's money buddy. Use Penny for the assistant, insights, missions and empty states, and keep Penny away from balances. The current mark is a rocket glyph; a small original illustration family (saving, giving, learning) is still to be drawn. Never trace or imitate another brand's mascot.

## 11. Motion [INFERRED]

The reference screenshots cannot show motion, so these are Centsibility's own choices: `--motion-fast` 140ms, `--motion-standard` 220ms, `--motion-emphasis` 320ms, easing `cubic-bezier(0.2, 0.8, 0.2, 1)`. Pressed buttons scale to 0.98. Respect `prefers-reduced-motion`.

## 12. Interaction states

Every interactive element defines default, hover, pressed, focused and disabled. Focus uses `--focus-ring` (Cobalt, 45% alpha). Disabled content stays readable: locked reward tiles keep full opacity and show a lock icon instead of fading.

## 13. Forms

Visible labels, 48–56px inputs, 16px minimum input text (prevents iOS zoom), numeric keypads for money, errors paired with an icon and a message.

## 14. Data visualisation

- Rings are thin: about 4% of the diameter (stroke 4 on a 100-unit ring), with the total in the centre.
- Category colours: blue `#3B5BDB`, Cobalt, amber `#F5A623`, teal `#0F8FA3`, violet `#6E5FB8`. Never green or red for categories.
- Area charts use a light fill (25% opacity) so a flat week does not render as a solid block.

## 15. Money, dates and voice

- **Money:** always `formatRM()` from `src/lib/format.ts`: `RM1,536.29`, `−RM12.00`, `+RM25.00`.
- **Dates:** always `formatDate()`: `05 Sep 2026`. Never print raw ISO timestamps or locale-dependent `toLocaleDateString()`.
- **Voice:** friendly, direct, Malaysian, and short. Actions are one to three words. Titles in sentence case. No emoji in buttons.

## 16. Verification

The design is checked in the browser, not by eye alone. Run `node docs/design/aeon-comparison/gaps-tools/audit.mjs` against a dev server to measure WCAG contrast per text node, DNA geometry (margin, promo width, radius, grid, circle size, type ratio), 320px text floors and the 1440px phone frame. Unit tests cover the money and date formatters (`tests/unit/format.test.ts`).

## 17. Responsive behaviour

- Phones: full width, single column.
- 700px and wider: the app renders inside a centred 480px phone frame on a grey page, and the dock is centred with it. This frame rule must come **after** the base shell and dock rules in `styles.css`, or the cascade undoes it.
- The marketing site (`/`) has its own layout and does not use the phone frame.

## 18. Cascade rules for contributors

- Element defaults (`button`, `p`, `strong`, headings, inputs, `img`) live in `@layer base`, and `.ui-card` lives in `@layer components`, so Tailwind utilities can override them. Unlayered element rules previously beat every utility and caused invisible text.
- A bare `<button>` is neutral (transparent, no padding). Use `<Button>` or a component class for a filled button.
- Colour text with `--primary-text`, fill with `--primary`.

## 19. Do and don't

**Do** keep backgrounds on the canvas, keep cards flat and white, give money the strongest hierarchy, keep one filled pill in the dock, and test contrast on the real surface.

**Don't** add pagination dots without a carousel, fade locked or disabled content until it can't be read, put white text on a pale accent tint, use green or red decoratively, use the raw Aqua/Amber/Coral hue as text, add toolbar icons to detail screens, or copy another bank's names, marks or promotions.

## 20. Implementation tokens

The source of truth is `:root` in `src/styles.css`. Key values:

```css
:root {
  --brand-cobalt: #3563E9;
  --brand-cobalt-deep: #2448B8;
  --brand-cobalt-light: #DDEAFF;
  --brand-aqua: #27C7B8;
  --brand-aqua-light: #DDF8F4;
  --brand-amber: #FFC857;
  --brand-amber-deep: #A36808;
  --brand-amber-light: #FFF3D6;
  --brand-coral: #FF785A;
  --brand-coral-light: #FFF0EC;

  --primary: var(--brand-cobalt);
  --primary-hover: var(--brand-cobalt-deep);
  --primary-active: #1D3A96;
  --primary-text: var(--brand-cobalt-deep);
  --primary-soft: var(--brand-cobalt-light);

  --secondary: var(--brand-aqua);
  --secondary-text: #0D8478;
  --accent-amber-text: #A6650A;
  --accent-coral-text: #C94420;

  --canvas: #F6F9FF;
  --surface: #FFFFFF;
  --ink: #17233C;
  --text-primary: #29344A;
  --text-secondary: #586475;
  --text-muted: #657282;
  --border: #E6EAF2;

  --success: #20A779;
  --success-text: #187D5A;
  --error: #E5484D;
  --error-strong: #C23D41;
  --error-strong-hover: #A33236;
  --error-text: var(--error-strong);
  /* Flat --error only for icons, borders and dots; text uses --error-text; white text only on --error-strong. */

  --radius-md: 16px;
  --page-pad: clamp(20px, 6.4vw, 28px);
  --font-sans: "Outfit", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --focus-ring: 0 0 0 3px rgba(53, 99, 233, 0.45);
}
```

## 21. Evidence and confidence

- **Measured from the reference screenshots (high confidence):** canvas colour and pixel distribution, side inset, panel widths, corner radius, grid counts, icon-circle size, dock proportions, type-size ratios. See `dna.json` and `analysis.md`.
- **Measured in this app:** every contrast ratio quoted here, via the audit in section 16.
- **Inferred or chosen:** typeface (Outfit), motion timings, category colours, the Save centre action.
- **Unknown from screenshots:** the reference typeface, motion, pressed and error states, and exact logical point sizes.

## 22. Mobile Implementation Requirements

### 22.1 Breakpoint Strategy
- Mobile-first base styling (`< 768px`) defaults to a single-column layout.
- Tablet breakpoint is `md: 768px` (two-column layouts, expanded cards).
- Desktop breakpoint is `lg: 1024px` (constrained maximum width, intentional desktop layout, never stretched mobile).

### 22.2 Safe Area Insets
- Every full-bleed top or bottom surface (including landing navigation, public headers, sticky top bars, fixed bottom navigation, bottom sheets, and full-screen dialogs) must include CSS safe-area padding:
  - Top: `padding-top: max(var(--header-pad, 16px), env(safe-area-inset-top))`
  - Bottom: `padding-bottom: max(var(--nav-pad, 16px), env(safe-area-inset-bottom))`
  - Left/Right: `env(safe-area-inset-left)` and `env(safe-area-inset-right)` where content bleeds to the screen edges.

### 22.3 Virtual Keyboard & Viewport Height
- Use dynamic viewport units (`dvh`) rather than `vh` for full-height modals, sheets, and overlay views to avoid layout shifts when the virtual keyboard appears.
- Ensure active inputs in forms and bottom sheets remain scrolled into view above the virtual keyboard.
- Modals and sheets must enforce `max-height: calc(100dvh - 32px)` or `max-height: 90dvh` with internal overflow scrolling.

### 22.4 16px Minimum Input Font Rule
- All editable text controls (`<input>`, `<select>`, `<textarea>`) on mobile viewports must use a font-size of at least 16px (1rem) to prevent automatic iOS Safari viewport zoom upon focus.
- Minimum control height for form inputs must be 48px (recommended 48–56px).

### 22.5 Target Size & Exceptions Policy
- All interactive controls (buttons, navigation tabs, icon triggers, form toggles) must meet a minimum hit area of 44×44 CSS pixels.
- When an icon or visual element is smaller than 44px (e.g. 24px or 32px), extend the clickable target using padding, pseudo-elements (`::after`), or an enclosing container of at least 44×44px.
- Exceptions: Inline text links within running paragraphs are exempt from the 44×44px bounding box, but must maintain adequate line spacing and distinct visual affordance.
