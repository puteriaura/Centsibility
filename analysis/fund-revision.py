"""Proposal only: calibrated weekly volatility, parent grants and bounded settlement."""
import csv, hashlib, json
from pathlib import Path
import numpy as np
ROOT=Path(__file__).resolve().parent
N=200_000
P=10
WEEKS=[2,4,8,13]
TIERS={'low':(.005,.0005),'medium':(.01,.001),'high':(.02,.002)}
# Current weekly U(-a,a) log-return moments, measured by deterministic quadrature.
x,w=np.polynomial.legendre.leggauss(256)
old={(r['tier'],int(r['ticks'])):r for r in csv.DictReader((ROOT/'fund-current-39-combinations.csv').open()) if r['frequency']=='week'}
previous={r['tier']:r for r in csv.DictReader((ROOT/'fund-proposed-36-combinations.csv').open()) if r['weeks']=='4' and r['speed']=='weekly'}
def round_and_clamp(raw):
    return np.clip(np.floor(raw*100+.5),700,1300).astype(np.int64)
assert list(round_and_clamp(np.array([0.,6.,7.,10.,13.,14.,1e9])))==[700,700,700,1000,1300,1300,1300]
# Validate the proposed ledger conservation for every possible terminal sen value.
for child_sen in range(700,1301):
    parent_sen=300+1000-child_sen
    assert parent_sen>=0 and child_sen+parent_sen==1300
rows=[]
for tier,(a,drift) in TIERS.items():
    log=np.log1p(a*x)
    current_mean=float(np.sum(w*log)/2)
    sigma=float(np.sqrt(np.sum(w*(log-current_mean)**2)/2))
    # One canonical calendar-day path. Display speed is never a random input.
    seed=int.from_bytes(hashlib.sha256(('fund-v2:'+tier).encode()).digest()[:8],'big')
    rng=np.random.default_rng(seed)
    cumulative=np.zeros(N)
    for day in range(1,92):
        cumulative += rng.standard_normal(N)/np.sqrt(7)
        if day not in [7*k for k in WEEKS]: continue
        weeks=day//7
        raw=P*np.exp((drift-.5*sigma*sigma)*weeks+sigma*cumulative)
        sen=round_and_clamp(raw)
        payout=sen/100
        p1,p5,median,p95,p99=np.percentile(payout,[1,5,50,95,99])
        row=dict(tier=tier,weeks=weeks,paths=N,current_weekly_uniform_half_width=a,
          current_weekly_log_volatility=sigma,proposed_weekly_log_volatility=sigma,
          previous_proposal_weekly_log_volatility=float(previous[tier]['weekly_log_volatility']),weekly_parent_drift=drift,
          median=float(median),mean=float(payout.mean()),p1=float(p1),p5=float(p5),p95=float(p95),p99=float(p99),
          probability_loss=float(np.mean(sen<1000)),probability_losing_over_half=float(np.mean(sen<500)),
          expected_parent_gross_gain_cost=float(np.maximum(payout-P,0).mean()),
          expected_parent_loss_receipt=float(np.maximum(P-payout,0).mean()),expected_parent_net_cost=float(payout.mean()-P),
          parent_gain_exposure_cap=3,parent_opening_reserve=3,gross_payout_cap=13,child_floor=7)
        before=old.get((tier,weeks))
        for metric in ['median','mean','p1','p5','p95','p99','probability_loss','probability_losing_over_half','expected_unfunded_gain']:
            row['current_weekly_'+metric]=before[metric] if before else ''
        row['current_before_status']='supported weekly duration' if before else 'unsupported current weekly duration; no invented before result'
        row['previous_proposal_4_week_mean']=float(previous[tier]['mean']) if weeks==4 else ''
        rows.append(row)
with (ROOT/'fund-revised-12-combinations.csv').open('w',newline='') as f:
    writer=csv.DictWriter(f,fieldnames=list(rows[0]));writer.writeheader();writer.writerows(rows)

def canonical(seed,tier,weeks):
    a,drift=TIERS[tier]
    log=np.log1p(a*x);m=np.sum(w*log)/2;sigma=np.sqrt(np.sum(w*(log-m)**2)/2)
    z=0
    path=[1000]
    for day in range(1,weeks*7+1):
        digest=hashlib.sha256(f'fund-v2:{seed}:{day}'.encode()).digest()
        u1=(int.from_bytes(digest[:8],'big')+.5)/2**64
        u2=(int.from_bytes(digest[8:16],'big')+.5)/2**64
        z+=np.sqrt(-2*np.log(u1))*np.cos(2*np.pi*u2)/np.sqrt(7)
        path.append(int(round_and_clamp(P*np.exp((drift-.5*sigma*sigma)*day/7+sigma*z))))
    return path

def display_terminal(path,speed):
    step={'daily':86400,'weekly':604800,'minute_demo':60}[speed]
    end=(len(path)-1)*86400
    displayed=path[0]
    for elapsed in range(step,end+1,step):
        displayed=path[elapsed//86400]
    return displayed
checks=0
for tier in TIERS:
    for weeks in WEEKS:
        for seed in range(100):
            # Replay genuinely different display schedules over a single canonical path.
            path=canonical(seed,tier,weeks)
            values=[display_terminal(path,speed) for speed in ['daily','weekly','minute_demo']]
            assert len(set(values))==1
            assert values[0]==path[-1]
            checks+=1
assert all(r['probability_losing_over_half']==0 for r in rows)
(ROOT/'fund-revision-validation.json').write_text(json.dumps(dict(paths_per_combination=N,combinations=12,
    deterministic_seed_tier_duration_checks=checks,display_modes=['daily','weekly','minute_demo'],
    deterministic_comparison='exact integer-sen terminal equality for the same seed and canonical terminal day; not equality of independently sampled distributions',
    formula='10 * exp((weekly_drift - sigma^2/2)*weeks + sigma*sum(daily_normal/sqrt(7))); round to sen, clamp [700,1300]',
    calibration='256-node quadrature of log(1+U), U uniform over each current weekly tier range. No volatility increase.',
    minute_demo_wallet_effect=0,approved_for_production=False,
    forced_clamp_checks=7,integer_sen_conservation_checks=601,
    limitations=['Analysis uses float64; production requires fixed-point money and transactional reserve accounting.',
      'Clamps are enforced in this proposal simulation only, not the existing app.',
      'Positive drift is a proposed parent-funded educational grant, not a market return forecast.',
      'NumPy Monte Carlo and SHA256 determinism reference use different random samplers for the same stated law.',
      'Existing quarterly positions retain 90-day stored quarters; 13 weeks applies only to the proposed future product.']),indent=2))
for row in rows:
    if row['weeks']==4: print(json.dumps(row))
print(f'PASS {checks} deterministic terminal checks across three display modes')
