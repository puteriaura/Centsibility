---
name: portfolio
description: "Quantitative portfolio construction and optimization: Markowitz (scipy.optimize + Monte Carlo), Black-Litterman (CAPM prior, absolute/relative views, Bayesian posterior), HRP/HERC/NCO (hierarchical clustering, risk parity, NCO with constraints). All flat numpy + scipy, no Riskfolio-Lib or PyPortfolioOpt."
metadata:
  origin: github.com/gauss314/skills
  translation: SKILL.md and references/ translated from the original Spanish; scripts/ left as-authored
license: MIT
---

# Portfolio — Quantitative Portfolio Optimization

Source: adapted from `gauss314/skills` (MIT license). Original documentation is in Spanish; this file and `references/` have been translated to English. `scripts/` is unchanged from upstream.

This skill implements **3 portfolio optimization approaches** from the course material
(notebook `Clase_08_teoria_2025_portafolio.ipynb` and PDF `Portafolios 2025 Ucema.pdf`):

1. **Markowitz / Mean-Variance** — Convex optimization via `scipy.optimize`
   + Monte Carlo simulation + efficient frontier + CML.
2. **Black-Litterman** — Bayesian combination of market-equilibrium returns
   (reverse-engineered CAPM) with investor views, including the uncertainty
   matrix Ω (Idzorek method).
3. **HRP / HERC / NCO** — Hierarchical portfolio construction via clustering
   (single/complete/average/ward), risk parity, and NCO with constraints.

All scripts use only `numpy`, `pandas`, and `scipy`. No heavy dependencies.
This skill is **standalone**: it works without `skills/backtesting`.

For post-optimization performance ratios (Sharpe, Sortino, VaR, drawdowns, etc.)
see the sibling skill:
[`skills/backtesting`](https://github.com/gauss314/skills/tree/main/skills/backtesting).

Part of the [Gauss314 Skills Repository](https://github.com/gauss314/skills).

---

## File Map

```
skills/portfolio/
├── SKILL.md                           ← This file
├── references/
│   ├── PORTFOLIO_THEORY.md            ← MPT, Markowitz, efficient frontier
│   ├── BLACK_LITTERMAN.md             ← BL: prior, views, posterior, omega
│   ├── HIERARCHICAL.md                ← HRP, HERC, NCO, clustering
│   └── RISK_MEASURES.md               ← VaR, CVaR, MAD, MSV, DR, MDD
├── assets/
│   ├── sample_prices.csv              ← Multi-asset prices for examples
│   ├── sample_returns.csv             ← Multi-asset returns
│   ├── sample_mcaps.json              ← Market caps for Black-Litterman
│   └── defaults.json                  ← Default parameters
├── scripts/
│   ├── __init__.py
│   ├── portfolio.py                   ← Core: Markowitz, Sharpe, Monte Carlo, frontier
│   ├── black_litterman.py             ← BL: prior, posterior, omega, views
│   ├── hierarchical.py                ← HRP/HERC/NCO: clustering, risk parity, constraints
│   ├── risk_measures.py               ← VaR, CVaR, MAD, MSV, MDD, DR
│   ├── covariance.py                  ← Covariance: hist, ledoit-wolf, oas, ewma
│   └── cli.py                         ← Unified CLI (12 modes)
└── tests/
    ├── __init__.py
    └── test_portfolio.py              ← Tests + validation against the notebook
```

### What each script does

| Script | Role | Key functions |
|--------|-----|----------------|
| `portfolio.py` | Markowitz optimization core | `max_sharpe_optim`, `min_variance_optim`, `random_portfolios`, `efficient_frontier`, `cml_portfolio`, `asset_stats` |
| `black_litterman.py` | Full Black-Litterman | `market_implied_risk_aversion`, `market_implied_prior_returns`, `bl_posterior_returns`, `omega_idzorek` |
| `hierarchical.py` | HRP / HERC / NCO | `hrp_portfolio`, `herc_portfolio`, `nco_portfolio`, `nco_with_constraints`, `hrp_constraints` |
| `risk_measures.py` | Risk measures | `var_historic`, `cvar`, `max_drawdown`, `cdar`, `diversification_ratio`, `risk_contribution` |
| `covariance.py` | Covariance estimation | `cov_hist`, `cov_ledoit_wolf`, `cov_oas`, `cov_ewma` |

---

## Quick Start

### Markowitz (scipy.optimize)

```bash
# Max Sharpe with 3 assets
py scripts/cli.py markowitz --assets assets/sample_returns.csv

# With a custom risk-free rate
py scripts/cli.py markowitz --assets assets/sample_returns.csv --rf 0.05

# Individual statistics
py scripts/cli.py stats --assets assets/sample_returns.csv
```

### Monte Carlo

```bash
# Simulate 10,000 random portfolios
py scripts/cli.py montecarlo --assets assets/sample_returns.csv

# Save the frontier to CSV
py scripts/cli.py montecarlo --assets assets/sample_returns.csv --save frontier.csv
```

### Efficient Frontier

```bash
py scripts/cli.py frontier --assets assets/sample_returns.csv --n 50
```

### CML — Leverage and Deleverage

The tangency portfolio (max Sharpe) is combined with the risk-free asset
to reach any point on the Capital Market Line (CML), while keeping
the same Sharpe ratio.

```bash
# Pure tangency portfolio (w=1)
py scripts/cli.py cml --assets assets/sample_returns.csv --weight 1.0

# Deleverage: 60% in tangency, 40% in Rf (less risk, same Sharpe)
py scripts/cli.py cml --assets assets/sample_returns.csv --weight 0.6

# Leverage: borrow 50% at Rf, invest 150% in tangency (more risk, same Sharpe)
py scripts/cli.py cml --assets assets/sample_returns.csv --weight 1.5
```

### Black-Litterman

```bash
# Prior: market-implied returns (reverse CAPM)
py scripts/cli.py bl-prior --assets assets/sample_returns.csv --market-prices assets/sample_prices.csv --mcaps assets/sample_mcaps.json

# Full BL with views + optimization
py scripts/cli.py bl --assets assets/sample_returns.csv --market-prices assets/sample_prices.csv --mcaps assets/sample_mcaps.json --views '{"BMA": 0.25, "LOMA": 0.4, "MELI": -0.1}' --confidences "0.3,0.5,0.8" --optimize
```

### HRP / HERC / NCO

```bash
# Hierarchical Risk Parity
py scripts/cli.py hrp --assets assets/sample_returns.csv

# Nested Clustered Optimization
py scripts/cli.py nco --assets assets/sample_returns.csv --clusters 3

# NCO with constraints
py scripts/cli.py nco-con --assets assets/sample_returns.csv --constraints assets/sample_constraints.csv --classes assets/sample_classes.csv
```

### Risk

```bash
# All risk measures
py scripts/cli.py risk --prices assets/sample_prices.csv

# A specific measure
py scripts/cli.py risk --prices assets/sample_prices.csv --measure var
```

---

## Using it as a Library

```python
from scripts.portfolio import *
from scripts.black_litterman import *
from scripts.hierarchical import *

import numpy as np

# --- Markowitz ---
rets = pd.read_csv('assets/sample_returns.csv', index_col=0)
result = max_sharpe_optim(rets, rf=0.045)
print(result['weights'], result['sharpe'])  # optimal weights, Sharpe

# --- CML: leverage/deleverage ---
# 60% in tangency, 40% in Rf (deleverage)
cml = cml_portfolio(rets, rf=0.045, weight_tangency=0.6)
print(cml['ret'], cml['vol'], cml['sharpe'])  # same Sharpe as tangency

# Leverage: 150% in tangency (borrow 50% at Rf)
cml2 = cml_portfolio(rets, rf=0.045, weight_tangency=1.5)
print(cml2['ret'], cml2['vol'], cml2['sharpe'])  # same Sharpe

# --- Monte Carlo ---
port_df = random_portfolios(rets, n_portfolios=10000, rf=0.045)
best = port_df.loc[port_df['sharpe'].idxmax()]
print(best['weights'])  # best Monte Carlo combination

# --- Black-Litterman ---
import json
with open('assets/sample_mcaps.json') as f:
    mcaps = json.load(f)
spy = pd.read_csv('assets/sample_prices.csv')['SPY'].pct_change().dropna()
bl_result = bl_pipeline(rets, spy.values, mcaps,
                        view_dict={'BMA': 0.25, 'LOMA': 0.4},
                        view_confidences=[0.3, 0.5], rf=0.045)
print(bl_result['posterior'])  # posterior returns

# --- HRP ---
hrp_result = hrp_portfolio(rets, linkage_method='ward')
print(hrp_result['weights'])  # HRP weights
```

---

## Dependencies

| Library | Required | Use |
|----------|:---------:|-----|
| `numpy` | ✅ | Vectorized computation, linear algebra |
| `pandas` | ✅ | CSV I/O, DataFrames |
| `scipy` | ✅ | `optimize` (Markowitz), `cluster.hierarchy` (HRP/NCO), `stats` |

**Does not require** Riskfolio-Lib, PyPortfolioOpt, sklearn, cvxpy, or arch.

For visualization (dendrograms, efficient frontier) `matplotlib` can
optionally be used. Plot examples are in the reference notebook.

---

## Theoretical References

- **Markowitz (1952)**: "Portfolio Selection", *Journal of Finance*.
- **Black & Litterman (1992)**: "Global Portfolio Optimization", *Financial Analysts Journal*.
- **Idzorek (2005)**: "A Step-by-Step Guide to the Black-Litterman Model".
- **Lopez de Prado (2016)**: "Building Diversified Portfolios that Outperform Out of Sample" (HRP).
- **De Prado (2019)**: "Nested Clustered Optimization", [SSRN 3469961](https://papers.ssrn.com/sol3/papers.cfm?abstract_id=3469961).
- **Pfitzinger & Katzke (2019)**: "NCO with Constraints", [SSRN 4409173](https://papers.ssrn.com/sol3/papers.cfm?abstract_id=4409173).
- **Meucci (2006)**: "Beyond Black-Litterman: Views on Non-Normal Markets", [SSRN 1213325](https://papers.ssrn.com/sol3/papers.cfm?abstract_id=1213325).
- **Avramov (2004)**: "Bayesian Variable Selection in Portfolio Analysis", [SSRN 3326617](https://papers.ssrn.com/sol3/papers.cfm?abstract_id=3326617).

For more on **performance ratios** (30+ metrics: Sharpe, Sortino,
VaR, cVaR, Kelly, Rachev, Profit Factor, etc.) and **strategy backtesting**:
[`skills/backtesting`](https://github.com/gauss314/skills/tree/main/skills/backtesting).

---

## Reference Notebook

The theoretical content and numerical examples in this skill are based on:
- `temp/Clase_08_teoria_2025_portafolio.ipynb` — Python implementations of
  Markowitz, Monte Carlo, NCO (Riskfolio-Lib), Black-Litterman (PyPortfolioOpt).
- `temp/Portafolios 2025 Ucema.pdf` — Theoretical framework: MPT, CAPM, Fama-French,
  clustering, NCO, Black-Litterman.

The **flat numpy** implementations in `scripts/` replicate the results of those
notebooks without depending on the libraries mentioned above.

## Related Skills

- `backtesting` — performance ratios and strategy backtesting once a portfolio is built
- `risk-report` — an alternative, lighter-weight risk-metrics view on the resulting portfolio's returns
- `hedge-lab` — hedge a concentrated position that this skill's optimizers flag as a risk contributor
