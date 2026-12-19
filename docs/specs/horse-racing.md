# Horse Racing Maths: course spec

Written by PC, 19 December 2026. Decided by Jon on 17 December 2026:
- the name is HORSE RACING MATHS;
- 12 modules, Module 1 free;
- three tiers: basic, Modules 1–4, £4.99; advanced, Modules 1–8, £8.99; master, Modules 1–12, £12.99;
- Premium's price is unchanged.

The figures below were worked by PC with `/assets/racing-engine.js` and `/assets/betting-engine.js`. Every figure a page shows must still come from the content file's inputs and results, as the lesson standard requires; none is typed.

## What the course is, and isn't

It teaches the arithmetic of betting on British and Irish horse racing: prices, the book, each-way, place chances, Rule 4, dead heats, the Starting Price, several runners, forecasts and tricasts, multiples, pools, and what a season of bets looks like. It gives no tips and no verdicts on real races. It never names a real horse, race, jockey, trainer or bookmaker in an example. Every example race is invented and says so. The gambling notice goes on every page.

## Stripe

| Tier | Modules | Price | Price ID | Payment Link |
|---|---|---|---|---|
| basic | 1–4 | £4.99 | price_1UnkJP5tIQAZCUbihlD6UT46 | https://buy.stripe.com/cNi8wI9ff6pFaN5aqZcwg0O |
| advanced | 1–8 | £8.99 | price_1UnkJP5tIQAZCUbie4nN7ZMP | https://buy.stripe.com/4gMbIU9ff5lB4oH56Fcwg0P |
| master | 1–12 | £12.99 | price_1UnkJP5tIQAZCUbib61e1oSL | https://buy.stripe.com/5kQfZabnnbJZ5sL1Utcwg0Q |

The Stripe product is "Horse Racing Maths". Each Payment Link redirects to `https://mathswins.co.uk/academy/horse-racing/?session_id={CHECKOUT_SESSION_ID}`.

## Sources (each cited on the page where used)

- **Tattersalls Committee, Rules on Betting and Racecourse Each Way Terms** (January 2015 edition, published by The Jockey Club): https://int.thejockeyclub.co.uk/globalassets/racecourses/sandown-park/plan-your-day/tatts_rules_each_way_betting_terms_jan_2015.pdf. Rule 4 deductions, each-way place terms, dead heats. Check for a later edition first; if there is one, use it and say so in the report.
- **Off-course each-way terms for big handicaps** (16 or more runners, a quarter the odds, four places): describe them as the terms most off-course bookmakers use, citing a bookmaker-neutral source found during the build (Sporting Life's each-way guide states them). If none is found, say only that off-course terms can differ and to check the bookmaker's own rules.
- **Starting Price:** how the SP is returned and by whom (the Starting Price Regulatory Commission and the SP returners), from the body's own published material. If no primary source can be reached, Module 7 teaches SP only as "the price at the off, returned from the on-course market", the comparison of two prices, and nothing else about the method.
- **Tote deduction:** from the Tote's own published terms, as a figure with its date. If not found, Module 11 uses a stated supposed deduction and says it is one.
- **Favourite–longshot bias:** Snowberg and Wolfers, "Explaining the Favorite–Long Shot Bias: Is it Risk-Love or Misperceptions?", Journal of Political Economy 118(4), 2010. State only what its abstract states. If it can't be checked, leave the bias out of Module 2.
- **Harville:** D. A. Harville, "Assigning probabilities to the outcomes of multi-entry competitions", Journal of the American Statistical Association 68 (1973). Module 4 names the model and states as a model fact that it tends to overstate favourites' chances of placing and understate outsiders'; cite a published study for that only if one can be checked, otherwise state it as a known limit without a number.

## The example race (Modules 2, 4 and 9; invented)

Eight runners, not a handicap, at 5/2, 7/2, 4/1, 6/1, 8/1, 10/1, 14/1 and 20/1.

| | Figure |
|---|---|
| Book | 116.71% |
| Margin | 14.32% |
| Fair chances, in proportion | 24.48%, 19.04%, 17.14%, 12.24%, 9.52%, 7.79%, 5.71%, 4.08% |
| Place chances, 3 places (Harville, from those) | 63.94%, 54.57%, 50.66%, 38.95%, 31.43%, 26.29%, 19.77%, 14.39% |
| Tricast 1-2-3 for the first three in the betting | 1.87%, a fair price of 53.40 |

## Modules

Each module follows the lesson standard (`.claude/rules/lesson-standard.md`): the problem, the one-sentence version, outcomes, why it matters, numbered sections with Term boxes, worked examples with How to think through it, a trap, recaps, then Your turn, Common mistakes, the Formula card, a practice set, and the tool. Titles stay under the page-title limit.

1. **Reading the prices** (free; tool `rprice`).
   - Fractional and decimal prices, implied chance, the stake returned, odds-on and odds-against.
   - Example: 11/4 is 3.75 decimal, 26.67%; 4/6 is 1.67, 60.00%.
   - Trap: "5/2 is a shorter price than 11/4, so it pays more" (it pays less).
   - The tool reads a price and shows decimal, implied chance, and profit and return on a stake (reusing the betting engine).
2. **The book on a race** (tool `rbook`).
   - Book, overround and margin on the example race (116.71%, 14.32%).
   - Why big fields carry bigger books: each runner's price rounds to the ladder, and the margin is spread across more runners. Say this as arithmetic only, with no claim about bookmakers' practice beyond the figures.
   - Fair chances in proportion.
   - The favourite–longshot bias, under its source rule.
   - Trap: "a 20/1 shot has a 5% chance" (only if the book were 100%).
   - The tool takes a list of prices and shows book, margin and fair chances.
3. **Each-way bets** (tool `eachway`).
   - Two bets; the place terms table (Tattersalls and off-course); place odds as a fraction of the win odds.
   - Examples: £5 each-way at 10/1, a fifth the odds, three places, costs £10, returns £70 if it wins and £15 if it places. At 4/1 a placed horse returns £9, a £1 loss. Placed, the bet breaks even at 5/1 with a fifth the odds and 3/1 with a quarter.
   - Trap: "each-way can't lose if it places".
   - The tool settles an each-way bet from price, field size, handicap or not, which terms, and finishing position.
4. **Chances of a place** (tool `rplace`).
   - Harville from win chances, on the example race. The 10/1 runner: win 7.79%, place 26.29%.
   - Value of each part at those chances: win part −14.32% a pound, place part at 2/1 −21.12% a pound.
   - The model's known limit (sources rule).
   - Trap: "place chance is three times the win chance with three places".
   - The tool takes prices and places and shows each runner's place chance and the value of each part.
5. **Non-runners and Rule 4** (tool `rule4`).
   - Why a withdrawal shortens the rest; the Tattersalls table; several withdrawals add up to 90p at most.
   - Example: £10 at 4/1 when a 2/1 shot is withdrawn: 30p in the pound, winnings £40 → £28, returns £38.
   - A price between two bands is not on the table: the tool offers the table's bands to choose from, not a typed price.
   - Trap: "Rule 4 comes off the stake".
6. **Dead heats** (tool `deadheat`).
   - Stake divided by those dead-heating for the paid places, times the places left.
   - Examples: £10 win at 6/1 in a two-way dead heat for first returns £35. Three dead-heating for the last two paid places: two thirds of the stake.
   - Each-way dead heats.
   - Trap: "a dead heat pays half the odds" (it pays full odds on half the stake).
7. **Starting Price** (tool `sp`).
   - What the SP is (sources rule).
   - An early price against the SP as the comparison of two prices. Example: £10 at 5/1 taken against an SP of 4/1 is £10 more profit if it wins.
   - The chance implied by each.
   - No claims about which is "better" on average unless sourced.
8. **Backing several runners** (tool `dutch`).
   - Equal-return stakes (dutching) and the combined book, reusing the betting engine's `spread`.
   - Example: £100 across 3/1, 4/1 and 6/1 gives stakes of £42.17, £33.73 and £24.10 and £168.67 back whichever wins. The combined chance at the prices is 59.29%.
   - Trap: "dutching guarantees a profit".
9. **Forecasts and tricasts** (tool `tricast`).
   - Counting orders: straight, reverse, combination. A combination tricast on 5 runners is 60 bets; a combination forecast on 8 is 56 and a tricast 336.
   - A fair tricast price under Harville on the example race: 1.87%, 53.40.
   - Trap: "a reverse forecast is one bet".
10. **Multiples** (tool `multiples`).
    - Doubles to accumulators; full-cover bets counted with combinations (Trixie 4, Patent 7, Yankee 11, Lucky 15 15, Canadian 26, Lucky 31 31, Heinz 57, Lucky 63 63, Super Heinz 120, Goliath 247).
    - Example: a £1 Yankee at 2/1, 3/1, 5/2 and evens, the 5/2 losing: £11 staked, £50 back.
    - The margin compounding across legs, reusing the betting engine's accumulator return.
    - Trap: "a Lucky 15 needs all four to win to pay".
11. **Pool betting** (tool `pool`).
    - Pari-mutuel: the pool, the deduction (sources rule), dividends per £1.
    - Example: a £10,000 pool with a supposed 20% deduction and £2,000 on the winner pays £4 per £1.
    - Placepot lines: 2 selections in each of 6 legs is 64 lines.
    - Trap: "a pool's price is fixed when you bet".
12. **A season of bets** (tool `rseason`).
    - Variance at long prices, reusing the betting engine's `losingRun`, `roiSpread` and `luckChance`.
    - Example: 200 bets at 8/1 where each has a 1-in-9 chance (no edge either way): a run of 20 or more losers happens 92.66% of the time.
    - How far luck moves a record.
    - No claims about anyone's real results.

## Wiring

- **`assets/pricing.js`:** slug `horse-racing`, name "HORSE RACING MATHS", modules 12, tiers and links as above, unlocks `{ basic: 4, advanced: 8, master: 12 }`, an accent colour not already used by another course, `desc`, `tile` and `meta` in plain factual words (no marketing phrases; `scripts/test-course-copy.js`), and `related: ['sports-betting', 'poker', 'lottery']`.
- **`cloudflare-worker/worker.js`:** the three prices in `PRICE_MAP` (`mw_access_horse-racing`, values basic, advanced and master), and `mw_access_horse-racing` in `ALL_COURSE_KEYS`. `cloudflare-worker/test-price-map.mjs` gets the same three rows with amounts.
- **The course page:** `academy/horse-racing/index.html`, built as `.claude/rules/academy-courses.md` requires, from the Sports Betting page as the model. It carries the gambling notice through `PAGE_PARTIALS`.
- **Also update:** `sitemap.xml` (the course page and its 12 modules); PROJECT.md (§Pricing, §Catalogue, the Stripe price count, compliance, and Open Item 6 if not already marked done); `directory-structure.md` (the course folder, `racing-engine.js`, `racing-tools.js` and the two tests); and `lesson-standard.md`'s tools list and engine list.
- **Tools:** `/assets/racing-tools.js`, registered with `lesson-tools.js` and listed in `TOOLS` in `build-lessons.js`. They load `betting-engine.js` and `racing-engine.js`. `scripts/test-racing-tools.js` runs them on many inputs through the shared harness and `working-check.js`.
