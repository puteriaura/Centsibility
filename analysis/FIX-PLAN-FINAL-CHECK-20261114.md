# Fix plan after the final check, 14 November 2026

The owner pasted the final check's summary and asked: "Give prompt to fix and apply all these". The summary covered:

- the 7 P1 findings;
- the top 5 blind spots;
- the top 10 ideas.

This plan covers all of them, plus the P2 and P3 findings and the quick wins.

**Inputs, all in `analysis/`:**

- `FINAL-CHECK-20261113.md`: findings FC-01 to FC-64, the owner's checklist and the fix order.
- `IDEAS-20261113.md`: ideas M, C, K, P, I, A and F, and the mockups in `private/final-check-20261113/mockups/`.
- `VIVA-GUIDE.md`, which phase V5 updates.

The evidence is in `analysis/private/final-check-20261113/`.

## 1. Decisions

The orchestrator made these under the owner's 30 October delegation. They are also recorded in `BRIEF.md`.

- **D1 (FC-01): practice funds stay as production runs them, and are described truthfully.**
  - The live fund engine never falls. The fall-and-rise migration `20261006100000` stays deferred, by the owner's decision of 25 October.
  - Remove every claim that a fund can lose money.
  - Present funds as a practice savings fund that grows slowly and never falls. Real funds can fall.
  - Point to Shares (the Market Tracker, with real prices that do fall) for the lesson on risk.
- **D2 (FC-02): Qard Hasan carries no fee.**
  - The admin fee becomes RM0.00 in SQL, in `src/lib/qard.ts` and in the form and PDF.
  - No new FEE rows are written. Past rows stay in the history.
- **D3 (FC-03): the Hibah percentage is removed.**
  - Remove the "Hibah preferences" percentage setting, its Edge Function action and the "Hibah 5%" line.
  - The scheduled Hibah (amount and frequency) is the only Hibah. Where "Hibah 5%" was, Wallet shows the next scheduled Hibah.
- **D4 (FC-07): the nisab is dated and sourced.**
  - Use the current figure published by Pusat Pungutan Zakat MAIWP (Wilayah Persekutuan). Keep the value, the date and the source URL in one file.
  - The screen says: "Nisab RMx (PPZ-MAIWP, <date>). Your state's figure may differ."
  - If the official figure cannot be found online, stop and ask the owner.
- **D5 (FC-14): missed Hibah periods.**
  - When a schedule is more than one period late, pay one period and skip the rest. Then move the next date into the future.
  - Notify the parent how many payments were skipped.
- **D6 (FC-23): Sadaqah is a practice pledge.**
  - The screens say it is practice money that reaches the cause only if the parent passes it on.
  - The parent's notification asks them to pass it on.
  - Giving no longer earns points per ringgit. A badge recognises the habit (phase V3).
  - The Hadith is credited with its collection and number.
- **D7 (FC-29): rewards are reachable.**
  - The cheapest reward costs at most 300 points, the smallest quest payout (changed from 600 in batch T). Scale the others and keep their order.
  - The server must not trust a reward price sent by the browser.
- **D8: ringgit amounts never count up or roll.** Points, days and percentages may.
- **D9: Islamic content has a source.**
  - Every Hadith, verse or lesson line needs an exact source: surah and ayah, or collection and number. Invent nothing.
  - Keep all such lines in one file, `src/content/lessons.ts`, so a qualified person can check them before the viva.
- **D10 (FC-28): push notifications need the owner's yes.** They require a new secret (a VAPID key pair), so phase V4 stops and asks before creating it.
- **D11: the owner's standing rules apply to everything.**
  - No pig or piggy-bank imagery (the Tabung is a sprout), no "$" icons, no "bank" claims.
  - Mobile-first, from 320 to 1920 px.
  - Reduced motion respected.
  - Sentence-case labels.

## 2. Phases

Each phase ends at a STOP for the orchestrator's check. Then it ships as a release, with the same procedure as release N:

- the DEPLOY-G helpers over HTTPS;
- a fresh native backup if port 5432 is open, and the function definitions saved before any SQL change;
- `--global-config C:\Users\ASUS\.vercel-centsibility` for Vercel;
- one record per release;
- a local `--no-ff` merge;
- no push of this repo.

### V1: trust and correctness (backend and frontend)

Branch `feat/final-check-v1-20261114`. Release O.

| Item | Fix |
|---|---|
| FC-01 | D1. Rewrite the fund copy on `/kid/invest` and the server labels to match; remove "You can lose some money" for funds. |
| FC-02 | D2. Migration plus `src/lib/qard.ts`, `kid.loans.tsx`, the loan PDF and the agreement box. |
| FC-03 | D3. `parent.settings.tsx`, `kid.wallet.tsx` and the parent-finance hibah-rate action. |
| FC-04 | Standard back arrow in the Practice card header. |
| FC-05, part 1 | A Privacy notice page in English and Bahasa Melayu. Link it from sign-in, Add child and Penny. Remove "Subject to our Terms of Use". At Add child, a consent checkbox records the date and version in the parent's account. Data export and account deletion follow in V4. |
| FC-06 | The SQL harness applies the same migrations production has. Leave out `20261006100000` and `20261009010000`, using the list the releases use. Tests that need those two move to an opt-in suite, or go. All tests pass on production's set. |
| FC-07 | D4. |
| FC-08 | Rename the last "transaction history" strings and regenerate Penny's guide. |
| FC-09, FC-10 | Mark parent notifications read only when Activity is shown. The Approvals badge counts waiting requests. The child's unread count is published from the shell. |
| FC-12, FC-13 | Check every amount on the server: positive, two decimals, bounded. Validate the Hibah frequency and start date, avatar text, child name and birth date, loan `dueDays`, signature size and the Sadaqah cause (from the known list). |
| FC-14 | D5. |
| FC-15, FC-16, FC-61 | Malaysia dates for the streak, the Overdue badge and the loan due date. Sadaqah minimum is RM1.00, as the screen says. |
| FC-23 | D6. |
| FC-24 | Plain wording in parent Insights that matches the data. A repayment is not "a transfer you made". |
| FC-29 | D7. |
| FC-56, FC-57, FC-59, FC-60 | Generic error replies; revoke the grant on `increment_quiz_total_correct`; check the global AI limit before spending the child's quota; age 6 to 17 on the server. |
| FC-64 | Penny's greeting and disclaimer say one consistent thing. |

- **SQL changes** go into one migration, `20261114000000_final_check_fixes.sql`. Each function is copied from its latest body, with only the needed changes.
- **Tests:** new SQL tests for each changed rule, Deno tests for the new input checks, and Vitest for the UI.
- **STOP V1 evidence:**
  - test logs;
  - replay output showing each of these: no Qard fee; -5, 0.001 and 999,999,999 refused; the Hibah catch-up rule; no Sadaqah points;
  - screenshots at 375 px of the fund copy, the loan form, the Wallet Hibah line, the card back arrow, the privacy notice, the Add child consent and the Zakat nisab line.

### V1 review and release O (orchestrator, 14 November)

The orchestrator imported `64f01fd` from the worker's bundle and checked it.

- **Suites:** SQL 145 of 145 on production's migration set, Deno 118, tsc clean, Vitest 217.
- **Migration:**
  - no Qard fee rows;
  - no Sadaqah points;
  - the Hibah catch-up rule;
  - Malaysia dates for repayment;
  - truthful fund labels from the server;
  - consent columns;
  - the grant revoked.
- **Islamic lines:** correctly sourced (Tirmidhi 2616; Qur'an 2:276, 7:31 and 6:152).
- **Server input checks:** sound.
- **Evidence screenshots:** match the plan, with the exceptions below.

**Fix before the release (V1.1):**

1. **Zakat nisab line.** On `/kid/sadaqah?tab=zakat` at 375 px, the sentence "Nisab RM33,996.00 (PPZ-MAIWP, 14 November 2026). Your state's figure may differ." breaks into three columns, because it sits in a flex row. Put it on its own line as plain inline text with the link inside.
2. **Fund copy must match the production engine** (D1).
   - The tier picker says "Low: moves up to 0.5% each update, Medium: up to 1%, High: up to 2%". Two strings in `kid.invest.tsx` (around line 101) say "Can move up to 1%/2% each update".
   - Those numbers come from the deferred engine. Production grows by up to 1%, 3% and 5% per update and never falls.
   - Take the text from the server's tier rates, or match them exactly, and say "grow", not "move".
   - The offline demo's fund ranges in `src/lib/edge.ts` (around line 437) still allow losses, so the demo shows a fund at "-0.90%". Make them non-negative.
3. **Migration re-run safety.** Use `ADD COLUMN IF NOT EXISTS` for the two consent columns.

**Release O** follows release N's procedure.

1. **Backend.**
   - Probe 5432. Take a fresh backup if it is open.
   - Save the current definitions of `execute_due_hibahs`, `resolve_approval`, `parent_move_money`, `kid_repay_loan`, `kid_give_sadaqah` and `investment_fund_options`.
   - Apply `20261114000000` with `apply-migration.mjs`: `--print` first.
   - Verify:
     - 49 versions;
     - the six bodies;
     - the consent columns;
     - the revoked grant;
     - cron jobs active and overdue Hibah 0.
   - Deploy kid-finance and parent-finance, with boot checks and `logs-check`.
   - **Rollback:**
     - the saved definitions through `mgmt-sql.mjs`, then delete the history row;
     - functions redeployed from `859e5b6`, whose `supabase/functions` matches what release N deployed;
     - the consent columns and the revoke can stay.
2. **Frontend:** J0 to J4 with `--global-config C:\Users\ASUS\.vercel-centsibility`.
   - **Preflight:** production serves N, `dpl_2ZGrcxg3UVt79hN9Sri3A9YHK1DK`, with entry `/assets/index-BuIFHbIm.js`.
   - **Selected folder:** the frontend now imports eight shared modules. The three new ones are `final-check-input`, `privacy-version` and `reward-catalogue`. Re-derive the list with `grep -rhoE "supabase/functions/_shared/[A-Za-z0-9_-]+" src` and include every one.
   - **Rollback:** promote N back.
   - **Production checks:** as before, plus:
     - `/privacy` returns 200;
     - the bundle contains "Practice savings grow slowly and never fall" and "Qard Hasan has no interest or fees";
     - the bundle no longer contains "You can lose some money".
3. **Record and merge.**
   - Write `analysis/RELEASE-O-<date>.md` and commit it alone.
   - Merge the branch into `codex/local-upgrade-rehearsal` with `git merge --no-ff`. No push.
   - If ROOT's `.git` is still read-only for you, commit in your isolated checkout and leave a git bundle. The orchestrator imports it and does the merge.
4. **Second-account copy:** not now. It syncs once, at V5.

### V2: accessibility, layout and polish (frontend, plus CSP)

Branch `feat/final-check-v2-<date>`. Release P.

- **Findings:**
  - FC-11, FC-17, FC-18, FC-19;
  - FC-20: move the shared sheet onto `vaul` so it can be dragged (idea M6);
  - FC-21: enforce the CSP after moving the theme script out of `index.html`, and drop Google Fonts from it;
  - FC-22: split the entry chunk and prerender the landing page (idea F1);
  - FC-25: finish `/launch`;
  - FC-31 to FC-55;
  - FC-58: a wrong-PIN lock that a sibling cannot use against another child;
  - FC-62: a real `robots.txt`, `sitemap.xml`, favicon, a 404 status and a link-preview image;
  - FC-63: the right project in `supabase/config.toml`.
- **Ideas folded in:** C3, C4, C5, C6, C8, M7, M10, M12 (backspace icon), M15, F4, F5, F7.
- **STOP V2 evidence:**
  - the responsive sweep again: 7 widths, dark, landscape and 200% text, with no horizontal scroll;
  - axe on every screen, with 0 critical or serious issues;
  - the keyboard walk;
  - landing LCP under 2.5 s on the throttled phone profile;
  - an enforced CSP with zero violations on every screen.

### V2 review and release P (orchestrator, 15 November)

The orchestrator checked `17c7df0f` in a detached worktree and audited `analysis/private/final-check-v2-20261115/`:

- **Suites:** `vite build` clean, `tsc --noEmit` zero errors, Vitest 45 files / 217 passed, Deno 119 passed (6 steps) / 0 failed, SQL 145 passed / 0 failed.
- **Landing LCP & layout:** `dist-check.json` measured landing LCP at `1316 ms` (`<img>`, under 2.5 s) and zero horizontal overflow across all five sweeps (`light`, `dark`, `land`, `warm`, `text200`).
- **CSP & 404:** `vercel.json` switches to enforced `Content-Security-Policy` with Google Fonts origins removed, `theme-init.js` externalized, `public/404.html` and explicit route rewrites added, `supabase/config.toml` updated to `uoghvqciodboxhfopuip`.

**Fix before the release (V2.1):**

1. **`checkKidLoginPin` locks valid logins (`supabase/functions/kid-finance/pin.ts`):** `hit(admin, "login-pin-lock", callerKey, 5, 900)` runs before checking the PIN and therefore increments on successful logins too, locking a legitimate child after 5 valid logins in 15 minutes. Read-check the active `login-pin-fail` row in `rate_limits` for the current 900s window before `bcrypt.compare` instead of hitting a pre-check counter; only call `hit(admin, "login-pin-fail", callerKey, 5, 900)` on wrong PINs, clear `"login-pin-fail"` for `callerKey` on a valid PIN, and add a regression test in `pin_test.ts` verifying 6+ consecutive valid logins never lock while 5 wrong PINs still lock only that caller.
2. **`Select month` focus ring (`src/routes/parent.reports.tsx:223`):** `a11y-v2.json` still flags `noRing: ["Select month"]` because only `focus-within:*` classes are present. Add explicit `focus:*` and `focus-visible:*` outline and border classes so direct focus checks pass with `noRing: []`.
3. **Aborted view transition on viewport resize (`src/router.tsx:14`):** `errors-text200.json` caught `InvalidStateError: Transition was aborted because of invalid state. Viewport size changed` on `/`. Handle `.ready`, `.finished`, and `.updateCallbackDone` rejections on `activeViewTransition()`.
4. **Sweep a11y & touch targets:**
   - `/kid` (`src/routes/kid.index.tsx`): add an `aria-label` on `<Link to="/kid/loans" className="list-row">` inside `<details className="home-alert">` so collapsed rows are not flagged as unnamed links, and avoid duplicate `<h1>Home</h1>` at desktop widths (`AppShell.tsx:446` + `kid.index.tsx:161`).
   - `/kid/goals` (`src/routes/kid.goals.tsx:281`): add `min-h-[44px]` to the "Investments are on the Investment page" link.
   - `/kid/sadaqah`: give the radio `<input>` in `src/routes/kid.sadaqah.tsx` `aria-label={c.name}` and card-sized transparent hit area (`absolute inset-0 w-full h-full opacity-0 cursor-pointer`) with `has-[:focus-visible]` focus ring on `<label>` instead of a `1x1` `sr-only` box. Check Zakat checkbox touch target if flagged without hurting layout.
5. **Link-preview image (`public/og-image.png`):** replace the unlabelled square icon on plain grey with a 1200x630 branded Centsibility preview card showing the app mark, "Centsibility", and "Pocket money that teaches." (no `$`, no pig, no "bank").
6. **Authenticated CSP coverage (`analysis/private/final-check-v2-20261115/dist-check.mjs`):** inject mock kid/parent session keys in `localStorage` and mock Supabase responses so `/kid/*` and `/parent/*` render authenticated views under enforced CSP across all 30 routes in `vercel.json` (including `/kid/zakat`, `/kid/rewards`, `/kid/quiz`, `/kid/quest/q1`) with 0 CSP violations and 0 console/page errors.

**Release P** ships V2 + V2.1:

1. **Backend:** `supabase/functions/_shared/penny-app-guide.ts` changed in V2 and is imported via `penny-ai.ts` / `penny-safety.ts` by both `kid-finance` and `parent-finance`. Export a clean snapshot via `git archive` (removing deferred migrations `20261006100000` and `20261009010000`), verify zero pending SQL migrations needed, and deploy both `kid-finance` and `parent-finance` with `C:\Users\ASUS\.supabase-centsibility\sb.cmd functions deploy <fn> --project-ref uoghvqciodboxhfopuip --use-api` (never `--no-verify-jwt`). Verify Edge Function boot (`kid-finance` 401 `session_invalid`, `parent-finance` OPTIONS 200) and `logs-check.mjs`. Rollback target: Release O commit `cfc4f8e8`.
2. **Frontend (J0 to J4):** selected upload folder under `analysis/private/release-p-20261115/vercel-upload` (no `.vercelignore`, `--global-config C:\Users\ASUS\.vercel-centsibility --scope faizzzz`, re-deriving shared modules from `src/`), verify preview before promoting to production. Rollback target: Release O `dpl_5HK47fjQFMrLQXQ7w9WpSPcdMpev`.
3. **Production checks:** enforced `Content-Security-Policy` header present, `/`, `/launch`, `/privacy`, `/robots.txt`, `/sitemap.xml`, `/favicon.ico`, `/og-image.png`, true HTTP 404 on unknown route, zero CSP violations, and V2 bundles live.
4. **Record and merge:** write `analysis/RELEASE-P-20261115.md` and commit it alone, then merge `feat/final-check-v2-20261115` into `codex/local-upgrade-rehearsal` with `--no-ff`. No push.

### V3: delight, the top 10 ideas

Branch `feat/final-check-v3-<date>`. Release Q. Use the mockups.

1. **Sprout stages** on the goal tile and the Tabung screen (M1, mockup 01).
2. **The send moment**, played only after the server confirms (M2, mockup 02).
3. **Penny reacts:** at least money in, goal reached and a decline (M3, mockup 03).
4. **Lesson cards** after Sadaqah, a Tabung top-up and a loan repayment (I1, FC-30). The lines come from `src/content/lessons.ts` (D9). The Sadaqah card also carries the pledge line.
5. **Streak and level:** streak week dots, level ring, points ticker and named levels (M4, M9, K3, mockup 05). Days are Malaysia days.
6. **Card colour:** six options the child can pick, each 7:1 or better (C1, mockup 04).
7. **Age layouts** for 6 to 9, 10 to 12 and 13 to 17, with words by age under 10 (C2, K11, mockup 04).
8. **Language:** read-aloud (K10), a tap-to-explain glossary in English and Bahasa Melayu (I5), and a Bahasa Melayu switch covering the child screens' labels and Penny's fixed replies (A1).
9. **Seasons:** a Ramadan night skin and a Raya packet (C11, I2, mockup 06), with a date table for 2026 and 2027 and its source. Points for giving stay off.
10. **Chores (K5):**
    - The parent sets a chore with an amount, the child marks it done, and the parent approves in one tap. The money arrives as a CHORE credit.
    - It needs a migration with a table, Row Level Security, SQL functions, notifications both ways, a ledger type known to `walletDeltaCents`, and tests.

**STOP V3 evidence:**

- a short clip or frame strip of each motion, plus reduced-motion stills;
- screenshots of each feature in light and dark at 375 and 1280 px;
- the three age layouts;
- the Bahasa Melayu switch;
- the chores SQL tests;
- all suites;
- the responsive sweep.

### V3 review and release Q (orchestrator, 15 November)

The orchestrator checked commit `ffebdba9` in a detached worktree and inspected the `STOP V3` captures in `analysis/private/final-check-v3-20261115/`.

- **Suites:** `vite build` clean (1725 modules), `tsc --noEmit` exit 0, Vitest 46 files / 223 passed, Deno 120 passed (6 steps) / 0 failed, SQL 149 passed / 0 failed (`chores.test.mjs` 4/4 passed).
- **Schema and copy:** `20261115000000_chores.sql` enforces RLS, `SECURITY DEFINER` RPCs, positive bounded amounts, `already_resolved` idempotency, both-way notifications, and strict `service_role` execute grants; Islamic lines sit in `src/content/lessons.ts` with verified sources; Ramadan and Syawal dates for 2026 and 2027 match JAKIM e-Solat with giving points off.

**Fix before the release (V3.1):**

1. **Goal completion trigger (`use-kid-data.ts`).** Read schema fields `saved` and `target` (with fallback) so Penny's `goal_reached` mood triggers on real server goal rows.
2. **Zero and NaN sprout guard (`SproutIllustration.tsx`, `kid.goals.tsx`, and verification mock).** Guard `!Number.isFinite(pct) || pct <= 0` in `getSproutStage` so `0 / 0` or missing targets never fall through to `Bloom`, and fix the Tabung mock shape (`name`, `saved`, `target`) so goal screenshots render real titles, amounts, and stages.
3. **Parent approvals chore queue and `CHORE` ledger mappers.** Wire pending `DONE` chores (one-tap approve and decline) into `src/routes/parent.approvals.tsx` alongside the notification link `/parent/approvals`, and register `CHORE` in `src/lib/labels.ts`, `supabase/functions/_shared/penny-ai.ts` (`typeLabel`, `categoryLabel`, and `isMoneyIn`), `TX_ICON_MAP`, and `kid.notifications.tsx` (plus unit tests).
4. **Glossary inline alignment and complete Bahasa Melayu copy.** Keep `Term.tsx` triggers inline without parenthetical gaps on `/kid/loans`, translate remaining child strings (`to spend`, `days`, `Ages ...`, and Sadaqah banner) cleanly in Bahasa Melayu, and re-run `node analysis/generate-penny-guide.mjs` if static labels change.
5. **Genuine motion strips and complete STOP V3 screenshots.** Re-capture `sprout-growth`, `send-moment` (through PIN `123456` into `SuccessState`), `penny-reacts`, `streak-level`, and `lesson-flip` without clipping, plus corrected `/kid/goals`, `/kid/loans`, BM open-glossary, and Ramadan/Raya captures.

**Release Q** follows Release O's migration and J0-J4 procedure:

1. **Backend (`uoghvqciodboxhfopuip`):** preflight check (`49` migrations), inspect `20261115000000_chores.sql` with `apply-migration.mjs --print`, apply over the Management API, verify `versions = 50` and strict `service_role` function grants, deploy `kid-finance` and `parent-finance` via `sb.cmd` (`--use-api`), and verify boot and `logs-check`. Rollback target: remove chore functions and table cleanly and redeploy functions from `be79b740`.
2. **Frontend (J0 to J4):** selected upload folder under `analysis/private/release-q-20261115/frontend` (`--global-config C:\Users\ASUS\.vercel-centsibility --scope faizzzz`, re-deriving shared `_shared` modules), verify preview before promoting. Rollback target: Release P `dpl_DqVnQ3khkZYeFr222ZiC4Xgvmmxo`.
3. **Production checks, record, and merge:** verify live routes, CSP headers, asset crawl, `0` console/page/CSP errors, commit `analysis/RELEASE-Q-20261115.md` alone on `feat/final-check-v3-20261115`, and merge `--no-ff` into `codex/local-upgrade-rehearsal`. No push.

### V4: privacy and reach

Branch `feat/final-check-v4-<date>`. Release R.

- **FC-05, part 2:**
  - a parent data export as a JSON file of the whole family;
  - account deletion: the parent deletes their account, children, data and sign-in, behind the PIN and a typed confirmation;
  - the retention rule added to the notice.
- **FC-28, P7: push notifications** for requests and approvals.
  - Build a service worker, a subscriptions table with Row Level Security, and a sender in the Edge Functions.
  - Stop for the owner's yes before creating the VAPID secret (D10).
  - Tell iPhone users the app must be on the Home Screen.
- **P1: weekly digest** as an in-app card.
- **F2: offline shell.** Cache the app shell only, never balances.
- **STOP V4:** tests, and proof that export and delete work on a test family in the offline database replay.

### V4 review and release R (orchestrator, 15 November)

V4 (`9f87eb2e`) and V4.1 (`7191ed5d`) on `feat/final-check-v4-20261115` were audited against the V4 checklist and independently verified in a detached worktree: `npm run build` (`10.68s`), `npx tsc --noEmit` (`0` errors), `npx vitest run` (`47` files, `226` tests passed), `deno test` (`122` passed, `0` failed), and `node tests/sql/run.mjs` (`152` passed, `0` failed, including `tests/sql/privacy-push.test.mjs` offline replay proof of family JSON export excluding secrets and full account deletion without touching other families).

V4.1 fixes applied and verified:

1. Mounted `PushNotificationCard` (`role="kid"`) inside `src/routes/kid.notifications.tsx` so children can subscribe to request/approval push alerts alongside parents.
2. Added client-side `!hasPin` guard in `src/routes/parent.settings.tsx` so family JSON export and account deletion prompt clearly for a 6-digit Dashboard PIN first.
3. Re-captured settled V4 screenshots under `analysis/private/final-check-v4-20261115/` (`privacy-notice.png`, `offline-banner.png`, `parent-settings-privacy-push.png`, `parent-insights-digest.png`, `kid-notifications-push.png`).

D10 gate reached cleanly before generating or setting any real VAPID secrets (`VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`, `VITE_VAPID_PUBLIC_KEY`).

**Release R** follows Release Q's migration and J0-J4 procedure after owner approval of D10 VAPID secrets:

1. **VAPID secret setup (D10):** after explicit owner yes in chat, generate a P-256 VAPID key pair in memory without printing the private key, set `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, and `VAPID_SUBJECT` on Supabase (`uoghvqciodboxhfopuip`) via `sb.cmd secrets set`, and pass public `VITE_VAPID_PUBLIC_KEY` in the Vercel production upload folder `.env.production`.
2. **Backend (`uoghvqciodboxhfopuip`):** preflight check (`50` migrations), inspect `20261116000000_privacy_and_push.sql` with `apply-migration.mjs --print`, apply over the Management API, verify `versions = 51`, `public.push_subscriptions` `relrowsecurity = true`, and strict `service_role`-only grants on `parent_export_family_data(uuid)` and `parent_delete_account_data(uuid)`. Export clean `HEAD` archive without deferred migrations and deploy `kid-finance` and `parent-finance` via `sb.cmd` (`--use-api`), then verify boot and `logs-check`.
3. **Frontend (J0 to J4):** selected upload folder under `analysis/private/release-r-20261115/frontend` (`--global-config C:\Users\ASUS\.vercel-centsibility --scope faizzzz`, including `public/sw.js` and dynamically derived `_shared` modules), verify preview before promoting. Rollback target: Release Q `dpl_B1PkboL2XA3gBfYZpHxmSr7F4ra6`.
4. **Production checks, record, and merge:** verify live routes, `/sw.js` (`no-cache`), enforced CSP with zero console/page/CSP errors, commit `analysis/RELEASE-R-20261115.md` alone on `feat/final-check-v4-20261115`, and merge `--no-ff` into `codex/local-upgrade-rehearsal`. No push. Never run account deletion against production.

### V5: wrap-up

- **`VIVA-GUIDE.md`:** update the file and line references and the answers that changed (fee removed, Hibah, funds, chores, push and privacy).
- **Follow-up table:** add one at the end of `FINAL-CHECK-20261113.md` mapping each FC ID to the commit and release that fixed it, or the reason it was not fixed.
- **Copy sync:** sync the second-account copy to the final live commit with the plan section 17 recipe, including every new migration and function.

### Final verification and release S (orchestrator, 15 November)

The owner reported that every phase was finished. I checked the live tip `12fa70a` and production myself.

**What holds:**

- **Suites on `12fa70a`:**
  - TypeScript clean;
  - Vitest 226 in 47 files;
  - SQL 152;
  - Deno 122;
  - Vite build clean.
- **Production,** read-only on 15 November:
  - **Database:**
    - 51 migrations, the last `20261116000000`. The two deferred migrations are absent.
    - 3 cron jobs active, 0 failed runs in 24 hours, 0 overdue Hibah.
    - Row Level Security is on for `chores` and `push_subscriptions`.
    - The delete, export and chore functions, and `increment_quiz_total_correct()`, are closed to `anon` and `authenticated`.
  - **Functions:** kid-finance 31, parent-finance 27, market-refresh 3.
  - **Frontend:** release R, `index-DIn8udq_.js`.
    - The CSP is enforced, without Google Fonts, and with `worker-src 'self' blob:`. The 5 security headers are present.
    - 13 routes return 200, and unknown pages return a real 404.
  - **Push keys:** the VAPID public key is in the bundle. The private key exists only as a Supabase secret, and no key is in git.
- **Code review:**
  - **Export and delete:**
    - Both take the parent from the JWT and are PIN-gated.
    - Deletion requires typing "DELETE". It removes avatars and the sign-in, and covers every family table: every foreign key cascades, and the two tables without one are cleared explicitly.
  - **Chores:** the SQL functions lock the row and are idempotent. The child's ID comes from the session.
  - **Web Push** follows RFC 8291 and 8292, and a failed push never fails the action that sent it.
  - **The service worker** handles same-origin GET requests only, skips API paths, and fetches pages network-first.
- **Copy:**
  - 51 migrations and the same grants as production.
  - Site `index-CTyVTqKh.js`, which references only the copy's database.
  - Repo `main` at `4662743`, with no co-author trailer.

**What does not hold:**

1. **FC-40 is not fixed.** On Tabung, Sadaqah, Zakat and Missions, the next element touches the top card (0 px at 375 px). `.deposit-hero { margin: 0 }` is in `src/reference-theme.css:66`, and V2 added no spacing.
2. **FC-41 is not fixed.** At 320 px on `/parent`, the shortcut labels "Approve", "Statements" and "Add child" are 1 to 4 px apart, and "Statements" and "Add child" visually merge. See `src/routes/parent.index.tsx:255`.
3. **FC-46 is partly fixed.**
   - The backspace icon, the success-screen button order and the Ask label are fixed.
   - The streak flame is still a mustard badge with a 3D edge that does nothing (`src/routes/kid.index.tsx:261`; `.home-streak-badge` in `src/reference-theme.css:164`).
4. **Export and account deletion need no PIN when the parent has none.**
   - `requirePinSession` (`supabase/functions/parent-finance/index.ts:211`) allows the call when no PIN row exists.
   - The V4.1 guard is client-side only. V4 required the PIN.
5. **The parent's chores list shows raw statuses twice:** "RM3.50 · OPEN" plus an "OPEN" badge, and "DONE" (`src/routes/parent.index.tsx:364` and `:390`). This breaks D11's sentence case.
6. **FC-58 is partly fixed.**
   - The per-device lock works.
   - The per-username cap (20 attempts an hour, `preAuthLimit` in `supabase/functions/_shared/rate-limit.ts`) still lets a sibling block a child for the rest of that hour.
   - Keep the cap, because it stops distributed guessing, and record it as a known limit.
7. **The FC follow-up table** claims FC-40, FC-41, FC-46 and FC-58 as fixed.
8. **`COPY-SYNC-20261115.md`** gives the copy's functions as 15, 15 and 3. They are 16, 16 and 4, all deployed at 22:32 UTC on 14 November.
9. **Push is off on the copy,** because `VITE_VAPID_PUBLIC_KEY` is not set on the copy's Vercel project.
10. **Notes, with no change needed:**
    - `20261116000000` is dated ahead, so any new migration must sort after it.
    - Production has 0 push subscriptions, so real delivery to a phone is untested. That is the owner's phone check below.
    - The V3 evidence screenshots were taken 550 ms after load and miss the Tabung ring animation. The rings do render.

**Fix batch S1.** Branch `fix/post-check-s1-<date>` from `12fa70a`.

1. **FC-40:** on the four screens, the element after the top card sits as far below it as other cards sit from each other (at least 12 px), at 375 and 1280 px.
2. **FC-41:** at 320 px, the four shortcut labels have at least 8 px between them and are not cut off. Check 320, 375 and 768 px.
3. **FC-46 flame:** make the streak tile a link to `/kid/more`, where the streak and level card lives, with an accessible name. If that does not fit, flatten the badge so it no longer looks like a button.
4. **PIN for export and delete:**
   - `export-family-data` and `delete-parent-account` return 403 "Set a 6-digit PIN first" when no PIN is configured.
   - Deno tests:
     - no PIN gives 403;
     - a PIN without a session gives 403;
     - a valid session passes the gate.
5. **Chore statuses:** show each status once, in sentence case:
   - "Waiting for <child>";
   - "Done, needs your OK";
   - "Paid";
   - "Not approved".

   Use the same words in Approvals.
6. **Records:**
   - Correct FC-40, FC-41 and FC-46 in the follow-up table to the S1 commit and release S.
   - Mark FC-58 "partly fixed" with the known limit.
   - Correct the function versions in `COPY-SYNC-20261115.md`.
7. **STOP S1 evidence:**
   - all suites;
   - screenshots in light and dark of:
     - the four top-card screens at 375 px;
     - `/parent` at 320 px;
     - the child home streak tile;
     - the parent's chores list.

**Release S** follows release R's procedure, with no migration: deploy parent-finance for the PIN gate, then the frontend.

**Copy sync of S:**

- Deploy parent-finance to the copy.
- Push the copy repo. A push deploys the copy site, so it needs the owner's yes.
- Optionally, set `VITE_VAPID_PUBLIC_KEY` on the copy's Vercel project and redeploy. This is a public value, but it is a change to the copy's settings, so it also needs the owner's yes.

**S1 review (orchestrator, 15 November).** A Sonnet session built S1 on `fix/post-check-s1-20261115`: `8a1fb517` is the code and tests, and `0b59cd51` is the records. I checked it myself on `0b59cd51`.

- **Suites:**
  - TypeScript clean;
  - Vitest 227 in 47 files;
  - SQL 152;
  - Deno 128, including the 6 PIN-gate tests;
  - Vite build clean.
- **Offline browser measurements:**
  - **Gap under the top card:** 24 px on Tabung, Sadaqah, Zakat and Missions at 375 and 1280 px. Loans gets 16 px and Invest 20 px. Nothing scrolls sideways.
  - **`/parent` shortcuts at 320 px:** the labels are 34, 16.5 and 13.9 px apart, each on one line.
  - **Streak tile:** a link to `/kid/more`.
  - **Parent chores:** they read "Waiting for <child>" and "Done, needs your OK", and no raw status remains.
- **Code:**
  - The PIN gate now lives in `pin-gate.ts`, with the same behaviour, plus 403 "Set a 6-digit PIN first" for export and delete when no PIN is set.
  - The `.deposit-hero` change only frees block margins. The full-bleed first-card rule still sets its own margins.
- **Small leftovers, not blocking:**
  - the child's Missions screen still shows each chore status twice;
  - the "Chore declined" toast wording is unchanged.
- **Push on the copy:** it stays off. Its VAPID public key was not saved, so turning push on would need a new key pair, which is a secret write and needs the owner's yes.

**Release S:**

- **Backend:** no migration. Deploy parent-finance only; kid-finance is unchanged.
- **Frontend:**
  - Ship it from `0b59cd51`, with all 8 shared modules.
  - `.env.production` must keep all three public values: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` and `VITE_VAPID_PUBLIC_KEY`.
- **Rollback:** promote R, `dpl_4BUKLAD19wpdid7aMWExadro2TQR`, and redeploy parent-finance from `12fa70a`.

**The owner's phone check after S (push):**

1. The parent adds the app to the iPhone Home Screen and turns on alerts in Settings.
2. The child sends a request. The parent should get a push.
3. The child turns on alerts in Notifications.
4. The parent approves. The child should get a push.

## Batch T (16 November 2026): owner requests after release S

Branch `feat/batch-t-20261116`, built on `fix/double-tap-zoom-20261116`. Nothing is released.

| # | Item | Main files |
|---|---|---|
| 1 | Double-tap zoom stopped (already on the base branch). | `src/styles.css` |
| 2 | Push: wait for the active worker before subscribing, explain Safari tab, blocked and unsupported states in the card, show the error that stopped it. Production has 0 subscriptions; the server save path is correct. | `src/lib/push.ts`, `src/components/PushNotificationCard.tsx`, `tests/unit/push.test.ts` |
| 3 | Settings panels open directly under their row and take focus (parent Settings, child More). | `src/components/settings-panel.tsx`, `src/routes/parent.settings.tsx`, `src/routes/kid.more.tsx` |
| 4 | Appearance, card theme, language, motion and season preview are stored per person on the device (`<key>:parent`, `<key>:kid:<kidId>`), seeded from the old shared value. | `src/lib/theme.ts`, `public/theme-init.js`, `src/routes/__root.tsx`, `tests/unit/theme-scope.test.ts` |
| 5 | Heroes on every child screen follow the card theme; no hard-coded colours remain in child routes; the Missions chore status shows once. | `src/reference-theme.css`, `src/styles.css`, `src/routes/kid.*.tsx` |
| 6 | D7 now: the cheapest reward costs 300 points (the smallest quest payout). Prices scale by one half, rounded to 5, order kept. The server still prices rewards itself. | `supabase/functions/_shared/reward-catalogue.ts`, `tests/sql/quests.test.mjs` |
| 7 | Penny's sheet follows the visible viewport, "Open full chat" stays on one line, "Privacy notice" is inset. | `src/features/penny/PennyDrawer.tsx`, `src/reference-theme.css` |
| 8 | Kid-only meme jokes, each followed at once by "Just kidding!" and the right answer. | `supabase/functions/_shared/penny-jokes.ts`, `kid-finance/index.ts`, `penny-ai.ts` |
| 9 | Kid More says "Transactions", not "History". Penny's guide regenerated. | `src/routes/kid.more.tsx`, `src/lib/i18n.ts`, `penny-app-guide.ts` |
| 10 | Kid home header keeps two Penny pictures: the app icon at the top and the walking Penny beside Speak. | `src/components/AppShell.tsx` |
| 11 | App icon is a rounded square with a thin ring and the coin centred (within 0.05 px at 36 px). | `public/icons/centsibility-app.svg` |
| 12 | The top-centre icon is a 48 px button that opens Penny. | `src/components/AppShell.tsx` |
| 13 | Penny remembers a chat for 24 hours, per person, cleared on sign-out. | `src/features/penny/storage.ts`, `src/lib/kid-session.ts`, `src/providers/auth.tsx` |
| 14 | The walking Penny shows an occasional speech bubble and wiggles when tapped. | `src/components/PennyBuddy.tsx` |
| 15 | Role-choice screen shows one icon, rounded and centred over the heading. | `src/routes/launch.tsx` |
| - | "Chore declined" toast reads "Chore not approved. No money was added." | `src/routes/parent.approvals.tsx`, `src/routes/parent.index.tsx` |

**Release impact:**

- **No migration.** Reward prices live in the shared catalogue file, not in the database.
- **Deploy kid-finance** (reward prices, joke replies, Penny prompt line). **parent-finance is unchanged.**
- **Frontend:** ship from the new commit. The frontend now imports a ninth shared module, `supabase/functions/_shared/penny-jokes.ts`, so the selected upload folder must include it next to the eight listed for release S. `reward-catalogue.ts` and `penny-app-guide.ts` changed too.
- The push card needs the iPhone Home Screen app. Whether alerts arrive also depends on the server VAPID secrets, which this batch does not touch.
