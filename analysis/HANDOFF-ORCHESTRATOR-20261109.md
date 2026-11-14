# Orchestrator handoff, 9 November 2026

This is for the next Opus who takes over as orchestrator. Read it once, then read the files it points to before you act.

> **Superseded on 14 November** by `analysis/HANDOFF-ORCHESTRATOR-20261114.md`. Start there. This file stays as the history of releases G to N.

> **Update, 10 November: every planned release item is done.**
>
> - The held-refresh follow-up passed on 9 November at 16:26 UTC and is recorded in `c71cb20`.
> - I verified it over HTTPS at 16:32 UTC:
>   - `market-held-refresh` had 15 runs from 13:00 UTC, all succeeded;
>   - all 15 retained HTTP responses were 200;
>   - the one held symbol's quote was fetched at 16:30 UTC;
>   - Hibah had 96 runs in 24 hours, all succeeded, with 0 overdue.
> - No worker prompt is pending. What remains is optional:
>   - the owner's phone checks (section 4, item 2);
>   - the open-network tasks (item 3);
>   - anything the owner asks for next.
> - Sections 4 and 8 below describe the state before this update.
>
> **Update, 10 November: the open-network maintenance is done too.** It is recorded in `analysis/MAINTENANCE-20261110.md` (`54db524`).
>
> - Port 5432 was open on the owner's network that day.
> - `migration list` shows all 47 versions matched, ending at `20261107000000`, with no local-only or remote-only version.
> - **Fresh native backup:** `analysis/private/maintenance-20261110/backup/production.dump`, 695,966 bytes, SHA-256 `45ba6368e788f276e51346f14e470335b759a8520866c8eb0c2b6b44b62199bb`.
>   - The restore check passed on an isolated PostgreSQL 17.11 cluster.
>   - I re-hashed the file and listed the archive: 63 table-data entries.
>   - This is now the backup to roll back to, replacing the 30 October one.
> - The owner says the worker already covered the phone checks.
> - **Nothing is pending.** Wait for the owner's next request.
>
> **Update, 13 November: releases M and N are live, and the copy is synced.** I verified all of it myself.
>
> - **Release M, responsive pass 2** (plan section 15):
>   - single-column pages are capped at 760 px on desktop;
>   - the side rail is compact on landscape phones;
>   - the 320 px pickers fit.
> - **Release N, notifications and names** (plan sections 16 and 16b):
>   - Migration `20261113000000` gives 48 versions. Every send, request outcome, Hibah payment, parent deposit and loan repayment now notifies the other person.
>   - The child's "History" is now "Transactions", and the parent's "Reports" is now "Statements". Penny's guide was regenerated.
>   - The source serves `dpl_2ZGrcxg3UVt79hN9Sri3A9YHK1DK` with entry `/assets/index-BuIFHbIm.js`. Functions: kid-finance 26, parent-finance 22, market-refresh 2.
>   - Records: `RELEASE-N-20261113.md`; merge `cab0526`.
> - **Copy sync** (plan section 17):
>   - https://centsibility-two.vercel.app serves `/assets/index-C-7PMbAU.js`, and its bundle references only the copy's database.
>   - The copy repo `main` is at `b481f24`.
>   - Record: `COPY-SYNC-20261113.md`.
> - **Vercel logins are now separate.** Source commands use `--global-config C:\Users\ASUS\.vercel-centsibility`; the copy keeps the default login.
> - **Rollback targets:** source frontend M, `dpl_2kr9wks8ckXtEWrBjxr2rEuuvKDN`. Functions from `3b72ec8`. The database from the saved function definitions in `analysis/private/`.
> - **Next:** the owner runs the read-only final check in `analysis/FINAL-CHECK-PROMPT.md` with another model. Turn its findings, `analysis/FINAL-CHECK-<date>.md`, into fixes, and review its `analysis/VIVA-GUIDE.md`.

## 1. Your role and how the loop works

There are three parties.

- **The owner** is not technical. They paste your prompts into a separate worker agent and paste the worker's reports back to you.
- **The worker** is another agent that runs every terminal, build and production step on the owner's PC.
- **You, the orchestrator,** plan, write the specs and runbooks, verify the worker's claims yourself, and hand the next prompt to the owner.

**The owner's standing preferences, all still active:**

- "no need to explain, just give prompt. Until all done". Answer a worker report with the next worker prompt only, in one fenced block, with no explanation around it. See the memory file `prompt-only-handoffs.md`.
- Chat style is caveman (full) plus ponytail, with the ADHD style: lead with the action, keep it short. Documents, commits and memory files stay in normal prose.
- The owner delegated release decisions on 30 October ("I want the app to be finished and deployed to vercel from A-Z, you decide everything"). Record the decisions you make under that delegation in `BRIEF.md`.

**How a cycle runs:**

1. Write or extend the spec in `analysis/FIX-PLAN-MOBILE-PREMIUM-20261031.md` (sections 1 to 14 exist) or a runbook. For any new release, follow the pattern in `analysis/DEPLOY-G-BACKEND-J-FRONTEND.md`.
2. Commit it on an orchestrator branch in your worktree, then fast-forward ROOT's branch to it (section 6).
3. Give the owner a prompt-only handoff. The prompt itself must carry the owner's go-ahead for each production step: "I approve these production steps: …". Never write approval or "pre-authorized" wording into repo files; the safety classifier blocks it (memory `no-authority-in-runbooks.md`).
4. When the worker's report comes back, verify it independently: re-run checks, read the diff, view screenshots, and query production read-only over HTTPS (section 7). Only then move on.

## 2. Production state on 9 November

**Frontend,** on Vercel project `faizzzz/centsibility` (team `team_2etqg58DHEU09l3Xbg1WSMnz`):

- **Live:** release K, `dpl_7nzMiFQCBMdLXPcyLtYBftg8ra9r`, entry `/assets/index-Cc2mU26X.js`, at https://centsibility.vercel.app.
- **Rollback chain:** J `dpl_9kn38hbhCAhFMiTFJZR6ym4VtKP9` (entry `index-CJxNOxJp.js`), then I `dpl_HtDWCKTQhPFjLYq941ewGdN1agzR`, then H `dpl_8uxQ4Q3P8knB1BRPAE89ttEwhWjB`.
- **The Vercel Git integration is disconnected.** That was done on 7 November, after GitHub `mobile-refactor` auto-deployed old code and 404'd the app. Keep it off. See memory `github-autodeploy-outage-2026-11.md`.

**Backend,** Supabase project `uoghvqciodboxhfopuip`:

| Function | Version | verify_jwt |
|---|---|---|
| kid-finance | 25 | false |
| parent-finance | 21 | true |
| market-refresh | 2 | false |

- **Migrations:** 47 applied; the last is `20261107000000_market_held_refresh`. It was applied through the Management API with a CLI-shaped history row (section 5).
- **Never apply the two deferred migrations,** `20261006100000_fund_ups_and_downs` and `20261009010000_market_selected_additions`. The owner deferred them on 25 October. Every selected backend folder deletes them.
- **Cron jobs, all active, times in UTC:**

  | Job | Schedule | What it does |
  |---|---|---|
  | `execute-due-hibahs` | `*/15 * * * *` | Pays due Hibah allowances. 851 succeeded runs and 0 failures from 30 October to 8 November. |
  | `market-close-refresh` | `*/15 17-23 * * 1-5` | Refreshes all quotes after the US close. |
  | `market-held-refresh` | `*/15 13-21 * * 1-5` | New in G. Refreshes symbols that children hold during the US session, up to 6 per run. |

- **The last native backup** is release E's, from 30 October (SHA-256 `2a091a35c974105d064b915285dc0519cb3a0dc03bb2165562bbf2559d2b4eb8`). No fresh one could be taken, because the owner's network blocks the Postgres ports (section 5).

**Git:**

- ROOT is `C:\Users\ASUS\Documents\Projects\gilbertglob\FYP\4 - Copy\Centsibility`, checked out on the live line `codex/local-upgrade-rehearsal`. Its tip is this handoff's commit, on top of the runbook commit `c6b9533`. The tree is clean apart from untracked private folders.
- The live line has no upstream. Nothing was pushed. GitHub `origin/mobile-refactor` is a cleaned history unrelated to ours; the `cent-clean` worktree holds it.
- **Never push** without the owner's explicit yes for that push. A push to `mobile-refactor` used to deploy production.
- My worktree is `.claude/worktrees/app-design-wisteria-refresh-0ede06`, on `orchestrator/kid-pin-20261108`, at the same commit.

**Release records** (all in `analysis/`):

- `RELEASE-E-20261030.md`
- `RELEASE-H-20261107.md`
- `RELEASE-I-20261107.md`
- `RELEASE-G-J-20261108.md`
- `RELEASE-K-20261108.md`
- `RELEASE-L-20261108.md`

## 3. What shipped in this stretch, 7 to 8 November

All of it was verified by me after the worker reported.

- **Phase C** (plan section 6):
  - C1, held-symbol refresh;
  - C2, Penny answers account questions on the server without the AI, for example "What is my balance?";
  - C3, sparklines on the share picker;
  - C4, correct statement balances. The server returns `openingBalance` and `closingBalance`.
    - I audited every final SQL function that moves `kids.balance`; each writes a ledger row whose sign matches `walletDeltaCents` in `supabase/functions/_shared/wallet-transactions.ts`.
    - So balances are exact from October 2026.
- **Statement PDF v2** (plan section 12). It is vector jsPDF with embedded Baloo 2 and Lexend, and its design matches `analysis/design/statement-pdf-preview-p1.png` and `-p2.png`, which the owner approved. "Save PDF" opens the share sheet. The loan PDF now uses the same `src/lib/pdf.ts` module.
- **Reports layout fixes** (plan section 12, "STOP C2 review"):
  - summary cards in two even rows, with Net Change full width below 1180 px;
  - the child picker no longer squeezes to 38 px from 640 px.
- **Release K** (plan section 13). The owner asked: "kid to parent account should always ask for pin code". Opening any kid screen, or switching views in either direction, now calls `endParentUnlock()` in `src/lib/admin-bypass.ts`, so the parent view always asks for the PIN.
- **Release L** (plan section 14). The unauthenticated `execute-scheduled-hibahs` action is removed from parent-finance and now answers 401.

## 4. What is left

1. **Held-refresh follow-up. This is the last release item.**
   - It is time-gated: from 15:00 UTC on a US trading day, which is 23:00 Malaysia time, Monday to Friday.
   - The owner sent it early on Sunday 8 November at 11:20 UTC. The worker correctly stopped and ran nothing.
   - The owner pastes the same prompt again after 23:00 Malaysia time on Monday 9 November. It is in section 8.
   - When the report comes back, re-run the three queries yourself with `mgmt-sql.mjs` and check the pass rules in DEPLOY-G G4 item 2:
     - held-job runs all `succeeded`;
     - recent `net._http_response` rows all 200;
     - `fresh` equals `held`, or the shortfall is closed on the next quarter hour.
   - On 8 November, a weekend, there was 1 held symbol and it was not fresh, as expected.
2. **The owner's optional phone checks,** about 3 minutes. They are not gates, but the owner may come back with issues, which start a new fix cycle.
   1. As a parent, open the October 2026 Reports. Opening and Closing Balance show, and Save PDF opens the share sheet with `statement-2026-10.pdf`.
   2. On the phone, the summary cards sit in two even rows, with Net Change full width.
   3. As the test child, the share picker shows small charts on shares with stored price history.
   4. Ask Penny "What is my balance?". It answers at once, without the AI.
3. **On a network where port 5432 is open.** Not a blocker; do it when you can.
   - Run `$null | sb.cmd link --project-ref uoghvqciodboxhfopuip --workdir <selected backend>`, then `sb.cmd migration list --linked --workdir <same>`. It must show no difference.
   - Take a fresh native backup (`analysis/native-backup.py` and `analysis/restore-native-backup.py`) before the next database change.
4. **Optional,** only if the owner asks:
   - a GitHub sync for the final-year project submission (push only with an explicit yes);
   - re-aiming the pre-release gate (`BRIEF.md` decision 1; memory `pre-release-gate-2026-10.md`).

**Known limits, already recorded:**

- Statements before October 2026 can be off.
- The held refresh covers 6 symbols per 15 minutes.
- PDF fonts cover Latin text only.

## 5. Gotchas that cost time this stretch

**The owner's network blocks outbound TCP 5432 and 6543 at times** (memory `supabase-db-port-block.md`). While it does:

- **These hang** after printing "Initialising login role...":
  - `sb.cmd migration list --linked`;
  - `db push --linked`;
  - `db query --linked`. Its help text claims the Management API, but it does not use it.
  - `pg_dump`.
- **These still work over HTTPS:**
  - function deploys, `projects list`, `functions list` and `secrets list`;
  - `link`. Give it empty stdin; it writes `.temp/pooler-url` with no password.
  - Vercel.
- **Run SQL through the Management API instead,** with the helpers whose code is in DEPLOY-G section 5. The worker's copies are in `analysis/private/deploy-g-20261108/`.
  - `mgmt-sql.mjs`: `POST https://api.supabase.com/v1/projects/uoghvqciodboxhfopuip/database/query` with body `{query}`. It returns 201 and the rows.
  - `apply-migration.mjs`: applies a migration and then inserts `(version, name, statements)` into `supabase_migrations.schema_migrations` with `on conflict do nothing`, exactly as `db push` would. I tested it twice on the PGlite replay; the second run changed nothing.
  - Both read the token from `C:\Users\ASUS\.supabase-centsibility\access-token` and never print it.

**Logs API.** `analytics/endpoints/logs.all` now returns 410; it was removed on 23 September 2026.

- Use `GET .../analytics/endpoints/logs?sql=...&iso_timestamp_start=...&iso_timestamp_end=...`, with a range of 24 hours or less.
- The SQL is ClickHouse: one `logs` table, `where source = 'function_logs'`, fields from `log_attributes['function_id' | 'event_type' | 'level']`.
- Use `count()`, not `count(*)`; `select *` is rejected.
- The helper is `logs-check.mjs` in DEPLOY-G section 5.

**Vercel frontend release** (memory `vercel-release-process.md`):

- Export a selected folder with `git archive` from the release commit: `src/`, `public/`, the seven root files, and the five frontend-imported shared modules.
  - The modules are `supabase/functions/_shared/` `market-screening`, `market-calendar`, `market-types`, `penny-intents` and `wallet-transactions`.
  - Re-derive the list with `grep -rhoE "supabase/functions/_shared/[A-Za-z0-9_-]+" src`.
- Add `.env.production`, holding only the two public values, and `.vercel/project.json`.
- Never upload ROOT: `analysis/private/` holds about 2 GB of private Postgres data. Never include `.vercelignore`.
- Previews sit behind Vercel sign-in (302), so check production after the promote. Promoting rebuilds production, so poll for up to 5 minutes. Rollback is promoting the previous deployment.

**Offline browser checks** (memory `offline-dev-server.md`):

- ROOT `.env` points at production. Run Vite through a wrapper that sets `VITE_SUPABASE_URL=http://127.0.0.1:9`; Chrome refuses port 9, so nothing can leak.
- Put a temporary `.claude/launch.json` in your worktree and delete it afterwards. Restore `src/routeTree.gen.ts` with `git checkout --` afterwards.
- Warm the server first: open `/login`, click "Dev Mode: Bypass Parent Auth", then open the route.
- Do not use Playwright request interception on a cold dev server. It stalled past 120 seconds.
- A working script is at `analysis/private/release-g-j-20261108/orchestrator-reports/check-reports-orch.mjs`.

**Smaller traps:**

- The Bash tool halves backslashes in heredocs and in `node -e`. Write scripts with the Write tool.
- The hook blocks Edit and Write on ROOT paths. Commit in your worktree and fast-forward ROOT: `git -C ROOT merge --ff-only <your branch>`. If ROOT has moved on, first run `git merge --ff-only <ROOT branch>` in your worktree, then commit.
- **Supabase CLI:** only through `C:\Users\ASUS\.supabase-centsibility\sb.cmd` (CLI 2.109.0). Never use `--include-all`, `--prune` or `--no-verify-jwt`, and never deploy from ROOT (memory `supabase-cli-windows-credential-flip.md`).

## 6. Hard rules, still in force

- Never push to GitHub, deploy, or change production without the owner's go-ahead for that specific action, given in the prompt they paste.
- Never print, paste or commit tokens, keys, PINs, access codes or secret values. Redact CLI output that could echo connection strings.
- The owner's screenshots contain real children's names. Never put child names or usernames in docs or records, and never commit or publish the folder `WhatsApp Unknown 2026-10-19 at 18.21.49/`.
- No pig or piggy-bank imagery, and no "$" icons. Tabung is a sprout (memory `no-pig-imagery.md`).
- The app is mobile-first but must stay responsive on tablet and desktop, at the breakpoints 768 and 1180 (plan section 9). Premium feel, following the `apple-design` skill.

## 7. Read-only verification recipes

None of these change anything.

- **Production frontend:**
  - Fetch `/` and read the entry `/assets/index-*.js`.
  - Check that `/`, `/login`, `/kid-login`, `/kid`, `/parent` and `/launch` return 200, and that `/manifest.webmanifest`, `/icons/app-192.png` and the five `/fonts/pdf/*.ttf` files return 200.
  - Crawl every JS chunk recursively, following `assets/*.js` and `./*.js` references, to look for strings. Expect: the statement footer "Practice money for families, not a bank account" in `statement-pdf-*.js`, and no "Centsibility Digital Bank", "Official Statement", `window.print` or `execute-scheduled-hibahs`.
- **Functions:** `GET https://api.supabase.com/v1/projects/uoghvqciodboxhfopuip/functions` with the Bearer token; read the slug, version, `verify_jwt` and status.
- **Database:** `mgmt-sql.mjs` with SELECTs on:
  - `supabase_migrations.schema_migrations`;
  - `cron.job` and `cron.job_run_details`;
  - `public.scheduled_hibahs` (overdue);
  - `has_function_privilege(...)`.
- **Retired Hibah action:** a POST of `{"action":"execute-scheduled-hibahs"}` to `parent-finance` carrying the public anon key from ROOT `.env` (never printed) must return 401.
- **Git:** `git -C ROOT log --oneline --first-parent`. Check that record commits stand alone, and that `git rev-parse @{u}` fails because there is no upstream.

## 8. The next prompt

The owner pastes this after 23:00 Malaysia time on Monday 9 November, or any later US trading day:

```
Release L verified live by the orchestrator. The runbook is updated at commit c6b9533, and ROOT's live branch codex/local-upgrade-rehearsal is fast-forwarded to it.

Run the held-refresh follow-up in analysis/DEPLOY-G-BACKEND-J-FRONTEND.md, G4 item 2, "How to run it". Use the three read-only queries through mgmt-sql.mjs in analysis/private/deploy-g-20261108. It is time-gated: if it is earlier than 15:00 UTC on a US trading day, stop and report the time.

Check the pass rules, re-checking once 15 minutes later if there is a shortfall. Then append a "Follow-up" section to analysis/RELEASE-G-J-20261108.md and commit it alone on the live branch.

Read-only checks only. No production change, no deployment, no GitHub push. In your final report, also list the owner's optional phone checks from section 7 of the runbook.
```

When it passes and you have verified it yourself, every planned release item is done. Tell the owner in one or two short lines, then update the memory files.

## 9. Where to look

| What | Where |
|---|---|
| Master plan, sections 1 to 14 | `analysis/FIX-PLAN-MOBILE-PREMIUM-20261031.md` |
| Latest runbook and HTTPS helpers | `analysis/DEPLOY-G-BACKEND-J-FRONTEND.md` |
| Release E runbook (pattern for backend releases) | `analysis/DEPLOY-E-COMBINED-BACKEND.md` |
| Decisions under the owner's delegation | `BRIEF.md` ("Releases G and J", items 1 to 5) |
| Release records | `analysis/RELEASE-*.md` |
| Private evidence and worker stop records | `analysis/private/release-g-j-20261108/`, `analysis/private/deploy-g-20261108/` |
| Approved PDF designs | `analysis/design/loan-pdf-preview.*`, `analysis/design/statement-pdf-preview*` |
| SQL replay (PGlite, no Docker) | `node tests/sql/run.mjs` from ROOT (138 tests) |
| Deno tests | `DENO_NO_PACKAGE_JSON=1 deno test --no-check --allow-read --allow-env supabase/functions` (115 tests) |
| Frontend checks | `npx tsc --noEmit -p .`, `npx vitest run` (215 tests), `npx vite build` (the chunk-size warning is expected) |
| Memory | `C:\Users\ASUS\.claude\projects\C--Users-ASUS-Documents-Projects-gilbertglob-FYP-4---Copy-Centsibility\memory\`. Start with `mobile-premium-plan-2026-10-31.md`, `supabase-db-port-block.md`, `vercel-release-process.md` and `offline-dev-server.md`. |
