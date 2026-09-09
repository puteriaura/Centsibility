# Level 1 · Website

## Three references minimum. Never one.

One reference gives you a clone with different words on it. The client can see it, their audience can half-see it, and the whole thing reads as derivative even when the execution is good.

**Three or more references force a synthesis, and the synthesis is the brand.**

Ask for sites from **different categories**. Three competitors give you the category average — which is exactly the look everyone already has. A learning app, a watch brand and a magazine give you somewhere to stand.

### The steal list

Tear down every reference, then assign each decision to a *different* source:

| Decision | From | What you must NOT also take |
|---|---|---|
| Band rhythm, page length, density | A | its palette, its type |
| Type pairing and scale ratio | B | its layout, its colour |
| Colour and how sparingly it appears | C | its typography |
| One signature move | D | anything else at all |

**The rule: no single reference supplies more than two decisions.** Break that and you are cloning, whatever you tell yourself.

### The sentence

Before you write CSS, finish this out loud:

> *"This looks like none of them because ______."*

If you cannot finish it, stop. The design has no identity yet, and polish will not create one — it will only make a competent clone. Common honest answers: an unusual band rhythm, one colour used at 3% where the references use it at 30%, a type ratio nobody in the category runs, a motion law the others do not have.

### Record it

Write the steal list into the **System tab** as a short "where this came from" panel. It costs four lines, it makes the design defensible in a review, and it stops the project quietly drifting back toward whichever reference was strongest.

---

## Teardown method

Never retrofit a scaffold onto a reference. Open **each** reference URL and record, in writing, before you type any CSS:

| Question | Why it matters |
|---|---|
| How many bands, top to bottom? | Tells you the page's length budget |
| What is the band height? | Most good sites are ~640px, not 100vh |
| How full is a band? | Ours ran 44% full and read as dead paper |
| Display face vs body face? | Two faces max, one job each |
| What does the hero do that a template wouldn't? | That's the thing worth stealing |
| Where does colour appear? | Usually far less than you'd guess |

**The measurement that saved our build:** we set feature bands to `min(100vh, 740px)`. They resolved to 720px and sat 44% full — 405px of empty paper per band. The reference measured 640px and filled ~56%. Bands are not viewports.

## Band vocabulary

```
.hero          art | copy, two columns, ~1.05fr / .95fr
.strip         horizontal scroller of course/feature chips
.feature       standard band, 640px min, art | copy
.feature.flip  same, mirrored — alternate down the page
.feature.bleed-r / .bleed-l
               art escapes the container and crops on the viewport edge.
               Use on exactly two bands. More and it stops being a break.
.sky           showpiece band, full-bleed art owning the bottom edge
.super         dark upsell band, inverted palette
.final         closing band + curve into the footer
```

Two bands breaking the grid is a rhythm. Five is noise.

## The reveal system

Elements carrying `.rise` arrive when scrolled into view. Verbs:

- `rise` — up and in
- `rise-l` / `rise-r` — from the left / right
- `rise-pop` — scale in, for art
- `rise-wipe` — for wide horizontal art

Stagger with `d1`–`d5`. Put `.sync-in` on a wrapper to kill the stagger so copy and art land on the same frame — use it when a pair should read as one unit.

**Reveal on `translate`/`scale`, never on `transform`.** `.rise.in` sets `transform:none`, which will silently delete any centering transform on the element. This deleted our mural's centering once. Centre with `margin-inline:auto`.

IntersectionObserver config that works: `threshold: .15`, `rootMargin: '0px 0px -12% 0px'`. Threshold alone fires a tall element on a 67px sliver, so at real scroll speed the reveal finishes mid-screen and you never see it.

Always ship the fallback: if the observer never fires, nothing may stay invisible.

## The motion law

**Nothing animates on its own.**

Each object carries a radial vector from its scene's centre of mass (`--ox`, `--oy`, `--rot`). The page sets `--a` (eased distance from viewport centre, 0 = centred = pristine) and `--r` (signed). So:

- Scene centred in the viewport → `--a: 0` → the art is the untouched original composite.
- Scroll away → objects drift apart along their vectors.
- Stop scrolling → motion stops.

Travel budget: **reach 22–68px, rotation ≤ 4.6°.** We first shipped 58–190px and 10.5° and it threw the artwork apart.

Videos ride the same clock — `currentTime` follows scroll, they never autoplay.

`prefers-reduced-motion` disables the whole engine.

## Proof under the CTA

Rating and logo marks sit on the **same 320px column as the buttons**, centred on it, so the block under the CTA reads as one stack rather than a ragged left edge.

Logos: greyscale and ~62% opacity at rest. On hover, the one you're on returns to full colour and lifts 3px. **Do not dim its neighbours** — it reads as everything going grey.

## Responsive floor

Test 1440 / 1280 / 768 / 375. `html, body { overflow-x: clip }` — not `hidden`, which turns body into a scroll container and kills the sticky nav.

## Sticky-nav clearance

Any full-height band needs top padding **greater than the nav height**, or its heading tucks under the bar the moment the band reaches the top of the viewport. Use `calc(var(--nav-h) + max(3vh, 24px))`, never a magic number that happens to equal the nav.
