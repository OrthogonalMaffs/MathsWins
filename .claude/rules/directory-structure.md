# Directory tree

Where things are in the repo. What the site contains and why: PROJECT.md §Catalogue. Every page is `<folder>/index.html`.

```
index.html                          # Landing page; course cards generated from assets/pricing.js
CNAME                               # Custom domain for GitHub Pages
404.html                            # Page not found (Four Signs, noindex); GitHub Pages serves it for any missing address
_config.yml                         # GitHub Pages (Jekyll) settings: excludes *.md, docs/, scripts/ and cloudflare-worker/, so only the site is published
robots.txt
sitemap.xml
PROJECT.md                          # Facts and decisions: the single source of truth
CLAUDE.md                           # How to work in this repo
.claude/rules/                      # Implementation guidance, one topic per file
.github/workflows/generated-html.yml  # "Tests and generated HTML": build check and every test file, on each PR and push to main

docs/                               # Not part of the site; not published
  specs/                            # Planning documents (course specs)
  audits/                           # Audit reports (e.g. poker-pot-odds.md)
  archive/sports-betting-modules/   # Longer drafts of the later Sports Betting modules, kept for the Sports Betting rewrite; not published

auth/
  mw-auth.js                        # Shared sign-in and access module (see auth-flow.md, payment-config.md)
account/index.html                  # My Account: profile, owned and available courses, upgrade banner (noindex)
restore/index.html                  # Restore access: Google sign-in or emailed magic link (noindex)
cloudflare-worker/
  worker.js                         # The Worker: sign-in, purchases, upgrade credit, Stripe webhook. Deployed by Jon via the dashboard
  test-access-ladder.mjs            # Tier ladder, canOpen, reconciliation, each course page's structure, and who sees each lesson page
  test-page-access.mjs              # Academy hub banner and account page ask mwAuth; no page reads flags
  test-mw-auth.mjs                  # Only a 401 signs out; checkout-return handling
  test-price-map.mjs                # PRICE_MAP against the hand-kept Stripe price list and pricing.js
  test-purchases-cache.mjs          # getPurchases cache and webhook invalidation
  test-typed-tokens.mjs             # Token types per endpoint; magic-link sign-in

academy/                            # Courses (see academy-courses.md)
  index.html                        # Academy hub; course cards generated from assets/pricing.js
  blackjack/
    module-1/ … module-11/          # Lesson pages, as poker/module-1/; the course page only lists and sells them
  poker/
    module-1/                       # A lesson page: built by scripts/build-lessons.js, never edited by hand (see lesson-standard.md)
    module-2/ … module-21/          # Lesson pages, as module-1/
  sports-betting/
    module-1/ … module-16/          # Lesson pages, as poker/module-1/; the course page only lists and sells them
  roulette/
    module-1/ … module-5/           # Lesson pages, as poker/module-1/; the course page only lists and sells them
  craps/
    module-1/ … module-5/           # Lesson pages, as poker/module-1/; the course page only lists and sells them
  slots/
    module-1/ … module-7/           # Lesson pages, as poker/module-1/; the course page only lists and sells them
  lottery/
    module-1/ … module-6/           # Lesson pages, as poker/module-1/; the course page only lists and sells them
  baccarat/
    module-1/ … module-4/           # Lesson pages, as poker/module-1/; the course page only lists and sells them
  trading/
    module-1/ … module-6/           # Lesson pages, as poker/module-1/; the course page only lists and sells them
  options/
    module-1/ … module-10/          # Lesson pages, as poker/module-1/; the course page only lists and sells them
  crypto-trading/
    module-1/ … module-10/          # Lesson pages, as poker/module-1/; the course page only lists and sells them

everyday/                           # Everyday Maths: free topics, declared in scripts/data/everyday.js
  index.html                        # Hub
  <topic>/index.html                # Hand-written until the topic's lessons land; then written by scripts/build-everyday.js
  <topic>/module-<N>/               # Free lesson pages, built by scripts/build-lessons.js from scripts/data/everyday/<topic>/ (lesson-standard.md, Free series)
  tax/
  compound-interest/
  mortgages/
  pensions/
  inflation/
  probability/

tools/                              # Calculators (see tools-list.md)
  index.html                        # Hub with filter pills; cards and tool counts generated from scripts/data/tools.js
  accumulator-calculator/
  child-benefit/
  childcare-costs/
  compound-interest/
  crypto-liquidation/
  debt-snowball/
  dividend-vs-salary/
  emergency-fund/
  free-bet-calculator/
  habit-cost/
  impermanent-loss/
  invoice-tax-reserve/
  ir35-calculator/
  life-insurance/
  mileage-expenses/
  mortgage-overpayment/
  overround/
  pension-gap/
  poker-odds/
  rent-vs-buy/
  salary-sacrifice/
  savings-goal/
  self-employment-tax/
  side-hustle-tax/
  stamp-duty/
  student-loan/
  take-home-pay/
  vat-threshold/

games/                              # Games, one single-file page each
  countdown-numbers/
  cryptarithmetic-club/
  dont-press-it/
  memory-matrix/
  rps-vs-machine/
  sudoku-duel/
  towers-of-hanoi/

learn/                              # Articles
  index.html                        # Hub; its article cards generated from scripts/data/articles/ by scripts/build-articles.js
  how-to-calculate-poker-odds/      # Built, as salary-sacrifice-explained/
  how-to-calculate-pot-odds/        # Built, as salary-sacrifice-explained/
  is-card-counting-illegal-uk/      # Built, as salary-sacrifice-explained/
  overround-explained/              # Built, as salary-sacrifice-explained/
  salary-sacrifice-explained/       # Built by scripts/build-articles.js from scripts/data/articles/ (article-standard.md); never edited by hand
  pay-rises-prices-and-frozen-tax-thresholds/  # Built, as salary-sacrifice-explained/ (moved 15 Dec 2026)
  what-is-impermanent-loss/         # Built, as salary-sacrifice-explained/
  why-your-pay-rise-is-making-you-poorer/  # Forwarding page to pay-rises-prices-and-frozen-tax-thresholds/, written by scripts/build-redirects.js from scripts/data/redirects.js (noindex)

about/index.html                    # About
terms/index.html                    # Terms of Use (noindex)
privacy/index.html                  # Privacy Notice (indexable)
qf-dapp/index.html                  # Notice that QF Games has closed (noindex)

assets/
  pricing.js                        # Single source for prices, course data and the access ladder
  tax-rates.js                      # Single source for the tax figures the tools use, one tax year, each sourced and dated; the shared dividend tax sum
  og-image.png                      # Social sharing image
  mathswins-wordmark.svg            # The wordmark in the top bar (dark backgrounds only)
  mathswins-favicon.svg             # The tab icon, linked from the fonts partial
  maths-box.css                     # The one rule for how maths boxes (.mb) break lines
  four-signs.css                    # The Four Signs design: palette, top bar, sign-in pop-up, page components
  content.css                       # Four Signs for the converted pages: old colour names remapped, shared building blocks
  lesson.css                        # Every style of a lesson page: boxes, colours, locked view
  lesson.js                         # Shows a lesson or its locked view, by asking mwAuth.canOpen
  practice-check.js                 # Marks a practice answer: the one rule, shared with the tests
  lesson-tools.js                   # Course-neutral runner and building blocks for lesson tools
  tool-numbers.js                   # The one rounding rule for every figure a tool shows (nearest, decimals, shownSoThat), percent(), which never rounds a chance to a certainty, and atLeastOnce() and never() for the engines; tested by scripts/test-tool-numbers.js
  betting-engine.js                 # Betting prices (reading, converting, implied probability, profit and returns), markets (book, overround, margin, equal-return stakes, fair probabilities), expected value, accumulators, Poisson goals (score grid, match result, under/over, both teams to score), half-time/full-time, Asian handicap settlement and fair prices, staking (Kelly, bankroll growth, losing runs), how far luck moves a record and closing-line value, Kelly for several bets at once, exchange commission and lay liability, free-bet lay-offs, hedging and cash-out, and in-play chances; tested by scripts/test-betting-engine.js
  betting-tools.js                  # The Sports Betting lesson tools (odds, book, fair, acca, goals, htft, asian, stake, record, kellymulti, exchange, freebet, hedge, inplay), registered with lesson-tools.js
  lottery-engine.js                 # Lottery games: exact line counts, every prize tier with or without a bonus ball, chances over several rounds, a line's value, ball counts and jackpot shares, rollovers, rolldowns and syndicates, saving, two-drum games and jackpot instalments; tested by scripts/test-lottery-engine.js
  lottery-tools.js                  # The Lottery lesson tools (lines, value, hot, rolldown, cost, annuity), registered with lesson-tools.js
  casino-engine.js                  # Roulette, craps and baccarat: bets and their edges, the wheels, runs, Martingale sessions, other staking systems, flat sessions, every craps bet, the pass line, odds and rolls per decision, the baccarat drawing rules and every shoe's chances, and slots: the GB stake and speed limits, the example game's reels and pay table counted, near misses, a second game for volatility, sessions and bankrolls worked exactly, free spins and progressive jackpots; tested by scripts/test-casino-engine.js
  blackjack-engine.js               # Blackjack: rules, the dealer's results, the value of every play, the strategy table, the house edge, insurance and side bets, a round's results and ruin, dealt rounds, Hi-Lo counting and index numbers, playing styles; tested by scripts/test-blackjack-engine.js
  blackjack-tools.js                # The blackjack lesson tools (bjplay, bjsoft, bjsplit, bjside, bjmyth, bjruin, bjrules, bjcount, bjdrill, bjindex, bjsession), registered with lesson-tools.js
  casino-tools.js                   # The casino lesson tools (wheel, martingale, systems, streak, session, dice, passline, oddsbet, crapsbet, crapshour, coup, shoe, commission, scorecard, slotcost, paytable, nearmiss, volatility, feature, jackpot, slotsession), registered with lesson-tools.js
  trading-engine.js                 # Trading: pips and spreads, leverage and margin under the FCA's retail CFD rules, expectancy and break-even win rates, losing runs, position sizing, the Kelly fraction and growth, the chance of a fall, worked exactly; tested by scripts/test-trading-engine.js
  trading-tools.js                  # The trading lesson tools (tradecost, rr, possize, tradeedge, survivors, drawdown), registered with lesson-tools.js
  crypto-engine.js                  # Crypto trading: fixed fees and the rise to break even, stablecoin peg bands, loans against crypto and their liquidation, simple and log returns, volatility over time, the normal curve's tails, volatility drag, liquidation prices for long and short positions, the chance of touching them under a random walk, funding, the constant-product pool and impermanent loss, funding over time and the cash-and-carry, token supply and unlocks, Bitcoin's issuance, signals found by chance, a trade placed ahead of a swap and a liquidation cascade in a stated model, portfolio spread and correlation, rebalancing, APR and APY and compounding against a fixed cost, value at risk and expected shortfall under a normal and a Student's t model, and the continuous Kelly fraction; tested by scripts/test-crypto-engine.js
  crypto-tools.js                   # The crypto trading lesson tools (chaincost, cryptovol, liqprice, poolloss, fundcost, tokensupply, forcedsell, cryptomix, apycalc, fattail), registered with lesson-tools.js
  options-engine.js                 # Options: payoffs and profits, intrinsic and time value, put-call parity, price ranges on the log scale, the normal curve, Black-Scholes and its Greeks (delta, gamma, theta, vega, rho), the one-step hedge and risk-neutral chance, binomial trees and the Cox-Ross-Rubinstein tree, implied volatility, the straddle, strategies built from legs with their limits, break-evens, risk-neutral average and chance of a profit, the Kelly fraction and the normal curve's far tails; tested by scripts/test-options-engine.js
  options-tools.js                  # The options lesson tools (optpayoff, optrange, optbinom, bsprice, optdelta, greeks, impliedvol, optstrategy, optrisk, optcase), registered with lesson-tools.js
  poker-tools.js                    # The poker lesson tools (combos, shove, deal, bubble, bluff, sizing, reads, bankroll, swings, tilt, bully), registered with lesson-tools.js
  poker-engine.js                   # Poker hands, ranges, equity, short-stack sums, ICM, deals, all-in pressure, bluffs, bet sizes, reads, bankroll, swings and the hand ranking; tested by scripts/test-poker-engine.js
  cards.css                         # How a playing card looks; the four-colour deck
  cards.js                          # The same card markup for scripts
  fonts/                            # Self-hosted woff2 files, fonts.css and licences
  katex/0.16.9/                     # Self-hosted KaTeX

scripts/
  build.js                          # Runs every generator (--check for CI)
  build-lessons.js                  # Lesson pages (academy/<course>/module-N/) from data/lessons/
  lessons-index.js                  # Finds the lessons from their content files; the only list of them
  data/lessons/<course>/<NN>.js     # One lesson's content and example inputs. Build-time only
  data/everyday.js                  # The free series: the Everyday Maths topics (slug, title, description, modules, notices, related tools)
  data/everyday/<topic>/<NN>.js     # One free lesson's content, as data/lessons/. Build-time only
  build-everyday.js                 # Each free topic's page, once content files exist for all its modules; refuses a partial topic
  tax-figures.js                    # Tax figures by path from assets/tax-rates.js, and the taxYear check; shared by the lesson and article builds
  build-articles.js                 # Learn articles (learn/<slug>/) from data/articles/ (article-standard.md)
  data/articles/<slug>.js           # One article's content, inputs, tax figures by path, and sources. Build-time only
  build-redirects.js                # A forwarding page at each old address in data/redirects.js
  data/redirects.js                 # The one table of moved addresses; scripts/build-redirects.js writes a forwarding page at each old address, checked by scripts/test-redirects.js
  content-checks.js                 # The checks lessons and articles share: figures worked again, working, nudges, typed numbers, line lengths, signs, styles
  marketing-phrases.js              # The one list of marketing and advice wording the site's copy may not use
  build-course-cards.js             # Course cards on index.html and academy/index.html, from pricing.js
  build-course-jsonld.js            # Course JSON-LD in each course page's <head> (name, description, entry price), from pricing.js
  build-related-tiles.js            # "More in the Academy" tiles on every course page, from each course's tile and related in pricing.js
  build-course-meta.js              # Each course page's description and og:description, from the course's meta in pricing.js
  build-pay-links.js                # Writes the href of every <a data-link> from the links in assets/pricing.js
  lesson-links.js                   # Links between tools, articles and the lesson modules that teach their maths, from each tool's `lessons` and each article's `related.lessons`; the one tile renderer for both directions
  build-lesson-links.js             # Writes each tool page's lesson links between its LESSON-LINKS markers
  build-page-jsonld.js              # JSON-LD for pages with none of their own (games, privacy), from each page's own title, description and canonical, between gen:page-jsonld markers
  build-tool-cards.js               # Tools hub cards and every tool count on tools/index.html, from data/tools.js
  data/tools.js                     # The one list of tools: slug, section, card text. Build-time only
  build-partials.js                 # Writes scripts/partials/ into every page between gen: markers; lints for stray analytics or banner code
  partials/fonts.html               # The one font set-up (also links four-signs.css and the favicon on every page)
  partials/site-footer.html         # The footer of pages in the Four Signs design (optional gen:site-footer markers)
  partials/analytics.html           # The one analytics snippet; defines mwTrack()
  partials/cookie-banner.html       # The one cookie banner
  partials/risk-notice.html         # "Capital at risk." on Trading and Options and their lessons
  test-course-cards.js              # A pricing.js change reaches both pages
  test-course-jsonld.js             # Every course page's Course JSON-LD is the generator's output, parses, and carries the lowest tier price
  test-course-copy.js               # No marketing phrase in any course's name, desc, tile or meta in pricing.js
  test-course-meta.js               # Every course page's description tags are the course's meta; a meta change reaches the page
  test-related-tiles.js             # Every course page's tiles are the generator's output; a tile change reaches every page that relates to it
  test-lesson-links.js              # Every declared lesson is built; tool blocks are the generator's; each page links to its lessons and each lesson links back; at most three
  test-lesson-next.js               # Every lesson ends with one link: to the next module, or back to its course or topic page
  test-tool-cards.js                # The tools list equals the tools/ folders; the hub's cards and counts match it
  test-partials.js                  # The partials and the lint
  test-ground-truth.js              # CLAUDE.md and the rules hold no module counts, prices or Payment Link counts
  test-maths-boxes.js               # Maths boxes use the shared rule and the one source convention
  test-course-screens.js            # On every course page the screens are siblings and <div> tags balance
  test-lessons.js                   # Every lesson page, in both series, matches its content file and the lesson standard
  test-everyday.js                  # The free series on a fixture topic: open pages, tax figures by path, the all-modules rule
  test-pay-links.js                 # Every payment link comes from pricing.js; none is typed anywhere else
  test-signin-controls.js           # mw-auth.js owns page sign-in controls (data-mw-signin, data-mw-when) through sign-in changes; no page wires its own
  test-api-base.js                  # The Worker's address is written once, in mw-auth.js
  test-redirects.js                 # The forwarding pages, the sitemap, and no published page linking to an old address
  test-articles.js                  # Every article page matches its content file and the article standard
  working-check.js                  # The one check that shown working gives the shown result, and the one reader of shown figures and bounds (readShown); used by test-lessons.js and the tool tests
  test-working-check.js             # working-check.js: a correct rounding passes at any size of figure, superscript powers, bounds as results, bounds refused as operands
  tool-harness.js                   # Runs lesson tools in Node in a stand-in page; used by test-betting-tools.js, test-lottery-tools.js and test-casino-tools.js
  test-headings.js                  # No heading or module tile name is typed in capitals
  test-tax-rates.js                 # Tools read tax figures from tax-rates.js; no page types one or shows an earlier year's
  test-page-jsonld.js               # Every marked page's JSON-LD is build-page-jsonld.js's output from its own head, and parses
  test-seo.js                       # Every indexable page has a short title, description, canonical, Open Graph tags and JSON-LD; JSON-LD parses and course prices match; one h1; no broken links; no "coming soon" on any page
  audit-seo.js                      # The full SEO report (node scripts/audit-seo.js); test-seo.js uses its readers
  test-poker-engine.js              # /assets/poker-engine.js against independent counts, a separate evaluator, a simulation and the lessons' own figures
  test-betting-tools.js             # Runs the Sports Betting tools on thousands of inputs; every line of working must give the result shown (working-check.js)
  test-lottery-engine.js            # /assets/lottery-engine.js against Pascal's triangle, brute-force counts of every line of small games, UK Lotto's published odds and exact fractions
  test-lottery-tools.js             # Runs the Lottery tools on thousands of games; every line of working must give the result shown (working-check.js)
  test-casino-engine.js             # /assets/casino-engine.js against exact fractions, every sequence of results for short sessions, and simulation
  test-blackjack-engine.js          # /assets/blackjack-engine.js against a second count of the dealer, simulation, the published charts and rule effects
  test-blackjack-tools.js           # Runs the blackjack tools on every starting hand; every line of working must give the result shown (working-check.js)
  test-trading-engine.js            # /assets/trading-engine.js against every sequence of trades, closed forms, a search and simulation
  test-trading-tools.js             # Runs the trading tools on many inputs; every line of working must give the result shown (working-check.js)
  test-crypto-engine.js             # /assets/crypto-engine.js against direct sums, numerical integration, closed forms, a simulation and the lessons' own figures
  test-crypto-tools.js              # Runs the crypto trading tools on many inputs; every line of working must give the result shown (working-check.js)
  test-options-engine.js            # /assets/options-engine.js against published values (the normal curve, Hull's Black-Scholes example and Greeks), every path of small trees, parity, convergence, simulation, finite differences and the Black-Scholes equation
  test-options-tools.js             # Runs the options tools on many inputs; every line of working must give the result shown (working-check.js)
  test-casino-tools.js              # Runs the casino tools on many inputs; every line of working must give the result shown (working-check.js)
  test-betting-engine.js            # /assets/betting-engine.js against exact whole-number and fraction arithmetic and a search of every fraction
  test-tool-numbers.js              # /assets/tool-numbers.js: halves away from zero, huge figures in digits, enough places for the working
  test-publish-scope.js             # _config.yml excludes every internal file and nothing the site loads or the sitemap lists
```
