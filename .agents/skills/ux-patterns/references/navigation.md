# Navigation Patterns

### Navigation Patterns
Five patterns, one system.
- **Bottom tabs** (mobile default): 3–5 destinations, always visible — hamburger-hiding them drops engagement ~40%.
- **Persistent sidebar** (desktop): for hierarchical content with 5+ sections.
- **Hamburger**: secondary only — hiding it on desktop drops engagement ~56%.
- **Command palette**: power-user accelerator, pair with visible nav (new users won't discover it alone).
- **Breadcrumbs**: only earn space past 2+ levels of hierarchy.
- Choose by **platform and depth**, not taste.

### Tabs System
Stop letting them jump.
- Active indicator **slides**, never teleports — spring-driven, timed to content fade (slow in, fast out).
- Overflowing tabs **scroll horizontally** with edge fades + desktop chevrons — never wrap to a second line.
- Keyboard: arrows between tabs, Home/End to ends, Tab exits the group.
- Focus ring and active-state color must **never match** — keyboard users need to distinguish them.
- Content fades out, pauses ~80ms, fades in — never hard-cuts.
- Mobile: segmented control under 5 tabs, bottom sheet over 5 — never a shrunk desktop bar.

### Focus States
Press Tab. Where did the focus go?
- `outline: none` without a replacement is an accessibility failure.
- A proper ring: **2px thick, 2px offset**, contrasting on light and dark.
- `:focus-visible` separates mouse clicks (no ring) from Tab presses (ring shown).
- Focus follows **DOM order**, not visual layout — keep them in sync.
- Trap focus inside modals (Tab cycles + wraps, Escape closes and returns focus).
- Skip links: invisible until focused, first element on the page.

### Pagination
Add one row and it breaks.
- **Offset pagination drifts** — inserts/deletes duplicate or skip rows.
- **Cursor pagination** anchors to a row, stays stable through inserts/deletes.
- Three patterns for three jobs: numbered (jump anywhere), load-more (on-demand append), infinite scroll (continuous feed).
- Truncate page links to first/last/current/neighbors + ellipsis — never render hundreds.
- Keep the page number **in the URL** for shareable, refresh-safe links; restore scroll position on return from detail view.

---
