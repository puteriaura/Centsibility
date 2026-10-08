# Offline Chat input verification

CONFIRMED: the actual `AIInputWithLoading` component and its actual resize hook pass isolated Playwright checks at 360px, 390px and 1440px. The runner bundles existing source with the installed esbuild dependency, injects it into an offline browser document, and aborts all network requests. No development server, database or AI provider is involved.

Checks at each width: expand with multiline content; enforce the 160px height cap; enable scroll overflow; shrink for short content; Shift+Enter inserts a newline; IME Enter does not submit; rapid duplicate Enter events submit once; busy state disables input and send button; completion clears the input and restores its empty height. All three widths pass. The fixture's delayed submit callback is synthetic and makes no provider calls.

The fixture includes minimal sizing CSS. It does not verify the application's compiled styles, surrounding layout, chat drawer, navigation, loading network behavior or full-page screenshots. These results supplement, rather than replace, the requested application visual verification. Full application visual verification remains BLOCKED BY NO RUNTIME ACCESS. Subsequent isolated Card reveal/timeout and Recap tap/hold/back checks pass as documented in `OFFLINE-CARD-RECAP-VERIFICATION.md`; they do not clear the full-application runtime blocker.

Run `node analysis/playwright-chat-offline.mjs`. Results are in `analysis/offline-chat-results.json`. No production Chat source was changed.
