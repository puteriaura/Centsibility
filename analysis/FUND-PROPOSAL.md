# Centsibility Fund proposal — awaiting model approval

No proposed risk model, settlement change, ledger, reserve, or Fund schema has been added to production. Only analysis scripts and this proposal have been written for item 8. The numbers below describe a candidate synthetic teaching model, not forecasts of real investments.

## What the code actually does

**CONFIRMED:** New unprotected Fund updates use the first 32 bits of `md5(seed + ':' + tick) / 2^32`, mapped uniformly onto symmetric returns of ±0.5%, ±1%, or ±2% per update. Returns compound. SQL retains numeric precision internally, exposes path values at six decimal places, and pays out rounded to sen. Legacy protected positions have different stored ranges and floors.

**CONFIRMED:** Values and settlement are calculated lazily when the app calls the relevant functions. There is no per-investment minute worker. Opening debits the child's spending balance; settlement credits it. Gains and losses have no parent or pool counterpart, so redeeming these balances as real money creates an unfunded liability. The parent's role as the real banker makes that discrepancy material.

**CONFIRMED:** The current options response exposes quarterly lengths 1–4, not the screenshot's three-speed menu. The opening RPC accepts 39 combinations: three tiers multiplied by minute lengths 5/10/15, daily lengths 3/7/14, weekly lengths 2/4/8, and quarterly lengths 1/2/3/4. Quarterly settlement omits the quarterly interval and currently returns principal after 1–4 days. The Monte Carlo baseline reports raw path behavior separately from that settlement defect.

The full existing banner is: “Practice only. No real market, no real shares. Real share prices help you learn how investing works.” It describes Market Tracker prices while the Fund uses synthetic returns and changes the same wallet balance that the product treats as real money. The proposed copy below separates those facts.

**SUSPECTED, rather than established by the real code:** the catastrophic minute-over-four-weeks result in the prompt. That duration cannot be opened through the current RPC. It must not be reported as a reproduced production outcome. The actual High 15-minute raw model has a median near RM9.99, p1 RM9.01, p99 RM11.07, and roughly 50.47% chance of any loss, for RM10. The actual High 4-week raw model has median RM10.00, p1 RM9.49, p99 RM10.53, and roughly 49.58% chance of any loss. Neither charges a parent for gains.

The baseline uses 200,000 paths per accepted combination and compares its numeric port against 42 actual SQL reference ticks. Analysis uses float64 and is not an exact implementation of SQL Decimal arithmetic. `fund-current-39-combinations.csv` contains all requested metrics for the real accepted combinations, plus clearly labelled formula envelopes. Those envelopes are not enforced clamps and are not suitable for “worst case” UI promises.

## Candidate model

Use a canonical daily, server-side seeded path. Display speed changes when a value is shown, never the underlying path or terminal value. Each day uses log-return mean `−σ_week² / 14` and standard deviation `σ_week / √7`. For a duration of W weeks the terminal law is `P × exp(−σ_week²W/2 + σ_week√W × Z)`, where Z is a standard normal variable.

| Tier | Weekly log-return volatility | Daily standard deviation | Child explanation |
| --- | ---: | ---: | --- |
| Low | 2% | 0.756% | Smaller practice moves. The value can still go down. |
| Medium | 4% | 1.512% | Bigger practice moves. Losses can be larger. |
| High | 7% | 2.646% | The largest practice moves. Ask your parent before choosing this. |

These are proposed teaching parameters, chosen for comparable weekly risk, not calibrated market estimates. Zero arithmetic expectation before clamps does not mean the typical child breaks even: compounding makes the median lower, and truncating the upper tail also lowers the mean at High/13 weeks. The results table makes that visible.

Keep Daily and Weekly display choices. Remove Every minute from the real-money flow. A separate zero-money demo can illustrate the same canonical model; it must have no wallet effect, no parent exposure, no rewards for refreshing, and no urgency cues. The minute-demo rows below check the model's speed independence, not a recommendation to ship compulsive real-money updates. Cosmetic minute animation around a daily value adds little learning value, so removal is the preferred option.

Lengths in the analysis are 2, 4, 8, and 13 weeks. Thirteen weeks is 91 days and approximately three months. Decide whether the product should explicitly say “13 weeks” or use calendar months with a separately tested day-count rule.

## Proposed clamps and funding

At every displayed valuation and every settlement, clamp the amount to 60%–150% of principal after applying the defined integer-sen bounds. A RM10 position could never settle below RM6 or above RM15 **only after those clamps are implemented and enforced**. Do not ship this wording before approval, implementation, and tests.

For arbitrary principal in sen, use `floor_sen = ceil(0.6 × principal_sen)` and `cap_sen = floor(1.5 × principal_sen)`. This keeps rounded payouts inside the literal bounds. Never clamp only the preview while leaving settlement unbounded. The latent deterministic path may continue outside the displayed bounds; the money shown and paid stays clamped.

Suggested parent controls: RM25 maximum per position; RM100 maximum total principal; maximum tier Medium by default; parent approval above RM10; explicit parent consent for High. These are decisions, not implemented defaults.

At opening, debit the child's principal into an investment escrow and reserve the parent's maximum additional payout: `cap_sen − principal_sen`. Reject an opening that exceeds available parent funds or any control. For RM10, the additional reserve is RM5 and gross maximum payout is RM15. Across active positions, sum each enforced cap minus principal for the parent's additional payout exposure; show gross payout separately. At a RM100 total principal limit this candidate reserves up to RM50 additional parent funds, with up to RM150 gross payouts. Losses are child losses and credits to the parent; parent consent does not make them disappear.

At settlement, the child receives V sen, escrow releases P sen, and the parent funds V−P when positive or receives P−V when negative. Release unused reserve. Each ledger posting must balance to zero and settlement must execute once. Do not mix a reserve with a second debit of the same funds. Early closure uses the same clamped canonical value and ledger rules; it cannot bypass controls or earn a minimum return.

## Engineering after approval

Use a versioned server engine and a private seed per position. Hash canonical day indices, independent of display speed, and derive deterministic samples. Specify the Gaussian transform and Decimal/fixed-point precision before implementing; do not use client randomness or floating-point money. A preview must not disclose the seed or future path.

Use an idempotent scheduled settlement sweep and lazy catch-up, with row locks, unique ledger references, and reserve release in the same database transaction. No per-minute loop per investment. Existing positions must retain their original engine version unless the parent and child explicitly accept a migration; the currently broken quarterly maturity rule needs a separate, reviewed repair and position audit.

Test exact sen conservation, non-divisible principal bounds, concurrent opening and settlement, duplicate job delivery, early closure, insufficient reserve, all controls, and time-zone boundaries. Test canonical path determinism separately from distribution comparisons. Analysis below compares independent samples: median/p1/p5/p95/p99 must differ across speeds by no more than RM0.05 per RM10 principal. The observed maximum difference is RM0.04. This is a stated percentile tolerance, not a claim of exact distribution equality.

All 36 candidate combinations use 200,000 paths. Losing over half is impossible under the proposed 60% floor, provided every monetary path enforces it; the simulations also observed zero such cases. A low loss probability or absence of observed extremes alone never establishes an enforced bound. Monte Carlo validates the proposed law; it does not validate production code that has not been written.

## Exact proposed UI copy

Banner: “Practice returns, real family money. This Fund does not buy shares. Your parent funds gains and receives losses. Your spending balance can change.”

Tier section: “Choose how much the practice value can move.” Order: Low, Medium, High. Labels: “Low · 2% weekly volatility”, “Medium · 4% weekly volatility”, “High · 7% weekly volatility”. Info: “Volatility describes the size of moves, not a guaranteed weekly gain or loss. Changing display speed does not change risk.”

Speed: “How often would you like to see updates?” Options: “Daily” and “Weekly”. Help: “The same underlying path is used for both. Check less often if that feels better.”

Confirm template, populated from this engine version and selected principal/tier/duration: “In this practice model, about 9 in 10 outcomes finish between RM{p5} and RM{p95} after {weeks} weeks. That range is not a promise.” After enforced clamps exist: “The most you can lose is RM{principal−floor}. Your payout cannot be below RM{floor} or above RM{cap}. Your parent reserves up to RM{cap−principal} extra for gains.” Then show the selected tier explanation from the parameter table.

For High, RM10, four weeks, the weekly sample gives: “In this practice model, about 9 in 10 outcomes finish between RM7.86 and RM12.46 after 4 weeks. That range is not a promise.” Conditional bound copy after implementation: “The most you can lose is RM4. Your payout cannot be below RM6 or above RM15. Your parent reserves up to RM5 extra for gains.”

Parent summary: “Maximum extra payout reserved: RM{sum(cap−principal)}.” Supporting text: “Your children's invested principal is held separately. Maximum total payout: RM{sum(cap)}. Losses reduce their payout and return the difference to you.”

Demo banner: “Demo only. These numbers do not change anyone's money.” No “best case” or “worst case” wording may be driven by sample percentiles or sampled minima/maxima.

## Decisions to approve

1. Approve or adjust weekly volatility 2%/4%/7% and the enforced 60%–150% payout bounds.
2. Approve removal of minute updates from real-money positions, with any minute demonstration isolated from balances.
3. Approve the parent's gain funding, receipt of child losses, reservation rules, and exact parent/child consent wording.
4. Approve or change RM25 per position, RM100 total, default maximum Medium, and approval above RM10.
5. Choose 13 weeks or three calendar months; decide the reviewed treatment of existing quarterly positions.

The percentile comparisons and all requested metrics follow. Unsupported current durations are left unavailable rather than extrapolated and called production results.


## Proposed 36-combination results (RM10)

| Tier | Display | Weeks | Median | Mean | p1 | p5 | p95 | p99 | Loss | Lose > half | Expected parent gain payout | Parent p99 gain payout | Parent reserve / gross cap |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| low | daily | 2 | 10.00 | 10.00 | 9.36 | 9.54 | 10.47 | 10.68 | 49.99% | 0.00% | 0.11 | 0.68 | RM5 / RM15 |
| low | weekly | 2 | 9.99 | 10.00 | 9.36 | 9.54 | 10.47 | 10.67 | 50.12% | 0.00% | 0.11 | 0.67 | RM5 / RM15 |
| low | minute_demo | 2 | 10.00 | 10.00 | 9.36 | 9.54 | 10.47 | 10.67 | 49.94% | 0.00% | 0.11 | 0.67 | RM5 / RM15 |
| low | daily | 4 | 9.99 | 10.00 | 9.10 | 9.36 | 10.67 | 10.97 | 50.32% | 0.00% | 0.16 | 0.97 | RM5 / RM15 |
| low | weekly | 4 | 9.99 | 10.00 | 9.10 | 9.36 | 10.67 | 10.96 | 50.09% | 0.00% | 0.16 | 0.96 | RM5 / RM15 |
| low | minute_demo | 4 | 9.99 | 10.00 | 9.10 | 9.36 | 10.67 | 10.97 | 50.40% | 0.00% | 0.16 | 0.97 | RM5 / RM15 |
| low | daily | 8 | 9.98 | 10.00 | 8.75 | 9.09 | 10.96 | 11.39 | 50.83% | 0.00% | 0.23 | 1.39 | RM5 / RM15 |
| low | weekly | 8 | 9.98 | 10.00 | 8.75 | 9.10 | 10.95 | 11.38 | 50.86% | 0.00% | 0.22 | 1.38 | RM5 / RM15 |
| low | minute_demo | 8 | 9.98 | 10.00 | 8.76 | 9.10 | 10.96 | 11.40 | 50.71% | 0.00% | 0.23 | 1.40 | RM5 / RM15 |
| low | daily | 13 | 9.97 | 10.00 | 8.44 | 8.86 | 11.22 | 11.79 | 51.27% | 0.00% | 0.29 | 1.79 | RM5 / RM15 |
| low | weekly | 13 | 9.97 | 10.00 | 8.43 | 8.86 | 11.22 | 11.79 | 51.30% | 0.00% | 0.29 | 1.79 | RM5 / RM15 |
| low | minute_demo | 13 | 9.98 | 10.00 | 8.44 | 8.86 | 11.23 | 11.80 | 50.99% | 0.00% | 0.29 | 1.80 | RM5 / RM15 |
| medium | daily | 2 | 9.98 | 10.00 | 8.75 | 9.10 | 10.96 | 11.39 | 50.79% | 0.00% | 0.23 | 1.39 | RM5 / RM15 |
| medium | weekly | 2 | 9.98 | 10.00 | 8.76 | 9.10 | 10.95 | 11.38 | 50.88% | 0.00% | 0.22 | 1.38 | RM5 / RM15 |
| medium | minute_demo | 2 | 9.99 | 10.00 | 8.76 | 9.10 | 10.96 | 11.39 | 50.61% | 0.00% | 0.23 | 1.39 | RM5 / RM15 |
| medium | daily | 4 | 9.97 | 10.00 | 8.27 | 8.74 | 11.37 | 12.01 | 51.37% | 0.00% | 0.32 | 2.01 | RM5 / RM15 |
| medium | weekly | 4 | 9.97 | 10.00 | 8.27 | 8.74 | 11.37 | 12.00 | 51.16% | 0.00% | 0.32 | 2.00 | RM5 / RM15 |
| medium | minute_demo | 4 | 9.97 | 10.00 | 8.27 | 8.74 | 11.37 | 12.01 | 51.35% | 0.00% | 0.32 | 2.01 | RM5 / RM15 |
| medium | daily | 8 | 9.94 | 10.00 | 7.64 | 8.25 | 11.97 | 12.91 | 52.04% | 0.00% | 0.45 | 2.91 | RM5 / RM15 |
| medium | weekly | 8 | 9.93 | 10.00 | 7.63 | 8.25 | 11.98 | 12.92 | 52.19% | 0.00% | 0.45 | 2.92 | RM5 / RM15 |
| medium | minute_demo | 8 | 9.93 | 10.00 | 7.62 | 8.24 | 11.97 | 12.94 | 52.12% | 0.00% | 0.45 | 2.94 | RM5 / RM15 |
| medium | daily | 13 | 9.90 | 10.00 | 7.08 | 7.81 | 12.55 | 13.82 | 52.58% | 0.00% | 0.58 | 3.82 | RM5 / RM15 |
| medium | weekly | 13 | 9.90 | 10.01 | 7.08 | 7.81 | 12.55 | 13.86 | 52.54% | 0.00% | 0.58 | 3.86 | RM5 / RM15 |
| medium | minute_demo | 13 | 9.89 | 10.00 | 7.07 | 7.80 | 12.54 | 13.82 | 52.77% | 0.00% | 0.57 | 3.82 | RM5 / RM15 |
| high | daily | 2 | 9.95 | 10.00 | 7.90 | 8.46 | 11.71 | 12.51 | 51.80% | 0.00% | 0.39 | 2.51 | RM5 / RM15 |
| high | weekly | 2 | 9.95 | 10.00 | 7.90 | 8.45 | 11.71 | 12.53 | 51.82% | 0.00% | 0.39 | 2.53 | RM5 / RM15 |
| high | minute_demo | 2 | 9.95 | 10.00 | 7.90 | 8.45 | 11.71 | 12.52 | 51.99% | 0.00% | 0.39 | 2.52 | RM5 / RM15 |
| high | daily | 4 | 9.90 | 10.00 | 7.15 | 7.86 | 12.46 | 13.72 | 52.70% | 0.00% | 0.56 | 3.72 | RM5 / RM15 |
| high | weekly | 4 | 9.90 | 10.00 | 7.14 | 7.86 | 12.46 | 13.73 | 52.71% | 0.00% | 0.56 | 3.73 | RM5 / RM15 |
| high | minute_demo | 4 | 9.91 | 10.00 | 7.14 | 7.86 | 12.47 | 13.70 | 52.53% | 0.00% | 0.56 | 3.70 | RM5 / RM15 |
| high | daily | 8 | 9.81 | 9.99 | 6.19 | 7.08 | 13.58 | 15.00 | 53.83% | 0.00% | 0.77 | 5.00 | RM5 / RM15 |
| high | weekly | 8 | 9.81 | 9.99 | 6.19 | 7.09 | 13.58 | 15.00 | 53.83% | 0.00% | 0.77 | 5.00 | RM5 / RM15 |
| high | minute_demo | 8 | 9.81 | 9.98 | 6.18 | 7.08 | 13.59 | 15.00 | 53.91% | 0.00% | 0.77 | 5.00 | RM5 / RM15 |
| high | daily | 13 | 9.69 | 9.94 | 6.00 | 6.39 | 14.66 | 15.00 | 54.95% | 0.00% | 0.93 | 5.00 | RM5 / RM15 |
| high | weekly | 13 | 9.68 | 9.94 | 6.00 | 6.39 | 14.65 | 15.00 | 55.06% | 0.00% | 0.93 | 5.00 | RM5 / RM15 |
| high | minute_demo | 13 | 9.69 | 9.95 | 6.00 | 6.40 | 14.65 | 15.00 | 54.96% | 0.00% | 0.93 | 5.00 | RM5 / RM15 |

## Before comparison on the same 36 durations

Only 12 cells are current accepted combinations; 24 are unsupported. Every row and both sets of metrics also appear in the CSV. Current parent reserve/debit is **not enforced**; a gain credit is an unfunded exposure. These numbers describe raw path values, not a deployed payout guarantee.

| Tier | Display | Weeks | Median | Mean | p1 | p5 | p95 | p99 | Loss | Lose > half | Expected unfunded gain |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| low | daily | 2 | 10.00 | 10.00 | 9.75 | 9.82 | 10.18 | 10.25 | 48.37% | 0.00% | 0.04 |
| low | weekly | 2 | 10.00 | 10.00 | 9.91 | 9.93 | 10.07 | 10.09 | 45.27% | 0.00% | 0.02 |
| low | minute_demo | 2 | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported |
| low | daily | 4 | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported |
| low | weekly | 4 | 10.00 | 10.00 | 9.87 | 9.91 | 10.10 | 10.13 | 46.82% | 0.00% | 0.02 |
| low | minute_demo | 4 | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported |
| low | daily | 8 | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported |
| low | weekly | 8 | 10.00 | 10.00 | 9.81 | 9.87 | 10.13 | 10.19 | 47.79% | 0.00% | 0.03 |
| low | minute_demo | 8 | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported |
| low | daily | 13 | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported |
| low | weekly | 13 | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported |
| low | minute_demo | 13 | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported |
| medium | daily | 2 | 10.00 | 10.00 | 9.51 | 9.65 | 10.36 | 10.50 | 49.53% | 0.00% | 0.09 |
| medium | weekly | 2 | 10.00 | 10.00 | 9.83 | 9.86 | 10.14 | 10.17 | 47.80% | 0.00% | 0.03 |
| medium | minute_demo | 2 | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported |
| medium | daily | 4 | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported |
| medium | weekly | 4 | 10.00 | 10.00 | 9.74 | 9.81 | 10.19 | 10.26 | 48.55% | 0.00% | 0.05 |
| medium | minute_demo | 4 | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported |
| medium | daily | 8 | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported |
| medium | weekly | 8 | 10.00 | 10.00 | 9.63 | 9.73 | 10.27 | 10.38 | 49.15% | 0.00% | 0.07 |
| medium | minute_demo | 8 | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported |
| medium | daily | 13 | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported |
| medium | weekly | 13 | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported |
| medium | minute_demo | 13 | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported |
| high | daily | 2 | 9.99 | 10.00 | 9.04 | 9.31 | 10.73 | 11.03 | 50.38% | 0.00% | 0.17 |
| high | weekly | 2 | 10.00 | 10.00 | 9.66 | 9.73 | 10.28 | 10.35 | 49.21% | 0.00% | 0.07 |
| high | minute_demo | 2 | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported |
| high | daily | 4 | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported |
| high | weekly | 4 | 10.00 | 10.00 | 9.49 | 9.62 | 10.39 | 10.53 | 49.58% | 0.00% | 0.09 |
| high | minute_demo | 4 | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported |
| high | daily | 8 | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported |
| high | weekly | 8 | 9.99 | 10.00 | 9.27 | 9.47 | 10.54 | 10.77 | 50.04% | 0.00% | 0.13 |
| high | minute_demo | 8 | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported |
| high | daily | 13 | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported |
| high | weekly | 13 | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported |
| high | minute_demo | 13 | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported | unsupported |
