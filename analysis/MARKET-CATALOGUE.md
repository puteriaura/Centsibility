# Market catalogue and visible quote refresh

The verified catalogue now contains 27 instruments: the existing 12 plus AVGO, MU, AMD, LLY, XOM, JNJ, ABBV, CSCO, AMAT, LRCX, MRK, PG, PANW, HD and CRWD.

All 15 additions were verified against [SP Funds' official SPUS holdings](https://www.sp-funds.com/SPUS/) dated **7 October 2026**, reviewed 8 October 2026. The source identifies SPUS as an AAOIFI-screened Shariah fund. Dated fund membership is screening evidence, not permanent certification. Each instrument carries its source, link and evidence date in the information popover. Existing ETF evidence remains instrument-specific. Only entries in the server screening registry appear in the picker with a moon.

Catalogue loading and ticker/name search do not read quote tables or call the quote provider. An uncached instrument can be found and selected. Quotes arrive through a separate endpoint for the rows observed inside the visible picker scroll area; offscreen rows do not trigger requests. The selected detail page may refresh its own quote and chart. Explicit open/sell actions keep their existing selected-instrument quote check. No bulk catalogue refresh remains.

The shared quote helper enforces a **15-minute fetched-value cache**, even when the provider's price timestamp is stale. Closed/unknown sessions return cached data without provider calls. Scheduled weekends, holidays and early closes use the [NYSE core-session calendar](https://www.nyse.com/trade/hours-calendars), currently covering 2026–2028; dates outside that range fail closed as unknown. A provider-reported exceptional closure during the current core session blocks further refreshes that session. An unannounced closure cannot be known before the provider first reports it. No extended-hours quotes are requested.

Availability, freshness and session are independent: an old last quote can be both closed and stale, while an uncached symbol is unavailable even when closed. Missing quotes never use an entry price. Unknown session is not shown as open or closed. Mock demo rows have separate unavailable states for the new symbols rather than fabricated prices.

The catalogue expansion uses only new forward migration `20261008030000_market_catalogue_expansion.sql`. Already committed migrations are unchanged in content; this migration does not touch Fund schema or behavior.

Verified locally:

- Runtime tests: catalogue search without quote access, 27 verified entries, all 15 sources/dates, visible-only request selection, 15-minute boundary, cached stale timestamps, provider errors, missing quotes, DST, holidays, early closes and exceptional closure caching.
- All nine existing Market helper cases pass under a Node assertion/test shim; this is not a Deno runtime test.
- The isolated SQL harness applies all migrations and confirms 15 additions, 27 active symbols and direction A Fund options. It uses PGlite, not real Postgres.
- Frontend TypeScript check passes.

Not verified: staging Twelve Data responses, Supabase Edge deployment, real Postgres, or browser visual/scroll verification. Earlier sandbox browser attempts could not navigate to the dev server. Full lint remains affected by pre-existing errors in `src/lib/edge.ts`; the changed route and calendar have no semantic lint errors. No deployment was performed.
