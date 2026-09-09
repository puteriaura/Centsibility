# Risk Measures

## Dispersion Measures

| Measure | Formula | Description |
|--------|---------|-------------|
| Volatility (MV) | sqrt(w^T Sigma w) | Portfolio standard deviation |
| MAD | mean(\|r - mean(r)\|) | Mean absolute deviation |
| MSV | sqrt(mean(r_neg^2)) | Semi-deviation (losses only) |

## Value at Risk (VaR)

Maximum expected loss at confidence level (1-alpha):

| Method | Description |
|--------|-------------|
| `var_historic` | Empirical quantile of returns |
| `var_gaussian` | Parametric VaR assuming normality |

## Conditional VaR (CVaR / Expected Shortfall)

Average loss in the worst (alpha)% of cases:
```
CVaR = mean(r[r <= VaR(alpha)])
```
Always more negative (worse) than VaR.

## Drawdown

| Measure | Description |
|--------|-------------|
| MDD | Maximum drop from peak: min(P/cummax(P) - 1) |
| CDaR | Average of the worst alpha% of drawdowns |
| Calmar | Annualized return / \|MDD\| |

## Diversification

| Measure | Description |
|--------|-------------|
| DR = sum(w_i sigma_i) / sigma_p | Diversification Ratio (>=1) |
| Risk Contribution | Marginal contribution to risk |
| Risk Contribution % | RC as a fraction of total risk |

## Measures in the Reference Notebook (Riskfolio-Lib)

| Key | Description |
|-------|-------------|
| 'vol' | Standard deviation |
| 'MV' | Variance |
| 'KT' | Square root of kurtosis |
| 'MAD' | Mean absolute deviation |
| 'MSV' | Semi standard deviation |
| 'SKT' | Square root of semi-kurtosis |
| 'FLPM' | Omega ratio |
| 'SLPM' | Sortino ratio |
| 'VaR' | Value at risk |
| 'CVaR' | Conditional value at risk |
| 'TG' | Tail Gini |
| 'EVaR' | Entropic value at risk |
| 'RLVaR' | Relativistic value at risk |
| 'WR' | Worst realization (minimax) |
| 'RG' | Range of returns |
| 'CVRG' | CVaR range |
| 'MDD' | Calmar |
| 'DaR' | Drawdown at risk |
| 'CDaR' | Conditional drawdown |
| 'EDaR' | Entropic drawdown |
| 'UCI' | Ulcer index |
| 'DR' | Diversification Ratio |
| 'DD' | Diversification Delta |
| 'RCE' | Risk Concentration Equivalent |
| 'NBE' | Effective Number of Bets |
