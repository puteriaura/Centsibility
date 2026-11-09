# Backend release G and frontend release J, 8 November 2026

Both releases shipped from `64a8580983fe382429b32ae934b8f539cafe663e`. G adds US-session quote refresh for held symbols, server-side Penny answers to account questions, and price history for picker sparklines. J includes the picker sparklines, the revised Reports layout and statement PDF v2.

## Backend G

- G0 confirmed release I was live with Git integration disconnected. The 46 existing migration versions matched the selected backend archive. Required extensions, cron schedules and Vault entries were present. No Hibah was active or overdue.
- G1 used the last verified native backup from release E on 30 October (650,918 bytes). TCP port 5432 was blocked, so there was no fresh native backup. SHA-256 was `2a091a35c974105d064b915285dc0519cb3a0dc03bb2165562bbf2559d2b4eb8`.
- G2 deployed `kid-finance` v25, `parent-finance` v20 and `market-refresh` v2. Boot, preflight, access gate and method checks passed. The close sweep returned 200 with zero due, refreshed or failed. The retired logs endpoint returned 410. The orchestrator verified one boot per function and zero errors through the replacement endpoint. The missing session token warning was expected from the signed-out check.
- G3 printed and reviewed the migration before applying it over the Management API. The apply returned 201. All 47 migration versions matched the archive. All three cron jobs were active, including `market-held-refresh` at `*/15 13-21 * * 1-5`. Only the service role could execute the candidate function among the three roles checked. The held-mode request returned 200 with `ran=false` and `reason=market_closed`.
- G4 found zero active and zero overdue Hibahs.

## Frontend J

- The selected Git archive verified 363 committed files. The protected preview `dpl_3iDPgkxiup3tUuv6QcQWTDzQ74BE` was READY. The local build passed with the existing chunk-size warning. The statement and Penny disclosures were present, the obsolete statement copy and client Hibah trigger were absent, and the 13-marker scan found zero hits.
- The production deployment is `dpl_9kn38hbhCAhFMiTFJZR6ym4VtKP9` (READY), serving `/assets/index-CJxNOxJp.js`. The new entry appeared within the polling window. Deployment protection was unchanged and Git integration stayed disconnected.
- `/`, `/login`, `/kid-login`, `/kid`, `/parent` and `/launch` all returned 200, shared the new entry and carried all five expected security headers. Manifest start URL was `/launch`. Baloo 2, all five PDF fonts and the app icon returned 200. The PDF fonts matched the selected files byte for byte.
- The production scan covered 95 assets, found zero forbidden markers and confirmed the only backend reference was the production project. The HTTP verifier wrote its passing results but kept its process open. The browser checks were run separately and passed.
- Signed-out `/parent` redirected to `/login`. The landing page made zero requests to `parent-finance` in 10 seconds. Landing and login had no horizontal overflow at 390, 820 or 1440 px. The landing theme switch measured 48 × 48 px in light and dark.
- Pre-release checks passed for TypeScript, Vitest (212), offline Deno (115), SQL replay (138) and the offline Reports browser check at 375, 820 and 1440 px.

## Follow-up

After 23:00 Malaysia time (15:00 UTC) on Monday 9 November, check that the first live held-refresh runs succeeded and count active market symbols with quotes older than 30 minutes. Also reconcile the linked migration list when port 5432 is reachable.

### Held-refresh verification

Passed at 16:26 UTC on Monday 9 November 2026 (00:26 Malaysia time on Tuesday 10 November). In the preceding hour, all four held-refresh cron runs succeeded and all four recorded HTTP responses were 200. The one held symbol had a quote fetched within 30 minutes (fresh 1 of 1). No recheck was needed.
