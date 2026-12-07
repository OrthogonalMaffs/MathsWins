# MathsWins Directory Structure
- Blackjack, Sports Betting: Basic £6.99, Advanced £12.99, Master £17.99
- Poker School: Basic £6.99 (M1-7), Advanced £12.99 (M1-14), Master £17.99 (M1-17), Pro £24.99 (M1-20)
- Options Maths: Basic £9.99, Advanced £17.99, Master £29.99 (standalone course, included in Premium)
- Crypto Trading Maths: Basic £9.99, Advanced £14.99, Master £24.99 (standalone course, included in Premium)
- **MathsWins Premium:** Annual £99.99/year, Lifetime £149.99 (all 11 courses, including Options and Crypto Trading)
- FREE: Games, Everyday Maths, Module 1 of all academy courses, Tools

**Upgrade Credit System (LIVE — built 2026-03-17):**
- Users who bought individual courses get credit toward Premium upgrade
- Worker endpoint `GET /auth/upgrade-credit` calculates total spend (refund-aware), creates single-use Stripe coupons
- Promo codes auto-applied via `?prefilled_promo_code=CODE` on Payment Links
- Four UI states on account page: no spend, partial credit, annual free (spend >= £99.99), lifetime free (spend >= £149.99)
- `mw-auth.js` injects promo codes into all Premium Stripe links site-wide when user is signed in
- Stripe API key requires Coupons (Write) + Promotion Codes (Write) permissions
- Both Premium Payment Links have "Allow promotion codes" enabled in Stripe dashboard
- Results cached in KV for 24 hours, invalidated on purchase refresh

**Payment phases:**
- Phase 1: Stripe Payment Links + localStorage (LIVE)
- Phase 1.5: Google login + Cloudflare Worker auth + purchase restoration + upgrade credit (LIVE — built 2026-03-17)
- Phase 2: Cloudflare Workers for server-side payment verification (api.mathswins.co.uk)

## Current State

### Tagline
"The Maths Behind Every Decision" (updated 23 March 2026, was "The Mathematics Behind Every Game of Chance")

### Deployed & Live
- Landing page with game cards, academy cards, everyday cards, tools
- 7 free games (all built and playable)
- 11 academy courses with Stripe payment integration (Module 1 free on each), all included in Premium
- Academy hub page with MathsWins Premium (£149.99 lifetime / £99.99 annual)
- Options Maths and Crypto Trading Maths standalone courses (10 modules each, Module 1 free)
- 6 Everyday Maths courses (all live, free forever)
- **28 free tools** (finance, self-employment, property, family, lifestyle, betting, crypto) — see Tools section below
- Terms of Use page (16 sections, UK law, noindex)
- GitHub Pages enabled, CNAME set to mathswins.co.uk
- DNS configured at IONOS with A records pointing to GitHub Pages
- HTTPS enforced
- **Google Sign-In** on ALL pages site-wide (fixed top bar)
- **Account page** (`/account/`) — profile, owned courses, available courses, server-side upgrade pricing
- **Upgrade Credit System** — server-side spend calculation, Stripe coupon generation, auto-applied promo codes
- **Access restoration** via email magic link (`/restore/`) or automatic on Google login
- **Cloudflare Worker** (`mathswins-restore`) — auth, restore, upgrade credit endpoints (deployed via dashboard)
- **Cookie consent banner** on all pages — GA4 loads only after Accept; snippet and banner generated from `scripts/partials/`
- **Privacy Notice** (`/privacy/`) — indexable, in the sitemap, linked from the banner and footers
- **About page** (`/about/`) — four pillars, MaffsGames credibility line
- **Learn hub** (`/learn/`) — educational articles with CollectionPage schema
- **7 Learn articles** (see the Learn section of the directory tree)
- **Full SEO** on all pages (sitemap: 68 URLs) — title, description, canonical, OG tags, twitter:card, FAQ schema on tools, WebApplication schema on tools
- **SEO fix (28 March 2026):** homepage cards converted from onclick divs to `<a>` tags (40 cards)

### Not Yet Built / In Progress
- Stripe redirect URLs (need to set `?session_id=` on all 18 Payment Links in Stripe dashboard)
- Card Counter Tool (£4.99/month or £29.99/year, requires BJ Master — build after Phase 1 verified)
- FPL Maths (build April 2026, launch August 2026)

## Directory Structure
```
index.html                          # Landing page (dark theme, nav pills)
CNAME                               # mathswins.co.uk
auth/
  mw-auth.js                       # Shared auth module — Google Sign-In, session management, purchase gating
account/
  index.html                        # My Account page — profile, purchases, upgrade prompts
restore/
  index.html                        # Access restoration — Google login + email magic link fallback
cloudflare-worker/
  worker.js                         # Cloudflare Worker — auth + restore endpoints (deployed via dashboard)
  wrangler.toml                     # Worker config (KV namespace, secrets, routes)
games/                              # Free games (single-file HTML each)
  countdown-numbers/index.html      # Classic 6-number target challenge with solver
  sudoku-duel/index.html
  towers-of-hanoi/index.html
  cryptarithmetic-club/index.html
  memory-matrix/index.html
  dont-press-it/index.html
  rps-vs-machine/index.html
academy/                            # Paid courses (single-file HTML each)
  blackjack/index.html              # 11 modules, 3 tiers, 78+ scenarios
  poker/index.html                  # 20 modules, 4 tiers, 350+ scenarios, 10 interactive tools
  sports-betting/index.html         # 16 modules, 3 tiers, live calculators
  roulette/index.html               # 5 modules, single tier, 100k-spin sims
  craps/index.html                  # 5 modules, single tier
  slots/index.html                  # 7 modules, single tier, 1k-spin sim
  lottery/index.html                # 6 modules, single tier
  baccarat/index.html               # 4 modules, single tier
  trading/index.html                # 6 modules, 2 tiers
  options/index.html                # Standalone, included in Premium. 10 modules, M1 free
  options/modules/                  # JS module files (M1-M10)
  crypto-trading/index.html         # Standalone, included in Premium. 10 modules, M1 free
  crypto-trading/modules/           # JS module files (M1-M10)
everyday/                           # Free everyday maths courses
  index.html                        # Everyday Maths hub page
  tax/index.html                    # 5 modules, UK income tax calculators
  compound-interest/index.html      # 4 modules, compound interest & debt calculators
  mortgages/index.html              # 5 modules, mortgage amortisation & overpayment calculator
  pensions/index.html               # 4 modules, tax relief, compound growth, lump sum, calculator
  inflation/index.html              # 3 modules, purchasing power, real vs nominal, shrinkflation
  probability/index.html            # 4 modules, base rates, Bayes, Monty Hall, birthday problem
about/
  index.html                        # About page — four pillars, MaffsGames credibility line
learn/
  index.html                        # Learn hub — CollectionPage schema, article cards by topic
  how-to-calculate-poker-odds/index.html   # Poker odds article
  salary-sacrifice-explained/index.html    # Salary sacrifice article
  overround-explained/index.html           # Overround explained article
  how-to-calculate-pot-odds/index.html     # Pot odds article
  is-card-counting-illegal-uk/index.html   # Card counting legality article
  what-is-impermanent-loss/index.html      # Impermanent loss article
  why-your-pay-rise-is-making-you-poorer/index.html  # Fiscal drag article
terms/index.html                    # Terms of Use (noindex, 16 sections, UK law)
privacy/index.html                  # Privacy Notice (cookies and analytics, indexable)
tools/                              # 28 free calculators (see Tools section below)
  index.html                        # Tools hub with filter pills
  student-loan/index.html
  take-home-pay/index.html
  pension-gap/index.html
  stamp-duty/index.html
  mortgage-overpayment/index.html
  compound-interest/index.html
  salary-sacrifice/index.html
  debt-snowball/index.html
  savings-goal/index.html
  emergency-fund/index.html
  self-employment-tax/index.html
  side-hustle-tax/index.html
  invoice-tax-reserve/index.html
  ir35-calculator/index.html
  dividend-vs-salary/index.html
  vat-threshold/index.html
  mileage-expenses/index.html
  childcare-costs/index.html
  child-benefit/index.html
  life-insurance/index.html
  rent-vs-buy/index.html
  habit-cost/index.html
  free-bet-calculator/index.html
  accumulator-calculator/index.html
  poker-odds/index.html
  impermanent-loss/index.html
  overround/index.html
  crypto-liquidation/index.html
assets/
  og-image.png                      # 1200x630 OG image for social sharing
  pricing.js                        # Single source for prices and course data
  fonts/                            # Self-hosted woff2 files, fonts.css (@font-face rules) and OFL licences
  katex/0.16.9/                     # Self-hosted KaTeX (css, js, fonts/, MIT LICENSE); used by academy/blackjack
scripts/
  build.js                          # Runs every generator (--check for CI). Run after editing pricing.js or a partial
  build-course-cards.js             # Generates the course cards in index.html and academy/index.html from pricing.js
  build-partials.js                 # Writes scripts/partials/*.html into every page between gen: markers; lints for stray analytics/banner code
  partials/fonts.html               # The one font set-up: two preloads and the /assets/fonts/fonts.css link
  partials/analytics.html           # The one GA4 snippet: loads Google's tag only after consent; defines mwTrack()
  partials/cookie-banner.html       # The one cookie banner
  test-partials.js                  # Checks the partials and the lint
  test-course-cards.js              # Proves a pricing.js change reaches both pages
.github/workflows/generated-html.yml  # "Tests and generated HTML": fails a PR if any test file in cloudflare-worker/ or scripts/ fails, or pages differ from the generators' output or carry their own analytics/banner code
```
