# Offline Card and Recap verification

CONFIRMED: actual Card and Recap routes pass isolated Playwright behavior checks at 360px, 390px and 1440px. The actual privacy PIN sheet, numeric keypad and timing/pointer handlers run unchanged. The fixture replaces routing, account data, service responses, sound, icons and privacy/Penny provider boundaries. All network requests are aborted. No database or external provider is contacted.

Card checks at each width: sample details start masked; a failed synthetic PIN response leaves them masked; a successful synthetic response reveals them; they remain visible before 30 seconds; they hide after 30 seconds; a visibility-change event hides them. Playwright's virtual clock advances the actual 30-second timer. This confirms client behavior only, not backend PIN verification or concurrency.

Recap checks at each width: tap advances; hold pauses progress; releasing a long hold does not advance; Previous returns to the prior slide; Close dismisses the story. A separate 390px context with reduced motion confirms that automatic progress is disabled. Normal-motion pointer and hold checks use real browser timing.

All seven screen/context runs pass. Run `node analysis/playwright-card-recap-offline.mjs`; detailed results are in `analysis/offline-card-recap-results.json`.

The fixture has minimal CSS and synthetic data. It does not verify the application's compiled styles, imagery, complete navigation, real sessions or deployed services. Full-app screenshots and real-session interactions remain BLOCKED BY NO RUNTIME ACCESS. Together with the offline Chat checks, this verifies the requested interaction logic separately from full-app visual sign-off.

No production source, Fund code, migration or deployment changed. No UI defect was reproduced in these checks, so no speculative fix was made.
