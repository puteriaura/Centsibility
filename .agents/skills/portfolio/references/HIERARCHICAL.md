# Hierarchical Methods: HRP, HERC, NCO

## Motivation

Markowitz has a serious problem: optimal solutions are highly unstable
under noise (typical of markets). Clustering groups of assets and building
sub-portfolios lets you average out white-noise errors within clusters
of similar assets.

For example, instead of computing covariances GGAL↔BTC, GGAL↔ETH, BBAR↔BTC, etc.
(noisy), we build one sub-portfolio of ADRs and another of cryptos: the covariance
between the two sub-portfolios is more robust.

## Distance and Clustering

### Correlation to Distance

```
d = sqrt(2 * (1 - rho))
```

This is a proper Euclidean distance metric.

### Linkage Methods

| Method | Description | When to use |
|--------|-------------|-------------|
| `single` | Smallest distance between elements | Conservative, avoids aggressive grouping |
| `complete` | Largest distance between elements | Well-separated clusters |
| `average` | Average of distances | Balanced |
| `ward` | Minimizes intra-cluster variance | **Recommended** for finance |
| `centroid` | Distance between centroids | Easy to interpret |
| `median` | Similar to centroid but more robust | With noise/outliers |

### Codependence Measures

| Measure | Description |
|--------|-------------|
| `pearson` | Linear correlation |
| `spearman` | Rank correlation (monotonic) |
| `kendall` | Pairwise concordance |
| `distance` | Euclidean distance between returns |
| `mutual_info` | Total dependence (linear + non-linear) |

## HRP — Hierarchical Risk Parity (Lopez de Prado, 2016)

Algorithm:
1. Compute the correlation matrix → distance → linkage → quasi-diagonalization
2. Recursively bisect the dendrogram
3. At each split, assign weights inversely proportional to the
   variance of each sub-portfolio
4. No quadratic optimization — only O(N) operations

Advantage: extremely robust, doesn't suffer from Markowitz's instability.

## HERC — Hierarchical Equal Risk Contribution

Similar to HRP, but at each bisection it assigns weights based on equal risk:

```
alpha = risk_right / (risk_left + risk_right)
```

## NCO — Nested Clustered Optimization (De Prado, 2019)

Pipeline:
1. Cluster assets into K groups
2. **Intra-cluster**: run Markowitz optimization within each cluster
3. **Inter-cluster**: optimize the allocation across clusters

This reduces the dimensionality of the optimization problem and averages
out noise within clusters.

### NCO with Constraints (Pfitzinger & Katzke, 2019)

An extension that allows a-priori weight constraints while
preserving the robustness of base NCO:

- **Per-asset**: `TEO >= 5%`, `SQQQ <= 3%`
- **Per-class**: `Cryptos >= 2%`, `Bank ADRs <= 6%`
- **Global**: `All assets <= 15%`

### Intra-cluster Allocation Methods

| Method | Description |
|--------|-------------|
| CHI-MD | Maximizes relative diversification |
| CHI-ERC | Maximizes Sharpe |
| HMV | Hierarchical minimum variance |
| CMV | Per-cluster minimum variance |
| HRP | Hierarchical Risk Parity |
| CEW | Equal weight per cluster |

### Diversification Metrics

| Metric | Description |
|---------|-------------|
| DR | Diversification Ratio |
| DD | Diversification Delta |
| RCE | Risk Concentration Equivalent |
| NBE | Effective Number of Bets |
