# B4 project reference gate — 8 October 2026

**CONFIRMED:** the running development server uses the workspace Vite development configuration. Vite's environment loader selects `VITE_SUPABASE_URL` from `.env`; `.env.local` does not override that URL, and no shell override was detected. The active server's transformed Supabase client module independently confirms the same public hostname reference. No key or complete environment file was printed.

| Location | Public project reference |
| --- | --- |
| App's loaded URL | `uoghvqciodboxhfopuip` |
| `supabase/.temp/project-ref` | `uoghvqciodboxhfopuip` |
| `supabase/config.toml` project ID | `hcazdhtsnpjpprjhdsvr` |

The app talks to **uoghvqciodboxhfopuip**. Its reference matches the CLI link. The config ID differs but does not override the browser's URL. No linking or configuration changes were made.

The user-authorized read-only `npx supabase migration list --linked` was attempted after confirming the match. **CONFIRMED:** it failed with HTTP 403 and `LegacyDbConfigLoginRoleStatusError`: the CLI account lacks privileges for that endpoint. `analysis/handoff/migration-list.txt` independently records the same failure. No migration list was obtained; no remote mutations followed.

**BLOCKED BY NO RUNTIME ACCESS:** no authenticated backend catalogue response has been captured. The visible child login page was opened for the user, but the in-app browser subsequently reported a resource error; a fresh tab failed to attach. No credentials were entered or extracted by the agent. A temporary development-only diagnostic that logged public catalogue fields was removed.

**CONFIRMED:** the supplied `analysis/handoff/market-network-response.json` currently contains requests to the local JavaScript module `/supabase/functions/_shared/market-screening.ts`, rather than an Edge Function `market-symbols` response. JavaScript text mentioning screening is not catalogue response evidence. Its aggregate `verifiedFieldPresent` conclusion cannot establish whether backend rows contain `verified`.

**SUSPECTED:** the backend has not received the catalogue changes. The failed migration list and invalid capture neither confirm nor reject this hypothesis. `verified` field presence in actual backend rows remains unknown. Do not deploy based on this assumption.

Next evidence needed: a working browser with the user's child login, the actual `kid-finance` POST with action `market-symbols`, and a sanitized response containing only public instrument fields and the presence/value of `verified`. Exclude all authentication headers, request tokens, account data and keys. Typing `nvda` filters the already-fetched catalogue in the client; it does not itself issue provider symbol search. Capture the catalogue load, then correlate it with the typed query.
