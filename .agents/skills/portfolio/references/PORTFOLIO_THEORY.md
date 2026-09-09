# Portfolio Theory (MPT)

## Basic Assumptions

1. For a given target return, investors prefer the portfolio with
   lower volatility (volatility as risk).
2. For a given risk tolerance (volatility willing to bear), investors seek
   the portfolio with maximum return at that volatility level.
3. Risk is the price paid for the desired return: there is no return
   without risk (or it's negligible in the long run).

## Base Formulas

### Two-asset portfolio

**Expected return:**
```
E(Rp) = w_i * E(Ri) + w_j * E(Rj)
```

**Variance:**
```
V(Rp) = w_i^2 * sigma_i^2 + w_j^2 * sigma_j^2 + 2 * w_i * w_j * rho_ij * sigma_i * sigma_j
```

### N-asset portfolio (matrix notation)

**Expected return:**
```
E(Rp) = w^T * mu
```

**Variance:**
```
V(Rp) = w^T * Sigma * w
```

## Markowitz (1952)

Harry Markowitz proposed that a rational investor builds their portfolio
by maximizing return for an assumed variance, moving along
indifference and iso-variance curves.

### Efficient Frontier

The set of portfolios that offer maximum return for each level of
risk (or minimum risk for each level of return).

### Limitations of Markowitz

1. **Instability**: optimal solutions are highly sensitive to noise
   (typical of financial markets).
2. **Unknown returns**: we don't know the true out-of-sample returns or
   variances.
3. **Strong assumptions**: normality of returns, homoscedasticity.

### Solutions to these limitations

- **Clustering** → NCO, HRP, HERC (reduce noise by averaging errors within
  clusters of similar assets).
- **Black-Litterman** → incorporate a personal view with uncertainty.
- **Shrinkage** → Ledoit-Wolf, OAS for more robust covariance estimates.

## CAPM

```
E[Ri] = Rf + beta_i * (E[Rm] - Rf)
```

Relates an asset's expected return to its systematic risk
(beta) relative to the market.

## Fama-French (3 factors)

Adds to CAPM the factors:
- **SMB** (Small Minus Big): size
- **HML** (High Minus Low): book-to-price value

## Capital Market Line (CML)

The line tangent from the risk-free rate (Rf) to the optimal portfolio
on the efficient frontier. The tangency portfolio maximizes the Sharpe ratio.

```
E(Rp) = Rf + Sharpe_t * sigma_p
```

### Leverage and Deleverage on the CML

The tangency portfolio (max Sharpe) defines the slope of the CML.
Any point on this line is obtained by linearly combining the
risk-free asset (Rf) with the tangency portfolio — without changing the
Sharpe ratio.

Let `w` be the weight allocated to the tangency portfolio (and `1-w` to the
risk-free asset):

```
E(Rp) = (1-w) * Rf + w * E(Rt) = Rf + w * (E(Rt) - Rf)
sigma_p = w * sigma_t
Sharpe_p = (E(Rp) - Rf) / sigma_p = Sharpe_t
```

Cases by `w`:

| w | What it means | Effect |
|---|---------------|--------|
| 0 < w < 1 | **Deleverage**: partly in Rf, partly in tangency | Lower risk and return, same Sharpe |
| w = 1 | Pure tangency portfolio | Risk and return of the tangency portfolio |
| w > 1 | **Leverage**: borrow at Rf to invest more than 100% in tangency | Higher risk and return, same Sharpe |

This is conceptually distinct from moving along the efficient frontier
(risky assets only, no Rf). The CML dominates the efficient frontier
because for any risk level it offers a higher return (or lower risk
for the same return).
