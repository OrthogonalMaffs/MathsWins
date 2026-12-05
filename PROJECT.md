# MathsWins — Project Document (v4)

> **Standalone and Stripe-only as of Dec 2026.** The QF dApp, contracts and backend are archived at git tag `archive/qf-final`.

## Single Source of Truth
This document defines everything about mathswins.co.uk. Both Project Claude (PC) and Code Claude (CC) work from this document. If it's not in here, it hasn't been decided.

**Last updated:** 5 April 2026

---

## The Brand

**Name:** MathsWins
**Domain:** mathswins.co.uk
**Tagline:** The Maths Behind Every Decision
**Mission:** Teach the mathematics behind every game of chance, competitive skill, and financial decision. Not gambling — education. Not tips — arithmetic.

**What MathsWins IS:**
- A mathematical education platform with four pillars: Academy, Games, Everyday Maths, Tools
- A suite of interactive trainers teaching probability, expected value, and decision theory
- A collection of free skill-based games and financial calculators
- Paid via Stripe (GBP) for courses

**What MathsWins IS NOT:**
- A gambling site, tipping service, or casino
- Connected to maffsgames.co.uk in any user-facing way (except one credibility line in About section)

**Relationship to MaffsGames:**
Completely separate. Different domains, repos, audiences, business models, and design systems. MathsWins may reference MaffsGames in the About section as a credibility signal. MaffsGames (schools, free) must NEVER reference MathsWins, academy products, or gambling content. One-way link structure: MathsWins → MaffsGames only, never the reverse.

---

## Who This Is For

**Primary:** Adults (18+) who gamble, trade, invest in crypto, or play competitive games and want to understand the mathematics.
**Secondary:** Maths enthusiasts who enjoy probability, game theory, and expected value as intellectual exercises.
**NOT for:** Children, problem gamblers seeking "winning systems," anyone looking for financial advice.

---

## Technical Stack

| Component | Detail |
|-----------|--------|
| Hosting | GitHub Pages (repo: OrthogonalMaffs/MathsWins) |
| Domain | mathswins.co.uk (DNS: IONOS) |
| Build step | None. Single-file HTML for everything. |
| Fonts (main site) | Google Fonts: DM Mono, Bebas Neue, Crimson Pro, Outfit |
| Maths rendering | KaTeX 0.16.9 CDN (where needed) |
| Payments (courses) | Stripe (live) — Payment Links + localStorage gating |
| Auth (main site) | Google OAuth via Cloudflare Worker |
| Backend (main site) | Cloudflare Worker (`mathswins-restore`) at api.mathswins.co.uk |
| User data (main site) | Cloudflare KV |
| Analytics | GA4 cookieless — see Analytics section |

---

## Current Deployed State

As confirmed by CC and CLAUDE.md (5 April 2026):

- **28 tools** with WebApplication schema and FAQ schema
- **20 parent guides** (10 KS3, 10 GCSE) at /parents/
- **13 games** (main site, MathsWins theme)
- **3 learn articles** live at /learn/
- **9 academy courses** (live with content gating)
- **6 everyday maths courses** (UK Tax fully built, 5 "Coming Soon")
- **90+ sitemap URLs**
- Full SEO: FAQ schema, WebApplication schema, Course schema, Article schema, OG tags, twitter:card tags
- Cookie consent banner on all pages with GA4 consent mode
- Google OAuth sign-in live across all pages
- Stripe payments live with upgrade credit system

---

## Analytics

**MathsWins measurement ID:** G-7GTLYCZMXN (confirmed live)
**MaffsGames measurement ID:** Separate property, separate ID. Zero crossover.
**Mode:** GA4 consent mode, cookieless (`storage: 'none'`, `anonymize_ip: true`).

**GA4 snippet for every HTML page:**
```html
<script async src="https://www.googletagmanager.com/gtag/js?id=G-7GTLYCZMXN"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-7GTLYCZMXN', {
    send_page_view: true,
    storage: 'none',
    anonymize_ip: true
  });
</script>
```

**RULE:** Verify the live ID from `view-source:https://mathswins.co.uk` before deploying. Do NOT use retired IDs: G-CLNF7GSB28, G-57E4YC6454, G-WEGLD3L2VQ, G-28ZYY6MXKP.

---

## Authentication & Access System (Main Site)

**Primary:** Google Sign-In (OAuth 2.0).
**Fallback:** Email magic link.
**Session:** httpOnly secure cookie, 90 days (365 for lifetime buyers).
**Backend:** Cloudflare Worker at api.mathswins.co.uk/auth
**User store:** Cloudflare KV — Google ID, email, purchases.

**Purchase flow:**
1. User signs in with Google
2. Clicks Buy → Stripe Checkout (email pre-filled)
3. Payment completes → Worker links purchase to Google account in KV
4. Session cookie updated, localStorage flags set
5. On any new device: Sign in with Google → purchases restored instantly

**Upgrade credit system (live):**
- Individual course spend credited toward Premium
- £1.00 minimum charge floor
- If total spend ≥ £99.99 → annual free; if ≥ £149.99 → lifetime free
- Single-use Stripe coupons via Coupons API, cached in KV 24 hours

---

## Pricing (Confirmed — Stripe Live)

### Academy Courses

| Product | Basic | Advanced | Master | Pro |
|---------|-------|----------|--------|-----|
| Blackjack Academy | £6.99 | £12.99 | £17.99 | — |
| Poker School | £6.99 | £12.99 | £17.99 | £24.99 |
| Sports Betting Maths | £6.99 | £12.99 | £17.99 | — |
| Trading Maths | £6.99 | £12.99 | — | — |
| Roulette Reality Check | £3.99 | — | — | — |
| Craps Decoded | £3.99 | — | — | — |
| Slots: The Ugly Truth | £1.99 | — | — | — |
| Lottery Maths | £1.99 | — | — | — |
| Baccarat Breakdown | £1.99 | — | — | — |
| Options Maths | £9.99 | £17.99 | £29.99 | — |
| Crypto Trading Maths | £9.99 | £17.99 | £29.99 | — |

### MathsWins Premium

| Plan | Price | Includes |
|------|-------|---------|
| Annual | £99.99/year | Everything — all courses, all tools, all future releases |
| Lifetime | £149.99 one-time | Everything, forever |

### Free Content

All games (13 on main site), all Everyday Maths courses (6), all tools (28), Module 1 of every academy course.

---

## Product Catalogue

### Academy Courses (12)

| Course | Slug | Modules | Accent | Status |
|--------|------|---------|--------|--------|
| Blackjack Academy | blackjack | 11 | Gold #d4a847 | Live |
| Poker School | poker | 20 | Green #2dd4a0 | Live |
| Sports Betting Maths | sports-betting | 16 | Blue #2563eb | Live |
| Trading Maths | trading | 6 | Emerald #10b981 | Live |
| Roulette Reality Check | roulette | 5 | Red #ef5350 | Live |
| Craps Decoded | craps | 5 | Gold #d4a847 | Live |
| Slots: The Ugly Truth | slots | 7 | Magenta #e040fb | Live |
| Lottery Maths | lottery | 5 | Yellow #facc15 | Live |
| Baccarat Breakdown | baccarat | 4 | Dark Gold #b8860b | Live |
| Options Maths | options | 10 | Cyan #06b6d4 | M1 live, M2–6 received |
| Crypto Trading Maths | crypto-trading | 10 | Orange #f97316 | Planned |
| Card Counter Tool | — | — | Gold #d4a847 | Planned (Phase 3) |

### Everyday Maths (6, all free)

| Course | Status |
|--------|--------|
| UK Tax Maths | Built (5 modules with interactive calculators) |
| Compound Interest & Debt | Coming Soon |
| Mortgage Maths | Coming Soon |
| Pension Maths | Coming Soon |
| Inflation & Real Returns | Coming Soon |
| Everyday Probability | Coming Soon |

### Free Tools (28)

Tools hub at /tools/. All include .mb and .pln sections, cross-links, WebApplication schema, FAQ schema.

Original 9: UK Student Loan Calculator, Free Bet Calculator, Poker Odds Calculator, Mortgage Overpayment Calculator, Compound Interest Calculator, Accumulator Calculator, Impermanent Loss Calculator, Crypto Liquidation Calculator, Salary Sacrifice Calculator.

Additional 19: Debt Snowball Calculator, UK Take Home Pay Calculator, Pension Gap Calculator, Side Hustle Tax Calculator, Self-Employment Tax Calculator, Invoice Tax Reserve Calculator, IR35 Calculator, Dividend vs Salary Calculator, VAT Threshold Monitor, Mileage & Expenses Calculator, Childcare Cost Calculator, Stamp Duty Calculator, Habit Cost Calculator, Rent vs Buy Calculator, Savings Goal Calculator, Emergency Fund Calculator, Child Benefit Calculator, Life Insurance Calculator, Overround Calculator.

### Parent Guides (20)

Hub at /parents/. KS3 (10): Negative Numbers, Algebra, Fractions, Ratio, Sequences, Area & Perimeter, Angles, Probability, Averages, Coordinates. GCSE (10): Expanding & Factorising, Simultaneous Equations, Trigonometry, Circle Theorems, Standard Form, Indices & Surds, Graph Transformations, Pythagoras, Probability Trees, Statistics & Data.

### Learn Articles (3, live)

| Article | Slug | Funnels To |
|---------|------|-----------|
| How to Calculate Poker Odds | /learn/how-to-calculate-poker-odds/ | Poker School |
| Salary Sacrifice Explained | /learn/salary-sacrifice-explained/ | Salary Sacrifice Tool |
| Overround Explained | /learn/overround-explained/ | Sports Betting Maths |

---

## Design System — Main Site

### Palette

| Token | Value | Usage |
|-------|-------|-------|
| --bg | #050709 | Page background |
| --surface | #0a0d14 | Card backgrounds |
| --surface2 | #0f1319 | Elevated surfaces |
| --border | #161c28 | Primary borders |
| --border2 | #1e2638 | Secondary borders |
| --gold | #d4a847 | Primary accent |
| --teal | #0d9488 | Brand secondary |
| --teal-bright | #2dd4bf | Highlights |
| --green-bright | #2dd4a0 | Positive values, Poker |
| --red-bright | #ef5350 | Negative values, Roulette |
| --blue | #2563eb | Sports Betting |
| --purple | #7c3aed | Slots |
| --accent-yellow | #facc15 | Lottery |
| --accent-darkgold | #b8860b | Baccarat |
| --accent-emerald | #10b981 | Trading |
| --accent-cyan | #06b6d4 | Options |
| --accent-orange | #f97316 | Crypto Trading |
| --accent-sky | #0ea5e9 | Everyday Maths |
| --text | #c8cdd8 | Body text |
| --text-bright | #e8ecf4 | Headings |
| --muted | #4a5568 | Secondary text |

### Typography

| Font | Usage |
|------|-------|
| Bebas Neue | Headlines, product titles, hero text, wordmark |
| DM Mono | Numbers, stats, code, data, calculations |
| Crimson Pro | Body prose, plain English translations (always italic) |
| Outfit | UI text, buttons, labels, navigation |

### Component Patterns

- **Stats bar:** Grid of stat cells at top of each product. Number in DM Mono (accent colour), label in small caps.
- **.mb (maths box):** DM Mono, dark background, for formulas and calculations.
- **.pln (plain English):** Crimson Pro italic, cyan, translates maths into everyday language.
- **.pt (key point):** Accent left border, accent-dim background.
- **.dg (danger/warning):** Red left border.
- **.gd (positive/good):** Green left border.

### Design Rules

- Dark theme everywhere. No light mode.
- Every mathematical claim backed by a calculation in a .mb box.
- Every .mb calculation has a .pln plain English translation.
- No marketing language. Maths language only.
- Every tool usable by someone who has never seen the terminology.
- Responsible gambling helpline on every gambling product.
- FCA risk warning on every crypto/trading product.
- "Not financial advice" on Trading, Options, and Crypto Trading content.

---

## SEO Status

**Key query clusters (GSC, March 2026):**
- Salary sacrifice: 171 impressions
- Poker odds: 130 impressions (position 7 for "poker chances calculator")
- Mortgage overpayment: 83 impressions
- Overround: position 44.6 — low competition, now live as tool + article

**Critical fix deployed:** 48 homepage cards converted from onclick to `<a>` tags (2026-03-28).

**Strategy:** Tools → traffic, articles → education, courses → conversion.

---

## Working Pattern

### Roles

| Role | Who | Responsibility |
|------|-----|---------------|
| Jon | Human | Decisions, priorities, content review, deployment, domain/DNS, Stripe, Google Cloud |
| Project Claude (PC) | This project | Planning, specs, content, scenarios, tools, design, strategy |
| Code Claude (CC) | Separate Claude Code project | Implementation — file integration, repo commits, deployment, infrastructure |

### How Work Flows

```
PC builds content/specs → Jon reviews → sends to CC → CC implements → Jon verifies live
```

### Communication Rules

- Do not guess. If you don't know, say so.
- Do not ramble. Get to the point.
- No cheerleading. Respond with substance, not praise.
- Lead with the best solution.
- Challenge preconceptions. If Jon's wrong, say so with evidence.
- British English throughout.
- Manners matter.

### Two-Instance Model

- **PC (Project Claude)** — this instance: strategy, planning, architecture, content, specs, this document.
- **CC (Code Claude)** — separate Claude Code project: implementation and deployment.
- **CLAUDE.md** is the canonical source for deployed state.
- **This project document** is the canonical source for decisions.

---

## Handover Protocol (PC → CC)

Every handover MUST include:
1. **Handover document:** file list, exact deployment paths, modifications needed, dependencies, checklist
2. **Files:** all in one batch, clearly named
3. **Context:** why it matters, what it connects to, what comes next

---

## Task Contract Format (PC → CC)

```
TASK: [one sentence]
ROOT CAUSE: [what is actually wrong]
EXACT CHANGE: [file, function, what changes to what]
DO NOT TOUCH: [explicit exclusions]
SUCCESS CONDITION: [how to know it's done]
STOP IF: [conditions requiring Jon's input before proceeding]
```

All six fields required. CC must not begin work unless all six are present.

---

## Deployment Checklist

```
PRE-DEPLOYMENT CHECKLIST
========================

Page: ________________
Path: ________________
Date: ________________

[ ] GA4 measurement ID is G-7GTLYCZMXN
[ ] Canonical URL matches exact page URL (https, trailing slash)
[ ] <title> under 60 chars, includes "| MathsWins"
[ ] <meta name="description"> under 155 chars, primary keyword included
[ ] OG tags present (og:title, og:description, og:url, og:image)
[ ] twitter:card tags present
[ ] Google Fonts loaded (DM Mono, Bebas Neue, Crimson Pro, Outfit)
[ ] Dark theme (--bg: #050709) — no light mode
[ ] Mobile responsive (tested at 375px width)
[ ] All internal links working, using <a> tags (not onclick handlers)
[ ] Nav bar present with MathsWins branding
[ ] Footer present with site links and copyright
[ ] Cookie consent banner present with GA4 consent mode
[ ] Google Sign-In bar present (if applicable)

CONTENT-SPECIFIC CHECKS:

[ ] Gambling content: Responsible gambling notice
    (Helpline 0808 8020 133, GamCare, BeGambleAware)
[ ] Crypto/trading content: FCA risk warning
    ("Cryptoassets are not regulated in the UK. Capital at risk.")
[ ] Trading/options content: "Not financial advice" disclaimer
[ ] Tools: layman's explanation of all technical terms
[ ] Tools: cross-link to relevant academy/everyday course
[ ] Tools: WebApplication schema + FAQ schema
[ ] Academy courses: Module 1 free, remaining gated
[ ] Academy courses: pricing displayed correctly

SEO CHECKS:

[ ] Page added to sitemap.xml
[ ] Structured data (JSON-LD) present
[ ] Cross-links to 2-3 related pages
[ ] No duplicate content
[ ] Images have alt text
[ ] No JavaScript-only navigation (use <a> tags)

POST-DEPLOYMENT:

[ ] Page loads correctly on live site
[ ] GA4 real-time shows the page view
[ ] Request indexing in Google Search Console
[ ] Sitemap resubmitted if new pages added
```

---

## Quality Gates

### Before Any Push to Main

1. All HTML files pass W3C validation (no critical errors)
2. All JavaScript executes without console errors
3. GA4 measurement ID is G-7GTLYCZMXN across ALL files
4. No hardcoded test data, placeholder text, or TODO comments
5. Canonical URLs match actual deployed URLs
6. Sitemap updated for any new pages
7. All navigation uses `<a>` tags, not onclick handlers

## On the Horizon

### Short-Term

1. Continue /learn/ articles (target: 2 per week)
2. FPL Maths planning (build April, launch August 2026)
3. Games categorisation (Jon sends full list to PC)
4. MathsWins GA4 proper data review

### Deferred (Phase 3)

- Community Cup knockout tournaments
- Card Counter Tool
- Sudoku Duel native app

---

## Retired / Deprecated

| Item | Replaced By |
|------|-------------|
| Equatle | Maffsy (renamed everywhere) |
| Estimation Engine (competitive) | Moved to free games section |
| Simultaneous Battleships format | Turn-based async only (WebSocket infrastructure not justified) |
| QF token-only payments (courses) | Stripe (GBP) |
| localStorage-only content gating | Google OAuth + localStorage |
| GA4 ID G-CLNF7GSB28 | G-7GTLYCZMXN |
| GA4 ID G-57E4YC6454 | G-7GTLYCZMXN |
| GA4 ID G-WEGLD3L2VQ | G-7GTLYCZMXN |
| GA4 ID G-28ZYY6MXKP | G-7GTLYCZMXN |

---

## Separation From MaffsGames

CRITICAL. Completely separate: different domains, repos, GA4 properties, audiences, business models, design systems, contact emails. If anything crosses between the two sites, it is a bug. Fix immediately.

Parent guides at /parents/ are the one intentional bridge — MathsWins → MaffsGames only, never the reverse.

---

## Safety Rules

- **Never** expose private keys, API keys, or wallet credentials in committed files
- **Never** suggest `cat .env` or full-file exposure commands
- **No** wallet connection code on main site without Jon's explicit approval
- **No** financial advice, trade recommendations, or outcome predictions
- **No** marketing to under-18s
- Responsible gambling messaging on ALL gambling-related content
- FCA risk warning on ALL crypto/trading content
- Do NOT use `£` as a JavaScript function name — use `fmt` or similar
- Do NOT use non-ASCII characters in JavaScript function or variable names

---

## Lessons Learned

| What happened | Rule going forward |
|--------------|-------------------|
| GA4 measurement IDs got mixed between sites | Each site has its own GA4 property. Verify live ID from page source before deploying. |
| Multiple GA4 properties created accidentally | One property per site. Delete/archive extras immediately. |
| localStorage gating proposed for £150 product | Always recommend the modern, standard solution first (Google OAuth). |
| Magic link proposed as primary auth | Magic links are fallbacks. Google Sign-In is primary. |
| Files delivered without deployment instructions | Every handover includes file list, paths, changes needed, checklist. |
| Canonical URL mismatch blocked indexing | Canonical URLs must exactly match live URL: https, correct path, trailing slash. |
| `function £()` caused JS syntax errors | Never use non-ASCII characters in JS function or variable names. |
| Tools used jargon without explanation | Every tool must work for someone who doesn't know the terminology. |
| Worse solutions presented first | Lead with the best solution. One recommendation, clearly stated. |
| 48 homepage cards used onclick instead of `<a>` tags | All navigation must use crawlable `<a>` tags. |
| Jon reviewed MaffsGames GA4 data thinking it was MathsWins | Always confirm which project is in scope before analysis. |
| GA4 near-zero on current day caused alarm | Current-day near-zero is processing lag. Data finalises after midnight. |
| Cloudflare Worker route caught all traffic, returned 403 | Worker route must only handle api.mathswins.co.uk/*, not mathswins.co.uk/*. |
| /learn/ section set to noindex | Verify index/noindex status before adding pages to sitemap. |
| buildNumpad() called multiple times, duplicate buttons | buildNumpad() must clear existing buttons before appending. |
| Simultaneous Battleships specced before WebSocket infrastructure assessed | Always assess infrastructure requirements before committing to a real-time feature. |

---

*End of project document. This is the single source of truth. Both Project Claude and Code Claude work from this.*
