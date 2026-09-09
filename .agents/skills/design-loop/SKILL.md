---
name: design-loop
description: Takes a goal and a real-world reference, extracts what actually makes the reference good, then runs builder and three fresh-context critics on every piece until all three agree ours wins. Triggers on "/design-loop", "design loop", "run the critic loop", "loop this against".
metadata:
  origin: user-provided (pasted from a Notion page, "The Design Loop: Free Guide"; no repo URL given)
  credit: adaptation of the "Gauntlet Loop", invented by Matt Shumer
---

# Design Loop

Source: pasted verbatim by the user from a private Notion page ("The Design Loop: Free Guide"). This method is an adaptation of the **Gauntlet Loop**, invented and named by Matt Shumer (the original: a Three.js FPS built from a single prompt). See the source Notion page for links to his founding post and the original prompt on GitHub.

Reserve this for a hero asset, not a whole site — every round is a build plus three judgments, and it is genuinely token-hungry. One publicly reported run (an F1 game, the extreme end of scope) cost ~$1,200 in API spend across 1.7B tokens and 137 agents over 19 hours. Your weekly limit is the real hard stop; watch the run and stop it yourself rather than trusting any in-context cost estimate.

Four phases: interview, preflight, teardown, loop. Do not skip ahead. Do not start building during phases 1 to 3.

## Phase 1: Interview

Ask exactly these three, together, then stop and wait.

1. What are you building, and how long or how big?
2. Name something that already does this brilliantly. A site, a video, a doc, anything I can open. If nothing comes to mind, say skip.
3. Any files I should work from? Design system, brand doc, script, existing draft.

If they name something vague ("Apple's website", "good SaaS design"), push once for the specific page or file. A vague bar is the number one reason this method fails: the critic invents a comparison and approves everything on round one.

If they say skip on question 2, propose three candidate bars, one line each on why, and wait. If they do not answer, take the hardest one.

## Phase 2: Preflight

A check, not a question. Run it before any work and report in one block.

- Fetch the bar now. Screenshot the URL or read the file. If it is blocked or missing, say so and ask for another.
- Confirm you can render our output: screenshots for a site, a filmstrip of frames for animation, a PDF render for a doc. No render means no craft critic.
- Name any generation tools the goal needs (image, video, voice) and confirm they are connected.
- Confirm the input files exist: design-system.md, brand doc, script.

Then print: what is working, what is missing, and **which critic goes blind** if something is missing. Never carry on quietly with a critic that cannot see.

## Phase 3: Teardown

Read the reference properly and write 5 to 7 mechanisms to `bar.md`.

Mechanisms, not adjectives. "Feels premium" is useless. These are useful:
- headline is 5x body size, three type sizes total
- one accent colour, used at most twice per screen
- motion always resolves in one direction
- nothing animates for under 400ms
- whitespace above the fold is at least 40% of the frame

Every line must be something a critic can check by looking. Show `bar.md` to the user before continuing.

## Phase 4: Loop

Split the goal into the smallest pieces that can be improved and judged on their own. You choose the pieces. Keep it to three or four unless told otherwise, because every extra piece multiplies the run.

For each piece: fan out a builder, then three critics, each with fresh context and no knowledge of how the builder worked.

- **Brief critic** judges against the stated goal only. Does it do the thing? Ignore aesthetics.
- **System critic** judges against `design-system.md` only. Objective adherence.
- **Craft critic** judges against `bar.md` and rendered output only. Put ours next to the reference blind with labels stripped, say which is better, name the single biggest gap.

Write each critic's brief yourself, adapted to this specific goal. Do not reuse generic wording across different goals.

Rules:
- Critics are harsh. Praise is not useful.
- Critics judge rendered output, never the code. Reading the implementation makes a critic evaluate intent instead of result.
- Binary verdicts, not scores. Scores drift upward every round.
- All three must pass. Any fail goes back to the builder with the single biggest gap named.
- No fixed round count. The exit is winning, or the user stopping the run.

Keep a live progress page updating as work evolves: piece status, each critic's verdict, gap history, round count.

## Cost

There is no reliable self-reported token cost, so do not pretend to show one. Show round count and elapsed pieces instead.

If the user names a ceiling, treat it as a checkpoint: pause and ask before continuing past it. Tell them plainly that the real brake is them watching and stopping the run.

## What breaks this

- A vague bar. By far the most common failure.
- The builder judging its own work. Critics need fresh context.
- A soft critic. Binary job, not a score.
- A fixed round count. The exit is winning.
- Over-specifying. Every extra instruction is one fewer decision the model makes with its own judgment.

## The three critics (reference)

The three roles are fixed so they never converge into the same opinion, but each one's specific brief is written per run — "does it hit the brief" means something different for an animation than for a pricing page.

| Critic | Judges against | Suggested model tier | Why |
|---|---|---|---|
| Brief | The stated goal only, ignoring aesthetics | Lighter/mid tier | Simple judgment, no vision needed |
| System | `design-system.md` only | Lighter/mid tier | Mechanical adherence checking |
| Craft | `bar.md` and rendered frames, never the code | Strongest available | Never downgrade this one — a cheap craft critic approves everything and the loop dies on round one |

Note: this model-tiering table is guidance from the source page, not an instruction encoded elsewhere in this file. If invoking critics as subagents in Claude Code, the Agent tool's `model` parameter can implement this directly (e.g. `model: "haiku"` for Brief/System, omit or set the strongest available for Craft).

## Related Skills

- `design-teardown` — a ready-made way to do Phase 3's teardown when the reference is a live website: it measures real computed CSS instead of eyeballing, producing exactly the kind of checkable mechanism list `bar.md` needs
- `four-systems` — shares the "teardown before you build" discipline (its own Level 1 gate) and the "binary gate, no fixed round count" philosophy; a natural builder role for this loop's pieces
- `design-taste-frontend` — another candidate for the builder role when a piece is a landing page or UI surface
- `santa-method` — the closest existing structural analog in this marketplace: independent adversarial reviewers that must all pass before output ships, same "fresh eyes, no shared context with the builder" principle
- `design-dna` — codifies a reference into a permanent, standalone skill whose `PROMPT.md` is already the kind of checkable mechanism list Phase 3 writes to `bar.md`; run it on the bar once and reuse the output across many loops instead of re-deriving mechanisms each time
- `skill-router` — cites this skill's four gated phases as precedent for its own cross-domain stage-gating (don't open the next stage until the last one's done-condition is real, not assumed)
