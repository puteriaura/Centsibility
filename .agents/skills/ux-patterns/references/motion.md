# Motion Patterns

### Animation Timing
Same modal, two timings — one premium, one broken.
- **Entrances**: 200–300ms, cubic ease-out.
- **Exits** faster than entrances (~150ms vs. 250ms) — symmetric timing feels like dragging.
- Tap/press feedback under **100ms** or it reads as lag.
- Attention-grabbing motion (notifications) can run 500–800ms with bounce/overshoot.
- Stagger list items ~50ms apart (30ms blurs together, 100ms crawls).

### Easing Curves
Same distance, different feel.
- **Linear** = mechanical/cheap — reserve for continuous motion (spinners, marquees) only.
- **Ease-out** = safe default for entrances (mirrors real objects settling).
- **Spring** (slight overshoot) = alive/premium for button presses, modals, confirmations.
- Reuse the same handful of curves everywhere for coherence; stagger cascading entrances.

### Card Hover Anatomy
Same card, one feels alive.
- Lift ~8px with a stretching shadow over ~200ms ease-out (faster = twitchy, slower = stuck).
- Claim the cursor with a pulsing accent border or gradient sweep.
- Cascade revealed actions ~60ms apart, anchored to the bottom.
- Scale the **image** ~1.05 inside an overflow-hidden frame — never scale the whole card (shifts neighbors, breaks the grid).

### Scroll-Driven Animations
Pure CSS, zero JavaScript.
- `animation-timeline: scroll()` turns the scrollbar into an animation controller — no JS listener.
- `animation-range` sets the exact trigger point (entry/exit/anywhere between).
- `view()` targets individual elements to animate on viewport entry, per-element, automatically.
- Layer on `position: sticky` for shrinking headers, reading-progress bars, transforming sidebars.
- Don't hand-roll parallax with scroll listeners/`getBoundingClientRect()` — CSS now drives it natively.

---
