# Interaction & Systems

Six laws about the mechanics of interacting with a system over time: how fast it responds, how easy targets are to hit, how absorbed someone can get, and how complexity gets handled when it can't be removed. This is the cluster to reach for on performance, input handling, and anything spanning the boundary between a person and the underlying system.

---

## Doherty Threshold

**What it is:** When a system responds to input in under roughly 400 milliseconds, neither person nor computer is waiting on the other — and productivity, engagement, and even a sense of the tool being "addictive" measurably increase compared to slower response times.

**Where it comes from:** Established by Walter J. Doherty and Ahrvind J. Thadani in a 1982 *IBM Systems Journal* paper, "The Economic Value of Rapid Response Time," which argued for a 400ms target to replace the 2-second response time that had been the prevailing industry standard, based on productivity measurements across real computing tasks.

**Applying it:**
- Treat 400ms as the target for *perceived* response, not necessarily true end-to-end latency — the two are different levers.
- Where true latency can't hit 400ms (a network call, a heavy computation), use perceived-performance techniques — optimistic UI updates, skeleton screens, immediate micro-feedback on the tap itself — to keep the interaction feeling responsive while the real work continues in the background.
- A progress indicator matters even when it can't speed anything up: an accurate sense of "this is happening" reads as far more tolerable than silence, regardless of the actual wait time.

**Example:** A "like" button that fills in instantly on tap, before the server confirms, and only reverts on an actual failure, feels close to the 400ms threshold even if the real round-trip takes longer.

---

## Fitts's Law

**What it is:** The time it takes to move to and select a target is a function of two things — the distance to the target and the target's size. Closer and bigger means faster and more reliable.

**Where it comes from:** Derived by psychologist Paul Fitts in a 1954 paper on the human motor system, originally studying physical hand movements toward targets of different sizes and distances, and later formalized mathematically (drawing on information theory). It's since been repeatedly validated for pointer- and touch-based interaction, not just physical reaching.

**Applying it:**
- Make frequent or important targets both large and close to where attention already is — a primary action shouldn't be small or far from the content it acts on.
- Screen edges and corners are effectively infinite in size in one dimension, since a cursor can't overshoot past the edge of the screen — which is why OS-level menus anchored to a screen edge or corner are especially fast to hit.
- On touch devices, "size" needs to account for finger contact area, not just the visible icon — a visually small icon with generous invisible padding around it still gets the speed and accuracy benefit.

**Example:** A mobile app's primary "Send" button, sized for a full-width thumb-friendly tap near the bottom of the screen, will be faster and less error-prone to hit than a small icon-only button tucked in a top corner.

---

## Flow

**What it is:** The mental state of being fully absorbed in an activity — energized focus, a sense of control, and enough challenge to stay engaged without tipping into frustration or boredom.

**Where it comes from:** Defined by psychologist Mihaly Csikszentmihalyi, based on interviews conducted from the 1960s onward with people across many fields (artists, athletes, surgeons, chess players) about their most engaging experiences, and popularized in his 1990 book *Flow: The Psychology of Optimal Experience*. Csikszentmihalyi described flow as occurring in a narrow zone where a task's difficulty roughly matches the person's skill — too easy produces boredom, too hard produces anxiety.

**Applying it:**
- Protect flow once someone's in it — unnecessary interruptions (unprompted modals, forced tutorials mid-task, notification interruptions during focused work) are disproportionately costly because they break a state that's expensive to re-enter.
- Match challenge to skill deliberately wherever a product involves skill progression (a game, a creative tool, onboarding) — ramping difficulty too fast breaks flow through anxiety, too slow breaks it through boredom.
- Clear goals and immediate feedback on action are preconditions Csikszentmihalyi identified for flow to occur at all — ambiguous state or delayed feedback (see Doherty Threshold) makes flow harder to reach in the first place, independent of task difficulty.

**Example:** A code editor that runs tests instantly on save and shows results inline supports flow far better than one requiring a manual multi-step build-and-check process that forces a context switch away from the code.

---

## Jakob's Law

**What it is:** Users spend the overwhelming majority of their time on other products, not yours — so they arrive with expectations shaped by everything else they use, and judge, often unconsciously, whether your product works "the way things are supposed to work."

**Where it comes from:** Named for usability researcher Jakob Nielsen, who has written on this expectation-transfer effect as part of his broader body of usability heuristics work since the 1990s. Nielsen is also known for the widely-used "10 usability heuristics" for interface design.

**Applying it:**
- Familiar patterns (a cart icon for shopping, a magnifying glass for search, an underlined blue link) carry pre-built understanding — deviating from them isn't automatically bad, but it spends a "learning tax" that needs to buy something real in return.
- It's a strong default argument for convention over novelty in the parts of a product that aren't the differentiator — nobody chooses a tool for having an unusual settings-menu icon.
- Innovation still has a place, but it's best spent on the few things that actually make the product distinctive, while everything else stays boringly familiar so people's existing mental models (see Mental Model) carry over for free.

**Example:** An e-commerce site that puts its cart icon in the unconventional bottom-left corner instead of the near-universal top-right will cost some fraction of users real time and hesitation, even if that corner is objectively no worse a location.

---

## Postel's Law

**What it is:** Often summarized as "be conservative in what you send, be liberal in what you accept" — a system should be strict and predictable about its own output, but forgiving and flexible about the input it's willing to accept from users or other systems.

**Where it comes from:** Formulated by Jon Postel, one of the early architects of the internet, in the 1980 specification for TCP (RFC 761), originally as a guideline for how network protocol implementations should handle communication with each other to maximize interoperability despite imperfect or varying implementations.

**Applying it:**
- In a form field, this argues for accepting the various ways people naturally format an answer (phone numbers with or without dashes, dates in multiple formats) rather than rejecting anything that doesn't match one exact pattern, and normalizing it after the fact instead of pushing that burden onto the user.
- On the output side, "be conservative" means your own system's behavior and formatting should stay consistent and predictable — the leniency is for what you accept, not an excuse for inconsistency in what you produce.
- It's not unconditional: in security-sensitive contexts, being maximally liberal about input has real downsides (the principle has drawn genuine criticism on exactly this point since Postel first wrote it) — validate for safety even while staying flexible about formatting.

**Example:** A phone-number field that accepts "(555) 123-4567", "555-123-4567", and "5551234567" as equally valid is applying Postel's Law; still rejecting a string with letters in it is the "conservative" half of the same principle, not a contradiction of it.

---

## Tesler's Law

**What it is:** Also called the Law of Conservation of Complexity — every process has a certain amount of complexity that's inherent to it and can't be designed away, only moved between the system, the developer, and the user. The question is never "how do we eliminate this complexity," but "who has to deal with it."

**Where it comes from:** Formulated by Larry Tesler, a computer scientist at Xerox PARC and later Apple, in the mid-1980s while working on interaction-design standards for early desktop computing. Tesler used the framing to argue for absorbing complexity into shared software libraries and system-level handling, rather than leaving every user or every developer to face it individually.

**Applying it:**
- When a design "simplifies" something, ask specifically where the complexity that used to be visible actually went — often it's shifted to the engineering team, to a support process, or to a less-visible part of the same interface, not eliminated.
- The best place for irreducible complexity is usually the system, not the user — auto-detecting a timezone rather than asking someone to pick one is Tesler's Law applied well, since the system can reliably absorb complexity a person shouldn't have to think about.
- It's the necessary counterweight to Occam's Razor and Hick's Law in a design review — those two argue for removing complexity from the interface; this one is the reminder that "remove" often really means "relocate," and it's worth being deliberate about where it lands.

**Example:** Automatic paragraph formatting in a word processor absorbs complexity that early text editors left entirely to the user (manually inserting line breaks and spacing) — the complexity didn't disappear, it moved into the software.
