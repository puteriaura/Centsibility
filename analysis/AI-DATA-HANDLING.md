# Penny AI data handling — 8 October 2026

## Implemented provider boundary

**CONFIRMED:** git history before A5 (`d4b50cf^`) configured `https://api.deepseek.com/anthropic` and default model `deepseek-flash`. Those values are restored. The installed SDK is a protocol client for that endpoint; requests go to DeepSeek, not the SDK vendor's default host. `DEEPSEEK_API_KEY` is server-only. Optional server `AI_MODEL` accepts `deepseek-flash` or `deepseek-v4-pro`. Local live probes require a distinct `STAGING_DEEPSEEK_API_KEY`. No client model override selects the provider.

Raw chat text reaches the authenticated Supabase Edge Function. The deterministic router replaces it with a canonical public-topic or intent question and an optional Malay language instruction. Requests to the provider include `model`, `max_tokens`, `system` and one current user `messages` entry. System content includes the educational/safety prompt, public app guide, approved public screen label, optional operator-approved safety configuration, and only the immediately previous canonical intent label. Child mode selects an age-band tone (`6-9`, `10-12` default or `13-17`); it does not transmit date of birth. Parent mode uses the parent educational prompt.

The SDK sends API authentication and protocol/client headers. The provider sees the server request's network metadata; this is not a claim that it receives the child's browser IP. Application telemetry records only intent and field names. No names, IDs, credentials, raw merchant labels, raw transaction rows or raw previous turns are included in provider grounding. This is minimization, not proven anonymization: selected financial aggregates can still be personal data.

## Exact allowlisted grounding fields

| Question type | Provider fields |
| --- | --- |
| Generic education/default | None; recognized public topic only |
| Navigation | `screen` (approved public screen) |
| Direct numeric question | None; answered locally without provider call |
| Spending summary | `period`, `totalSpent`, `categoryTotals` (category-to-amount map) |
| Period comparison | `periods`, each containing `period`, `totalSpent`, `categoryTotals` |
| Transaction frequency | `period`, `categoryCounts` (category-to-count map) |
| Budget | `period`, `availableSpending`, `expectedIncome`, `selectedObligations` |
| Selected Tabung plan | `remainingAmount`, `timeRemainingDays`, `plannedContribution` |
| Selected loan | `outstanding`, `dueInDays`, `requiredRepayment` |
| Selected investment | `positionType`, `returnPct`, `timeLeftDays`, `quoteAvailable` |
| Card restriction | `frozen`, `parentManaged` |
| Quest/streak | `publicDescription`, `completed`, OR `streakDays` |
| Sensitive/disallowed | None; deterministic local reply |

Missing selections/unsupported periods can cause local clarification or empty grounding. Missing figures remain null; they are never invented. Selection IDs and child ownership checks stay server-side. Parent questions use a selected owned child, never a family-wide context bundle. The full canonical intent list is in `penny-intents.ts`; no raw history is carried.

## Published provider limits actually read

**CONFIRMED:** [DeepSeek Privacy Policy](https://cdn.deepseek.com/policies/en-US/deepseek-privacy-policy.html), last updated 10 February 2026, read 8 October 2026. It describes collection of inputs, training/improvement uses and an opt-out right. Retention varies by purpose and obligations; it specifies no universal fixed deletion period. It describes processing/storage in China. It excludes intended processing of sensitive data, including children's personal data, and says services are not aimed at children. Its scope excludes downstream developers' end-user processing rules. These statements do not establish an API-specific no-training or zero-retention contract.

**CONFIRMED:** [DeepSeek Open Platform Terms](https://cdn.deepseek.com/policies/en-US/deepseek-open-platform-terms-of-service.html), effective 29 April 2026, read 8 October 2026. Sections 3.3 and 5.5 assign downstream privacy disclosure and lawful processing responsibilities to the developer; section 4.1 requires rights/permissions for submitted inputs. These API terms do not supply a fixed retention or no-training guarantee. The owner must review applicable account terms and real-child processing before release. **BLOCKED:** no account-specific agreement or permission for real children's data is verified. No compliance claim is made.

## Testing and wording for the owner's report

Testing uses synthetic or adult data only. This task's provider adapter tests use a fake key and mocked HTTP responses; they make no live call. Staging probes are restricted to synthetic fixtures. Forty deterministic safety cases, thirteen allowlist rows and eighteen server-helper tests pass. They do not prove live-model safety or contractual compliance.

Suggested report wording: “Centsibility's prototype routes Penny requests through a server-side minimization layer. It sends canonical questions and only question-specific allowlisted fields, with a previous intent label rather than raw history. Verification used synthetic data and mocked provider responses. Provider retention, permissions for children's data and legal compliance have not been established; real-child use requires separate owner review.”
