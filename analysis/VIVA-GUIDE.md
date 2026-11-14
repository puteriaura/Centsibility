# Centsibility viva guide

For the team, in plain English. Everything here was checked against live commit `276e77bc` on 13 to 14 November 2026. Line numbers refer to that commit; if the code has moved, search for the quoted text.

Read sections 1 to 4 until you can explain them without notes. Practise section 6 on a laptop. Section 7 has the questions to expect.

## 1. The architecture on one page

Centsibility is a web app in three parts.

1. **The app in the browser.** React pages, built with Vite and served as static files by Vercel. It draws screens and collects input. It is never trusted with money.
2. **Two server functions** (Supabase Edge Functions, written in TypeScript for Deno). They check who is calling, check the PIN, apply rate limits, and then call the database.
3. **The database** (Supabase Postgres). It holds every table, and it holds the SQL functions that move money. Each SQL function does its whole job in one transaction: change the balance, write the ledger row, write the notification. Either all of it happens or none of it does.

```
 Phone, tablet or laptop
 +----------------------------------------------+
 | React app (src/)  on Vercel                  |
 |  TanStack Router, Tailwind, design tokens    |
 +----------------------------------------------+
      |  A. reads a parent's own rows                |  B. every change, and
      |     (public key + Row Level Security)        |     everything a child does
      v                                              v
 +---------------------------+   service key   +-----------------------------+
 | Supabase Postgres         | <-------------- | Edge Functions (Deno)       |
 |  25 tables, all locked    |                 |  kid-finance    child token |
 |  50 SQL functions:        |                 |  parent-finance Google + PIN|
 |   money moves in one      |                 |  market-refresh cron token  |
 |   transaction             |                 +-----------------------------+
 |  pg_cron jobs:            |                        |               |
 |   Hibah every 15 minutes  |                        v               v
 |   share prices            |                  DeepSeek AI      Yahoo / Nasdaq
 +---------------------------+                  (Penny, cleaned  (share prices)
                                                 question only)
```

**The one sentence to remember:** the browser asks, the Edge Function checks, the database decides.

**Where things are**

| Part | Folder | Notes |
|---|---|---|
| Screens | `src/routes/` | One file per route: `kid.wallet.tsx` is `/kid/wallet` |
| Shared screen parts | `src/components/`, `src/features/` | `AppShell.tsx` is the frame: top bar, dock, side rail |
| Calls to the server | `src/lib/edge.ts` | One small function per action, all going through `invoke()` at line 978 |
| Design tokens | `src/styles.css` | Colours, spacing, motion curves. `src/responsive-shell.css` holds the tablet and desktop layout |
| Child server function | `supabase/functions/kid-finance/index.ts` | The `switch` at lines 216 to 263 lists every action |
| Parent server function | `supabase/functions/parent-finance/index.ts` | The `switch` at lines 70 to 129 |
| Shared server code | `supabase/functions/_shared/` | Sessions, rate limits, Penny's safety and cleaning, share prices |
| Database | `supabase/migrations/` | SQL files applied in name order. Each file changes the database once |
| Tests | `tests/sql/`, `tests/unit/`, `supabase/functions/**/*_test.ts` | See section 5 |

**Two kinds of user, two kinds of sign-in**

- A **parent** signs in with Google. Supabase gives the browser a signed token. The parent also sets a 6-digit PIN for the dashboard.
- A **child** has no email and no Supabase account. The child signs in with a username and a 6-digit PIN, and `kid-finance` gives back its own session token.

## 2. Feature map

For each feature: the screen file, the action name sent to the Edge Function, the SQL function that does the work, and the tests.

| Feature | Screen file | Edge Function and action | SQL function | Tests |
|---|---|---|---|---|
| Parent sign-in | `src/routes/login.tsx`, `src/providers/auth.tsx` | Supabase Auth (Google) | trigger `handle_new_user` | `tests/sql/profile-name.test.mjs`, `tests/unit/launch.test.tsx` |
| Parent PIN | `src/routes/parent.tsx` | parent-finance: `get-pin`, `set-pin`, `verify-pin`, `pin-status`, `clear-pin` | `parent_pin_begin_attempt`, `parent_pin_attempt_succeeded`, `parent_pin_session_create`, `parent_pin_session_valid` | `tests/sql/pin.test.mjs`, `pin-session.test.mjs`, `account-pin.test.mjs`; `parent-finance/pin_test.ts`; `tests/unit/parent-unlock.test.ts` |
| Child sign-in | `src/routes/kid-login.tsx` | kid-finance: `login`, `verify-access-code`, `set-initial-pin`, `logout`, `unlock` | `kid_session_create`, `kid_pin_result` | `tests/sql/kid-sessions.test.mjs`, `pin-cutover.test.mjs`, `username.test.mjs`; `kid-finance/unlock_test.ts`; `_shared/kid-session_test.ts` |
| Add, edit, delete a child; reset PIN | `src/routes/parent.index.tsx`, `src/features/parent/components/CrewMemberCard.tsx` | parent-finance: `create-kid`, `update-kid`, `delete-kid`, `reset-kid-pin` | `delete_kid`, trigger `enforce_child_cap` | `parent-finance/kid-limit_test.ts`, `ownership_test.ts`; `tests/sql/parent-atomic.test.mjs` |
| Parent sends money | `src/routes/parent.transfer.tsx`, `src/features/transfer/TransferFlow.tsx` | parent-finance: `transfer` | `parent_send_to_kid` | `tests/sql/family-transfers.test.mjs`, `family-notifications.test.mjs`; `tests/unit/transfer-validate.test.ts` |
| Parent adds or removes money | child card on `/parent` | parent-finance: `deposit` | `parent_move_money` | `tests/sql/parent-atomic.test.mjs`, `family-notifications.test.mjs` |
| Child sends money | `src/routes/kid.transfer.tsx`, `TransferFlow.tsx` | kid-finance: `transfer-recipients`, `transfer` | `kid_send_to_sibling`, `kid_send_to_parent`, `kid_transfer_out_today` | `tests/sql/family-transfers.test.mjs` |
| Child asks for money or cash | `src/routes/kid.wallet.tsx` | kid-finance: `request-approval` | `kid_request_withdrawal` (cash out); a direct insert for a deposit request | `tests/sql/approvals.test.mjs` |
| Parent approves or declines | `src/routes/parent.approvals.tsx` | parent-finance: `approve-request`, `resolve-reward` | `resolve_approval`, `resolve_reward` | `tests/sql/approvals.test.mjs`, `family-notifications.test.mjs` |
| Scheduled Hibah | `src/features/parent/components/ScheduleHibahSection.tsx` | parent-finance: `create-scheduled-hibah`, `deactivate-scheduled-hibah` | `execute_due_hibahs`, run by the cron job `execute-due-hibahs` every 15 minutes | `tests/sql/family-notifications.test.mjs` |
| Tabung | `src/routes/kid.goals.tsx` | kid-finance: `create-goal`, `update-goal`, `delete-goal`, `contribute-goal` | `kid_create_goal`, `kid_update_goal`, `kid_delete_goal`, `kid_contribute_goal` | `tests/sql/goals.test.mjs` |
| Sadaqah | `src/routes/kid.sadaqah.tsx` | kid-finance: `sadaqah` | `kid_give_sadaqah` | `tests/sql/sadaqah-feedback.test.mjs`, `kid-atomic.test.mjs` |
| Zakat calculator | `src/features/zakat/ZakatSection.tsx`, `src/lib/math.ts` | none: it runs in the browser | none | `tests/unit/zakat.test.ts` |
| Qard Hasan loan | `src/routes/kid.loans.tsx`, `src/lib/qard.ts` | kid-finance: `request-loan`, `loan-repay`; parent-finance: `approve-request` | `resolve_approval` (loan branch), `kid_repay_loan` | `tests/unit/qard.test.ts`, `loans.test.ts`; `tests/sql/approvals.test.mjs`, `ledger.test.mjs` |
| Loan and statement PDFs | `src/features/loans/utils/loan-pdf.ts`, `src/lib/statement-pdf.ts`, `src/lib/pdf.ts` | parent-finance: `get-statement` for the data | none | `tests/unit/loan-pdf.test.ts`, `statement-pdf.test.ts`; `parent-finance/statement_test.ts` |
| Practice card | `src/routes/kid.card.tsx`, `src/features/kid/PracticeCard.tsx` | kid-finance: `set-card-controls`; parent-finance: `set-kid-card-controls` | `kid_set_card_controls`, `parent_set_card_controls`, `kid_card_spent_today` | `tests/sql/card-controls.test.mjs`; `tests/unit/practice-card.test.tsx` |
| Practice funds | `src/routes/kid.invest.tsx` | kid-finance: `invest-options`, `invest-list`, `invest-open`, `invest-close` | `investment_fund_options`, `kid_investment_open`, `kid_investment_close`, `kid_investments_settle` | `tests/sql/investments.test.mjs`, `invest-settle.test.mjs`; `_shared/investments_test.ts` |
| Market Tracker | `src/routes/kid.invest.tsx` | kid-finance: `market-symbols`, `market-quotes`, `market-symbol`, `market-open`, `market-sell`; `market-refresh` on a schedule | `kid_market_open`, `kid_investment_close`, `market_held_refresh_candidates` | `tests/sql/market.test.mjs`, `market-held-refresh.test.mjs`; `_shared/market_test.ts`; `market-refresh/refresh_test.ts` |
| Quests and rewards | `src/routes/kid.missions.tsx`, `kid.quest.$questId.tsx`, `src/features/kid/RewardsPanel.tsx` | kid-finance: `quest-board`, `quest-start`, `quest-answer`, `request-reward`, `claim-coins` | `kid_quest_board`, `kid_quest_start`, `kid_quest_answer`, `kid_claim_coins` | `tests/sql/quests.test.mjs` |
| Penny | `src/features/penny/`, `src/routes/kid.chat.tsx`, `parent.penny.tsx` | `penny-chat` in both functions | `kid_consume_penny_quota`, `parent_consume_penny_quota` | `_shared/penny-ai_test.ts`, `penny-minimization_test.ts`, `penny-account_test.ts`; `tests/sql/penny-quota.test.mjs` |
| Notifications | `src/routes/kid.notifications.tsx`, Activity tab of `parent.approvals.tsx`, badges in `src/components/AppShell.tsx` | `mark-notifications-read` in both functions | inserts inside the money functions | `tests/sql/family-notifications.test.mjs` |
| Statements | `src/routes/parent.reports.tsx` | parent-finance: `get-statement` (`parent-finance/statement.ts`) | none: it reads the ledger | `parent-finance/statement_test.ts`; `tests/unit/parent-reports.test.ts`, `finance.test.ts` |
| Transactions and Insights | `src/routes/kid.history.tsx`, `kid.insights.tsx` | kid-finance: `get-history`, `get-state` | none | `tests/unit/history.test.ts`, `insight-period.test.ts` |
| Hide amounts and lock | `src/features/privacy/` | kid-finance: `unlock` | `kid_pin_result` | `tests/unit/privacy-reducer.test.ts`, `privacy-guard.test.ts` |
| Light, dark, reduce animations | `src/lib/theme.ts`, `src/styles.css` | none | none | `tests/unit/theme.test.ts` |

## 3. Two journeys, end to end

### 3.1 A child sends RM5.00 to a sibling

1. **Screen.** `/kid/transfer` is `src/routes/kid.transfer.tsx`. It shows `TransferFlow` (`src/features/transfer/TransferFlow.tsx`).
2. **Who can receive.** The flow calls `edgeKidTransferRecipients` (`src/lib/edge.ts:1685`). The server answers with the siblings, the parent, the balance and how much was sent today (`kid-finance/index.ts:1156`).
3. **Checks in the browser.** `validateTransferAmount` (`src/features/transfer/validate.ts:17`) shows messages such as "Minimum transfer is RM1.00". These are for comfort only. A child could switch them off with the browser's tools, so the server checks again.
4. **Review, then PIN.** The child taps Continue, then "Enter PIN to Confirm". On the sixth digit, `handlePinPress` (`TransferFlow.tsx:173`) calls `submitTransfer` (line 194). A guard stops a second submit while the first is running.
5. **The call.** `edgeKidTransfer` (`src/lib/edge.ts:1692`) sends `{ action: "transfer", code, pin, recipientKind, recipientId, amount, note }` to `kid-finance` through `invoke()` (`edge.ts:978`). `code` is the child's session token.
6. **The Edge Function checks the caller** (`kid-finance/index.ts:150`):
   - the token has the right shape (line 199);
   - at most 120 requests a minute for this token (line 204);
   - `resolveKidSession` hashes the token and finds it in `kid_sessions`, not revoked and not expired (`_shared/kid-session.ts:22`);
   - `handleTransfer` (line 1187) checks the PIN with bcrypt and records the attempt (`kid-finance/pin.ts:7`). Five wrong PINs lock the account for 15 minutes.
7. **The database moves the money.** `handleTransfer` calls the SQL function `kid_send_to_sibling` (`supabase/migrations/20261005100000_instant_sibling_transfers.sql`). In one transaction it:
   - refuses amounts under RM1.00 or with more than two decimals (line 27);
   - locks both children's rows, lowest id first, so two transfers cannot deadlock (lines 41 to 47);
   - checks they share a parent, the note is 40 characters or fewer, the balance is enough, and today's total stays within RM50.00 (lines 53 to 73);
   - subtracts from one balance and adds to the other (lines 76 to 83);
   - writes two ledger rows, `TRANSFER_OUT` and `TRANSFER_IN`;
   - writes a notification for each child and one for the parent.
8. **Back in the browser.** The flow shows the toast "RM5.00 sent to …!" and the "Transfer sent!" screen, then reloads the child's data.
9. **The other people.** The sibling's app asks the server for fresh data every 20 seconds (`src/hooks/use-kid-data.ts:118`), so the new balance and the message appear within that time. The parent's bell updates through a live database subscription (`src/components/AppShell.tsx:117`).

### 3.2 A child asks for RM15.00 and the parent approves

1. **Child.** Wallet, "Add money", keypad, reason, send. `edgeKidRequestApproval` (`src/lib/edge.ts:1567`) sends `action: "request-approval"`.
2. **Edge Function.** `handleRequestApproval` (`kid-finance/index.ts:767`) inserts a row in `approvals` with status `pending`, then `notifyParent` (line 288) inserts a row in `notifications` with the link `/parent/approvals`. No money moves yet.
3. **Parent sees it.** The bell and the "Needs you" list read the parent's own rows directly from the database. Row Level Security lets a parent read only their own family's rows.
4. **Parent approves.** The Approve button calls `edgeParentApproveRequest` (`src/lib/edge.ts:1154`), which sends `action: "approve-request"` to `parent-finance`.
5. **Edge Function checks the parent** (`parent-finance/index.ts:37`):
   - the Google sign-in token is real (`auth.getUser`, line 59);
   - rate limit (line 62);
   - the action is in `PIN_GATED_ACTIONS` (line 154), so a valid PIN session is required (`requirePinSession`, line 187). A PIN session lasts 30 minutes.
6. **Database.** `handleApproveRequest` (line 443) calls `resolve_approval` (`supabase/migrations/20261113000000_family_notifications.sql:73`). In one transaction it locks the request and the child's row, checks the parent owns the child and the request is still pending, adds RM15.00 to the balance, writes a `DEPOSIT` ledger row, marks the request approved, and writes the child's notification "Your deposit of RM15.00 was approved" (lines 219 to 223). A second click gets `already_resolved`.
7. **Child sees it.** At the next 20-second refresh the child gets a toast, the new balance and the notification.

## 4. The security model

**Why the browser never moves money.** Anything in a browser can be changed by its user. A curious teenager can open the developer tools, edit a limit or send their own request. So the browser holds no power: it cannot write to any table, and it cannot call any money function.

| Layer | What it does | Where |
|---|---|---|
| Row Level Security | All 25 tables are locked. A signed-in parent may only read rows of their own family. Nobody can insert, update or delete from the browser. A child has no database login at all | `supabase/migrations/20261019000000_lock_client_privileges.sql` |
| SQL functions | 49 of 50 functions can be run only by the server's key. Each money function locks the rows it changes and runs as one transaction | `supabase/migrations/` |
| Edge Functions | The only holders of the server key. They identify the caller, check the PIN, apply rate limits, validate input, then call a SQL function | `supabase/functions/` |
| Parent identity | Google sign-in token, checked on every call | `parent-finance/index.ts:53-61` |
| Parent PIN | 6 digits, stored only as a hash. Entering it gives a 30-minute PIN session, needed for 13 sensitive actions. Sending money asks for the PIN itself every time | `parent-finance/index.ts:154-217`, `:798-816` |
| Child session | After username and PIN, the server makes a random 64-character token. Only its SHA-256 hash is stored. It lasts 30 days if used and 90 days at most, and is revoked on sign-out or PIN reset | `_shared/kid-session.ts` |
| First-time code | 6 characters, valid 72 hours, usable once, to set the first PIN | `_shared/access-code.ts` |
| Lockout | 5 wrong PINs lock the account for 15 minutes, for child and parent | `supabase/migrations/20261008010000_account_pin_attempts.sql:20-21` |
| Rate limits | Sign-in: 30 an hour per network address and 20 an hour per username. Any user: 120 requests a minute. Penny: 10 a minute, 30 a day per user, 2,000 a day for everyone | `_shared/rate-limit.ts:45-66` |
| Switching views | Opening any child screen ends the parent unlock in that tab, so going back to the parent view always asks for the PIN | `src/routes/kid.tsx:13-16`, `src/lib/admin-bypass.ts` (`endParentUnlock`) |
| Hiding amounts | The eye hides amounts. The child view locks after 5 minutes idle or when the tab is hidden, and needs the PIN to show amounts again | `src/features/privacy/` |
| Penny | The question is cleaned on the server first: family names, emails, links, phone numbers, long numbers and addresses are removed, and it is cut to 280 characters. Risky questions get a fixed kind reply without calling the AI. Balance questions are answered by the server from the child's own rows. The AI's reply is checked before it is shown | `_shared/penny-minimization.ts:50`, `_shared/penny-safety.ts:19`, `:31` |

**Be honest about the limits if asked.** The Content Security Policy is sent in report-only mode, so it does not block anything yet. The child's session token is kept in the browser's `localStorage`. There is no privacy notice yet. A few server inputs are not validated (see `analysis/FINAL-CHECK-20261113.md`, FC-12 and FC-13). Saying this plainly, with the fix, is a stronger answer than claiming the app is perfect.

## 5. Running the app and the tests on a laptop

You need Node 20 or newer and npm. Deno 2 is needed only for the Edge Function tests.

**The app**

```bash
npm install
```

Create a file named `.env.local` in the project folder with the two public values of **your team's copy** of the project (ask the project owner for them; never use the source project for practice):

```
VITE_SUPABASE_URL=https://<your-copy>.supabase.co
VITE_SUPABASE_ANON_KEY=<the public anon key>
```

```bash
npm run dev
```

Open http://localhost:3000. The development build shows two extra buttons on the sign-in pages, "Dev Mode: Bypass Parent Auth" and "Dev Mode: Demo Kid Bypass". They open the app with made-up data and need no account. They do not exist in the production build.

**The tests**

```bash
node tests/sql/run.mjs
```

Builds the whole database in memory from the migration files and runs 149 checks on the SQL functions. No Docker is needed.

```bash
DENO_NO_PACKAGE_JSON=1 deno test --no-check --allow-read --allow-env supabase/functions
```

115 tests of the Edge Function helpers: sessions, rate limits, Penny's cleaning and safety, statements, share prices.

```bash
npx vitest run
```

215 tests of the browser code: formatting, labels, validation, PDFs, privacy.

```bash
npx tsc --noEmit -p .
```

Type check. It prints nothing when all is well.

```bash
npx vite build
```

The production build. A warning about a chunk larger than 500 kB is expected.

**Three rules when changing code**

1. **Never edit an old migration file.** The database has already run it. Add a new file with a later date in its name and use `create or replace function`.
2. **A rule that matters lives on the server.** A check in the browser is a hint for the user. Change the server first, then the hint.
3. **Run the tests before you say it works.** Which test covers what is in section 2.

## 6. Fifteen "change this code" questions

For each: where, the smallest edit, and how to prove it worked.

### 1. Change the child's daily send limit from RM50 to RM30

- **The real rule (database).** Add a new migration, for example `supabase/migrations/20261201000000_send_limit.sql`. Copy the whole `kid_send_to_sibling` function from `20261005100000_instant_sibling_transfers.sql` and change line 16, `c_kid_daily CONSTANT numeric := 50.00;`, to `30.00`. Do the same for `kid_send_to_parent`, copied from `20260930120000_family_transfers.sql` (its constant is at line 176).
- **The two hints.** `supabase/functions/kid-finance/index.ts:1182` (`dailyLimit: 50`) and `src/features/transfer/TransferFlow.tsx:134` (`const dailyLimit = 50.0;`).
- **Check.** `node tests/sql/run.mjs` (update the amounts in `tests/sql/family-transfers.test.mjs`). In the app, type 31 on Send: "Amount exceeds daily transfer limit".
- **Say why three places.** The database enforces. The other two only show the number.

### 2. Change the default Hibah amount or how often it is paid

- **Where.** `src/features/parent/components/ScheduleHibahSection.tsx:35-36`: `amount: "10"` and `frequency: "weekly"`.
- **Edit.** Change `"10"` to `"20"`, or `"weekly"` to `"monthly"`.
- **Check.** On `/parent`, open a child card, tap Hibah: the form starts with the new values. The day of payment is the start date the parent picks; the database job pays whatever is due every 15 minutes.

### 3. Rename a label

- **Where.** Page titles: `src/lib/navigation.ts:66-88`. The More tiles: `src/routes/kid.more.tsx:29-50`. The dock: `src/lib/navigation.ts:20-51`.
- **Edit.** For example change `["/kid/history", "Transactions"]` at `navigation.ts:77` and the tile label at `kid.more.tsx:35`.
- **Check.** `npx vitest run tests/unit/navigation.test.ts` (it asserts titles, so update it), then look at the screen. If the label is one Penny mentions, run `node analysis/generate-penny-guide.mjs` so her guide matches.

### 4. Add a field to a form: a nickname when adding a child

- **Screen.** `src/routes/parent.index.tsx`: add a state value beside the others used by `createKid` (line 88), add an `<Input label="Nickname (optional)" …>` after the username field (the fields are at lines 405 to 441), and pass it in the call at line 100.
- **Call.** `src/lib/edge.ts:1112`: add `comfort_name?: string` to the parameters of `edgeParentCreateKid`.
- **Server.** `supabase/functions/parent-finance/index.ts:240`, `handleCreateKid`: read the value, refuse it if it is longer than 30 characters, and add it to `insertData` (line 282).
- **Database.** Nothing to do: the column `kids.comfort_name` already exists with a length rule.
- **Check.** Add a child in the development app, then send that child money: the nickname is the name shown.

### 5. Change a colour token

- **Where.** `src/styles.css:96`: `--sun: #DDC518;` is the mustard of every main button.
- **Edit.** Change the hex. Keep the text on it readable: `--on-sun` must stay at least 4.5:1 against the new colour.
- **Check.** Reload any screen; the Send button changes everywhere at once. That is the point of tokens: one value, used by name.

### 6. Change a Penny reply

- **Her greeting.** `src/features/penny/PennyProvider.tsx:73` (child) and `:67` (parent).
- **Her safety replies.** `supabase/functions/_shared/penny-safety.ts:12-18`, the function `reply`. Each has an English and a Malay version.
- **Check.** `DENO_NO_PACKAGE_JSON=1 deno test --no-check --allow-read --allow-env supabase/functions` (some tests compare the text). A server reply changes on the live site only after the function is deployed again.

### 7. Add a new notification: tell the parent when a child starts a Tabung

- **Database.** New migration. Copy `kid_create_goal` from `supabase/migrations/20260929030000_lock_direct_writes_and_goal_actions.sql` and, after the goal is inserted, add:

  ```sql
  insert into public.notifications (parent_id, kid_id, kind, message, link)
  select k.parent_id, k.id, 'GOAL', k.name || ' started a Tabung: ' || p_name, '/parent'
  from public.kids k where k.id = p_kid_id;
  ```

- **Icon.** The child's list picks an icon from the kind in `src/routes/kid.notifications.tsx:38-46`. The parent's Activity list shows whatever is in the table.
- **Test.** Add a case to `tests/sql/family-notifications.test.mjs`, in the same shape as the others.
- **Check.** `node tests/sql/run.mjs`.

### 8. Change the statement PDF footer

- **Where.** `src/lib/statement-pdf.ts:178`: the text "Made with Centsibility · Practice money for families, not a bank account · Generated …".
- **Check.** `npx vitest run tests/unit/statement-pdf.test.ts`, then Statements, Save PDF.

### 9. Change the PIN length message

- **Messages.** `src/routes/kid-login.tsx:98` ("Your secret PIN must be exactly 6 numbers"), `src/routes/parent.settings.tsx:177`, `supabase/functions/kid-finance/index.ts:306` and `:357`, `supabase/functions/kid-finance/pin.ts:13`.
- **If they ask for the length itself.** Explain that the message is the easy part. The length is also in the patterns `/^\d{6}$/` (`kid-finance/index.ts:305`, `:356`; `kid-finance/pin.ts:4`) and in the keypad, which submits on the sixth digit (`src/features/transfer/TransferFlow.tsx`, `handlePinPress`). Existing PINs are stored only as hashes, so every user would need a new PIN.

### 10. Hide a menu item

- **Where.** `src/routes/kid.more.tsx:29-50`. Delete one line, for example the Zakat tile at line 34.
- **Say this too.** Hiding the tile does not remove the page: `/kid/zakat` still opens if typed. To remove it fully, delete the route file as well.
- **Check.** Open More.

### 11. Change the largest loan from RM500 to RM300

- **Where.** `src/lib/qard.ts:29` (`QARD_MAX_LOAN = 500`) for the screen, and `supabase/functions/kid-finance/index.ts:806-807` for the server.
- **Check.** `npx vitest run tests/unit/qard.test.ts`. On Loans, the form says "Max RM300.00".

### 12. Change how many questions Penny answers a day

- **Where.** `supabase/functions/_shared/penny-ai.ts:15`: `DEFAULT_PENNY_DAILY_LIMIT = 30`. The setting `PENNY_DAILY_LIMIT` on the server overrides it (`kid-finance/index.ts:1049`).
- **Check.** `tests/sql/penny-quota.test.mjs` shows the counter refusing the next question.

### 13. Change the daily welcome

- **Where.** `src/components/DailyWelcome.tsx:37-38` for the words ("Day N!", "Let's save!", "Your streak is on fire."), and line 25 for how long it stays (`4000` milliseconds).
- **Check.** In the browser's storage, delete the key that starts with `centsibility.welcome.`, then reload Home.

### 14. Change the wrong-PIN lock: 5 tries, 15 minutes

- **Where.** The SQL function `kid_pin_result` in `supabase/migrations/20261008010000_account_pin_attempts.sql`, lines 20 to 21: `least(5, …)` and `interval '15 minutes'`.
- **Edit.** New migration with `create or replace function`, changed numbers.
- **Check.** `node tests/sql/run.mjs` (see `tests/sql/account-pin.test.mjs`).

### 15. Change the points for Sadaqah: 2 for each ringgit

- **Where.** The SQL function `kid_give_sadaqah`, line `v_coins_awarded := floor(p_amount * 2)::int;`. The newest copy is in `supabase/migrations/20260930110000_kid_notifications_and_sadaqah_cause.sql:83`.
- **Edit.** New migration; change the `2`.
- **Check.** `tests/sql/sadaqah-feedback.test.mjs` and `family-notifications.test.mjs` expect "+20 points" for RM10.00, so update them and run `node tests/sql/run.mjs`.

## 7. The ten hardest questions, with answers

**1. Why does the browser not update balances directly? Supabase lets you write to tables from the browser.**

Because a browser belongs to its user. If the app could write to `kids.balance`, any child with the developer tools could give themselves money. So every table is locked for writing, and the only way to change money is a SQL function that only the server's key can run. The browser can ask; it cannot decide.

**2. How do you know a transfer cannot lose money or pay twice?**

One SQL function does the whole transfer as a single transaction: lock both rows, check the balance and the limit, subtract, add, write both ledger rows and the notifications. If any step fails, all of it is undone. Rows are locked in a fixed order, so two transfers at the same moment wait for each other instead of deadlocking. In the browser, the PIN step refuses a second submit while the first is running, and money actions are never retried automatically. Approvals are safe to click twice: the second click gets "Already resolved".

**3. Is the app really Shariah-compliant?**

It is built on Shariah principles, and it is not certified. What it applies: loans carry no interest and no late fee; giving and Zakat are part of the child's routine; share practice uses a screened list. What still needs work, and we found it ourselves: the kindness loan takes a RM1.00 admin fee, which should be zero; the practice funds on the live database only grow, which is not how lawful investment works; the nisab in the Zakat calculator is a fixed number that must be updated yearly; and Sadaqah in the app is a pledge until a parent passes it on. A qualified adviser should review the wording before any public launch.

**4. How do you protect children's data under the PDPA?**

By collecting little and exposing less. A child has no email and no password, only a username and PIN. Nothing is sent to an analytics or advertising service: the public pages contact no other company. A parent can read only their own family's rows. Penny's AI provider receives only the cleaned question, never names or balances. Deleting a child removes their transactions, goals, notifications and sessions. What is missing is the paperwork: a privacy notice in both languages, a record of the parent's consent, data export and deletion of a whole account. Those are the first items in our future work.

**5. Why a web app and not a native app?**

One codebase works on every phone, tablet and laptop, and a family can use it from a link with nothing to install. It can still be added to the Home Screen. Releases go out in minutes without an app store review, which suited a final-year project. The costs are real: no push messages on iPhone unless the app is installed, no offline mode yet, and animation limits on older browsers.

**6. A 6-digit PIN has only a million combinations. Is that enough?**

Not alone, so it is never alone. Guesses are limited three ways: five wrong tries lock the account for 15 minutes, a username accepts 20 sign-in attempts an hour, and a network address 30. At five tries per quarter hour, trying half the combinations would take about three years of constant attack on one account. The PIN is stored only as a bcrypt hash, so a database leak would not reveal it. After sign-in the PIN is not sent again; a random session token is used, and sending money asks for the PIN once more.

**7. What stops Penny from saying something harmful to a child?**

Four layers. First, a filter on the question: attempts to change her rules, requests for PINs, harmful topics and investment tips get a fixed, kind reply and never reach the AI; signs of distress get a reply that points to a trusted adult. Second, the question is cleaned of names, numbers and addresses and cut to 280 characters. Third, the AI is instructed to stay on money learning and app help, in short sentences for the child's age group. Fourth, the answer is checked before it is shown, and replaced if it gives buy or sell advice or invents a screen. Usage is capped per child and overall. The limits: the filters are word patterns, so unusual phrasing can pass the first layer, and a name the family never registered can pass the cleaner. That is why the screen says Penny can make mistakes.

**8. What happens if two things happen at the same moment?**

The database handles it, not the app. Each money function takes a row lock (`FOR UPDATE`) on the child before reading the balance, so a second request waits for the first to finish and then sees the new balance. The Hibah job uses `FOR UPDATE SKIP LOCKED`, so two runs never pay the same schedule. Investments carry a request id from the browser, so a repeated request returns the first result instead of opening a second fund.

**9. How did you test it, and what is not tested?**

Five suites: 149 database tests that rebuild the schema in memory and call the real SQL functions, 115 tests of the Edge Function helpers, 215 tests of browser logic, a type check and a production build. Before each release the orchestrator re-ran them and checked the live site read-only. What is not automated: no browser test clicks through the app in the suite, the Edge Function handlers are tested by their helpers and not as whole requests, and real AI answers are checked by hand. One weakness we found in the final check: the database tests apply two migration files that the live database never received, so eight tests describe a fund engine production does not run. The fix is to test on exactly the migrations production has.

**10. Where would it break first if a thousand families used it?**

Three places. Each open tab asks the server for fresh data every 20 seconds, and each request runs about a dozen queries; that should move to live updates or slow down when nothing is pending. The first load is one large script of about 206 kB compressed, which makes slow phones wait; it should be split. And the project depends on single services: one database project, one AI provider, unlicensed public share prices, and backups taken by hand. The money logic itself would hold, because it is in the database and locks correctly.

**If you do not know an answer,** say what you would check and where: "I would look at the SQL function for that action; the feature map tells me which one." That shows you understand the structure, which is what the examiner is testing.
