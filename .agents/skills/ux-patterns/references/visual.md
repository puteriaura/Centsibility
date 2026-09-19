# Visual Patterns

### De-AI Landing Hero
Your landing page looks AI-made. Five tells, five fixes.
- Gradient-adjective headlines ("Supercharge your workflow") sell nothing concrete — name the outcome and audience instead.
- Kill the purple blob; put the only accent color on the product screenshot + primary button.
- One primary button, not two equal ones (90/10 weight, not 50/50).
- Fake social proof (unverifiable "10,000+ users") → one real quote with name, role, measurable result.
- Icon-in-circle 3-feature rows → one product screenshot with real annotations.

### Reverse-Engineered Linear
Why premium software feels expensive — five decisions.
- **Density reads as competence**: 13px text, 32px rows, tight letter-spacing.
- Depth from **stacked background values** (base/surface/raised) + hairline border — not shadows.
- **One color, used twice** (selection + primary button) — status as grey icons, not colored pills.
- Every action shows its keyboard shortcut; hover feedback ~80ms, transitions under 150ms, no bounce.
- 4px grid: icons centered on text line, labels left, numbers/dates right.

### Charts That Lie
Same data, opposite stories.
- **Start every bar chart's y-axis at zero** — truncation turns +4% into a fake +400%.
- Match chart type to the question: bars compare, lines show change, pie falls apart past ~5 slices.
- Aspect ratio rewrites the trend — balance so average slope reads near 45°.
- Maximize data-ink ratio: strip gridlines/shadows/3D, label lines directly.
- Color is encoding, not decoration — one hero color per the series that matters.
- Title with the takeaway ("Revenue flat since March"), not the metric name.

### Design System Kit
Random hex and eyeballed pixels don't scale.
- Semantic tokens (`--brand`, `--error`), not hardcoded hex.
- Numbered color scale (100–900) mapped to semantic names.
- Fixed type scale with real weight/size separation.
- 4px spacing scale (space-1=4 → space-16=64) — no 7px/23px guesses.
- Components as variants × sizes × states (primary/secondary/ghost/destructive; sm/md/lg; default/focus/error/disabled).
- Motion tied to intent: ease-out enter, ease-in-out move, ease-in exit; 100–500ms duration scale.

### Golden Ratio
1.618 separates cheap from expensive layouts.
- Spacing scale by ×1.618: 8 → 13 → 21 → 34 → 55.
- Split screens at **62%/38%** — primary content gets the larger panel.
- Type scale by the same factor: 16 / 26 / 42 / 68px.
- Round results to clean pixels; don't apply so rigidly it fights an existing 8px grid.

### Grid System
Align to 12 columns, then break it on purpose.
- **12-column grid** is standard because it divides into halves/thirds/quarters/sixths.
- Column ratios structure the page: 4:8 (sidebar+content), 6:6 (split), 3:9 (narrow nav+canvas).
- Gutters set mood: 8px dense/technical, 24px balanced, 40px editorial/premium.
- Responsive: 12 desktop → 6 tablet → 4 phone → 1 smallest.
- Break the grid **on purpose** (full-bleed hero, margin pull-quote) only after establishing order.

### Shadow Elevation
Shadows encode hierarchy, not decoration.
- Real depth = **stacked shadows**: tight contact (~0 1px 3px) + mid-distance + wide soft spread.
- A subtle colored glow (low-opacity, brand-hued) reads more premium than plain black shadows.
- Match glow color to product context (purple=creative, blue=fintech, green=health).
- 3D lift (perspective + small rotateX + translateZ) adds real depth beyond a flat drop shadow.
- More elevation = more importance signal.

### Visual Hierarchy
Five rules deciding what gets seen first.
- **Size**: primary element ~2× body text.
- **Color as currency**: neutral UI, one accent reserved for the single most important action.
- **Contrast** separates roles (bold heading vs. muted body; filled primary vs. ghost secondary).
- **Whitespace** is a signal — give the hero room, keep secondary items compact.
- **Weight** builds order without size change: 800 headings, 400 body, 300 captions.
- No single rule carries a layout — stack size + color + contrast + whitespace + weight.

### Z-Index Mastery
z-index lies: a bigger number won't win if the element isn't positioned.
- `z-index` does nothing on `position: static` — needs relative/absolute/fixed/sticky.
- Every **stacking context is its own universe** — a child can never out-rank its parent's siblings, no matter the number.
- A z-index arms race (9999 → 99999) is a symptom of an unexpected stacking context, not a fix.
- `isolation: isolate` creates a clean, contained stacking context in one line.
- Use DevTools' Layers panel to see the real 3D stack instead of guessing.

### Proximity Rule
Close = related, far = separate.
- Gestalt principle: distance alone groups UI — you rarely need borders/dividers.
- Contrast the gap: **within-group spacing < between-group spacing**, or hierarchy flattens.
- Forms: tighten related fields (~12px), open section breaks (~40px).
- Toolbars/nav: group by function (navigate/actions/system), not evenly-spaced rows.

> **Serial Position** lives in `content.md`.

### Gradient Design
Why your gradients look cheap.
- Cheap gradients travel too far across the hue wheel (orange→blue creates a muddy gray dead zone); neighboring hues (teal→cyan) blend clean.
- Keep lightness moving in **one direction** — reversing creates visible banding.
- Use as ambiance (soft radial glow behind content), not a full-bleed wash on top of it.
- Add 2–3% noise/grain to hide banding on cheap displays.
- **Do**: stay within 60° of hue travel, test on a low-quality screen. **Don't**: put body text on a gradient's mid-transition zone.

### Icon Design Rules
Five rules turn icons premium.
- **Optical sizing**: circular/organic shapes sit 5–8% larger than squares to read as equal size.
- Snap every shape to a **24px grid** (16px for dense UI).
- Hold **one stroke weight** (e.g. 2px) across the whole set.
- Fixed bounding box across all icons even as shapes vary.
- Commit to fill **or** outline set-wide — never mix randomly.

### Design Tokens
47 changes, or just one.
- Name tokens by **meaning** (`color-primary`), not value (`color-blue-500`) — survives rebrands.
- Three layers: **primitives → semantic → component**, each referencing the layer above.
- Change one primitive and it cascades everywhere that references it.
- Snap arbitrary spacing/type to a fixed scale.
- Dark mode = **swapping token sets**, not inverting colors.

### Color Accessibility
Same text, same color: one is invisible.
- Contrast is a ratio, not a color — the same off-white can pass or fail depending on background.
- WCAG thresholds: **4.5:1 body text, 3:1 large text**.
- Failures hide in "decorative" muted grays (nav links, labels) sitting at 1.5–2:1.
- Never encode meaning with color alone — ~8% of users have color vision deficiency; pair with icon/pattern/label.

### Gestalt Laws
Same elements, one is chaos, one clicks instantly.
- **Closure**: the eye completes incomplete shapes — icons read fine with gaps.
- **Similarity**: shared color/shape/size groups elements automatically.
- **Continuity**: the eye follows the smoothest path — align on a shared axis.
- **Figure-Ground**: dimming the background pushes a modal forward as the focal point.
- **Common Region**: a shared border/container groups distant elements without moving them closer.

### Border Radius
One CSS rule separates off from expensive.
- **Inner radius = outer radius − padding** for concentric nested corners.
- Pull from one radius scale (4·8·12·16·24), not per-component guesses.
- Scale radius with element size: tooltips ~4px, inputs ~8px, cards ~12px, modals ~16px, panels ~24px.
- Radius carries personality: small/sharp = corporate, large/round = friendly.

### Dark Mode
Same app, one inverts colors, one feels premium.
- **Not black mode**: base on near-black (#121212), not pure #000.
- Signal elevation with layered surfaces (base → surface → elevated), lighter as it rises.
- **Desaturate accents ~20%** — full saturation vibrates against dark backgrounds.
- Never pure white text — calibrate down to soft off-white.
- Build text hierarchy with **opacity tiers**, not new colors.

### Von Restorff Effect
Isolate one element: 3× more conversions.
- The **isolation effect**: what's visually different gets noticed and remembered.
- Only works against a **uniform baseline** — change just one thing, keep everything else calm.
- Pricing: isolate the target plan (scale up, "Most Popular" badge, dim the rest).
- Combine scale + elevation + glow, not color alone (so it holds for color-blind users). Limit to **one** highlighted element per view.

### Perfect Card
Four CSS changes separate free from $1000.
- Padding is the biggest tell: 12px cramped → **40px** + 24px radius reads intentional.
- Real type hierarchy: 600-weight ~38px title, body dropped to ~55% opacity.
- Stack two shadows (tight dark + wide soft) for believable depth, plus a ~12% opacity hairline border.
- Hover: lift ~8px, scale 1.02, deepen shadow.

### Depth Layers
Three properties turn flat cards into real depth.
- **Layered shadows** (tight ~2px + mid ~12px + ambient ~32px) beat one flat drop shadow.
- Parallax scroll at different speeds per layer (~1x / 2.5x / 5x) sells distance.
- Z-translation + slight scale(1.03) + glow on hover pulls an element toward the viewer.
- Border/shadow **intensity** carries depth too, not just position.

---
