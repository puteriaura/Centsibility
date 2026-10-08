# Production bypass boundary

**CONFIRMED:** bypass reads, writes and entry points already checked `import.meta.env.DEV`. Storage-key strings and parent demo-session constants were previously unconditional. They are now also behind that build-time flag, and the exported mock Edge response function rejects production calls directly.

**CONFIRMED:** `vite build` completed successfully. `node analysis/scan-client-boundaries.mjs` scanned 85 generated files: neither bypass storage key nor either parent demo bearer token occurred. The scanner also checks server provider settings and prompt markers. `client-boundary-scan.json` records the complete list and zero hits. A development build is not a release build and must never be published as production.

**CONFIRMED:** the production-mode unit test forges enabled storage flags and verifies both bypass predicates remain false, no storage is read or written, constants are empty/null, and both login bypass entry points reject. Nine tests pass, including server token shape tests.

**CONFIRMED:** every child session generator in `kid-finance` uses `randomHex(32)`. The authorization gate and `getKid` now require exactly 64 lowercase hexadecimal characters before database access. Demo tokens and login codes cannot satisfy that requirement, even if someone inserts them as session-token values. Parent operations use Supabase's `auth.getUser()` validation, not a demo-token branch. Source search found no server-side demo or admin bypass acceptance path. No migration was needed.

**BLOCKED:** deployed function behavior and deployed bundle contents were not checked. These findings concern reviewed source, an offline unit test and a local production build, not the remote application. The previously documented real Postgres gate remains closed.
