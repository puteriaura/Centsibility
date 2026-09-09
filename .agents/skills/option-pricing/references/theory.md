# Theory — Why Each Method, When to Use It, When NOT To

For the practical usage guide, see `SKILL.md`. The detailed mathematical
theory for each model is in `REFERENCE.md`. This document focuses
exclusively on **when** and **why** to use each one, with comparison
tables.

---

## Index

1. [Quick Decision Criteria](#1-quick-decision-criteria)
2. [Master Table: precision, speed, assumptions](#2-master-table)
3. [Why Each Method Exists](#3-why-each-method-exists)
   - [3.1 Black-Scholes](#31-black-scholes)
   - [3.2 Bjerksund-Stensland 2002 / BAW](#32-bjerksund-stensland-2002--baw)
   - [3.3 Binomial CRR](#33-binomial-crr)
   - [3.4 Trinomial Boyle](#34-trinomial-boyle)
   - [3.5 Monte Carlo antithetic](#35-monte-carlo-antithetic)
   - [3.6 Longstaff-Schwartz](#36-longstaff-schwartz)
   - [3.7 Heston 1993](#37-heston-1993)
   - [3.8 Bates 1996](#38-bates-1996)
4. [Comparison Tables by Use Case](#4-comparison-tables-by-use-case)
5. [Anti-patterns and Common Traps](#5-anti-patterns-and-common-traps)
6. [When NOT to Use This Skill](#6-when-not-to-use-this-skill)

---

## 1. Quick Decision Criteria

```
                 +-- European? -- Yes --> Smile/skew? -- Yes --> Heston
                 |                                   \-- No --> BS
  Option I       |
  want to        +-- American? -- No dividends? -- Yes --> BS2
  price -------- |                                \-- No --> BS2 or Binomial
                 |
                 +-- Smile + tail risk? -- Yes --> Bates
                 |
                 +-- Custom payoff? -- Yes --> MC or LSM
                 |
                 +-- Validation? -- Yes --> Binomial N=2000
```

**Quick rules:**

| Situation | Method | Why |
|-----------|--------|---------|
| Mass backtest of European options | `bs` | 419k ops/sec, 0 error |
| Mass backtest of American options | `bs2` | 276k ops/sec, ~0.5% error |
| Backtest with market smile | `heston` | 2.5k ops/sec, captures skew |
| Backtest with real crash risk | `bates` | 160 ops/sec, captures fat tails |
| Validating another model (sanity check) | `binomial --steps 2000` | Gold standard, 0.1% error |
| Path-dependent option (Asian, barrier) | `mc` with custom payoff | Extensible framework |
| Need early-exercise probability | `lsm` with paths=50k | Only option via simulation |

---

## 2. Master Table

Benchmark inputs: `S=K=100, T=0.25, r=0.05, sigma=0.20, q=0`.
Measured on Python 3.14 + numpy 2.4.4, Windows 11. **Not assumed: measured with
`time.perf_counter()` on the skill's actual functions.**

| Method | Function | Time complexity | us/op | ops/sec | Key assumptions | Typical error |
|--------|---------|-----------------|------:|--------:|-----------------|--------------|
| Black-Scholes | `bs_price` | O(1) | 2.4 | 419k | GBM, constant vol, no smile | 0 (closed) |
| BS2/BAW | `bs2_american_price` | O(1) | 3.6 | 276k | BS + smooth-pasting, no smile | <1% vs binomial |
| Binomial CRR N=500 | `binomial_price` | O(N^2) | 5612 | 178 | GBM discretization | ~0.5% |
| Binomial CRR N=2000 | `binomial_price` | O(N^2) | 31004 | 32 | Same, more precise | ~0.1% |
| Trinomial N=500 | `trinomial_price` | O(N^2) | 9364 | 107 | 3 nodes per step | ~0.3% |
| MC paths=10k | `mc_european_price` | O(paths) | 1270 | 788 | iid sampling + antithetic | ~1% (stderr) |
| MC paths=100k | `mc_european_price` | O(paths) | 5636 | 177 | Same, more precise | ~0.1% (stderr) |
| LSM paths=10k | `lsm_price` | O(paths * steps) | ~150k | ~7 | Polynomial regression | ~1-2% |
| Heston | `heston_price` | O(N_GL) ~ O(1) | 398 | 2.5k | Stochastic vol (CIR), skew via rho | <0.1% vs QuantLib |
| Bates | `bates_price` | O(15) = 6 ms | 6241 | 160 | Heston + Merton jumps | <0.5% |
| Greeks (BS) | `bs_greeks` | O(1) | 3.9 | 257k | Closed-form formulas | 0 (closed) |
| P(ITM) | `prob_itm` | O(1) | 1.1 | 908k | N(d2) under Q | 0 (closed) |
| IV solve | `implied_vol` | O(log(1/eps)) | 82 | 12k | Bisection on BS or binomial | 1e-7 |

---

## 3. Why Each Method Exists

### 3.1 Black-Scholes

**Why it exists**: It's the **industry standard** for European options. Closed-form,
exact under its assumptions. It's the foundation everything else is built on.

**Why to use it**:
- **Unbeatable performance**: 419k options/sec in pure Python. 100x faster
  than any non-closed-form alternative.
- **Simplicity**: only 5 inputs (S, K, T, r, sigma). Trivial to implement
  and verify.
- **Closed-form greeks**: delta, gamma, vega, theta, rho all available
  via analytic formulas. Unbeatable for hedging.
- **Trivial calibration**: only one free parameter (sigma) per option.

**Why NOT to use it**:
- **Assumes constant volatility**: the real market's vol smile
  (skew, term structure) does NOT exist in BS. Backtesting with BS + a fixed IV
  produces systematic errors in the wings.
- **Assumes a lognormal distribution**: real returns have **negative skew**
  and **kurtosis > 3** (fat tails). BS underestimates crash risk.
- **European only**: doesn't work for American options (early exercise).

**When it's the right choice**:
- Backtesting **large volumes** of vanilla European options
- Analytic greeks for **delta-hedging**
- When **speed** matters more than wing precision
- As a **baseline** to compare against more complex models

**Decision table**:

| If you have... | Use... |
|-------------|--------|
| 1M options, T<1y, ATM | BS (nothing faster) |
| Option with strike > 1.5x or < 0.7x ATM | NOT BS (smile matters) |
| Portfolio with real tail risk | NOT BS (underestimates crashes) |

---

### 3.2 Bjerksund-Stensland 2002 / BAW

**Why it exists**: BS assumes exercise only at T. For American options (exercise
at any t) we need something else. BAW/BS1993 is the **fast,
closed-form** version for American options.

**Why to use it**:
- **O(1) closed-form**: 276k ops/sec, comparable to BS. 1000x faster
  than binomial.
- **Good precision**: ~0.5% vs binomial N=2000. Sufficient for backtesting.
- **Robust**: no external libs needed, no fragile branches.
- **Works for both call and put** (via put-call swap for the put case).

**Why NOT to use it**:
- **Same smile problem as BS**: assumes constant vol. For
  serious backtesting, combine BS2 with Heston or Bates.
- **Breaks down when q >= r**: when dividend yield > risk-free rate, BAW doesn't converge
  and falls back to binomial (slower). The implementation has this fallback.
- **Breaks down for puts when q=0**: put-call symmetry degenerates. Falls back to
  binomial.
- **~0.5% error** vs 0% for BS: for some strategies this difference matters.

**When it's the right choice**:
- Mass backtesting of **American options**
- When you need O(1) per option to iterate quickly
- As a **first approximation** before refining with binomial

**Decision table**:

| If you have... | Use... |
|-------------|--------|
| American, ATM, \|q-r\| < 5% | BS2 (fast, precise) |
| American, ATM, \|q-r\| > 5% | Binomial (BS2 fallback) |
| American, deep ITM/OTM | Binomial N=2000 (more precise) |

---

### 3.3 Binomial CRR

**Why it exists**: **The gold standard** for validation. Converges to the exact
solution of the Black-Scholes PDE as N -> inf. For N=2000-10000,
the error is <0.05%.

**Why to use it**:
- **Proven convergence**: unlike BAW or Heston (which are
  approximations), binomial converges to the true solution.
- **American + European**: the same algorithm works for both.
- **Simple to understand**: the up/down tree intuition is very clear.
- **Vectorizable**: the backward induction is O(N^2) with numpy. For N=500,
  5.6 ms/op.

**Why NOT to use it**:
- **Slow**: 5.6 ms/op (vs 3.6 us for BS2). ~1500x slower.
- **Doesn't capture smile**: same problem as BS. Assumes lognormal.
- **Price oscillation**: sometimes converges erratically. You need to
  average N=500 and N=1000 (Richardson extrapolation) for reliable
  results.

**When it's the right choice**:
- **Validating** other models (always compare against binomial N=2000)
- American options with extreme parameters (where BAW doesn't apply)
- Computing greeks via finite differences (delta, gamma, vega)
- When **precision** matters more than speed

**Decision table**:

| If you need... | Use... |
|-----------------|--------|
| To validate another pricer | Binomial N=2000 |
| American option with q >= r | Binomial N=1000 |
| Greeks via finite differences | Binomial N=200+ |
| Mass backtest (>10k options) | NOT binomial (use BS2) |

---

### 3.4 Trinomial Boyle

**Why it exists**: A binomial variant with **3 nodes per step** (up, middle,
down). Better numerical conditioning than CRR.

**Why to use it**:
- **More monotonic convergence**: vs CRR, which oscillates. ~30% fewer steps for
  the same precision.
- **Better for long T and high sigma**: where CRR diverges erratically.
- **Useful for validating binomial**: if the two agree, you have confidence.

**Why NOT to use it**:
- **~1.7x slower** than binomial for the same N. If binomial is already slow,
  trinomial is worse.
- **Doesn't capture smile**.
- **Extra complexity** with no dramatic benefit for typical backtesting.

**When it's the right choice**:
- When binomial gives erratic results (cross-validation)
- Long-dated options (T > 2 years)
- High volatilities (sigma > 100%)

**In general**: use binomial first. Trinomial only if binomial fails.

---

### 3.5 Monte Carlo Antithetic

**Why it exists**: When the payoff **isn't closed-form** (Asian, lookback,
barrier, multi-asset basket) and can't be written as a function of S_T,
simulation is needed.

**Why to use it**:
- **Extensible framework**: custom payoff = just change the payoff
  function. The rest of the code stays the same.
- **Antithetic variates**: reduces variance by 50-70% (a 2-3x factor in
  effective samples).
- **O(1/sqrt(N)) convergence**: acceptable for non-time-critical applications.

**Why NOT to use it**:
- **Slow for vanilla**: 1.3 ms (paths=10k) vs 2.4 us for BS. 540x
  slower for **worse** precision.
- **Doesn't capture smile** (same risk-neutral drift as BS).
- **Stochastic noise**: each run gives a different result. For
  reproducible results, fix `--seed`.

**When it's the right choice**:
- **Exotic options** (Asian, barrier, lookback) that the skill doesn't implement
  but the framework supports
- **Multi-asset** (basket, spread, rainbow) requiring correlated paths
- **Validating** other models (as a sanity check)
- **Stress testing** with custom payoffs

**Decision table**:

| If you need... | Use... |
|-----------------|--------|
| Vanilla European, ATM | NOT MC (use BS) |
| Vanilla European, deep OTM | MC with paths=10k (BS is exact but takes similar time) |
| Option with custom payoff | MC (the only one that applies) |
| Quick validation | MC with fixed seed, paths=100k |

---

### 3.6 Longstaff-Schwartz

**Why it exists**: LSM extends MC to **American options** using
least-squares regression to estimate the continuation value. It's the
standard simulation method for American options.

**Why to use it**:
- **The only MC for American options**: when BS2 doesn't apply (custom payoff,
  multi-asset).
- **Lower bound on the true price**: LSM gives an underestimate. If you have
  an upper bound (dual LSM), you can bracket the true price.
- **Works with custom payoffs**: same as MC, but with an exercise
  decision at each node.

**Why NOT to use it**:
- **Very slow**: 150 ms/op. **41,000x slower** than BS2.
- **Needs many paths** to converge (paths=10k gives ~2-3% error).
- **Lower bound only**: without dual LSM you have no upper bound.
- **For vanilla American options**: BS2 is 1000x faster and sufficient.

**When it's the right choice**:
- **American options with a custom payoff** (where BS2 doesn't apply)
- **American multi-asset basket** (where BAW doesn't apply)
- **Calibrating** a vol model where the American put is the reference

**Decision table**:

| If you have... | Use... |
|-------------|--------|
| Vanilla American | BS2 (1000x faster) |
| American with custom payoff | LSM (only option) |
| American multi-asset basket | LSM (extend the framework) |
| Mass American backtest | BS2 + adjust for bias if needed |

---

### 3.7 Heston 1993

**Why it exists**: BS assumes **constant volatility**. In reality,
vol has:
- **Skew** (asymmetry): puts more expensive than calls (the market pays for
  protection against drops)
- **Term structure**: different vol for each expiry
- **Smile**: the smile around ATM

Heston captures **skew** and part of the **term structure** by modeling vol
as a stochastic process (CIR).

**Why to use it**:
- **Captures real smile**: the `rho` parameter (spot-vol correlation)
  produces negative skew (typically -0.5 to -0.8 in equities). It's the
  quantitatively most important effect BS misses.
- **O(1) closed-form** via a Fourier integral (~400 us, comparable to BS).
- **Calibratable**: the 5 parameters (v0, kappa, theta, sigma_v, rho) can
  be fit to a real vol surface.
- **Vol mean-reversion**: the `kappa` parameter (typically 0.5-3) makes
  vol revert to `theta` (long-run vol). Captures term structure.

**Why NOT to use it**:
- **Slow vs BS**: 400 us vs 2.4 us. **~165x slower** than BS.
- **Doesn't capture fat tails**: the CIR process is Gaussian-driven,
  no jumps allowed. Underestimates crash risk.
- **Hard to calibrate**: 5 parameters in a 5D optimization. There are local
  minima. Needs regularization.
- **Steep smiles**: Heston struggles to fit very steep smiles
  (deep OTM options). For that: local vol (Dupire) or
  Bates.

**When it's the right choice**:
- **Backtesting with market smile** (you need skew for
  deep OTM/ITM options to make sense)
- **Calibrating** a vol model
- **Pricing vanilla options** when you have the vol surface
- **Comparing against BS**: to see how much you lose by ignoring skew

**Decision table**:

| If you have... | Use... |
|-------------|--------|
| ATM European option | BS (10x faster) |
| OTM/ITM European option | Heston (captures skew) |
| Real vol surface (data) | Heston (calibrate and price) |
| Significant left tail (crash risk) | Bates (not Heston) |
| Options with a very pronounced smile | Local vol or Bates |

**Typical parameters for US equity** (SPY, single names):
- `v0 = 0.04` (20% vol squared)
- `kappa = 2.0` (mean-reversion ~6 months)
- `theta = 0.04` (long-run vol 20%)
- `sigma_v = 0.3` (vol of vol, 30 points)
- `rho = -0.7` (pronounced negative skew)

---

### 3.8 Bates 1996

**Why it exists**: Heston + Merton jumps. Captures **two real-market
phenomena** that BS/BS2 don't capture:
- **Skew** (via Heston: negative `rho`)
- **Left tail** (via Merton jumps: negative `mu_J`, `lambda` > 0)

**Why to use it**:
- **Captures real crash risk**: the market pays an extra premium for protection
  against sharp drops. Bates captures that premium.
- **Steep smile**: Bates fits deep OTM/ITM options better than
  pure Heston (the jumps add flexibility).
- **O(1) via series**: 15 Poisson terms converge quickly. ~6 ms/op.
- **Calibratable**: 8 parameters (5 Heston + 3 jump: lambda, mu_J, sigma_J).

**Why NOT to use it**:
- **The slowest closed-form method**: 6 ms/op (15 Heston calls). **~2500x
  slower** than BS.
- **Very hard to calibrate**: 8 parameters. Needs strong regularization
  and abundant data.
- **Overkill for vanilla backtesting**: if the historical data already has
  the smile baked in, you don't need Bates.
- **Doesn't capture stochastic vol-of-vol**: unlike Heston-Nandi or
  Bergomi (rough vol models).

**When it's the right choice**:
- **Backtesting with extreme events**: FOMC, earnings, market crashes
- **Pricing options with a significant left tail** (deep OTM puts
  on indices)
- **Calibrating with data showing jumps** (2010 flash crash, 2020
  COVID, etc.)
- **Risk management** for portfolios with tail-risk exposure

**Decision table**:

| If you have... | Use... |
|-------------|--------|
| Vanilla ATM option | BS (1000x faster) |
| OTM/ITM vanilla, normal smile | Heston (10x faster than Bates) |
| OTM/ITM with real crash risk | Bates |
| Left tail + smile | Bates |
| Stress testing | Bates with `mu_J=-0.10, sigma_J=0.20` |

**Typical parameters for US equity**:
- Heston: as above
- `lambda = 1.0` (1 expected jump per year, ~SPX average)
- `mu_J = -0.05` (small negative jumps, ~5% down)
- `sigma_J = 0.10` (jump vol, 10%)

---

## 4. Comparison Tables by Use Case

### Mass Backtest (>10k options)

| Method | ops/sec | Smile | Fat tail | Comment |
|--------|--------:|------|-------------|------------|
| **BS** | 419k | NO | NO | ATM European only |
| **BS2** | 276k | NO | NO | American, O(1) |
| **Heston** | 2.5k | YES | NO | Best speed/smile balance |
| **Bates** | 160 | YES | YES | More realistic but 15x slower |
| **Binomial** | 32-178 | NO | NO | Validation only |

**Rule**: for mass backtesting, **always** BS or BS2 unless you need
smile or a fat tail. Use Heston only when the smile matters.

### Pricing a Single Option

If you have a single strike/expiry and want precision:

| Goal | Method | Time |
|----------|--------|--------|
| ATM European | BS | 2.4 us |
| OTM/ITM European (with skew) | Heston | 400 us |
| American with dividends | BS2 (or Binomial if q>=r) | 4 us or 5 ms |
| With crash risk | Bates | 6 ms |
| Validation | Binomial N=2000 | 31 ms |

### Greeks

| Method | Computes | Time | Comment |
|--------|---------|--------|------------|
| `bs_greeks` (BS closed-form) | 5 greeks | 4 us | European only |
| Finite differences on BS | 5 greeks | ~10 us | Works with any pricer |
| Finite differences on Heston | 5 greeks | ~1.6 ms | Captures smile in the greeks |
| Finite differences on Bates | 5 greeks | ~30 ms | More realistic but expensive |

### Implied Volatility

| Method | Engine | Time | Comment |
|--------|--------|--------|------------|
| `iv` with BS | Bisection on BS | 82 us | Standalone |
| `iv` with Binomial | Bisection on Binomial N=500 | ~3 ms | For American IV |
| Manual on Heston | Newton on Heston | ~1 ms | For IV with smile |

### IV with Smile (calibrated Heston parameters)

To price an option with the smile implied by a calibrated Heston model:

1. Calibrate Heston to the surface once (offline, scipy.optimize)
2. Use `heston_price` with the calibrated parameters (~400 us per option)
3. For mass backtesting: precompute the calibrated model and price in batch

**Alternative**: use the standalone IV module on BS for each option,
and apply the smile via an adjustment factor. Faster but less
precise.

---

## 5. Anti-patterns and Common Traps

### Usage Anti-patterns

**Anti-pattern #1**: Using binomial for mass backtesting.

```python
# BAD: 5.6 ms/op, 178 ops/sec
for option in options:
    price = binomial_price(S, K, T, r, q, sigma, 500, 'call', 'european')

# GOOD: 2.4 us/op, 419k ops/sec
for option in options:
    price = bs_price(S, K, T, r, q, sigma, 'call')
```

**Anti-pattern #2**: Using LSM for vanilla American options.

```python
# BAD: 150 ms/op (when BS2 is 3.6 us)
price = lsm_price(S, K, T, r, q, sigma, 'put', paths=10000, steps=50)

# GOOD: 3.6 us/op (same result, 40,000x faster)
price = bs2_american_price(S, K, T, r, q, sigma, 'put')
```

**Anti-pattern #3**: Assuming BS2 is "as exact as BS".

```python
# BAD: BS2 has ~0.5% error. For arbitrage, that matters.
arb_edge = market_price - bs2_american_price(...)

# GOOD: validate against binomial for arbitrage
ref = binomial_price(S, K, T, r, q, sigma, 2000, 'put', 'american')
arb_edge = market_price - ref
```

**Anti-pattern #4**: Using MC with too few paths for validation.

```python
# BAD: 1% noise in the "ground truth"
mc_ref = mc_european_price(S, K, T, r, q, sigma, 'call', 1000, seed=42)

# GOOD: paths >= 100k for noise < 0.1%
mc_ref = mc_european_price(S, K, T, r, q, sigma, 'call', 100000, seed=42)
```

**Anti-pattern #5**: Not fixing the seed in MC/LSM.

```python
# BAD: each run gives a different result
mc = mc_european_price(...)

# GOOD: reproducibility
mc = mc_european_price(..., seed=42)
```

**Anti-pattern #6**: Ignoring the smile premium with BS.

```python
# BAD: for a deep OTM put, BS underestimates the price because it doesn't see the skew
put_price = bs_price(S, 0.7*K, T, r, q, sigma, 'put')  # too cheap

# GOOD: use Heston (which captures negative skew)
put_price = heston_price(S, 0.7*K, T, r, q, sigma,
                          v0=sigma**2, kappa=2, theta=sigma**2,
                          sigma_v=0.3, rho=-0.7, opt_type='put')
```

### Mathematical Traps

**Trap #1**: Assuming risk-neutral P(ITM) = real-world frequency.

P(S_T > K) under Q uses drift `r-q`. Real-world frequency uses
the historical drift (which can be very different). For frequency
backtesting, use the real expected drift as input.

**Trap #2**: Assuming put-call parity holds for American options.

P_am - C_am = S*exp(-qT) - K*exp(-rT) does **NOT** hold exactly for
American options. There's a bound but not equality. For the exact
difference, use BAW or binomial on both sides.

**Trap #3**: Heston Feller condition.

Heston assumes `2*kappa*theta > sigma_v^2` (Feller condition). If
it doesn't hold, variance can touch 0. Numerically stable but
conceptually problematic. Calibrate carefully.

**Trap #4**: Bates with very high `lambda`.

If `lambda*T > 30` (more than 30 expected jumps), the Poisson series
converges very slowly and needs `n_terms` > 50. Performance
degrades linearly with `n_terms`.

---

## 6. When NOT to Use This Skill

- **Complex path-dependent options** (Asian lookback, chooser,
  compound): the MC framework can be extended but the skill doesn't
  implement these out of the box.
- **Multi-asset** (basket, spread, rainbow): the skill doesn't support
  correlation between underlyings. Use QuantLib or implement a custom MC.
- **Rough volatility models** (Bergomi, rBergomi): not implemented.
  Use a specialized library for these.
- **Interest rate options** (caps, floors, swaptions): the underlying model
  is different (Hull-White, Black 76). Use a dedicated skill.
- **Credit derivatives** (CDS, CDO): not implemented.
- **High-frequency pricing** (microseconds): Python is not the
  right language. Use C++/Rust or the QuantLib C library.

For all these cases, **the framework is extensible**: copy the skill,
add the functions, keep the structure.

---

## Executive Summary

1. **For vanilla European backtesting**: BS. Without hesitation. 419k ops/sec.
2. **For vanilla American backtesting**: BS2. 276k ops/sec.
3. **If you need smile (real skew)**: Heston. 2.5k ops/sec.
4. **If you need a left tail (crash risk)**: Bates. 160 ops/sec.
5. **To validate any other model**: Binomial N=2000. Gold standard.
6. **For custom payoffs**: MC with a fixed seed and paths >= 10k.
7. **For American with a custom payoff**: LSM, be patient.
8. **To calibrate a model**: Heston (5 params) or Bates (8 params).

And always: **measure performance with `time.perf_counter()` before
assuming it**. The benchmark table in this document was measured, not
assumed.
