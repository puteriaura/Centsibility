# Feedback Patterns

### Doherty Threshold
Cross 400ms and your user checks out.
- **400ms** is the threshold: under 200ms feels instant, 200–400ms tolerable, over 400ms breaks engagement.
- What matters is **perceived** speed — skeletons, optimistic UI, and progress feedback all buy perceived speed without changing real latency.

### Error States
Same error. Better recovery.
- Match error type to surface: inline for field errors, banner for connectivity, modal for blockers.
- Let **severity drive the surface** — the more it interrupts, the bigger the failure should be.
- Every error needs an **exit**: Retry, a support link, or expandable details — never a dead-end "OK."
- Write for humans: say what broke, why, and what to do next — never "Error 500."
- Prevent errors with live inline validation instead of only validating on submit.

### Loading States System
Stop using skeletons for everything.
- **Skeletons**: known shape, wait > ~300ms (cards, lists, articles).
- **Spinners**: short unknown-duration waits, < ~3s.
- **Progress bars**: waits > ~3s with a known percentage (uploads, exports) — pair with time-remaining.
- **Optimistic UI**: reversible actions (likes, saves) — update instantly, reconcile in background.
- **Under ~300ms: show nothing** — a flash of loading state reads as a glitch.

### Notification System
A system of four surfaces.
- **Toast** (auto-dismiss, undo), **banner** (persists until cleared), **modal** (blocks until acted on), **badge** (passive count).
- Let the **event's severity** pick the surface — don't over-escalate or everything gets tuned out.
- Toasts can stack and breathe; modals must **never** stack.

### Zeigarnik Effect
The brain forgets what's finished, keeps nagging about what's not.
- Unfinished tasks stay in active memory; completed ones drop instantly.
- Leave a visible gap (unchecked box, 80% meter) to invite return — closing every loop at 100% removes the reason to come back.
- Only works for outcomes the user actually wants — fake progress bars on chores create zero pull.

### Undo UX
Deleted. You have five seconds.
- **Undo beats confirmation** — "Are you sure?" punishes everyone for one person's mistake.
- **Soft delete**: flag + trash retention (e.g. 30 days) before permanent purge — deletion is a state, not an event.
- Reserve heavy friction (type-to-confirm) only for genuinely irreversible actions.
- A stack of undos (Cmd+Z) beats a single toast for power tools.
- Show a visible countdown (draining ring/bar) on the undo toast.

### Optimistic UI
Click like. One waits. One feels instant.
- Update the UI **immediately**, sync with the server in the background.
- Anything under ~400ms reads as instant to the brain.
- **Roll back cleanly** on failure, as if it never happened.
- Reserve for reversible, low-stakes actions — never for payments or anything you can't safely undo.

### Skeleton Loading
Your spinner is making the wait feel longer.
- A spinner says "something's happening" with zero info on what/how long — that uncertainty is what makes waits feel slow.
- Skeletons preview content **shape** so the brain parses layout before data arrives.
- Animate the shimmer (static reads as broken); match real content dimensions exactly.
- Skip loading states entirely for actions the user just performed — render optimistically.

### Toast Notifications
Five rules for informing without blocking.
- Position deliberately: **bottom-right desktop, top edge mobile** — never screen-center.
- Match dismiss timing to severity: info ~4s, warnings ~7s, critical errors stay until acknowledged.
- Cap the visible stack at **3**; queue the rest.
- Give a way out: close button, swipe-to-dismiss, timer that **pauses on hover**.
- Color-code by type but pair with an icon/border — never rely on color alone (~6% can't distinguish).

---
