---
name: option-pricing
description: "Complete pricing for European and American options. 9 methods: Black-Scholes, Binomial CRR, Trinomial, Monte Carlo (antithetic) + Longstaff-Schwartz, Bjerksund-Stensland 2002 / BAW (American closed-form), Heston 1993 (stochastic vol, smile via Fourier), Bates 1996 (Heston + Merton jumps, crash risk), greeks (BS), implied vol, P(ITM) and P(Profit). Designed for backtesting: every function is flat, vectorized Python with numpy (no abstractions), uses math.erfc (no scipy). BS 2.4 us/op, BS2 3.6 us, Heston 400 us, Binomial N=500 5.6 ms. CLI with 15 modes plus validate and bench. O(1) time complexity for all closed-form methods."
metadata:
  origin: github.com/gauss314/skills
  translation: SKILL.md and references/ translated from the original Spanish; scripts/ left as-authored
license: MIT
---

# Option Pricing — Tooling Skill

Source: adapted from `gauss314/skills` (MIT license). Original documentation is in Spanish; this file and `references/` have been translated to English. `scripts/` is unchanged from upstream.

Option pricing for **backtesting** and analysis. 5 methods
implemented, all in flat Python + numpy (no heavy external
dependencies, no abstractions, no classes). Each function is ~100 lines or
fewer and accepts scalars.

**Target performance** (measured in this skill):
- Black-Scholes: **0.0012 ms/op** (~800,000 options/sec)
- BAW (American closed-form): **0.0014 ms/op** (~730,000 options/sec)
- Binomial N=500: 3 ms/op — 2000x slower than BS, but precise

For the detailed theory behind each method, see `references/REFERENCE.md`.

---

## Quick start

```bash
# 1. Black-Scholes (European)
py scripts/option_pricing.py bs --S 100 --K 100 --T 0.25 --r 0.05 --sigma 0.20

# 2. Binomial CRR (European or American)
py scripts/option_pricing.py binomial --S 100 --K 100 --T 0.25 --r 0.05 --sigma 0.20 --style american

# 3. Trinomial (European or American)
py scripts/option_pricing.py trinomial --S 100 --K 100 --T 0.25 --r 0.05 --sigma 0.20

# 4. Monte Carlo (European, antithetic variates)
py scripts/option_pricing.py mc --S 100 --K 100 --T 0.25 --r 0.05 --sigma 0.20 --paths 200000

# 5. Longstaff-Schwartz (American via MC)
py scripts/option_pricing.py lsm --S 100 --K 100 --T 0.25 --r 0.05 --sigma 0.20 \
  --style american --paths 100000 --steps 50

# 6. Barone-Adesi-Whaley (American closed-form)
py scripts/option_pricing.py bs2 --S 100 --K 100 --T 0.25 --r 0.05 --sigma 0.20 --q 0.04 \
  --style american

# 7. Analytic greeks (BS)
py scripts/option_pricing.py greeks --S 100 --K 100 --T 0.25 --r 0.05 --sigma 0.20

# 8. Implied volatility
py scripts/option_pricing.py iv --S 100 --K 100 --T 0.25 --r 0.05 --price 4.62

# 9. P(ITM) and P(Profit) under the risk-neutral measure Q
py scripts/option_pricing.py pitm --S 100 --K 100 --T 0.25 --r 0.05 --sigma 0.20
py scripts/option_pricing.py pitm --S 100 --K 100 --T 0.25 --r 0.05 --sigma 0.20 --premium 4.62

# 10. Price surface across strikes
py scripts/option_pricing.py surface --S 100 --T 0.25 --r 0.05 --sigma 0.20 \
  --K-min 80 --K-max 120 --K-step 5

# 11. Heston 1993 (stochastic vol, smile via Fourier)
py scripts/option_pricing.py heston --S 100 --K 100 --T 0.25 --r 0.05 --sigma 0.20 \
  --v0 0.04 --kappa 2.0 --theta 0.04 --sigma_v 0.3 --rho -0.5

# 12. Bates 1996 (Heston + Merton jumps, captures crash risk)
py scripts/option_pricing.py bates --S 100 --K 100 --T 0.25 --r 0.05 --sigma 0.20 \
  --v0 0.04 --kappa 2.0 --theta 0.04 --sigma_v 0.3 --rho -0.5 \
  --lam 1.0 --mu_J -0.05 --sigma_J 0.10

# 13. Compare all applicable methods
py scripts/option_pricing.py all --S 100 --K 100 --T 0.25 --r 0.05 --sigma 0.20

# Validate against cases in assets/validation_cases.json
py scripts/option_pricing.py validate

# Benchmark all methods
py scripts/option_pricing.py bench --S 100 --K 100 --T 0.25 --r 0.05 --sigma 0.20
```

---

## Skill structure

```
skills/option-pricing/
├── SKILL.md                              # This file (quick guide)
├── references/
│   └── REFERENCE.md                      # Full theory for the 5 core methods
├── assets/
│   ├── defaults.json                     # Default CLI parameters
│   └── validation_cases.json             # Test cases (Hull examples + extra)
└── scripts/
    └── option_pricing.py                 # CLI with 15 modes + validate + bench
```

---

## CLI parameters (common to all modes)

| Flag        | Default | Description                                  |
|-------------|---------|----------------------------------------------|
| `--S`       | 100.0   | Spot price of the underlying                 |
| `--K`       | 100.0   | Strike                                       |
| `--T`       | 0.25    | Time to maturity in years (0.25 = 3 months)  |
| `--r`       | 0.05    | Risk-free rate (continuous, annual)          |
| `--q`       | 0.0     | Continuous annual dividend yield             |
| `--sigma`   | 0.20    | Annualized volatility                        |
| `--type`    | call    | call or put                                  |
| `--style`   | european | european or american                        |
| `--steps`   | 500     | Tree steps / LSM time steps                  |
| `--paths`   | 100000  | Monte Carlo paths                            |
| `--seed`    | 42      | Seed for reproducibility                     |
| `--antithetic` | True | Enable antithetic variates (MC)              |
| `--json`    | False   | Output as JSON instead of a table            |

Defaults are loaded from `assets/defaults.json` (editable).

---

## The 9 methods + benchmarks (measured on Python 3.14 + numpy 2.4.4)

**Benchmark inputs** (ATM call, same values for every method):
`S=100, K=100, T=0.25, r=0.05, q=0, sigma=0.20`. Measured with 2000 reps (or
fewer for slow methods), Windows 11. **Not assumed — measured with
`time.perf_counter()`** on the function the skill exposes.

| Method | Time complexity | us/op (measured) | ops/sec | Style | Typical error |
|--------|-----------------|---------------:|--------:|--------|--------------|
| **Black-Scholes** `bs` | O(1) | **2.4 us** | 419k/s | European | 0 (closed) |
| **P(ITM)** `pitm` | O(1) | **1.1 us** | 908k/s | Both | 0 (closed N(d2)) |
| **Greeks (BS)** `greeks` | O(1) | **3.9 us** | 257k/s | European | 0 (closed) |
| **BS2/BAW** `bs2` | O(1) | **3.6 us** | 276k/s | American | <1% vs binomial N=2000 |
| **IV solve** `iv` | O(log(1/eps) * 1 option) | **82 us** | 12k/s | Both | 1e-7 |
| **Heston** `heston` | O(N_GL) ~ O(1) | **398 us** | 2.5k/s | European | <0.1% |
| **Binomial N=500** `binomial --steps 500` | O(N^2) | **5.6 ms** | 178/s | Both | ~0.5% |
| **Bates** `bates` (15 terms) | O(15 * N_GL) | **6.2 ms** | 160/s | European | <0.5% |
| **MC paths=10k** `mc --paths 10000` | O(paths) | **1.3 ms** | 788/s | European | ~1% (stderr) |
| **Trinomial N=500** `trinomial --steps 500` | O(N^2) | **9.4 ms** | 107/s | Both | ~0.3% |
| **MC paths=100k** `mc --paths 100000` | O(paths) | **5.6 ms** | 177/s | European | ~0.1% (stderr) |
| **Binomial N=2000** `binomial --steps 2000` | O(N^2) | **31 ms** | 32/s | Both | ~0.1% |
| **LSM paths=10k** `lsm` | O(paths * steps) | ~150 ms | ~7/s | American | ~1-2% |

### How to read this table

- **us/op = microseconds per option** (lower = faster)
- **ops/sec = operations per second** achievable in backtesting
- For **mass backtesting** (>10k options per run): use `bs`, `bs2`, `heston` (all >2.5k/s)
- For **validation** against a known value: `binomial --steps 2000` (0.1% error)
- For **smile/calibration**: `heston` (~400 us, O(1))
- For **crash stress testing**: `bates` (~6 ms, O(1) with truncated series)
- For **Americans in bulk**: `bs2` (3.6 us) — NOT `binomial` (5.6 ms) nor `lsm` (150 ms)

### Time complexity summary

- **O(1) closed-form**: BS, BS2/BAW, Heston (Fourier), P(ITM), Greeks, IV
- **O(N^2) tree**: Binomial CRR, Trinomial Boyle
- **O(paths)**: MC, MC antithetic
- **O(paths * steps)**: LSM, MCS with paths
- **O(15) series**: Bates (15 Heston terms)

**Rule of thumb for backtesting**: the 3 closed-form methods (BS, BS2, Heston) run at
~300k ops/sec combined. 1M options takes ~3 sec. Enough
for backtests spanning 1-2 weeks of historical data across multiple strikes/expiries.

---

## The 5 methods (legacy)
industry standard. Does not work for American options.

**When to use**: any European option. Mass backtesting (1M+
options/day). Analytic greeks (direct extension).

### 2. Binomial Cox-Ross-Rubinstein (`binomial`)

Discrete tree. Supports European AND American with early exercise.
**O(N^2)**, ~3 ms/op at N=500. Convergence O(1/N).

**When to use**: American options at ~0.5% precision (N=2000) or
~0.1% (N=10000). Also useful for validating the BS implementation as
N->inf.

### 3. Trinomial Boyle (`trinomial`)

Tree with 3 branches (up/middle/down). Similar to binomial but better
numerical conditioning. ~1.5x slower than binomial for the same N, but
needs ~30% fewer steps for the same precision.

**When to use**: when binomial shows odd oscillations (long T, high
sigma). A more numerically stable alternative.

### 4. Monte Carlo with antithetic variates (`mc`)

Simulation. European only. **O(paths)**, ~25 ms/op at paths=100k.
Antithetic variates reduce variance ~50-70% (a 2-3x factor in
effective samples).

**When to use**: path-dependent options (Asian, barrier, lookback) — the
skill doesn't implement these yet, but the framework is extensible. Validating
BS against MC noise. Options with custom payoffs.

### 5. Longstaff-Schwartz (`lsm`)

Monte Carlo for American options. Least-squares regression on
polynomials of S to estimate continuation value. **O(paths * steps)**, ~50 ms/op at
paths=100k, steps=50.

**When to use**: American options with complex payoffs where BAW doesn't
apply. Multi-asset American (basket options). Gives a **lower bound** on
the true price.

### Bonus: Barone-Adesi-Whaley (`bs2`)

Closed-form approximation for American options. **O(1)**, ~1.4 us/op — as fast
as BS. Error <1% vs binomial N=2000. Falls back to binomial internally
when `q >= r`.

**When to use**: mass backtesting of American options. A replacement for
binomial when O(1) per option is needed.

### Bonus: Implied Volatility (`iv`)

Solves for `sigma_impl` given an observed market price. Bisection,
~0.6 ms per solve. Uses BS for European options; for American it uses binomial
N=500 as the pricing engine.

**When to use**: when you have market prices and want to infer the
volatility the market is pricing in. Input for vol
surfaces and stochastic vol models.

### Bonus: P(ITM) and P(Profit) (`pitm`)

Probability under the **risk-neutral measure Q** (not real-world) that
the option finishes ITM at expiry. Closed-form via `N(d2)` / `N(-d2)`,
~300 ns/op.

- P(ITM): `N(d2)` for a call, `N(-d2)` for a put
- P(Profit): `N(d2')` with effective strike `K +/- premium`

**When to use**: filtering trades by `P(Profit) > X%` in backtesting,
computing expected value, comparing strategies with the same premium but
different P(Profit), sizing with the Kelly criterion.

**CAUTION**: the drift under Q is `r - q`, not the real-world drift. For
real-world probability, pass the expected drift as `r` (not the risk-free rate).

---

## Practical examples

### Backtesting a long-volatility strategy on SPY

```bash
# For each historical day:
# 1. Get the current IV (e.g. from yahoo-finance) and market price
# 2. Compute the theoretical price using historical IV
# 3. Compare against the market price

# Theoretical price using historical IV
py scripts/option_pricing.py bs --S 580 --K 580 --T 0.08 --r 0.05 --sigma 0.18
# -> 12.34

# Theoretical price using current IV (underestimated by the market)
py scripts/option_pricing.py bs --S 580 --K 580 --T 0.08 --r 0.05 --sigma 0.22
# -> 15.67

# Expected P&L = (market - theoretical) = 15.67 - 12.34 = +3.33 (long vol pays off)
```

### Computing IV across the full option chain

```bash
# For each strike/expiry:
py scripts/option_pricing.py iv --S 580 --K 590 --T 0.08 --r 0.05 --price 8.50
# -> 0.2145 (that option's implied IV)
```

### Greeks for delta-hedging

```bash
py scripts/option_pricing.py greeks --S 580 --K 580 --T 0.08 --r 0.05 --sigma 0.20 --json
# Returns {delta: 0.512, gamma: 0.018, vega: 0.85, theta: -0.12, rho: 0.31}
# Buy 1000 options + short 512 shares = delta neutral
```

### Pricing an American option on a dividend payer

```bash
# Option on an index with a high yield (e.g. SPX with div yield ~1.5%)
py scripts/option_pricing.py bs2 --S 5800 --K 5800 --T 0.25 --r 0.05 --q 0.015 \
  --sigma 0.18 --type call --style american
# -> ~123.45 (vs European BS ~120.10, early-exercise premium = $3.35)
```

### Comparing all applicable methods

The `all` mode runs every method compatible with the chosen `--style`,
plus the utilities (P(ITM), P(Profit), Greeks).

```bash
# Example 1: American put (Hull 21.1)
py scripts/option_pricing.py all --S 50 --K 50 --T 0.4167 --r 0.10 --sigma 0.40 \
  --type put --style american
# Output (9 rows: BS, Binomial, Trinomial, MC, LSM, BS2, P(ITM), P(Profit), Greeks):
# +---------------------------+------------------+-----------------------+
# | Method                    | Config           | Price / Value         |
# +---------------------------+------------------+-----------------------+
# | Black-Scholes             | closed-form O(1) | 4.076101              | (European ref)
# | Binomial CRR              | N=500            | 4.283160              |
# | Trinomial                 | N=500            | 4.283429              |
# | Monte Carlo               | paths=100000     | 4.077892 +/- 0.0254   | (European)
# | Longstaff-Schwartz        | paths=100000     | 4.258337              |
# | BS2/BAW (closed-form)     | O(1)             | 4.283766              |
# | P(ITM)                    | N(d2) under Q    | 0.4871                |
# | P(Profit) vs BS price     | premium=4.0761   | 0.3588                |
# | Greeks (delta/gamma/vega) | BS closed-form   | d=-0.3857 g=+0.0296   |
# +---------------------------+------------------+-----------------------+

# Example 2: European call (includes Heston and Bates, does NOT include LSM/BS2)
py scripts/option_pricing.py all --S 100 --K 100 --T 0.25 --r 0.05 --sigma 0.20
# Output (9 rows: BS, Binomial, Trinomial, MC, Heston, Bates, P(ITM), P(Profit), Greeks):
# +---------------------------+----------------------------------------+-----------------------+
# | Method                    | Config                                 | Price / Value         |
# +---------------------------+----------------------------------------+-----------------------+
# | Black-Scholes             | closed-form O(1)                       | 4.614997              |
# | Binomial CRR              | N=500                                  | 4.613001              |
# | Trinomial                 | N=500                                  | 4.613999              |
# | Monte Carlo               | paths=100000                           | 4.620907 +/- 0.0295   |
# | Heston 1993               | v0=s2, k=2, th=s2, sv=0.3, rho=-0.5    | 4.577095              |
# | Bates 1996                | Heston + lam=1, mu_J=-0.05, sig_J=0.10 | 4.924756              |
# | P(ITM)                    | N(d2) under Q                          | 0.5299                |
# | P(Profit) vs BS price     | premium=4.6150                         | 0.3534                |
# | Greeks (delta/gamma/vega) | BS closed-form                         | d=+0.5695 g=+0.0393   |
# +---------------------------+----------------------------------------+-----------------------+
```

**Rules for `all`**:
- `--style american`: includes LSM and BS2 (the only methods for American options)
- `--style european`: includes Heston and Bates (European-only)
- Both: BS, Binomial, Trinomial, MC, P(ITM), P(Profit), Greeks

Default Heston/Bates parameters when invoked via `all` (calibrated to
typical US equity): `v0=sigma^2, kappa=2, theta=v0, sigma_v=0.3, rho=-0.5,
lambda=1, mu_J=-0.05, sigma_J=0.10`. For custom parameters, use the
`heston` / `bates` modes directly.

---

## Unsupported use cases

- **Path-dependent options** (Asian, barrier, lookback): the skill only
  implements MC for European options. Extend the framework with custom
  payoff functions.
- **Multi-asset exotic options** (basket, rainbow, spread): LSM
  can be extended for these fairly easily. Document case by case.
- **Discrete dividends**: the model assumes a continuous dividend yield `q`.
  For discrete dividends (e.g. known dates), use an equivalent q or
  adjust the model.
- **Stochastic volatility** (Heston, SABR) as a modeling choice beyond what's here: not
  implemented further. Backtesting these models in more depth needs another
  library (QuantLib).

---

## Performance tips for mass backtesting

1. **Use BS or BAW** whenever possible. They're ~2000x faster than
   binomial.
2. **Avoid unnecessary allocations**: for a batch of 1M options, the
   functions are already O(1)/op. Not much more headroom in pure Python.
3. **Reuse `numpy.random.Generator`**: create one and pass the seed to
   MC/LSM. The CLI default already uses `default_rng`.
4. **Vectorize inputs**: the skill's functions accept scalars. To
   vectorize over an array, use `np.vectorize(bs_price)` or map
   manually. The `numba` library can give an additional 10-50x speedup
   if JIT-compiled.
5. **Precompute common factors**: for a batch where only S changes,
   precompute `T, r, q, sigma, K` and only vary S in the loop.

---

## Validation

The `validate` mode runs 10 cases from `assets/validation_cases.json`
(5 European, 4 American, 1 put-call parity) and reports pass/fail:

```bash
py scripts/option_pricing.py validate
# === Black-Scholes European ===
#   [OK] Hull 9th ed Example 15.6 (ATM call): got 4.7594, ref 4.7594
#   [OK] ... (5/5 pass)
# === American (Binomial N=2000) ===
#   [OK] Hull 9th ed Example 21.1: got 4.2841, ref 4.2841
#   [OK] ... (4/4 pass)
# === Put-Call Parity (BS) ===
#   [OK] C - P = 4.8770575499, S*exp(-qT) - K*exp(-rT) = 4.8770575499
# 0 failure(s)
```

To add custom cases, edit `assets/validation_cases.json`.

---

## API as a library (not just CLI)

The functions can be imported directly in Python:

```python
from scripts.option_pricing import bs_price, binomial_price, mc_european_price, lsm_price, bs2_american_price, bs_greeks, implied_vol

# Pricing
c = bs_price(100, 100, 0.25, 0.05, 0.0, 0.20, "call")     # 4.615
p = binomial_price(100, 100, 0.25, 0.05, 0.0, 0.20, 500, "put", "european")

# Greeks (BS only)
g = bs_greeks(100, 100, 0.25, 0.05, 0.0, 0.20, "call")
# -> {"delta": 0.569, "gamma": 0.039, "vega": 19.64, "theta": -10.47, "rho": 13.08}

# Implied vol
iv = implied_vol(4.62, 100, 100, 0.25, 0.05, 0.0, "call", "european")
# -> 0.2003
```

All functions are **flat** (no classes), accept scalars, and
return floats. For vectors, use `np.vectorize` or comprehensions.

---

## License

MIT

## Related Skills

- `vectorbt` — feed option-pricing outputs (theoretical price, greeks, P(Profit)) into a vectorized backtest
- `risk-report` — portfolio-level risk metrics once options are priced and positioned
- `hedge-lab` — delta-hedging and options-based hedging constructs built on these greeks
