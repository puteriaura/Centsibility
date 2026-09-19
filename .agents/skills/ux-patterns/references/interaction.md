# Interaction Patterns

### CSS `:has()` Selector
One line of CSS reacts to its own state via the parent selector.
- `:has()` looks **up** the DOM (styles a container based on its children) — `.plan:has(:checked)` styles a whole card when its own radio is checked.
- Use `:has(:user-invalid)` to style a field/form on validation state with zero JS handlers; `body:has(dialog[open])` locks scroll with no cleanup effect needed.
- Quantity queries (`.grid:has(> :nth-child(n + 5))`) restyle layout based on child count — no counting in JS.
- **Do**: reach for `:has()` when state already lives in the DOM (checked, open, invalid, child count). **Don't**: mirror DOM state into JS state just to toggle a class the browser can already compute.

### Bulk Actions
A system, not a lone checkbox.
- The header checkbox needs **three states**: empty, indeterminate (dash), checked — partial always resolves to select-all, never clear.
- Name the real number: "Select all 247 matching," and keep it live as filters change.
- Selection lives in **application state**, not the DOM — survives paging and shift-click ranges.
- Skip confirm modals for bulk destructive actions; run immediately with an undo window that echoes the count.

### Disabled Buttons
The button is disabled, and nobody tells you why.
- Disabled elements drop out of the **tab order** and block pointer events — a tooltip explaining why can never fire.
- Keep the button **enabled**, validate on click, highlight blocking fields, and move focus to the first one.
- Disabled ≠ loading: loading needs a spinner + `aria-busy` while holding focus; don't grey out mid-request.

### Hover Trap
Hover works on your laptop but is dead on mobile.
- Touch fakes hover via **sticky hover** — first tap gets spent unsticking it.
- Never hide a **primary action** behind hover; only reveal secondary extras.
- Gate with `@media (hover: hover)` and `pointer: coarse`, not user-agent sniffing.
- Pad tap targets to **44px** even if the visible icon stays ~20px.

### Behind the Button
Six things happen before the spinner stops.
- Client validation is for speed; **server validation is for trust** — never believe a price or value the client sent.
- Wrap related writes (order, inventory, payment) in **one transaction** — all or nothing.
- Repaint with **server truth** (real IDs), not local guesses.
- Reserve optimistic UI for cheap, reversible actions; hold the spinner for money/irreversible actions until the server confirms.

### Inline Editing
Click the title. It's an input now, and nothing moved.
- Editable text needs a **whisper affordance** (pencil on hover, soft tint) or nobody discovers it.
- Keep font/size/padding identical during the input swap — only the border changes.
- **Enter commits, Escape cancels** always; pick one rule for blur (save or discard) and never break it per-screen.
- Save optimistically; roll back and keep the draft with a reason if the request fails.

### Live Cursors
Three cursors land on your canvas. None of them are yours.
- Server sends ~10 positions/sec; **interpolate** to 60fps so cursors glide, not teleport.
- Hash user color from ID (stable across sessions), not randomly assigned.
- Lock a selected element in the selector's color the instant it's grabbed — prevents concurrent-edit corruption.
- Avatar stack with overflow counter signals presence before anyone speaks; "follow mode" binds your viewport to theirs.

### Destructive Actions
Dangerous actions are a design language, not just a red button.
- **Hold-to-confirm** (ring fills over ~300ms) replaces a modal — releasing early cancels.
- Name the action on the button itself: "Delete project" beats "Yes."
- Never place destructive buttons where confirm usually sits — muscle memory clicks blind.
- **Red is a budget** — spend it only on destruction, never on logout or routine alerts.
- Bury deletion in a bordered "danger zone"; give irreversible deletes a cancelable cooldown (e.g. 14 days).

### Context Menu
A system, not a list of actions.
- Measure before opening — flip up/mirror left to always stay in-viewport, anchored to the cursor.
- Group by intent with dividers; isolate delete at the bottom in red.
- Draw an invisible **safe triangle** from cursor to submenu so diagonal moves don't close it (hover intent).
- Support arrows, letter-jump, Escape (closes one level); on mobile, long-press opens the same actions as a bottom sheet.

### Drag and Drop
The board does the thinking: moving a card is moving state.
- Confirm pickup with **three cues at once**: scale-up, deeper shadow, slight tilt.
- Reveal the drop target **before** release — insertion line for lists, filled highlight for containers.
- Snap to valid slots on structured surfaces; reserve free positioning for canvases.
- Pair every drop with a short undo toast (~5s) so a misdrop costs one click.

### Dropdown Design
Five rules separate cheap from premium.
- Trigger needs a **48px touch target**, visible caret, real hover state.
- Flip upward when space below runs out.
- Full keyboard support: arrows, Enter, Esc.
- Add search past ~10 items.
- Animate open around **150ms** (50ms feels cheap, 500ms drags).

### Peak-End Rule
Users don't average an experience — they remember its peak and its end.
- The brain stores the **most intense moment** and the **final moment**, judging the whole flow from those two points.
- Engineer at least one intentional peak (a surprise, a free perk, a delight moment).
- The ending carries disproportionate weight — end on a celebratory screen, not a flat confirmation; audit every flow's last interaction.

### Range Sliders
Drag to 47. Or 48? Your finger can't tell.
- **Fill the track** so the value is readable at a glance — don't leave it bare.
- Expand the drag hit-area to the **full row**, not a 4px hairline.
- Snap to defined steps with visible ticks when clean values matter; float the value in a tooltip above the thumb while dragging.
- Two-thumb ranges need a filled band between handles and full keyboard support (arrows, Home/End).

### Search Experience System
Five parts most apps skip.
- Descriptive placeholder ("Search by name, SKU, or brand"), not bare "Search."
- Load **recent searches on focus** — zero friction to refill.
- Rank autocomplete by clicks, not alphabet; tag with category badges.
- Fully keyboard-driven (arrows, Enter, Escape) with a visible focus ring throughout.
- Zero-result screens need recovery paths (popular searches, category jumps) — never a dead end.

### Star Rating
Hover, half-fills, and honest averages are where it breaks.
- Preview fill **ahead of the cursor** on hover; snap back to the committed value when the pointer leaves without clicking.
- Render **fractional stars** for averages (4.4 = four full + a 44%-clipped fifth) — never round up.
- Stagger the fill ~30ms per star on commit rather than popping all five at once.

### Tooltip Design
Five rules that make it feel premium.
- ~300ms delay before appearing so it doesn't fire on every graze.
- Anchor with an **arrow** pointing at the trigger.
- **Flip** near viewport edges instead of clipping.
- Dismissible everywhere: mouse-leave, Escape, blur, tap-outside.
- Keep copy to one sentence, ~300px max width — it's not documentation.

### Swipe Actions
Invisible UI without an affordance hint.
- Peek the action on first scroll or add an onboarding nudge — most users never discover swipe otherwise.
- Destructive swipes need friction: reveal on partial swipe, require a tap or full-swipe + undo toast to commit.
- Color-code consistently by consequence (neutral vs. destructive) across every list.
- Never make swipe the only path — pair with a long-press menu or visible button. Cap at two actions per side.

### Bottom Sheets
Your thumb can't reach that menu.
- Tall screens create a **dead zone** at the top for one-handed use — anchor actions at the bottom.
- Sheets keep the page **visible** behind them, unlike a full modal.
- Add snap points (half-open / full height) and support drag-to-dismiss.
- Dim with a scrim and lock body scroll.

### Color Picker UX
Pick a color. Your whole UI answers.
- Offer **OKLCH** next to hex — predictable lightness/chroma/hue vs. opaque hex math.
- Give it memory: recent swatches, saved palettes.
- Show a **live contrast ratio** badge (red/green) at pick time, not in review.
- Preview alpha over a checkerboard on both light and dark backgrounds.
- Generate tints/shades from one hue to produce a full token set from one decision.

### Command Palette
⌘K is a system, not a search box.
- Use **fuzzy matching** (subsequence), not exact substring — "stg" should surface "Settings."
- Group results into labeled sections (Recent, Actions, Pages).
- Fully keyboard-driven: arrows, Enter, Esc.
- Prefill recent/suggested commands — never open to a blank void.
- Async commands get an inline spinner, palette stays open. Support nested commands with breadcrumb + one-level-back Esc.

### Filter Chips
200 results. Three taps. 12 left.
- Three distinct visual states per chip: idle, active (filled + check), disabled (dimmed).
- OR within a group (widens), AND across groups (narrows) — make the logic legible.
- Update the result count on the **same frame** as the tap.
- Always ship a single clear-all reset with a live count.
- Overflowing chips scroll horizontally with an edge fade — never wrap to multiple rows.

### Accordion Disclosure
Four small rules separate gliding from jumping.
- Can't animate `height: auto` — use `display: grid` with `grid-template-rows: 0fr → 1fr`, or measure `scrollHeight`.
- Drive chevron rotation from the **same timing curve** as the panel — even 10 frames of lag reads as broken.
- Decide single-open (sequential steps) vs. multi-open (FAQ lists) deliberately.
- Header is a real `<button>` with `aria-expanded`/`aria-controls`; anchor the tapped header so the list doesn't jump when a lower item expands.

### Data Table
Feels cheap because it's divs, not a system.
- Sort is **tri-state**: ascending → descending → back to original (never lose natural order).
- **Right-align numeric columns** with tabular figures so digits form a scannable grid.
- Sticky header on vertical scroll, frozen first column on horizontal scroll.
- Row density as one token-driven control (36/48/60px), not a guess.
- Make the **whole row** the selection target, not a tiny checkbox; select-all morphs empty → indeterminate → checked.

> **Card Hover Anatomy** lives in `motion.md` (it's a motion-timing pattern, not a static one).

### Modal Hierarchy
5 overlays. Most apps pick the wrong one.
- First question: **does it block the user?** If yes → modal. If no → sheet/popover/drawer by context.
- **Modal**: full scrim, single critical/destructive decision.
- **Bottom sheet**: mobile-first, slides up, keeps screen partly visible.
- **Drawer**: edge-anchored panel for navigation, dims only its own area.
- **Popover**: anchored to trigger, small (~200px), lightweight — never for blocking flows.
- Match weight to intent; don't reach for a modal when a popover would do.

---
