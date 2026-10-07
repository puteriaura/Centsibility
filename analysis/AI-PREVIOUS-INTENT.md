# Previous-turn context

Only the immediately preceding completed assistant turn's canonical intent label is sent as history context. Supported labels are education, navigation, numeric, spending, comparison, frequency, budget, goal, loan, investment, card, quest and sensitive. Unknown labels, objects and instruction-shaped strings are discarded. A reply without a canonical intent clears this context; older turns are not searched for a replacement.

No previous raw user text, assistant text, balances, names or transaction summaries are sent. The visible chat remains locally cached for the user's display. A PIN retry preserves the original request's previous intent label. Older clients' raw history is ignored by the provider adapter.

The current question still reaches the Supabase Edge Function for deterministic routing. The provider receives the current canonical question, only its approved fields, and optionally the previous label. That label never expands the current question's data allowlist, selects an account or authorizes an action. Logs remain current intent and field names only. No extra model call is added.

Verified with all 13 allowlist rows, all 13 valid previous labels, malformed labels, raw-history leakage checks and the existing 40 deterministic safety cases. Live staging model checks remain blocked by no staging runtime access.
