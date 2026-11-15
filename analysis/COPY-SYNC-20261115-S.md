# Copy Sync Record, release S (2026-11-15)

Synced the second-account copy (GitHub `puteriaura/Centsibility`, Supabase `fkpxrlbumxbmmcahzura`, Vercel team `miffy-s-projects1`) with release S. The source is the live merge `bbff62891e81cae0c4c812fb4d9bd416c4658f5d` on `codex/local-upgrade-rehearsal`; its app code is identical to the S1 tip `0b59cd51`. This is a second record for the same date: `COPY-SYNC-20261115.md` covers the earlier sync of releases O to R and was left unchanged.

## Preflight (before any change)

- `sbc.cmd projects list -o json` listed only `fkpxrlbumxbmmcahzura` (`ACTIVE_HEALTHY`). `gh` was on the `puteriaura` account.
- Functions: kid-finance `16`, parent-finance `16`, market-refresh `4` (all `ACTIVE`; `verify_jwt` false, true, false).
- Database over the Management API: `51` migration versions, latest `20261116000000`, `3` active cron jobs, row level security on for `chores` and `push_subscriptions`, export and delete functions closed to `anon` and `authenticated`, `0` push subscriptions. This equals production.
- Site: entry `/assets/index-CTyVTqKh.js`.
- Repo: after `git fetch`, `origin/main` was `4662743`, equal to the clone, so nobody had edited the repo since the last sync.

## Copy Supabase (`fkpxrlbumxbmmcahzura`)

- No migration was needed. The database was identical before and after (same counts, grants and row level security).
- Deployed parent-finance only, from the clone, with `sbc.cmd functions deploy parent-finance --project-ref fkpxrlbumxbmmcahzura --use-api --workdir <clone>` at `14:49 UTC`. The copy's `supabase/config.toml` sets `verify_jwt = true` for it (it differs from the source's file only in `project_id`).
  - parent-finance `16` to `17`, `verify_jwt: true`, `ACTIVE`;
  - kid-finance `16` and market-refresh `4` unchanged.
- Boot and logs:
  - `parent-finance` `OPTIONS`: HTTP `200` (three times);
  - `parent-finance` `POST` without a JWT: HTTP `401`;
  - `kid-finance` `POST` without a session: HTTP `401` `session_invalid`;
  - `logs-check`: parent-finance `1` Boot event and `0` error-like entries. This run used the `analytics/endpoints/logs` endpoint (the older `logs.all` endpoint returns HTTP `410`) and required at least one Boot event, so an empty result cannot pass.

## Copy repository (`puteriaura/Centsibility`)

- The clone is `analysis/private/copy-sync-20261115/repo` (`core.autocrlf false`, the puteriaura noreply identity).
- Method: the earlier syncs exported the source with this machine's `core.autocrlf=true`, so the copy's files have CRLF line endings. This sync used the same export for two source trees, the last synced commit `3e443f33` and the live merge `bbff6289`, and copied the files that differ between them into the clone, but only where the clone still held the old source version. The copy's own files were never touched, and there were no conflicts.
- The `9` files taken (`7` changed, `2` new; `165` insertions, `57` deletions, the same as the source's S1 change):
  - `src/lib/labels.ts`, `src/reference-theme.css`;
  - `src/routes/kid.index.tsx`, `src/routes/parent.approvals.tsx`, `src/routes/parent.index.tsx`;
  - `supabase/functions/parent-finance/index.ts`, new `pin-gate.ts` and `pin-gate_test.ts`;
  - `tests/unit/labels.test.ts`.
- Check that the clone equals the live tree: the clone's staged tree differs from the live merge tree in exactly the same `23` files as it did before this sync, and in no others. They are the copy's own `vercel.json` (CSP names the copy project), `supabase/config.toml`, `README.md`, `.gitignore`, `.vercelignore`, `src/routeTree.gen.ts`, `2` unit tests and `6` runtime tests it does not carry (they need `analysis/` or `seed.ts`), and the source's `9` `supabase/.temp` files that the copy never tracks.
- Scan of all `565` tracked files (`542` text files scanned, `23` binary skipped): `0` hits for the source project ref `uoghvqciodboxhfopuip`, the source Vercel team slug and ids, the source anon key value, the source VAPID public key, or secret patterns (service keys, access tokens, JWTs, private keys, GitHub and Vercel tokens).
- Suites in the clone:
  - `tsc --noEmit`: `0` errors
  - `vitest run tests/unit`: `43` files, `216` tests passed
  - `node tests/sql/run.mjs`: `152` passed, `0` failed
  - `deno test` (`DENO_NO_PACKAGE_JSON=1`): `128` passed (`6` steps), `0` failed
  - `npm run build`: clean
- Commit `bded3a1625d18cdb016af275e8b0cc1ea97ef893`, "Sync release S: PIN for export and delete, chore statuses, spacing and streak fixes", author and committer `puteriaura` (noreply), with no `Co-Authored-By` trailer. Pushed to `main` as a fast-forward, `4662743..bded3a1`, at `14:52 UTC`, with no force. `origin/main` was re-fetched just before the push and was unchanged.

## Live verification (`https://centsibility-two.vercel.app`, `14:54 UTC`)

- The push deployed within about two minutes. New entry `/assets/index-DI19Xii8.js` (the copy's own build, so it differs from production's), with its CSS, both `200`.
- The `Content-Security-Policy` is enforced (no report-only header), includes `worker-src 'self' blob:`, names no Google Fonts host, and references `fkpxrlbumxbmmcahzura` and not `uoghvqciodboxhfopuip`. The five security headers are present.
- `/sw.js`: `200`, `Cache-Control: no-cache, no-store, must-revalidate`.
- `18` routes return `200` (the same list as production's check), and three unknown pages return `404`.
- The bundle (`100` JavaScript files) references only `fkpxrlbumxbmmcahzura`, contains "Done, needs your OK", and contains none of "Centsibility Digital Bank", "Official Statement", `execute-scheduled-hibahs` or `uoghvqciodboxhfopuip`.
- Headless Chrome across `/`, `/login`, `/launch`, `/privacy`: `0` console errors, `0` page errors, `0` CSP violations.

## Push notifications on the copy: left off

- `VITE_VAPID_PUBLIC_KEY` is not set on the copy's Vercel project, and nothing there was changed. The copy's bundle does not contain the source's VAPID public key, which was checked on purpose.
- Turning push on in the copy needs the owner's yes, a VAPID public key for the copy's Vercel project and a redeploy. The earlier orchestrator note says the copy's key pair was never saved, so that means a new key pair, with the new private half set as a Supabase secret.

## Notes

- Evidence and scripts are in `analysis/private/release-s-20261115/` (not tracked): `copy-suites.log`, `copy-site-checks-s.json`, `copy-overlay.mjs`, `scan-copy.mjs`.
- The script `verify-production-s.mjs` first failed on the copy because it treated the copy's own project ref as forbidden. The script, not the site, was wrong; it was fixed and the check was repeated in full.
