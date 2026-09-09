# Pipeline: Mobile App

## Signals

- "mobile app", "iOS app", "Android app", "build me an app for iPhone/Android"
- "React Native", "Flutter app", "cross-platform app"
- names an app with a phone-native surface (camera, push notifications, home
  screen icon, App Store/Play Store)

**Nearest-neighbor pipelines this could be confused with:** Full-Stack App
(web) — the distinguishing question is "does this need to be installed from
an app store and use native device APIs, or does a website satisfy it?" A
mobile app that also needs a custom backend API doesn't duplicate Full-Stack
App's Backend stage — see Stage 5 below, which hands off to it.

## Stages

### Stage 0 — Intake / Clarification

**Purpose:** turn a rough ask into a scoped brief, same role this stage
plays in every pipeline.

**Done when:** the app's deliverable, primary users, and success condition
are each stated in one sentence.

**Skills:**

| Skill | Relationship | Why |
|---|---|---|
| `prompt-optimizer` | parallel | rewrites the raw ask before downstream stages act on it |
| `product-lens` | parallel | pressure-tests the "why" before build effort starts |
| `intent-driven-development` | parallel | scoped acceptance criteria, most load-bearing for anything touching payments, health data, or device permissions |

### Stage 1 — Platform Decision

**Purpose:** the one decision that fans out into every later stage's
alternatives — pick it deliberately, not by default.

**Done when:** exactly one platform strategy is named and stated with a
reason, not left implicit.

**Skills:**

| Skill | Relationship | Why |
|---|---|---|
| *(no dedicated skill — a judgment call)* | decides Stage 3's alternative | native iOS (deepest platform integration, iOS-only), native Android/Kotlin (deepest Android integration), Flutter (one codebase, both platforms, near-native performance), React Native (one codebase, web-team-friendly if the team already knows React). Ask directly if the user hasn't said, rather than guessing from vague framing. |

### Stage 2 — Design

**Purpose:** the interface and visual language the implementation will follow.

**Done when:** screens/flows are named and platform-appropriate motion/visual
conventions are set, not left to whatever the framework defaults to.

**Skills:**

| Skill | Relationship | Why |
|---|---|---|
| `imagegen-frontend-mobile` | parallel | premium app-native screen concepts, phone-mockup framing |
| `apple-design` | parallel — conditional | iOS/native-feel motion and interaction conventions; relevant even for Flutter/RN apps targeting iOS, not just native Swift builds |
| `liquid-glass-design` | parallel — conditional | iOS 26+ only — the current-generation glass material system |
| `ios-icon-gen` | parallel — conditional | app icon asset generation; iOS-specific, no equivalent found in this library for Android adaptive icons — flag the gap rather than silently skipping it |

### Stage 3 — Implementation

**Purpose:** working code matching Stage 2's shape, on the platform Stage 1
chose.

**Done when:** the app runs on a simulator/device and exercises the golden
path end to end.

**Skills:**

| Skill | Relationship | Why |
|---|---|---|
| `swiftui-patterns` + `swift-concurrency-6-2` + `swift-actor-persistence` + `swift-protocol-di-testing` | alternatives (as a bundle) | native iOS — these four are not competing with each other, they're the full native-iOS bundle; the "alternative" is this bundle vs. the other three rows |
| `kotlin-coroutines-flows` + `compose-multiplatform-patterns` + `android-clean-architecture` | alternatives (as a bundle) | native Android / KMP bundle |
| `dart-flutter-patterns` + `flutter-dart-code-review` | alternatives (as a bundle) | Flutter bundle — patterns for building, the review skill for checking it regardless of which state-management library the project uses |
| `react-native-patterns` | alternatives | React Native — Expo Router, state separation, TanStack Query, native APIs |
| `foundation-models-on-device` | parallel — conditional | iOS 26+ only, only if the app needs on-device LLM features |

### Stage 4 — Backend (conditional, hands off)

**Purpose:** server-side logic and data, if the app needs any beyond local
storage.

**Done when:** the API the app calls is live and matches the contract the
app expects — but this stage's actual work belongs to another pipeline.

**Skills:**

| Skill | Relationship | Why |
|---|---|---|
| *(none — hand off)* | depends: none, blocks Stage 5 if incomplete | most apps needing a custom backend should route to the Full-Stack App pipeline's Backend stage (Stage 3 there) rather than re-deriving framework alternatives here — an API is an API regardless of which client calls it. Skip this stage entirely for a local-only or backend-as-a-service app (e.g. Firebase/Supabase direct from the client). |

### Stage 5 — Testing

**Purpose:** confidence the app works on-device, not just "it compiled."

**Done when:** the golden path has been driven on a real simulator/device at
least once, and any tests that exist pass.

**Skills:**

| Skill | Relationship | Why |
|---|---|---|
| `swift-protocol-di-testing` | depends: Stage 3 (native iOS only) | protocol-based DI/mocking testing — already covered if native iOS was chosen; **no equivalent dedicated testing skill exists in this library for Flutter or React Native** — flag this gap in the Skill Ledger rather than silently proceeding without one |

### Stage 6 — Deployment

**Purpose:** the app reaches an actual device outside the build machine.

**Done when:** a build is installable via TestFlight/internal testing track
or equivalent, not just building locally.

**Skills:**

| Skill | Relationship | Why |
|---|---|---|
| `deployment-patterns` | parallel | CI/CD and release process, generically — **no app-store-submission-specific skill exists in this library**; flag this gap too rather than treating `deployment-patterns`' generic guidance as full coverage |

## Cross-cutting (not stage-bound)

- `coding-standards` — baseline conventions across whichever language Stage 1 selected
- `error-handling` — cross-cutting within implementation
- `git-workflow` — commit conventions throughout

## Notes

- Stage 3 is a clean example of **bundled alternatives**: the four rows
  aren't four independent skills to individually include/exclude, they're
  four *bundles*, and the alternative choice is which bundle, not which
  skill within it.
- This pipeline has two honest, named coverage gaps (Stage 5's testing and
  Stage 6's app-store deployment) rather than stretching an
  adjacent-but-not-quite-right skill to cover them. A Skill Ledger entry of
  "no matching skill — gap, not exclusion" is a legitimate row, and more
  honest than pretending `deployment-patterns` fully covers App Store /
  Play Store submission mechanics it doesn't actually address.
- Stage 4's hand-off to Full-Stack App is the same mechanism as that
  pipeline's own Stage 5 hand-off in `marketing-campaign.md` — a recurring
  pattern, not a one-off: pipelines should reference each other's stages
  for shared concerns instead of each maintaining its own copy.
