# Backtesting Theory — Conceptual Framework

## GIGO (Garbage In, Garbage Out)

Even the most sophisticated backtest is useless if the input data is garbage.
Common sources of garbage:

- **Incorrectly adjusted prices** — badly adjusted splits, dividends, and buybacks
  distort returns.
- **Survivorship bias** — using only assets that survive to today ignores
  the ones that went bust and biases returns upward.
- **Look-ahead bias** — using information that wasn't available at the moment
  of the decision (e.g. global statistics instead of rolling ones).
- **Data snooping** — testing 1000 strategies on the same dataset and
  keeping the best one without adjusting for multiple comparisons.

## The Backtesting Trilemma

Every backtest faces three conflicting forces:

```
         Realism
            ╱╲
           ╱  ╲
          ╱    ╲
         ╱      ╲
   Simplicity ――― Robustness
```

- **Realism**: including costs, slippage, market impact, regulatory
  constraints. More realistic = more parameters = more overfitting.
- **Simplicity**: few parameters, clear rules. Simpler = less overfitting
  = less realistic.
- **Robustness**: the strategy works across different markets, periods, and
  regimes. More robustness requires more tests = more degrees of freedom.

You can't maximize everything at once. The art is in the balance.

## The 5 Stages of Backtesting

The framework follows 5 sequential stages:

### Stage 1: Data
Obtain clean, adjusted, unbiased data. Multiple sources for
cross-validation. At least 5 years of daily data (10+ preferred).
Include multiple market regimes (bull, bear, sideways, high/low vol).

### Stage 2: Research
Formulate trading hypotheses grounded in economic or behavioral logic.
Don't do blind data mining — every strategy should have a reason to exist.
Document the expected edge and under what conditions it should work or fail.

### Stage 3: Metrics
Compute the 30+ risk and performance ratios over the IS
(in-sample) period. Don't just look at Sharpe — analyze drawdowns, tails, consistency
across periods, and risk/return from multiple angles.

### Stage 4: Parameterization
Optimize strategy parameters (SMA windows, RSI thresholds, etc.)
within the IS period. Techniques:
- **Parameter sweep**: 2D/3D parameter grid.
- **Monte Carlo**: random sampling of the parameter space.
- **Walk-forward**: out-of-sample validation with sliding windows.

⚠️ The common mistake is optimizing parameters to maximize IS Sharpe and then
presenting that Sharpe as if it were representative. The OOS Sharpe (walk-forward)
is the one that actually matters.

### Stage 5: Validation
Confirm the strategy generalizes out of sample:
- **Walk-forward CV**: IS/OOS with a gap. If OOS Sharpe is much lower than IS,
  there's overfitting.
- **Stress testing**: what happens if the market changes regime? (vol
  shocks, correlation shocks, rate shocks).
- **Forward-looking simulation**: thousands of synthetic paths with Johnson SU +
  copula. Gives a full distribution of possible outcomes, not a single
  number.
- **Portability**: test across different assets, markets, and periods.

## Common Mistakes

| Mistake | Consequence | How to avoid it |
|-------|-------------|---------------|
| Optimizing parameters on the entire dataset | Inflated, non-replicable Sharpe | Walk-forward CV |
| Ignoring transaction costs | High-frequency strategies look profitable | Include commission + slippage |
| Using unadjusted data | Returns distorted by splits/dividends | Use adjusted prices |
| Testing 100 strategies and reporting the best | Selection bias (data snooping) | Penalize for multiple comparisons |
| Not separating IS/OOS | Undetected overfitting | Always keep an OOS period |
| Using global metrics for normalization | Look-ahead bias | Rolling windows exclusively |
| Confusing correlation with causation | Spurious strategies | Require an underlying economic rationale |
