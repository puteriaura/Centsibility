# Ratios Reference

Each ratio is implemented in `scripts/ratios.py` as a flat function
(no classes), numpy-vectorized, accepting scalars and 1-D arrays.

## Return-Type Convention

| Ratio | Return Type | Reason |
|-------|----------------|-------|
| CAGR, Vol, Sharpe, Sortino | Linear | Standard annualization |
| VaR, cVaR (all), R², Beta, IR, TE | Linear | ML estimation / regression |
| Payoff, Profit Factor, WinLoss | **Log** | Asymmetric property of log returns |
| Rachev A/B/C, CSR, OWR, OLR | **Log** | Course material, slides 82-86 |
| Kelly | **Log** | Course notebooks `getKelly()` |
| Risk of Ruin | Linear | Course notebooks `RoR()` / `RoRemp()` |

## Warnings (from the course material)

1. **Calmar degenerates over time**: over 20+ years, CAGR tends toward 5-7%
   and MaxDD settles around ~40%, so Calmar ≈ 0.1 for most
   strategies. Use it only for comparisons over the same horizon.

2. **Kurtosis ≠ fat tails**: high kurtosis can mean concentration
   around the peak, not necessarily heavier tails. Always check the
   actual tail quantiles.

3. **Normal VaR vs Johnson SU**: Normal consistently **underestimates** VaR
   (underestimates tail risk). Johnson SU gives approximately zero error
   (neither systematic over- nor underestimation). cVaR shows the opposite
   bias: Normal **overestimates** cVaR.

4. **Rachev A vs B vs C**: most libraries only implement A
   (a simple quantile ratio). The course material, slides 82-85, introduces
   B (tail means) and C (KDE-weighted areas) for richer information.

5. **Linear vs log returns for trade statistics**: payoff ratio,
   profit factor, and win/loss ratio MUST be computed on log
   returns (slides 77-80). Using linear returns introduces asymmetry bias.

6. **Look-ahead bias in rolling windows**: z-score normalization and
   range bounding must use a **rolling** window, not a global one, to
   avoid data leakage.

7. **Cumulative return convention**: `cumulative_returns(r)[i]` = cumulative
   return after observing returns `r[0]..r[i]`. The last element
   includes all returns.

8. **Rolling Sharpe**: use a TTM window. Individual Sharpe values
   are noisy; analyze the distribution (histogram + KDE) over the rolling
   series.
