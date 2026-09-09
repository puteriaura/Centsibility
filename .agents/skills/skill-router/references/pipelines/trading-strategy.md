# Pipeline: Trading Strategy

## Signals

- "backtest", "trading strategy", "alpha", "quant strategy", "trading bot"
- "technical indicator", "portfolio optimization", "hedge my position"
- "options pricing", "prediction market strategy", "crypto strategy"
- names a financial instrument plus a decision rule (buy/sell/hold logic,
  entry/exit conditions, position sizing)

**Nearest-neighbor pipelines this could be confused with:** a request about
paying invoices, subscriptions, or internal revenue reporting is
`finance-billing-ops` territory, not this one — the distinguishing question
is "does this involve a market position or a trading decision, or is it
about money moving through *this* business's own books?" A request to build
a dashboard that happens to show P&L is only this pipeline if the P&L is
from trading activity, not general business accounting.

## Stages

### Stage 0 — Hypothesis / Intake

**Purpose:** turn "I think X predicts Y" into a testable, scoped claim
before any code gets written.

**Done when:** the instrument, timeframe, entry/exit logic, and what
"working" would look like are each stated in one sentence.

**Skills:**

| Skill | Relationship | Why |
|---|---|---|
| `prompt-optimizer` | parallel | same intake role it plays in every pipeline |
| `intent-driven-development` | parallel — conditional | most load-bearing when real capital or an autonomous agent will act on the result; skip for a pure research/backtest-only exercise |

### Stage 1 — Data Integrity

**Purpose:** confirm the data the whole strategy will be judged against is
actually trustworthy.

**Done when:** `data-scrub`'s checklist passes clean, or every flagged gap
(missing bars, timezone drift, survivorship) is explicitly accepted rather
than silently carried forward.

**Skills:**

| Skill | Relationship | Why |
|---|---|---|
| `data-scrub` | parallel | missing bars, timezone drift, stale ticks, duplicate timestamps, survivorship — before anything else touches this data |

### Stage 2 — Signal / Indicator Design

**Purpose:** turn the Stage 0 hypothesis into an implemented, vectorized
signal.

**Done when:** the indicator/signal produces output on real historical data
and its logic traces back to the stated hypothesis, not just "it looked
predictive."

**Skills:**

| Skill | Relationship | Why |
|---|---|---|
| `indicator-design` | parallel | operationalizes a discretionary hypothesis into vectorized pandas |
| `option-pricing` | parallel — conditional | only if the strategy trades options rather than the underlying directly; irrelevant for a pure spot/futures strategy |

### Stage 3 — Backtest Implementation

**Purpose:** a working backtest that actually runs the signal against
history.

**Done when:** the backtest produces a full equity curve and trade log, not
just a summary statistic.

**Skills:**

| Skill | Relationship | Why |
|---|---|---|
| `vectorbt` / `backtesting` | alternatives | `vectorbt` for fast vectorized parameter sweeps across many variants; `backtesting` (the academic/event-driven one) for a single strategy analyzed in depth, including fundamentals (Altman Z, Piotroski, DuPont) when relevant. Sub-signal: is this a broad parameter search, or a deep single-strategy study? |
| `walk-forward-validation` | depends: this stage's engine | needs a working backtest to walk forward through — not a competing engine choice, a validation layer on top of whichever engine was picked |

### Stage 4 — Validation / Bias Audit

**Purpose:** catch the specific ways backtests lie before trusting the
result.

**Done when:** `backtest-review`'s checklist passes clean — no unresolved
look-ahead bias, overfitting, or regime-dependence flags.

**Skills:**

| Skill | Relationship | Why |
|---|---|---|
| `backtest-review` | depends: Stage 3 | audits look-ahead bias, overfitting, unrealistic assumptions, regime-dependence — needs a completed backtest to audit |

### Stage 5 — Risk & Portfolio Construction

**Purpose:** know the strategy's real risk profile, and how it fits
alongside anything else being run.

**Done when:** a risk report exists with Sharpe/Sortino/max-DD/CVaR, and —
if part of a larger book — an allocation decision has been made, not just
implied.

**Skills:**

| Skill | Relationship | Why |
|---|---|---|
| `risk-report` | depends: Stage 3 | Sharpe, Sortino, max DD, CVaR, tail ratio, rolling correlation — computed from the backtest's returns series |
| `portfolio` | parallel — conditional | only if allocating capital across multiple strategies/assets (Markowitz, Black-Litterman, HRP/HERC/NCO); skip for a single standalone strategy evaluated on its own |

### Stage 6 — Adversarial Critique (gate before capital)

**Purpose:** a skeptical, structured attempt to break the strategy before
money follows it.

**Done when:** `strategy-critique`'s findings are addressed, or the user
explicitly accepts the named risk rather than the risk going unmentioned.

**Skills:**

| Skill | Relationship | Why |
|---|---|---|
| `strategy-critique` | depends: Stage 4, Stage 5 | adversarial prop-desk-style review — needs the validated backtest and the risk numbers to critique against, not the raw idea from Stage 0 |

### Stage 7 — Security (conditional branches)

**Purpose:** the specific risk classes that only apply once the strategy
can actually move money on its own or touches a chain.

**Done when:** every conditional branch that applies has been explicitly
checked or explicitly ruled out — not silently skipped.

**Skills:**

| Skill | Relationship | Why |
|---|---|---|
| `llm-trading-agent-security` | parallel — conditional | only if an autonomous agent holds wallet/order authority — prompt injection, spend limits, pre-send simulation, circuit breakers |
| `defi-amm-security` | parallel — conditional | only if the strategy interacts with an on-chain AMM/liquidity pool |
| `evm-token-decimals` / `nodejs-keccak256` | parallel — conditional | only for on-chain strategies handling token amounts or Ethereum hashing directly |
| `prediction-market-risk-review` | parallel — conditional | only if the strategy trades prediction markets rather than conventional instruments |

### Stage 8 — Live Ops

**Purpose:** once live, manage the exposure the strategy actually creates.

**Done when:** N/A as a gate — this stage is ongoing, not a one-time
checkbox; re-enter it whenever exposure changes materially.

**Skills:**

| Skill | Relationship | Why |
|---|---|---|
| `hedge-lab` | parallel — conditional | delta hedging, basis trading, funding-rate capture, cross-exchange arb — only relevant once holding real directional exposure |

## Cross-cutting (not stage-bound)

- `python-patterns` / `python-testing` — most of this cluster is Python; applies throughout implementation and validation
- `error-handling` — cross-cutting within implementation stages
- `git-workflow` — commit conventions throughout
- `ito-baskets` / `prediction-market-oracle-research` — research-only inputs that can feed Stage 0's hypothesis when the instrument is a prediction market, not part of the build itself

## Notes

- Stage 7's four conditional branches all fan out from the same underlying
  question — "does this touch a blockchain, hold live trading authority, or
  trade prediction markets" — worth recognizing as one classification
  decision with several consequences, not four independent checks.
- `strategy-critique`'s dependency on both Stage 4 and Stage 5 mirrors the
  full-stack pipeline's Stage 4 (Security) depending on Stage 3: a gate
  stage that needs completed upstream work to critique, not a parallel
  peer of the stages it reviews.
- Skipping straight from Stage 0 to Stage 3 (writing the backtest before
  auditing the data or designing the signal deliberately) is the most
  common shortcut here — and produces exactly the kind of untrustworthy
  backtest `strategy-critique` and `backtest-review` exist to catch, only
  later and more expensively.
