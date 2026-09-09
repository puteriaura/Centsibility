# Pipeline: Enterprise Operations

Deliberately flatter than this file's siblings — see Notes. Most requests in
this domain are a single operational decision needing expert input, not a
multi-stage build.

## Signals

- "carrier rates", "freight", "customs classification", "tariff", "duty optimization"
- "safety stock", "demand forecast", "replenishment", "SKU"
- "production schedule", "changeover", "bottleneck", "OEE"
- "non-conformance", "NCR", "CAPA", "supplier quality", "root cause analysis"
- "returns", "reverse logistics", "warranty claim", "disposition"
- "energy procurement", "tariff optimization", "demand charge", "PPA"

**Nearest-neighbor pipelines this could be confused with:** Marketing
Campaign — both can involve "getting a product to customers," but this
pipeline is about physical-goods operations (moving, storing, sourcing,
scheduling), not promotion. Trading Strategy — both involve risk and
numbers, but this pipeline is about physical/operational risk, not market
positions. If a request is genuinely about both (e.g. "our returns process
is broken AND it's hurting our brand") that's a Multi-Domain match, not a
sign this pipeline is the wrong fit.

## Stages

### Stage 0 — Situation Framing

**Purpose:** know which functional area(s) the question actually touches
and what's actually being optimized for (cost, compliance, service level,
speed) before reaching for a specialist.

**Done when:** the decision being made and its binding constraint are each
stated in one sentence.

**Skills:**

| Skill | Relationship | Why |
|---|---|---|
| `prompt-optimizer` | parallel | same intake role as every other pipeline |

### Stage 1 — Specialist Consultation

**Purpose:** the actual expert guidance for whichever functional area(s)
Stage 0 identified.

**Done when:** every functional area the situation touches has been
consulted, not just the first one that seemed relevant.

**Skills:**

| Skill | Relationship | Why |
|---|---|---|
| `carrier-relationship-management` | alternatives (by functional area) | carrier portfolios, rate negotiation, RFPs, carrier scorecarding |
| `customs-trade-compliance` | alternatives (by functional area) | HS classification, Incoterms, FTA utilization, restricted-party screening |
| `inventory-demand-planning` | alternatives (by functional area) | demand forecasting, safety stock, ABC/XYZ analysis, seasonal transitions |
| `production-scheduling` | alternatives (by functional area) | job sequencing, line balancing, changeover optimization, TOC/drum-buffer-rope |
| `quality-nonconformance` | alternatives (by functional area) | NCR lifecycle, root cause analysis, CAPA systems, SPC interpretation |
| `returns-reverse-logistics` | alternatives (by functional area) | RMA, grading, disposition economics, return-fraud detection |
| `energy-procurement` | alternatives (by functional area) | tariff optimization, demand charge management, PPA evaluation |

"Alternatives (by functional area)" here doesn't mean mutually exclusive
the way a backend-framework choice is — it means the sub-signal is *which
functional question is actually being asked*, and more than one can be
in scope together when the situation is genuinely cross-functional (e.g. a
single SKU with both a quality issue and a carrier dispute pulls in both
`quality-nonconformance` and `carrier-relationship-management` in
parallel, not as competing alternatives).

### Stage 2 — Synthesis

**Purpose:** turn one or more specialist perspectives into a single
recommendation, since Stage 1 may return more than one angle on the same
situation.

**Done when:** a clear recommendation exists that accounts for every
specialist consulted, not just a list of separate opinions stapled
together.

**Skills:**

| Skill | Relationship | Why |
|---|---|---|
| *(no dedicated skill)* | depends: Stage 1 | synthesis across specialist domains is a judgment call this pipeline doesn't have a dedicated skill for — name it as a real step rather than skipping straight from consultation to answer |

### Stage 3 — Execution Tracking (conditional)

**Purpose:** for a decision that becomes an ongoing workflow rather than a
one-time call.

**Done when:** N/A as a one-time gate — ongoing; re-enter when
circumstances change materially (a new carrier contract cycle, a
recurring NCR pattern, a seasonal demand shift).

**Skills:**

| Skill | Relationship | Why |
|---|---|---|
| `dashboard-builder` | parallel — conditional | only if the decision needs a recurring operational dashboard (e.g. carrier scorecards, OEE tracking) rather than being a one-time call |

## Cross-cutting (not stage-bound)

None specific to this domain — unlike the software-build pipelines, there's
no shared implementation-language or commit-convention layer here.

## Notes

- This pipeline is intentionally three stages, not eight. Forcing extra
  stage boundaries onto a domain that's genuinely "consult a specialist,
  synthesize, maybe track it" would be the same overbuilding mistake this
  whole skill exists to prevent on the *build* side — a stage needs a real,
  checkable done-condition to earn its place (per
  `references/pipeline-schema.md`), and most of what would separate "Stage
  1a" from "Stage 1b" here is just which specialist skill fires, not a real
  sequential gate.
- All seven Stage 1 skills follow the same authored pattern in this
  library ("informed by [role] with 15+ years experience," codified
  frameworks rather than general advice) — worth knowing that pattern
  exists if adding an eighth specialist skill to this cluster later, for
  consistency.
- The "alternatives (by functional area)" relationship used here is a
  genuine third variant beyond the two already named in
  `pipeline-schema.md` (pure mutual-exclusion vs. pure independence) — it's
  parallel-when-the-situation-is-cross-functional, alternative-when-it
  isn't, decided by the situation itself rather than by a fixed sub-signal
  like "detected stack." Worth folding into the schema doc if a fourth
  pipeline needs the same shape.
