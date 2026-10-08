# B3 corrected visual verification — PARTIAL

8 October 2026. **PARTIAL** is the overall runtime sign-off. These browser checks observe the running local app with synthetic demo data and every non-local request blocked. They do not verify a real child account, deployed catalogue, PIN backend, or live AI provider.

| Width | Market | Recap | Card |
| --- | --- | --- | --- |
| 360px | CONFIRMED PASS | CONFIRMED PASS | CONFIRMED PASS |
| 390px | CONFIRMED PASS | CONFIRMED PASS | CONFIRMED PASS |
| 1440px | CONFIRMED PASS | CONFIRMED PASS | CONFIRMED PASS |

**CONFIRMED:** Market's investment entry control is visible before opening the picker. The picker asserts at least one visible catalogue row or a visible explicit state before screenshot capture. The empty search is browsable. `nvda` asserts a matching row or an explicit not-in-list/failure state; this synthetic check does not resolve the real backend NVDA report.

**CONFIRMED:** Recap tap changes the screen-reader slide index from 1 to 2. Holding for 600ms leaves both index and progress unchanged. Release after a hold does not count as a tap. Resumed playback advances 2 to 3, back changes 3 to 2, and close removes the story and index and restores the open control. Hold should preserve the index, and close should remove it; requiring an index increment for those two actions would assert incorrect behavior.

**CONFIRMED defect and fix:** before the fix, resumed playback advanced 2 to 4 at all three widths. The progress state updater performed another state update inside it. React Strict Mode invokes updater functions twice, so this side effect advanced the slide twice. Progress now uses a pure updater; a separate effect handles slide completion. The final run asserts 2 to 3 at every width.

**CONFIRMED:** Card's fictional full number is initially absent, appears after the synthetic demo PIN, remains visible at 29 seconds, and is absent at exactly 30 seconds using Playwright's controlled browser clock. This is a real UI masking assertion with controlled time, not a real PIN validation or wall-clock timing test.

Worker B's `visual-verification-v2.json` remains supplementary: it checks Market entry-page landmarks rather than catalogue rows, Recap titles rather than all hold/index assertions, and card timeout only at 360px. This report does not upgrade that evidence to complete sign-off.

**SUSPECTED:** writes to the watched handoff/output folder caused repeated development reloads during earlier runs. The isolated test server ignores `analysis/`, and browser outputs are written outside the workspace until the run ends. With those test-only controls and bounded screenshot waits, all nine final assertions pass. The normal dev server and production Vite configuration were left unchanged.

Evidence: `corrected-ui-results.json` contains 9 passes and 0 failures; `corrected-ui/` contains nine screenshots. TypeScript (`npx tsc --noEmit`) and the focused source whitespace check pass. No migrations changed.

To reproduce locally, start the isolated server:

```powershell
npx vite --config analysis/local-ui-vite.config.ts --host 127.0.0.1 --port 3011 --strictPort
```

Then run in another terminal:

```powershell
$env:LOCAL_DEV_URL = 'http://127.0.0.1:3011'
try { node analysis/verify-ui-assertions.mjs }
finally { Remove-Item Env:LOCAL_DEV_URL -ErrorAction SilentlyContinue }
```

The runner requires the installed Playwright package and local Chrome. It rejects non-loopback targets and blocks remote requests. Stop the isolated server after the run. The agent stopped its own isolated server after verification and did not stop the user's server on port 3000.
