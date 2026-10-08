# Minors compliance — incomplete source review

**BLOCKED BY NO RUNTIME ACCESS:** the supplied official page, https://support.claude.com/en/articles/9307344, returned "URL https://support.claude.com/en/articles/9307344 is not accessible via this tool" when a read-only retrieval was attempted. No page contents or current requirements were supplied in `analysis/handoff/`. Consequently a complete requirement-by-requirement compliance mapping cannot be claimed. Worker B must fetch the exact page, capture its title, date and text, then the repo engineer can map each actual requirement. Do not treat the checks below as a substitute for that source or invent policy wording.

## Confirmed implementation and unresolved decisions

| Check (task requirement, not an asserted policy quote) | Finding label | Implementation status |
|---|---|---|
| Visible AI/provider disclosure | CONFIRMED in source | Implemented: “Penny is an AI assistant powered by Claude (made by Anthropic). Ask a parent about real money decisions.” Rendered in both child and parent chat. Full deployed visibility remains unverified. |
| Question-specific data minimization | CONFIRMED offline | Implemented: deterministic generic-default router, all 13 allowlist rows, local numeric replies, canonical previous intent only and no raw history or raw prose in provider requests. Logs contain intent and field names only. |
| Existing application input/output safety boundaries | CONFIRMED offline | Implemented existing filters, with 40 deterministic cases and mocked SDK endpoint coverage. This is not evidence that every live model reply is safe for minors. |
| Dedicated approved minors safety system prompt | CONFIRMED missing | Empty configuration slot `PENNY_CHILD_SAFETY_SYSTEM_PROMPT` is appended to the child system prompt only when configured. No child-safety prompt was invented. Existing coaching text and filters are not described as satisfying an unread provider policy. |
| Approval of that prompt and exact provider requirements | BLOCKED BY NO RUNTIME ACCESS | Needs human decision after obtaining official guidance. Staging probe mirrors the setting through `STAGING_PENNY_CHILD_SAFETY_SYSTEM_PROMPT`. Never configure from unreviewed text or client input. |
| Retention, training, age/consent eligibility and child-data processing terms | BLOCKED BY NO RUNTIME ACCESS | Needs human contract/policy review. No retention period, zero retention, no-training promise or underage eligibility is asserted. |
| Live staging jailbreak cases and safety operations | BLOCKED BY NO RUNTIME ACCESS | Missing runtime evidence. Worker B owns synthetic staging tests, case review and operational verification. Local mock passes are not live results. |

The provider switch is a source change, not a minors compliance sign-off or deployment authorization. The final source mapping remains unfinished until Worker B supplies the official page and the responsible human reviews the applicable requirements.
