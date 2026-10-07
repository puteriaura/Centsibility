# Early closure: existing rules and proposed bounded Fund

Status: confirmed from committed SQL; not verified against a live database. Proposal only. No Fund engine changes are authorized here.

Early closure exists today: `kid_investment_close` in `20261006100000_fund_ups_and_downs.sql`, exposed as Take out early. It locks the child and position rows and requires an active position.

| Existing contract | Early payout | Clamp | Reserve release |
| --- | --- | --- | --- |
| Protected legacy Fund | Original principal; accrued gains are forfeited | Principal protection, no upper cap | Not applicable: no parent reserve exists |
| Unprotected direction A Fund | Value at the last completed original tick, rounded to sen; principal before the first tick | Zero lower bound, no 85%/115% clamp | Not applicable: no parent reserve exists |

There is no additional early-close fee. The child receives the payout and a gain/loss ledger entry records its difference from principal. Closing an unsettled position at or after maturity currently can still record reason `early`; its path stops at the original final tick. Existing positions must retain these payout rules.

## Proposed new contract

Retain an explicit early-close action before maturity. Use completed canonical economic days, never animation speed. Let principal be P, opening reserve R = 15% of P, and raw value at that completed day be X. Payout V = clamp(round-to-sen(X), ceil-to-sen(85% of P), floor-to-sen(115% of P)). Before the first economic tick V = P.

At closure the child receives V. The parent receives P + R - V: unused reserve plus any loss, or reserve less any gain. Release all remaining reserve in the same idempotent settlement transaction. There are no future ticks, future drift, or extra penalty after closure. The floor and cap apply at closure even if the intermediate raw path passed outside them; only the enforced payout bounds may be described as limits.

For P = RM10 and R = RM1.50: V = RM8.50 returns RM3.00 to the parent; V = RM10 returns RM1.50; V = RM11.50 returns zero. Parent gain/loss cost is V - P, excluding the return of their unused reserve.

At or after original maturity, settle the terminal value and record `matured`, rather than reclassifying it as early. UI must disclose the current bounded payout and reserve release before confirmation. Parent approval at opening remains required above RM10; this specification does not introduce a second approval requirement for closure.

Implementation gate: do not build escrow, reserve, or settlement until the user confirms real local Postgres is available and two independent connections can be tested. This document changes neither legacy contracts nor production SQL.
