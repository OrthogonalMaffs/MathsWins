# Authentication & Access Control
  - `POST /auth/google` — verify Google ID token, read purchases (KV cache, Stripe on a miss), return a 30-day session token
  - `GET /auth/session` — validate existing session, return user info + products
  - `POST /auth/refresh-purchases` — force Stripe re-lookup (call after new purchase), invalidates upgrade credit cache
  - `GET /auth/upgrade-credit` — calculate total spend (refund-aware), create Stripe coupon + promo code, return personalised pricing
  - `POST /request` — send a magic-link email (token type `magic`, 1 hour, single use) to an address that has purchases
  - `GET /verify` — magic-link sign-in: redeem the `magic` token and return a 30-day typed session token in the same response shape as `/auth/google` (`ok, session, user, products, premium`; `name` and `picture` are empty). Purchases come from the KV cache, Stripe on a miss. 503 `retryable` if Stripe is unavailable (the link is already spent; request a new one)
- **Token types:** every token carries a `typ` claim and `verifyToken(token, secret, expectedType)` rejects a missing or mismatched one. `/verify` accepts only `magic`; `/auth/session`, `/auth/refresh-purchases` and `/auth/upgrade-credit` accept only `session`. All sessions are created by `issueSession()` (Google sign-in, `/verify`, refresh; only refresh forces a fresh Stripe lookup).
- **Untyped-session transition:** a token with no `typ` is accepted as a session (never as a magic link) until 14 Jan 2027, so sessions issued before typing was deployed survive. Delete `UNTYPED_SESSION_ACCEPTED_UNTIL` and its line in `verifyToken` after that date.
- **Environment secrets** (set via Cloudflare dashboard → Settings → Variables and Secrets):
  - `STRIPE_SECRET_KEY` — Stripe key (needs Read: Checkout Sessions, Customers; Write: Coupons, Promotion Codes)
  - `RESEND_API_KEY` — transactional email
  - `HMAC_SECRET` — 256-bit hex for token signing
  - `GOOGLE_CLIENT_ID` — Google OAuth Client ID
- **KV namespace:** `RESTORE_KV` — rate limiting, single-use tokens, purchase caching

### Frontend Auth Module — `auth/mw-auth.js`
- Loaded on ALL pages site-wide (50+ pages)
- Google Identity Services (GIS) renders sign-in button
- On login: calls `/auth/google`, stores session JWT in localStorage (`mw_session`), replaces the `mw_access_*` / `mw_premium` flags with the Worker's list, reloads page
- **Access is decided in one place:** `mwAuth.canOpen(slug, moduleNumber)`, from the ladder table (`unlocks`) in `/assets/pricing.js`. Module 1 is free; otherwise the user must be signed in and hold Premium, or a flag value in that course's ladder that reaches the module. Any other value (`granted`, `mw_access_all`, an unknown tier) opens nothing. Course pages call it at the top of `loadMod()`; `applyModuleLocks()` sets `.locked` on every `.mc[data-module]` card
- **Flag reconciliation:** every non-stale `/auth/session`, sign-in, refresh or `/verify` response clears all purchase flags and applies the Worker's list; a `stale: true` response leaves them; sign-out clears them
- **Purchase gating:** both `#mw-buy-section` (course pages) and `#mw-premium-section` (academy hub) gated behind login
- **Promo code injection:** when signed in, calls `/auth/upgrade-credit` and injects promo codes + effective prices into all Premium Stripe links on the page
- **No page reads purchase flags itself.** Only `mw-auth.js` touches `mw_access_*` / `mw_premium` in localStorage; pages ask `canOpen`, `hasAccess` or `getTier`
- Session auto-restored on page load from cached user data
- Public API: `mwAuth.getUser()`, `mwAuth.isSignedIn()`, `mwAuth.canOpen(slug, n)`, `mwAuth.hasAccess(slug)` (full access = can open the last module), `mwAuth.getTier(slug)` (`premium`, a tier name, `full` for a single-tier course, or null; what the hub banner and account page display), `mwAuth.signOut()`, `mwAuth.setSessionFromResponse(data)`, `mwAuth.refreshPurchases()`

### Account Page — `/account/`
- Profile card with Google avatar, name, email, membership badge
- "Your Courses" section — owned courses with tier labels
- "Available Courses" section — courses not yet purchased with pricing
- **Server-side upgrade banner** — calls `/auth/upgrade-credit` for real spend data (refund-aware), shows personalised pricing with auto-applied promo codes
- Four upgrade states: no spend (standard pricing), partial credit (effective price shown), annual free (spend >= £99.99), lifetime free (spend >= £149.99)
- "Free Content" section — Everyday Maths, Games, Tools
- Sign-in prompt if not logged in

### Access Flow
1. User visits academy course page → sees fixed auth bar at top
2. Buy section shows "Sign in to purchase" with Google button
3. User signs in → worker verifies Google token, looks up Stripe purchases, returns session JWT
4. Frontend replaces the localStorage flags (`mw_access_SLUG` = tier or `true`, `mw_premium`) with the Worker's list → page reloads
5. Modules unlock up to the user's tier (ladder in `pricing.js`). Buy section is hidden only with the top tier or Premium; with a lower tier it shows that tier as "Owned" and lower tiers as "Included"
6. If user doesn't own: buy section shows Stripe Payment Link buttons
7. After Stripe purchase: on a `?session_id=` return, `mw-auth.js` strips it from the URL; signed in, it calls `refreshPurchases()` (flags from the Worker's verified data) and reloads; signed out, it shows a "Payment received, sign in" notice. The URL never sets an access flag.

## SEO (Updated 28 March 2026)
- Sitemap: 68 URLs (`sitemap.xml`)
- All pages have: title, meta description, canonical, OG tags, twitter:card
- All 28 tools have: FAQPage schema, WebApplication schema
- Learn hub and articles indexed and in sitemap (previously /learn/ was noindex, fixed 28 March)
- Homepage cards converted from onclick divs to semantic `<a>` tags (40 cards, 28 March)
- Broken /about/ links fixed across 9 pages (28 March)
- OG image: `assets/og-image.png` (1200x630 PNG, dark theme with gold branding)
- 12 tools have GOV.UK links for direct entitlement/application access

## Analytics (Updated 23 March 2026)
GA4 (`G-7GTLYCZMXN`) with **cookie consent banner** on all pages, both generated from `scripts/partials/` (never hand-written per page) — **separate property from maffsgames.co.uk** (zero crossover). Google's tag is not loaded until the visitor accepts (and on later pages while `mw_cookies` is `accepted`); nothing is sent to Google before that or after Decline. Cookie consent persisted in localStorage (`mw_cookies`). Events go through `mwTrack()` only: approved bands and labels, never raw figures.

## Relationship to Other Projects
- **maffsgames.co.uk** — sister site, schools-only. No content shared with MaffsGames; only link is the About credibility line. Different repo, different branding, different audience. Zero crossover in branding or contact details.

## Tech Stack
- Single-file HTML games and courses (no runtime build, no framework); course cards generated from `pricing.js` by `scripts/build-course-cards.js`
- KaTeX 0.16.9 (self-hosted, `/assets/katex/0.16.9/`) for math rendering where needed; fonts self-hosted in `/assets/fonts/`
- GitHub Pages for hosting
- Stripe for card payments (Phase 1 live — Payment Links + localStorage)
- Cloudflare Workers + KV for auth and access restoration
