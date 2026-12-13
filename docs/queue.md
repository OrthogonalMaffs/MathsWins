# Contract queue

Written and kept by Project Claude (PC). Jon starts a run; Code Claude (CC) works through it, merging each pull request as it goes. This file lives only on the branch `pc/queue`, which is never merged.

## How CC runs the queue

PC's work sits as a line of commits on the branch `pc/work`, one commit (or more) per contract, each built on the tree the previous contract leaves on `main`. CC lands them one at a time.

1. `git fetch origin`, then read this file as it is on `origin/pc/queue` (PC adds contracts to it; always read the latest).
2. Take the contracts in order, top to bottom. Skip one marked **Done**, and one whose branch (named in its contract) already has a merged pull request: `gh api "repos/OrthogonalMaffs/MathsWins/pulls?state=all&head=OrthogonalMaffs:<branch>"` returns one with `merged_at` set.
3. For each remaining contract: state the root cause first (CLAUDE.md). Check `main`'s tree is the one the contract starts from. Make the contract's branch from `main`, cherry-pick the commits it names, in order, and check the tree it gives. Run the build check, every test and the contract's mutations. Push that branch (it is CC's, so a normal push) and open its pull request into `main`.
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
