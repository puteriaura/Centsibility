---
name: design-dna
description: "Codify one specific design you love — a poster, site, deck, or screenshot — into a permanent, reusable, format-agnostic skill. Runs a 7-step forensics process (measure, debate, codify as ratios and refusals, write failing-capable tests, reconstruct-and-diff against the original, emit a new skill folder, report uncertainty) and produces a portable style spec that reproduces the design's identity on completely different content, forever. Use when the user wants to turn a specific reference design into something invocable again and again — \"make this poster's style into a skill\", \"codify this design's DNA\", \"extract the rules from this and save them as a skill\", \"/design-dna\"."
metadata:
  origin: "user-provided (pasted from a Notion page, \"Design DNA: One beautiful design into a permanent skill\"; no repo URL given)"
---

# Design DNA

A style you love, used once, tends to get rebuilt from memory next time — a little further off each pass. This skill exists to stop that drift: point it at one design, and it produces a permanent, checkable spec that reproduces that design's identity on completely different content, indefinitely, without re-deriving it from vibes.

It is not a report. Running this skill produces a **new, independent skill folder** — a second thing you can invoke on its own, forever after, on unrelated content.

## How to run it

You need exactly one reference design (an image, a live page, a screenshot, a deck, a poster — any single medium). Feed that reference together with the complete contents of `PROMPT.md` to a model, ideally in an isolated/fresh context so the analysis isn't colored by whatever else the surrounding conversation was doing. `PROMPT.md` is not a summary of the process — it **is** the process: a complete, self-contained analyst prompt. Run it as given, in order, and show the work at each step, exactly as it instructs.

If the current session's Agent tool is available, spawning this as a dedicated sub-agent (rather than running it inline) is the closer match to the isolation the source material calls for — the same "fresh context" principle used by `santa-method` and `design-loop`.

## The seven steps

`PROMPT.md` has the full instructions for each of these; this is only the map:

1. **Observe** — flat, literal measurement of the reference. No interpretation yet.
2. **Debate it with yourself** — a Maximalist pass (list everything) against a Minimalist pass (name only the 3-9 moves that are load-bearing), adjudicated by one question per property: *if I changed this value, would the output stop looking like the reference?*
3. **Codify** — write `dna.json`: the full, exhaustive record. See `design-dna.schema.json` below.
4. **Write tests that can fail** — 8-12 binary, measurable checks. "Feels premium" is not a test; "accent colour covers under 8% of the canvas" is.
5. **Reconstruct and diff** — rebuild the original from the spec alone, with the reference put away, then list every difference. This is the only honest completeness check that exists, and it's the step most likely to get skipped.
6. **Emit the skill** — write the new skill folder (structure below), compiling `dna.json` down into a 2KB-capped `PROMPT.md` for that new skill specifically. The cap is deliberate: material in the middle of a long prompt is recovered worse than material at either end, so a hard limit forces the load-bearing 3-9 moves to actually be chosen rather than everything kept "just in case."
7. **Report uncertainty** — list every value that was inferred rather than measured, and every rule under 70% confidence. That's where the reproduction will drift first.

The recurring theme across all seven steps: identity lives in **ratios, not values**, and in **refusals, not just permissions**. "The headline is 96px" is nearly worthless on its own; "the headline is 8x the body, never under 6x" is the actual signature. A ban steers harder than an added rule, because it can rule out an entire space in one line — see `PROMPT.md`'s "RULES FOR YOU, THE ANALYST" section.

## The record vs. the payload

Two artifacts, deliberately not merged:

- **`dna.json`** — the exhaustive record. Any size, because a compiler (or you, later) does not sample. Never pasted into a prompt directly.
- **`PROMPT.md`** (of the *emitted* skill, not this one) — the compiled, 2KB-capped payload actually shown to a model. Compile it from `dna.json`; don't hand-maintain it separately, or the two will drift apart.

This split is the same "compile, don't paste" idea behind why *this* skill also ships both a schema (`design-dna.schema.json`) and a prompt (`PROMPT.md`) as separate files rather than one blended document.

## Files in this skill

- **`SKILL.md`** — this file.
- **`PROMPT.md`** — the complete 7-step analyst prompt, installed verbatim from the source material. This is the file to actually hand to a model.
- **`design-dna.schema.json`** — a JSON Schema for `dna.json`, reconstructed field-by-field from the illustrative shape and the Step 3 key list in `PROMPT.md`. The source material references a fuller schema with per-field descriptions living at this same path; that original wasn't available to reproduce, so treat this file as a best-effort rebuild, not a copy — the shapes should be right, some descriptions are inferred rather than sourced.

**Not included:** `design-dna-card.html`, a decorative visual banner the source material references at this same path. No source content for it was available, and it isn't load-bearing for the skill's function, so it was omitted rather than fabricated.

## What gets emitted

Step 6 writes a new folder named after `meta.slug`, structured as:

```
<slug>/
  SKILL.md        how to use this style
  PROMPT.md       the 2KB payload — what actually goes in a context window
  dna.json        the full record — never pasted into a prompt
  reference/      the original reference, kept forever
  example/        one worked output, the canonical proof
  tools/check.py  the Step 4 tests, automated, exits non-zero on failure
```

That new folder is a fully independent skill. Running `design-dna` again on a second reference produces a second, unrelated skill — never a variant of the first. One skill per style; the average of two good designs is a bad design.

## Related Skills

- **design-loop** — a different craft-verification loop (builder + fresh-context critics, all must pass). The two compose: a design codified here can supply `design-loop`'s craft critic with a measured rubric instead of one written once per task type.
- **design-teardown** — the nearest sibling. Both do forensics-on-a-reference into a checkable record, but `design-teardown` measures *live rendered* pages via computed CSS and produces a comparison report; `design-dna` works from any single visual reference and produces a new, standalone skill.
- **four-systems** — builds a 4-page brand system (Website/System/Graphics/Copy). Running `design-dna` against an existing brand's site is one way to extract that brand's system page before building the other three.
- **design-taste-frontend** — shares the general concern of visual identity and taste; `design-dna` is narrower and more mechanical (one reference, checkable rules) rather than general aesthetic judgment.
- **santa-method** — Step 5's reconstruct-and-diff is a solo, single-reference version of the same completeness principle Santa Method applies with two independent adversarial reviewers: a spec that has never been used to rebuild its own source has never actually been tested.
