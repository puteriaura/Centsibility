# Legacy Fund positions

Confirmed code facts; population counts are blocked by no database runtime access. Do not infer the deployed population from repository code.

There are **two stored statuses** (`active`, `closed`) and **two economic contracts** (protected and unprotected). Each contract has four derived lifecycle states: active before maturity, active past original end pending settlement, closed early, and closed matured. This gives **eight normal presentation states**. Cadence (`minute`, `day`, `week`) is an independent original contract attribute, not an additional status. Unsupported cadence, missing close reasons or inconsistent data must be shown as an exception requiring audit, not silently assigned a new contract. Quarterly compatibility code exists, but the committed direction A constraint does not normally allow quarterly positions.

| Lifecycle | Required handling |
| --- | --- |
| Active, before original end | Show original cadence, stored rates, original protection status, and original end date |
| Active, after original end | Settlement pending; retry original settlement without extending or rebasing the position |
| Closed early | Preserve original payout and early-close reason |
| Closed matured | Preserve original terminal payout and maturity reason |

Never show new-contract claims on a legacy position: 85% floor, 115% cap, maximum loss 15%, parent reserve 15%, parent-funded gains/parent-received losses, new 13-week duration, display-speed independence, or newly imposed position/total/risk/approval limits. Do not describe existing real-money minute positions as demo-only or having zero wallet effect. Unprotected positions must never say principal protected or guaranteed return. Protected positions may state their original principal protection, but cannot claim a 115% cap.

## Options, requiring an explicit choice

1. Default: grandfather positions to their original maturity and payout; keep closed records and ledger history. Do not introduce automatic expiry, conversion, renewal, or liquidation.
2. Voluntary original-rule early closure, followed by a separate explicit new position under approved rules, reserve and parent approval. Show both transactions and their distinct terms. No automatic reinvestment.
3. A future migration proposal with an individual before/after payout quote, explicit consent, versioned contract rules and an auditable reconciliation. Preserve original dates, principal and ledger entries. No silent rebasing. This option is not approved for implementation.

The accompanying read-only query groups the existing population by contract, cadence, status and close reason. It must be run against the intended database before any production population count or migration decision is reported.
