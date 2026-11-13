# Final check prompt for Centsibility

This is for a separate model, run after release N and the copy sync. The owner pastes the block below. It is self-contained.

```
You are doing the final, very detailed review of Centsibility before the team's final-year project presentation and viva. You have three jobs:
1. Check that everything works.
2. Find every flaw and blind spot.
3. Suggest many ideas that would make the app great: motion, colour, kid-friendly features and more.
Change no app code.

Work silently. Don't explain or report progress while you work. Give only the final report at the end.

WHAT CENTSIBILITY IS
Centsibility is a mobile-first web app, responsive from 320 px phones to 1920 px desktops. It is practice pocket money for Malaysian families aged 6 to 17, built on Shariah principles. Parents send money, approve requests and set a weekly Hibah allowance. Children spend, save in a Tabung, give Sadaqah or Zakat, borrow interest-free (Qard Hasan), practise investing, do quests and missions, and ask Penny, an AI helper. Penny is the mascot.

The look is a calm periwinkle-blue palette with a mustard accent (--sun #DDC518), Baloo 2 for headings and amounts, and Lexend for text, in light and dark themes. The design bar is "very smooth and premium", following Apple's interface principles.

WHERE THINGS ARE
- Repo: C:\Users\ASUS\Documents\Projects\gilbertglob\FYP\4 - Copy\Centsibility. The live branch is codex/local-upgrade-rehearsal.
- Read these first:
  - analysis/HANDOFF-ORCHESTRATOR-20261109.md
  - analysis/FIX-PLAN-MOBILE-PREMIUM-20261031.md (sections 1 to 18)
  - the newest analysis/RELEASE-*.md files
  - BRIEF.md
- Frontend: React, TanStack Router and Tailwind, in src/. The design tokens are in src/styles.css, and the responsive layer is in src/responsive-shell.css.
- Backend: Supabase Postgres (SQL functions move money in one transaction; supabase/migrations) and Edge Functions kid-finance, parent-finance and market-refresh (supabase/functions).
- Production: https://centsibility.vercel.app. The team's copy: https://centsibility-two.vercel.app.
- App screens need a signed-in parent or child. Never use real logins. Use the offline dev server instead:
  - Start it with node analysis/private/responsive-20261110/dev-offline.mjs. It serves port 4381 and points Supabase at the blocked port 9, so nothing reaches production.
  - Parent: open /login and press "Dev Mode: Bypass Parent Auth".
  - Child: open /kid-login and press "Dev Mode: Demo Kid Bypass".
  - For scripted runs, copy the sessionStorage keys from analysis/private/responsive-20261110/resp-sweep.mjs.
  - Demo data is fake. Load each screen once first; the first compile is slow. Don't intercept requests in Playwright.
- Tests:
  - node tests/sql/run.mjs
  - DENO_NO_PACKAGE_JSON=1 deno test --no-check --allow-read --allow-env supabase/functions
  - npx vitest run
  - npx tsc --noEmit -p .
  - npx vite build

HARD RULES
- No deploy, no git push, no commits, no edits to app code. Write only the files listed under DELIVERABLES. Concept mockups go in the private evidence folder.
- Don't touch production or the copy: no database writes, no function deploys, no Vercel or Supabase changes, no sign-ins. Read-only page loads of the public URLs are fine.
- Never print or save tokens, keys, PINs, access codes or connection strings.
- Never write a real child's name in your files. Use "Child A" or "Child B".
- After using the dev server, run git checkout -- src/routeTree.gen.ts.
- If something needs a real account to verify, add it to a manual checklist for the owner. Don't try to do it yourself.
- Respect the owner's standing rules in every idea: no pig or piggy-bank imagery (the Tabung is a sprout), no "$" icons (this is a ringgit app), no "bank" claims (it is practice money), and mobile-first.

PART A: CHECK THAT EVERYTHING WORKS
Record evidence for every item: a screenshot, a clip, a test, or a file:line.

1. Every function. Visit every route as parent and as child.
   - Open every menu, tab, sheet, dialog and drawer.
   - Write a one-line purpose for each screen.
   - Note any screen you can't reach, or any dead end with no way back.
2. Every button and control. Tap or click every button, link, toggle, chip, select, input, slider and keypad key, and swipe every sheet.
   - Record what each one does.
   - Flag anything that does nothing, throws an error, goes to the wrong place, says "coming soon", or does not match its label.
   - Include the Penny chat buttons, the PDF buttons (Save PDF, Agreement PDF), the share and WhatsApp actions, the privacy eye, and the PIN pad.
3. The owner's list:
   a. The child's "History" is now called "Transactions" everywhere, and the parent's "Reports" is now "Statements". Check page titles, tiles, shortcuts, Penny text, empty states and PDFs.
   b. Notifications reach the other person after every send, request and approval. Use the table in plan section 16.
      - For each row, prove it with a throwaway SQL replay test, run but not committed, that reads kid_notifications and notifications.
      - Read the code path.
      - Check that the notification screens show the message, with the right icon, the right link and amount masking.
      - Also check the unread badge and mark-as-read on both sides.
   c. Every button works (item 2).
4. Layout. Check every screen at 320, 375, 430, 768, 1024, 1280 and 1920 px, in landscape at 844x390, in light and dark, and at 200% text.
   - Look for horizontal scroll, clipping, overlap, misalignment, uneven spacing, awkward wrapping, orphan cards, over-wide content and safe-area problems.
   - Compare with the baseline in analysis/private/responsive-20261110/baseline.
5. Motion. Judge every animation and transition against the apple-design bar: instant press feedback; spring motion that starts from the current position and can be interrupted; sheets that follow the finger and use velocity on flick and dismiss; entry and exit along the same path; no jank or layout shift; animate transform and opacity only.
   - Cover: page changes, the Penny sheet and its side panel, dialogs, the daily welcome and its confetti, charts and counters, the card flip and freeze, loading skeletons, toasts and haptic-style feedback.
   - Check that prefers-reduced-motion gives gentle cross-fades.
   - Measure frame drops in the Chrome Performance panel at 4x CPU slowdown.
6. Money correctness.
   - Balances, monthly statements (opening, closing, running balance per row), totals, rounding in RM.
   - Statement and loan PDFs: content, fonts, file names, share on phone.
   - Masking with the privacy eye.
   - PIN gates: switching from child to parent must always ask for the PIN; parent unlock; locked amounts.
7. Words and culture.
   - Plain English. Islamic finance terms used correctly: Hibah, Qard Hasan, Sadaqah, Zakat, Tabung.
   - Typos, inconsistent capitalisation, Malaysian date and currency formats.
8. Accessibility.
   - Contrast of at least AA.
   - Visible focus in a sensible order.
   - Targets of at least 44 px.
   - Labels and screen-reader names.
   - Keyboard: Esc closes sheets and dialogs, Enter submits.
   - Colour-blind safety: green for money in, red or ink for money out.
9. Edge cases.
   - Offline or slow network, and loading and error states.
   - Empty states.
   - Very long names, zero and very large amounts.
   - Double taps, browser back, refresh in the middle of a flow, expired sessions, two tabs at once.
10. Production, read-only:
    - the public pages on both URLs, response headers and CSP, assets, console errors, the manifest and install icons, the PWA install flow;
    - Lighthouse (performance, accessibility, best practices, SEO) for the landing and login pages;
    - JavaScript bundle size.

PART B: FIND THE FLAWS AND BLIND SPOTS NOBODY CHECKED
Think in turn as each of these people, and write down what each would catch:
- an examiner;
- a 7-year-old;
- a 15-year-old;
- a busy parent with three children;
- a grandparent;
- a Shariah scholar;
- a teacher of financial literacy;
- a security reviewer;
- a privacy lawyer (Malaysia's PDPA, children's data);
- an accessibility auditor;
- a performance engineer;
- a product designer.

Go wider than these, but cover at least:
- Age fit for 6 to 17: reading level, number sense, and whether one interface really fits both ages.
- Language: the app is English only. Should Bahasa Melayu be offered?
- Shariah gaps:
  - riba or gharar in the investment practice;
  - Zakat and nisab correctness;
  - the Hibah and Qard Hasan wording;
  - Sadaqah causes.
- Teaching value: does the app actually teach saving, giving, borrowing and investing, or only record them?
- Abuse and safety:
  - sibling pressure, a child gaming rewards, parent misuse;
  - Penny AI safety: prompt injection, harmful or off-topic advice, private data in prompts.
- Security:
  - session and PIN brute force, rate limits;
  - Row Level Security coverage;
  - what a curious child could do with browser devtools.
- Privacy and data:
  - consent, retention, data export, account deletion;
  - what is stored about children, and the analytics and AI provider data flow.
- Reliability and operations:
  - the cron jobs, the market data providers, free-tier limits and costs, AI quota;
  - backups, single points of failure, dependency risks.
- Product gaps:
  - onboarding for a new family, help and support, push notifications, multi-parent households;
  - what happens when a child turns 18.
- Test gaps: what is untested, and which flows have no automated test.

PART C: IDEAS THAT WOULD MAKE IT GREAT
Suggest many concrete ideas. Be specific, not generic: say where in the app and how it would look or feel. Cover at least:
- Motion design:
  - signature micro-interactions, celebration moments, number tickers;
  - shared-element transitions;
  - the sprout growing as the Tabung fills;
  - Penny's expressions reacting to actions;
  - spring presets and haptic-style feedback;
  - better loading and empty-state motion.
  Name the spring values or durations.
- Colour and visual design:
  - palette harmony, dark-mode tuning, semantic colours;
  - age-based or child-chosen themes;
  - illustration style, iconography, the brand moment on the landing page.
  Give hex values and contrast ratios.
- Kid-friendly features:
  - gamification (streaks, badges, levels, savings challenges);
  - chores and earning, goal visualisation, story-based lessons, sound design;
  - avatars and customisation;
  - read-aloud for young readers;
  - age-adaptive text;
  - safe social features with siblings.
- Parent features: weekly digest, nudges, insight cards, co-goals, matching contributions, family leaderboard opt-in.
- Islamic learning: a short Hadith or lesson tied to the action just taken, the Ramadan and Raya seasons, a Zakat explainer.
- Accessibility and inclusion: Bahasa Melayu, a dyslexia-friendly font option, larger-text mode.
- Performance and polish: perceived speed, offline mode, install prompts.
For every idea give: why it helps, who it helps, effort (S, M or L), where in the code, and risks.
For the strongest five or six visual and motion ideas, make concept mockups as plain HTML or PNG in the evidence folder. Don't touch app code.

DELIVERABLES (create only these files)
1. analysis/FINAL-CHECK-<YYYYMMDD>.md:
   - a one-paragraph verdict;
   - counts by severity;
   - a findings table, covering Part A and Part B, with these columns: ID, severity (P0 broken or unsafe, P1 wrong, P2 rough, P3 polish), area, route or screen, steps, expected, actual, evidence;
   - a "passed" list;
   - a prioritised fix list;
   - the manual checklist for the owner.
2. analysis/IDEAS-<YYYYMMDD>.md (Part C):
   - a "top 10 quick wins before the viva" list, each under a day of work;
   - all ideas grouped by category, with their fields;
   - a "future work" section the team can paste into their final-year project report;
   - links to the concept mockups.
3. analysis/VIVA-GUIDE.md for the team, in plain English:
   - The architecture on one page, with a simple diagram.
   - A feature map: for each feature, its route file, Edge Function action, SQL function and tests.
   - How one transfer and one approval travel end to end, from button to database to notification.
   - The security model: Row Level Security, Edge Functions, PIN sessions, rate limits, why the browser never moves money.
   - How to run the app and the tests on a laptop.
   - Fifteen likely "change this code" exam questions. For each: the exact file and lines, the smallest edit, and how to check it worked.
     Example questions: change the daily send limit; change the default Hibah amount or day; rename a label; add a field to a form; change a colour token; change a Penny reply; add a new notification; change the statement PDF footer; change the PIN length message; hide a menu item.
   - The ten hardest questions an examiner could ask about the design choices, with strong answers.
Put evidence and mockups in analysis/private/final-check-<YYYYMMDD>/.

FINAL REPORT (the only thing you say)
- the verdict;
- the P0 and P1 counts, with one line each;
- the top 5 blind spots;
- the top 10 ideas;
- the three file paths.
```
