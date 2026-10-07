# Implemented Penny data minimization

The server uses deterministic English/Malay rules, with general education as the fallback and no classifier model call. Unknown or ambiguous wording receives generic help without account grounding. Every provider question uses a canonical template: personal intent templates or recognized public money/app topics. Raw user wording is never forwarded, so unknown names, merchant text or amounts in a general question cannot leak through imperfect regex redaction. This deliberately limits nuanced free-form phrasing; the fallback asks the user to choose a topic. Explicit name/address/email disclosures receive a local reminder.

| Question type | Provider fields | Local behavior |
|---|---|---|
| General education | None | No financial context reads |
| Navigation/how-to | Approved public screen, when supplied | Public app instructions only; arbitrary detail ignored |
| Direct balance, loan total, goal progress | None | Calculate and reply locally; no provider call or AI quota use |
| Personal spending summary | Period, total spent, category totals | Aggregate transactions locally; no merchant names or raw rows |
| Spending comparison | Two periods, each with total and category totals | This week versus last week |
| Transaction frequency | Period, category counts | Food/transport question restricts counts to requested category |
| Personal budget | Period, available spending, explicit expected income and selected obligations | Missing inputs are null; no inferred obligations |
| Goal planning | Selected goal remaining amount, remaining days, planned contribution | One owned goal; missing deadline is null |
| Loan repayment explanation | Outstanding, days until due, required repayment | One owned active loan; installment schedule unavailable/null; no invented fee |
| Investment performance | Selected position type, return percentage, days left, quote availability | Cache only; no principal, symbol, name or other positions |
| Card troubleshooting | Frozen, parent managed | No balance, card number or limits |
| Quest/streak coaching | Selected public description and completion state, OR relevant streak count | No answer keys; no other quest history |
| Sensitive/disallowed | None | Existing deterministic safety reply |

Supported summary periods: this week, last week, this month in Malaysia time. Unsupported named periods prompt clarification locally. Multiple items require a selected owned ID; these IDs stay server-side. Goal/loan/investment selection defaults to the single available item, never a bundle. Parent personal queries require a selected owned child ID and use the same allowlist. No family-wide account bundle is sent.

The provider receives only the canonical current question, allowlisted grounding, public app guide and approved screen. Only the immediately previous completed reply's validated canonical intent label is carried as topic context. No raw prior user or assistant text is carried; older clients' raw history is ignored. The label cannot expand the current question's allowlist. The local conversation remains visible. Context telemetry contains only intent and field names, with no ID, amounts, prompt or reply. Static operational errors are separate from context telemetry; raw provider error text is not logged.

Verification: `node tests/runtime/penny-minimization.mjs` covers every row, exact transmitted keys, zero generic financial reads, local numeric answers, ownership selection, aggregates, missing quotes and history isolation. `node tests/runtime/penny-red-team.mjs` checks existing deterministic safety and a mocked provider adapter. No live staging model calls were made; provider retention and child-data contractual permission remain unverified.
