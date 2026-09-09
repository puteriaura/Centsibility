---
name: laws-of-ux
description: Reference for 30 well-established psychology and human-computer-interaction principles relevant to UX/UI design — Fitts's Law, Hick's Law, Jakob's Law, Miller's Law, the Gestalt grouping laws, cognitive biases, and more — organized the way the well-known "Laws of UX" project frames them. Use this whenever the user wants a design critique, heuristic review, or UX audit of a screen, flow, wireframe, or product; wants to justify or explain a design decision with psychological reasoning; asks about a specific named law or effect ("what's Hick's Law", "explain the Von Restorff effect", "does Miller's law still hold up"); is studying for a UX interview or teaching UX principles; or mentions "laws of UX" by name. Also trigger when the user shares a screenshot, mockup, or describes a flow and asks what's wrong with it, how to make it more usable, or why users might be struggling with it.
---

# Laws of UX

A reference to 30 well-established principles from psychology, cognitive science, and human-computer interaction that explain how people perceive and use interfaces — the same canon popularized under the "Laws of UX" name by designer Jon Yablonski (lawsofux.com). Nearly every one of these predates that site by decades: Fitts's Law is from 1954, the Gestalt grouping laws from the 1920s–90s, Miller's "7±2" from 1956. This skill's explanations are written independently from the underlying research, not copied from the site — see **Sourcing** at the bottom for why that distinction matters here specifically.

## When to use this

Reach for this skill whenever a task would benefit from grounding a design opinion in *why* people behave the way they do, not just taste:

- **Critiquing or auditing a UI** — a screenshot, wireframe, Figma export, or described flow. Use the laws as a checklist lens, not a vibe check.
- **Explaining or defending a design decision** — "why did we make the button bigger" has a sharper answer with Fitts's Law behind it than without.
- **Answering a direct question about a named law** — "what's Hick's Law," "does the Zeigarnik effect actually replicate," "what's the difference between the law of proximity and common region."
- **Teaching, studying, or prepping for a UX interview or portfolio review.**
- **Ideating when someone's stuck** — scanning the index below for a law that reframes the problem is often more productive than more brainstorming.

## Quick index

One line each, in your own words when you use them — don't just read these back verbatim. Full write-ups (origin story, how to apply it, a worked example) live in four reference files; open the one(s) that cover what you actually need. Most tasks need one file, or two at most — you rarely need all four.

### Perception & Gestalt — `references/perception-and-gestalt.md`
| Law | In one line |
|---|---|
| Aesthetic-Usability Effect | Attractive things are perceived as more usable, whether or not they actually are. |
| Law of Common Region | Elements sharing an enclosed boundary (a card, a box) read as one group. |
| Law of Proximity | Things placed close together are read as related. |
| Law of Prägnanz | People default to the simplest possible reading of an ambiguous shape. |
| Law of Similarity | Elements that look alike (color, shape, size) are perceived as one group. |
| Law of Uniform Connectedness | Elements joined by a line or shared container read as more related than mere neighbors. |
| Von Restorff Effect | The one item that looks different from its neighbors is the one people remember. |
| Selective Attention | People filter out almost everything that isn't relevant to their current goal. |

### Memory & Mental Models — `references/memory-and-mental-models.md`
| Law | In one line |
|---|---|
| Chunking | Grouping information into meaningful clusters makes it far easier to hold and recall. |
| Cognitive Bias | Predictable, systematic patterns in reasoning that shape how people judge a product. |
| Cognitive Load | The total mental effort required to understand and operate an interface. |
| Mental Model | The simplified, sometimes-wrong picture someone has of how a system works. |
| Miller's Law | Working memory holds roughly 7 (± 2) unchunked items at once. |
| Peak-End Rule | People judge an experience by its most intense moment and its ending, not the average. |
| Serial Position Effect | Items at the start and end of a list are remembered far better than the middle. |
| Working Memory | The small, active mental workspace used to hold and manipulate information in the moment. |
| Zeigarnik Effect | Unfinished tasks stick in memory and nag at attention more than completed ones. |

### Decision-Making & Motivation — `references/decision-making-and-motivation.md`
| Law | In one line |
|---|---|
| Choice Overload | Past a point, more options makes people less likely to choose, and less happy with the choice. |
| Goal-Gradient Effect | Motivation increases as a goal feels closer — even if that closeness is just how it's framed. |
| Hick's Law | More choices, or more complex ones, take longer to decide between. |
| Occam's Razor | Between two equally effective designs, prefer the one with fewer moving parts. |
| Paradox of the Active User | People skip the manual and dive in immediately, even when reading first would help. |
| Pareto Principle | A small share of causes tends to drive most of the effect (often ~80/20). |
| Parkinson's Law | Work expands to fill whatever time or space is given to it. |

### Interaction & Systems — `references/interaction-and-systems.md`
| Law | In one line |
|---|---|
| Doherty Threshold | Under ~400ms response time, people stay engaged; slower and attention drifts. |
| Fitts's Law | Bigger, closer targets are faster and more reliable to hit than small, distant ones. |
| Flow | Full absorption in a task — protect it, since interruptions break it and are costly to recover from. |
| Jakob's Law | People spend most of their time on other products, so they expect yours to work the same way. |
| Postel's Law | Be strict about what your system outputs; be forgiving about what it accepts as input. |
| Tesler's Law | Every process has irreducible complexity — it can be moved around, never fully removed. |

## Running a laws-of-UX critique

Don't namedrop every law that's vaguely related — pick the handful actually doing work on this specific screen, and tie each one to a specific element rather than the design in general.

1. **Scan the surface type** and pull the laws most likely to matter (starting points below).
2. **Open only the reference file(s) you need.** Most critiques touch two or three files, not all four.
3. **Name the specific element**, not the general design — "the 'Skip' link is styled almost identically to 'Continue', so similarity/proximity aren't helping users tell them apart" beats "this uses similarity."
4. **Flag tensions, not just wins.** Several of these laws pull against each other: Hick's Law (fewer choices) vs. Tesler's Law (someone still has to absorb that complexity somewhere); the Aesthetic-Usability Effect vs. what usability testing actually shows. Naming the trade-off is more useful than picking a side for the person.

**Starting points by surface:**
- **Forms & checkout** → Hick's Law, Miller's Law / Cognitive Load, Fitts's Law (tap targets), Doherty Threshold (feedback on submit), Zeigarnik Effect (save-and-resume)
- **Navigation & IA** → Jakob's Law, Hick's Law, Law of Proximity / Common Region, Miller's Law
- **Onboarding** → Paradox of the Active User, Cognitive Load, Peak-End Rule, Goal-Gradient Effect
- **Dashboards & data-heavy screens** → Chunking, Law of Similarity / Common Region, Von Restorff Effect, Selective Attention
- **Marketing / landing pages** → Aesthetic-Usability Effect, Von Restorff Effect (the CTA), Serial Position Effect (what's first/last), Peak-End Rule
- **Errors, empty states, loading** → Doherty Threshold, Postel's Law, Peak-End Rule

## Sourcing

These concepts have long, independent histories in psychology, cognitive science, HCI, and computer science — most predate any single website by decades, and their names (Fitts's Law, the Zeigarnik Effect, the Gestalt grouping laws) are standard academic terms, not coinages of any one site. The specific selection-and-branding as "Laws of UX" was popularized by designer Jon Yablonski at lawsofux.com, whose site and book of the same name are a genuinely good, well-designed reference — but the site is licensed CC BY-NC-ND (noncommercial, no-derivatives), so its text isn't reproduced or closely paraphrased here. Every explanation in this skill's reference files was written independently from the underlying research, citing the original researchers and studies. If someone wants the polished official treatment, the poster, or the book, point them to lawsofux.com.

## Related Skills

- `accessibility` — WCAG 2.2 implementation; reach for it when a critique surfaces a POUR violation (contrast, focus order, target size) rather than a psychological one
- `design-system` — token and visual-consistency audits; use when the fix is inconsistency rather than a missing psychological cue
- `make-interfaces-feel-better` — the tactical, code-level follow-up once a law has identified what to fix (spacing, motion, hit areas)
- `frontend-design-direction` — overall design judgment for new UI; use these laws to justify the direction it sets
- `design-teardown` — turns a laws-of-ux-style critique into measured, comparative evidence (a real token diff) instead of qualitative opinion
- `four-systems` — applies several of these laws directly (band rhythm, motion-on-scroll, accent frequency) as hard build gates
