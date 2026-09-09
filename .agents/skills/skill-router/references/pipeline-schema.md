# Registering a New Domain Pipeline

A domain pipeline is a single markdown file under `skill-router/references/pipelines/`.
Three ship with this skill (`fullstack-app.md`, `trading-strategy.md`,
`marketing-campaign.md`) — add a row to `SKILL.md`'s Registered Pipelines
table for each new one. Every pipeline has five parts. Copy this structure,
replace the bracketed content, keep everything else.

```markdown
# Pipeline: [Domain Name]

## Signals

Keywords, deliverable-shapes, or phrasing that identify a request as this
domain. The router scores a request against every registered pipeline's
signal list; this is the list it's scoring against.

- [signal 1 — e.g. "landing page", "marketing site"]
- [signal 2]
- [signal 3-8, enough to distinguish this domain from its nearest neighbor]

**Nearest-neighbor pipelines this could be confused with:** [name them, and
the one distinguishing question that resolves the ambiguity — e.g. "does it
need a backend, or is it static? Static → content/marketing pipeline, not
this one."]

## Stages

Ordered. Each stage:

### Stage [N] — [Name]

**Purpose:** [one line — what this stage produces]

**Done when:** [a concrete, checkable condition — not a vibe. Mirrors the
"### Gate" convention already used in this library's own `four-systems` and
`design-loop` skills. If you can't write a checkable condition, the stage
boundary is probably wrong — merge it into a neighbor.]

**Skills:**

| Skill | Relationship | Why |
|---|---|---|
| `[skill-name]` | parallel | [one line] |
| `[skill-name]` | parallel | [one line] |
| `[skill-a]` / `[skill-b]` / `[skill-c]` | alternatives | [the sub-signal that picks one — e.g. "detected backend language/framework"] |
| `[skill-name]` | depends: Stage [M] | [what it needs from that stage, and why it can't run before it] |

Relationship values, exactly one per row:
- **parallel** — no dependency on another skill in this stage or an earlier
  one; all parallel-tagged skills in a stage are in scope together, not a
  pick-one menu. Dispatch as concurrent subagents when the harness supports
  it (e.g. Claude Code's Agent tool with independent calls in one message);
  otherwise consult in sequence within one context — the tagging is about
  logical independence, not literal concurrency.
- **alternatives** — these skills solve the same stage's problem for
  different contexts and are mutually exclusive. Name the sub-signal that
  decides which one fires (detected language, existing framework, explicit
  user statement). Every alternative not chosen gets an Excluded row in the
  Skill Ledger with reason "alternative not chosen: [why]" — not silently
  dropped.
- **depends: Stage [M]** — cannot be selected or invoked until Stage M's
  done-condition is met, because it needs a specific decision or artifact
  Stage M produces (not just "logically comes later" — if ordering is the
  only reason, it's parallel-eligible once its own stage opens, not a
  dependency).

## Cross-cutting (not stage-bound)

Skills relevant across every stage in this pipeline rather than one of
them — house style, commit conventions, session-learning capture. List
separately; the router keeps these in scope for the whole pipeline instead
of forcing them into one stage's table.

## Notes

Anything a classifier needs that doesn't fit the table: known false-positive
signals, a stage that's often skipped and under what condition that's
legitimate (not silent), sequencing exceptions.
```

## What makes a good signal list

Specific enough to not fire on everything, generic enough to not require
exact phrasing. "app" alone is too broad (matches almost any software
request); "full-stack app", "backend and frontend", "ship this end to end"
is the right altitude. Test a new pipeline's signal list against 2-3
requests that should NOT match it — if they do, tighten the signals or add
a nearest-neighbor disambiguator.

## What makes a good stage boundary

A stage is one unit of "don't start the next thing until this is real."
If you can't write a checkable done-condition for it, it's not a stage —
it's a note inside a neighboring stage. Four to eight stages is the normal
range; more than that usually means two stages that don't actually gate
each other got split for no reason.
