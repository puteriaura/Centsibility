# Market fix production release — 9 October 2026

The owner authorized this release with “make it live” and restored the project-owner Supabase login. Completed at 2026-10-09T21:42:20+08:00 (Asia/Kuala_Lumpur). No Git push was performed. No database migration was applied. Existing uncommitted/untracked edits were preserved.

| Item | Label | Evidence | Limits |
| --- | --- | --- | --- |
| Production target | CONFIRMED | Supabase uoghvqciodboxhfopuip matches local app configuration and the final public bundle. Vercel project centsibility, existing owner scope faizzzz. | No production branch was inferred or pushed. |
| Backup | CONFIRMED | Fresh consistent private archive, 625663 bytes, SHA-256 5d83c439f6621cfa8cceedbc73f99c624a950dcde89c1ab5e77b1978bded14dc. Restored into a new local native PostgreSQL database before release: four active Funds, one active Market position, 27 catalogue rows, latest migration 20261008030000. | Owners/ACLs omitted for portable local restore; storage object bytes, function secrets and cluster roles are outside the archive scope. |
| Backend | CONFIRMED | kid-finance v14 ACTIVE, deployed using API bundling with existing gateway JWT configuration. Parent-finance stays v9. CORS OPTIONS 200 and unauthenticated instrument-detail POST 401. Previous v13 source and configuration retained privately for recovery. | A valid-account AMD provider response was not observed. |
| Frontend | CONFIRMED | Deployment dpl_8fhYStspfdwzc5E8HgEm1XE75wjJ, centsibility-71bersnjn-faizzzz.vercel.app, built from reviewed commit 28227787ae3e93b6fa8709473b34e54ce6bdf8cc and promoted to https://centsibility.vercel.app. | Eight additional catalogue rows remain a separate pending migration; this AMD fix needs none. |
| Public production checks | CONFIRMED | Primary domain HTTP 200; final public asset index-BcWh29Se.js names the correct Supabase project and includes the updated Market detail chunk. Clean-browser landing, parent login and child login checks all pass without missing-config errors or page errors. | No credentials were entered, and no child account or live AI test was used. |
| Local checks | CONFIRMED | 170 unit tests, client/server source types, production build, bundle-boundary scan, all 22 local demo route rendering checks, cold-cache quote regression and quota/helper cases pass. The exact isolated upload package also built locally. | Local Market responses are mocked. Route rendering does not verify real-money actions. |
| Live AMD data | BLOCKED | No authenticated Market response was captured. An optional database quote-cache probe failed temporary-password authentication and was not used as evidence of provider failure. | Provider entitlement, quota and actual returned price remain unverified. |

## Corrections made during release

Vercel rejected the previous @tanstack/react-start 1.168.1 dependency with reported CVE-2026-102989. Commit 2822778 pins the minimum accepted 1.168.60 release and its matching @tanstack/react-router 1.170.41; the error page now accepts the router's unknown error type safely. No vulnerability-bypass flag was set. npm audit still reports other dependency advisories, including critical advisories on the existing 9router package; no imports of that package were found in src or the deployed functions. This release is not a claim that all dependency advisories are resolved.

The initial isolated upload excluded shared public modules that the client imports. The final frontend package includes market-screening.ts, market-calendar.ts, market-types.ts and penny-intents.ts, with backend function implementation/configuration/migrations kept outside the frontend upload. Build output, tests and analysis/private are excluded from the final source upload.

A first READY frontend lacked public Supabase configuration: Vercel had no production environment variables. The public asset check caught this and the previous deployment dpl_4LnPKGeJvEBfeR7Tih9KXwWjFLsc was restored while configuration was corrected. Only VITE_SUPABASE_URL and the matching public anon key were added to production, supplied privately through stdin after validating project and anon/publishable status. No service-role key or server secret was added. The final candidate was checked before promotion; transient Vercel API network failures during promotion were retried using the explicit linked owner scope.

Automatic approval review rejected exporting all production Vercel environment variables because the export could include secrets. That export was not performed. Target verification used existing public frontend assets and variable names; the narrowly validated public frontend values came from the existing local app configuration. No secret value was printed or committed.

## Recovery and pending work

Previous frontend: dpl_4LnPKGeJvEBfeR7Tih9KXwWjFLsc. Exact previous kid-finance v13 source/configuration is under ignored analysis/private/market-release-20261009/deployed-kid. The current function is backward-compatible with the previous frontend. Use the existing reviewed recovery process if necessary; database recovery remains forward-fix only.

Normal owner-assisted sign-in and selecting AMD is the remaining quote verification. The implemented rule allows an initial fetch for a selected uncached symbol while closed, labels it closed, and reuses saved data afterward under existing quota limits. Catalogue browsing still avoids closed-market refreshes. Missing provider prices remain unavailable and cannot open a position.

Private evidence: analysis/private/market-release-20261009/manifest.json, candidate-check.json, public-check.json and public-browser-check.json. No private evidence or database archive was committed.
