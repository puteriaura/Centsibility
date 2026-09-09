---
name: agent-harness-debugging
description: Use whenever the user's AI agent, coding agent, or automated workflow is failing, behaving inconsistently, or getting worse over time, and especially when they're considering swapping in a bigger or different model to fix it. Also trigger on debugging long-running or multi-step agent systems, flaky agent runs, agents that report success but didn't actually achieve the outcome, agents that repeat or duplicate work, agents that lose context or forget decisions across sessions, or any request to build eval/regression tests for an agentic system. Walks through a structured harness-first diagnosis (state handoff, environment contamination, tool permissions, outcome grading, long-running work reconciliation) before concluding the model itself is the problem. Trigger even on vague phrasing like "my agent keeps messing up" or "should I try a better model."
---

# Agent Harness Debugging

**Adapted from:** nyk (@nykdotdev)'s field notes on debugging agent harness failures (July 2026). Reworded and restructured as a step-by-step skill — treat the specific fixes as a starting template to adapt to the user's actual stack, not a rigid spec.

## Core idea

When an agentic system misbehaves, the instinct is to reach for a bigger or newer model. Resist that until the surrounding system — the harness: instructions, tools, environment, state handling, and grading — has been ruled out. Swapping models changes several variables at once (interpretation, tool-calling behavior, error recovery), so a run that suddenly passes can look like "the model fixed it" when it actually just got lucky or routed around a still-broken subsystem. That's false confidence, not a fix.

Judge a run by what actually changed in the world — files written, records updated, messages sent — not by whether the agent's final message claims success.

## Skip this for simple cases

This is overkill for a single-turn, tool-free chat exchange with no durable state and no external side effects. Reach for it once the system touches files, credentials, multi-step sessions, or anything with persistent or production state.

## Step 1 — Confirm it's actually a harness problem, not a one-off

Before changing anything, check all four:
- **Repeatability** — does the failure happen again on a fresh run from the same starting state?
- **Isolation** — does it still happen in a clean environment, or only in a workspace with leftover state?
- **Observability** — can you point to the exact last-good step and first-bad step in the trace?
- **Outcome** — is there a check that doesn't depend on the model's own judgment to decide pass/fail?

If the failure reproduces, survives a clean environment, is traceable to a specific step, and fails a real (non-model) check, it's a system issue, not model bad luck. Freeze the model choice and don't revisit it until Step 4.

## Step 2 — Walk the five places agents actually break

Go through these one at a time. For each: change only that one thing, re-run, and write down what happened before moving to the next category.

### 1. State handoff
Long agent tasks rarely run in one unbroken context — sessions end, get compacted, or get picked up by a different worker. Watch for: the agent re-reading files it already checked, quietly reversing an earlier decision, redoing work that was already finished, re-running tests without knowing which ones already failed, or continuing an old plan after the goal changed.
**Fix:** keep a durable record outside the model's context — objective, what's in/out of scope, decisions and why, what's changed, what's been verified, known issues, and the next safe step. Whoever picks up the task next should treat that record as a lead, not gospel — check it against the actual current state of the files/system before acting on it.

### 2. Environment contamination
A dirty workspace can make a correct agent look broken (stale files interfering) or make a broken agent look correct (leftover artifacts giving away the answer). Common culprits: files or branches left from a previous run, cached output, stale running services, reused credentials, occupied ports, or exhausted shared resources.
**Fix:** treat the environment itself as a versioned input. Before a run, note what state it starts in; capture what a "dirty" run left behind before wiping it, so there's a record of what caused the problem. Then compare a run in the existing (possibly dirty) workspace against a run in a verified clean one — if the failure disappears in the clean run, the environment was the cause, not the agent's reasoning.

### 3. Tool boundaries
Don't rely on the model to just "be careful" with powerful tools — enforce limits outside the model instead. Red flags: one credential that can read and write everything, shell access wider than the task needs, unrestricted outbound network access, or an action (refund, publish, delete) with no cap that a single call or an unnoticed retry could repeat.
**Fix:** layer the guardrails — only expose the tools the task needs, validate arguments before they run, use the narrowest permission scope available, isolate the execution environment, separate read/draft actions from write/destructive ones, require approval on the sensitive ones, make destructive external actions idempotent (safe to retry without repeating the side effect), and log every request, decision, and result. The model can propose an action; something outside the model should decide whether it's actually allowed to happen.

### 4. Outcome grading
A confident-sounding completion message is not evidence the task succeeded. Define what "done" actually means before the run — for code, that might be a specific test passing, other tests staying green, or the app still starting; for an operational task, it might be a record existing, a message reaching its destination, or no duplicate action occurring.
**Fix:** write the required outcomes (and the outcomes that must *not* happen) down before execution, and check them with something other than the model's own say-so — a test, a state check, or in genuinely subjective cases, a human reviewer. If the check can't run, treat the task as unverified, not as passed. Let the agent's own "I'm done" message just reflect what the checks actually found.

### 5. Long-running work reconciliation
Work that spans queues, retries, or scheduled runs can produce duplicate or conflicting results if nothing tracks which attempt is authoritative — two pull requests for one task, a stale write overwriting a newer one, a cancelled job whose result lands anyway, or a slow tool result getting used after the task moved on.
**Fix:** give each task a stable identity: a task ID, an attempt number, a current owner, and (for external side effects like sending, paying, or publishing) an idempotency key so a retried action can't repeat its side effect. Before anything commits, reconcile: is this attempt still the current one, is the task still active, has another attempt already produced this outcome, and is the target state unchanged since the attempt started? A retry should repeat the *attempt*, not blindly repeat every side effect it already caused.

## Step 3 — Loop, don't leap

For whichever layer looks suspicious: classify the failure, make one change, re-run, record what happened — then move to the next layer only if that didn't resolve it. Changing more than one thing at a time defeats the point, since it becomes unclear which change actually mattered.

## Step 4 — Only now, consider the model

Once the harness has been walked and stabilized, re-run the same task with the model held constant to confirm the fix actually holds, backed by a regression test that would have caught the original failure. Only after that is it reasonable to test whether a different model changes anything. And when a new model genuinely removes the need for a workaround (say, a planner step that's now redundant), it's fine to remove it — just don't use "the model got better" as a reason to leave state, permissions, grading, or recovery undefined.

## What "done" looks like

Not a vague sense that things are working better. Aim for: one reproduced failure signature, one isolated cause, one specific fix, and one regression test that would catch the original bug if it came back.

## See also

This skill is systemic and retrospective — it's for a harness that keeps producing bad outcomes across many runs, and it explicitly guards against reaching for a bigger model before the surrounding system has been ruled out. For a single agent run that's actively stuck right now (looping, burning tokens, drifting), use `agent-introspection-debugging` instead — its capture/diagnose/recover/report loop is the tactical, in-the-moment complement to the systemic walk here.
