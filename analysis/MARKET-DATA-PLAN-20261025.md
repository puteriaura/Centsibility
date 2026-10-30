# Market data: diagnosis and replacement plan

Date: 25 October 2026, Asia/Kuala_Lumpur. Branch `claude/dazzling-kalam-768258`, fast-forwarded to the live branch `codex/local-upgrade-rehearsal` at `8b21db5`.

Status: diagnosis done (read-only). The owner approved the plan in section 5 on 25 October with every section 5.8 decision at its default (recorded in BRIEF.md); the build goes to the worker on branch `feat/market-keyless-quotes`, cut from this branch. Nothing was deployed, pushed or changed in production.

## 1. In plain words

**Why MSFT says "Stale data, updated 7 Oct 9:30 pm".** Nothing has asked for a new MSFT price since 7 October. The app only fetches a price when a child opens the Market list during US trading hours, which is 9:30 pm to 4:00 am in Malaysia. The Invest page, where the MSFT holding shows, never fetches at all. Between about 8 and 19 October the Market list was also hidden by a version mismatch, so nobody could trigger a fetch even at night. The "9:30 pm" is not when the price was fetched (that was 10:06 pm); it is the opening time of that day's trading session, which Twelve Data reports as the price time.

**Whether Fund values move.** They do, but only once a week, by small amounts, and only upwards. All four live Funds are weekly. Production still runs the original "always grows" fund engine because the "ups and downs" migration (`20261006100000`) was never applied. A child checking every day sees the same number for seven days.

**The plan.** Replace Twelve Data with the keyless sources quant-terminal uses: Yahoo Finance first, Nasdaq's public API as the fallback. One request now gives both the price and the price history. A scheduled job refreshes every instrument once after each US close, so children see the closing price in the morning. A closed-market price fetched after the close is no longer called stale. Quotas, the 15-minute shared cache and the closed, stale and unavailable labels stay. The data is not licensed for this app; section 5.6 records that risk. A deploy plan (DEPLOY-D) waits for the owner's yes at each step.

## 2. Diagnosis: why MSFT is stale

### 2.1 Evidence

| Source | What it shows |
|---|---|
| Local copies of production backups (server version 17.6, which is production): 9 Oct 00:07, 9 Oct 21:04 and 19 Oct 03:22 Malaysia time | The MSFT row in `market_quotes` is identical in all three: price 527.19, previous close 529.30, `is_market_open` true, `price_time` 2026-10-07 13:30 UTC (9:30 pm Malaysia, 9:30 am New York), `fetched_at` 2026-10-07 14:06:42 UTC (10:06 pm Malaysia). |
| Same backups, `market_api_calls` | Exactly 8 rows, the last at 2026-10-07 14:06:42 UTC (MSFT quote and time series). `checkRateLimit` records every attempt **before** calling the provider and deletes rows older than two days on each attempt. Rows from 6 and 7 October still being there on 19 October proves that no provider attempt happened between 7 and 19 October: seven full US sessions (8, 9, 12, 13, 14, 15, 16 October). |
| Same backups, `market_daily_closes` | MSFT ends at 2026-10-07; NVDA and GOOGL at 2026-10-06. |
| Backups dated 10 October in `analysis/private` | Excluded: they come from local rehearsal databases (server version 17.11), not production. |
| `analysis/handoff/market-network-response.json`, captured 8 Oct 20:27 UTC | The production frontend expected a `verified` field that the deployed kid-finance (v11, 6 October) did not return, so `marketCatalogueNeedsUpdate()` hid every row behind "Market data is updating, try again soon". With no rows there is nothing to tap and no quote request. DEPLOY-A (19 October) shipped the backend that returns `verified`. |
| Live code since DEPLOY-A (kid-finance v22 is this code; no `supabase/functions` commit after the `9dd961b` merge) | `getQuote` returns the cached row without refreshing whenever the US session is not open (`supabase/functions/_shared/market.ts:240`). The only exception is a one-time fetch for an instrument with no cached price, on the detail screen. MSFT has a cached price, so it never qualifies. |
| Invest page holding | `formatInvestmentList` (`supabase/functions/_shared/investments.ts:115`) only reads `market_quotes`. It never refreshes. Its card shows `price_time || fetched_at` as "updated" and `isQuoteStale` as the "Stale data" badge (`src/routes/kid.invest.tsx:1884`). |
| BRIEF.md, 9 October | The approved rule reads: "list browsing and existing cached prices still do not refresh while closed". The current behaviour is that rule working as written. |
| US session in Malaysia time | 9:30 pm to 4:00 am until 1 November 2026, then 10:30 pm to 5:00 am (the market calendar already handles daylight saving). |
| Twelve Data key name | `TWELVEDATA_API_KEY` was listed in production on 8 October (`analysis/RELEASE-PREFLIGHT.md`); DEPLOY-A changed no secrets. Not re-checked today (see section 4). |
| Twelve Data errors in function logs since 7 October | None possible up to 19 October: no attempt reached the provider. The code also swallows provider errors without logging them, so function logs could not show such errors at any time. After 19 October: not verified (section 4). |

### 2.2 Causes, in order of weight

1. **Refresh depends on a child browsing Market during US trading hours.** Children in Malaysia use the app by day, when the US market is closed. Since 19 October this is the only remaining cause, and it is the approved 9 October rule. The orchestrator's hypothesis is confirmed.
2. **8 to 19 October: client and server out of step.** The Market list showed no rows at all, so no quote could be requested at any hour.
3. **The holding card never refreshes.** Even a perfect refresh rule would not reach the Invest page, because that list reads the cache only.
4. **The "updated" time is wrong.** Twelve Data's quote `timestamp` is the opening time of the daily bar (09:30 New York), not the time of the price. The card therefore shows 9:30 pm for a price fetched at 10:06 pm.

### 2.3 Two side defects found on the way

- **False "Stale data" during trading hours.** `isQuoteStale` marks an open-market quote stale when `price_time` is more than 20 minutes old (`market.ts:183`). Because `price_time` is the bar's opening time, every refresh after 09:50 New York was flagged stale the moment it was saved.
- **Buying and selling fail by day.** `kid_market_open` and `kid_investment_close` accept a saved quote only if it is at most 15 minutes old (30 for selling) when the UTC trading window is open or the saved row says the market is open, and at most 3 hours old otherwise (`supabase/migrations/20261005120000_market_tracker.sql:196` and `:301`). With no refresh outside the session, a child trading during the Malaysian day gets "Market price is refreshing. Please try again in a moment." MSFT's saved row says the market is open, so the 15-minute rule applies to it permanently.

## 3. Diagnosis: do Fund values move in production?

**Yes, weekly, slightly, and upwards only.**

From the 19 October production backup (no names, ids or seeds read out):

- 4 active Funds, all **Weekly, 4 updates**. Three were moved from Growth Tabung on 6 October; one was opened on 7 October. No closed Funds, and no minute or daily Funds.
- 1 active Market position: MSFT, RM5.00, bought at 527.19 on 7 October at 10:06 pm.

Replaying production's live fund formula (the original `investment_fund_path` from `20261005110000`, which is deterministic) gives:

| Fund | Start | After update 1 (13 or 14 Oct) | After update 2 (20 or 21 Oct) |
|---|---|---|---|
| Low, weekly | RM30.00 | RM30.10 | RM30.36 |
| Low, weekly | RM18.59 | RM18.71 | RM18.86 |
| High, weekly | RM10.00 | RM10.40 | RM10.55 |
| Low, weekly (opened 7 Oct) | RM5.00 | RM5.04 | RM5.09 |

The next updates fall on 27 and 28 October; the Funds mature on 3 and 4 November.

**How this relates to `20261006100000_fund_ups_and_downs`.** It is not applied in production (the 8 October audit found no `min_rate` column, and DEPLOY-A excluded it on purpose). So production runs the original engine: Low 0.1% to 1.0% per update, Medium 0.1% to 3.0%, High -2% to +5% with a floor at the amount put in. Values only rise.

**Mismatch to flag (outside this task).** kid-finance's `invest-preview` (`supabase/functions/kid-finance/index.ts:597`) already uses the new ranges (plus or minus 0.5%, 1% and 2%), and the Invest screen shows that preview. Children are therefore shown a possible range, including possible losses, that the live engine cannot produce. Changing the Fund engine is out of scope under the 9 October brief, so this needs a separate owner decision: apply the deferred migration through a proper database release, or point the preview back at the live ranges.

## 4. What could not be checked, and the read-only query for it

This session's safety controls refused a live production read (`sb.cmd db query --linked`, one SELECT on market tables only). It was not retried. Everything above up to 19 October comes from the local production backups; anything after 19 October is inferred from the code.

To close the gap, the worker can run this inside a read-only transaction, through `C:\Users\ASUS\.supabase-centsibility\sb.cmd db query --linked` or the dashboard SQL editor. It reads no personal data.

```sql
begin read only;
select json_build_object(
  'now_utc', now(),
  'quotes', (select json_agg(json_build_object('symbol', symbol, 'price', price, 'is_market_open', is_market_open,
             'price_time', price_time, 'fetched_at', fetched_at) order by fetched_at desc) from public.market_quotes),
  'api_calls_total', (select count(*) from public.market_api_calls),
  'api_calls_last', (select max(called_at) from public.market_api_calls),
  'api_calls_by_day', (select json_agg(x) from (select (called_at at time zone 'UTC')::date as day, endpoint, count(*) as n
                       from public.market_api_calls group by 1, 2 order by 1) x),
  'fund_positions', (select json_agg(x) from (select tier, frequency, lock_ticks, status, count(*) as n
                     from public.investments where mode = 'fund' group by 1, 2, 3, 4) x),
  'fund_low_label', (select public.investment_fund_options()->'tiers'->'low'->>'label')
) as evidence;
rollback;
```

Also: `sb.cmd secrets list --project-ref uoghvqciodboxhfopuip`, reporting names only, never digests or values.

Expected result if the diagnosis holds: MSFT still fetched 2026-10-07 14:06 UTC; either the same 8 call rows, or only calls made during US trading hours after 19 October.

## 5. Plan for approval

### 5.1 Design

**A. Provider module (new, server-only).** `supabase/functions/_shared/market-providers.ts`, adapted from quant-terminal's `lib/providers.js`, with the quant-terminal MIT copyright and permission notice at the top of the file. Only what Market Tracker needs:

- **Yahoo chart** (primary): `GET https://query1.finance.yahoo.com/v8/finance/chart/{SYMBOL}?interval=1d&range=6mo&includePrePost=false`, with the bare `User-Agent: Mozilla/5.0` that quant-terminal found Yahoo accepts. One request returns the price (`regularMarketPrice`), the real time of that price (`regularMarketTime`), the previous close, the currency and about 126 daily closes. Twelve Data needed two requests for the same thing.
- **Nasdaq** (fallback): quotes from `GET https://api.nasdaq.com/api/quote/watchlist?symbol=msft|stocks&...` (up to 20 symbols per request; ETFs use `etf`, taken from `market_symbols.kind`), and daily closes from `/api/quote/{SYMBOL}/historical`. The parsing relies only on fields quant-terminal itself reads (`lastSalePrice`, `percentageChange`, `marketStatus`, and the historical `date` and `close`).
- Every HTTP attempt is recorded in `market_api_calls` before it is sent, with the provider in `endpoint` (for example `yahoo:chart`), and counts against the budget. A 429 or a failure moves on to the next provider. If both fail, the existing degraded path applies: the cached price is shown as stale, or "unavailable" if there is none. A price is never invented.
- One structured log line per attempt (provider, symbols, ok, HTTP status, milliseconds, reason), so DEPLOY-D and later support can read provider health from function logs. There are no credentials to leak.

Not ported: crypto, forex, futures, Alpaca and Polygon keys, screeners, news, earnings and charts. `lib/market-info.js` has nothing Market Tracker needs; the US session logic already lives in `market-calendar.ts`.

**B. `market.ts` rewrite.** Twelve Data code, URLs, key handling and its two parsers go. `getQuote` and `getDailyCloses` keep their signatures and response shapes, so the frontend needs no change.

**C. New staleness meaning.**

- Market open: stale if fetched 15 or more minutes ago, or if the real price time is more than 20 minutes old. With real price times this rule now works as intended.
- Market closed: a price fetched at least 20 minutes after the latest close is final and **not stale** until the next session opens; the card shows "Market closed" without "Stale data". A price fetched before the latest close is stale until the closing refresh lands.

**D. Refresh rules.**

| Situation | Today | After |
|---|---|---|
| Market open, visible row, detail or trade, cached price 15+ minutes old | Refresh | Refresh (unchanged) |
| Market closed, instrument never priced, detail screen | One fetch (approved 9 Oct) | Unchanged |
| Market closed, cached price fetched **before** the latest close | Never refreshed | **One catch-up refresh** (scheduled job, or the first read if the job missed it) |
| Market closed, cached price fetched after the latest close | Never refreshed | No provider call (zero calls during the Malaysian day) |
| Buy or sell while closed, saved price older than the 3-hour database guard | Fails with "Market price is refreshing" | Refresh first, quota permitting, so the trade uses the last close |
| Invest page holdings and kid totals | Read the cache | Read the cache (unchanged); the scheduled job keeps it current |

The third row changes the approved 9 October rule ("existing cached prices still do not refresh while closed") for exactly one case: a price older than the latest close. After approval, BRIEF.md gets a dated entry recording this, following the 7 and 9 October precedent.

**E. Guaranteed refresh after every US close.**

- **New Edge Function `market-refresh`** (`verify_jwt = false`). It requires an `x-market-refresh-token` header equal to a new function secret `MARKET_REFRESH_TOKEN`, compared in constant time with the existing `constantTimeEqual` helper. Without the right token it returns 401 before touching the database. It never reads child data. On each run it refreshes the active catalogue symbols whose price predates the latest close (stalest first), up to the budget, and writes the official close into `market_daily_closes`. A run with nothing to do makes no provider call. A `probe` mode fetches MSFT from each provider without saving anything, for the DEPLOY-D reachability check.
- **Schedule**: a pg_cron job every 15 minutes from 17:00 to 23:59 UTC, Monday to Friday. That window covers early closes (17:00 or 18:00 UTC) and normal closes (20:00 UTC in US summer time, 21:00 UTC in winter), and gives several retries if a provider is briefly down. It calls the function through pg_net, reading the function URL and token from Supabase Vault. The two Vault secrets are created by the operator in the SQL editor and never committed.
- **Migration** `20261026000000_market_close_refresh.sql`: enables `pg_cron` and `pg_net` if missing, and schedules the job. It is guarded so the local PGlite SQL replay (which has no pg_cron) skips it. No table or financial function changes.
- **Safety net**: the catch-up rule in D means that if the job ever fails, the first child to open Market after a close still triggers the refresh.

**F. Quotas and cache.** The shared 15-minute cache, visible-row loading (at most 12 symbols), the `market_api_calls` attempt log and the current limits (6 attempts per rolling minute, 700 per UTC day) all stay. Because one Yahoo request now replaces two Twelve Data requests, the same limits cover twice as many refreshes. The scheduled job refreshes up to 6 symbols per run, so all 27 instruments are done within about an hour of the close. The known count-then-record race stays documented, as before.

### 5.2 Removing Twelve Data

- No `twelvedata` or `TWELVEDATA` string remains under `supabase/functions` (a grep is part of the checks).
- The `TWELVEDATA_API_KEY` secret stays in production, unused, so rolling back to kid-finance v22 restores the old behaviour exactly.
- Committed migrations (including the comment in `20261009010000`) and historical `analysis/` reports are left as written.

### 5.3 Licence and data terms

- Any ported code keeps the quant-terminal notice: "Copyright (c) 2026 Lewis Jackson", with the MIT permission notice, in the header of `market-providers.ts`. The module is server-only and is not in the frontend upload list, so the notice never needs to ship in the browser bundle.
- A new note, `analysis/MARKET-DATA-TERMS-RISK.md`, will record the following:
  - the Yahoo and Nasdaq endpoints are undocumented public endpoints, not licensed data feeds;
  - quant-terminal's NOTICE itself says they are used "each under its own terms" for personal analysis;
  - Centsibility shows these prices to families, which may count as redistribution;
  - no licence has been obtained, and the app must not claim one;
  - the endpoints can change or block requests without notice;
  - a licensed feed (for example a paid Twelve Data plan with display rights) is needed before any commercial launch.

  It will quote each provider's terms page, checked on the build date, without legal conclusions.
- The current Market screens make no licensing claim. An optional attribution line ("Prices from Yahoo Finance or Nasdaq, may be delayed") is recommended for the redesign rather than this branch, to avoid conflicts with the frontend redesign work (decision 4 below).

### 5.4 Tests (Deno, fixtures only, no live calls)

- Fixture files hold Yahoo chart responses (market open, market closed, an error body), Nasdaq watchlist and historical responses, and HTTP 429. The shapes follow the fields quant-terminal parses. If the owner allows one manual capture from this PC during the build, real payloads replace the hand-built ones.
- Every test injects `fetchFn`, and a guard makes any real network request fail the test.
- Cases:
  - Yahoo succeeds: quote and closes saved from one request;
  - Yahoo returns 429: Nasdaq used;
  - both fail: stale cache or unavailable, never a made-up price;
  - the 7 October MSFT row: one catch-up refresh after the close, then none;
  - closed market with a post-close price: zero calls;
  - first fetch for an unpriced instrument still works;
  - the 7th attempt in a minute is blocked;
  - trade refresh only when the database guard would refuse;
  - "updated" uses the real price time;
  - staleness rules in summer and winter time, early closes and holidays;
  - `market-refresh` rejects a missing or wrong token and refreshes only pre-close symbols, stopping at the budget;
  - the probe mode saves nothing.
- Regression checks:
  - Deno (re-run today on `8b21db5`: 65 passed, 0 failed);
  - Vitest (handoff baseline 37 files / 189 tests);
  - `tsc`;
  - SQL replay (handoff baseline 137 of 137, with the new migration's guarded part skipped);
  - the Twelve Data grep.

### 5.5 Files expected to change

- New: `supabase/functions/_shared/market-providers.ts`, `supabase/functions/market-refresh/index.ts`, fixture files, `supabase/migrations/20261026000000_market_close_refresh.sql`, `analysis/MARKET-DATA-TERMS-RISK.md`, `analysis/DEPLOY-D-MARKET-DATA.md`.
- Changed: `supabase/functions/_shared/market.ts`, `market_test.ts`, `supabase/functions/kid-finance/index.ts` (the trade handlers ask for a trade-fresh quote), `supabase/config.toml` (the `market-refresh` entry), BRIEF.md (dated entry after approval).
- Unchanged: frontend code and frontend-imported shared files (`market-calendar.ts`, `market-screening.ts`, `market-types.ts`), so DEPLOY-C's selected-folder comparison is not affected. All financial database functions and committed migrations stay untouched.
- Branch: `feat/market-keyless-quotes`, cut from this branch. Backend only, so it does not collide with `feat/redesign-periwinkle` or `claude/kid-redesign`.

### 5.6 Risks

1. **Reachability from Supabase Edge is unknown.** Yahoo is known to rate-limit cloud addresses, and Nasdaq's API sits behind bot protection. Neither can be tested from here without a deploy. DEPLOY-D therefore starts with the probe, before kid-finance changes. If both fail from Supabase, kid-finance is not deployed and Market stays as it is.
2. **Fragile endpoints.** The bare User-Agent that works for Yahoo today (seen by quant-terminal on 15 October) may stop working. The fallback and the stale labels contain the damage; the logs show it.
3. **Terms** (section 5.3).
4. **A new schedule and two extensions in production.** These are small, reversible changes: `cron.unschedule` removes the job.

### 5.7 DEPLOY-D outline (each step waits for the owner's yes)

This becomes `analysis/DEPLOY-D-MARKET-DATA.md` in the build. All Supabase steps use `sb.cmd`. Releases ship from a selected `git archive` backend folder that excludes `20261006100000` and `20261009010000`, and never use `--include-all`.

1. **D0, read-only.** Run the section 4 query; list secret names only.
2. **D1, probe.** Deploy only the new `market-refresh` function. Set `MARKET_REFRESH_TOKEN` with the board's `set-function-secret.mjs` (in the untracked `.claude/worktrees/audit-findings-remediation-c03993/docs/remediation/scripts/`), generated locally and never printed. Call the probe once and report whether Yahoo and Nasdaq answer from Supabase. **Stop** if neither does.
3. **D2.** Native backup, as in DEPLOY-A.
4. **D3.** Deploy kid-finance and parent-finance (parent-finance shares `investments.ts` and `market.ts`).
5. **D4.** Apply `20261026000000_market_close_refresh.sql`. The operator creates the two Vault secrets in the SQL editor.
6. **D5, verify.**
   - Run `market-refresh` once by hand: all instruments now show a price fetched after the last close.
   - `market_api_calls` rows name the provider.
   - `cron.job` lists the job.
   - The morning after the next close: every instrument was refreshed after that close.
   - The child Invest card shows "Market closed" without "Stale data", with a real update time.
7. **D6.** `analysis/RELEASE-D-<date>.md`, committed alone. No push without a separate yes.

**Rollback.**

- Redeploy kid-finance v22 and parent-finance v17 from the `8b21db5` selected folder (the Twelve Data secret is still there).
- Run `select cron.unschedule('market-close-refresh');`.
- Delete the `market-refresh` function.

### 5.8 Decisions needed (recommended default first)

1. Allow one refresh after each US close even when a price is cached (the change to the 9 October rule). **Default: yes**; it is the point of the task.
2. The scheduled job (pg_cron, pg_net, Vault, new function). **Default: yes.** The alternative is functions only: the first child to open Market after a close triggers the refresh, but nothing refreshes while nobody uses the app.
3. Refresh before buy or sell when the saved price is older than the database's 3-hour guard, so children can trade during the Malaysian day at the last close. **Default: yes.**
4. Attribution line in the Market screens. **Default: add it during the redesign, not on this branch.**
5. Fund preview mismatch (section 3). **Default: out of scope here**; it goes to a separate decision.

## 6. Done means

| Requirement | Where it is met |
|---|---|
| Plan approved | This document, decisions in 5.8 |
| Own branch, Twelve Data gone from the code path | 5.5 and 5.2, checked by grep |
| 15-minute shared cache, quotas, closed-market labels still work | 5.1 C, D and F; tests in 5.4 |
| At least one refresh after each US close | 5.1 E (schedule plus catch-up safety net) |
| Deno tests use fixtures, no live calls | 5.4 (network guard in every test) |
| MIT notice kept with ported code | 5.3 |
| Data terms risk written down | `analysis/MARKET-DATA-TERMS-RISK.md` (5.3) |
| DEPLOY plan waits for yes | 5.7, written up as `analysis/DEPLOY-D-MARKET-DATA.md` |
