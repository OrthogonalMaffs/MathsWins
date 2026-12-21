# Stripe and Worker purchase mechanics

How a purchase is recognised, cached and turned into access. Prices, what is on sale, how many Stripe prices exist and the purchase decisions are in PROJECT.md §Pricing and §Access & Purchase Flow. Sign-in and tokens are in `auth-flow.md`.

## Recognising a purchase — `cloudflare-worker/worker.js`
- **`PRICE_MAP`** maps each Stripe price ID to `{ key, value }` (plus `premium: true` for Premium). `key` is `mw_access_<slug>` or `mw_premium`; `value` is the tier name for a tiered course, `'true'` otherwise. `mapPrice()` returns null, with a warning, for an unknown ID.
- A purchase is identified by price ID only, never by a product name (names are editable in Stripe).
- **One-off Premium passes** count for 365 days from purchase. The prices this applies to are one list, `PREMIUM_365_DAY_PRICES` in `worker.js`, used by `entitlementFor()`; a new one-off pass price joins that list as well as `PRICE_MAP`. `test-entitlement.mjs` checks every price in it.
- **A new Stripe price must be added to `PRICE_MAP`, and the Worker redeployed, or its buyers get nothing.** `test-price-map.mjs` holds the same list by hand, with each amount, and checks it against `PRICE_MAP` and `assets/pricing.js`; add the new price there too.
- `lookupPurchases()` reads the buyer's Stripe checkout sessions by email. The highest tier bought for a course wins. Premium sets every course key.
- **`getPurchases(email, env, { force })`** is the only read path: KV cache first, Stripe on a miss. Only `/auth/refresh-purchases` forces a fresh Stripe lookup.
- If Stripe is unavailable, `/auth/session` answers from the purchases in the session token and marks the response `stale: true`.

## Cache and webhook
- KV namespace `RESTORE_KV`: `purchases:<email>`, `upgrade-credit:<email>` and `upgrade-promo:<email>` (lifetimes: PROJECT.md §Technical Stack, User data; the upgrade-credit result is kept for 24 hours, and the upgrade-promo record expires after `UPGRADE_PROMO_TTL_S`). Every KV prefix the Worker writes has a row in the privacy notice's "What we collect" table, marked `data-kv`; `scripts/test-privacy-kv.js` checks this.
- `POST /stripe/webhook` verifies Stripe's signature with `STRIPE_WEBHOOK_SECRET` and, on `checkout.session.completed` or `charge.refunded`, deletes both of the buyer's cache keys (`invalidatePurchases()`). A bad signature gets a 400 and deletes nothing.
- `STRIPE_SECRET_KEY` needs Read on Checkout Sessions and Customers, and Write on Coupons and Promotion Codes.

## Purchase flags in the browser — `auth/mw-auth.js`
- The Worker's purchase list is copied into localStorage as `mw_access_<slug>` (tier name or `true`) and `mw_premium`.
- **Reconciliation:** every fresh response from sign-in, `/auth/session`, `/auth/refresh-purchases` or `/verify` clears all purchase flags and applies the Worker's list. A `stale: true` response leaves them as they are. Sign-out clears them.
- The flags are a copy, not proof: they count only for a signed-in user, and only `mw-auth.js` reads them. **No page reads `mw_access_*` or `mw_premium` itself**; `test-page-access.mjs` and `test-access-ladder.mjs` check this.
- There is no "All Access" product. A leftover `mw_access_all` flag opens nothing and is deleted at reconciliation.

## Deciding access — one place
All three functions apply the same rules: nothing beyond the free first module when signed out, and only a flag value that is in the course's ladder counts (`granted`, an unknown tier or any other value counts as nothing).
- `mwAuth.canOpen(slug, n)` — may the user open module `n`? Module 1 is always free. Otherwise the user must be signed in and hold Premium, or a tier whose entry in the course's `unlocks` table in `assets/pricing.js` reaches `n`.
- `mwAuth.hasAccess(slug)` — full access: the user can open the course's last module.
- `mwAuth.getTier(slug)` — what to display: `premium`, the tier name, `full` for a single-tier course, or null.

The ladder (which tier opens which modules) is the `unlocks` table in `assets/pricing.js` and nowhere else.

## Buying
- Buy sections are hidden behind sign-in: `#mw-buy-section` on course pages and `#mw-premium-section` on the academy hub show a sign-in prompt to a signed-out visitor.
- On a course page the buy section is hidden only with the top tier or Premium. With a lower tier, that tier shows "Owned", lower tiers "Included", and higher tiers stay for sale.
- **Return from Checkout:** on a `?session_id=` return, `mw-auth.js` strips it from the URL. Signed in, it calls `mwAuth.refreshPurchases()` and reloads; signed out, it shows a "Payment received, sign in" notice. The URL never sets a flag.
- To change a price or add a product, follow PROJECT.md §Pricing.

## Upgrade credit
- `GET /auth/upgrade-credit` totals the user's spend on individual courses, net of refunds, creates (or reuses, below) a single-use Stripe coupon and promotion code for that amount, and returns the effective Premium prices. Limits and thresholds: PROJECT.md §Access & Purchase Flow.
- `/auth/refresh-purchases` and the webhook both discard the cached result.
- The Worker keeps one live upgrade code per buyer (`upgrade-promo:<email>`, `upgradePromoCode()`): while the credit is unchanged and the code is active and unredeemed it is reused; otherwise a still-active old code is switched off and a new one made. `cloudflare-worker/test-upgrade-credit.mjs` checks this.
- When a user is signed in, `mw-auth.js` calls the endpoint and adds `?prefilled_promo_code=CODE` and the effective price to every Premium link on the page. Both Premium Payment Links must have "Allow promotion codes" switched on in Stripe.

## What the pages show
- **Academy hub:** the "Premium — active" banner replaces the Premium offer only for a signed-in user whose `getTier()` is `premium`, and follows sign-in and sign-out through `mwAuth.onAuthChange()`.
- **Account page:** "Your Courses" and "Available Courses" list every course in `pricing.js`, labelled from `getTier()`, with prices from `MW_PRICES.label()`. The upgrade banner uses `/auth/upgrade-credit` and has four states: no spend, partial credit, Annual free, Lifetime free.
