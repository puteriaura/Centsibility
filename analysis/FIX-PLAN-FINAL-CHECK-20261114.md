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
  - The cheapest reward costs at most 600 points. Scale the others and keep their order.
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

### V5: wrap-up

- **`VIVA-GUIDE.md`:** update the file and line references and the answers that changed (fee removed, Hibah, funds, chores, push and privacy).
- **Follow-up table:** add one at the end of `FINAL-CHECK-20261113.md` mapping each FC ID to the commit and release that fixed it, or the reason it was not fixed.
- **Copy sync:** sync the second-account copy to the final live commit with the plan section 17 recipe, including every new migration and function.
