# MathsWins — CLAUDE.md

## Identity
Platform: Academy (11 courses), Tools (28), Games (7), Everyday Maths (6), Learn (7 articles). Separate from MaffsGames (schools site, zero crossover).
- **Site:** mathswins.co.uk (GitHub Pages) | **Repo:** OrthogonalMaffs/MathsWins
- **Contact:** contact@mathswins.co.uk
- **Standalone and Stripe-only as of Dec 2026.** The QF dApp, contracts and backend are archived at git tag `archive/qf-final`.
- PROJECT.md is the decisions source of truth; CLAUDE.md must not contradict it.

## Reference Files (read on demand)
- `.claude/rules/` — academy courses, tools list, games roster, payment config, auth flow, directory structure
- `docs/stripe-payments.md` — Stripe Payment Links, access keys, upgrade credit, pricing.js rule

## Tech Stack
- Single-file HTML (no runtime build, no framework), KaTeX 0.16.9 served from `/assets/katex/0.16.9/` for maths rendering
- Fonts are self-hosted: woff2 files and `fonts.css` in `/assets/fonts/`, linked on every page by the generated `<!-- gen:fonts -->` block (`scripts/partials/fonts.html`). A new page must carry that marker pair in its `<head>`. No page may reference Google Fonts or jsDelivr; the drift check fails if one does. A new family or weight means a new woff2 file and `@font-face` rule in `fonts.css`
- Course cards on `index.html` and `academy/index.html` are generated from `assets/pricing.js`: after editing course data run `node scripts/build.js` and commit the result (the `Tests and generated HTML` GitHub Action fails a PR otherwise; it also runs every test file in `cloudflare-worker/` and `scripts/`). Never edit between the `COURSE-CARDS` markers by hand
- The GA4 snippet and cookie banner are generated into every page from `scripts/partials/analytics.html` and `scripts/partials/cookie-banner.html`, between `<!-- gen:analytics -->` and `<!-- gen:cookie-banner -->` markers. A new page must carry both marker pairs (and the fonts pair); no page may have analytics or banner code of its own. Google's tag loads only after the visitor accepts. To send an event, call `mwTrack(name, {tool, ...})`: it sends nothing without consent and only the bands and labels listed in `MW_TRACK_PARAMS` in the analytics partial (never a raw number or free text); pages must not call `gtag` directly. Edit the partial, run `node scripts/build.js`
- GitHub Pages hosting, Stripe Payment Links + localStorage (Phase 1 live)
- Cloudflare Workers + KV for auth (`api.mathswins.co.uk`)
- Google Identity Services for sign-in, GA4 (`G-7GTLYCZMXN`) loaded only after consent

## Business Model
- **Premium:** Annual £99.99 / Lifetime £149.99, includes all 11 courses including Options and Crypto Trading
- **Free:** Games, Everyday Maths, Tools, Module 1 of all courses
- **Upgrade credit:** spend toward individual courses credited against Premium

## Theme
- **Main site:** #050709 bg, #d4a847 gold, #0d9488 teal | Fonts: DM Mono, Bebas Neue, Crimson Pro, Outfit
- **Tone:** Confident, mathematical, zero-bullshit. Educational, not gambling.
- `.mb` math box | `.pln` plain English | `.pt` practical tip | `.dg` danger warning

## Relationship to Other Projects
- **maffsgames.co.uk** — sister site, schools-only. No content shared with MaffsGames; only link is the About credibility line. Zero branding crossover.

## Safety
- No wallet connection code without explicit approval
- No crossover with maffsgames.co.uk branding or contact

## Task Contract

All tasks arriving from Jon (relayed from Claude chat) will be structured as follows.
Do not begin work unless all six fields are present:

TASK: [one sentence description]
ROOT CAUSE: [what is actually wrong]
EXACT CHANGE: [file, function, what changes to what]
DO NOT TOUCH: [explicit exclusions]
SUCCESS CONDITION: [how to know the task is complete]
STOP IF: [conditions that require you to halt and report back to Jon]

### Behaviour rules
- Before touching any file, state your understanding of the ROOT CAUSE in one sentence.
- If you hit something unexpected, do not improvise. Invoke STOP IF and report back.
- Do not refactor, rename, reformat, or tidy anything outside EXACT CHANGE.
- One pass. If it isn't right, stop and report — do not attempt iterative self-correction.
- If a task arrives without this structure, ask Jon for the missing fields before proceeding.
