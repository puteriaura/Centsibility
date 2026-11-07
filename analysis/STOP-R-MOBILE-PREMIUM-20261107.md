# STOP R — responsive frontend

Phase R is ready for review on `feat/mobile-premium-20261031`. The branch contains the Release H source commit `d24cc481` and the release records through `988d1edd`. The Phase R work is in the working tree.

The phone keeps its bottom tabs. The same navigation becomes an 80 px rail at 768 px and a 240 px sidebar at 1180 px, with Send first and account controls in the rail. The shared shell sets the main width. Home, Investment and Insights use a 5:7 desktop split; child, investment and Tabung card lists use a 300 px minimum and 16 px gaps on wider screens.

Shared sheets become centered dialogs up to 560 px wide on tablet and desktop. Penny becomes a 420 px panel with the page still clickable beside it. The landing page was left as it was.

| Check | Result |
|---|---|
| TypeScript | Pass: `npx tsc --noEmit` |
| Vitest | Pass: 207 tests in 41 files |
| Copy and privacy guards | Pass: 3 tests in 2 files |
| Vite build | Pass: main entry 205.51 kB gzip; Vite reports its chunk size warning |
| Horizontal overflow | Pass: 96 route checks across 360, 390, 430, 768, 820, 1024, 1180 and 1440 px, in both themes |
| Enlarged text | Pass: 24 route checks at 200% text size, at 390 and 1440 px in both themes; dialog and Penny document width also checked |
| Overlays and input | Pass: 16 browser runs checked dialog and Penny geometry, Escape, return of focus, visible focus, sampled 44 px targets and donut hover and tap |
| Focused interactions | Pass: shared sheet changes layout on resize, nested Escape, profile from another route, Daily Wrap Escape, weekly chart and investment chart hover and tap |

The [screenshot gallery](private/stop-r/index.html) contains 36 images: parent home, kid home, Investment, Insights, Penny and a dialog at 390, 820 and 1440 px in light and dark. The [browser results](private/stop-r/checks.json) and [focused interaction results](private/stop-r/interactions.json) are in the same private folder. Screenshots use synthetic fixtures with identifying text and codes masked.

The [matrix check](check-mobile-premium-R.mjs) and [focused check](check-mobile-premium-R-interactions.mjs) ran against local Vite with process overrides `VITE_SUPABASE_URL=http://127.0.0.1:9` and `VITE_SUPABASE_ANON_KEY=offline`. The browser blocked requests outside the local server. No deployment, Supabase CLI, or git push was performed.
