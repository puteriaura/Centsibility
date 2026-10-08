# Fund proposal revision — analysis only

This replaces the previous active proposal, not the production engine. No Fund redesign code, schema changes, grants, reserve debits or minute-mode wallet changes have been implemented. Direction A is the committed up/down Fund. The quarterly alternative is preserved on wip/quarterly-fund. Existing positions finish under their original stored rules.

## Decisions recorded

Use **3 months (13 weeks)** for the proposed future duration. Parent funds gains, receives losses and supplies a reserve when the position opens. Maximum principal: RM25 per position and RM100 total active principal per child. Maximum tier defaults to Medium; a parent must authorize raising it to High. Opening above RM10 requires parent approval. Minute mode is demo only with zero wallet effect. The proposed real-money duration options remain 2, 4, 8 and 13 weeks; the new explicit decision resolves the 13-week label. Existing quarterly positions retain their stored 90-day quarter intervals and lengths, rather than converting to 91-day periods.

## Selected weekly calibration: 2x

**CONFIRMED — analysis proposal only:** selected weekly log volatility is 2x the current engine's log volatility. Drift stays 0.05/0.10/0.20% weekly, parent-funded and capped by the 15% reserve. Clamps remain 85%/115%. No engine code changes are authorized.

| Tier | Weekly log volatility | Annualized volatility (sqrt(52)) | Weekly drift | Annualized arithmetic drift (52 weeks) |
|---|---:|---:|---:|---:|
| Low | 0.5773536% | 4.16% (about 4.2%) | 0.05% | 2.6% |
| Medium | 1.1547274% | 8.33% (about 8.3%) | 0.10% | 5.2% |
| High | 2.3096166% | 16.66% (about 16.7%) | 0.20% | 10.4% |

Annualized values describe the raw process, not capped payouts or annual parent costs. At 3x and higher the clamps eat the drift: increasing upper-tail clipping can reverse tier expected-return ordering at longer durations. This does not mean every tier and duration loses all drift.

Canonical calendar-day increments sum to the weekly law: P * exp((mu - sigma^2/2)W + sigma * sum(daily_normal)/sqrt(7)). Round half up to sen, then clamp. Production UI cannot claim these bounds until transactional enforcement exists. Legacy positions keep original rules.

## Selected 2x results per RM10

200,000 seeded paths per tier and duration. Gross gain cost is E[max(V-P,0)], losses received are E[max(P-V,0)], and net parent cost equals gain minus loss. The current weekly engine supports 2/4/8 weeks; 13 weeks is a new proposal duration. Historical 1x baseline/comparison data remain in fund-revised-12-combinations.csv; those are not the selected 2x metrics.

| Tier | Weeks | p5 RM | p95 RM | Floor % | Cap % | Gains paid RM | Losses received RM | Net parent cost RM |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Low | 2 | 9.88 | 10.14 | 0.0000 | 0.0000 | 0.0378 | 0.0278 | 0.0101 |
| Low | 4 | 9.83 | 10.21 | 0.0000 | 0.0000 | 0.0567 | 0.0369 | 0.0198 |
| Low | 8 | 9.77 | 10.31 | 0.0000 | 0.0000 | 0.0874 | 0.0474 | 0.0400 |
| Low | 13 | 9.72 | 10.41 | 0.0000 | 0.0000 | 0.1201 | 0.0548 | 0.0652 |
| Medium | 2 | 9.75 | 10.29 | 0.0000 | 0.0000 | 0.0756 | 0.0560 | 0.0197 |
| Medium | 4 | 9.66 | 10.43 | 0.0000 | 0.0000 | 0.1137 | 0.0738 | 0.0399 |
| Medium | 8 | 9.55 | 10.63 | 0.0000 | 0.0035 | 0.1746 | 0.0951 | 0.0794 |
| Medium | 13 | 9.45 | 10.84 | 0.0015 | 0.1050 | 0.2401 | 0.1100 | 0.1301 |
| High | 2 | 9.51 | 10.59 | 0.0000 | 0.0010 | 0.1515 | 0.1115 | 0.0400 |
| High | 4 | 9.33 | 10.86 | 0.0105 | 0.1870 | 0.2275 | 0.1477 | 0.0799 |
| High | 8 | 9.10 | 11.29 | 0.3360 | 2.6230 | 0.3440 | 0.1890 | 0.1550 |
| High | 13 | 8.92 | 11.50 | 1.2930 | 7.8225 | 0.4493 | 0.2177 | 0.2316 |

The 4-week rows give expected parent cost per RM10 over 4 weeks. Reserve is RM1.50 in every row. Printed weekly volatility is rounded; the sensitivity analysis uses the underlying quadrature values. FUND-VOLATILITY-TABLE.md contains 1x-4x results side by side.

## Reserve and gross exposure

Reserve 15% of principal from the parent at opening, in addition to the child's locked principal. Reject opening if the available parent wallet cannot cover this reserve. No future parent balance or external subsidy is assumed. At settlement, child receives V and parent receives R+P−V from the combined escrow. These sum to P+R; gains consume reserve and losses return to the parent. Calculate the reserve in integer sen as ceil(15 × principal_sen / 100); the floor is ceil(85 × principal_sen / 100), and the cap is floor(115 × principal_sen / 100). Round raw positive values to the nearest sen, half up, then clamp. Fractional-sen reserve excess is returned to the parent. At an exact-sen 115% cap the reserve is entirely consumed. The latent path is never fed back from a clamped display value. At the floor, the parent gets the unused reserve plus the child's loss. This requires an atomic ledger transaction and idempotent settlement in the eventual implementation.

| Principal | Parent opening reserve / maximum gain cost | Minimum child payout | Maximum gross child payout |
|---|---:|---:|---:|
| RM10 | RM1.50 | RM8.50 | RM11.50 |
| RM25 position limit | RM3.75 | RM21.25 | RM28.75 |
| RM100 total active principal | RM15 | RM85 | RM115 |

The RM100 row is the percentage exposure envelope. Actual aggregate opening reserve is the sum of each position's reserve rounded up to sen; it can exceed RM15 by less than one sen per position. Aggregate maximum gain payout remains at most RM15 because each payout cap rounds down. Unused rounding excess always returns to the parent.

The previous active RM10 proposal used a RM3 reserve and RM13 gross cap; this final proposal uses RM1.50 and RM11.50. Maximum child principal loss is 15% under the proposed enforced floor, so loss of more than half is mathematically impossible under that proposal, not merely absent from samples. These guarantees are not yet enforced by the app.

## Clamp frequency

The selected 2x terminal floor/cap binding percentages appear above. Binding means rounded raw value lies outside 850-1150 sen; touching a boundary without clipping is not binding. A zero sample count does not imply zero probability. These rates are terminal rates, not ever-daily rates. The earlier 1x clamp-frequency table is superseded.

## Determinism instead of a speed distribution comparison

The analysis creates one seeded canonical calendar-day path, then replays daily, weekly and minute-demo display schedules over that same path. Display speed does not alter its random seed, elapsed economic time or terminal day. Across 100 seeds × 3 tiers × 4 durations, all **1,200** comparisons return the same integer-sen terminal value in all three modes. This checks the reference design, not a production engine that has not been written.

Minute playback is display-only: the future demo must neither open real-money positions nor read/write a wallet, reserve or financial transaction. Existing positions, including any legacy minute positions, remain governed by their stored rules; changing new-position eligibility is part of the unimplemented proposal.

Monte Carlo uses deterministic NumPy generators and float64 for analysis. The determinism reference uses SHA256/Box–Muller and the same stated law. The proposed engine uses the SHA256/Box–Muller reference: persist a server-generated 128-bit seed with an engine version and opening-time tier, drift, volatility, bounds, reserve and duration. For day d, hash the UTF-8 string fund-v2:<seed>:<d>, use the first two 64-bit digest words with the half-unit offset in the reference, and derive one normal increment. Seed and economic day do not depend on display speed. Float64 computes the latent path; all wallet, reserve, clamp and settlement values use integer sen. Implementation must verify the reference vectors, rounding, clamps, conservation and replay determinism before approval for real-money use. No exact equality between independently sampled distributions is claimed; the old RM0.05 percentile-tolerance test is no longer the speed-independence criterion.

Reproduce the selected metrics with `python analysis/fund-volatility-comparison.py`. The earlier revision script and report generator reproduce historical 1x results and must not overwrite this selected specification. Older baseline files remain historical evidence. This revision is still a proposal awaiting implementation approval.
