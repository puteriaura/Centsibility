# Form Patterns

### Settings System
Harmless until the last section — settings is a system.
- Match **apply model** to blast radius: instant-commit toggles vs. explicit Save/Cancel for identity fields.
- Group by **task, not org chart**; make it searchable for power users.
- Give changed values a modified indicator + per-setting reset.
- Quarantine destructive actions behind a visual wall, gated by typing the resource name.
- Collapse advanced options behind an expandable section.

### Autosave
Saved. It wasn't. Your wifi died mid-word.
- **Debounce** writes (~800ms after typing stops) — never write every keystroke.
- Model status as a state machine: typing/saving/saved/offline/error — never show "Saved" when it didn't land.
- Queue edits locally offline; drain oldest-first on reconnect.
- Two tabs editing one doc: merge or warn, never silently last-write-wins.
- Guard exit with `beforeunload` when unsaved work exists.

### Date Pickers
Six clicks, or one.
- **Presets cover ~90%** of cases (Today, Last 7/30 days, Last quarter); custom range for the rest.
- Hovering paints a live preview; edges stay draggable to refine.
- Show **two months side by side** (three on large screens) so ranges cross month boundaries naturally.
- Full keyboard support: arrows, typing, Enter/Escape, Page Up (month), Shift+Page Up (year).
- Mobile = full-screen sheet, not a shrunk popover; confirm button within thumb reach.

### Form Field States
Six states, one system.
- default / focus / error / success / disabled / loading — each needs explicit design or it's a bug.
- Label **outside** the field, helper text below — never placeholder-as-label.
- Focus ring at **3:1 contrast** minimum.
- Errors combine **color + icon + message** — border-only red is invisible to ~12% of users.
- Confirm success **inside the field**, not via toast.
- Disabled (grayscale, not-allowed cursor) is visually distinct from loading (spinner, blocks input).

### Input Masking
Type 16 digits, watch them become a card.
- Group digits (4242 4242 4242 4242); detect brand from leading digit and show the mark inline.
- Keep the **caret right after** the typed character on auto-insert, never jump to end.
- Validate **on blur**, not keystroke; strip junk on paste and reformat.
- Show formatted, **store raw** (unformatted digits).

### Stepper Wizard
Twelve fields, one wall. Four steps, one path.
- Chunk by **context, not count** (Personal, Shipping, Payment, Review).
- Always show progress (bar, dots, or labels).
- Validate **inside each step**, block Next while invalid — never surface step-1 errors at step 4.
- Persist state across back-nav and refresh.

### Toggle Anatomy
One snaps, one morphs — the difference is everything.
- Rail = 2× knob diameter; knob padded by its own radius.
- **Morph, don't snap**: ~250ms ease-out flip.
- Four properties change together: rail color, knob position, knob shadow, state label.
- Support Space-to-toggle, visible focus ring, `aria-checked`.
- Async: flip optimistically, spinner inside the knob, shake + rollback + error toast on failure.

> **Range Sliders** lives in `interaction.md`.

### Form Validation Timing
The error fires while you're still typing.
- Submit-only validation = wall of errors too late; every-keystroke = flagged before finishing the word.
- Sweet spot: **validate on blur**.
- After a field has errored once, switch to **live** revalidation so the fix clears instantly.
- Confirm correct fields with a green check too — success is feedback.

### File Upload UX
Same file. One feels broken, one feels safe.
- Upload is a **system of states**: drag feedback, honest progress, error recovery, preview, queue.
- Dropzone answers back on drag-over: border, glow, and copy shift before the drop.
- Show **percent complete + time remaining**, not a bare spinner.
- **Inline retry** on failure — never force re-selecting the file.
- Show thumbnail, type, size as proof of the right file; each item in a multi-file queue gets its own progress/retry.

### Password Field UX
Eight characters, one symbol — still weak.
- Strength is **entropy**, not a checkbox tally — a passphrase beats a mandatory symbol.
- Show the requirements checklist **live**, ticking green as typed — never reveal rules only after failure.
- Live strength meter + eye toggle to unmask.
- **Never block paste** (password managers fill stronger passwords).
- Best pattern: offer a one-tap generated password.

### OTP Input
A system, not six boxes.
- Treat **paste as primary**: strip non-digits, distribute across all boxes at once.
- Auto-advance focus per digit; backspace on empty box jumps back and clears.
- Model as **one string**, not six independent values — boxes are just a view.
- `inputmode="numeric"` + `autocomplete="one-time-code"` for OS autofill.
- Throttle resend behind a visible 30s countdown to avoid rate-limit bans.
- Wrong code shakes + clears + refocuses; correct code locks boxes green.

---
