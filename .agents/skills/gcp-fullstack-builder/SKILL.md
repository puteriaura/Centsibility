---
name: gcp-fullstack-builder
description: Guides building and deploying a full-stack web app end-to-end on Google Cloud using Claude Code — from a rough sketch or idea to a live, security-reviewed Cloud Run service with a BigQuery/Looker analytics loop feeding back into the next iteration. Structures the work as 5 phases modeled on a real product team (PM sketch, UI/UX prototype, engineering build & deploy, security review, data/analytics insight), using Claude Code's plan mode, subagents, skills, and MCP servers at each step. Use this whenever the user wants to build and deploy something on Google Cloud with Claude Code, or asks how to connect Claude Code to Claude models on Google Cloud's Agent Platform (Vertex AI) — even if they only ask about one phase, e.g. "turn this sketch into a working UI," "set up Claude Code with Vertex AI," "deploy this on Cloud Run," "run a security review before I ship," "hook up BigQuery or Looker to my app," or "use subagents to build the API, ingestion pipeline, and dashboard in parallel."
compatibility: Uses Claude Code features most fully (plan mode, subagents, skills, MCP servers). The phase structure and Google Cloud architecture guidance still apply without Claude Code, just without those specific mechanics.
---

# Building and deploying full-stack apps on Google Cloud with Claude Code

An end-to-end workflow for taking an idea to a deployed, measured application on Google Cloud with Claude Code. It's organized around 5 "hats" a real product team wears — PM, designer, engineer, security reviewer, analyst — because each maps cleanly onto a distinct Claude Code capability. Run the phase that matches the user's actual request; the full pipeline is for when they want the whole thing built.

## Why go phase by phase

A single unstructured prompt like "build and deploy an app on GCP" tends to produce something that runs but skips review and measurement. Moving through the phases below — even quickly — keeps design intent, architecture, security, and analytics from getting silently dropped along the way. Skip phases the user explicitly doesn't need; don't skip them by default just because a shortcut is available.

## The five phases

| # | Phase | Persona | Key Claude Code capability | Output |
|---|-------|---------|------------------------------|--------|
| 1 | Idea → wireframe | PM | Prompting directly from a sketch/image | Low-fidelity prototype |
| 2 | Wireframe → frontend | UI/UX | **Plan mode** | Production-ready UI |
| 3 | Frontend → deployed backend | Software engineer | **MCP + skills + subagents** | Deployed API, data pipeline, dashboard |
| 4 | Review → confident release | Security engineer | **Security review** | Deployed, reviewed app |
| 5 | Usage → insight | Data/growth analyst | **BigQuery/Looker MCP** | Dashboard, feedback into phase 1 |

Before phase 1, Claude Code needs a model to talk to. If the user wants Claude via Google Cloud's Agent Platform (formerly Vertex AI) instead of the direct Anthropic API — common for teams already on GCP, for per-token billing without message caps, provisioned throughput, data residency in their own project, and avoiding API keys to rotate — see `references/vertex-ai-setup.md`. Otherwise skip straight to phase 1.

---

## Phase 1 — PM: idea to wireframe

Start from whatever the person already has: a hand-drawn sketch, a napkin drawing photographed on a phone, or just a rough description. Claude Code can turn this into a clickable low-fidelity prototype directly — attach the image and ask it to render a wireframe prototype from it.

Keep this phase fast and rough on purpose. The goal is something to react to, not a finished product — don't let Claude over-build components or add polish here. Treat the output as a reference for phase 2, not a foundation to build directly on top of.

## Phase 2 — UI/UX: wireframe to production frontend

This is where the app's real pages get built. Two things matter:

1. **Use plan mode.** Instead of letting Claude Code start writing frontend code immediately, have it propose a plan first — which pages, which components, which states — so it can be checked against a design system or brand standard before any code exists. This is a deliberate checkpoint: catching the wrong page structure in a plan is much cheaper than catching it in a diff.
2. **Name the concrete screens up front.** For a typical app that's at minimum a landing/entry screen, a completion/confirmation state, and any dashboard or admin view. Naming these explicitly (rather than saying "build the frontend") gives plan mode something concrete to structure around.

If the user has an existing design system or Figma file, connect a design MCP server here so Claude Code plans against real components and tokens instead of inventing its own. If they don't have one, proceed with sensible defaults and say so.

## Phase 3 — Software engineer: frontend to deployed backend

This is usually the gap for people who've used Claude Code to build things but never deployed on Google Cloud. Three components close it — setup details for all three are in `references/gcp-mcp-and-skills.md`:

- **The Developer Knowledge MCP server** gives Claude Code live access to Google's official docs instead of relying on training data that may be stale. Use it to *design* the architecture first — ask Claude Code to propose the cloud-native backend before writing code, so the shape of the system can be checked before committing to it.
- **Google Cloud skills**, installed as Claude Code plugins, cover *implementing* individual building blocks — e.g. deploying a service to Cloud Run, or wiring Cloud Run to Firestore. Where the MCP server helps pick the architecture, skills execute a specific piece of it correctly.
- **Subagents** let independent pieces of the architecture get built in parallel instead of serially — e.g. one for the API, one for the data-ingestion path, one for the dashboard. This mirrors running a sprint with a small team rather than one engineer working a list top to bottom.

A reference architecture that comes up often for this kind of app (feedback tools and other data-collection apps especially):

```
Frontend → Cloud Run (serverless API)
              ↓
         Firestore (raw operational data)
              ↓
         BigQuery (analytical warehouse)
              ↓
          Looker (dashboards)
```

Cloud Run suits a stateless HTTP API with unpredictable traffic since it scales to zero. Firestore is the operational store the API writes to directly. A pipeline moves data from Firestore into BigQuery for analysis, which phase 5 consumes. Treat this as a reasonable default to propose, not a fixed requirement — confirm current best practice with the Developer Knowledge MCP server rather than assuming this shape fits every app.

Have Claude Code run tests after implementation, before treating the phase as done.

## Phase 4 — Security engineer: review to confident release

Run a security review before deploying, not after. Claude Code has built-in security review capability — invoke it and have it flag issues. At minimum, check for:

- Common web app vulnerabilities (the OWASP Top 10 categories are a reasonable checklist if the user has nothing more specific).
- Cloud-specific scoping: the service account the deployed service runs as should have the *minimum* permissions it needs — e.g. if it only writes to one Firestore collection, it shouldn't have broad database access. Don't let convenience during development (broad roles to dodge permission errors) carry into what actually ships.

Review each fix Claude proposes before accepting it, then re-run the review once rather than assuming a single pass caught everything. Note for the user: having the same session both approve the security review and deploy is convenient for a demo or a solo project, but in a team setting it's usually worth having a second person sign off before deploy — treat that as a call for them to make, not a default to assume.

## Phase 5 — Data analyst: usage to insight

Once the app is live and collecting data, close the loop:

- Google Cloud's **Agent Registry** (part of Agent Platform) catalogs the MCP servers Google Cloud natively supports, including one for **BigQuery** — use it to query collected data directly from Claude Code without hand-writing SQL.
- **MCP Toolbox for Databases** (open source) has a Looker integration — use it to build or consume dashboards over the same data.
- Look specifically at product/UX signals, not just volume — e.g. response time or completion rate — since those are what should feed back into phase 1's next iteration. The dashboard isn't the point; using it to inform what the PM builds next is.

Setup details for both are in `references/gcp-mcp-and-skills.md`.

---

## Running the whole pipeline vs. one phase

If the request is broad ("build and deploy X on Google Cloud"), walk through all five phases in order, treating each phase's output as the next phase's input. If it's about one specific step ("how do I run a security review before deploying," "help me hook up BigQuery to this app"), just do that phase — mention the others only if it clarifies where the request fits into the bigger picture.

## A note on freshness

The Google Cloud–side products named here — the Developer Knowledge API, Agent Platform, the Agent Registry, and specific skill/plugin marketplaces — are recent and evolve quickly. Where the reference files give exact commands, they were verified against current docs at time of writing; if a command doesn't match what's on screen, trust the linked docs over this skill's specifics, and take the concept (what role each tool plays in the pipeline) from here regardless.
