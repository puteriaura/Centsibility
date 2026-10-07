# Existing Market position closure label

Finding: CONFIRMED by a regression against the actual `formatInvestmentList` helper. A quote cached during an open session retained `is_market_open = true`, so an existing position could still claim an open market at 10am Malaysian time.

The Market branch now checks the existing US session calendar before exposing its open flag. Closed sessions return false; unsupported calendar years return null; provider-reported exceptional closures remain respected during a core session. Missing quotes remain unavailable. Saved prices and position values are unchanged; no closing display is substituted into valuation or settlement. The existing-position detail labels closed-session data as a saved quote, rather than implying a current intraday price.

Verification: the new runtime regression failed before the fix and passes afterward. It covers Malaysian closed/open times, unknown calendar years, provider-reported exceptional closure, stale data and missing quotes. The existing catalogue/cache regression and frontend type check pass. This uses actual TypeScript helpers with controlled transport, not a live market provider. Full application browser verification remains blocked by sandbox runtime access.

No Fund branch, engine, migrations or financial RPC changed.
