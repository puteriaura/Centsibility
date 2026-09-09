# Level 2 · System

The design system tab is a **mirror of the website**, not a wishlist. Every token here is already load-bearing in `#view-site`.

## The six panels

### 1. Rhythm
A diagram of the page's bands, in order, with their heights. This is the thing most design systems omit and it's the one that actually governs how the site feels.

State the rule in words: *one section, one screen, one thought.*

### 2. Typography
One `.spec-card` per role, rendering the **live face at its real size**, with the spec line beneath:

```
display-xl · Bricolage 700 · 62px / 1.05 / -0.025em
display    · Bricolage 700 · 50px / 1.10 / -0.02em
h1         · Jakarta 700   · 50px / 1.16 / -0.015em
lede       · Jakarta 600   · 18px / 1.6
eyebrow    · Jakarta 800   · 13px / 3px tracking / uppercase
label      · Jakarta 800   · 12.5px / 0.6px tracking
```

Two faces maximum. One display, one text. A third face is a decision you have to defend.

**Italics:** if you use one, load the real italic axis. A face loaded upright-only gets a browser-synthesised slant — a mechanically skewed upright — which reads as cheap at display size. Request `ital,wght@0,...;1,...` and set `font-synthesis: none` so the browser cannot silently fake it. Verify:

```js
document.fonts.check('italic 700 50px "Plus Jakarta Sans"')  // must be true
```

### 3. Buttons
Real, pressable buttons. Document the lip — the offset shadow that makes a button feel physical — and its press behaviour (`transform: translateY(4px)`, shadow to zero, `transition-duration: 0s` on `:active` so the press is instant).

### 4. Components
Whatever the product actually uses: progress bars, quiz options, chips, cards, form fields, the lesson surface. Each in every state it has — rest, hover, selected, correct, wrong, disabled, locked.

**States are the system.** A component documented only at rest is not documented.

### 5. Palette — click to copy
Every swatch copies its hex on click. Every text colour carries its **measured** contrast ratio.

```bash
python3 tools/contrast.py '#586B84' '#F7F4ED'
# 4.96:1  body AA PASS  large AA PASS
```

Semantic naming beats descriptive naming, with one exception worth writing down: keep a `--slate` for borders/chrome and a separate `--slate-text` that clears 4.5:1. Ours differ (`#7C8FA8` vs `#586B84`) precisely because the border value fails as text. Note that in the panel so nobody "simplifies" them back together.

Reserve hues by job. Ours: `--gold` is review stars only; `--ochre` is in-product rewards only. Two golds, two jobs, never swapped.

### 6. The rules
The panel that makes this a system rather than a swatch library. Each rule gets a **wrong example beside the right one**:

- Never put a line through the level numerals — use a medallion.
- Never say "OS" on screen.
- Bands break the grid twice, not five times.
- Reveal on `translate`, never `transform`.

## Gate

- [ ] Every token in this tab appears on the website
- [ ] Every text colour shows a measured ratio
- [ ] Swatches copy on click
- [ ] Every component shown in all its states
- [ ] Rules panel has wrong-vs-right pairs
