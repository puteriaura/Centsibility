# Other Features: Fundamental, Sentiment, Exogenous

## A — Fundamental Analysis (Class 8)

Functions in `scripts/fundamental_ratios.py`:

- **Income metrics**: gross margin, operating margin, net margin, EBITDA margin
- **Balance metrics**: D/E, debt/assets, current/quick/cash ratios
- **Cash flow metrics**: FCF, CFO/revenue, CFO/net income
- **Valuation**: P/E, P/B, P/S, EV/EBITDA
- **Profitability**: ROE, ROA, ROIC
- **DuPont**: ROE decomposition into 5 components (tax burden × interest
  burden × margin × turnover × leverage)
- **Altman Z-Score**: bankruptcy prediction (Z > 2.99 = safe, 1.81-2.99 =
  grey zone, < 1.81 = distress)
- **Piotroski F-Score**: 9 binary criteria for fundamental quality
  (0 = weak, 9 = strong)

### Data Sources

Skill names (from the upstream `gauss314/skills` repository) that provide
structured financial data — not necessarily installed alongside this skill,
listed here as pointers to where this kind of data could come from:

| Data | Source Skills (upstream) |
|------|---------------|
| Income Statement | sec-data, macrotrends, barchart, yahoo-finance, marketwatch, google-finance |
| Balance Sheet | sec-data, macrotrends, barchart, yahoo-finance, marketwatch, google-finance |
| Cash Flow | sec-data, macrotrends, barchart, yahoo-finance, marketwatch, google-finance |
| Valuation Ratios | finviz, barchart, simplywallst, morningstar, companiesmarketcap |
| Institutional Holdings | nasdaq-data (13F), marketscreener |
| Insider Trading | nasdaq-data, barchart, finviz, marketscreener |
| Earnings Transcripts | earningswhispers |
| Analyst Ratings | barchart, google-finance, marketwatch, finnhub, marketscreener |
| Fundamental Screener | morningstar (102K+ listings), tradingview |

---

## B — Sentiment (Class 9)

No code implementation in this skill. The resources below are starting
points for a custom implementation.

### Papers

- **Loughran-McDonald (2011)**: financial dictionary for NLP. Master
  dictionary with 6 sentiment categories (positive, negative, uncertainty, litigious,
  constraining, superfluous). Better than generic dictionaries (AFINN, LIWC).
- **Tetlock (2007)**: media content → pressure on stock prices.
- **Bollen-Mao-Zeng (2011)**: Twitter sentiment predicts the Dow Jones.
- **Hutto-Gilbert (2014)**: VADER — rule-based sentiment for social
  media. Good at detecting sarcasm and emphasis.

### Data Sources

- **News**: finnhub (news by ticker), tradingview (~200 headlines/stock),
  google-finance (news with thumbnails), earningswhispers (full
  earnings-call transcripts).
- **Social media**: Reddit, X/Twitter, StockTwits APIs.
- **Alternative data**: Google Trends, SEC filing language, job postings
  (LinkedIn, Indeed).

### Edge

Sentiment is the only class that captures **narrative** — the story that
justifies price moves. Even flawless technical analysis can't
anticipate a sudden shift in market sentiment (a panic, a
FOMO wave, a surprise headline). Combining sentiment + price lets you
detect divergences: if price rises but sentiment deteriorates,
that's a weakness signal no other indicator class captures.

---

## C — Exogenous (Class 10)

Also no code implementation. Resources for a custom implementation.

### Categories

| Category | Examples | Sources |
|-----------|----------|---------|
| Rates | Fed Funds, T10Y, T2Y, SOFR, BADLAR | FRED, BCRA, investing |
| Inflation | CPI, PCE, IPC, CER | FRED, INDEC |
| Activity | GDP, PMI, EMAE, employment | FRED, INDEC |
| Volatility | VIX, VDAX, MERVAL vol | CBOE, yahoo-finance |
| Liquidity | M2, bank reserves, monetary base | FRED, BCRA |
| Commodities | Oil, gold, copper, grains | investing, yahoo-finance |
| FX | DXY, EURUSD, USDARS | FRED, BCRA, investing |
| On-chain (crypto) | BTC hash rate, active addresses, exchange flows | Glassnode, CoinMetrics |

### Edge

Exogenous factors capture the **macro regime** — the state of the economic
cycle that determines which asset classes and strategies work. A
trend-following approach on bonds works well in markets with a clear rate
trend, but gives opposite signals when the regime changes. Incorporating
exogenous data lets you rotate between strategies based on regime instead
of always running the same one. Examples:

- If VIX > 30 and rising: reduce position size, favor
  defensive assets (gold, treasuries).
- If the yield curve slope (T10Y-T2Y) inverts: likely recession →
  rotate from value to growth or from equities to bonds.
- If CPI is accelerating: position in inflation hedges (commodities,
  TIPS, real estate).
- If the monetary base is contracting: reduce systematic risk.

### References

- **FRED Macro skill**: 840K+ Fed macro series (rates, employment, GDP,
  money supply, etc.).
- **BCRA Macro skill**: Argentine macro series from the BCRA (reserves, rates,
  CER, UVA, monetary base).
- **INDEC skill**: official Argentine series (~4250 series: IPC, EMAE,
  employment, poverty, wages).
- **CBOE skill**: VIX, volatility indices, VX futures.
- **TradingView screener**: bulk screener with macro columns (interest rate,
  inflation) in certain markets.
