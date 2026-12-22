# The lesson standard

How every lesson is written and built. The decision that this is the standard, and the rollout: PROJECT.md §Decisions and §Roadmap. The look of the lesson layer: PROJECT.md §Design System. How a course page is built and gated: `academy-courses.md`.

The standard is the Poker pot-odds pilot Jon approved, as it stood, plus the two rules under "Rules added to the pilot". `scripts/test-lessons.js` checks every built lesson against it.

## Files
- `scripts/data/lessons/<course>/<NN>.js` — one lesson's words and the inputs of its examples. The only file an author edits.
- `scripts/build-lessons.js` — builds `academy/<course>/module-<N>/index.html` from it (a free topic's lessons: see Free series). Supplies the head, the shared stylesheets, the partials, the course's notices, the buy panel and every worked-out number. Never edit a built page by hand.
- Links back to tools and articles: a lesson that a tool (`lessons` in `scripts/data/tools.js`) or an article (`related.lessons`) names gets a "Free tools and articles for this module" block after `</main>`, outside `.paid`, built from those declarations (`scripts/lesson-links.js`); nothing in the lesson's content file declares it.
- The link to the next module: the builder ends every lesson, inside `.paid` after its `next` paragraph, with a link to the next module of its course or topic, or, from the last module, back to the course or topic page (`nextLink()` in `build-lessons.js`, checked by `scripts/test-lesson-next.js`). A content file's `next` text never types a link of its own.
- `scripts/lessons-index.js` — finds the lessons from their content files. Nothing else lists them: no partials list, notice list or sitemap entry is edited when a lesson is added.
- `/assets/lesson.css` — every box, colour and layout rule of a lesson. `/assets/cards.css` — how a playing card looks. `/assets/lesson.js` — shows the lesson or its locked view, and runs its practice set. `/assets/practice-check.js` — the one place a practice answer is marked.
- `scripts/test-lessons.js` — the standard, as a test. Access is tested in `cloudflare-worker/test-access-ladder.mjs`.

## The order of a lesson
The opening, before the first section:
1. **The problem** (`problem`). The lesson starts with a concrete problem the learner cannot yet solve, not with theory. Say where its answer comes.
2. **The one-sentence version** (`one`). The whole lesson in a sentence.
3. **Today**: the roadmap. Built from the section titles; never typed.
4. **By the end you can…** (`outcomes`). Things the learner will be able to do, each starting with a verb.
5. **Why it matters** (`why`).

Then numbered sections. Inside a section, in the order the teaching needs:
- **Term** (`term`). A new word is defined in a Term box before its first use in the teaching text. The word is marked with `<dfn>`. Headings may name a word their section is about to define.
- **You've already met this** (`met`). An analogy from ordinary life. Say where the analogy stops, if it does.
- **Worked example** (`example`), with the working in a maths box.
- **How to think through it** (`think`). The same example as the learner's inner voice, in quotation marks. It comes after a worked example.
- **Trap question** (`trap`). A question built on a common wrong idea, placed where that idea arises. Its answer sits in a "Show the answer" block.
- **The rule** (`rule`) and a section's own **one-sentence version** (`one`), where they help.
- **Why it matters** (`why`), where a step would otherwise look pointless.
- **Recap** (`recap`). Every section ends with one, and has only one.

The last section also holds, in this order:
1. **Your turn** (`turn`). Questions, then one "Show the answers" block giving each a verdict, the working and the thinking ("Think: …").
2. **Common mistakes** (`mistakes`). Each is a wrong and a right.
3. **Formula card** (`card-sheet`). One maths box to keep.

A lesson has exactly one Your turn, one Common mistakes and one Formula card; at least one worked example, one How to think through it and one trap question.

## Practice
A lesson may have a practice set: `practice`, a list of questions after `sections`. It is built as its own part, headed "Practice", after the last section and inside `.paid`, so it is locked when the lesson is.

A question is one of two kinds:
- **Number:** `{ q, answer, explain }`. `answer` is the name of an input or a result, and is shown in that value's own format. A value shown as words or a ratio (`callFold`, `cmp`, `oneIn`) cannot be typed as a number: ask it as a choice.
- **Choice:** `{ q, options, answer, explain }`. `options` are plain text, and `answer` is one of them.

Rules:
- **No free-text answers.** They cannot be marked reliably.
- **Every answer is computed or a fixed option.** None is typed as a number.
- **A question, with its options, names each card once.** No deal has two of a card; the test fails on a repeat, so give alternative hands that share a card in separate questions.
- **Every question has an explanation that shows the working** and the reason. `explain` is text with `{{ }}`, or a list of blocks if it needs a maths box; the 35-character limit for an answer applies.
- A number is right when the true value, rounded to the decimal places the learner typed, is what they typed (33.3% accepts 33.3 and 33, not 30), and the sign matches. Nought is right only when the answer is nought: 0.2% does not accept 0. The whole rule is in `practice-check.js`, with its tests in `test-lessons.js`; no lesson marks an answer itself.
- Each answer sits in a "Show the answer" block, which works without JavaScript. `lesson.js` adds the input or the buttons, and the tally. Nothing is stored.

## Wording

A numbered part of a course is a **module** in everything a visitor reads ("by the end of this module"), never a lesson. `test-lessons.js` checks the page text. Code, file names and class names keep "lesson".


## Assumptions
What a question's sum takes for granted is stated in one of fourteen standard sentences, never in the question's own words. A practice or Your-turn question names them in `assumes: [keys]`; the builder writes the sentences, in the order below, after the question text. An unknown key, or keys out of order, is a build error. The sentences are `ASSUMPTIONS` in `build-lessons.js`:
- `lastCard`: This is the last card, with none to come.
- `noMoreBetting`: There is no more betting after this call.
- `neverRaises`: Your opponent never raises.
- `winWhenCalled`: You win whenever you are called.
- `loseWhenCalled`: You lose the bet whenever you are called.
- `polarised`: Your bets are either the best hand or a bluff, and a hand that calls beats only your bluffs.
- `foldOnMiss`: You fold if you miss.
- `sameShare`: You bet the same share of the pot on each street.
- `separately`: Each opponent decides separately.
- `chipChance`: Each player's chance of finishing first is their share of the chips.
- `eachCalled`: Every bet is called.
- `icmPrize`: Prize money is worked out with ICM.
- `pricesOnly`: The prices are the only information about the runners.
- `harville`: Places go to runners in proportion to their win chances (the Harville model).

A question whose sum uses a fold, call, equity or raise figure must carry `assumes:`. The figures are listed by name in `RELIES_ON` in `test-lessons.js`; add a new one there. `assumes: []` is allowed only for a question in `EMPTY_ASSUMES`, with the reason no sentence applies (an all-in call, say). If a question needs an assumption none of the sentences states, add a sentence to the table and this list; do not write it into the question.

## Tool
A lesson may end with a calculator: `tool: { name, intro }`. It is built after the practice set, inside `.paid`, headed "Tool: <title>", with `intro` (one line on what it works out) and an empty `.tool-ui` that the course-neutral runner `/assets/lesson-tools.js` fills. Without JavaScript it says so.

- The tools are listed once in `build-lessons.js` (`TOOLS`: name, title, scripts) and registered by each course's tools file (`/assets/<course>-tools.js`) with the course-neutral runner `/assets/lesson-tools.js`, which holds the shared building blocks and no tool of any course; the test fails if the two disagree. A tool page loads `/assets/tool-numbers.js`, then `/assets/lesson-tools.js`, then the tool's own scripts.
- A tool does no sums of its own: the arithmetic is in a shared, tested file (for poker, `/assets/poker-engine.js`, checked by `scripts/test-poker-engine.js` against independent counts, with the tools in `/assets/poker-tools.js`; for sports betting, `/assets/betting-engine.js`, checked by `scripts/test-betting-engine.js` against exact arithmetic, with the tools in `/assets/betting-tools.js`; for the lottery, `/assets/lottery-engine.js`, checked by `scripts/test-lottery-engine.js` against brute-force counts, with the tools in `/assets/lottery-tools.js`; for roulette, craps, baccarat and slots, one engine, `/assets/casino-engine.js`, checked by `scripts/test-casino-engine.js` against counts of every sequence, exact fractions and simulation, with the tools in `/assets/casino-tools.js`; for blackjack, `/assets/blackjack-engine.js`, checked by `scripts/test-blackjack-engine.js` against a second count, simulation and the published charts and rule effects, with the tools in `/assets/blackjack-tools.js`; for trading, `/assets/trading-engine.js`, checked by `scripts/test-trading-engine.js` against every sequence of trades, closed forms and simulation, with the tools in `/assets/trading-tools.js`; for crypto trading, `/assets/crypto-engine.js`, checked by `scripts/test-crypto-engine.js` against direct sums, numerical integration, closed forms and simulation, with the tools in `/assets/crypto-tools.js`; for options, `/assets/options-engine.js`, checked by `scripts/test-options-engine.js` against published values, every path of small trees, convergence and simulation, with the tools in `/assets/options-tools.js`; for horse racing, `/assets/racing-engine.js`, checked by `scripts/test-racing-engine.js` against the Tattersalls table, every order of small fields, brute-force counts and simulation, with the tools in `/assets/racing-tools.js`, which also use the betting engine for prices, the book, stakes and luck; for Premium Bonds maths, the money engine, `/assets/money-engine.js` (`bondChances`, `bondPrizeDistribution`), checked by `scripts/test-money-engine.js` against holding × rate, a seeded simulation and every outcome of a small table, with NS&I's figures and the tax on savings interest from `/assets/tax-rates.js`, and the tools in `/assets/bonds-tools.js`; for Car finance maths, the money engine's `payment()` and `paymentWithBalloon()`, checked by `scripts/test-money-engine.js` against a month-by-month loop, with the tool in `/assets/car-tools.js`).
- It shows its working in maths boxes with a plain-English line, like the lesson, and states its assumptions above the inputs. A simulated figure says how far out it can be.
- Everything the learner types is shown with `textContent`, never as HTML. Nothing is stored or sent.
- Poker tools: `combos` (Module 11), `shove` (Module 12), `deal` (Module 13), `bubble` (Module 14), `bluff` (Module 15), `sizing` (Module 16), `reads` (Module 17), `bankroll` (Module 18), `swings` (Module 19), `tilt` (Module 20), `bully` (Module 21). Sports Betting tools: `odds` (Module 1), `book` (Module 2), `fair` (Module 3), `acca` (Module 5), `goals` (Modules 6 and 7), `htft` (Module 8), `asian` (Module 9), `stake` (Module 10), `record` (Module 11), `kellymulti` (Module 12), `exchange` (Module 13), `freebet` (Module 14), `hedge` (Module 15), `inplay` (Module 16). Lottery tools: `lines` (Module 1), `value` (Module 2), `hot` (Module 3), `rolldown` (Module 4), `cost` (Module 5), `annuity` (Module 6). Roulette tools: `wheel` (Module 1), `martingale` (Module 2), `systems` (Module 3), `streak` (Module 4), `session` (Module 5). Craps tools: `dice` (Module 1), `passline` (Module 2), `oddsbet` (Module 3), `crapsbet` (Module 4), `crapshour` (Module 5). Baccarat tools: `coup` (Module 1), `shoe` (Module 2), `commission` (Module 3), `scorecard` (Module 4). Slots tools: `slotcost` (Module 1), `paytable` (Module 2), `nearmiss` (Module 3), `volatility` (Module 4), `feature` (Module 5), `jackpot` (Module 6), `slotsession` (Module 7). Blackjack tools: `bjplay` (Module 1), `bjsoft` (Module 2), `bjsplit` (Module 3), `bjside` (Module 4), `bjmyth` (Module 5), `bjruin` (Module 6), `bjrules` (Module 7), `bjcount` (Module 8), `bjdrill` (Module 9), `bjindex` (Module 10), `bjsession` (Module 11). Trading tools: `tradecost` (Module 1), `rr` (Module 2), `possize` (Module 3), `tradeedge` (Module 4), `survivors` (Module 5), `drawdown` (Module 6), and `stopsize`, mounted only by the free position size calculator page. Crypto Trading tools: `chaincost` (Module 1), `cryptovol` (Module 2), `liqprice` (Module 3), `poolloss` (Module 4), `fundcost` (Module 5), `tokensupply` (Module 6), `forcedsell` (Module 7), `cryptomix` (Module 8), `apycalc` (Module 9), `fattail` (Module 10). Options tools: `optpayoff` (Module 1), `optrange` (Module 2), `optbinom` (Module 3), `bsprice` (Module 4), `optdelta` (Module 5), `greeks` (Module 6), `impliedvol` (Module 7), `optstrategy` (Module 8), `optrisk` (Module 9), `optcase` (Module 10). Horse Racing Maths tools: `rprice` (Module 1), `rbook` (Module 2), `eachway` (Module 3), `rplace` (Module 4), `rule4` (Module 5), `deadheat` (Module 6), `sp` (Module 7), `dutch` (Module 8), `tricast` (Module 9), `multiples` (Module 10), `pool` (Module 11), `rseason` (Module 12). Premium Bonds maths tools: `bondodds` (Module 2), `bondspread` (Module 3), `bondcompare` (Module 4). Car finance maths tools: `carfinance` (Module 3).
- **A figure a tool shows is rounded by the one rule in `/assets/tool-numbers.js`** (`nearest()`: halves away from zero; `decimals()`: to a number of places; `shownSoThat()`; `placesForSums()`), checked by `scripts/test-tool-numbers.js`; no engine or tool rounds its own way.
- **Percentages go through `percent()`** in `/assets/tool-numbers.js` (`signedPercent()` with a sign), which never rounds a value strictly between nought and a whole to 0% or 100%: at one place it shows "less than 0.1%", "more than 99.9%" or "between −0.1% and 0%". Where the sums can give exactly 0 or 1 for a chance that can happen and can fail, the call says so with `{ uncertain: true }`. `test-tool-numbers.js` fails on a percentage made by hand (`fixed(x * 100, 2) + '%'`). The lesson builder's `pct0`, `pct1` and `pct2` stop the build instead. A figure used as an operand in working is a plain number with the places the working needs, never a bound; only a line's result, or a figure on its own, may be a bound. Tests read shown figures, bounds included, through `readShown()` in `scripts/working-check.js`, never with a regex of their own; it reads superscript digits after a figure as a power ("1,000 × 50%⁵"), so working can use typed figures instead of a rounded chance. Engines work "at least once in n" and "never in n" through `atLeastOnce()` and `never()` in `tool-numbers.js`, never as 1 − (1 − p)^n, which wipes out a small answer; an engine that uses them loads `tool-numbers.js` first, and `test-tool-numbers.js` fails on the subtraction.
- **A tool's working gives the result it shows**, as on the lesson page: a rounded figure used as working is shown with enough places for that (`shownSoThat()` for one figure, `placesForSums()` for working made of several), and a fractional price is worked as a fraction, never as a rounded decimal. The Sports Betting, Lottery, casino and blackjack tools are run on many inputs by `scripts/test-betting-tools.js`, `scripts/test-lottery-tools.js`, `scripts/test-casino-tools.js`, `scripts/test-blackjack-tools.js`, `scripts/test-trading-tools.js`, `scripts/test-crypto-tools.js`, `scripts/test-options-tools.js`, `scripts/test-racing-tools.js`, `scripts/test-bonds-tools.js` and `scripts/test-car-tools.js`, in the shared stand-in page `scripts/tool-harness.js`, with the lesson pages' own check (`scripts/working-check.js`). Its answers and verdicts come from the exact figures, never from rounded ones. Where a line of working uses a rounded figure, that figure is shown with enough decimal places that the working gives the answer on screen (`shownSoThat()`).

## Rules added to the pilot
- **Every simplifying assumption is stated where it is made**, in the sentence that relies on it ("Assume one opponent is left…", "In this lesson we assume…"). A test cannot find an unstated assumption; this one is checked by the reviewer.
- **You might be wondering** (`wonder`). When the learner is likely to be asking a question the lesson has not answered, answer it there, in this box. Its title is the question, ending in a question mark. It has its own colour in `lesson.css` (`--c-wonder`).

## Maths
- Every sum is in a maths box (`mb`), and every maths box is followed by its plain-English line (`pln`). The formula card is the one exception.
- **No number is typed in a maths box.** The content file gives `inputs` (the facts of the examples) and `results` (each a formula over inputs and earlier results, with a format). The text prints them with `{{name}}` or `{{name|format}}`. The only digits allowed in a maths box line are in its label, before the first colon ("5s and 10s, not spades:").
- **Number formats** a content file may name: `int` (a whole number, ungrouped), `count` (a whole number with thousands grouped: 2,598,960), `countRound` (rounded to a whole number, grouped), `dec1`, `dec2`, `dec3`, `dec4` and `dec6` (one to four, or six, decimals), `signed1` and `signed2` (one or two decimals with a sign: +20.7, −0.08), `pct0`, `pct1`, `pct2` and `pct3` (a percentage to no, one, two or three decimals: 0.03%, 0.587%), `pp1` (percentage points: "1.7 points"), `oneIn` ("1 in 221"; one decimal below 10), `gbp` (whole pounds), `gbpRound` (rounded to whole pounds), `gbpAbs` and `gbpSigned` (pounds and pence, without and with a sign), `gbp4` (pounds to four places, never negative), `chipsSigned` (tournament chips rounded to a whole chip, grouped, with a sign: +221, −500), `callFold` and `cmp` (a true-or-false result shown as Call or Fold, or as > or <). A new format is added once, to `FORMATS` in `build-lessons.js` and `SHOW` in `test-lessons.js`, and to this line.
- **A figure whose direction is said in words declares its sign.** Any result shown with `gbpAbs` (named where it is used, or as the result's own format), or followed straight away by more, less, fewer, higher, lower, above, below, better, worse, short, ahead, behind, up or down, carries `sign: 'positive'` or `sign: 'negative'` in `results`. The builder refuses to build a page whose declared sign doesn't hold at its figures, and `test-lessons.js` fails a result that needs a sign and has none. So new figures that turn a result round stop the build instead of printing "−5% more"; change the words or the figures. Typed inputs are exempt: their sign is plain in the content file. A direction word placed before a figure ("loses {{x}}") isn't detected unless the figure is `gbpAbs`; the reviewer checks those.
- **A formula** is `+ - * / ( ) > <` over numbers and names, and may call `sqrt(x)`, `exp(x)`, `ln(x)`, `phi(x)` (the share of a normal curve below x standard deviations), `pence(x)` (x rounded to the nearest penny, as a lender rounds a payment) and `ceil(x)` (the smallest whole number at or above x: the payment in which a running total reaches a point). A function is added once, to `FUNCTIONS` in `build-lessons.js` and `FORMULA_FUNCTIONS` in `test-lessons.js`, which work it out in different ways. A root or a power shown in a maths box is written in words or symbols, so that line is a formula; put its value on a line of its own, and the working that uses the value on the next.
- Results quoted in prose and tables use the same `{{ }}` names, so they follow a changed input. Numbers that are wording ("one time in five") are typed.
- The test works every result out a second time, with its own code, and compares it with the page.
- **Displayed working must reproduce the displayed answer:** never multiply rounded figures to get an exact result; show fractions or carry enough digits. The test works each line of working out again from the numbers it shows, not from the values behind them, and fails if that does not round to the result shown, at the result's own precision. It also checks a shown comparison (`19.6% < 25.0%`). For the test to see it, keep a piece of working on one line, and start a line that carries the sum on with `=`. A line with words in the sum (`eq × (pot + bet)`) is a formula, not working, and is not checked. The same check runs on the sums written in a practice explanation and in a Your-turn answer.
- **Working must add up at any figures, not only at today's.** The test works every piece of working written with named figures out again with each input moved by one step of the precision it is shown at (1 for a whole number, 0.01 for a whole percentage; 7% for an input never shown), one input at a time, and fails if it no longer gives the result. This catches working that is right by coincidence, such as a fold rate of 50% standing in for the call rate. Inputs that are constants of the arithmetic (`whole`, `two`, `half` and the like, `CONSTANTS` in the test) do not move. Working that adds up as shown but only at today's figures, because it works from rounded figures, is listed in `NUDGE_ONLY`; the list may only shrink.
- **New working uses named figures only.** A number typed by hand in the working of a practice explanation or a Your-turn answer fails the test unless it is in `TYPED_FIGURES`, which holds the typed figures there today, question by question; the list may only shrink.
- **A maths-box line fits a 320px phone:** at most 38 characters as shown (35 inside a "Show the answer" block), measured with the lesson stylesheet. A longer sum goes on a label line followed by lines that start with `=`. `test-lessons.js` checks every line.
- Maths box source conventions (plain lines, no `<br>`): CLAUDE.md, Building pages.

## Design
- `lesson.css` and `cards.css` are the shared layer. A lesson page has no `<style>` block, no `style` attribute, no colour and no CSS variable of its own. A new kind of box is a new class and colour in `lesson.css`, added to the box list in `build-lessons.js` and `test-lessons.js`.
- Colours come from `/assets/four-signs.css` and mean something: lime marks the point to keep (the one-sentence version, recaps, a right answer), orange a warning (traps, why it matters, a wrong answer), violet the learner's move (terms, questions, buttons). A maths box is drawn as a receipt.
- Cards use a four-colour deck, fixed in `cards.css`: spades black, hearts red, diamonds blue, clubs green. Write `[[Ah]]` for a small card in text; a `felt` block draws a hand. No page sets a suit colour.

## Access
- The built page is `<main class="lesson locked" data-course data-module>`. `lesson.js` asks `mwAuth.canOpen(course, module)` and removes `locked` when it allows the module. Neither the page nor `lesson.js` reads a purchase flag.
- Locked, the page shows the title, the roadmap, "By the end you can…" and the buy panel; everything inside `.paid` is hidden. Open, the buy panel is hidden.
- The buy panel is the standard `#mw-buy-section`, one box per tier, with prices and ranges from `pricing.js`. Its payment links come from the course's `links` in `pricing.js`, the one place a link is written, and each carries `data-link`.
- The first module of a course is free: its lesson is built unlocked, with no buy panel.
- The lesson's text is in the page's HTML whether or not it is shown, as with every course (PROJECT.md §Open Items, tier enforcement). The JSON-LD marks the `.paid` part as not free.
- A module with a lesson page has a link card on its course page and no content there (`academy-courses.md`).

## Free series
A second kind of series, for free topics: Everyday Maths. Everything above applies, except access.
- The topics are declared once, in `scripts/data/everyday.js` (slug, title, description, planned `modules`, `notices`, related tools). A topic's lessons are `scripts/data/everyday/<topic>/<NN>.js`, built at `everyday/<topic>/module-<N>/`. `lessons-index.js` gives each lesson its `series` (`academy` or `everyday`).
- Every module is free: no buy panel, no lock, no `pricing.js` and no Payment Link. `<main>` carries `data-series="free"`, and `lesson.js` never locks such a page or leaves a "carry on" note. The JSON-LD marks the lesson and its topic free, with no offer.
- A free lesson carries the notices its topic lists in `everyday.js`, not those of a course page.
- **All modules or none.** `scripts/build-everyday.js` writes the topic page (`everyday/<topic>/index.html`, a card per module) only when content files exist for exactly modules 1 to `modules`; a missing module, or one numbered beyond, fails the build. A topic with no content files keeps its hand-written page. So a topic's lessons land in one PR.
- `scripts/test-everyday.js` checks this on a fixture topic built in a temporary folder.

## Tax figures
A lesson in either series takes tax figures as an article does (`article-standard.md`): it names each under `tax` as a path into `/assets/tax-rates.js` (`{ allowance: 'incomeTax.personalAllowance' }`), and the figure arrives as an input. A name both typed and under `tax` is a build error. Text the table holds (the Premium Bonds draw) is named under `taxText` and written as `{{name}}`, with no format, as in an article (`article-standard.md`). A lesson whose other figures belong to one tax year declares `taxYear`, and the build stops when the table moves on. The loading and lookup are `scripts/tax-figures.js`, shared with the article build. `{tax year}` in any text is the table's year, written by the shared `fill()` for lessons and articles alike; a lesson with no tax table that uses it fails the build, and `fill()` refuses any other single-brace `{word}` token.

## Adding a lesson
1. Write `scripts/data/lessons/<course>/<NN>.js`. Start from an existing lesson.
2. On the course page, turn the module's card into a link to `/academy/<course>/module-<N>/` and remove the module's old content.
3. Run `node scripts/build.js` and every test.
4. Check the page at phone widths, signed out and with access.
5. Update PROJECT.md in the same PR.

## Waivers
`termWaivers` in a content file lists a defined word that is knowingly used before its Term box, with the reason. It exists so that a breach in approved wording is visible instead of hidden; the test fails if a waiver is no longer needed. Do not add one to get a new lesson through: move the Term box or change the sentence.
