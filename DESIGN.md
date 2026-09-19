# AEON Bank Malaysia Interface Design System

> Reverse-engineered design specification based on publicly visible AEON Bank Malaysia web/app interfaces, current App Store/Google Play presentation, official website imagery, and publicly documented AEON Bank design work.
>
> **Important:** AEON Bank's internal production design tokens are not publicly published. Exact font files, spacing tokens, animation timings, component source code, and private Figma specifications therefore cannot be claimed as scraped facts. Where a value is reconstructed from visual evidence, it is marked **[INFERRED]** and should be treated as an implementation target rather than an official token.

## 1. Atmosphere & Identity

AEON Bank's interface is **friendly financial technology rather than traditional banking software**.

The visual identity combines:

- a highly recognizable vivid AEON pink/magenta
- very light, almost white surfaces
- rounded cards and controls
- playful illustrations
- soft pastel secondary colors
- generous whitespace
- concise, conversational copy
- black or very dark text for hierarchy
- financial information presented with strong visual clarity
- cute character-driven moments, especially Neko
- a strong preference for approachable rather than institutional UI

The central feeling is:

> **Banking should feel easy, safe, optimistic and human.**

Do not turn the interface into a generic fintech dashboard. Avoid excessive dark navy, glassmorphism, hard rectangular panels, dense tables, excessive gradients, or corporate enterprise styling.

AEON's strongest visual signature is the contrast between **clean white UI and energetic pink financial actions**, supported by soft illustrations and occasional pastel scenes.

The current public app listing also describes the product as Malaysia's first Islamic digital bank and the interface continues to emphasize convenience, security, savings, rewards and AI assistance.

## 2. Visual Principles

### 2.1 Friendly first

Every important flow should feel approachable.

Prefer:

- plain-language labels
- short instructions
- familiar icons
- rounded containers
- visual confirmation
- friendly illustrations
- obvious primary actions

Avoid:

- jargon
- overly formal copy
- dense financial terminology
- unnecessary confirmation steps
- visually intimidating error states

### 2.2 Financial information must remain serious

Playfulness belongs around the financial information, not instead of it.

Balances, transaction amounts, dates, rates and account status should remain highly legible and visually stable.

Use stronger typographic hierarchy for:

1. account balance
2. transaction amount
3. primary action
4. account/product title
5. supporting metadata

### 2.3 Pink is an action and identity color

Pink should immediately communicate AEON identity and important interaction.

Use it for:

- primary CTA buttons
- active navigation
- selected states
- key account cards
- important highlights
- reward indicators
- progress indicators
- important interactive icons
- promotional emphasis

Do not flood every surface with pink. The white-to-pink contrast is part of the hierarchy.

### 2.4 Illustration is functional

Illustrations are not merely decoration.

Use illustrations to:

- explain financial concepts
- make savings goals recognizable
- soften onboarding
- communicate success
- make AI assistance approachable
- turn empty states into useful moments
- distinguish promotional sections

Illustration style should remain clean, cute, colorful and slightly whimsical.

## 3. Color System

### 3.1 Brand Palette (Source of Truth)

The brand palette consists of five immutable hex values:

| Token | Hex | Name | WCAG on White | Role & Rules |
|---|---|---|---|---|
| `--brand-mint` | `#F3FFE1` | Frosted Mint | 1.04:1 | Page or section tint. Dark neutral text on top. |
| `--brand-raspberry` | `#DD2D4A` | Raspberry | 4.62:1 | Primary actions, links, active states, focus ring. White text on Raspberry is 4.62:1. Hover/pressed states go darker (#C5223D / #AA1B32), never lighter. On Mint, use only for large text (24px+, or 18.66px+ bold) or non-text UI (3:1). |
| `--brand-bubblegum` | `#F26A8D` | Bubblegum Pink | 2.91:1 | Never text, never a white-text button background, never focus ring, never only state indicator, never active-nav label. Allowed: fills, illustrations, badges with dark neutral text on top. |
| `--brand-mist` | `#F49CBB` | Pink Mist | 2.03:1 | Decoration and tinted surfaces only. Dark neutral text on top. |
| `--brand-cyan` | `#CBEEF3` | Light Cyan | 1.23:1 | Decoration and tinted surfaces only. Dark neutral text on top. |

### 3.2 Neutrals & Semantic Tokens

Neutral grays are darkened to pass 4.5:1 on every surface they sit on, including Frosted Mint:

| Token | Value | Role |
|---|---|---|
| `--ink` | `#111111` | Main headings and critical information (18.9:1 on white, 18.2:1 on mint) |
| `--text` | `#252525` | Body text (15.3:1 on white, 14.8:1 on mint) |
| `--text-secondary` | `#525252` | Supporting text (7.3:1 on white, 7.0:1 on mint) |
| `--text-muted` | `#646464` | Metadata, captions, disabled text (5.7:1 on white, 5.5:1 on mint) |
| `--surface` | `#FFFFFF` | Primary surface |
| `--surface-soft` | `#FAFAFA` | Secondary surface |
| `--surface-pink` | `#FFF7FB` | Branded background |
| `--border` | `#E5E7EB` | Default divider/border |
| `--success` | `#15803D` | Successful transactions/profit (dark green for AA contrast) |
| `--success-soft` | `#DCFCE7` | Success backgrounds |
| `--warning` | `#92400E` | Warnings (dark amber for AA contrast) |
| `--warning-soft` | `#FEF3C7` | Warning backgrounds |
| `--error` | `#B91C1C` | Errors/destructive states (dark red for AA contrast) |
| `--error-soft` | `#FEE2E2` | Error backgrounds |
| `--navy-illustration` | `#161A50` | Illustration/decorative dark blue |
| `--lavender` | `var(--brand-bubblegum)` | Savings/goal illustrations |
| `--peach` | `var(--brand-bubblegum)` | Savings/education illustration accents |
| `--pastel-pink` | `var(--brand-mist)` | Savings goal surfaces |
| `--pastel-purple` | `var(--brand-mist)` | Savings goal surfaces |

**[INFERRED]** Values other than the brand palette are implementation approximations intended to reproduce the visual language. Validate against current production screenshots before treating them as exact tokens.

No violet, orange, or dark navy are used as brand colors. Semantic colors (error, success, warning) are not in the brand palette, must be visually distinct from Raspberry, and must never rely on color alone (icon plus text).

**Dark-Surface Warning:** Never use dark navy or ink as a dominant page background. On dark surfaces (e.g. `--ink` cards or banners), ensure high-contrast text (pure white `#FFFFFF` achieves 16.1:1 on ink, passing WCAG AAA). Do not use low-contrast text on dark surfaces.

### 3.3 Color Hierarchy & Distribution

Use this approximate distribution:

- 65-75% white / near-white
- 10-20% Frosted Mint, Pink Mist, and Light Cyan tinted surfaces (with dark neutral text)
- 5-10% Raspberry primary actions and active states
- Dark neutral text for all content
- Semantic colors with accompanying icons for alerts and statuses

The interface should never look like a page covered in pink. Hover and pressed states for interactive Raspberry elements go darker, never lighter.

## 4. Typography

### 4.1 Personality

Typography is rounded, friendly and highly legible.

The visible product style uses:

- large bold/semibold headings
- compact navigation labels
- regular body text
- large numeric values
- short supporting copy

**[INFERRED]** The exact production font cannot be reliably established from public screenshots alone. Use a rounded modern sans-serif with excellent mobile rendering.

Preferred implementation stack:

```css
font-family:
  "Inter",
  "Nunito Sans",
  system-ui,
  -apple-system,
  BlinkMacSystemFont,
  "Segoe UI",
  sans-serif;
```

If the project has access to the actual AEON Bank brand font, use it instead.

### 4.2 Hierarchy

| Token | Size | Weight | Line height | Usage |
|---|---:|---:|---:|---|
| `display` | 36-44px | 700 | 1.05 | Hero statements |
| `h1` | 30-36px | 700 | 1.1 | Page title |
| `h2` | 24-30px | 700 | 1.15 | Section title |
| `h3` | 20-24px | 700 | 1.2 | Card/product title |
| `body-lg` | 17-18px | 400 | 1.45 | Important descriptions |
| `body` | 15-16px | 400 | 1.45 | Normal copy |
| `label` | 13-14px | 600 | 1.25 | Controls |
| `caption` | 11-13px | 400 | 1.3 | Metadata |
| `balance` | 28-40px | 700 | 1.05 | Account balance |
| `amount` | 18-24px | 700 | 1.1 | Transaction amount |

For financial numbers:

- use tabular numerals where available
- keep currency and amount visually grouped
- never reduce contrast for important monetary values
- align transaction amounts consistently

## 5. Layout & Spacing

### 5.1 Base unit

**[INFERRED]** Use a 4px base grid.

```text
4   8   12   16   20   24   32   40   48   64   80
```

Primary spacing should usually fall on 8px multiples.

### 5.2 Mobile page padding

Recommended:

```text
small mobile: 16px
normal mobile: 20px
large mobile: 24px
tablet: 24-32px
desktop: 32-64px
```

### 5.3 Section rhythm

Use:

- 8-12px inside compact controls
- 16px between related elements
- 24px between component groups
- 32px between sections
- 48-64px between major sections

Whitespace is a major part of the hierarchy.

## 6. Shapes

AEON Bank's visual language strongly favors rounded geometry.

### Radius scale

```text
radius-xs: 8px
radius-sm: 12px
radius-md: 16px
radius-lg: 20px
radius-xl: 24px
radius-pill: 999px
```

Use:

- 12-16px for normal cards
- 16-24px for feature cards
- pill radius for compact controls and badges
- large rounding for promotional surfaces

Avoid sharp 0-4px corners unless a native platform element requires them.

## 7. Surfaces & Elevation

The interface should feel light rather than layered.

Prefer:

1. white base
2. subtly tinted card
3. stronger branded card
4. modal/sheet

Do not build depth primarily through heavy shadows.

Recommended shadows:

```css
--shadow-sm:
  0 1px 3px rgba(0,0,0,.06);

--shadow-md:
  0 6px 20px rgba(0,0,0,.08);

--shadow-lg:
  0 14px 40px rgba(0,0,0,.12);
```

Use shadows sparingly.

Cards should often be separated by:

- whitespace
- background tint
- rounded geometry

rather than thick borders.

## 8. Navigation

### 8.1 Bottom navigation

The mobile experience uses a bottom navigation model with a small number of high-frequency destinations.

The active destination should be unmistakable through:

- AEON pink
- stronger icon weight
- optional active pill/background
- label emphasis

Inactive navigation should be quiet.

### 8.2 Top navigation

Use:

- compact page title
- left back button where applicable
- right utility action where needed
- generous horizontal padding

Do not overload the top bar.

## 9. Primary Components

### 9.1 Primary button

Appearance:

- AEON pink background
- white label
- rounded pill/large radius
- medium-to-bold label
- generous horizontal padding

States:

```text
default
hover
pressed
disabled
loading
success
```

Recommended dimensions:

```text
height: 44-52px
radius: 999px or 16px
horizontal padding: 20-24px
```

### 9.2 Secondary button

Use:

- white/light background
- pink outline or dark text
- same radius system as primary

Secondary buttons should never compete visually with the primary CTA.

### 9.3 Account balance card

This is one of the strongest hierarchy components.

Structure:

```text
Account label
↓
Balance
↓
Secondary account information
↓
Optional action
```

The balance is the dominant visual element.

Use a strong pink branded card for high-level balance presentation when the screen calls for a prominent account summary.

### 9.4 Quick action grid

Common actions appear as compact icon + label items.

Characteristics:

- 2-4 columns
- centered icon
- short label
- generous tap area
- pink line/icon treatment
- minimal container chrome

Examples include:

- Transfer
- AEON Secure
- Savings Pot
- Refer a friend
- Pay bills
- Rewards
- Insights
- Budget Centre

### 9.5 Savings Pot cards

Savings Pots use a more playful visual language than ordinary banking controls.

Each goal can have:

- custom illustration
- pastel background
- goal name
- balance
- target amount
- target date
- progress

Typical goal imagery:

- umbrella for emergency
- heart for family
- house for home
- graduation cap for education
- travel/luggage imagery

The visual goal should be understandable before reading the text.

### 9.6 Transaction list

Keep transactions highly scannable.

Recommended structure:

```text
merchant / transaction name     amount
secondary metadata              status/date
```

Use:

- dark text for merchant
- muted text for metadata
- strong numeric alignment
- semantic green for positive money movement
- semantic red only when necessary

Avoid huge cards around every transaction.

### 9.7 Cards / debit card UI

Debit card visuals can be highly saturated and branded.

The card itself can be treated as a visual hero object.

Supporting actions should be separated into small controls:

- Settings
- Limit
- Lock
- Report / Replace

Security settings should use clear toggles and concise labels.

### 9.8 Bottom sheets

Use bottom sheets for:

- settings
- selection
- contextual actions
- confirmations
- secondary information

Visual treatment:

- white sheet
- large top radius
- optional drag handle
- strong title
- concise body
- clear primary action

## 10. Illustration System

Illustrations are a major differentiator.

### Style

Use:

- clean vector-like forms
- thick/simple silhouettes
- playful characters
- bright pink
- lavender
- peach
- deep navy
- white
- subtle sparkle/star motifs

Illustrations often combine:

```text
financial object
+
human/character emotion
+
soft environment
+
small decorative sparkles
```

### Neko

Neko is a recurring AI/financial companion.

Use Neko to make:

- AI guidance
- financial insights
- budgeting
- reward moments
- onboarding
- empty states

feel approachable.

Do not make Neko the dominant visual element on every screen.

The character should support the task, not distract from financial information.

## 11. Motion & Animation

### 11.1 Motion philosophy

Motion should communicate:

- state
- direction
- confirmation
- progress
- personality

Avoid animation for its own sake.

The product's public promotional visuals show animated-feeling, playful compositions around the banking UI, savings goals, rewards and Neko. The public case study for AEON Bank also documents animation work associated with its Kakei-bu experience.

Exact production timings are not publicly documented, so the following values are **[INFERRED]**.

### 11.2 Timing

```text
micro:      120-160ms
standard:   180-240ms
emphasis:   280-360ms
large:      400-600ms
```

Use:

```css
ease-out
```

for entrances and direct manipulation.

Use:

```css
cubic-bezier(.2,.8,.2,1)
```

for polished UI movement.

### 11.3 Page transitions

Preferred:

- fade + small vertical movement
- horizontal slide for hierarchical navigation
- shared-element movement where practical

Avoid dramatic page wipes.

### 11.4 Card entrance

Use:

```text
opacity: 0 → 1
translateY: 8px → 0
```

Duration:

```text
180-260ms
```

Stagger repeated cards by approximately:

```text
30-60ms
```

Do not over-stagger long lists.

### 11.5 Balance updates

When an account balance changes:

- animate the number subtly
- use a short highlight
- do not bounce the entire card

A monetary value should feel trustworthy, not gamified.

### 11.6 Progress animations

Savings progress can animate:

```text
0% → current progress
```

over roughly:

```text
500-800ms
```

Use an ease-out curve.

### 11.7 Button feedback

Pressed:

```text
scale: .98
```

Duration:

```text
80-120ms
```

Hover on desktop:

- slightly darken pink
- optionally raise 1px
- never create a large glow

### 11.8 Bottom sheet

Entrance:

```text
translateY(100%) → translateY(0)
```

Duration:

```text
240-320ms
```

Backdrop:

```text
opacity: 0 → .35-.45
```

### 11.9 Success

Successful transactions should use restrained confirmation:

1. action completes
2. success state appears
3. amount/status receives emphasis
4. optional small celebratory illustration

Do not use casino-like confetti for normal banking actions.

### 11.10 Neko motion

Neko can use more personality than the rest of the interface.

Allowed:

- blink
- subtle idle movement
- small wave
- head movement
- reaction to financial insight
- short celebratory movement

Keep idle animations slow and low amplitude.

## 12. Interaction States

Every interactive component must define:

```text
default
hover
pressed
focused
disabled
loading
success
error
```

### Focus

Use a visible focus ring.

Suggested:

```css
outline: 3px solid rgba(236,0,140,.25);
outline-offset: 2px;
```

### Disabled

Reduce:

- opacity
- contrast
- interaction affordance

Never make disabled content unreadable.

## 13. Forms

Forms should feel lightweight.

Use:

- visible labels
- large tap targets
- short helper text
- immediate validation
- obvious errors
- numeric keyboards for monetary input

Input fields:

```text
height: 48-56px
radius: 12-16px
padding: 14-16px
```

Focus should use AEON pink.

Errors should not rely only on red. Pair color with:

- icon
- message
- clear explanation

## 14. Financial Data Visualization

Charts should remain approachable.

Preferred:

- rounded bars
- simple lines
- pastel fills
- pink as primary series
- dark navy/black for comparison
- green for positive financial movement

Avoid:

- excessive grid lines
- 3D charts
- rainbow palettes
- dense legends
- tiny labels

The chart should answer a question, not merely display data.

## 15. Promotional Design

AEON Bank frequently combines product UI with colorful marketing compositions.

A promotional hero can use:

```text
large statement
+
short supporting sentence
+
primary CTA
+
phone/product visual
+
pink/pastel environment
```

Marketing layouts can be more expressive than core banking screens.

Use:

- oversized typography
- illustrated backgrounds
- floating cards
- product mockups
- soft gradients
- playful decorative elements

But preserve the banking product's clean hierarchy.

## 16. Web Interface

The public AEON Bank website uses a very light visual foundation with strong pink branding, large section statements, product-focused hero areas, illustrations and clear CTAs.

Typical content hierarchy:

```text
Announcement / promotional hero
↓
Major product proposition
↓
Product feature
↓
Trust / regulatory information
↓
Security
↓
Feature overview
↓
AI / Neko
↓
App download
↓
Support
```

Section headings should be visually distinct and short.

The website uses large whitespace to separate conceptual groups.

## 17. Responsive Behavior

### Mobile

Priority:

1. account information
2. primary actions
3. important alerts
4. recent activity
5. secondary features

Use one-column layouts unless a grid clearly improves scanning.

### Tablet

Allow:

- 2-column feature layouts
- larger cards
- wider content areas

### Desktop

Use:

- constrained content width
- large visual areas
- multi-column product sections
- generous whitespace

Do not simply stretch the mobile UI across a desktop screen.

## 18. Accessibility

Minimum targets:

- WCAG AA contrast
- 44px minimum touch target
- visible focus states
- screen-reader labels for icons
- text alternatives for meaningful illustrations
- reduced-motion support

Respect:

```css
@media (prefers-reduced-motion: reduce) {
  animation-duration: 0.01ms;
  transition-duration: 0.01ms;
}
```

Never communicate a financial state using color alone.

## 19. Voice & Microcopy

Voice should be:

- friendly
- direct
- reassuring
- concise
- Malaysian
- occasionally playful

Avoid:

> Your financial transaction has been successfully executed.

Prefer:

> Transfer successful

Avoid:

> Authentication failed due to invalid credentials.

Prefer:

> We couldn't verify you. Try again.

Marketing language can be more playful:

> Banking just got better.

The interface can use light personality, but financial instructions must remain unambiguous.

## 20. Do

- Use AEON pink as the strongest interactive accent.
- Keep backgrounds predominantly white or near-white.
- Use rounded cards and controls.
- Make balances and monetary values visually dominant.
- Use playful illustrations around financial concepts.
- Use Neko selectively for guidance and personality.
- Give savings goals distinct visual identities.
- Use whitespace to create hierarchy.
- Keep actions obvious.
- Animate state changes rather than decorating every interaction.
- Keep financial information serious and legible.
- Support English and Bahasa Melayu without changing the visual hierarchy.

## 21. Don't

- Don't make every component pink.
- Don't use heavy glassmorphism.
- Don't use giant drop shadows everywhere.
- Don't turn the product into a generic corporate banking dashboard.
- Don't use dark navy as the dominant background.
- Don't use sharp rectangular cards everywhere.
- Don't overuse gradients.
- Don't use excessive bounce or elastic animation for financial actions.
- Don't hide important financial information behind decorative UI.
- Don't make Neko compete with balances, amounts or primary actions.
- Don't use low-contrast text for critical financial information.
- Don't rely on color alone for success/error.
- Don't add decorative motion to security-critical confirmation steps.

## 22. Implementation Tokens

```css
:root {
  --aeon-pink: #B60081;
  --primary: #EC008C;
  --primary-hover: #D9007F;
  --primary-soft: #FCE4F3;
  --primary-pale: #FFF4FA;

  --ink: #111111;
  --text: #252525;
  --text-secondary: #5F5F5F;
  --text-muted: #8A8A8A;

  --surface: #FFFFFF;
  --surface-soft: #FAFAFA;
  --surface-pink: #FFF7FB;
  --border: #E9E9E9;

  --success: #17A673;
  --success-soft: #E7F7F1;
  --warning: #F5A623;
  --warning-soft: #FFF4DC;
  --error: #D92D20;
  --error-soft: #FDECEC;

  --navy-illustration: #161A50;
  --lavender: #C9C4F3;
  --peach: #FFC27D;
  --pastel-pink: #F4B3CF;
  --pastel-purple: #C7C2EF;

  --radius-xs: 8px;
  --radius-sm: 12px;
  --radius-md: 16px;
  --radius-lg: 20px;
  --radius-xl: 24px;
  --radius-pill: 999px;

  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;
  --space-10: 40px;
  --space-12: 48px;
  --space-16: 64px;

  --motion-fast: 140ms;
  --motion-standard: 220ms;
  --motion-emphasis: 320ms;
  --motion-large: 500ms;

  --ease-standard: cubic-bezier(.2,.8,.2,1);
}
```

## 23. Design Signature

If only five rules are remembered, use these:

1. **White space + vivid AEON pink**
2. **Rounded, friendly geometry**
3. **Financial information gets serious hierarchy**
4. **Illustration makes banking human**
5. **Motion confirms actions and adds personality, never confusion**

The resulting interface should feel like:

> **A friendly digital bank that happens to be extremely competent, not a serious bank trying to look cute.**

## 24. Evidence & Confidence

### High confidence

- AEON Bank Malaysia uses a strong pink/magenta identity.
- The mobile app uses white/light surfaces, rounded UI, pink interaction accents and illustrated promotional content.
- Savings Pots use colorful illustrated goal cards.
- Neko is used as an AI financial companion.
- The app emphasizes savings, rewards, security, budgeting and financial insights.
- The public app was refreshed in late August / early September 2026.
- AEON Bank's public website uses large section hierarchy, product-led layouts and strong pink visual branding.

### Medium confidence

- Exact radius families.
- Exact spacing scale.
- Typography scale.
- Shadow values.
- Component dimensions.
- Motion durations.

### Low confidence / must be validated

- Exact production font family.
- Exact animation curves and timings.
- Exact internal color tokens.
- Private component variants.
- Internal Figma tokens.
- Exact responsive breakpoints.
- Exact accessibility implementation details.

This document intentionally separates observed design behavior from reconstructed implementation values so that it can be used as a practical design system without pretending that AEON Bank's private source design specifications are publicly available.

## 25. Mobile Implementation Requirements

### 25.1 Breakpoint Strategy
- Mobile-first base styling (`< 768px`) defaults to a single-column layout.
- Tablet breakpoint is `md: 768px` (two-column layouts, expanded cards).
- Desktop breakpoint is `lg: 1024px` (constrained maximum width, intentional desktop layout, never stretched mobile).

### 25.2 Safe Area Insets
- Every full-bleed top or bottom surface (including landing navigation, public headers, sticky top bars, fixed bottom navigation, bottom sheets, and full-screen dialogs) must include CSS safe-area padding:
  - Top: `padding-top: max(var(--header-pad, 16px), env(safe-area-inset-top))`
  - Bottom: `padding-bottom: max(var(--nav-pad, 16px), env(safe-area-inset-bottom))`
  - Left/Right: `env(safe-area-inset-left)` and `env(safe-area-inset-right)` where content bleeds to the screen edges.

### 25.3 Virtual Keyboard & Viewport Height
- Use dynamic viewport units (`dvh`) rather than `vh` for full-height modals, sheets, and overlay views to avoid layout shifts when the virtual keyboard appears.
- Ensure active inputs in forms and bottom sheets remain scrolled into view above the virtual keyboard.
- Modals and sheets must enforce `max-height: calc(100dvh - 32px)` or `max-height: 90dvh` with internal overflow scrolling.

### 25.4 16px Minimum Input Font Rule
- All editable text controls (`<input>`, `<select>`, `<textarea>`) on mobile viewports must use a font-size of at least 16px (1rem) to prevent automatic iOS Safari viewport zoom upon focus.
- Minimum control height for form inputs must be 48px (recommended 48–56px).

### 25.5 Target Size & Exceptions Policy
- All interactive controls (buttons, navigation tabs, icon triggers, form toggles) must meet a minimum hit area of 44×44 CSS pixels.
- When an icon or visual element is smaller than 44px (e.g. 24px or 32px), extend the clickable target using padding, pseudo-elements (`::after`), or an enclosing container of at least 44×44px.
- Exceptions: Inline text links within running paragraphs are exempt from the 44×44px bounding box, but must maintain adequate line spacing and distinct visual affordance.

