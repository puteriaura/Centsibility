# Approved release: preflight outcome

**Latest outcome:** see `RELEASE-20261009.md`. The approved three migrations and both updated functions are now deployed. All 22 non-catalogue public tables and the four Fund valuation paths are unchanged. Catalogue is 27 with NVDA. Authenticated catalogue/quote and frontend release remain pending normal-login verification. The initial project-list visibility result in this round misread a wrapped response; successful direct linking superseded it.

## Current status — 9 October 2026, 01:03 Malaysia

This section supersedes the historical attempts below. The owner approved the prepared backend-first release. No production migration, function deployment, maintenance endpoint, Git push or Vercel release has run.

| Check | Label | Current evidence |
|---|---|---|
| Consistent backup and restore | CONFIRMED | Native PostgreSQL custom archive in git-ignored `analysis/private/production-backup-20261008/production.dump`, captured 2026-10-08 16:07 UTC; 620602 bytes. Restored into password-protected loopback PostgreSQL 17.11. Application/auth/storage metadata/migration schemas included. Storage file contents, deployed secrets and cluster roles are excluded. |
| Selected upgrade rehearsal | CONFIRMED | Applied only PIN, quarter compatibility and catalogue migrations to the restored local database. All four active weekly Fund rows and sampled value paths stayed identical; 22 other public tables stayed identical. Catalogue increased from 12 to 27, with NVDA present and verified by the actual catalogue helper. Fund engine migration excluded; rate/floor/protection columns were not added. |
| PIN concurrency | CONFIRMED | Two real PostgreSQL connections with distinct backend PIDs; observed row-lock wait; two wrong attempts stored as two; an already-open status read changed from five remaining to three; lock enforced. Synthetic local rows cleaned up. Browser polling and deployed RPC behavior remain unverified. |
| Function recovery artifacts | CONFIRMED | Exact currently deployed sources downloaded separately into the private backup folder with the CLI API path. These supersede the suspected Git rollback candidate. Deployment metadata retained privately. |
| Server secret names | CONFIRMED | During the successful owner session, the project listed DEEPSEEK_API_KEY and TWELVEDATA_API_KEY. No values were retrieved. Live model/quote behavior and child-safety configuration remain unverified. |
| Local commits | CONFIRMED | ebde899 saves native backup/restore/rehearsal tooling and sanitized PIN evidence. 6145bf3 prevents authenticated request payloads from being logged. |
| Current remote access | BLOCKED | Fresh isolated-package link returned an access/privileges error. Current CLI listing sees one project but not uoghvqciodboxhfopuip. No process/user/machine token or profile override is configured. Why the login changed is unknown. |
| Production Market repair | BLOCKED | The backend release cannot run under this login. Last confirmed deployed contract remains 12 rows without verified. No successful production fix is claimed. |

Next: sign in through the CLI to the owning account, confirm the target is visible, repeat the isolated three-migration dry run, and continue the coordinated backend release. Keep the Fund engine excluded and the frontend off the production branch until authenticated catalogue/quote verification passes. Check backup freshness again immediately before release; create a new consistent snapshot if production money data has changed.

Owner approval received after the wrap-up candidate report. Approval covers the prepared backend-first release; it does not remove the previously required backup or runtime checks. No production write, migration, function deployment, Git push or Vercel release occurred.

| Check | Label | Evidence |
|---|---|---|
| Target alignment | CONFIRMED | Public app URL and linked project both identify `uoghvqciodboxhfopuip`. Only refs were printed, no keys. |
| Remote read-only access | CONFIRMED | Initial check returned HTTP 403. After the owner logged out and signed in interactively with text output, the repeated read-only migration listing succeeded. Production still ends at `20261005120000`; all four later versions remain pending. |
| Production backup | BLOCKED | No verified production data backup is present in the inspected `analysis/private` directory. The SQL files there are packaged migrations, not backup data. A backup elsewhere has not been supplied or verified. |
| Real database rehearsal/PIN race | BLOCKED | No configured `LOCAL_POSTGRES_TEST_URL` or verified disposable real Postgres runtime. No test project is configured in the shell. Offline/PGlite results do not establish concurrency. |
| Release secrets file | BLOCKED | `RELEASE_SECRETS_FILE` is not configured in the shell. Existing remote provider secrets were not queried, changed or assumed absent. |
| Candidate package | CONFIRMED | Existing isolated package selects the baseline plus PIN, quarter compatibility and catalogue; excludes the Fund engine migration. Source is committed on `codex/local-upgrade-rehearsal`. |
| Selected remote dry run | CONFIRMED | The isolated package was linked explicitly to `uoghvqciodboxhfopuip`. `db push --linked --dry-run` lists exactly `20261008010000_account_pin_attempts`, `20261008020000_fix_quarter_settlement` and `20261008030000_market_catalogue_expansion`. No migration was applied; the Fund engine migration is excluded. |

Next: the owner identifies or creates the mandatory consistent, restorable backup privately. Login and the selected remote dry run are now verified. Complete the selected upgrade/runtime gates before coordinated migration/function release, then release the frontend after backend catalogue and quote checks. Do not change grants, repair history or push the frontend to bypass the remaining blocks.

## Backup attempt after owner requested folder creation

**CONFIRMED:** created `analysis/private/production-backup-20261008` and verified Git ignores its intended schema/data files. The directory is empty; no completed backup exists there.

**CONFIRMED:** installed CLI supports `db query --linked` via the Management API without Docker. However, the read-only database-version query and a repeated migration listing both returned HTTP 403. The current CLI project listing succeeds but does not contain target `uoghvqciodboxhfopuip`; its JSON array and id/ref fields were checked. No process/user/machine `SUPABASE_ACCESS_TOKEN` or profile override is set. This supersedes the earlier successful access check for the current session; the cause of the session change is unknown.

**BLOCKED:** database export and release cannot continue under this account. The CLI session was logged out and interactive text-mode login reopened for the owner. No database mutation, deployment or push occurred. Once the intended account can see the target, repeat read-only verification and create/validate the private backup before release.
