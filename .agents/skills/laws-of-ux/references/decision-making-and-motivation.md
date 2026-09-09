# Decision-Making & Motivation

Seven laws about how people choose between options, how long that takes, and what keeps them moving toward (or away from) a goal. This is the cluster to reach for on anything shaped like a form, a menu, a pricing page, or an onboarding flow — anywhere someone has to decide something or stay motivated across multiple steps.

---

## Choice Overload

**What it is:** Past a certain point, adding more options doesn't help people make a better choice — it makes them less likely to choose at all, slower when they do, and less satisfied with whatever they picked. Often used interchangeably with "paradox of choice."

**Where it comes from:** Most famously demonstrated by Sheena Iyengar and Mark Lepper's 2000 "jam study" — a tasting booth offering 24 varieties of jam attracted more browsers than a 6-variety booth, but the 6-variety booth converted to an actual purchase roughly ten times as often. Psychologist Barry Schwartz popularized the broader idea in his 2004 book *The Paradox of Choice*. Later meta-analyses (e.g., Scheibehenne et al., 2010) find the effect is real but smaller and more context-dependent than the original study suggested — it shows up most reliably when options are hard to compare or the person has no clear prior preference.

**Applying it:**
- Curate before presenting — a shorter, well-chosen set of options, or a strong default with a "see more" escape hatch, generally converts and satisfies better than exposing every option at once.
- It matters most exactly where Hick's Law also applies *and* the options are hard to tell apart — when options are easy to compare, more choice hurts less.
- Because the effect is context-dependent, treat "reduce the options" as a hypothesis to test on a specific screen, not a rule to apply everywhere a list exists.

**Example:** A pricing page with 3 clearly-differentiated tiers typically converts better than the same product split into 8 granular plans, even if the 8-plan version technically lets people pay for exactly what they use.

---

## Goal-Gradient Effect

**What it is:** Motivation and effort increase the closer someone gets to a goal — and, importantly, this responds to how close the goal *feels*, not just how close it actually is.

**Where it comes from:** First shown by behaviorist Clark Hull in 1932/1934, observing rats in a runway move measurably faster the nearer they got to a food reward. Ran Kivetz, Oleg Urminsky, and Yuhuang Zheng "resurrected" the effect for human behavior in a widely-cited 2006 study. In the same research stream, Joseph Nunes and Xavier Drèze ran a now-classic field experiment with café loyalty cards: customers given a 10-stamp card with 2 stamps already filled in (8 stamps still needed) completed it significantly more often than customers given a "fair" 8-stamp card starting from zero — even though both required exactly 8 purchases. That head-start version is often called the "endowed progress effect."

**Applying it:**
- Visible, credible progress indicators accelerate completion, especially in the final stretch — make "how close am I" answerable at a glance.
- The endowed-progress finding is a genuinely useful, non-manipulative lever: crediting someone for a step they've effectively already completed increases follow-through more than starting everyone at zero.
- It has an exploitable edge, like the Zeigarnik Effect — fabricating progress that isn't real (a progress bar that jumps to 80% instantly to "hook" someone) burns trust once noticed.

**Example:** A multi-step application that shows "Step 4 of 5 — almost done" retains people through the final step better than one that gives no sense of how much is left.

---

## Hick's Law

**What it is:** The time it takes someone to make a decision grows with the number of options available and how different or complex those options are from each other.

**Where it comes from:** Formulated from experiments by psychologist William Edmund Hick (1952) and independently by Ray Hyman (1953), who measured reaction time while varying the number of possible stimuli-response pairs. The relationship is roughly logarithmic: each doubling of options adds a fixed increment to decision time, rather than decision time scaling linearly with option count.

**Applying it:**
- When a specific decision needs to be fast — a primary action, a checkout step — keep the number of live options genuinely small; every addition adds real, measurable delay.
- Because the relationship is logarithmic, the pain of going from 2 options to 4 is proportionally worse than going from 20 to 40 — the biggest wins come from trimming near-empty or redundant choices in *short* menus, not from shortening already-long lists.
- It's often in tension with flexibility or power-user needs — progressive disclosure (show the common options, tuck the rest behind "more") is usually how that tension gets resolved rather than by picking one side outright.

**Example:** A food-ordering app that leads with "Popular items" (5–6 choices) before the full menu (40+ items) gets people to a decision faster than presenting the whole menu flat, without removing any actual options.

---

## Occam's Razor

**What it is:** When two explanations, or two designs, work equally well, prefer the one that makes fewer assumptions and has fewer moving parts.

**Where it comes from:** Attributed to William of Ockham, a 14th-century English Franciscan friar and philosopher, though the underlying preference for simpler explanations predates him. "Ockham's razor" became the standard name for the heuristic in later philosophy of science, used to weigh between competing theories that fit the same evidence.

**Applying it:**
- It's a tie-breaker, not an absolute rule — it only applies between options that are actually equally effective; a simpler design that solves the problem worse isn't "the Occam's Razor choice," it's just worse.
- Useful as a gut-check in review: if a feature has three special cases and a competing design achieves the same outcome with one, the burden of proof is on the extra complexity to justify itself.
- It pairs naturally with Tesler's Law: Occam's Razor argues for removing unnecessary complexity; Tesler's Law is the reminder that some complexity is necessary and will resurface somewhere if pushed out of the interface.

**Example:** If two proposed checkout flows both get someone from cart to confirmation in comparable time, the one with fewer screens and fewer edge cases to maintain is the one Occam's Razor favors — all else being genuinely equal.

---

## Paradox of the Active User

**What it is:** People consistently skip manuals, onboarding tutorials, and instructions and just start using a product immediately — even though taking time to learn first would often save time and errors later.

**Where it comes from:** Named and studied by John Carroll and Mary Beth Rosson in their 1987 work *Interfacing Thought: Cognitive Aspects of Human-Computer Interaction*. They described two related problems: the "production paradox" (people prioritize getting the immediate task done over learning, even when learning would pay off) and the "assimilation paradox" (people interpret new systems through prior, sometimes-wrong knowledge rather than taking them on their own terms).

**Applying it:**
- Design for the fact that almost nobody reads documentation before starting — not as a user failure, but as a reliable, near-universal behavior to design around.
- Put guidance inside the moment it's needed (contextual tooltips, inline hints, empty-state instructions) rather than front-loading it into a tutorial most people will skip or click through on autopilot.
- It's a strong argument for interfaces that are learnable through use — familiar patterns (see Jakob's Law) and forgiving error recovery matter more than documentation nobody reads first.

**Example:** A design tool that surfaces a short contextual tip the first time someone's cursor nears a feature will reach far more people than the same tip buried in a "Getting Started" guide shown once at signup.

---

## Pareto Principle

**What it is:** For many kinds of outcomes, a small share of causes accounts for most of the effect — commonly cited as "80% of effects come from 20% of causes," though the actual ratio varies by situation.

**Where it comes from:** Named after Italian economist Vilfredo Pareto, who observed around 1896 that roughly 80% of land in Italy was owned by about 20% of the population. Quality-management pioneer Joseph Juran generalized the observation into the broader "80/20 rule" and applied it well beyond economics, including to software defects and business processes.

**Applying it:**
- Use it to prioritize, not to predict an exact number — the real lesson is "look for the small subset of causes doing most of the work," whether that's the handful of features driving most usage or the handful of bug types generating most support tickets.
- It's a useful check against spreading design or engineering effort evenly across every feature — a small number of flows usually deserve outsized polish because they carry outsized usage.
- Don't over-fit to the literal 80/20 split — the real ratio for a given dataset might be 70/30 or 90/10; what transfers is the shape of the distribution, not the specific numbers.

**Example:** Usage analytics on most products show a small fraction of features accounting for the large majority of sessions — a strong signal for where redesign or performance effort will actually move outcomes.

---

## Parkinson's Law

**What it is:** Work expands to fill the time, space, or budget allotted to it — give a task a week and it will take a week, even if it could genuinely be done in a day.

**Where it comes from:** Coined by British naval historian and author C. Northcote Parkinson in a satirical 1955 essay in *The Economist* about bureaucratic growth, later expanded into a book. Though originally about institutional bureaucracy, the observation generalizes well to individual tasks and to interface design.

**Applying it:**
- A generously-sized text field invites a longer answer; a compact one gets a shorter, more scannable one — field and container size implicitly set expectations for how much content belongs there.
- Deadlines and time-boxes work the same way for internal process as for users: an open-ended task balloons, a bounded one gets finished.
- It's a useful lens on interface real estate broadly — an "optional extra info" section with generous space invites people to fill it whether or not the extra detail is actually useful to anyone.

**Example:** A bio field capped at 160 characters produces sharper, more scannable bios across the board than an uncapped textarea, not because people are incapable of being concise, but because the field itself set the expectation.
