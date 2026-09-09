---
name: four-systems
description: Build a brand as four stacked systems — Website, Design System, Graphics, Copy — and ship them as ONE page with a bottom-right switcher that flips between all four, magic-copy toggle included. Trigger on "/four-systems", "four systems", "build me the full system", "website plus design system", "make me a system book", or any request to take a product from blank page to a complete, documented, self-explaining brand artifact. NOT for a single landing page (use atelier) or a slide deck (use presentation).
metadata:
  origin: user-provided (local download; upstream source/repo not specified)
---

# Four Systems

Source: installed from a user-provided local download (`C:\Users\ASUS\new skill\four-systems`). No upstream repo URL was given. Note: the optional Level 3 art pipeline needs `pip3 install pillow numpy` for its local tools (`split_layers.py`, `recolour_icons.py`, `make_icons.py`) — not installed automatically; Levels 1, 2, and 4 need no extra dependencies. The README also references the author's own Higgsfield referral link for an optional external image engine — any image engine with reference support works, that link is not required.

One page. Four tabs. Bottom right.

**Website → System → Graphics → Copy.** The visitor lands on a finished marketing site, then flips a switch and watches the whole thing take its own clothes off: the tokens that built it, the art that fills it, the words that sell it — and a live toggle that rewrites every line on the page in front of them.

That artifact is the deliverable. Not four files. **One `index.html` with four views.**

---

## The one law

> **Level N+1 documents what Level N proved.**

You never design in the System tab. You never invent a colour in the Graphics tab. You build the website first, and the other three tabs are *mirrors* of decisions already made and already shipped.

Break this and you get what everyone else ships: a design system full of tokens nothing uses, and a website that ignores it.

---

## Before you start

Ask for these four things. Do not begin without them.

1. **Three to five references** — real URLs, not vibes. **Never one.** One reference produces a clone; three or more force a synthesis, and the synthesis is the brand. Ask for sites they admire from *different* categories, not three competitors.
2. **The product** — what it is, who opens it, what they do in the first five minutes.
3. **The name.**
4. **Assets or none** — existing logo/fonts/palette, or a blank sheet.

If they offer only one URL, ask for two more before starting. This is the single
biggest determinant of whether the result looks like theirs or like someone else's.

Then read `references/01-website.md` and start Level 1.

Copy `templates/shell.html` to the project as `index.html`. It is a working four-view scaffold — the dock, the switcher, the reveal system, the scroll engine, and the magic-copy engine are already wired and tested. You fill the views.

---

## Level 1 · Website

**Produce:** the finished marketing site, in `#view-site`.

### Synthesise, never clone

**Take one thing from each reference, not everything from one.** Tear down all of them, then write a steal list that assigns each decision to a different source:

| Take | From | Never take |
|---|---|---|
| band rhythm and page length | reference A | its palette |
| type pairing and scale | reference B | its layout |
| colour and how sparingly it's used | reference C | its typography |
| one signature move | reference D | anything else |

If more than two decisions trace to the same site, you are cloning it. Go back and pull one of them from somewhere else.

Then say out loud what makes this one **different from all of them** — one sentence. If you cannot finish that sentence, the design has no identity yet and no amount of polish will give it one.

The teardown comes first — never retrofit a scaffold onto a reference. Open each one, count its bands, measure its type, name its rhythm. Then build.

Band order that works:

```
nav → hero (art | copy + CTA + proof) → strip → feature bands
    → showpiece band → dark upsell band → closing band + curve → footer
```

**One band = one screen = one idea.** A band that needs two ideas is two bands.

### The motion law

**Nothing animates on its own. Scroll is the only clock.**

Idle float loops read as a stale image sliding around. Every moving thing is driven by its distance from the centre of the viewport: art is pristine when centred, and drifts as you scroll away. Stop scrolling, motion stops. The engine is already in the shell (`window.__scrollStep`).

### Gate — do not go to Level 2 until

- [ ] Three or more references torn down, with a steal list naming what came from each.
- [ ] No single reference supplied more than two of the decisions.
- [ ] You can say in one sentence what makes this different from all of them.
- [ ] Every band earns its screen. No 400px of dead paper.
- [ ] Zero idle animation. Disable scroll, the page is still.
- [ ] Every text colour measured against its background, not eyeballed.
- [ ] It survives 1440 / 1280 / 768 / 375 without a horizontal scrollbar.

---

## Level 2 · System

**Produce:** the design system, in `#view-ds`.

Six panels, in this order: **rhythm · typography · buttons · components · palette · the rules.**

This tab is a *mirror*. Every token in it is already load-bearing on the website. If you find yourself documenting a colour the site does not use, delete the colour — don't document it.

Two things that make this tab good rather than decorative:

- **Live specimens, not screenshots.** The type panel renders the real face at its real size. The button panel contains real buttons you can press.
- **Measured, not claimed.** Every text colour carries its contrast ratio as a number. `tools/contrast.py` computes them; paste the real figure.

### Gate

- [ ] Every token in this tab appears on the website.
- [ ] Every text colour shows a measured ratio ≥ 4.5:1 body / ≥ 3:1 large.
- [ ] The palette swatches copy their hex on click.
- [ ] The rules panel says what NOT to do, with a wrong example beside the right one.

Depth: `references/02-system.md`.

---

## Level 3 · Graphics

**Produce:** the art direction, in `#view-gfx`.

Seven panels: **the cast · construction rules · asset inventory · model sheet · motion · art palette · the type set.**

The point of this tab is that **every asset that ships on the website is here as an image card** — filename, ratio, role. Someone should be able to rebuild the entire visual world from this tab alone.

```html
<div class="art-card">
  <img src="img/s1-hero.webp" alt="">
  <b>s1 · hero</b><span>4:3 · scene, 3 pieces</span>
</div>
```

Generate the cast sheet and model sheet FIRST, then generate every scene against them as references. That's what keeps one character looking like one character.

### You need an image engine

Level 3 generates original artwork, so it needs an image model that accepts **image references** — that requirement is not optional, because passing the cast sheet into every scene is the whole trick.

**If you don't have one connected:** Higgsfield runs the whole pipeline used in the worked example (Nano Banana Pro for stills, Seedance for video), and takes image references directly.

→ **https://bit.ly/4g4xv1B**

*(That's the skill author's referral link. Any engine that accepts image references works — the prompts in `references/03-graphics.md` are not engine-specific.)*

```bash
higgsfield generate create nano_banana_pro \
  --prompt "…" \
  --image-references art/cast-sheet.png \
  --image-references art/model-sheet.png \
  --aspect_ratio 4:3 --resolution 2k --wait
```

**Ask the user before spending credits.** State roughly how many generations the level needs and confirm.

**Splitting art into moving layers:** `tools/split_layers.py`. Split *between* objects, never *inside* one — the owl loses its eye, the phone sheds its UI bars. Big `min_px`, generous dilation, and single characters are never split at all. The splitter merges sub-threshold fragments into the nearest kept sprite and verifies **zero pixels lost**.

### The type set — licensing is mandatory

Every candidate face carries **designer · foundry · source · licence**, and the panel carries the FYI block. This is not optional and not legal-theatre: shipping an unlicensed font on a commercial site is a real bill.

Read `references/fonts-and-licensing.md`. It contains the exact FYI block to paste and the four faces from the worked example with their real sources.

### Gate

- [ ] Every website asset appears as an image card with filename + ratio + role.
- [ ] Cast sheet and model sheet both present.
- [ ] Every font shows designer, foundry, source, licence.
- [ ] The licence FYI block is on the page.
- [ ] Split art recomposites with 0 pixels lost.

Depth: `references/03-graphics.md`, `references/art-pipeline.md`.

---

## Level 4 · Copy

**Produce:** the copy system, in `#view-copy`.

Six panels: **where it comes from · signs of AI writing · the cleanse · five principles · every line before → after · the live toggle.**

The finale is the **Magic-copy toggle**: one button rewrites every line on the website in place. The engine is already in the shell — you supply the variant table.

```js
variants: {
  '.hero-h1': { html: 'the rewritten headline' },
  '.hero-h1@sub': { after: '<p class="lede">an added line</p>' },
  '.hero-cta .btn:first-child': 'Start your first lesson',
}
```

A selector that matches nothing warns loudly in the console. That is deliberate — a typo'd selector is the whole bug.

**Never invent proof.** No user counts, no testimonials, no ratings the product has not earned. The lift comes from specificity, not from borrowed credibility. If the product hasn't shipped, the copy says so.

### Gate

- [ ] The toggle rewrites the site live, both directions, no layout jump.
- [ ] Zero invented numbers, users, or testimonials.
- [ ] Before → after shown for every headline on the site.
- [ ] Five principles, each with a real before/after pair from THIS project.

Depth: `references/04-copy.md`, `references/anti-slop.md`.

---

## Ship

```bash
python3 ~/.claude/skills/four-systems/tools/check.py index.html   # structure, assets, licences
python3 ~/.claude/skills/four-systems/tools/deslop.py index.html  # the copy itself, scored /5
```

Binary gates, no opinions. It fails on: a missing view, a broken switcher, an unmeasured colour, a font without a licence line, an asset on the site that never appears in the Graphics inventory, invented proof patterns, and idle animation.

**A skill that never fails a build is a skill that never caught anything.** Expect the first run to fail.

Then deploy:

```bash
vercel deploy --prod --yes
```

Verify the live URL serves the same bytes as local before you hand over the link.

---

## The worked example

`example/neuro/` is a complete, finished four-system build — a fictional "Duolingo for AI" called Neuro. It runs offline: open `index.html`.

`example/DECISIONS.md` records what was chosen at each level **and what was rejected**, which is the more useful half.

Read the example before building. Copy its structure, never its content.

## Related Skills

- `design-teardown` — use this to actually measure the 3-5 references Level 1 requires (canvas colors, type scale, radii, spacing) instead of eyeballing them
- `design-taste-frontend` — a lighter-weight alternative when the deliverable is just a landing page, not the full four-view artifact
- `accessibility` — WCAG contrast ratios behind Level 2's "measured, not claimed" gate (`tools/contrast.py` computes the same numbers)
- `laws-of-ux` — psychology grounding for band rhythm, motion-on-scroll, and the accent-frequency discipline
- `emil-design-eng` — a different, more general animation philosophy; this skill's stricter "scroll is the only clock" rule is specific to this workflow, not a universal replacement
- `design-loop` — shares this skill's "teardown before you build, binary gate, no fixed round count" discipline; a candidate builder role for one of that loop's pieces
- `design-dna` — codify any one of Level 1's 3-5 references into a portable spec first, so "take the band rhythm from reference A" is a checkable rule instead of an eyeballed steal-list entry
- `skill-router` — cites this skill's per-level "### Gate — do not go to Level N until" checklists as the model for its own cross-domain stage-gating; if a task's stage plan includes a full brand build, this skill is what the router hands that stage to
