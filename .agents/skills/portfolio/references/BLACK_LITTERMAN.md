# Black-Litterman Model

## Problem It Solves

Classical models (Markowitz, NCO) have two important limitations:
1. Constraints are an indirect way of introducing a personal view, but
   they limit the optimization arbitrarily.
2. They don't let you differentiate uncertainty by asset (sometimes we're
   more confident in certain views than others).

Black & Litterman (Goldman Sachs) developed a Bayesian model that:
- Starts from a **market equilibrium condition** (returns implied
  by the market portfolio via reverse-engineered CAPM).
- Lets the investor introduce **views with uncertainty**.
- Produces a **posterior return vector** combining both sources.

## The Model

### Prior distribution (market equilibrium)

```
N ~ (Pi, tau * Sigma)
```

Where:
- **Pi**: equilibrium-implied returns
- **Sigma**: covariance matrix
- **tau**: uncertainty scalar (typically 0.01-0.05)

### Pi = delta * Sigma * w_mkt

- **delta**: market-implied risk aversion
- **w_mkt**: market portfolio weights (market caps)

### Views Distribution

```
N ~ (Q, Omega)
```

Where:
- **Q**: vector of expected returns implied by the views (Kx1)
- **Omega**: views uncertainty matrix (KxK)

### Posterior Distribution

```
E(R) = [(tau*Sigma)^-1 + P^T Omega^-1 P]^-1 *
       [(tau*Sigma)^-1 * Pi + P^T Omega^-1 * Q]
```

**Sigma_post** = Sigma + [(tau*Sigma)^-1 + P^T Omega^-1 P]^-1

Where **P** is the mapping matrix between views and assets (KxN).

## Views

### Absolute
```
P = [1, 0, 0, ...]  →  Asset i will return Q[i]
```
Example: `BMA: +25%`, `LOMA: +40%`, `MELI: -10%`

### Relative
```
P = [1, -1, 0, ...]  →  Asset i outperforms asset j by Q[k]
```
Example: `GGAL > SUPV + 11%`, `GGAL > BBAR + 7%`

## Omega Matrix (Idzorek)

Omega is built proportional to `P * Sigma * P^T`, scaled by the
investor's confidence levels:

```
Omega[i,i] = (P * Sigma * P^T)[i,i] * (1 - conf_i) / conf_i * tau
```

Where `conf_i` is between 0 (minimum confidence) and 1 (maximum confidence).

## Full Pipeline

1. Compute **delta** = (E(Rm) - Rf) / sigma_m^2
2. Compute **Pi** = delta * Sigma * w_mkt
3. Define views (absolute via `view_dict`, relative via `view_pairs`)
4. Build **Omega** via Idzorek using confidence levels
5. Compute **posterior** returns
6. Use the posterior returns in Markowitz / NCO

## Extensions

- **Entropy Pooling (Meucci, 2006)**: generalizes BL using maximum entropy,
  allowing views on full distributions (not just means).
- **Avramov (2004)**: Bayesian factor model with hierarchical clustering.
- **Dynamic BL**: adapts the model to multiple periods with changing views.
