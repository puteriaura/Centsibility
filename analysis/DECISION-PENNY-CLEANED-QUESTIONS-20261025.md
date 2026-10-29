# Decision: Penny reads cleaned questions

Date: 25 October 2026, Asia/Kuala_Lumpur.

The owner approved this change at 22:01 (+08:00) in the approved part 2 entry at the top of BRIEF.md. Penny may send the child's or parent's cleaned free-text question to DeepSeek at https://api.deepseek.com/anthropic. This supersedes the 19 October audit rule that no free-form text crosses the provider boundary.

Before a provider request, the server normalizes the question and removes known family names, usernames and comfort names, including full names and name words of three or more letters except bin, binti, bte and bt. It also removes emails, links, long spaced or dashed numbers, runs of six or more digits, access-code-shaped strings, street addresses and postcode patterns. Short numbers and the specified RM amounts remain useful question content. Quotes are made safe for the enclosing question and the cleaned text is capped at 280 characters. With fewer than two words left after ignoring placeholders, Penny replies locally: Ask again without names or numbers.

Existing sensitive-input, personal-introduction, email, date-range and account-data local replies remain local. The server sends the child's age group in the system prompt and retains only previousIntent for conversation continuity. It does not add raw earlier turns or expand the data allowlist.

Both handlers obtain family names using only name, username and comfort_name columns, plus the parent's full_name, name and comfort_name metadata. Child requests fetch the parent's metadata by parent id; parent requests use the already signed-in parent's metadata. A failed lookup raises Penny context unavailable. The AI must never receive a question cleaned with a partly built family-name list.

Neither raw nor cleaned question text is logged. Audit records keep only the intent and the names of permitted aggregate fields. The redaction count and the known-name list are not added to provider context or logs. PINs, access codes, credentials and their values are not logged.

Residual risk accepted by the owner: a name the app does not know, such as a friend's or teacher's name, can pass through. Pattern removal cannot guarantee complete anonymization of arbitrary free text. The disclosure therefore explains the removal rather than promising anonymous text. A parent on/off switch is a possible later control and is outside this change.

The first sentence of both chat disclaimers now reads: Penny's AI sees your question with names and numbers removed. The existing Never share your PIN message remains unchanged. Penny's appearance and other UI behavior are unchanged.

This is implementation approval only. The server change ships later through an approved backend release together with the market-data change. This branch authorizes no push, deployment, live-branch merge or Supabase command.
