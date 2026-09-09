# The anti-slop system

Slop is the sound of an unwritten rule. A model asked to "write good copy" writes the average of everything it has read, and that average has a very recognisable accent.

This level has three moving parts: **a catalogue, a linter, and a cleanse.** The linter is the part that matters, because it is the only one that can return FAIL.

---

## 1. The catalogue — what a tell actually is

Tells come in five groups, and the fix differs per group. Guessing at "sounds AI-ish" is not a system; these are.

### Vocabulary
Words models reach for and people mostly do not: *delve, leverage, seamless, elevate, robust, unlock, unleash, empower, streamline, cutting-edge, game-changer, revolutionise, transformative, holistic, synergy, bespoke, curated, meticulously, realm, landscape, tapestry, testament, beacon, embark, journey, unparalleled, supercharge, effortlessly, level up.*

The fix is a plainer word, not a synonym for the same word.

### Constructions
Louder than any single word, because they are shapes rather than vocabulary:

| Construction | Example |
|---|---|
| "not just X, but Y" | *It's not just a course, it's a journey* |
| "whether you're X or Y" | *Whether you're a beginner or a pro…* |
| "that's where X comes in" | *That's where Neuro comes in* |
| "more than just" | *More than just another app* |
| "say goodbye to" | *Say goodbye to guesswork* |
| "imagine a…" | *Imagine a world where…* |
| hedged benefit | *helps you to*, *can help you* |
| stacked hedging | *may potentially*, *could possibly* |

**"It's not just X, it's Y" is the single loudest tell in English right now.** If you fix one thing, fix that.

### Punctuation cadence
- Two or more em-dashes inside one sentence
- Semicolons in web copy (almost always wrong register)
- A caveat appended to every claim

### Rhythm
The rule-of-three reflex: *faster, smarter, and better.* One tricolon is rhetoric. Three on a page is a machine.

### Invented proof
Numbers, users, testimonials or ratings the product has not earned. This is the one with a real cost attached — see below.

---

## 2. The linter — the part that can fail

```bash
python3 tools/deslop.py index.html                 # whole page
python3 tools/deslop.py index.html --view view-site   # one tab
python3 tools/deslop.py --text "paste a draft here"
```

It reads only what a visitor can **see** — `<script>`, `<style>` and every tag are stripped first, so it scores the words rather than the markup.

Scores out of 5, one point deducted per failing group. **Exits non-zero below 5/5**, because "mostly clean" is exactly how a page ends up sounding like every other page.

Run it on both sides of a rewrite. A frontier model is very good at removing tells and quite capable of adding new ones while it does, so an unlinted "cleanse" is a coin flip.

### A worked example

The reference build scored **3/5** on its first honest run. Two real hits:

```
punctuation cadence:  two or more em-dashes in one sentence
rhythm:               rule-of-three list  (prompts, agents, and automations)
```

Before:

> Two techniques do the work: **retrieval practice** — recalling a skill instead of rereading it — and **spaced repetition**, which brings a concept back just as you're about to forget it.

After:

> Two techniques do the work. **Retrieval practice** means recalling a skill instead of rereading it. **Spaced repetition** brings a concept back just as you're about to forget it.

Two sentences instead of one nested one. Same information, no cadence tell. Then:

> …you keep the prompts, agents, and automations you built → …you keep **every prompt and agent** you built

Result: **5/5**. That is the whole loop — write, lint, cut, re-lint.

---

## 3. The cleanse

Run the finished copy through a **different model family** with one instruction: strip the tells, keep the meaning, keep the length.

Different families have different accents, and a model is poor at hearing its own. A rival model hears it immediately.

```
Rewrite this so no sentence contains an AI writing tell.
Keep every fact and every number. Keep the length within 10%.
Do not add hedging, do not add caveats, do not add a summary sentence.
Return only the rewritten copy.
```

**Lint the output.** Always. That is the whole reason the linter exists.

---

## The rule with a real cost

> **Never invent proof.**

No user counts, no testimonials, no ratings, no "trusted by N teams" unless every one is true and you can show it.

The reference build shipped `2,140 early learners` and it was cut on sight. The product had not launched. It could not have had 2,140 of anything.

`deslop.py` flags number-plus-noun patterns as **possible invented proof**, and `check.py` fails the build outright on them. Both are deliberately noisy here — a false positive costs you ten seconds, and a false negative is a claim you cannot back.

Specificity outperforms fabricated credibility anyway. *"Five minutes of real prompting problems, marked the second you answer"* beats any invented number, and it has the advantage of being true.
