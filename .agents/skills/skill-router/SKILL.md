---
name: skill-router
description: Master routing skill for complex, ambiguous, or multi-part requests — scans the FULL available-skills list instead of pattern-matching on the first familiar name, classifies the request into one or more domains, builds an ordered stage pipeline (not just a flat skill list), and produces a Skill Ledger that justifies every inclusion AND exclusion so nothing relevant gets silently skipped. Use when a task is large, spans several domains, or the user asks "which skills apply here", "make sure you use everything relevant", "route this", "plan this out before starting", "/skill-router". NOT for a single trivial edit, a direct factual question, or a request that already names the one skill it needs — forcing a pipeline onto a one-liner is the same overbuilding mistake this skill exists to prevent on the other axis.
metadata:
  version: 1.0.0
  origin: ECC
---

# Skill Router

A large skill library fails quietly in one specific way: not by having no
relevant skill, but by having several, and only one of them getting used.
The model finds a plausible match, invokes it, and stops looking — the
other four skills that were equally relevant never get a chance, and
nothing in the transcript says they were even considered. This skill is the
fix: a routing discipline that runs *before* implementation starts, scans
everything, and leaves a paper trail for what got included and what got
deliberately left out.

It is not a bigger hammer for every task. See the Triviality Gate below —
skipping this skill correctly is as much its job as running it correctly.

## Triviality Gate — check this first

Bypass everything below and just do the task if it's completable in under
~3 tool calls with no real ambiguity (the same threshold `blueprint` uses
for its own trigger gate). A typo fix, a single-function rewrite, a direct
factual question — none of these need a stage plan. If, partway through
Classification, a "matched" domain's stages come back almost entirely
`excluded — not applicable`, that's a signal the task was trivial and the
classification over-applied; drop back to direct execution rather than
performing a pipeline around a one-line change.

## The loop

**1. Index.** Read the full available-skills listing injected into context
this turn — not the first few that pattern-match, all of them. Extract
every skill whose description plausibly overlaps the request. This
candidate set is what the Skill Ledger (below) gets built from; a skill
that was never a plausible candidate doesn't need a row.

**2. Classify.** Score the request against every registered pipeline's
Signals list (`references/pipeline-schema.md` defines the format; see
Registered Pipelines below for what's currently registered). See
Classification Rule below for the exact branching.

**3. Plan.** Pull the matched pipeline's stage table. For each stage, take
every candidate skill from Step 1 whose concern matches that stage, and tag
its relationship to the others in that stage: **parallel**,
**alternatives**, or **depends: Stage N** (defined in
`references/pipeline-schema.md` — read it before building a plan, the
definitions matter more than they look).

**4. Ledger.** Produce the Skill Ledger (format below) before doing any
stage's work. This is the mechanism that makes "never silently skip"
checkable instead of aspirational.

**5. Gate and execute.** Work stage by stage. Don't open Stage N+1 until
Stage N's "Done when" condition is met — the same discipline this
library's own `four-systems` ("### Gate — do not go to Level 2 until") and
`design-loop` (its four numbered phases) already use internally; this
skill applies that pattern across domains instead of within one skill.
Within a stage, run every `parallel`-tagged skill (concurrently via
subagents when the harness supports it, otherwise in sequence within one
context — the tag is about logical independence, not literal concurrency),
resolve `alternatives` by their stated sub-signal and log the ones not
chosen, and hold any `depends:` skill until its named stage is actually
done.

## Classification Rule

1. Extract the request's primary deliverable (what's being produced or
   changed) and any explicit domain words.
2. Compare against every registered pipeline's Signals list. This is a
   judgment call the model makes directly against each pipeline's declared
   signals — not a literal scoring algorithm — but make the call
   explicitly, one pipeline at a time, rather than eyeballing the whole set
   at once.
3. Branch:
   - **Exactly one pipeline matches** → use it.
   - **Zero pipelines match** → No-Match Fallback.
   - **Two or more match** → Multi-Domain Fallback.
4. Apply the Triviality Gate before committing to either fallback — a
   no-match result is sometimes "this is genuinely novel" and sometimes
   "this was too small to need a pipeline at all."

### No-Match Fallback

No registered pipeline fits (see Registered Pipelines below for current
coverage — most domains in this library don't have one yet). Don't drop back to ad-hoc
skill selection — that's the exact failure mode this skill exists to
prevent. Instead run the same discipline against a generic three-stage
shape:

- **Clarify** — what is this, who's it for, what does done look like
- **Execute** — the actual work
- **Verify** — did it hold up

Still do Steps 1 and 4 (index the full candidate set, produce a Ledger)
against these three stages. The generic shape is weaker than a registered
pipeline — it won't know framework alternatives or fan-out dependencies —
but it keeps the core discipline (scan everything, justify exclusions)
working even for a domain nobody's registered yet.

### Multi-Domain Fallback

The request genuinely spans two or more registered pipelines (e.g. "build
this app, then run a launch campaign for it"). Do not silently pick one and
drop the other, and do not interleave them unexamined. Instead:

1. Classify and plan each matched domain independently, in full.
2. Merge shared/duplicate stages (e.g. two pipelines each opening with
   their own intake stage — collapse to one).
3. Sequence the combined set with explicit ordering logic (usually:
   dependencies win — you can't market what doesn't exist yet — but state
   the ordering reason rather than assuming it).
4. Say out loud that this is a merged multi-domain plan before executing
   it. A user who only meant one of the two domains needs the chance to
   say so before both run.

## The Skill Ledger

Produce this once, after Plan and before Execute. Only skills that were
actual Step-1 candidates get a row — this is an audit trail for what was
considered, not a report against the whole library.

```markdown
## Skill Ledger — [task]

**Domain(s) matched:** [pipeline name(s), or "no registered match — generic shape used"]

| Skill | Stage | Status | Reason |
|---|---|---|---|
| accessibility | Design | Included | WCAG AA required for this UI |
| laws-of-ux | Design | Included | parallel — grounding for the layout decisions |
| fastapi-patterns | Backend | Included | alternative chosen — stack is Python/FastAPI |
| django-patterns | Backend | Excluded | alternative not chosen — wrong framework for this stack |
| healthcare-hipaa-compliance | — | Excluded | domain not present — product doesn't touch PHI |
| tdd-workflow | Testing | Excluded | redundant — python-testing already covers this stack |
```

Keep reason strings short and drawn from a small vocabulary where possible
(`alternative not chosen: [why]`, `redundant with [skill]`, `domain not
present`, `conditional — not met here`, `not applicable to this task's
scope`) — the point is a fast, honest record, not a essay per row.

## Registered Pipelines

| Domain | File | Signals (short) |
|---|---|---|
| Full-Stack App | `references/pipelines/fullstack-app.md` | app/website/MVP with backend + frontend |
| Trading Strategy | `references/pipelines/trading-strategy.md` | backtest/alpha/indicator/portfolio/hedge |
| Marketing Campaign | `references/pipelines/marketing-campaign.md` | campaign/launch/GTM/content calendar |
| Mobile App | `references/pipelines/mobile-app.md` | iOS/Android/Flutter/React Native app |
| Enterprise Operations | `references/pipelines/enterprise-operations.md` | carriers/customs/demand planning/scheduling/quality/returns/energy |
| Homelab / Network Infra | `references/pipelines/homelab-network.md` | VLANs/Pi-hole/WireGuard/router config/BGP |

Everything not listed here falls to the No-Match Fallback. This table is
what Classification Step 2 actually checks against — keep it in sync with
`references/pipelines/`.

## Registering a new domain

Read `references/pipeline-schema.md` for the exact five-part structure
(Signals, Stages with Done-when + skill table, Cross-cutting, Notes), add a
new file under `references/pipelines/`, and add a row to the table above.
The three shipped pipelines are the model — same structure, filled in with
real skills from this library rather than placeholders, since the library
already exists and a placeholder version would be strictly less useful than
the real one.

## On "always loaded first"

This skill can't literally intercept every message before anything else
runs — Claude Code doesn't expose that hook to skill authors. What it can
do is fire reliably on the shape of task where under-use actually happens
(the description above is tuned for that) and apply real discipline once
it fires. For a harder guarantee, pair it with a CLAUDE.md instruction —
the same pattern `task-observer`'s own reference docs recommend for its own
reliable activation:

```
For any non-trivial engineering or creative task — multi-part, spanning
more than one domain, or where you're unsure which skills apply — invoke
skill-router before starting work.
```

This wasn't added automatically; it's a one-line addition to global
CLAUDE.md if wanted, not something to make unilaterally.

## Related Skills

- `orch-pipeline` — the closest existing architecture in this library: a
  shared gated-pipeline engine (Research-Plan-TDD-Review-Commit) with its
  own size classifier and agent map, for the `orch-*` family. This skill
  generalizes that same Layer-1-engine-plus-Layer-2-pipelines shape across
  every domain in the library, not just single-feature software changes —
  and the full-stack pipeline's Backend stage explicitly offers
  `orch-add-feature` / `orch-build-mvp` as an execution-mode alternative,
  not a competitor.
- `ecc-recipes` — adjacent but different axis: maps a workflow to the right
  ECC *command group* (slash commands) with run-order, advisory only. This
  skill maps a request to the right *skills*, across the whole library, and
  is meant to actually run the plan, not just recommend one.
- `prompt-optimizer` — a natural Stage 0 input: rewrites a raw ask into
  something actionable before this skill's classification step runs
  against it. Already listed as a Stage 0 skill in `fullstack-app.md`.
- `skill-scout` / `find-skills` — for "does a skill for X exist at all,"
  searched locally, on the marketplace, or on skills.sh. This skill assumes
  the candidate skills already exist locally and are just being under-used;
  if a stage genuinely has no matching skill, that's this library's cue to
  hand off to one of these two instead of leaving the stage empty.
- `blueprint` — source of the Triviality Gate's threshold (fewer than 3
  tool calls / single-PR-sized), reused here rather than re-invented.
- `four-systems`, `design-loop` — source of the stage-gating pattern
  ("Done when" / binary gate before advancing) this skill applies across
  domains instead of within one skill.
