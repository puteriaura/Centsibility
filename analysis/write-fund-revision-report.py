"""Render the proposal report from saved, reproducible simulation results."""
import csv
from pathlib import Path
root=Path(__file__).resolve().parent
rows=list(csv.DictReader((root/'fund-revised-12-combinations.csv').open()))
four=[r for r in rows if r['weeks']=='4']
def money(value):return f'{float(value):.4f}'
text='''# Fund proposal revision — analysis only

This replaces the previous active proposal, not the production engine. No Fund redesign code, schema changes, grants, reserve debits or minute-mode wallet changes have been implemented. The separate quarterly settlement correction preserves existing position rules.

## Decisions recorded

Use **3 months (13 weeks)** for the proposed future duration. Parent funds gains, receives losses and supplies a reserve when the position opens. Maximum principal: RM25 per position and RM100 total active principal per child. Maximum tier defaults to Medium; a parent must authorize raising it to High. Opening above RM10 requires parent approval. Minute mode is demo only with zero wallet effect. The proposed real-money duration options remain 2, 4, 8 and 13 weeks; the new explicit decision resolves the 13-week label. Existing quarterly positions retain their stored 90-day quarter intervals and lengths, rather than converting to 91-day periods.

## Weekly calibration

The current weekly engine draws independent uniform returns from ±0.5%, ±1% or ±2% per weekly update. We compute the log-return standard deviation using 256-node quadrature of log(1+U), not a guess at volatility. The new proposal uses exactly that weekly volatility, without increasing it. The earlier proposal's 2%/4%/7% weekly log volatility was substantially larger and is withdrawn.

| Tier | Current engine weekly log volatility | Previous proposal | Revised proposal | Proposed weekly parent drift |
|---|---:|---:|---:|---:|
'''
for r in four:
    text+=f"| {r['tier'].title()} | {float(r['current_weekly_log_volatility'])*100:.4f}% | {float(r['previous_proposal_weekly_log_volatility'])*100:.2f}% | {float(r['proposed_weekly_log_volatility'])*100:.4f}% | {float(r['weekly_parent_drift'])*100:.2f}% |\n"
text+='''
The proposed drift is an explicit educational grant budget: 0.05%, 0.10% and 0.20% per week. These rates double with the current tier volatility and make higher risk have a higher expected payout. They are proposed policy amounts, not estimated market returns. The lognormal shape differs from the current bounded uniform weekly return, even though its log volatility is calibrated to that engine. Drift and tail-shape changes explain the percentile changes; volatility was not increased.

Canonical calendar-day increments sum to the weekly law. At W weeks, raw value is P × exp((μ − σ²/2)W + σΣ daily_normal/√7). Round the positive value to sen, then enforce a 70% principal floor and a 130% cap. Those clamps are enforced in this analysis reference only. The current production app must not use bounded best-case/worst-case language until transactional clamps are implemented.

## Current engine versus revised proposal: RM10, four weeks

200,000 paths per tier/duration. Every cell below is **current → revised**. Current results are the previously SQL-checked weekly baseline, whose weekly engine is unchanged by the quarterly maturity fix. Sampling uncertainty and different distribution shape mean these are estimates, not promised payouts.

| Tier | Median | Mean | p1 | p5 | p95 | p99 | Probability of loss | Probability of losing over half |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
'''
for r in four:
    cells=[f"{float(r['current_weekly_'+m]):.2f} → {float(r[m]):.2f}" for m in ['median','mean','p1','p5','p95','p99']]
    cells += [f"{float(r['current_weekly_'+m])*100:.2f}% → {float(r[m])*100:.2f}%" for m in ['probability_loss','probability_losing_over_half']]
    text+='| '+r['tier'].title()+' | '+' | '.join(cells)+' |\n'
text+='''
All 12 revised tier/duration results and their corresponding supported weekly baseline metrics are in `fund-revised-12-combinations.csv`. Current weekly durations support 2, 4 and 8 weeks, so 13-week before cells are explicitly unsupported rather than invented. The old 36-row independent-distribution speed comparison is superseded and retained only as historical input for the previous-proposal comparison.

## Expected parent cost per RM10 over four weeks

Gross gain cost is E[max(V−P,0)]. Loss receipt is E[max(P−V,0)]. Net parent cost is gain cost minus loss receipt, equivalently E[V]−P. Only the net number should be described as the expected overall cost when parents receive losses.

| Tier | Gross gains paid | Losses received | Net expected parent cost | Previous proposal mean payout | Revised mean payout |
|---|---:|---:|---:|---:|---:|
'''
for r in four:
    text+=f"| {r['tier'].title()} | RM{money(r['expected_parent_gross_gain_cost'])} | RM{money(r['expected_parent_loss_receipt'])} | RM{money(r['expected_parent_net_cost'])} | RM{money(r['previous_proposal_4_week_mean'])} | RM{money(r['mean'])} |\n"
text+='''
## Reserve and gross exposure

Reserve exactly 30% of principal from the parent at opening, in addition to the child's locked principal. Reject opening if the available parent wallet cannot cover this reserve. No future parent balance or external subsidy is assumed. At settlement, child receives V and parent receives R+P−V from the combined escrow. These sum to P+R; gains consume reserve and losses return to the parent. At the cap the reserve is entirely consumed. At the floor, the parent gets the unused reserve plus the child's loss. This requires an atomic ledger transaction and idempotent settlement in the eventual implementation.

| Principal | Parent opening reserve / maximum gain cost | Minimum child payout | Maximum gross child payout |
|---|---:|---:|---:|
| RM10 | RM3 | RM7 | RM13 |
| RM25 position limit | RM7.50 | RM17.50 | RM32.50 |
| RM100 total active principal | RM30 | RM70 | RM130 |

The previous RM10 reserve was RM5 and gross cap RM15; the revised reserve is RM3 and gross cap RM13. Maximum child principal loss is 30% under the proposed enforced floor, so loss of more than half is mathematically impossible under that proposal, not merely absent from samples. These guarantees are not yet enforced by the app.

## Determinism instead of a speed distribution comparison

The analysis creates one seeded canonical calendar-day path, then replays daily, weekly and minute-demo display schedules over that same path. Display speed does not alter its random seed, elapsed economic time or terminal day. Across 100 seeds × 3 tiers × 4 durations, all **1,200** comparisons return the same integer-sen terminal value in all three modes. This checks the reference design, not a production engine that has not been written.

Minute playback is display-only: the future demo must neither open real-money positions nor read/write a wallet, reserve or financial transaction. Existing positions, including any legacy minute positions, remain governed by their stored rules; changing new-position eligibility is part of the unimplemented proposal.

Monte Carlo uses deterministic NumPy generators and float64 for analysis. The determinism reference uses SHA256/Box–Muller and the same stated law. Production must choose one canonical seed algorithm, use fixed-point money and verify rounding, clamps, reserve conservation and replay determinism. No exact equality between independently sampled distributions is claimed; the old RM0.05 percentile-tolerance test is no longer the speed-independence criterion.

Reproduce with `python analysis/fund-revision.py`, then `python analysis/write-fund-revision-report.py`. Outputs: the 12-row CSV and `fund-revision-validation.json`. Older baseline files remain historical evidence. This revision is still a proposal awaiting implementation approval.
'''
(root/'FUND-PROPOSAL.md').write_text(text,encoding='utf-8')
