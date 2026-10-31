# STOP A: mobile premium fixes

31 October 2026. Phase A only. Branch: `feat/mobile-premium-20261031`, cut from ROOT tip `8adc741` (including the updated plan).

## Changes

- A1: Added the global 16 px form-control floor and used the shared Input for investment search. Pinch zoom remains enabled.
- A2: Zoomed visual viewports use layout height with zero offset/inset. Added a regression test for zoom in and out.
- A3: Penny closes through Vaul before navigating on its close-completion callback. Path changes also close the drawer.
- A4: Restored the greeting when cached conversations omit it; retained the existing greeting rendering for both modes. The drawer body reserves at least 40% of the sheet.
- A5: Wrapped the BalanceCard tag in an inline span to preserve spaces around nested Money values.
- A6: Added the 44 px, no-drag external holdings control and dated screening copy using the shared date formatter.
- A7: Reused the privacy control as HideAmountsButton, shared by BalanceCard, Investment, Goals and Wallet. Kid/parent home and Insights inherit it through BalanceCard. The existing unlock path remains enforced.
- A8: Shares a PDF File where supported, silently handles cancellation, and falls back to saving when sharing is unavailable or fails. Added one runnable share/cancel/fallback test.

## Implementation finding

Vaul 1.1.2 does not call its onAnimationEnd callback for a controlled open prop change alone. The planned anchor plus preventDefault/closePenny left navigation pending in the browser test. The full-chat control is therefore a button inside Drawer.Close. That invokes Vaul's own close path and schedules the callback without an arbitrary application timeout. Both the initial failure and corrected behavior were checked offline.

## Checks on final source

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | PASS |
| `npx vitest run` | PASS: 40 files, 201 tests |
| Copy and privacy guards, separately rerun | PASS: 2 files, 3 tests |
| `npm run build` | PASS; existing >500 kB chunk warning remains |
| Client boundary scan | PASS: 100 build files; no forbidden bypass/provider strings; AI disclosure present |
| `git diff --check` on source/tests | PASS |
| A3, offline browser | PASS: parent and kid, normal and reduced motion, 390 x 844 touch emulation |

Each A3 case reached the full-chat route, removed every penny-drawer__content node, cleared the body's inline pointer-events style, and accepted text in the composer. The greeting was visible and the sheet body met its 40% height floor. Results are in `mobile-premium-A-browser.json`; the repeatable check is `check-mobile-premium-A.mjs`.

The direct Vite dev-server test used process environment VITE_SUPABASE_URL=http://127.0.0.1:9 and VITE_SUPABASE_ANON_KEY=offline. External browser requests were also blocked. Initial dev-server runs stalled on dependency discovery/cache loading; a disposable config with an isolated cache and this app's explicit tsconfig recovered the dev server. An offline development-build Vite preview independently passed the same four cases. Disposable files remain outside the commit under analysis/private.

The RM grep audit found account displays using Money or useMoney formatting. Existing documented exceptions remain for typed amounts, public limits/fees, toasts, Penny context, and static marketing/practice examples; the privacy guard passes. This is not a claim that every literal RM string in the repository is a Money component.

Main production entry before B9: 687.30 kB, gzip 205.02 kB (Vite output). Record a fresh before/after measurement when B9 starts.

## Remaining acceptance and handoff

The owner's iPhone checks remain pending: typing without zoom, kid sheet layout, the source tap, and the native PDF share sheet. No physical-device or screen-reader pass is claimed.

Phase B has not started. On continue, reread section 5 of the updated plan, including B9. Phase C is outside this branch's scope. No deployment, Supabase CLI, or push was run. Existing private screenshots and unrelated working files were not included.
