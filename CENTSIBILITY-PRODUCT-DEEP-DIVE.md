# Centsibility: Product Deep Dive for Grand Launch Video

**Inspection date:** 12 October 2026, Asia/Kuala_Lumpur.  
**Purpose:** Product discovery and technical verification for a 45–60 second cinematic launch film. This is a product report, not a script or storyboard. Application code was not modified.

## Evidence and interpretation

This report traces the React routes and components, client action wrappers, Supabase Edge Functions, database migrations, test files, release records, and existing visual assets. It does not infer functionality from the landing page alone. No production account was opened, no private database records were queried, and no live AI/provider request was made during this inspection.

Status terms:

- **Implemented:** A connected UI, server action, and persistence/business-rule path exist. This does not by itself certify the deployed service.
- **Implemented simulation:** A functioning educational model that changes application ledger data, without executing an external financial transaction.
- **Partial:** Some working pieces exist, but an important dependency or behavior is missing or unverified.
- **Illustrative:** Static promotional content or synthetic development responses.
- **Unverified live:** Source supports the behavior, but successful authenticated production use was not established here.
- **Planned/experimental:** Candidate functionality or assets that should not be treated as the current production contract.

**Fresh verification:** The existing Vitest suite passed **174 tests across 34 files** during this inspection. The normal sandbox run could not load its configuration; the same existing suite then ran successfully with the approved local execution permission. SQL, Edge Function, provider, browser, and production integration suites were not rerun. Their historical results are attributed to repository records below.

Paths in the report are repository-relative for portability. The source-map appendix provides clickable absolute links to the most important files. Repository root: `C:/Users/ASUS/Documents/gilbertglob/FYP/4 - Copy/Centsibility`.

## 1. Product identity

### What Centsibility is

Centsibility is a Malaysian family financial-learning web application. A parent manages children's accounts and records pocket money, reviews requests, and guides decisions. Children use their own view to request money, save toward a Tabung goal, practise borrowing and investing, give Sadaqah, complete financial-learning quests, and earn points toward family rewards.

The strongest accurate description is **a family bank for learning, managed by parents**. “Bank” is the product metaphor. The inspected implementation does not connect to a bank account, payment gateway, card network, charity payout service, or brokerage.

### Problem, audience, and philosophy

The product connects money lessons to decisions a child can actually make: saving for a bicycle, requesting a withdrawal, keeping a repayment promise, or sharing with a sibling. Parents can see those decisions and respond from a separate view. This makes financial education a shared family activity.

The public landing page targets **ages 6–17**. Learning is grouped into **6–9, 10–12, and 13–17**. Account creation accepts a broader 4–18 range when a birthday is supplied; that validation range is not evidence of a complete curriculum for every accepted age. Currency is **RM**, with Malaysian formatting and several Malaysia-time reporting rules. The interface is predominantly English; do not claim a fully localized multilingual product.

The observed philosophy is “learn by doing, with a parent beside you.” Saving, generosity, responsibility, and reflection receive as much emphasis as balances. Islamic financial ideas are part of the everyday vocabulary and workflows: Tabung, Qard, Hibah, Sadaqah, and Zakat.

### What makes it distinctive

The combination is distinctive: separate parent and child views, parent-mediated money requests, personal savings pots, signed family borrowing promises, giving, age-group quests, and family privileges earned through learning. Penny adds a recognizable character and educational help.

This is a positioning judgment based on the implemented combination, not a researched claim that competing apps lack these features. Avoid “the first,” “the only,” or “better than every financial literacy app.”

### Strongest selling points

1. A child can make decisions while a parent remains involved.
2. Savings goals make progress toward something meaningful visible.
3. Learning points connect to parent-approved family rewards.
4. Borrowing includes terms, a signature, and repayment rather than only a balance increase.
5. Giving and Islamic financial concepts are integrated into the family experience.

**What the viewer should understand within ten seconds:** “Parents run the family bank. Children learn to save, borrow, and give through their own money choices.” This is suggested positioning, grounded in the product.

**Sources:** `src/routes/login.tsx`, `src/routes/kid-login.tsx`, `src/routes/parent.index.tsx`, `src/routes/kid.index.tsx`, `src/features/landing/components/LandingTrustStrip.tsx`, `supabase/functions/parent-finance/index.ts`, `supabase/migrations/20260930130000_age_quests.sql`.

## 2. Parent and child banking model

### Opening the family bank

The public parent sign-in screen uses Google OAuth. It says new parents receive an account automatically. Supabase authentication supplies the parent's identity; the parent layout handles onboarding, a familiar display name, and a six-digit PIN. Successful live Google configuration/authentication was not tested here.

On `/parent`, the parent adds a child with a name, unique username, and birthday. The server associates that child with the parent and creates a default goal named **My first Tabung**, targeting RM100. The parent receives an access code for setup.

On `/kid-login`, a first-time child verifies the access code, chooses a six-digit PIN, and supplies a birthday if required. Returning children use username and PIN. The modern access-code flow is setup, not an unrestricted permanent code-only login. The server has legacy registration/creation-key actions, but the current public child login screen does not expose a general independent child registration flow.

### What is actually stored

There is no separately funded parent wallet in the inspected model. The family relationship is represented primarily by `kids.parent_id`, linking each child to the parent profile.

| Record | Product meaning |
|---|---|
| `profiles` | Parent identity/profile |
| `kids` | Child identity, spendable balance, points, learning progress, PIN/session and controls |
| `transactions` | Child ledger movements and investment adjustments |
| `approvals` | Deposit, withdrawal, and Qard decisions |
| `goals` | Named Tabung targets and amounts saved |
| `loans` | Principal, repayment, due date, signature, and status |
| `rewards` | Requested and resolved family privileges/items |
| `scheduled_hibahs` | Recurring gift amounts and due dates |
| `notifications`, `kid_notifications` | Parent and child activity notices |
| `quests`, `quest_questions`, `quest_attempts`, `quest_completions` | Curriculum, attempts, and earned progress |
| `investments`, `market_symbols`, `market_quotes`, `market_daily_closes` | Practice positions and market-price information |

Spendable balance, Tabung savings, and investment value are separate buckets. The displayed total adds them together when valuations are available. Outstanding loans appear separately and **are not deducted from that displayed total**. It should not be described as net worth. Missing market valuation can make the investment total and combined total unavailable rather than silently zero.

### Parent control versus child independence

| Parent can do | Child can do |
|---|---|
| Create/manage/delete owned child accounts | Sign in to the parent-created account |
| Record deposits or recalls/withdrawals | Request a deposit or cash withdrawal with a reason |
| Send pocket money directly | Transfer to a sibling or back to the parent with PIN confirmation |
| Approve/decline cash requests, loans, and rewards | Create/edit/delete Tabung goals and contribute available balance |
| Configure scheduled Hibah gifts | Complete quests and request family rewards using points |
| Set practice-card freeze/limits and parent management | Give Sadaqah within implemented balance and card controls |
| Reset a child's PIN through a new setup code | Request/sign a Qard loan and repay an active loan |
| Enable/disable Market Tracker | Practise investments subject to server restrictions |
| View histories, statements, and summaries | View own history, notifications, insights, and Penny |

Restrictions are action-specific. The practice-card controls do not globally freeze every savings, quest, transfer, or investment action. New sibling transfers do not require parent approval.

### How balances move

- **Parent deposit/send:** The parent credits the child's ledger. No parent bank account or funded app wallet is debited.
- **Parent recall:** The server debits the child's ledger, subject to sufficient balance.
- **Child deposit request:** Creates a pending request; approval adds the requested amount and records a deposit. Any physical cash exchange occurs outside the app.
- **Child withdrawal request:** Creates a pending request; approval debits the balance. There is no ATM payout or automatic external cash delivery.
- **Sibling transfer:** Debits one owned-family child and credits another in one database operation, with both ledger entries and notifications.
- **Child-to-parent transfer:** Debits the child and records the event; no parent wallet balance receives a corresponding credit.
- **Tabung contribution:** Moves spendable balance into the goal's saved amount. It does not create extra money.
- **Qard approval:** Creates a loan, credits principal less the flat RM1 administration fee, and records both principal and fee.
- **Loan repayment:** Debits spendable balance and updates the loan's repaid amount.
- **Sadaqah:** Debits the ledger, awards points, and records the named cause. It does not route funds to a charity.
- **Practice investment:** Allocates ledger balance to a simulated position; closing/settlement returns the computed payout to spendable balance.

Families may use these records to represent real pocket money held by a parent. That makes the ledger meaningful, but it does not make Centsibility a money custodian or payment service. Investment copy explicitly describes play money and practice.

### Approvals, safety, and synchronization

Parent actions verify authentication and child ownership. Sensitive parent actions use a server-validated PIN session. Child actions use an opaque session token; sensitive transfer operations additionally verify the child's PIN. PIN attempt/lockout logic and account status exist server-side.

Many balance operations are database functions with row locks, amount/balance checks, and atomic updates. Approval resolution rejects already-resolved requests. These are meaningful safeguards; they are not a certification that every workflow is secure or race-free in production.

Both `useParentData` and `useKidData` poll every **20 seconds** while visible, and refresh when the tab returns to visibility. Initiating actions commonly refresh their own screen immediately. The parent notification badge also has a Supabase change subscription. The principal balance synchronization mechanism is polling; do not promise that every second device updates instantly.

Privacy masking, a five-minute idle lock, and background locking are implemented. Hiding a balance is a display control, not equivalent to encrypting the stored balance.

### End-to-end journey A: deposit request and parent approval

**Illustrative starting state:** Child has RM50 spendable; no pending deposit.

1. Child opens `/kid/wallet`, selects Deposit, enters RM20 and a reason.
2. `edgeKidRequestApproval` calls `kid-finance` action `request-approval`.
3. An approval row and parent notification are created. The child balance remains RM50 while waiting.
4. Parent opens `/parent/approvals` and approves.
5. `parent-finance` calls `resolve_approval`; the database credits RM20, writes the ledger entry, and resolves the request atomically.
6. Parent refreshes; child refresh/poll shows RM70 and the resolved decision. The child hook displays an approval toast when a newly resolved request is observed after its initial load.

**Meaning:** The child initiates; the parent validates. The app records the agreement.

### End-to-end journey B: saving toward a bicycle

**Illustrative starting state:** RM70 spendable; bicycle goal RM200 target, RM170 saved.

1. Child opens `/kid/goals` and contributes RM20.
2. `contribute-goal` calls `kid_contribute_goal`.
3. The server checks ownership and available balance, debits RM20, credits the goal, and writes `GOAL_IN`.
4. Spendable becomes RM50; saved becomes RM190; progress becomes 95%. The combined wallet-plus-goal total is unchanged.
5. Parent's next refresh shows the changed savings allocation.

Contributions cap at the remaining target. Editing a target below the saved amount refunds excess; deleting a funded goal refunds its saved amount through server goal actions. Reaching the target does not purchase the bicycle automatically.

### End-to-end journey C: signed borrowing and repayment

**Illustrative starting state:** Child has RM50 and wants an RM30 family loan.

1. Child opens `/kid/loans`, enters a reason, amount, due period, and signature.
2. `request-loan` creates a pending Qard approval; allowed amount is RM10–RM500.
3. Parent reviews the request, signature, and fee explanation in `/parent/approvals`.
4. Approval creates the loan. The child receives RM29 after the RM1 fee; balance becomes RM79 and debt is RM30.
5. Child repays RM10 from `/kid/loans`: balance becomes RM69; outstanding principal becomes RM20.
6. Full repayment closes the debt and can affect the application's trust score. That score is an internal learning metric, not a credit bureau score.

The loan agreement can be exported as a PDF. A captured signature does not establish legal enforceability or religious certification.

### End-to-end journey D: sibling sharing

**Illustrative starting state:** Child A has RM50; sibling B has RM20; no outgoing transfers today.

1. A opens `/kid/transfer`, chooses B, enters RM5 and an optional short note, then confirms with PIN.
2. `kid_send_to_sibling` checks same family, no self-transfer, sufficient balance, two-decimal amount, minimum RM1, and the RM50 daily outgoing limit.
3. A becomes RM45; B becomes RM25. Sender and recipient ledger rows and notifications are created atomically; the parent is notified.
4. The initiating screen shows completion. B sees the change on refresh/poll.

**Important:** Older demo fixtures still contain a pending sibling-transfer request. That fixture reflects earlier behavior and must not be used to describe the current instant transfer path.

**Sources:** `src/lib/edge.ts`, `src/lib/finance.ts`, `src/lib/qard.ts`, `src/hooks/use-parent-data.ts`, `src/hooks/use-kid-data.ts`, `src/features/privacy/PrivacyContext.tsx`, both finance function `index.ts` files, and migrations `20260927110000_ledger_links_and_parent_atomic.sql`, `20260927120000_kid_atomic_and_card_controls.sql`, `20260929030000_lock_direct_writes_and_goal_actions.sql`, `20260929070000_qard_admin_fee_and_limits.sql`, `20261005100000_instant_sibling_transfers.sql`.

## 3. Complete meaningful feature inventory

Route/component paths below name the current navigation destination. A functional source path remains **unverified live** unless a later evidence section explicitly establishes otherwise.

| Feature | Parent or child | What it does | Implementation status | Route/component |
|---|---|---|---|---|
| Public product page | Both | Explains saving, borrowing, giving, and dual roles | Implemented page; displayed goal/phone data illustrative | `/`; `src/features/landing/components/*` |
| Google parent sign-in | Parent | Signs in/registers through Google | Implemented; successful live OAuth unverified | `/login`; `src/routes/login.tsx` |
| Parent onboarding/PIN | Parent | Familiar name and protected parent entry | Implemented | `/parent`; `src/routes/parent.tsx` |
| Child first-time setup | Child | Access code verification, six-digit PIN, name/birthday | Implemented | `/kid-login`; `src/routes/kid-login.tsx` |
| Child returning login | Child | Username plus PIN | Implemented | `/kid-login` |
| Family overview | Parent | Combined balances, children, activity and pending requests | Implemented | `/parent`; `src/routes/parent.index.tsx` |
| Child management | Parent | Add, search, edit identity/birthday, delete | Implemented | `/parent`; `CrewMemberCard.tsx`, `EditKidForm.tsx` |
| Child PIN reset | Parent | Generates a fresh setup code | Implemented | `/parent`; `CrewMemberCard.tsx` |
| Direct deposit/recall | Parent | Credits/debits child ledger | Implemented ledger action | `/parent`; `TransferFundsSection.tsx` |
| Parent pocket-money transfer | Parent | Recipient, amount, note, PIN, success flow | Implemented ledger action | `/parent/transfer`; `src/features/transfer/TransferFlow.tsx` |
| Deposit/withdrawal review | Parent | Approves or declines a child's reasoned request | Implemented | `/parent/approvals`; `src/routes/parent.approvals.tsx` |
| Loan review | Parent | Reviews terms/signature and grants/declines Qard | Implemented | `/parent/approvals` |
| Reward review | Parent | Grants/declines a points-funded family reward | Implemented; parent fulfils offline | `/parent/approvals` |
| Parent notifications | Parent | Read activity/requests and mark read | Implemented | `/parent/approvals`; `AppShell.tsx` badge |
| Recurring Hibah schedule | Parent | Create/deactivate fixed recurring gifts | Partial operational verification: scheduler not established | `/parent`; `ScheduleHibahSection.tsx` |
| Hibah rate setting | Parent | Persists a per-child percentage preference | Partial: no active general savings-rate payout proven | `/parent/settings`; `src/routes/parent.settings.tsx` |
| Practice-card parental controls | Parent | Freeze, limit, online flag and parent management | Implemented controls; scope limited to app rules | `/parent`; `CrewMemberCard.tsx` |
| Market Tracker permission | Parent | Enables/disables a child's market practice | Implemented | `/parent`; `CrewMemberCard.tsx`, server `market_tracker.ts` |
| Parent reports/statements | Parent | Child/month/type selection, totals, charts, ledger | Implemented; historical closing-balance limitation below | `/parent/reports`; `src/routes/parent.reports.tsx` |
| Statement printing/sharing | Parent | Print/save via browser; WhatsApp/email summary launch | Implemented browser handoff; no automatic send | `/parent/reports` |
| Parent spending insights | Parent | Family/child activity and spending summaries | Implemented, loaded-history scope | `/parent/insights`; `src/routes/parent.insights.tsx` |
| Parent Penny | Parent | Educational help and selected-child coaching | Implemented integration; live-model approval/testing unverified | `/parent/penny`; `src/features/penny/*` |
| Parent profile/settings | Parent | Familiar name, avatar, PIN, appearance, sound, logout | Implemented | `/parent/settings` |
| Child Home | Child | Balance/points carousel, shortcuts, updates, activity | Implemented | `/kid`; `src/routes/kid.index.tsx` |
| Wallet/request hub | Child | Balance breakdown, deposit/withdrawal request, activity | Implemented ledger requests | `/kid/wallet`; `src/routes/kid.wallet.tsx` |
| Family transfers | Child | PIN-confirmed sibling/parent transfer | Implemented ledger action; new siblings immediate | `/kid/transfer`; `TransferFlow.tsx` |
| Tabung savings | Child | Named/icon goals, contributions, editing and refunds | Implemented | `/kid/goals`; `src/routes/kid.goals.tsx` |
| Qard borrowing | Child | Reason, term, signature, request, debt tracking | Implemented family-ledger borrowing | `/kid/loans`; `src/routes/kid.loans.tsx` |
| Repayment/trust | Child | Pays debt and updates internal trust metric | Implemented | `/kid/loans`; `kid_repay_loan` |
| Loan PDF | Child | Exports agreement and signature | Implemented generated PDF | `/kid/loans`; `src/features/loans/utils/loan-pdf.ts` |
| Sadaqah | Child | Cause choice, ledger giving, points and notifications | Implemented simulation/record; no charity payout | `/kid/sadaqah`; `src/routes/kid.sadaqah.tsx` |
| Zakat estimate | Child | Asset/deduction form and simplified calculation | Implemented educational calculator, no payment | `/kid/sadaqah?tab=zakat`; `src/features/zakat/ZakatSection.tsx` |
| Age-group mission board | Child | Sequential unlocked/done quests | Implemented curriculum/server progress | `/kid/missions`; `src/routes/kid.missions.tsx` |
| Quest questions | Child | Multiple choice, explanation, pass/fail and points | Implemented | `/kid/quest/$questId`; `src/routes/kid.quest.$questId.tsx` |
| XP, levels, streaks | Child | Learning progress and daily return streak | Implemented; streak date uses UTC in state handler | Home/Missions; `StreakBadge.tsx` |
| Claimable points | Child | Collects accumulated unclaimed points | Implemented | `/kid`; `claim-coins` |
| Family reward wishlist | Child | Suggested or custom item/privilege and points cost | Implemented; fixed suggestions, manual fulfilment | `/kid/missions?tab=rewards`; `RewardsPanel.tsx` |
| Practice Funds | Child | Tier/frequency/term, preview/path, open/close | Implemented simulation; source/deployed engine divergence | `/kid/invest`; `src/routes/kid.invest.tsx` |
| Market Tracker catalogue | Child | Search symbols/names, source/date screening, quote states | Implemented; provider live response unverified | `/kid/invest`; `MarketPickerStatus.tsx`, `MarketCatalogueNotice.tsx` |
| Market practice positions | Child | Allocate play balance, price-linked valuation, sell | Implemented simulation; parent permission and age caps | `/kid/invest`; server `market.ts` and SQL tracker |
| Practice card | Child | Sample details, PIN reveal, freeze/limits/help | Implemented educational card; not a payment instrument | `/kid/card`; `src/features/kid/PracticeCard.tsx` |
| Child transaction history | Child | History, filtering and loaded/paged activity | Implemented | `/kid/history`; `src/routes/kid.history.tsx` |
| Child notifications | Child | Giving/transfers/other notices and read state | Implemented | `/kid/notifications` |
| Spending insights | Child | In/out, categories, selected month and receipts | Implemented summaries; category inference/history limits | `/kid/insights`; `src/lib/penny-insights.ts` |
| Daily Wrap | Child | Full-screen story slides with tap/hold/back and receipts | Implemented derived recap | `/kid/insights`; `src/lib/recap-backgrounds.ts` |
| Child Penny | Child | Education/navigation/selected-context guidance | Implemented integration + local replies/fallback; live unverified | `/kid/chat`, shared drawer; `src/features/penny/*` |
| Child profile/avatar | Child | Bio, birthday, avatar upload/crop | Implemented | Home profile dialog; `ImageUploadCrop.tsx` |
| Privacy lock/masking | Both | Hide money, idle/background lock, PIN unlock | Implemented UI/server-related gates | `src/features/privacy/*` |
| Light/dark/system | Both | Device preference and reduced animation | Implemented | `AppearanceSettings.tsx`, `src/lib/theme.ts` |
| Sound feedback | Both | Local action tones and mute preference | Implemented | `src/lib/sounds.ts` |
| Development demo mode | Both | Synthetic accounts and action responses | Illustrative development-only; not persistence proof | `src/lib/admin-bypass.ts`, `demo-data.ts`, `edge.ts` |

`CrewMemberCard.tsx`, `EditKidForm.tsx`, `TransferFundsSection.tsx`, and `ScheduleHibahSection.tsx` reside under `src/features/parent/components/`.

**Legacy route behavior:** `/kid/quiz` redirects to `/kid/missions`; `/kid/rewards` redirects to `/kid/missions?tab=rewards`; `/kid/zakat` redirects to `/kid/sadaqah?tab=zakat`. Do not storyboard them as three additional independent screens.

### Five strongest features to showcase

1. **Parent approves a child's money request:** Clearest expression of the family-bank relationship.
2. **Tabung progress toward a bicycle:** Concrete aspiration, visually clear progress, meaningful saving.
3. **Quest completion leading to a family reward:** Connects learning to shared experiences.
4. **Signed Qard request and repayment progress:** Teaches responsibility through an unusual, memorable interaction.
5. **Giving with Sadaqah:** Demonstrates values beyond accumulation; portray it as a family giving record.

Daily Wrap is an excellent supporting visual. Penny is a strong brand character, but live AI should not become the central promise before verification.

## 4. Actual UI and design system

### Colors and typography

The current application design uses one action blue, cool neutrals, and semantic colors. Earlier descriptions and screenshots may reflect older visual treatments.

| Role | Exact color |
|---|---|
| Primary action/balance blue | `#1F4FD1` |
| Pressed blue / blue text | `#173CA6` |
| Deep blue | `#122F80` |
| Pale blue | `#EEF3FE`, `#DCE5FB` |
| Light canvas / panel | `#F2F4F7` / `#FFFFFF` |
| Main ink / body | `#0E1726` / `#1D2939` |
| Secondary text | `#475467`, `#5B6575` |
| Borders | `#E4E7EC` |
| Positive | `#0E7A4E`, pale `#E6F4EC` |
| Error | `#C4302B`, pale `#FCEBEA` |
| Warning | `#A15C07`, pale `#FDF1DE` |
| Landing accent | `#EFBC56` |
| Dark canvas / panel / main ink | `#101824` / `#182231` / `#F4F7FC` |
| Dark action text | `#A9C2FF` |

Typography is **Red Hat Display** for headings and amounts, and **Red Hat Text** for ordinary interface text. `index.html` loads Display 600/700 and Text 400/500/600/700 from Google Fonts. Monetary figures use tabular numerals. The main app scale is approximately 32px amounts, 22px page headings, 18px section titles, and 16px body. The landing page uses larger responsive editorial headings.

No locally bundled font binaries were identified in the public/source asset inventory. A video renderer must have the correct fonts available and wait for them to load; fallback typography changes the product's appearance.

### Layout and interaction

The app has a compact mobile banking shell, top bar, fixed bottom dock, blue balance cards, white grouped rows, circular action shortcuts, pill controls, modals, sheets, and numeric keypads. Panels are mostly flat; elevation is reserved for overlays. The layout uses a four-pixel spacing grid, approximately 12px tiles, 16px panels, 20px hero cards, and 24px sheets.

Responsive code includes small-screen adaptations, safe-area insets, dynamic viewport/keyboard handling, and a larger-screen layout at 700px. Mobile web support is implemented. A manifest and touch icons exist; they do not establish native iOS/Android distribution, offline banking, or a service-worker-backed offline app.

Light, dark, and system appearance are supported. The public landing page deliberately sets a light palette, so a dark app preference need not turn that page dark.

### Motion, icons, and recognizable components

Most motion is CSS: ordinary transitions at **120ms/200ms**, `cubic-bezier(0.2, 0, 0, 1)`, mascot gestures, sheets, and feedback. Framer Motion is installed and used by `ShiningText.tsx` for Penny's loading shimmer. Recharts draws investment and insight charts. Daily Wrap advances about every five seconds and supports pausing, previous/next controls, close, and reduced-motion behavior.

`StreamingPennyReply.tsx` reveals a complete server-checked reply over time. This is presentation, **not network token streaming**.

The shared icon wrapper mainly maps Lucide icons and includes the Penny face; Phosphor is also installed and used in the avatar system. Use the actual wrapper/assets rather than mixing in unrelated promotional icons.

The recognizable components are `BalanceCard`, `SavingsPot`, `TransactionRow`, `MoneyKeypad`, `PrivacyUnlockSheet`, `SuccessState`, `PracticeCardHero`, the mission board, and `PennyMascot`.

Penny is a flat gold coin with a simple ink face and stick limbs, not a glossy three-dimensional token. Its vector package specifies gold `#E2C66B`, thickness `#CBA951`, limbs `#82602D`, plum shoes `#302046`, and face `#211D17`. Dark-background variants lighten limbs/shoes. The application icon uses the simplified face on plum; the landing wordmark uses a **c.** circle. These related marks are not interchangeable without a founder decision.

### Screens worth showing

- **Child Home:** Most recognizable expression of the blue balance, shortcut grid, and parent-linked updates.
- **Tabung:** The progress bar, goal icon, saved amount, and target make the story easy to understand.
- **Parent overview and Approvals:** Essential to show that the parent has an active role.
- **Missions/quest success:** Gives learning a visible outcome rather than a generic “education” claim.
- **Qard signature sheet:** A tactile moment with emotional meaning.
- **Daily Wrap:** Already has a full-screen, story-like presentation suitable for cinematic framing.
- **Sadaqah success:** A visually simple values moment when its ledger meaning is kept clear.

Existing landing, synthetic Home, and synthetic Daily Wrap screenshots were visually inspected. They establish the design language, not current deployed appearance. The inspected Home image contains masked amounts and an older pending-transfer fixture. Fresh sanitized captures should replace it for the final film.

**Sources:** `src/styles.css`, `src/features/landing/landing.css`, `index.html`, `src/components/AppShell.tsx`, `src/components/ui/app-icon.tsx`, `src/lib/theme.ts`, `src/components/PennyMascot.tsx`, `src/components/penny-mascot.css`, `src/routes/kid.insights.tsx`.

## 5. Five realistic product demonstration sequences

All amounts below are **proposed synthetic demonstration states**, not observed account data. Use a connected disposable test environment for synchronized before/after sequences; development mock responses alone do not prove persisted balance changes.

### Demo 1 — A parent's approval makes the child's savings possible

1. **Initial state:** RM50 spendable; no pending request.
2. **Action:** Child requests a RM20 deposit with “Saved my pocket money”; parent approves.
3. **System:** Pending approval first; then atomic credit and ledger entry.
4. **Visual change:** Waiting request becomes resolved; balance becomes RM70; activity row appears.
5. **Meaning:** Independence begins with a decision the parent can discuss and validate.
6. **Capture:** `/kid/wallet`, `/parent/approvals`, `/kid`; request keypad, approval card, balance and transaction row.
7. **Data:** Synthetic parent/child pair. Capture the pending state before approval and allow refresh/polling before the final shot.

### Demo 2 — The bicycle becomes achievable

1. **Initial state:** RM70 spendable; bicycle target RM200, RM170 saved.
2. **Action:** Child contributes RM20 to the goal.
3. **System:** RM20 moves from spendable to saved; `GOAL_IN` is recorded.
4. **Visual change:** Progress rises from 85% to 95%; saved amount becomes RM190; RM10 remains.
5. **Meaning:** Patience has a visible destination.
6. **Capture:** `/kid/goals`; goal card, contribution keypad, progress/confirmation. Optionally match-cut to the landing bicycle photograph.
7. **Data:** Synthetic goal and balance. Do not reuse the landing's static RM261/RM300 illustration as an app transaction result.

### Demo 3 — Learning earns a family experience

1. **Initial state:** A first available age-group quest and sufficient eventual points for a small custom reward.
2. **Action:** Child answers questions, passes, and requests a family movie choice or outing; parent grants it.
3. **System:** Answers are validated server-side. Passing requires at least 60%; first completion awards the quest's configured points and XP. Repeat passes are practice without another first-completion award. Reward approval resolves the request and handles points.
4. **Visual change:** Answer feedback, quest completion, points/progress, reward pending and approved status.
5. **Meaning:** Learning produces time or privileges shared with family.
6. **Capture:** `/kid/missions`, `/kid/quest/$questId`, `/kid/missions?tab=rewards`, `/parent/approvals`.
7. **Data:** Fresh synthetic quest progress. Set a realistic custom reward cost; suggested quick picks cost thousands of points, so one ordinary quest should not be depicted as funding every suggested reward.

### Demo 4 — A promise becomes a repayment

1. **Initial state:** RM50 spendable, no active loan.
2. **Action:** Child asks for RM30, signs; parent approves; child later repays RM10.
3. **System:** Creates approval and loan; credits RM29 net of the RM1 administration fee; repayment reduces debt and spendable balance.
4. **Visual change:** Signature stroke, pending/active loan, outstanding amount changing from RM30 to RM20, repayment progress.
5. **Meaning:** Borrowing is a promise with a plan, supported by a parent.
6. **Capture:** `/kid/loans`, `SignaturePad`, `/parent/approvals`, repayment keypad and loan card.
7. **Data:** Fictional name and deliberately synthetic signature. Keep the fee visible or omit payout figures entirely; do not imply RM30 net cash or fee-free borrowing.

### Demo 5 — Money can help someone else

1. **Initial state:** RM50 spendable, unfrozen controls, at least RM5 daily capacity.
2. **Action:** Child chooses Orphan Relief and records RM5 Sadaqah.
3. **System:** Balance becomes RM45; ledger records the cause; current rule awards `floor(amount × 2)`, therefore 10 points; parent and child notifications are written.
4. **Visual change:** Cause selection, confirmation, balance/points feedback and giving history.
5. **Meaning:** The child's money decisions include generosity.
6. **Capture:** `/kid/sadaqah`, success state, `/kid/history`, parent activity.
7. **Data:** Synthetic giving record. If showing actual charitable delivery, the founder must arrange and separately verify that offline action. The app alone does not prove a recipient received money or a meal/well was funded.

For motion graphics, preserve the real state transitions and amounts. A cinematic number animation can depict an observed ledger change; it must not invent a new capability, settlement speed, reward, or financial return.

## 6. Financial education and Shariah principles

This section describes implementation and product language. It does not issue a religious ruling or legal opinion. Current legal/regulatory or provider-policy advice would require separate authoritative research and qualified review.

| Principle | Educational value | Actual implemented rule | Boundary |
|---|---|---|---|
| Tabung | Save intentionally toward a goal | Separates spendable funds and saved goal balance | No separate external savings account |
| Qard al-Hasan | Borrow responsibly and repay principal | Parent-approved loan, due date, signature, repayment; flat RM1 administration fee | No implemented percentage loan interest; do not claim fee-free or certified Qard |
| Hibah | Voluntary parental gift | Fixed recurring gift schedules; per-child rate preference | Scheduler operation and a general percentage savings payout are not established |
| Sadaqah | Generosity and sharing | Debit, cause label, points, notifications | No charity payout integration |
| Zakat | Learn threshold and giving calculation | Static RM22,000 Nisab and 2.5% estimate from entered net assets | No current gold feed, payment, verified haul tracking, or comprehensive ruling |
| Market screening | Introduces business/financial screening | Curated metadata with source link and checked date | No continuously certified independent screening engine |
| Investments | Understand price changes, time, and risk | Random practice Funds and quote-linked practice Market positions | No purchase of securities or real investment advice |

### Zakat limitations worth preserving

The calculator is educational. Its wallet option sums spendable balance plus investment value; **it does not include Tabung savings in that automatic sum**. Missing market valuation blocks a wallet-inclusive estimate. Assets/deductions are locally entered form values; the app does not establish a full lunar-year eligibility history. Do not advertise an authoritative calculation of the user's actual obligation.

### Hibah implementation is narrower than the language may suggest

The parent can save a percentage preference, but the current inspected deposit and approval functions simply credit the entered amount. The recurring engine credits a fixed scheduled amount. No broad automatic “earn 5% on savings” promise is justified. Recurring scheduling is also separate from a verified deployed trigger: no scheduler registration was found in the inspected migrations.

The schedule execution action is handled before normal parent authentication in its function; gateway configuration and intended scheduler authentication need review. The SQL routine locks schedules and advances the next run, but processes one due occurrence per selected schedule per invocation. Do not assume full missed-period catch-up from one invocation.

### Investment source/deployment divergence

`20261006100000_fund_ups_and_downs.sql` introduces revised Fund behavior. Release records explicitly say that migration was **not applied** in the selected production upgrade. The earlier Fund engine floors values at principal and returns principal on early close; newer candidate engine/UI language includes revised protection/risk terms. Do not use candidate screenshots or prompts to declare that production now has the revised loss/protection behavior.

Market Tracker follows provider quote data but allocates **play/ledger money**. The implemented UI shows source/date screening metadata and open/closed/stale/unavailable states. It must not turn an unavailable price into a confident valuation. Source metadata is evidence for a dated inclusion claim; it is not independent proof of current universal Shariah compliance.

### Claims requiring independent confirmation

- Shariah certification, scholarly endorsement, or compliance with a named standard.
- Legal status as a bank, financial institution, investment platform, or licensed money service.
- Deposit protection, guaranteed returns, or externally protected capital.
- Legally enforceable digital loan contracts.
- Automatic charity delivery or audited charitable impact.
- Definitive Zakat obligations or real-time Nisab.
- Child-data compliance, provider no-training/retention guarantees, or universally safe AI.

These claims are **not established by the repository**. Their presence in copy would require founder documentation and appropriate specialist confirmation.

## 7. Product maturity and launch readiness

### What is credible today

The source contains a substantial working application, not merely a marketing prototype. Parent/child routes are connected to server actions and database business rules. The core ledger, approvals, goals, loans, transfers, learning, practice controls, reports, and notifications have meaningful implementation and test coverage.

It is reasonable to showcase these flows after a clean synthetic integrated demonstration succeeds. It is not reasonable to label the entire product “production-ready” from source inspection or a passing unit suite alone.

### Evidence by layer

| Layer | Evidence | Practical limit |
|---|---|---|
| Current local unit tests | Fresh 174/174 pass across 34 files | Does not exercise live database/provider/authentication |
| Database workflow tests | SQL suites exist for ledger, approvals, goals, investments, quests, transfers, PIN, card controls and quotas | Not rerun here; harness applies all local migrations, including candidate changes excluded from production |
| Server helper tests | Test files cover PIN, ownership, statements, market and Penny helpers | Not equivalent to deployed Deno requests |
| Local UI | Historical route-smoke and corrected-UI records report 22 route checks and synthetic renders | Mock responses establish rendering, not persisted writes |
| Backend release, 9 October | `RELEASE-20261009.md` records selected PIN/quarter/catalogue migrations and coordinated functions | Historical evidence, not a new audit of remote state |
| Market release, 9 October | `RELEASE-MARKET-20261009.md` records child function update, frontend promotion and public checks | Authenticated AMD quote/provider entitlement remained unverified |
| Login/theme release, 9 October | `RELEASE-LOGIN-THEME-20261009.md` records live public checks for 18 theme/viewport combinations | No successful account/PIN submission in those checks |
| AI | Historical offline allowlist/safety/helper checks | Live model behavior and real-child processing approval remain unverified |

Later release records supersede older `FINAL-READINESS.md`, `WRAPUP-STATUS.md`, and preflight statements that the entire release was blocked. Conversely, a later public deployment does not erase the explicitly remaining authenticated/provider verification gaps.

### Incomplete, experimental, and misleading presentation risks

1. **Recurring gifts:** Schedule creation and execution logic exist; a functioning deployed recurring trigger is unverified.
2. **Hibah percentage:** Stored preference exists; an active general savings-yield mechanism is not proven.
3. **Funds:** Candidate migration and production engine differ. Production reportedly retained legacy terms.
4. **Market quotes:** Provider-backed logic exists; successful authenticated current quotes were not verified in this review or the cited release record.
5. **Penny:** Server integration, deterministic/local answers, minimization, daily quotas, and offline fallback exist. Live safety/availability and owner approval for actual children's data remain open.
6. **Historical statements:** The statement endpoint returns the child's current balance for the selected transaction period. The report UI reconstructs running balances from that value. A past month's displayed end balance should not be represented as an independently reconciled historical closing balance.
7. **Insight completeness:** Main data hooks load up to 100 transactions, with other lists also capped. Insights can reflect the loaded subset rather than an exhaustive lifetime ledger. Categories are partly inferred from type/label, not imported merchant intelligence.
8. **Practice card:** Sample number/CVV/expiry are static. Freeze and daily-limit settings control certain in-app actions. The online flag persists but there is no real online payment rail for it to operate.
9. **Reward fulfilment:** Parent approval does not book a trip, order a toy, or deliver a privilege automatically. Some UI unlock conditions should not be advertised as universal backend restrictions.
10. **Development mocks:** Static/synthetic responses can show success without durable mutations. Fixtures can contain historical behavior, including pending sibling transfers and older score scales.
11. **Dependency assurance:** The October Market release notes outstanding package advisories, including an installed dependency not imported by app/function code. No fresh dependency-security audit was performed; do not advertise a clean security certification.
12. **Configuration:** Repository `supabase/config.toml` has a project identifier different from the target described in later release notes. Runtime/deployment alignment must be checked through the intended configuration, not inferred from that file alone.

### What users can do today, within the evidence

With correctly configured authentication and backend migrations/functions, the source supports opening a parent-managed child account, recording family money, approving cash requests, saving toward goals, borrowing/repaying, family transfers, learning quests/rewards, giving records, and viewing summaries. The repository records a deployed public frontend and backend updates. This inspection does not independently confirm each authenticated workflow is operating on the live service today.

### Do not put these in a public launch film

- Real user names, emails, birthdays, profile photos, balances, signatures, PINs, setup codes, or notifications.
- Bank/card-network or ATM imagery suggesting payments the product cannot execute.
- Charity impact claims inferred from a ledger debit.
- Revised Fund loss/protection behavior presented as deployed before verifying the engine.
- “Live” market prices over mocked/cached/unverified quotes.
- Synthetic parent/child synchronization presented as observed production persistence.
- AI replies implying religious rulings, investment advice, guaranteed privacy, or proven child safety.
- Old illustrative phone layouts presented as the current app screen.

## 8. Assets for video production

| Asset | Location | Faithful use |
|---|---|---|
| Editable app icon master | `public/icons/centsibility-app.svg` | Preserve simplified Penny face/plum field |
| Favicon/Penny face | `public/icons/penny-face.svg` | Small brand/helper mark |
| Raster app icons | `public/icons/app-180.png`, `app-192.png`, `app-512.png`, `app-1024.png` | Touch/icon mockups at appropriate resolution |
| App-integrated Penny poses | `src/assets/penny/*.svg` | Twelve states with current component/CSS |
| Penny motion package | `mascot/penny-animations/animated/`, `static/`, `manifest.json`, `README.md` | Scalable transparent 512×512 artwork; state durations and reduced-motion stills |
| Penny previews/packages | `mascot/penny-animations/previews/`, mascot ZIP packages | Review aids; inspect age/version before adopting |
| Additional generated mascot package | `mascot/penny-generated/`, `penny-generated-design-package.zip` | Candidate/reference; app imports current `src/assets/penny` artwork |
| Bicycle photograph | `public/images/bicycle-park.webp` | Current landing emotional image, 1774×887 declaration |
| Recap backgrounds | `public/recap/story-1.webp` through `story-6.webp` | Existing full-screen story illustrations |
| Landing screenshots | `screenshots/landing-*.png` | Reference only; some differ from current navigation/icon styling |
| Synthetic UI captures | `analysis/corrected-ui/`, `analysis/ui-polish/` | Framing/theme references; verify fixture/current-source accuracy |
| Fonts | Declared in `index.html` and `src/styles.css` | Red Hat Display/Text; obtain renderer-accessible authorized font files if needed |
| UI source | `src/components/banking/`, `src/features/*`, `src/routes/*` | Reproduce real components and states rather than inventing screens |

Penny's twelve integrated states are neutral, welcome, guide, happy, encouraging, attentive, proud, celebrate, reassuring, loading, saved, and unavailable. The animation package includes SVG/CSS animations and GIF previews; no checked native Rive/Lottie/MP4 integration should be assumed. App runtime animations pause when hidden/offscreen, and reduced motion is respected.

### Safe screen capture approach

1. Use an isolated local/test backend with **synthetic** parents and children. Do not run the project's general seed against production or reuse actual family records.
2. Use separate browser contexts for parent and child to preserve role/session separation. Keep credentials, setup codes, and PIN entry out of recorded frames.
3. Set consistent fictional names, amounts, goals, dates, and controls. Use a synthetic signature. Clear cached Penny conversations before recording.
4. For static composition previews, use the development demo mode with network isolation. Its helper attempts backend login, so merely choosing “demo” is not proof that it cannot reach a configured remote service. Capture it only after confirming isolation.
5. For balance/approval/sibling before-and-after demonstrations, use the connected synthetic backend and verify the final rows/visible states. Mock edge responses are insufficient.
6. Capture at a fixed phone viewport such as 390px wide with suitable pixel density; choose one theme per sequence, wait for fonts/assets, and allow state refresh before taking the next shot.
7. Inspect every exported frame. Crop away browser account identity, dev controls, raw errors, tokens, and personal records. Existing `analysis/private/` assets and backups are outside the public production handoff.

A video agent can import SVGs directly, use the existing CSS timing, and render the actual components. If using GSAP or Three.js for cinematic staging, those are production-tool choices; they are not existing product capabilities. Preserve the product UI, typography, values, and cause-and-effect. Confirm usage rights for photos, fonts, quotations, and artwork before public distribution; their presence in a repository is not a licensing audit.

## 9. Marketing positioning

### Verified facts suitable for careful product copy

- Separate parent and child experiences are implemented.
- Parents create child accounts and review deposit, withdrawal, loan, and reward requests.
- Children can create Tabung goals and move available balance into them.
- Age-group quests have answer explanations and first-completion points.
- Qard borrowing includes parent review, a digital signature, and repayment tracking.
- Sadaqah and an educational Zakat calculator are present.
- The app includes practice investments and a practice card, with clear capability limits.

These are verified implementation facts. Describing them as currently available on the public service should follow a successful synthetic integrated capture on the intended release.

### Creative marketing suggestions

**Three launch taglines:**

1. “Small savings. Big life lessons.” — already present in the landing hero.
2. “Their money journey. Your guidance.”
3. “Learn to save. Keep a promise. Make room to give.”

**Five accurate selling points:**

1. A family money app with a view for parents and a view for children.
2. Personal Tabung goals that make saving progress visible.
3. Parent-reviewed money requests and family borrowing.
4. Financial quests with points toward parent-approved rewards.
5. Everyday lessons in saving, responsibility, and generosity, grounded in Islamic financial ideas.

**Three emotional benefits:**

- A child feels ownership of a goal they can work toward.
- A parent gets concrete opportunities to talk about money together.
- The family can connect financial habits to promises, generosity, and shared experiences.

These benefits express intended value; no measured improvement in behavior, confidence, or literacy was found in the inspected evidence.

**Single strongest differentiator:** The parent-child relationship is built into the money decisions themselves, alongside Islamic financial learning.

**Clearest parent-as-banker explanation:** “You manage the family bank. Your child has their own view to request money, save for goals, and practise responsible choices. You guide the requests and keep the family record.”

### Misleading or premature copy

| Avoid | Why | Safer wording |
|---|---|---|
| “A real bank account for every child” | No banking/custody integration found | “A parent-managed family money account” |
| “Pay anywhere with your Centsibility card” | Card details are samples | “A practice card for learning controls” |
| “Invest in real stocks” | Positions use play/ledger money | “Practise following market prices” |
| “Guaranteed halal investments” | Dated curated metadata; no certification established | “Explore instruments with screening source information” |
| “Fee-free loans” | Flat RM1 fee | “Family loans with no percentage interest and a disclosed RM1 administration fee” |
| “Earn a guaranteed return on savings” | No established general payout; simulated Funds | “Build savings habits with parent guidance” |
| “Donate directly to charities” | Giving record does not disburse | “Record Sadaqah and learn about giving” |
| “Automatically calculate and pay your Zakat” | Simplified estimate, no payment | “Explore Zakat with an educational calculator” |
| “Instant real-time sync everywhere” | Main state polls at 20 seconds | “Parent and child views update from the shared family record” |
| “Safe, private AI that never shares data” | Selected aggregates can reach an external provider | “Penny offers educational help with server-side data minimization” |
| “Proven to improve financial literacy” | No outcome study verified | “Designed to help families practise money skills” |

## Source-map appendix

These links point to the inspected local source. They are not links to private data or credentials.

- [Routes and screens](<C:/Users/ASUS/Documents/gilbertglob/FYP/4 - Copy/Centsibility/src/routeTree.gen.ts>)
- [Parent account and child creation](<C:/Users/ASUS/Documents/gilbertglob/FYP/4 - Copy/Centsibility/src/routes/parent.index.tsx>)
- [Parent approvals](<C:/Users/ASUS/Documents/gilbertglob/FYP/4 - Copy/Centsibility/src/routes/parent.approvals.tsx>)
- [Child login and activation](<C:/Users/ASUS/Documents/gilbertglob/FYP/4 - Copy/Centsibility/src/routes/kid-login.tsx>)
- [Client/server action bridge](<C:/Users/ASUS/Documents/gilbertglob/FYP/4 - Copy/Centsibility/src/lib/edge.ts>)
- [Parent server actions](<C:/Users/ASUS/Documents/gilbertglob/FYP/4 - Copy/Centsibility/supabase/functions/parent-finance/index.ts>)
- [Child server actions](<C:/Users/ASUS/Documents/gilbertglob/FYP/4 - Copy/Centsibility/supabase/functions/kid-finance/index.ts>)
- [Database table types](<C:/Users/ASUS/Documents/gilbertglob/FYP/4 - Copy/Centsibility/src/integrations/supabase/types.ts>)
- [Atomic ledger and scheduled gifts](<C:/Users/ASUS/Documents/gilbertglob/FYP/4 - Copy/Centsibility/supabase/migrations/20260927110000_ledger_links_and_parent_atomic.sql>)
- [Child controls, savings and repayments](<C:/Users/ASUS/Documents/gilbertglob/FYP/4 - Copy/Centsibility/supabase/migrations/20260927120000_kid_atomic_and_card_controls.sql>)
- [Current Qard fee rules](<C:/Users/ASUS/Documents/gilbertglob/FYP/4 - Copy/Centsibility/supabase/migrations/20260929070000_qard_admin_fee_and_limits.sql>)
- [Immediate sibling transfer](<C:/Users/ASUS/Documents/gilbertglob/FYP/4 - Copy/Centsibility/supabase/migrations/20261005100000_instant_sibling_transfers.sql>)
- [Age-group quests](<C:/Users/ASUS/Documents/gilbertglob/FYP/4 - Copy/Centsibility/supabase/migrations/20260930130000_age_quests.sql>)
- [Balance definitions](<C:/Users/ASUS/Documents/gilbertglob/FYP/4 - Copy/Centsibility/src/lib/finance.ts>)
- [Design tokens and dark theme](<C:/Users/ASUS/Documents/gilbertglob/FYP/4 - Copy/Centsibility/src/styles.css>)
- [Tabung UI](<C:/Users/ASUS/Documents/gilbertglob/FYP/4 - Copy/Centsibility/src/routes/kid.goals.tsx>)
- [Practice-card capability disclosure](<C:/Users/ASUS/Documents/gilbertglob/FYP/4 - Copy/Centsibility/src/features/kid/PracticeCard.tsx>)
- [Investment UI](<C:/Users/ASUS/Documents/gilbertglob/FYP/4 - Copy/Centsibility/src/routes/kid.invest.tsx>)
- [Penny data minimization](<C:/Users/ASUS/Documents/gilbertglob/FYP/4 - Copy/Centsibility/supabase/functions/_shared/penny-minimization.ts>)
- [Penny handling evidence and open approvals](<C:/Users/ASUS/Documents/gilbertglob/FYP/4 - Copy/Centsibility/analysis/AI-DATA-HANDLING.md>)
- [Backend release evidence](<C:/Users/ASUS/Documents/gilbertglob/FYP/4 - Copy/Centsibility/analysis/RELEASE-20261009.md>)
- [Later Market release evidence](<C:/Users/ASUS/Documents/gilbertglob/FYP/4 - Copy/Centsibility/analysis/RELEASE-MARKET-20261009.md>)
- [Later login/theme release evidence](<C:/Users/ASUS/Documents/gilbertglob/FYP/4 - Copy/Centsibility/analysis/RELEASE-LOGIN-THEME-20261009.md>)
- [App-icon masters and export notes](<C:/Users/ASUS/Documents/gilbertglob/FYP/4 - Copy/Centsibility/public/icons/README.md>)
- [Penny animation package](<C:/Users/ASUS/Documents/gilbertglob/FYP/4 - Copy/Centsibility/mascot/penny-animations/README.md>)

## 10. CENTSIBILITY GRAND LAUNCH VIDEO: CREATIVE DIRECTOR BRIEF

### Product summary

Centsibility is a Malaysian family financial-learning web app. Parents manage the family bank; children use their own account view to request money, save toward Tabung goals, practise borrowing, give, and learn through quests. Its money movements are records in a family-managed ledger, with simulated investment learning. It does not operate bank payments, charity payouts, or securities trades.

### Target audience

Parents and young savers, publicly positioned for ages 6–17, with curriculum bands 6–9, 10–12, and 13–17. The current experience uses RM and primarily English UI. Islamic financial concepts give it particular relevance to families seeking values-based financial learning.

### Brand personality

Calm, capable, friendly, and encouraging. The financial interface feels clear and restrained; Penny adds warmth. Money mistakes should receive guidance, not shame. Avoid speculative wealth, luxury trading, casino-like reward imagery, or religious certification symbolism unsupported by evidence.

### Core message

**“Parents run the family bank. Children learn through their own money choices.”**

The existing supporting line is **“Small savings. Big life lessons.”**

### Parent-child relationship

Show the two perspectives as parts of one family decision. The child initiates a request or works toward a goal. The parent reviews, guides, or gives. The shared ledger then reflects the result. The parent is actively involved, while children have meaningful independence for saving, learning, giving within controls, and limited family transfers.

Do not imply the parent merely monitors a fully independent commercial bank account. Do not require parental approval for every action: current sibling transfers complete directly within the implemented limits.

### Five best product moments

1. A money request receives parent approval and becomes a balance/history update.
2. A bicycle Tabung progresses visibly toward its target.
3. A quest ends with points and a requested family reward.
4. A Qard signature becomes an active loan and later a repayment.
5. A Sadaqah giving record produces cause-specific feedback and family awareness.

Use the detailed demonstration states in section 5. Daily Wrap can support reflection; Penny can support recognition and guidance without a live-AI promise.

### Recommended visual direction

For the intended 45–60 second film, prioritize a small number of comprehensible family decisions. Use deliberate camera movement, close-ups of real controls, restrained typography, and matched parent/child state transitions. The bicycle image can connect a financial goal to life outside the phone.

Preserve action blue `#1F4FD1`, cool gray/white panels, Red Hat typography, pill controls, tabular RM amounts, and Penny's flat gold/plum character. Use dark mode selectively for depth while retaining the real theme. Motion should explain the transition from choice to progress. This recommendation is aesthetic direction, not a script, shot timing plan, or animation specification.

### Important screens to show

- `/kid` — child identity, balance, shortcuts and updates.
- `/kid/wallet` and `/parent/approvals` — the request/approval relationship.
- `/kid/goals` — Tabung and target progress.
- `/kid/missions`, `/kid/quest/$questId`, rewards tab — financial learning.
- `/kid/loans` — signature, agreed terms and repayment.
- `/kid/sadaqah` — giving with correct ledger framing.
- `/parent` — parent ownership and guidance.
- `/kid/insights` — optional Daily Wrap reflection.

### Verified product claims

The source implements separate parent/child views, parent-created child accounts, reviewed money requests, Tabung savings, signed family loans with repayment, age-group quests, points and family rewards, Sadaqah records, an educational Zakat calculator, family transfers, privacy masking/PIN controls, and mobile-responsive light/dark themes.

Fresh local verification: **174 unit tests passed**. Historical release records document public deployment and later login/theme checks. Successful authenticated production journeys, live market data, and live AI were not verified during this inspection.

### Features to avoid advertising

Real debit cards, bank custody, payment/ATM access, automatic charity delivery, brokerage investing, guaranteed returns, deployed revised Fund protection/loss terms, automatic percentage Hibah, verified recurring payouts without a trigger check, definitive Zakat rulings, Shariah certification, and proven child-safe/provider-private AI.

### Technical assets available

Editable app/Penny SVG marks, four PNG app-icon sizes, twelve Penny SVG motion states and stills, GIF previews, bicycle photograph, six recap backgrounds, reusable UI components, CSS design tokens, Red Hat font declarations, and synthetic visual-reference captures. No final film or video animation was generated in this task.

### Remaining founder confirmations

1. Is the launch promise a family pocket-money ledger, a play-money learning product, or an explicitly described combination? Who holds/fulfils real cash and giving outside the app?
2. Which exact frontend/backend/migration state will be filmed? Is the revised Fund engine intentionally still excluded?
3. Can a synthetic parent and child successfully complete the five proposed journeys on an isolated connected environment?
4. Is Google sign-in configured, and have current account/PIN flows been exercised successfully?
5. Is recurring Hibah execution scheduled and protected correctly? What does the stored Hibah percentage mean to the user today?
6. Are current provider-backed quotes available for the chosen instruments, with correct stale/closed/unavailable labels?
7. Has real-child Penny usage received owner approval and appropriate data/provider review? Which AI behaviors have been tested live with safe fixtures?
8. Are any scholars/certification bodies formally involved, and what exact wording is authorized? How should the Qard administration fee be explained?
9. Which brand lockup is preferred for the film: landing c. wordmark, app icon, Penny, or an approved combination?
10. Are the production rights for photography, fonts, mascot artwork, and displayed religious quotations confirmed?
11. Should the simplified Nisab, missing Tabung inclusion, and historical statement limitations be corrected before those screens appear?
12. What is the confirmed public access/availability call to action? Native app-store availability is not established by this repository.

**Handoff boundary:** This report supplies verified implementation behavior and cautious creative recommendations. It intentionally does not supply a video script, storyboard, new animations, religious certification, legal conclusion, or blanket production sign-off.
