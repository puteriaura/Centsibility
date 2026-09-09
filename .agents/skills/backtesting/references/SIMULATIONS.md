# Simulations — Johnson SU + t-Copula Pipeline

## Pipeline

The simulation pipeline follows the course material (slides 70-76, TP-Libs
ej5-ej6-ej9):

```
historical returns → fit marginal (Johnson SU) → transform to U(0,1) via CDF
→ fit t-copula (correlation matrix P, df) → sample from the t-copula
→ back-transform via PPF (Johnson SU) → add drift → wealth paths
```

### Step by step

1. **Fit marginal**: for each asset, fit a Johnson SU distribution to
   its historical returns. Johnson SU captures skew and fat tails
   better than any standard parametric distribution.
2. **Transform to U(0,1)**: apply the Johnson SU CDF to the returns.
   The result is uniform [0,1] values that preserve the ordinal
   dependence between assets.
3. **Fit copula**: on the U(0,1) values, fit a t-copula that captures
   the dependence structure (correlation + tail dependence).
4. **Sampling**: sample from the t-copula to generate N paths × horizon.
5. **Back-transform**: apply the Johnson SU PPF (inverse CDF) to
   convert the U(0,1) values into synthetic returns.
6. **Drift + wealth**: add daily drift and compute cumulative wealth.

## Marginal Distributions

5 distributions: Normal, t, NCt, Laplace, Johnson SU.

Johnson SU is empirically the best fit for equity returns. Slide
71 of the course material shows that Normal consistently underestimates VaR,
while Johnson SU produces approximately zero error.

**Validation:** Kolmogorov-Smirnov test on each marginal. If the KS
p-value is < 0.05, the distribution is rejected at that confidence level.
On SPY, Normal is systematically rejected (p < 0.001) while
Johnson SU is not (p > 0.2).

## Copula Families

| Copula | Symmetry | Tail Dependence | Use Case |
|--------|----------|----------------------|-------------|
| t | Symmetric | Lower + upper | Equity clusters, crisis correlation |
| Gaussian | Symmetric | None | Baseline, low-dependence approximation |
| Clayton | Asymmetric | Lower | Drawdown clustering |
| Gumbel | Asymmetric | Upper | Rally clustering |
| Frank | Symmetric | None | Bond / FX correlation |

### When to use each one

- **t-Copula**: the default choice for equity portfolios. Captures
  the fact that in crises all correlations tend toward 1.
- **Gaussian**: useful as a baseline or when the data is approximately
  multivariate normal (investment-grade bonds, FX majors).
- **Clayton**: captures asymmetry where drawdowns are more correlated than
  rallies (emerging markets, high yield).
- **Gumbel**: captures asymmetry where rallies are more correlated
  (crypto rallies, squeezes).
- **Frank**: useful for assets with weak correlation and no tail
  structure (commodities vs equities).

## Copula Validation

Compare the simulated correlation matrix against the real one via mean
absolute error. Also compare across different df values (as in ej6) to
find the optimum. A low df (2-4) indicates strong tail dependence; a
high df (> 10) approximates the Gaussian copula.

## Multi-CAGR Scenarios

Run the same simulation at multiple drift levels
(−30%, −15%, 0%, +20%, +35%, +50%) to stress-test a portfolio under
different macro regimes. This lets you answer questions like:
"what's the probability of losing 30% in 1 year if the real CAGR is 0%?"
vs "what if the real CAGR is 15%?"

## Interpreting Results

- **Fan chart**: 5/25/50/75/95 percentiles of cumulative wealth. The width of the
  fan measures uncertainty — it grows with the horizon.
- **Forward VaR 95%**: the worst expected return at the 5th percentile. If it's -20%,
  there's a 5% probability of losing 20% or more.
- **Expected Shortfall (cVaR)**: average loss in the worst 5%. Always
  worse than VaR. The gap between VaR and cVaR measures tail
  severity.
- **Forward MaxDD**: maximum expected drawdown on each path. The 95th percentile
  of MaxDD is a conservative measure of drawdown risk.
- **Probability of ruin**: fraction of paths that end below a
  threshold (e.g. 50% of initial capital). Should be close to 0 for viable
  strategies.
