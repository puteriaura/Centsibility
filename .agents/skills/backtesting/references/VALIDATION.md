# Validation Suite — 4 Levels

The `validate.py` script runs **31 checks** across 4 levels to ensure that
the entire backtesting framework is mathematically correct,
economically coherent, and resilient to edge cases.

## Quick Usage

```bash
# Full suite (31 checks)
py scripts/validate.py

# Specific level
py scripts/validate.py --nivel 1
```

---

## Level 1 — CLI Modes (14 checks)

Each CLI command is invoked with real market data and built-in assets.
Verifies: no crashes, outputs contain valid results.

| # | Check | Data Source | What it verifies |
|---|-------|----------------|--------------|
| 1 | `validate` | `assets/validation_cases.json` | 4 synthetic cases pass (constant, normal, drawdown, binomial) |
| 2 | `run SPY` | `assets/sp500_close.csv` (real SPY, 1993-2026) | CAGR ≈ 8.8%, Sharpe ≈ 0.55, MaxDD ≈ -56% |
| 3 | `run built-in` | `assets/sp500_returns.csv` | Ratio computation on 1980-2025 returns CSV |
| 4 | `run --benchmark` | momentum + sp500 returns | Benchmark: R², tracking error, payoff summary |
| 5 | `walkforward SPY` | `assets/sp500_close.csv` | 4 expanding-window splits with IS/OOS |
| 6 | `walkforward built-in` | `assets/sp500_returns.csv` | Walk-forward over a 45-year dataset |
| 7 | `event` SMA crossover | `assets/sp500_prices.csv` | BacktestEngine generates trades from OHLCV |
| 8 | `optmpt` multi-asset | `assets/multi_asset_prices.csv` | Markowitz: SPY + QQQ + GLD + TLT + BTC |
| 9 | `optmpt` built-in | `assets/sp500_returns.csv` | Optimization with 1 asset (weight ≈ 1.0) |
| 10 | `marginal` | `assets/sp500_close.csv` | Distribution fitting: Johnson SU best fit |
| 11 | `marginal` built-in | `assets/sp500_returns.csv` | Same, with 45 years of returns |
| 12 | `forward project` | `assets/sp500_close.csv` | Fan chart projection with Johnson SU |
| 13 | `forward risk` | `assets/sp500_close.csv` | Forward VaR, cVaR, MaxDD, ruin probability |
| 14 | `forward stress` | `assets/sp500_close.csv` | Parametric shock on SPY |

---

## Level 2 — Mathematical Consistency (7 checks)

Each ratio is tested against known mathematical properties.

| # | Check | Method | Property |
|---|-------|--------|-----------|
| 15 | **Scale invariance** | Compute all ratios on P and P×1000 | Sharpe, Sortino, MaxDD, CAGR, Kelly, Calmar, Rachev, profit factor, payoff are identical |
| 16 | **Constant-vol series** | 252 days at +1%/day | Annualized vol ≈ 0 |
| 17 | **Constant-MaxDD series** | 252 days at +1%/day | Max drawdown ≈ 0 |
| 18 | **Constant-Sharpe series** | 252 days at +1%/day | Sharpe → ∞ (vol → 0) |
| 19 | **White-noise walk-forward** | N(0, 1%) returns | No crash on random data; splits generated |
| 20 | **DuPont ROE** | Synthetic income + balance sheet | `roe_check` (product of 5 factors) ≈ `roe_direct` (NI/Equity) |
| 21 | **Altman Z** | Synthetic income + balance sheet | Z = 1.2A + 1.4B + 3.3C + 0.6D + 1.0E verified |

---

## Level 3 — Edge Cases (8 checks)

The framework must handle degenerate inputs without crashing.

| # | Input | Expected Behavior |
|---|-------|------------------------|
| 22 | 2 rows of data | Sharpe = NaN, CAGR computable |
| 23 | 3 rows of data | No crash |
| 24 | Negative prices | NaN propagates silently, no crash |
| 25 | Flat series (all 100) | Sharpe = NaN, CAGR = 0 |
| 26 | NaN in the price series | NaNs dropped, no crash |
| 27 | Commission = 100% | CAGR = -100% (cost destroys all capital) |
| 28 | Walk-forward gap = 5000 | 4 splits generated (gap < data, split 0 skipped for empty IS) |
| 29 | Markowitz with 1 asset | Weight ≈ 1.0 |

---

## Level 4 — Regression (4 checks)

Post-fix validation to make sure nothing is broken.

| # | Check | Method |
|---|-------|--------|
| 30 | `pytest test_ratios.py` | All 18 unit tests pass |
| 31 | Markowitz reproducibility | Same seed=42 → same optimal portfolio (verifies isolated RNG) |
| 32 | Parameter sweep | Varying parameters produces different results (strategy evaluated correctly) |
| 33 | Monte Carlo search | Random parameter combinations produce different results |

---

## Example Output

```
   ▐▛σ σ▜▌     Finance skills
  ▝▜█████▛▘    multi-module suite
   ▘▘   ▝▝

  ▸ Level 1 — CLI Modes (14 checks: CLI execution + metrics)
  ──────────────────────────────────────────────────────
    ✓ validate  · 4/4 synthetic cases pass
    ✓ SPY buy & hold 1993-2026  · CAGR 8.8% · Sharpe 0.55
    ...

  ▸ Level 2 — Mathematical Consistency (7 checks: ratio properties)
  ───────────────────────────────────────────────────────────
    ✓ Scale invariance  · 10 ratios unchanged
    ...

  RESULT: ✓ 31/31 checks passed — 0 failed
```

---

## Maintenance

When adding a new feature or fixing a bug:

1. Add a check at the corresponding level in `validate.py`
2. Verify it passes with `py scripts/validate.py --nivel N`
3. Run the full suite to confirm there are no regressions

The 4-level structure ensures that:
- CLI commands don't crash (**Level 1**)
- The math is correct (**Level 2**)
- Edge cases are handled (**Level 3**)
- Existing functionality is preserved (**Level 4**)
