# Orchestrator handoff, 16 November 2026

This is for the next Opus who takes over as orchestrator of Centsibility. It replaces `HANDOFF-ORCHESTRATOR-20261114.md` as the place to start.

**Read this first, then the older handoff's sections 2, 7, 8, 9 and 10.** They hold:

- the owner/worker loop;
- the read-only verification recipes;
- git and paths;
- gotchas;
- the hard rules.

All of those still apply.

## 1. Where things stand

- **The final-check fix plan is shipped.** Releases O, P, Q, R and S and the V5 wrap-up are all live, and I verified them myself.
  - The plan is `analysis/FIX-PLAN-FINAL-CHECK-20261114.md`. Its last two sections are "Final verification and release S" and "S1 review".
- **The owner's phone check failed:** no push alert arrived.
- **The owner then sent eight more requests,** listed in section 3. None of them is released yet.
  - One is fixed and verified on a branch: double-tap zoom.
  - The other six are open.

## 2. Production and copy, checked read-only on 16 November

**Source,** Supabase `uoghvqciodboxhfopuip` and Vercel `faizzzz/centsibility`:

- **Frontend:** release S, `dpl_7MVV5eHfXXEKyCkCDhrPeySGiCSF`, entry `/assets/index-DvIJWIqs.js`.
  - Rollback is release R, `dpl_4BUKLAD19wpdid7aMWExadro2TQR`.
- **Functions:** kid-finance 31, parent-finance 28, market-refresh 3.
- **Database:**
  - 51 migrations, the last `20261116000000`. The two deferred migrations are absent.
  - 3 cron jobs, with 0 failures in 24 hours and 0 overdue Hibah.
- **Security:**
  - The CSP is enforced, and all 13 checked routes return 200, with a real 404 for unknown pages.
  - The VAPID public key is in the bundle.
  - **`push_subscriptions` has 0 rows.**

**Copy,** Supabase `fkpxrlbumxbmmcahzura`, repo `puteriaura/Centsibility` and https://centsibility-two.vercel.app:

- functions 16, 17 and 4;
- repo `main` at `bded3a1`;
- site entry `/assets/index-DI19Xii8.js`;
- 51 migrations.
- **Push is off on the copy.** Its VAPID public key was never saved, so turning push on needs a new key pair and the owner's yes.

**Git:**

- ROOT's live branch `codex/local-upgrade-rehearsal` has this handoff's commit on top of `358de560`. It has no upstream, and nothing was pushed.
- **The double-tap fix sits on `fix/double-tap-zoom-20261116`,** commit `b5e8273e`, on top of `358de560`. It is not merged and not released.
- My worktree is `.claude/worktrees/app-design-wisteria-refresh-0ede06`, on `orchestrator/kid-pin-20261108`.
- **One-command read-only check:** run `node analysis/private/orchestrator-checks/check.mjs source|copy` from that worktree. It is gitignored, so read it by absolute path from your own worktree.
  - It checks the database, the functions, the routes, the CSP and the bundle strings.
  - It never prints secrets.
  - It reads `prod-state.sql` from the same folder.

## 3. Open requests from the owner, 15 and 16 November

Treat them as one batch, T. Its build branch starts from `fix/double-tap-zoom-20261116`.

**1. Double-tap zooms the page on iPhone. Fixed on the branch, not released.**
- `src/styles.css`, base layer: `touch-action: manipulation` on `html` and on every control.
- The landing page's duplicate rule is removed.
- Pinch zoom stays, because the viewport keeps `maximum-scale=5`.
- Checks: Vite build, Vitest 227, and computed `touch-action: manipulation` on html, buttons and links in the offline dev server.

**2. Push alerts never arrived on the owner's iPhone.**
- **Root fact:** production has 0 push subscriptions, so the phone never saved one. Sending is not the first suspect.
- **Debug the subscribe path:**
  - `src/components/PushNotificationCard.tsx`;
  - `src/lib/push.ts`;
  - the registration of `public/sw.js`;
  - `save-push-subscription` in parent-finance and kid-finance.
- **iOS rule:** Web Push works only when the app runs from the Home Screen, after "Add to Home Screen". The permission prompt must come from a tap.
- **Find out:**
  - what the card shows in Safari versus the Home Screen app;
  - whether `save-push-subscription` was ever called. Check this with `logs-check.mjs` for the last days.
- Ask the owner what message the card showed.
- **Do not send a test push** to the owner's phone without their yes in chat.

**3. Settings panels open far below the row.** The owner's screenshot shows "Sound & appearance" opening after "Sign out", where it can be missed.
- In `src/routes/parent.settings.tsx`, the rows (around line 328) toggle `panel`, but the panel content renders much further down (around lines 717 to 750).
- **Fix:** render each panel directly under its row, or open it as a sheet, and move focus into it. Check the child's settings on More for the same pattern.

**4. Each person needs their own theme.** The owner wants children to customise theirs and the parent to customise theirs.
- Today every key in `src/lib/theme.ts` (lines 31 to 35) is one value per device, shared by the parent and every child:
  - `centsibility.appearance`;
  - `centsibility.kid-theme`;
  - `centsibility.lang`;
  - `centsibility.reduce-animations`;
  - `centsibility.season-preview`.
- **My decision, under the owner's delegation; record it in `BRIEF.md`:**
  - Store the values per person on the device, as `<key>:parent` and `<key>:kid:<kidId>`.
  - Apply the active person's values when the view switches: kid to parent, and child to child.
  - Each person starts from the old shared value.
  - Syncing across devices is out of scope unless the owner asks.

**5. The custom theme is not applied everywhere.** The owner sees original colours on Missions.
- `src/routes/kid.missions.tsx` has hard-coded colours, for example `#DDC518` and `#262101`, and only one theme variable.
- **Fix:** sweep every child screen for hard-coded colours and use the theme tokens. Verify each child theme on every child route, in light and dark.

**6. A child finishes one quest but still cannot unlock a reward.**
- Production quests pay 300 to 500 points (24 quests, median 400), and the cheapest reward costs 600 (`supabase/functions/_shared/reward-catalogue.ts`).
- **Decision:**
  - The cheapest reward costs no more than the smallest quest payout, 300. Scale the rest and keep their order.
  - Update D7 in `BRIEF.md` and the plan.
- **Also prove in the SQL replay** that quest points are credited: `coins = coins + v_quest.points` in `20260930130000_age_quests.sql`. Then prove that the reward store unlocks at the new price.

**7. Penny's sheet on iPhone.**
- **The blank-screen bug:** typing in the sheet turns the screen blank white above the keyboard, so the sheet scrolls out of view.
- **Layout bugs in the same sheet:**
  - "Open full chat ↗" wraps onto two lines;
  - "Privacy notice" touches the left edge.
- **Files:**
  - `src/features/penny/PennyDrawer.tsx` (the header around line 66);
  - `src/lib/viewport.ts`, which already reads `visualViewport`.
- **Fix:** keep the input and the latest message visible above the keyboard, for example by sizing the sheet to `visualViewport`. If that cannot work, open the full chat on focus on phones. Test with the 375 px emulation, and ask the owner to test on the iPhone.

**8. Brain-rot humour for the child's Penny.** The owner asked for meme humour like "9 + 10 = 21", followed by "just kidding".
- **My decision:**
  - Add a small fixed set of kid-safe meme jokes to the child's Penny only, never the parent's.
  - Use them on a "tell me a joke" request, or now and then in a greeting.
  - Every wrong-on-purpose line is followed at once by "Just kidding!" and the right answer (9 + 10 = 19).
  - **Never** joke about:
    - balances, amounts or requests;
    - Islamic content (D9);
    - anything a child could act on.
  - Under 10 years old, use the simplest jokes.
- **Where:**
  - the fixed replies in `supabase/functions/_shared/penny-intents.ts`;
  - the child's prompt in `supabase/functions/_shared/penny-ai.ts`.
- This needs a kid-finance deploy. Regenerate Penny's guide only if navigation names change.

**9. Read-aloud voice. On hold.**
- The owner added a Fish Audio key as `FISH_AUDIO_API` in ROOT `.env.local`, which is gitignored. The aim is to replace the "old man" read-aloud voice.
- Then the owner said "nvm". Do nothing until they raise it again.
- **If it comes back:**
  - Call Fish Audio only from an Edge Function, with the key as a Supabase secret, which needs the owner's yes.
  - Never use a `VITE_` variable, which would ship the key in the bundle.
  - Never print or commit the key.
  - Add the TTS host to the CSP only if audio is fetched from it directly.

**Small leftovers from S1, fine to fold into T:**
- The child's Missions screen shows each chore status twice: `src/routes/kid.missions.tsx` around line 248.
- The "Chore declined" toast wording is unchanged.
- FC-58's per-username cap is a known limit; leave it.

## 4. How to finish

1. **Hand batch T to a builder session.** The owner likes a Sonnet 5.5 session at medium effort ("fork session"). A fork cannot change models, so start a fresh session with a full brief.
   - The brief: items 2 to 8 on top of `fix/double-tap-zoom-20261116`, with tests and evidence in light and dark at 320, 375 and 1280 px, then STOP.
   - **Rules for the session:**
     - no production change;
     - commit only on its own branch;
     - the offline dev server only.
   - The S1 brief in the session `local_6eb98dc1-b1e7-4490-b6e4-26c390fc8522` is a good template, and that session has done releases before.
2. **Verify it yourself.**
   - Re-run the suites in a temporary detached worktree.
   - **Measure in the offline dev server** with `getBoundingClientRect`, waiting at least 1.5 s for animations. Do not trust evidence screenshots for layout: the worker's follow-up table once overclaimed fixes.
3. **Release T** follows release S's procedure:
   - **Functions:** kid-finance for Penny's humour and any push fix; parent-finance only if it changes.
   - **Frontend:** from the selected folder. `.env.production` keeps `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` and `VITE_VAPID_PUBLIC_KEY`.
   - **No migration,** unless a server-side store for themes is chosen, which it should not be.
   - **Record and merge:** write `analysis/RELEASE-T-<date>.md` and merge `--no-ff`. No push of this repo.
   - **Copy sync:**
     - overlay only the changed files, because the copy files are CRLF (memory `release-tool-quirks-windows.md`);
     - deploy the changed functions with `sbc.cmd`;
     - push the copy's `main`. That needs the owner's yes, with no co-author trailer and no force.
   - The owner's go-ahead goes in the prompt they paste, never in a repo file.
4. **Ask the owner to redo the phone check:**
   1. Add the app to the Home Screen and open it from there.
   2. As parent, turn on alerts in Settings.
   3. As the child, send a request. The parent should get a push.
   4. As the child, turn on alerts in Notifications.
   5. As parent, approve. The child should get a push.

## 5. The owner's style now

- **Chat:** caveman (full) with the ADHD style.
- "Explain nothing, just final output."
- **Replying to a worker report:** give a short verdict and then the next prompt in one fenced block (memory `prompt-only-handoffs.md`).
- **Mid-turn messages:** the owner sends requests while you work. Add them to the batch rather than dropping the current step.
- Docs, commits and memory stay in normal prose.
