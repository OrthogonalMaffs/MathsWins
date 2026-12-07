# Academy course pages — how they are built

Which courses exist, their module counts, tiers, prices and accent colours: PROJECT.md §Pricing and §Catalogue, with `assets/pricing.js` as the data the pages read. This file is about the page structure the access code and the tests rely on.

## Files
- One page per course at `academy/<slug>/index.html`. The slug is the one in `pricing.js`; `test-access-ladder.mjs` fails if the folders and `pricing.js` disagree.
- Most courses keep their module content inside the page. Crypto Trading Maths loads each module from a file in `academy/crypto-trading/modules/` (`<script src="modules/...">`). The `modules/` folders under Options and Sports Betting are not loaded by their pages, which carry their content inline; check before relying on them.

## What every course page must have
`test-access-ladder.mjs` checks each of these on the real pages.
- `/assets/pricing.js` loaded before `/auth/mw-auth.js`.
- One card per module, in order: `<div class="mc" data-module="1" onclick="loadMod(...)">` for the first, and `class="mc locked"` with `data-module="N"` for the rest. The number of cards equals the course's `modules` in `pricing.js`.
- One `loadMod` function, whose first statement is the access guard for this course: `if(window.mwAuth&&!mwAuth.canOpen('<slug>',<module number>))return;`.
- No access check of its own, and no read of a purchase flag. `mw-auth.js` locks and unlocks the cards (`applyModuleLocks()`).
- Exactly one buy section with `id="mw-buy-section"`. On a tiered course it holds one box per tier, marked `data-tier="<tier>"`.
- No hand-written prices or tier ranges. Use `data-price="<slug>.<tier>"` (or `data-price="<slug>"` for the card label) and `data-tier-range="<slug>.<tier>"`; `pricing.js` fills them in.

## The one hand-kept copy
The JSON-LD `offers` block in each course page's `<head>` carries the entry price for crawlers, which cannot read prices filled in by script. Keep it in step by hand when a price changes (PROJECT.md §Pricing).

## Adding or changing a module
1. Add the card and the content to the course page (or a module file, where the course uses them).
2. Update the course's `modules`, and its `unlocks` if it is tiered, in `assets/pricing.js`.
3. Run `node scripts/build.js` and every test.
4. Update PROJECT.md §Pricing in the same PR.

## Content
- Component classes and writing rules: PROJECT.md §Design System.
- Notices every course must carry: PROJECT.md §Compliance.
- Courses that quote real-world rules must cite the source in-page: PROJECT.md §Content Currency.
