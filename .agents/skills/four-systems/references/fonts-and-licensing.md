# Fonts, icons and licensing

## The FYI block — paste this into the type set panel

```html
<div class="note note-licence">
  <b>FYI — check the licence before you ship.</b>
  A typeface is software, and it is licensed, not bought. A face that is free
  for personal use can cost real money the moment it appears on a commercial
  site, and web embedding is almost always a <em>separate</em> grant from
  desktop use. Before a font ships:
  <ul>
    <li>Confirm the licence covers <b>web embedding</b>, not just desktop.</li>
    <li>Check whether it is capped by <b>monthly pageviews</b>.</li>
    <li>Check whether <b>self-hosting</b> is allowed, or CDN-only.</li>
    <li>Keep the licence file or receipt with the project.</li>
    <li>If a client owns the site, the licence must be in <b>their</b> name.</li>
  </ul>
  Open-source families (SIL Open Font License) are the safe default: free to
  use commercially, free to self-host, free to embed. The catch is that you
  may not sell the font itself, and some require you keep the licence file.
  When in doubt, read the licence at the foundry — not a blog summary of it.
</div>
```

## Every candidate carries full attribution

Never list a face by name alone. The row must carry **designer · foundry · source · licence**:

```html
<div class="spec-card">
  <div class="face" style="font-family:'Bricolage Grotesque'">Aa</div>
  <b>Bricolage Grotesque</b>
  <span>Mathieu Triay · Google Fonts · SIL OFL 1.1 · variable</span>
</div>
```

## The faces in the worked example

These are the four used in `example/neuro/`. **Verify each at its source before you ship** — licences change, and this table is a starting point, not legal advice.

| Face | Designer / foundry | Source | Licence |
|---|---|---|---|
| Bricolage Grotesque | Mathieu Triay | Google Fonts | SIL Open Font License 1.1 |
| Plus Jakarta Sans | Tokotype | Google Fonts | SIL Open Font License 1.1 |
| Fraunces | Undercase Type | Google Fonts | SIL Open Font License 1.1 |
| Cabinet Grotesk | Indian Type Foundry | Fontshare | ITF Free Font Licence |

Both families that actually ship on the page — Bricolage Grotesque and Plus Jakarta Sans — are OFL, so the site is clear for commercial use and self-hosting.

**Fontshare** (Indian Type Foundry) gives fonts free for personal *and* commercial use under its own licence rather than the OFL. That is generous, but it is a different grant with different terms — read it rather than assuming it behaves like OFL.

## Loading the italic axis

If any face is used in italic, request the italic axis explicitly, or the browser fakes it:

```html
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,500;0,600;0,700;0,800;1,500;1,600;1,700;1,800&display=swap" rel="stylesheet">
```

```css
h1 i { font-style: italic; font-synthesis: none; }
```

`font-synthesis: none` is the guard — it stops the browser silently substituting a skewed upright when the real cut is missing. Verify with `document.fonts.check('italic 700 50px "Family"')`.

## Icons

The same discipline applies. A licensed icon pack is licensed for a purpose — recolouring it does not change the terms. Record the pack, the licence, and whether attribution is required.

Brand marks (company logos on a "trusted by" row) are **trademarks, not stock art**. Showing them implies a relationship. On a real commercial site, only show marks of companies you can actually name as customers or partners, and follow each brand's own usage guidelines. On a demo or a design exercise, say plainly that it is a demo.

Some brands have withdrawn their marks from icon CDNs; if a mark 404s from one source, that is often *why*. Do not route around a takedown without checking whether you are entitled to use the mark at all.
