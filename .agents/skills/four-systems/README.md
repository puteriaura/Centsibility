# Four Systems

Build a brand as four stacked systems — **Website → Design System → Graphics → Copy** — and ship them as **one page** with a switcher in the bottom-right corner that flips between all four, magic-copy toggle included.

Live example of the output: **https://neuro-ai-phi.vercel.app** (click the switch, bottom right)

---

## Install

Unzip into your Claude skills folder:

```bash
unzip four-systems.zip -d ~/.claude/skills/
```

You should end up with `~/.claude/skills/four-systems/SKILL.md`.

Then either type `/four-systems`, or just ask for it in plain English — "build me the full system", "website plus design system", "make me a system book".

**Optional**, so the slash command always resolves — add this to `~/.claude/CLAUDE.md`:

```markdown
# four-systems
- **four-systems** (`~/.claude/skills/four-systems/SKILL.md`) - the whole brand as four
  stacked systems in ONE page. Trigger: `/four-systems`
When the user types `/four-systems`, invoke the Skill tool with `skill: "four-systems"`
before doing anything else.
```

---

## What's inside

```
SKILL.md                    the four levels, the gates, the order
references/
  01-website.md             teardown, band vocabulary, the motion law
  02-system.md              tokens, live specimens, measured contrast
  03-graphics.md            cast sheets, prompt rules, layer splitting
  04-copy.md                the toggle, the principles, the proof rule
  fonts-and-licensing.md    the licence block + how to attribute a face
templates/
  shell.html                working four-view scaffold — copy this to index.html
  magic-copy.js             the live-rewrite engine
tools/
  check.py                  binary ship gates
  contrast.py               WCAG contrast measurement
  split_layers.py           split flat art into moving layers, losslessly
  build_scenes.py           emit scroll-driven scene markup
  recolour_icons.py         remap an icon pack into your palette
example/
  neuro/                    a complete finished build — runs offline
  DECISIONS.md              what was chosen, and what was rejected
```

## Start here

1. Read `example/DECISIONS.md` — the rejected options are the useful half.
2. Open `example/neuro/index.html` in a browser and click all four tabs.
3. Copy `templates/shell.html` into your project as `index.html`.
4. Follow `SKILL.md` from Level 1. Don't skip ahead — each level documents what the one before it proved.
5. Before shipping: `python3 tools/check.py index.html`

Expect the first check to fail. A checker that always passes is a checker that never looked.

---

## Two things to know

**Bring your own assets.** `recolour_icons.py` expects you to point `ICON_LIB` at an icon pack **you are licensed to use**. Recolouring does not change a licence.

**Fonts are software.** They're licensed, not bought, and web embedding is usually a separate grant from desktop use. `references/fonts-and-licensing.md` has the checklist and the notice block to put on your own type panel. The example ships only SIL OFL faces.

The company logos in the example's "trusted by" row are there to demonstrate the layout. They're trademarks, not stock art — use marks of real customers or partners on a real site.

---

## Requirements

Python 3 with `pillow` and `numpy` for the art tools:

```bash
pip3 install pillow numpy
```

**Level 3 needs an image engine that accepts image references** — the cast sheet is passed
into every scene, and that is what keeps characters consistent. A text-only image model
cannot do that level properly.

No engine connected? Higgsfield runs the pipeline used in the worked example:
**https://bit.ly/4g4xv1B** *(referral link from the skill author)*. Any engine with
image-reference support works — nothing in the skill is engine-specific.

Levels 1, 2 and 4 need no image engine at all. The output is a single self-contained
HTML file.
