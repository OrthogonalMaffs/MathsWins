/**
 * MathsWins Access & Auth Worker
 * api.mathswins.co.uk
 *
 * Endpoints
 *   POST /request      — send magic link to the supplied email (restore flow)
 *   GET  /verify       — redeem a restore (magic-link) token, return a session (same shape as /auth/google)
 *   POST /auth/google  — verify Google ID token, return session JWT with purchases
 *   GET  /auth/session — verify a session JWT, return user info + products
 *   POST /auth/refresh-purchases — force Stripe re-lookup after new purchase
 *   GET  /auth/upgrade-credit — calculate upgrade credit, generate Stripe coupon
 *   POST /stripe/webhook — Stripe events (checkout.session.completed, charge.refunded,
 *                          charge.dispute.closed, customer.subscription.updated,
 *                          customer.subscription.deleted); clears cached purchases for the buyer
 *
 * Environment bindings
 *   STRIPE_SECRET_KEY   — Stripe restricted key "mathswins-worker". Permissions the code
 *                         needs, named as in the Stripe dashboard:
 *                           Checkout Sessions: Read    (list by email / customer; line items)
 *                           Customers: Read            (list by email; webhook email lookup)
 *                           Payment Intents: Read      (the charge behind a payment)
 *                           Charges and Refunds: Read  (refund and dispute state; webhook email lookup)
 *                           Payment Disputes: Read     (whether a dispute was lost)
 *                           Subscriptions: Read        (Annual Premium status and period)
 *                           Invoices: Read             (Annual Premium paid periods and their payments)
 *                           Coupons: Write             (upgrade credit)
 *                           Promotion Codes: Write     (upgrade credit)
 *   RESEND_API_KEY      — Resend API key
 *   HMAC_SECRET         — 256-bit hex secret for HMAC-SHA256 token signing
 *   GOOGLE_CLIENT_ID    — Google OAuth 2.0 Client ID (for Sign In with Google)
 *   STRIPE_WEBHOOK_SECRET — signing secret (whsec_...) of the /stripe/webhook endpoint
 *   RESTORE_KV          — Cloudflare KV namespace
 */

// ---------------------------------------------------------------------------
// Product mapping — Stripe price ID → localStorage shape
// ---------------------------------------------------------------------------

const ALL_COURSE_KEYS = [
  'mw_access_blackjack',
  'mw_access_poker',
  'mw_access_sports-betting',
  'mw_access_horse-racing',
  'mw_access_trading',
  'mw_access_roulette',
  'mw_access_craps',
  'mw_access_slots',
  'mw_access_lottery',
  'mw_access_baccarat',
  'mw_access_options',
  'mw_access_crypto-trading',
];

// PRICE-MAP-START (cloudflare-worker/test-price-map.mjs reads this block)
/**
 * Every purchasable Stripe price, keyed by price ID: the only stable
 * identifier. Product names are editable in Stripe and must never be used
 * to decide access. A new price must be added here or it grants nothing.
 */
const PREMIUM = { key: 'mw_premium', value: 'true', premium: true };
const PRICE_MAP = {
  // Blackjack Academy
  price_1TBD3x5tIQAZCUbikewx1OXg: { key: 'mw_access_blackjack', value: 'basic' },          // 6.99
  price_1TBD3x5tIQAZCUbiFfvBqsRq: { key: 'mw_access_blackjack', value: 'advanced' },       // 12.99
  price_1TBD3x5tIQAZCUbi1U6bSsbS: { key: 'mw_access_blackjack', value: 'master' },         // 17.99
  // Poker School
  price_1TBD545tIQAZCUbiPMBckdDP: { key: 'mw_access_poker', value: 'basic' },              // 6.99
  price_1TBD6Y5tIQAZCUbiHcTv2aw6: { key: 'mw_access_poker', value: 'advanced' },           // 12.99
  price_1TBD695tIQAZCUbi2BCWjkM3: { key: 'mw_access_poker', value: 'master' },             // 17.99
  price_1TBDIR5tIQAZCUbiSMTEfkFM: { key: 'mw_access_poker', value: 'pro' },                // 24.99
  // Sports Betting Maths
  price_1TBD7r5tIQAZCUbiX1fxwsrc: { key: 'mw_access_sports-betting', value: 'basic' },     // 6.99
  price_1TBD7r5tIQAZCUbiVM9iLG2c: { key: 'mw_access_sports-betting', value: 'advanced' },  // 12.99
  price_1TBD7r5tIQAZCUbiL0OkahYM: { key: 'mw_access_sports-betting', value: 'master' },    // 17.99
  // Horse Racing Maths
  price_1UnkJP5tIQAZCUbihlD6UT46: { key: 'mw_access_horse-racing', value: 'basic' },       // 4.99
  price_1UnkJP5tIQAZCUbie4nN7ZMP: { key: 'mw_access_horse-racing', value: 'advanced' },    // 8.99
  price_1UnkJP5tIQAZCUbib61e1oSL: { key: 'mw_access_horse-racing', value: 'master' },      // 12.99
  // Trading Maths
  price_1TBD8N5tIQAZCUbi4EmFO8rn: { key: 'mw_access_trading', value: 'basic' },            // 6.99
  price_1TBD9w5tIQAZCUbi7p73J7Lx: { key: 'mw_access_trading', value: 'advanced' },         // 12.99
  // Crypto Trading Maths
  price_1TBcg35tIQAZCUbiM33j8rrH: { key: 'mw_access_crypto-trading', value: 'basic' },     // 9.99
  price_1TBcga5tIQAZCUbiWMGchWKR: { key: 'mw_access_crypto-trading', value: 'advanced' },  // 14.99
  price_1TBcgm5tIQAZCUbir7FBORdn: { key: 'mw_access_crypto-trading', value: 'master' },    // 24.99
  // Options Maths
  price_1TBchH5tIQAZCUbivgTHQaPS: { key: 'mw_access_options', value: 'basic' },            // 9.99
  price_1TBchT5tIQAZCUbijLdKJzGY: { key: 'mw_access_options', value: 'advanced' },         // 17.99
  price_1TBchd5tIQAZCUbiTnfoqMAP: { key: 'mw_access_options', value: 'master' },           // 29.99
  // Single-price courses
  price_1TBDAL5tIQAZCUbitkKQxpyv: { key: 'mw_access_roulette', value: 'true' },            // 3.99
  price_1TBDDR5tIQAZCUbiSevmwTg9: { key: 'mw_access_craps', value: 'true' },               // 3.99
  price_1TBDEJ5tIQAZCUbiB24CcBjX: { key: 'mw_access_slots', value: 'true' },               // 1.99
  price_1TBDEf5tIQAZCUbihOyVJ8AP: { key: 'mw_access_lottery', value: 'true' },             // 1.99
  price_1TBDHX5tIQAZCUbiLwFWc6uW: { key: 'mw_access_baccarat', value: 'true' },            // 1.99
  // Premium
  price_1TBLoK5tIQAZCUbi3dRdR2fh: PREMIUM, // Lifetime 149.99
  price_1Up4NF5tIQAZCUbi7MyK0Hly: PREMIUM, // Annual 99.99, one-off 12-month pass (from 21 Dec 2026)
  price_1TBLnT5tIQAZCUbir1J9czLr: PREMIUM, // Annual 99.99/yr subscription, no longer sold; kept so a past buyer is recognised
  price_1TBLlx5tIQAZCUbiUlacboBR: PREMIUM, // legacy one-off 99.99
  price_1TBDKf5tIQAZCUbi6tdVAmBk: PREMIUM, // legacy 39.99
};

/**
 * Maps a Checkout Session line item to { key, value } (plus premium: true
 * for Premium) by its Stripe price ID. Returns null for an unknown price.
 */
function mapPrice(item) {
  const priceId = item && item.price && item.price.id;
  if (!priceId) return null;
  const mapped = Object.prototype.hasOwnProperty.call(PRICE_MAP, priceId) ? PRICE_MAP[priceId] : null;
  if (!mapped) {
    console.warn(`mapPrice: unknown Stripe price ID ${priceId}`);
    return null;
  }
  return { ...mapped };
}
// PRICE-MAP-END

// ---------------------------------------------------------------------------
// Crypto helpers (Web Crypto API — available in Workers)
// ---------------------------------------------------------------------------

async function importHmacKey(secret) {
  const encoder = new TextEncoder();
  return crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify'],
  );
}

async function signToken(payload, secret) {
  const key = await importHmacKey(secret);
  const encoder = new TextEncoder();
  const data = encoder.encode(JSON.stringify(payload));
  const sig = await crypto.subtle.sign('HMAC', key, data);
  const sigHex = [...new Uint8Array(sig)]
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  // Token = base64url(payload).sigHex
  const payloadB64 = btoa(JSON.stringify(payload))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
  return `${payloadB64}.${sigHex}`;
}

// Every token carries a type claim (typ) and each endpoint accepts only its
// own kind, so a magic-link token can never be used as a session or vice versa.
const TOKEN_MAGIC = 'magic';     // emailed restore links, 1 hour, single use
const TOKEN_SESSION = 'session'; // signed-in sessions, 30 days

// TRANSITION (added 7 Dec 2026): session tokens issued before typed tokens
// were deployed have no typ and live up to 30 days, so until this date an
// untyped token is accepted as a session (never as a magic link). Covers a
// deploy on or before 14 Dec 2026 (deploy + 31 days). DELETE this constant
// and the line that uses it in verifyToken after 14 Jan 2027.
const UNTYPED_SESSION_ACCEPTED_UNTIL = Date.UTC(2027, 0, 14, 23, 59, 59) / 1000;

async function verifyToken(token, secret, expectedType) {
  if (expectedType !== TOKEN_MAGIC && expectedType !== TOKEN_SESSION) {
    throw new Error('verifyToken: expectedType is required');
  }
  const dotIndex = token.lastIndexOf('.');
  if (dotIndex === -1) return null;

  const payloadB64 = token.substring(0, dotIndex);
  const sigHex = token.substring(dotIndex + 1);

  // Decode payload
  const padded = payloadB64.replace(/-/g, '+').replace(/_/g, '/');
  let payloadJson;
  try {
    payloadJson = atob(padded);
  } catch {
    return null;
  }

  let payload;
  try {
    payload = JSON.parse(payloadJson);
  } catch {
    return null;
  }

  // Verify signature
  const key = await importHmacKey(secret);
  const encoder = new TextEncoder();
  const data = encoder.encode(JSON.stringify(payload));
  const expectedSig = await crypto.subtle.sign('HMAC', key, data);
  const expectedHex = [...new Uint8Array(expectedSig)]
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

  // Constant-time comparison
  if (sigHex.length !== expectedHex.length) return null;
  let mismatch = 0;
  for (let i = 0; i < sigHex.length; i++) {
    mismatch |= sigHex.charCodeAt(i) ^ expectedHex.charCodeAt(i);
  }
  if (mismatch !== 0) return null;

  // Check expiry
  const now = Math.floor(Date.now() / 1000);
  if (payload.exp && now > payload.exp) return null;

  // Check type
  if (payload.typ !== expectedType) {
    // TRANSITION: delete this line after 14 Jan 2027 (see UNTYPED_SESSION_ACCEPTED_UNTIL).
    const untypedSession = payload.typ === undefined && expectedType === TOKEN_SESSION && now <= UNTYPED_SESSION_ACCEPTED_UNTIL;
    if (!untypedSession) return null;
  }

  return payload;
}

// ---------------------------------------------------------------------------
// SHA-256 hash for single-use token tracking
// ---------------------------------------------------------------------------

async function sha256(input) {
  const encoder = new TextEncoder();
  const data = encoder.encode(input);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(hash)]
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

// ---------------------------------------------------------------------------
// CORS
// ---------------------------------------------------------------------------

const ALLOWED_ORIGINS = [
  'https://mathswins.co.uk',
  'https://www.mathswins.co.uk',
];

function corsHeaders(request) {
  const origin = request.headers.get('Origin') || '';
  const allowedOrigin = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    'Access-Control-Allow-Origin': allowedOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin',
  };
}

function jsonResponse(body, status, request) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...corsHeaders(request),
    },
  });
}

// ---------------------------------------------------------------------------
// Stripe helpers
// ---------------------------------------------------------------------------

// Every Stripe call is pinned to this API version. Field shapes used in this
// file were checked against it; re-check them before changing it.
const STRIPE_API_VERSION = '2026-02-25.clover';

function stripeHeaders(apiKey, extra = {}) {
  return {
    Authorization: `Bearer ${apiKey}`,
    'Stripe-Version': STRIPE_API_VERSION,
    ...extra,
  };
}

async function stripeGet(path, params, apiKey) {
  const url = new URL(`https://api.stripe.com/v1/${path}`);
  for (const [k, v] of Object.entries(params)) {
    url.searchParams.set(k, v);
  }
  const resp = await fetch(url.toString(), {
    headers: stripeHeaders(apiKey),
  });
  if (!resp.ok) {
    const text = await resp.text();
    throw new Error(`Stripe ${path} ${resp.status}: ${text}`);
  }
  return resp.json();
}

async function stripePost(path, params, apiKey) {
  const body = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    body.set(k, String(v));
  }
  const resp = await fetch(`https://api.stripe.com/v1/${path}`, {
    method: 'POST',
    headers: stripeHeaders(apiKey, { 'Content-Type': 'application/x-www-form-urlencoded' }),
    body: body.toString(),
  });
  if (!resp.ok) {
    const text = await resp.text();
    throw new Error(`Stripe POST ${path} ${resp.status}: ${text}`);
  }
  return resp.json();
}

// ---------------------------------------------------------------------------
// Purchase validity — which checkout sessions still grant access
// ---------------------------------------------------------------------------

// One-off 12-month Premium passes: each grants Premium for 365 days from
// purchase (session.created), then nothing. The legacy one-off at 99.99 and
// the Annual pass sold since 21 Dec 2026. A new one-off 12-month price is
// added here as well as to PRICE_MAP.
const PREMIUM_365_DAY_PRICES = [
  'price_1TBLlx5tIQAZCUbiUlacboBR', // legacy one-off 99.99
  'price_1Up4NF5tIQAZCUbi7MyK0Hly', // Annual pass 99.99, from 21 Dec 2026
];
const PREMIUM_PASS_VALID_S = 365 * 86400;

function isPaidSession(session) {
  // 'no_payment_required' = a 100%-off checkout; it grants access like a paid one.
  return !!session && (session.payment_status === 'paid' || session.payment_status === 'no_payment_required');
}

function isKnownPrice(item) {
  const priceId = item && item.price && item.price.id;
  return !!priceId && Object.prototype.hasOwnProperty.call(PRICE_MAP, priceId);
}

function stripeId(ref) {
  return ref && typeof ref === 'object' ? ref.id : ref;
}

/**
 * What happened to a payment after it was taken. charges are Charge objects,
 * disputes are Dispute objects for those charges. A dispute closed as lost, or
 * a full refund, voids the payment. A partial refund does not, nor does a
 * dispute that is still open or closed as won or warning_closed (an inquiry
 * that never became a chargeback).
 */
function paymentOutcome(charges, disputes) {
  const list = (charges || []).filter(Boolean);
  const refundedPence = list.reduce((sum, c) => sum + (c.amount_refunded || 0), 0);
  if ((disputes || []).some((d) => d && d.status === 'lost')) return { voided: 'dispute_lost', refundedPence };
  // Charge.refunded is true only for a full refund.
  if (list.length > 0 && list.every((c) => c.refunded === true)) return { voided: 'refunded', refundedPence };
  return { voided: null, refundedPence };
}

/**
 * The paid invoice whose subscription line covers the latest service period.
 * The period is the line item's (invoice.period_end is the previous period).
 * Returns { invoice, periodEnd } or null if no period was ever paid.
 */
function lastPaidPeriod(invoices) {
  let best = null;
  for (const invoice of invoices || []) {
    if (!invoice || invoice.status !== 'paid') continue;
    let periodEnd = null;
    for (const line of (invoice.lines && invoice.lines.data) || []) {
      if (!line || !line.parent || line.parent.type !== 'subscription_item_details') continue;
      const end = line.period && line.period.end;
      if (typeof end === 'number' && (periodEnd === null || end > periodEnd)) periodEnd = end;
    }
    if (periodEnd === null) continue;
    if (!best || periodEnd > best.periodEnd) best = { invoice, periodEnd };
  }
  return best;
}

/**
 * The moment (unix seconds) a subscription's paid-for access ends, or null if
 * nothing was paid. Active or trialing: the end of the current period (period
 * dates live on the subscription's items). Any other status (canceled,
 * past_due, unpaid, incomplete, incomplete_expired, paused): the end of the
 * last period an invoice was paid for.
 */
function subscriptionPaidUntil(subscription, paidInvoices) {
  const status = subscription && subscription.status;
  if (status === 'active' || status === 'trialing') {
    let end = null;
    for (const item of (subscription.items && subscription.items.data) || []) {
      const e = item && item.current_period_end;
      if (typeof e === 'number' && (end === null || e > end)) end = e;
    }
    return end;
  }
  const last = lastPaidPeriod(paidInvoices);
  return last ? last.periodEnd : null;
}

/**
 * The one decision on what a checkout session grants now. Pure: no I/O.
 *
 * facts (fetched by fetchSessionFacts):
 *   lineItems    — the session's line items
 *   charges      — the Charge(s) that paid for it: the session's own for a
 *                  one-off payment; the last paid period's for a subscription
 *   disputes     — Dispute objects for any disputed charge above
 *   subscription — the Subscription (subscription sessions only)
 *   paidInvoices — that subscription's paid invoices
 *
 * Returns { grants: [{ key, value, premium? }], spendPence, reason }.
 * spendPence is what counts toward upgrade credit: nothing for a session that
 * includes Premium, otherwise the amount paid net of refunds.
 */
function entitlementFor(session, facts, nowSec) {
  const none = (reason) => ({ grants: [], spendPence: 0, reason });
  if (!isPaidSession(session)) return none('not_paid');

  const f = facts || {};
  const items = [];
  for (const item of f.lineItems || []) {
    const mapped = mapPrice(item);
    if (mapped) items.push({ mapped, priceId: item.price.id });
  }
  if (items.length === 0) return none('no_recognised_price');

  const outcome = paymentOutcome(f.charges, f.disputes);
  if (outcome.voided) return none(outcome.voided);

  let granted;
  let reason;
  if (session.mode === 'subscription') {
    const paidUntil = subscriptionPaidUntil(f.subscription, f.paidInvoices);
    if (paidUntil === null) return none('subscription_no_paid_period');
    if (!(nowSec < paidUntil)) return none('subscription_period_ended');
    granted = items;
    reason = 'subscription_paid_up';
  } else {
    granted = items.filter(
      (i) => !PREMIUM_365_DAY_PRICES.includes(i.priceId) || nowSec < session.created + PREMIUM_PASS_VALID_S,
    );
    if (granted.length === 0) return none('premium_pass_expired');
    reason = session.payment_status === 'no_payment_required' ? 'no_payment_required' : 'paid';
  }

  // Don't credit a Premium purchase toward Premium; a free checkout is no spend.
  const hasPremium = items.some((i) => i.mapped.premium);
  const spendPence = hasPremium || session.payment_status === 'no_payment_required'
    ? 0
    : Math.max(0, (session.amount_total || 0) - outcome.refundedPence);

  return { grants: granted.map((i) => i.mapped), spendPence, reason };
}

/**
 * Fetch from Stripe everything entitlementFor() needs for one paid session.
 * Any Stripe error throws: a failed check must never read as "not refunded".
 */
async function fetchSessionFacts(session, stripeKey) {
  const lineItems = await stripeGet(
    `checkout/sessions/${session.id}/line_items`,
    { limit: '100' },
    stripeKey,
  );
  const facts = { lineItems: lineItems.data || [], charges: [], disputes: [] };
  if (!facts.lineItems.some(isKnownPrice)) return facts;

  const paymentIntentIds = [];
  const chargeIds = [];
  if (session.mode === 'subscription') {
    const subscriptionId = stripeId(session.subscription);
    if (subscriptionId) {
      facts.subscription = await stripeGet(`subscriptions/${subscriptionId}`, {}, stripeKey);
      // Newest first; payments is included only when expanded.
      const invoices = await stripeGet(
        'invoices',
        { subscription: subscriptionId, status: 'paid', limit: '100', 'expand[0]': 'data.payments' },
        stripeKey,
      );
      facts.paidInvoices = invoices.data || [];
      const last = lastPaidPeriod(facts.paidInvoices);
      const payments = (last && last.invoice.payments && last.invoice.payments.data) || [];
      for (const p of payments) {
        if (!p || p.status !== 'paid' || !p.payment) continue;
        if (p.payment.type === 'payment_intent' && p.payment.payment_intent) {
          paymentIntentIds.push(stripeId(p.payment.payment_intent));
        } else if (p.payment.type === 'charge' && p.payment.charge) {
          chargeIds.push(stripeId(p.payment.charge));
        }
      }
    }
  } else if (session.payment_intent) {
    paymentIntentIds.push(stripeId(session.payment_intent));
  }

  for (const id of paymentIntentIds) {
    const pi = await stripeGet(`payment_intents/${id}`, { 'expand[0]': 'latest_charge' }, stripeKey);
    if (pi.latest_charge && typeof pi.latest_charge === 'object') facts.charges.push(pi.latest_charge);
  }
  for (const id of chargeIds) {
    facts.charges.push(await stripeGet(`charges/${id}`, {}, stripeKey));
  }
  for (const charge of facts.charges) {
    if (!charge.disputed) continue;
    const disputes = await stripeGet('disputes', { charge: charge.id, limit: '100' }, stripeKey);
    facts.disputes.push(...(disputes.data || []));
  }
  return facts;
}

/**
 * Look up everything an email address is entitled to now.
 * Returns { products: Map(key → value), isPremium, totalSpendPence }.
 */
async function lookupPurchases(email, stripeKey, nowSec = Math.floor(Date.now() / 1000)) {
  const products = new Map(); // key → value (higher tier wins)
  let isPremium = false;
  let totalSpendPence = 0; // Track total spend for upgrade credit
  const tierRank = { basic: 1, advanced: 2, master: 3, pro: 4 };
  const seenSessions = new Set(); // both searches can return the same session

  async function processSession(session) {
    if (seenSessions.has(session.id)) return;
    seenSessions.add(session.id);
    if (!isPaidSession(session)) return;

    const facts = await fetchSessionFacts(session, stripeKey);
    const entitlement = entitlementFor(session, facts, nowSec);

    for (const mapped of entitlement.grants) {
      if (mapped.premium) {
        isPremium = true;
        continue;
      }

      const existing = products.get(mapped.key);
      if (!existing) {
        products.set(mapped.key, mapped.value);
      } else {
        const existingRank = tierRank[existing] || 0;
        const newRank = tierRank[mapped.value] || 0;
        if (newRank > existingRank) {
          products.set(mapped.key, mapped.value);
        }
      }
    }

    totalSpendPence += entitlement.spendPence;
  }

  // Strategy 1: Search checkout sessions by customer email (covers guest checkouts)
  let hasMore = true;
  let startingAfter = undefined;

  while (hasMore) {
    const params = {
      status: 'complete',
      limit: '100',
      'customer_details[email]': email,
    };
    if (startingAfter) params.starting_after = startingAfter;

    const sessions = await stripeGet('checkout/sessions', params, stripeKey);

    for (const session of sessions.data) {
      await processSession(session);
    }

    hasMore = sessions.has_more;
    if (hasMore && sessions.data.length > 0) {
      startingAfter = sessions.data[sessions.data.length - 1].id;
    }
  }

  // Strategy 2: Also check registered customers (covers non-checkout payments)
  const customers = await stripeGet('customers', { email, limit: '100' }, stripeKey);
  if (customers.data && customers.data.length > 0) {
    for (const customer of customers.data) {
      hasMore = true;
      startingAfter = undefined;

      while (hasMore) {
        const params = {
          customer: customer.id,
          status: 'complete',
          limit: '100',
        };
        if (startingAfter) params.starting_after = startingAfter;

        const sessions = await stripeGet('checkout/sessions', params, stripeKey);

        for (const session of sessions.data) {
          await processSession(session);
        }

        hasMore = sessions.has_more;
        if (hasMore && sessions.data.length > 0) {
          startingAfter = sessions.data[sessions.data.length - 1].id;
        }
      }
    }
  }

  return { products, isPremium, totalSpendPence };
}

/**
 * Build the final product list to embed in the token.
 * Premium sets ALL course keys.
 */
function buildProductList(purchaseResult) {
  const { products, isPremium } = purchaseResult;
  const result = [];

  if (isPremium) {
    result.push({ key: 'mw_premium', value: 'true' });
    // Unlock everything
    for (const courseKey of ALL_COURSE_KEYS) {
      // For premium, use the highest tier the user actually bought
      // (if they bought a specific tier), otherwise default to "true"
      const existing = products.get(courseKey);
      result.push({ key: courseKey, value: existing || 'true' });
    }
  } else {
    // Individual purchases only
    for (const [key, value] of products) {
      result.push({ key, value });
    }
  }

  return result;
}

// ---------------------------------------------------------------------------
// Purchases cache + Stripe webhook invalidation
// ---------------------------------------------------------------------------

// PURCHASES-CACHE-START (cloudflare-worker/test-purchases-cache.mjs reads this block)
/**
 * The one answer to "what has this email bought?". Every handler that needs a
 * buyer's product list calls this; nothing else reads or writes purchases:<email>.
 * Cache-aside: KV first (unless force), else Stripe, then cache for 1 hour.
 * A Stripe webhook deletes the entry when a payment completes or is refunded,
 * a dispute closes, or a subscription changes or ends.
 *
 * Returns { products, upstreamError }. If Stripe fails, products is null and
 * upstreamError is true; nothing is cached, and the caller decides the
 * fallback. A Stripe outage must never look like "this user bought nothing".
 */
async function getPurchases(email, env, { force = false } = {}) {
  const normEmail = String(email || '').trim().toLowerCase();
  const cacheKey = `purchases:${normEmail}`;

  if (!force) {
    const cached = await env.RESTORE_KV.get(cacheKey);
    if (cached) return { products: JSON.parse(cached), upstreamError: false };
  }

  let productList;
  try {
    const purchaseResult = await lookupPurchases(normEmail, env.STRIPE_SECRET_KEY);
    productList = buildProductList(purchaseResult);
  } catch (err) {
    console.warn('getPurchases: Stripe lookup failed:', err && err.message);
    return { products: null, upstreamError: true };
  }

  await env.RESTORE_KV.put(cacheKey, JSON.stringify(productList), {
    expirationTtl: 3600,
  });
  // Spend may have changed, so any cached upgrade-credit result is stale.
  await env.RESTORE_KV.delete(`upgrade-credit:${normEmail}`);

  return { products: productList, upstreamError: false };
}

const UPSTREAM_UNAVAILABLE = {
  ok: false,
  error: 'Purchase lookup temporarily unavailable',
  retryable: true,
};

/** Drop every cached answer for an email (called from the Stripe webhook). */
async function invalidatePurchases(email, env) {
  const normEmail = String(email || '').trim().toLowerCase();
  await env.RESTORE_KV.delete(`purchases:${normEmail}`);
  await env.RESTORE_KV.delete(`upgrade-credit:${normEmail}`);
}

const STRIPE_SIGNATURE_TOLERANCE_S = 300;

function timingSafeEqualHex(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i++) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return mismatch === 0;
}

/**
 * Verifies a Stripe-Signature header ("t=<unix>,v1=<hex>[,v1=<hex>...]"):
 * HMAC-SHA256 over `${t}.${rawBody}` with the endpoint's signing secret, and
 * the timestamp within 5 minutes of now. Returns true or false, never throws.
 */
async function verifyStripeSignature(rawBody, header, secret, nowSec = Math.floor(Date.now() / 1000)) {
  if (!header || !secret || typeof rawBody !== 'string') return false;

  let t = null;
  const v1 = [];
  for (const part of header.split(',')) {
    const eq = part.indexOf('=');
    if (eq === -1) continue;
    const k = part.slice(0, eq).trim();
    const v = part.slice(eq + 1).trim();
    if (k === 't') t = v;
    else if (k === 'v1') v1.push(v);
  }
  if (!t || !/^\d+$/.test(t) || v1.length === 0) return false;
  if (Math.abs(nowSec - Number(t)) > STRIPE_SIGNATURE_TOLERANCE_S) return false;

  try {
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign'],
    );
    const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(`${t}.${rawBody}`));
    const expected = [...new Uint8Array(sig)]
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    return v1.some((candidate) => timingSafeEqualHex(candidate, expected));
  } catch {
    return false;
  }
}

/**
 * POST /stripe/webhook: clears the cached purchases for the buyer's email so
 * their next page load sees what they just bought, had refunded, lost to a
 * dispute, or what their subscription now covers. Subscription and dispute
 * events carry no email, so it is read from Stripe (the subscription's
 * customer, the dispute's charge); a failed read is logged and still gets 200.
 */
async function handleStripeWebhook(request, env) {
  const rawBody = await request.text();
  const valid = await verifyStripeSignature(
    rawBody,
    request.headers.get('Stripe-Signature'),
    env.STRIPE_WEBHOOK_SECRET,
  );
  if (!valid) {
    console.warn('stripe webhook: signature check failed');
    return new Response('Invalid signature', { status: 400 });
  }

  let event;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return new Response('Invalid body', { status: 400 });
  }

  const obj = (event && event.data && event.data.object) || {};
  let email = null;
  if (event.type === 'checkout.session.completed') {
    email = obj.customer_details && obj.customer_details.email;
  } else if (event.type === 'charge.refunded') {
    email = (obj.billing_details && obj.billing_details.email) || obj.receipt_email;
  } else if (
    event.type === 'customer.subscription.updated' ||
    event.type === 'customer.subscription.deleted' ||
    event.type === 'charge.dispute.closed'
  ) {
    const bySubscription = event.type !== 'charge.dispute.closed';
    const ref = bySubscription ? obj.customer : obj.charge;
    const id = ref && typeof ref === 'object' ? ref.id : ref;
    if (id) {
      try {
        if (bySubscription) {
          const customer = await stripeGet(`customers/${id}`, {}, env.STRIPE_SECRET_KEY);
          email = customer.email;
        } else {
          const charge = await stripeGet(`charges/${id}`, {}, env.STRIPE_SECRET_KEY);
          email = (charge.billing_details && charge.billing_details.email) || charge.receipt_email;
        }
      } catch (err) {
        console.error(`stripe webhook: email lookup failed for ${event.type} ${event.id}:`, err && err.message);
        return new Response('OK', { status: 200 });
      }
    }
  } else {
    return new Response('Ignored', { status: 200 });
  }

  if (!email) {
    console.warn(`stripe webhook: ${event.type} ${event.id} has no email; nothing invalidated`);
    return new Response('OK', { status: 200 });
  }

  try {
    await invalidatePurchases(email, env);
  } catch (err) {
    console.error(`stripe webhook: KV invalidation failed for ${event.type} ${event.id}:`, err.message);
  }
  return new Response('OK', { status: 200 });
}
// PURCHASES-CACHE-END

// ---------------------------------------------------------------------------
// Rate limiting (KV-based, 3 requests per email per hour)
// ---------------------------------------------------------------------------

async function checkRateLimit(email, kv) {
  const key = `rl:${email.toLowerCase()}`;
  const raw = await kv.get(key);

  const now = Math.floor(Date.now() / 1000);

  if (!raw) {
    // First request — store count and window start
    await kv.put(key, JSON.stringify({ count: 1, windowStart: now }), {
      expirationTtl: 3600,
    });
    return true; // allowed
  }

  const data = JSON.parse(raw);

  // If the window has expired (shouldn't happen with TTL, but be safe)
  if (now - data.windowStart >= 3600) {
    await kv.put(key, JSON.stringify({ count: 1, windowStart: now }), {
      expirationTtl: 3600,
    });
    return true;
  }

  if (data.count >= 3) {
    return false; // rate limited
  }

  data.count += 1;
  const remainingTtl = 3600 - (now - data.windowStart);
  await kv.put(key, JSON.stringify(data), {
    expirationTtl: Math.max(remainingTtl, 60),
  });
  return true;
}

// ---------------------------------------------------------------------------
// Email via Resend
// ---------------------------------------------------------------------------

async function sendMagicLinkEmail(email, token, resendKey) {
  const magicLink = `https://mathswins.co.uk/restore/?token=${encodeURIComponent(token)}`;

  const html = `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;background:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f5;padding:40px 20px;">
    <tr><td align="center">
      <table width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.06);">
        <!-- Header -->
        <tr>
          <td style="background:linear-gradient(135deg,#1e293b 0%,#334155 100%);padding:32px 40px;text-align:center;">
            <h1 style="margin:0;color:#ffffff;font-size:24px;font-weight:700;letter-spacing:-0.5px;">MathsWins</h1>
            <p style="margin:8px 0 0;color:#94a3b8;font-size:13px;font-weight:400;">Access Restoration</p>
          </td>
        </tr>
        <!-- Body -->
        <tr>
          <td style="padding:36px 40px;">
            <p style="margin:0 0 16px;color:#1e293b;font-size:16px;line-height:1.6;">
              You requested to restore your MathsWins purchases. Click the button below to re-activate your access on this device.
            </p>
            <table width="100%" cellpadding="0" cellspacing="0" style="margin:28px 0;">
              <tr><td align="center">
                <a href="${magicLink}" style="display:inline-block;background:#2563eb;color:#ffffff;text-decoration:none;padding:14px 36px;border-radius:8px;font-size:16px;font-weight:600;letter-spacing:0.2px;">
                  Restore My Access
                </a>
              </td></tr>
            </table>
            <p style="margin:0 0 8px;color:#64748b;font-size:13px;line-height:1.5;">
              This link expires in <strong>1 hour</strong> and can only be used once.
            </p>
            <p style="margin:0 0 8px;color:#64748b;font-size:13px;line-height:1.5;">
              If you didn't request this, you can safely ignore this email.
            </p>
            <!-- Fallback URL -->
            <div style="margin:24px 0 0;padding:16px;background:#f8fafc;border-radius:8px;border:1px solid #e2e8f0;">
              <p style="margin:0 0 6px;color:#64748b;font-size:12px;">If the button doesn't work, copy and paste this link:</p>
              <p style="margin:0;color:#2563eb;font-size:12px;word-break:break-all;">${magicLink}</p>
            </div>
          </td>
        </tr>
        <!-- Footer -->
        <tr>
          <td style="padding:20px 40px 28px;border-top:1px solid #f1f5f9;text-align:center;">
            <p style="margin:0;color:#94a3b8;font-size:12px;">
              &copy; ${new Date().getFullYear()} MathsWins &middot; mathswins.co.uk
            </p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`.trim();

  const resp = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${resendKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: 'MathsWins <noreply@mathswins.co.uk>',
      to: [email],
      subject: 'Restore your MathsWins access',
      html,
    }),
  });

  if (!resp.ok) {
    const text = await resp.text();
    throw new Error(`Resend API ${resp.status}: ${text}`);
  }
}

// ---------------------------------------------------------------------------
// POST /request handler
// ---------------------------------------------------------------------------

async function handleRequest(request, env) {
  // Always return the same shape to prevent email enumeration
  const GENERIC_RESPONSE = {
    ok: true,
    message: 'If that email has purchases, a restore link has been sent. Please check your inbox (and spam folder).',
  };

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON body.' }, 400, request);
  }

  const email = (body.email || '').trim().toLowerCase();
  if (!email || !email.includes('@') || email.length > 320) {
    return jsonResponse({ ok: false, error: 'Please provide a valid email address.' }, 400, request);
  }

  // Rate limit check
  const allowed = await checkRateLimit(email, env.RESTORE_KV);
  if (!allowed) {
    // Still return generic message — don't reveal rate limit hit vs. no purchases
    return jsonResponse(GENERIC_RESPONSE, 200, request);
  }

  try {
    // Look up purchases in Stripe
    const purchaseResult = await lookupPurchases(email, env.STRIPE_SECRET_KEY);
    const productList = buildProductList(purchaseResult);

    // If user has no purchases, still return generic message (anti-enumeration)
    if (productList.length === 0) {
      return jsonResponse(GENERIC_RESPONSE, 200, request);
    }

    // Build and sign token
    const now = Math.floor(Date.now() / 1000);
    const payload = {
      typ: TOKEN_MAGIC,
      email,
      products: productList,
      premium: purchaseResult.isPremium,
      iat: now,
      exp: now + 3600, // 1 hour
    };
    const token = await signToken(payload, env.HMAC_SECRET);

    // Send email
    await sendMagicLinkEmail(email, token, env.RESEND_API_KEY);
  } catch (err) {
    // Log the error but still return generic response to the user
    console.error('Error processing restore request:', err.message, err.stack);
  }

  return jsonResponse(GENERIC_RESPONSE, 200, request);
}

// ---------------------------------------------------------------------------
// GET /verify handler
// ---------------------------------------------------------------------------

async function handleVerify(request, env) {
  const url = new URL(request.url);
  const token = url.searchParams.get('token');

  if (!token) {
    return jsonResponse({ ok: false, error: 'Missing token.' }, 400, request);
  }

  // Verify signature and expiry
  const payload = await verifyToken(token, env.HMAC_SECRET, TOKEN_MAGIC);
  if (!payload) {
    return jsonResponse({ ok: false, error: 'Invalid or expired token.' }, 401, request);
  }

  // Single-use check: hash the token and check KV
  const tokenHash = await sha256(token);
  const consumed = await env.RESTORE_KV.get(`used:${tokenHash}`);
  if (consumed) {
    return jsonResponse({ ok: false, error: 'This link has already been used.' }, 410, request);
  }

  // Mark as consumed (TTL = remaining expiry time, at least 60s)
  const now = Math.floor(Date.now() / 1000);
  const remainingTtl = Math.max(payload.exp - now, 60);
  await env.RESTORE_KV.put(`used:${tokenHash}`, '1', {
    expirationTtl: remainingTtl,
  });

  // The link proved control of the email address: sign the user in, exactly
  // as Google sign-in does (current purchases, not the token's copy).
  const issued = await issueSession(payload.email, '', '', env);
  if (issued.upstreamError) {
    return jsonResponse(UPSTREAM_UNAVAILABLE, 503, request);
  }
  return jsonResponse(sessionResponse(issued), 200, request);
}

// ---------------------------------------------------------------------------
// Session issuing — the one place a session token is created
// ---------------------------------------------------------------------------

/**
 * Sign a 30-day session for an already-verified email (Google sign-in, a
 * redeemed magic link, or a purchase refresh). Purchases come from
 * getPurchases: the cache by default (the Stripe webhook clears it on every
 * purchase or refund), or straight from Stripe when the caller passes
 * { force: true }. Returns { upstreamError: true } if Stripe is unavailable,
 * otherwise { sessionToken, user, products, premium }.
 */
async function issueSession(email, name, picture, env, { force = false } = {}) {
  const normEmail = String(email || '').trim().toLowerCase();
  const { products, upstreamError } = await getPurchases(normEmail, env, { force });
  if (upstreamError) return { upstreamError: true };

  const user = { email: normEmail, name: name || '', picture: picture || '' };
  const premium = products.some((p) => p.key === 'mw_premium');
  const now = Math.floor(Date.now() / 1000);
  const sessionToken = await signToken(
    {
      typ: TOKEN_SESSION,
      email: user.email,
      name: user.name,
      picture: user.picture,
      products,
      premium,
      iat: now,
      exp: now + 30 * 24 * 3600, // 30 days
    },
    env.HMAC_SECRET,
  );
  return { sessionToken, user, products, premium };
}

function sessionResponse(issued) {
  return {
    ok: true,
    session: issued.sessionToken,
    user: issued.user,
    products: issued.products,
    premium: issued.premium,
  };
}

// ---------------------------------------------------------------------------
// Google ID token verification
// ---------------------------------------------------------------------------

async function verifyGoogleIdToken(idToken, expectedClientId) {
  const resp = await fetch(
    `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`,
  );
  if (!resp.ok) return null;

  const payload = await resp.json();

  // Verify audience matches our client ID
  if (payload.aud !== expectedClientId) return null;

  // Verify issuer
  if (payload.iss !== 'accounts.google.com' && payload.iss !== 'https://accounts.google.com') {
    return null;
  }

  // Verify not expired
  const now = Math.floor(Date.now() / 1000);
  if (payload.exp && now > Number(payload.exp)) return null;

  return {
    email: payload.email,
    name: payload.name || '',
    picture: payload.picture || '',
    emailVerified: payload.email_verified === 'true',
  };
}

// ---------------------------------------------------------------------------
// POST /auth/google handler
// ---------------------------------------------------------------------------

async function handleGoogleAuth(request, env) {
  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON body.' }, 400, request);
  }

  const idToken = (body.credential || '').trim();
  if (!idToken) {
    return jsonResponse({ ok: false, error: 'Missing credential.' }, 400, request);
  }

  // Verify the Google ID token
  const googleUser = await verifyGoogleIdToken(idToken, env.GOOGLE_CLIENT_ID);
  if (!googleUser) {
    return jsonResponse({ ok: false, error: 'Invalid Google token.' }, 401, request);
  }

  if (!googleUser.emailVerified) {
    return jsonResponse({ ok: false, error: 'Email not verified with Google.' }, 401, request);
  }

  const issued = await issueSession(googleUser.email, googleUser.name, googleUser.picture, env);
  if (issued.upstreamError) {
    // 503, not 401: the sign-in was fine, Stripe wasn't. Retry later.
    return jsonResponse(UPSTREAM_UNAVAILABLE, 503, request);
  }
  return jsonResponse(sessionResponse(issued), 200, request);
}

// ---------------------------------------------------------------------------
// GET /auth/session handler — verify existing session token
// ---------------------------------------------------------------------------

async function handleSessionCheck(request, env) {
  const authHeader = request.headers.get('Authorization') || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';

  if (!token) {
    return jsonResponse({ ok: false, error: 'Missing session token.' }, 401, request);
  }

  const payload = await verifyToken(token, env.HMAC_SECRET, TOKEN_SESSION);
  if (!payload) {
    return jsonResponse({ ok: false, error: 'Invalid or expired session.' }, 401, request);
  }

  // The current list (KV, or Stripe on a miss), so a purchase shows on the
  // next page load. If Stripe is down, fall back to the products frozen into
  // the token (stale: true) rather than failing: a valid session stays valid.
  const lookup = await getPurchases(payload.email, env);
  const stale = lookup.upstreamError;
  const products = stale ? (Array.isArray(payload.products) ? payload.products : []) : lookup.products;

  return jsonResponse(
    {
      ok: true,
      user: {
        email: payload.email,
        name: payload.name,
        picture: payload.picture,
      },
      products,
      premium: products.some((p) => p.key === 'mw_premium'),
      ...(stale ? { stale: true } : {}),
    },
    200,
    request,
  );
}

// ---------------------------------------------------------------------------
// POST /auth/refresh-purchases — force re-check Stripe (after new purchase)
// ---------------------------------------------------------------------------

async function handleRefreshPurchases(request, env) {
  const authHeader = request.headers.get('Authorization') || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';

  if (!token) {
    return jsonResponse({ ok: false, error: 'Missing session token.' }, 401, request);
  }

  const payload = await verifyToken(token, env.HMAC_SECRET, TOKEN_SESSION);
  if (!payload) {
    return jsonResponse({ ok: false, error: 'Invalid or expired session.' }, 401, request);
  }

  // Fresh Stripe lookup (also re-caches and clears upgrade credit) and a new
  // session token carrying the updated products.
  const issued = await issueSession(payload.email, payload.name, payload.picture, env, { force: true });
  if (issued.upstreamError) {
    return jsonResponse(UPSTREAM_UNAVAILABLE, 503, request);
  }

  return jsonResponse(
    {
      ok: true,
      session: issued.sessionToken,
      products: issued.products,
      premium: issued.premium,
    },
    200,
    request,
  );
}

// ---------------------------------------------------------------------------
// Upgrade credit — Stripe coupon creation
// ---------------------------------------------------------------------------

const LIFETIME_PRICE = 149.99;
const ANNUAL_PRICE = 99.99;
const LIFETIME_LINK = 'https://buy.stripe.com/28E6oA8bb8xNaN5bv3cwg0m';
const ANNUAL_LINK = 'https://buy.stripe.com/bJe3co0IJ4hx6wP8iRcwg0S';

// The credit a coupon is made for: capped at the lifetime price (no point
// giving more credit).
function upgradeCreditPence(spendPence) {
  return Math.min(spendPence, Math.round(LIFETIME_PRICE * 100));
}

async function createUpgradeCoupon(cappedPence, email, stripeKey) {

  // Create a single-use coupon for the credit amount
  const coupon = await stripePost('coupons', {
    amount_off: cappedPence,
    currency: 'gbp',
    duration: 'once',
    max_redemptions: 1,
    name: 'MathsWins Upgrade Credit',
  }, stripeKey);

  // A new promo code, MW- and 8 random hex digits. Random, not made from the
  // email and the time: two codes for one buyer made in the same millisecond
  // would be the same, and Stripe refuses a code that is already active.
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  const codeStr = 'MW-' + Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('').toUpperCase();

  // Create promotion code from coupon (at the pinned API version the coupon
  // is given as promotion[type]=coupon + promotion[coupon], not a top-level coupon)
  const promoCode = await stripePost('promotion_codes', {
    'promotion[type]': 'coupon',
    'promotion[coupon]': coupon.id,
    code: codeStr,
    max_redemptions: 1,
  }, stripeKey);

  return {
    couponId: coupon.id,
    promoId: promoCode.id,
    promoCode: promoCode.code,
  };
}

// One live upgrade code per buyer. KV upgrade-promo:<email> = { promoId, code,
// couponId, pence } records the last code made, for UPGRADE_PROMO_TTL_S (the
// 24-hour upgrade-credit cache and its clearing don't touch it); after that a
// new code is made, as if none had been recorded. While the credit is
// unchanged and the code is active and unredeemed, it is reused; otherwise the
// old code, if still active, is switched off and a new one made. A Stripe error
// on the lookup or the switch-off is logged and a new code is made, as before.
const UPGRADE_PROMO_TTL_S = 90 * 86400;

async function upgradePromoCode(spendPence, email, env) {
  const pence = upgradeCreditPence(spendPence);
  const key = `upgrade-promo:${email}`;
  const stripeKey = env.STRIPE_SECRET_KEY;
  let record = null;
  try {
    const raw = await env.RESTORE_KV.get(key);
    record = raw ? JSON.parse(raw) : null;
  } catch (err) {
    console.error('Failed to read upgrade promo record:', err.message);
  }

  if (record && record.promoId) {
    try {
      const promo = await stripeGet(`promotion_codes/${encodeURIComponent(record.promoId)}`, {}, stripeKey);
      if (record.pence === pence && promo.active && promo.times_redeemed === 0) {
        return { promoCode: promo.code, couponId: record.couponId, promoId: record.promoId, reused: true };
      }
      if (promo.active) {
        await stripePost(`promotion_codes/${encodeURIComponent(record.promoId)}`, { active: 'false' }, stripeKey);
      }
    } catch (err) {
      console.error('Upgrade promo lookup or switch-off failed; creating a new code:', err.message);
    }
  }

  const created = await createUpgradeCoupon(pence, email, stripeKey);
  try {
    await env.RESTORE_KV.put(key, JSON.stringify({
      promoId: created.promoId, code: created.promoCode, couponId: created.couponId, pence,
    }), { expirationTtl: UPGRADE_PROMO_TTL_S });
  } catch (err) {
    console.error('Failed to record upgrade promo code:', err.message);
  }
  return created;
}

// ---------------------------------------------------------------------------
// GET /auth/upgrade-credit — calculate spend, generate coupon, return pricing
// ---------------------------------------------------------------------------

async function handleUpgradeCredit(request, env) {
  const authHeader = request.headers.get('Authorization') || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';

  if (!token) {
    return jsonResponse({ ok: false, error: 'Missing session token.' }, 401, request);
  }

  const payload = await verifyToken(token, env.HMAC_SECRET, TOKEN_SESSION);
  if (!payload) {
    return jsonResponse({ ok: false, error: 'Invalid or expired session.' }, 401, request);
  }

  const email = payload.email;

  // Quick check: already Premium from session token?
  const sessionProducts = payload.products || [];
  if (sessionProducts.some((p) => p.key === 'mw_premium')) {
    return jsonResponse({ ok: true, state: 'has_premium', totalSpend: 0, isPremium: true }, 200, request);
  }

  // Check KV cache (24-hour TTL)
  const cacheKey = `upgrade-credit:${email}`;
  const cached = await env.RESTORE_KV.get(cacheKey);
  if (cached) {
    return jsonResponse(JSON.parse(cached), 200, request);
  }

  // Fresh Stripe lookup
  const purchaseResult = await lookupPurchases(email, env.STRIPE_SECRET_KEY);

  // Re-check Premium from Stripe (in case session is stale)
  if (purchaseResult.isPremium) {
    const result = { ok: true, state: 'has_premium', totalSpend: 0, isPremium: true };
    await env.RESTORE_KV.put(cacheKey, JSON.stringify(result), { expirationTtl: 86400 });
    return jsonResponse(result, 200, request);
  }

  const totalSpend = Math.round(purchaseResult.totalSpendPence) / 100;

  // Determine upgrade state
  let state;
  if (totalSpend === 0) state = 'no_spend';
  else if (totalSpend >= LIFETIME_PRICE) state = 'lifetime_free';
  else if (totalSpend >= ANNUAL_PRICE) state = 'annual_free';
  else state = 'partial_credit';

  const lifetimeEffective = Math.round(Math.max(0, LIFETIME_PRICE - totalSpend) * 100) / 100;
  const annualEffective = Math.round(Math.max(0, ANNUAL_PRICE - totalSpend) * 100) / 100;

  let promoCode = null;
  let couponError = null;
  let lifetimeLink = LIFETIME_LINK;
  let annualLink = ANNUAL_LINK;

  // Create Stripe coupon if they have credit
  if (totalSpend > 0) {
    try {
      const couponResult = await upgradePromoCode(purchaseResult.totalSpendPence, email, env);
      promoCode = couponResult.promoCode;
      lifetimeLink = LIFETIME_LINK + '?prefilled_promo_code=' + encodeURIComponent(promoCode);
      annualLink = ANNUAL_LINK + '?prefilled_promo_code=' + encodeURIComponent(promoCode);
    } catch (err) {
      console.error('Failed to create upgrade coupon:', err.message);
      couponError = err.message;
    }
  }

  const result = {
    ok: true,
    state,
    totalSpend: Math.round(totalSpend * 100) / 100,
    lifetimePrice: LIFETIME_PRICE,
    annualPrice: ANNUAL_PRICE,
    lifetimeEffective,
    annualEffective,
    promoCode,
    couponError,
    lifetimeLink,
    annualLink,
    isPremium: false,
  };

  // Only cache if coupon was created successfully (or no coupon needed).
  // Don't cache failures — allows retry on next request.
  if (totalSpend === 0 || promoCode) {
    await env.RESTORE_KV.put(cacheKey, JSON.stringify(result), { expirationTtl: 86400 });
  }

  return jsonResponse(result, 200, request);
}

// ---------------------------------------------------------------------------
// Worker entrypoint
// ---------------------------------------------------------------------------

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // CORS preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: corsHeaders(request),
      });
    }

    // Routing
    if (url.pathname === '/request' && request.method === 'POST') {
      return handleRequest(request, env);
    }

    if (url.pathname === '/verify' && request.method === 'GET') {
      return handleVerify(request, env);
    }

    // Google auth — sign in and get session + purchases
    if (url.pathname === '/auth/google' && request.method === 'POST') {
      return handleGoogleAuth(request, env);
    }

    // Session check — verify existing session token
    if (url.pathname === '/auth/session' && request.method === 'GET') {
      return handleSessionCheck(request, env);
    }

    // Refresh purchases — force re-check Stripe after new purchase
    if (url.pathname === '/auth/refresh-purchases' && request.method === 'POST') {
      return handleRefreshPurchases(request, env);
    }

    // Upgrade credit — calculate spend, generate coupon
    if (url.pathname === '/auth/upgrade-credit' && request.method === 'GET') {
      return handleUpgradeCredit(request, env);
    }

    // Stripe webhook — clears cached purchases when a payment, dispute or subscription changes
    if (url.pathname === '/stripe/webhook' && request.method === 'POST') {
      return handleStripeWebhook(request, env);
    }

    // Health check
    if (url.pathname === '/' && request.method === 'GET') {
      return jsonResponse({ status: 'ok', service: 'MathsWins Access & Auth' }, 200, request);
    }

    return jsonResponse({ ok: false, error: 'Not found.' }, 404, request);
  },
};
