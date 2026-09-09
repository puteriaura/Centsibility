# Pipeline: Full-Stack App

The required worked example. Populated with real skills from this library
(not placeholders) — see `SKILL.md` for why. Use this as the template shape
when registering a new domain: same five parts, same table format.

## Signals

- "build a full-stack app", "build me an app", "website plus backend"
- "MVP", "take this from scratch to shipped"
- "backend and frontend", "ship this end to end"
- names a product with users, data, and at least one of: auth, a database, an API

**Nearest-neighbor pipelines this could be confused with:** a static
marketing/landing page with no backend is `frontend-design-direction` +
`design-taste-frontend` territory, not this pipeline — the distinguishing
question is "does anything here need a database or server-side logic?" If
no, this pipeline over-applies (Stages 3-4 would come back almost empty,
which is itself a signal the classification was wrong — see SKILL.md's
Triviality Gate).

## Stages

### Stage 0 — Intake / Clarification

**Purpose:** turn a rough ask into a scoped, checkable brief before anything
downstream depends on a guess.

**Done when:** the request's deliverable, primary users, and success
condition are each stated in one sentence, not implied.

**Skills:**

| Skill | Relationship | Why |
|---|---|---|
| `prompt-optimizer` | parallel | rewrites the raw ask into something the rest of the pipeline can act on without re-deriving intent each stage |
| `product-lens` | parallel | pressure-tests the "why" before build effort starts — catches a request that's solving the wrong problem |
| `intent-driven-development` | parallel | converts ambiguous asks into scoped, verifiable acceptance criteria; most load-bearing when the request is high-impact or touches security/data/migrations |

### Stage 1 — Requirements / PRD

**Purpose:** a scoped capability plan downstream stages can build against.

**Done when:** a PRD/capability doc exists naming scope, constraints,
interfaces, and explicitly unresolved decisions.

**Skills:**

| Skill | Relationship | Why |
|---|---|---|
| `product-capability` | parallel | the actual PRD-to-implementation-ready-plan translation |
| `market-research` | parallel — conditional | only if the product is market-facing/funded; excluded by default for an internal tool or prototype |
| `competitive-platform-analysis` | parallel — conditional | only if a competitive landscape genuinely bears on scope; most MVPs don't need this before Stage 2 |
| `investor-materials` | excluded by default | this is a build pipeline, not a fundraising one — include only if the user explicitly asks for pitch-facing artifacts alongside the build |

### Stage 2 — Design (UX / Architecture)

**Purpose:** the interface and system shape the implementation will follow.

**Done when:** screens/flows and the system's major components are named,
and accessibility/contrast targets are set, not left implicit.

**Skills:**

| Skill | Relationship | Why |
|---|---|---|
| `frontend-design-direction` | parallel | overall product-specific design direction |
| `design-system` | parallel | tokens/consistency scaffold the frontend will consume |
| `laws-of-ux` | parallel | psychology grounding for layout/flow decisions made in this stage |
| `accessibility` | parallel | WCAG 2.2 AA targets set now, not retrofitted |
| `four-systems` / `design-taste-frontend` | alternatives | four-systems for a full four-view brand artifact (website+system+graphics+copy); design-taste-frontend when the deliverable is just the product UI itself. Sub-signal: did the user ask for a documented system, or just a working interface? |
| `api-design` | depends: Stage 1 | resource/endpoint shape follows from Stage 1's named interfaces; sits at the Stage 2/3 boundary — placed here because the shape is a design decision even though it's implemented in Stage 3 |

### Stage 3 — Backend / Implementation

**Purpose:** working code matching Stage 2's shape.

**Done when:** the API/backend runs locally against Stage 2's interface
contract and Stage 1's scoped requirements.

**Skills:**

| Skill | Relationship | Why |
|---|---|---|
| `backend-patterns` / `fastapi-patterns` / `django-patterns` / `springboot-patterns` / `nestjs-patterns` / `laravel-patterns` / `dotnet-patterns` / `golang-patterns` / `rust-patterns` / `quarkus-patterns` / (etc.) | alternatives | mutually exclusive — pick the ONE matching the project's actual or chosen language/framework. Sub-signal: detected stack, or the user's explicit choice. This is the clearest case in this whole pipeline of "same stage, not parallel" — running two framework skills against one codebase isn't thoroughness, it's noise. |
| `postgres-patterns` / `mysql-patterns` | alternatives | pick the one matching the chosen database |
| `redis-patterns` | parallel | not mutually exclusive with the SQL pick — commonly used alongside it, not instead of it |
| `database-migrations` | parallel | schema-change process, independent of which DB was picked |
| `error-handling` | parallel | cross-cutting within this stage regardless of stack |
| `orch-add-feature` / `orch-build-mvp` | alternatives (execution-mode) | not a "what to build" skill like the rows above — a "how the building happens" choice: gated Research-Plan-TDD-Review-Commit via ECC's own orchestration engine, vs. direct implementation using the framework skill(s) above. Sub-signal: does the user want the gated pipeline discipline, or direct output? Both can't run on the same slice of work at once. |

### Stage 4 — Security

**Purpose:** the build doesn't ship with an avoidable class of vulnerability.

**Done when:** `security-review`'s checklist passes clean, or every open
item is explicitly accepted by the user, not silently dropped.

**Skills:**

| Skill | Relationship | Why |
|---|---|---|
| `secure-coding-checklist` | parallel | auth, secrets, input handling, general checklist |
| `django-security` / `springboot-security` / `laravel-security` / `quarkus-security` | depends: Stage 3 | framework-specific hardening — which one applies is fixed by Stage 3's already-chosen framework, not an independent choice made here |
| `security-review` | depends: Stage 3 | reviews the actual diff; can't run before there's a diff to review |
| `healthcare-hipaa-compliance` / `healthcare-phi-compliance` | parallel — conditional | only if the product touches PHI; excluded by default and named explicitly rather than silently — the most common domain-conditional branch in this pipeline |
| `defi-amm-security` / `evm-token-decimals` / `llm-trading-agent-security` | excluded by default | only relevant if the product is a smart contract or holds wallet/trading authority — named here so the router doesn't need to rediscover them, but they don't fire on a normal CRUD app |

### Stage 5 — Testing / QA

**Purpose:** confidence the thing works, expressed as tests, not as "I tried it once."

**Done when:** the framework-appropriate test suite passes and the golden
path has been driven end to end at least once.

**Skills:**

| Skill | Relationship | Why |
|---|---|---|
| `python-testing` / `golang-testing` / `react-testing` / `django-tdd` / `springboot-tdd` / `laravel-tdd` / `csharp-testing` / `rust-testing` / `kotlin-testing` (etc.) | alternatives | mirrors Stage 3's framework pick — same sub-signal decides which one applies |
| `e2e-testing` | parallel | Playwright-based, stack-agnostic enough to run alongside whichever unit-test skill was picked |
| `ai-regression-testing` | parallel | catches the specific blind spot of the same model having written and reviewed the code |
| `browser-qa` | parallel — conditional | UI-heavy apps only; skip for an API-only backend |
| `tdd-workflow` | excluded if redundant | overlaps the framework-specific `*-tdd` skill above when one is already selected — note the redundancy rather than stacking both; keep `tdd-workflow` only when no framework-specific TDD skill exists for this stack |

### Stage 6 — Deployment / Infra

**Purpose:** the app runs somewhere other than localhost, reliably.

**Done when:** the deployed URL serves the same behavior verified in Stage 5,
confirmed live, not assumed from a green CI run.

**Skills:**

| Skill | Relationship | Why |
|---|---|---|
| `deployment-patterns` | parallel | CI/CD, health checks, rollback strategy |
| `docker-patterns` / `kubernetes-patterns` | alternatives — conditional | only if containerizing; which one depends on target scale/infra, and plenty of MVPs need neither |
| `canary-watch` | depends: this stage's own deploy | post-deploy verification — can't run before there's a live URL |
| `dashboard-builder` | parallel — conditional | only if the product needs operator-facing monitoring from day one |

### Stage 7 — Docs / Handoff

**Purpose:** the next person (or next session) can pick this up cold.

**Done when:** a fresh read of the docs would let someone find the entry
point and the key conventions without asking the builder.

**Skills:**

| Skill | Relationship | Why |
|---|---|---|
| `codebase-onboarding` | parallel | architecture map, entry points, conventions |
| `architecture-decision-records` | parallel | captures the *why* behind Stage 2/3 decisions while it's still fresh |
| `living-docs-governance` | parallel — conditional | only for a project expected to live long enough that docs can rot |

## Cross-cutting (not stage-bound)

- `coding-standards` — baseline conventions, all stages that touch code
- `git-workflow` — commit conventions throughout
- `verification-loop` / `delivery-gate` — completion gating on the session itself, independent of any one stage
- `task-observer` / `growth-log` / `continuous-learning-v2` — session-learning capture; runs alongside the pipeline, not part of its deliverable

## Notes

- The "alternatives" rows are the most-often-mishandled part of this
  pipeline: the natural failure mode is running 2-3 framework skills "to be
  thorough," which produces conflicting guidance, not extra coverage. One
  alternative, chosen and logged; the rest excluded and logged too.
- Stage 4's framework-specific security skills and Stage 5's
  framework-specific test skills both depend on Stage 3's pick, not on each
  other — this is a fan-out dependency (one upstream decision, several
  downstream stages that key off it), worth naming explicitly rather than
  writing "depends: Stage 3" three separate times without noticing they're
  the same dependency.
- Not every stage fires on every request. A backend-only API has a thin or
  empty Stage 2 design-surface section; a static prototype may skip Stage 4
  almost entirely. Empty is fine when it's *logged* as excluded with a
  reason — the failure mode this pipeline exists to prevent is silent
  skipping, not skipping itself.
