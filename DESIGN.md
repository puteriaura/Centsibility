# Centsibility design system

Approved by the owner on 25 October 2026. The periwinkle preview and `analysis/REDESIGN-PERIWINKLE-SPEC-20261025.md` define the visual contract. This document describes the implemented system. `src/styles.css` defines the semantic tokens and layered components; `src/reference-theme.css` supplies the unlayered reference styling and self-hosted fonts. Check both when changing a component because the unlayered rules take precedence.

## Colour roles

Use semantic variables in components. Hex values belong in the token definitions. The balance card and mustard action keep the same colours in both themes.

| Role | Light | Dark |
| --- | --- | --- |
| Canvas | `#F5F6FA` | `#0F121A` |
| Surface | `#FFFFFF` | `#181C26` |
| Raised or alternate surface | `#F8F9FB` | `#1D212D` |
| Ink, including outgoing money | `#151E31` | `#EEF0F8` |
| Secondary text | `#52627C` | `#B0B6C6` |
| Muted text | `#58677E` | `#959BAE` |
| Action text and icons | `#344C7B` | `#A0B0DA` |
| Action fill | `#47629A` | `#47629A` |
| Action tint | `#F1F3FB` | `#202737` |
| Selection and chart track | `#E2E7F4` | `#283145` |
| Balance card | `#A0B0DA` | `#A0B0DA` |
| Balance card text | `#151E31` | `#151E31` |
| Main action and dock centre | `#DDC518` | `#DDC518` |
| Main action text | `#262101` | `#262101` |
| Main action bottom edge | `#A6930E` | `#A6930E` |
| Panel bottom edge | `#E4E7F2` | `#08090E` |
| Quick tile bottom edge | `#D9DEEE` | `#08090E` |
| Incoming or successful amount | `#0E7A4E` | `#78DBAD` |
| Success background | `#E6F4EC` | `#14382C` |
| Error, overdue or decline | `#C4302B` | `#FFA5A0` |
| Error background | `#FCEBEA` | `#46262B` |
| Warning text | `#A15C07` | `#F4C47B` |
| Warning background | `#FDF1DE` | `#44331B` |

The periwinkle ramp is blue-50 `#F1F3FB`, blue-100 `#E2E7F4`, blue-200 `#C7D0EA`, blue-300 `#A0B0DA`, blue-500 `#6B81B5`, blue-600 `#47629A`, blue-700 `#344C7B`, blue-800 `#22355B`, and blue-900 `#151E31`. Dark mode replaces blue-50 and blue-100 with `#202737` and `#283145`.

Outgoing amounts use ink, with a minus sign and outgoing arrow. Incoming amounts stay green with a plus sign and incoming arrow. Red communicates errors, overdue items and declines. Saving and giving must not look like mistakes.

## Typography

Baloo 2 700 and 800 provides rounded headings, large balances and money. Amounts use Baloo 2 because the owner approved its friendly, clearly shaped digits in the reference. Apply `tabular-nums` so amounts align and changing digits do not shift their columns. Lexend 400, 500 and 600 provides readable body text, controls and navigation labels. Both families are self-hosted WOFF2 assets with `font-display: swap` and their OFL licences in `public/fonts`. No third-party font request is needed.

Balance amounts are about 44px at ordinary phone widths and scale down for long values. Home section headings use Baloo 2 at 19px. Shortcut labels use Lexend 600 at 13.5px. Preserve readable line height and reflow at 200% text. Titles wrap between words with `overflow-wrap: break-word`; amount columns do not shrink into titles. At narrow widths or large text, rows and paired cards can move onto another line.

## Icons and Penny

`AppIcon` wraps Hugeicons through individually imported free core icons. Ordinary strokes are 1.5; dock strokes are 1.75. Quick tiles use 28px icons. Keep icons consistent through the wrapper instead of introducing another icon library.

Tabung uses the sprout. No pig imagery is allowed, including emoji or pig-shaped savings icons. Legacy `piggy` and `piggybank` keys resolve to the sprout. No icon may show a dollar sign: this is a Ringgit app. The receipt mapping uses a plain file icon. Penny's face, illustrations, colours and expressions remain unchanged.

## Components and layout

Cards and list panels use a 22px radius and `0 4px 0 var(--edge)` bottom edge. Balance cards use a 26px radius, periwinkle background, navy text, a top-right privacy toggle and two white decorative circles at 22% and 12% opacity. The optional weekly or approval tag uses mustard, dark text and a 3px bottom edge.

The main button uses mustard, Baloo 2 800, an 18px radius and a 5px bottom edge. Pressing moves it down 3px and reduces the edge to 2px. Reduced motion removes that movement. Secondary buttons use a surface fill, a two-pixel blue-200 border and action text. Outline, ghost and danger buttons retain their semantic roles. The `selected` variant uses blue-100, action text and a bold label with no mustard shadow. Tabs, filters, presets and segmented controls must not use the main action colour for selection.

Quick tiles are 62px rounded squares with 22px corners, surface backgrounds and a 5px bottom edge. The dock's active destination has a periwinkle pill and bold label. Its centre Send button uses mustard. Kid destinations are Home, Wallet, Send, Insights and More; parent destinations are Home, Approvals, Send, Insights and Settings. Keep existing routes and flows.

Kid home shows My balance, spendable money, a trailing-seven-day incoming wallet tag when positive, four shortcuts, streak and highest-percentage unfinished goal, waiting items and up to three recent transactions. The no-goal tile links to Start a goal. Empty Recent shows Penny and a pocket-money action.

Parent home shows Family total, pending count, shortcuts, up to three approval or reward rows, and Children. The comfort-name settings prompt appears last under Needs you when no comfort name exists, outside the three-row limit. The parent QuoteCard follows Children and inherits the shared card tokens.

Child cards retain PIN set, card controls and existing details. Access codes stay absent until Show code is tapped. Revealing provides Copy code and the three-day explanation. Collapsing or privacy masking hides the code again. Never put codes into logs or toast messages. PIN setup identifies the child as Setting PIN for name (@username), without a greeting.

Use the existing Money component and privacy hooks for displayed monetary values. Keep masking, PIN boundaries, keyboard focus, control labels and at least 44px touch targets; most controls are 48px. App copy uses neither em nor en dashes.

## Dark mode and motion

The stored appearance preference supports system, light and dark themes. Use dark semantic tokens, not white literals, for panels, menus and scrims. The balance and mustard action remain recognisable while surrounding surfaces become dark navy. Action text changes to light periwinkle; green, error and warning text brighten for readability.

Respect the app's reduced-motion preference and the operating system preference. Avoid card movement and animated chart entrances when reduced motion is active. Layout and state cues remain visible without animation.

## Charts and colour-blind cues

| Series | Light | Dark |
| --- | --- | --- |
| 1 | `#344C7B` | `#A0B0DA` |
| 2 | `#E69F00` | `#E69F00` |
| 3 | `#009E73` | `#009E73` |
| 4 | `#CC79A7` | `#CC79A7` |
| 5 | `#56B4E9` | `#F0E442` |
| 6 | `#1A1D24` | `#D5D9E2` |

Read chart tokens through CSS style properties on SVG shapes. Every category has its name and monetary value beside the chart or in a legend. Palette colours identify series; they are not body-text colours. Transaction signs and arrows, bold selected labels, status words, and named legends carry meaning independently of colour. Review protan, deutan, tritan and greyscale simulations in both themes when changing these screens.

## Contrast reference

Ratios below are calculated from the actual opaque token pairs using WCAG relative luminance. Ordinary text requires 4.5:1; large text and meaningful graphical controls require 3:1. Decorative edges and chart series are not text pairs. A chart always retains its named legend.

| Pair | Ratio |
| --- | ---: |
| Navy balance text on periwinkle | 7.70:1 |
| Main action text on mustard | 9.28:1 |
| Light ink on surface | 16.64:1 |
| Light incoming green on surface | 5.37:1 |
| Light secondary text on canvas | 5.72:1 |
| Light secondary text on surface | 6.18:1 |
| Light muted text on surface | 5.74:1 |
| Light action text on surface | 8.52:1 |
| Light action text on selection | 6.88:1 |
| Light icon on action tint | 7.69:1 |
| Light goal progress on track | 4.87:1 |
| Dark ink on surface | 14.97:1 |
| Dark secondary text on surface | 8.40:1 |
| Dark muted text on surface | 6.15:1 |
| Dark incoming green on surface | 10.17:1 |
| Dark action text on surface | 7.88:1 |
| Dark action icon on raised surface | 7.43:1 |
| Dark action text or goal progress on selection | 6.02:1 |
| Light error text on error background | 4.79:1 |
| Dark error text on error background | 7.09:1 |
| Light warning text on warning background | 4.65:1 |
| Dark warning text on warning background | 7.51:1 |
| Light approval text on approval background | 4.73:1 |
| Dark approval text on approval background | 7.68:1 |
| Light today mark on chart surface | 6.03:1 |
| Dark today mark on chart surface | 7.88:1 |
| Light dock label over worst-case frosted surface | 12.05:1 |
| Dark dock label over worst-case frosted surface | 9.73:1 |

Dock ratios composite the 86% surface over black in light mode and white in dark mode, the worst-case underlays. The selected label uses the opaque periwinkle selection pair above. Faint weekly bars and some categorical palette marks fall below 3:1 against the surface. Weekly days have accessible amount labels; categories also show visible names, percentages and monetary values. Those cues do not change the measured tint contrast. Do not use those tints as standalone graphical controls or claim that every decorative mark passes 3:1.

## Motion

Use the shared critically damped spring in `src/lib/motion.ts`: stiffness 247, damping 31.4 and mass 1, corresponding to a 0.4 second response. CSS uses the sampled `--ease-spring` curve and `--dur-spring: 540ms` to include its settling tail. Celebrations and drag releases alone may use `springPop` (195, 20.1, 1), or `--ease-pop` with `--dur-pop: 540ms`. Routine feedback uses `--motion-fast: 120ms`, `--motion-standard: 200ms` and `--ease-standard: cubic-bezier(0.2, 0, 0, 1)`.

Press feedback starts on touch down. Dock tabs cross-fade in 150ms; drill-down and back transitions move 24px along the horizontal axis with the shared spring. The title, selected tab and page snapshot all use the committed route. Each navigation owns one browser View Transition. Loading reveals use a plain CSS fade and never start another View Transition. Snapshots cannot intercept taps. Sheets enter and exit along the same path, including an interrupted entrance. Sliding pills use the shared spring.

Sections arrive with 8px of movement and up to six staggered starts, 30ms apart. Progress fills move full-size bars inside clipped rounded tracks for 900ms, preserving the end shapes; rings animate stroke offsets. Monetary amounts update immediately. Only a confirmed balance change triggers the 700ms mustard shadow glow; initial data and pending edits do not. Today's weekly mark uses `--focus` (#47629A in light, #A0B0DA in dark). Day names and labelled amounts supplement colour.

The welcome uses the existing Penny artwork, the celebration spring and 16 confetti pieces. It closes on tap or after four seconds and appears at most once per child per Malaysia date. Focus starts inside its focusable content; Tab reaches the action. Pretend taps use an approval check or a short decline shake, with explicit outcome text. They never move money. Help disclosures have distinct labels.

Animate transform, opacity, stroke offsets and the brief confirmed-money shadow. Theme changes also ease background colour, text colour and borders on the shell, top bar, dock and text fields. Dialog movement remains under its own motion controls. The dock uses an 86% surface background with 16px blur and 160% saturation; reduced transparency or increased contrast makes it solid.

Either the app's Reduce animations setting or the operating system's reduced-motion preference disables movement, springs, confetti, ripples and the balance glow. Framer Motion receives the same preference. Welcome, pill, sheet and pretend-result feedback use opacity alone, no transform transition, and durations no greater than 150ms. Progress and switches reach their final states immediately. Navigation and section reveals become 120ms fades. State, focus, masking, keyboard access and all actions remain available.

The final verification evidence lives in the ignored worker evidence folder and records commands, route screenshots, colour-blind sheets, contrast calculations, scanner results and asset sizes. Do not commit private evidence or the owner's handoff folder.
