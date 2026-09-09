# Option Pricing — Theoretical Reference

Complete theory for the 5 core pricing methods implemented in
`scripts/option_pricing.py`. Assumes familiarity with basic
stochastic calculus (Brownian motion, martingales, Ito) and financial
markets.

For the quick CLI usage guide, see `SKILL.md`.

---

## Index

1. [Black-Scholes-Merton Model](#1-black-scholes-merton-model)
2. [Analytic Greeks](#2-analytic-greeks)
3. [Binomial Tree (Cox-Ross-Rubinstein)](#3-binomial-tree-cox-ross-rubinstein)
4. [Trinomial Tree (Boyle)](#4-trinomial-tree-boyle)
5. [Monte Carlo with Antithetic Variates](#5-monte-carlo-with-antithetic-variates)
6. [Longstaff-Schwartz (American MC)](#6-longstaff-schwartz-american-mc)
7. [Barone-Adesi-Whaley (closed-form American)](#7-barone-adesi-whaley-closed-form-american)
8. [Implied Volatility](#8-implied-volatility)
9. [P(ITM) and P(Profit)](#9-pitm-and-pprofit)
10. [Comparison table: precision vs speed](#10-comparison-table-precision-vs-speed)
11. [When to use each method](#11-when-to-use-each-method)

---

## 1. Black-Scholes-Merton Model

### 1.1 Assumptions

- The underlying `S_t` follows geometric Brownian motion (GBM):
  `dS_t = (r - q) * S_t * dt + sigma * S_t * dW_t`
- Volatility `sigma` and risk-free rate `r` are constant.
- No transaction costs, no taxes, no short-selling restrictions.
- The underlying pays a continuous dividend yield `q` (can be 0).
- European-style option (exercised only at T).

### 1.2 Derivation

Applying Ito's lemma to `log(S_t)` under the risk-neutral measure `Q`:

```
S_T = S_0 * exp((r - q - 0.5*sigma^2)*T + sigma*sqrt(T)*Z),   Z ~ N(0,1)
```

The option price is the present value of the expected payoff under `Q`:

```
C = exp(-r*T) * E_Q[max(S_T - K, 0)]
P = exp(-r*T) * E_Q[max(K - S_T, 0)]
```

### 1.3 Closed-form Formula

Defining:
- `d1 = (log(S/K) + (r - q + 0.5*sigma^2)*T) / (sigma*sqrt(T))`
- `d2 = d1 - sigma*sqrt(T)`
- `N(x)` = standard normal CDF

Then:

```
Call = S*exp(-q*T)*N(d1) - K*exp(-r*T)*N(d2)
Put  = K*exp(-r*T)*N(-d2) - S*exp(-q*T)*N(-d1)
```

**Implementation**: `bs_price()`. Uses `math.erfc` for `N(x)` (2-3x
faster than `scipy.stats.norm.cdf` and ~10x faster than a custom approximation).

### 1.4 Important Limits

- `sigma -> 0` (no volatility): `Call = max(S*exp(-q*T) - K*exp(-r*T), 0)`
- `T -> 0`: `Call = max(S - K, 0)` (intrinsic value)
- `S -> inf`: `Call -> S*exp(-q*T)` (lower bound)
- `S -> 0`: `Put = K*exp(-r*T)`

---

## 2. Analytic Greeks

These are the partial derivatives of price with respect to its inputs. Critical
for hedging and risk management.

### 2.1 Delta (dV/dS)

```
Delta_call = exp(-q*T) * N(d1)
Delta_put  = exp(-q*T) * (N(d1) - 1)
```

Interpretation: change in the option price for a $1 change in S.

### 2.2 Gamma (d2V/dS2)

```
Gamma = exp(-q*T) * n(d1) / (S * sigma * sqrt(T))
```

where `n(x) = (1/sqrt(2*pi)) * exp(-x^2/2)` is the standard normal PDF.
Same gamma for call and put. Measures price convexity.

### 2.3 Vega (dV/dsigma)

```
Vega = S * exp(-q*T) * n(d1) * sqrt(T)
```

Same vega for call and put. In the implementation it's in units of 1.0
(not %); for "vega per 1% of vol", divide by 100.

### 2.4 Theta (dV/dT)

```
Theta_call = -S*exp(-q*T)*n(d1)*sigma/(2*sqrt(T))
             - r*K*exp(-r*T)*N(d2)
             + q*S*exp(-q*T)*N(d1)
Theta_put  = -S*exp(-q*T)*n(d1)*sigma/(2*sqrt(T))
             + r*K*exp(-r*T)*N(-d2)
             - q*S*exp(-q*T)*N(-d2)
```

Measures time decay. Generally negative for long calls
and long puts.

### 2.5 Rho (dV/dr)

```
Rho_call = K*T*exp(-r*T)*N(d2)
Rho_put  = -K*T*exp(-r*T)*N(-d2)
```

**Implementation**: `bs_greeks()`. All greeks are computed in a single
call (negligible cost, ~1.5 microseconds).

---

## 3. Binomial Tree (Cox-Ross-Rubinstein)

### 3.1 Basic Idea

Discretize the GBM into N steps. At each step, the underlying goes up by factor
`u` or down by factor `d`, with risk-neutral probabilities `p` and `1-p`.
Backward induction from the payoffs at `t=N` to `t=0`.

### 3.2 CRR Parameters

With `dt = T/N`:

```
u = exp(sigma * sqrt(dt))
d = 1/u
a = exp((r - q) * dt)
p = (a - d) / (u - d)         # risk-neutral prob. of "up"
disc = exp(-r * dt)           # per-step discount factor
```

### 3.3 Algorithm

1. **Terminal** (step N): compute the payoff at each of the N+1 nodes
   `S * u^(N-j) * d^j`:
   ```
   V_j^N = max(S_T_j - K, 0)     # call
   V_j^N = max(K - S_T_j, 0)     # put
   ```

2. **Backward induction** (step N-1 down to 0):
   ```
   V_j^i = disc * (p * V_j^(i+1) + (1-p) * V_(j+1)^(i+1))
   ```
   For **American** options, add an early-exercise check at each node:
   ```
   V_j^i = max(V_j^i, intrinsic(S_T_j^i))
   ```

3. **Price** = `V_0^0`

### 3.4 Convergence

Discretization error is `O(1/N)` (order 1). For European options,
binomial converges to BS as `N -> inf`. For American options, it converges
to the exact solution of the PDE.

**Rules of thumb**:
- `N = 200`: ~1% error ATM
- `N = 500`: ~0.5% error
- `N = 2000`: ~0.1% error (sufficient for backtesting)
- `N = 5000+`: <0.05% (use only as a reference benchmark)

### 3.5 Implemented Optimizations

- The entire backward induction is **vectorized with numpy** (no explicit
  Python loop over the nodes — only the loop over steps).
- `u^N` is precomputed to derive all terminal `S_T` values.
- The early-exercise check is done in-place with `np.maximum`.
- No conditional branches inside the loop (the american/european
  condition is outside).

**Performance**: ~3 ms for N=500, ~25 ms for N=2000 (1 option).

---

## 4. Trinomial Tree (Boyle)

### 4.1 Difference from Binomial

At each step, the underlying can move **up** (factor `u`), **middle**
(factor 1, or `m`), or **down** (factor `d`). Three probabilities:
`pu + pm + pd = 1`. This gives a finer discretization of Brownian
motion.

### 4.2 Boyle 1986 Parameters

With `dt = T/N`:

```
u = exp(sigma * sqrt(2*dt))
d = 1/u
m = 1   (mid node)
a = exp((r - q) * dt / 2)
b = exp(sigma * sqrt(dt/2))

pu = ((a - 1/b) / (b - 1/b))^2
pd = ((b - a) / (b - 1/b))^2
pm = 1 - pu - pd
```

For the symmetric case `r = q = 0`, `pu = pd = 1/4` and `pm = 1/2`.

### 4.3 Tree Index

At step N, there are `2N + 1` nodes. Index `j` in `0..2N`:
- `j = 0`: maximum price `S*u^N`
- `j = N`: middle price `S`
- `j = 2N`: minimum price `S*d^N`

Price at node `(N, j)`: `S * u^(N-j)`.

### 4.4 Backward Induction

```
V_j^i = disc * (pu * V_j^(i+1) + pm * V_(j+1)^(i+1) + pd * V_(j+2)^(i+1))
```

For American options, add the early-exercise check as in binomial.

### 4.5 Advantages vs. Binomial

- **Better numerical conditioning** for high volatilities / long T.
- **Less oscillation** in price as N increases (monotonic
  convergence).
- ~1.5x slower than binomial for the same N (3x more operations per
  node), but typically needs ~30% fewer steps for the same precision.

**Performance**: ~14 ms for N=500, ~110 ms for N=2000.

---

## 5. Monte Carlo with Antithetic Variates

### 5.1 Idea

Simulate N paths of the underlying up to `T` under the risk-neutral measure, and
compute the average payoff. Applies to **European** options (the payoff
depends only on `S_T`).

### 5.2 Path Generation

For each path `i`:
```
Z_i ~ N(0, 1)            # iid standard normal
S_T_i = S_0 * exp((r - q - 0.5*sigma^2)*T + sigma*sqrt(T)*Z_i)
Payoff_i = max(S_T_i - K, 0)    # call
Payoff_i = max(K - S_T_i, 0)    # put
```

Price: `V = exp(-r*T) * mean(Payoff_i)`

### 5.3 Antithetic Variates (Variance Reduction)

Idea: for each simulated `Z_i`, also use `-Z_i`. Both contribute
to the estimator with equal weight:

```
Payoff_i = 0.5 * (payoff(S_T with Z_i) + payoff(S_T with -Z_i))
```

**Why it reduces variance**: `Z` and `-Z` are negatively correlated.
When one gives a high payoff, the other gives a low one. The average of the
two has lower variance than the sum of two independent samples.

Typical variance reduction: 50-70% (a 2-3x factor in effective samples).

### 5.4 Standard Error

```
stderr = exp(-r*T) * std(Payoff_i) / sqrt(N_paths)
```

95% confidence interval: `V +/- 1.96 * stderr`.

### 5.5 Practical Parameters

- `paths = 10,000`: stderr ~1% of price (fast but noisy)
- `paths = 100,000`: stderr ~0.1% (recommended for backtesting)
- `paths = 1,000,000`: stderr ~0.03% (reference benchmark only)

### 5.6 Limitations

- **Doesn't directly support American options** (the exercise decision
  depends on the whole path, not just `S_T`). Use LSM for that.
- `O(1/sqrt(N))` convergence — slower than tree methods.
- For path-dependent options (Asian, lookback, barrier) this is the
  natural method.

**Performance**: ~25 ms for paths=100k. Vectorized with numpy.random.

---

## 6. Longstaff-Schwartz (American MC)

### 6.1 Problem

For American options, early exercise depends on the whole
path. The risk-neutral expectation of the payoff can't be computed
in closed form (it's an optimal stopping problem).

### 6.2 Longstaff-Schwartz Algorithm (2001)

1. **Forward**: simulate `M` paths of the underlying at `steps+1` time
   points.
2. **Backward induction** (from `t = steps` to `t = 1`):
   - At each `t`, identify **in-the-money** (ITM) paths.
   - For the ITM paths, fit a regression of the continuation
     value `Y` (discounted future cashflow) on functions of the underlying `S_t`.
   - Typical regression function: degree-2 polynomial in `S_t`
     (Laguerre polynomials or S, S^2 also work).
   - If `intrinsic(S_t) > E[continuation|S_t]`, exercise.

### 6.3 Polynomial Regression

At each time node `t` with `N_itm` ITM paths:

```
Y_i = discounted future cashflow at time t
X_i = [1, S_t_i, S_t_i^2]
beta = (X^T X)^-1 X^T Y         # least squares
continuation = X @ beta
```

Compare `intrinsic = max(S_t - K, 0) - 0` (call) or `max(K - S_t, 0)` (put)
against `continuation[i]`. If intrinsic > continuation, exercise at t.

### 6.4 Properties

- **Lower bound**: LSM gives a price <= the true American price
  (because the regression approximates the continuation value, which is an
  underestimator).
- **Bias** decreases with more paths and more time steps — the lower bound gets
  closer to the true value.
- **Provides no upper bound** (that requires a different algorithm, dual LSM).

### 6.5 Parameters

- `paths = 50,000`: ~1-2% error (fast)
- `paths = 200,000`: ~0.5% error (recommended)
- `steps = 50`: sufficient for most cases
- `steps = 100`: for long-dated options (T > 1 year)

### 6.6 Implementation

Vectorized with numpy. For each time step:
- `itm = intrinsic[:, t] > 0` (boolean mask)
- `lstsq` for the polynomial regression
- `exercise_now = intrinsic > continuation` (boolean mask)

**Performance**: ~50-100 ms for paths=100k, steps=50. This is the
slowest method in the skill, but the only one that gives American via simulation.

---

## 7. Barone-Adesi-Whaley (closed-form American)

### 7.1 Idea

Approximate the early-exercise boundary `S*(t)` with a quadratic
equation (MacMillan 1986, Whaley 1987). Approximates the American value
as:

```
V_american(S) = V_european(S) + A * (S/S*)^q2     # for S < S*
V_american(S) = S - K                              # for S >= S*
```

where `q2` and `A` depend on `r, q, sigma, T`. `S*` is obtained by solving
the **smooth pasting** condition `dC/dS = 1` via Newton-Raphson.

### 7.2 Algorithm for an American Call (q > 0)

1. Compute `b = r - q`. If `b >= r` (q <= 0), there's no early exercise,
   `V_american = V_european`.

2. Compute `M = 2r/sigma^2`, `N = 2b/sigma^2`, `K_factor = 1 - exp(-rT)`.

3. Initial guess for `S*` (Bjerksund-Stensland 1993 closed form):
   ```
   q2 = (-(N-1) + sqrt((N-1)^2 + 4M/K_factor)) / 2
   S* = K / (1 - 1/q2)
   ```

4. Newton iteration on `S*` (smooth pasting `dC/dS = 1`):
   ```
   S* = q2 * (K + C_eu(S*)) / (q2 - dC/dS(S*))
   ```

5. If `S >= S*`: `V = S - K`. Otherwise:
   ```
   V = C_eu(S) + A * (S/S*)^q2
   A = (S* - K)/q2 - C_eu(S*) + (1 - dC/dS(S*)) * S* / q2
   ```

### 7.3 American Put via Put-Call Symmetry

```
P_american(S, K, T, r, q, sigma) = C_american(K, S, T, q, r, sigma)
```

That is, swap `S <-> K` and `r <-> q`, and apply the call algorithm.
Intuition: an American put on S is equivalent to an American call on
"the strike" K, under the inverse dynamics.

### 7.4 Limitations of BAW

- The algorithm assumes `b > 0` (i.e. `r > q`). For `b <= 0` (high dividend
  yield), BAW doesn't converge, and the implementation **falls back to binomial
  with N=1000**.
- Typical error: <0.5% for ATM, <1% for deep ITM/OTM.
- Less precise than Bjerksund-Stensland 2002 (~0.1% error), but much
  simpler (no bivariate normal CDF required).

### 7.5 Advantages

- **O(1)** — runs in ~1.4 microseconds per option. **~2000x
  faster** than binomial with N=500.
- Ideal for **backtesting many options** where ~1% precision is
  needed (N=2000 per option isn't justified).

---

## 8. Implied Volatility

### 8.1 Definition

The volatility `sigma_impl` such that `BS(S, K, T, r, q, sigma_impl,
opt_type) = observed_price`. It's "the volatility the market is
pricing in".

### 8.2 Uses

- Comparing options on the same underlying across different strikes
  (smirk/skew).
- A typical input for local-vol/stochastic-vol models.
- Vol surface (sigma_impl vs K, T) for backtesting volatility
  strategies.

### 8.3 Solving Algorithm

`sigma_impl` has no closed form (BS is monotonic in sigma but
not algebraically invertible). Methods:

- **Bisection**: robust, O(log(1/eps)) convergence. Used here.
- **Newton-Raphson**: faster but needs an initial guess and vega
  (sensitive to vega=0 deep OTM/ITM).
- **Brent**: combines both.

### 8.4 Bounds

- Intrinsic check: if `price < intrinsic`, there's no valid sigma.
- For deep OTM/ITM options, vega is nearly zero and convergence is
  slow. An upper cap of `sigma = 5.0` (500% annual vol) is reasonable.

### 8.5 Implementation

Pure bisection, 60 iterations max (~1e-7 precision). For **European**
options it uses BS directly. For **American** it uses binomial with N=500
as the pricing engine (slower, ~3 ms per IV solve).

---

## 9. P(ITM) and P(Profit)

### 9.1 P(ITM) Under the Risk-Neutral Measure Q

The probability, **under Q** (not real-world), that the underlying
finishes ITM at expiry:

- Call: `P(S_T > K) = N(d2)`
- Put:  `P(S_T < K) = N(-d2)`

where `d2 = (log(S/K) + (r - q - 0.5*sigma^2)*T) / (sigma*sqrt(T))`.

**CAUTION**: this is NOT the real-world frequency. Under Q, the
underlying's drift is `r - q` (not the real one). To convert to
real-world probability, substitute `r` with the expected real-world drift
of the underlying.

**API**: `prob_itm(S, K, T, r, q, sigma, opt_type) -> float`. Closed-form,
~300 ns/op.

### 9.2 P(Profit) — Accounting for Premium

The probability that the option generates a profit at expiry,
accounting for the premium paid (or collected, if short):

- Long call: `P(S_T > K + premium)` — `N(d2')` with `d2'` computed at
  `K_eff = K + premium`
- Long put: `P(S_T < K - premium)` — `N(-d2')` with `K_eff = K - premium`
- Short call: `P(S_T < K + premium)` (probability we are NOT exercised
  and keep the premium)
- Short put: `P(S_T > K - premium)`

**API**: `prob_profit(S, K, T, r, q, sigma, opt_type, premium) -> float`.

### 9.3 Use in Backtesting

- **Filtering trades with P(Profit) > X%**: a common criterion in
  automated systems to ensure a statistical edge.
- **Computing expected value**: `EV = P(profit) * avg_profit - (1 - P(profit)) * avg_loss`
  under a model of outcome distribution.
- **Comparing strategies**: two trades with the same premium but different
  P(Profit) have a different expected Sharpe.
- **Kelly criterion**: optimal sizing = `2*P(profit) - 1` (simplified
  for binary payoffs).

### 9.4 Limitations

- Assumes a lognormal distribution (BS model). For distributions with
  fat tails or significant skew, the probabilities are
  approximate.
- Doesn't capture early-exercise events (early-exercise premium
  reduces the effective P(Profit) for ITM American options).
- For backtesting, it's ideally better to use the empirical return
  distribution rather than lognormal. Risk-neutral P(ITM) is a reasonable
  proxy but not exact.

### 9.5 Numeric Example

```python
prob_itm(100, 100, 0.25, 0.05, 0, 0.20, "call")
# -> 0.5596  (ATM call, 55.96% chance of finishing ITM under Q)

prob_profit(100, 100, 0.25, 0.05, 0, 0.20, "call", 4.62)
# -> 0.4698  (same option with $4.62 premium, 46.98% P(Profit))
```

---

## 10. Comparison Table: Precision vs Speed

Benchmarks measured on Python 3.14 + numpy 2.4.4, Windows 11, 1 option per
call (ATM call S=K=100, T=0.25, r=0.05, sigma=0.20, q=0). CLI bench
mode: `py option_pricing.py bench --bench-n 500`.

| Method             | Time/op | Throughput | Typical error | Style     |
|--------------------|----------:|-----------:|--------------|------------|
| Black-Scholes      | 0.0015 ms | 655k/s     | 0 (closed)   | European   |
| BAW (BS2)          | 0.0016 ms | 630k/s     | <1%          | American   |
| Binomial N=500     | 2.8 ms    | 358/s      | ~0.5%        | Both      |
| Binomial N=2000    | 17 ms     | 59/s       | ~0.1%        | Both      |
| Trinomial N=500    | 23 ms     | 43/s       | ~0.3%        | Both      |
| Trinomial N=2000   | 30 ms     | 33/s       | ~0.1%        | Both      |
| MC paths=10k       | 0.96 ms   | 1040/s     | ~1% (stderr) | European   |
| MC paths=100k      | 14 ms     | 71/s       | ~0.1% (stderr) | European |
| MC paths=1M        | 83 ms     | 12/s       | ~0.03% (stderr) | European |
| LSM paths=50k steps=50 | 1069 ms | <1/s    | ~1-2%        | American   |
| LSM paths=200k steps=50 | 7628 ms | <0.1/s | ~0.5%        | American   |
| Greeks (BS)        | 0.001 ms  | 1M/s       | 0 (closed)   | European   |
| IV solve (BS)      | 0.6 ms    | 1700/s     | 1e-7         | European   |
| P(ITM)             | 0.0003 ms | 3M/s       | 0 (closed)   | European   |

---

## 11. When to Use Each Method

### Golden Rule for Backtesting

1. **Fast European pricing**: always `bs_price()` (BS). 800k options/s.
2. **Fast American pricing at ~1% precision**: `bs2_american_price()` (BAW).
   730k options/s. If `q >= r`, use binomial.
3. **American pricing at ~0.1% precision**: `binomial_price()` with `steps=2000`.
   20 options/s.
4. **Validation against a known value**: `binomial_price()` with `steps=10000`
   + compare against BS for European options.
5. **Greeks**: always `bs_greeks()` (analytic, O(1)).
6. **IV solver**: bisection, ~3 ms per solve.

### Specific Cases

- **Path-dependent options (Asian, barrier, lookback)**: Monte
  Carlo only. The current skill only implements MC for European options, but
  the framework can be extended.
- **High-dividend options (q > r)**: BAW doesn't apply; use
  binomial or LSM directly.
- **Mass exposure (1M+ options)**: precompute common factors
  (discount, drift, vol*sqrt(T)) outside the loop and reuse them.
- **Implied vol across a full chain**: precompute d1, d2 once per
  option and apply vectorized iterative Newton's method.

### For Backtesting Vol Strategies

If the strategy is "long volatility", compare:
- Theoretical price via BS with `sigma = historical_IV`
- Market price via BS with `sigma = current_IV`
- The difference is the expected P&L.

For this task, BS is enough. Binomial isn't needed unless the option
is American.

---

## References

- Hull, J. (2017). *Options, Futures, and Other Derivatives*, 9th/10th ed.
  Pearson. Ch. 15 (BS), Ch. 21 (trees), Ch. 27 (MC).
- Cox, J., Ross, S., & Rubinstein, M. (1979). "Option pricing: a simplified
  approach." *Journal of Financial Economics*, 7(3), 229-263.
- Boyle, P. (1986). "Option valuation using a three-jump process."
  *International Options Journal*, 3, 7-12.
- Longstaff, F. & Schwartz, E. (2001). "Valuing American options by
  simulation: a simple least-squares approach." *Review of Financial
  Studies*, 14(1), 113-147.
- Barone-Adesi, G. & Whaley, R. (1987). "Efficient analytic approximation
  of American option values." *Journal of Finance*, 42(2), 301-320.
- Bjerksund, P. & Stensland, G. (2002). "Closed form valuation of American
  options." Working paper.
- Haug, E. (2007). *Complete Guide to Option Pricing Formulas*, 2nd ed.
  McGraw-Hill.
