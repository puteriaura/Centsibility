# Memory & Mental Models

Nine laws about how much information people can actually hold onto, what they remember afterward, and the (often inaccurate) internal picture they use to predict how a system will behave. This is the cluster to reach for whenever a design problem is really "the user forgot," "the user got overwhelmed," or "the user expected something different to happen."

---

## Chunking

**What it is:** Breaking a large set of information into smaller, meaningfully-grouped clusters makes it dramatically easier to process, hold in memory, and recall than the same information as one undifferentiated stream.

**Where it comes from:** Introduced by psychologist George Miller in the same landmark 1956 paper that produced Miller's Law ("The Magical Number Seven, Plus or Minus Two"). Miller's key insight was that memory capacity is limited by the number of *chunks*, not the number of raw units — 10 digits are hard to hold, but the same 10 digits grouped into a familiar phone-number pattern are much easier.

**Applying it:**
- Group related fields, list items, or steps visually and structurally — the grouping itself is what turns "17 things" into "4 groups of about 4."
- It's why long numbers (card numbers, phone numbers) get formatted with spaces or dashes, and why long forms get split into labeled sections rather than one continuous list of fields.
- The chunks need to be meaningful to the user, not just convenient internally — grouping by a category the user already understands helps; grouping by internal system structure they don't share usually doesn't.

**Example:** A 16-digit card-number field that auto-inserts spaces every 4 digits is easier to enter correctly and verify at a glance than the same 16 digits run together.

---

## Cognitive Bias

**What it is:** A predictable, systematic pattern in how people reason and judge that deviates from strict rationality — not a random error, but a consistent shortcut the brain takes, usually to save effort.

**Where it comes from:** The modern study of cognitive bias grew out of work by psychologists Amos Tversky and Daniel Kahneman starting in the early 1970s, who catalogued dozens of specific biases (anchoring, availability, loss aversion, confirmation bias, and many more) and the mental shortcuts ("heuristics") that produce them — work that later won Kahneman the Nobel Memorial Prize in Economics.

**Applying it:**
- Treat bias as a design material, not just a research topic: anchoring is why a crossed-out "original price" changes how a discount feels; loss aversion is why "you'll lose your progress" motivates more than "you'll gain nothing."
- Several other laws in this collection (the Aesthetic-Usability Effect, the Peak-End Rule, the Goal-Gradient Effect) are specific, named cognitive biases — this entry is the umbrella category they sit under.
- Bias-awareness cuts both ways ethically: the same anchoring effect that clarifies a genuine discount can manufacture a fake one — it's worth being explicit with a team about which side of that line a given pattern falls on.

**Example:** Showing "Only 2 left in stock" leans on scarcity bias to increase urgency — legitimate and useful if true, a dark pattern if invented.

---

## Cognitive Load

**What it is:** The total mental effort someone has to spend to understand and operate an interface at a given moment — every extra decision, unfamiliar label, or thing they have to remember adds to it.

**Where it comes from:** Cognitive load theory was developed by educational psychologist John Sweller starting in the 1980s, originally to explain why some ways of teaching problem-solving overloaded students' working memory and impaired learning even when the material itself wasn't especially hard. Sweller distinguished load caused by a task's inherent difficulty from load caused purely by how the information was presented — the second kind is the one design can actually remove.

**Applying it:**
- For any given screen, ask how much of the effort is inherent to the user's task versus just a tax from how it's presented — the second kind is what to cut.
- Reduce it by removing unnecessary steps, deferring optional complexity (progressive disclosure), and reusing patterns people have already learned elsewhere in the product.
- It's the general concept that Hick's Law (choice count) and Miller's Law (item count) are more specific, measurable instances of.

**Example:** An enterprise tool that shows every configuration option on one dense screen imposes presentational load that sensible defaults plus an "advanced settings" disclosure would remove, without changing what the tool can actually do.

---

## Mental Model

**What it is:** The simplified, often incomplete or technically wrong picture a person carries in their head of how a system works — built from past experience, not documentation — which they use to predict what will happen when they take an action.

**Where it comes from:** The concept originates in cognitive science with Kenneth Craik's 1943 work on internal representations of the world, refined by Philip Johnson-Laird in the 1980s. Don Norman brought it into design specifically, distinguishing the designer's model, the system's actual model, and the user's mental model, and arguing usability problems are fundamentally mismatches between the latter two.

**Applying it:**
- Before changing how something works, find out what people already believe about how it works — a technically-better system that violates an existing mental model can feel like a regression even when it's objectively improved.
- Interface language and metaphor should reinforce an accurate mental model, not fight it — calling something a "folder" sets an expectation (things go inside it, it can be nested) that a different word wouldn't.
- Jakob's Law is closely related: it's specifically about mental models built from *other* products, which is often where a user's expectations for yours actually come from.

**Example:** Most people's mental model of "save" is that it stores a complete, retrievable copy — a tool that silently overwrites with no version history is fighting that model even if it's working exactly as engineered.

---

## Miller's Law

**What it is:** Often summarized as "the average person can hold about seven (plus or minus two) items in working memory at once" — a limit on how many discrete pieces of information someone can keep active and manipulate simultaneously.

**Where it comes from:** From George Miller's influential 1956 paper "The Magical Number Seven, Plus or Minus Two," which reviewed experiments on short-term recall and found a recurring capacity limit around 7 items — with the caveat, often lost in the popular retelling, that people can hold more if the items are chunked (see Chunking). Later research, notably Nelson Cowan's 2001 review, argues the true capacity for *unchunked* items is closer to 4.

**Applying it:**
- Use it as a rough ceiling for how many unrelated options or simultaneous choices to present at once — not as a rigid rule, since chunking changes the real limit.
- The nuance matters more than the number: the practical lesson isn't "never show more than 7 things," it's "group things so the number someone has to actively juggle stays small."
- It's frequently over-cited to justify arbitrary limits ("we can only have 7 nav items") — treat it as a reason to group and prioritize, not a hard cap to defend in a review.

**Example:** A flat top-level navigation with 20 links overwhelms working memory; the same 20 links organized into 5 labeled groups of about 4 lets someone hold "5 categories" in mind instead of "20 items."

---

## Peak-End Rule

**What it is:** People judge a past experience mainly by two moments — its most intense point (the peak, good or bad) and how it ended — largely ignoring the experience's duration or its average moment-to-moment quality.

**Where it comes from:** Identified by Daniel Kahneman and colleagues in the early-to-mid 1990s through experiments comparing people's real-time ratings of an experience against their later memory of it. In one well-known study, participants preferred a longer, painful cold-water test with a less painful ending over a shorter test that ended abruptly — even though the longer one involved strictly more total discomfort.

**Applying it:**
- Audit a flow for its actual peak and actual ending, not its average screen — a mediocre process that ends well is remembered better than a mostly-smooth one that ends on a confusing error.
- It's why the final confirmation screen, the last email in a sequence, or the offboarding experience deserve disproportionate design attention relative to how briefly people spend on them.
- One severe negative moment (a scary error, a broken payment step) can define someone's memory of an otherwise fine product — treat error states as seriously as the happy path.

**Example:** A multi-step signup with one confusing middle step, but a clear, warm confirmation and a clean first-use moment, is generally remembered more fondly than the moment-by-moment average would predict.

---

## Serial Position Effect

**What it is:** In any list or sequence, items at the beginning and end are remembered substantially better than items in the middle — the beginning through "primacy," the end through "recency."

**Where it comes from:** Traced to Hermann Ebbinghaus's memory experiments in the 1880s, and studied extensively since in the "free recall" literature: ask someone to recall a list in any order right after seeing it, and a graph of recall likelihood by position reliably forms a U-shape.

**Applying it:**
- Put the most important item first, not buried in the middle — the first option in a list or menu is disproportionately likely to be chosen and remembered.
- The end matters almost as much — a call-to-action or key takeaway placed last in a sequence benefits from nearly the same effect a strong opener does.
- It's a reason flat, alphabetical lists of many items quietly bury the middle third — worth reordering by actual importance rather than defaulting to alphabetical once a list is long enough for order to matter.

**Example:** In an alphabetically-sorted dropdown of 12 payment methods, the options that happen to land near the top get recalled and chosen far more than functionally-similar options stuck in positions 5 through 9.

---

## Working Memory

**What it is:** The limited-capacity mental "workspace" used to actively hold and manipulate information for the seconds it's needed — distinct from long-term memory (which stores things indefinitely) and from the older, simpler idea of short-term memory that this model largely superseded.

**Where it comes from:** The dominant model comes from Alan Baddeley and Graham Hitch's 1974 multi-component theory, which split working memory into a phonological loop (verbal/auditory information), a visuospatial sketchpad (visual/spatial information), and a central executive that coordinates them — a model still used, with additions, today.

**Applying it:**
- Anything that requires someone to hold information "in their head" while doing something else — remembering a code from one screen to re-enter it on the next, comparing two things not shown at once — spends scarce working-memory capacity; remove that requirement by keeping information visible instead of remembered.
- It's the underlying resource Miller's Law puts a rough number on and Cognitive Load describes the demands against — this entry is the "what," those are the "how much" and "how it gets used up."
- Interruptions hit working memory hardest, since it's actively maintaining state — a flow interrupted mid-task is more likely to lose someone entirely than a passive reading task would be.

**Example:** Asking someone to memorize a verification code on one screen and type it into a different screen taxes working memory unnecessarily — showing the code and the input field together removes the demand entirely.

---

## Zeigarnik Effect

**What it is:** Unfinished or interrupted tasks are remembered better, and create more mental "pull," than tasks that have already been completed.

**Where it comes from:** Discovered by Soviet psychologist Bluma Zeigarnik in the 1920s, working in Kurt Lewin's lab, after Lewin noticed a waiter could recall the details of an unpaid order perfectly but forgot them the moment it was settled. Zeigarnik's follow-up experiments confirmed participants recalled interrupted tasks roughly twice as well as completed ones.

**Applying it:**
- Progress indicators and "you're 80% done" states aren't just informational — they create the mental itch that pulls someone back to finish.
- It's the mechanism behind streaks, progress bars, and "continue where you left off" prompts, all of which lean on the discomfort of an unfinished state to drive return visits.
- It has a manipulative edge worth naming: deliberately inventing artificial incompleteness (fake progress bars, "profile 60% complete" for information you don't actually need) to generate anxiety-driven engagement uses this effect against the user's interest rather than for it.

**Example:** A resume-builder that shows "Your profile is 70% complete — add a summary to finish" pulls someone back in using a real, useful task — the healthy version of this effect, as opposed to a manufactured one.
