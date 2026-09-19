---
name: ux-patterns
description: Reference for 76 senior-designer UX/UI patterns — interaction, forms, feedback, visual, motion, navigation, and content — covering buttons, forms, tables, modals, notifications, motion timing, color, typography, layout, and conversion psychology. Use this whenever building, reviewing, or critiquing any UI — components, pages, design systems, dashboards, or full apps — even if the user doesn't say "UX" or name a pattern explicitly. Trigger on requests like "build a settings page," "make this look premium," "add a dropdown/modal/toast/table," "review my landing page," "why does this look cheap," "critique this design," or any frontend/design-system work.
metadata:
  origin: web (designmotionhq.com/patterns)
---

# UX Patterns

A reference of 76 concrete UX/UI patterns pulled from the "UX patterns, broken down" library at designmotionhq.com — the same canon behind that project's Instagram breakdowns. Each pattern has a load-bearing insight (with real numbers: timings, contrast ratios, pixel values) and a Do/Don't pair. This skill's explanations are written independently, not copied from the source — see **Sourcing** at the bottom.

Full write-ups live in seven reference files, one per category. Most tasks only need one or two files open at once — you rarely need all seven.

## When to Use

- **Building any interface component** — a form, a table, a modal, a nav, a toast, a card — where getting the small details right (timing, states, hit areas) is the difference between "works" and "feels good."
- **Reviewing or critiquing a UI** — a screenshot, mockup, or described flow — and the feedback needs to be concrete ("your toast is centered, move it bottom-right") rather than a vibe check.
- **Diagnosing "this looks cheap" or "this feels off"** — most of these patterns exist specifically to name what generic or AI-generated UI gets wrong.
- **Answering a direct question about a named pattern** — "how should date pickers work," "what's the right toast dismiss timing," "how do I do bulk selection properly."
- **Building a design system or component library**, where consistency across states (default/hover/focus/error/loading/disabled) matters more than any single screen.

## Quick Index

Skim the one-liners below, then open the reference file(s) that actually cover the task — don't load all seven for a single-component question.

### Interaction — `references/interaction.md`
| Pattern | In one line |
|---|---|
| CSS `:has()` Selector | The parent selector — style a container from its own children's state, no JS. |
| Bulk Actions | Header checkbox needs three states; selection lives in app state, not the DOM. |
| Disabled Buttons | Keep it enabled, validate on click, and name what's blocking submit. |
| Hover Trap | Never hide a primary action behind hover-only — touch has no hover. |
| Behind the Button | Client validation is for speed; server validation is for trust. |
| Inline Editing | Editable text needs a whisper affordance and identical geometry mid-swap. |
| Live Cursors | Interpolate positions to 60fps; lock elements the instant they're selected. |
| Destructive Actions | Red is a budget — spend it only on deletion, and name the verb on the button. |
| Context Menu | Measures before opening, groups by intent, survives a diagonal move to a submenu. |
| Drag and Drop | Confirm pickup with scale + shadow + tilt; show the drop target before release. |
| Dropdown Design | 48px trigger, flips on edge, animates ~150ms, full keyboard support. |
| Peak-End Rule | People remember the most intense moment and the ending, not the average. |
| Range Sliders | Fill the track, expand the hit area, snap to steps, float the value. |
| Search Experience System | Descriptive placeholder, recent searches on focus, recovery from zero results. |
| Star Rating | Preview ahead of the cursor; render fractional stars for honest averages. |
| Tooltip Design | ~300ms delay, arrow anchor, flips on edge, dismissible from everywhere. |
| Swipe Actions | Invisible without a hint; destructive swipes need friction and a fallback. |
| Bottom Sheets | Anchors actions to the thumb-reachable zone; keeps the page visible behind it. |
| Color Picker UX | OKLCH next to hex, live contrast badge, memory of recent picks. |
| Command Palette | Fuzzy match, not exact substring; never opens to a blank void. |
| Filter Chips | Three visual states per chip; update the result count same-frame as the tap. |
| Accordion Disclosure | Can't animate `height: auto` — use grid rows or a measured pixel height. |
| Data Table | Tri-state sort, right-aligned numerics, whole-row selection target. |
| Modal Hierarchy | First question: does it block the user? That picks modal vs. sheet vs. popover vs. drawer. |

### Forms — `references/forms.md`
| Pattern | In one line |
|---|---|
| Settings System | Match apply-model to blast radius: instant toggles vs. explicit save for identity. |
| Autosave | Debounce writes (~800ms); never show "Saved" when it didn't land. |
| Date Pickers | Presets cover ~90% of cases; two months side by side for custom ranges. |
| Form Field States | Six explicit states — miss one (loading vs. disabled) and it's a bug. |
| Input Masking | Group digits, keep the caret in place, validate on blur, store raw. |
| Stepper Wizard | Chunk by context not count; validate inside each step, persist state. |
| Toggle Anatomy | Morphs over ~250ms, never snaps; four properties move together. |
| Form Validation Timing | Sweet spot is on-blur — not every keystroke, not only on submit. |
| File Upload UX | Percent + time remaining, inline retry, thumbnail as proof of the right file. |
| Password Field UX | Strength is entropy, not a checkbox tally; never block paste. |
| OTP Input | Model as one string; treat paste as the primary path, not an edge case. |

### Feedback — `references/feedback.md`
| Pattern | In one line |
|---|---|
| Doherty Threshold | 400ms is the line between "feels instant" and "user checks out." |
| Error States | Match surface to severity; every error needs an exit, never a dead-end OK. |
| Loading States System | Skeleton for known shape, spinner for short unknowns, progress bar for known % — nothing under 300ms. |
| Notification System | Four surfaces (toast/banner/modal/badge); severity picks the surface. |
| Zeigarnik Effect | Unfinished tasks nag at memory — leave one visible gap to invite return. |
| Undo UX | Undo beats confirmation; soft-delete with a recovery window. |
| Optimistic UI | Update instantly, reconcile in background — reversible actions only. |
| Skeleton Loading | Previews content shape so the brain parses layout before data arrives. |
| Toast Notifications | Bottom-right desktop, top-edge mobile, cap the stack at 3, pause on hover. |

### Visual — `references/visual.md`
| Pattern | In one line |
|---|---|
| De-AI Landing Hero | Five generated-UI tells (gradient blobs, adjective headlines) and their fixes. |
| Reverse-Engineered Linear | Density, flat surfaces, one accent color, visible shortcuts. |
| Charts That Lie | Y-axis starts at zero, chart type matches the question, no decorative gridlines. |
| Design System Kit | Semantic tokens, numbered scales, motion tied to intent. |
| Golden Ratio | 1.618 for spacing/type scales and 62/38 layout splits. |
| Grid System | 12-column grid, gutters set the mood, break it only after establishing it. |
| Shadow Elevation | Real depth is stacked shadows, not one drop shadow. |
| Visual Hierarchy | Size + color + contrast + whitespace + weight stack to make one focal point. |
| Z-Index Mastery | `z-index` needs `position`; stacking contexts are isolated universes. |
| Proximity Rule | Spacing alone groups UI — tighter within a group than between groups. |
| Gradient Design | Stay within 60° of hue travel or you get a muddy dead zone in the middle. |
| Icon Design Rules | Optical sizing, one grid, one stroke weight, one fill-vs-outline commitment. |
| Design Tokens | Name by meaning not value; three layers — primitive → semantic → component. |
| Color Accessibility | 4.5:1 body / 3:1 large text; never encode meaning with color alone. |
| Gestalt Laws | Closure, similarity, continuity, figure-ground, common region. |
| Border Radius | Inner radius = outer radius − padding; pull from one scale. |
| Dark Mode | Near-black base (not pure black), desaturated accents, opacity-tiered text. |
| Von Restorff Effect | Isolating one element against a uniform baseline is what makes it noticed. |
| Perfect Card | Padding, type hierarchy, layered shadows, and a hover lift — four changes. |
| Depth Layers | Layered shadows + parallax speed + z-translation on hover. |

### Motion — `references/motion.md`
| Pattern | In one line |
|---|---|
| Animation Timing | Entrances 200–300ms ease-out; exits faster than entrances; taps under 100ms. |
| Easing Curves | Linear = cheap; ease-out = safe default; spring = alive/premium. |
| Card Hover Anatomy | Lift with weight, cascade revealed actions, scale the image not the card. |
| Scroll-Driven Animations | `animation-timeline: scroll()` — the scrollbar as the animation controller, no JS. |

### Navigation — `references/navigation.md`
| Pattern | In one line |
|---|---|
| Navigation Patterns | Bottom tabs on mobile, persistent sidebar on desktop — match platform and depth. |
| Tabs System | Indicator slides not teleports; overflow scrolls, never wraps. |
| Focus States | Never `outline: none` without a replacement; trap focus inside modals. |
| Pagination | Cursor pagination for changing data; truncate page links; keep page in the URL. |

### Content — `references/content.md`
| Pattern | In one line |
|---|---|
| Empty States | Four kinds of empty (first-run/no-results/error/filtered), each with its own CTA. |
| Serial Position | People remember the first and last items in a list, not the middle. |
| Microcopy | Button labels name the reward, not the mechanic; errors offer the next move. |
| Landing Page Skeleton | Fixed order: Hero → Proof → Problem → Solution → CTA. |

## Running a UX Pattern Review

Don't namedrop every pattern that's vaguely related — pick the handful actually doing work on this specific screen, tie each one to a specific element, and give the number (timing, ratio, pixel value) rather than a vague gesture at "polish."

1. **Scan the surface type** and pull the patterns most likely to matter (starting points below).
2. **Open only the reference file(s) you need.** Most reviews touch two or three files, not all seven.
3. **Name the specific element**, not the general design — "the toast sits center-screen, blocking the form behind it" beats "notifications need work."
4. **Give the concrete fix**, not just the diagnosis — the pixel value, the millisecond range, the missing state.
5. **Flag trade-offs**, don't just pick a side — a modal that blocks vs. a popover that doesn't is a real trade-off between interruption and discoverability, not a universal right answer.

**Starting points by surface:**
- **Forms & checkout** → Form Field States, Form Validation Timing, Stepper Wizard, Autosave, Disabled Buttons
- **Tables & dashboards** → Data Table, Bulk Actions, Filter Chips, Loading States System, Skeleton Loading
- **Navigation & IA** → Navigation Patterns, Tabs System, Pagination, Focus States, Command Palette
- **Marketing / landing pages** → Landing Page Skeleton, De-AI Landing Hero, Serial Position, Von Restorff Effect, Microcopy
- **Design systems & component libraries** → Design Tokens, Design System Kit, Visual Hierarchy, Color Accessibility, Border Radius
- **Errors, empty states, loading** → Error States, Empty States, Doherty Threshold, Undo UX, Optimistic UI
- **Anything that should "feel premium"** → Reverse-Engineered Linear, Shadow Elevation, Perfect Card, Animation Timing, Easing Curves

## Sourcing

These 76 write-ups are drawn from the pattern library at [designmotionhq.com/patterns](https://www.designmotionhq.com/patterns) — a free, ongoing collection of UX breakdowns (paired with Instagram video reels at [@designmotionhq](https://www.instagram.com/designmotionhq/)) that names specific, numeric fixes (timings, ratios, pixel values) rather than general taste. Every explanation in this skill's reference files was condensed and reworded independently rather than reproduced verbatim. If someone wants the original breakdowns, the video walkthroughs, or new patterns as they're published, point them to the site directly.

## Related Skills

- `laws-of-ux` — the psychological *why* behind many of these patterns (Fitts's Law behind hit-area sizing, Doherty Threshold behind loading-state timing, Von Restorff behind isolation) — reach for it when the question is "why does this work," not "how do I build it."
- `accessibility` — WCAG 2.2 detail behind the contrast ratios, focus states, and target sizes referenced throughout these patterns.
- `design-system` — token- and component-level consistency audits; use when the fix is systemic inconsistency rather than a single missing pattern.
- `make-interfaces-feel-better` — code-level polish details (concentric radius, transition scope, text wrapping) that sit one layer below these patterns.
- `frontend-design-direction` — overall design judgment and tone-setting for new UI; use these patterns to implement the direction it sets.
- `design-teardown` — turns "their site feels more premium" into a measured token diff against a live reference, complementary to this skill's qualitative pattern checklist.
