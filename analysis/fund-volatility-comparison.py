"""Analysis only: sensitivity to volatility, with accepted drift and reserve held fixed."""
import csv, hashlib, json
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent
N = 200_000
WEEKS = [2, 4, 8, 13]
TIERS = {'low': (.005, .0005), 'medium': (.01, .001), 'high': (.02, .002)}
x, w = np.polynomial.legendre.leggauss(256)
rows = []
for tier, (half_width, drift) in TIERS.items():
    log = np.log1p(half_width*x)
    mean = np.sum(w*log)/2
    base_sigma = float(np.sqrt(np.sum(w*(log-mean)**2)/2))
    rng = np.random.default_rng(int.from_bytes(hashlib.sha256(('fund-v2:'+tier).encode()).digest()[:8], 'big'))
    cumulative = np.zeros(N)
    for day in range(1, 92):
        cumulative += rng.standard_normal(N)/np.sqrt(7)
        if day not in [7*k for k in WEEKS]:
            continue
        weeks = day//7
        for multiplier in [1, 2, 3, 4]:
            sigma = base_sigma*multiplier
            raw = 10*np.exp((drift-.5*sigma*sigma)*weeks+sigma*cumulative)
            unbounded_sen = np.floor(raw*100+.5)
            value = np.clip(unbounded_sen, 850, 1150)/100
            gain = float(np.maximum(value-10, 0).mean())
            loss = float(np.maximum(10-value, 0).mean())
            row = dict(tier=tier, weeks=weeks, volatility_multiplier=multiplier, weekly_log_volatility=sigma,
                       weekly_drift=drift, paths=N, p5=float(np.percentile(value, 5)), p95=float(np.percentile(value, 95)),
                       terminal_floor_binding_percent=float(np.mean(unbounded_sen<850)*100),
                       terminal_cap_binding_percent=float(np.mean(unbounded_sen>1150)*100),
                       terminal_any_binding_percent=float(np.mean((unbounded_sen<850)|(unbounded_sen>1150))*100),
                       gross_gains_paid=gain, losses_received=loss, net_parent_cost=gain-loss, parent_opening_reserve=1.5)
            assert value.min()>=8.5 and value.max()<=11.5
            assert abs(gain-loss-(value.mean()-10))<1e-12
            rows.append(row)
rows.sort(key=lambda r: (r['volatility_multiplier'], list(TIERS).index(r['tier']), r['weeks']))
# 1x must reproduce the accepted analysis, using the same seed and weekly drift.
baseline = {(r['tier'], int(r['weeks'])): r for r in csv.DictReader((ROOT/'fund-revised-12-combinations.csv').open())}
for row in rows:
    if row['volatility_multiplier']==1:
        old = baseline[row['tier'], row['weeks']]
        for key, old_key in [('p5','p5'), ('p95','p95'), ('gross_gains_paid','expected_parent_gross_gain_cost'), ('losses_received','expected_parent_loss_receipt'), ('net_parent_cost','expected_parent_net_cost')]:
            assert abs(row[key]-float(old[old_key]))<1e-12
with (ROOT/'fund-volatility-48-combinations.csv').open('w', newline='') as out:
    writer = csv.DictWriter(out, fieldnames=list(rows[0]))
    writer.writeheader(); writer.writerows(rows)
table = '| Volatility | Tier | Weeks | p5 RM | p95 RM | Floor % | Cap % | Gains RM | Losses RM | Net cost RM |\n|---|---|---:|---:|---:|---:|---:|---:|---:|---:|\n'
for r in rows:
    table += f"| {r['volatility_multiplier']}x | {r['tier'].title()} | {r['weeks']} | {r['p5']:.2f} | {r['p95']:.2f} | {r['terminal_floor_binding_percent']:.4f} | {r['terminal_cap_binding_percent']:.4f} | {r['gross_gains_paid']:.4f} | {r['losses_received']:.4f} | {r['net_parent_cost']:.4f} |\n"
report = table + '\nPer RM10; 200,000 paths per row. Floor/cap binding means clipping the rounded unbounded terminal value, not merely touching a boundary. Zero observed binding is not a zero probability. Reserve stays RM1.50. Drift stays 0.05%/0.10%/0.20% weekly for Low/Medium/High; multipliers change volatility only. The same underlying draws are reused across multipliers. Base weekly log volatility is 0.2886768%/0.5773637%/1.1548083%. No volatility increase is selected or implemented by this sensitivity analysis.\n'
(ROOT/'FUND-VOLATILITY-TABLE.md').write_text(report, encoding='utf-8')
(ROOT/'fund-volatility-validation.json').write_text(json.dumps({'paths_per_row':N, 'rows':len(rows), 'baseline_1x_match':'PASS', 'reserve':1.5, 'bounds':[8.5,11.5], 'drift_changed':False, 'production_fund_code_changed':False}, indent=2))
print(report)
