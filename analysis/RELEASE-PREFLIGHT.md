# Approved release: preflight outcome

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
