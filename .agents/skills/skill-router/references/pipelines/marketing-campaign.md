# Pipeline: Marketing Campaign

## Signals

- "marketing campaign", "product launch", "go-to-market", "GTM"
- "content calendar", "social media strategy", "brand launch"
- "multi-channel campaign", "launch this on social", "get the word out"

**Nearest-neighbor pipelines this could be confused with:** a single piece
of content ("write me a tweet", "draft a landing page headline") is too
small for this pipeline — that's the Triviality Gate, not a one-stage
version of this plan. A launch that includes building the actual product
site is a Multi-Domain match with Full-Stack App (see that pipeline's
Stage 2 for the design work) — merge rather than duplicating the design
stage here. A request to raise money specifically (not sell a product) is
this pipeline only if outreach is one channel among several; if it's the
whole ask, `investor-materials`/`investor-outreach` may be sufficient on
their own without the full campaign shape.

## Stages

### Stage 0 — Positioning / Intake

**Purpose:** know what's being launched, to whom, and why it's different
before any content gets written.

**Done when:** the offer, audience, and core differentiator are each
stated in one sentence.

**Skills:**

| Skill | Relationship | Why |
|---|---|---|
| `prompt-optimizer` | parallel | same intake role it plays in every pipeline |
| `product-lens` | parallel | pressure-tests the "why" before campaign effort starts |
| `market-research` | parallel — conditional | only if market sizing or category context genuinely bears on positioning; skip for a narrow, already-understood niche |

### Stage 1 — Competitive Landscape (conditional)

**Purpose:** know where this sits relative to alternatives before claiming
a position in messaging.

**Done when:** a scored competitor set and white-space analysis exist, or
the stage is explicitly skipped as not needed.

**Skills:**

| Skill | Relationship | Why |
|---|---|---|
| `competitive-platform-analysis` → `benchmark-methodology` → `competitive-report-structure` | sequential (fixed internal order) | this is already a 3-skill pipeline by the library's own design — `competitive-platform-analysis` scopes the competitor set, `benchmark-methodology` scores it, `competitive-report-structure` assembles the final report. Treat as one unit within this stage, not three independent parallel skills. |

Skip this whole stage — not just exclude individual skills — when the
launch doesn't hinge on competitive positioning (e.g. a category-defining
or internal-audience launch).

### Stage 2 — Brand Foundation (conditional)

**Purpose:** an identity and voice to write from, if one doesn't already
exist.

**Done when:** a brand identity doc and/or voice profile exists, or the
stage is explicitly skipped because both already exist.

**Skills:**

| Skill | Relationship | Why |
|---|---|---|
| `brand-discovery` | parallel — conditional | only for a new or unclear brand identity; skip when the brand is already established |
| `brand-voice` | parallel — conditional | only if no voice profile exists yet from real source material; once built, this becomes a cross-cutting input for every later content stage |

### Stage 3 — Campaign Strategy

**Purpose:** the actual campaign plan — angles, channels, sequencing —
that every later stage executes against.

**Done when:** `marketing-campaign`'s plan names the angle, the channel
mix, and the sequencing across them.

**Skills:**

| Skill | Relationship | Why |
|---|---|---|
| `marketing-campaign` | parallel | the central orchestration skill for this whole domain — audience research, positioning, angle definition, and channel sequencing all live here; later stages largely execute what this stage decides |

### Stage 4 — Content Production

**Purpose:** the actual deliverables — copy, visuals, video — the campaign
will run on.

**Done when:** every channel named in Stage 3's plan has its content
drafted, not just the lead channel.

**Skills:**

| Skill | Relationship | Why |
|---|---|---|
| `content-engine` | parallel | platform-native content systems for X, LinkedIn, TikTok, YouTube, newsletters |
| `article-writing` | parallel — conditional | only for long-form pieces (guides, blog posts) the plan actually calls for |
| `imagegen-frontend-web` / `imagegen-frontend-mobile` | alternatives — conditional | only if the campaign needs generated visual assets; which one depends on whether the product being shown is web or app |
| `video-editing` / `remotion-video-creation` / `manim-video` | alternatives — conditional | only if video is part of the channel mix; pick by what the footage situation actually is (real footage to cut vs. generated/animated from scratch vs. a technical explainer) |

### Stage 5 — Landing Surface (conditional, hands off)

**Purpose:** a page for the campaign to point at, if one doesn't already
exist.

**Done when:** the page is live and matches the Stage 3 positioning — but
this stage's actual work belongs to another pipeline, not this one.

**Skills:**

| Skill | Relationship | Why |
|---|---|---|
| *(none — hand off)* | depends: none, but blocks Stage 6 if incomplete | if a new landing page or product site is genuinely needed, this is a Multi-Domain match: hand off to the Full-Stack App pipeline's Stage 2 (Design) rather than duplicating `frontend-design-direction`/`design-taste-frontend` here. Skip this stage entirely when the destination page already exists. |

### Stage 6 — Distribution

**Purpose:** get the produced content actually published across the
planned channels.

**Done when:** every piece from Stage 4 is scheduled or live on its
intended channel.

**Skills:**

| Skill | Relationship | Why |
|---|---|---|
| `social-publisher` / `x-api` | alternatives | `social-publisher` covers 13 platforms through one abstraction (SocialClaw) — the default choice; `x-api` only when X-specific programmatic control is needed beyond what that abstraction exposes |
| `crosspost` | parallel | adapts one source asset per-platform (X, LinkedIn, Threads, Bluesky) rather than posting identical content — complements rather than duplicates `social-publisher`'s scheduling role |
| `seo` | parallel — conditional | only if there's an owned content/site surface where search visibility matters |

### Stage 7 — Outreach (conditional)

**Purpose:** direct, targeted reach beyond broadcast content.

**Done when:** the target list is qualified and the first touch is sent,
not just compiled.

**Skills:**

| Skill | Relationship | Why |
|---|---|---|
| `lead-intelligence` | parallel — conditional | only if the campaign includes targeted outbound to specific accounts/people, not just broadcast content |
| `connections-optimizer` / `social-graph-ranker` | parallel — conditional | only if warm-intro-based outreach through the user's own network is part of the plan |
| `investor-outreach` / `investor-materials` | parallel — conditional | only if this campaign is fundraising-flavored, not a product launch |

### Stage 8 — Reporting

**Purpose:** know whether the campaign worked.

**Done when:** a dashboard or report exists showing the metrics Stage 3
defined as success.

**Skills:**

| Skill | Relationship | Why |
|---|---|---|
| `dataviz` | parallel | campaign performance dashboards/reports once distribution is live |

## Cross-cutting (not stage-bound)

- `brand-voice` — once built in Stage 2, applies across every content stage rather than being consumed once
- `email-ops` — if the channel mix includes email sequences, applies to Stage 4 (drafting) and Stage 6 (send verification) both

## Notes

- Stage 1's three-skill sequence is the clearest example in this whole
  library of skills that are already a fixed internal pipeline by their own
  design (each one's own description names its position in the sequence) —
  route to it as one unit rather than re-deriving an order for it.
- Stage 5 is deliberately a hand-off, not a duplicate design stage — this
  is the concrete case the Multi-Domain Fallback in `SKILL.md` describes:
  when a launch needs both a built product surface and a campaign, merge
  with the Full-Stack App pipeline rather than running two independent
  design efforts that will disagree with each other.
- The heaviest under-use risk in this domain specifically is Stage 1 and
  Stage 7 — both conditional, both easy to skip by default, and both the
  stages most likely to be silently dropped rather than deliberately
  excluded. The Skill Ledger's job is exactly to make "we decided this
  doesn't apply" visible and distinct from "nobody thought of it."
