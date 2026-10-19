# ROOT reference UI integration — 19 October 2026

## Destination and source

The destination is C:/Users/ASUS/Documents/Projects/gilbertglob/FYP/4 - Copy/Centsibility on local branch codex/reference-ui-integration, created at 0c5f007. The live reconciliation branch codex/local-upgrade-rehearsal remains at 0c5f007. No push, deployment, Supabase CLI command, database mutation, maintenance toggle, production request or real financial operation was performed.

The source checkout remains at analysis/private/clean-codebase on codex/clean-codebase, commit 848f0f1. Its five-commit delta from 57e519a was inspected and manually ported. The unrelated histories were not merged or wholesale cherry-picked. The authoritative handoff remains analysis/handoff/MERGE-REFERENCE-FIDELITY-INTO-ROOT.md; its source result, references and evidence remain recoverable. Existing BRIEF.md history was not changed.

## Integration and compatibility decisions

- The Home, Wallet, combined Transfer composition, period-based Insights, grouped parent Settings and Child More layouts were ported. Existing child destinations remain linked through More; parent Approvals remains in the parent dock. Transfer remains a focused flow without the dock.
- AppShell is the security/UI collision point. Its original signOutKid implementation was exported unchanged so Child More can invoke the same server-revoking logout path as the existing menu. Its offline cleanup and centsibility:kid-signed-out listener were retained. Root auth providers, parent layout, edge invocation and child session storage code were not changed. Source sign-out.ts and session-boundary.ts were not copied.
- Root's signed-in parent REST reads were retained; source's consolidated parent-data server contract was not adopted. Browser fixtures were adapted to these real root REST paths. Parent Settings retains root's original logout behavior.
- FeatureIcon.tsx and reference-theme.css were deliberately introduced because source's delta depended on them. The theme is loaded by root's main entry. Source palette/layout adjustments were ported while root's dialog wrapping fixes were retained. The raised dock label was moved outside the blue circle, as source's theme expects, to resolve an observed contrast failure.
- Three existing source WOFF2 assets and their SIL license were added under public/fonts because the imported reference theme referenced files absent from root. No package, dependency version or lockfile change was needed; an import audit found no unresolved UI modules or missing packages. Reference JPEGs and audit evidence were not shipped as UI assets. No old mascot asset or untracked mascot directory was deleted.
- Root's TanStack Vite plugin regenerated routeTree.gen.ts after Child More was added. Source's generated route tree was not copied. The pre-existing generated import-reordering diff is recoverable at analysis/private/reference-ui-integration/routeTree-before.patch.
- The Insights period helper uses Malaysia months and separates years. The month-list construction was also adapted to Malaysia month keys rather than the browser's local calendar boundary. Empty charts do not invent slices; masking hides amounts, category percentages and chart slices.
- tests/unit/navigation.test.ts was the same-path test collision and was adapted for the new dock/detail routes while retaining its other cases. The new insight-period test is additive. Audit security tests were not replaced. No broader privacy exemption was introduced. TransferFlow's pre-existing typing exception moved to its shared amountText formatter: it displays the amount the user is actively composing/reviewing, not stored account data. Stored balances and Insights still use the privacy layer. No new eslint-disable annotation was added.
- Existing Penny brand tests were adapted to the approved new face geometry. Explicit anatomy checks were added, and reduced-motion coverage was retained through system/app wiring checks plus the actual browser mid-animation assertions. An initial automatic approval review rejected dropping the old motion assertion in favor of anatomy alone; that proposal was not executed. The final tests preserve both concerns.

## ROOT verification actually performed

All browser verification used fresh desktop Chromium contexts and synthetic request interception. No live account, token, child data or money operation was used. These are root results, not source's earlier passes.

| Command | Result |
| --- | --- |
| node node_modules/typescript/bin/tsc --noEmit | Exit 0 after root route generation. |
| node node_modules/vitest/vitest.mjs run | 37 files and 189 tests passed, including unchanged edge error/invocation, PIN/session, bypass, privacy and transfer guards. |
| node node_modules/eslint/bin/eslint.js with all touched components and --rule react-hooks/rules-of-hooks:error | No hook violations. Two AppShell formatting errors were fixed; its rerun returned 0 errors. Three Fast Refresh export warnings remain across AppShell, PennyMascot and app-icon. |
| node node_modules/vite/bin/vite.js build | Passed; final run reported built in 3m 55s and the existing greater-than-500-kB chunk advisory. |
| deno test --no-lock --allow-read --allow-env supabase/functions | 65 passed, 0 failed. These fake-admin tests include token hashing, expiry, correct per-device/all-device revocation, ownership, rate limits and fail-closed behavior. No database was changed. |
| Existing analysis/scan-client-boundaries.mjs, executed with its report destination redirected into analysis/private/reference-ui-integration | Passed: 90 build files, no forbidden bypass/provider strings; AI disclosure present. The pre-existing tracked scan report was not overwritten. |
| node tests/runtime/reference-fidelity.mjs | Child and parent passed; exactly three transfer submissions per mode across wrong PIN, expired PIN and success. Business errors use the real HTTP 403 status. Composition/review send nothing; review-back retains data; invalid/fractional/over-limit/zero and positive-insufficient amounts, note length, no sibling, pending cancellation lock, repeated final taps, server-confirmed success, moved links and accessible Insights masking were checked. |
| node tests/runtime/root-boundaries.mjs | Passed browser Back from Tabung to More, server logout of specific synthetic row A, continued validity of row B, redirect on B revocation, and parent loading/signed-out/signed-in/expired-PIN branches. Evidence records specific row IDs and revoked_at timestamps rather than session counts. |
| node tests/runtime/statement.mjs | Passed root's existing Print / Save PDF invocation and privacy masking with root's statement response shape. Source-only direct PDF download and print-iframe assertions do not describe root and are not claimed. |
| node tests/runtime/design-nested.mjs with width 390, both themes, relevant child/parent control labels | 22 checks passed, no failures, including automated accessibility and minimum target measurements. |
| node tests/runtime/penny-fidelity.mjs | Passed light/dark static rigs, 84 frames, two simultaneous instances, rapid state changes, immediate reduced-motion settling, offscreen interruption/reentry and later meaningful events. Live playback recorded 182 samples. |

All seven root layout matrices completed with 70 cases and zero failures each (490 unique screen/theme/width/state cases), including normal, empty, error, loading, long, masked and text200. The separate seven-screen/two-theme accessibility audit completed 14 cases with zero failures. The normal matrix was refreshed after the final shell changes. Screens at 200% font size were visually inspected at 390px light and 360px dark: transaction descriptions retained readable width, amounts moved to their own rows, the secondary balance stayed intact, Transfer labels stayed readable, and Settings text wrapped without narrow letter columns. No SQL migration replay or persistent database test was run: there were no server/schema changes, and database operations were outside this task. The prior source's physical-device and PDF results are not substituted for root evidence.

## Transient failures and corrections

The first sandboxed Vitest run could not rename its cache files (EPERM) and executed no tests; the authorized rerun passed. TypeScript initially rejected the new route before root regeneration. Copy Guard rejected a new visible em dash, which was replaced by the normal masked placeholder. Two old mascot markup assumptions were updated with preserved motion/anatomy coverage. Deno's cached-only attempt lacked a standard assertion import; the normal test run fetched that public dependency and passed.

Cold root rendering exceeded the source helper's one-second readiness limit and some 30-second navigations. The local helper now tolerates cold compilation and enforces the exact port; only duplicate test servers created by this task were stopped. Source-only nested loan/signature selectors were excluded from the explicitly selected relevant-control run; the 22 reported checks are the root controls actually tested, not all source nested flows. An initial dock-label contrast failure was fixed in UI markup and the accessibility/nested reruns passed. Later manual inspection caught overlapping Wallet action labels and a trailing balance digit wrapped at 360px/200% text, despite zero document overflow. Minimal CSS now wraps the action tabs and fits the primary amount on one line. The matrix gained explicit tab overlap/text overflow and amount line-count guards, and the transfer/browser harness gained a direct 360px/200% balance assertion. Affected normal, long and text200 matrices were rerun; the 14-case accessibility audit and production build were repeated after this correction.

An extra signed-out-parent test initially assumed a redirect. Committed root's parent layout instead returns its unauthenticated outlet. The assertion was aligned to that unchanged branch and verifies that no privileged request or authenticated shell is produced. Auth behavior was not changed. The statement harness initially assumed source's newer exporter and then needed root render readiness; the final check targets only root's existing print/save behavior.

## Evidence and limits

Fresh evidence is under test-results/root-reference-ui/, separate from protected analysis/ui-polish/. The design folder contains the normal/state matrices, accessibility results, five-screen-comparison.png and self-contained HTML. Its penny subfolder contains light/dark pose sheets, individual frames, frame-strips.png and HTML, verification.json and playback-samples.json. Nested control evidence is under nested/; per-row and parent-branch evidence is under boundaries/; root print/privacy evidence is under statements/. These synthetic images and reports remain local ignored artifacts.

The exact historical three-hand incident was not reproduced. Reviewed new-rig frames have two arms, but no claim is made that every historical SVG or animation ZIP was cleared. Real iOS/Safari, Android keyboards, screen-reader use and physical OS text scaling remain untested. Browser 200% font scaling does not establish all physical-device behavior. Durable server idempotency or network-replay guarantees were not added or newly established. Existing Fast Refresh and build large-chunk advisories remain. Root's existing statement UI was preserved; source's newer PDF engine was deliberately not integrated.


## Final preservation and local commits

The initial route-tree patch is retained in analysis/private/reference-ui-integration. All 36 protected dirty tracked files are byte-identical to their initial hashes: 34 UI-polish PNGs, analysis/ui-polish-results.json and supabase/.temp/cli-latest. The source worktree remains clean at 848f0f1. The supplied untracked handoff, documentation, mascot, scratch, submission, HyperFrames and planning artifacts were not edited, moved, deleted or committed. The route tree is the approved exception and was regenerated. No committed server file differs from 0c5f007; the only existing working-tree Supabase change remains the untouched CLI cache.

Local integration commits:

- 000c75c — original-style Penny rig and preserved motion/anatomy coverage.
- f883541 — reference banking layouts, deliberately adapted support modules, self-hosted fonts, navigation and period tests.
- 5520d56 — root-specific synthetic browser harnesses and removal of a redundant theme import.
- 32e0a98 — visually discovered large-text layout corrections and stronger overlap/amount regression guards.

This report is committed separately after those four changes. The live branch codex/local-upgrade-rehearsal is still 0c5f007. Nothing was pushed or deployed. The owner decision on the two excluded migrations remains pending and was not acted upon.

## Reproduction details

Run commands from the destination ROOT. The seven-state matrix was run with CENTSIBILITY_UI_ROUTES set to /kid,/kid/wallet,/kid/transfer,/kid/insights,/parent/settings,/kid/more,/parent/transfer and CENTSIBILITY_UI_STATE set in turn to normal, empty, error, loading, long, masked and text200. Each invocation was node tests/runtime/design-matrix.mjs. The accessibility run used the same route filter and CENTSIBILITY_UI_AUDIT=true. The normal run was refreshed once after the shell adjustments.

The nested run used CENTSIBILITY_UI_WIDTHS=390, CENTSIBILITY_UI_THEMES=light,dark, CENTSIBILITY_UI_AUDIENCES=kid,parent, and CENTSIBILITY_NESTED_LABELS=request-withdrawal,wallet-loan,transfer-amount,transfer-review,transfer-pin,settings-My-profile,settings-Children-avatars,settings-Dashboard-PIN,settings-Sound-&-appearance,settings-Hibah-preferences,parent-transfer-amount, followed by node tests/runtime/design-nested.mjs. All seven adapted runtime scripts also passed node --check syntax checks.

The boundary scan was executed without changing the tracked existing report:

```powershell
node --input-type=module -e "import fs from 'node:fs';const src=fs.readFileSync('analysis/scan-client-boundaries.mjs','utf8').replace('analysis/client-boundary-scan.json','analysis/private/reference-ui-integration/client-boundary-scan.json');await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'));"
```

The local-only summary is test-results/root-reference-ui/verification-summary.json. Synthetic screenshots and private checkpoints are intentionally not committed. No physical-device, screen-reader, new server-idempotency or production verification is claimed.
