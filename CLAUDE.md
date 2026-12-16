# MathsWins — CLAUDE.md

How to work in this repo. **Facts and decisions live in `PROJECT.md`** (brand, catalogue, prices, stack, design system, compliance, open items, roadmap). This file and `.claude/rules/` say how to work in the code and point to PROJECT.md instead of restating it. If a fact is needed here, write "See PROJECT.md §Section", never the fact itself: `scripts/test-ground-truth.js` fails the build if a course module count, a price or a Payment Link count appears in this file or a rules file.

## Where things are
- `PROJECT.md` — the single source of truth for facts and decisions. Read it first.
- `.claude/rules/academy-courses.md` — how a course page is built and gated
- `.claude/rules/tools-list.md` — how a tool page is built
- `.claude/rules/auth-flow.md` — sign-in, sessions and magic-link restore
- `.claude/rules/payment-config.md` — Stripe and Worker purchase mechanics, access functions, upgrade credit
- `.claude/rules/lesson-standard.md` — how a lesson is written and built
- `.claude/rules/article-standard.md` — how a Learn article is written and built
- `.claude/rules/directory-structure.md` — the directory tree

One topic, one file. Before adding a section anywhere, check it isn't already owned by another file.

## Task contract
Tasks arrive from Jon, written by Project Claude, with seven fields. Do not begin work unless all seven are present; if one is missing, ask Jon for it.

```
TASK: [one sentence]
ROOT CAUSE: [what is actually wrong]
CLASS CHECK: [is this finding an instance of a bug class per the criteria below? If yes, EXACT CHANGE addresses the architectural layer. If no, state why the bug is local.]
EXACT CHANGE: [file, function, what changes to what]
DO NOT TOUCH: [explicit exclusions]
SUCCESS CONDITION: [how to know it's done]
STOP IF: [conditions requiring Jon's input before proceeding]
```

CLASS CHECK comes third, before EXACT CHANGE, because its answer decides what EXACT CHANGE looks like. A finding is an instance of a bug class when any of these hold:
- the same bug shape appears in two or more components;
- the bug is in shared infrastructure called by multiple components;
- the bug is the absence of safety in a function called from multiple paths.

If it is a class, the fix goes in the shared layer. A flag or patch in one caller to work around shared code is the wrong answer. If the bug is local (a typo, one page's own logic), fix it locally and say why it is local.

### Behaviour rules
- Before touching any file, state your understanding of the ROOT CAUSE in one sentence.
- If you hit something unexpected, do not improvise. Invoke STOP IF and report back.
- Do not refactor, rename, reformat or tidy anything outside EXACT CHANGE. Report stale items instead.
- One pass. If it isn't right, stop and report; do not attempt iterative self-correction.
- When stuck or uncertain, say so immediately, with what you know and what you don't. Bad news delivered immediately is better than a problem discovered later.

## Working rules
- **Who decides:** Jon owns all architecture, mathematics and financial decisions. Project Claude owns design and approach, and writes the contracts. Code Claude implements what is specified. If you think a better approach exists, state it once, clearly, then implement what Jon decides.
- **Branch and PR:** work on a branch and open a PR. Merge a PR only when Jon's message in this session says 'merge #N'. Quote that message in the merge report.
- **What is published:** anything that is not part of the site goes in `docs/` or another path excluded by `_config.yml`.
- **PROJECT.md:** when a contract changes a fact, update PROJECT.md in the same PR. Never restate its facts in this file or the rules.
- **Report in plain English:** what changed, the result of each success condition, any decisions you made, and what Jon must do. Run every test before reporting.
- **Safety:** no wallet connection code without explicit approval. No crossover with MaffsGames in content, branding or contact details (see PROJECT.md §Separation From MaffsGames).

## Build and test
- `node scripts/build.js` — runs every generator. Run it after editing `assets/pricing.js`, `scripts/data/tools.js`, a lesson content file in `scripts/data/lessons/`, an article content file in `scripts/data/articles/` or anything in `scripts/partials/`, and commit the result. For lesson work, read `.claude/rules/lesson-standard.md` first; for articles, `.claude/rules/article-standard.md`.
- `node scripts/build.js --check` — what CI runs: fails if a page differs from the generators' output.
- Tests: every `test-*` file in `cloudflare-worker/` and `scripts/`. Run them all from the repo root:
  ```bash
  for f in cloudflare-worker/test-*.mjs scripts/test-*.js; do node "$f" || echo "FAILED $f"; done
  ```
  They need no network, secrets or dependencies.
- The "Tests and generated HTML" GitHub Action (`.github/workflows/generated-html.yml`) runs the build check and every test file on each PR and each push to main. A new `test-*` file in either folder is picked up without editing the workflow.
- Tests take course data (module counts, tiers, unlocks, display prices) from `assets/pricing.js`; they hold none of their own. The one hand-written table is the Stripe price list in `test-price-map.mjs`, which is the independent side of a cross-check against `pricing.js`.

## Building pages
Pages are single-file HTML with no runtime build and no framework (stack: PROJECT.md §Technical Stack; look and components: §Design System; what every page needs before it ships: §Deployment Checklist; notices: §Compliance).

- **Generated blocks.** Every page carries three marker pairs, filled by `scripts/build-partials.js` from `scripts/partials/`: `<!-- gen:fonts -->` in the `<head>`, `<!-- gen:analytics -->` and `<!-- gen:cookie-banner -->`. A new page must carry all three. Never edit between the markers by hand; edit the partial and run the build.
- **Page JSON-LD.** Every indexable page needs a JSON-LD block (`scripts/test-seo.js`). A page with none of its own (a game, the privacy notice) carries `<!-- gen:page-jsonld --><!-- /gen:page-jsonld -->` in its `<head>`, and `scripts/build-page-jsonld.js` writes the block from the page's own title, description and canonical; never edit between them by hand.
- **Compliance notices** (gambling, crypto, not financial advice) come only from the `*-notice` partials. `PAGE_PARTIALS` in `scripts/build-partials.js` lists which page carries which; never write one by hand.
- **Fonts and KaTeX** are self-hosted under `/assets/`. No page may reference Google Fonts or jsDelivr; the drift check fails if one does. A new font family or weight needs a new woff2 file and an `@font-face` rule in `/assets/fonts/fonts.css`.
- **Analytics.** No page has analytics or banner code of its own. Google's tag loads only after the visitor accepts (consent is stored in localStorage as `mw_cookies`). To send an event call `mwTrack(name, {tool, ...})`: it sends nothing without consent, and only the bands and labels listed in `MW_TRACK_PARAMS` in the analytics partial, never a raw number or free text. Pages must not call `gtag` directly.
- **Tax figures** a tool uses come from `assets/tax-rates.js` only (`window.MW_TAX`): a tool loads it before its own script and reads the figure; an element with `data-tax="<path>"` is checked against it. Never type a figure the table holds. A tool works income tax, NI, the allowance taper, student loan repayments, the Child Benefit charge, its marginal rate, the change in tax between two incomes (`taxChange`: a sacrifice, an invoice or any sum that moves income is priced by the tax at both, never as the amount times one marginal rate), dividend tax, corporation tax and property tax only through the table's shared functions, never a sum of its own (`scripts/test-tax-tools.js`). Which figures it holds and the yearly update: PROJECT.md §Technical Stack and §Content Currency. `scripts/test-tax-rates.js` checks this.
- **Prices and course data** come from `assets/pricing.js` only. An element with `data-price="<key>"` is filled from it. Stripe Payment Links are in it too: a payment link is an `<a data-link="<key>">` whose href `scripts/build-pay-links.js` writes; never type a payment link's URL in a page or script. The course cards on `index.html` and `academy/index.html` are generated from it between the `COURSE-CARDS` markers; never edit between those markers by hand.
- **Maths boxes (`.mb`).** Line breaks come from one shared rule, `/assets/maths-box.css` (`white-space:pre-wrap`). A page that shows a maths box links it directly after the `<!-- /gen:fonts -->` marker, and no page's own `.mb` rule sets `white-space`. Write a box as plain text lines: start the text straight after the opening tag, one source line per displayed line, a blank source line for a blank line, spaces for alignment. Do not end a line with `<br>` and do not indent the whole box to match the surrounding HTML; both would show. `scripts/test-maths-boxes.js` checks all of this.
- **Access.** No page reads purchase flags from localStorage. Pages ask `mwAuth` (see `payment-config.md`).
- **JavaScript:** no non-ASCII identifiers.

## Deploying the Worker
`cloudflare-worker/worker.js` is deployed by Jon pasting the file into the Cloudflare dashboard, not by wrangler. Code Claude cannot deploy it. The repo must always match what is live, so:
- any PR that changes `worker.js` says so in its report, and after the merge the report gives Jon the exact commit to paste from;
- never describe a Worker change as live until Jon confirms the paste;
- secrets are set in the dashboard (names: PROJECT.md §Technical Stack) and never appear in the repo.
