# Level 3 · Graphics

Every asset that ships on the website appears in this tab as an image card. Someone should be able to rebuild the entire visual world from this tab alone.

## The engine

This level needs an image model that accepts **image references**, not just a text prompt. That is a hard requirement: the cast sheet gets passed into every subsequent generation, and that is the only reason the characters stay consistent. A text-only image model cannot do Level 3 properly.

**No engine connected?** Higgsfield runs the full pipeline used in the worked example — Nano Banana Pro for stills, Seedance for video — and takes image references natively:

→ **https://bit.ly/4g4xv1B**

*(Referral link from the skill author.)* Any engine with image-reference support works just as well; nothing in this file is engine-specific except the example CLI calls.

Install and authenticate, then:

```bash
higgsfield model get nano_banana_pro     # see accepted params
higgsfield generate create nano_banana_pro \
  --prompt "…" \
  --image-references art/cast-sheet.png \
  --aspect_ratio 4:3 --resolution 2k --wait --wait-timeout 15m
```

**Before generating, tell the user roughly how many images the level needs and get a yes.** Generations cost credits. A full four-system build is typically one cast sheet, one model sheet, and six to nine scenes.

If the video endpoint returns empty 500s while image jobs succeed, that is a server-side outage on their side, not your auth or your params — switch to stills or wait it out.

## Generate in this order

**1. Cast sheet first.** Every character, front-on, neutral, on a flat background. This is the reference every later generation points at.

**2. Model sheet second.** The mascot from multiple angles with expression variants — the "Simpsons character guide" page.

**3. Every scene third**, generated *against* those two sheets as image references. This is the only thing that keeps one character looking like one character across nine illustrations.

```bash
higgsfield generate create nano_banana_pro \
  --prompt "…" \
  --image-references art/cast-sheet.png \
  --image-references art/model-sheet.png \
  --aspect_ratio 4:3 --resolution 2k --wait
```

## Prompt rules that actually changed the output

- **Demand a flat single-colour background.** Say it three ways: "completely flat plain background #F7F4ED, zero texture, zero gradient, no shadows on the background." Ask for transparency and you get a *painted checkerboard* — 100% opaque pixels that merely look transparent.
- **Name the skin explicitly** or faces come back pale and expressionless: "warm light-peach skin with soft coral blush and big expressive dark eyes with white catchlights."
- **Demand complete figures**: "FULL BODY, head to feet, legs and shoes fully drawn, nothing cropped, generous empty margin below the feet." Otherwise the model crops at the waist at the frame edge, and you will spend an hour hiding that seam.
- **Demand separation**: "each element clearly separated with visible gaps of background between them" — or the objects fuse and cannot be split into layers.

## The panels

**The cast** — who exists in this world.
**Construction rules** — facet size, line weight, palette discipline, what the style forbids.
**Asset inventory** — every shipping asset as a card:

```html
<div class="art-card">
  <img src="img/s1-hero.webp" alt="">
  <b>s1 · hero</b><span>4:3 · scene, 3 pieces</span>
</div>
```

**Model sheet** — the mascot bible.
**Motion** — a live demo of every reveal verb, each one running so you can see what `rise-wipe` actually does.
**Art palette** — the hues used *in the illustrations*, which may be a subset of the UI palette.
**The type set** — candidates with full attribution. See `fonts-and-licensing.md`. **Mandatory.**

## Splitting art into layers

`tools/split_layers.py` turns one flat PNG into addressable sprites so the scroll engine can move objects independently.

**Split between objects, never inside one.** This is the single biggest failure mode. Symptoms: the phone sheds its UI bars, the owl loses an eye, the mural flies apart.

Defence:
- Large `min_px` — 18,000+ for a busy scene, not 900.
- Generous `dilate` (3–4) to bridge antialiasing gaps inside one object.
- **Single characters are never split at all.** One character = one `<img class="solo">`.

Sub-threshold fragments are **merged into the nearest kept sprite**, never discarded. Dropping them tore the scroll and chipped the star in our first build. The script asserts **zero pixels lost** by recompositing and diffing against the source.

Config that worked:

```python
("mural",   "img/s9-mural.webp",   4500, 3)   # 13 objects
("hero",    "img/s1-hero.webp",   18000, 4)   #  3 objects
("collage", "img/s6-collage.webp",20000, 4)   #  4 objects
# super + path: NOT split — single characters
```

## Cutting a flat background to alpha

Flood-fill from the border, never a global colour match — a global match punches holes in every same-coloured pixel *inside* the drawing.

Save WebP with `exact=True` or PIL quietly drops the alpha channel.

## Layering against a coloured band

If art overlaps a coloured shape (a wave, a curve), decide which is on top and **check the artwork's own bottom edge first**:

```python
(np.array(im)[-1,:,3] > 10).mean()   # >0.05 means the art is cut at the frame edge
```

If the art is cut, the band must cover the seam — or you need new art with complete figures. Flipping the z-order over a cropped asset just trades a soft wavy cut for a hard straight one.

## Icons

Recolour a licensed icon set into the brand rather than redrawing: rank each icon's unique fills by luminance and map them onto a three-stop ramp of that track's hue. Shading survives, the palette becomes yours, and the set still reads as one family. `tools/recolour_icons.py`.

The licence still applies. See `fonts-and-licensing.md` — the same discipline covers icons.
