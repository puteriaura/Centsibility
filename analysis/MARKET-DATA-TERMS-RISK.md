# Market data terms and operational risk

Checked on 25 October 2026, Asia/Kuala_Lumpur. This records sources and project decisions, not a legal conclusion.

## Endpoint use

The build calls these undocumented public endpoints only from server-side Supabase Edge Functions:

- `https://query1.finance.yahoo.com/v8/finance/chart/{SYMBOL}?interval=1d&range=6mo&includePrePost=false`
- `https://api.nasdaq.com/api/quote/watchlist?symbol={encoded-symbol-and-class}`
- `https://api.nasdaq.com/api/quote/{SYMBOL}/historical?assetclass={class}&fromdate={date}&limit=9999&todate={date}`

There is no provider account, API key, contract or data licence. Centsibility must never say or imply that these prices are licensed. Every HTTP attempt is recorded before the request, within the shared six-per-rolling-minute and 700-per-UTC-day limits. The existing count-then-record concurrency limitation remains documented in code.

## Code licence and Quant Terminal

Read on 25 October 2026: `C:/Users/ASUS/Documents/Projects/Epiphany.co/Quant/TradingView REA/quant-terminal/LICENSE` and `NOTICE`.

Quant Terminal's NOTICE describes its endpoint use as subject to the individual providers' terms and intended for personal analysis. Its MIT software licence permits adapting the code with the copyright and permission notice preserved; it does not supply market-data display or redistribution rights. The complete Lewis Jackson MIT notice is retained in `supabase/functions/_shared/market-providers.ts`.

## Provider terms checked

**Yahoo: not checked.** Direct retrieval of the [US Terms of Service](https://legal.yahoo.com/us/en/yahoo/terms/otos/index.html) on 25 October 2026 returned HTTP 999. The same URL with its search-result query parameter, the [Singapore terms](https://legal.yahoo.com/sg/en/yahoo/terms/otos/index.html), and the [Canadian terms](https://legal.yahoo.com/ca/en/yahoo/terms/otos/) also returned HTTP 999. Official search-index excerpts were available, but do not constitute a successful full-page check here. No assertion about Yahoo's current personal, commercial or redistribution permission is made from those excerpts. This remains an unresolved terms check before any operational use.

**Nasdaq: checked 25 October 2026.** The [Nasdaq Legal Information page](https://www.nasdaq.com/legal), updated 11 May 2026, was retrieved. Sections 2, 6 and 7 describe personal, non-commercial service use, restrictions on capturing content, and written-permission requirements for third-party distribution. Section 9 permits changing or discontinuing services without notice. This review does not establish permission to use the undocumented API in Centsibility. The initially attempted `/terms-of-use` URL was inaccessible; `/legal` was the accessible terms page. No provider terms are quoted in this note.

## Project scope and owner decision

Displaying prices to families may count as redistribution. The owner's accepted project scope is the final-year project and private family use only, not a commercial launch. That scope is an owner decision, not a finding that a provider permits redistribution. There is no commercial-use approval or data licence in this build.

Before any commercial use, the owner must buy a licensed feed with the required display and redistribution rights. The unresolved Yahoo check and any provider permission questions must be settled separately from this code build.

## Operational risk and mitigations

The endpoints may change, rate-limit or block cloud requests at any time. Their reachability from Supabase Edge has not been tested. If providers fail, the existing UI shows cached stale data or an unavailable price; the application does not invent a price. Existing delayed-price labels remain unchanged.

The code keeps attempt budgets, a shared cache, close-aware refresh, a Yahoo-to-Nasdaq fallback and structured provider logs. A single provider module can be replaced with a licensed feed later. None of these mitigations grants data rights. No licence claim is introduced.

The existing Twelve Data secret is left untouched and unused for rollback. Its value was not read or changed. There were no live Yahoo, Nasdaq or Twelve Data API calls during this build. The only web requests were for the terms research above. Deployment, secrets, extensions, Vault and scheduling operations require the owner's later approval under `analysis/DEPLOY-D-MARKET-DATA.md`.
