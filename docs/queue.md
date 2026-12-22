# Contract queue

Written and kept by Project Claude (PC). Jon starts a run; Code Claude (CC) works through it, merging each pull request as it goes. This file lives only on the branch `pc/queue`, which is never merged.

## How CC runs the queue

PC's work sits as a line of commits on the branch `pc/work`, one commit (or more) per contract, each built on the tree the previous contract leaves on `main`. CC lands them one at a time.

1. `git fetch origin`, then read this file as it is on `origin/pc/queue` (PC adds contracts to it; always read the latest).
2. Take the contracts in order, top to bottom. Skip one marked **Done**, and one whose branch (named in its contract) already has a merged pull request: `gh api "repos/OrthogonalMaffs/MathsWins/pulls?state=all&head=OrthogonalMaffs:<branch>"` returns one with `merged_at` set.
3. For each remaining contract: state the root cause first (CLAUDE.md). A contract headed **CC implements** has no PC commits: CC makes its EXACT CHANGE itself on the branch it names, from `main`, then carries on from "Run the build check" below. For the others: Check `main`'s tree is the one the contract starts from. Make the contract's branch from `main`, cherry-pick the commits it names, in order, and check the tree it gives. Run the build check, every test and the contract's mutations. Push that branch (it is CC's, so a normal push) and open its pull request into `main`.
4. **Merge as you go.** Jon has authorised this for the queue (his run message, which CC quotes in its report, stands for the "merge #N" message CLAUDE.md asks for). Once every success condition holds and the pull request's checks have passed, squash-merge it, check `main`'s tree is the one the contract ends with, then start the next contract. GitHub deletes the branch.
5. At the first STOP IF, stop the whole run and report. Don't go on to later contracts: each starts from the tree the one before leaves.
6. When none is left, report every pull request opened and merged in this run, one line each, plus anything Jon must do.

---

## Q1. Slots Maths, Modules 1–3 (Done: #65)

```
TASK: Check PC's branch pc/slots-1 (this replaces the earlier contract that cherry-picked b26c617 onto pc/slots-a; abandon that one) (Slots Maths Modules 1–3 as lesson pages on the casino engine, the course renamed) and open its pull request into main.

ROOT CAUSE: The Slots course teaches from in-page modules with a simulation that pays 160% of stakes while claiming 96%, wrong per-hour comparisons, banned GB features described as current, a false claim that the Gambling Commission doesn't regulate how results are shown, unsourced research figures, no mention of the stake limits, and a marketing course name.

CLASS CHECK: Yes. The arithmetic belongs in the shared, tested engine, not in a page: the slots figures and the GB limits are in assets/casino-engine.js (with its test), the tools in assets/casino-tools.js on the shared runner, and the course name in assets/pricing.js, from which every lesson title, card and receipt is built. The modules follow the lesson standard like the other rebuilt courses, and the figures the lessons type are tested against the engine.

EXACT CHANGE:
1. Confirm origin/pc/slots-1 is at 9e37ea5a1b5b47a29abe423b1e72e59134afc079, two commits on main at 9f3fa4c (PR #64's merge), and that its tree is ca46759a0eebf1e4872606334dd97873d4654014. Check it out.
2. The first commit (c714e30) changes 25 files: assets/casino-engine.js (slots section) and assets/casino-tools.js (slotcost, paytable, nearmiss); scripts/build-lessons.js, test-casino-engine.js (section 9 and the lessons' typed game and limits), test-casino-tools.js, test-lessons.js, test-blackjack-engine.js (Slots Module 1's blackjack edge), test-headings.js; new scripts/data/lessons/slots/01.js–03.js and academy/slots/module-1/ to module-3/; assets/pricing.js (name "SLOTS MATHS"); academy/slots/index.html (renamed, cards 1–3 and the start button are links, card 7 "A session / Being rewritten", old RTP, near-miss, simulation and psychology modules removed, buy box data-tier="full"); the lottery and roulette tiles; cloudflare-worker/test-page-access.mjs; generated index.html, academy/index.html, sitemap.xml; PROJECT.md, .claude/rules/directory-structure.md, .claude/rules/lesson-standard.md. The second (9e37ea5) makes the course page's start button a link to /academy/slots/module-1/ (it still called loadMod(0)), adds a check to cloudflare-worker/test-access-ladder.mjs that nothing on a course page calls loadMod for a module with a lesson page, and states that rule in .claude/rules/academy-courses.md.
3. Run `node scripts/build.js --check`, then `for f in cloudflare-worker/test-*.mjs scripts/test-*.js; do node "$f" || echo FAILED; done`.
4. Mutations, one at a time, each restored after: (a) assets/casino-engine.js `miss = 3 * on * on * beside` → `miss = 2 * on * on * beside` must fail scripts/test-casino-engine.js; (b) assets/casino-tools.js `if (stake > C.GB_MOST_STAKE) return` → `if (stake > 100000) return` must fail scripts/test-casino-tools.js; (c) academy/slots/index.html `<a class="fs-btn" href="/academy/slots/module-1/">Start module 1 for free</a>` → `<button type="button" class="fs-btn" onclick="loadMod(0)">Start module 1 for free</button>` must fail cloudflare-worker/test-access-ladder.mjs.
5. Open the pull request: head pc/slots-1, base main. When its checks pass, squash-merge it and confirm `main`'s tree is ca46759a0eebf1e4872606334dd97873d4654014.

DO NOT TOUCH: any file (the commits are complete; this contract only checks them); the old in-page Modules 4–6 on the course page; other pc/ branches, including the stale pc/slots-a.

SUCCESS CONDITION:
- The branch head and tree hashes match.
- The build check is clean and every test passes; test-lessons reports 71 pages; test-casino-tools lists slotcost, paytable and nearmiss.
- `grep -c 'class="mc[^"]*" data-module="[0-9]" href="/academy/slots/' academy/slots/index.html` = 3.
- `grep -c 'onclick="loadMod(' academy/slots/index.html` = 4.
- `grep -rli "ugly truth" --include=*.html --include=*.js --include=*.mjs --include=*.md .` prints nothing.
- All three mutations fail and are restored.
- The pull request's head is pc/slots-1 and its base is main; after the squash-merge, main's tree is ca46759a….

STOP IF: origin/pc/slots-1 isn't at 9e37ea5 or its tree isn't ca46759a…; any test fails other than under a mutation; a mutation passes; the build check changes files.
```

---

## Q2. Slots Maths, Modules 4–7 and the course page

```
TASK: Land PC's commit a4ed7e4 (Slots Maths Modules 4–7 as lesson pages; the course page only lists and sells them) on main through a pull request from the branch q/slots-2.

ROOT CAUSE: Slots Modules 4–6 still open in the course page as old in-page text (volatility "designed to exploit you", buy-a-bonus described as available, a progressive jackpot described as an 88% game "worse than American roulette"), Module 7 is a placeholder, and the course page still carries the old in-page engine, its style block, marketing copy, and a price-list description and stats that advertise the removed 1,000-spin simulation. The Lottery and Roulette pages' Slots tiles say near misses are programmed, which the new Module 3 shows is false for GB games.

CLASS CHECK: Yes. The new arithmetic is added to the shared, tested casino engine (a second game with the same return to player, one spin's return distribution, exact sessions and bankrolls, free spins, progressive jackpots) with its test, and the tools to assets/casino-tools.js on the shared runner. The course page follows the rebuilt-course pattern and comes under test-headings. The description and stats go in assets/pricing.js, from which the course cards are generated. The two hand-written Slots tiles are a known instance of the hand-written-tile class; they are corrected here, and the class itself is a later queue contract.

EXACT CHANGE:
1. Confirm `git rev-parse origin/main^{tree}` = ca46759a0eebf1e4872606334dd97873d4654014 (after #65) and that origin/pc/work contains a4ed7e46b317597642e7830c65e49592a89e60de.
2. `git checkout -b q/slots-2 origin/main`, then `git cherry-pick a4ed7e4`. Confirm `git rev-parse HEAD^{tree}` = 8ab4586279d6afc5ad3b5e1782b99771aca29be5. The commit changes 25 files: assets/casino-engine.js (SWINGY_PAYS, SLOT_GAMES, returnDistribution, slotSession, slotOutlast, freeSpinsGame, progressive; payTable's hit rate now counts only lines that pay something) and assets/casino-tools.js (volatility, feature, jackpot, slotsession); scripts/build-lessons.js, test-casino-engine.js (section 10 and the Slots lessons' typed figures), test-casino-tools.js, test-lessons.js, test-headings.js (Slots exemption removed); new scripts/data/lessons/slots/04.js–07.js and academy/slots/module-4/ to module-7/; academy/slots/index.html (all seven cards are links; style block, wrappers, lesson screen and script removed; new header lines, "What this course is, and isn't" text and tiles; new meta, og and JSON-LD descriptions); assets/pricing.js (Slots description and stats); the Slots tiles on academy/lottery/ and academy/roulette/; generated index.html, academy/index.html, sitemap.xml; PROJECT.md (roadmap), .claude/rules/directory-structure.md, .claude/rules/lesson-standard.md.
3. Run `node scripts/build.js --check`, then `for f in cloudflare-worker/test-*.mjs scripts/test-*.js; do node "$f" || echo FAILED; done`.
4. Mutations, one at a time, each restored after: (a) assets/casino-engine.js `var top = spins + 1, cur` → `var top = spins, cur` must fail scripts/test-casino-engine.js; (b) assets/casino-tools.js `if (stake > C.GB_MOST_STAKE) return { error` → `if (stake > 100000) return { error` must fail scripts/test-casino-tools.js.
5. `git push -u origin q/slots-2`, open the pull request into main, and when its checks pass, squash-merge it. Confirm main's tree is then 8ab4586279d6afc5ad3b5e1782b99771aca29be5.

DO NOT TOUCH: anything beyond the cherry-pick (the commit is complete); the Stripe and Premium links; other pc/ branches.

SUCCESS CONDITION:
- The tree before, after the cherry-pick and after the merge match ca46759a…, 8ab45862… and 8ab45862….
- The build check is clean and every test passes; test-lessons reports 75 pages; test-casino-tools lists volatility, feature, jackpot and slotsession.
- `grep -c 'class="mc[^"]*" data-module="[0-9]" href="/academy/slots/' academy/slots/index.html` = 7.
- `grep -c 'loadMod\|<style>' academy/slots/index.html` = 0.
- `grep -c "academy/slots/index.html" scripts/test-headings.js` = 0.
- `grep -rli "near misses are programmed" --include=*.html --include=*.js .` prints nothing.
- Both mutations fail and are restored.

STOP IF: main's tree before isn't ca46759a…; the cherry-pick conflicts or gives a different tree; any test fails other than under a mutation; a mutation passes; the build check changes files; the pull request can't be merged cleanly.
```

---

Q3 to Q5 are built by CC from the contract, with no PC commit. Each starts from `main` as the contract before it left it. The branch is CC's own: `q/<name>`, from `main`.

## Q3. "More in the Academy" tiles generated from pricing.js

Branch: `q/related-tiles`.

```
TASK: Generate the "More in the Academy" tiles on every course page from assets/pricing.js, so each course is described once and every page that links to it says the same thing.

ROOT CAUSE: The tiles at the foot of the 11 course pages (academy/<slug>/index.html, inside <div class="fs-tiles">) are written by hand. The same course is described differently on different pages (Blackjack three ways, Roulette three ways), some descriptions are stale or marketing copy ("Card counting and quantitative trading share the same foundation", "Both have terrible expected value"), and renaming Slots on 13 Dec meant editing three pages by hand, two of which still claimed near misses are programmed until PC's Slots batch corrected them. Crypto Trading and Options link to the hub and home page instead of courses.

CLASS CHECK: Yes: the same hand-written block on 11 pages, the shape the course cards had before scripts/build-course-cards.js. The fix is in the shared layer: each course's tile text and its related courses live in assets/pricing.js (the one source for course data), and one generator writes every page's tiles, as build-course-cards.js does for the cards.

EXACT CHANGE:
1. assets/pricing.js: give every course two fields, `tile` (one line) and `related` (three course slugs, in order). Use exactly these:
   - poker: tile "Pot odds, equity and ranges: the maths of a card game played against other players."; related blackjack, sports-betting, trading
   - sports-betting: tile "Implied probability, the bookmaker's margin, expected value and staking, from reading a price to betting in-play."; related poker, lottery, trading
   - lottery: tile "The chance of every prize, what a ticket returns on average, and where the rest of the money goes."; related slots, sports-betting, roulette
   - roulette: tile "A wheel where every bet has the same 2.70% edge, and no betting system changes it."; related craps, slots, blackjack
   - craps: tile "Two dice, and bets with edges from 0% to 16.67% on the same table."; related roulette, baccarat, blackjack
   - baccarat: tile "Banker, Player and Tie: three bets on the same cards, with edges from about 1% to over 14%."; related blackjack, craps, roulette
   - blackjack: tile "The value of every play, worked out hand by hand, and what each table rule does to the house edge."; related poker, baccarat, roulette
   - slots: tile "What return to player means, counted from a game's reels; near misses on fair reels; and what a session costs."; related roulette, lottery, blackjack
   - trading: tile "Risk and reward, position sizing and the Kelly criterion: the arithmetic of a trade."; related sports-betting, poker, options
   - crypto-trading: tile "Volatility, leverage, funding rates and impermanent loss, worked out."; related trading, options, sports-betting
   - options: tile "Black-Scholes, the Greeks and implied volatility, from first principles."; related trading, crypto-trading, sports-betting
2. New scripts/build-related-tiles.js, modelled on scripts/build-course-cards.js (reuse its loadPrices, esc and titleCase by exporting them; don't copy them). For each course in pricing.js it rewrites academy/<slug>/index.html between `<!-- RELATED-TILES:START generated from assets/pricing.js by scripts/build-related-tiles.js; do not edit by hand -->` and `<!-- RELATED-TILES:END -->`, placed inside the page's <div class="fs-tiles">, with one tile per related course, in order: `<a class="fs-tile" href="/academy/<slug>/"><span class="fs-tile-title"><titleCase(name)></span><span class="fs-tile-desc"><tile></span><span class="fs-tile-foot">Open the course</span></a>`. It throws if a page lacks exactly one marker pair, if a related slug isn't a course, if a course relates to itself or repeats one. Add it to scripts/build.js, including --check.
3. On each of the 11 course pages, replace the hand-written tiles inside <div class="fs-tiles"> with the marker pair, then run `node scripts/build.js`.
4. New scripts/test-related-tiles.js: every course has a `tile` (no more than 120 characters, no "!") and exactly three valid, distinct `related` slugs, none itself; every course page has one marker pair whose contents equal the generator's output; no `class="fs-tile"` link sits outside the markers on a course page; changing a course's `tile` in a copy of pricing.js changes the tile on every page that relates to it (as scripts/test-course-cards.js does for cards).
5. Docs: .claude/rules/academy-courses.md (a line under "What every course page must have": the tiles are generated, never edited by hand); .claude/rules/directory-structure.md (the new script and test); PROJECT.md §Roadmap (related-course links: generated from pricing.js, 13 Dec 2026).

DO NOT TOUCH: the course cards and their generator's output; the tiles' look (four-signs.css); lesson pages; any course page content outside <div class="fs-tiles">; the Learn, Tools and Everyday pages.

SUCCESS CONDITION:
- `node scripts/build.js --check` is clean and every test passes, including the new one.
- `grep -c "RELATED-TILES:START" academy/*/index.html` gives 1 for each of the 11 pages.
- `grep -rl "Academy hub</span>\|Back to MathsWins" academy/*/index.html` prints nothing.
- Mutation: change one tile's text in assets/pricing.js without rebuilding; scripts/test-related-tiles.js (or the build check) fails. Restore.
- Mutation: add a hand-written `<a class="fs-tile" href="/academy/poker/">…</a>` after the END marker on one page; scripts/test-related-tiles.js fails. Restore.

STOP IF: main's tree isn't 8ab4586279d6afc5ad3b5e1782b99771aca29be5 at the start (Q2 not merged); a course page has no <div class="fs-tiles"> or more than one; any existing test fails; the change needs to touch anything in DO NOT TOUCH.
```

---

## Q4. Course pages' JSON-LD generated from pricing.js

Branch: `q/course-jsonld`.

```
TASK: Generate each course page's Course JSON-LD block from assets/pricing.js, replacing the one hand-kept copy of course data.

ROOT CAUSE: The <script type="application/ld+json"> Course block in the <head> of the 11 course pages is written by hand (.claude/rules/academy-courses.md, "The one hand-kept copy"). Its price must be kept in step with pricing.js by hand (test-seo only catches a mismatch afterwards), and its name, description and provider have already drifted: Poker says "21 modules teaching poker mathematics", Lottery "6 modules on lottery mathematics and expected value", Crypto Trading and Options use "EducationalOrganization" where the rest use "Organization".

CLASS CHECK: Yes: the same hand-kept block on 11 pages, holding data whose source is pricing.js. The fix is one generator writing all of them from pricing.js, as the cards and (after Q3) the tiles are.

EXACT CHANGE:
1. New scripts/build-course-jsonld.js (reusing build-course-cards.js's exported loadPrices, esc and titleCase). For each course it rewrites academy/<slug>/index.html between `<!-- COURSE-JSONLD:START generated from assets/pricing.js by scripts/build-course-jsonld.js; do not edit by hand -->` and `<!-- COURSE-JSONLD:END -->` with one `<script type="application/ld+json">` holding, as one line of JSON written with JSON.stringify (so it always parses): `{"@context":"https://schema.org","@type":"Course","name":<titleCase(name)>,"description":<desc>,"provider":{"@type":"Organization","name":"MathsWins","url":"https://mathswins.co.uk"},"offers":{"@type":"Offer","price":<the course's lowest tier price, as a string with two decimals>,"priceCurrency":"GBP"},"educationalLevel":"Adult Education","hasCourseInstance":{"@type":"CourseInstance","courseMode":"online","courseWorkload":"Self-paced"}}`. It throws if a page lacks exactly one marker pair. Add it to scripts/build.js, including --check.
2. On each course page, replace the existing Course <script type="application/ld+json">…</script> with the marker pair, then run `node scripts/build.js`.
3. New scripts/test-course-jsonld.js: every course page has one marker pair whose contents equal the generator's output and parse as JSON; no other ld+json block of @type Course is on a course page; the price equals the lowest tier in pricing.js; changing a tier price in a copy of pricing.js changes the generated block.
4. Docs: .claude/rules/academy-courses.md: replace "The one hand-kept copy" section with a short "Generated blocks" section (cards, tiles, JSON-LD: all from pricing.js); update "Adding or changing a module"/PROJECT.md §Pricing wording that tells anyone to edit the JSON-LD by hand (search for "by hand" and "JSON-LD"); .claude/rules/directory-structure.md; PROJECT.md §Roadmap (JSON-LD offers generated, 13 Dec 2026).

DO NOT TOUCH: lesson pages' JSON-LD (built by build-lessons.js); the meta description and Open Graph tags; any page that isn't academy/<slug>/index.html; test-seo's checks (they stay as a second check).

SUCCESS CONDITION:
- The build check is clean and every test passes, including the new one; `node scripts/audit-seo.js` still reports 0 Course price mismatches and 0 blocks that do not parse.
- `grep -c "COURSE-JSONLD:START" academy/*/index.html` gives 1 for each of the 11 pages; `grep -l "EducationalOrganization" academy/*/index.html` prints nothing.
- Mutation: change a price in assets/pricing.js without rebuilding; the build check or a test fails. Restore.

STOP IF: Q3 isn't merged; a course page has more than one Course block or none; any existing test fails; academy-courses.md or PROJECT.md says something about JSON-LD that this change would make untrue and the fix isn't obvious.
```

---

## Q5. Remove the unused, unsourced `stats` from pricing.js

Branch: `q/no-stats`.

```
TASK: Remove every course's `stats` from assets/pricing.js and the code path that would show them.

ROOT CAUSE: Each course in pricing.js carries a `stats` list ("80% Of traders lose", "0 Systems that work", "−55% Expected return", "$2T+ Market", "129 Scenarios"…). No page shows them (scripts/build-course-cards.js says so: "no page does"), several are unsourced claims or out of date, and the module counts repeat `modules`, which a second copy can contradict.

CLASS CHECK: Yes: dead data in the shared course table, the kind of second copy that drifts. The fix is in the shared layer: delete the field and the unused branch, and make the test refuse it coming back.

EXACT CHANGE:
1. assets/pricing.js: delete the `stats:` line of every course.
2. scripts/build-course-cards.js: remove the `if (page.stats) { … }` branch in renderCard and its mention in the comment above, and any `stats` or stat-class settings in PAGES.
3. scripts/test-course-cards.js: it builds a check from `lottery.stats[0].num` (around line 39); change that check to use another course field (`desc`), keeping what it tests (a pricing.js change reaches both pages). Add a check that no course in pricing.js has a `stats` field.
4. Run `node scripts/build.js` (the pages should not change).

DO NOT TOUCH: any other pricing.js field; the Everyday pages' .stats-bar (unrelated); the cards' look.

SUCCESS CONDITION:
- The build check is clean, `node scripts/build.js` changes no page, and every test passes.
- `grep -c "stats" assets/pricing.js scripts/build-course-cards.js` gives 0 for both.
- Mutation: add `stats: []` back to one course; scripts/test-course-cards.js fails. Restore.

STOP IF: Q4 isn't merged; any page uses `stats` after all (the build changes a page); any existing test fails.
```

---

## Q6. Trading Maths, Modules 1–3

Branch: `pc/trading-a` (PC's). If `main` is still at its parent, open the pull request straight from it, and GitHub deletes it on merge; if `main` has moved, cherry-pick its commit onto `q/trading-a` from `main` instead.

```
TASK: Land PC's commit 0ea926f (Trading Maths Modules 1–3 as lesson pages on a new trading engine, "Capital at risk." on Trading and Options) on main through a pull request.

ROOT CAUSE: Trading Modules 1–3 teach from in-page text with errors (a EUR/USD pip given as £10 a lot rather than $10; 50:1 leverage, above the FCA's 30:1 retail cap; "70% win rate with 1:3 R:R — a guaranteed loser" and notation that contradicts itself; ruin figures with no working; "never risk more than 1–2%" as advice), and Trading and Options carry no capital-at-risk line (Jon's decision, 13 Dec 2026).

CLASS CHECK: Yes. The arithmetic goes in a shared, tested engine (assets/trading-engine.js and scripts/test-trading-engine.js), which Options and Crypto Trading will build on, with the tools on the shared runner (assets/trading-tools.js). The capital-at-risk line is a partial (scripts/partials/risk-notice.html) listed in build-partials.js's PAGE_PARTIALS, so it reaches the course pages and every lesson page of both courses. Two shared-layer gaps found on the way are closed in the same commit: a `dec4` lesson format (added to FORMATS, SHOW, practice-check and the standard), and a test that no tool name is listed twice in build-lessons.js's TOOLS (a second "sizing" had silently replaced Poker's tool).

EXACT CHANGE:
1. Confirm origin/pc/trading-a is at 0ea926f06174f2cf96bb852f77dfb3de4eb3db5a, one commit on 1d5f475 (#69), with tree 9bcde6fa71b439d28fdd5b31221e01e1a5236629. If origin/main is 1d5f475, use the branch as it is; otherwise `git checkout -b q/trading-a origin/main`, `git cherry-pick 0ea926f`, and check the tree is the one main's tree plus the commit gives (it must build and pass all tests; STOP IF it conflicts).
2. The commit changes 27 files: new assets/trading-engine.js, assets/trading-tools.js, scripts/test-trading-engine.js, scripts/test-trading-tools.js, scripts/partials/risk-notice.html, scripts/data/lessons/trading/01.js–03.js and academy/trading/module-1/ to module-3/; scripts/build-lessons.js (TOOLS tradecost, rr, possize; FORMATS dec4), scripts/test-lessons.js (dec4, RELIES_ON, the duplicate-name check), assets/practice-check.js (dec4), scripts/build-partials.js and scripts/test-partials.js (risk-notice), scripts/audit-seo.js (its string), scripts/test-headings.js (COBS, Plan A, Plan B); academy/trading/index.html (cards 1–3 and the start button are links, old modules 1–3 removed, new header lines, risk-notice markers) and academy/options/index.html (risk-notice markers); assets/pricing.js (Trading's description); generated index.html, academy/index.html, sitemap.xml; PROJECT.md (compliance, roadmap, a 13 Dec decision, Open Item 5 closed), .claude/rules/directory-structure.md, .claude/rules/lesson-standard.md.
3. Run `node scripts/build.js --check`, then `for f in cloudflare-worker/test-*.mjs scripts/test-*.js; do node "$f" || echo FAILED; done`.
4. Mutations, one at a time, each restored after: (a) assets/trading-engine.js `if (w * up + l * down <= floor) fell` → `if (w * up + l * down < floor - 0.01) fell` must fail scripts/test-trading-engine.js; (b) assets/trading-tools.js `if (lev > R.FCA_MOST_LEVERAGE) return` → `if (lev > 1000) return` must fail scripts/test-trading-tools.js; (c) scripts/build-lessons.js `  possize: { title: 'Position sizing calculator'` → `  sizing: { title: 'Position sizing calculator'` must fail scripts/test-lessons.js.
5. Open the pull request into main; when its checks pass, squash-merge it.

DO NOT TOUCH: the old in-page Trading Modules 4–6 (replaced in a later batch); the Options page beyond its notice markers; other pc/ branches.

SUCCESS CONDITION:
- The commit and tree hashes match (or the cherry-pick applies cleanly).
- The build check is clean and every test passes; test-lessons reports 78 pages; test-trading-tools lists tradecost, rr and possize.
- `grep -c 'class="mc[^"]*" data-module="[0-9]" href="/academy/trading/' academy/trading/index.html` = 3.
- `grep -c "Capital at risk." academy/trading/index.html academy/options/index.html academy/trading/module-1/index.html` gives 1 for each.
- All three mutations fail and are restored.

STOP IF: the branch isn't at 0ea926f; a cherry-pick conflicts; any test fails other than under a mutation; a mutation passes; the build check changes files.
```

---

Q7 to Q9 are built by CC from the contract. Each starts from `main` as the contract before it left it.

## Q7. Course pages' meta and Open Graph descriptions generated from pricing.js

Branch: `q/course-meta`.

```
TASK: Generate each course page's <meta name="description"> and og:description from a new `meta` field in assets/pricing.js.

ROOT CAUSE: The 11 course pages' meta and Open Graph descriptions are hand-written and have drifted: Trading's og:description says "80% of traders lose… taught by a mathematician" while its meta says something else; Lottery's two differ; Crypto Trading's promises "rug pull detection" and "129 scenarios". After Q3 and Q4, they are the last hand-written course data on the course pages.

CLASS CHECK: Yes: the same hand-written pair on 11 pages, holding text whose one source should be pricing.js, as the cards, tiles and JSON-LD now are. One generator writes all of them.

EXACT CHANGE:
1. assets/pricing.js: give every course a `meta` (at most 155 characters, no "!"). Use these:
   - poker: "21 modules on poker maths: pot odds, equity and ranges, push/fold and ICM, bluffing frequencies, bankroll and the Kelly criterion. Module 1 free."
   - sports-betting: "16 modules: odds and the bookmaker's margin, value, Poisson goal models, Asian handicaps, staking, exchanges, free bets and in-play. Module 1 free."
   - trading: "6 modules on the arithmetic of trading: costs and leverage, reward and risk, position sizing, knowing an edge, survivorship and drawdowns."
   - options: "10 modules on options maths: payoffs, the binomial model, Black-Scholes, the Greeks, implied volatility and multi-leg strategies. Module 1 free."
   - crypto-trading: "10 modules on crypto trading maths: volatility, leverage and liquidation, impermanent loss, funding rates, yield and risk. Module 1 free."
   - roulette, craps, baccarat, blackjack, slots, lottery: the page's current <meta name="description"> text, unchanged (decode any HTML entity).
2. Extend the generator approach of scripts/build-course-jsonld.js (a new scripts/build-course-meta.js, or a second block in that file if it stays small; reuse loadPrices and esc). It rewrites the content attribute of the existing `<meta name="description">` and `<meta property="og:description">` on academy/<slug>/index.html (and `twitter:description` if a page has one) to the course's `meta`, escaped for an attribute. It throws if a page lacks either tag or has two. Add it to scripts/build.js, including --check.
3. Run `node scripts/build.js`.
4. New checks (in scripts/test-course-jsonld.js or a new test-course-meta.js): every course has a `meta` of at most 155 characters with no "!"; each course page's two (or three) descriptions equal it; changing a `meta` in a copy of pricing.js changes the page.
5. Docs: .claude/rules/academy-courses.md "Generated blocks" (add the descriptions), .claude/rules/directory-structure.md.

DO NOT TOUCH: page titles; lesson pages (their descriptions come from their content files); the JSON-LD descriptions (from `desc`, Q4); the `desc` and `tile` fields.

SUCCESS CONDITION:
- The build check is clean and every test passes; `node scripts/audit-seo.js` reports no description over 160 characters.
- `grep -h '<meta name="description"\|<meta property="og:description"\|<meta name="twitter:description"' academy/*/index.html | grep -c "80% of traders lose\|129 scenarios\|rug pull"` gives 0. (Amended 13 Dec after the first run: the earlier grep over whole pages also matched Crypto Module 7's card and its in-page tool, legitimate content outside this contract. PC's scoping error.)
- Mutation: edit one course page's meta description by hand; the build check or the new test fails. Restore.

STOP IF: main doesn't contain Q6's merge; a course page has no og:description or more than one; any existing test fails.
```

---

## Q8. The SEO audit's notice strings cover every notice partial

Branch: `q/notice-strings`.

```
TASK: Make scripts/audit-seo.js fail clearly, not crash, when a notice partial has no expected string, and take the strings from the partials themselves where possible.

ROOT CAUSE: NOTICE_STRINGS in scripts/audit-seo.js is a hand-kept list keyed by notice name. When PC added the risk-notice partial in Q6, the audit crashed with "Cannot read properties of undefined (reading 'forEach')" inside test-seo.js until a string was added by hand. Any new notice will do the same.

CLASS CHECK: Yes: a hand-kept list that must follow another list (PAGE_PARTIALS in scripts/build-partials.js) by hand, in shared test infrastructure. The fix is to derive the check from PAGE_PARTIALS and fail with a clear message.

EXACT CHANGE:
1. scripts/audit-seo.js: for every notice name in build-partials.js's PAGE_PARTIALS, the audit must know what string to look for. Keep NOTICE_STRINGS for the strings (the gambling notice needs two), but read the list of notices from PAGE_PARTIALS, and for a notice with no NOTICE_STRINGS entry use the text of its <strong> element in scripts/partials/<name>.html. If a partial has neither, report it as a problem in the notices section instead of throwing.
2. scripts/test-seo.js: add a self-check that a notice listed in PAGE_PARTIALS with no NOTICE_STRINGS entry still gets checked (feed the audit's notice function a stand-in).

DO NOT TOUCH: the partials' wording; which pages carry which notice; the rest of the audit.

SUCCESS CONDITION:
- The build check is clean and every test passes.
- Mutation: delete the 'risk-notice' line from NOTICE_STRINGS; test-seo still passes (the string comes from the partial). Restore.
- Mutation: delete the <strong> text from scripts/partials/risk-notice.html as well (in a scratch copy of the audit's input, not the real partial, or restore immediately); the audit reports the notice as a problem rather than crashing. Restore.

STOP IF: main doesn't contain Q7's merge; any existing test fails.
```

---

## Q9. A test that refuses marketing phrases in the course copy

Branch: `q/copy-guard`.

```
TASK: Add a test that fails if a course's description, tile or meta text in assets/pricing.js uses a marketing phrase the standing rules forbid.

ROOT CAUSE: The standing rules say "No marketing language", but nothing checks it. Marketing copy has had to be found and removed by hand in every rebuild ("The ugly truth", "the variance that kills accounts", "80% of traders lose", "Watch £500 evaporate", "129 scenarios"), and the copy now feeds the cards, tiles, JSON-LD and meta of every course.

CLASS CHECK: Yes: missing safety in shared data that every generated block reads. The check belongs at the source, pricing.js, once.

EXACT CHANGE:
1. New scripts/test-course-copy.js. For every course in assets/pricing.js, read `name`, `desc`, `tile` and `meta`, and fail (naming the course, the field and the phrase) on any of: "!", "secret", "guarantee", "they don't want", "truth", "kills", "exposing", "evaporate", "demolish", "brutal", "taught by", "scenarios", "of traders lose", "Here's what". Matching is case-insensitive. Keep the list at the top of the file with one line saying why it exists.
2. Self-checks in the same file: a stand-in course with "The ugly truth!" fails twice; the current pricing.js passes.
3. .claude/rules/directory-structure.md: the new test.

DO NOT TOUCH: pricing.js wording (if the current copy fails, STOP: PC rewords it); pages; other tests.

SUCCESS CONDITION:
- The build check is clean and every test passes, including the new one.
- Mutation: add "!" to one course's tile; the new test fails. Restore.

STOP IF: main doesn't contain Q8's merge; the current pricing.js fails the new test (report which phrase, and stop; PC will reword it).
```

---

## Q10. The overround and accumulator calculators use the tested betting tools

Branch: `q/betting-pages`. Built by CC from the contract (Jon approved this on 13 Dec 2026; PC recommended it on 11 Dec, item 10i). Starts from `main` as Q9 left it.

```
TASK: Replace the hand-written calculators on tools/overround/ and tools/accumulator-calculator/ with the Sports Betting course's tested tools (`book` and `acca`), as tools/free-bet-calculator/ already uses `freebet`, and check their worked examples against the engine.

ROOT CAUSE: Both pages do their own arithmetic in inline scripts (their own odds parsing, fraction finding, overround and accumulator sums, and an inline overround removal) that nothing tests, while the same sums exist in /assets/betting-engine.js, tested by scripts/test-betting-engine.js and shown with checked working by /assets/betting-tools.js. The free-bet page was moved onto its tool on 11 Dec for the same reason; these two were left.

CLASS CHECK: Yes: the same bug shape (a free tool page duplicating engine arithmetic untested) on two pages, already fixed once on a third. The fix is the shared layer: each page mounts the course tool through /assets/lesson-tools.js and loads the engine, so there is one implementation, and a test ties each page's hand-written examples to the engine, as for the free-bet page.

EXACT CHANGE:
1. Read tools/free-bet-calculator/index.html and the free-bet block in scripts/test-betting-tools.js (around "The free-bet calculator page uses the same freebet tool") and follow the same pattern exactly.
2. tools/overround/index.html: replace the calculator markup and its inline script with `<section class="tool" data-tool="book">…<div class="tool-ui"></div>…</section>` (heading and a one-line intro, as on the free-bet page) and load, in this order, /assets/tool-numbers.js, /assets/lesson-tools.js, /assets/betting-engine.js, /assets/betting-tools.js. Remove the page's own odds-conversion, fraction and overround code. The `book` tool takes fractional and decimal prices only; American odds go (the Sports Betting course left them out too, PROJECT.md §Decisions, item 9). Keep the page's explanatory text, FAQ and JSON-LD, but correct any figure in them that the engine contradicts, and any wording that says a method is "optimal", "guaranteed" or removes risk.
3. tools/accumulator-calculator/index.html: the same with `data-tool="acca"`. Remove its own render/calculate code and the inline overround removal.
4. Analytics: if either page called mwTrack from its old calculator, do what the free-bet page does now (if it no longer tracks, drop the calls).
5. scripts/test-betting-tools.js: add a block for each page, like the free-bet one: the page must contain its `<section class="tool" data-tool="…">` and the betting-tools script tag, every worked figure written in the page's explanatory text must equal what the engine gives (build the expected strings from the engine, as the free-bet block does), and the page must not say "guaranteed", "optimal" or "removes all".
6. scripts/data/tools.js: update the two cards' text if it describes a feature that is gone (American odds).
7. Docs: .claude/rules/tools-list.md (a line: tool pages whose calculator is a course tool mount it with data-tool and load the engine, never reimplement it), PROJECT.md (the tools section or the 11 Dec item 10i: done 13 Dec).

DO NOT TOUCH: assets/betting-engine.js and assets/betting-tools.js (if a page needs something the tools can't do, STOP); the Sports Betting lessons; the free-bet page; other tool pages.

SUCCESS CONDITION:
- The build check is clean and every test passes; scripts/test-tool-cards.js and scripts/test-seo.js still pass for both pages.
- `grep -c "function toDecimal\|function calculate\|function render" tools/overround/index.html tools/accumulator-calculator/index.html` gives 0 for both.
- Each page has exactly one `data-tool=` section and loads /assets/betting-tools.js once.
- Mutation: change one worked figure in the overround page's text by a penny or a point; scripts/test-betting-tools.js fails. Restore.

STOP IF: main doesn't contain Q9's merge; either page needs a calculation the `book` or `acca` tools don't offer; the gambling notice or any compliance text would be lost; any existing test fails.
```

---

## Q11. Trading Maths, Modules 4–6 and the course page

Branch: `pc/trading-b` (PC's), one commit on top of `pc/trading-a`. Because Q6 is squash-merged, this commit is always cherry-picked: onto `q/trading-b` from `main` after Q10.

```
TASK: Land PC's commit 3edb793 (Trading Maths Modules 4–6 as lesson pages, and the Trading course page rebuilt to list and sell only) on main through a pull request.

ROOT CAUSE: Trading Modules 4–6 still teach from in-page text on the course page, with unworked claims (the survivorship module states of named "gurus" that "They have no edge. They had luck." as fact; the drawdown module gives "max drawdown ~8-12%" to "~25-40%" by win rate with no working or source, and says "At 2% risk per trade, double these numbers", which the exact count contradicts: a 20% fall is about 6.4 times as likely at 2% as at 1%), and the course page still carries the old in-page engine, so it sits outside test-headings.

CLASS CHECK: Yes. The new arithmetic (edgeStats, aheadByLuck, survivors) goes in the shared, tested trading engine, with the tools on the shared runner, and every engine-worked figure typed in a lesson is checked by test-trading-engine.js. One shared-layer gap found on the way is closed in the same commit: build-lessons.js refused an input named after a formula function (exp, sqrt, ln, phi) but not a result, which crashed test-lessons with an unreadable error; results are now refused the same way.

EXACT CHANGE:
1. Confirm origin/pc/trading-b is at 3edb793, one commit on 0ea926f (pc/trading-a), with tree 0a53e17070b2f7f426f3beba57a7fd75f6553767. Confirm main contains Q6 (academy/trading/module-3/index.html exists). Then `git checkout -b q/trading-b origin/main` and `git cherry-pick 3edb793`.
2. The commit changes 18 files: new scripts/data/lessons/trading/04.js–06.js and academy/trading/module-4/ to module-6/; assets/trading-engine.js (edgeStats, aheadByLuck, survivors), assets/trading-tools.js (tradeedge, survivors, drawdown), scripts/test-trading-engine.js, scripts/test-trading-tools.js; scripts/build-lessons.js (TOOLS, and the refusal of a result named after a function), scripts/test-lessons.js (RELIES_ON), scripts/test-headings.js (Trading's exemption removed); academy/trading/index.html (cards 4–6 are links; the in-page modules, style block, script, loadMod and the old screens removed; a "What this course is, and isn't" section); sitemap.xml; PROJECT.md (roadmap), .claude/rules/directory-structure.md, .claude/rules/lesson-standard.md.
3. Run `node scripts/build.js`, and commit anything it regenerates (generated blocks that Q7–Q10 changed on main) in a second commit on q/trading-b; then `node scripts/build.js --check`, then `for f in cloudflare-worker/test-*.mjs scripts/test-*.js; do node "$f" || echo FAILED; done`.
4. Mutations, one at a time, each restored after: (a) assets/trading-engine.js `expected: traders * each` → `expected: each` must fail scripts/test-trading-engine.js; (b) scripts/data/lessons/trading/06.js `s20: 0.0291` → `s20: 0.0292` must fail scripts/test-trading-engine.js; (c) assets/trading-engine.js `if (2 * k > trades)` → `if (2 * k >= trades)` must fail scripts/test-trading-engine.js.
5. Open the pull request into main; when its checks pass, squash-merge it.

DO NOT TOUCH: the Options and Crypto Trading pages and lessons; Trading Modules 1–3 beyond what the commit changes; other pc/ branches.

SUCCESS CONDITION:
- The commit and tree hashes match, and the cherry-pick applies without conflict.
- The build check is clean and every test passes; test-lessons reports 81 pages; test-trading-tools lists tradecost, rr, possize, tradeedge, survivors and drawdown; test-headings no longer exempts academy/trading/index.html.
- `grep -c 'class="mc[^"]*" data-module="[0-9]" href="/academy/trading/' academy/trading/index.html` = 6.
- `grep -c "loadMod" academy/trading/index.html` = 0.
- `grep -c "Capital at risk." academy/trading/module-6/index.html` = 1.
- All three mutations fail and are restored.

STOP IF: the branch isn't at 3edb793; Q6 is not on main; the cherry-pick conflicts; the build regenerates anything other than generated blocks; any test fails other than under a mutation; a mutation passes.
```

---

## Q12. Crypto Trading Maths, Modules 1–3

Branch: `pc/crypto-a2` (PC's), one commit on top of `pc/trading-b`. Always cherry-picked: onto `q/crypto-a` from `main` after Q11.

```
TASK: Land PC's commit 732f044 (Crypto Trading Maths Modules 1–3 as lesson pages on a new crypto engine) on main through a pull request.

ROOT CAUSE: Crypto Trading Modules 1–3 teach from in-page module files with unsourced figures (hash rates, token counts, "95% reach zero", gas costs, de-peg details, "actual data" on falls) and wrong ones: the old Module 3 put liquidation at 10× leverage within a day, a week and 30 days at 0.35%, 5.2% and 15.8%, where a driftless random walk with a 3.5% daily move gives 0.43%, 28.1% and 60.3%; and it reads as advice in places.

CLASS CHECK: Yes. The arithmetic goes in a shared, tested engine (assets/crypto-engine.js, checked by scripts/test-crypto-engine.js, including the lessons' own figures), with the tools on the shared runner (assets/crypto-tools.js). Two shared-layer gaps found on the way are closed in the same commit: scripts/working-check.js now reads dollar amounts as figures (it read only pounds, so every line of working in dollars, in lessons and tools, was never checked); and scripts/test-headings.js matches proper names longest first ("Trading Maths" was splitting "Crypto Trading Maths"). Turning on the dollar check exposed one line in Trading Module 1 that held only because the standard lot and the pip were declared as example inputs the nudge test moves; they are definitions, so scripts/data/lessons/trading/01.js now declares them as fixed results, which leaves that lesson's page unchanged and adds no exception to NUDGE_ONLY.

EXACT CHANGE:
1. Confirm origin/pc/crypto-a2 is at 732f04404023dc3bcddd20dae661af81fba94a98, one commit on 3edb793, with tree 85e90a1da5af912ea5e160523fac24b45ba08e06. Confirm main contains Q11 (academy/trading/module-6/index.html exists). Then `git checkout -b q/crypto-a origin/main` and `git cherry-pick 732f044`.
2. The commit changes 24 files: new assets/crypto-engine.js, assets/crypto-tools.js (chaincost, cryptovol, liqprice), scripts/test-crypto-engine.js, scripts/test-crypto-tools.js, scripts/data/lessons/crypto-trading/01.js–03.js and academy/crypto-trading/module-1/ to module-3/; deleted academy/crypto-trading/modules/crypto-m1-landscape.js, crypto-m2-volatility.js, crypto-m3-leverage.js; academy/crypto-trading/index.html (cards 1–3 and the start button are links, their in-page entries and script tags removed; modules 4–10 unchanged); scripts/build-lessons.js (TOOLS), scripts/test-lessons.js (RELIES_ON), scripts/working-check.js (dollars), scripts/test-headings.js (longest names first; "Policy Statement"), scripts/test-partials.js (a fixture pointed at crypto-m4-amm-il.js), scripts/data/lessons/trading/01.js (lot and pip as definitions); sitemap.xml; PROJECT.md (roadmap; §Decisions 13 Dec items 1 and 6), .claude/rules/directory-structure.md, .claude/rules/lesson-standard.md.
3. Run `node scripts/build.js`; commit anything it regenerates (generated blocks only) in a second commit; then `node scripts/build.js --check`, then `for f in cloudflare-worker/test-*.mjs scripts/test-*.js; do node "$f" || echo FAILED; done`.
4. Mutations, one at a time, each restored after: (a) in assets/crypto-engine.js's long liquidation formula, `+ mm` → `- mm` must fail scripts/test-crypto-engine.js; (b) in scripts/data/lessons/crypto-trading/01.js, the line `'Collateral: {{units}} × ${{price|count}} = ${{worth}}',` → `'Collateral: {{two}} × {{units}} × ${{price|count}} = ${{worth}}',`, then `node scripts/build-lessons.js`: scripts/test-lessons.js must fail (PC checked that it passes with main's old working-check.js, which read only pounds, so this mutation proves the dollar check); (c) add `onclick="loadMod('c2')"` to card 2 of academy/crypto-trading/index.html: scripts/test-access-ladder.mjs must fail.
5. Open the pull request into main; when its checks pass, squash-merge it.

DO NOT TOUCH: crypto modules 4–10 and their files; the Options and Trading pages; other pc/ branches.

SUCCESS CONDITION:
- The commit and tree hashes match, and the cherry-pick applies without conflict.
- The build check is clean and every test passes; test-lessons reports 84 pages; test-crypto-tools lists chaincost, cryptovol and liqprice.
- `grep -c 'class="mc[^"]*" data-module="[0-9]*" href="/academy/crypto-trading/' academy/crypto-trading/index.html` = 3.
- `grep -c "'trading/01'" scripts/test-lessons.js` = 1 (its RELIES_ON entry only; no NUDGE_ONLY entry).
- `grep -c "Cryptoassets are not regulated in the UK" academy/crypto-trading/module-3/index.html` = 1.
- All three mutations fail and are restored.

STOP IF: the branch isn't at 732f044; Q11 is not on main; the cherry-pick conflicts; the build regenerates anything other than generated blocks; any test fails other than under a mutation; a mutation passes.
```

---

## Q13. Options Maths, Modules 1–3

Branch: `pc/options-a2` (PC's), one commit on top of `pc/crypto-a2`. Always cherry-picked: onto `q/options-a` from `main` after Q12.

```
TASK: Land PC's commit f478b16 (Options Maths Modules 1–3 as lesson pages on a new options engine) on main through a pull request.

ROOT CAUSE: Options Modules 1–3 teach from in-page text with errors: an at-the-money £4 call beside a £3 put, which put-call parity forbids when interest is left out; a one-standard-deviation range at 30% volatility given as £70–£130 rather than £74.08–£134.99 on the log scale; a one-step tree whose rounded growth and q don't reproduce its own prices; an unsourced "UK rates around 4–5%"; and marketing lines ("that's why options exist", "most out-of-the-money options expire worthless" with no source).

CLASS CHECK: Yes. The arithmetic goes in a shared, tested engine (assets/options-engine.js, checked by scripts/test-options-engine.js against published values, Hull's Black-Scholes example, every path of small trees, parity, convergence and simulation), with the tools on the shared runner (assets/options-tools.js). No shared layer beyond the builder's TOOLS list and RELIES_ON is changed.

EXACT CHANGE:
1. Confirm origin/pc/options-a2 is at f478b16f5099325475c76e6422b14d7b2b4de008, one commit on 732f044, with tree 1241935272f7933a7d840e46161025344a99cf1a. Confirm main contains Q12 (assets/crypto-engine.js exists). Then `git checkout -b q/options-a origin/main` and `git cherry-pick f478b16`.
2. The commit changes 17 files: new assets/options-engine.js, assets/options-tools.js (optpayoff, optrange, optbinom), scripts/test-options-engine.js, scripts/test-options-tools.js, scripts/data/lessons/options/01.js–03.js and academy/options/module-1/ to module-3/; academy/options/index.html (cards 1–3 and the start button are links; modules 4–10 still open in the page); scripts/build-lessons.js (TOOLS), scripts/test-lessons.js (RELIES_ON); sitemap.xml; PROJECT.md (roadmap), .claude/rules/directory-structure.md, .claude/rules/lesson-standard.md.
3. Run `node scripts/build.js`; commit anything it regenerates (generated blocks only) in a second commit; then `node scripts/build.js --check`, then the full test loop.
4. Mutations, one at a time, each restored after: (a) in assets/options-engine.js make the put payoff max(S − K, 0): scripts/test-options-engine.js must fail; (b) in scripts/data/lessons/options/03.js change the typed five-step tree price 4.75 to 4.74: scripts/test-options-engine.js must fail; (c) change card 2 of academy/options/index.html back to an `onclick="loadMod(2)"` div: scripts/test-access-ladder.mjs must fail.
5. Open the pull request into main; when its checks pass, squash-merge it.

DO NOT TOUCH: options modules 4–10; the Trading and Crypto pages; other pc/ branches.

SUCCESS CONDITION:
- The commit and tree hashes match, and the cherry-pick applies without conflict.
- The build check is clean and every test passes; test-lessons reports 87 pages; test-options-tools lists optpayoff, optrange and optbinom.
- `grep -c 'class="mc[^"]*" data-module="[0-9]*" href="/academy/options/' academy/options/index.html` = 3.
- `grep -c "Capital at risk." academy/options/module-2/index.html` = 1 and `grep -c "Not financial advice." academy/options/module-2/index.html` ≥ 1.
- All three mutations fail and are restored.

STOP IF: the branch isn't at f478b16; Q12 is not on main; the cherry-pick conflicts; the build regenerates anything other than generated blocks; any test fails other than under a mutation; a mutation passes.
```

---

## Q14. Crypto Trading Maths, Modules 4–6

Branch: `pc/crypto-b` (PC's), one commit on top of `pc/options-a2`. Always cherry-picked: onto `q/crypto-b` from `main` after Q13.

```
TASK: Land PC's commit 564010e (Crypto Trading Maths Modules 4–6 as lesson pages, with three tools on the crypto engine) on main through a pull request.

ROOT CAUSE: Crypto Modules 4–6 teach from in-page module files with a wrong figure (impermanent loss at ten times the price given as −42.54%; it is 2√10 ÷ 11 − 1 = −42.50%), unsourced claims (a 45–55% chance of a correction after high funding, "volume 3–5× spot", FDV ratios "across crypto", "40–60% of unlocked tokens sold within 30 days", exchange-flow, whale and MVRV thresholds, Ethereum burn statistics) and advice ("reduce or close", "a REAL arbitrage used by professional desks").

CLASS CHECK: Yes. The arithmetic goes in the shared, tested crypto engine (a pool traded swap by swap, the cash-and-carry, token unlocks, Bitcoin's issuance, false signals), with every figure the lessons show checked by scripts/test-crypto-engine.js, and the tools on the shared runner. One local guard in crypto-tools.js (`chance`) is a stopgap that Q15 replaces with the shared formatter.

EXACT CHANGE:
1. Confirm origin/pc/crypto-b is at 564010ed754c169bc11286b4333224a11b4989b3, one commit on f478b16, with tree 00abff7eb7b4abdd576f580d8eba483f53018771. Confirm main contains Q13 (assets/options-engine.js exists). Then `git checkout -b q/crypto-b origin/main` and `git cherry-pick 564010e`.
2. The commit changes 21 files: new scripts/data/lessons/crypto-trading/04.js–06.js and academy/crypto-trading/module-4/ to module-6/; assets/crypto-engine.js, assets/crypto-tools.js (poolloss, fundcost, tokensupply), scripts/test-crypto-engine.js, scripts/test-crypto-tools.js; academy/crypto-trading/index.html (cards 4–6 are links; their in-page entries removed); deleted academy/crypto-trading/modules/crypto-m4-amm-il.js, crypto-m5-funding.js, crypto-m6-supply-onchain.js; scripts/build-lessons.js (TOOLS), scripts/test-lessons.js (RELIES_ON), scripts/test-partials.js (fixture pointed at crypto-m7-predatory.js); sitemap.xml; PROJECT.md (roadmap; §Decisions item 6), .claude/rules/lesson-standard.md, .claude/rules/directory-structure.md.
3. Run `node scripts/build.js`; commit anything it regenerates (generated blocks only) in a second commit; then `node scripts/build.js --check`, then the full test loop.
4. Mutations, one at a time, each restored after: (a) in assets/crypto-engine.js change impermanent loss to √r ÷ (1 + r) − 1: scripts/test-crypto-engine.js must fail; (b) in the pool's buy cost divide by (x + dx) instead of (x − dx): scripts/test-crypto-engine.js must fail; (c) turn card 5 of academy/crypto-trading/index.html back into a `loadMod('c5')` div: scripts/test-access-ladder.mjs must fail.
5. Open the pull request into main; when its checks pass, squash-merge it.

DO NOT TOUCH: crypto modules 7–10 and their files (including the Module 7 card's wording); the Trading and Options pages; other pc/ branches.

SUCCESS CONDITION:
- The commit and tree hashes match, and the cherry-pick applies without conflict.
- The build check is clean and every test passes; test-lessons reports 90 pages; test-crypto-tools lists chaincost, cryptovol, liqprice, poolloss, fundcost and tokensupply.
- `grep -c 'class="mc[^"]*" data-module="[0-9]*" href="/academy/crypto-trading/' academy/crypto-trading/index.html` = 6.
- `ls academy/crypto-trading/modules/` lists no crypto-m4, crypto-m5 or crypto-m6 file.
- All three mutations fail and are restored.

STOP IF: the branch isn't at 564010e; Q13 is not on main; the cherry-pick conflicts; the build regenerates anything other than generated blocks; any test fails other than under a mutation; a mutation passes.
```

---

## Q15. Options Maths, Modules 4–6

Branch: `pc/options-b2` (PC's), one commit on top of `pc/crypto-b`. Always cherry-picked: onto `q/options-b` from `main` after Q14.

```
TASK: Land PC's commit c38b8d5 (Options Maths Modules 4–6 as lesson pages: Black-Scholes, delta and hedging, the other Greeks) on main through a pull request.

ROOT CAUSE: Options Modules 4–6 teach from in-page text with wrong figures and claims: a Black-Scholes call of £4.62 at 5% printed from rounded pieces (it is £4.61, 4.61499…); doubling volatility giving £8.77 (it is £8.55); an at-the-money put of £3.38 (£3.37); delta called the chance of ending in the money (that is the risk-neutral N(d₂), 52.0% against delta's 56.0%); an at-the-money straddle's delta given as nought (it is 0.1192); "the last 30 days account for more decay than the first 150" (false for this call); "Black Monday happened on a Tuesday"; volatility "by far" the most sensitive input; and advice ("buy with plenty of time", "sell with 30–45 days to expiry", "Consult a qualified financial adviser").

CLASS CHECK: Yes. The arithmetic goes in the shared, tested options engine (normPdf and greeks(), checked against Hull, finite differences and the Black-Scholes equation), with the tools on the shared runner. Two shared-layer additions close gaps rather than patch one lesson: a `dec6` lesson format (FORMATS, test-lessons SHOW and STEP, practice-check.js, the standard), because Black-Scholes working needs its pieces to six places for d₁ at four to hold at nudged figures, with nothing added to NUDGE_ONLY; and an `engineChecks` field in lesson content files that scripts/test-options-engine.js works out with the engine and compares, so every engine-worked Greek a lesson types is checked.

EXACT CHANGE:
1. Confirm origin/pc/options-b2 is at c38b8d5c96ecaaa29012511764c0f5a4744675c1, one commit on 564010e, with tree 1adc5a7a7e835e5e417103bdb3a287f7340ff329. Confirm main contains Q14 (academy/crypto-trading/module-6/index.html exists). Then `git checkout -b q/options-b origin/main` and `git cherry-pick c38b8d5`.
2. The commit changes 18 files: new scripts/data/lessons/options/04.js–06.js and academy/options/module-4/ to module-6/; assets/options-engine.js, assets/options-tools.js (bsprice, optdelta, greeks), assets/practice-check.js (dec6), scripts/build-lessons.js (TOOLS, dec6), scripts/test-lessons.js (dec6, RELIES_ON), scripts/test-options-engine.js, scripts/test-options-tools.js; academy/options/index.html (cards 4–6 are links; modules 7–10 still open in the page); sitemap.xml; PROJECT.md (roadmap; §Decisions item 6), .claude/rules/directory-structure.md, .claude/rules/lesson-standard.md.
3. Run `node scripts/build.js`; commit anything it regenerates (generated blocks only) in a second commit; then `node scripts/build.js --check`, then the full test loop.
4. Mutations, one at a time, each restored after: (a) in assets/options-engine.js remove σ from gamma's denominator: scripts/test-options-engine.js must fail; (b) in scripts/data/lessons/options/06.js halve the formula for `vegaPt`: scripts/test-options-engine.js must fail; (c) give card 5 of academy/options/index.html `onclick="loadMod('om5')"` in place of its link: scripts/test-access-ladder.mjs must fail.
5. Open the pull request into main; when its checks pass, squash-merge it.

DO NOT TOUCH: options modules 7–10 (including their cards' typed counts, which go with their rebuild); the Trading and Crypto pages; other pc/ branches.

SUCCESS CONDITION:
- The commit and tree hashes match, and the cherry-pick applies without conflict.
- The build check is clean and every test passes; test-lessons reports 93 pages; test-options-tools lists optpayoff, optrange, optbinom, bsprice, optdelta and greeks.
- `grep -c 'class="mc[^"]*" data-module="[0-9]*" href="/academy/options/' academy/options/index.html` = 6.
- `grep -c "Capital at risk." academy/options/module-6/index.html` = 1.
- All three mutations fail and are restored.

STOP IF: the branch isn't at c38b8d5; Q14 is not on main; the cherry-pick conflicts; the build regenerates anything other than generated blocks; any test fails other than under a mutation; a mutation passes.
```

---

## Q16. Options Maths, Modules 7–10 and the course page

Branch: `pc/options-c` (PC's), one commit on top of `c38b8d5`. Always cherry-picked: onto `q/options-c` from `main` after Q15.

```
TASK: Land PC's commit e11e44d (Options Maths, Modules 7–10 and the course page) on main through a pull request.

ROOT CAUSE: Options Modules 7–10 teach from in-page code with wrong figures and advice: a £6.50 call "≈ 28.5%" implied volatility (it is 29.58% at the old 5%); a Kelly fraction of 0.50 ÷ 3 = 16.7% for a bet winning 2 at 70% and losing 3 (it is 0.70 − 0.30 × 3 ÷ 2 = 25% of the account at risk); a call "needs above £162.50 to break even" (the call alone breaks even at £156.50; £162.50 is the straddle's); an early-exercise case at the money, where it does not apply; typed skew and VIX tables, "never risk more than 2–5%", "buying protection when VIX is low has been a smart strategy", and earnings verdicts, none sourced.

CLASS CHECK: Yes. The arithmetic goes in the shared, tested options engine, with every figure the lessons show checked by `engineChecks` in scripts/test-options-engine.js; the tools on the shared runner. One engine fault of a general kind is fixed at its source: normCdf worked the lower tail as 1 − cdf, so N(−9.5) came out as exactly 0; it now works the tail directly, tested against Abramowitz and Stegun. One local guard (options-tools.js `chanceText`) is a stopgap that Q18 replaces with the shared formatter.

EXACT CHANGE:
1. Confirm origin/pc/options-c is at e11e44d4ddddc6ca637cfa57e23f261508a36fe3, one commit on c38b8d5, with tree cb2467152036f3d74cdb99b68074c21007221346. Confirm main contains Q15 (academy/options/module-6/index.html exists). Then `git checkout -b q/options-c origin/main` and `git cherry-pick e11e44d`.
2. The commit changes 23 files: new scripts/data/lessons/options/07.js–10.js and academy/options/module-7/ to module-10/; assets/options-engine.js (normCdf works a lower tail directly; impliedVol, strategies, chances, riskNeutralAverage, kellyRisk and others), assets/options-tools.js (impliedvol, optstrategy, optrisk, optcase), scripts/test-options-engine.js (engineChecks may name an engine function), scripts/test-options-tools.js, scripts/build-lessons.js (TOOLS), scripts/test-lessons.js (RELIES_ON), scripts/test-headings.js (SIFMA; the Options exemption removed); academy/options/index.html rebuilt to list and sell only (no loadMod, no in-page style, script or screens; a "What this course is, and isn't" section); assets/pricing.js (the Options description, factual); generated index.html, academy/index.html, sitemap.xml; PROJECT.md, .claude/rules/directory-structure.md, .claude/rules/lesson-standard.md.
3. Run `node scripts/build.js`; commit anything it regenerates (generated blocks only) in a second commit; then `node scripts/build.js --check`, then the full test loop.
4. Mutations, one at a time, each restored after: (a) in assets/options-engine.js turn impliedVol's bisection the wrong way: scripts/test-options-engine.js must fail; (b) in scripts/data/lessons/options/07.js change `iv: 0.302052,` to `iv: 0.302053,`: scripts/test-options-engine.js must fail (PC checked that it does); (c) give card 8 of academy/options/index.html an `onclick="loadMod(8)"` in place of its link: scripts/test-access-ladder.mjs must fail.
5. Open the pull request into main; when its checks pass, squash-merge it.

DO NOT TOUCH: the Trading and Crypto pages; the meta and og descriptions (Q7's generator owns them); other pc/ branches.

SUCCESS CONDITION:
- The commit and tree hashes match, and the cherry-pick applies without conflict.
- The build check is clean and every test passes; test-lessons reports 97 pages; test-options-tools lists ten tools ending impliedvol, optstrategy, optrisk, optcase.
- `grep -c 'class="mc[^"]*" data-module="[0-9]*" href="/academy/options/' academy/options/index.html` = 10, and `grep -c "loadMod" academy/options/index.html` = 0.
- `grep -c "academy/options/index.html" scripts/test-headings.js` = 0.
- All three mutations fail and are restored.

STOP IF: the branch isn't at e11e44d; Q15 is not on main; the cherry-pick conflicts; the build regenerates anything other than generated blocks; any test fails other than under a mutation; a mutation passes; scripts/test-course-copy.js (Q9) fails on the new description.
```

---

## Q17. Crypto Trading Maths, Modules 7–10 and the course page

Branch: `pc/crypto-c2` (PC's), one commit on top of `e11e44d`. Always cherry-picked: onto `q/crypto-c2` from `main` after Q16.

```
TASK: Land PC's commit 34c610d (Crypto Trading Maths, Modules 7–10 and the course page) on main through a pull request.

ROOT CAUSE: Crypto Modules 7–10 teach from in-page module files with wrong figures, unsourced figures and a how-to: 100% APR compounded quarterly given as 114.4% APY (it is 144.14%), monthly 126.8% (161.30%), 500% daily 14,641% (14,246%); an "optimal frequency = √(2 × gas × APR)" with no consistent units; every correlation, beta and backtest figure without a source; power-law tail figures without a source; "use half or quarter Kelly" as advice; and Module 7 carries an attacker's costed plan, manipulation how-tos and named sites (Jon's decision, 13 Dec: keep the maths of liquidation cascades, drop the rest).

CLASS CHECK: Yes. The arithmetic goes in the shared, tested crypto engine (cascades against the pool sum and a fixed-point search, spreads, APY payment by payment, the normal and t(3) curves against published points, Kelly against a search), with every figure the lessons show checked by scripts/test-crypto-engine.js; the tools on the shared runner. One local pair in crypto-tools.js (`placesHolding`, `inputPlaces`) works round a shared mismatch between tool-numbers.js and working-check.js; Q19 fixes that at the shared layer and removes the pair.

EXACT CHANGE:
1. Confirm origin/pc/crypto-c2 is at 34c610d791225440e89a76273a21b04417ba83e6, one commit on e11e44d, with tree ade2930458e7f219f6fadb22e9ebdc1380844e81. Confirm main contains Q16 (academy/options/module-10/index.html exists). Then `git checkout -b q/crypto-c2 origin/main` and `git cherry-pick 34c610d`.
2. The commit changes 29 files: new scripts/data/lessons/crypto-trading/07.js–10.js and academy/crypto-trading/module-7/ to module-10/; deleted academy/crypto-trading/modules/crypto-m7-predatory.js, crypto-m8-correlation.js, crypto-m9-yield.js, crypto-m10-risk.js (the folder is then empty and gone); assets/crypto-engine.js, assets/crypto-tools.js (forcedsell, cryptomix, apycalc, fattail), scripts/test-crypto-engine.js, scripts/test-crypto-tools.js, scripts/build-lessons.js (TOOLS), scripts/test-lessons.js (RELIES_ON), scripts/test-headings.js (VaR; the Crypto exemption removed), scripts/test-partials.js (the loadedScripts fixture uses ../../assets/crypto-engine.js); academy/crypto-trading/index.html rebuilt to list and sell only; assets/pricing.js (the Crypto description, factual); generated index.html, academy/index.html, sitemap.xml; PROJECT.md (roadmap: the teaching rewrite is complete; §Decisions item 6), .claude/rules/directory-structure.md, .claude/rules/lesson-standard.md, .claude/rules/academy-courses.md.
3. Run `node scripts/build.js`; commit anything it regenerates (generated blocks only) in a second commit; then `node scripts/build.js --check`, then the full test loop.
4. Mutations, one at a time, each restored after: (a) in assets/crypto-engine.js make the cascade use the latest round's selling instead of the total sold: scripts/test-crypto-engine.js must fail; (b) make APY use the power n − 1: scripts/test-crypto-engine.js must fail; (c) give card 8 of academy/crypto-trading/index.html an `onclick="loadMod(8)"` in place of its link: scripts/test-access-ladder.mjs must fail.
5. Open the pull request into main; when its checks pass, squash-merge it.

DO NOT TOUCH: the Trading and Options pages; the meta and og descriptions (Q7's generator owns them); other pc/ branches.

SUCCESS CONDITION:
- The commit and tree hashes match, and the cherry-pick applies without conflict.
- The build check is clean and every test passes; test-lessons reports 101 pages; test-crypto-tools lists ten tools ending forcedsell, cryptomix, apycalc, fattail.
- `grep -c 'class="mc[^"]*" data-module="[0-9]*" href="/academy/crypto-trading/' academy/crypto-trading/index.html` = 10; `grep -l "loadMod" academy/*/index.html` lists nothing; `ls academy/crypto-trading/modules` fails (no such folder).
- `grep -ci "flash loan\|sandwich\|stop hunt" academy/crypto-trading/module-7/index.html` = 0.
- All three mutations fail and are restored.

STOP IF: the branch isn't at 34c610d; Q16 is not on main; the cherry-pick conflicts; the build regenerates anything other than generated blocks; any test fails other than under a mutation; a mutation passes; scripts/test-course-copy.js (Q9) fails on the new description.
```

---

## Q18. Percentages never round to a certainty they aren't (reissued 13 Dec, 17:55)

CC builds this one. Continue on the existing local branch `q/percent` (made from `main` after Q17); keep the work already done there and add what this reissue changes. Reissued twice. After the first run's STOP IF: the new bounds ("less than 0.1%") made 25 inputs of scripts/test-betting-tools.js fail, because that test reads shown percentages with its own regexes as plain numbers (steps 5–6). After the second run's STOP IF, on two lines (Trading survivors "1,000 × 0.0000% = 0.0"; Lottery lines "100% − 0.0% = 100.0%"): both come from one numerical fault in four engines (steps 9–10). Everything already built on `q/percent` stays.

```
TASK: Make every percentage a lesson or tool shows refuse to round a value strictly between nothing and a whole to "0%" or "100%", through one shared formatter, and make the tests read the bounds it shows through one shared reader.

ROOT CAUSE: Tools turn fractions into percentages ad hoc, as `fixed(x * 100, n) + '%'` (70 sites across assets/*-tools.js and lesson-tools.js, plus lesson-tools' own `pct`), and the lesson builder's pct0, pct1 and pct2 formats do the same with toFixed. Nothing stops a chance that isn't certain printing as certain: Trading Module 5's survivors tool on its defaults shows "At least one: 100.00%" for 1 − (1 − 0.03125)^1000, which is 1 − 1.6 × 10⁻¹⁴. A tiny chance or edge prints "0.00%" the same way. Some chances can't even be told apart from certainty in the sums: 1 − 0.95^100,000 is exactly 1 in floating point, though it is not certain. Four engines work out "at least once in n" as 1 − (1 − p)^n, or "never" as 1 minus that: assets/trading-engine.js survivors (line 152), assets/casino-engine.js (line 530), assets/crypto-engine.js falseSignals (line 156) and assets/lottery-engine.js never (line 92). Subtracting from 1 wipes out a small answer: 1 − (1 − 10⁻²⁰)^1,000 comes out as exactly 0, and Lottery's never() as exactly 0 when a prize is near-certain over many rounds, so the pages show 0% and 100% for chances that are neither. Only lottery-engine.js's atLeastOnce is worked safely (−expm1(n × log1p(−p))). And the tests that read shown figures (scripts/test-betting-tools.js lines 82, 101 and 215) each parse percentages with their own regex as plain numbers, so a true bound such as "less than 0.1%" fails them.

CLASS CHECK: Yes, all three criteria: the same shape in every course's tools, in the shared lesson builder's formats, in the shared runner's pct helper, and in tests that each read shown figures their own way. The fix is one formatter in the shared rounding module, one rule in the builder, one reader of shown figures in scripts/working-check.js used by every test that reads them, one safe pair of chance functions in that same shared module used by every engine (assets/poker-engine.js already loads tool-numbers.js this way, in the browser and in Node), and tests that ban both ad hoc patterns. Showing more decimal places is not the fix: some chances round to nothing at any number of places, so the reader must understand bounds.

EXACT CHANGE:
1. assets/tool-numbers.js: add `percent(fraction, places, options)`, exported. It returns the text of fraction × 100 to `places` decimals with "%", by `decimals`, except: when 0 < fraction < 1 and the text would be all zeros, it returns "less than 0.01%" (the smallest step at `places`: "less than 1%" at 0 places, "less than 0.1%" at 1); when 0 < fraction < 1 and the text would be 100, "more than 99.99%" (likewise by places); for a negative fraction greater than −1 whose text would be all zeros, "between −0.01% and 0%" (by places). Exactly 0 and exactly 1 show as "0%"/"100%" to their places, unless `options.uncertain` is true: the caller states that the value is a chance strictly between nought and one even if the sums give exactly 0 or 1, and then 0 shows as "less than …" and 1 as "more than …". (This is the flag CC proposed as `strict`; name it `uncertain` so the call says what it means.) Cases in scripts/test-tool-numbers.js: 1 − 1.6e-14 at 2 places → "more than 99.99%"; 0.00004 at 2 → "less than 0.01%"; 0.004 at 0 → "less than 1%"; −0.00004 at 2 → "between −0.01% and 0%"; 0 at 2 → "0.00%"; 1 at 2 → "100.00%"; 1 at 2 with { uncertain: true } → "more than 99.99%"; 0 at 1 with { uncertain: true } → "less than 0.1%"; 0.5 at 2 → "50.00%"; 1.25 at 1 → "125.0%".
2. assets/lesson-tools.js: `pct(x)` calls `N.percent(x, 1)`; expose `percent` to the course tools the way `fixed` is exposed. Three partial guards already exist and must go, their callers moving to `percent`: lesson-tools.js's own `chance(x)` (guards only the low end), crypto-tools.js's local `chance(p, dp)` (Q14) and options-tools.js's local `chanceText(p)` (Q16). After this, `grep -nE "function (chance|chanceText)\(" assets/*-tools.js assets/lesson-tools.js` finds nothing; where a caller relied on its own choice of places, keep that choice in the call.
3. Every `fixed(<fraction> * 100, n) + '%'` in assets/*-tools.js and assets/lesson-tools.js that shows a result becomes `percent(<fraction>, n)`, with `{ uncertain: true }` where the figure is a chance of something that can happen and can fail (at least one of many trials, a run, a ruin, a fall) and the sums could reach exactly 0 or 1. Classify each of the 70 sites by reading it: only sites that turn a fraction into a percentage change. Sites that multiply by 100 for pence, stakes per 100 rounds, or points stay as they are.
4. Operands stay plain numbers (CC's proposal, confirmed). A percentage used as an operand in a line of working ("£10.00 × 2.70% = £0.27") is shown as a plain number with enough places for the working to hold (tool-numbers.js `shownSoThat`/`placesForSums`, as now), never as a bound, because a bound can't be multiplied. Only a line's result, or a figure shown on its own, may be a bound. If an operand would round to 0 or 100 at the places the working needs, show more places; if that is impossible, report the tool and line under STOP IF.
5. scripts/working-check.js: one reader for shown figures. Extend `readPart` (or add `readShown`, exported beside it) so a shown figure returns a range: a plain figure gives value ± half a unit in its last place; "less than X%" gives [0, X); "more than X%" gives (X, 100]; "between A% and B%" gives (A, B). In `workingProblems`, a line whose result is a bound passes when the working's value lies in the range, and a line with a bound as an operand is refused with a message saying operands must be plain numbers.
6. scripts/test-betting-tools.js: lines 82, 101 and 215 read their percentages with the shared reader instead of their own regexes, and the "add up to 100%" checks become: the sum of the ranges' low ends ≤ 100 ≤ the sum of their high ends. Any other test that parses shown percentages with its own regex (grep scripts/test-*-tools.js for `%'` and `[\d.]+)%`) moves to the shared reader the same way; list them in the report.
7. scripts/build-lessons.js FORMATS pct0, pct1, pct2: throw "<value> would show as <text>; show more places or say it in words" when 0 < |value| < 1 and the text would be 0 or ±100 to those places. (PC checked every current lesson: none trips this.) Mirror the rule in test-lessons.js's SHOW for pct and in assets/practice-check.js if it formats percentages the same way.
8. A test in scripts/test-tool-numbers.js (or wherever TOOLS sources are already read) that reads assets/*-tools.js and assets/lesson-tools.js and fails on the pattern /\* 100, [0-9]\) \+ '%'/.
9. assets/tool-numbers.js: add `atLeastOnce(p, n)` = −expm1(n × log1p(−p)) and `never(p, n)` = exp(n × log1p(−p)), with p ≤ 0 and p ≥ 1 handled exactly (as lottery-engine.js's atLeastOnce does now), exported. The four engine sites use them, loading tool-numbers.js as poker-engine.js does: trading survivors' atLeastOne, casino-engine.js line 530's atLeastOnce, crypto falseSignals' atLeastOne, and lottery-engine.js's atLeastOnce and never (which become calls to the shared pair). Wherever a tool or lesson page loads one of these engines, tool-numbers.js must load first (it already does on lesson pages; check every page that loads these engines, including free tool pages). Cases in scripts/test-tool-numbers.js: atLeastOnce(1e-20, 1000) = 1e-17 within 1e-9 relative; never(0.5, 1000) = 0.5^1000 (9.33e-302) within 1e-9 relative; atLeastOnce(0.5, 2) = 0.75; never(0, 5) = 1; atLeastOnce(1, 5) = 1. A test (beside step 8's) that reads assets/*-engine.js and fails on /1 - Math\.pow\(1 - / or /1 - atLeastOnce\(/.
10. scripts/working-check.js: read superscript digits after a figure as a power ("50%⁵" is 0.5 to the 5th), and add the case "1,000 × 50%⁵ = 31.25" passing and "1,000 × 50%⁵ = 31.0" failing. Then: (a) Trading survivors' Expected line works from its typed inputs, "Expected: <traders> × <yearly>%<years in superscript> = <expected>" (Module 5's defaults: "Expected: 1,000 × 50%⁵ = 31.3"), so its operands are always plain typed figures; the "each" chance is shown on its own line through `percent` with `uncertain: true`. (b) Lottery lines: with never() fixed, the "Any prize" line keeps its working "100% − <none>% = <any>%" only while <none> can be shown, as a plain operand at the places the existing loop allows (up to 10), so that the working holds; otherwise it shows "Any prize per line: <percent(any, 1, { uncertain: true })>" on its own, with no working. Add the input that made the second run stop to the lottery tools test (and the trading one to its tools test), checking each line's text.

11. .claude/rules/lesson-standard.md, under the tool rules: percentages go through `percent`, which never rounds an uncertain chance to certain (`uncertain: true` where the sums can reach 0 or 1 for a chance that can't); operands in working are plain numbers; tests read shown figures through working-check.js's reader; engines work "at least once" and "never" through tool-numbers.js's atLeastOnce and never, never as 1 − (1 − p)^n.

DO NOT TOUCH: any engine's arithmetic other than the four "at least once"/"never" sites in step 9; any lesson's content or typed figures; the working-line format other than the figure text; pages outside assets/, scripts/ and the generated lesson pages.

SUCCESS CONDITION:
- `grep -cE "\* 100, [0-9]\) \+ '%'" assets/*-tools.js assets/lesson-tools.js` gives 0 for every file, and the new test fails if one such line is put back.
- On academy/trading/module-5/ the survivors tool on its defaults shows "At least one: more than 99.99%" (through scripts/tool-harness.js if no browser).
- scripts/test-betting-tools.js passes on all its inputs, including the 25 that failed in the first run, and reads no percentage with a regex of its own.
- `node scripts/build.js --check` clean; every test passes, with test-lessons still reporting 101 pages.
- Mutations, each restored: (a) in percent, drop the "more than" branch: test-tool-numbers fails; (b) in percent, ignore `uncertain`: test-tool-numbers fails; (c) in the shared reader, drop the "less than" case so such a figure is not read at all: test-betting-tools fails (on the first run's 25 inputs); (d) in pct2, drop the throw: the builder test fails (add one with a lesson-shaped input if none exists).
- `grep -nE "1 - Math\.pow\(1 - |1 - atLeastOnce\(" assets/*-engine.js` finds nothing, and the new test fails if one is put back.
- The survivors tool on the second run's inputs shows its Expected line from the typed inputs and its "at least one" chance as a bound or figure, not 0%; the lottery lines tool on the second run's inputs no longer shows "100% − 0.0% = 100.0%".
- Every engine and tools test still passes on all its inputs (the figures from the four engine sites agree with the old ones to 1e-12 wherever the old ones weren't wiped out).
- More mutations, each restored: (e) make tool-numbers.js's atLeastOnce 1 − Math.pow(1 − p, n): test-tool-numbers fails; (f) in working-check.js ignore superscripts: the survivors working case fails.
- Report: every site given `uncertain: true`, every test moved to the shared reader, and every page that loads one of the four engines with whether it loads tool-numbers.js first.

STOP IF: a page loads one of the four engines without tool-numbers.js and adding it would change anything beyond that page's script list; an operand can't be shown as a plain number that keeps its working true (report the tool, inputs and line); a site can't be clearly classified as a percentage or not, or as a chance that can and can't happen; any lesson trips the new builder rule; any test fails other than under a mutation.
```

---

## Q19. One rounding rule for working and its check, and the builder's far tails (reissued 13 Dec, 20:15)

CC builds this one. Continue on the existing local branch `q/numerics` if one exists (made from `main` after Q18, #82), keeping anything already built for step 3 (phi); otherwise branch from `main`. Reissued after the first run paused: step 1 as first written contradicted itself (a strict comparison of rounded digits, plus an allowance of 1e-9 × |value| that is £0.48 on a £480m figure and would pass wrong figures). PC's scoping error. Neither of the run's options A or B is taken.

```
TASK: Make scripts/working-check.js accept a correctly rounded result at any size of figure, so no tool needs its own place-choosing workaround, and make the lesson builder's phi work far tails instead of returning 0 below −8.

ROOT CAUSE: (1) working-check.js refuses working when |working − shown| > unit ÷ 2 + 1e-9. The allowance for floating-point error is a fixed 1e-9, but that error grows with the size of the figure, so on large figures a true tie fails: £960,770,611.31 × 50% is 480,385,305.655, held as 480,385,305.65499997…; tool-numbers.js shows …305.66, which is a correct rounding of the tie, but its difference from the working (0.00500003) exceeds 0.005 + 1e-9. placesForSums then picks places the check refuses, and crypto-tools.js added a local `placesHolding`/`inputPlaces` pair to work round it (Q17). (2) scripts/build-lessons.js `phi` returns 0 for x < −8 and 1 above 8, so a lesson cannot compute a far tail; Options Module 9 types its one (1.65512e-21) from the engine instead.

CLASS CHECK: Yes, both: working-check.js is shared by every lesson page and every course's tool tests, and phi is the builder's shared function for every lesson. The fixes are at those two places; the crypto workaround is removed, not kept. The check's job is whether the working gives the shown figure: a tie rounded either way is a correct rounding, so the check accepts both and does not enforce one tie-breaking direction. Making every tool and lesson break ties the same way (the run's option A) would change displayed figures across the site for no gain in correctness, so it is not part of this contract.

EXACT CHANGE:
1. scripts/working-check.js: the allowance becomes relative to the figure: refuse when |working − shown| > unit ÷ 2 + 1e-13 × max(1, |working|). (Floating-point error in these sums is about 1e-16 of the figure; 1e-13 leaves a thousandfold margin, and stays far below half a unit at any figure the site shows: £0.00005 on £480m.) Keep the error message. Add cases to the test that covers working-check (or a new scripts/test-working-check.js): "960,770,611.31 × 50% = 480,385,305.66" passes; "… = 480,385,305.65" passes (the tie the other way); "… = 480,385,305.64" fails; "… = 480,385,305.67" fails; "2.10 × 3 = 6.30" passes; "2.10 × 3 = 6.31" fails.
2. assets/crypto-tools.js: remove `placesHolding` and `inputPlaces`; their callers use `placesForSums` (or `shownSoThat`) from tool-numbers.js like every other tool. scripts/test-crypto-tools.js must still pass on all its inputs, including the £960,770,611.31 × 50% case that motivated the pair (add it if absent).
3. scripts/build-lessons.js `phi`: for x below −5 (and above 5 by symmetry, as 1 − tail) work the tail directly with a continued fraction or asymptotic series, as assets/options-engine.js's normCdf does for its lower tail, returning a positive number down to where doubles underflow. Test it in scripts/test-lessons.js (or wherever phi is tested) against Abramowitz and Stegun: Φ(−9) ≈ 1.1286e-19, Φ(−10) ≈ 7.6199e-24, relative error under 1e-6, and the existing points unchanged.

DO NOT TOUCH: any lesson's content or typed figures (Options Module 9's typed tail stays; it can become a formula in a later content change); any engine; tool-numbers.js's rounding rule itself; how any tool or lesson rounds ties; the percent formatter and shared reader from Q18.

SUCCESS CONDITION:
- `grep -n "placesHolding\|inputPlaces" assets/*.js` finds nothing.
- The six working-check cases behave as stated, and the two phi points are within 1e-6 relative.
- `node scripts/build.js --check` clean; every test passes; test-lessons still reports 101 pages; each tools test's count of working lines checked is no lower than before.
- Mutations, each restored: (a) put the fixed `+ 1e-9` back in working-check.js: the "…305.66" case fails; (b) make the allowance 1e-9 × |working|: the "…305.64" case passes, so the test fails; (c) make phi return 0 below −8 again: the Φ(−9) test fails.

STOP IF: removing the crypto pair makes any crypto tool's working fail the check (report the tool, inputs and line); any lesson's built page changes; any test fails other than under a mutation.
```

---

## Q20. Learn articles, batch A: the article builder and standard, salary sacrifice and overround

Branch: `pc/articles-a` (PC's), one commit on `main` at e8c2afe (#83). If `main` is still there, open the PR straight from `pc/articles-a`; otherwise cherry-pick onto `q/articles-a` from `main`.

```
TASK: Land PC's commit 9ddc0ac (the article builder, the article standard and the shared content checks, with the salary sacrifice and overround articles rebuilt on them) on main through a pull request.

ROOT CAUSE: The seven Learn articles are hand-written HTML with no checks, and every one has a wrong figure (plan: project doc claude/learn-articles-plan.md, approved 14 Dec 2026). The two in this batch: salary sacrifice compares £2,400 sacrificed with £2,400 paid personally (which reaches the pension as £3,000) and calls the take-home difference a saving (£672, or £1,032 with employer NI), when like for like the saving is the NI on the amount, £240 a year on £3,000 at the basic rate; it says higher-rate relief is 20% personally against 40% by sacrifice, when the extra 20% is claimed through Self Assessment; it omits the £2,000 NI cap from 6 April 2029. Overround says a 10-leg accumulator at a 105% book a leg loses 63p in every £1, when it returns 61.4p (a 38.6p loss), and treats the book's excess as the bettor's cost throughout.

CLASS CHECK: Yes. Every article drifted the same way (hand-typed figures, no working checked, tax figures typed per page), so the fix is the shared layer: articles are built from content files by scripts/build-articles.js with the lesson builder's own code (build-lessons.js now exports its renderer and esc), tax figures come from assets/tax-rates.js by path, and the checks lessons already had move unchanged into scripts/content-checks.js so lessons and articles run the same code (test-lessons.js prints exactly the same line as before). The marketing-phrase list moves into scripts/marketing-phrases.js for test-course-copy.js and test-articles.js. Both shared checks gained a self-test that a number typed into a maths box is caught (no test exercised it before).

EXACT CHANGE:
1. Confirm origin/pc/articles-a is at 9ddc0ace720663c30f7541dc03dc02d2c08dc6de, one commit on e8c2afe, with tree 9e8a4dffce60b0d3c531d9e64f27b0478d877d1f.
2. The commit changes 17 files: new scripts/build-articles.js, scripts/content-checks.js, scripts/marketing-phrases.js, scripts/test-articles.js, scripts/data/articles/salary-sacrifice-explained.js, scripts/data/articles/overround-explained.js, .claude/rules/article-standard.md; changed scripts/build.js (runs build-articles.js after build-lessons.js), scripts/build-lessons.js (exports renderer and esc), scripts/test-lessons.js (uses content-checks.js; a typed-number self-test), scripts/test-course-copy.js (reads the shared list), assets/tax-rates.js (header comment only), learn/salary-sacrifice-explained/index.html and learn/overround-explained/index.html (rebuilt), PROJECT.md (a 14 Dec decision block; the Learn catalogue line), CLAUDE.md, .claude/rules/directory-structure.md.
3. Run `node scripts/build.js --check`, then the full test loop.
4. Mutations, one at a time, each restored after (run `node scripts/build-articles.js` after each content change, and again after restoring): (a) in scripts/data/articles/salary-sacrifice-explained.js change `niSaved: { is: 'pension * niMain'` to `niSaved: { is: 'pension * niUpper'`: scripts/test-articles.js must fail; (b) in scripts/data/articles/overround-explained.js change `'  {{whole|int}} ÷ {{legBook|pct0}}³ = {{r3}}',` to `'  {{whole|int}} ÷ {{legBook|pct0}}² = {{r3}}',`: scripts/test-articles.js must fail; (c) in scripts/content-checks.js change `if (typedNumber(line))` to `if (false)`: scripts/test-lessons.js and scripts/test-articles.js must both fail.
5. Open the pull request into main; when its checks pass, squash-merge it.

DO NOT TOUCH: the five other learn/ articles (later batches); learn/index.html; any lesson content; any engine or tool.

SUCCESS CONDITION:
- The commit and tree hashes match.
- The build check is clean and every test passes; test-articles reports 2 article pages; test-lessons prints "101 lesson page(s)" and "2664 line(s) of working", as before.
- `grep -c "0808 8020 133" learn/overround-explained/index.html` = 1.
- `grep -c "April 2029" learn/salary-sacrifice-explained/index.html` ≥ 1, and `grep -c "£1,032" learn/salary-sacrifice-explained/index.html` = 0.
- All three mutations fail as stated and are restored.

STOP IF: the branch isn't at 9ddc0ac; the build check or any test fails other than under a mutation; a mutation passes; test-lessons' line differs from the one above.
```

---

## Q21. Every course module is a lesson page: refuse in-page modules everywhere

CC builds this one. Branch `q/no-in-page` from `main` after Q20.

```
TASK: Make the course-page test refuse an in-page module on every course page, now that every module is a lesson page, and bring the docs that still describe in-page modules up to date.

ROOT CAUSE: Since #81 no course page has an in-page module (`grep -l "loadMod" academy/*/index.html` finds nothing), but cloudflare-worker/test-access-ladder.mjs still accepts the "in-page card" kind and a `loadMod` function on any course but Poker, so a course page could slip back to in-page content and still pass. .claude/rules/academy-courses.md still describes in-page cards, the loadMod guard, typed counts on in-page cards and `modules/` folders under Options and Sports Betting (which no longer exist), and PROJECT.md §Design System says the ten course pages' "modules still open inside the page".

CLASS CHECK: Yes: the rule Poker has (no loadMod, TUTORIALS, SCENARIOS or TOOLS; every card a link) is the rule for every course now, so it moves from a Poker special case to the shared check in test-access-ladder.mjs, applied to every course page in pricing.js.

EXACT CHANGE:
1. cloudflare-worker/test-access-ladder.mjs: for every course page, every module card must be a lesson link card (free for module 1, locked for the rest), and the page must have no `loadMod`, no `TUTORIALS`, `SCENARIOS` or `TOOLS`, no in-page answer checker and no button that calls them: the check that today applies to Poker only applies to every course. Remove the in-page-card branch and the loadMod-guard check that only in-page cards needed. Add a self-test: a course page with one card turned back into `<div class="mc locked" data-module="2" onclick="loadMod(2)">` fails.
2. .claude/rules/academy-courses.md: describe the two card kinds that remain (free and locked lesson link cards), state that no course page holds module content or `loadMod`, and remove the lines on in-page cards, the loadMod guard, typed counts on in-page cards and the `modules/` folders.
3. PROJECT.md §Design System: the line that says the ten course pages' modules still open inside the page says instead that every course page lists and sells its module pages (as of 13 Dec 2026).

DO NOT TOUCH: auth/mw-auth.js (applyModuleLocks stays as it is; report if it has code only in-page cards used, but do not change it); any course page's HTML; the lesson builder; scripts/test-course-screens.js (report whether it still checks anything, but do not change it).

SUCCESS CONDITION:
- Every test passes, and the new self-test fails if the in-page check is removed.
- `grep -n "in-page card\|In-page card\|loadMod" .claude/rules/academy-courses.md` finds only the sentence saying no course page has `loadMod`.
- `grep -c "still open inside the page" PROJECT.md` = 0.
- Report: what mw-auth.js still does for in-page cards, and what test-course-screens.js still checks.

STOP IF: any course page fails the stricter check (report it; do not edit the page); removing the in-page branch would also remove a check that lesson link cards rely on.
```

---

## Q22. Options Module 9: work its far tail as a formula, now that phi can (amended 14 Dec, 17:50)

CC builds this one. Branch `q/options-tail` from `main` after Q21.

```
TASK: Replace Options Module 9's typed far-tail chance with a formula over its own inputs.

ROOT CAUSE: scripts/data/lessons/options/09.js types `tailFar: 1.65512e-21` (the chance of a move beyond 9.5247 standard deviations either way) as an input, because the builder's phi returned 0 below −8. Since Q19 (#83) phi works far tails to 1e-6 relative, so the figure can follow the lesson's inputs instead of being typed.

CLASS CHECK: Amended after the run stopped: the test's own, independent phi (phiByArea in scripts/content-checks.js) has the same fault Q19 fixed in the builder's: it returns 0 below −8, so the test cannot work this figure out again. PC's scoping error: Q19 fixed one of the two implementations. That is a shared-layer fix and is now step 4. The content change itself is local: the last figure typed for that reason (`grep -rnE "[0-9]e-[0-9]{2}" scripts/data/lessons/` finds only this one). The shared fix (phi) is already in.

EXACT CHANGE:
1. scripts/data/lessons/options/09.js: remove `tailFar` from `inputs` and add to `results`: `tailFar: { is: 'two * phi(none - fall / (vol / sqrt(days)))', as: 'dec6' }` (the result's format is never shown; the figure is used only by yearsFar), placed before `yearsFar`. Remove the input's comment, and change the file's header note: the chance is now worked by the builder's phi and checked against the options engine (engineChecks, `beyond`).
2. Keep the `engineChecks` entry for tailFar as it is.
3. Run `node scripts/build.js`.
4. scripts/content-checks.js phiByArea: keep today's method from −5 upwards (so its 1e-12 agreement with the builder at ordinary values is untouched). Below −5, work the tail as a direct integral of the normal density from far below x up to x (Simpson's rule over [x − 12, x], with enough steps for 1e-8 relative), so a far tail is a true small number and not 0; above 5, one less the tail of −x. It must stay a different method from the builder's phi (which uses a series), so the two still check each other. Add to scripts/test-lessons.js: phiByArea(−9) and phiByArea(−10) agree with Abramowitz and Stegun (1.1285884e-19, 7.6198530e-24) to 1e-6 relative, and with the builder's phi at −9, −10, −12 and −20 to 1e-6 relative.

DO NOT TOUCH: any other lesson; the builder; the options engine and its test; any part of content-checks.js other than phiByArea.

SUCCESS CONDITION:
- `grep -c "1.65512e-21" scripts/data/lessons/options/09.js` = 0.
- academy/options/module-9/index.html is byte-identical before and after (git diff shows no change to it). If it changes, STOP.
- Every test passes, and test-options-engine still checks tailFar against `beyond`.
- Mutation, restored after: change `fall / (vol / sqrt(days))` to `fall / vol`: scripts/test-options-engine.js must fail.
- Mutation, restored after: make phiByArea return 0 below −8 again: scripts/test-lessons.js must fail.
- test-lessons' existing phi checks at −3 to 4 still agree with the builder to 1e-12.

STOP IF: the built page changes; the engine check fails; anything else in the lesson uses tailFar in a way the formula would change.
```

---

## Q23. Learn articles, batch B: card counting and the two poker articles

Branch: `pc/articles-b` (PC's), one commit on `main` at 5841e2d (#86). If `main` is still there, open the PR straight from `pc/articles-b`; otherwise cherry-pick onto `q/articles-b` from `main`.

```
TASK: Land PC's commit 0f9c1f6 (card counting, poker odds and pot odds rebuilt as built articles; a pct3 format; tool card copy checked against the marketing list) on main through a pull request.

ROOT CAUSE: The three articles are hand-written with wrong and unsourced figures (plan: claude/learn-articles-plan.md). Card counting gives "0.5–1.5%" and "0.5–1.0%" with no source, answers "the UK" from a section that extends only to England, Wales and Scotland, says split aces make "two blackjacks", and says casinos "cannot call the police" with no source. Pot odds works an implied-odds example as £15 ÷ £105 from a pot it has just put at £90 (it is £15 ÷ £90 = 16.7%) and gives 19.1% for a flush draw after the turn (9 ÷ 46 = 19.6%). The two poker articles repeat about half of each other. Separately, the tools hub's card copy is not checked against the marketing list, and two cards break it: free bet ("exchange lay-off for guaranteed profit") and Child Benefit ("why you should always claim").

CLASS CHECK: Yes. The articles move onto the shared article builder (Q20). Card counting reads the edge at each true count from Blackjack Module 8's content file, so the engine-checked figures have one copy. The published figure needs three decimals (0.587%), so a pct3 format is added once to the shared formats (build-lessons.js FORMATS, content-checks.js SHOW and STEP, practice-check.js, lesson-standard.md), not rounded per page. Tool card copy is checked in scripts/test-tool-cards.js with the one list in scripts/marketing-phrases.js, as course copy and articles are.

EXACT CHANGE:
1. Confirm origin/pc/articles-b is at 0f9c1f62c746471601642030ab4a9b133bb613d0, one commit on 5841e2d, with tree c534db8ea81d109de61f85e371526579d298fe9d.
2. The commit changes 17 files: new scripts/data/articles/is-card-counting-illegal-uk.js, how-to-calculate-poker-odds.js and how-to-calculate-pot-odds.js and the three rebuilt learn/ pages; scripts/build-lessons.js, scripts/content-checks.js, assets/practice-check.js and .claude/rules/lesson-standard.md (pct3); scripts/test-lessons.js (a pct3 marking case); scripts/test-headings.js ('UKSC' added to ABBREVIATIONS, for the case citation); scripts/test-tool-cards.js (the copy check and its self-test); scripts/data/tools.js and the regenerated tools/index.html (the two card lines); PROJECT.md (the 14 Dec decision block's corrections) and .claude/rules/directory-structure.md.
3. Run `node scripts/build.js --check`, then the full test loop.
4. Mutations, one at a time, each restored after (run `node scripts/build.js` after each change and after restoring): (a) in scripts/data/articles/how-to-calculate-pot-odds.js change `impliedPrice: { is: 'bet2 / implied'` to `impliedPrice: { is: 'bet2 / (implied + bet2)'`: scripts/test-articles.js must fail; (b) in scripts/data/articles/is-card-counting-illegal-uk.js change `perB: { is: 'wagered * advB'` to `perB: { is: 'wagered * advA'`: scripts/test-articles.js must fail; (c) in scripts/data/tools.js change `lay-off on an exchange that fixes the result` to `lay-off on an exchange for guaranteed profit`: scripts/test-tool-cards.js must fail.
5. Open the pull request into main; when its checks pass, squash-merge it.

DO NOT TOUCH: the impermanent loss and pay-rise articles and learn/index.html (batch C); any lesson content; any tool page other than the regenerated hub.

SUCCESS CONDITION:
- The commit and tree hashes match.
- The build check is clean and every test passes; test-articles reports 5 article pages; test-lessons still reports 101 lesson pages.
- `grep -c "0.587%" learn/is-card-counting-illegal-uk/index.html` ≥ 1, and `grep -c "two blackjacks" learn/is-card-counting-illegal-uk/index.html` = 0.
- `grep -c "14.3%" learn/how-to-calculate-pot-odds/index.html` = 0.
- `grep -ci "guaranteed profit" tools/index.html` = 0.
- All three mutations fail and are restored.

STOP IF: the branch isn't at 0f9c1f6; the build check or any test fails other than under a mutation; a mutation passes.
```

---

## Q24. Learn articles, batch C: impermanent loss, the pay-rise article and the generated Learn index

Branch: `pc/articles-c` (PC's), one commit on top of `pc/articles-b` (0f9c1f6, merged as #87). Always cherry-picked: onto `q/articles-c` from `main`.

```
TASK: Land PC's commit 4d6c78c (impermanent loss and the pay-rise article rebuilt as built articles; the Learn index's cards generated from the articles; a taxYear guard) on main through a pull request.

ROOT CAUSE: The last two hand-written articles are wrong in ways their own figures show (plan: claude/learn-articles-plan.md). The pay-rise article's teacher series begins with the Outer London main-range maximum (£40,035, 2019/20) and continues with the rest of England's upper-range maximum (£46,525, £49,084); its nurse series puts 2025/26's Band 5 top in 2024/25; several of its year-on-year percentages don't match its figures; its CPI rates compound to 29.7%, not the 26% it uses; its NI figures don't reproduce; and it says the threshold freeze ends in 2028 (it runs to 5 April 2031). Impermanent loss works its example from rounded figures (£171.60; exactly £171.57) and names an exchange. The Learn index's cards are hand-written, with marketing lines ("the arithmetic that separates winning players from everyone else", "can save you thousands").

CLASS CHECK: Yes. Both articles move onto the shared builder. The index cards are generated by build-articles.js from each article's title, description and new `hub` field, so a card can't drift from its article; test-articles.js checks one card per article and applies the shared phrase list to the index. An article that mixes the live tax table with figures fixed to one tax year (pay scales, prices) now declares `taxYear`, and the builder stops when the table moves to another year, so no article can silently apply next year's tax to this year's pay.

EXACT CHANGE:
1. Confirm origin/pc/articles-c is at 4d6c78c64e279ae0acd709449a23470fc2ab40ce, one commit on 0f9c1f6, with tree 68e312f264da4d20c77ca9aa83c7ed853153989c. Confirm main contains Q23 (#87). Then `git checkout -b q/articles-c origin/main` and `git cherry-pick 4d6c78c`.
2. The commit changes 16 files: new scripts/data/articles/what-is-impermanent-loss.js and why-your-pay-rise-is-making-you-poorer.js and their rebuilt pages; the other five article content files (a `hub` field each); learn/index.html (LEARN-CARDS markers and the generated cards); scripts/build-articles.js (hubCards, hubHtml, the taxYear guard); scripts/test-articles.js (the index checks, the taxYear self-test); scripts/test-headings.js ('NHS Employers' added to NAMES); .claude/rules/article-standard.md, .claude/rules/directory-structure.md, PROJECT.md.
3. Run `node scripts/build.js`; commit anything it regenerates (generated blocks only) in a second commit; then `node scripts/build.js --check`, then the full test loop.
4. Mutations, one at a time, each restored after (run `node scripts/build.js` after each change and after restoring): (a) in scripts/data/articles/why-your-pay-rise-is-making-you-poorer.js change `teacherNeed: { is: 'teacherThen * cpiSep26 / cpiSep19'` to `teacherNeed: { is: 'teacherThen * cpiApr26 / cpiApr19'`: scripts/test-articles.js must fail; (b) in the same file change `taxYear: '2026/27',` to `taxYear: '2025/26',`: `node scripts/build.js` must fail with "the tax table is for"; (c) delete the overround card from learn/index.html by hand: scripts/test-articles.js must fail.
5. Open the pull request into main; when its checks pass, squash-merge it.

DO NOT TOUCH: any lesson; any tool page; learn/index.html outside the LEARN-CARDS markers; the article addresses (the pay-rise article keeps its address: Jon's decision is pending).

SUCCESS CONDITION:
- The commit and tree hashes match, and the cherry-pick applies without conflict.
- The build check is clean and every test passes; test-articles reports 7 article pages.
- `grep -c "LEARN-CARDS:START" learn/index.html` = 3, and `grep -c 'class="article-card"' learn/index.html` = 7.
- `grep -c "£40,035" learn/why-your-pay-rise-is-making-you-poorer/index.html` = 0, and `grep -c "April 2031" learn/why-your-pay-rise-is-making-you-poorer/index.html` ≥ 1.
- `grep -ci "uniswap" learn/what-is-impermanent-loss/index.html` = 0.
- All three mutations fail as stated and are restored.

STOP IF: the branch isn't at 4d6c78c; Q23 is not on main; the cherry-pick conflicts; the build regenerates anything other than generated blocks; any test fails other than under a mutation; a mutation passes.
```

## Q25. Payment links in pricing.js, filled into every page by one generator (CC implements)

Branch: `q/pay-links`, from `main` at f83860e (#88), tree 68e312f264da4d20c77ca9aa83c7ed853153989c.

```
TASK: Move every Stripe Payment Link into assets/pricing.js and have one generator write them into the pages, so a link is written in exactly one place (PROJECT.md Open Items 14).

ROOT CAUSE: Payment Links are typed by hand in 15 files: each of the 11 course pages (one per tier plus the Premium line), academy/index.html, account/index.html (LIFETIME_LINK, ANNUAL_LINK), auth/mw-auth.js (PREMIUM_LINK_LIFETIME, PREMIUM_LINK_ANNUAL, which it matches against hrefs to apply upgrade credit) and cloudflare-worker/worker.js. scripts/build-lessons.js (tierLinks) scrapes the course pages' buy boxes to put links on the 90 paid lesson pages. The two Premium links appear in four places; nothing checks they agree, and a Payment Link changed on one page leaves the others selling through the old one. This is the same drift that pricing.js was made to end for prices.

CLASS CHECK: Yes: the same constant typed in several components, with no single source (the "prices hardcoded per page" lesson in PROJECT.md §Lessons Learned). The fix is the shared layer: pricing.js holds the links beside the prices; a generator writes every href from it; code identifies a link by a data attribute, never by matching a URL; a test refuses a payment link anywhere else. The Worker is deployed by Jon pasting it, so it keeps its copy and a test checks that copy against pricing.js.

EXACT CHANGE:
1. assets/pricing.js: add `links: { annual: '<url>', lifetime: '<url>' }` to P, and to every course `links: { <tier>: '<url>' }` with exactly the keys of its `tiers` (`full` for the single-tier courses). Copy each URL from the page that holds it today (tier links from each course page's buy box `data-tier="<tier>"`; Premium from academy/index.html). Add a line to the header comment describing `links`, `data-link` and the generator.
2. New scripts/build-pay-links.js: for every published .html file (same file walk as build-partials.js), sets the href of every `<a … data-link="<key>" …>` from pricing.js, where key is `annual`, `lifetime` or `<slug>.<tier>`. With `--check`, it changes nothing and fails if any href differs. It fails (both modes) on an unknown key, and on any `href` containing `buy.stripe.com` on an `<a>` without `data-link`. Add it to the list in scripts/build.js directly after build-articles.js.
3. Course pages (all 11) and academy/index.html: add `data-link="<slug>.<tier>"` to each tier's link, `data-link="lifetime"` to each "MathsWins Premium" link and `data-link="annual"`/`"lifetime"` to academy/index.html's two buttons. Change nothing else on those pages; the generator then writes the same hrefs they hold now.
4. scripts/build-lessons.js: replace tierLinks()'s scraping with reading `course.links`, throwing if a tier has no link; the buy panel's anchors carry `data-link="<slug>.<tier>"`. Update the comment above it, and the matching sentence in .claude/rules/lesson-standard.md (the buy panel's links now come from pricing.js).
5. auth/mw-auth.js: delete PREMIUM_LINK_LIFETIME and PREMIUM_LINK_ANNUAL. injectUpgradeCredit finds Premium links by `a[data-link="lifetime"], a[data-link="annual"]` and tells them apart by that attribute; the tier-box code finds a box's link by `a[data-link]`. Behaviour is otherwise unchanged (same promo code handling and price text).
6. account/index.html: LIFETIME_LINK and ANNUAL_LINK come from `MP.links.lifetime` / `MP.links.annual` (the page already loads pricing.js before its script).
7. Tests: (a) new scripts/test-pay-links.js: every course in pricing.js has a link for each tier and no other; every link matches `^https://buy\.stripe\.com/[A-Za-z0-9]+$`; no two keys share a URL; outside assets/pricing.js, cloudflare-worker/worker.js, docs/ and the generator and test themselves, no file contains `buy.stripe.com` other than as an href the generator wrote (i.e. on an `<a>` with data-link); a self-test plants an untagged link in a copy of a page and confirms the check catches it. (b) In cloudflare-worker/test-price-map.mjs, assert worker.js's LIFETIME_LINK and ANNUAL_LINK equal pricing.js `links.lifetime` / `links.annual`.
8. Run `node scripts/build.js`, commit everything it writes. PROJECT.md: Open Items 14 marked closed with today's date and one line on the change; add `links` to the pricing.js description wherever PROJECT.md describes that file's contents. CLAUDE.md "Prices and course data" bullet: add Payment Links and `data-link` (no URLs, no counts: test-ground-truth.js forbids them).
9. Mutations, one at a time, each restored after: (a) change one character of `links.lifetime` in pricing.js and do not rebuild: `node scripts/build.js --check` must fail; (b) remove `data-link` from academy/craps/index.html's tier link: the build must fail; (c) change worker.js's ANNUAL_LINK by one character: cloudflare-worker/test-price-map.mjs must fail; (d) delete `pro` from poker's `links`: `node scripts/build.js` must fail.
10. Open the pull request into main; when its checks pass, squash-merge it.

DO NOT TOUCH: cloudflare-worker/worker.js (Jon pastes the Worker; it keeps its copy); any price, tier, unlock or Stripe price ID; any URL's value (every href after the change must equal the href before it); the API address in mw-auth.js, account and restore (that is Q26); lesson content files; the buy sections' layout, text or classes beyond adding data-link.

SUCCESS CONDITION:
- Build check clean; every test passes, including the new one.
- Every page's set of payment-link hrefs is identical before and after: `grep -rhoE 'https://buy\.stripe\.com/[A-Za-z0-9]+' --include=index.html . | sort | uniq -c` gives the same output on main and on the branch (report both).
- `grep -rlE 'buy\.stripe\.com' --include=*.html --include=*.js --include=*.mjs . | grep -vE '^\./(assets/pricing\.js|cloudflare-worker/worker\.js|docs/|scripts/(build|test)-pay-links\.js)'` lists only .html pages, and in each of them `grep -c 'buy\.stripe\.com' <page>` equals `grep -c 'data-link="' <page>`.
- `grep -c "PREMIUM_LINK_" auth/mw-auth.js` = 0; `grep -c "buy.stripe.com" account/index.html auth/mw-auth.js scripts/build-lessons.js` = 0 for each.
- All four mutations fail as stated and are restored.

STOP IF: any page's hrefs change value; a course page's buy box holds a link that doesn't match a tier in pricing.js, or a tier has no link on its page; any page that carries a Premium link does not load pricing.js; worker.js's links differ from academy/index.html's today; the build regenerates anything other than hrefs and generated blocks; any test fails other than under a mutation; a mutation passes.
```

## Q26. The Worker's address written once, in mw-auth.js (CC implements)

Branch: `q/api-base`, from `main` after Q25.

```
TASK: Make auth/mw-auth.js the only page-side file that holds the Worker's address, with account/index.html and restore/index.html reading it from mwAuth.

ROOT CAUSE: The Worker address `https://mathswins-restore.jonfox78.workers.dev` is typed in four places in three files: auth/mw-auth.js (API_BASE, which a `data-api` attribute on its script tag can override), account/index.html (WORKER) and twice in restore/index.html (the /request and /verify fetches). Moving the Worker, or switching pages to api.mathswins.co.uk, means finding all four; missing one breaks sign-in restore or the account page while everything else works, and the data-api override does not reach the two pages' own fetches.

CLASS CHECK: Yes: the same constant in three components. The fix is the shared layer that already owns it: mw-auth.js exposes its API base, and the two pages read that. Both pages already load mw-auth.js before their own scripts (account line 86, restore line 85).

EXACT CHANGE:
1. auth/mw-auth.js: add `apiBase` to the `window.mwAuth` object, returning the API_BASE in use (after any data-api override). No other change.
2. account/index.html: `var WORKER = window.mwAuth.apiBase;` in place of the typed address (keep the variable, so the rest of the script is unchanged; if `apiBase` is a function in step 1, call it).
3. restore/index.html: both fetches build their URL from `window.mwAuth.apiBase` in place of the typed address.
4. A test (add to an existing scripts/ test that already walks the published files if one fits; otherwise new scripts/test-api-base.js): outside auth/mw-auth.js, cloudflare-worker/ and docs/, no file contains `workers.dev` or `api.mathswins.co.uk`, with a self-test that plants one.
5. PROJECT.md: where it says which address mw-auth uses, add that pages read it from mwAuth.apiBase. Run the build and full tests.
6. Mutation: put `fetch('https://mathswins-restore.jonfox78.workers.dev/request'` back into restore/index.html: the test must fail; restore it.
7. Open the pull request into main; when its checks pass, squash-merge it.

DO NOT TOUCH: the address's value (pages keep calling the workers.dev address; whether to move them to api.mathswins.co.uk is Jon's decision); cloudflare-worker/; any request body, header or response handling in either page; anything Q25 changed.

SUCCESS CONDITION:
- `grep -rn "workers.dev" --include=*.html --include=*.js . | grep -v "^./cloudflare-worker/\|^./docs/"` prints exactly one line, in auth/mw-auth.js.
- Build check clean; every test passes; the mutation fails and is restored.

STOP IF: account or restore uses mwAuth's address before mw-auth.js has loaded on any code path; mw-auth.js's API_BASE is used by anything outside the files named; any test fails other than under the mutation.
```

## Q27. Pages call the Worker at api.mathswins.co.uk (CC implements)

Branch: `q/api-domain`, from `main` after Q26.

```
TASK: Change the Worker address that the pages call from https://mathswins-restore.jonfox78.workers.dev to https://api.mathswins.co.uk, in the one place Q26 left it.

ROOT CAUSE: The pages call the Worker on its workers.dev address, a Cloudflare account subdomain that names the account holder and ties the site to that account's subdomain. The Worker is already routed at api.mathswins.co.uk (Stripe's webhook uses it, and PROJECT.md records the route). PC checked on 15 Dec 2026 from a page on https://mathswins.co.uk: GET /auth/session with a dummy Bearer token returns the same 401 JSON from both addresses, and the cross-origin request with an Authorization header succeeds from both, so the Worker's CORS answers for the site's origin on both. Jon decided on 15 Dec 2026 that pages use the domain.

CLASS CHECK: Q26 made this a shared-layer value: API_BASE in auth/mw-auth.js, read by account and restore through mwAuth.apiBase, with a test that refuses the address anywhere else. So this is a one-value change in the shared layer, not a class fix of its own.

EXACT CHANGE:
1. auth/mw-auth.js: API_BASE's value becomes 'https://api.mathswins.co.uk' (no trailing slash, as now). Nothing else in the file changes.
2. The Q26 test: if it names workers.dev as the expected value or allowed spelling, change it to the domain; if it only refuses both spellings outside mw-auth.js, leave it.
3. PROJECT.md, Backend row: "`mw-auth.js` calls the workers.dev URL" becomes "`mw-auth.js` calls api.mathswins.co.uk (pages read it from mwAuth.apiBase); the workers.dev address still answers". Update CLAUDE.md or .claude/rules/ only where they state which address the pages call.
4. Run the build check and every test.
5. Mutation: set API_BASE back to the workers.dev address; a check you add to the Q26 test that mw-auth.js's API_BASE is exactly 'https://api.mathswins.co.uk' must fail; restore it.
6. Open the pull request into main; when its checks pass, squash-merge it.

DO NOT TOUCH: cloudflare-worker/ (worker.js, its ALLOWED_ORIGINS and its tests: the origin the Worker checks is the site's, which does not change); the data-api override mechanism in mw-auth.js; account/ and restore/ (they read mwAuth.apiBase already); the Stripe webhook destination; anything Q25 or Q26 changed beyond the lines named.

SUCCESS CONDITION:
- `grep -rn "jonfox78" --include=*.html --include=*.js . | grep -v "^./cloudflare-worker/\|^./docs/"` prints nothing.
- `grep -c "var API_BASE = 'https://api.mathswins.co.uk';" auth/mw-auth.js` = 1 (or the same assignment in whatever form Q26 left the declaration, with that value).
- Build check clean; every test passes; the mutation fails and is restored.
- Jon (live, after merge): on mathswins.co.uk, sign in with Google, open /account/ and see purchases; request a restore email and follow its link. Each request in the browser's network panel goes to api.mathswins.co.uk.

STOP IF: Q26 is not merged on main; any page or script sets a data-api attribute; any published file other than mw-auth.js would still hold the Worker address after the change; any test fails other than under the mutation.
```

## Q28. Moved addresses from one table, and the pay-rise article moved (CC implements)

Branch: `q/moved-pages`, from `main` after Q27.

```
TASK: Add one table of moved addresses that generates a forwarding page at every old address, and use it to move the pay-rise article from /learn/why-your-pay-rise-is-making-you-poorer/ to /learn/pay-rises-prices-and-frozen-tax-thresholds/.

ROOT CAUSE: The article was rebuilt on 14 Dec 2026 (#88) and its title is now "Pay rises, prices and frozen tax thresholds", but its address still claims "why your pay rise is making you poorer", which the page no longer says. Jon decided on 15 Dec 2026 to move it to an accurate address and forward the old one. GitHub Pages cannot send a 301. The site is served through Cloudflare (PC saw `server: cloudflare` on https://mathswins.co.uk/ on 15 Dec 2026), so a Cloudflare redirect rule can send a real 301; Jon sets that in the dashboard. A page in the repo at the old address is the fallback for when the rule is absent or removed, so the old address never becomes a 404 and loses its search history.

CLASS CHECK: Yes. Moving an address is a recurring change, not a one-off: this article now, and the Everyday Maths rebuild next (six hand-written pages becoming 25 lesson pages). Hand-writing a forwarding page each time is the same drift as hand-typed prices: a target can be renamed and the forwarder left pointing at a 404, or a forwarder can land in the sitemap. The fix is one table, a generator for the forwarding pages, and a test, in the build that already generates the site's pages.

EXACT CHANGE:
1. New scripts/data/redirects.js: exports a list of { from, to, date, reason }, where from and to are site paths beginning and ending with "/". First entry: from '/learn/why-your-pay-rise-is-making-you-poorer/', to '/learn/pay-rises-prices-and-frozen-tax-thresholds/', date '2026-12-15', reason 'Address no longer matched the rebuilt article'.
2. New scripts/build-redirects.js (with --check, in the house style of the other generators): for each entry writes <from>index.html: <meta name="robots" content="noindex">, <link rel="canonical"> to the absolute new URL, <meta http-equiv="refresh" content="0; url=<to>">, a short dark-theme page in the shape of qf-dapp/index.html saying the page has moved, with a crawlable <a> to the new address. It must fail the build if a `to` has no index.html, if a `from` has an index.html not written by this script (so it never overwrites a real page), if a `to` is itself a `from` (chains), or if two entries share a `from`. Each generated page carries a "Built by scripts/build-redirects.js" comment, as the article pages do.
3. scripts/build.js: run build-redirects.js after build-lessons.js and build-articles.js (it reads the pages they write) and before build-partials.js and build-sitemap.js (so the forwarders get the partials, and noindex keeps them out of the sitemap).
4. Rename scripts/data/articles/why-your-pay-rise-is-making-you-poorer.js to pay-rises-prices-and-frozen-tax-thresholds.js (git mv); set its slug to match; in its header comment, replace "(the address is kept)" with the move and its date. Delete learn/why-your-pay-rise-is-making-you-poorer/index.html (git rm) and run `node scripts/build.js`: it writes the article at the new address, the forwarder at the old one, the Learn index card and the sitemap.
5. New scripts/test-redirects.js: every entry's forwarder exists, is noindex, and refreshes and points canonical to its `to`; every `to` exists and is in sitemap.xml; no `from` is in sitemap.xml; no published page outside the forwarders links to a `from` (the old address appears only in the forwarders, the table, PROJECT.md and docs/). Self-tests that plant a broken `to`, a chain and a link to a `from`.
6. .claude/rules/directory-structure.md: the learn/ entry gets the new folder name; add scripts/data/redirects.js and the forwarder folder. .claude/rules/article-standard.md: one line, that an article's address changes only through scripts/data/redirects.js. PROJECT.md: a short "Moved addresses" note under the build step: the table, the generator, the test, and that every entry needs a matching Cloudflare redirect rule (301, from the old path to the new) set by Jon; and the pay-rise move in the Learn list. Add to claude/jon-checks.md on pc/queue nothing (PC does that); report the rule for Jon instead.
7. Run the build check and every test.
8. Mutations, each restored after: (a) change the entry's `to` to '/learn/no-such-article/': the build must fail; (b) add a link to /learn/why-your-pay-rise-is-making-you-poorer/ in learn/index.html's hub generator output by hand: test-redirects.js must fail; (c) remove noindex from the generated forwarder: build --check or test-redirects.js must fail.
9. Open the pull request into main; when its checks pass, squash-merge it.

DO NOT TOUCH: the article's content, title, description, figures, sources, faq, related or hub fields (only slug and the header comment change); any other article or address; cloudflare-worker/; the Cloudflare dashboard (Jon sets the redirect rule); 404.html; qf-dapp/ (it is a closure notice, not a move).

SUCCESS CONDITION:
- `test -f learn/pay-rises-prices-and-frozen-tax-thresholds/index.html` and `grep -c 'http-equiv="refresh" content="0; url=/learn/pay-rises-prices-and-frozen-tax-thresholds/"' learn/why-your-pay-rise-is-making-you-poorer/index.html` = 1.
- `grep -c "why-your-pay-rise" sitemap.xml` = 0 and `grep -c "learn/pay-rises-prices-and-frozen-tax-thresholds/" sitemap.xml` = 1.
- `grep -rln "why-your-pay-rise-is-making-you-poorer" --include=*.html . | grep -v "^./docs/"` prints exactly one file: learn/why-your-pay-rise-is-making-you-poorer/index.html.
- The article page's canonical and og:url name the new address; its body is unchanged apart from addresses (diff the two pages' <main> after replacing the old slug with the new: no difference).
- Build check clean; every test passes; each mutation fails and is restored.
- The report gives the Cloudflare rule for Jon: from https://mathswins.co.uk/learn/why-your-pay-rise-is-making-you-poorer/ to https://mathswins.co.uk/learn/pay-rises-prices-and-frozen-tax-thresholds/, 301, to be added after the merge is live (not before, or the new address 404s).

STOP IF: Q27 is not merged on main; the article build writes anything other than the new folder for this article; a test other than test-redirects.js treats the forwarder as an article or a lesson and fails on it; build-partials.js refuses the forwarder page; any published file outside the forwarder still links to the old address after the build; any test fails other than under the mutations.
```

## Q29. Free lesson series: Everyday Maths on the lesson build (CC implements)

Branch: `q/free-series`, from `main` at 9af904c (#92).

```
TASK: Teach the shared lesson build a second kind of series, a free one written under everyday/<topic>/, so the Everyday Maths topics can be rebuilt to the lesson standard with no buy panel, no locking and tax figures taken from assets/tax-rates.js.

ROOT CAUSE: The six Everyday Maths pages are the last hand-written maths on the site (25 modules, about 560 typed £ figures, none tied to tax-rates.js, no working checked; the Tax page still says the thresholds are frozen "until at least 2028"). Jon decided on 15 Dec 2026 to rebuild them as one lesson page per module, free, with practice sets. The lesson build cannot make such a page today: scripts/lessons-index.js only knows scripts/data/lessons/<course>/ and writes to academy/<course>/module-N/; scripts/build-lessons.js looks the course up in assets/pricing.js, takes its Payment Links and adds a buy panel to every module after the first; assets/lesson.js locks <main> unless mwAuth.canOpen(course, N), which is false for a slug pricing.js doesn't know; build-partials.js gives a lesson the notices of its course page, which for a topic is the page being replaced; and lessons cannot take figures from the tax table, which build-articles.js can.

CLASS CHECK: Yes: shared infrastructure used by every lesson. A separate builder for everyday/ would be a second lesson engine to drift from the first. The fix is in the shared layer: the index, the builder, lesson.js and the partials learn "free series" as a kind of series, declared in one data file, and the tax-figure mechanism moves to a shared module that articles and lessons both use.

EXACT CHANGE:
1. New scripts/data/everyday.js: exports the free series, each { slug, title, description, modules (the planned count), notices (partial names from build-partials.js's PAGE_PARTIALS vocabulary, for example the mortgage repossession warning if it is a partial; otherwise none), related { tools } }. Declare all six topics with their current slugs (tax, pensions, mortgages, compound-interest, inflation, probability), titles and descriptions from their current pages, and module counts 5, 4, 5, 4, 3, 4. No content files are added in this contract.
2. scripts/lessons-index.js: also list scripts/data/everyday/<topic>/<NN>.js, giving each entry series: 'everyday', course: <topic>, page 'everyday/<topic>/module-<N>/index.html', url '/everyday/<topic>/module-<N>/'. Course entries get series: 'academy'. Everything that calls list() keeps working; a caller that is academy-only (test-access-ladder, the casino/options/trading engine tests, test-course-screens) filters on series === 'academy'.
3. Tax figures: move build-articles.js's tax-table loading and path lookup (loadTax, taxValue and the taxYear check) into a new scripts/tax-figures.js required by both builders, unchanged in behaviour for articles. A lesson (either series) may name figures under `tax` as paths and declare `taxYear`, exactly as an article does.
4. scripts/build-lessons.js, for an entry whose series is 'everyday': the name, description and URL come from everyday.js; every module is free; no buy panel, no .paid wrapper's lock, no pricing lookup or Payment Links; the kicker links to /everyday/<topic>/; JSON-LD is a LearningResource (isAccessibleForFree true) inside a Course with no offers; <main> carries data-series="free"; the page loads no /assets/pricing.js. Academy entries are built exactly as now (the built academy pages must not change by one byte).
5. assets/lesson.js: if <main> has data-series="free", never add "locked" (and still run practice). Academy behaviour unchanged.
6. scripts/build-partials.js: a free-series lesson takes the notices listed for its topic in everyday.js (not from a course page).
7. New scripts/build-everyday.js (generator with --check, in build.js after build-lessons.js and before build-redirects.js, build-partials.js and build-sitemap.js): for each topic that has content files, writes everyday/<topic>/index.html as a topic page of module cards (crawlable <a> links, the house course-page card markup without prices or tiers), and fails the build if that topic's content files are not exactly modules 1..N for its declared N, so a topic is never published half-rebuilt. It never writes a topic page for a topic with no content files (the six hand-written pages stay as they are), and it refuses to overwrite a page it did not write except when that topic's full set of content files exists.
8. Tests: test-lessons.js covers both series. A new scripts/test-everyday.js builds a fixture topic from a temp folder (two tiny content files, one naming a tax figure by path) and asserts: page at everyday/<fixture>/module-N/; no "lesson-buy", "buy.stripe.com", "locked" or pricing.js in it; data-series="free"; the tax figure's value appears; a partial topic (module 2 of 3 missing) fails the build; a module numbered beyond N fails. lesson.js's free path is tested where the access-ladder test already runs lesson.js.
9. .claude/rules/lesson-standard.md: a short "Free series" section (where content lives, no buy panel, the all-modules rule, tax figures by path). .claude/rules/directory-structure.md: list scripts/data/everyday.js, scripts/data/everyday/, scripts/tax-figures.js, scripts/build-everyday.js, scripts/test-everyday.js, and also the five scripts added by Q25–Q28 that it does not yet list (build-pay-links.js, test-pay-links.js, test-api-base.js, build-redirects.js, test-redirects.js). PROJECT.md: the build-step row names the free series and the new generator.
10. Run the build check and every test.
11. Mutations, each restored: (a) in build-lessons.js, give free-series pages the buy panel: test-everyday.js must fail; (b) in lesson.js, remove the data-series="free" check: the lesson.js test must fail; (c) in build-everyday.js, drop the all-modules check: test-everyday.js must fail.
12. Open the pull request into main; when its checks pass, squash-merge it.

DO NOT TOUCH: everyday/*/index.html (the six hand-written pages stay until each topic's content lands); any academy lesson content file or built academy page (byte-identical after the build); any article's built page (byte-identical); assets/pricing.js; assets/tax-rates.js; cloudflare-worker/; auth/mw-auth.js.

SUCCESS CONDITION:
- `node scripts/build.js --check` clean and `git status --porcelain academy learn everyday` empty after a full `node scripts/build.js` (no built page changed).
- `ls scripts/data/everyday 2>/dev/null | wc -l` = 0 (no content yet) and `node -e "console.log(require('./scripts/data/everyday.js').length)"` = 6 (or the equivalent count if it exports an object keyed by slug: 6 keys).
- Every test passes, including the new test-everyday.js; each mutation fails and is restored.
- `grep -rn "data-series" --include=*.html academy learn` prints nothing (academy pages untouched).
- Greps in this contract's report use --exclude-dir, not ^./ path filters (this grep prints paths without ./).

STOP IF: lesson.js or any page script needs pricing.js or mwAuth to show a free page; an academy or article page changes by any byte after the build; build-partials.js cannot give a page notices without a course page and the fix would change how academy lessons get theirs; the access-ladder test cannot run lesson.js against a free page without restructuring it; any test fails other than under the mutations.
```

## Q30. Page sign-in buttons owned by mw-auth.js, so none is dead when signed in (CC implements) (Done: #94)

Branch: `q/signin-buttons`, from `main` at 22d88db (#93).

```
TASK: Make auth/mw-auth.js wire and show or hide every page's own sign-in button and signed-in/signed-out text on each sign-in change, so a signed-in visitor never sees a "Sign in" button that does nothing.

ROOT CAUSE: Jon reported on 15 Dec 2026 that clicking "Sign in" on /restore/ does nothing. He was signed in at the time (the bar showed his name, My account and Sign out). restore/index.html always shows its own button #restore-signin and binds it to mwAuth.openSignIn, and openSignIn() begins `if (currentUser) return;`. So for a signed-in visitor the button is dead and the page doesn't say they are already signed in. The bug came in with the Four Signs redesign (c5c9ff4, #34, 10 Dec), not with Q25–Q29. account/index.html avoids it only because it redraws its own button when signed out. Each page decides for itself whether to show a sign-in button, and only one of the two gets it right.

CLASS CHECK: Yes: missing safety in a function called from several paths (restore, account, the buy gates), with each page that has its own sign-in control deciding visibility itself. The fix is in the shared layer that already knows the sign-in state and has listeners (onAuthChange): mw-auth.js owns page sign-in controls through attributes, and the pages stop wiring them.

EXACT CHANGE:
1. auth/mw-auth.js, in updateUI() (it runs on every sign-in change): every element with `data-mw-signin` gets a click listener calling openSignIn, bound once (for example, by marking it `data-mw-bound`); every element with `data-mw-when="signed-out"` is hidden when signed in, and every `data-mw-when="signed-in"` is hidden when signed out (use the `hidden` property). Inside a signed-in block, an element with `data-mw-user` gets the signed-in email address as textContent (never innerHTML). No change to openSignIn itself, the dialog, the bar or the buy gates.
2. restore/index.html: the left-hand panel's heading, paragraph and button go inside `<div data-mw-when="signed-out">`, and the button gets `data-mw-signin` (keep id restore-signin). Add, in the same panel, `<div data-mw-when="signed-in" hidden>` with an h2 "You're signed in", the paragraph "Purchases made with <span data-mw-user></span> are open on this device. Bought with a different address? Ask for a link by email." and a link `<a class="fs-btn" href="/account/">My account</a>`. Delete the page's own wiring (the two lines after the comment "Sign in" opens the shared sign-in pop-up). The email-link panel is unchanged: it serves someone who bought with another address.
3. account/index.html: the signed-out block it draws keeps its own markup, but its button gets `data-mw-signin` and the page's own addEventListener line for it goes. render() must call a mw-auth function that wires new buttons (expose `mwAuth.wireSignIn(root)` used by updateUI and by any page that draws a button after load; account calls it after setting innerHTML).
4. Test: in the test that already runs auth/mw-auth.js in a stand-in page (cloudflare-worker/test-access-ladder.mjs, or a new scripts/test-signin-controls.js if that one can't hold it), assert: signed out, a `data-mw-signin` button is visible and clicking it opens the dialog; signed in, it is hidden, the signed-in block is visible and shows the email address as text; a button added later and passed to wireSignIn opens the dialog. Plus a check over every published .html: any element whose own text is "Sign in" and that is not inside the bar or the dialog carries `data-mw-signin`, and no page's own script calls `mwAuth.openSignIn` directly.
5. PROJECT.md and .claude/rules (wherever sign-in is described): one line saying page sign-in controls use data-mw-signin and data-mw-when, owned by mw-auth.js.
6. Run the build check and every test.
7. Mutations, each restored: (a) in updateUI, stop hiding `data-mw-when="signed-out"` blocks: the test must fail; (b) put `signIn.addEventListener('click', mwAuth.openSignIn)` back in restore/index.html: the published-pages check must fail.
8. Open the pull request into main; when its checks pass, squash-merge it.

DO NOT TOUCH: openSignIn's early return (a signed-in visitor has no need of the dialog); the sign-in dialog's markup and the Google button; the bar's own Sign in and Sign out; gateSection and the buy gates; the restore email request and verify code paths; the Worker; any lesson, article or course page.

SUCCESS CONDITION:
- `grep -rn "openSignIn" --include=*.html .` prints nothing (pages don't call it directly).
- `grep -c "data-mw-signin" restore/index.html` = 1 and `grep -c 'data-mw-when="signed-in"' restore/index.html` = 1.
- Build check clean; every test passes; each mutation fails and is restored.
- Jon (live): signed in, /restore/ shows "You're signed in" with his address and a My account link, and no Sign in button. Signed out (Sign out in the bar, no reload), the Sign in panel reappears and its button opens the pop-up. /account/ signed out: its Sign in button opens the pop-up.

STOP IF: updateUI is not called on every sign-in change (sign in, sign out, session expiry, restore by link); the stand-in page used by the existing tests cannot run updateUI without restructuring; any page other than restore and account has its own sign-in button; any test fails other than under the mutations.
```

## Q31. Everyday Maths: UK Tax as five free lessons (PC-built) (Done: #95)

Branch: `q/everyday-tax`, from `main` after Q30. PC's commit: 438acd9 on `pc/everyday-tax` (one commit on 22d88db, #93; its tree is 77d0fb66e56f9dfed284f29a1d163d96e32a8323).

```
TASK: Land PC's UK Tax rebuild (five free lesson pages and the generated topic page) by cherry-picking 438acd9 onto main after Q30.

ROOT CAUSE: everyday/tax/index.html is hand-written maths with no link to assets/tax-rates.js and no checked working. PC's audit (claude/everyday-maths-plan.md, 15 Dec) found it says the thresholds are frozen "until at least 2028" (5 April 2031 is the date), that the bands "haven't moved since 2021" (the additional-rate threshold fell to £125,140 in April 2023), that it mixes 60% and 62% in the taper, that its fiscal-drag example stops at 2025/26 on assumed 3% raises and leaves the allowance out of its comparison, that it carries political verdicts, and that Plan 4 is missing from its student loan table. Jon decided (15 Dec) on one lesson page per module, with the Child Benefit charge in Module 2 and pension relief moved to Pensions.

CLASS CHECK: The class fix is Q29 (free lesson series in the shared lesson build), already merged as #93. This contract is content on that layer: the figures come by path from assets/tax-rates.js and are checked by the shared lesson tests. Two shared test lists change, for this content only: test-lessons.js's RELIES_ON gains 'tax/01'–'tax/05' (empty, as every non-poker lesson), and test-tax-rates.js's MUST_LOAD drops 'everyday/tax' (the rebuilt page has no browser calculator; its figures are fixed at build time).

EXACT CHANGE:
1. Confirm origin/pc/everyday-tax is at 438acd9, one commit on 22d88db, with tree 77d0fb66e56f9dfed284f29a1d163d96e32a8323.
2. From main (after Q30's merge), make q/everyday-tax and cherry-pick 438acd9. It changes: scripts/data/everyday/tax/01.js–05.js (new); scripts/data/everyday.js (the tax topic's description only); scripts/test-lessons.js (RELIES_ON); scripts/test-tax-rates.js (MUST_LOAD and its comment); PROJECT.md (the Everyday Maths line in §Catalogue); built pages everyday/tax/module-1/ to module-5/ (new), everyday/tax/index.html (now generated by build-everyday.js) and sitemap.xml.
3. Run `node scripts/build.js` (Q30 may have changed shared markup the built pages carry; commit any regenerated pages in the same branch and say so), then `node scripts/build.js --check` and every test.
4. Mutations, each restored: (a) in scripts/data/everyday/tax/01.js, change `'Tax: {{taxBasic}} + {{taxHigher}} = <span class="hl">{{tax}}</span>'` to `'Tax: {{taxBasic}} + {{taxBasic}} = <span class="hl">{{tax}}</span>'`: test-lessons.js must fail; (b) move scripts/data/everyday/tax/05.js out of the folder: `node scripts/build.js` must fail (all modules or none); (c) in 05.js set `taxYear: '2025/26'`: the build must fail.
5. Check everyday/tax/ and module-1 to module-5 at 390px wide (python3 -m http.server and Playwright): no horizontal scroll.
6. Open the pull request into main; when its checks pass, squash-merge it.

DO NOT TOUCH: assets/tax-rates.js; any other topic in everyday/ (pensions, mortgages, compound-interest, inflation, probability keep their hand-written pages); the lesson build, lessons-index.js, build-everyday.js, lesson.js; any academy lesson or article; the wording of the content files (if a test fails on wording, STOP and report: PC fixes content).

SUCCESS CONDITION:
- `ls everyday/tax` lists index.html and module-1 to module-5; `grep -c 'data-series="free"' everyday/tax/module-*/index.html` gives 1 for each.
- `grep -c "until at least 2028" everyday/tax/index.html everyday/tax/module-*/index.html` gives 0 for every file; `grep -l "5 April 2031" everyday/tax/module-5/index.html` prints the file.
- `grep -c "lesson-buy\|buy.stripe.com\|pricing.js" everyday/tax/module-*/index.html` gives 0 for each.
- Module 3's page shows "£1,650.05" and "£33,493"; Module 2's shows "£1,168.70" and "62%"; Module 5's shows "£1,701.57".
- Build check clean; every test passes; each mutation fails and is restored; no horizontal scroll at 390px.

STOP IF: the cherry-pick conflicts in anything but PROJECT.md (a PROJECT.md conflict: keep both sides' text and say so); any test fails other than under the mutations; the build writes a topic page for any topic other than tax; a figure in SUCCESS CONDITION differs on the built page.
```

## Q32. Links between tools, articles and lessons, generated from one declaration (CC implements) (Done: #96)

Branch: `q/lesson-links`, from `main` after Q31.

```
TASK: Generate links from tool pages and Learn articles to the lesson modules that teach their maths, and from each of those modules back, all from one declaration per tool or article.

ROOT CAUSE: PC's Search Console review (claude/seo-review-2026-12.md, 15 Dec) found that the pages Google ranks and shows most are tools and articles: the accumulator calculator (4,247 impressions in 28 days), poker odds (1,877; a third of all clicks), the overround article (1,669). Yet no tool or article page links to any lesson page (`grep -rl 'href="/academy/[a-z-]*/module-' tools learn` finds nothing). The 100-plus lesson pages are linked only from their own course page. Of 167 sitemap URLs, 52 are indexed and 29 are "Discovered – currently not indexed". Links from pages that already rank are how Google finds new pages and judges which matter. Jon asked for this on 15 Dec.

CLASS CHECK: Yes. Links typed by hand into 28 tool pages, 7 articles and 100-plus lessons would be the same drift as hand-typed prices: a renamed module or a new lesson leaves links broken or missing. The fix is one declaration per page in the files that already own those pages (scripts/data/tools.js for tools; each article's `related` for articles), and generators that write both directions from it, with a test.

EXACT CHANGE:
1. Declarations. A lesson is named as '<course-or-topic>/<module number>' (as 'sports-betting/5' or 'tax/1'), resolved through scripts/lessons-index.js; an unknown name is a build error. At most three per page.
   - scripts/data/tools.js: an optional `lessons` list on a tool entry (document it in the file's header comment).
   - Each article's `related` gains an optional `lessons` list (document it in .claude/rules/article-standard.md).
   - Enter exactly this map:
     tools: poker-odds → poker/2, poker/5, poker/1; accumulator-calculator → sports-betting/5, sports-betting/2; overround → sports-betting/2, sports-betting/3; free-bet-calculator → sports-betting/14, sports-betting/13; impermanent-loss → crypto-trading/4; crypto-liquidation → crypto-trading/3; take-home-pay → tax/1, tax/2; salary-sacrifice → tax/2, tax/1; student-loan → tax/4; child-benefit → tax/2; side-hustle-tax → tax/1; self-employment-tax → tax/1.
     articles: overround-explained → sports-betting/2, sports-betting/5; how-to-calculate-poker-odds → poker/1, poker/2, poker/11; how-to-calculate-pot-odds → poker/2, poker/6; is-card-counting-illegal-uk → blackjack/8, blackjack/1; salary-sacrifice-explained → tax/2, tax/1; pay-rises-prices-and-frozen-tax-thresholds → tax/5, tax/1; what-is-impermanent-loss → crypto-trading/4.
2. The block, one shared renderer (a module both generators require, for example scripts/lesson-links.js): an `<h2 class="fs-band">` headed "Modules that teach this", then `<div class="fs-tiles">` with one `<a class="fs-tile">` per lesson, the same tile markup build-articles.js uses for related tiles. Title: the module's title; description: the lesson's `description`; foot: "Free module" for an everyday lesson or module 1 of a course, otherwise "<Course or topic name>, module N" (names from pricing.js or everyday.js). The links are plain crawlable <a href> to the lesson's URL.
3. Tool pages: every tools/<slug>/index.html gets an empty `<!-- LESSON-LINKS -->` and `<!-- /LESSON-LINKS -->` marker pair at the end of its <main>, before the footer. A new generator, scripts/build-lesson-links.js (with --check, in build.js before build-partials.js and build-sitemap.js), writes the block between them for a tool with `lessons` and leaves the pair empty for one without.
4. Articles: scripts/build-articles.js renders `related.lessons` as the block, after its existing "More on MathsWins" tiles. The three-link limit on courses and tools is unchanged; lessons are counted separately (at most three).
5. Lesson pages, the other direction: scripts/build-lessons.js gives each lesson that any tool or article names a block headed "Free tools and articles for this module", one tile per naming page (title and description from tools.js or the article; foot "Open the tool" or "Read the article"), placed after `.paid` closes and before the notices, so a locked visitor sees it too. A lesson named by nothing gets no block.
6. Test: new scripts/test-lesson-links.js. Every declared lesson resolves to a built page. Every tool page carries the marker pair, and its block is exactly the generator's output. Each declared page links to each of its lessons, and each of those lessons links back. No page declares more than three. Self-tests: an unknown lesson name, a fourth lesson, and a lesson page missing its back-link must all fail.
7. .claude/rules/tools-list.md and lesson-standard.md: one line each on where the links come from. directory-structure.md: the new scripts. PROJECT.md, the build-step row: the lesson links.
8. Run `node scripts/build.js`, the build check and every test.
9. Mutations, each restored: (a) in tools.js, change accumulator-calculator's 'sports-betting/5' to 'sports-betting/99': the build must fail; (b) delete the block between the markers in tools/poker-odds/index.html: `node scripts/build.js --check` must fail; (c) in build-lessons.js, skip the back-link block: test-lesson-links.js must fail.
10. Open the pull request into main; when its checks pass, squash-merge it.

DO NOT TOUCH: the tool calculators, their scripts, FAQs and JSON-LD; any lesson's or article's own content (only `related.lessons` is added to articles); titles and descriptions (Q33 changes three titles); course pages; assets/pricing.js; the sitemap generator.

SUCCESS CONDITION:
- `grep -c 'href="/academy/sports-betting/module-5/"' tools/accumulator-calculator/index.html` ≥ 1; `grep -c 'href="/academy/poker/module-2/"' tools/poker-odds/index.html learn/how-to-calculate-pot-odds/index.html` ≥ 1 for each; `grep -c 'href="/everyday/tax/module-2/"' tools/child-benefit/index.html` ≥ 1.
- `grep -c 'href="/tools/accumulator-calculator/"' academy/sports-betting/module-5/index.html` ≥ 1, and `grep -c 'href="/learn/overround-explained/"' academy/sports-betting/module-2/index.html` ≥ 1.
- `grep -c "LESSON-LINKS" tools/*/index.html` gives 2 for every tool page.
- Build check clean; every test passes; each mutation fails and is restored; tool and lesson pages show no horizontal scroll at 390px.

STOP IF: Q31 is not merged (the tax lessons must exist); a tool page has no single <main> to put the markers in; the tile markup needs CSS that /assets/lesson.css or four-signs.css doesn't already give lesson and tool pages; a lesson page's notices (gambling, crypto) would end up on a page that doesn't already carry them; any test fails other than under the mutations.
```

## Q33. Three titles matched to what people search for (CC implements) (Done: #97)

Branch: `q/search-titles`, from `main` after Q32.

```
TASK: Change the title (and its og:title and twitter:title where present) of three pages to the wording people search with, per Search Console.

ROOT CAUSE: Search Console, 90 days to 13 Dec 2026: the overround article ranks about 9 for "the overround" (671 impressions) and "overround" (331), but gets 0.1% CTR, and its title opens with "How bookmaker odds work". The Lottery course page ranks 9.4 for "lottery mathematics" (386 impressions, no clicks) under the title "Lottery Maths — …". The accumulator calculator's searches are "acca odds", "acca calculator", "accumulator calculator" and "accumulator odds calculator", and its title ends "true cost", which nobody searches. Jon asked for this on 15 Dec, and the new wording is his to approve: it is approved by his starting this run.

CLASS CHECK: No. Each page's title is that page's own copy: three are typed in their page or content file, and no generator owns titles for this mix of pages. That makes each change local. The SEO test (test-seo.js) already checks length and presence for every page, so no new shared layer is needed.

EXACT CHANGE:
1. scripts/data/articles/overround-explained.js: title becomes 'Overround explained: what it means in betting'. Rebuild; the article build writes the title, og:title and JSON-LD headline.
2. academy/lottery/index.html: `<title>Lottery mathematics: the odds of every line | MathsWins</title>`, and og:title (and twitter:title if present) "Lottery mathematics: the odds of every line". If pricing.js, the course-meta generator or the JSON-LD generator writes any of these, change the source, not the page, and say so.
3. tools/accumulator-calculator/index.html: `<title>Accumulator calculator: acca odds and returns | MathsWins</title>`, with og:title and twitter:title "Accumulator calculator: acca odds and returns".
4. Run `node scripts/build.js`, the build check and every test.

DO NOT TOUCH: descriptions; headings (h1) and body text; any other page's title; the addresses (no page moves).

SUCCESS CONDITION:
- `grep -c "<title>Overround explained: what it means in betting | MathsWins</title>" learn/overround-explained/index.html` = 1.
- `grep -c "<title>Lottery mathematics: the odds of every line | MathsWins</title>" academy/lottery/index.html` = 1.
- `grep -c "<title>Accumulator calculator: acca odds and returns | MathsWins</title>" tools/accumulator-calculator/index.html` = 1.
- Each page's og:title equals its title without " | MathsWins". Build check clean; every test passes (test-seo's 60-character limit included).

STOP IF: a title is generated from somewhere other than the file named and changing it would change other pages; test-seo.js fails on length or uniqueness; any other test fails.
```

Q34 (`{tax year}` in the shared fill(), #98) and Q35 (next-module links, #99) were sent straight to a cloud session on 15 Dec and are merged; they never sat in this file.

## Q36. Everyday Maths: Pension maths as four free lessons (PC-built)

Branch: `q/everyday-pensions`, from `main` at b187ca4 (#99). PC's commit: 5c8ae4a on `pc/everyday-pensions` (one commit on b187ca4; its tree is 5b35de87ee4860ff1f0ca8e5499e88aae494dff0).

```
TASK: Land PC's Pension maths rebuild (four free lesson pages and the generated topic page) by cherry-picking 5c8ae4a onto main.

ROOT CAUSE: everyday/pensions/index.html is hand-written maths with no link to assets/tax-rates.js and no checked working. PC's audit (15 Dec) found it lists relief of 62% in the £100,000 band under relief at source, which never returns National Insurance (60% is right; the 2% NI comes only with salary sacrifice); presents a 5% employer match on the whole salary as the norm and calls it a "200% return" (the legal minimum is 8% of qualifying earnings, at least 3% from the employer); labels the £60,000 annual allowance "2025/26" on a 2026/27 site; and quotes unsourced annuity rates, "10–20% more" from shopping around, enhanced-annuity uplifts and a "4% rule" with a 95% success chance. The pension and automatic enrolment figures it types are in no shared table.

CLASS CHECK: Two class fixes, both in shared layers. (1) Pension figures are tax-table figures that more than one page needs (this topic, the pension gap and salary sacrifice tools, the Tax topic); typing them per page is how the "2025/26" label drifted. They go into assets/tax-rates.js as `pension` and `autoEnrolment`, each with its GOV.UK source and checked date, and the lessons take them by path. (2) Q35's generated "Back to <topic>" link put "Back to Pension maths" on Module 4, which test-headings.js failed as Title Case: its NAMES list holds the course names typed by hand and no topic names. test-headings.js now adds every course and topic name from the data the lesson build uses (pricing.js and scripts/data/everyday.js), so a new course or topic needs no entry. The content itself sits on Q29's free-series layer, checked by the shared lesson tests.

EXACT CHANGE:
1. Confirm origin/pc/everyday-pensions is at 5c8ae4a, one commit on b187ca4, with tree 5b35de87ee4860ff1f0ca8e5499e88aae494dff0.
2. From main, make q/everyday-pensions and cherry-pick 5c8ae4a. It changes 24 files:
   - New: scripts/data/everyday/pensions/01.js–04.js; built everyday/pensions/module-1/ to module-4/.
   - assets/tax-rates.js: new `pension` and `autoEnrolment` sections (figures, sources, checked dates).
   - scripts/test-headings.js: course and topic names added to NAMES from lessons.context().
   - scripts/test-lessons.js: RELIES_ON gains 'pensions/01'–'pensions/04' (empty, as every non-poker lesson).
   - scripts/data/everyday.js: the pensions topic's description only.
   - scripts/data/tools.js: pension-gap gains lessons ['pensions/2', 'pensions/4']; salary-sacrifice gains 'pensions/1'.
   - scripts/data/articles/salary-sacrifice-explained.js: related.lessons gains 'pensions/1'.
   - scripts/data/everyday/tax/02.js and 04.js: the link to Pension maths now points at /everyday/pensions/module-1/.
   - Rebuilt: everyday/pensions/index.html (now generated by build-everyday.js), everyday/tax/module-2/ and module-4/, learn/salary-sacrifice-explained/, tools/pension-gap/, tools/salary-sacrifice/, sitemap.xml.
   - PROJECT.md: §Technical Stack's tax-figures row and §Catalogue's Everyday Maths line.
3. Run `node scripts/build.js` (commit any regenerated page in the same branch and say so), then `node scripts/build.js --check` and every test.
4. Mutations, each restored: (a) in scripts/data/everyday/pensions/02.js, change potA's formula from 'yearly * (fA - whole) / g' to 'yearly * fA / g', rebuild: test-lessons.js must fail; (b) in assets/tax-rates.js set pension.annualAllowance to 60001 without rebuilding: `node scripts/build.js --check` must fail; (c) in scripts/test-headings.js remove the block that adds course and topic names: test-headings.js must fail on everyday/pensions/module-4/.
5. Check everyday/pensions/ and module-1 to module-4 at 390px (python3 -m http.server and Playwright): no horizontal scroll.
6. Open the pull request into main; when its checks pass, squash-merge it.

DO NOT TOUCH: any other topic in everyday/ (mortgages, compound-interest, inflation, probability keep their hand-written pages); the lesson build, lessons-index.js, build-everyday.js, lesson.js; the pension gap and salary sacrifice tools' own calculators and text (only their generated LESSON-LINKS blocks change); the hand-typed course names already in NAMES (report them as now redundant; don't remove them); the wording of the content files (if a test fails on wording, STOP and report: PC fixes content).

SUCCESS CONDITION:
- `ls everyday/pensions` lists index.html and module-1 to module-4; `grep -c 'data-series="free"' everyday/pensions/module-*/index.html` gives 1 for each.
- `grep -c "lesson-buy\|buy.stripe.com\|pricing.js" everyday/pensions/module-*/index.html` gives 0 for each.
- `grep -c "2025/26" everyday/pensions/index.html everyday/pensions/module-*/index.html` gives 0 for every file.
- Module 1 shows "£80", "£58" and "£6,000" (the relief on £10,000 at £110,000); Module 2 shows "£2,300.80" and "£289,919"; Module 3 shows "£1,073,100" and "£4,460"; Module 4 shows "21.6" and "7.0%".
- `grep -c 'href="/everyday/pensions/module-1/"' tools/salary-sacrifice/index.html learn/salary-sacrifice-explained/index.html everyday/tax/module-2/index.html` gives at least 1 for each; `grep -c 'href="/everyday/pensions/module-2/"' tools/pension-gap/index.html` gives at least 1.
- Module 4 ends with "Back to Pension maths", and test-headings passes.
- Build check clean; every test passes; each mutation fails and is restored; no horizontal scroll at 390px.

STOP IF: the cherry-pick conflicts in anything but PROJECT.md (a PROJECT.md conflict: keep both sides' text and say so); any test fails other than under the mutations; the build writes a topic page for any topic other than tax and pensions; a figure in SUCCESS CONDITION differs on the built page.
```

## Q37. Three documentation gaps (CC implements)

Branch: `q/docs-gaps`, from `main` after Q36.

```
TASK: Bring lesson-standard.md, directory-structure.md and PROJECT.md Open Item 11 into line with the code.

ROOT CAUSE: Three documents describe the code as it was. (1) Q34 (#98) made {tax year} a token of the shared fill(), used by lessons and articles alike, but only article-standard.md mentions it; lesson-standard.md's "Tax figures" section doesn't. (2) Q35 (#99) added scripts/test-lesson-next.js; directory-structure.md's tree doesn't list it (CC reported this in #99). (3) PROJECT.md Open Item 11 says the Poker course page's stylesheet "still carries the old engine's unused rules (.les-top, .hud, .pbar, .an, .res and the like)". On main the page has no <style> block (it links fonts.css, four-signs.css and maths-box.css only), and `grep -rln "\.les-top\|\.hud\b\|\.pbar" assets/*.css academy/*/index.html` finds nothing: the rules went with the redesign.

CLASS CHECK: Local. Each is one stale passage in one document; no code changes.

EXACT CHANGE:
1. .claude/rules/lesson-standard.md, section "Tax figures": add one sentence: "`{tax year}` in any text is the table's year, written by the shared `fill()` for lessons and articles alike; a lesson with no tax table that uses it fails the build, and `fill()` refuses any other single-brace `{word}` token."
2. .claude/rules/directory-structure.md, scripts/ tree: after the `test-lesson-links.js` line add `test-lesson-next.js               # Every lesson ends with one link: to the next module, or back to its course or topic page`, aligned with its neighbours.
3. PROJECT.md, Open Item 11: replace the sentence beginning "The course page's stylesheet still carries the old engine's unused rules" with "The old engine's unused stylesheet rules went with the Four Signs redesign: the course page has no <style> block of its own (checked 15 Dec 2026)."

DO NOT TOUCH: any code, test or page; any other passage of the three files; CLAUDE.md.

SUCCESS CONDITION:
- `grep -c "{tax year}" .claude/rules/lesson-standard.md` gives at least 1.
- `grep -c "test-lesson-next.js" .claude/rules/directory-structure.md` gives 1.
- `grep -c "still carries the old engine" PROJECT.md` gives 0.
- `node scripts/test-ground-truth.js` passes (no count, price or link count written into the rules); build check clean; every test passes.

STOP IF: academy/poker/index.html has a <style> block or any of .les-top, .hud, .pbar, .an, .res is still defined in a stylesheet it loads (then Open Item 11 is not stale: report, don't edit it).
```

## Q38. Tool working lines that fit a phone, by one shared rule (CC implements) (Dropped: skip)

**Jon, 15 Dec: accept the wrapping.** Long tool working lines wrap on narrow phones (maths-box.css's pre-wrap), with no sideways scroll; kept as a to-do in PROJECT.md Open Item 15 (Q49 step 5 rewords it). `q/tool-line-lengths` can be deleted.

**CC: skip this contract and go on to Q39.** It stopped on its own STOP IF on 15 Dec (33 tools still over 38 characters after fitLine(); most long lines have no " = " or label to split on; the probability checks, bjplay and the lottery places check read whole lines). Its work stays on `q/tool-line-lengths` (14329a4), unmerged; leave that branch alone. PC will reissue it as a new contract after a design decision. The two counts differ because PC's probe counted distinct line shapes (digits normalised), 3,485, and CC counted distinct lines, 46,386; both are right for what they counted.

Branch: `q/tool-line-lengths`, from `main` after Q37.

```
TASK: Make the shared tool runner fit every line of working to the 38-character maths-box width, and make the tool tests fail on any line that doesn't, closing PROJECT.md Open Item 15.

ROOT CAUSE: Lesson pages are held to 38 characters a maths-box line (content-checks.js, MB_MAX; lines wider than that wrap on a 320px phone), but nothing holds the lesson tools to it. Each tool builds its own lines; only lesson-tools.js's sumLines() breaks a line, and only lines it builds itself, at 34 characters. PC ran every tool test on main (b187ca4) with a probe in tool-harness.js recording any maths-box line over 38: 3,485 distinct lines across 30-plus tools, up to 90 characters (most at large inputs: value 357, poolloss 350, lines 278, bjdrill 190, cryptomix 172, freebet 153). Examples: "Fees less the loss: £139,078.42 − £0.00 = £139,078.42"; "Hard 15 against a dealer 10: stand, not hit: £0.33".

CLASS CHECK: Yes, twice over. The same bug shape is in most of the tools (two or more components), and the missing check is in shared infrastructure (tool-harness.js, which every tool test uses). Patching tools one by one is the wrong answer. The fix is one line-fitting rule in the shared runner, which every tool's maths boxes pass through, and one check in the shared harness.

EXACT CHANGE:
1. scripts/content-checks.js: export MB_MAX (38) at module level, alongside what make() already returns. Nothing else changes there.
2. assets/lesson-tools.js: a constant MB_MAX = 38 and one function fitLine(line), applied to every line in mathsBox() before it joins them:
   - a line of MB_MAX characters or fewer is returned as it is;
   - otherwise, if it contains " = ", it becomes [left of the last " = ", "  = " + right of it];
   - then, if the first part is still over MB_MAX and contains ": " (a label), it becomes [label + ":", "  " + the rest] (the label line keeps its colon; working-check reads label lines as labels, as on lesson pages);
   - a part still over MB_MAX is left as it is, for the test to report.
   sumLines() keeps its own 34-character rule.
3. scripts/tool-harness.js, use(): collect every maths-box line over MB_MAX (from content-checks.js). A new list in tool-harness.js, LONG_LINES_ALLOWED = { <tool name>: '<reason>' }, may only shrink. The harness, on process exit, sets a failing exit code and prints each tool, with up to three example lines, that showed a long line and isn't in the list, and each listed tool that showed none (stale entry).
4. Fill LONG_LINES_ALLOWED with exactly the tools that still show a long line after step 2, each with the reason "a figure wider than the box at large inputs", and list them in the report with an example line each. Change no tool's own code to shorten its lines.
5. A test in scripts/test-tool-numbers.js (or a new scripts/test-tool-lines.js): fitLine() leaves a short line alone; splits "A: £1 + £2 + £3 + £4 + £5 + £6 + £7 + £8 = £36" at its last " = "; splits a long label off its working; and lesson-tools.js's MB_MAX equals content-checks.js's.
6. An existing has() expectation in a tool test that fails only because its line is now split may be changed to the split form of the same text; list each such change in the report.
7. PROJECT.md Open Item 15: replace "Still open: tool working lines wrap on a 320px phone when fields are at their limits (ordinary inputs are unaffected)." with a sentence saying lines are now fitted by lesson-tools.js's fitLine() and checked by tool-harness.js, and naming the tools still in LONG_LINES_ALLOWED. .claude/rules/lesson-standard.md §Tool: one line on fitLine() and the harness check.
8. Run node scripts/build.js, the build check and every test. Check one tool with a long working line at 390px and 320px (a lesson tool and /tools/free-bet-calculator/): no horizontal scroll.
9. Mutations, each restored: (a) make fitLine() return its input unchanged: the harness must fail on tools not in the list; (b) add a tool that shows no long line to LONG_LINES_ALLOWED: the harness must fail (stale entry); (c) set lesson-tools.js's MB_MAX to 40: the new test must fail.

DO NOT TOUCH: any engine (assets/*-engine.js); any tool's own working text beyond what mathsBox() does to it; tool-numbers.js's rounding; lesson content files; content-checks.js beyond the export.

SUCCESS CONDITION:
- Every tool test passes with the harness check in place; `grep -c "LONG_LINES_ALLOWED" scripts/tool-harness.js` ≥ 1, and the report lists its tools and gives the count before (3,485 distinct lines on main) and after.
- The three fitLine() cases in step 5 pass; each mutation fails and is restored.
- Build check clean; every test passes; no horizontal scroll at 390px or 320px on the two pages checked.

STOP IF: working-check.js reports a line of working that no longer gives its result after the split (the split changed how working is read: report the tool and line, don't change working-check.js); more than ten tools would need to go into LONG_LINES_ALLOWED (report the list and stop: PC will look at input limits instead); a tool's maths boxes don't pass through mathsBox().
```

## Q39. JSON-LD on every indexable page, generated from the page's own head (CC implements)

Branch: `q/page-jsonld`, from `main` after Q37 (Q38 is deferred).

```
TASK: Give the seven game pages and the privacy notice a JSON-LD block written by a generator from each page's own title, description and canonical, and make test-seo.js fail any indexable page without JSON-LD.

ROOT CAUSE: Eight indexable pages carry no JSON-LD: games/countdown-numbers, games/cryptarithmetic-club, games/dont-press-it, games/memory-matrix, games/rps-vs-machine, games/sudoku-duel, games/towers-of-hanoi, and privacy/ (`grep -rL 'application/ld+json' --include=index.html .`, less the five noindex pages). audit-seo.js reports "13 pages with none" but test-seo.js doesn't fail on it, so nothing stops a new page shipping without it.

CLASS CHECK: Yes. The missing safety is in shared infrastructure: test-seo.js checks every indexable page for title, description, canonical and Open Graph, but not for JSON-LD. And hand-writing eight blocks would type each page's name and description a second time, which drifts when a title changes (Q33 just changed three). The fix is the check in test-seo.js, and one generator that builds the block from the head tags each page already has.

EXACT CHANGE:
1. New scripts/build-page-jsonld.js (with --check, registered in build.js after build-lesson-links.js and before build-partials.js): for every page carrying the marker pair <!-- gen:page-jsonld --><!-- /gen:page-jsonld --> in its <head>, write between them one <script type="application/ld+json"> block from the page's own <title> (less " | MathsWins"), meta description and canonical:
   - a page under games/: {"@context":"https://schema.org","@type":"WebApplication","name","description","url","applicationCategory":"GameApplication","operatingSystem":"Any","isAccessibleForFree":true};
   - any other page: {"@context":"https://schema.org","@type":"WebPage","name","description","url"}.
   A page with the markers but no title, description or canonical is a build error. Escape "<" as <, as build-lessons.js does.
2. Add the marker pair to the <head> of the eight pages named in ROOT CAUSE, and run the build.
3. scripts/test-seo.js: fail any indexable page with no JSON-LD block; self-tests: a page without one fails; a noindex page without one passes.
4. A new scripts/test-page-jsonld.js: each marked page's block is the generator's output and parses; changing a marked page's <title> without rebuilding fails `node scripts/build.js --check`.
5. .claude/rules/directory-structure.md: the new scripts. CLAUDE.md "Building pages": one line on the marker pair. PROJECT.md: the build-step row.
6. Run node scripts/build.js, the build check and every test.
7. Mutations, each restored: (a) remove the marker pair from games/sudoku-duel/index.html and its block: test-seo.js must fail; (b) edit games/memory-matrix/index.html's <title> without rebuilding: `node scripts/build.js --check` must fail; (c) delete privacy/index.html's canonical: the build must fail.

DO NOT TOUCH: any page that already has JSON-LD (the tools, lessons, articles, course pages, home page, hubs); the games' own scripts and markup outside <head>; the noindex pages; the page titles and descriptions themselves.

SUCCESS CONDITION:
- `grep -rL 'application/ld+json' --include=index.html .` lists only account/, terms/, restore/, qf-dapp/ and learn/why-your-pay-rise-is-making-you-poorer/ (all noindex).
- `node scripts/audit-seo.js` reports 5 pages with no JSON-LD (was 13), 0 that do not parse.
- Build check clean; every test passes; each mutation fails and is restored.

STOP IF: any of the eight pages lacks a <title>, meta description or canonical (report it; don't write one); a game page's <head> is shared with another page or generated by something else; test-seo.js's change fails any page other than the eight.
```

## Q40. Everyday Maths: Mortgage maths as five free lessons (PC-built)

Branch: `q/everyday-mortgages`, from `main` after Q39. PC's commit: 8b513ac on `pc/everyday-mortgages`, built on Q36's commit 5c8ae4a (so it is one commit on top of the Pensions work; its tree is b922250b65744d844ca8d93e8d418f2b5a06d075).

```
TASK: Land PC's Mortgage maths rebuild (five free lesson pages, the generated topic page and the statutory warning as a notice partial) by cherry-picking 8b513ac onto main after Q39.

ROOT CAUSE: everyday/mortgages/index.html is hand-written maths with no checked working, and PC's audit (15 Dec, every figure reworked by script) found its central figure wrong: £200,000 at 4.5% over 25 years costs £1,111.66 a month, not £1,111.05, so its total (£133,315 for £133,499), its year-by-year table, its 35- and 40-year figures (£949 and £906 for £946.51 and £899.13) and its overpayment savings (£200 a month saves about £36,281 and 73 months, not £23,275 and 4 years 5 months) are all wrong. It also says more than half of each payment is interest "for the first 13 years" (the tenth year), calls interest saved a "47% return… guaranteed, tax-free, and risk-free", and states unsourced market claims ("most UK fixed-rate mortgages allow 10%", "1–2% higher", "never sit on the SVR"). Its statutory repossession warning is typed into the page, so a generated topic page would drop it.

CLASS CHECK: Three shared-layer changes, each the class fix for something this content needs. (1) Lenders round a payment to the penny; without that, a total worked as months × payment can't reproduce from the payment shown. The formula language gains pence(x), added once to FUNCTIONS in build-lessons.js and FORMULA_FUNCTIONS in content-checks.js, worked two ways (Math.round against floor(x × 100 + 0.5)), with the lesson standard's list of functions updated. (2) The statutory warning becomes a notice partial (scripts/partials/mortgage-notice.html, PAGE_PARTIALS['mortgage-notice']), named in the mortgages topic's `notices` in everyday.js, so the topic page and every module carry it from one file, as the gambling and crypto notices work. (3) test-headings.js's exception for the warning followed one hand-named page; it now follows PAGE_PARTIALS['mortgage-notice'], so every page carrying the partial is excepted and no other. test-partials.js's notice list and checks gain the new notice.

EXACT CHANGE:
1. Confirm origin/pc/everyday-mortgages is at 8b513ac, whose parent is 5c8ae4a (Q36's commit), with tree b922250b65744d844ca8d93e8d418f2b5a06d075.
2. From main (after Q39's merge; Q36 is on main by then as a squash), make q/everyday-mortgages and cherry-pick 8b513ac. It changes 25 files:
   - New: scripts/data/everyday/mortgages/01.js–05.js; scripts/partials/mortgage-notice.html; built everyday/mortgages/module-1/ to module-5/.
   - scripts/build-lessons.js: pence() in FUNCTIONS. scripts/content-checks.js: pence() in FORMULA_FUNCTIONS.
   - scripts/build-partials.js: PAGE_PARTIALS gains 'mortgage-notice' (empty; the topic's notices fill it).
   - scripts/data/everyday.js: the mortgages topic's description and notices.
   - scripts/data/tools.js: mortgage-overpayment gains lessons ['mortgages/4', 'mortgages/2']; rent-vs-buy gains ['mortgages/1', 'mortgages/3'].
   - scripts/test-headings.js (the warning's exception from PAGE_PARTIALS), scripts/test-partials.js (five notices; the warning word for word; module 1 carries it), scripts/test-lessons.js (RELIES_ON 'mortgages/01'–'05', empty).
   - .claude/rules/lesson-standard.md: pence(x) in the list of functions.
   - Rebuilt: everyday/mortgages/index.html (now generated), tools/mortgage-overpayment/, tools/rent-vs-buy/, sitemap.xml. PROJECT.md: §Compliance (the warning) and §Catalogue (the Mortgages line).
3. Run `node scripts/build.js` (Q37–Q39 change shared files the built pages may carry: commit any regenerated page in the same branch and say so), then `node scripts/build.js --check` and every test.
4. Mutations, each restored: (a) in scripts/content-checks.js make pence() truncate (Math.floor(x * 100) / 100): test-lessons.js must fail on the mortgage lessons; (b) in scripts/data/everyday.js set the mortgages topic's notices to []: test-partials.js must fail; (c) in scripts/data/everyday/mortgages/03.js change M30's formula to drop pence(): test-lessons.js must fail.
5. Check everyday/mortgages/ and module-1 to module-5 at 390px (python3 -m http.server and Playwright): no horizontal scroll.
6. Open the pull request into main; when its checks pass, squash-merge it.

DO NOT TOUCH: the compound-interest, inflation and probability topics (they keep their hand-written pages); the mortgage overpayment, rent vs buy and stamp duty tools' calculators and text (only their generated LESSON-LINKS blocks change); the other notice partials; the wording of the content files or of the warning (if a test fails on wording, STOP and report: PC fixes content).

SUCCESS CONDITION:
- `ls everyday/mortgages` lists index.html and module-1 to module-5; `grep -c 'data-series="free"' everyday/mortgages/module-*/index.html` gives 1 for each.
- `grep -c "REPOSSESSED" everyday/mortgages/index.html everyday/mortgages/module-*/index.html` gives 1 for each of the six files; `grep -rl "REPOSSESSED" --include=index.html . | grep -v "^./everyday/mortgages/\|^everyday/mortgages/"` prints nothing.
- `grep -c "1,111.05\|47% return" everyday/mortgages/index.html everyday/mortgages/module-*/index.html` gives 0 for every file.
- Module 1 shows "£1,169.18" and "71.3%"; Module 2 "£150,754.00"; Module 3 "£1,073.64" and "£35,756.40"; Module 4 "74.4"; Module 5 "£230.69" and "£2,768.28".
- `grep -c 'href="/everyday/mortgages/module-4/"' tools/mortgage-overpayment/index.html` gives at least 1.
- Build check clean; every test passes (test-headings and test-partials included); each mutation fails and is restored; no horizontal scroll at 390px.

STOP IF: the cherry-pick conflicts in anything but PROJECT.md or a generated page (a PROJECT.md conflict: keep both sides' text and say so; a generated page: take either side and rebuild); Q36 is not on main; any test fails other than under the mutations; a figure in SUCCESS CONDITION differs on the built page; the build writes a topic page for any topic other than tax, pensions and mortgages.
```

## Q41. Everyday Maths: Compound interest & debt as four free lessons (PC-built)

Branch: `q/everyday-compound`, from `main` after Q40. PC's commit: 49b53b3 on `pc/everyday-compound`, built on Q40's commit 8b513ac (tree 29799bff8680096780bbd2897aeeabb3f0426d1f).

```
TASK: Land PC's Compound interest & debt rebuild (four free lesson pages, the generated topic page and a debt-help notice partial) by cherry-picking 49b53b3 onto main after Q40.

ROOT CAUSE: everyday/compound-interest/index.html is hand-written maths with no checked working. PC's audit (15 Dec) found its credit card figures ("28 years", "£4,800 interest", "£7,800 total") rest on an unsourced "most UK cards… 2–3%" minimum, where the FCA's rule is the interest, fees and charges plus 1% of the balance (or £5, whichever is larger); that it divides a 21.9% APR by 12 and says the APR "understates the true cost" at 24.2%, which assumes the APR leaves compounding out; that its "£3,000 four ways" table uses an invented balance-transfer fee and loan rate without saying so; and that it carries advice and marketing ("never pay the minimum", "the design is deliberate", "free money"). Its StepChange line is typed into the page, so a generated topic page would drop it.

CLASS CHECK: Two shared-layer changes. (1) Where to get debt help becomes a notice partial (scripts/partials/debt-notice.html, PAGE_PARTIALS['debt-notice']), named in the topic's notices, as Q40 did for the mortgage warning; test-partials.js gains it. (2) test-lessons.js measured a lesson's <title> with its HTML entities still encoded, so "Compound interest & debt" counted "&amp;" as five characters and the builder (which measures the decoded text, as readers and search engines see it) and the test disagreed. The test now decodes entities before measuring; it affects every lesson page, not just these. The content sits on the free-series layer, checked by the shared lesson tests.

EXACT CHANGE:
1. Confirm origin/pc/everyday-compound is at 49b53b3, whose parent is 8b513ac (Q40's commit), with tree 29799bff8680096780bbd2897aeeabb3f0426d1f.
2. From main (after Q40's merge), make q/everyday-compound and cherry-pick 49b53b3. It changes 20 files:
   - New: scripts/data/everyday/compound-interest/01.js–04.js; scripts/partials/debt-notice.html; built everyday/compound-interest/module-1/ to module-4/.
   - scripts/build-partials.js: PAGE_PARTIALS gains 'debt-notice' (empty; the topic's notices fill it).
   - scripts/data/everyday.js: the compound-interest topic's description and notices.
   - scripts/data/tools.js: compound-interest gains lessons ['compound-interest/1', 'compound-interest/4']; debt-snowball ['compound-interest/2']; savings-goal ['compound-interest/1'].
   - scripts/test-lessons.js (RELIES_ON 'compound-interest/01'–'04'; the title measured with entities decoded); scripts/test-partials.js (six notices; the debt notice's link; module 2 carries it).
   - Rebuilt: everyday/compound-interest/index.html (now generated), tools/compound-interest/, tools/debt-snowball/, tools/savings-goal/, sitemap.xml. PROJECT.md: §Compliance (the debt notice) and §Catalogue (the line for this topic).
3. Run `node scripts/build.js` (commit any regenerated page in the same branch and say so), then `node scripts/build.js --check` and every test.
4. Mutations, each restored: (a) in scripts/test-lessons.js remove the entity decoding from the title check: test-lessons.js must fail on everyday/compound-interest/module-*; (b) in scripts/data/everyday.js set the compound-interest topic's notices to []: test-partials.js must fail; (c) in scripts/data/everyday/compound-interest/02.js change intToFloor's formula from 'repaidToFloor * r / one' to 'repaidToFloor * r': test-lessons.js must fail.
5. Check everyday/compound-interest/ and module-1 to module-4 at 390px: no horizontal scroll.
6. Open the pull request into main; when its checks pass, squash-merge it.

DO NOT TOUCH: the inflation and probability topics (they keep their hand-written pages); the compound interest, debt snowball and savings goal tools' calculators and text (only their generated LESSON-LINKS blocks change); the topic's name ("Compound interest & debt": the short module titles follow from it; renaming it is Jon's call); the wording of the content files or the notices (if a test fails on wording, STOP and report).

SUCCESS CONDITION:
- `ls everyday/compound-interest` lists index.html and module-1 to module-4; `grep -c 'data-series="free"' everyday/compound-interest/module-*/index.html` gives 1 for each.
- `grep -c "stepchange.org" everyday/compound-interest/index.html everyday/compound-interest/module-*/index.html` gives 1 for each of the five files.
- `grep -c "24.2%\|7,800" everyday/compound-interest/index.html everyday/compound-interest/module-*/index.html` gives 0 for every file.
- Module 1 shows "£1,628.89" and "£128.89"; Module 2 shows "£78.00", "178.3" and "£4,000.00"; Module 3 shows "19.6%" and "1.664%"; Module 4 shows "11.90".
- Build check clean; every test passes; each mutation fails and is restored; no horizontal scroll at 390px.

STOP IF: the cherry-pick conflicts in anything but PROJECT.md or a generated page (PROJECT.md: keep both sides' text and say so; a generated page: take either side and rebuild); Q40 is not on main; the entity-decoding change makes any other lesson page fail or pass differently from before (report which); any test fails other than under the mutations; a figure in SUCCESS CONDITION differs on the built page.
```

## Q42. Everyday Maths: Inflation & real returns as three free lessons (PC-built)

Branch: `q/everyday-inflation`, from `main` after Q41. PC's commit: 6cd2559 on `pc/everyday-inflation`, built on Q41's commit 49b53b3 (tree 9e7f57d9c349442080fa6af8ceb752daed928ab1).

```
TASK: Land PC's Inflation & real returns rebuild (three free lesson pages and the generated topic page) by cherry-picking 6cd2559 onto main after Q41.

ROOT CAUSE: everyday/inflation/index.html is hand-written maths with no checked working. PC's audit (15 Dec) found its "−7.5%" real return (savings 1.5%, inflation 9%) is the subtraction shortcut, not the exact −6.9%; its long-run example works at 1% just after deriving 0.97%; its January 2021–2026 price path has no source and doesn't reproduce; it shows "CPI January 2026: 3.0%", a figure that goes stale; and it gives advice ("What to do", "treading water and building wealth") and claims about manufacturers' intent ("the psychological trick").

CLASS CHECK: Local to this topic's content. It sits on the free-series layer and the shared lesson tests; no shared code changes. The CPI index values are the ONS figures the pay-rise article already uses (September 2021 112.4, September 2025 139.3), and the 11.1% peak is from the ONS October 2022 bulletin; each is named in the content file's header.

EXACT CHANGE:
1. Confirm origin/pc/everyday-inflation is at 6cd2559, whose parent is 49b53b3 (Q41's commit), with tree 9e7f57d9c349442080fa6af8ceb752daed928ab1.
2. From main (after Q41's merge), make q/everyday-inflation and cherry-pick 6cd2559. It changes: new scripts/data/everyday/inflation/01.js–03.js and built everyday/inflation/module-1/ to module-3/; scripts/data/everyday.js (the inflation topic's description); scripts/data/tools.js (savings-goal's lessons become ['compound-interest/1', 'inflation/2']); scripts/test-lessons.js (RELIES_ON 'inflation/01'–'03'); rebuilt everyday/inflation/index.html (now generated), tools/savings-goal/, sitemap.xml; PROJECT.md §Catalogue.
3. Run `node scripts/build.js` (commit any regenerated page and say so), then `node scripts/build.js --check` and every test.
4. Mutations, each restored: (a) in scripts/data/everyday/inflation/02.js change real's formula from 'ratio - whole' to 'nom - inf': test-lessons.js must fail; (b) in 01.js change the input cpi25 from 139.3 to 139.4 without rebuilding: `node scripts/build.js --check` must fail; (c) in 03.js remove `sign: 'positive'` from cRise: test-lessons.js must fail.
5. Check everyday/inflation/ and module-1 to module-3 at 390px: no horizontal scroll.
6. Open the pull request into main; when its checks pass, squash-merge it.

DO NOT TOUCH: the probability topic (it keeps its hand-written page); the savings goal tool's calculator and text (only its generated LESSON-LINKS block changes); the pay-rise article; the wording of the content files (if a test fails on wording, STOP and report).

SUCCESS CONDITION:
- `ls everyday/inflation` lists index.html and module-1 to module-3; `grep -c 'data-series="free"' everyday/inflation/module-*/index.html` gives 1 for each.
- `grep -c "January 2026" everyday/inflation/index.html everyday/inflation/module-*/index.html` gives 0 for every file. ("7.5%" is not checked: Module 2's trap question shows −7.5% on purpose, as the shortcut's wrong answer, beside the exact 6.9%. Amended by PC, 15 Dec, after CC's run paused here.)
- Module 2 shows "6.9%" (the exact real return at 1.5% and 9%).
- Module 1 shows "£134.39", "£74.41" and "23.9%"; Module 2 shows "0.97%", "£9,311.93" and "£688.07"; Module 3 shows "15.4%" and "11.1%".
- Build check clean; every test passes; each mutation fails and is restored; no horizontal scroll at 390px.

STOP IF: the cherry-pick conflicts in anything but PROJECT.md or a generated page (PROJECT.md: keep both sides' text and say so; a generated page: take either side and rebuild); Q41 is not on main; any test fails other than under the mutations; a figure in SUCCESS CONDITION differs on the built page.
```

## Q43. Everyday Maths: Everyday probability as four free lessons (PC-built)

Branch: `q/everyday-probability`, from `main` after Q42. PC's commit: 0923b5c on `pc/everyday-probability`, built on Q42's commit 6cd2559 (tree 11bc82e0e270c621bce7646dde763db5ce08fffd).

```
TASK: Land PC's Everyday probability rebuild (four free lesson pages and the generated topic page) by cherry-picking 0923b5c onto main after Q42, so that every Everyday Maths topic is on the lesson standard.

ROOT CAUSE: everyday/probability/index.html is the last hand-written Everyday Maths page, with no checked working. Its figures are right (9.0%, 2/3, 23 people, 50.7%), but it states "99% accurate" without saying it means 99% right both for people with the condition and without it; it says "Always switch" without the host's rules the answer depends on; and it makes unsourced claims ("your brain is wired to get probability wrong", "almost everyone, including many doctors").

CLASS CHECK: Local to this topic's content, on the free-series layer and the shared lesson tests; no shared code changes. One figure is typed as an input, the exact 50.7% birthday chance (a product of 23 fractions the formula language can't write), with the content file's header saying how it was worked; the module's own working uses the pairs approximation and says so.

EXACT CHANGE:
1. Confirm origin/pc/everyday-probability is at 0923b5c, whose parent is 6cd2559 (Q42's commit), with tree 11bc82e0e270c621bce7646dde763db5ce08fffd.
2. From main (after Q42's merge), make q/everyday-probability and cherry-pick 0923b5c. It changes: new scripts/data/everyday/probability/01.js–04.js and built everyday/probability/module-1/ to module-4/; scripts/data/everyday.js (the probability topic's description); scripts/test-lessons.js (RELIES_ON 'probability/01'–'04'); rebuilt everyday/probability/index.html (now generated) and sitemap.xml; PROJECT.md §Catalogue (and Jon's 15 Dec decision to keep the repossession warning).
3. Run `node scripts/build.js` (commit any regenerated page and say so), then `node scripts/build.js --check` and every test.
4. Mutations, each restored: (a) in 01.js change post's formula from 'truePos / allPos' to 'truePos / ill': test-lessons.js must fail; (b) in 02.js change post2's formula to 'top2 / top2': test-lessons.js must fail; (c) move 04.js out of the folder: `node scripts/build.js` must fail (all modules or none).
5. Check everyday/probability/ and module-1 to module-4 at 390px: no horizontal scroll.
6. Open the pull request into main; when its checks pass, squash-merge it.

DO NOT TOUCH: every other Everyday Maths topic; the everyday/ hub page; the wording of the content files (if a test fails on wording, STOP and report).

SUCCESS CONDITION:
- `ls everyday/probability` lists index.html and module-1 to module-4; `grep -c 'data-series="free"' everyday/probability/module-*/index.html` gives 1 for each.
- No Everyday Maths topic page is hand-written: `ls scripts/data/everyday` lists compound-interest, inflation, mortgages, pensions, probability and tax.
- Module 1 shows "9.0%", "1,098" and "96.1%"; Module 2 "9.02%" and "90.75%"; Module 3 "66.7%"; Module 4 "253", "50.7%" and "5.9%".
- `grep -c "Always switch\|wired to get" everyday/probability/index.html everyday/probability/module-*/index.html` gives 0 for every file.
- Build check clean; every test passes; each mutation fails and is restored; no horizontal scroll at 390px.

STOP IF: the cherry-pick conflicts in anything but PROJECT.md or a generated page (PROJECT.md: keep both sides' text and say so; a generated page: take either side and rebuild); Q42 is not on main; any test fails other than under the mutations; a figure in SUCCESS CONDITION differs on the built page.
```

## Q44. The Everyday Maths hub's cards and copy, generated from everyday.js (CC implements)

Branch: `q/everyday-hub`, from `main` after Q43.

```
TASK: Make everyday/index.html's topic cards, counts and tax-year line come from scripts/data/everyday.js and assets/tax-rates.js through a generator, and replace its hand-written marketing copy with plain copy, so the hub matches the rebuilt topics and cannot drift from them.

ROOT CAUSE: everyday/index.html is hand-written. After Q31–Q43 rebuilt all six topics, it contradicts them: its cards quote figures the rebuild found wrong ("£7,800+ Cost of £3k on minimums", "£133k Interest on £200k/25yr"); every card promises "Interactive calculators" the new modules don't have; it types tax figures (£12,570) that tax-rates.js owns; its disclaimer says "the 2025/26 tax year" on a 2026/27 site; and its copy is marketing ("The numbers they should have taught you in school", "£0 Always free", "0 Sign-ups needed", "100% Maths", "why Einstein may or may not have called compound interest the eighth wonder of the world"). Each topic's title, description and module count already live in scripts/data/everyday.js, which the topic pages are built from.

CLASS CHECK: Yes. The same data is typed twice (in everyday.js and on the hub), which is the drift the course cards (build-course-cards.js, from pricing.js) and tool cards (build-tool-cards.js, from tools.js) were built to end. The fix is a generator that writes the hub's cards from everyday.js, as those two do, and a test, not hand edits to the six cards.

EXACT CHANGE:
1. New scripts/build-everyday-hub.js (with --check), registered in scripts/build.js straight after build-everyday.js. Between new markers <!-- EVERYDAY-CARDS:START generated from scripts/data/everyday.js by scripts/build-everyday-hub.js; do not edit by hand --> and <!-- EVERYDAY-CARDS:END --> inside <div class="courses-grid">, it writes one card per topic in everyday.js order, using the existing card markup's classes: <a href="/everyday/<slug>/" class="course-card"> with card-eyebrow "<modules> modules · free", card-title the topic's title, card-description its description, escaped. No card-stats and no card-tags blocks.
   Between <!-- EVERYDAY-TAXYEAR:START … --> and <!-- EVERYDAY-TAXYEAR:END --> markers in the disclaimer, it writes the tax year from assets/tax-rates.js (the same year {tax year} gives in lessons; read it through scripts/tax-figures.js).
2. everyday/index.html, by hand once (copy below is PC's, for Jon's review in jon-checks Q44):
   - <h1>: "Everyday Maths". The paragraph under it: "Free lessons on the maths of everyday money and chance: income tax, pensions, mortgages, debt, inflation and probability, every figure worked."
   - Remove the whole <div class="stats-bar"> block and its CSS rules if nothing else uses them.
   - Replace the six hand-written cards with the EVERYDAY-CARDS marker pair (the generator fills it).
   - Disclaimer: "These lessons teach mathematics; they are not financial advice. Tax figures are for the <EVERYDAY-TAXYEAR markers> tax year, from GOV.UK." followed by the existing MoneyHelper line. Keep the gov.uk link on "GOV.UK".
   - <title>: "Everyday Maths: free lessons | MathsWins". Meta and og:description: "Free lessons on UK income tax, pensions, mortgages, debt, inflation and probability: the maths behind everyday money decisions, every figure worked." JSON-LD description: the same sentence.
   - The Academy cross-link block stays as it is.
3. New scripts/test-everyday-hub.js: the hub's cards are the generator's output, one per topic in everyday.js, each linking to its topic page and showing its module count; no card carries "Interactive" or a card-stats block; the tax-year span equals tax-rates.js's year; and a change to a topic's description in everyday.js, without rebuilding, fails `node scripts/build.js --check`.
4. .claude/rules/directory-structure.md: the two new scripts. PROJECT.md: the build-step row, and the Everyday Maths catalogue line saying the hub is generated.
5. Run node scripts/build.js, the build check and every test. Check /everyday/ at 390px: no horizontal scroll.
6. Mutations, each restored: (a) hand-edit one generated card's description: --check must fail; (b) add a seventh topic to everyday.js with no content files: the hub test must still pass with seven cards (the hub lists declared topics) or, if build-everyday.js refuses a topic without content, the build must fail first; report which; (c) change tax-rates.js's year label without rebuilding: --check must fail.

DO NOT TOUCH: scripts/data/everyday.js's content (titles, descriptions, counts); the topic pages and lessons; build-everyday.js; the Academy cross-link; the site footer, partials and analytics; the hub's CSS beyond removing rules that only the stats bar used.

SUCCESS CONDITION:
- `grep -c "course-card" everyday/index.html` equals the number of topics in everyday.js (6).
- `grep -c "Interactive\|7,800\|133k\|12,570\|2025/26\|should have taught\|Einstein\|Sign-ups" everyday/index.html` gives 0.
- The disclaimer shows "2026/27" (tax-rates.js's year).
- test-everyday-hub.js passes; build check clean; every test passes; each mutation behaves as stated; no horizontal scroll at 390px.

STOP IF: the hub's card markup is shared with another page that a change would affect; everyday.js holds a topic whose description is over 300 characters or contains HTML (report; don't trim); any test other than the new one fails; the tax year can't be read through tax-figures.js without changing it.
```

## Q45. Income tax, NI and student loan sums in the tax tools come from tax-rates.js's shared functions (CC implements)

Branch: `q/tax-tools-shared`, from `main` after Q44.

```
TASK: Make the seven personal-tax tools (take-home-pay, salary-sacrifice, student-loan, child-benefit, side-hustle-tax, self-employment-tax, invoice-tax-reserve) work out income tax, National Insurance, the personal allowance taper, student loan repayments and the Child Benefit charge only through shared, tested functions in assets/tax-rates.js, with no tax arithmetic of their own.

ROOT CAUSE: assets/tax-rates.js already has shared, tested functions (T.personalAllowance, T.incomeTaxOn with a Scottish flag, T.employeeNIOn, T.class4NI), but each tool also carries its own: take-home-pay has calculateTax, calculateNI, calculateStudentLoan and getMarginalRate; salary-sacrifice calcTax, calcNI, calcLoan; side-hustle-tax calculateIncomeTax and calculateSideHustleTax; self-employment-tax calcIncomeTaxRUK and calcIncomeTaxScotland; invoice-tax-reserve getMarginalRates and getBandIndex; child-benefit calcClawbackPct and getTaxRate; student-loan its repayment sum inside calculate. Seven copies of the same rules can disagree with each other and with the lessons, and none is tested: the tool tests cover only the three betting tools.

CLASS CHECK: Yes. The same arithmetic is in seven components, and the shared layer exists but isn't used for all of it. The fix is in tax-rates.js: add the shared functions that are missing (T.studentLoanRepayment(income, planKey), T.childBenefitCharge(adjustedNetIncome, benefit), T.marginalRate(income, opts) if a tool needs one), test them in scripts/test-tax-rates.js against independent figures, and make every tool call them. Tool-by-tool patches are the wrong answer.

EXACT CHANGE:
1. Before changing anything, write scripts/tax-tools-baseline.js (kept in the repo, not published): load each of the seven tool pages' scripts in Node with a stand-in page (as scripts/tool-harness.js does for lesson tools), and record each tool's outputs over a fixed grid: incomes £0, £10,000, £12,570, £25,000, £30,000, £50,270, £55,000, £60,000, £80,000, £100,000, £110,000, £125,140, £150,000, England and Scotland where the tool offers both, each student loan plan where it applies. Save the table as docs/audits/tax-tools-baseline.json.
2. assets/tax-rates.js: add T.studentLoanRepayment and T.childBenefitCharge (and T.marginalRate only if a tool needs one), each a few lines over the figures already in the table. scripts/test-tax-rates.js: test them and the existing functions against figures worked independently: £55,000 in England gives income tax £9,432.00 and employee NI £3,110.60 (UK tax maths, Module 1); Plan 2 at £35,000 repays (35,000 − 29,385) × 9% = £505.35; adjusted net income £70,000 with £2,337.40 of Child Benefit takes back half of it, £1,168.70 (Module 2's figures; check against that content file); the £100,000–£125,140 taper gives 60% on income tax alone.
3. Change each of the seven tools to call the shared functions and delete its own copies. A tool keeps only reading inputs, choosing which shared function to call, and showing results.
4. Re-run the baseline grid and compare. Write docs/audits/tax-tools-after.md: every grid point where a tool's figure changed by more than £0.01, with both figures and which matches the independent figures in step 2.
5. New scripts/test-tax-tools.js: no tool page under tools/ defines a function named like an income tax, NI, student loan or Child Benefit sum (calculateTax, calcTax, calculateNI, calcNI, calculateIncomeTax, calcIncomeTax*, calculateStudentLoan, calcLoan, calcStudentLoan, getMarginalRate*, calcClawbackPct, getTaxRate, englandTax, scotlandTax); and each of the seven gives the step 2 figures at £55,000 and £110,000 through the stand-in page.
6. Run node scripts/build.js, the build check and every test. Check take-home-pay and self-employment-tax at 390px.
7. Mutations, each restored: (a) change T.employeeNIOn's main rate use to the upper rate: test-tax-rates.js and test-tax-tools.js must fail; (b) put a function calcTax back into salary-sacrifice: test-tax-tools.js must fail; (c) change T.studentLoanRepayment to use the threshold of the wrong plan: test-tax-rates.js must fail.

DO NOT TOUCH: dividend-vs-salary, ir35-calculator, stamp-duty, rent-vs-buy, vat-threshold, mileage-expenses (later contracts); the tools' text, layout and explanations (only their scripts' arithmetic changes); the figures in tax-rates.js (functions are added; no figure changes); the lesson and article content.

SUCCESS CONDITION:
- test-tax-tools.js and test-tax-rates.js pass, with the step 2 figures; build check clean; every test passes; each mutation fails and is restored.
- docs/audits/tax-tools-after.md lists every changed grid point (or says none changed), and the report gives the count per tool.
- No horizontal scroll at 390px on the two pages checked.

STOP IF: any tool's figure changes by more than £1 at any grid point and the shared function's figure does not match the independent figures in step 2 (the shared function would be wrong: report it, change nothing in tax-rates.js's sums); a tool's page script can't run in the stand-in page without changing its markup (report which); a tool works something out that no shared function covers and step 2 doesn't name (report it rather than invent a function).
```

**Q45 amendments (PC, 15 Dec, at CC's request mid-run; Jon relays):**
1. The name check in scripts/test-tax-tools.js keeps dividend-vs-salary and ir35-calculator on a list that may only shrink (each with the reason "moved in Q46"); the test fails if a listed tool no longer has a banned name. Q46 empties the list.
2. child-benefit's "tax saving" must not multiply the sacrifice by one marginal rate: a sacrifice can span bands. Work it as the income tax (and, where the tool shows it, the Child Benefit charge) at the income before, less the same at the income after, both through the shared functions. Check: at £100,000 with a sacrifice that brings adjusted net income to £60,000, the income tax saving is £27,432.00 − £11,432.00 = £16,000.00. Add that case to test-tax-tools.js. Any other of the seven tools that multiplies an amount by a single marginal rate to get a saving gets the same change; list them in the report.

## Q46. Company and property tax tools on the shared functions (CC implements)

Branch: `q/tax-tools-shared-2`, from `main` after Q45.

```
TASK: Make dividend-vs-salary, ir35-calculator, stamp-duty and rent-vs-buy work out income tax, NI, dividend tax, corporation tax and stamp duty only through assets/tax-rates.js's shared functions, as Q45 did for the personal-tax tools.

ROOT CAUSE: dividend-vs-salary carries getPersonalAllowance, calculateIncomeTax, calculateIncomeTaxOnAmount, calculateEmployeeNI, calculateEmployerNI, calculateCorpTax, calculateDividendTax and calculateStudentLoan; ir35-calculator englandTax, scotlandTax, getPersonalAllowance, calcStudentLoan, calcEmployeeNI, calcEmployerNI, calcCorpTax, calcCorpTaxPrecise and calcDividendTax; stamp-duty calcBands and totalTax; rent-vs-buy calcStampDuty. tax-rates.js already has T.personalAllowance, T.incomeTaxOn, T.employeeNIOn, T.employerNICost, T.corporationTaxOn, T.dividendTax and T.propertyTaxOn, and Q45 adds T.studentLoanRepayment.

CLASS CHECK: Yes: the same sums in four components, with the shared layer in place. Same fix as Q45: the tools call tax-rates.js; any missing shared function is added there and tested.

EXACT CHANGE:
1. Baseline first, as Q45 step 1, into docs/audits/tax-tools-2-baseline.json: dividend-vs-salary and ir35-calculator at company profits £30,000, £50,000, £100,000, £150,000, £250,000 and day rates £300, £500, £750 on 220 days; stamp-duty and rent-vs-buy at prices £125,000, £250,000, £300,000, £500,000, £925,000, £1,500,000, for each buyer type and nation the tool offers.
2. Change the four tools to call the shared functions and delete their own copies. Extend scripts/test-tax-tools.js's list of banned function names with the ones in ROOT CAUSE, and its figure checks with: corporation tax on £50,000 profit against T.corporationTaxOn worked by hand from the table's rates and marginal relief; stamp duty for a £300,000 home mover in England worked by hand from the table's bands.
3. Write docs/audits/tax-tools-2-after.md as Q45 step 4.
4. Run node scripts/build.js, the build check and every test; check dividend-vs-salary and stamp-duty at 390px.
5. Mutations, each restored: (a) put calcCorpTax back into ir35-calculator: test-tax-tools.js must fail; (b) change T.propertyTaxOn's first band rate: test-tax-rates.js or test-tax-tools.js must fail.

DO NOT TOUCH: the Q45 tools; vat-threshold and mileage-expenses; the tools' text and layout; the figures in tax-rates.js.

SUCCESS CONDITION: test-tax-tools.js covers all eleven tax tools and passes; the audit file lists every changed grid point or says none; build check clean; every test passes; each mutation fails and is restored; no horizontal scroll at 390px on the two pages.

STOP IF: as Q45's STOP IF; also if a tool's IR35 or dividend logic depends on a rule (such as the dividend allowance's interaction with the personal allowance) that T.dividendTax handles differently: report both figures at the grid point and stop.
```

## Q47. The poker odds and crypto tools on their course engines (CC implements)

Branch: `q/tools-on-engines`, from `main` after Q46.

```
TASK: Make the poker-odds tool use /assets/poker-engine.js for hand ranking and equity, and the crypto-liquidation and impermanent-loss tools use /assets/crypto-engine.js's liquidationPrice and impermanentLoss, deleting each tool's own copies.

ROOT CAUSE: poker-odds carries its own handRank, bestHand, combinations and compareRanks, beside the poker engine that test-poker-engine.js checks against independent counts; crypto-liquidation carries its own pLiq and impermanent-loss its own ilCalc, beside crypto-engine.js's tested liquidationPrice and impermanentLoss. Two copies of the same arithmetic, one tested and one not.

CLASS CHECK: Yes: the course engines are shared, tested layers, and the free tools duplicate them. The fix is the tools calling the engines, as the free-bet, overround and accumulator tools already do. If an engine lacks something a tool shows, the engine gains it, with a test.

EXACT CHANGE:
1. Baseline each tool's outputs before the change (poker-odds: 20 fixed hands and boards, including a royal flush, a wheel straight, a split pot and two-pair kicker cases; crypto-liquidation: long and short at 2×, 5×, 10×, 25× and 100×; impermanent-loss: price ratios 0.25, 0.5, 0.8, 1, 1.25, 2, 4, 10), into docs/audits/engine-tools-baseline.json.
2. Load the engine scripts on each tool page (tool-numbers.js first where the engine needs it), replace the tool's own functions with engine calls, and delete them.
3. A new scripts/test-engine-tools.js: the three pages define none of the deleted functions' names; and through a stand-in page each gives the engine's figures at the baseline points. Where a baseline figure differed from the engine's, list it in docs/audits/engine-tools-after.md with which is right by the engine test's independent checks.
4. Run node scripts/build.js, the build check and every test; check the three pages at 390px.
5. Mutations, each restored: (a) put handRank back into poker-odds: the new test must fail; (b) make crypto-liquidation compute its own price again: the new test must fail.

DO NOT TOUCH: the engines' existing functions and tests (add only); the tools' text and layout; the lesson tools.

SUCCESS CONDITION: the new test passes; the audit lists differences or says none; build check clean; every test passes; each mutation fails and is restored; no horizontal scroll at 390px.

STOP IF: a tool shows a figure the engine can't give without a new function that would need more than a few lines (report it); the poker engine's equity for a baseline hand differs from the tool's and from an independent count (report all three); a tool's page needs a markup change to load the engines.
```

## Q48. One tested money engine for the savings, debt and mortgage tools (CC implements)

Branch: `q/money-engine`, from `main` after Q47.

```
TASK: Move the compound growth, loan repayment and payoff arithmetic of compound-interest, mortgage-overpayment, savings-goal, debt-snowball, pension-gap, habit-cost and rent-vs-buy's mortgage payment into one new engine, /assets/money-engine.js, tested by scripts/test-money-engine.js, and make the seven tools call it.

ROOT CAUSE: Each of these tools does the same few sums its own way, untested: savings-goal has futureValue, requiredPMT and monthsToGoal; debt-snowball calculatePayoff and payoffDate; pension-gap calculatePension and findRequiredPct; rent-vs-buy monthlyPayment; habit-cost calculateHabitCost; compound-interest and mortgage-overpayment do theirs inside calculate. The Everyday Maths lessons now teach these sums with checked working (Compound interest Modules 1–2, Mortgage maths Modules 1–4, Pension maths Module 2), so a tool that differs would contradict the lesson beside it.

CLASS CHECK: Yes: the same arithmetic in seven components, with no shared layer. The fix is the engine every course already has: one shared file of pure functions, a test against independent figures, and tools that only read inputs and show results (as the betting tools do with betting-engine.js).

EXACT CHANGE:
1. Baseline each tool's outputs over a fixed grid before changing it (amounts £1,000 to £300,000, rates 0% to 25%, terms 1 to 40 years, overpayments £0 to £500, debts of 1 to 4 balances), into docs/audits/money-tools-baseline.json.
2. New /assets/money-engine.js, pure functions on numbers: growth(amount, rate, periods), futureValue(lump, payment, ratePerPeriod, periods), payment(loan, ratePerPeriod, periods) (rounded to the penny with nearest() from tool-numbers.js, as a lender rounds), monthsToClear(balance, ratePerPeriod, payment), balanceAfter(loan, ratePerPeriod, payment, k), requiredPayment(target, lump, ratePerPeriod, periods), payoffSchedule(debts, extra, order) for snowball and avalanche, and anything else a tool needs that is the same kind of sum. It loads after tool-numbers.js.
3. New scripts/test-money-engine.js: each function against independent figures: £200,000 at 5% over 25 years gives £1,169.18 a month and £150,754.00 interest (Mortgage maths Modules 1–2); £1,000 at 5% for 10 years gives £1,628.89 (Compound interest Module 1); a £3,000 balance at 1.6% a month paid £100 a month clears in 41.2 months (Module 2, to one place); £2,400 a year at 5% for 40 years gives £289,919 (Pension maths Module 2); a month-by-month loop for every closed form at a spread of inputs; payoffSchedule against a hand-worked two-debt case.
4. Change the seven tools to load tool-numbers.js and money-engine.js and call it; delete their own copies. A new scripts/test-money-tools.js: none of the seven defines the deleted functions' names, and each gives the engine's figures at five grid points through a stand-in page.
5. docs/audits/money-tools-after.md: every grid point where a tool's figure changed by more than £0.01, with both figures and which the engine test backs.
6. Run node scripts/build.js, the build check and every test; check savings-goal and debt-snowball at 390px.
7. Mutations, each restored: (a) make payment() skip the penny rounding: test-money-engine.js must fail; (b) put futureValue back into savings-goal: test-money-tools.js must fail; (c) make payoffSchedule ignore the order: test-money-engine.js must fail.
8. directory-structure.md and tools-list.md: the engine, its test and the tools that use it. PROJECT.md: the catalogue's tools line.

DO NOT TOUCH: the tax tools (Q45–Q46); the lesson tools and engines; the tools' text, layout and charts (charts read the engine's numbers, drawn as now); rent-vs-buy's stamp duty (Q46).

SUCCESS CONDITION: test-money-engine.js passes with the step 3 figures; test-money-tools.js passes for all seven; the audit lists differences or says none; build check clean; every test passes; each mutation fails and is restored; no horizontal scroll at 390px on the two pages.

STOP IF: a tool's figure changes by more than £1 at a grid point and the engine's figure doesn't match the independent figures or the month-by-month loop (report it); a tool models something the step 2 functions can't express in a few lines (report it); a tool's charts need restructuring to read the engine.
```

## Q49. The remaining tools' rule figures from tax-rates.js, with their arithmetic tested (CC implements)

Branch: `q/rule-tools`, from `main` after Q48.

```
TASK: Make childcare-costs, vat-threshold, mileage-expenses, emergency-fund and life-insurance take every government figure from assets/tax-rates.js, and test each tool's arithmetic through a stand-in page, so that every tool on the site is tested.

ROOT CAUSE: After Q45–Q48, these five are the only tools with no test. vat-threshold and mileage-expenses already load tax-rates.js (its vat and mileage figures); childcare-costs types its scheme figures (free hours, Tax-Free Childcare's top-up and cap) in the page; emergency-fund and life-insurance are plain arithmetic on the visitor's figures, with no government figures.

CLASS CHECK: Partly. The typed childcare figures are the class tax-rates.js exists for: figures from GOV.UK that change, kept in one sourced, dated table and scanned for by test-tax-rates.js. The missing tests are the class Q45–Q48 close for the other tools: one stand-in-page test per tool. emergency-fund and life-insurance's own arithmetic is local (sums of the visitor's inputs); it stays in the page, tested.

EXACT CHANGE:
1. assets/tax-rates.js: a childcare section with the figures childcare-costs types (free hours per week and weeks a year by age band, Tax-Free Childcare's top-up rate, yearly cap and disabled-child cap, the income limits), each with the GOV.UK page the tool already links as its source and "Checked <date>"; childcare-costs reads them and types none. Add their retired or current values to test-tax-rates.js's list of literals a page may not type, as for the other figures.
2. A new scripts/test-rule-tools.js: each of the five tools, through a stand-in page, gives hand-worked results at three inputs each (for example: 12,000 business miles by car is 10,000 × the first rate + 2,000 × the second, read from the table; a VAT turnover of the registration threshold plus £1 in the rolling 12 months crosses it; a Tax-Free Childcare payment of £8,000 gets the yearly cap); and none types a figure the table holds.
3. Run node scripts/build.js, the build check and every test; check childcare-costs at 390px.
4. Mutations, each restored: (a) type a free-hours figure back into childcare-costs: test-tax-rates.js or test-rule-tools.js must fail; (b) change the mileage tool to use the first rate for all miles: test-rule-tools.js must fail.
5. tools-list.md: every tool is tested, and how. PROJECT.md: the tools line, and close any open item this completes. Also reword Open Item 15 to: "To do, accepted for now (Jon, 15 Dec 2026): a tool's long working lines wrap on a narrow phone; maths-box.css's pre-wrap keeps the page from scrolling sideways. A fix would break long lines at operators and teach the tool tests to read working across lines; the attempt is recorded in docs/queue.md, Q38."

DO NOT TOUCH: the tools moved in Q45–Q48; the tools' text and layout beyond the figures they read; the figures' values (move them; if one looks out of date, report it rather than change it).

SUCCESS CONDITION: test-rule-tools.js passes; `grep` finds no childcare scheme figure typed in tools/childcare-costs/index.html outside data-tax spans; every tool page under tools/ is named in at least one test file (`for d in tools/*/; do s=$(basename $d); grep -q "tools/$s/\|'$s'" scripts/test-*.js || echo "untested $s"; done` prints nothing); build check clean; every test passes; each mutation fails and is restored.

STOP IF: a childcare figure in the page doesn't match the GOV.UK page it links (report both; change neither); a tool's arithmetic gives a different answer from the hand-worked one in step 2 (report it; don't change the tool's logic beyond reading the table).
```

## Q50. Free tools' percentages through percent(), and Q47's three leftovers (CC implements)

Branch: `q/tool-percentages`, from `main` after Q49.

```
TASK: Make every free tool page show percentages through percent() from /assets/tool-numbers.js, extend the shared check that refuses hand-made percentages to tool pages, and fix the three faults Q47's report found in poker-odds and crypto-liquidation.

ROOT CAUSE: scripts/test-tool-numbers.js refuses percentages made by hand (toFixed on a value × 100, then '%') only in /assets/*-tools.js, so the free tool pages were never checked. On main at 4fd3e74, eleven of them do it (compound-interest 1, impermanent-loss 1, invoice-tax-reserve 1, ir35-calculator 1, mortgage-overpayment 2, pension-gap 1, poker-odds 3, rent-vs-buy 1, salary-sacrifice 3, stamp-duty 1, take-home-pay 5, by `grep -c "\* *100).toFixed\|\*100).toFixed\|toFixed([0-9]) *+ *'%'\|toFixed([0-9])+'%'"`), so a small chance can show as "0.0%" (crypto-liquidation's 30-day chance at 2× long, 0.037%, does). Q47 also found that poker-odds shows "Maximum you should call $Infinity" at 100% equity (line 491 divides by 100 − equity) and shows its amounts in dollars on a pounds site; and crypto-liquidation works its funding cost inline (line 200: position × funding ÷ 100 × 3) beside crypto-engine.js's tested funding().

CLASS CHECK: Yes. The missing safety is in shared infrastructure: the one check that guards percentages covers lesson tools and not tool pages, and the same hand-made percentage appears in eleven pages. The fix extends the check in test-tool-numbers.js to the inline scripts of tools/*/index.html and moves every page onto percent(). The three leftovers are local to two pages, but the funding sum is the same class as Q47 (a tool duplicating an engine) and is fixed by calling the engine.

EXACT CHANGE:
1. scripts/test-tool-numbers.js: the hand-made-percentage check also scans the inline <script> blocks of every tools/*/index.html (not the analytics or cookie partials), with a self-test on a stand-in page.
2. Every tool page it flags loads /assets/tool-numbers.js (before its own script) and shows each percentage with percent() or signedPercent(), at the places it shows now; a chance that can be exactly 0 or 1 passes { uncertain: true } as lesson-standard.md §Tool says. Bar widths in CSS (style="width:…%") are layout, not shown figures: leave them, and the check must not flag them.
3. poker-odds: the break-even call is shown only when equity is below 100%; at 100% the row reads "Any bet: you cannot lose this hand". Amounts are shown in pounds (£), as the poker lessons use. The label "Maximum you should call" becomes "Break-even call" (the arithmetic, not advice), and its explanation line says what the figure means in the same terms.
4. crypto-liquidation: the funding cost comes from crypto-engine.js's funding(position, rate, perDay, days) with three payments a day, as the page states; delete the inline sum. Add the page to scripts/test-engine-tools.js's banned-inline check for this sum.
5. Run node scripts/build.js, the build check and every test; check take-home-pay, poker-odds and crypto-liquidation at 390px.
6. Mutations, each restored: (a) put one `(x * 100).toFixed(1) + '%'` back into take-home-pay: test-tool-numbers.js must fail; (b) set poker-odds' equity to 100% in the stand-in page: no "Infinity" in its output (test-engine-tools.js gains this case); (c) put the inline funding sum back: test-engine-tools.js must fail.

DO NOT TOUCH: the tools' arithmetic beyond what each step names; their text beyond the three poker-odds labels; the lesson tools; tool-numbers.js itself (use it; if percent() lacks something a page needs, STOP and report).

SUCCESS CONDITION:
- `grep -c "\* *100).toFixed\|\*100).toFixed\|toFixed([0-9]) *+ *'%'\|toFixed([0-9])+'%'" tools/*/index.html` gives 0 for every page.
- crypto-liquidation at 2× long shows its 30-day chance as "less than 0.1%", not "0.0%" (in the stand-in page).
- poker-odds shows no "$" before an amount and no "Infinity" at any grid point of scripts/engine-tools-baseline.js.
- Build check clean; every test passes; each mutation fails as stated and is restored; no horizontal scroll at 390px on the three pages.

STOP IF: a page shows a percentage in a way percent() can't produce without a change to tool-numbers.js; a page's figures (other than the format of percentages, the three poker-odds labels and the currency sign) change at any baseline grid point; the extended check flags something that is not a shown percentage and can't be told apart without a list of exceptions longer than three.
```

## Q51. Salary sacrifice and invoice reserve worked as before-and-after differences; salary-sacrifice copy corrected (CC implements) — run next

Branch: `q/sacrifice-difference`, from `main` after whichever contract is running when this is taken (it touches only the two pages and test-tax-tools.js).

```
TASK: Make salary-sacrifice's "costs you" figures and invoice-tax-reserve's reserve come from the tax (and NI) at the income before, less the same at the income after, through the shared functions, and correct salary-sacrifice's stale and advisory copy.

ROOT CAUSE: Q45 put both pages on MW_TAX.marginalRate(), the rate of the next pound up. A sacrifice goes down from the salary and an invoice goes up across bands, so one rate is wrong at band edges and across them. Q45's audit shows the result on main: at exactly £12,570 the page now says every £1 sacrificed costs £0.72, though the pound below pays no tax or NI (it costs £1.00, as the old page said); at exactly £100,000 it says 62%, though the pound below pays 40% + 2% (the old 42% was right there). This is the error PC ruled on for child-benefit (Q45 amendment 2) in another form. invoice-tax-reserve's reserve is the invoice × the marginal rate at the year's income, wrong whenever the invoice crosses a band. salary-sacrifice's FAQ (and its FAQPage JSON-LD) also says basic-rate NI is 12% (8% since April 2024, as tax-rates.js holds), calls the saving an "instant return", answers "Usually yes" to whether sacrifice is better (advice), and shows its taper message from exactly £100,000.

CLASS CHECK: Yes: the same shape (an amount × one marginal rate standing for the change in tax over that amount) in three components (child-benefit, fixed in Q45; salary-sacrifice; invoice-tax-reserve). The fix is one shared function in assets/tax-rates.js, T.taxChange(incomeBefore, incomeAfter, opts) returning the income tax, NI (employee or Class 4, as opts says) and, where asked, student loan at each income and their difference, tested; the pages call it and child-benefit is moved onto it too. marginalRate() stays for what it is right for: the "next £1" line in take-home-pay.

EXACT CHANGE:
1. assets/tax-rates.js: T.taxChange as above, built only from the existing shared functions. scripts/test-tax-rates.js: £100 sacrificed in England from £12,570 changes tax and NI by £0.00; from £50,270 by £28.00; from £100,000 by £42.00; from £110,000 by £62.00; from £150,000 by £47.00; and the child-benefit case £100,000 to £60,000 by £16,000.00 of income tax.
2. salary-sacrifice: "Every £1 sacrificed costs you only…" and "every £100 into your pension costs you only…" use T.taxChange(salary, salary − 100, …) for a £100 sacrifice, and the yearly figures use the visitor's actual sacrifice; delete the combined-marginal-rate arithmetic. The taper message shows only when the salary is above taperFrom and at or below additionalFrom, and its "less than 40p" sentence is replaced by the worked cost per £1 from T.taxChange.
3. salary-sacrifice copy, in the page and its FAQPage JSON-LD, with no typed rate (test-tax-rates.js's rule):
   - "How much tax do I save with salary sacrifice?": "Each £1 sacrificed saves the income tax and National Insurance that £1 of pay would have paid, so the saving depends on where your salary sits. The calculator above works it out at your salary."
   - "Is salary sacrifice better than personal pension contributions?": "Salary sacrifice also saves National Insurance, which a personal contribution does not. It can also lower things worked out from your salary, such as what a mortgage lender sees. Salary sacrifice explained works through both." with "Salary sacrifice explained" linking /learn/salary-sacrifice-explained/.
   - Delete the "instant return" sentence; the "costs you" sentence stays, with the worked figure.
4. invoice-tax-reserve: the reserve is T.taxChange(income, income + invoice, { ni: 'class4' }) (plus student loan where the page offers it); delete the invoice × marginal arithmetic.
5. child-benefit: its saving calls T.taxChange instead of its own two calculations; figures unchanged.
6. scripts/test-tax-tools.js: through the stand-in page, salary-sacrifice at £12,570 shows "£1.00" per £1 and "£100.00" per £100; at £100,000 "£0.58" and "£58.00"; invoice-tax-reserve on a £10,000 invoice at a £45,000 year (crossing £50,270) reserves the difference T.taxChange gives, checked against a hand-worked figure in the test; no page under tools/ multiplies an amount by marginalRate() (scan for `marginalRate(` used other than for a displayed rate; list any exception in the test with its reason).
7. Run node scripts/build.js, the build check and every test; check the two pages at 390px.
8. Mutations, each restored: (a) make salary-sacrifice use marginalRate() again: test-tax-tools.js must fail at £12,570 or £100,000; (b) make T.taxChange ignore NI: test-tax-rates.js must fail; (c) put "12% NI" back into the FAQ: test-tax-rates.js must fail (add 0.12-as-NI to its retired literals if it doesn't already catch it).

DO NOT TOUCH: take-home-pay's "next £1" line (marginalRate() is right there); the other tools; tax-rates.js's figures.

SUCCESS CONDITION:
- The step 1 and step 6 figures pass; `grep -c "12%\|instant\|Usually yes" tools/salary-sacrifice/index.html` gives 0.
- docs/audits/sacrifice-difference.md lists every grid point (scripts/tax-tools-baseline.js) where a figure on the two pages changed against main, with the T.taxChange figure.
- Build check clean; every test passes; each mutation fails and is restored; no horizontal scroll at 390px.

STOP IF: T.taxChange can't be built from the existing shared functions without changing them; a figure in steps 1 or 6 differs from what the function gives (report both: PC rechecks the hand working); Q48 or Q49 is mid-change in any file this touches (finish or pause that contract first).
```

## Q52. Mortgage tools state the last payment when it differs from the others (CC implements) — after Q49 and Q50

```
TASK: Make every tool that repays a loan over a fixed term state the last payment whenever it differs from the regular payment by £1 or more, with the rule in the money engine.

ROOT CAUSE: mwMoney.payment() rounds the level payment to the nearest penny, and repay(..., { term }) makes the last payment clear whatever is left. The part of a penny gained or lost each month compounds over the term: at £300,000, 25% a year, 40 years, the payment is £6,250.31 (exact £6,250.3145), and the last payment is £10,513.38; at £200,000 on the same terms it is £4,166.88 and the last is £649.00. mortgage-overpayment and rent-vs-buy show the regular payment and totals that include the different last payment, and never say so (flagged in Q48's report and docs/audits/money-tools-after.md).

CLASS CHECK: Yes: the same omission in two components (mortgage-overpayment, rent-vs-buy), both calling the shared engine. The fix goes in assets/money-engine.js: repay() returns lastPayment (the payment in its last row), and a new mwMoney.lastPaymentNote(result, pay) returns null when |lastPayment − pay| is under £1, otherwise { last, pay, larger: true/false }. Each page shows one line from it, and a test makes every page that calls repay() with a term show it. The rounding stays to the nearest penny: rounding up would put the tools a penny off the Mortgages modules (£1,169.18 would become £1,169.19) and would disclose nothing that this line does not.

EXACT CHANGE:
1. assets/money-engine.js: repay() adds lastPayment to its result; add lastPaymentNote(result, pay) as above; export it. scripts/test-money-engine.js: £200,000, 5%, 25 years gives null (last £1,169.23 against £1,169.18); £300,000, 25%, 40 years gives { last: 10513.38, pay: 6250.31, larger: true } to the penny; £200,000, 25%, 40 years gives { last: 649.00, pay: 4166.88, larger: false }.
2. tools/mortgage-overpayment/index.html and tools/rent-vs-buy/index.html: under the monthly payment, when the note is not null, one line: "The last payment is £X, [more|less] than the others: the pennies that rounding each payment leaves add up over the term." (figures through tool-numbers.js; the sign word from `larger`). On mortgage-overpayment it applies to the schedule without overpayments; the overpaid schedule's shorter last payment is not this note.
3. scripts/test-money-tools.js: through the stand-in page, both pages at £300,000, 25%, 40 years show "£10,513.38"; at £200,000, 5%, 25 years show no such line; any page under tools/ whose script calls repay( with term: and not lastPaymentNote( fails the test.
4. Mutation, restored: make lastPaymentNote always return null: test-money-engine.js and test-money-tools.js must fail.
5. Run node scripts/build.js, the build check and every test; check both pages at 390px.

DO NOT TOUCH: payment()'s rounding; the Mortgages modules and pence(); the other five money tools; any figure other than the new line.

SUCCESS CONDITION:
- The step 1 and step 3 figures pass; the mutation fails and is restored.
- docs/audits/money-tools-after.md gains a line saying the Q48 last-payment flag is answered by Q52.
- Build check clean; every test passes; no horizontal scroll at 390px.

STOP IF: rent-vs-buy's inputs cannot reach 25% or 40 years (use its highest rate and longest term that give a last payment £1 or more off, and report the figures used); either page already shows a last payment anywhere; a figure in step 1 differs from the engine's (report both).
```

## Q53. IR35: corporation tax after salary, employer NI on the salary the pot pays; England's surcharge from £40,000 (CC implements)

```
TASK: Make ir35-calculator deduct the salary and its employer NI before corporation tax outside IR35, and charge employer NI inside IR35 on the salary the umbrella's pot pays, through a new shared function; and start England's additional-home surcharge at £40,000.

ROOT CAUSE: calcOutsideIR35 works corporation tax on gross − expenses and only then takes the salary and employer NI out of what is left, so the salary saves no corporation tax: at £500 a day, 220 days, £5,000 expenses it shows £24,075 where the right figure is £20,443.04 (profit £105,000 − £12,570 − £1,135.50 = £91,294.50). calcInsideIR35 charges employer NI on the whole pot after the umbrella's margin (MW_TAX.employerNICost(afterUmbrella)), but the pot pays salary S plus employer NI on S, so NI is due on S, not on the pot: on a £104,500 pot the page takes £14,925 where S + NI(S) = pot gives S = £91,521.74 and NI £12,978.26. Separately, assets/tax-rates.js gives England no additionalMinPrice, so T.propertyTaxBands applies the 5% surcharge to an additional home at any price, where GOV.UK starts the higher rates at £40,000 (Scotland already has it).

CLASS CHECK: The corporation-tax order is local: ir35-calculator is the only tool that calls corporationTaxOn on a profit before deducting salary (dividend-vs-salary deducts it first, line 383). The inverse of employer NI is a sum of NI, which CLAUDE.md says a tool works only through tax-rates.js's shared functions, so it goes there as T.salaryFromEmployerBudget(budget), tested; no page solves it inline. The surcharge threshold is a missing figure in the shared table, so the fix is in the table and every caller of propertyTaxBands gets it.

EXACT CHANGE:
1. assets/tax-rates.js:
   - T.salaryFromEmployerBudget(budget): the salary S with S + T.employerNICost(S) = budget (budget itself at or below employerNI.threshold; otherwise (budget + rate × threshold) ÷ (1 + rate)).
   - propertyTax.england gains additionalMinPrice: 40000, with the GOV.UK source (gov.uk/stamp-duty-land-tax/residential-property-rates, higher rates for additional properties) and "Checked <date>" in the comment.
2. scripts/test-tax-rates.js:
   - salaryFromEmployerBudget(104500) gives 91,521.74 to the penny and 91,521.74 + employerNICost of it gives 104,500.00; a budget of £4,000 gives £4,000.
   - England, additional home: £39,999 pays no surcharge; £40,000 pays 5% of £40,000 (£2,000).
3. tools/ir35-calculator/index.html:
   - calcOutsideIR35: profit for corporation tax = gross − expenses − salary − employer NI on salary; dividends = that profit − corporation tax (not below 0). The result rows show the salary and its employer NI as deductions before corporation tax.
   - calcInsideIR35: salary = T.salaryFromEmployerBudget(gross − margin); employerNI = (gross − margin) − salary.
   - The umbrella margin becomes an input, "Umbrella margin (% of gross)", default 5, with the text "an assumption: enter your umbrella's own fee", replacing "typically 5%". One sentence under the inside-IR35 explainer: the calculator leaves out the Apprenticeship Levy and holiday pay arrangements.
   - Copy, in the page and its FAQPage JSON-LD: delete "most contractors add 15-25% to their day rate" and "The employer NI alone costs roughly £12,000-£15,000 per year"; replace "The optimal strategy is to take a salary at the personal allowance" with "This calculator takes a salary at the personal allowance"; the formula line becomes "Taxable salary = what the pot pays after the umbrella's margin and employer NI on that salary". No new typed rate (test-tax-rates.js's rule).
4. scripts/test-tax-tools.js, through the stand-in page, at £500 a day, 220 days, £5,000 expenses, England, no student loan, 5% margin: outside shows corporation tax "£20,443.04" (hand-worked in the test as above); inside shows employer NI "£12,978.26" and taxable salary "£91,521.74". The equivalent day rate shown is the one whose inside take-home is at least the outside take-home and whose rate less £1 is below it (the test checks both sides).
5. Mutations, each restored: (a) put corporationTaxOn back on gross − expenses: test-tax-tools.js fails; (b) make salaryFromEmployerBudget return the budget: test-tax-rates.js fails; (c) delete England's additionalMinPrice: test-tax-rates.js fails.
6. Run node scripts/build.js, the build check and every test; tax-tools-baseline.js before and after, compared into docs/audits/ir35-order.md; check ir35-calculator and stamp-duty at 390px.

DO NOT TOUCH: dividend-vs-salary (already right); the salary choice (personal allowance) beyond its wording; Wales's and Scotland's property figures; any other tool.

SUCCESS CONDITION:
- Steps 2 and 4 pass; each mutation fails and is restored.
- `grep -c "15-25%\|optimal strategy\|12,000-" tools/ir35-calculator/index.html` gives 0.
- docs/audits/ir35-order.md lists every changed grid point on ir35-calculator and stamp-duty, and stamp-duty changes only for additional homes in England under £40,000.
- Build check clean; every test passes; no horizontal scroll at 390px.

STOP IF: GOV.UK's page doesn't state £40,000 for England's higher rates (report what it says); a figure in steps 2 or 4 differs from what the code gives (report both: PC rechecks the hand working); employerNICost has any term other than rate × (earnings − threshold), so the inverse above would be wrong.
```

## Q54. mileage-expenses and childcare-costs: savings through taxChange, GOV.UK's flat rates, and typed figures as table spans (CC implements)

```
TASK: Price mileage-expenses' tax saving and childcare-costs' voucher saving as T.taxChange differences, replace the employee home-working allowance and the bicycle rate on the self-employed page with GOV.UK's simplified-expense figures from tax-rates.js, and turn the typed table figures in vat-threshold's and mileage-expenses' text into data-tax spans.

ROOT CAUSE:
- mileage-expenses' saving is the expenses × (a chosen 20% or 40% + one Class 4 rate): the amount-times-one-rate shape Q51 removed elsewhere, wrong whenever the expenses cross a band.
- Its home-office "simplified" claim is £312 (£6 × 52), the employee working-from-home allowance. Self-employed simplified expenses are £10, £18 or £26 a month for 25–50, 51–100 or 101+ hours a month at home, and nothing under 25 hours (gov.uk/simpler-income-tax-simplified-expenses/working-from-home).
- It offers bicycles at 20p, an employee's approved mileage rate. GOV.UK's simplified vehicle rates cover cars, goods vehicles and motorcycles only (gov.uk/simpler-income-tax-simplified-expenses/vehicles).
- childcare-costs' voucher row uses a typed £933 per parent (£243 × 12 × 32%, the 12% employee NI before April 2024), caps it at 20% of the cost (a cap with no source), and ignores the free hours that the other rows take off. Its copy says "For most people, Tax-Free Childcare is better" and "this shows whether to switch" (advice), and types £124, £993 and £933.
- vat-threshold and mileage-expenses type table figures (£90,000, 20%, 55p, 25p, 24p and others) outside data-tax spans (Q49's report).

CLASS CHECK: Yes. Pricing a change in income by one rate appears in two more components; the shared layer (T.taxChange) exists, so both pages call it, and scripts/test-tax-tools.js gains a scan that fails any tool page multiplying by MW_TAX.class4.main, class4.upper, or a tax rate read from a radio or select, with exceptions listed and reasoned in the test. The flat rates are missing shared figures: they go into tax-rates.js. Typed figures are the class Q49 fixed for childcare, extended to the two pages it scoped out.

EXACT CHANGE:
1. assets/tax-rates.js, sourced and dated:
   - homeWorking: { minHours: 25, bands: [ { from: 25, to: 50, month: 10 }, { from: 51, to: 100, month: 18 }, { from: 101, to: Infinity, month: 26 } ] }.
   - childcare.vouchers: { basicWeek: 55, higherWeek: 28, additionalWeek: 25 }, from gov.uk/expenses-and-benefits-childcare (the limits for those who joined from 6 April 2011).
   - mileage.bicycle stays (an employee rate), with its comment saying so.
2. tools/mileage-expenses/index.html:
   - Replace the 20%/40% choice with "Yearly profit before these expenses (£)"; saving = −T.taxChange(profit, profit − claimable, { ni: 'class4' }).total, shown as income tax and Class 4 NI separately; the formula line becomes "Tax saving = tax and NI on your profit − tax and NI on your profit less these expenses".
   - Home office simplified: a "Hours a month worked from home" input; the claim is 12 × the band's monthly rate from MW_TAX.homeWorking, or £0 with "Under 25 hours a month: use actual costs" below minHours. Every £312 and £6 goes, in the page and its FAQPage JSON-LD.
   - Remove the bicycle option and its text; one line: "Cycling is claimed as actual costs: the flat rates cover cars, vans and motorcycles."
   - Every figure the table holds in the body text is a data-tax span; the head's (meta, JSON-LD) are checked against the table as Q49 did for childcare.
3. tools/childcare-costs/index.html:
   - Voucher row: each parent's voucher limit from childcare.vouchers by the band T.marginalRate puts their income in (basic, higher, additional), × 52; vouchers used = the lesser of the parents' limits added together and the cost after free hours; each parent's saving = −T.taxChange(income, income − their vouchers, { ni: 'employee' }).total; you pay = cost − free hours − savings. Delete 933, the 0.2 cap and the comment.
   - Copy, in the page and its FAQPage JSON-LD: "For most people, Tax-Free Childcare is better" goes; "this shows whether to switch" becomes "this shows the two side by side"; the £124, £993 and £933 sentences are replaced by spans of the weekly limits and "The table works out the saving at your income." Keep the GOV.UK rule that you can't keep claiming vouchers once Tax-Free Childcare is approved.
4. tools/vat-threshold/index.html: body figures the table holds become data-tax spans; the head is checked against the table.
5. scripts/test-rule-tools.js (or test-tax-tools.js, where the stand-in page runs them):
   - mileage, England, profit £40,000, expenses £5,000: saving £1,300.00 (5,000 × (20% + 6%)); profit £52,000, expenses £5,000: £1,576.80 (1,730 × 42% + 3,270 × 26%); home working 60 hours a month: £216; 20 hours: £0.
   - childcare, one parent on £35,000, one child, £250 a week for 50 weeks, age 3 with free hours: vouchers = the lesser of £2,860 and the cost after free hours; saving = 2,860 × (20% + 8%) = £800.80 if the cost after free hours is at least £2,860 (hand-worked in the test).
   - The scan in CLASS CHECK.
6. Mutations, each restored: (a) put £312 back: test fails; (b) price the mileage saving at one rate again: test fails; (c) put 933 back: test fails.
7. Run node scripts/build.js, the build check and every test; tax-tools-baseline.js before and after into docs/audits/rule-tools-change.md; check the three pages at 390px.

DO NOT TOUCH: the Tax-Free Childcare and Universal Credit rows; the mileage rates themselves; vat-threshold's arithmetic; any other tool.

SUCCESS CONDITION:
- Step 5 passes; each mutation fails and is restored.
- `grep -c "312\|933\|993\|most people, Tax-Free\|whether to switch" tools/mileage-expenses/index.html tools/childcare-costs/index.html` gives 0 for each file; no bicycle option on mileage-expenses.
- docs/audits/rule-tools-change.md lists every changed grid point.
- Build check clean; every test passes; no horizontal scroll at 390px.

STOP IF: GOV.UK doesn't give the £28 and £25 voucher limits (use £55 for every band and report it); the mileage page cannot take a profit input without changing its layout beyond one input; a hand-worked figure in step 5 differs from the code's (report both).
```

## Q55. Compound Interest Module 3 says a UK APR is an effective rate (CC implements)

```
TASK: State in Everyday Maths, Compound Interest Module 3, that an APR on UK consumer credit is an effective yearly rate (compounding included), with its regulatory source, and remove the module's "doesn't say which a card uses" hedge.

ROOT CAUSE: Module 3 teaches both readings of a yearly rate and deliberately does not say which an APR is, pending jon-checks C1. Jon's card statement settles it: it gives an "Annual Compound Rate" of 43.65% beside a monthly rate of 3.06%. Compounded, 3.06% a month is 43.58% (the monthly figure is rounded: 43.65% is 3.0644% a month), and times twelve it would be 36.72%, so the yearly figure is the compounded one. The rule behind it is the APR formula in the FCA Handbook, CONC App 1.2, which works out the APR as an effective yearly rate.

CLASS CHECK: No: one content file's wording. Scripts/data/everyday/compound-interest/03.js is the only page that discusses which kind of rate an APR is (grep for "APR" across scripts/data and tools/ to confirm; if another page says an APR is a monthly rate times twelve, STOP).

EXACT CHANGE:
1. scripts/data/everyday/compound-interest/03.js, section "What an APR includes":
   - After the Term box, one paragraph: "In the UK, an APR on a credit card or loan is an effective rate: the rules for working it out compound the monthly charges (FCA Handbook, CONC App 1.2)." with "FCA Handbook, CONC App 1.2" linking https://www.handbook.fca.org.uk/handbook/CONC/App/1/2.html (or the address the Handbook gives for it; check it opens).
   - A `wonder` box, title "Can I check this on my own statement?", body: a statement that shows a monthly rate beside the yearly rate lets you check it: compound the monthly rate, as in section 1, and it gives the yearly figure, give or take the rounding of the monthly rate; times twelve it falls short. Use new inputs (a supposed monthly rate and the yearly rate it compounds to, as results), not Jon's figures, and no typed number in a maths box.
   - Section 2's sentence "A yearly rate can mean either." stays (it is true of yearly rates in general); add after it: "A UK APR is the effective kind (section 3)."
2. The same file: update the header comment (drop "does not say which a given card uses … jon-checks C1"; say it was settled 17 Dec 2026 from a statement and CONC App 1.2); add one practice choice question: "A UK credit card's APR is…" with options "An effective rate", "A monthly rate times twelve", "The monthly rate", answer "An effective rate", explanation naming CONC App 1.2.
3. Run node scripts/build.js, the build check and every test; check the page at 390px.

DO NOT TOUCH: sections 1 and 2's worked examples and their figures; the other compound interest modules; any tool.

SUCCESS CONDITION:
- The built page /everyday/compound-interest/module-3/ contains "CONC App 1.2" as a working link and the new wonder box; test-lessons.js passes (line lengths, working, nudges, terms before use).
- `grep -c "does not say which" scripts/data/everyday/compound-interest/03.js` gives 0.
- Build check clean; every test passes; no horizontal scroll at 390px.

STOP IF: the CONC App 1.2 page cannot be reached or does not describe the APR as computed with compounding over yearly intervals (report what it says); another page states an APR is monthly × 12.
```

## Q56. Upgrade credit reuses an unused code instead of creating a new coupon each day (CC implements; Worker change)

```
TASK: Make /auth/upgrade-credit reuse a buyer's existing unused upgrade promotion code when the credit is unchanged, and switch off the old code when the credit changes, so the Worker creates at most one live upgrade coupon per buyer.

ROOT CAUSE: handleUpgradeCredit caches its answer in KV for 24 hours (upgrade-credit:<email>); on every cache miss (each day, and after /auth/refresh-purchases or the webhook clears the key) it calls createUpgradeCoupon, which creates a new single-use coupon and promotion code and keeps no record of the last one. Stripe's coupon list (Jon, 17 Dec) holds 20 unused "MathsWins Upgrade Credit" coupons of £3.98, all 0/1 redemptions, from one buyer: one per cache miss since 5 Dec. They are harmless one at a time (single use, only the Premium links take codes) but grow without limit, and every old code stays redeemable.

CLASS CHECK: No: one function's missing record (createUpgradeCoupon is the only place the Worker creates coupons; grep for 'coupons' and 'promotion_codes' to confirm). The fix is local to the upgrade-credit path in cloudflare-worker/worker.js.

EXACT CHANGE:
1. cloudflare-worker/worker.js:
   - A KV record upgrade-promo:<email> = { promoId, code, couponId, pence }, with no expiry, written whenever a code is created.
   - In handleUpgradeCredit, before creating: if the record exists and its pence equals the capped credit now, GET /v1/promotion_codes/<promoId>; if it is active and times_redeemed is 0, reuse its code. Otherwise, if the record's code is still active, POST /v1/promotion_codes/<promoId> with active=false, then create a new one as today and overwrite the record.
   - Any Stripe error on the lookup or the switch-off falls back to creating a new code (as today) and logs the error; the response shape is unchanged.
2. cloudflare-worker/test-upgrade-credit.mjs (new; the existing tests' stub-fetch pattern): same credit on a second call reuses the code and creates no coupon; a changed credit switches the old code off and creates one; a redeemed code is not reused; a Stripe error on the lookup still returns a code.
3. .claude/rules/payment-config.md, Upgrade credit: one line saying the Worker keeps one live code per buyer (upgrade-promo:<email>) and switches off a superseded one. PROJECT.md §Technical Stack, User data: add the upgrade-promo key and that it has no expiry. PROJECT.md Open Item 6: mark the redirects and test links done (Jon checked and switched off the test links and the 100%-off test coupons on 17 Dec 2026).
4. Run every test.

DO NOT TOUCH: the credit amount, thresholds and caps; the Premium links and prefilled_promo_code; the 24-hour upgrade-credit cache; any existing coupon in Stripe (Jon deletes old ones by hand if he wishes).

SUCCESS CONDITION:
- test-upgrade-credit.mjs passes all four cases; every other test passes.
- The report says worker.js changed and gives the commit for Jon to paste after the merge.

STOP IF: the Stripe key lacks write access to update a promotion code's active flag (payment-config.md lists Write on Promotion Codes; if the API version pinned rejects active=false, report the error); handleUpgradeCredit is called anywhere other than GET /auth/upgrade-credit.
```

## Q57. Every money tool turns a yearly rate into a monthly one through the engine, by the kind of rate it is (CC implements) — after #118

```
TASK: Make every savings, debt and mortgage tool convert a yearly rate to a monthly one only through one money-engine function that is told whether the rate is effective (AER, APR, an assumed yearly growth) or nominal (a mortgage's yearly rate, charged monthly at a twelfth), and label each rate input with its kind.

ROOT CAUSE: #118 fixed the debt snowball's APR ÷ 12, but the same conversion remains: savings-goal treats an AER as yearly ÷ 12 (its own hint says "AER", which is an effective rate, so the twelfth root applies; its text says "annual rate / 12"); pension-gap and habit-cost turn an assumed yearly growth rate into growthRate / 100 / 12, so a 5% year grows by more than 5%; compound-interest's year-by-year table uses effectiveRate / 12 whatever compounding frequency the visitor picked, while its other figures use the frequency. Rent-vs-buy and mortgage-overpayment divide a mortgage rate by twelve, which is how the Mortgages modules and lenders' monthly interest work (a nominal rate), but nothing says so and nothing distinguishes it from the wrong cases.

CLASS CHECK: Yes: the same conversion in five components, all on the shared money engine. The fix is one engine function, mwMoney.monthlyRate(yearly, kind) with kind 'effective' (twelfth root of one plus it, less one) or 'nominal' (a twelfth), with monthlyFromApr kept as a name for the effective case; every tool converts through it, and test-money-tools.js refuses any money tool that divides a rate by twelve itself.

EXACT CHANGE:
1. assets/money-engine.js: monthlyRate(yearly, kind), refusing any other kind; monthlyFromApr(apr) returns monthlyRate(apr, 'effective'). scripts/test-money-engine.js: effective 5% compounds twelve times to 5% exactly (to 1e-12); nominal 5% is 0.05 ÷ 12; an unknown kind throws; monthlyFromApr unchanged at the £86.66 figure.
2. Tools, each rate through mwMoney.monthlyRate, and each rate input's hint saying its kind in plain words:
   - savings-goal: 'effective' ("the AER your account quotes"); the formula text says r is the monthly rate that compounds to the AER; the £14,725 and £13,260 example becomes engine figures as data-tax-style spans the page fills from the engine on load, or is rewritten without figures (CC's choice; say which).
   - pension-gap and habit-cost: 'effective' ("growth over a whole year").
   - compound-interest: the year-by-year table uses the visitor's compounding frequency, as the page's other figures do (nominal rate at that frequency); if the page's monthly contributions make that impossible without changing what the tool teaches, STOP.
   - rent-vs-buy and mortgage-overpayment: 'nominal' ("the lender's yearly rate; interest is charged monthly at a twelfth of it").
3. Copy on savings-goal (page and FAQPage JSON-LD): delete "In 2025-26, easy-access accounts typically offer 3-5%, while fixed-rate ISAs can offer 4-5%", "historical stock market returns average around 7-10% before inflation", "most financial advisers recommend keeping a small emergency fund of £1,000", "Time in the market beats timing the market. Time saving beats the amount saved." and "It gives you an excellent planning estimate." (unsourced figures, advice, marketing); nothing replaces them but plain statements of what the calculator assumes.
4. debt-snowball: the worked example's "roughly 15 more months" becomes the figure the engine gives for that example (#118's report says 16), worked out in the test, not typed from memory.
5. scripts/test-money-tools.js: a scan failing any money tool page whose script divides a name containing "rate", "Rate" or "growth" by 12 (contributions and salaries are not rates; list any exception with its reason); each tool's hand-worked figures updated through the engine; the "engine changed" run also changes monthlyRate.
6. Mutations, each restored: savings-goal back to rate / 100 / 12 fails the scan and its figures; monthlyRate's effective case returning yearly ÷ 12 fails test-money-engine.js.
7. Run node scripts/build.js, the build check and every test; money-tools-baseline.js before and after into docs/audits/money-rates.md; check the six pages at 390px.

DO NOT TOUCH: the Mortgages and Compound Interest modules; the debt snowball's APR handling (#118); payment rounding and the last-payment note; any non-money tool.

SUCCESS CONDITION:
- Steps 1, 5 and 6 pass; the mutations fail and are restored.
- `grep -nE "(rate|Rate|growth)[A-Za-z]* */ *(100 */ *)?12" tools/*/index.html` matches nothing outside listed exceptions.
- docs/audits/money-rates.md lists every changed grid point by tool; mortgage tools change only where text or labels changed (no figure moves).
- Build check clean; every test passes; no horizontal scroll at 390px.

STOP IF: #118 is not merged; a mortgage tool's figures move (that would mean the nominal reading was not what it used); compound-interest cannot use the chosen frequency for monthly contributions without redesign (report what it would take).
```

## Q58. pension-gap and habit-cost: worked figures from the engine, a 0% rate read as 0%, and unsourced claims out (CC implements) — after #120

```
TASK: Make pension-gap's and habit-cost's worked figures come from the money engine, make a growth rate of 0 mean 0%, and remove their unsourced return claims and advice, matching what Q57 did for savings-goal.

ROOT CAUSE:
- Typed worked figures that the tools themselves contradict (#120's report): pension-gap's table says £163,240, £89,890 and £270,300 where the tool gives £171,135, £94,478 and £349,467; habit-cost says £4 a day for 30 years at 7% "becomes £147,000" (page, FAQ and FAQPage JSON-LD) where the tool gives £142,393.
- parseFloat(...) || 5 (pension-gap line 489) and || 7 (habit-cost line 473) turn a typed 0% growth into 5% or 7%.
- Unsourced figures and advice: pension-gap's hint "5% is a common assumption after fees and inflation", its FAQ "Financial advisers often recommend 12-15% total to retire comfortably" and the Trinity Study answer ("your money has historically lasted 30+ years"; the Pensions topic dropped the 4% rule on 15 Dec for the same reason); habit-cost's hint "S&P 500 average historical return" and FAQ "7% is the approximate long-term average return of global stock markets after inflation … a widely used benchmark".

CLASS CHECK: Yes for the figures: the same typed-figure drift Q57 fixed on savings-goal, now on two more money tools; the fix is the pattern Q57 set (engine-filled spans checked by test-money-tools.js), and the test gains a check that no money tool page types a pound figure in its worked examples outside such a span. The `|| default` on a rate is the same bug in two components: test-money-tools.js fails any money tool that reads a rate with `|| <non-zero>`. The copy is local to the two pages.

EXACT CHANGE:
1. tools/pension-gap/index.html:
   - The worked table's pot figures and "Final pot at 67" become data-saving spans filled from the engine on load, with no-JavaScript fallbacks equal to the engine's figures; the test checks both.
   - growthRate: a blank field uses the default shown in the input (5); a typed 0 is 0.
   - Hint becomes "Growth over a whole year, after charges. An assumption, not a forecast."
   - FAQ (page and FAQPage JSON-LD): delete the "Financial advisers often recommend 12-15%" sentence; the auto-enrolment minimums become data-tax spans from autoEnrolment in tax-rates.js; the Trinity Study answer is replaced by: "This calculator shows the pot. How long a pot lasts depends on what you take out, investment returns and how long you live; the Pension maths topic works through annuities and drawdown." linking /everyday/pensions/module-4/.
2. tools/habit-cost/index.html:
   - Every "£147,000" (body, FAQ, FAQPage JSON-LD) becomes the engine's figure for £4 a day, 30 years, 7%: a data-saving span on the page, and in the JSON-LD the figure test-money-tools.js computes (the test fails if they differ).
   - growthRate: blank uses the default (7); 0 is 0.
   - Hint becomes "Growth over a whole year. An assumption, not a forecast."; the FAQ answer about 7% becomes "The calculator starts at 7% a year as an example. Returns are not guaranteed and can be negative; try other rates to see how much the answer depends on it."
3. scripts/test-money-tools.js: the typed-figure check and the `|| non-zero` rate check (CLASS CHECK); 0% on each of the two tools gives no growth (the pot equals the contributions).
4. Mutations, each restored: put `|| 5` back: test fails; type £147,000 back into the body: test fails.
5. Run node scripts/build.js, the build check and every test; money-tools-baseline.js before and after into docs/audits/money-copy.md (only the 0% points should move); check both pages at 390px.

DO NOT TOUCH: the engine; the other five money tools; the tools' layout beyond the changed text.

SUCCESS CONDITION:
- Steps 3 and 4 pass; mutations fail and are restored.
- `grep -c "163,240\|89,890\|270,300\|147,000\|advisers\|Trinity\|S&amp;P\|S&P\|widely used benchmark\|after fees and inflation" tools/pension-gap/index.html tools/habit-cost/index.html` gives 0 for both files.
- docs/audits/money-copy.md shows changes only at 0% growth.
- Build check clean; every test passes; no horizontal scroll at 390px.

STOP IF: #120 is not merged; a money tool other than these two reads a rate with `|| <non-zero>` (report it: it joins this contract only with Jon's word); the engine's figures differ from those in #120's report (£171,135, £94,478, £349,467, £142,393) at the pages' defaults (report both).
```

## Q59. Clear the money tools' remaining typed figures, the state pension into the tax table, and the last advice lines (CC implements) — after #121

```
TASK: Empty TYPED_ENGINE_FIGURES in scripts/test-money-tools.js by making every listed figure an engine-filled span, move the state pension into assets/tax-rates.js, price rent-vs-buy's stamp duty through T.propertyTaxOn, and remove the remaining advice and unsourced lines #121 reported.

ROOT CAUSE: #121 left a list of engine figures still typed on five money tools (TYPED_ENGINE_FIGURES): savings goal £3,800, £1,400, £29,490, £5,490 and £25,000 (worked with the old ÷12); rent vs buy, ten figures; mortgage overpayment £45,000; compound interest's FAQ £1,050, £1,102.50 and £50; debt snowball £86.66, £6,145 and £1,145. Separately: pension-gap types STATE_PENSION = 11502 (52 × £221.20, the 2024/25 full new State Pension; two upratings out of date) and a 4% withdrawal; rent-vs-buy says stamp duty on £300,000 is £2,500, which is no buyer's figure in England from April 2025 (£5,000 for a mover, £0 for a first-time buyer); debt-snowball says to "keep a small emergency fund (£1,000)" (advice); pension-gap calls 67% "a common rule of thumb" with no source.

CLASS CHECK: Yes. Typed derived figures are the class Q57 and Q58 fixed; this empties the shrink-only list so the check covers every money tool with no exceptions. A government figure typed in a page (state pension) and a tax worked by hand (stamp duty) are the classes the tax table and its shared functions exist for (CLAUDE.md, Building pages): the fix is the table and T.propertyTaxOn, not a new typed number.

EXACT CHANGE:
1. assets/tax-rates.js: statePension: { fullWeekly: <2026/27 full new State Pension, from GOV.UK>, weeks: 52 }, sourced (gov.uk/new-state-pension/what-youll-get) and dated; scripts/test-tax-rates.js checks the yearly figure is fullWeekly × 52 and that no page types it.
2. tools/pension-gap/index.html: STATE_PENSION read from MW_TAX.statePension (tax-rates.js loaded before the page's script); the 4% withdrawal sentence goes (as the Trinity Study answer did in Q58); 67% either cites the Pensions Commission's 2005 report as the source of a two-thirds replacement benchmark for median earners, with a link, or is reworded as the tool's own chosen example target ("This calculator compares against 67% of salary; change it to your own target" — CC's choice, say which; if a target input does not exist, the second wording without "change it").
3. tools/rent-vs-buy/index.html: stamp duty through T.propertyTaxOn for England, with first-time buyer shown as the page's buyer type if it has one, otherwise a mover, the text naming which; the £2,500 sentence becomes a span of that figure.
4. tools/debt-snowball/index.html: delete "keep a small emergency fund (£1,000)" and the sentence carrying it.
5. Every figure in TYPED_ENGINE_FIGURES becomes a data-saving span filled from the engine on load, with a no-JavaScript fallback equal to the engine's figure; the FAQPage JSON-LD figures are checked against the engine by the test. TYPED_ENGINE_FIGURES is deleted from the test, and the check runs with no exceptions.
6. Mutations, each restored: type £29,490 back on savings goal: test fails; STATE_PENSION = 11502 back: test-tax-rates.js fails.
7. Run node scripts/build.js, the build check and every test; money-tools-baseline.js before and after into docs/audits/money-typed.md (pension gap changes by the new state pension; nothing else's figures move); the five pages at 390px.

DO NOT TOUCH: the engine; the money tools' calculations except STATE_PENSION and stamp duty; the Pension maths topic.

SUCCESS CONDITION:
- `grep -c "TYPED_ENGINE_FIGURES" scripts/test-money-tools.js` gives 0; every test passes.
- `grep -c "11502\|small emergency fund" tools/pension-gap/index.html tools/debt-snowball/index.html` gives 0 for each.
- docs/audits/money-typed.md shows pension gap moving only through the state pension.
- Build check clean; no horizontal scroll at 390px.

STOP IF: #121 is not merged; GOV.UK's page does not give the 2026/27 full new State Pension (report what it gives and for which year); a typed figure turns out to be an input the example states, not an engine result (report it, keep it typed, and remove it from the list with the reason in the report).
```

## Q60. Build Horse Racing Maths: all 12 modules, tools, course page and purchase wiring, in one PR (CC implements; Worker change) — after Q59

```
TASK: Build the Horse Racing Maths course to the lesson standard from docs/specs/horse-racing.md on PC's branch pc/racing-a: the racing engine (already built), 12 module content files, the racing tools and their test, the course page, the pricing.js entry, the Worker's PRICE_MAP and ALL_COURSE_KEYS, and every listing that names a course, landing as one PR.

ROOT CAUSE: A new course, decided by Jon on 17 Dec 2026 (name, 12 modules, three tiers at £4.99, £8.99 and £12.99, Premium unchanged), with its Stripe product, three prices and three Payment Links created by Jon on 17 Dec. The course must land whole: test-access-ladder.mjs requires a card, a lesson content file and a built page for every module in pricing.js, and a buyer must not be able to pay before the Worker knows the prices.

CLASS CHECK: Not a bug; new work built on the shared layers. Prices, the book, fair chances, equal-return stakes, accumulators, losing runs and record spread come from /assets/betting-engine.js; nothing of it is copied. What is new to racing is /assets/racing-engine.js (on pc/racing-a, tested by scripts/test-racing-engine.js). A figure any racing tool needs that neither engine holds goes into racing-engine.js with a test, never into the tools file.

EXACT CHANGE:
1. Branch q/horse-racing from main; merge pc/racing-a into it (two commits: c48c13d engine and test, b6e5333 the spec; a merge-of-main commit may sit between them). Read docs/specs/horse-racing.md, .claude/rules/lesson-standard.md, academy-courses.md and payment-config.md before writing anything.
2. Modules: scripts/data/lessons/horse-racing/01.js to 12.js as the spec's module list says, starting each from an existing Sports Betting content file. Every figure through inputs and results; every source cited in-page as the spec's sources rule says; the spec's example figures must come out of the content files (state any that differ and why). Practice sets and tools as the standard requires. New `assumes` sentences are added to ASSUMPTIONS and lesson-standard.md if a question needs one (for example: "The prices are the only information about the runners."; "Places go to runners in proportion to their win chances (the Harville model)."). Commit after each three modules.
3. Tools: /assets/racing-tools.js with rprice, rbook, eachway, rplace, rule4, deadheat, sp, dutch, tricast, multiples, pool, rseason, registered with lesson-tools.js and listed in TOOLS in build-lessons.js; scripts/test-racing-tools.js through the shared harness and working-check.js on many inputs, as test-betting-tools.js does. The rule4 tool offers the table's bands to choose from, not a typed price.
4. Course page academy/horse-racing/index.html as academy-courses.md requires (Sports Betting's page as the model), with the gambling notice through PAGE_PARTIALS; "What this course is, and isn't" from the spec's paragraph.
5. Wiring, exactly as the spec's Wiring section: pricing.js (an accent not used by another course), worker.js PRICE_MAP and ALL_COURSE_KEYS, test-price-map.mjs, sitemap.xml, PROJECT.md (§Pricing, §Catalogue, the Stripe price count, §Compliance, Open Item 6 if still open), directory-structure.md, lesson-standard.md's tools and engine lists.
6. Run node scripts/build.js, the build check and every test; mutate one racing engine figure and one tool's working to see their tests fail, restored; check Module 1 signed out and Modules 2, 5 and 9 at 390px signed out (locked) and as each tier.
7. Open one PR; its report lists every module's title, its source citations, any spec figure that changed, and says worker.js changed, with the commit for Jon to paste after the merge. Ask Jon to switch nothing on in Stripe: the links already exist.

DO NOT TOUCH: other courses' content, tools and engines (betting-engine.js gains a function only if a racing tool needs one it lacks, with a test, reported); Stripe; the Premium prices; any existing price or link in pricing.js.

SUCCESS CONDITION:
- Every test passes, including test-access-ladder.mjs (12 cards, 12 lesson pages, tier unlocks 4, 8, 12), test-price-map.mjs (three new rows), test-lessons.js, test-racing-engine.js and test-racing-tools.js; the build check is clean.
- `grep -c "price_1UnkJP5tIQAZCUbihlD6UT46\|price_1UnkJP5tIQAZCUbie4nN7ZMP\|price_1UnkJP5tIQAZCUbib61e1oSL" cloudflare-worker/worker.js` gives 3.
- No real horse, race, jockey, trainer or bookmaker is named in any example (the report confirms it was checked); no marketing phrase (test-course-copy.js).
- No horizontal scroll at 390px on the pages checked.

STOP IF: a source the spec requires cannot be reached and the spec gives no fallback for it; a spec figure cannot be reproduced by the engines (report both figures); the lesson standard cannot express something a module needs without changing a shared check (report what and why, and do not change the check); the Tattersalls rules have a later edition whose figures differ from the spec's (report the differences before using them).
```

## Q61. Build the Premium Bonds Everyday Maths topic: 4 modules, engine functions, tools, figures in the table (CC implements)

```
TASK: Build the free Everyday Maths topic "Premium Bonds maths" from docs/specs/premium-bonds.md on PC's branch pc/premium-bonds: NS&I's December 2026 figures and the Personal Savings Allowance in assets/tax-rates.js, Premium Bond functions in assets/money-engine.js, four modules, their tools, and the topic's listings, in one PR.

ROOT CAUSE: A new topic, decided by Jon on 17 Dec 2026 (Premium Bonds as a free Everyday Maths topic after Horse Racing). The free series is all-modules-or-none (build-everyday.js), so it lands whole.

CLASS CHECK: Not a bug; new work on the shared layers. NS&I's figures are sourced, dated figures a page must never type, so they go in the one table of such figures (tax-rates.js), read by lessons through `tax:` paths, with their own totals checked. Saving arithmetic belongs in money-engine.js; the chance arithmetic uses atLeastOnce() and never() from tool-numbers.js. Nothing is computed in a page or a tools file.

EXACT CHANGE:
1. Branch from main; merge pc/premium-bonds (one commit, the spec). Read the spec, lesson-standard.md (Free series, Tax figures) and tools-list.md first.
2. assets/tax-rates.js: premiumBonds (rate, odds, holdings, eligible Bonds, the prize table, the draw month) and personalSavingsAllowance (basic, higher, additional), each sourced and dated; scripts/test-tax-rates.js checks the table's totals as the spec lists.
3. assets/money-engine.js: bondChances and bondPrizeDistribution as the spec says; scripts/test-money-engine.js with the three cross-checks.
4. scripts/data/everyday/premium-bonds/01.js to 04.js and scripts/data/everyday.js; every figure through inputs, tax paths and results; each module names the draw its figures come from.
5. /assets/bonds-tools.js and its test through the shared harness and working-check.js; TOOLS in build-lessons.js.
6. Listings: sitemap, PROJECT.md (§Catalogue, §Content Currency), directory-structure.md, lesson-standard.md's tools list, tools.js `lessons` for savings-goal if it fits (at most three).
7. Run node scripts/build.js, the build check and every test; mutate one prize count and see test-tax-rates.js fail, restored; check the four pages at 390px.
8. One PR; the report lists the engine's median and mean for £1,000, £10,000 and £50,000 against the spec's figures, and every source.

DO NOT TOUCH: other topics and courses; the money tools' figures (savings-goal gains only a lesson link, if any); Stripe and the Worker.

SUCCESS CONDITION:
- Every test passes and the build check is clean; the engine's mean equals holding × rate for every holding tested, to 1e-9 relative.
- The spec's PC-checked figures (56.47%, 0.33%, 80.00%, 3.48%, 0.571, 28.6) come out of the pages.
- No page calls Premium Bonds a bet or gambling except in a quotation, and none says whether to hold them.
- No horizontal scroll at 390px.

STOP IF: NS&I's figures have changed since the December 2026 draw by the time of building (use the latest draw, report the change, and recheck the spec's figures against it); a tax path into the prize array cannot be read by scripts/tax-figures.js; the exact distribution needs more than a few seconds in the browser for £50,000 (report the time and the method before choosing another).
```

## Q62. Four free racing calculators: each-way, Rule 4, Lucky 15 and dutching (CC implements) — after Q61, or before it if Jon prefers

```
TASK: Add four free tool pages that mount the Horse Racing Maths course tools, as the free bet, overround and accumulator pages mount the Sports Betting ones: tools/each-way-calculator (eachway), tools/rule-4-calculator (rule4), tools/lucky-15-calculator (multiples) and tools/dutching-calculator (dutch).

ROOT CAUSE: Jon wants more people reaching the site (20 Dec 2026). Calculators people search for by name are the site's best route in: the accumulator and free bet calculators already draw search impressions. Horse Racing Maths (#123) has tested tools for exactly these searches, but they sit only inside paid modules, which search engines mostly can't use.

CLASS CHECK: Not a bug; new pages on the shared layer. Each page mounts the existing course tool with <section class="tool" data-tool="<name>"> and loads /assets/tool-numbers.js, /assets/lesson-tools.js, /assets/betting-engine.js, /assets/racing-engine.js and /assets/racing-tools.js (tools-list.md, the course-tool rule). No page keeps arithmetic of its own; a figure a page needs that the engines lack goes into racing-engine.js with a test.

EXACT CHANGE:
1. Four pages, each built as tools-list.md requires (the three generated marker pairs, WebApplication and FAQPage JSON-LD, title, description, canonical, Open Graph and twitter tags, the LESSON-LINKS markers), modelled on tools/free-bet-calculator/index.html. Titles (each under 60 characters with " | MathsWins"):
   - "Each way calculator: returns and place terms"
   - "Rule 4 calculator: non-runner deductions"
   - "Lucky 15 calculator: Yankee, Patent and more"
   - "Dutching calculator: equal-return stakes"
   Each title starts with the words people search for; descriptions under 155 characters, factual.
2. Below each calculator: plain-English teaching of what it works out, every term explained, one or two worked examples taken from the matching module (each-way: £5 each-way at 10/1, a fifth the odds, three places, £70 if it wins and £15 if it places, break-even when placed at 5/1 with a fifth and 4/1 with a quarter; Rule 4: £10 at 4/1 with a 2/1 non-runner, 30p, £38; Lucky 15 and Yankee: the line counts and the £1 Yankee at 2/1, 3/1, 5/2 and evens with the 5/2 losing, £11 staked, £50 back; dutching: £100 across 3/1, 4/1 and 6/1, £168.67 whichever wins), the sources the modules cite (Tattersalls for each-way terms and Rule 4, with the off-course terms as Module 3 states them), a FAQ of 4 to 6 factual questions, and a link to the course and its matching modules. No tips, no "value" verdicts, no claim that any staking plan wins; dutching says plainly it guarantees nothing.
3. Each page carries the gambling notice through PAGE_PARTIALS in build-partials.js.
4. scripts/data/tools.js: four entries in section 'betting', each with lessons (each-way: horse-racing/3 and 4; Rule 4: horse-racing/5; Lucky 15: horse-racing/10; dutching: horse-racing/8), so each module links back. Run node scripts/build.js (hub cards and counts are generated).
5. scripts/test-racing-tools.js: each page's typed worked figures checked against the engines (as test-betting-tools.js does for the free bet page), each page mounts its tool and loads no arithmetic of its own, and none says "guaranteed profit", "value bet", "sure thing" or "beat the bookies".
6. sitemap.xml (four addresses), PROJECT.md §Catalogue, directory-structure.md (the four folders).
7. Run the build, the build check and every test; mutate one typed worked figure on one page and see the test fail, restored; check the four pages at 390px.

DO NOT TOUCH: the racing tools and engines (except a missing figure, as CLASS CHECK says); the course and its modules; other tool pages.

SUCCESS CONDITION:
- Every test passes, including test-seo.js, test-tool-cards.js, test-lesson-links.js and test-racing-tools.js; the build check is clean.
- The tools hub shows the four new cards under Betting, with counts updated by the generator.
- Each Horse Racing module named in step 4 shows a link to its calculator.
- No horizontal scroll at 390px.

STOP IF: a course tool needs changes to work outside a lesson page (report what; the fix goes in lesson-tools.js or racing-tools.js for both uses, not in the page); a worked figure in step 2 differs from the engine's (report both); a title would break test-seo.js's length limit.
```

## Q63. Three Learn articles: each-way bets, Rule 4 deductions, Premium Bonds odds (CC implements) — after Q61 and Q62

```
TASK: Write and build three Learn articles to the article standard: learn/each-way-bets-explained, learn/rule-4-deductions-explained and learn/premium-bonds-odds-explained, each linking to its free calculator or topic and the modules that teach it.

ROOT CAUSE: Jon wants more people reaching the site (20 Dec 2026). Q62's calculators and Q61's topic answer searches with a tool or a lesson; an article answers the "explained" searches for the same subjects and gives each page a second way in from search, linking to both.

CLASS CHECK: Not a bug; new content on the shared article build (article-standard.md). Every figure through inputs, results or tax-table paths; no arithmetic outside the build's checked working; sources as the standard requires.

EXACT CHANGE:
1. scripts/data/articles/each-way-bets-explained.js:
   - title "Each-way bets explained: place terms and returns | MathsWins" (or shorter, under 60);
   - sections: what an each-way bet is (two bets); place terms by field size (Tattersalls racecourse terms, and the off-course big-handicap terms as Horse Racing Module 3 states them); settling a bet that wins and one that places (£5 each-way at 10/1, a fifth the odds, three places: £70 and £15); when a placed horse still loses money (break-even at 5/1 with a fifth, 4/1 with a quarter); Rule 4 and dead heats apply to both parts, in a line each;
   - hub betting; related: tools each-way-calculator and rule-4-calculator, course horse-racing, lessons horse-racing/3 and horse-racing/4.
2. scripts/data/articles/rule-4-deductions-explained.js:
   - title "Rule 4 deductions explained: non-runners and your returns | MathsWins" (shortened to under 60 if needed);
   - sections: why a withdrawal changes the other prices; the Tattersalls table in full, cited; settling (£10 at 4/1, a 2/1 non-runner, 30p, £38); several withdrawals and the 90p cap; Rule 4 on each-way bets; what the table does not cover (a price between two bands is not on it);
   - related: rule-4-calculator, each-way-calculator, horse-racing/5.
3. scripts/data/articles/premium-bonds-odds-explained.js:
   - title "Premium Bonds odds explained: what 21,000 to 1 means | MathsWins" (under 60; the odds through the tax-table path, so the title follows a change, or a title without the figure if the build cannot put one in a title);
   - sections from the Premium Bonds topic: prize fund rate as an average; the chance of no prize in a year by holding; 80% of prize money in £25–£100 prizes; median below the mean; tax-free prizes against taxed interest, with no verdict; the draw the figures come from;
   - hub finance; related: the four Premium Bonds modules (at most three lessons: 1, 2, 3), savings-goal.
4. Each article: sources as `sources` with publisher, title, url and checked date (Tattersalls; NS&I's press release and product page; GOV.UK for the Personal Savings Allowance); a FAQ of 4 to 6 questions; a closing line saying it is not advice; the gambling notice on the two racing articles through PAGE_PARTIALS, none on Premium Bonds.
5. Run node scripts/build.js (Learn hub cards are generated), sitemap (three addresses), PROJECT.md §Catalogue, directory-structure.md.
6. Run the build check and every test; check the three pages at 390px.

DO NOT TOUCH: the calculators, the course, the Premium Bonds topic and the engines; other articles.

SUCCESS CONDITION:
- Every test passes, including test-articles.js and test-seo.js; the build check is clean.
- Each article's figures match its calculator's and module's (the build's checks, and the report confirms the £70, £15, 5/1, 4/1, £38 and 56.47% figures appear).
- No marketing phrase (scripts/marketing-phrases.js), no tips, no verdict on holding Premium Bonds.
- No horizontal scroll at 390px.

STOP IF: Q61 or Q62 is not merged; NS&I has changed the figures since Q61 (report; the article follows the table); a title cannot be brought under 60 characters without losing its search words (report the options).
```

## Q64. Terms rewrite, a purchase notice on every buy button, the one-off Annual pass, and Privacy kept in step with the Worker (CC implements; Worker change) — after Q63

```
TASK: Rewrite terms/index.html to match the site and Jon's decisions of 21 Dec 2026, add one shared purchase notice to every buy button, switch Annual Premium to a one-off 12-month pass (new Stripe price and link), give the Worker's upgrade-promo record an expiry, and make a test fail whenever the Worker stores a KV record the Privacy Notice does not list.

ROOT CAUSE:
- The Terms are out of date: they name an "All Access Pass" and a "Card Counter Tool" subscription that do not exist, "13 free games" (there are 7), an Everyday Maths list without Premium Bonds, a not-advice section naming only Trading, a liability line about losing access when browser data is cleared (sign-in restores it), hosting on GitHub Pages only (sign-in and purchases run on Cloudflare), and a "Last updated" date that is not shown. They never describe Premium Annual or Lifetime, or upgrade credit.
- The digital-content waiver (§6) relied on consent the checkout did not collect. Since 21 Dec every Payment Link requires the buyer to tick "I agree to MathsWins's Terms of Service" (Jon), but no page tells the buyer, before paying, that access starts at once and the 14-day right to cancel is lost.
- Annual Premium is a Stripe subscription with no customer portal and, per Jon, no subscribers. Jon decided (21 Dec) to sell it as a one-off 12-month pass that does not renew: price price_1Up4NF5tIQAZCUbi7MyK0Hly, one-off £99.99 on the MathsWins Premium product, link https://buy.stripe.com/5kQ4gs9ff8xN9J18iRcwg0R (terms acceptance, promotion codes, tax and the /academy/?session_id redirect set by Jon).
- Q56 (#119) added upgrade-promo:<email> in KV with no expiry; the Privacy Notice says everything held is short-lived. Nothing checks the Notice against what the Worker stores.

CLASS CHECK: Yes on two points. (1) The purchase notice is one statement shown wherever something is bought (course pages, lesson buy panels, the Academy hub's Premium section, the account page's upgrade banner): it is one partial, placed by the shared builders and mw-auth.js, never typed per page, and a test checks every buy section carries it. (2) Privacy drift is the absence of a check between two layers: the fix is a test that reads every KV key prefix the Worker writes and fails if the Privacy Notice's retention table lacks it, not a one-off edit. The 365-day rule is generalised in the Worker (a list of one-off 12-month Premium prices), not a second special case. The Terms text is local to its page.

EXACT CHANGE:
1. Worker (cloudflare-worker/worker.js):
   - PRICE_MAP gains price_1Up4NF5tIQAZCUbi7MyK0Hly as PREMIUM.
   - LEGACY_PREMIUM_365_DAY_PRICE becomes PREMIUM_365_DAY_PRICES, a list holding the legacy price and the new one; the session check uses it.
   - ANNUAL_LINK becomes the new link.
   - upgrade-promo:<email> is written with a 90-day expiry (expirationTtl). The old subscription price stays in PRICE_MAP so any past buyer is still recognised.
   - test-price-map.mjs gains the new row (99.99, one-off). A test buys the new price at a fixed time and checks access lasts 365 days and then ends.
2. assets/pricing.js: links.annual becomes the new link. The hub's "Annual: £99.99 a year" line and any account-page wording that says or implies renewal ("a year of Premium" is fine; "renews", "per year subscription", "cancel any time" are not) become "12 months, one payment, no renewal".
3. The purchase notice: scripts/partials/purchase-notice.html with exactly "Access starts straight away. By buying, you agree to the <a href="/terms/">Terms</a> and accept that you lose the 14-day right to cancel once access begins. Faulty content is still put right or refunded." Placed in every #mw-buy-section (course pages and lesson buy panels, through build-lessons.js and the course-page markers), #mw-premium-section on academy/index.html, and the account page's upgrade banner (rendered from the same text by mw-auth.js or the page script, read from one place). A test (scripts/test-purchase-notice.js) fails if any buy section or Premium offer lacks it.
4. terms/index.html, rewritten in plain English, noindex kept, a visible "Last updated 21 December 2026":
   - §1: the trading name and contact email; the full trader-identity clause stays as it is (Jon is deciding the address; see STOP IF).
   - What is sold: Academy courses by tier; Premium Lifetime (every course, for as long as MathsWins operates and offers them); Premium Annual (every course for 12 months from purchase, one payment, no renewal); upgrade credit (spend on single courses counted towards Premium, through a single-use code).
   - Age: Everyday Maths and the games are open to all ages. The Academy, including every free Module 1, and the betting and crypto tools and articles are for adults aged 18 and over.
   - Cancellation: the buyer ticks the Terms box at checkout and is told before paying that access starts at once and the 14-day right to cancel is lost once access begins (Consumer Contracts Regulations 2013); faulty, misdescribed or unfit content is put right or refunded (Consumer Rights Act 2015); a refunded purchase loses its access.
   - Not advice: Academy gambling courses, Trading, Options and Crypto Trading (with "Cryptoassets are not regulated in the UK. Capital at risk."), Everyday Maths.
   - Hosting: GitHub Pages for the site, Cloudflare for sign-in and purchases, Stripe for payments.
   - Removed: All Access Pass, Card Counter Tool, the subscription section, "13 free games", the browser-data liability line.
   - Kept: licence, intellectual property, liability (with the statutory carve-outs), changes, governing law, contact.
   - No marketing phrase (marketing-phrases.js).
5. privacy/index.html: the retention table gains "Your upgrade discount code, held by our Cloudflare Worker: up to 90 days, or until it is used or replaced", and the "nothing of ours beyond the short-lived copies" sentence stays true. scripts/test-privacy-kv.js: collects every KV key prefix the Worker writes (put calls with a template key) and fails if the Privacy Notice's retention table does not name each; a mutation adding a new prefix to a stub must fail it.
6. PROJECT.md: §Pricing (Annual is a one-off 12-month pass; the new price ID; the old subscription price kept for recognition), §Access & Purchase Flow (365-day rule as a list), Open Item 4 (Terms read through, 21 Dec 2026, except the trader address), Open Item 6 (closed: coupons checked 17 Dec, no minimum), Open Item 9 (closed: removals filed 15 Dec), §Compliance (the purchase notice), §Technical Stack, User data (upgrade-promo 90 days). payment-config.md: the 365-day list and the expiry.
7. Run node scripts/build.js, the build check and every test; mutations: remove the notice from one course page (test fails), add a fake KV prefix (test fails), both restored; check a course page, a locked lesson, the hub and the account page at 390px.

DO NOT TOUCH: course prices, tiers and links other than Annual; Lifetime; the upgrade-credit amounts and thresholds; Stripe (Jon's side is done); the Terms' trader-identity clause beyond its current wording.

SUCCESS CONDITION:
- Every test passes, including test-price-map.mjs, test-purchase-notice.js and test-privacy-kv.js; the build check is clean.
- `grep -c "All Access\|Card Counter\|13 free games" terms/index.html` gives 0.
- `grep -c "price_1Up4NF5tIQAZCUbi7MyK0Hly" cloudflare-worker/worker.js` gives at least 2 (PRICE_MAP and the 365-day list); `grep -c "5kQ4gs9ff8xN9J18iRcwg0R" assets/pricing.js cloudflare-worker/worker.js` gives 1 for each.
- The report says worker.js changed and gives the commit for Jon to paste, and tells Jon to deactivate the old Annual subscription link (https://buy.stripe.com/4gMcMY4YZdS7bR9gPncwg0n) only after the paste.

STOP IF: the Worker treats a one-off Premium payment in any way other than the 365-day rule (report how); a buy section is drawn somewhere no shared builder or mw-auth.js reaches (report where); writing the Terms needs a legal choice the contract does not make (report it; the trader-identity clause in particular stays as it is until Jon decides).
```

## Q65. Three loose ends from Q62–Q64: the off-table Rule 4 example, the purchase notice on every direct payment link, and the Premium Bonds article's draw from the table (CC implements)

```
TASK: Correct the Rule 4 pages' "13/8 is not on the table" example and check every such claim against the engine; give every direct Stripe link on the site the purchase notice, enforced by a test of links rather than of sections; and make the Premium Bonds article name its draw from assets/tax-rates.js.

ROOT CAUSE:
- Horse Racing Module 5 and tools/rule-4-calculator say "A price between two rows, such as 13/8, is not on the table". 13/8 is 2.625 decimal, inside the 8/5 to 7/4 band (2.6 to 2.75), and the racing engine gives it 35p (test-racing-engine.js checks 13/8 at 35p). The pages typed a claim the engine contradicts. Prices that really fall between two bands include 3/16 and 4/15 (the engine reports both as off the table).
- Q64's purchase notice is placed in buy sections, but a Stripe link can sit outside one: every course page's "Want every course? MathsWins Premium" link goes straight to the Lifetime Payment Link with no notice. Q64's test looks for sections, so it can't see this.
- The Premium Bonds article types "December 2026" in its prose (its own header comment says to update it by hand when the table moves), while its figures come from the table by path. When NS&I's next draw goes into the table, the figures change and the sentence doesn't.

CLASS CHECK: Yes, all three. (1) A typed claim about the Rule 4 table: claims about which prices are on it belong to the engine; the test checks any price a racing page calls "not on the table" with mwRacing.rule4. (2) The notice must go with every payment link, wherever it sits: the test should check every <a data-link> pointing at buy.stripe.com (after build-pay-links.js), not each kind of section. (3) A dated fact typed beside figures read from the table: the draw goes into premiumBonds (it is already there as the draw month) and is read by path, like the figures.

EXACT CHANGE:
1. scripts/data/lessons/horse-racing/05.js and tools/rule-4-calculator/index.html: the example becomes 4/15 (between 1/4 and 2/7), or 3/16; scripts/test-racing-tools.js reads each racing page and lesson for "such as X/Y" or "X/Y ... not on the table" and checks mwRacing.rule4(X, Y).offTable is true. The Rule 4 article gets the same check if it makes such a claim.
2. The purchase notice on direct links: the "Want every course?" line on every course page (and any other <a data-link> to buy.stripe.com outside a buy section, if CC finds one) carries the notice partial, or the line links to the Academy hub's Premium section instead of to Stripe (CC's choice: linking to the hub is simpler and keeps one place to buy Premium; say which). scripts/test-purchase-notice.js is rewritten to check every built page: each <a data-link> whose href is a Stripe Payment Link has the notice in the same buy box (its nearest ancestor carrying data-buy, or a sibling the partial marks), and fails otherwise. Mutation: remove the notice from one course page's tier box: fails; restored.
3. scripts/data/articles/premium-bonds-odds-explained.js: the draw is read by path (premiumBonds.draw or the table's field for it, through the `tax` mechanism), with no typed month; drop the header comment's manual-update instruction. If the article build cannot put a text field from the table into prose, add that to scripts/tax-figures.js for text values (shared by lessons and articles) with a test, rather than typing it.
4. Run node scripts/build.js, the build check and every test; check Module 5, the Rule 4 calculator and one course page at 390px.

DO NOT TOUCH: the Rule 4 table and engine; the notice's wording; prices and links; the Premium Bonds figures.

SUCCESS CONDITION:
- `grep -rn "such as 13/8" scripts tools academy` finds nothing; test-racing-tools.js fails if a page claims an on-table price is off it (shown by a mutation putting 13/8 back, restored).
- test-purchase-notice.js checks links, not sections, and passes; the mutation fails.
- The Premium Bonds article's built page shows the draw month from the table; changing the table's draw in a scratch copy changes the page.
- Every test passes; the build check is clean; no horizontal scroll at 390px.

STOP IF: a direct Stripe link exists on a page no builder or shared script reaches (report where); the table holds no draw field for Premium Bonds in a form the article can read (report its shape before adding one).
```

## Q66. Swap the Annual Premium link to the one-off pass's working link (CC implements; Worker change) — after Q65, or before it if Q65 is still running

```
TASK: Replace the Annual Premium Payment Link https://buy.stripe.com/5kQ4gs9ff8xN9J18iRcwg0R with https://buy.stripe.com/bJe3co0IJ4hx6wP8iRcwg0S in assets/pricing.js and the Worker's ANNUAL_LINK, everywhere either holds it.

ROOT CAUSE: The link Q64 installed (…0R, created 21 Dec 2026 11:06) was attached in Stripe to the yearly subscription price, not to the one-off pass price price_1Up4NF5tIQAZCUbi7MyK0Hly; when Jon archived the yearly price, Stripe deactivated it. Every "Get Annual" button now leads to a dead link. Jon created a new link from the one-off price on 21 Dec 2026 (…0S).

CLASS CHECK: No: a data correction. The link is held in pricing.js (the one place for the site) and the Worker's copy, which test-price-map.mjs checks against pricing.js; changing both and running that test is the whole fix.

EXACT CHANGE:
1. assets/pricing.js: links.annual = 'https://buy.stripe.com/bJe3co0IJ4hx6wP8iRcwg0S'.
2. cloudflare-worker/worker.js: ANNUAL_LINK = the same.
3. Any test that types the old link (test-price-map.mjs, test-upgrade-credit.mjs) follows; node scripts/build.js rewrites every data-link href.
4. Run the build check and every test.

DO NOT TOUCH: price IDs, PRICE_MAP, PREMIUM_365_DAY_PRICES, the Lifetime link, any other link.

SUCCESS CONDITION:
- `grep -rn "5kQ4gs9ff8xN9J18iRcwg0R" --exclude-dir=docs .` finds nothing; `grep -c "bJe3co0IJ4hx6wP8iRcwg0S"` gives 1 in assets/pricing.js and 1 in cloudflare-worker/worker.js.
- Every test passes; the build check is clean.
- The report says worker.js changed and gives the commit for Jon to paste.

STOP IF: the old link appears anywhere a generator does not reach (report where).
```

## Q67. Premium Bonds pages name their draw from the table, with a check that every page names the table's draw (CC implements) — after Q66

```
TASK: Make the four Premium Bonds modules read the draw month from assets/tax-rates.js as the article now does, and add a test that fails if any page names an NS&I draw other than the table's.

ROOT CAUSE: #128 moved the Premium Bonds article's draw month to the table, but the four modules in scripts/data/everyday/premium-bonds/ still type "December 2026", and the article's NS&I source is the December 2026 press release by name. When the table moves to a later draw, the figures follow and these words don't.

CLASS CHECK: Yes: the same typed date in five places beside figures read from the table. The fix is the shared path #128 used for the article (the draw read by path), applied to the modules, plus one test across every page that quotes NS&I's figures: the source and the prose must name the table's draw. The source's title and address stay typed (they are the document that was read), but the test makes them fail when the table moves, so they are updated with it.

EXACT CHANGE:
1. scripts/data/everyday/premium-bonds/01.js to 04.js: every "December 2026" draw reference comes from the table by the path the article uses; no typed draw month remains in their prose.
2. A test (in scripts/test-tax-rates.js or a new scripts/test-bonds-draw.js): every built page that reads premiumBonds figures, and its sources list, names only the table's draw month and year; a scratch change of the table's draw makes it fail until the sources are updated.
3. Mutation: type "November 2026" into one module's prose: the test fails; restored.
4. Run node scripts/build.js, the build check and every test.

DO NOT TOUCH: the figures and the engine; the article's other text; other topics.

SUCCESS CONDITION:
- `grep -rn "December 2026" scripts/data/everyday/premium-bonds` finds nothing.
- The new test passes now and fails under the mutation.
- Every test passes; the build check is clean.

STOP IF: a page names a draw for another reason (a history of rate changes, say), in which case report it and leave it typed with a stated exception in the test.
```

## Q68. Six free calculators from course tools: odds converter, Kelly, lottery odds, roulette odds, blackjack strategy, options profit (CC implements)

```
TASK: Add six free tool pages that mount existing course tools, as the racing calculators do (#125): tools/odds-converter (odds), tools/kelly-criterion-calculator (stake), tools/lottery-odds-calculator (lines), tools/roulette-odds-calculator (wheel), tools/blackjack-strategy-calculator (bjplay) and tools/options-profit-calculator (optpayoff).

ROOT CAUSE: Jon wants more people reaching the site (20 Dec 2026). Calculators searched for by name are the site's best route in, and six tested course tools answer common searches but sit only inside modules, five of them paid, which search engines mostly can't use. (An implied probability calculator was considered as a seventh page; the odds tool already gives the implied probability, so a second page would mount the same tool to the same purpose. It is covered by the odds converter's title, text and FAQ instead.)

CLASS CHECK: Not a bug; new pages on the shared layer. Each page mounts its course tool with <section class="tool" data-tool="<name>"> and loads /assets/tool-numbers.js, /assets/lesson-tools.js, then the engine and tools file the tool's lesson loads (TOOLS in build-lessons.js says which), as tools-list.md requires. No page keeps arithmetic of its own; a figure a page needs that an engine lacks goes into that engine, with a test.

EXACT CHANGE:
1. Six pages, each built as tools-list.md requires and modelled on tools/each-way-calculator/index.html (three generated marker pairs, WebApplication and FAQPage JSON-LD, title, description, canonical, Open Graph and twitter tags, LESSON-LINKS markers). Titles start with the searched words, under 60 characters with " | MathsWins":
   - "Odds converter: fractional, decimal and implied probability"
   - "Kelly criterion calculator: stake size and bankroll growth"
   - "Lottery odds calculator: chances for any draw"
   - "Roulette odds calculator: chances, payouts and house edge"
   - "Blackjack strategy calculator: the best play for any hand"
   - "Options profit calculator: payoff and break-even at expiry"
   Shorten any that breaks test-seo.js's limit, keeping the searched words first. Descriptions under 155 characters, factual.
2. Below each calculator: plain-English teaching of what it works out, every term explained, one or two worked examples taken from the matching module's own examples and figures (odds: Sports Betting Module 1; Kelly: Sports Betting Module 10; lottery: Lottery Module 1; roulette: Roulette Module 1; blackjack: Blackjack Module 1; options: Options Module 1), not new figures; a FAQ of 4 to 6 factual questions (the odds converter's covers implied probability and how a bookmaker's prices add to more than 100%); a link to the course.
   Content limits, each stated on its page:
   - Kelly: it needs the bettor's own chance, and gives growth only when that chance is truly better than the price's; with no edge the Kelly stake is nothing. No claim that any staking plan wins.
   - Lottery: every line has the same chance; nothing about lucky, hot or due numbers except that they make no difference.
   - Roulette: the edge on each bet as the module gives it; no system beats it (with a link to the Roulette module on systems).
   - Blackjack: the rules the tool assumes, stated above the calculator as the tool states them; that the best play still loses on average against a house edge.
   - Options: the payoff at expiry only, as the tool works it; no recommendation of any trade.
3. Notices through PAGE_PARTIALS in build-partials.js: the gambling notice on the odds, Kelly, lottery, roulette and blackjack pages; the risk and not-financial-advice notices on the options page, as academy/options carries them.
4. scripts/data/tools.js: six entries; section 'betting' for the first five and the section the crypto and options-style tools use for options (or 'betting' with alsoIn if no finance-trading section exists: report which); each with lessons: odds sports-betting/1; Kelly sports-betting/10; lottery lottery/1; roulette roulette/1; blackjack blackjack/1; options options/1. Run node scripts/build.js.
5. Tests: each page's typed worked figures checked against the engine in the course's tool test (test-betting-tools.js for odds and Kelly, test-lottery-tools.js, test-casino-tools.js, test-blackjack-tools.js, test-options-tools.js), each page mounts its tool and loads no arithmetic of its own, and none says "guaranteed profit", "value bet", "sure thing", "beat the bookies", "beat the casino", "lucky numbers" (except where saying they make no difference) or "winning system".
6. sitemap.xml (six addresses), PROJECT.md §Catalogue, directory-structure.md (six folders).
7. Run the build, the build check and every test; mutate one typed worked figure on one page and see its test fail, restored; check the six pages at 390px.

DO NOT TOUCH: the course tools and engines (except a missing figure, as CLASS CHECK says); the courses and their modules; other tool pages; the existing overround page.

SUCCESS CONDITION:
- Every test passes, including test-seo.js, test-tool-cards.js, test-lesson-links.js and the five course tool tests; the build check is clean.
- The tools hub shows six new cards, with counts updated by the generator.
- Each module named in step 4 shows a link to its calculator.
- No horizontal scroll at 390px.

STOP IF: a course tool needs changes to work outside a lesson page (report what; the fix goes in lesson-tools.js or the course's tools file for both uses, not in the page); a module's example figure differs from the engine's (report both); a module has no example that suits a free page; a tool's assumed rules or defaults are not stated anywhere the page can quote; no tools.js section suits the options page.
```

## Q69. Tools hub: the Crypto filter button names trading too (CC implements) — after #131 merges

```
TASK: Rename the tools hub's "Crypto" filter button to "Crypto & trading", to match the section heading it filters.

ROOT CAUSE: #131 put the options profit calculator in the crypto section, whose heading on tools/index.html reads "Crypto & trading", but the filter button that shows that section still reads "Crypto", so a visitor looking for the options tool has no button that names it.

CLASS CHECK: Local. One hand-written label in tools/index.html (line 118 at #131) disagrees with one hand-written heading on the same page; neither is generated from scripts/data/tools.js, and no other page has filter buttons.

EXACT CHANGE: tools/index.html: the button with onclick="filterTools('crypto')" reads "Crypto &amp; trading". The filter key 'crypto' and the section key stay as they are.

DO NOT TOUCH: the filter script and its keys; scripts/data/tools.js; the generated cards and counts; every other page.

SUCCESS CONDITION:
- `grep -n "filterTools('crypto')" tools/index.html` shows "Crypto &amp; trading".
- The button still shows the crypto section's cards, options profit calculator included.
- The filter row has no horizontal scroll at 390px.
- Every test passes; the build check is clean.

STOP IF: the longer label makes the filter row wrap badly or scroll at 390px (report a screenshot; "Crypto & markets" or similar is Jon's call); the button text turns out to be generated.
```

## Q70. Two Learn articles: converting odds, and the Kelly criterion (CC implements)

```
TASK: Write and build two Learn articles to the article standard, learn/how-to-convert-odds and learn/kelly-criterion-explained, each linking to its free calculator (#131) and the modules that teach it.

ROOT CAUSE: Jon wants more people reaching the site (20 Dec 2026). The odds converter and Kelly calculator answer the "calculator" searches; an article answers the "how to" and "explained" searches for the same subjects, giving each a second way in from search, linked both ways.

CLASS CHECK: Not a bug; new content on the shared article build (article-standard.md). Every figure through inputs and results, worked in checked maths boxes; no arithmetic outside the build; sources as the standard requires.

EXACT CHANGE:
1. scripts/data/articles/how-to-convert-odds.js:
   - title "How to convert odds: fractional, decimal and implied probability | MathsWins", shortened to under 60 keeping "How to convert odds" first;
   - sections: what fractional and decimal prices say (profit per stake against returns per stake); fractional to decimal and back, including a price with no exact short fraction, as Sports Betting Module 1 works it; implied probability from either; profit and returns on a stake; a trap: why the implied chances of a whole market add to more than 100%, in a paragraph, linking to overround-explained rather than repeating it; American (moneyline) prices only if Module 1 or the betting engine covers them, otherwise left out and not mentioned;
   - worked examples from Sports Betting Module 1's own figures;
   - hub betting; related: tools odds-converter and overround, course sports-betting, lessons sports-betting/1 and sports-betting/2.
2. scripts/data/articles/kelly-criterion-explained.js:
   - title "The Kelly criterion explained: how much to stake | MathsWins", shortened to under 60 if needed;
   - sections: the question Kelly answers (a share of a bankroll, not a stake in pounds); edge and odds, and the formula; a worked example from Sports Betting Module 10; why staking more than Kelly grows more slowly and, beyond twice Kelly, shrinks the bankroll; half Kelly and what an over-confident chance does, as the module shows it; with no edge, stake nothing; where it comes from, in a sentence, cited (Kelly's 1956 paper);
   - worked examples from Sports Betting Module 10's own figures; nothing that says or implies the reader has an edge;
   - hub betting; related: tool kelly-criterion-calculator, course sports-betting, lessons sports-betting/10 and sports-betting/12.
3. Each article: sources as `sources` with publisher, title, url and checked date (Kelly: J. L. Kelly Jr., "A New Interpretation of Information Rate", Bell System Technical Journal, 1956, at a stable address for the paper); a factual claim with no source is cut; a FAQ of 4 to 6 questions; a closing line saying it is not advice; the gambling notice on both through PAGE_PARTIALS.
4. Run node scripts/build.js (Learn hub cards and module links are generated); sitemap.xml (two addresses); PROJECT.md §Catalogue; directory-structure.md.
5. Run the build check and every test; check both pages at 390px.

DO NOT TOUCH: the calculators, the course and its modules, the engines; other articles, overround-explained included.

SUCCESS CONDITION:
- Every test passes, including test-articles.js, test-seo.js and test-lesson-links.js; the build check is clean.
- The Learn hub shows both articles under betting.
- Sports Betting Modules 1, 2, 10 and 12 each show a link to the article that names them.
- Neither page uses a phrase in marketing-phrases.js, and neither says a reader can expect to win.
- No horizontal scroll at 390px.

STOP IF: a module's figure differs from the engine's (report both); a section needs a figure no module or engine works (report which, rather than adding arithmetic); no stable address for Kelly's paper can be found (report what was found; the citation may then name the journal issue without a link only if the article standard allows it); a title cannot fit under 60 characters with its searched words first.
```

## Q71. Seven more free calculators from course tools (CC implements) — after Q70

```
TASK: Add seven free tool pages that mount existing course tools, as Q68 (#131) did: tools/martingale-calculator (martingale), tools/asian-handicap-calculator (asian), tools/lay-bet-calculator (exchange), tools/hedge-bet-calculator (hedge), tools/position-size-calculator (possize), tools/black-scholes-calculator (bsprice) and tools/apy-calculator (apycalc).

ROOT CAUSE: Jon wants more people reaching the site (20 Dec 2026). These seven tested course tools answer common searches by name ("martingale calculator", "Asian handicap calculator", "lay bet calculator", "hedge bet" and "cash out calculator", "position size calculator", "Black-Scholes calculator", "APY calculator") but sit only inside paid modules.

CLASS CHECK: Not a bug; new pages on the shared layer, exactly as Q68: each mounts its course tool with <section class="tool" data-tool="<name>"> and loads /assets/tool-numbers.js, /assets/lesson-tools.js, then the scripts TOOLS in build-lessons.js lists for that tool. No page keeps arithmetic of its own; a figure a page needs that an engine lacks goes into that engine, with a test.

EXACT CHANGE:
1. Seven pages, built as tools-list.md requires and modelled on the #131 pages. Titles start with the searched words, under 60 characters with " | MathsWins":
   - "Martingale calculator: losing runs and stakes"
   - "Asian handicap calculator: how each line settles"
   - "Lay bet calculator: liability and commission"
   - "Hedge bet calculator: cash out and lock in a result" (the page's text says that "cash out" here means hedging at the prices given, not a bookmaker's offer)
   - "Position size calculator: risk per trade"
   - "Black-Scholes calculator: option price"
   - "APY calculator: APR, APY and compounding"
   Shorten any that breaks test-seo.js's limit, keeping the searched words first. Descriptions under 155 characters, factual.
2. Below each calculator: plain-English teaching of what it works out, every term explained, one or two worked examples from the matching module's own figures (martingale: Roulette Module 2; Asian handicap: Sports Betting Module 9; lay bet: Sports Betting Module 13; hedge: Sports Betting Module 15; position size: Trading Module 3; Black-Scholes: Options Module 4; APY: Crypto Trading Module 9), a FAQ of 4 to 6 factual questions, a link to the course.
   Content limits, each stated on its page:
   - Martingale: the chance of the losing run that ends a session and what it costs, as the module shows; no staking system changes the edge.
   - Lay bet and hedge: no claim of guaranteed or risk-free profit; a hedge fixes a result at the prices given and costs the margin on the second bet.
   - Position size: it limits the loss if the stop is hit; a stop can be passed through (gaps, slippage) as the module says.
   - Black-Scholes: the model's assumptions as the module states them; a model price, not a forecast.
   - APY: a stated rate is not a promise; a fixed cost against compounding as the module works it; no comparison of named products.
3. Notices through PAGE_PARTIALS: the gambling notice on the four betting and casino pages; the risk and not-financial-advice notices on position size and Black-Scholes, as their academy pages carry them; the crypto, risk and not-financial-advice notices on APY, as academy/crypto-trading carries them.
4. scripts/data/tools.js: seven entries, the four betting pages in 'betting', the other three in 'crypto' (the hub's "Crypto & trading"); each with lessons: martingale roulette/2 (and roulette/3 if it fits); asian sports-betting/9; lay sports-betting/13; hedge sports-betting/15; position size trading/3; Black-Scholes options/4; APY crypto-trading/9. Run node scripts/build.js.
5. Tests: each page's typed worked figures checked against the engine in its course's tool test (test-casino-tools.js, test-betting-tools.js, test-trading-tools.js, test-options-tools.js, test-crypto-tools.js); each page mounts its tool and loads no arithmetic of its own; none uses a phrase in marketing-phrases.js or says "guaranteed profit", "risk-free", "sure thing", "winning system" or "beat the bookies".
6. sitemap.xml (seven addresses), PROJECT.md §Catalogue, directory-structure.md (seven folders).
7. Run the build, the build check and every test; mutate one typed worked figure on one page and see its test fail, restored; check the seven pages at 390px.

DO NOT TOUCH: the course tools and engines (except a missing figure, as CLASS CHECK says); the courses and their modules; other tool pages; the hub's filter buttons.

SUCCESS CONDITION:
- Every test passes, including test-seo.js, test-tool-cards.js, test-lesson-links.js and the five course tool tests; the build check is clean.
- The tools hub shows seven new cards in the right sections, counts updated by the generator.
- Each module named in step 4 shows a link to its calculator.
- No horizontal scroll at 390px.

STOP IF: a course tool needs changes to work outside a lesson page (report what; the fix goes in lesson-tools.js or the course's tools file, not the page); a module's figure differs from the engine's (report both); a tool's assumptions are not stated anywhere the page can quote; a page's subject would need advice wording to explain (report the sentence).
```

## Q72. The lesson test checks every {tax year} sentence (CC implements) — after Q71, or any time

```
TASK: Make test-lessons.js check that every sentence built from a content file's `{tax year}` shows the table's tax year, including sentences that hold no other figure.

ROOT CAUSE: CC reported on #130 (21 Dec 2026) that the lesson test re-checks a built sentence only when it holds a {{figure}}, so a sentence whose only filled part is `{tax year}` is never compared with the table. fill() writes it from the table today, so nothing wrong is shown, but a change to how it is written would go unseen.

CLASS CHECK: Yes, in the shared check: the gap is in the comparison test-lessons.js runs for every lesson, not in any one lesson. The fix is there (or in scripts/content-checks.js if the article check has the same gap; report whether it does, and fix it in the shared check if so).

EXACT CHANGE:
1. scripts/test-lessons.js (or the shared check in content-checks.js): every text in a content file that contains `{tax year}` is found in the built page with the table's year in its place.
2. Mutation: make fill() write a fixed wrong year for `{tax year}` in a scratch copy; the test fails; restored.
3. Run the build check and every test.

DO NOT TOUCH: fill(), the content files, tax-rates.js, the built pages.

SUCCESS CONDITION: the new check passes now and fails under the mutation; every test passes; the build check is clean.

STOP IF: the check finds a page showing a wrong year now (report it; don't fix content in this contract); the article build has the same gap and fixing it there needs changes beyond the shared check.
```

## Q73. Car finance maths: a free Everyday topic, five modules (CC implements) — after Q72

```
TASK: Build a free Everyday Maths topic, everyday/car-finance, of five modules on the maths of hire purchase (HP) and personal contract purchase (PCP), with the money engine gaining the payment for a loan with a final lump sum (a balloon).

ROOT CAUSE: Jon wants more people reaching the site and chose car finance as the next free topic after Premium Bonds (21 Dec 2026). How PCP and HP are priced, and why a lower monthly payment can cost more, is widely searched and is pure loan arithmetic the site already has, except the balloon.

CLASS CHECK: Not a bug. New content on the shared free series (lesson-standard.md §Free series), and one new function in the shared engine, not in a lesson or a page: the balloon payment goes in /assets/money-engine.js with a test, so the later PCP calculator (Q74) and these modules use one sum.

EXACT CHANGE:
1. /assets/money-engine.js: `paymentWithBalloon(loan, rate, periods, balloon)`, the level monthly payment that, with a final lump sum `balloon` paid with the last payment, clears `loan` at monthly rate `rate`; rounded to the penny as `payment` is, with the same last-payment handling where `repay` needs it. scripts/test-money-engine.js: checked against a month-by-month loop for many loans, rates, terms and balloons; a balloon of 0 gives `payment`'s answer; a 0% rate gives (loan − balloon) ÷ periods.
2. A formula function if the lesson build needs one to show the balloon payment (added once to FUNCTIONS in build-lessons.js and FORMULA_FUNCTIONS in test-lessons.js, as the standard says), or the payment worked as a result from its parts; CC's choice, stated in the report.
3. scripts/data/everyday.js: topic { slug: 'car-finance', title: 'Car finance maths', modules: 5, description (factual, under 155 characters), notices: ['debt-notice'], related tools: [] until Q74 }.
4. scripts/data/everyday/car-finance/01.js to 05.js, to the lesson standard. One example car runs through every module, stated as invented: a price of £18,000, a deposit of £2,000, 48 monthly payments, an APR of 9.9% (effective, turned into a monthly rate through monthlyRate, as PROJECT.md §Catalogue says APRs are), a PCP final payment (the guaranteed minimum future value) of £7,500, an option-to-purchase fee of £10, a mileage allowance of 8,000 a year and an excess-mileage charge of 10p a mile. Every other figure is a result.
   - Module 1, What a car loan costs: the amount borrowed, the monthly rate from the APR, the HP payment, the total amount payable and the total interest; what APR includes (required fees) and what it doesn't. Source: FCA Handbook CONC (the APR rules).
   - Module 2, Hire purchase: the car is the lender's until the last payment and the option fee; at the same APR an HP and a personal loan for the same amount cost the same, and the differences are legal (ownership, voluntary termination), not arithmetic. Source: MoneyHelper on HP.
   - Module 3, PCP and the balloon: the PCP payment from paymentWithBalloon; why it is lower than HP's; why the PCP's total interest is higher at the same APR (the balloon is owed, and charged interest, for the whole term); the three choices at the end (pay the balloon and fee, hand the car back, part-exchange), and equity as the car's value at the end less the balloon, with two invented end values, one above and one below the balloon. Sources: MoneyHelper on PCP.
   - Module 4, Ending early and going over the miles: the voluntary termination right (Consumer Credit Act 1974 sections 99 and 100: the hirer may end an HP or PCP agreement by returning the goods and paying up to half the total amount payable, less what is paid, plus arrears); the month in which each example agreement reaches half, worked from its payments (late for the PCP, because the balloon counts in the total amount payable); the excess-mileage charge for an invented overrun. Sources: legislation.gov.uk for sections 99 and 100; MoneyHelper.
   - Module 5, Comparing deals: the monthly payment is not the cost; the net cost of each way to have the example car for four years (total paid, less what is owned at the end, at an invented end value stated as such); a longer term or bigger balloon lowers the payment and raises the interest, worked; a trap: comparing two deals by payment alone.
   No product, lender or dealer is named or recommended; the topic says it teaches the arithmetic and leaves the choice to the reader. It does not cover motor finance commission claims or redress: the FCA withdrew its redress scheme on 15 December 2026 and the position is changing; the topic says nothing about it.
5. Practice sets of 4 to 6 questions per module, every answer a result or a fixed option.
6. Run node scripts/build.js (topic page, hub card, sitemap as the free series does); PROJECT.md §Catalogue (the topic and its five modules) and §Roadmap; directory-structure.md (everyday/car-finance/).
7. Run the build check and every test; check the five modules and the topic page at 390px.

DO NOT TOUCH: the existing money-engine functions and the seven money tools; other topics; tax-rates.js; any tool page.

SUCCESS CONDITION:
- Every test passes, including test-money-engine.js (with the new checks), test-lessons.js, test-everyday.js, test-everyday-hub.js and test-seo.js; the build check is clean.
- The Everyday hub shows Car finance maths with five modules; each module builds open, with the debt notice.
- No page names a lender, dealer or product, uses a phrase in marketing-phrases.js, or mentions commission claims.
- No horizontal scroll at 390px.

STOP IF: the balloon payment's month-by-month check disagrees with the closed form by more than a penny on any case (report the case); a lender's real method of charging the balloon (paid with the last payment, or a month after) would change the module's figures and the sources don't settle which to teach (report both, and Jon decides); a source above can't be reached or doesn't say what the module needs; a module needs a figure no input or engine gives.
```

## Q74. A free PCP and HP calculator (CC implements) — after Q73

```
TASK: Add tools/car-finance-calculator, a free tool page that works out the HP and PCP payments, totals and the half point for any car, price, deposit, term, APR and final payment, through the money engine, mounted the same way in Car finance Module 3.

ROOT CAUSE: "PCP calculator" and "car finance calculator" are common searches; Q73 teaches the sums but gives no tool to try other figures.

CLASS CHECK: Not a bug. A new tool on the shared layer: registered as `carfinance` in a new /assets/car-tools.js with /assets/lesson-tools.js, doing no sums of its own (every figure from money-engine.js: monthlyRate, payment, paymentWithBalloon), mounted on the free page with <section class="tool" data-tool="carfinance"> and on Car finance Module 3 as its lesson tool, so the page and the module run one tool.

EXACT CHANGE:
1. /assets/car-tools.js: the `carfinance` tool: inputs price, deposit, months, APR (its hint says an APR is an effective yearly rate) and final payment (0 for HP); shows, in maths boxes with plain-English lines, the monthly rate, the payment, the total amount payable, the total interest, and the month the payments reach half the total amount payable; states its assumptions above the inputs (the final payment is made with the last monthly payment; fees beyond those typed are not included). Percentages through percent(); a typed 0% APR is 0.
2. build-lessons.js TOOLS: the tool and its scripts; Car finance Module 3's content file gains `tool: { name: 'carfinance', intro }`.
3. tools/car-finance-calculator/index.html, built as tools-list.md requires, title "Car finance calculator: PCP and HP payments | MathsWins" (shortened if needed, searched words first), teaching text and worked examples from Car finance Modules 1 and 3's own figures, a FAQ of 4 to 6 factual questions, the debt notice through PAGE_PARTIALS, a link to the topic. A GOV.UK or legislation.gov.uk link on voluntary termination, as tools-list.md asks for a scheme or entitlement.
4. scripts/data/tools.js: an entry in 'debt-savings' (alsoIn 'popular' if Jon agrees in his reply to this contract's report; default no), lessons car-finance/1 and car-finance/3; everyday.js car-finance related tools: ['car-finance-calculator']. Run node scripts/build.js.
5. A test (scripts/test-car-tools.js, or in test-money-tools.js): the tool on many inputs, every line of working gives the result shown (working-check.js); the page's typed worked figures against the engine; the page carries no arithmetic of its own and no lender's name.
6. sitemap.xml, PROJECT.md §Catalogue, directory-structure.md, tools-list.md's line listing the money tools if it should name this one.
7. Run the build, the build check and every test; mutate one worked figure on the page and see the test fail, restored; check the page and Module 3 at 390px.

DO NOT TOUCH: the engine's existing functions; the seven existing money tools; other topics and pages.

SUCCESS CONDITION:
- Every test passes, the new test included; the build check is clean.
- The tools hub shows the new card; Car finance Modules 1 and 3 link to it and it links back; Module 3 runs the same tool.
- No horizontal scroll at 390px.

STOP IF: the tool needs a sum the engine lacks (report it; it goes in the engine with a test, not in car-tools.js); Q73's figures and the tool's disagree; lesson-tools.js needs a change for an Everyday lesson to carry a tool (report what).
```

## Q75. Car finance Module 3: source the "47 payments" sentence (CC implements) — after #139

```
TASK: Give the sentence in Car finance Module 3 that says many PCP quotes show 47 monthly payments with the final payment in month 48 a cited source, as the topic's other real-world claims have.

ROOT CAUSE: #138 added the sentence Jon approved (21 Dec 2026) without a source; every other claim in the topic about how agreements work is cited, and PROJECT.md §Content Currency asks that real-world rules be cited in-page.

CLASS CHECK: Local. One uncited sentence in one content file; the topic's citation mechanism works and is used everywhere else in it.

EXACT CHANGE: scripts/data/everyday/car-finance/03.js: cite the sentence to a lender's published PCP representative example showing 47 monthly payments over a 48-month term (PC found Lloyds Bank's PCP page, https://www.lloydsbank.com/car-finance/landing/pcp.asp, which shows "47 x £187.82" over 48 months; CC checks it still says so on the date of the change, and records that date), in the topic's usual citation form. The lender is named only as the source of the example, with no comment on its product. Run node scripts/build.js.

DO NOT TOUCH: the figures, the other modules, the calculator.

SUCCESS CONDITION: the sentence carries a citation to a page that shows a 47-payment, 48-month PCP example; every test passes; the build check is clean.

STOP IF: the Lloyds page no longer shows such an example and no other lender's or regulator's page does (report what was found); naming a lender breaks the topic's "no lender named" test, in which case report it and Jon decides between a test exception for sources and a non-lender source.
```

## Q76. A position size calculator that sizes by the stop (CC implements)

```
TASK: Add tools/position-size-calculator, a free tool page that works out how many units to buy or sell so that a loss at the stop equals the amount the trader chose to risk, through a new sum in the trading engine.

ROOT CAUSE: "Position size calculator" is a common search, and searchers expect to type an account, a share to risk, an entry and a stop and get a number of units. The site's only sizing tool, `possize` (now on tools/risk-per-trade-calculator, #136), works out how much of an account to risk, not how many units that buys; PC's Q71 contract wrongly treated them as the same (21 Dec 2026).

CLASS CHECK: Not a bug; a new sum. It goes in the shared engine, /assets/trading-engine.js, with a test, and a new tool `stopsize` in /assets/trading-tools.js registered with lesson-tools.js and listed in TOOLS in build-lessons.js; the page mounts it, as the other free pages do, and keeps no arithmetic of its own.

EXACT CHANGE:
1. /assets/trading-engine.js: `sizeByStop(account, riskShare, entry, stop, valuePerPoint)`: the amount at risk (account × riskShare), the distance to the stop (|entry − stop|), the units (amount at risk ÷ (distance × valuePerPoint), valuePerPoint defaulting to 1 for shares or coins priced in pounds), the units rounded down to a whole unit and to two decimals (both returned: a whole share, or a fractional coin), the loss at the stop at each rounding, and the position's value at entry. Errors for a stop equal to the entry, a non-positive account or price, or a share outside 0 to 100%. scripts/test-trading-engine.js: against direct arithmetic on many cases, rounding down never risking more than the amount chosen, a long and a short giving the same units for the same distance, valuePerPoint scaling the units inversely.
2. /assets/trading-tools.js: tool `stopsize` with inputs account (£), share of the account to risk (%), entry price, stop price, value of a one-point move per unit (£, default 1, its hint saying what that means for shares, and that for spread bets and CFDs it is the stake per point); shows in maths boxes with plain-English lines the amount at risk, the distance, the units, the loss at the stop after rounding and the position's value at entry; states above the inputs that the sum assumes the trade is closed exactly at the stop, and that a price can jump past a stop (a gap), when the loss is larger. Percentages through percent().
3. build-lessons.js TOOLS: `stopsize`, with title and scripts. It is mounted by no lesson; if test-lessons.js or free-tool-page.js require every tool to belong to a lesson, add it to Trading Module 3 as that module's tool only if the module has none of its own; otherwise STOP.
4. tools/position-size-calculator/index.html, built as tools-list.md requires (free-tool-page.js check), title "Position size calculator: units from your stop | MathsWins" (shortened if needed, searched words first), teaching text, two worked examples with stated, invented figures (a share bought at a price with a stop below; a short with the stop above), a FAQ of 4 to 6 factual questions (including how it differs from the risk per trade calculator, with a link to it), the risk and not-financial-advice notices as academy/trading carries them through PAGE_PARTIALS, a link to the Trading course.
5. scripts/data/tools.js: section 'crypto' (the hub's "Crypto & trading"), lessons trading/3; the risk per trade page's FAQ or teaching text gains one line linking to the new page. Run node scripts/build.js.
6. The page's worked figures checked against the engine in test-trading-tools.js; the tool run on many inputs with working-check.js.
7. sitemap.xml, PROJECT.md §Catalogue, directory-structure.md.
8. Run the build, the build check and every test; mutate one worked figure and see the test fail, restored; check the page at 390px.

DO NOT TOUCH: the engine's existing functions; `possize` and the risk per trade page beyond the one linking line; the Trading modules' content (except step 3's case).

SUCCESS CONDITION:
- Every test passes, including the new engine checks and test-trading-tools.js; the build check is clean.
- The hub shows the new card under Crypto & trading; the two sizing pages link to each other.
- No page says or implies that a stop guarantees the loss.
- No horizontal scroll at 390px.

STOP IF: the shared checks require a free tool to belong to a lesson and Trading Module 3 already has one (report; Jon decides between a module change and a test change); a worked example needs a real share, coin or broker named (it must not).
```

## Q77. Three Learn articles: PCP vs HP, the Martingale system, Asian handicaps (CC implements) — after Q76, or before it

```
TASK: Write and build three Learn articles to the article standard: learn/pcp-vs-hp-explained, learn/martingale-system-explained and learn/asian-handicap-explained, each linking to its free calculator and the modules that teach it.

ROOT CAUSE: Jon wants more people reaching the site. The car finance, Martingale and Asian handicap calculators (#139, #136) answer the "calculator" searches; an article answers the "explained" and "vs" searches for the same subjects, giving each a second way in, linked both ways, as the each-way and Rule 4 pairs do.

CLASS CHECK: Not a bug; new content on the shared article build (article-standard.md). Figures through inputs and results, worked in checked maths boxes, taken from the modules; sources as the standard requires.

EXACT CHANGE:
1. scripts/data/articles/pcp-vs-hp-explained.js: title "PCP vs HP explained: what each costs | MathsWins" (under 60, searched words first); sections from Car finance Modules 2, 3 and 5 and their example car's figures: what each agreement is; the payments and totals side by side; why PCP's interest is higher at the same APR; the three choices at the end of a PCP; the half rule, with the month each reaches half (Module 4); comparing by net cost, not the monthly payment. Sources as the modules cite them (MoneyHelper, legislation.gov.uk sections 99 and 100). hub finance; related: tool car-finance-calculator, lessons car-finance/2, car-finance/3, car-finance/5. Debt notice through PAGE_PARTIALS. No mention of commission claims.
2. scripts/data/articles/martingale-system-explained.js: title "The Martingale system explained: why it fails | MathsWins" (or shorter); sections from Roulette Module 2 (and Module 3 where it fits): the system; why it usually wins a little; the losing run that ends it, its chance and its cost, with the module's figures; table limits; the edge is unchanged by any staking. hub betting; related: tools martingale-calculator and roulette-odds-calculator, lessons roulette/2 and roulette/3. Gambling notice.
3. scripts/data/articles/asian-handicap-explained.js: title "Asian handicaps explained: how each line settles | MathsWins" (or shorter); sections from Sports Betting Module 9: whole, half and quarter lines; settling each, with the module's figures; why a quarter line is two bets; the fair price as the module works it. hub betting; related: tool asian-handicap-calculator, course sports-betting, lessons sports-betting/9. Gambling notice.
4. Each: a FAQ of 4 to 6 questions; a closing line saying it is not advice; examples stated as invented and never put against a real fixture, firm or person.
5. Run node scripts/build.js; sitemap (three addresses); PROJECT.md §Catalogue; directory-structure.md.
6. Run the build check and every test; check the three pages at 390px.

DO NOT TOUCH: the calculators, the courses and topics and their modules, the engines; other articles.

SUCCESS CONDITION:
- Every test passes, including test-articles.js, test-seo.js and test-lesson-links.js; the build check is clean.
- The Learn hub shows the three; each module named links back to its article (at most three links per module, as test-lesson-links.js allows).
- No page uses a phrase in marketing-phrases.js or says a system or bet can be expected to win.

STOP IF: a module's figure differs from the engine's (report both); a module would exceed the three-link limit (report which, and Jon decides which link goes); a section needs a figure no module or engine works.
```

## Q78. Borrowing maths: a free Everyday topic on loans, cards and overdrafts, four modules (CC implements) — after Q77

```
TASK: Build a free Everyday Maths topic, everyday/borrowing, of four modules: representative APR, personal loans and paying them off early, balance transfers and 0% cards, and overdrafts, linking to the existing card-minimum module rather than repeating it.

ROOT CAUSE: Jon wants more people reaching the site and approved credit cards and loans as the next free topic (22 Dec 2026). The site already teaches what paying only a card's minimum costs (Compound interest Module 2, "The minimum"), so a topic on that alone would duplicate it; what is missing is how borrowing is priced and compared: what a representative APR promises, what a shorter loan term saves, what repaying early costs, what a balance transfer fee buys, and what an overdraft costs by the day.

CLASS CHECK: Not a bug; new content on the shared free series (lesson-standard.md §Free series), every sum through /assets/money-engine.js. If a module needs a sum the engine lacks (a daily rate from an effective yearly rate, interest over a number of days), it goes in the engine with a test (as paymentWithBalloon did in Q73), not in a content file.

EXACT CHANGE:
1. scripts/data/everyday.js: topic { slug: 'borrowing', title: 'Borrowing maths', modules: 4, description (factual, under 155 characters), notices: ['debt-notice'], related tools: ['car-finance-calculator', 'debt-snowball', 'compound-interest'] (those that exist) }.
2. scripts/data/everyday/borrowing/01.js to 04.js, to the lesson standard. Every rate, fee and balance is stated as invented, and every other figure is a result. No lender, card or product is named or recommended; the topic teaches the arithmetic and leaves the choice to the reader.
   - Module 1, Representative APR: what an APR is (the total cost of credit as a yearly rate, effective, as PROJECT.md §Catalogue says), what "representative" promises and doesn't (the rate the firm reasonably expects at least 51% of those who take the deal to get; others may be offered more); the payment and total payable on one invented loan at the advertised APR and at a higher offered APR. Source: FCA Handbook CONC 3.5 (the representative APR and representative example rules).
   - Module 2, Personal loans: the same amount over a shorter and a longer term, payment against total interest; paying off early: what is still owed after some payments (balanceAfter), and the most a lender may charge for early settlement, as Consumer Credit Act 1974 section 95A sets it (where the amount repaid early exceeds £8,000 in a year and the rate is fixed: 1% of the amount repaid if more than a year of the agreement remains, 0.5% if a year or less), worked on an invented example above £8,000; that no charge may be claimed under section 95A below that amount. Sources: legislation.gov.uk sections 94, 95 and 95A.
   - Module 3, Balance transfers and 0% cards: a transfer fee as a share of the balance against the interest the old card would charge over the same months, worked from invented rates; the monthly payment that clears the balance within the 0% months (balance ÷ months) against paying less and what is left when the 0% ends; a trap: a fee that costs more than it saves on a small balance or a short period. A link to Compound interest Module 2 for what paying only the minimum costs, instead of repeating it.
   - Module 4, Overdrafts: interest by the day from a yearly rate; the cost of an invented overdraft of a set size for a set number of days, against the same sum on a card or loan at invented rates; that since 2020 an arranged overdraft is charged by a single interest rate with no fixed daily or monthly fees, and that unarranged overdraft prices may be no higher than arranged ones (FCA, high-cost credit review: overdrafts, PS19/16). Source: the FCA's policy statement.
3. Practice sets of 4 to 6 questions per module, every answer a result or a fixed option.
4. Compound interest Module 2 gains no edit; the link is one way, from Borrowing Module 3, unless lesson-links can add the reverse from declarations (report which).
5. Run node scripts/build.js (topic page, hub card, sitemap as the free series does); PROJECT.md §Catalogue and §Roadmap; directory-structure.md (everyday/borrowing/).
6. Run the build check and every test; check the four modules and the topic page at 390px.

DO NOT TOUCH: existing money-engine functions (new ones only, with tests); the other topics, Compound interest Module 2 included; the money tools and their pages; tax-rates.js.

SUCCESS CONDITION:
- Every test passes, including test-money-engine.js (with any new checks), test-lessons.js, test-everyday.js, test-everyday-hub.js and test-seo.js; the build check is clean.
- The Everyday hub shows Borrowing maths with four modules, each built open with the debt notice.
- No page names a lender, card or product, uses a phrase in marketing-phrases.js, or repeats Compound interest Module 2's minimum-payment worked example.
- No horizontal scroll at 390px.

STOP IF: legislation.gov.uk shows section 95A amended or awaiting changes in force that alter the £8,000, 1% or 0.5% figures (report what it says); the FCA's overdraft rules page or PS19/16 says something other than the module needs; how a lender turns a yearly rate into a daily one is not settled by a source and the choice changes a figure by a penny or more (report both ways; Jon decides); the topic's slug or title clashes with an existing page.
```

## Q79. Borrowing Module 3: say why two figures are the same (CC implements)

```
TASK: Add one sentence to Borrowing Module 3 explaining why the balance left on the old card and the saving from the transfer are both the same figure.

ROOT CAUSE: In Module 3 (#143), paying the 0% card's monthly payment on the old card leaves {{left}} owed, and the transfer saves the same amount ({{saving}}, both £1,183.22 at today's figures). They are equal by construction: the monthly payment was set to clear the balance plus the fee, so the old card's leftover equals its interest less the fee, which is the saving. A reader seeing one figure twice is likely to take it for a mistake.

CLASS CHECK: Local. One explanation missing from one module; the figures and the engine are right.

EXACT CHANGE: scripts/data/everyday/borrowing/03.js: after the place the two figures first appear together, one sentence (or a `wonder` box titled with the question a reader would ask) saying they match because the payment was set to clear the balance and the fee, so what is left on the old card is its interest less the fee, the same as the saving. Both figures by their `{{ }}` names, not typed. Run node scripts/build.js.

DO NOT TOUCH: the figures, the inputs and results, the other modules.

SUCCESS CONDITION: the built Module 3 carries the explanation next to the two figures; every test passes; the build check is clean.

STOP IF: the two figures are not equal by construction in the content file (report the formulas); the explanation would need a new result that the nudge test shows is equal only at today's figures.
```

## Q80. Three Learn articles: lay betting, hedging, lottery odds (CC implements) — after Q79

```
TASK: Write and build three Learn articles to the article standard: learn/lay-betting-explained, learn/hedging-bets-explained and learn/lottery-odds-explained, each linking to its free calculator and the modules that teach it.

ROOT CAUSE: Jon wants more people reaching the site. The lay bet, hedge and lottery odds calculators (#136, #131) answer the "calculator" searches; an article answers the "explained" searches for the same subjects and gives each page a second way in, linked both ways.

CLASS CHECK: Not a bug; new content on the shared article build (article-standard.md), as Q77. Figures from the modules, through inputs and results, worked in checked maths boxes; sources as the standard requires.

EXACT CHANGE:
1. scripts/data/articles/lay-betting-explained.js: title "Lay betting explained: liability and commission | MathsWins" (under 60); sections from Sports Betting Module 13: backing and laying; the lay stake and the liability; commission on winnings; the back and lay prices side by side; what an exchange's price implies. hub betting; related: tools lay-bet-calculator and hedge-bet-calculator, lessons sports-betting/13.
2. scripts/data/articles/hedging-bets-explained.js: title "Hedging a bet explained: locking in a result | MathsWins" (or shorter); sections from Sports Betting Module 15: what a hedge does; the stake that equalises the result; what it costs (the margin on the second bet); cash-out as a bookmaker's hedge, as the module explains it; no claim of a guaranteed profit. related: tool hedge-bet-calculator, lessons sports-betting/15.
3. scripts/data/articles/lottery-odds-explained.js: title "Lottery odds explained: how they are worked out | MathsWins" (or shorter); sections from Lottery Module 1 (and Module 2 or 3 where they fit): counting lines; each prize tier's odds; why every line has the same chance; the chance over many draws; the published odds the module cites. hub betting (or finance, as the Lottery course's articles are grouped; report which); related: tool lottery-odds-calculator, lessons lottery/1 and lottery/3.
4. Each: a FAQ of 4 to 6 questions; a closing line saying it is not advice; examples stated as invented and never put against a real fixture, firm or person; the gambling notice through PAGE_PARTIALS.
5. Run node scripts/build.js; sitemap (three addresses); PROJECT.md §Catalogue; directory-structure.md.
6. Run the build check and every test; check the three pages at 390px.

DO NOT TOUCH: the calculators, courses, modules and engines; other articles.

SUCCESS CONDITION:
- Every test passes, including test-articles.js, test-seo.js and test-lesson-links.js; the build check is clean.
- The Learn hub shows the three; each module named links back (at most three links per module).
- No page uses a phrase in marketing-phrases.js, or says a bet, hedge or line can be expected to win.

STOP IF: a module's figure differs from the engine's (report both); a module would exceed the three-link limit (report which; Jon decides); a section needs a figure no module or engine works.
```

## Q81. ISAs and savings tax: a free Everyday topic, four modules (CC implements) — after Q80

```
TASK: Build a free Everyday Maths topic, everyday/isas, of four modules on how savings interest is taxed and what an ISA and a Lifetime ISA change, with the ISA figures added to the tax table so the topic follows it.

ROOT CAUSE: Jon approved ISAs and savings tax as the next free topic (22 Dec 2026). The tax table already works the tax on savings interest (savingsTax, personal savings allowance, starting rate), but holds no ISA figures, and no page teaches when an ISA makes a difference.

CLASS CHECK: Not a bug. New content on the shared free series, and new figures in the one tax table, not in content files: the ISA allowance and the Lifetime ISA figures go into assets/tax-rates.js, sourced and dated, and the modules take them by path (lesson-standard.md §Tax figures), so a change of rules is one edit. Every tax sum through the table's savingsTax; every growth sum through money-engine.js; a sum either lacks goes into it with a test.

EXACT CHANGE:
1. assets/tax-rates.js: `isa: { allowance: 20000 }` and `lifetimeIsa: { limit: 4000, bonus: 0.25, withdrawalCharge: 0.25, propertyCap: 450000, aboveCapCharge: 0.20 }`, each with its GOV.UK source and the date checked (PC's research, 22 Dec 2026: the overall allowance stays £20,000 and the planned £12,000 cash limit was reversed at the Budget of 28 October 2026; the Lifetime ISA charge for a first home above the £450,000 cap is 20% for withdrawals from 29 October 2026, and 25% for other unauthorised withdrawals). CC confirms each against GOV.UK; scripts/test-tax-rates.js checks the new paths load.
2. scripts/data/everyday.js: topic { slug: 'isas', title: 'ISAs and savings tax', modules: 4, description (factual, under 155 characters), notices: [], related tools: ['savings-goal', 'compound-interest'] }.
3. scripts/data/everyday/isas/01.js to 04.js, to the lesson standard, every allowance and rate by path, every balance and rate of interest stated as invented, every other figure a result:
   - Module 1, How savings interest is taxed: the personal savings allowance by band, the starting rate for savings and how other income shrinks it, worked through savingsTax for three invented savers (basic, higher, additional rate).
   - Module 2, When an ISA makes a difference: the balance at which a year's interest at an invented rate reaches the allowance; the rate a taxed account must pay to match a tax-free one at each band; the ISA allowance a year. No verdict on what anyone should do.
   - Module 3, Lifetime ISAs: the bonus on a year's limit; the withdrawal charge on the whole fund, so an unauthorised withdrawal returns less than was paid in (worked); the lower charge on a first home above the price cap, worked the same way. Sources: GOV.UK on Lifetime ISAs. The module says the rules are the table's as of its checked date.
   - Module 4, Tax-free growth over years: the same invented deposit and rate grown for a run of years in an ISA and in a taxed account, the tax worked each year through savingsTax (a loop or engine function with a test, not hand-typed), and the difference.
4. Practice sets of 4 to 6 questions per module, answers results or fixed options.
5. Run node scripts/build.js (topic page, hub card, sitemap); PROJECT.md §Catalogue and §Roadmap; directory-structure.md (everyday/isas/).
6. Run the build check and every test; check the four modules and the topic page at 390px.

DO NOT TOUCH: savingsTax and the table's existing figures (other than adding the two blocks); other topics; the tools; any statement of tax rates after 5 April 2027 (the March tax-year contract will change the table, and these modules will follow it).

SUCCESS CONDITION:
- Every test passes, including test-tax-rates.js, test-lessons.js, test-everyday.js, test-everyday-hub.js and test-seo.js; the build check is clean.
- The Everyday hub shows ISAs and savings tax with four modules, each built open.
- No allowance or Lifetime ISA figure is typed in a content file; a scratch change of `isa.allowance` changes the built pages.
- No page names a provider or product, recommends an account, or uses a phrase in marketing-phrases.js.
- No horizontal scroll at 390px.

STOP IF: GOV.UK shows any of the step 1 figures differently (report what it says); the year-by-year taxed growth needs savingsTax changed; a module would need to state 2027/28 savings rates (it must not; report the sentence).
```
