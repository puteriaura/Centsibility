# Neuro — the decision record

A fictional "Duolingo for AI". Live: https://neuro-ai-phi.vercel.app

The rejected options are the useful half. Every one below cost real time.

---

## Level 1 · Website

**Reference:** duolingo.com. Chased its band rhythm and its willingness to let one illustration own a whole screen.

| Decision | Rejected | Why |
|---|---|---|
| Bands at `min-height:640px` | `min(100vh,740px)` | Resolved to 720px and sat 44% full — 405px of dead paper per band |
| Two bands break the grid | Five | More than two and breaking the grid stops reading as a decision |
| Scroll-driven motion only | CSS float loops | Loops read as "a stale image sliding around". The brief became: *it should only move when I scroll* |
| Reach 22–68px, rotation ≤4.6° | 58–190px, 10.5° | The first numbers threw the artwork apart |

**Headline, five drafts:**

1. `Get genuinely good at AI, 5 minutes at a time.` — wrapped to two lines at 50px
2. `Become an AI rockstar` — "rockstar" is 2015 LinkedIn-speak
3. `Become AI native` — fitted one line, but described an outcome
4. `The most fun way to learn AI` — named the *mechanism*, which is the real reason someone opens a 5-minute app
5. **`The Fun Way to learn AI`** — final. "learn AI" italic, per-letter colour cycle

The last move mattered most: the first three sold an *outcome*, the winner sells the *mechanism*, and the product underneath (streaks, hearts, a live lesson) already delivers on "fun".

---

## Level 2 · System

- **Two faces.** Bricolage Grotesque display, Plus Jakarta Sans everything else.
- **`--slate` vs `--slate-text`.** `#7C8FA8` is a border value and fails as text; `#586B84` clears 4.96:1. They stay separate so nobody "simplifies" them together.
- **Two golds, two jobs.** `--gold` review stars only, `--ochre` in-product rewards only.
- **Persimmon on paper measures 3.12:1** — passes AA for large text, fails for body. Which is exactly why it is a 50px headline accent and never a paragraph.

**The italic trap.** Plus Jakarta Sans was loaded upright-only, so `<i>` rendered a browser-synthesised slant. Fixed by requesting the `ital` axis and setting `font-synthesis:none`. Verified with `document.fonts.check('italic 700 50px "Plus Jakarta Sans"')`.

---

## Level 3 · Graphics

**Cast sheet and model sheet first**, then all nine scenes generated against them. That is the only reason four characters stay recognisably the same four characters across nine separate generations.

| Failure | Fix |
|---|---|
| Splitter discarded small fragments — torn scroll, chipped star | Merge sub-threshold parts into the nearest kept sprite. Verify 0 px lost |
| Over-splitting — phone shed its UI bars, owl lost an eye | `min_px` 18,000+, dilation 4, and single characters never split |
| "Transparent background" came back as a *painted* checkerboard, 100% opaque | Demand a flat single colour, then flood-fill from the border |
| Faces came back pale and blank | Name the skin: "warm light-peach, coral blush, dark eyes with white catchlights" |
| Closing mural cropped at the waist at the frame edge | Regenerate demanding FULL BODY with margin below the feet |

**The z-order trap.** The closing wave sat *above* the cast to hide that waist-crop. Flipping the layers alone would have swapped a soft wavy cut for a hard straight one — the fix had to be new art with complete figures, not a CSS change.

**Icons:** a licensed pack recoloured by ranking each icon's fills by luminance onto a three-stop ramp of its track hue. Artwork kept, palette ours, set still reads as one family.

**Fonts:** both shipping faces are SIL OFL. The licence FYI is on the page — see `references/fonts-and-licensing.md`.

---

## Level 4 · Copy

**One line was cut on sight: "2,140 early learners."** Invented. The product has not shipped, so it cannot claim users. Rating text reduced to "4.8 out of 5" and nothing more.

The learning-science evidence is cited for the **method**, with the page saying plainly that it is not evidence for Neuro.

Five principles, each with a real before/after from this build. The magic-copy toggle rewrites every headline live, and the variant table is the artefact that proves the copy system exists.

---

## What the gates caught

Running `tools/check.py` against this build for the first time failed three ways, all real:

1. Two idle animation loops still running
2. **17 shipping assets that never appeared in the Graphics inventory** — every course icon and every brand mark
3. No licence notice on the type set

The motion gate was then correctly narrowed to `#view-site` — the Graphics tab *demonstrates* looping verbs on purpose, and a "you are here" halo is legitimate UI chrome. The law governs the marketing page, not the manuals.
