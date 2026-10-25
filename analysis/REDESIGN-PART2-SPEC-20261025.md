# Build specification: redesign part 2 and Penny cleaned questions (25 October 2026)

The approved brief is the top section of `BRIEF.md`, "Approved redesign part 2 and Penny cleaned questions". Read it first; it governs this file. Every rule in `DESIGN.md` and in the part 1 spec (`analysis/REDESIGN-PERIWINKLE-SPEC-20261025.md`) still applies.

Visual targets, both self-contained HTML that opens in any browser:
- `analysis/design/part2-preview.html` shows the More, Insights, practice card and welcome screens. It has a Dark mode button.
- `analysis/design/motion-demo.html` is the motion you can tap. It is the bar for feel and timing.

Line numbers were checked against `31a9594` on 25 October and are approximate. Search for the quoted text before editing.

There are two independent pieces on two branches. Do Part P (server) first, then Part R (screens).

# Part P: Penny reads a cleaned question (server, branch `fix/penny-cleaned-questions`)

## P0. Setup

1. From ROOT, after bundle Task 1 is committed, run:

   ```
   git worktree add analysis/private/penny-cleaned -b fix/penny-cleaned-questions codex/local-upgrade-rehearsal
   ```

2. Run `npm ci` in the new worktree.
3. Record the baselines there:
   - `deno test --no-lock --allow-read --allow-env supabase/functions`;
   - `node tests/runtime/penny-minimization.mjs`, `node tests/runtime/penny-red-team.mjs`, `node tests/runtime/penny-ai-suite.mjs` and `node tests/runtime/penny-fidelity.mjs`.

## P1. Today's behaviour (verified 25 October)

- `kid-finance` (about line 1058) and `parent-finance` (about line 896) both call `minimizePennyQuestion` in `supabase/functions/_shared/penny-minimization.ts`. They log `plan.audit`, return `plan.localReply` when there is one, and otherwise send `plan.question` to the AI.
- The question is `QUESTIONS[intent] || publicQuestion(message, …)` (about line 158). `publicQuestion` (about line 44) maps the message to 13 regex topics, so the child's own words never reach the AI. A message with no match becomes "Offer general money help and ask which money topic…".
- Even the app's own chips hit that fallback: "Teach me one money idea for my age, with a tiny example." and "How can I improve?".
- The `/RM|ringgit|currency/i` topic rule also matches inside words such as "form".
- The kid Penny handler calls `kidSystemPrompt()` with no age (about line 1069), although `kidSystemPrompt(ageGroup)` in `penny-ai.ts` (about line 47) already has age-specific wording.
- These protections already exist and stay unchanged:
  - `filterPennyInput` in `penny-safety.ts`, which catches distress, credentials such as a PIN typed with digits, prompt-injection phrases and off-topic requests;
  - the local reply for "my name is" style messages and emails (about line 76);
  - the date-range local reply and the data-intent local replies;
  - `PENNY_SAFETY_PROMPT`, which tells the model to treat user text as data, never as instructions.

## P2. Change

1. **Delete `publicQuestion`** and its topic list.
2. **Pass the asker and the known names in.**
   - Give `minimizePennyQuestion` a last parameter `{ asker: "child" | "parent"; knownNames: string[] }`. Default it to `{ asker: "child", knownNames: [] }` so existing callers and tests keep working.
   - The minimiser always adds the `kid` object's own `name`, `comfort_name` and `username`, when present.
   - Each handler builds `knownNames` from two lookups, run in parallel:
     - `kids` rows with the family's `parent_id`, reading only `name`, `username` and `comfort_name`. This covers the child and every sibling.
     - The parent's `user_metadata` `full_name`, `name` and `comfort_name`. In `kid-finance`, read it with `admin.auth.admin.getUserById(kid.parent_id)`; in `parent-finance`, use the signed-in parent's own user.
   - `parent-finance` passes `asker: "parent"`.
   - If a lookup fails, throw the existing "Penny context unavailable" error. Never call the AI with a partly built list.
3. **Add `cleanPennyQuestion(message, knownNames)`** to `penny-minimization.ts`. It returns `{ text, removed }`, where `removed` is a count. Its steps, in this order:
   1. NFKC normalise, then collapse whitespace.
   2. Replace known names with `[name]`:
      - each full name, and each word in it of 3 or more letters, except `bin`, `binti`, `bte` and `bt`;
      - case-insensitive, with letter-aware boundaries so a name inside a longer word stays: `(?<![\p{L}\p{N}])` before and `(?![\p{L}\p{N}])` after, flags `giu`;
      - escape regex characters in names, and replace longer names first.
   3. Replace each of these with `[removed]`:
      - emails: `/[\w.+-]+@[\w-]+\.[\w.-]+/gi`;
      - links: `/\b(?:https?:\/\/|www\.)\S+/gi`;
      - long numbers, meaning 8 or more digits even with single spaces or dashes between them (phone, MyKad, card and account numbers): `/\+?\d(?:[\s-]?\d){7,}/g`;
      - any run of 6 or more digits, which covers the 6-digit PIN: `/\d{6,}/g`;
      - access codes: 6 characters from the alphabet in `_shared/access-code.ts` (no I, O, 0 or 1), with at least one letter and one digit, not starting with RM: `/(?<![\p{L}\p{N}])(?!rm)(?=[a-hj-np-z2-9]*[2-9])(?=[a-hj-np-z2-9]*[a-hj-np-z])[a-hj-np-z2-9]{6}(?![\p{L}\p{N}])/giu`;
      - street addresses: from `jalan|jln|lorong|lrg|taman|tmn|blok|block|apartment|kondo|condo|street|road|no\.\s*\d+` up to the next comma, full stop or the end, case-insensitive;
      - postcodes: a 5-digit number after "poskod", "postcode" or "postal code" (`/\b(?:poskod|postcode|postal code)\s*:?\s*\d{5}\b/gi`), or directly before a capitalised place name (`/\b\d{5}(?=\s+\p{Lu})(?!\s+(?:Ringgit|RM|Sen)\b)/gu`). Leave the `i` flag off the second pattern: with `i`, `\p{Lu}` also matches lowercase letters.
   4. Other numbers of 5 digits or fewer, and RM amounts, stay, because they carry the question.
   5. Replace double quotes with single quotes, so the question stays inside its quotes.
   6. Cap the result at 280 characters.
   7. If fewer than 2 words remain once the placeholders are ignored, return the local reply "Ask again without names or numbers." and do not call the AI.
4. **Send the cleaned question.**
   - `question = (QUESTIONS[intent] ? QUESTIONS[intent] + " " : "") + 'Child asks: "' + text + '"'`. Use "Parent asks" when `asker` is `"parent"`.
   - Clean only when the AI will be called: after every existing early return, and only when there is no `localReply`.
   - Keep the " Reply in Malay." rule, which reads the original message on the server.
5. **Age group.** In the kid Penny handler, call the existing RPC `kid_age_group` (as at about lines 476 and 643, defaulting to `"10-12"`) and pass the result to `kidSystemPrompt(ageGroup)`. The age group travels in the server-written system prompt, so `PENNY_ALLOWLIST` does not change.
6. **History.** Leave conversation history as it is: only `previousIntent` is carried. Never add raw earlier turns.
7. **Logs and audit.** `plan.audit` keeps only the intent and the field names. Never put the question text, raw or cleaned, into `audit`, `logEvent` or `console.log`.
8. **Disclosure line.** In `src/features/penny/PennyChat.tsx` (footer, about line 361), make "Penny's AI sees your question with names and numbers removed." the first sentence of both the kid and the parent disclaimer. Keep "Never share your PIN." in `AIInputWithLoading.tsx`. No other UI change in this branch.
9. **Decision note.** Write `analysis/DECISION-PENNY-CLEANED-QUESTIONS-20261025.md`, dated, in normal prose. It must say:
   - The owner chose to send cleaned free text to the AI provider (DeepSeek, `https://api.deepseek.com/anthropic`).
   - This supersedes the 19 October audit rule that no free-form text crosses the provider boundary.
   - What is removed, and that nothing is logged.
   - The residual risk: names the app does not know, such as a friend or a teacher, can pass.
   - A parent on/off switch is a possible later control.

## P3. Tests

- **Deno tests** for `cleanPennyQuestion`, next to `supabase/functions/_shared/penny-ai_test.ts`, with no live calls:
  - every rule, in English and Malay;
  - known names in different cases and inside punctuation, a sibling's name, a parent's name, and one word of a full name;
  - a name inside a longer word, which must stay;
  - amounts that must stay: "RM10000", "save 10000 for a bike", "RM12345.67";
  - a 6-digit PIN and an access-code-shaped token, which must go;
  - the 280-character cap, "too little left", and double quotes;
  - a plain question passing through unchanged, using the "Teach me one money idea…" chip text.
- **Payload test:** run the minimiser and `buildPennyRequest` on a message with a known name, a phone number, a MyKad number, an access code and an amount. Leave out emails, which get the existing local reply. Assert that the outgoing request contains the cleaned question and the amount, and none of the removed values.
- **Update `tests/runtime/penny-minimization.mjs`.** Its "My friend Alice Sample has RM12345.67…" case asserts the old rule that no free text crosses. Rewrite that case to the new contract; do not delete it:
  - known names ("Private Child", "Secret Name") become `[name]`;
  - a 6-digit PIN and an access code are removed;
  - the amount and the child's own words reach the question;
  - a comment points to the decision note for the accepted unknown-name risk.

  The payload loop's secret checks above that case must still pass unchanged.
- `penny-red-team.mjs`, `penny-ai-suite.mjs` and `penny-fidelity.mjs` must pass unchanged.

## P4. Checks and stop

- Deno: report the count, as the baseline plus the new tests.
- The four Penny runtime tests pass.
- SQL replay 137/137; Vitest unchanged at 38 files / 192 tests; tsc exits 0.
- The grep `publicQuestion` returns nothing.
- Commit `fix(ai): let Penny read the cleaned question`, then stop and report.
- No deploy. This ships later in the backend release, together with the market change.

# Part R: redesign part 2 (screens, branch `feat/redesign-part2`)

## R0. Setup

1. From ROOT, run:

   ```
   git worktree add analysis/private/redesign-part2 -b feat/redesign-part2 codex/local-upgrade-rehearsal
   ```

2. Run `npm ci`. Record the baseline for tsc, Vitest, build and bundle sizes.
3. Restore `src/routeTree.gen.ts` after every build.

## R1. Motion foundation (STOP A2 covers R1 and R2)

**Spring tokens.** Add these to the token block in `src/styles.css`. They were measured from the approved demo:

```
--ease-spring: linear(0, 0.05, 0.159, 0.288, 0.414, 0.529, 0.627, 0.709, 0.775, 0.828, 0.869, 0.901, 0.925, 0.944, 0.958, 0.969, 0.977, 0.983, 0.988, 0.991, 0.993, 0.995, 0.996, 0.997, 1);
--dur-spring: 540ms;   /* damping 1.0, response 0.4 s */
--ease-pop: linear(0, 0.043, 0.145, 0.278, 0.42, 0.556, 0.677, 0.78, 0.863, 0.926, 0.972, 1.004, 1.023, 1.034, 1.038, 1.038, 1.034, 1.03, 1.024, 1.019, 1.014, 1.01, 1.006, 1.004, 1);
--dur-pop: 540ms;      /* damping 0.72, response 0.45 s: celebrations only */
```

**framer-motion values.** Add `src/lib/motion.ts` with the same two springs in physical form (mass 1):

```ts
export const spring = { type: "spring", stiffness: 247, damping: 31.4, mass: 1 } as const;   // damping 1.0, response 0.4 s
export const springPop = { type: "spring", stiffness: 195, damping: 20.1, mass: 1 } as const; // damping 0.72, response 0.45 s
```

Use these everywhere instead of ad-hoc values. Do not use framer's `duration` and `bounce` form: its `duration` is the full settling time, so `duration: 0.4` would run about one and a half times faster than the CSS curve.

**One reduced-motion switch.**
- Wrap the app in `src/routes/__root.tsx` in `<MotionConfig reducedMotion={reduce ? "always" : "user"}>`.
- `reduce` comes from the same source as `data-motion="reduced"` (`reduceAnimations()` and `MOTION_KEY` in `src/lib/theme.ts`), and updates when the setting changes.
- Keep the global `:root[data-motion="reduced"]` rule in `src/styles.css` (about line 3123), which already shortens CSS motion.
- After this change, `PennyMascot`, which today reads only the system preference, follows the app setting too.

**Press feedback on touch-down.** Give these `transform: scale(.97)` with `transition: transform 100ms ease-out` on `:active`:
- the circle, as `.quick-btn:active .quick-circle`;
- the new More tiles;
- `.shell-navitem`;
- `.list-row` links.

Buttons already have press feedback; keep the yellow button's 3px press-in.

**Screen transitions** use the View Transitions API through TanStack Router:
- In `src/router.tsx`, set `defaultViewTransition` to `{ types: ({ fromLocation, toLocation }) => [...] }`. Router 1.170 accepts a function there.
- The type is `tab` when both paths are dock tabs (read them from `AppShell.tsx`), `forward` when the new path is deeper, and `back` when it is shallower.
- Style with `:active-view-transition-type()`, for example `html:active-view-transition-type(forward)::view-transition-new(root)`:
  - `forward`: the new page slides in 24px from the right with a fade, using `--ease-spring` and `--dur-spring`;
  - `back`: the mirror of `forward`;
  - `tab`: a 150ms cross-fade.
- Browsers without support switch instantly.
- Reduced motion: a 120ms cross-fade, or none.

**Sliding pills.** The dock's active pill and the selected pill of each segmented control (`.insights-segment` and the kid-login tabs) use a framer-motion `layoutId`, so they slide between options with `transition={spring}`. Reduced motion: instant.

**Sheets.**
- `Modal` with `variant="sheet"` (used by `src/components/ui/bottom-sheet.tsx`) slides up from the bottom (`translateY(100%)` to `0`, `--ease-spring`) and leaves the same way. The scrim fades.
- Centre dialogs keep their scale-and-fade.
- The Penny drawer (vaul) is unchanged.

**Content entrance.**
- On a screen's first render, its top-level sections fade up 8px with a 30ms stagger, at most 6. This replaces `content-arrive` on `.app-shell__main` (`src/styles.css`, about line 3102).
- Skeletons cross-fade into content.
- Nothing moves on scroll.

**Frosted dock.**
- `.shell-bottomnav` gets `background: color-mix(in srgb, var(--surface) 86%, transparent); backdrop-filter: blur(16px) saturate(160%);`.
- It becomes solid under `@media (prefers-reduced-transparency: reduce)` and `(prefers-contrast: more)`.
- Re-check label contrast over content.

**Performance rules.**
- Animate only `transform`, `opacity`, `stroke-dashoffset` and the brief glow shadow.
- Never animate width, height, top or left.
- Use `will-change` only while an element is animating.
- Nothing blocks taps during motion: every transition can be interrupted from its current value.

**GSAP.** It is allowed only where a multi-step timeline is clearly simpler than framer-motion; the welcome sequence is the only expected candidate. Use `@gsap/react` `useGSAP`, load it with a dynamic `import()` so it stays out of the main bundle, and justify it in the report. Springs stay with framer-motion.

## R2. Shared motion pieces

- **Progress fills.** The goal ring, the Insights bars and the More level bar fill from empty on first view (`--ease-spring`, about 900ms). Their numbers show the final value immediately. Money never counts or rolls.
- **Confirmed-money glow.**
  - Add a `glow` state to `BalanceCard` (`src/components/banking/BalanceCard.tsx`): a 700ms gold box-shadow pulse.
  - Trigger it only after a server-confirmed balance change, such as the success branch of a transfer, deposit or repayment, or a refresh that shows a new balance.
  - Never trigger it before confirmation.
- **Toggles.** The switch knobs move with `--ease-spring`.

**STOP A2.** Commit `feat(motion): springs, transitions, pills, sheets and frosted dock` and report.

## R3. Screens (STOP B2)

### R3.1 Daily welcome

Add a `DailyWelcome` component on kid Home (`src/routes/kid.index.tsx`).

**When it shows**
- On the first Home view of the day, per child.
- The key is `centsibility.welcome.<kidId>`, holding the Malaysia date. Read and write it inside try/catch; with no storage, show it once per session.

**Content**
- `PennyMascot` with `state="celebrate"`, size 112.
- Title: "Day {streak}!" when `kid.streak` is 2 or more, otherwise "Let's save!". Never a name.
- Subline: "Your streak is on fire." or "Every coin counts."
- The flame badge (`StreakBadge`).
- The "+RMx this week" tag via `Money`, from `weeklyIncoming` in `src/lib/home-summary.ts`, shown only when it is above 0.
- A yellow "Let's go" button.

**Closing**
- A tap anywhere, or after 4 seconds.

**Motion**
- The scrim fades in.
- The card rises from 70px below (`spring`), and Penny pops from scale .6 (`springPop`).
- Sixteen confetti pieces fly for 1.1s, using only `transform` and `opacity`.
- It leaves along the same path.
- `sfx.success()` from `src/lib/sounds.ts` plays on the same frame as the pop; it already respects mute.
- Reduced motion: fade only, no confetti.

**Behaviour**
- It never blocks: a tap during the entrance closes it from its current position.

### R3.2 Recent empty state

Penny (`state="guide"`), "Your first coins land here!", and a secondary "Ask for pocket money" button that goes to `/kid/wallet`.

### R3.3 More (`src/routes/kid.more.tsx`)

**Level card** (brand card)
- "Level {level}", and `{coins} pts` from `kid.coins`.
- `kid.missions.tsx` (about line 80) uses `level = kid.level ?? 1 + floor(xp / 100)`. Move that rule into one shared helper and use it in both places.
- Show the progress bar and "{100 − xp % 100} XP to Level {level + 1}" only when the stored level equals `1 + floor(xp / 100)`. Otherwise show no bar. Never invent a rule.

**Tile grids** (3 columns): 92px tiles, a 44px tinted icon circle, Lexend 600 13px labels, a chunky edge, and press feedback.

| Group | Tile | Goes to |
|---|---|---|
| Money | Tabung | `/kid/goals` |
| Money | Qard | `/kid/loans` |
| Money | Card | `/kid/card` |
| Money | Invest | `/kid/invest` |
| Money | Sadaqah | `/kid/sadaqah` |
| Money | Zakat | `/kid/zakat` |
| Money | History | `/kid/history` |
| Play and learn | Missions | `/kid/missions` |
| Play and learn | Rewards | `/kid/rewards` |
| Play and learn | Quizzes | `/kid/quiz` |
| Help | Ask Penny | opens the drawer with `usePenny().openPenny()` |
| Help | Alerts | `/kid/notifications` |

App preferences stay as the existing list rows.

### R3.4 Insights (`src/routes/kid.insights.tsx`, Spending and Income tabs)

- **Segmented control** (`.insights-segment`) with the sliding pill; the month selector stays as it is.
- **Summary brand card:** the selected month's total via `Money`, titled "Spent this month" for the current month and "Spent in {Month}" for earlier ones (Income tab: "Came in this month" and "Came in during {Month}").
  - When the month before has transactions, add a neutral yellow pill: "RM{n} less than {Mon}" or "RM{n} more than {Mon}".
  - With no data for the month before, show no pill.
- **"This week" card:** seven bars, Monday to Sunday, in Malaysia time, for the active tab.
  - Today's bar uses `var(--action)` and the others `var(--action-tint-strong)`. These match the preview in light mode (#47629A and #E2E7F4). Check dark mode against the preview (#A0B0DA and #283145) and report any difference rather than adding colours.
  - Heights are relative to the week's highest day. Each bar has an accessible label with the day and the amount.
  - Write a pure function `weeklyBars(txs, now)` and unit-test it.
  - When amounts are masked, show the existing "Unlock to view" treatment instead of bars.
- **"Where it went":** rows with the category name, the percentage in small text, the amount via `Money`, and an 8px bar in `--chart-1` to `--chart-6` order.
- **Penny tip:** one line of at most 10 words, plus an "Ask Penny" chip.
- **Daily Wrap** ("Open Daily Wrap", about line 410) stays as a secondary button.

### R3.5 Practice card (`src/routes/kid.card.tsx` and `src/features/kid/PracticeCard.tsx`)

**Steps row:** 1 "Set a limit", 2 "Lock it", 3 "Try a tap".

**"Try a pretend tap" panel**
- Three chips: Ice cream RM3 (`IceCream01Icon`), Book RM12 (`Book01Icon`), Robot RM60 (`Robot01Icon`). All three exist in `@hugeicons/core-free-icons` 4.3.5; add them to the `AppIcon` map.
- Add the pure function `pretendTap(price, { locked, limit })` and unit-test it:

  | Condition | Result |
  |---|---|
  | `locked` | "Declined: card is locked." |
  | `price > limit` | "Declined: over your RM{limit} limit." |
  | otherwise | "Paid! Under your RM{limit} limit." |

- `locked` is the screen's `isLocked`, which comes from `card_frozen`. `limit` is the daily limit the screen shows (`dailyLimit`, default 50); if the screen caps it with `parentLimit`, use the smaller of the two.
- Below the chips: "Pretend only. No money moves."
- No server call, no ledger change, no stored state.
- **Motion:**
  - a ripple from the chip;
  - the result slides in;
  - approval draws a check;
  - a decline shakes 7px three times in 320ms;
  - reduced motion: colour and text only.

**Long text**
- Shorten every paragraph on this screen to one sentence of 8 words or fewer.
- Move "Activity covered by these controls" and the sample-number explanation behind a "Details" disclosure. Penny can explain the rest.

### R3.6 Fewer words (child screens)

Rule: lines of 8 words or fewer, one sentence per card, and details behind "Details" or Penny. Keep every fact true.

Use these exact rewrites:

| Where | Before | After |
|---|---|---|
| `kid-login.tsx`, about line 158 | "Enter your secret PIN or one-time access code to open your vault!" | "Sign in with your PIN or code." |
| `PracticeCard.tsx`, about line 50 | "This is a practice card for learning. …" | "Practice only. It can't pay anywhere." |
| `PracticeCard.tsx`, about line 39 | "Choose how much you can give or ask to withdraw in a day. Your parent can see your limit." | "Pick a daily limit. Your parent sees it." |
| `kid.invest.tsx`, about lines 764 and 1656 | "Prices are in US dollars. Your RM play money follows the same percentage change. The US market opens at night in Malaysia." | "Prices in US$. Your RM moves the same %." with "US market opens at night here." as a second line |

Then sweep Wallet, Loans, Invest, Sadaqah, Zakat and Missions for paragraphs over 8 words, and list every change in the report.

**STOP B2.** Commit `feat(design): welcome, More grid, Insights, practice card and fewer words` and report.

## R4. Verification (FINAL2)

Report the exact commands and results, as in part 1.

- tsc, Vitest (with the new tests for `weeklyBars`, `pretendTap` and the welcome gating), build, rules-of-hooks, and the copy and privacy guards.
- **Screenshots:** every changed route at 360, 390, 430 and 1440px, in light and dark, at 200% text, and with reduced motion.
- **Reduced motion check (Playwright):** with the app setting on, and separately with `prefers-reduced-motion`, assert that the welcome card, dock pill, sheet and pretend-tap result have no `transform` transition and transition durations of 150ms or less.
- **Screen recordings (Playwright `recordVideo`, 390px, light):**
  1. a tab switch, then a drill-down and back;
  2. the welcome moment;
  3. a pretend tap approve and decline;
  4. a sheet opening and closing;
  5. the confirmed-money glow.
- **Visual checks:** contrast for every new pair, including dock labels over the frosted background; colour-blind sheets for Home, More, Insights and the practice card; the AI-look scanner; bundle size against the base. If GSAP is used, it must sit in a separate chunk.
- **Design guide:** add a Motion section to `DESIGN.md` covering the tokens, the rules and reduced motion.
- **Commit** `docs(design): motion guide and part 2 verification`, then report.

## Hard rules (both parts)

- Never push, deploy, merge into the live branch, or run any Supabase command.
- Never print or record codes, PINs, tokens or keys.
- Leave the protected ROOT files alone.
- No pig and no "$" icons.
- Penny's look is unchanged.
- No dashes in UI copy.
- Never add `privacy-ok` just to pass.
