# Sports Betting rebuild: audit and module plan

Written by PC, 10 December 2026, against `main` at d7ef93a. Approved by Jon the same day (section 6).

Sources read: the live course page (`academy/sports-betting/index.html`, all 16 modules and 120 practice questions), the eight archived drafts (`docs/archive/sports-betting-modules/`), `.claude/rules/lesson-standard.md`, `assets/pricing.js`, and the three free betting tools. Every figure called wrong below was worked out again independently (Python, exact Poisson sums and a run-length calculation), not by reading the course's own working.

---

## 1. Verdict

The course can't be ported as it is. It has to be rewritten from the maths up, as Poker was. It has errors of direction, not just rounding, and two of them are in the paid Basic tier. The archived drafts are near copies of the live Modules 9–16 with the same errors and some answers that contradict their own working (draft 10: answer 29.7%, working 27.3%). They are not a better base. Use neither as the source; use them only as a topic list.

## 2. Errors found (verified)

### Basic tier
- **Module 5, accumulators: the margin is applied the wrong way round.** It takes "true probability ≈ 52.5%" for a price of 2.00. A true chance above the implied 50% makes the bet favourable to the bettor. Every figure after that inherits the mistake. The "4-fold: implied 6.25%, true 7.6%" and "10-fold: implied 0.098%, true 0.17%" lines describe bets that *beat* the bookmaker. The £1 10-fold story doesn't hold together: odds of 1,024 paying £500, then 588 losing bets. Correct at a 5% margin per leg: return per £1 is 0.952 (single), 0.823 (4-fold), 0.614 (10-fold), i.e. losses of 4.8p, 17.7p and 38.6p.
- **Module 3, overround:** "for every £100 wagered across all outcomes, the bookmaker keeps £5 regardless" is true only on a book balanced in proportion to the prices. It also mixes up overround and margin: a 104.7% book is a 4.5% margin, not 4.8%.
- **Cards for Modules 2 and 4 say "Tutorial + 15"**, but neither module has any questions.

### Advanced tier
- **Module 6, bankroll:** "a 55% strike rate bettor can easily lose 20 bets in a row" and "15 in a row (statistically normal)". In 1,000 bets at a 55% strike rate the chance of a run of 15 or more losses is 0.34%, and of 20 or more is 0.006%. (A run of 10 or more: 17%.)
- **Module 10, HT/FT:** the nine-cell grid sums to **71.8%**, not 100%. Draw/Home is worked out from a 0–0 half-time only, needing "home ≥1 and away 0 in the second half", which leaves out 1–1 at half-time and 2–1 second halves. At the same rates (1.5 and 1.1) the true figure is 14.4%, not 8.3%, so the claim of "nearly 10 points of margin" on 5.50 is wrong (18.2% against 14.4%).
- **Module 10, correct score:** 1–0 is shown as 12.1% (true 11.1%), 1–1 as 10.9% (12.3%), 0–0 as 6.7% (7.4%) and 2–1 as 9.8% (9.2%).
- **Module 11, Dixon–Coles direction:** says 1–0 and 0–1 are *more* likely than Poisson. With ρ = −0.13 they are *less* likely (τ = 1 + λρ < 1). It also calls τ the parameter; ρ is the parameter and τ the adjustment. "Gets you 85% of the way there" has no source.
- **Module 11 questions:** for equal rates of 1.3, the answer given is 34.6 / 30.8 / 34.6; the true figures are 36.8 / 26.4 / 36.8. Under 2.5 at a total of 1.5 is given as ~72%; it is 80.9% (and "bivariate Poisson" is the wrong term).
- **Module 8, closing lines:** "if no bookmaker has limited you in a year, you don't have an edge" (no source; stake size alone decides whether you're noticed). "Exchanges can't limit you" is not true either: Betfair charges an Expert Fee of 20–40% to its most profitable customers (it replaced the Premium Charge on 6 January 2025).

### Master tier
- **Module 12, mistakes, contradicts Module 5:** a 5-fold at 2.00 is paid at 25 instead of 32, giving "39p lost per £1" (true 21.6p), "£203 a year" (true ≈ £112), and "a 10-fold costs 63p" (true 38.6p). Question 12.2 gives the answer £0.52, its working says £0.38, and the true figure is £0.71. Question 12.14: £1,260 should be ≈ £770. Question 12.15: £0.77 should be £0.86.
- **Module 12, three bookmakers:** the overrounds are given as 4.2%, 5.8% and 5.1%; they are 4.8%, 7.7% and 7.6%.
- **Module 13, Kelly:** quarter-Kelly's chance of halving before doubling is given as 1/81; it is 1/129 (full Kelly 1/3 and half Kelly 1/9 are right). Question 13.15 treats a 3% edge at 2.00 as p = 53%; it is 51.5%, so half-Kelly is £15, not £30. Question 13.6 claims "same total outlay" for £300 and £240. The Strategy A/B comparison uses different stakes and claims "less variance" without showing it.
- **Module 14, free bets:** the SNR value (odds − 1)/odds and "SR is worth face value at any odds" both leave out the bookmaker's margin. Question 14.6 says a 10-fold has the same value as a single; 14.15 says never use one on an acca. The offer questions present sign-up offers as "monthly income £350" and "annual value £546".
- **Module 15, exchanges:** the example exchange back prices (2.92 / 3.55 / 2.72) sum to 99.2%. That is an arbitrage, not "≈1% overround". "No account restrictions for winning" is wrong (Expert Fee). "Trading isn't gambling" is wrong: the opening back is a bet, and the lay only locks a profit after the price has moved your way.
- **Module 16, in-play:** at 35 minutes, 1–0, the course says "~78%"; the true figure is 81.7%. Question 16.1: 38.5% should be 36.2%. Question 16.15: "42–45%" should be 32.1%. "Back pre-match, lay in-play: this is arbitrage, not gambling" is wrong for the same reason as Module 15.

### Unsourced figures (cut, or find a source and cite it in-page)
Overround ranges (5–8% football, 15–20% racing, 15–25% HT/FT, 20–40% correct score, 6–12% in-play), the favourite–longshot table ("research across millions of bets"), the ±3% / ±8% / ±15% "knowledge-level error", r ≈ 0.08 for possession and goals ("50,000+ passages"), 96.5% of corners, 76% of penalties, data-feed delays, "fastest-growing segment", retention rates by offer type, "bookmakers give away millions", and "the simplest model is better than the best gut feeling".

### Advice and marketing lines (break the standing rules)
"The ONLY way to win long-term" (and Module 14 itself contradicts it), "use exchanges for every regular bet", "if it's above 6%, the bookmaker is taking too much", "half-Kelly is the standard professional approach", "Every successful bettor in history understood this material", "Being limited is the ultimate compliment".

### Card and catalogue claims
The `pricing.js` stats are "95% of bettors lose" (no source), "5–20% bookie margin" (no source) and "7 live calculators" (the page has 8, and the "Tutorial + sim" on Module 5 has no simulator). The description ends "Why most bettors lose". The handover also lists "£14.3bn". **Recommendation:** use the stats Poker uses (modules, free Module 1, tiers) and cut the claims.

### Current facts (checked 10 December 2026)
- Remote betting duty: a new 25% General Betting Duty rate for remote betting from 1 April 2027, up from 15%; remote bets on UK horse racing stay at 15%. Source: GOV.UK, *Gambling duty changes* (https://www.gov.uk/government/publications/changes-to-gambling-duties/gambling-duty-changes). Goes in Module 2, where the margin is explained.
- Betfair: commission on net market winnings at the market base rate (5% headline for UK sports). Expert Fee in place of the Premium Charge since 6 January 2025. Smarkets: 2% standard. To be checked again against each exchange's own help pages when Module 13 is written; third-party pages are not enough for the module's citation.

---

## 3. Recommended module plan

**Held:** 16 modules and tiers 5 / 11 / 16, so `pricing.js`, the Stripe descriptions and the Worker's unlock ladder don't change. **Changed:** the order (Poisson now comes before everything that uses it; the old course used it in Modules 7 and 10 before teaching it in 11), and two pairs of duplicates merged (Modules 1 and 2 both taught implied probability; Modules 6 and 13 both taught Kelly).

**Existing buyers keep every topic they paid for in the same tier.** Basic still holds odds, implied probability, overround, value and accumulators. Advanced still holds bankroll and Kelly, model building, closing lines, Asian handicaps, HT/FT and Poisson. Master still holds discipline, free bets, exchanges and in-play. The topics of "The mistakes punters make" move to the modules they belong to (see the end of the table).

| New | Tier | Module | From old | Tool |
|---|---|---|---|---|
| 1 | Free | Odds and the probability inside them | 1 + 2 | Odds converter |
| 2 | Basic | The overround and the bookmaker's margin | 3 (fixed), duty fact | Overround calculator |
| 3 | Basic | Taking the margin out: fair probabilities and the favourite–longshot bias | 3, 12 (new maths) | Margin remover |
| 4 | Basic | Expected value and value betting | 4 | (none) |
| 5 | Basic | Accumulators: how the margin compounds | 5 (rebuilt), 12 | Acca margin calculator |
| 6 | Advanced | Goals and the Poisson distribution, and building a ratings model | 11 + 7 | Poisson match modeller |
| 7 | Advanced | Markets from the score grid: over/under, BTTS, correct score | 10, 11 | (6's tool, more outputs) |
| 8 | Advanced | Half-time/full-time and conditional probability | 10 (rebuilt) | HT/FT grid |
| 9 | Advanced | Asian handicaps | 9 (fixed) | Settlement calculator |
| 10 | Advanced | Staking: Kelly, bankroll and losing runs | 6, 12 (chasing) | Kelly and run-length calculator |
| 11 | Advanced | Is the edge real? Closing-line value and sample size | 8, 12 (gambler's fallacy) | Sample-size calculator |
| 12 | Master | Fractional Kelly, correlated bets and selectivity | 13 | Multi-bet Kelly |
| 13 | Master | Exchanges: back, lay and commission | 15 (fixed) | Exchange calculator |
| 14 | Master | Free bets and offers: what they are really worth | 14 (rebuilt) | Free bet and lay calculator |
| 15 | Master | Hedging and cash-out | 15, 16 | Hedge and cash-out pricer |
| 16 | Master | In-play: pricing a match as the clock runs | 16 (fixed) | In-play modeller |

Where old Module 12 goes: accumulator costs → 5; favourite–longshot bias → 3; chasing losses → 10; gambler's fallacy → 11; shopping for the lowest overround → 2; betting outside your knowledge → 4 and 12.

**Alternative, if Jon wants the old capstone kept:** keep "The mistakes punters make" as Module 15, costing each mistake in pounds as a recap of the course, and fold hedging and cash-out into 13 and 16. PC recommends against this: a recap module repeats taught material, and you asked for these topics in March as part of the course, which the plan keeps.

## 4. New maths the old course lacked
- Removing the margin properly (Module 3): proportional normalisation, and why it misprices longshots when the bias exists. Cited research on the favourite–longshot bias.
- How many bets before a record means anything (Module 11): standard error of a win rate and of a return on stake; how long a losing run is normal at a given strike rate.
- Pricing a cash-out against an exchange hedge (Module 15).

## 5. How it gets built
- **One betting engine, built once and tested:** `/assets/betting-engine.js` (odds conversion, book percentage and margin, margin removal, EV, acca compounding, Poisson grid with Dixon–Coles, HT/FT, Asian handicap settlement, Kelly and fractional Kelly, run lengths, exchange and free-bet sums), checked by `scripts/test-betting-engine.js` against independent counts, as `poker-engine.js` is.
- **Class check, for a later contract (not this rebuild):** the same betting arithmetic is written separately in at least four places: the course page and the free tools `accumulator-calculator`, `overround` and `free-bet-calculator`. The free-bet tool has the same margin-free valuation as Module 14. Once the engine exists, the tools move onto it. That is a separate contract, because it touches pages outside the course.
- **Assumption sentences:** the twelve in `ASSUMPTIONS` are poker-only. Sports Betting needs its own, added to the table under the standard. Likely ones: goals follow a Poisson distribution and the two teams' goals are independent; the scoring rate is the same throughout the match; the bookmaker's margin is spread in proportion to the prices; each bet is settled independently. Final wording comes with the Module 1 and Module 6 contracts.
- **Every real-world figure cited in-page** (PROJECT.md §Content Currency).
- **Order:** (0) make the shared tool layer course-neutral (`lesson-tools.js` today stops unless the poker engine is loaded, and the rounding rule every tool must use lives inside `poker-engine.js`); (1) engine plus Module 1 as the pilot, on the free module; (2) Modules 2–4; (3) 5–7; (4) 8–10; (5) 11–13; (6) 14–16, then take `sports-betting` off the exemption list in `scripts/test-headings.js` and correct the card stats and description.

## 5a. Progress
- **Step 0 merged:** #44 (course-neutral tool layer). Its copy of this file is the pre-decision text; replace it with this version in the next Sports Betting PR.
- **Module 1 drafted (10 Dec, late):** `claude/sb-m01-draft.js`, for Jon's review. Built in a scratch copy of main at 8cb30f3: test-lessons, test-headings and build --check pass; the only failures are the two that need the course page's card 1 turned into a link (test-access-ladder, test-seo), which the contract does. No tool section yet: the `odds` tool comes with the engine in the same contract.
- **Contract items found while drafting:** add `'sports-betting/01': []` to `RELIES_ON` in test-lessons.js. Fractional odds written as `a/b` beside `=` in a maths box are read by the working check as division ("1/1 = 2.00" failed), so write fractional prices with a colon or a comma, never `a/b = decimal`.
- **Module 1 contract issued (11 Dec):** patch `claude/sb-module-1.patch` (sha256 8d34edb7…c67b9) against main 8cb30f3: betting engine and its test, the `odds` tool, Module 1 with the tool, course page card 1 and start button as links, old Module 1 removed, `MOD_FUNCS` keyed by module number, docs, and this file as `docs/audits/sports-betting.md`. Engine rule for fractional twins: an exact fraction with a bottom number up to 20 first, otherwise the simplest fraction that shows as the price (1.91 → 10/11; 1.45 → 9/20; 1.01 → 1/67).
- **Modules 2–4 contract issued (11 Dec):** patch `claude/sb-modules-2-4.patch` against #45's tree (6a1b626), with the merge of #45 as its first step. Module 2 "The overround" (tool `book`), Module 3 "Fair chances" (tool `fair`), Module 4 "Expected value" (no tool). Engine additions: book, overround, margin, spread, stakesToPay, fairProportional, fairEqual, expectedValue, edge, tested against exact fractions in 3,000 random markets. Sources cited in-page: GOV.UK *Gambling duty changes* (26 Nov 2025) in Module 2; Cain, Law and Peel (2000), Hegarty and Whelan (2025) and Paul and Weinbach (2005) in Module 3. Found in the browser check and fixed before issue: the book tool's stakes used the pay-out as the total staked; the stakes sum moved into the engine (`stakesToPay`) so the tool does no arithmetic of its own there.
- **Modules 2–4 patch reissued (11 Dec, after CC's review stopped it):** (1) the book and fair tools showed rounded figures as working (e.g. "£100 ÷ 1.67 = £60.00"); the class fix moved the lesson test's working check into `scripts/working-check.js` and added `scripts/test-betting-tools.js`, which runs every betting tool on 10,000+ inputs through the same check; the tools now show enough places (shared helper) and work fractional prices as fractions. (2) "Paul and Weinbach (2005)" was a misattribution (their 2005 paper is on NCAA basketball); replaced by Elaad, Reade and Singleton (2020), *Finance Research Letters*: 16,000+ English matches since 2010, odds generally unbiased. (3) The favourite–longshot direction was wrong in Module 4 ("the margin, or worse") and loosely put in Modules 1 and 2 ("each price pays a little less"); fixed in all three, "in proportion" now stated wherever "minus the margin" is. Module 2's duty paragraph now says pool and spread bets are unchanged (GOV.UK). Hegarty and Whelan's 84,230 matches confirmed from the authors' VoxEU summary.
- **Modules 5–7 contract issued (11 Dec):** patch `claude/sb-modules-5-7.patch` against #46's tree (b84e645), with the merge of #46 as its first step. Module 5 "Accumulators" (tool `acca`), Module 6 "Poisson goals" and Module 7 "Score grid" (tool `goals` on both). Engine additions: accumulator, accumulatorReturn, poisson, scoreGrid (to 40 goals a side), matchResult, under, bothScore, tested against exact factorials, sums over the grid and a 400,000-match simulation. Sources cited in-page: Maher (1982), *Statistica Neerlandica*, and Dixon and Coles (1997), *JRSS Series C* (method only; no fitted values quoted). Course page cards 5–7 become links; the old in-page Accumulators, Bankroll and Building-a-model modules are removed. The old Bankroll content (Kelly, staking plans) is off the page until the new Module 10 ships; Kelly is still taught in the old Module 13 until then. Module 7's expected values are per £1 staked: £10 stakes needed the chances to more places than the page shows for the working to reproduce the penny.
- **Sign declarations (11 Dec, CC's caution on #47):** a figure whose direction is in words ("{{gap}} more", "loses {{ev|gbpAbs}}") would read wrongly if new figures turned it round. 31 such results across Poker and Sports Betting. Fixed in the shared layer: `results` may declare `sign`, the builder refuses a page whose declared sign doesn't hold, and test-lessons requires a sign wherever gbpAbs or a following direction word is used (#48).
- **Modules 8–10 contract issued (11 Dec):** patch `claude/sb-modules-8-10.patch` against #48's tree, with the merge of #48 as its first step. Module 8 "Half-time bets" (tool `htft`), Module 9 "Asian handicaps" (tool `asian`), Module 10 "Kelly staking" (tool `stake`). Engine additions: goalDiff, htft, asianLine, asianReturn, asianSplit, asianFair, kelly, growth, losingRun, losingRunShortcut; tested by columns and rows adding up to each half's and the whole match's result, a 200,000-match simulation of halves, Asian settlement against the rules written case by case on every quarter line, every line returning £1 at its fair price, Kelly maximising growth, and losing runs against every sequence of results counted one by one. Sources cited in-page: Premier League, *The stats that show Liverpool are by far the strongest finishers* (30 January 2024), for the second-half share of goals; Kelly (1956), *Bell System Technical Journal*. Jon's decisions (11 Dec): accept the Bankroll gap until Module 10 (now closed by it); remove the old Module 11. The old in-page Modules 8 (market efficiency and closing lines), 9 (Asian handicaps), 10 (HT/FT) and 11 (Poisson) are removed; card 11 shows the new Module 11's title as "Being rewritten" and opens a short note. Closing lines are off the page until the new Module 11 ships. Module 10's growth figures are the typical (geometric) growth, not the mean, which grows with any stake on a value bet. Module 10's losing-run chances in the text use the expected-runs shortcut; the tool works them out exactly.
- **Fixes on #49 (11 Dec):** Module 10's "twice Kelly grows it not at all" became "barely changes it" (×0.986 at its figures); the sign rule now also requires a sign on any result whose own format is gbpAbs (78 more, 111 in all).
- **Modules 11–13 contract issued (11 Dec):** patch `claude/sb-modules-11-13.patch` against #49's tree, with the merge of #49 as its first step. Module 11 "Real or lucky?" (tool `record`), Module 12 "Partial Kelly" (tool `kellymulti`), Module 13 "Exchanges" (tool `exchange`); chasing losses added to Module 10 (the plan put it there and Modules 8–10 had left it out). Engine additions: roiSpread, betsNeeded, normal, luckChance, closingValue, multiKelly, multiGrowth, afterCommission, liability, layAsBack, breakEven; tested against the two-outcome variance, 20,000 simulated records, known values of Φ, a closed form and nearby stakes for several-bet Kelly, and exchange settlement written out. Sources cited in-page: Franck, Verbeek and Nüesch (2010), *International Journal of Forecasting*, and Simon (2024), *Management Science*, on how good market prices are as forecasts; Racing Post on Betfair's Expert Fee (from 6 January 2025). Commission rates are examples, not facts about named exchanges: the exchanges' own help pages couldn't be reached from PC's session, so no rate is attributed to a named exchange. Old in-page Modules 12 ("The mistakes punters make") and 13 ("Discipline") retired; their topics are in Modules 2–5, 10, 11 and 12.
- **Open, separate contract:** the poker tools' working is not checked by any test (same class as (1)); extend `test-betting-tools.js`'s approach to them.
- **Module titles must be short:** the page title is "<title>: Sports Betting Maths Module N | MathsWins" and must be under 60 characters, so a module title can be at most 16 characters (15 from Module 10). The names in section 3 are descriptions; each module gets a short title and carries the long name in its subtitle. Module 1: "Reading the odds".

## 6. Decisions (Jon, 10 December 2026)
1. **The 16-module plan in section 3 is approved**, not the alternative.
2. **Offers (Module 14):** teach how to value an offer and the lay-off maths. Cut the "monthly income" and sign-up-farming questions.
3. **Card stats and description:** replace the unsourced claims with course facts, as Poker's card does, when the course ships.
4. **Archived drafts:** kept in `docs/archive/sports-betting-modules/`. They are a topic list, not a source.