# Academy course pages — how they are built

Which courses exist, their module counts, tiers, prices and accent colours: PROJECT.md §Pricing and §Catalogue, with `assets/pricing.js` as the data the pages read. This file is about the page structure the access code and the tests rely on.

## Files
- One page per course at `academy/<slug>/index.html`. The slug is the one in `pricing.js`; `test-access-ladder.mjs` fails if the folders and `pricing.js` disagree.
- Every module has its own lesson page, `academy/<slug>/module-<N>/index.html`, built from a content file (`lesson-standard.md`). The course page lists and sells the modules and holds no module content.

## What every course page must have
`test-access-ladder.mjs` checks each of these on the real pages.
- `/assets/pricing.js` loaded before `/auth/mw-auth.js`.
- One card per module, in order, each with `data-module="N"`. The number of cards equals the course's `modules` in `pricing.js`, and every module has a lesson content file. Every card is a link to its module's lesson page, one of two kinds:
  - **Free lesson link card**, for the first module: `<a class="mc" data-module="1" href="/academy/<slug>/module-1/">`, with no `locked` and no `onclick`.
  - **Locked lesson link card**, for every other module: `<a class="mc locked" data-module="N" href="/academy/<slug>/module-<N>/">`, with no `onclick`. The link stays clickable when locked, because the lesson page has its own locked view. Who sees a lesson page is tested on the lesson page itself.
- No course page opens a module in the page: it has no `loadMod`, no `TUTORIALS`, `SCENARIOS` or `TOOLS`, no in-page answer checker and no button that calls them, and a start button is a link to a lesson page.
- No access check of its own, and no read of a purchase flag. `mw-auth.js` locks and unlocks the cards (`applyModuleLocks()`).
- Exactly one buy section with `id="mw-buy-section"`. On a tiered course it holds one box per tier, marked `data-tier="<tier>"`.
- The "More in the Academy" tiles are generated, never edited by hand: they sit between the `RELATED-TILES` markers inside `<div class="fs-tiles">`, written by `scripts/build-related-tiles.js` from each course's `tile` and `related` in `assets/pricing.js`. Change those and run `node scripts/build.js`; `scripts/test-related-tiles.js` checks this.
- No hand-written prices or tier ranges. Use `data-price="<slug>.<tier>"` (or `data-price="<slug>"` for the card label) and `data-tier-range="<slug>.<tier>"`; `pricing.js` fills them in.

## Generated blocks
Four things are written from `assets/pricing.js` by a generator and never edited by hand; change `pricing.js` and run `node scripts/build.js`:
- the course cards on `index.html` and `academy/index.html` (`COURSE-CARDS` markers, `scripts/build-course-cards.js`);
- the "More in the Academy" tiles on each course page (`RELATED-TILES` markers, `scripts/build-related-tiles.js`);
- the Course JSON-LD in each course page's `<head>` (`COURSE-JSONLD` markers, `scripts/build-course-jsonld.js`): name, description and entry price (the lowest tier) for crawlers, which cannot read prices filled in by script. `scripts/test-course-jsonld.js` checks it, and `scripts/test-seo.js` checks the price a second time.
- the description tags of each course page (`<meta name="description">`, `<meta property="og:description">`, and `twitter:description` where there is one), from the course's `meta` (`scripts/build-course-meta.js`, checked by `scripts/test-course-meta.js`). A module count written in `meta` must equal the course's `modules`.

## Adding or changing a module
1. Add the card and the content to the course page (or a module file, where the course uses them).
2. Update the course's `modules`, and its `unlocks` if it is tiered, in `assets/pricing.js`.
3. Run `node scripts/build.js` and every test.
4. Update PROJECT.md §Pricing in the same PR.

## Content
- Component classes and writing rules: PROJECT.md §Design System.
- Notices every course must carry: PROJECT.md §Compliance.
- Courses that quote real-world rules must cite the source in-page: PROJECT.md §Content Currency.
