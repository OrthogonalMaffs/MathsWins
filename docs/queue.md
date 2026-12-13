# Contract queue

Written and kept by Project Claude (PC). Jon starts a run; Code Claude (CC) works through it, merging each pull request as it goes. This file lives only on the branch `pc/queue`, which is never merged.

## How CC runs the queue

1. `git fetch origin`, then read this file as it is on `origin/pc/queue` (PC adds contracts to it; always read the latest).
2. Take the contracts in order, top to bottom.
3. Skip a contract whose head branch already has a merged pull request: `gh api "repos/OrthogonalMaffs/MathsWins/pulls?state=all&head=OrthogonalMaffs:<branch>"` returns one with `merged_at` set. If it has an open one, carry on from where that one stopped.
4. Carry out each remaining contract in full, under CLAUDE.md: state the root cause first, run every test, run its mutations, then open its pull request from PC's branch into `main`. CC pushes nothing: the branch is PC's, already on GitHub.
5. **Merge as you go.** Jon has authorised this for the queue (his run message, which CC quotes in its report, stands for the "merge #N" message CLAUDE.md asks for). Once every success condition holds and the pull request's checks have passed, squash-merge it, then start the next contract. GitHub deletes the branch. If GitHub says the pull request can't be merged cleanly, that is a STOP IF.
6. Later branches may be built on earlier ones, before those were squash-merged. Their trees are what count: a contract says the tree its branch must have, and the merged result must match the tree the contract gives for `main` after the merge.
7. At the first STOP IF, stop the whole run and report. Don't go on to later contracts: they may be built on this one.
8. When none is left, report every pull request opened and merged in this run, one line each, plus anything Jon must do.

---

## Q1. Slots Maths, Modules 1–3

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
