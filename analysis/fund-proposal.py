"""Proposal-only simulation. No app, SQL, or balances are changed.

Current before values come from the SQL-checked 39-combination baseline.
Unsupported durations have no before result, rather than invented production data.
"""
import csv
import hashlib
import json
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent
N = 200_000
P = 10
VOL = {'low': .02, 'medium': .04, 'high': .07}
WEEKS = [2, 4, 8, 13]
SPEEDS = ['daily', 'weekly', 'minute_demo']
baseline = {(r['tier'], r['frequency'], int(r['ticks'])): r for r in csv.DictReader((ROOT / 'fund-current-39-combinations.csv').open())}
rows = []
for tier, sigma in VOL.items():
    for weeks in WEEKS:
        for speed in SPEEDS:
            seed = int.from_bytes(hashlib.sha256(f'proposal-v1:{tier}:{weeks}:{speed}'.encode()).digest()[:8], 'big')
            # Independent samples per display speed; the proposed law has no speed input.
            z = np.random.default_rng(seed).standard_normal(N)
            raw = P * np.exp(-.5 * sigma * sigma * weeks + sigma * np.sqrt(weeks) * z)
            payout_sen = np.clip(np.floor(raw * 100 + .5), 600, 1500).astype(np.int64)
            assert payout_sen.min() >= 600 and payout_sen.max() <= 1500
            payout = payout_sen / 100
            p1, p5, median, p95, p99 = np.percentile(payout, [1,5,50,95,99])
            row = dict(tier=tier, speed=speed, weeks=weeks, paths=N, weekly_log_volatility=sigma,
                median=float(median), mean=float(payout.mean()), p1=float(p1), p5=float(p5), p95=float(p95), p99=float(p99),
                probability_loss=float(np.mean(payout_sen < 1000)), probability_losing_over_half=float(np.mean(payout_sen < 500)),
                expected_parent_gain_payout=float(np.maximum(payout - P, 0).mean()), parent_additional_payout_p99=max(0.,float(p99-P)),
                proposed_parent_additional_reserve=5, proposed_gross_payout_cap=15, proposed_child_floor=6)
            freq = {'daily':'day','weekly':'week','minute_demo':'minute'}[speed]
            ticks = weeks * 7 if speed == 'daily' else weeks if speed == 'weekly' else weeks * 7 * 1440
            before = baseline.get((tier,freq,ticks))
            row['before_status'] = 'accepted RPC combination; raw engine baseline' if before else 'unsupported by current RPC; no production before outcome'
            for metric in ['median','mean','p1','p5','p95','p99','probability_loss','probability_losing_over_half','expected_unfunded_gain']:
                row['before_'+metric] = before[metric] if before else ''
            rows.append(row)
checks=[]
for tier in VOL:
    for weeks in WEEKS:
        group=[r for r in rows if r['tier']==tier and r['weeks']==weeks]
        differences={k:max(r[k] for r in group)-min(r[k] for r in group) for k in ['median','p1','p5','p95','p99']}
        passed=all(d <= .05 + 1e-9 for d in differences.values())
        checks.append(dict(tier=tier,weeks=weeks,max_percentile_difference_rm=max(differences.values()),pass_tolerance=passed))
        assert passed, checks[-1]
with (ROOT/'fund-proposed-36-combinations.csv').open('w',newline='') as f:
    writer=csv.DictWriter(f,fieldnames=list(rows[0]));writer.writeheader();writer.writerows(rows)
(ROOT/'fund-proposal-validation.json').write_text(json.dumps(dict(paths_per_combination=N,combinations=36,
    percentile_tolerance_rm_per_rm10=.05,comparisons=checks,
    money_rounding='Analysis: floor(positive RM * 100 + 0.5), then integer-sen clamp. Production design still requires Decimal/fixed-point implementation and exact rounding tests.',
    limitations=['Monte Carlo checks a proposed mathematical law, not an implemented production engine.',
        'NumPy float64 is used only for analysis. Monetary conservation is a proposed ledger invariant, not an existing feature.',
        'Minute demo is a distribution comparison, not a recommendation to ship real-money minute updates.',
        'Only 12 of the requested 36 align with accepted current RPC durations; remaining before cells are unsupported.',
        '13 weeks is 91 days, approximately three months, not exactly three calendar months.'],
    law='P * exp(-sigma_week^2 * weeks / 2 + sigma_week * sqrt(weeks) * Z), Z ~ Normal(0,1); round to sen and clamp to [0.6P,1.5P]',
    approved_for_production=False),indent=2),encoding='utf-8')
print(json.dumps({'combinations':36,'paths_each':N,'max_percentile_difference_rm':max(r['max_percentile_difference_rm'] for r in checks),'before_supported':sum('accepted' in r['before_status'] for r in rows)}))
