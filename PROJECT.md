# MathsWins — Project Document

**Last updated:** 8 December 2026
**Status:** Standalone, Stripe-only. QF Network failed; all QF work (dApp, contracts, backend, specs) is archived at git tag `archive/qf-final` in OrthogonalMaffs/MathsWins. Nothing QF-related is planned.

This is the single source of truth for facts and decisions; process lives in the project instructions. CLAUDE.md and .claude/rules/ hold implementation guidance for Code Claude and must not contradict this document. If it's not in here, it hasn't been decided.

---

## The Brand

- **Name:** MathsWins · **Domain:** mathswins.co.uk · **Contact:** contact@mathswins.co.uk
- **Tagline:** The Maths Behind Every Decision
- **Mission:** Teach the mathematics behind games of chance, competitive skill and financial decisions. Not gambling: education. Not tips: arithmetic.

**MathsWins is:** a paid maths-education site with four pillars (Academy, Everyday Maths, Tools, Games), paid for with Stripe in GBP.
**MathsWins is not:** a gambling site, tipping service, casino, or crypto/token project.

**Audience:** adults (18+) who gamble, trade, invest or play competitive games and want the maths; maths enthusiasts. **Not for:** children, problem gamblers seeking systems, anyone wanting financial advice.

---

## Separation From MaffsGames

MaffsGames (maffsgames.co.uk) is Jon's free schools site. Separate domain, repo, GA4 property, audience, business model, design and contact email.

- **The only link allowed:** one credibility line in the MathsWins About section. MaffsGames never references MathsWins.
- **No shared content.** No game, guide or page exists on both sites. Parent guides, 52-dle, Maffsy/Equatle, Estimation Engine, Prime or Composite, Sequence Solver and Higher or Lower were removed from MathsWins in Dec 2026 for this reason.
- Anything that crosses between the two sites is a bug.
- **Origin:** MathsWins began as the commercial half of a single MaffsGames platform that mixed free schools games with commercial content; the two were split into separate sites (MaffsGames repo: `OrthogonalMaffs/maffsgames`).

---

## Technical Stack

| Component | Detail |
|---|---|
| Hosting | GitHub Pages, repo OrthogonalMaffs/MathsWins, branch `main` |
| DNS | IONOS |
| Build step | No runtime build. scripts/ generates static course cards from pricing.js into index.html and academy/index.html, and the tools hub cards and counts from scripts/data/tools.js, and the analytics snippet and cookie banner from scripts/partials/ into every page; lesson pages in two series, the paid academy courses and a free series (the Everyday Maths topics declared in scripts/data/everyday.js, every module open, tax figures from tax-rates.js by path), with `scripts/build-everyday.js` writing a free topic's page only once all its modules exist, and `scripts/build-everyday-hub.js` writing the Everyday Maths hub's cards from the same topic list and its tax year from tax-rates.js; links from tool pages and articles to the lesson modules that teach their maths, and back from each module, generated from one declaration per tool (`lessons` in scripts/data/tools.js) or article (`related.lessons`) by scripts/lesson-links.js; a JSON-LD block on pages with none of their own (the games and the privacy notice), written by scripts/build-page-jsonld.js from each page's own title, description and canonical between `gen:page-jsonld` markers, with test-seo.js failing any indexable page that has no JSON-LD; a GitHub Action ("Tests and generated HTML") fails any PR where the committed HTML differs from the generator's output, a page carries analytics or banner code of its own, or any test file in `cloudflare-worker/` or `scripts/` fails (tests take course data from pricing.js; they hold none of their own). Run `node scripts/build.js` after editing pricing.js or a partial. Single-file HTML pages; course modules may be separate `.js` files. Pages builds with Jekyll; _config.yml excludes *.md, docs/, scripts/ and cloudflare-worker/ so only the site is published (guarded by test-publish-scope.js). |
| Moved addresses | One table, `scripts/data/redirects.js` (from, to, date, reason). `scripts/build-redirects.js` writes a noindex forwarding page at each old address (canonical and an instant refresh to the new one, plus a link), and refuses a missing target, a chain, a shared old address or overwriting a real page; `scripts/test-redirects.js` checks the forwarders, the sitemap and that no published page links to an old address. Every entry also needs a Cloudflare redirect rule (301, old path to new), set by Jon once the move is live; the forwarding page is the fallback. Entries: the pay-rise article (15 Dec 2026). |
| Fonts | Four Signs: Unbounded, Instrument Sans, Space Mono. Old look: DM Mono, Bebas Neue, Crimson Pro, Outfit (plus Inter on six games). All self-hosted in `/assets/fonts/` |
| Maths rendering | KaTeX 0.16.9, self-hosted in `/assets/katex/0.16.9/`, where needed |
| Payments | Stripe Payment Links (GBP) |
| Prices | `/assets/pricing.js`: single source for every displayed price, every Stripe Payment Link (`links`, written into each `data-link` href by `scripts/build-pay-links.js`), the homepage course cards and the course count |
| Tax figures | `/assets/tax-rates.js`: single source for the tax figures the tools use, for one tax year (2026/27), each with its GOV.UK, gov.scot or gov.wales source and the date checked: income tax (UK and Scottish bands), employee, employer and Class 4 NI, Class 2 (not payable), dividends, corporation tax, student loans, Child Benefit and its charge, pensions (annual allowance, its taper, the money purchase annual allowance, the lump sum allowance, the tax-free share and the minimum pension age) and automatic enrolment (trigger, qualifying earnings band and minimum contributions; added 15 Dec 2026), VAT, trading allowance, approved mileage rates, and property purchase tax for England and NI, Scotland and Wales. It also holds the sums the tools share (allowance taper, income tax, NI, Class 4, student loan repayments, the Child Benefit charge, the marginal rate of the next pound, dividend tax, corporation tax, property tax), so every tool computes them one way. Since 15 Dec 2026 (Q45) the seven personal-tax tools (take-home pay, salary sacrifice, student loan, Child Benefit, side hustle, self-employment, invoice tax reserve), and since 16 Dec (Q46) dividend vs salary, IR35, stamp duty and rent vs buy, have no tax sum of their own; `scripts/test-tax-tools.js` checks every tool page and runs the eleven against hand-worked figures. The property tax sum gives its band rows too (`propertyTaxBands`), for the stamp duty tool's table and its pre-April-2025 England comparison, whose old rates stay in the tool as history. Figures before and after: `docs/audits/tax-tools-after.md`, `docs/audits/tax-tools-2-after.md` (no figure changed in Q46). Fourteen pages load it: the tax, property, mileage and VAT tools and the UK tax maths course. `scripts/test-tax-rates.js` fails a page that types a figure the table holds, shows one from an earlier year, or uses tax figures without loading the table (10 Dec 2026) |
| Merging | Squash merge only; head branches are deleted automatically on merge (set 10 Dec 2026). Merge with `gh pr merge --squash` |
| Auth | Google Identity Services sign-in; magic-link restore at `/restore/` as fallback |
| Backend | Cloudflare Worker `mathswins-restore` (auth, Stripe purchase lookup, upgrade credit, Stripe webhook). Reachable at api.mathswins.co.uk and mathswins-restore.jonfox78.workers.dev; `mw-auth.js` calls api.mathswins.co.uk, written once as its `API_BASE` (pages read it from mwAuth.apiBase; `scripts/test-api-base.js` refuses the address anywhere else); the workers.dev address still answers. Deployed by pasting `cloudflare-worker/worker.js` into the Cloudflare dashboard (not wrangler). Secrets: STRIPE_SECRET_KEY, HMAC_SECRET, GOOGLE_CLIENT_ID, RESEND_API_KEY, STRIPE_WEBHOOK_SECRET. All Stripe calls pin API version `2026-02-25.clover` (`STRIPE_API_VERSION`). Required Stripe key permissions (restricted key `mathswins-worker`, names as in the Stripe dashboard): Read on Charges and Refunds, Checkout Sessions, Customers, Invoices, Payment Disputes, Payment Intents, Subscriptions; Write on Coupons, Promotion Codes |
| User data | Cloudflare KV `RESTORE_KV` (`purchases:<email>` cache, 1h; `upgrade-credit:<email>`); session JWT and `mw_access_*` / `mw_premium` flags in localStorage |
| Stripe webhook | Event destination `mathswins-purchase-cache` → https://api.mathswins.co.uk/stripe/webhook; snapshot payloads; events `checkout.session.completed`, `charge.refunded`, `charge.dispute.closed`, `customer.subscription.updated`, `customer.subscription.deleted`; clears the buyer's cache keys |
| Analytics | GA4 `G-7GTLYCZMXN`, consent mode (default denied) with a cookie banner; one generated snippet and banner on every page (`scripts/partials/`). Google's tag is loaded only after Accept (nothing is requested from Google before, or after Decline). Pages send events only through `mwTrack()`, which passes approved bands and labels and never raw figures. Described at `/privacy/`. Tracking cookies are wanted on MathsWins (unlike MaffsGames), with consent. GA4 event data retention 14 months (changed from the 2-month default, 7 Dec 2026) |

Retired GA4 IDs, never use: G-CLNF7GSB28, G-57E4YC6454, G-WEGLD3L2VQ, G-28ZYY6MXKP.

---

## Access & Purchase Flow

1. User signs in with Google (required before buying; buy sections are hidden behind sign-in).
2. Buy → Stripe Checkout.
3. Worker looks up the user's Stripe checkout sessions (`payment_status` `paid` or `no_payment_required`) and identifies each line item by **Stripe price ID** via `PRICE_MAP` in `worker.js`. `lookupPurchases()` then applies the validity rules, decided in one pure function, `entitlementFor()`: a full refund or a dispute closed as lost removes access (a partial refund does not, nor does a dispute still open or closed as won or `warning_closed`); Annual Premium counts only until the end of the last paid period (active or trialing: the current period; cancelled, past due, unpaid, incomplete or paused: the last period an invoice was paid for; nothing if that period's payment was fully refunded or its dispute lost); the legacy one-off £99.99 Premium counts for 365 days from purchase; Lifetime, the legacy £39.99 Premium and every course tier are permanent. Each session is counted once. Every access read goes through `getPurchases()` (KV cache, 1h, Stripe on a miss), so an expiry shows within the hour; upgrade credit reads `lookupPurchases()` directly (fresh), and `/request` reads it directly only to decide whether to send a link. The Stripe webhook clears the cache when a checkout completes, a charge is refunded, a dispute closes, or a subscription changes or ends, so a purchase shows on the buyer's next page load (allow up to ~1 minute). Returning from Checkout with `?session_id=` triggers a forced refresh; no flag is ever set from the URL.
4. **One meaning of signed in:** Google sign-in and the `/restore/` magic link both end with a Worker-issued session token. Tokens carry a type (`session` or `magic`) and each endpoint accepts only its own (Contract B, Dec 2026).
5. **Failure handling:** only an HTTP 401 signs a user out. If Stripe is unavailable, `/auth/session` returns the purchases in the session token (`stale: true`) and the user stays signed in.
6. On a new device: sign in with Google → purchases restored from Stripe.
6a. **Page sign-in controls** are marked `data-mw-signin` (opens the pop-up) and `data-mw-when="signed-in"`/`"signed-out"` (shown only in that state), and `auth/mw-auth.js` shows, hides and wires them on every sign-in change; no page wires or hides its own (Q30, 15 Dec 2026, after /restore/'s Sign in button did nothing for a signed-in visitor).
7. **Upgrade credit:** spend on individual courses (net of refunds) is credited against Premium via single-use Stripe promo codes. The Worker floors the effective price at £0 and caps the coupon at the Lifetime price (total spend ≥ £99.99 → Annual free; ≥ £149.99 → Lifetime free).

**Premium unlocks every course, including Options Maths and Crypto Trading Maths** (the `mw_premium` flag unlocks all slugs).

---

## Pricing (Stripe live; values from `pricing.js`, all 23 tier links verified 5 Dec 2026)

| Course | Slug | Modules | Basic | Advanced | Master | Pro |
|---|---|---|---|---|---|---|
| Blackjack Academy | blackjack | 11 | £6.99 | £12.99 | £17.99 | — |
| Poker School | poker | 21 | £6.99 | £12.99 | £17.99 | £24.99 |
| Sports Betting Maths | sports-betting | 16 | £6.99 | £12.99 | £17.99 | — |
| Trading Maths | trading | 6 | £6.99 | £12.99 | — | — |
| Crypto Trading Maths | crypto-trading | 10 | £9.99 | £14.99 | £24.99 | — |
| Options Maths | options | 10 | £9.99 | £17.99 | £29.99 | — |
| Roulette Reality Check | roulette | 5 | £3.99 (single tier) | | | |
| Craps Decoded | craps | 5 | £3.99 | | | |
| Slots Maths | slots | 7 | £1.99 | | | |
| Lottery Maths | lottery | 6 | £1.99 | | | |
| Baccarat Breakdown | baccarat | 4 | £1.99 | | | |

**Premium:** Annual £99.99/year · Lifetime £149.99 one-time. Includes all 11 courses, all tools, all future releases. (First Lifetime sale: Dec 2026.)

**Free:** Module 1 of every course, all Everyday Maths, all tools, all games, all Learn articles.

**Stripe prices and links:** `PRICE_MAP` holds 27 Stripe price IDs: the 23 course-tier prices, Annual and Lifetime (the 25 on sale, matching `pricing.js`), and 2 legacy Premium prices that are no longer on sale but still recognised for past buyers. The site carries 25 Payment Links: one per course tier and one each for Annual and Lifetime. These counts are stated here and nowhere else.

To change a price: **any new Stripe price must be added to `PRICE_MAP` in `worker.js` and the Worker redeployed, or buyers of that price get nothing.** Then update the Payment Link and `pricing.js` together, and run `node scripts/build.js`: the JSON-LD `offers` in each course page's `<head>` is generated from `pricing.js` (crawlers can't read JS-filled prices). Test and gift links may be new Payment Links, but must use an existing price.

---

## Catalogue (live, 5 Dec 2026)

**Academy (11):** as in the pricing table above. Accents: Blackjack/Craps gold #d4a847, Poker green #2dd4a0, Sports Betting blue #2563eb, Trading emerald #10b981, Roulette red #ef5350, Slots magenta #e040fb, Lottery yellow #facc15, Baccarat dark gold #b8860b, Options cyan #06b6d4, Crypto Trading orange #f97316.

**Everyday Maths (6, free, accent sky #0ea5e9):** UK Tax, Compound Interest & Debt, Mortgages, Pensions, Inflation & Real Returns, Everyday Probability. Being rebuilt to the lesson standard as free lesson series (one page per module, `scripts/data/everyday/<topic>/`), one topic per PR. **UK Tax: rebuilt 15 Dec 2026, 5 modules** (marginal and effective rates; where the marginal rate jumps, with the High Income Child Benefit Charge and the personal allowance taper; Scotland's bands, with the exact crossover salary; student loans, all five plans, and the marriage allowance; frozen thresholds, worked from the ONS CPI index to the freeze's end on 5 April 2031). Every tax figure comes by path from `assets/tax-rates.js`. Pension tax relief is taught in Pensions, not Tax (Jon, 15 Dec). Corrected from the old page: the freeze's end (2028 → 2031), the additional-rate threshold's 2023 change, 60% (income tax) and 62% (with NI) kept apart, the fiscal-drag example rebased on prices and both thresholds, and political verdicts removed. **Pensions: rebuilt 15 Dec 2026, 4 modules** (tax relief: relief at source, net pay and salary sacrifice, and 60% relief just above £100,000; the workplace minimum on qualifying earnings and starting ten years earlier at stated growth rates; the tax-free quarter, its £268,275 limit, taxed money in one year against two, and the annual allowance, its taper and the MPAA; annuity against drawdown, with how long a pot lasts). Pension and automatic enrolment figures come by path from `assets/tax-rates.js`. Corrected from the old page: relief at source above £100,000 is 60%, not 62% (NI only with salary sacrifice); the auto-enrolment minimum is on qualifying earnings; the annual allowance's "2025/26" label. Dropped as unsourced: the annuity rate quotes, "10–20% more" from shopping around, the enhanced-annuity figures and the "4% rule" with a 95% success chance. **Mortgages: rebuilt 15 Dec 2026, 5 modules** (the monthly payment and its first split; what is still owed year by year, total interest and the crossover; longer terms; overpaying, with months to clear from the closed form; trackers and the rate a deal ends on). Every example is £200,000 at a supposed 5% over 25 years; payments are rounded to the penny with the formula language's new `pence()` function, as lenders round them. Corrected from the old page: its payment (£1,111.05 at 4.5%; the formula gives £1,111.66) and every total built on it; its 35- and 40-year figures; its overpayment savings (£200 a month at 4.5% saves about £36,281 and 73 months, not £23,275 and 4 years 5 months); "more than half of each payment is interest for the first 13 years" (the tenth year at 4.5%). Dropped: the "47% return" framing, the unsourced "most deals allow 10%", "never sit on the SVR" and other advice. **Compound interest & debt: rebuilt 15 Dec 2026, 4 modules** (compounding, simple against compound; the credit card minimum as the FCA's floor, interest plus 1% of the balance or £5, worked in closed form; monthly and yearly rates, nominal and effective, and what an APR includes; the Rule of 72 against the exact doubling time). Module titles are short because the topic's name is long and lesson page titles must stay under 60 characters. Corrected from the old page: its minimum-payment figures rested on an unsourced 2.5% rule; its claim that a 21.9% APR "actually costs 24.2%" assumed the APR leaves out compounding (the module teaches both conversions; how UK APRs are defined is with Jon to check). Dropped: "free money", "the design is deliberate", "never pay the minimum", the four-ways £3,000 table with an invented fee. **Inflation & real returns: rebuilt 15 Dec 2026, 3 modules** (buying power at a supposed 3%, and the ONS CPI rise from September 2021 to September 2025, 23.9%; real returns worked exactly, with the subtraction shortcut shown as an approximation; unit prices and smaller packs). Corrected from the old page: "−7.5%" real return at 1.5% and 9% is −6.9%; dropped its unsourced January 2021–2026 price path, a CPI figure that goes stale, and advice. **Everyday probability: rebuilt 15 Dec 2026, 4 modules** (base rates and false positives, counted in people; Bayes' theorem, with a second independent test; Monty Hall by listing every case, with the host's rules stated; shared birthdays by counting pairs, the exact 50.7% typed from a script because the formula language can't write a product of 23 fractions). Dropped: "your brain is wired to get probability wrong", "almost everyone, including many doctors" (unsourced), "Always switch" as an instruction. With this, every Everyday Maths topic is on the lesson standard. Jon decided (15 Dec): the mortgage repossession warning stays on every Mortgage maths page. The hub, everyday/index.html, is generated too (15 Dec 2026): its cards from everyday.js and the tax year in its disclaimer from tax-rates.js, by scripts/build-everyday-hub.js; its stat counters, figures on cards and marketing copy were removed.

**Tools (28, free):** accumulator, child benefit, childcare costs, compound interest, crypto liquidation, debt snowball, dividend vs salary, emergency fund, free bet, habit cost, impermanent loss, invoice tax reserve, IR35, life insurance, mileage & expenses, mortgage overpayment, overround, pension gap, poker odds, rent vs buy, salary sacrifice, savings goal, self-employment tax, side hustle tax, stamp duty, student loan, take-home pay, VAT threshold. Hub at `/tools/`. The free bet, overround and accumulator calculators mount the Sports Betting course's tested tools (`freebet`, `book`, `acca`) rather than their own arithmetic (overround and accumulator moved 13 Dec 2026; American odds dropped, as in the course). Since 16 Dec 2026 (Q47) poker odds works its hand ranking and equity on `/assets/poker-engine.js` (which gained `equityMulti` for one to nine opponents, known or random), and crypto liquidation and impermanent loss work their liquidation prices, chances of liquidation and losses on `/assets/crypto-engine.js`; `scripts/test-engine-tools.js` checks all three. The chances of liquidation changed: they are now measured on the log scale, so a long position's are lower and a short's higher (`docs/audits/engine-tools-after.md`).

**Games (7, free):** Countdown Numbers, Cryptarithmetic Club, Don't Press It, Memory Matrix, RPS vs Machine, Sudoku Duel, Towers of Hanoi.

**Learn articles (7, all built from content files to the article standard, 14 Dec 2026; the index cards are generated from them):** How to Calculate Poker Odds, How to Calculate Pot Odds, Is Card Counting Illegal in the UK?, Overround Explained, Salary Sacrifice Explained, What Is Impermanent Loss?, Why Your Pay Rise Is Making You Poorer.

**Sitemap:** 68 URLs.

---

## Design System

**Four Signs (decided 9 Dec 2026; rollout in progress).** The site is moving from the dark theme to the Four Signs design. Jon dropped the dark-only rule on 9 Dec 2026.

- **Shared layer:** `/assets/four-signs.css`, linked on every page by the fonts partial. It holds the palette as variables (`--fs-ink #181719`, `--fs-paper #faf8ee`, `--fs-cream #fbf4df`, `--fs-violet #5425f5`, `--fs-lime #ccff37`, `--fs-orange #ff694a`), the top bar and sign-in pop-up that `auth/mw-auth.js` adds to every page, and every page component. A page in the new design has `<body class="fs">`.
- **Fonts:** Unbounded 800 (headings, wordmark, buttons), Instrument Sans (body), Space Mono (receipts, maths boxes, small labels). Self-hosted. The old families' files are still in `/assets/fonts/` and `fonts.css` (the playing cards use Inter); the rest can be removed once nothing references them.
- **The signs are the menu:** + Games, × Academy, ÷ Everyday, − Tools, = Learn.
- **Layout:** colour blocks with 2px ink gaps. The home page is the boldest; lessons read on warm cream with colour only where it means something (lime = the point to keep or a way in, orange = Academy and warnings, violet = your move). A receipt (white paper, mono type, torn edges, hard shadow) is used for worked sums (every `.mb`) and for what a buyer owns (the account page).
- **Every page is converted (9 Dec 2026)**, except the QF closure notice. Two routes:
  - **Rebuilt by hand:** home, Academy hub, Poker School course page, account, restore, and the Poker lesson pages (from the lesson builder). These have no `<style>` block.
  - **Converted from the old dark pages:** the other ten course pages, Everyday Maths, Tools, Learn, the seven games, About, Privacy, Terms. Each has `<body class="fs fs-page …">` and links `/assets/content.css`, which gives the old colour names (`--surface`, `--gold`, `--green` …) Four Signs values and draws the shared building blocks (panel, form field, button, maths box as a receipt, plain-English line, table, FAQ, tiles). Each of these pages keeps a `<style>` block for the layout that is its own (a results grid, a chart, a game board); it names no old colour or font. The old chrome (page nav, hero, footer) is gone: the top bar comes from `mw-auth.js`, the header is the shared `.fs-head`, the footer is the `site-footer` partial.
  - The ten course pages have the same landing as Poker School (header, "Choose your access", numbered module tiles by tier, "More in the Academy"); every course page lists and sells its module pages (as of 13 Dec 2026).
- **About and Privacy now load `mw-auth.js`** (for the top bar), like every other page.
- **Removed with the redesign:** the stat blocks on course cards (the unused `stats` were removed from `pricing.js` on 13 Dec 2026, and `test-course-cards.js` refuses them), the home page's hero counts and "0% Guesswork", the Poker course page's win-rate bar and "90% of recreational players" comparison, and the figures bar at the top of the other ten course landings. The Everyday Maths and tool pages keep their figures bars (tax thresholds and the like).
- **Cookie banner:** Accept and Decline are now equal buttons. The compliance notices carry no styles of their own.
- **Headings:** sentence case across the site, including module tile names, Poker module titles and the titles the course scripts show (decided 9 Dec 2026; applied 10 Dec 2026). Names and abbreviations keep their capitals (Kelly, Black-Scholes, Child Benefit, HMRC, ICM). Course names ("Craps Decoded", "Slots Maths") and game names ("Sudoku Duel") are names and keep theirs. A label before a colon keeps a capital after it ("Module 4: The Rule of 72", "Tool: Bet sizing planner", "Worked example: Three debts"); elsewhere the word after a colon is lower case. A Poker module's title also feeds its `<title>`, og:title and JSON-LD name, so those follow the heading. `scripts/test-headings.js` reads all visible text on every page — text between tags, the placeholder, aria-label, title and alt attributes, and every string in a page's scripts, as markup or as text — and fails any word of four or more letters in capitals that is not a listed abbreviation, any short ordinary word in capitals (AND, NOT, OR…), and Title Case in a piece of two to eight words. Names and abbreviations are listed in the test. The exceptions are listed there with reasons: the shouting in Don't Press It and RPS vs Machine, the statutory mortgage warning, the cryptarithm SEND + MORE = MONEY, the Towers of Hanoi peg names, the Accept button named on the privacy page, and the ten older in-page courses (baccarat, blackjack, craps, crypto-trading, lottery, options, roulette, slots, sports-betting, trading), which are exempt in full until each is rebuilt as module pages; a rebuild removes its exemption. Every other page passes in full (applied 10 Dec 2026).
- **Labels and buttons:** sentence case, like headings: buttons ("Calculate my savings", "Play again"), form labels, table headers, course links ("UK tax maths course (free)"), tool-card course labels, and the Academy eyebrows ("21 modules · 4 tiers", from `eyebrow()` in `/assets/pricing.js`). Poker verdicts read "Call", "Fold" and "Bet".
- **Tax names:** taxes are written in lower case: income tax, corporation tax, council tax, capital gains tax, inheritance tax, stamp duty, as the site has always mostly written them. Capitals only for the formal names of particular schemes, processes and statutes: National Insurance, Self Assessment, Child Benefit, Tax-Free Childcare, Stamp Duty Land Tax, Land and Buildings Transaction Tax, Land Transaction Tax, and GOV.UK service names quoted as such ("Check your Income Tax estimate"). The NAMES list in `scripts/test-headings.js` is the operative rule: a tax goes on it only by decision (decided 10 Dec 2026; GOV.UK's all-capitals style considered and not followed).
- **Emphasis:** a word stressed in running text is bold, in sentence case ("you save tax <strong>and</strong> National Insurance"), never capitals. Where the text cannot carry bold (meta descriptions, JSON-LD, FAQ questions, text set by `textContent`), the word is plain lower case (decided 10 Dec 2026).
- **Search:** the account and restore pages are noindex (useful only signed in or with an emailed link). Titles are sentence case and at most 60 characters; `scripts/test-seo.js` enforces the Deployment Checklist's search items on every indexable page (10 Dec 2026).
- **Logo:** the wordmark `/assets/mathswins-wordmark.svg` ("Maths" in paper, "Wins" in lime, the W extended into a rising stroke) is the top bar's brand, drawn by `mw-auth.js`; the favicon `/assets/mathswins-favicon.svg` (the lime W on ink) is linked once, in the fonts partial, so every page has it. Neither uses a maths symbol, so neither can be mistaken for the MaffsGames mark (a block M with plus and equals cut-outs). `test-partials.js` fails a page with an icon of its own or any path into MaffsGames' `schools/assets/` (10 Dec 2026).
- **Page not found:** `/404.html` in the Four Signs design (noindex), with the five signs as the way on. GitHub Pages serves it for any missing address, including the removed `/parents/` pages.
- **Carry on where you left off (decided 9 Dec 2026):** a lesson page tells `mwAuth.noteModule()` which module is open; `mw-auth.js` keeps it for a signed-in visitor, in that browser only (`mw_resume`: course, module number, title). The account page offers the way back if the module is still open to them; sign-out removes the note. It covers lesson pages, so Poker School today and each course as it is rebuilt. The privacy page describes it.
- **Wording:** "module", not "lesson", for a numbered part of a course (decided 9 Dec 2026). Applied to the Poker School course page and all 21 Poker module pages; `scripts/test-lessons.js` fails any module page whose text says "lesson". The ten other courses still open their modules inside the course page and use "module" already.
- **Sign-in (decided 9 Dec 2026):** unchanged. Google is the way in for new visitors; the emailed link serves existing buyers. Email as a full sign-in is held back.
- **Home page:** the Everyday, Tools, Learn and About tabs are gone; the board links to those sections' own pages. Games and the course tiles stay on the home page.

Rules: every mathematical claim shown in a `.mb`; every `.mb` has a `.pln`; no marketing language; every tool usable by someone who has never seen the terminology; all navigation uses crawlable `<a>` tags.

**Lesson layer (8 Dec 2026).** Lesson pages (`/academy/<course>/module-N/`) are built from content files to one standard, `.claude/rules/lesson-standard.md`, and styled only by shared stylesheets: `/assets/four-signs.css` (palette and fonts), `/assets/lesson.css` (every box type, including "You might be wondering"; a cream reading surface, with maths boxes drawn as receipts) and `/assets/cards.css` (playing cards). Cards use a fixed four-colour deck: ♠ black, ♥ red, ♦ blue, ♣ green. A lesson page defines no colour of its own. A lesson may end with a practice block: number or choice questions written in its content file, with every answer computed by the builder or a fixed option (never free text), and marked in the browser by one shared checker, `/assets/practice-check.js`. The palette and fonts above still describe every other page; bringing them into line is a later contract.

**Tone:** confident, mathematical, zero-bullshit. Educational, not gambling.

**Content policy:** the words "idiot" and "stupid" never appear anywhere on the site. "Muppet" is actively encouraged where appropriate.

---

## Compliance (every page, no exceptions)

Each notice is a generated partial (`scripts/partials/*-notice.html`). Which pages carry which notice is listed once, in `PAGE_PARTIALS` in `scripts/build-partials.js`, and CI fails if a listed page lacks its notice.

- **Gambling content:** 18+ notice naming the National Gambling Helpline (0808 8020 133) and GamCare. BeGambleAware was dropped because GambleAware closed on 31 March 2026.
- **Crypto content:** "Cryptoassets are not regulated in the UK. Capital at risk."
- **Trading, Options, Crypto Trading:** "Not financial advice." Trading and Options also carry "Capital at risk." (the `risk-notice` partial; Jon, 13 Dec 2026); Crypto Trading's own notice already says it.
- **Mortgage maths (Everyday Maths):** the statutory warning "YOUR HOME MAY BE REPOSSESSED IF YOU DO NOT KEEP UP REPAYMENTS ON YOUR MORTGAGE." on the topic page and every module, through the `mortgage-notice` partial, named in the topic's `notices` (15 Dec 2026; the hand-written page carried it).
- **Compound interest & debt (Everyday Maths):** where to get free debt help (StepChange, MoneyHelper), on the topic page and every module, through the `debt-notice` partial (15 Dec 2026; the hand-written page carried a StepChange line).
- No financial advice, trade recommendations or outcome predictions. No marketing to under-18s.

---

## Working Pattern

Roles, workflow, engineering ethos, the seven-field task contract and CC rules live in the **project instructions**, not here. This document holds facts; the instructions hold process.

---

## Deployment Checklist (every page)

```
[ ] GA4 G-7GTLYCZMXN with consent-mode defaults
[ ] Canonical URL exact (https, trailing slash)
[ ] <title> at most 60 chars incl. " | MathsWins", sentence case; meta description at most 160 chars; tax tools name the tax table's year
[ ] OG + twitter:card tags
[ ] Fonts loaded; Four Signs design (`<body class="fs">`; no old colour or font named in the page); works at 375px
[ ] Internal links are <a> tags and resolve
[ ] Prices come from pricing.js (no hardcoded prices); JSON-LD offers match
[ ] Compliance notices for the content type
[ ] Tools: plain-English terms, cross-link to a course, WebApplication + FAQ schema
[ ] Courses: Module 1 free, rest gated
[ ] No MaffsGames content or links (except the About line)
[ ] Sitemap regenerated (noindex pages are left out: 404, terms, account, restore, qf-dapp); indexing requested in Search Console
[ ] `scripts/test-seo.js` passes (titles, descriptions, canonical, Open Graph, JSON-LD and course prices, one h1, links, notices, no "coming soon": a live page is linked as live, and a page that does not exist is not mentioned)
[ ] No console errors
```

---

## Decisions

**8 Dec 2026, lessons:**
1. The Poker Module 2 pilot is the standard for every lesson of every course (`.claude/rules/lesson-standard.md`).
2. Poker School keeps its 21 modules and its tier ladder.
3. One page per module, at `/academy/<course>/module-N/`, built from a content file.
4. Rollout is module by module: a module moves to its own page when its lesson is rewritten; until then it stays in the course page.

**10 Dec 2026, Sports Betting rebuild** (audit and plan: `docs/audits/sports-betting.md`):
1. The course is rewritten from the maths up as 16 lesson pages; the live text and the archived drafts are a topic list, not a source. The audit found wrong figures in every tier, including Module 5's margin applied the wrong way round.
2. 16 modules and tiers 5 / 11 / 16 are unchanged. New order: 1 Odds and the probability inside them (free); 2 The overround and the bookmaker's margin; 3 Taking the margin out: fair probabilities and the favourite–longshot bias; 4 Expected value and value betting; 5 Accumulators: how the margin compounds; 6 Goals and the Poisson distribution, and building a ratings model; 7 Markets from the score grid: over/under, BTTS, correct score; 8 Half-time/full-time and conditional probability; 9 Asian handicaps; 10 Staking: Kelly, bankroll and losing runs; 11 Is the edge real? Closing-line value and sample size; 12 Fractional Kelly, correlated bets and selectivity; 13 Exchanges: back, lay and commission; 14 Free bets and offers: what they are really worth; 15 Hedging and cash-out; 16 In-play: pricing a match as the clock runs. Every topic an existing buyer paid for stays in the same tier.
3. Offers are taught as valuing an offer and the lay-off maths; no question presents offers as income.
4. When the course ships, its card stats and description are course facts, as Poker's are; "95% of bettors lose", "5–20% bookie margin" and "7 live calculators" go. Done 11 Dec with Modules 14–16, together with the same claims ("why 95% of bettors lose", "165+ scenarios") in the course promotions on four tool and article pages.
5. The archived drafts stay in docs/archive/sports-betting-modules/.
6. (11 Dec) A module title is at most 16 characters (15 from Module 10), because the page title "<title>: Sports Betting Maths Module N | MathsWins" must be under 60; the plan's names above become each module's subtitle. Module 1 is "Reading the odds". The course teaches fractional and decimal odds only, as UK bookmakers show them.

**11 Dec 2026, Lottery rebuild:**
1. The course's arithmetic and facts were checked and are sound; it is ported to the lesson standard, not rewritten. 6 modules, the same order and topics, single tier £1.99, Module 1 free: 1 Counting the lines (free); 2 Value of a ticket; 3 Lucky numbers; 4 Syndicates, rolldowns; 5 What £2 a week costs; 6 Powerball. Each module has a tool on `/assets/lottery-engine.js`.
2. Module 2 loses two lines of advice ("give to good causes directly", "almost anything else gives you more back"); the facts they sat on stay.
3. Module card and course tile copy is plain description: "The answer will depress you", "The number that changes minds" and the Slots tile's "worst expected value in gambling" go.
4. Two facts are confirmed before their module is built: Powerball's Match 4 + Powerball share of sales (Module 6 gives 1.4%, the published £33,000 estimate implies about 0.9%; 1.4% confirmed 11 Dec from the licence's table as quoted by a secondary source (the official PDF wasn't reachable), and Module 6 quotes no estimate), and the 21 November 2026 rolldown (£31; confirmed 11 Dec from the draw's results, with 10 October's £35). Edition 22's 8.88% jackpot share is confirmed from the official game procedures.


**11 Dec 2026, Roulette, Craps and Baccarat rebuild:**
1. All three move to the lesson standard on one shared, tested casino engine (`/assets/casino-engine.js`), with a tool per module. Courses, module topics, single tiers and prices unchanged; Module 1 free. Roulette: 1 The wheel; 2 The Martingale; 3 Other systems; 4 Streaks; 5 Session costs. Craps: 1 Two dice; 2 The pass line; 3 Odds bets; 4 Every bet ranked; 5 The cost of play. Baccarat: 1 How it's dealt; 2 The three bets; 3 Commission; 4 Scorecards.
2. Errors corrected: ten even-money losses in a row is (19/37)^10 = 0.128%, 1 in 784 (not 0.162%, 1 in 617), and a run of ten in 300 spins has a 16.7% chance (about one week in 6, not one in 2); eight blacks in a row is (18/37)^8 = 0.31%, 1 in 319 (not 0.65%); pass + 3× odds is 0.47% per pound wagered, and adding odds doesn't lower the pounds lost an hour (a £5 pass bet loses about £1.26 an hour at 60 rolls); laying odds is also a 0% bet; the baccarat Banker drawing table is taught.
3. Verdicts become facts: "lowest edge per pound", never "always bet Banker", "never play American" or "optimal strategy". Roulette Module 5 becomes "Session costs": a session's average cost, spread and chance of being ahead, as facts, with every instruction cut.
4. Course page and card copy are plain descriptions, approved by Jon as each page is rebuilt.

**12 Dec 2026, Blackjack rebuild** (plan: audit and errors in the project doc `claude/blackjack-plan.md`):
1. Blackjack Academy moves to the lesson standard on a tested blackjack engine (`/assets/blackjack-engine.js`), with a tool per module. Eleven modules, tiers and prices unchanged (Basic 1–4, Advanced 5–7, Master 8–11); Module 1 free. Modules: 1 Hard hands; 2 Soft hands; 3 Pairs; 4 Insurance; 5 Myths, tested; 6 Swings and ruin; 7 Table rules; 8 Card counting; 9 Counting practice; 10 Count deviations; 11 Session review.
2. The lessons teach one stated game: 6 decks, dealer stands on soft 17, double on any two cards and after a split, blackjack 3 to 2, no hole card (doubles and splits lose in full to a dealer blackjack). Every tool lets the reader change the rules.
3. Errors corrected: insurance costs 7.40% of the insurance stake with 6 decks (−£0.74 per £10, not −£3.72); one deck to six adds about 0.5 points to the house edge (not 0.06%); three Illustrious 18 indices (16 v 9 at +5, stand on 13 v 2 at −1 or above, hit 13 v 3 below −2); the myth simulations, the session replay's mistake costs and the side-bet edges are replaced by worked figures.
4. Card counting (Modules 8–10) stays, taught as mathematics: a casino may refuse a player, and games that reshuffle every hand reset the count. Side bets: insurance and even money exactly, Perfect Pairs and 21+3 from stated pay tables. Verdicts become facts, as for the casino courses.
5. Module 10 teaches the published Illustrious 18 (Schlesinger, hole-card games) with the source; the engine's average-shoe method lands within two of each published index (tested), and in the course's no-hole-card game the doubles against a 10 or an ace never apply.
6. The engine covers 4 to 8 decks (its method drifts for smaller shoes); the effect of 1 or 2 decks is quoted from the published figures (Wizard of Odds, rule variations), with the source, in Modules 5 and 7 (Jon, 12 Dec).

**12 Dec 2026, Slots rebuild** (plan: audit and errors in the project doc `claude/slots-plan.md`):
1. The course is renamed Slots Maths (Jon; the Stripe product name is changed by Jon) and moves to the lesson standard on the casino engine. Seven modules, single tier and price unchanged; Module 1 free. Modules: 1 What RTP means; 2 Reels and pay tables; 3 Near misses; 4 Volatility; 5 Bonus features; 6 Progressive jackpots; 7 A session.
2. Stated example games only: no real game is named or its figures quoted. The example game is three reels of 32 stops with a stated pay table, every outcome counted (RTP 31,405 ÷ 32,768 = 95.84%).
3. What can be counted and the GB rules, as facts with sources, replace the old psychology and motive claims; claims without a source go.
4. Errors corrected: the old 1,000-spin simulation paid 160% of stakes, not 96%; blackjack costs about £11.40 an hour at £25 a hand, not £1, and craps £1.26 at £5, not £0.35; autoplay, turbo, celebrated losses and buy-a-bonus have not been offered on GB online slots since 2021 (RTS 14; the Commission's 2020 instruction on feature buy-ins); the Commission does regulate how results are shown (RTS 7C forbids falsely displayed near misses); the stake limits were missing.
**13 Dec 2026, Trading, Options and Crypto Trading rebuild** (plan: audit and errors in the project doc `claude/trading-courses-plan.md`):
1. The three courses move to the lesson standard, Trading first, then Options, then Crypto Trading, on tested engines: `/assets/trading-engine.js`, `/assets/crypto-engine.js` (its own file, since its sums share nothing with Trading's beyond the rounding module), and `/assets/options-engine.js` (likewise its own file). Modules, tiers and prices unchanged.
2. "Capital at risk." is added to Trading and Options (Jon). Every rule quoted is cited in-page: the FCA's CFD rules (COBS 22.5, PS19/18: leverage 30:1 to 2:1, 30:1 on major currency pairs, close-out at half the margin, the published share of losing accounts) and its ban on crypto-derivatives for retail clients (PS20/10, from 6 January 2021).
3. The share of retail CFD accounts that lose is quoted from the FCA disclosure rule with a dated sample of the figures firms publish (IG 70%, CMC Markets 69%, Plus500 76%, read 13 Dec 2026).
4. Crypto Module 7 keeps the maths of liquidation cascades and drops the attacker's costed plan and named sites (Jon).
5. Advice becomes facts: no "never risk more than 1–2%"; the figures for each size instead.
6. Errors corrected so far: a EUR/USD pip is $10 a lot, not £10; UK retail leverage is at most 30:1, not 50:1; a run of ten losses in 500 trades at 45% wins is 43.3%, not "almost certain"; option prices come from risk-neutral, not real-world, probabilities; at 10× leverage with a 3.5% daily move (driftless random walk), liquidation comes within a day 0.43%, a week 28.1% and 30 days 60.3% of the time, not the old 0.35%, 5.2% and 15.8%; at 2% risked a 20% fall is about 6.4 times as likely as at 1%, not "double"; the Black-Scholes call at S £100, K £100, three months, 5%, 20% is £4.61 (4.61499…), not £4.62, and at 40% volatility £8.55, not £8.77; delta is not the chance of ending in the money (that is N(d₂), risk-neutral); an at-the-money straddle's delta is 2N(d₁) − 1, not nought; an at-the-money call loses more between 180 and 30 days out than in its last 30 days; impermanent loss at ten times the price is −42.50%, not −42.54%; a £6.50 call implies a volatility of 29.58% at 5%, not "≈ 28.5%"; the Kelly fraction for a bet that wins 2 with chance 70% and loses 3 is 25% of the account at risk, not 16.7%; in the earnings case the call alone breaks even at £156.50, not £162.50 (the straddle's break-even); 100% APR compounded quarterly is 144.14% APY, not 114.4%, monthly 161.30%, not 126.8%, and 500% APR daily 14,246%, not 14,641%; the old "optimal compounding frequency = √(2 × gas × APR)" had no consistent units and is replaced by working out every number of compoundings.


**14 Dec 2026, Learn articles rebuild** (plan and audit: the project doc `claude/learn-articles-plan.md`; Jon chose the recommended option on all four decisions):
1. Articles are built from content files (`scripts/data/articles/`, `scripts/build-articles.js`) to the article standard (`.claude/rules/article-standard.md`), with the lesson builder's code and checks shared through `scripts/content-checks.js`. Tax figures come from `assets/tax-rates.js`; every money figure and percentage is worked, never typed; facts carry a source and a checked date.
2. Both poker articles stay, with split scope (poker odds: outs, equity, the Rule of 2 and 4; pot odds: the price, ratios and implied odds), each linking to the other.
3. Card counting's edge is the Blackjack course engine's figure for its game at a stated spread and penetration, with a published figure where a reliable source is found.
4. The pay-rise article is rebased on the latest published pay and CPI figures, with the threshold freeze to April 2031, and without political verdicts.
5. Errors corrected so far: salary sacrifice saves the National Insurance on the amount reaching the pension (£240 a year on £3,000 at the basic rate), not the £672 or £1,032 the old page gave by comparing unequal pension amounts; a higher-rate taxpayer claims the extra relief through Self Assessment, so it is not a sacrifice saving; from 6 April 2029 only the first £2,000 sacrificed a year is free of National Insurance; a ten-leg accumulator at a 105% book a leg returns 61.4p in the pound, a loss of 38.6p, not 63p; the pot-odds article's implied-odds example is £15 ÷ £90 = 16.7%, not £15 ÷ £105, and a flush draw after the turn is 9 ÷ 46 = 19.6%, not 19.1%; card counting's edge is quoted from the Wizard of Odds' Hi-Lo simulation with its conditions (0.157% to 1.147% by spread and penetration) instead of an unsourced "0.5–1.5%", the answer covers Great Britain (section 42 of the Gambling Act 2005 does not extend to Northern Ireland), and the claim that split aces make "two blackjacks" is gone; the pay-rise article's teacher series spliced the Outer London M6 (£40,035) with the rest of England's U3, and its nurse series was a year out, so it is rebased on one official pay point each (the upper pay range maximum outside London, £40,490 in 2019/20 to £52,835 in 2026/27; Band 5 top in England, £30,112 to £39,043) against the ONS CPI index: both fall short of prices before tax (by £940 and £724 a year), and after tax and NI the real-terms gap is £46 and £61, not the old £1,067 and £990; impermanent loss at double the price is £171.57 on £3,000, not £171.60.
6. The Learn index's cards are generated from the articles' content files (`hub` field); every article has exactly one card.
7. The pay-rise article moved on 15 Dec 2026 (Jon) to /learn/pay-rises-prices-and-frozen-tax-thresholds/, matching its title; its old address forwards there (Moved addresses, Technical Stack).
---

## Open Items

1. **Tier enforcement (live 7 Dec 2026):** ladder tiers enforced through `mwAuth.canOpen()`/`getTier()` from the `unlocks` table in `pricing.js`; flags count only when signed in and are reconciled with the Worker on every load; no page reads purchase flags directly. Later: "pay the difference" upgrades between tiers. Paid content still ships in public HTML in a public repo; browser-side gating only stops casual sharing (accepted for now).
2. **Purchase validity (decided 7 Dec 2026; implemented 8 Dec 2026, PR #18, Contract W; live once Jon pastes the Worker):** a full refund or a lost chargeback removes access; a partial refund keeps it. Only a dispute closed as lost removes access: one still open, or closed as won or `warning_closed`, changes nothing. Annual Premium = access while its Stripe subscription is paid up (each payment covers 365 days; cancelled → until end of paid period). Legacy one-off £99.99 Premium = 365 days from purchase. Lifetime and the legacy £39.99 Premium are permanent.
3. **Cookies (resolved 7 Dec 2026):** pre-consent `_ga` cookies on 8 pages and all "cookieless" claims fixed site-wide (PR #3). Fonts and KaTeX self-hosted (PR #4), so no third party sees visitors for them.
4. **Terms page** was corrected for analytics and accounts (§11); a full read-through of the remaining Terms text is still owed.
5. **Capital-at-risk line (decided 13 Dec 2026):** Trading and Options carry "Capital at risk." through the `risk-notice` partial.
6. **Stripe settings (Jon):** set each Payment Link's after-payment redirect back to its course page with `?session_id={CHECKOUT_SESSION_ID}`; deactivate test links (Lottery `…0K`, Slots `…0N`, and the Sports Betting gift link `…0M` once redeemed) and the test promotion codes; check whether any minimum charge is set on upgrade-credit coupons.
7. **Existing buyers:** emailed 7 Dec 2026 asking them to sign in once; the Sports Betting Basic buyer was sent a free Master upgrade code.
8. **KV write limits:** free plan allows 1,000 writes and 1,000 deletes a day; each cache miss costs one of each. Watch Workers analytics as traffic grows.
9. **Search Console:** request removal of the deleted `/parents/` and game URLs.
10. **Undecided / unknown:** FPL Maths (planned for Aug 2026; not in repo); Card Counter Tool (originally depended on QF NFTs; would need a Stripe-based design).
11. **Known issues, Poker School: closed 9 Dec 2026.** All 21 modules are lesson pages, and the course page holds no module content, no questions and no in-page engine: the old scenario player, with the answer checker that accepted any 2+ character substring ("8%" for 48.8%), was removed with the last two modules. The typed counts of scenarios, tutorials and tools were removed from the course claims on 8 Dec 2026 (counts return when they are generated from the data, in the SEO phase). Faults in the old content that went with it: the two Module 15 question faults (bf05, bf15); the old Module 14 rule "multiply the equity you need by the bubble factor"; three wrong geometric-sizing figures in the old Module 16; the old Module 18's quarter-Kelly figure; the old Module 19's unsourced downswing chances. The old engine's unused stylesheet rules went with the Four Signs redesign: the course page has no <style> block of its own (checked 15 Dec 2026).
12. **Lesson platform (8 Dec 2026):** Poker Modules 1–21, the whole course, are live as lesson pages at /academy/poker/module-1/ to /module-21/ (Module 1 free: shown in full to everyone, no buy panel), built by `scripts/build-lessons.js` from `scripts/data/lessons/poker/01.js`–`21.js`; Modules 3–10 shipped 8 Dec 2026 (content approved by Jon that day); Modules 11–13 shipped 8 Dec 2026 with practice sets and, on the lesson platform's tool block, their tools: a combination counter (11), shove or fold (12) and a deal calculator (13), all on `/assets/poker-engine.js`, which `scripts/test-poker-engine.js` checks against all 2,598,960 five-card hands, exact equities from a separate evaluator, and ICM listed order by order; Modules 14–16 shipped 8 Dec 2026 the same way, with a bubble factor calculator (14), a bluff calculator (15) and a bet sizing planner (16); Modules 20–21 shipped 8 Dec 2026 with a tilt cost calculator (20) and an all-in call calculator (21); Modules 17–19 shipped 8 Dec 2026 with a bluff share calculator (17), a bankroll calculator (18) and a swings calculator (19), for which the lesson formula language gained square roots, e to a power, logarithms and the normal curve, each worked out two ways (builder and test). The old Module 19's downswing chances ("~60%, ~15%, ~3%") had no source or time span and are replaced by the chance of a fall of a given size from any point, which is the risk-of-ruin formula; the old Module 18's "1/81 chance of halving" at quarter Kelly was wrong and is gone; the /lab/ pilot is deleted. The two items owed on Module 2 were settled on 8 Dec 2026: the pot is now defined without the word "bet" (no term waivers remain), and the EV working is shown in fractions that reproduce −£10.87. Module 2's two-card working is also in fractions now (1 − 1,406 ÷ 2,162), not a subtraction from a rounded decimal. Practice sets for Modules 1 and 3–10 were added on 9 Dec 2026 (66 questions), so every Poker module now has one: 236 questions in all.
13. **Pot-odds formula wrong (Poker): closed 8 Dec 2026.** Every scenario set the audit covered (Modules 1, 3 and 4) is replaced by a lesson, and Module 2's lesson teaches call ÷ (pot + bet + call). Audit: `docs/audits/poker-pot-odds.md`.
14. **Payment links: closed 15 Dec 2026.** Every Stripe Payment Link is in `pricing.js` (`links`, beside the prices); `scripts/build-pay-links.js` writes the href of every `<a data-link="<key>">` from it, `mw-auth.js` and the account page find a link by `data-link` or read `pricing.js`, never a typed URL, and `test-pay-links.js` refuses a payment link anywhere else. The Worker keeps its copy of the two Premium links, checked against `pricing.js` by `test-price-map.mjs`.
15. **Poker hand ranking and tools (9 Dec 2026).** **Ranking checked 9 Dec 2026:** the 169-hand ranking behind "top N%" (Modules 11, 12 and 21) is now the exact order, every board counted by a program independent of the site's engine (docs/audits/poker-ranking.md); the simulated list it replaces had 65 hands up to three places out, and Module 21's four equities against the top 40% are now exact (55.0%, 51.4%, 52.8%, 46.6%). The ranking is a convention (how often a hand beats one random hand), not the one true order of strength; Module 21 says so where "best 40%" first appears, and every tool with a range field shows a note under that field whenever it holds a share such as "top 40%" (one shared helper in lesson-tools.js; the note follows the field's own text, not the tool's checks). **Still open:** tool working lines wrap on a 320px phone when fields are at their limits (ordinary inputs are unaffected).

---

## Roadmap (agreed 7 Dec 2026)

**Now, in order:** (1) teaching rewrite, **Poker rebuild done 9 Dec 2026**: the lesson standard, the lesson builder, shared lesson.css and cards.css, all 21 Poker modules live on their own pages with practice sets, Modules 11–21 with tools on the shared engine, and the old in-page engine removed from the Poker course page. Next: Sports Betting (plan approved 10 Dec 2026, §Decisions; step 0, a course-neutral tool layer, done 10 Dec; Module 1 and the betting engine done 11 Dec; Modules 2–4 done 11 Dec; Modules 5–7 done 11 Dec; Modules 8–10 done 11 Dec; Modules 11–13 and 14–16 done 11 Dec: all 16 modules are lesson pages, the course page only lists and sells them, and it is under test-headings), then Lottery, to the same standard (plan agreed 11 Dec 2026, §Decisions; **done 11 Dec 2026**: all 6 modules are lesson pages with tools on the lottery engine, the course page only lists and sells them, and it is under test-headings), then Roulette, Craps and Baccarat on one casino engine (plan agreed 11 Dec 2026, §Decisions; Roulette done 11 Dec: all 5 modules are lesson pages with tools on the casino engine, and the course page only lists and sells them; Craps done 12 Dec, the same; Baccarat done 12 Dec, the same: the casino rebuild is complete), then Blackjack (plan agreed 12 Dec 2026, §Decisions; Modules 1–3 and the blackjack engine done 12 Dec, Modules 4–7 done 12 Dec, Modules 8–10 done 12 Dec, Module 11 and the course page done 12 Dec: the course only lists and sells its module pages), then Slots (plan agreed 12 Dec 2026, §Decisions: renamed Slots Maths; stated example games only; countable maths and the GB rules in place of psychology claims; Modules 1–3 and the slots section of the casino engine done 13 Dec, Modules 4–7 and the course page done 13 Dec: the course only lists and sells its module pages), then Trading, Options and Crypto Trading (plan agreed 13 Dec 2026, §Decisions; Trading Modules 1–3 and the trading engine done 13 Dec, Modules 4–6 and the course page done 13 Dec: the course only lists and sells its module pages; Options Modules 1–3 and the options engine done 13 Dec, Modules 4–6 (Black-Scholes, delta, the other Greeks) done 13 Dec, Modules 7–10 and the course page done 13 Dec: the course only lists and sells its module pages; Crypto Trading Modules 1–3 and the crypto engine done 13 Dec, Modules 4–6 done 13 Dec, Modules 7–10 and the course page done 13 Dec: the course only lists and sells its module pages. **The teaching rewrite of every course is complete.**); (2) SEO and site quality; (3) content currency (Slots stake limits, Sports Betting duty); (4) Horse Racing Maths, then Premium Bonds (free).

**Done 7 Dec 2026:** static course cards (PR #2), consent-first analytics + accurate privacy notice (PR #3). Self-hosted fonts and KaTeX (PR #4). PRs #8–#14: facts in PROJECT.md only (#8); SEO audit script (#9); shared .mb rule (#10); generated sitemap (#11); Poker Module 21 (#12); Poker lessons visible again (#13); generated compliance notices (#14).

**Then — SEO and site quality (high priority):** generate everything currently hand-written (JSON-LD offers, sitemap, related-course links, nav, footers, notices) from one source (related-course links: generated from pricing.js, 13 Dec 2026; JSON-LD offers: generated from pricing.js, 13 Dec 2026); full SEO audit (crawlable links everywhere, internal linking, meta/canonical, Search Console); design refresh once the structure is right.

---

## Content Currency

Courses that quote real-world rules or figures must be re-checked when those rules change. Tax tools: every April, update `/assets/tax-rates.js` to the new tax year from GOV.UK, add the old values to `RETIRED` in `scripts/test-tax-rates.js`, and correct whatever page text the test then flags. On 10 Dec 2026 the tools were found still on 2024/25 and 2025/26 figures, and two were charging Class 2 NI, abolished in April 2024; this is why the table exists. Known dependencies: Lottery (Lotto two-round format from 7 June 2026; UK Powerball from July 2026; rewritten Dec 2026), Slots (online stake limits £5 / £2 under-25s since April/May 2025, and the 2.5-second minimum game cycle; quoted in Module 1 with the Gambling Commission as source, and held as constants in the casino engine), Sports Betting (remote betting duty 25% from April 2027, quoted in Module 2 with its GOV.UK source; check it again when the rate takes effect). Every rewritten module cites its source in-page.

---

## Lessons Learned

| What happened | Rule |
|---|---|
| GA4 IDs mixed between sites | One property per site; verify the live ID from page source |
| Worse solutions offered first (localStorage gating for a £150 product) | Lead with the standard solution: Google sign-in |
| Files handed over without paths or checklist | Every handover: file list, paths, changes, checklist |
| Canonical URL mismatch blocked indexing | Canonical must match the live URL exactly |
| `function £()` broke JS | No non-ASCII identifiers in JS |
| Jargon in tools | Every term explained in plain English |
| 48 homepage cards used onclick | Navigation must be crawlable `<a>` tags |
| Worker route caught all traffic (403s) | Worker route covers api.mathswins.co.uk/* only |
| Prices and counts hardcoded per page drifted (homepage QF vs Academy GBP; "11 courses" with 9 cards) | One data source (`pricing.js`); render from it |
| EV shown with rounded decimals didn't reproduce the answer shown | Displayed working must reproduce the displayed answer; `test-lessons.js` checks it |
| Same content on MathsWins and MaffsGames split SEO and blurred brands | No shared content between the sites |
| Building on QF Network: chain failed, bridged funds stranded, the dApp had to be withdrawn | Don't make core revenue or access depend on a single third-party chain or token |
| Ground-truth docs went stale after a big change | After any structural change, update this doc, PROJECT.md and CLAUDE.md in the same task |
| Worker identified purchases by product name; tiered courses and Premium ("MathsWin" vs "MathsWins") never matched, so most buyers were invisible to sign-in (fixed 6 Dec 2026) | Identify purchases by Stripe price ID; never by editable display names |
| Purchase cache and session token were never invalidated on payment, so buyers who signed in before paying saw nothing | Event-driven invalidation (Stripe webhook) and one shared read path |
| Any API error signed users out | Only a 401 ends a session; upstream failures degrade to last-known data |
| Refund check read a field Stripe removed in 2022; refunds silently never counted | Pin one Stripe API version for every call; check field shapes against that version's reference. |
| Pages published every repo file, including internal .md documents rendered as pages | _config.yml excludes everything that isn't the site; a test guards it. |
