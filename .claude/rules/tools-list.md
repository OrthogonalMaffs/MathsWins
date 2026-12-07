# Tool pages — how they are built

Which tools exist: PROJECT.md §Catalogue. Their folders: `directory-structure.md`. This file is about what a tool page needs.

## Files
- One page per tool at `tools/<slug>/index.html`, single-file HTML.
- The hub is `tools/index.html`. Each tool has a card there with a `data-cats` attribute listing its filter categories (`popular`, `self-employment`, `home-family`, `debt-savings`, `lifestyle`, `betting`, `crypto`); the filter pills show and hide cards by it.

## What every tool page must have
- The three generated marker pairs (see CLAUDE.md, Building pages).
- Two JSON-LD blocks: `WebApplication` and `FAQPage`.
- Title, meta description, canonical, Open Graph and twitter:card tags (PROJECT.md §Deployment Checklist).
- Every term explained in plain English, and educational content below the calculator.
- A cross-link to a related course.
- A GOV.UK link where the tool concerns a government scheme or entitlement the visitor can check or apply for.
- The notice for its content type (PROJECT.md §Compliance): betting and crypto tools carry theirs.

## Analytics
A tool that reports a calculation calls `mwTrack('<event>', { tool: '<slug>', ... })` with bands and labels only, never the visitor's figures. Band helpers (`mwBand`) and the list of allowed parameters are in `scripts/partials/analytics.html`; to send a new parameter, add it there and run the build.

## Adding a tool
1. Create the page with everything above.
2. Add its card, with its `data-cats`, to `tools/index.html`.
3. Add its URL to `sitemap.xml`.
4. Add it to PROJECT.md §Catalogue and to the tree in `directory-structure.md`, in the same PR.
