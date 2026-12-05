# MathsWins — Project Document (v10)

**Last updated:** 5 December 2026
**Status:** Standalone, Stripe-only. QF Network failed; all QF work (dApp, contracts, backend, specs) is archived at git tag `archive/qf-final` in OrthogonalMaffs/MathsWins. Nothing QF-related is planned.

This is the single source of truth for facts and decisions (process lives in the project instructions). The repo's `PROJECT.md` should be an exact copy of this file. `CLAUDE.md` holds deployed state for Code Claude and must not contradict this document. If it's not in here, it hasn't been decided.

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

---

## Technical Stack

| Component | Detail |
|---|---|
| Hosting | GitHub Pages, repo OrthogonalMaffs/MathsWins, branch `main` |
| DNS | IONOS |
| Build step | None. Single-file HTML pages; course modules may be separate `.js` files |
| Fonts | DM Mono, Bebas Neue, Crimson Pro, Outfit (Google Fonts) |
| Maths rendering | KaTeX 0.16.9 CDN where needed |
| Payments | Stripe Payment Links (GBP) |
| Prices | `/assets/pricing.js`: single source for every displayed price, the homepage course cards and the course count |
| Auth | Google Identity Services sign-in; magic-link restore at `/restore/` as fallback |
| Backend | Cloudflare Worker `mathswins-restore` at api.mathswins.co.uk (auth, Stripe purchase lookup, upgrade credit) |
| User data | Cloudflare KV `RESTORE_KV`; session JWT and `mw_access_*` / `mw_premium` flags in localStorage |
| Analytics | GA4 `G-7GTLYCZMXN`, consent mode (default denied) with a cookie banner |

Retired GA4 IDs, never use: G-CLNF7GSB28, G-57E4YC6454, G-WEGLD3L2VQ, G-28ZYY6MXKP.

---

## Access & Purchase Flow

1. User signs in with Google (required before buying; buy sections are hidden behind sign-in).
2. Buy → Stripe Checkout.
3. Worker looks up the user's Stripe purchases (checkout sessions with `payment_status = 'paid'`, mapped to courses by product name in `mapProduct()`) and returns a session; frontend sets `mw_access_<slug>` / `mw_premium` flags. Returning from Checkout with `?session_id=` only triggers a verified refresh; no flag is ever set from the URL (since 49c3f7c).
4. On a new device: sign in with Google → purchases restored from Stripe.
5. **Upgrade credit:** spend on individual courses (net of refunds) is credited against Premium via single-use Stripe promo codes. The Worker floors the effective price at £0 and caps the coupon at the Lifetime price (total spend ≥ £99.99 → Annual free; ≥ £149.99 → Lifetime free).

**Premium unlocks every course, including Options Maths and Crypto Trading Maths** (the `mw_premium` flag unlocks all slugs).

---

## Pricing (Stripe live; values from `pricing.js`, all 23 tier links verified 5 Dec 2026)

| Course | Slug | Modules | Basic | Advanced | Master | Pro |
|---|---|---|---|---|---|---|
| Blackjack Academy | blackjack | 11 | £6.99 | £12.99 | £17.99 | — |
| Poker School | poker | 20 | £6.99 | £12.99 | £17.99 | £24.99 |
| Sports Betting Maths | sports-betting | 16 | £6.99 | £12.99 | £17.99 | — |
| Trading Maths | trading | 6 | £6.99 | £12.99 | — | — |
| Crypto Trading Maths | crypto-trading | 10 | £9.99 | £14.99 | £24.99 | — |
| Options Maths | options | 10 | £9.99 | £17.99 | £29.99 | — |
| Roulette Reality Check | roulette | 5 | £3.99 (single tier) | | | |
| Craps Decoded | craps | 5 | £3.99 | | | |
| Slots: The Ugly Truth | slots | 7 | £1.99 | | | |
| Lottery Maths | lottery | 5 | £1.99 | | | |
| Baccarat Breakdown | baccarat | 4 | £1.99 | | | |

**Premium:** Annual £99.99/year · Lifetime £149.99 one-time. Includes all 11 courses, all tools, all future releases. (First Lifetime sale: Dec 2026.)

**Free:** Module 1 of every course, all Everyday Maths, all tools, all games, all Learn articles.

To change a price: change the Stripe Payment Link and `pricing.js` together, then update the JSON-LD `offers` in that course page's `<head>` by hand (crawlers can't read JS-filled prices).

---

## Catalogue (live, 5 Dec 2026)

**Academy (11):** as in the pricing table above. Accents: Blackjack/Craps gold #d4a847, Poker green #2dd4a0, Sports Betting blue #2563eb, Trading emerald #10b981, Roulette red #ef5350, Slots magenta #e040fb, Lottery yellow #facc15, Baccarat dark gold #b8860b, Options cyan #06b6d4, Crypto Trading orange #f97316.

**Everyday Maths (6, free, accent sky #0ea5e9):** UK Tax, Compound Interest & Debt, Mortgages, Pensions, Inflation & Real Returns, Everyday Probability.

**Tools (28, free):** accumulator, child benefit, childcare costs, compound interest, crypto liquidation, debt snowball, dividend vs salary, emergency fund, free bet, habit cost, impermanent loss, invoice tax reserve, IR35, life insurance, mileage & expenses, mortgage overpayment, overround, pension gap, poker odds, rent vs buy, salary sacrifice, savings goal, self-employment tax, side hustle tax, stamp duty, student loan, take-home pay, VAT threshold. Hub at `/tools/`.

**Games (7, free):** Countdown Numbers, Cryptarithmetic Club, Don't Press It, Memory Matrix, RPS vs Machine, Sudoku Duel, Towers of Hanoi.

**Learn articles (7):** How to Calculate Poker Odds, How to Calculate Pot Odds, Is Card Counting Illegal in the UK?, Overround Explained, Salary Sacrifice Explained, What Is Impermanent Loss?, Why Your Pay Rise Is Making You Poorer.

**Sitemap:** 67 URLs.

---

## Design System

Dark theme only. `--bg #050709`, `--surface #0a0d14`, `--surface2 #0f1319`, `--border #161c28`, `--border2 #1e2638`, `--gold #d4a847`, `--teal #0d9488`, `--green-bright #2dd4a0`, `--red-bright #ef5350`, `--text #c8cdd8`, `--text-bright #e8ecf4`, `--muted #4a5568`, plus the course accents above.

| Font | Use |
|---|---|
| Bebas Neue | Headlines, titles, wordmark |
| DM Mono | Numbers, stats, calculations |
| Crimson Pro | Prose; `.pln` always italic |
| Outfit | UI, buttons, navigation |

Components: stats bar · `.mb` maths box · `.pln` plain-English translation · `.pt` key point · `.dg` danger · `.gd` positive.

Rules: every mathematical claim shown in a `.mb`; every `.mb` has a `.pln`; no marketing language; every tool usable by someone who has never seen the terminology; all navigation uses crawlable `<a>` tags.

---

## Compliance (every page, no exceptions)

- **Gambling content** (Blackjack, Poker, Sports Betting, Roulette, Craps, Slots, Lottery, Baccarat): responsible gambling notice: National Gambling Helpline 0808 8020 133, GamCare, BeGambleAware.
- **Crypto content** (Crypto Trading, crypto tools): "Cryptoassets are not regulated in the UK. Capital at risk."
- **Trading, Options, Crypto Trading:** "Not financial advice." A general capital-at-risk line for Trading and Options is pending Jon's decision (Open Items).
- No financial advice, trade recommendations or outcome predictions. No marketing to under-18s.

---

## Working Pattern

Roles, workflow, engineering ethos, the seven-field task contract and CC rules live in the **project instructions**, not here. This document holds facts; the instructions hold process.

---

## Deployment Checklist (every page)

```
[ ] GA4 G-7GTLYCZMXN with consent-mode defaults
[ ] Canonical URL exact (https, trailing slash)
[ ] <title> < 60 chars incl. "| MathsWins"; meta description < 155 chars
[ ] OG + twitter:card tags
[ ] Fonts loaded; dark theme; works at 375px
[ ] Internal links are <a> tags and resolve
[ ] Prices come from pricing.js (no hardcoded prices); JSON-LD offers match
[ ] Compliance notices for the content type
[ ] Tools: plain-English terms, cross-link to a course, WebApplication + FAQ schema
[ ] Courses: Module 1 free, rest gated
[ ] No MaffsGames content or links (except the About line)
[ ] Sitemap updated; indexing requested in Search Console
[ ] No console errors
```

---

## Open Items

1. **Analytics claim contradicts reality.** The homepage says "Cookieless analytics", but the site runs a consent banner and GA4 sets cookies once accepted. Either drop the claim or return to cookieless (`storage: 'none'`, no banner). Decision for Jon.
2. **Worker may not recognise some purchases (found 5 Dec 2026, unconfirmed).** `mapProduct()` reads the tier from the product name (e.g. "Sports Betting Maths – Basic"), but Stripe's Sports Betting product is named "Sports Betting Maths" with three prices and no tier suffix, so those purchases may map to nothing. Jon to confirm line-item names in Stripe. If more than one course is affected, map purchases by Stripe price ID instead of by name. Must be fixed before tiers are enforced.
3. **£0 checkouts are ignored.** The Worker skips sessions whose `payment_status` isn't `'paid'`; 100%-off checkouts are `'no_payment_required'`. Blocks the planned gift upgrade for the one Sports Betting Basic buyer (decided: gift them Master via a 100%-off code rather than grandfather in code).
4. **Tier enforcement (decided: enforce).** Any tier currently unlocks the whole course, because pages check that an `mw_access_<slug>` flag exists, not its tier. Tier ranges move into `pricing.js` and drive both the copy and the unlocking. Flags must be reconciled with the Worker's list on every load: stale values such as `"granted"` from the old `?session_id=` handler count as no access. Pending: confirm cumulative tiers. Paid content also ships in public HTML in a public repo; browser-side gating only stops casual sharing (accepted for now).
5. **Compliance gaps.** Poker School lacks the helpline and GamCare; Roulette lacks GamCare. Notices are written by hand on each page, so a shared component is the likely fix. Decide whether Trading and Options carry a general capital-at-risk line.
6. **Stripe settings to confirm (Jon):** each Payment Link's after-payment redirect (recommended: back to its course page with `?session_id={CHECKOUT_SESSION_ID}`); whether any minimum charge is set on upgrade-credit coupons.
7. **Search Console:** request removal of the deleted `/parents/` and game URLs.
8. **Undecided / unknown:** FPL Maths (planned for Aug 2026; not in repo); Card Counter Tool (originally depended on QF NFTs; would need a Stripe-based design).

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
| Same content on MathsWins and MaffsGames split SEO and blurred brands | No shared content between the sites |
| Building on QF Network: chain failed, bridged funds stranded, the dApp had to be withdrawn | Don't make core revenue or access depend on a single third-party chain or token |
| Ground-truth docs went stale after a big change | After any structural change, update this doc, PROJECT.md and CLAUDE.md in the same task |
