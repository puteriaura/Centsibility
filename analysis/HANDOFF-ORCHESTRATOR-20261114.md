# Orchestrator handoff, 14 November 2026

> **Superseded on 16 November** by `analysis/HANDOFF-ORCHESTRATOR-20261116.md`. Start there. Sections 2, 7, 8, 9 and 10 below still hold the loop, the recipes, git, the gotchas and the hard rules.

This is for the next Opus 5.5 who takes over as orchestrator of Centsibility. It replaces `HANDOFF-ORCHESTRATOR-20261109.md` as the place to start. That file stays as the history of releases G to N.

Read this once, then the files it points to, before you act.

## 1. Where things stand

- **Production is release N, unchanged.** I checked it read-only at 07:30 UTC on 14 November (section 3).
- **The work in flight is the fix plan after the final check,** `analysis/FIX-PLAN-FINAL-CHECK-20261114.md`. It has five phases, V1 to V5.
  - It started from the owner's request: "Give prompt to fix and apply all these". "All these" meant the final check's P1 findings, blind spots and top 10 ideas. The plan also covers the P2 and P3 findings.
  - **Phase V1 is done and verified locally.** So are its review fixes, V1.1. They sit on branch `feat/final-check-v1-20261114`, tip `fb4735a`. The branch is not released and not merged.
  - **Release O, which ships V1, is next.** The worker's attempt stopped at the backend preflight because its sandbox had no DNS (`ENOTFOUND api.supabase.com`). Nothing in production changed.
- **Your first job:**
  1. Get release O run by an executor that has network access and can write to ROOT's `.git` (section 5).
  2. Verify it yourself.
  3. Drive V2, V3, V4 and V5 to the end (section 6).

## 2. Your role and how the loop works

There are three parties.

- **The owner** is not technical. They paste your prompts into a separate worker agent and paste its reports back to you.
  - This is their final-year project, and it ends with a viva.
  - The supervisor's reminders were: be able to navigate every function, know what the code does, and expect examiners to ask for a code change on the spot. `analysis/VIVA-GUIDE.md` serves that.
- **The worker** runs every build, test and production step on the owner's PC.
- **You, the orchestrator,** plan, write the specs and runbooks, verify the worker's claims yourself, and hand the owner the next prompt.

**The owner's standing preferences:**

- "no need to explain, just give prompt. Until all done".
  - Answer a worker report with the next prompt only, in one fenced block, with no explanation around it.
  - See the memory file `prompt-only-handoffs.md`.
- **Chat style:** caveman (full), with ponytail and the ADHD style. Lead with the action and keep it short. Documents, commits and memory files stay in normal prose.
- **"you decide everything"** (30 October). Record the decisions you take under it in `BRIEF.md`.
- **"very smooth and premium".** The app is mobile-first but responsive from 320 to 1920 px.

**How a cycle runs:**

1. Write the spec or runbook into the plan file. Commit it on your orchestrator branch, then fast-forward ROOT (section 8).
2. Give the owner a prompt-only handoff.
   - The owner's go-ahead for production steps belongs in the prompt they paste, as its first line. For example: "I approve these production steps for release O: …".
   - Never write approval or "pre-authorized" wording into repo files. The safety classifier blocks it (memory `no-authority-in-runbooks.md`).
3. When the report comes back, verify it yourself before moving on (sections 6 and 7).

**The worker's environment changed on 14 November.**

- **Its sandbox could not write ROOT's `.git`.**
  - So it built in an isolated checkout, `C:\Users\ASUS\AppData\Local\Temp\centsibility-v1-20261114\repo`, and left git bundles in that folder.
  - Import a bundle with `git -C ROOT fetch <bundle> <branch>:<branch>`, then read the log.
- **Its sandbox had no network,** so it cannot run a release from there.
- **I copied the STOP V1 evidence out of Temp,** because Temp can be cleared.
  - The files are `stop-v1-evidence.zip` (SHA-256 starts `a3ec0f8ca7fa9d4c`) and `v11-build.log`.
  - They are now in ROOT's `analysis/private/final-check-v1-20261114/`.

## 3. Production state, 14 November, 07:30 UTC

All of this comes from the read-only checks in section 7.

**Frontend,** Vercel project `faizzzz/centsibility` (team `team_2etqg58DHEU09l3Xbg1WSMnz`):

- **Live:** release N, `dpl_2ZGrcxg3UVt79hN9Sri3A9YHK1DK`, entry `/assets/index-BuIFHbIm.js`, at https://centsibility.vercel.app.
- **Rollback chain:** first M, `dpl_2kr9wks8ckXtEWrBjxr2rEuuvKDN`, then K, `dpl_7nzMiFQCBMdLXPcyLtYBftg8ra9r`. Release L changed only a function.
- **The Vercel Git integration stays disconnected** (memory `github-autodeploy-outage-2026-11.md`).

**Backend,** Supabase project `uoghvqciodboxhfopuip`:

| Function | Version | verify_jwt | Status |
|---|---|---|---|
| kid-finance | 26 | false | ACTIVE |
| parent-finance | 22 | true | ACTIVE |
| market-refresh | 2 | false | ACTIVE |

- **Migrations:** 48 applied. The last is `20261113000000_family_notifications`. `20261114000000` is not applied, and the consent columns do not exist yet.
- **Never apply the two deferred migrations:** `20261006100000_fund_ups_and_downs` and `20261009010000_market_selected_additions`.
  - The owner deferred them on 25 October.
  - Every selected backend folder deletes them, and the SQL harness now leaves them out.
- **Cron jobs:** `execute-due-hibahs`, `market-close-refresh` and `market-held-refresh` are all active.
  - Hibah had 0 failed runs in the past 24 hours.
  - 0 Hibah payments are overdue.
- **Backup:** the native backup from 10 November, `analysis/private/maintenance-20261110/backup/production.dump`.
  - SHA-256 `45ba6368e788f276e51346f14e470335b759a8520866c8eb0c2b6b44b62199bb`. Its restore was tested.
  - It predates release N's migration. Release N saved its pre-change function definitions instead; see `RELEASE-N-20261113.md`, with evidence in `analysis/private/release-n-20261113/`.

**Second-account copy** (memory `centsibility-copy-puteriaura.md`; record `COPY-SYNC-20261113.md`):

- It was synced to release N on 13 November.
  - GitHub `puteriaura/Centsibility`, `main` at `b481f24`.
  - https://centsibility-two.vercel.app serves `/assets/index-C-7PMbAU.js`.
  - Supabase `fkpxrlbumxbmmcahzura`, through `C:\Users\ASUS\.supabase-centsibility-copy\sbc.cmd`.
- **That repo is Git-connected:** a push to its `main` deploys the copy site.
- It syncs again only in V5.

## 4. The plan and where each phase stands

**The plan,** `analysis/FIX-PLAN-FINAL-CHECK-20261114.md`:

- On the live branch it holds decisions D1 to D11 and phases V1 to V5.
- The V1 branch's copy adds a section, "V1 review and release O". It holds my review of V1, the three V1.1 fixes and release O's steps.
  - Read it with `git -C ROOT show feat/final-check-v1-20261114:analysis/FIX-PLAN-FINAL-CHECK-20261114.md`.
  - It reaches the live branch when the V1 branch merges.

**Inputs,** all committed in `859e5b6`:

- `analysis/FINAL-CHECK-20261113.md`: findings FC-01 to FC-64 (0 P0, 7 P1, 23 P2, 34 P3).
- `analysis/IDEAS-20261113.md`: ideas with IDs M, C, K, P, I, A and F.
- `analysis/VIVA-GUIDE.md`.
- The evidence and mockups 01 to 06 are in `analysis/private/final-check-20261113/`. That folder exists only in ROOT, because `analysis/private/` is gitignored.

**The decisions in short.** The full text is in the plan and in `BRIEF.md`, "Fixes after the final check, 14 November 2026".

- **D1:** practice funds keep the live engine, which never falls. The copy says so truthfully, and Shares teach risk.
- **D2:** Qard Hasan has no fee.
- **D3:** the Hibah percentage is removed. The scheduled Hibah is the only Hibah.
- **D4:** the nisab is RM33,996 from PPZ-MAIWP, checked on 14 November 2026. It lives in `src/lib/nisab.ts` with its source URL.
- **D5:** for missed Hibah periods, pay one period, skip the rest, and notify the parent.
- **D6:** Sadaqah is a practice pledge, with no points per ringgit. The Hadith is credited.
- **D7:** the cheapest reward costs at most 600 points. The server never trusts a price sent by the browser.
- **D8:** ringgit amounts never count up.
- **D9:** every Islamic line has an exact source. They all live in `src/content/lessons.ts`.
- **D10:** push notifications wait for the owner's yes before the VAPID secret is created.
- **D11:** the owner's standing rules apply to everything (section 10).

**Phase status:**

| Phase | Branch | Status |
|---|---|---|
| V1, trust and correctness | `feat/final-check-v1-20261114` | **Done.** The worker's `64f01fd` (55 files), my review `e61c77b` and the worker's V1.1 `fb4735a`. I verified V1 and then V1.1. On `fb4735a`: SQL 145 of 145, Deno 118, Vitest 217 in 45 files, tsc clean. |
| Release O | the same | Not started in production (section 5). |
| V2, accessibility, layout and polish, then release P | `feat/final-check-v2-<date>` | Not started. |
| V3, the top 10 ideas, then release Q | `feat/final-check-v3-<date>` | Not started. |
| V4, privacy and reach, then release R | `feat/final-check-v4-<date>` | Not started. It stops for the owner's yes before the VAPID secret (D10). |
| V5, wrap-up | none | Not started: the viva guide update, the FC follow-up table and the copy sync. |

**What V1 changed,** as far as release O needs to check it:

- **One migration,** `supabase/migrations/20261114000000_final_check_fixes.sql`.
  - It replaces six functions: `execute_due_hibahs`, `resolve_approval`, `parent_move_money`, `kid_repay_loan`, `kid_give_sadaqah` and `investment_fund_options`.
  - These give no new Qard fee rows and no Sadaqah points, the Hibah catch-up rule (D5), and Malaysia dates for loan repayment.
  - The fund labels say "Practice savings grow slowly and never fall". The rates are 0.1 to 1%, 0.1 to 3% and 0 to 5% per update.
  - It adds two columns, `child_privacy_consent_at` and `child_privacy_consent_version`, with `ADD COLUMN IF NOT EXISTS`.
  - It runs `REVOKE EXECUTE ON FUNCTION public.increment_quiz_total_correct() FROM PUBLIC, anon, authenticated`.
- **Edge Functions:** kid-finance and parent-finance change. The server's input checks are in the new shared module `final-check-input.ts`. The other new shared modules are `privacy-version.ts` and `reward-catalogue.ts`.
- **Frontend:**
  - the `/privacy` notice in English and Bahasa Melayu, and the consent checkbox at Add child;
  - the truthful fund copy and the fee-free loan;
  - the sourced lessons and the nisab line;
  - the other items in the plan's V1 table.
- **Test harness:** `node tests/sql/run.mjs` now applies production's migration set. `--include-deferred` adds the two deferred migrations.

## 5. Release O

**Who can run it.** Release O needs network access to `api.supabase.com` and `api.vercel.com`, and write access to ROOT's `.git`.

- This PC has both: at 07:30 UTC my session reached the Management API.
- The worker's last sandbox had neither. There are two ways forward:
  1. **Preferred:** the owner starts the worker with network access, working in ROOT, and pastes the prompt below.
  2. **Fallback:** if the worker cannot get network access, you run release O yourself with the same steps and records. Do this only after the owner gives the go-ahead in chat, naming the production steps.

**The steps.** They are given in full in the V1 branch's plan section, and follow release N's procedure.

1. **Backend.**
   - **Preflight:** check the production state in section 3, which should show 48 versions and functions 26, 22 and 2.
   - **Backup:** probe TCP 5432. If it is open, take a fresh native backup with `analysis/native-backup.py`, and check it with `analysis/restore-native-backup.py`.
   - **Save first:** save the current definitions of the six functions (`pg_get_functiondef`) to `analysis/private/release-o-<date>/` before any SQL runs.
   - **Apply:** apply `20261114000000` with `apply-migration.mjs`, running `--print` first.
   - **Verify:**
     - 49 versions;
     - the six function bodies match the migration;
     - 2 consent columns;
     - `has_function_privilege('authenticated', 'public.increment_quiz_total_correct()', 'execute')` is false;
     - 3 cron jobs active;
     - 0 overdue Hibah.
   - **Deploy kid-finance and parent-finance:**
     - from a selected backend folder exported with `git archive` from `fb4735a`, with the deferred migrations removed;
     - with release N's JWT settings;
     - expect versions 27 and 23, if nothing else deploys first.
   - **Boot checks:** kid-finance without a session returns 401 `session_invalid`, and an OPTIONS request to parent-finance returns 200. `logs-check.mjs` should show Boot and 0 errors.
   - **Rollback:**
     1. Restore the saved definitions with `mgmt-sql.mjs`.
     2. Delete the `20261114000000` history row.
     3. Redeploy both functions from `859e5b6`, whose `supabase/functions` matches release N.
     - The consent columns and the revoke can stay.
2. **Frontend:** DEPLOY-G steps J0 to J4, with `--global-config C:\Users\ASUS\.vercel-centsibility`.
   - **Preflight:** production serves N.
   - **The selected folder,** exported from `fb4735a`:
     - `src/`, `public/` and the seven root files;
     - all eight shared modules: `final-check-input`, `market-calendar`, `market-screening`, `market-types`, `penny-intents`, `privacy-version`, `reward-catalogue` and `wallet-transactions`;
     - `.env.production`, holding the two public values only, and `.vercel/project.json`.
   - **Deploy:** make a protected preview, then promote it. Poll for up to 5 minutes.
   - **Production checks:**
     - the usual routes and `/privacy` return 200;
     - the bundle contains "Practice savings grow slowly and never fall" and "Qard Hasan has no interest or fees";
     - the bundle no longer contains "You can lose some money".
   - **Rollback:** promote N.
3. **Record and merge.**
   - Write `analysis/RELEASE-O-<date>.md` and commit it alone.
   - Merge `feat/final-check-v1-20261114` into `codex/local-upgrade-rehearsal` with `git merge --no-ff`.
   - No push. If ROOT's `.git` is read-only for the executor, it leaves a bundle, and you import it and merge.
4. **Second-account copy:** no sync until V5.

Then verify it all yourself (section 7) before you start V2.

**The prompt for the worker.** Give it to the owner in chat. Put the owner's approval line first, naming the steps: the migration through the Management API, the two function deploys, the Vercel promote, and the rollbacks if a check fails.

```
V1.1 (fb4735a) imported and verified by the orchestrator: SQL 145, Deno 118, Vitest 217, tsc clean. Production still serves release N; nothing changed.

Run release O from the start, as written in "V1 review and release O" in analysis/FIX-PLAN-FINAL-CHECK-20261114.md on branch feat/final-check-v1-20261114. Read it with: git show feat/final-check-v1-20261114:analysis/FIX-PLAN-FINAL-CHECK-20261114.md

Your last run stopped at the backend preflight because your sandbox had no network (ENOTFOUND api.supabase.com). This run needs network access to api.supabase.com and api.vercel.com, and write access to ROOT's .git. Check both first. If either is missing, stop and report which.

Follow release N's procedure: the DEPLOY-G helpers over HTTPS; a fresh native backup only if port 5432 is open; the six function definitions saved before any SQL; apply-migration.mjs with --print first; a selected backend folder from fb4735a without the two deferred migrations; Vercel with --global-config C:\Users\ASUS\.vercel-centsibility; a selected frontend folder with all eight shared modules. Stop and report at any failed check, and roll back as the plan says.

Then write analysis/RELEASE-O-<date>.md, commit it alone, and merge feat/final-check-v1-20261114 into codex/local-upgrade-rehearsal with git merge --no-ff. No GitHub push. No copy sync.
```

## 6. After release O: phases V2 to V5

**Each phase runs the same way:**

1. Write the worker prompt from the plan's section for that phase (template below). The branch starts from the live tip, after the previous release has merged.
2. At the phase's STOP:
   - Import the bundle if there is one.
   - Read the diff and look at the evidence screenshots.
   - Do your own offline browser checks where they matter (section 9).
   - Re-run the four suites on the branch tip, in a temporary detached worktree under `.claude/worktrees/`. Tools resolve from ROOT's `node_modules`, so this works:

     ```
     git -C ROOT worktree add --detach .claude/worktrees/vN-verify <commit>
     node ../../../node_modules/typescript/bin/tsc --noEmit -p .
     node ../../../node_modules/vitest/vitest.mjs run
     node tests/sql/run.mjs
     DENO_NO_PACKAGE_JSON=1 deno test --no-check --allow-read --allow-env supabase/functions
     git -C ROOT worktree remove .claude/worktrees/vN-verify
     ```

   - Write your review into the plan file, as I did for V1, with any fixes. Loop until it is clean.
3. Ship it with the same procedure as release O. Releases P, Q and R follow in order. Include the backend steps only when the phase changes SQL or functions.

**Phase notes:**

- **V2:** the CSP must be enforced with zero violations on every screen in production after release P (FC-21). The plan lists everything else.
- **V3:**
  - The Bahasa Melayu switch and any renamed labels may need Penny's guide regenerated with `analysis/generate-penny-guide.mjs`, and the functions redeployed, as in release N.
  - Chores need:
    - a migration with Row Level Security;
    - notifications both ways;
    - a CHORE ledger type known to `walletDeltaCents` in `supabase/functions/_shared/wallet-transactions.ts`.
- **V4:**
  - Stop and ask the owner in chat before creating the VAPID key pair. Never print the private key.
  - Test account deletion only on the offline replay.
- **V5:**
  - Update `VIVA-GUIDE.md`.
  - Add the FC follow-up table at the end of `FINAL-CHECK-20261113.md`.
  - Sync the copy with section 17 of `FIX-PLAN-MOBILE-PREMIUM-20261031.md`, including every new migration and function.
  - The copy's GitHub push deploys its site, so it needs the owner's yes. In that repo: no Claude co-author trailer, fetch first, and never force-push.

**A template for phase prompts:**

```
Phase V<n> of analysis/FIX-PLAN-FINAL-CHECK-20261114.md. Read decisions D1 to D11 and the V<n> section, analysis/FINAL-CHECK-20261113.md and analysis/IDEAS-20261113.md (mockups in analysis/private/final-check-20261113/mockups/).

Branch feat/final-check-v<n>-<yyyymmdd> from codex/local-upgrade-rehearsal at <commit>. Build every item in V<n>, with tests. Keep D11 and the owner's standing rules.

Run all suites: node tests/sql/run.mjs; DENO_NO_PACKAGE_JSON=1 deno test --no-check --allow-read --allow-env supabase/functions; npx vitest run; npx tsc --noEmit -p .; npx vite build. Restore src/routeTree.gen.ts afterwards.

Stop at STOP V<n> with the evidence the plan lists. No production change, no deployment, no GitHub push. If ROOT's .git is read-only for you, commit in an isolated checkout and leave a git bundle and an evidence zip in C:\Users\ASUS\AppData\Local\Temp\centsibility-v<n>-<yyyymmdd>\.
```

## 7. Read-only verification recipes

None of these change anything.

**Database state.** Run one query through `mgmt-sql.mjs` in `analysis/private/deploy-g-20261108/`. It takes a path to a `.sql` file and never prints the token.

```sql
select
  (select count(*) from supabase_migrations.schema_migrations) as versions,
  (select max(version) from supabase_migrations.schema_migrations) as latest,
  (select count(*) from information_schema.columns
     where table_schema = 'public' and column_name like 'child_privacy_consent%') as consent_cols,
  (select count(*) from cron.job where active) as active_cron,
  (select count(*) from public.scheduled_hibahs
     where is_active and next_run_at < now() - interval '20 minutes') as overdue_hibah,
  (select count(*) from cron.job_run_details d join cron.job j using (jobid)
     where j.jobname = 'execute-due-hibahs' and d.start_time > now() - interval '24 hours'
       and d.status <> 'succeeded') as hibah_failures_24h;
```

| | versions | latest | consent_cols | active_cron | overdue_hibah | hibah_failures_24h |
|---|---|---|---|---|---|---|
| 14 November | 48 | `20261113000000` | 0 | 3 | 0 | 0 |
| Expected after release O | 49 | `20261114000000` | 2 | 3 | 0 | 0 |

**Other checks:**

- **Functions:** `GET https://api.supabase.com/v1/projects/uoghvqciodboxhfopuip/functions`, with the token from `C:\Users\ASUS\.supabase-centsibility\access-token` as Bearer. Read the slug, version, `verify_jwt` and status.
- **Frontend:**
  - Fetch https://centsibility.vercel.app/ and read the `/assets/index-*.js` entry.
  - Crawl the chunks for strings, as in section 7 of the 9 November handoff.
- **The revoked grant,** after release O: `select has_function_privilege('authenticated', 'public.increment_quiz_total_correct()', 'execute')` returns false.
- **Logs:** use `logs-check.mjs`, which calls the ClickHouse endpoint. `logs.all` is gone (410).
- **Git:**
  - Run `git -C ROOT log --oneline --first-parent`.
  - Record commits stand alone.
  - There is no upstream, so `git rev-parse @{u}` fails.

## 8. Git and paths

- **ROOT** is `C:\Users\ASUS\Documents\Projects\gilbertglob\FYP\4 - Copy\Centsibility`, on the live line `codex/local-upgrade-rehearsal`.
  - Its tip is this handoff's commit, on top of `859e5b6`.
  - It has no upstream, and nothing was pushed.
  - GitHub `origin/mobile-refactor` is an unrelated, cleaned history. The `cent-clean` worktree holds it.
- **The V1 branch,** `feat/final-check-v1-20261114`, is at `fb4735a`, three commits on top of `859e5b6`.
- **My worktree** is `.claude/worktrees/app-design-wisteria-refresh-0ede06`, on branch `orchestrator/kid-pin-20261108`, at the same tip as live.
- **Untracked in ROOT; leave them alone:**
  - `WhatsApp Unknown 2026-10-19 at 18.21.49/`. Never commit or publish it.
  - `analysis/handoff/`, `analysis/__pycache__/`, `deno.lock` and `docs/`.
- **The hook blocks Edit and Write on ROOT paths.**
  - Commit in your worktree, then run `git -C ROOT merge --ff-only <your branch>`.
  - If ROOT has moved on, for example after a release merge, first run `git merge --ff-only codex/local-upgrade-rehearsal` in your worktree.
- **A new session's worktree starts from `origin/mobile-refactor`,** not the live line. Run `git reset --hard codex/local-upgrade-rehearsal` in it first (memory `fresh-worktree-wrong-base.md`).

## 9. Gotchas

**Ports and the CLI:**

- **The owner's network sometimes blocks TCP 5432 and 6543.** A hang after "Initialising login role..." means the ports are blocked.
  - Use the HTTPS helpers in `analysis/private/deploy-g-20261108/`: `mgmt-sql.mjs`, `apply-migration.mjs` and `logs-check.mjs`. Their code is in DEPLOY-G section 5.
  - The network can change between sessions, so probe before you assume.
- **Supabase CLI:** source commands only through `sb.cmd`, and the copy only through `sbc.cmd`.
  - Never use `--include-all`, `--prune` or `--no-verify-jwt`.
  - Never deploy from ROOT.

**Vercel:**

- Source commands need `--global-config C:\Users\ASUS\.vercel-centsibility`. The default login belongs to the copy's team, `miffy-s-projects1`.
- Previews are protected, and promoting rebuilds production, so poll for up to 5 minutes.
- Never upload ROOT: `analysis/private/` holds about 2 GB of private Postgres data. Never include `.vercelignore`.

**Offline browser checks:**

- ROOT `.env` points at production.
- Use `analysis/private/responsive-20261110/dev-offline.mjs`, which runs on port 4381 with `VITE_SUPABASE_URL=http://127.0.0.1:9`.
  - It serves ROOT. To serve a worktree, copy it and change the directory.
  - Warm the server first, and do not use Playwright request interception.
  - Restore `src/routeTree.gen.ts` afterwards.
- The demo bypass keys are in memory `offline-dev-server.md`.

**Shell traps:**

- The Bash tool halves backslashes in heredocs and in `node -e`. Write scripts with the Write tool.
- Git Bash turns arguments that start with "/" into Windows paths. Drop the slash, or set `MSYS_NO_PATHCONV=1`.

**Penny's guide:** when navigation names change, regenerate the guide with `analysis/generate-penny-guide.mjs` and redeploy the functions. Release N learned this.

## 10. Hard rules, still in force

- Never push to GitHub, deploy, or change production without the owner's explicit approval for that specific action.
- Run the Supabase CLI only through `C:\Users\ASUS\.supabase-centsibility\sb.cmd`.
- Never deploy the frontend from ROOT.
- Never print or record access codes, PINs, tokens, keys or secret values.
- Never commit or publish the owner's screenshot folder `WhatsApp Unknown 2026-10-19 at 18.21.49/`. Put no child names or usernames in docs or records.
- No pig or piggy-bank imagery, and no "$" icons; the Tabung is a sprout. No "bank" claims.
- Ask in chat before any secret is written, such as the V4 VAPID key.
- **In the copy repo:**
  - no Claude co-author trailer;
  - fetch first;
  - never force-push;
  - push only with the owner's yes.
- Never write approval or "pre-authorized" wording into repo files.

## 11. Where to look

| What | Where |
|---|---|
| This plan | `analysis/FIX-PLAN-FINAL-CHECK-20261114.md`, plus its V1-branch section |
| Final check, ideas, viva guide | `analysis/FINAL-CHECK-20261113.md`, `analysis/IDEAS-20261113.md`, `analysis/VIVA-GUIDE.md` |
| Earlier master plan, sections 1 to 18 (17 is the copy sync recipe) | `analysis/FIX-PLAN-MOBILE-PREMIUM-20261031.md` |
| Release runbook and HTTPS helpers | `analysis/DEPLOY-G-BACKEND-J-FRONTEND.md` |
| Release records | `analysis/RELEASE-*.md` (the latest is `RELEASE-N-20261113.md`), `COPY-SYNC-20261113.md`, `MAINTENANCE-20261110.md` |
| Decisions under the owner's delegation | `BRIEF.md` |
| Previous handoff, releases G to N | `analysis/HANDOFF-ORCHESTRATOR-20261109.md` |
| Private evidence | `analysis/private/final-check-v1-20261114/`, `analysis/private/release-n-20261113/`, `analysis/private/final-check-20261113/` |
| Memory | `C:\Users\ASUS\.claude\projects\C--Users-ASUS-Documents-Projects-gilbertglob-FYP-4---Copy-Centsibility\memory\`. Start with `orchestrator-handoff-2026-11-09.md`, `supabase-db-port-block.md`, `vercel-release-process.md`, `offline-dev-server.md` and `centsibility-copy-puteriaura.md`. |
