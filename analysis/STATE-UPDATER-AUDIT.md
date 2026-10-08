# Functional state updater review

**CONFIRMED:** the source AST scan found 45 inline functional state updaters before this fix. One additional real side effect existed: `parent.tsx:handleKeyPress` called `submitPin(next)` inside `setPinInput`. That helper changes processing/session state, invokes PIN RPCs, writes session storage and emits sounds/toasts. A Strict Mode updater replay can therefore start two requests.

The regression test executes the actual source callback and repeats functional updater evaluation. Before the fix, completing a PIN with a single digit or the `00` key submitted twice (two failed tests). After the fix, submission is in the event handler and both paths submit once. All three tests pass; full PIN, deletion, unknown keys and incomplete input do not submit. This is an offline callback test, not a real Postgres concurrency test.

**CONFIRMED:** the previous Recap instance is already fixed in `8540b6a`. It contains only `Math.min` in its progress updater and handles completion in an effect.

After the parent fix, 44 inline functional updaters remain. `state-updater-audit.json` lists every file, line, setter, nested call and detected side effect. The scanner is runnable with `node analysis/audit-state-updaters.mjs`. Every callback containing calls was manually reviewed:

| Locations | Calls reviewed | Finding |
| --- | --- | --- |
| MoneyKeypad (3), kid components (2), RewardsPanel (2) | String slicing and integer parsing | CONFIRMED pure |
| PennyChat, PrivacyUnlockSheet, TransferFlow, parent keypad | String slicing | CONFIRMED pure |
| use-kid-data (1), use-parent-data (8) | Installed `fast-deep-equal` comparisons | CONFIRMED pure |
| Recap progress | `Math.min` | CONFIRMED pure |
| Market quotes (2) | Object entries/fromEntries and maps returning new objects | CONFIRMED pure |
| Parent settings (2) | Numeric clamping and formatting | CONFIRMED pure |
| Remaining callbacks | Arithmetic, spreads, returns and conditional selection; no calls | CONFIRMED no detected side effects |

No other updater callback invoked navigation, a timer, network, another setter, storage, sound or logging. This inventory is source evidence for the current checkout, including preserved pre-existing edits. The scanner is a focused AST audit, not proof about every possible indirect callback or external library; helper calls must be manually reviewed when they change.

**BLOCKED:** deployed parent PIN interaction and real two-connection database behavior were not exercised. PGlite results are not substituted for them.
