"""Phase 0: sample the current MD5 return engine, without changing the app.

The current RPC accepts 39 tier/frequency/length combinations; the options
endpoint exposes only 12 quarterly combinations. This is not the proposed
36-combination replacement model. Quarterly valuation and actual settlement
are reported separately because the SQL settlement interval is defective.
"""
import csv
import hashlib
import json
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent
N = 200_000
PRINCIPAL = 10.0
TIERS = {'low': .005, 'medium': .01, 'high': .02}
FREQUENCIES = {'minute': [5, 10, 15], 'day': [3, 7, 14], 'week': [2, 4, 8], 'quarter': [1, 2, 3, 4]}

def uniform(seed, tick):
    return int(hashlib.md5(f'{seed}:{tick}'.encode()).hexdigest()[:8], 16) / 4294967296

# Compare the port against the actual SQL function at every reference tick.
checks = 0
for reference in json.loads((ROOT / 'fund-sql-reference.json').read_text()):
    value = PRINCIPAL
    size = TIERS[reference['tier']]
    for row in reference['path']:
        value *= 1 - size + 2 * size * uniform(reference['seed'], row['tick'])
        assert abs(value - float(row['value'])) <= .00000051
        checks += 1

seeds = [hashlib.md5(f'phase0-path-{i}'.encode()).hexdigest() for i in range(N)]
values = {tier: np.full(N, PRINCIPAL) for tier in TIERS}
metrics = {}
for tick in range(1, 16):
    u = np.fromiter((uniform(seed, tick) for seed in seeds), dtype=np.float64, count=N)
    for tier, size in TIERS.items():
        values[tier] *= 1 - size + 2 * size * u
        # SQL returns path value rounded to six decimals, then settlement rounds
        # to sen. Half-away-from-zero is used for these strictly positive values.
        six = np.floor(values[tier] * 1_000_000 + .5) / 1_000_000
        payout = np.floor(six * 100 + .5) / 100
        p1, p5, median, p95, p99 = np.percentile(payout, [1, 5, 50, 95, 99])
        metrics[tier, tick] = dict(median=median, mean=payout.mean(), p1=p1, p5=p5, p95=p95, p99=p99,
            probability_loss=float(np.mean(payout < PRINCIPAL)),
            probability_losing_over_half=float(np.mean(payout < PRINCIPAL / 2)),
            expected_unfunded_gain=float(np.maximum(payout - PRINCIPAL, 0).mean()),
            gross_payout_p99=p99, additional_gain_p99=max(0., p99 - PRINCIPAL))
    print(f'Completed {tick}/15 engine updates for {N:,} seeds', flush=True)

rows = []
for tier, size in TIERS.items():
    for frequency, lengths in FREQUENCIES.items():
        for ticks in lengths:
            row = dict(tier=tier, frequency=frequency, ticks=ticks, paths=N,
                exposed_in_options=frequency == 'quarter', **metrics[tier, ticks])
            # Mathematical envelope, explicitly not an enforced clamp.
            row['formula_lower_envelope'] = PRINCIPAL * (1 - size) ** ticks
            row['formula_upper_envelope'] = PRINCIPAL * (1 + size) ** ticks
            row['parent_debit_enforced'] = False
            row['quarter_actual_settlement_payout'] = PRINCIPAL if frequency == 'quarter' else ''
            rows.append(row)
with (ROOT / 'fund-current-39-combinations.csv').open('w', newline='') as f:
    writer = csv.DictWriter(f, fieldnames=list(rows[0]))
    writer.writeheader()
    writer.writerows(rows)
(ROOT / 'fund-baseline-method.json').write_text(json.dumps({
    'date': '2026-10-08', 'paths_per_combination': N, 'principal_rm': PRINCIPAL,
    'seed_scheme': 'md5(phase0-path-i), i=0..199999; same seeds across tiers and frequencies',
    'engine_uniform': 'first 32 bits of md5(seed + colon + tick) / 2^32',
    'sql_reference_checks': checks,
    'limitations': ['NumPy float64 valuation checked against SQL numeric at 42 reference ticks; not an exact money implementation.',
      'Results describe new unprotected funds. Legacy protected funds use different stored rates and floors.',
      'Current options expose quarterly only. The 36 combinations requested in the prompt are not the current product.',
      'Quarterly actual settlement returns principal after 1-4 days because settlement omits the quarter interval.',
      'Parent exposure columns describe unfunded app credits if balances are redeemed at face value; no parent debit or reserve exists.',
      'These are baseline results, not a proposed financial model; no speed-independence claim is made.'],
    'source_sha256': hashlib.sha256((ROOT.parent / 'supabase/migrations/20261006100000_fund_ups_and_downs.sql').read_bytes()).hexdigest()
}, indent=2) + '\n')
print(json.dumps({'combinations': len(rows), 'paths_each': N, 'sql_reference_checks': checks}))
