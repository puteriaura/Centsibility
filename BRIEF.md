# Landing page redesign

## Approved application revision — 9 October 2026, Asia/Kuala_Lumpur

Status: approved by the owner with “Plan approved, start working”. This revision adds to the earlier landing brief; unrelated requirements below remain intact.

Goal: make Market understandable and mobile layouts consistent, add working appearance settings, and apply purposeful motion throughout the child and parent application.

Users: existing children and parents on mobile, with desktop support.

Must-have: maintain a selected verified catalogue, expand selectively toward 30–40 instruments only with dated screening evidence and provider coverage; explain that absent symbols are outside the learning catalogue, not a negative screening result. Remove developer quota counters from child UI and repeated price-state text. Keep closed/stale/unavailable separate. Remove the entire Card tips carousel and pagination, replacing it with one compact Penny tip and retaining other explanations in Help. Fix shared spacing, safe areas, bottom navigation clearance, and the Market sheet's scrolling/header/footer behavior. Add Light/Dark/System appearance, default System, persisted locally with shared color tokens and no first-load flash. Add an independent Reduce animations setting that always respects system reduced motion. Apply brief, calm motion to shared navigation, controls, sheets, feedback and content updates; reuse Penny expressions for rare confirmed achievements. Keep monetary amounts immediate and accurate, and never imply server success before confirmation. Preserve the requested ShiningText design and actual request lifecycle, adding accessible reduced-motion behavior.

Constraints/stack: existing React, TanStack Router, Tailwind, CSS variables and framer-motion; static Tailwind strings; no new motion or theme package. Preserve PIN-gated card details and exact 30-second auto-hide, parent controls, focus handling, keyboard interactions, Recap tapping/holding/back/close, and original financial rules. Do not modify committed migrations. Any catalogue schema/data addition uses a new forward migration.

Data/security/integrations: device-local appearance and motion preferences contain no account information. Retain Twelve Data's shared 15-minute quote cache, visible-row loading and conservative quota limits. Screening sources and dates are mandatory for new moon badges. No live child AI tests or credential extraction.

Deployment: local implementation and review before the remaining frontend release; this revision does not authorize a new remote schema operation or release of incomplete UI work.

Definition of done: focused component/unit checks, client/server types where relevant, production build, screenshots and interaction checks at 360, 390, 430 and 1440 pixels in Light/Dark and reduced motion, including keyboard/open-input layout and interrupted requests. Report CONFIRMED, SUSPECTED or BLOCKED findings and unresolved provider/runtime access limits.

Out of scope: whole-market search, streaming prices, Fund engine changes, new payment features and extra dependencies.

Assumptions: [assumption] keep Centsibility cobalt/Penny branding, current typography and existing page flows; [assumption] one compact daily-limit tip replaces the slider. Catalogue target is conditional on actual evidence, not permission to invent screening status.

Open risks: provider coverage/entitlement and display permissions require verification; mobile browser keyboards and safe areas differ by device; existing unrelated working-tree files must be preserved.

Status: implementation authorized by the user's direct request to read, explain, then implement. No separate approval requested, following the router's existing-authorization override.
Date: 7 October 2026, Asia/Kuala_Lumpur.

## Goal
Redesign the landing page so it feels deliberately designed rather than generic AI output.

## Users
[assumption, based on current app] Malaysian families; young savers aged 6 to 17 and their parents.

## Must-have
Break repetitive layouts; vary structure, scale, and density. Use one dominant color, at most one accent, and neutrals. Choose distinctive display and body fonts, excluding Inter, Roboto, Poppins, and system defaults. Use purposeful animation, subtle hover states, and specific app copy. Keep content and sections unless clearly dead weight; disclose cuts. Work on mobile.

User-authorized revision, 7 October 2026: add animations and a background image or video, with no humans in the image. [assumption] Use a custom photograph of a bicycle in a park as the hero background; choose an image over video for fast loading and a calm visual treatment. Add a short coordinated hero entrance and tactile button feedback. Preserve readable copy, reduced-motion behavior, mobile layout, and existing app logic.

User-supplied reference, 8 October 2026: https://www.aeonbank.com.my/ is the initial visual reference for the whole app. Apply its product-led visual rhythm to the landing page: generous whitespace, alternating copy and large product examples, clear pill actions, strong brand navigation, and expandable supporting details. Preserve Centsibility's own cobalt identity, fonts, content, no-human imagery, and existing application behavior. Dashboard redesign remains outside this landing-page task.

## Later/out of scope
App logic, authentication, finance calculations, new features, and dashboard redesign.

## Constraints
Keep existing stack and login destinations. [assumption] Preserve the established design system's cobalt and Red Hat Display/Text pairing. [assumption] Calm, encouraging, concrete voice. Keyboard focus, accessible landmarks, readable contrast, and reduced-motion support.

## Stack
Existing React, TanStack Router, Vite, Tailwind, and CSS. No new dependencies.

## Data and security notes
No data or security changes. Clearly label illustrative amounts. Avoid unsupported certification claims and guaranteed reward language.

## Integrations
Existing Google Fonts integration; no new integrations.

## Deployment
Local implementation and preview only.

## Definition of done
Updated landing components; responsive visual review; build, type, lint and existing unit checks. App logic untouched.

## Assumptions
- [assumption] Infer audience and product from existing page and repository.
- [assumption] The savings workbook motif fits the family financial education product.
- [assumption] Remove the local-only email form because it saves nothing and falsely implies an invitation will be sent; retain the closing CTA with existing sign-in routes.

## Open risks
Google Fonts needs network access. Existing unrelated working-tree changes and check failures must be reported without modifying them.


## Approved missing-price exception — 9 October 2026

The owner approved one initial quote fetch while the market is closed when a selected instrument has no cached quote, with a clear market-closed label. The exception applies to instrument details only; list browsing and existing cached prices still do not refresh while closed. Provider quotas remain enforced. This is implementation approval, not remote deployment approval.
