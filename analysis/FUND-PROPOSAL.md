# Fund proposal revision — analysis only

This replaces the previous active proposal, not the production engine. No Fund redesign code, schema changes, grants, reserve debits or minute-mode wallet changes have been implemented. Direction A is the committed up/down Fund. The quarterly alternative is preserved on wip/quarterly-fund. Existing positions finish under their original stored rules.

## Decisions recorded

Use **3 months (13 weeks)** for the proposed future duration. Parent funds gains, receives losses and supplies a reserve when the position opens. Maximum principal: RM25 per position and RM100 total active principal per child. Maximum tier defaults to Medium; a parent must authorize raising it to High. Opening above RM10 requires parent approval. Minute mode is demo only with zero wallet effect. The proposed real-money duration options remain 2, 4, 8 and 13 weeks; the new explicit decision resolves the 13-week label. Existing quarterly positions retain their stored 90-day quarter intervals and lengths, rather than converting to 91-day periods.

## Weekly calibration

The current weekly engine draws independent uniform returns from ±0.5%, ±1% or ±2% per weekly update. We compute the log-return standard deviation using 256-node quadrature of log(1+U), not a guess at volatility. The new proposal uses exactly that weekly volatility, without increasing it. The earlier proposal's 2%/4%/7% weekly log volatility was substantially larger and is withdrawn.

| Tier | Current engine weekly log volatility | Previous proposal | Revised proposal | Proposed weekly parent drift |
|---|---:|---:|---:|---:|
| Low | 0.2887% | 2.00% | 0.2887% | 0.05% |
| Medium | 0.5774% | 4.00% | 0.5774% | 0.10% |
| High | 1.1548% | 7.00% | 1.1548% | 0.20% |

The proposed drift is an explicit educational grant budget: 0.05%, 0.10% and 0.20% per week. These rates double with the current tier volatility and make higher risk have a higher expected payout. They are proposed policy amounts, not estimated market returns. The lognormal shape differs from the current bounded uniform weekly return, even though its log volatility is calibrated to that engine. Drift and tail-shape changes explain the percentile changes; volatility was not increased.

Canonical calendar-day increments sum to the weekly law. At W weeks, raw value is P × exp((μ − σ²/2)W + σΣ daily_normal/√7). Round the positive value to sen, then enforce an 85% principal floor and a 115% cap. Those clamps are enforced in this analysis reference only. The current production app must not use bounded best-case/worst-case language until transactional clamps are implemented.

## Current engine versus revised proposal: RM10, four weeks

200,000 paths per tier/duration. Every cell below is **current → revised**. Current results are the previously SQL-checked weekly baseline, whose weekly engine is unchanged by the quarterly maturity fix. Sampling uncertainty and different distribution shape mean these are estimates, not promised payouts.

| Tier | Median | Mean | p1 | p5 | p95 | p99 | Probability of loss | Probability of losing over half |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Low | 10.00 → 10.02 | 10.00 → 10.02 | 9.87 → 9.89 | 9.91 → 9.92 | 10.10 → 10.12 | 10.13 → 10.15 | 46.82% → 33.34% | 0.00% → 0.00% |
| Medium | 10.00 → 10.04 | 10.00 → 10.04 | 9.74 → 9.77 | 9.81 → 9.85 | 10.19 → 10.23 | 10.26 → 10.31 | 48.55% → 35.09% | 0.00% → 0.00% |
| High | 10.00 → 10.08 | 10.00 → 10.08 | 9.49 → 9.55 | 9.62 → 9.70 | 10.39 → 10.47 | 10.53 → 10.63 | 49.58% → 36.12% | 0.00% → 0.00% |

All 12 revised tier/duration results and their corresponding supported weekly baseline metrics are in `fund-revised-12-combinations.csv`. Current weekly durations support 2, 4 and 8 weeks, so 13-week before cells are explicitly unsupported rather than invented. The old 36-row independent-distribution speed comparison is superseded and retained only as historical input for the previous-proposal comparison.

## Expected parent cost per RM10 over four weeks

Gross gain cost is E[max(V−P,0)]. Loss receipt is E[max(P−V,0)]. Net parent cost is gain cost minus loss receipt, equivalently E[V]−P. Only the net number should be described as the expected overall cost when parents receive losses.

| Tier | Gross gains paid | Losses received | Net expected parent cost | Previous proposal mean payout | Revised mean payout |
|---|---:|---:|---:|---:|---:|
| Low | RM0.0344 | RM0.0144 | RM0.0199 | RM10.0012 | RM10.0199 |
| Medium | RM0.0689 | RM0.0289 | RM0.0400 | RM10.0026 | RM10.0400 |
| High | RM0.1381 | RM0.0579 | RM0.0802 | RM9.9969 | RM10.0802 |

## Reserve and gross exposure

Reserve 15% of principal from the parent at opening, in addition to the child's locked principal. Reject opening if the available parent wallet cannot cover this reserve. No future parent balance or external subsidy is assumed. At settlement, child receives V and parent receives R+P−V from the combined escrow. These sum to P+R; gains consume reserve and losses return to the parent. Calculate the reserve in integer sen as ceil(15 × principal_sen / 100); the floor is ceil(85 × principal_sen / 100), and the cap is floor(115 × principal_sen / 100). Round raw positive values to the nearest sen, half up, then clamp. Fractional-sen reserve excess is returned to the parent. At an exact-sen 115% cap the reserve is entirely consumed. The latent path is never fed back from a clamped display value. At the floor, the parent gets the unused reserve plus the child's loss. This requires an atomic ledger transaction and idempotent settlement in the eventual implementation.

| Principal | Parent opening reserve / maximum gain cost | Minimum child payout | Maximum gross child payout |
|---|---:|---:|---:|
| RM10 | RM1.50 | RM8.50 | RM11.50 |
| RM25 position limit | RM3.75 | RM21.25 | RM28.75 |
| RM100 total active principal | RM15 | RM85 | RM115 |

The RM100 row is the percentage exposure envelope. Actual aggregate opening reserve is the sum of each position's reserve rounded up to sen; it can exceed RM15 by less than one sen per position. Aggregate maximum gain payout remains at most RM15 because each payout cap rounds down. Unused rounding excess always returns to the parent.

The previous active RM10 proposal used a RM3 reserve and RM13 gross cap; this final proposal uses RM1.50 and RM11.50. Maximum child principal loss is 15% under the proposed enforced floor, so loss of more than half is mathematically impossible under that proposal, not merely absent from samples. These guarantees are not yet enforced by the app.

## Clamp frequency: RM10

A clamp binds when the rounded, unbounded value lies outside [850,1150] sen; touching a boundary without clipping is not counted. Terminal percentages are from 200,000 paths per tier/duration. Ever-daily percentages count a path clipped at any canonical daily observation up to its duration. Rare-tail analytical estimates use the stated lognormal law and half-sen rounding thresholds. A zero observed count does not mean a zero probability. Analytical float64 underflow is displayed as <1e-300%, not as an impossible event.

| Tier | Weeks | Terminal floor count / % | Terminal cap count / % | Ever-daily floor % | Ever-daily cap % | Analytical terminal floor % | Analytical terminal cap % |
|---|---:|---:|---:|---:|---:|---:|---:|
| Low | 2 | 0 / 0.000000% | 0 / 0.000000% | 0.000000% | 0.000000% | <1e-300% | 3.96018e-253% |
| Low | 4 | 0 / 0.000000% | 0 / 0.000000% | 0.000000% | 0.000000% | 3.94628e-178% | 5.99981e-125% |
| Low | 8 | 0 / 0.000000% | 0 / 0.000000% | 0.000000% | 0.000000% | 2.33975e-91% | 8.48225e-61% |
| Low | 13 | 0 / 0.000000% | 0 / 0.000000% | 0.000000% | 0.000000% | 5.80703e-58% | 4.28464e-36% |
| Medium | 2 | 0 / 0.000000% | 0 / 0.000000% | 0.000000% | 0.000000% | 3.47708e-89% | 1.36926e-62% |
| Medium | 4 | 0 / 0.000000% | 0 / 0.000000% | 0.000000% | 0.000000% | 9.96247e-46% | 1.94063e-30% |
| Medium | 8 | 0 / 0.000000% | 0 / 0.000000% | 0.000000% | 0.000000% | 5.94896e-24% | 2.67367e-14% |
| Medium | 13 | 0 / 0.000000% | 0 / 0.000000% | 0.000000% | 0.000000% | 1.46506e-15% | 4.66134e-08% |
| High | 2 | 0 / 0.000000% | 0 / 0.000000% | 0.000000% | 0.000000% | 7.73514e-23% | 3.48045e-15% |
| High | 4 | 0 / 0.000000% | 0 / 0.000000% | 0.000000% | 0.000000% | 6.96869e-12% | 4.86712e-07% |
| High | 8 | 0 / 0.000000% | 13 / 0.006500% | 0.000000% | 0.010000% | 2.2863e-06% | 0.00670767% |
| High | 13 | 0 / 0.000000% | 557 / 0.278500% | 0.000000% | 0.408500% | 0.000307786% | 0.285946% |

## Determinism instead of a speed distribution comparison

The analysis creates one seeded canonical calendar-day path, then replays daily, weekly and minute-demo display schedules over that same path. Display speed does not alter its random seed, elapsed economic time or terminal day. Across 100 seeds × 3 tiers × 4 durations, all **1,200** comparisons return the same integer-sen terminal value in all three modes. This checks the reference design, not a production engine that has not been written.

Minute playback is display-only: the future demo must neither open real-money positions nor read/write a wallet, reserve or financial transaction. Existing positions, including any legacy minute positions, remain governed by their stored rules; changing new-position eligibility is part of the unimplemented proposal.

Monte Carlo uses deterministic NumPy generators and float64 for analysis. The determinism reference uses SHA256/Box–Muller and the same stated law. The proposed engine uses the SHA256/Box–Muller reference: persist a server-generated 128-bit seed with an engine version and opening-time tier, drift, volatility, bounds, reserve and duration. For day d, hash the UTF-8 string fund-v2:<seed>:<d>, use the first two 64-bit digest words with the half-unit offset in the reference, and derive one normal increment. Seed and economic day do not depend on display speed. Float64 computes the latent path; all wallet, reserve, clamp and settlement values use integer sen. Implementation must verify the reference vectors, rounding, clamps, conservation and replay determinism before approval for real-money use. No exact equality between independently sampled distributions is claimed; the old RM0.05 percentile-tolerance test is no longer the speed-independence criterion.

Reproduce with `python analysis/fund-revision.py`, then `python analysis/write-fund-revision-report.py`. Outputs: the 12-row CSV and `fund-revision-validation.json`. Older baseline files remain historical evidence. This revision is still a proposal awaiting implementation approval.
