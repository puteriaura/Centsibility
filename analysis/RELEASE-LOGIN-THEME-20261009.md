# Login theme correction — 9 October 2026

CONFIRMED: both public login pages used a fixed white background while dark-theme text resolved to light colors. The child heading reproduced at 1.07:1 contrast. Commit `34b63093a96e3859301e83381e6af2de85c48ff2` changes both page backgrounds to the existing canvas token and the cross-login links to the existing action-text token. Authentication and PIN behavior are unchanged.

CONFIRMED: `node analysis/verify-login-theme.mjs` passed 18 combinations of Light, Dark and System themes at 360, 390 and 1440 pixels. System was tested with a dark OS preference. Checks cover heading contrast of at least 3:1, description and cross-login link contrast of at least 4.5:1, no horizontal overflow, both child login methods and the parent Google button. TypeScript, the production build and the client boundary scan passed. The build retains its existing large-chunk advisory.

The frontend-only candidate was built from the isolated reviewed release package, retaining its four public shared modules. The existing restore-tested production backup was checked against its recorded SHA256 before release. No Git push, database migration, backend deployment or secret change occurred.

CONFIRMED: Vercel deployment `dpl_5pFevDJSHobVaHyVqNYSJCzWtSCb`, at `https://centsibility-jsses5zze-faizzzz.vercel.app`, reached Ready. Candidate assets verified the expected public Supabase reference `uoghvqciodboxhfopuip` and retained the released Market fix. It was then promoted to `https://centsibility.vercel.app`. The same 18 browser checks passed against that live main domain using clean contexts and no sign-in. Screenshots were inspected locally; artifacts remain git-ignored under `analysis/private/login-theme`.

BLOCKED / not exercised: successful account authentication and PIN submissions were outside this visual correction's checks; no real credentials, child data or AI requests were used. The previous frontend deployment `dpl_8fhYStspfdwzc5E8HgEm1XE75wjJ` remains the rollback source. Unrelated working-tree files were preserved.
