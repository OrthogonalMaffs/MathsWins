# Stripe payments (Academy)

Moved from `docs/payment-architecture.md` on 5 Dec 2026, when the QF payment docs were withdrawn (they survive at tag `archive/qf-final`). MathsWins is Stripe-only.

## Stripe (Academy — Phase 1 live)
- Payment Links + localStorage
- `mw_access_SLUG` per course, `mw_access_all` for All Access
- Upgrade credit: server-side spend calculation, Stripe coupon generation, auto-applied via `?prefilled_promo_code=CODE`
- Worker: `api.mathswins.co.uk` (Cloudflare Worker `mathswins-restore`)

## Prices
- Every displayed price comes from `/assets/pricing.js`, which must match the Stripe Payment Link it sits next to (all 23 tier links checked 5 Dec 2026).
- The JSON-LD `offers` blocks in the course pages' `<head>` carry the entry price for crawlers and are kept in step by hand.
