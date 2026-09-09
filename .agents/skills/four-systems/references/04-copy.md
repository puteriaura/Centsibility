# Level 4 · Copy

## The six panels

### 1. Where it comes from
Name the source of the voice. Ours: benchmark the category's best pages, then rewrite against Daniel Priestley's structure — open on the problem and the insight, not the product.

### 2. Signs of AI writing
The tells, listed, so the reader can audit their own page:

- "It's not just X, it's Y" — the single loudest tell
- "Let's dive in", "unlock", "seamless", "elevate", "robust", "leverage"
- Em-dash triplets in one paragraph
- Tricolon everywhere: "faster, smarter, better"
- Hedging stacks: "can help you to potentially"
- A caveat after every claim
- Headings that summarise instead of stating

### 3. The cleanse
Run the finished copy through a second model with one instruction: strip the tells, keep the meaning, keep the length. A different model catches its own family's habits poorly and a rival's habits well.

### 4. Five principles
Yours, not a generic list. Each principle gets a one-line why and a **real before/after from this project**. Ours:

| Principle | Why |
|---|---|
| Don't make me think | The reader decides in seconds whether this is for them |
| Name the pain first | Nobody buys a solution to a problem they haven't admitted |
| Specific or silent | A vague benefit is worse than no benefit |
| One ask per screen | Two CTAs is zero CTAs |
| Under five minutes | The whole page should read in less time than the product takes |

### 5. Every line, before → after
A table of every headline on the site: what it was, what it became, and the one-word reason. This is the panel that teaches.

### 6. The live toggle
The finale. One button rewrites the whole site in place.

## The magic-copy engine

Already in the shell. You supply the variant table:

```js
MagicCopy.init({
  mount: document.getElementById('view-site'),
  button: false,               // the control lives in the Copy tab
  variants: {
    '.hero-h1': { html: 'Everyone uses AI.<br>Almost nobody is good at&nbsp;it.' },
    '.hero-h1@sub': { after: '<p class="lede">An added line beneath.</p>' },
    '.hero-cta .btn:first-child': 'Start your first lesson',
  }
});
```

- Plain string → replaces text.
- `{ html }` → replaces markup.
- `'selector@sub'` with `{ after }` → *inserts* an element that only exists in the rewritten version.
- A selector matching nothing logs a loud console warning. Keep it — a typo'd selector is the whole bug.

Entries are sorted by document position so the rewrite reads as a wave down the page rather than a simultaneous flicker.

## The rule that matters most

**Never invent proof.**

No user counts, no testimonials, no ratings, no "trusted by 10,000 teams" unless every one of those is true and you can show it. We shipped an invented "2,140 early learners" and it was rightly cut on sight.

If the product has not launched, the copy says so. The lift comes from **specificity about what the thing does**, not from borrowed credibility. "Five minutes of real prompting problems, marked the second you answer" beats any fabricated number.

The same applies to the evidence you cite for a method: cite it for the *method*, and say plainly that it is not evidence for your product.

## Gate

- [ ] Toggle works both directions, no layout jump
- [ ] Zero invented numbers, users, testimonials, ratings
- [ ] Before → after for every headline
- [ ] Five principles with real pairs from this project
- [ ] No selector warnings in the console
