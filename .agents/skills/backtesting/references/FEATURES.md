# Indicators and Features — Taxonomy of 10 Classes

Implemented in `scripts/indicators.py`. Each class covers a
distinct dimension of market information, with its own mathematical properties,
parameters, and use cases.

---

## Class 1a: Trend-Following (price)

**What they are:** Low-pass filters on the price series. They suppress
high-frequency noise to reveal the underlying direction. They carry an intrinsic
lag (phase lag): more smoothing means more lag.

### Math

| Indicator | Formula | Parameters |
|-----------|---------|------------|
| SMA | (1/n) Σᵢ₌₀ⁿ⁻¹ Pₜ₋ᵢ | n = window |
| EMA | α·Pₜ + (1-α)·EMAₜ₋₁, α = 2/(n+1) | n = decay period |
| WMA | Σᵢ₌₁ⁿ wᵢ·Pₜ₋ᵢ₊₁, wᵢ = 2i/(n(n+1)) | n = window, linear weights |
| DEMA | 2·EMAₙ(P) − EMAₙ(EMAₙ(P)) | n, removes ~50% of the lag |
| TEMA | 3·EMA₁ − 3·EMA₂ + EMA₃ (notation: EMAₖ = EMAⁿ applied k times) | n, removes ~67% of the lag |
| TRIMA | Centered SMA(SMA(P, n), n) | n, double smoothing |

**Theoretical lag:** SMA(n) has lag = (n-1)/2. EMA(n) has lag ≈ (n-1)/2
too at steady state, but responds faster to recent changes.
DEMA cuts the lag ~50%, TEMA ~67%, but they amplify noise.

### Edge Between Variants

- **SMA**: used for discrete signals (crossovers) because its discontinuities
  are cleaner. E.g.: SMA 50/200 crossover.
- **EMA**: better for continuous systems (weighting, z-score) because it gives more weight
  to recent data. More sensitive to regime changes.
- **DEMA/TEMA**: useful when fast response is needed without wanting
  to use short windows (which amplify noise). Trade-off: less lag but more
  sensitivity to outliers.
- **TRIMA**: extreme smoothing, removes almost all noise but with a lot of lag.
  Useful for very long-term filters (> 1 year).

### MACD

```
MACD = EMA₁₂(P) − EMA₂₆(P)
Signal = EMA₉(MACD)
Histogram = MACD − Signal
```

Construction: the difference between two EMAs (fast − slow) creates an oscillator that
removes the long-term trend. The Signal is an additional filter. The
crossover of MACD and Signal gives momentum signals. The divergence between MACD and
price is one of the most studied signals (though with a low signal-to-noise
ratio in practical terms).

### ADX

```
+DM = Hₜ − Hₜ₋₁ (if > Lₜ₋₁ − Lₜ and > 0, else 0)
−DM = Lₜ₋₁ − Lₜ (if > Hₜ − Hₜ₋₁ and > 0, else 0)
TR = max(Hₜ−Lₜ, |Hₜ−Cₜ₋₁|, |Lₜ−Cₜ₋₁|)
+DI = EMAₙ(+DM) / EMAₙ(TR)
−DI = EMAₙ(−DM) / EMAₙ(TR)
DX = |+DI − −DI| / (+DI + −DI)
ADX = EMAₙ(DX)
```

ADX measures trend strength (not direction). Values > 25 indicate a
trend. +DI/−DI give the direction. The combination ADX > 25 AND +DI > −DI
is one of the more robust setups for trend-following.

### Indicators Included

SMA, EMA, WMA, DEMA, TRIMA, TEMA, MACD, ADX, DX, ADXR, +DI/-DI, +DM/-DM,
SAR, MOM, MIDPOINT, MIDPRICE.

---

## Class 1b: Oscillators (price)

**What they are:** Price transformations bounded to a fixed range (typically
0-100 or -1 to 1). They measure the speed of price change (momentum) or the
relative position within a historical range.

### RSI (Relative Strength Index)

```
RSI = 100 − 100 / (1 + RS)
RS = EMAₙ(ΔP⁺) / EMAₙ(|ΔP⁻|)
```

Where ΔP⁺ = max(Pₜ−Pₜ₋₁, 0), ΔP⁻ = min(Pₜ−Pₜ₋₁, 0). Wilder's original uses
SMA instead of EMA. The EMA formula converges to stable values faster.

RSI measures the magnitude of recent gains vs recent losses,
normalized to [0, 100]. Classic levels: 30/70 (oversold/overbought).

**Edge vs raw price:** RSI can show **divergence** — price makes
a new high but RSI doesn't (bearish divergence). This signals
underlying weakness that price alone doesn't show. However, divergence
has a low hit rate as a standalone signal; it works better as a
filter (don't take trend-following signals if there's divergence).

### Stochastics (%K, %D)

```
%K = 100 × (Cₜ − Lₙ) / (Hₙ − Lₙ)
%D = SMA₃(%K)
```

Where Lₙ, Hₙ are the n-period low/high. %K measures where price closed
within the recent range. %D is a smoothed average.

**Difference from RSI:** Stochastics uses the price range (high-low), not the
day-to-day change. It's more volatile than RSI and gives more signals. Slow stochastics
(%D) is the more commonly used version.

### MFI (Money Flow Index)

```
MFI = 100 − 100 / (1 + MFR)
MFR = Σ MF⁺ / Σ MF⁻
MF = Typical Price × Volume
```

Like RSI but volume-weighted. Adds the flow dimension. MFI > 80
with price rising but MFI falling = distribution (a more reliable divergence
than RSI because it incorporates volume).

### Indicators Included

WILLR, APO, PPO, STOCH, STOCHF, RSI, BOP, CMO, ROC, MFI, TRIX, ULTOSC.

---

## Class 1c: Contrarian (saturation)

**What they are:** Detect when price is at a statistical extreme of its
recent distribution, suggesting trend exhaustion or an imminent
reversal. They react faster than trend-following indicators at inflection points.

### Bollinger Bands

```
Middle = SMAₙ(P)
Upper = SMAₙ(P) + k · σₙ(P)
Lower = SMAₙ(P) − k · σₙ(P)
```

Volatility bands: when price touches the upper band, it's k
standard deviations from the n-day mean. n=20, k=2 is the original Bollinger
default.

**Quantitative edge:** the bands are dynamic — they widen in high
volatility and contract in low vol. An extreme contraction (squeeze)
often precedes large moves. The normalized band width
(Width = (Upper−Lower)/Middle) is a predictor of future vol.

**Contrarian:** buying at the lower band and selling at the upper band works
in sideways ranges. In strong trends, price can "walk" the
band — in that case the indicator stops being contrarian and
trend-following (Class 1a) is more appropriate.

### CCI (Commodity Channel Index)

```
CCI = (TPₜ − SMAₙ(TP)) / (0.015 · MDₙ)
TP = (H + L + C) / 3
MDₙ = mean absolute deviation of TP over n periods
```

Similar to Bollinger but uses Typical Price instead of close and mean absolute
deviation instead of std. More sensitive to outliers.

### ATR (Average True Range)

```
TR = max(Hₜ−Lₜ, |Hₜ−Cₜ₋₁|, |Lₜ−Cₜ₋₁|)
ATR = EMAₙ(TR)
```

Not an oscillator and gives no direction — it's a **volatility
estimator**. Used for:
- Position sizing (invest less when ATR is high)
- Dynamic stop loss (stops at a multiple of ATR)
- Normalizing indicators across assets with different volatility

### Indicators Included

CCI, AROON, AROONOSC, BBANDS, TRANGE, ATR.

---

## Class 2: Flow (volume, derivatives)

**What they are:** Incorporate volume, open interest, and order-flow
information. They operate along a dimension orthogonal to price — price and volume are
semi-independent.

### OBV (On-Balance Volume)

```
OBVₜ = OBVₜ₋₁ + Volₜ if Cₜ > Cₜ₋₁
OBVₜ = OBVₜ₋₁ − Volₜ if Cₜ < Cₜ₋₁
OBVₜ = OBVₜ₋₁ if Cₜ = Cₜ₋₁
```

Accumulates volume in the direction of the price change. It's a net-flow
indicator. OBV-price divergence is one of the oldest and most
respected signals: price rises but OBV falls = distribution (smart money selling).

**Limitation:** OBV ignores the magnitude of the price change — every
upward move counts the same, whether +0.01% or +5%. AD (Accumulation/Distribution)
corrects this by weighting by where price closed within the day's range.

### AD (Accumulation/Distribution)

```
MFM = ((Cₜ − Lₜ) − (Hₜ − Cₜ)) / (Hₜ − Lₜ)  (Money Flow Multiplier)
ADₜ = ADₜ₋₁ + MFM × Volₜ
```

MFM ranges from -1 to +1, weighting the close's position within the day's range.
AD is more precise than OBV because it captures the intensity of the move.

### VWAP

```
VWAPₜ = Σ(Pᵢ · Volᵢ) / Σ(Volᵢ), i = 1..t within the day
```

Used by institutions as an execution benchmark. Price above
VWAP = buying bias, below = selling bias.

### Indicators Included

VWAP, OBV, AD, ADOSC. Interfaces for external metrics (put/call ratio,
funding rate, open interest change).

---

## Class 3: Combined and Normalization

**What they are:** Operators over indicators — they combine, normalize, and
transform them to build multi-dimensional signals.

### cross_indicator(A, B, method='zscore_weight')

Weights indicator A by the z-score of B. Mathematically:

```
zB = (Bₜ − rolling_mean(B, n)) / rolling_std(B, n)
output = A × Φ(zB)
```

Where Φ is the normal CDF (compresses extreme z-scores to [0,1]). Works
as a gate: B confirms or refutes A's signal. Example: RSI
confirmed by volume (high OBV z-score).

### range_bound(series, window)

```
output = (series − rolling_min(series, n)) / (rolling_max(series, n) − rolling_min(series, n))
```

Maps any series to [0, 1] using a rolling min/max. Useful for normalizing
heterogeneous indicators (e.g. RSI [0,100] + CCI [-∞,∞] + MFI [0,100]) before
combining them. The rolling window avoids look-ahead bias.

### zscore_norm(series, window)

```
output = (series − rolling_mean(series, n)) / rolling_std(series, n)
```

Rolling Gaussian normalization. Output is dimensionless — lets you
sum signals from different indicators without one dominating by scale.

**⚠️ CRITICAL:** All normalizations must use **rolling** windows.
Global statistics introduce **look-ahead bias** (data leakage).

---

## Class 4: Discrete Counts (Poisson, Binomial)

**What they are:** Probabilistic models for discrete events — not for continuous
time series. They measure frequency of occurrence, not magnitude.

### Poisson Rate

```
λ̂ = N_events / T_periods
P(k events in t) = e^{−λt} · (λt)ᵏ / k!
```

For rare events: flash crashes, defaults, price gaps, volatility
jumps. The estimated λ lets you compute the probability of 0, 1,
or N events occurring in a future period.

**Edge:** an asset can have low volatility (normal continuous measures)
but a high rate of extreme events (Poisson). This is invisible to all
the classes above.

### Binomial Ratio

```
p̂ = N_successes / N_trials
```

Proportion of positive days out of the total. With a small-sample
correction (unbiased_estimator). Useful for measuring a strategy's consistency
independent of the magnitude of gains.

### Indicators Included

`poisson_rate(events, period)`, `binomial_ratio(successes, trials)`,
`unbiased_estimator(p_hat, n)`, `event_probability(rate, threshold)`.

---

## Class 5: Seasonality

**What they are:** Deterministic periodic patterns — they don't depend on price
but on the point in time (hour, day, month, cycle).

### Fourier Terms

```
ϕⱼ(t) = sin(2πjt / T), cos(2πjt / T), j = 1..n
```

Generates n sin/cos pairs for any period T. These are orthogonal
features that capture cycles of any frequency with no rolling windows or lag.
Used as input for ML models (linear regression, random forest, etc.).
Advantage over seasonal_profile: they don't require historical data for the
asset — they're deterministic.

### STL Decomposition

Decomposes the series into trend + seasonality + residual using
LOESS (local regression). A wrapper around `statsmodels.tsa.seasonal.STL`.
Parameters: period (days), seasonal (seasonal smoother length),
trend (trend smoother length).

### seasonal_profile

```
mean(series[indices_of_the_same_period])
```

Groups observations by period (Monday, Tuesday, ..., hour 1, hour 2, ...)
and computes the average. Simple and effective for detecting calendar
patterns.

### Edge

Trend-following indicators detect a trend **after** it appears.
Seasonality predicts moves **before** they happen, based on
repeating temporal patterns. The combined edge: use seasonality to
bias position (e.g. tend to be long in January for the January effect) and
trend-following to confirm the entry.

### Indicators Included

`seasonal_profile(series, period)`, `fourier_terms(T, n_terms)`,
`stl_decompose(series, period)`.

---

## Class 6: Statistical

**What they are:** Rolling moments of the return distribution. They measure shape,
not direction.

### Rolling Moments

```
μₜ = rolling_mean(r, n)
σₜ = rolling_std(r, n)
γₜ = rolling_skew(r, n)    — skewness: positive = long right tail
κₜ = rolling_kurt(r, n)    — kurtosis: > 3 = heavier tails than normal
```

The window n must be large enough for a stable estimate
(minimum 21 days for skew/kurt, 63+ recommended). Individual values are
noisy; analyze the evolution (skew/kurt trend) rather than the
absolute value.

### Tails Ratio

```
TR(α) = Q(1−α) / Q(α)
```

Ratio of upper to lower quantiles. Measures tail symmetry. TR > 2
indicates significant asymmetry. Complements skewness but is more robust
to extreme outliers.

### Best Fit Distribution

Across 5 parametric distributions: Normal (2 params), t (3), NCt (4),
Laplace (2), Johnson SU (4). Johnson SU:

```
Z = γ + δ · sinh⁻¹((X − ξ) / λ)
X = ξ + λ · sinh((Z − γ) / δ)
```

Johnson SU captures arbitrary skew and kurtosis. It's the only distribution
with 4 parameters that can model any combination of skew/kurt.
In practice, it's the best fit for equity returns (see VALIDATION.md,
Level 1 — marginal test: KS ≈ 0.01 vs Normal ≈ 0.07).

### Indicators Included

`rolling_vol(returns, window)`, `rolling_skew(returns, window)`,
`rolling_kurt(returns, window)`, `tails_ratio(returns, alpha)`,
`zscore(series, window=None)`, `best_fit_dist(returns)`,
`fit_distribution(returns, name)`.

---

## Class 7: Referential (benchmark)

**What they are:** Relative metrics between pairs of assets. They measure relationships,
not absolute values.

### Beta and Alpha

```
β = Cov(r_strat, r_bench) / Var(r_bench)
α = (r_strat − r_f) − β · (r_bench − r_f)
```

Beta measures systematic exposure to the benchmark. Beta = 1: the asset moves
with the market. Beta = 0: no correlation. Beta < 0: inverse.

Jensen's Alpha: return adjusted for market risk. It's the standard for
evaluating whether a manager adds value vs a passive strategy. α > 0 means
the strategy beat the risk-adjusted benchmark.

### Rolling Correlation

```
ρₜ(A, B) = rolling_cov(A, B, n) / (rolling_std(A, n) · rolling_std(B, n))
```

Supports Pearson, Kendall, and Spearman. Pearson captures linear correlation;
Spearman captures any monotonic relationship (better for assets with
non-linear relationships). Kendall is more robust to outliers.

### Cross-Asset Matrix

Generates the full correlation matrix for N assets. Useful for:
- Detecting regime changes (all correlations tend toward 1 in crises).
- Identifying low-correlation assets (diversification candidates).
- Building portfolios with a target correlation.

### Cross-Timeframe Correlation

Correlation between the same series at different frequencies (e.g. daily
vs weekly returns). If intra-timeframe correlation is low, the signal
isn't consistent across timeframes — possible overfitting.

### Indicators Included

`alpha(strat, bench, rf)`, `beta(strat, bench)`,
`rolling_corr(A, B, window, method)`, `cross_asset_matrix(returns_df, method)`,
`cross_timeframe_corr(A, B, periods)`.

---

## Class 8: Fundamental

Implemented in `scripts/fundamental_ratios.py`.

### Altman Z-Score (bankruptcy prediction)

```
Z = 1.2·A + 1.4·B + 3.3·C + 0.6·D + 1.0·E

A = Working Capital / Total Assets    — operating liquidity
B = Retained Earnings / Total Assets   — cumulative profitability
C = EBIT / Total Assets                — asset productivity
D = Market Cap / Total Liabilities     — market solvency
E = Sales / Total Assets               — asset turnover
```

Z > 2.99: safe. 1.81 < Z < 2.99: grey zone. Z < 1.81: distress.

**Don't apply to banks or financials:** negative working capital is
structural for banks (they lend long-term, take deposits short-term).
A healthy bank's Z-score can be < 1.81, giving false positives.

### Piotroski F-Score (fundamental quality)

9 binary criteria (0/1), score 0-9:

**Profitability (4):** NI > 0, CFO > 0, ROA improved, CFO > NI.
**Leverage/Liquidity (3):** debt/assets decreased, current ratio improved,
  shares not diluted.
**Operating Efficiency (2):** gross margin improved, asset turnover improved.

F-Score ≥ 7: fundamentally strong. ≤ 3: weak. Useful as a stock-selection
filter: buy only companies with F-Score ≥ 7.

### DuPont (ROE Decomposition)

```
ROE = NI / Equity = Tax × Interest × Margin × Turnover × Leverage
     = (NI/EBT) × (EBT/EBIT) × (EBIT/Rev) × (Rev/Assets) × (Assets/Equity)
```

Decomposes ROE into 5 factors that identify the source of the return:
- **Tax burden**: how much the company keeps after taxes.
- **Interest burden**: how much it keeps after interest.
- **Operating margin**: core-business profitability.
- **Asset turnover**: efficiency in using assets.
- **Leverage**: financial leverage.

Two companies with the same ROE can have very different risk profiles
(e.g. one with high margin and low leverage, another with low margin and high
leverage).

### Data Sources

Accepts DataFrames from data sources such as: sec-data, marketwatch, investing,
macrotrends, barchart, yahoo-finance, nasdaq-data, simplywallst, finviz
(names of upstream `gauss314/skills` data skills — not necessarily installed
here; the functions themselves just need a DataFrame in the expected shape).

---

## Class 9: Sentiment

No code implementation in this skill. Resources in
`references/OTHER_FEATURES.md`.

**Key papers:** Loughran-McDonald (2011) — financial NLP dictionary.
Tetlock (2007) — media content → price. VADER (Hutto-Gilbert, 2014)
— rule-based sentiment for social media.

**Edge:** sentiment captures **narrative** — orthogonal to price and
fundamentals. It lets you detect price-sentiment divergences that no
other indicator class captures.

---

## Class 10: Exogenous

No code implementation. Resources in `references/OTHER_FEATURES.md`.

**Categories:** rates (Fed Funds, T10Y), inflation (CPI, IPC), activity
(GDP, PMI), volatility (VIX), liquidity (M2), commodities, FX, on-chain.

**Edge:** captures the **macro regime** that determines which strategies
work. Lets you rotate between strategies based on economic context,
instead of always running the same one.

---

## Summary of Edges by Class

| Class | Dimension | Technical Edge |
|-------|-----------|--------------|
| 1a Trend | Direction (low-pass filter) | More robust in trends, known phase lag |
| 1b Oscillators | Momentum (derivative) | Divergences anticipate change (low SNR, needs a filter) |
| 1c Contrarian | Saturation (distribution tails) | Reversal timing in sideways ranges |
| 2 Flow | Conviction (volume) | More reliable divergences (smart-money detection) |
| 3 Combined | Confluence (normalization) | Eliminates look-ahead bias via rolling windows |
| 4 Counts | Frequency (Poisson/Binomial) | Orthogonal to continuous measures |
| 5 Seasonality | Cycles (Fourier/STL) | Deterministic, lag-free features |
| 6 Statistical | Distribution shape | Detects risk-regime changes pre-crash |
| 7 Referential | Relationships (correlation) | Detects correlation-regime changes |
| 8 Fundamental | Accounting health (ratios) | Orthogonal to price, a selection filter |
| 9 Sentiment | Narrative (NLP) | Detects price-narrative divergences |
| 10 Exogenous | Macro context | Strategy rotation by regime |
