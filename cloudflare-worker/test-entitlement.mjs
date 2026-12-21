// Unit test for purchase validity: entitlementFor() (pure), lookupPurchases()
// against a fake Stripe, and the pinned Stripe API version. No network.
// Run from the repo root:  node cloudflare-worker/test-entitlement.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import assert from 'node:assert/strict';

const here = dirname(fileURLToPath(import.meta.url));
const worker = readFileSync(join(here, 'worker.js'), 'utf8');
// The courses, from pricing.js (the tests hold no course data of their own).
const COURSES = new Function('window', `var document = window.document;\n${readFileSync(join(here, '..', 'assets', 'pricing.js'), 'utf8')}\nreturn window.MW_PRICES;`)({ document: { readyState: 'complete', querySelectorAll: () => [] } }).courses;

// --- Load the real Worker with a stub fetch ---------------------------------
const calls = []; // { url: URL, method, headers, body }
let stripe = () => { throw new Error('no fake Stripe installed'); };
const stubFetch = async (url, init = {}) => {
  const u = new URL(String(url));
  const call = { url: u, method: init.method || 'GET', headers: init.headers || {}, body: init.body };
  calls.push(call);
  const out = stripe(u, call);
  if (out && out.__status) return new Response(JSON.stringify(out.body || {}), { status: out.__status });
  return new Response(JSON.stringify(out), { status: 200 });
};
const warnings = [];
const fakeConsole = { warn: (...a) => warnings.push(a.join(' ')), error: (...a) => warnings.push(a.join(' ')), log() {} };
const W = new Function('fetch', 'console', `${worker.replace('export default {', 'const __worker = {')}
return { entitlementFor, lastPaidPeriod, lookupPurchases, buildProductList, createUpgradeCoupon, stripeGet, stripePost,
  STRIPE_API_VERSION, PREMIUM_365_DAY_PRICES, PRICE_MAP };`)(stubFetch, fakeConsole);
const { entitlementFor } = W;

// --- Price IDs (from PRICE_MAP, so the test cannot drift from it) -----------
const priceFor = (key, value) => {
  const hit = Object.entries(W.PRICE_MAP).filter(([, m]) => m.key === key && m.value === value);
  assert.equal(hit.length, 1, `exactly one price for ${key}=${value}`);
  return hit[0][0];
};
const POKER_BASIC = priceFor('mw_access_poker', 'basic');
const POKER_PRO = priceFor('mw_access_poker', 'pro');
const LOTTERY = priceFor('mw_access_lottery', 'true');
const LIFETIME = 'price_1TBLoK5tIQAZCUbi3dRdR2fh';
const ANNUAL = 'price_1TBLnT5tIQAZCUbir1J9czLr';
const LEGACY_9999 = 'price_1TBLlx5tIQAZCUbiUlacboBR';
const PASS_9999 = 'price_1Up4NF5tIQAZCUbi7MyK0Hly';
assert.deepEqual(W.PREMIUM_365_DAY_PRICES, [LEGACY_9999, PASS_9999], 'the one-off 12-month Premium prices');
const LEGACY_3999 = 'price_1TBDKf5tIQAZCUbi6tdVAmBk';
for (const id of [LIFETIME, ANNUAL, LEGACY_9999, PASS_9999, LEGACY_3999]) {
  assert.equal(W.PRICE_MAP[id] && W.PRICE_MAP[id].premium, true, `${id} is a Premium price in PRICE_MAP`);
}
assert.equal(LEGACY_9999, 'price_1TBLlx5tIQAZCUbiUlacboBR');

// --- Builders -----------------------------------------------------------------
const NOW = 1_800_000_000;
const DAY = 86400;
const li = (priceId) => ({ id: 'li_' + priceId, price: { id: priceId } });
const oneOff = (over = {}) => ({
  id: 'cs_1', mode: 'payment', payment_status: 'paid', amount_total: 1799, created: NOW - 10 * DAY,
  payment_intent: 'pi_1', subscription: null, ...over,
});
const charge = (over = {}) => ({ id: 'ch_1', amount: 1799, amount_refunded: 0, refunded: false, disputed: false, ...over });
const keys = (e) => e.grants.map((g) => `${g.key}=${g.value}`);

// --- 2a. Not paid → nothing ---------------------------------------------------
{
  const e = entitlementFor(oneOff({ payment_status: 'unpaid' }), { lineItems: [li(POKER_PRO)], charges: [] }, NOW);
  assert.deepEqual(e, { grants: [], spendPence: 0, reason: 'not_paid' });
  assert.equal(entitlementFor(null, {}, NOW).reason, 'not_paid');
}
// Paid, recognised, untouched → access and full spend.
{
  const e = entitlementFor(oneOff(), { lineItems: [li(POKER_PRO)], charges: [charge()], disputes: [] }, NOW);
  assert.deepEqual(keys(e), ['mw_access_poker=pro']);
  assert.equal(e.spendPence, 1799);
  assert.equal(e.reason, 'paid');
}
// Unknown price grants nothing and adds no spend (and is warned about).
{
  warnings.length = 0;
  const e = entitlementFor(oneOff(), { lineItems: [li('price_unknown')], charges: [charge()] }, NOW);
  assert.deepEqual(e, { grants: [], spendPence: 0, reason: 'no_recognised_price' });
  assert.ok(warnings.some((w) => w.includes('price_unknown')));
  // A line with no price at all is ignored too.
  assert.equal(entitlementFor(oneOff(), { lineItems: [{ id: 'li_x', price: null }] }, NOW).reason, 'no_recognised_price');
}

// --- 2b. Refunds ----------------------------------------------------------------
{ // full refund → nothing, spend 0
  const e = entitlementFor(oneOff(), { lineItems: [li(POKER_PRO)], charges: [charge({ refunded: true, amount_refunded: 1799 })] }, NOW);
  assert.deepEqual(e, { grants: [], spendPence: 0, reason: 'refunded' });
}
{ // partial refund → access kept, spend = amount_total − amount_refunded
  const e = entitlementFor(oneOff(), { lineItems: [li(POKER_PRO)], charges: [charge({ amount_refunded: 500 })] }, NOW);
  assert.deepEqual(keys(e), ['mw_access_poker=pro']);
  assert.equal(e.spendPence, 1299);
}
{ // refunded all but a penny is still partial
  const e = entitlementFor(oneOff(), { lineItems: [li(POKER_PRO)], charges: [charge({ amount_refunded: 1798 })] }, NOW);
  assert.equal(e.grants.length, 1);
  assert.equal(e.spendPence, 1);
}
{ // a fully refunded Lifetime loses Premium
  const e = entitlementFor(oneOff({ amount_total: 14999 }), { lineItems: [li(LIFETIME)], charges: [charge({ refunded: true, amount_refunded: 14999 })] }, NOW);
  assert.equal(e.grants.length, 0);
}

// --- 2c. Disputes: only closed-as-lost removes access; open, won and warning_closed don't ---
{
  const disputed = charge({ disputed: true });
  const lost = entitlementFor(oneOff(), { lineItems: [li(POKER_PRO)], charges: [disputed], disputes: [{ id: 'dp_1', status: 'lost' }] }, NOW);
  assert.deepEqual(lost, { grants: [], spendPence: 0, reason: 'dispute_lost' });
  for (const status of ['needs_response', 'under_review', 'won', 'warning_needs_response', 'warning_under_review', 'warning_closed', 'prevented']) {
    const e = entitlementFor(oneOff(), { lineItems: [li(POKER_PRO)], charges: [disputed], disputes: [{ id: 'dp_1', status }] }, NOW);
    assert.deepEqual(keys(e), ['mw_access_poker=pro'], `dispute ${status} leaves access unchanged`);
    assert.equal(e.spendPence, 1799, `dispute ${status} leaves spend unchanged`);
  }
}

// --- 2d. 100%-off checkout → access, spend 0 -----------------------------------
{
  const e = entitlementFor(oneOff({ payment_status: 'no_payment_required', amount_total: 0, payment_intent: null }),
    { lineItems: [li(POKER_PRO)], charges: [] }, NOW);
  assert.deepEqual(keys(e), ['mw_access_poker=pro']);
  assert.equal(e.spendPence, 0);
  assert.equal(e.reason, 'no_payment_required');
}

// --- 2e. Annual Premium ---------------------------------------------------------
const END = NOW + 100 * DAY;
const subSession = (over = {}) => ({
  id: 'cs_sub', mode: 'subscription', payment_status: 'paid', amount_total: 9999, created: END - 365 * DAY,
  payment_intent: null, subscription: 'sub_1', ...over,
});
const sub = (status, periodEnd = END) => ({ id: 'sub_1', status, items: { data: [{ id: 'si_1', current_period_end: periodEnd }] } });
const invoice = (periodEnd, over = {}) => ({
  id: 'in_' + periodEnd, status: 'paid',
  lines: { data: [{ parent: { type: 'subscription_item_details' }, period: { start: periodEnd - 365 * DAY, end: periodEnd } }] },
  ...over,
});
const annualFacts = (status, over = {}) => ({
  lineItems: [li(ANNUAL)], subscription: sub(status), paidInvoices: [invoice(END)], charges: [charge({ amount: 9999 })], disputes: [], ...over,
});
const isPremium = (e) => e.grants.length === 1 && e.grants[0].premium === true && e.grants[0].key === 'mw_premium';

for (const status of ['active', 'trialing']) {
  // Until the current period ends: 1 s before yes; at the end and 1 s after no.
  assert.ok(isPremium(entitlementFor(subSession(), annualFacts(status), END - 1)), `${status}: Premium 1 s before period end`);
  assert.equal(entitlementFor(subSession(), annualFacts(status), END).reason, 'subscription_period_ended', `${status}: none at period end`);
  assert.equal(entitlementFor(subSession(), annualFacts(status), END + 1).grants.length, 0, `${status}: none 1 s after period end`);
}
// Active reads the period from the subscription item, not from an older invoice.
{
  const renewed = annualFacts('active', { subscription: sub('active', END + 365 * DAY) });
  assert.ok(isPremium(entitlementFor(subSession(), renewed, END + 1)));
}
// Cancelled, past due, unpaid, incomplete, paused: only to the end of the last paid period,
// whatever the subscription's own current period says.
for (const status of ['canceled', 'past_due', 'unpaid', 'incomplete', 'incomplete_expired', 'paused']) {
  const facts = annualFacts(status, { subscription: sub(status, END + 365 * DAY) }); // unpaid renewal period
  assert.ok(isPremium(entitlementFor(subSession(), facts, END - 1)), `${status}: Premium 1 s before the paid period ends`);
  assert.equal(entitlementFor(subSession(), facts, END + 1).reason, 'subscription_period_ended', `${status}: none 1 s after`);
  // Never paid for anything → nothing.
  const never = annualFacts(status, { paidInvoices: [], charges: [] });
  assert.equal(entitlementFor(subSession(), never, END - 1).reason, 'subscription_no_paid_period', `${status}: no paid period`);
}
// The last paid period is the latest one among several paid invoices, in any order;
// unpaid invoices and non-subscription lines don't count.
{
  const mixed = [
    invoice(END - 365 * DAY),
    invoice(END),
    invoice(END + 365 * DAY, { status: 'open' }),
    { id: 'in_item', status: 'paid', lines: { data: [{ parent: { type: 'invoice_item_details' }, period: { start: 0, end: END + 999 * DAY } }] } },
  ];
  assert.equal(W.lastPaidPeriod(mixed).periodEnd, END);
  assert.equal(W.lastPaidPeriod(mixed).invoice.id, 'in_' + END);
  assert.equal(W.lastPaidPeriod([]), null);
}
// That paid period's payment fully refunded, or its dispute lost → no Premium, whatever the status.
for (const status of ['active', 'canceled', 'past_due']) {
  const refunded = annualFacts(status, { charges: [charge({ amount: 9999, refunded: true, amount_refunded: 9999 })] });
  assert.equal(entitlementFor(subSession(), refunded, END - 1).reason, 'refunded', `${status}: refunded period`);
  const lost = annualFacts(status, { charges: [charge({ disputed: true })], disputes: [{ status: 'lost' }] });
  assert.equal(entitlementFor(subSession(), lost, END - 1).reason, 'dispute_lost', `${status}: lost dispute`);
  const partial = annualFacts(status, { charges: [charge({ amount: 9999, amount_refunded: 100 })] });
  assert.ok(isPremium(entitlementFor(subSession(), partial, END - 1)), `${status}: partial refund keeps Premium`);
  const open = annualFacts(status, { charges: [charge({ disputed: true })], disputes: [{ status: 'under_review' }] });
  assert.ok(isPremium(entitlementFor(subSession(), open, END - 1)), `${status}: open dispute keeps Premium`);
}
// An Annual bought entirely with upgrade credit: a paid invoice with no payment behind it.
{
  const free = annualFacts('active', { charges: [] });
  const e = entitlementFor(subSession({ payment_status: 'no_payment_required', amount_total: 0 }), free, END - 1);
  assert.ok(isPremium(e));
  assert.equal(e.spendPence, 0);
}
// Subscription session whose subscription could not be identified → nothing.
assert.equal(entitlementFor(subSession({ subscription: null }), { lineItems: [li(ANNUAL)], charges: [] }, NOW).grants.length, 0);

// --- 2f. One-off 12-month Premium (the legacy 99.99 and the Annual pass sold from
// 21 Dec 2026): 365 days from session.created, then nothing ----------------------
for (const price of [LEGACY_9999, PASS_9999]) {
  const created = NOW - 365 * DAY;
  const facts = { lineItems: [li(price)], charges: [charge({ amount: 9999 })] };
  const at = (now) => entitlementFor(oneOff({ created, amount_total: 9999 }), facts, now);
  assert.ok(isPremium(at(created)), `${price}: Premium at purchase`);
  assert.ok(isPremium(at(created + 364 * DAY)), `${price}: day 364: Premium`);
  assert.ok(isPremium(at(created + 365 * DAY - 1)), `${price}: 1 s before day 365: Premium`);
  assert.equal(at(created + 365 * DAY).reason, 'premium_pass_expired', `${price}: at day 365: expired`);
  assert.equal(at(created + 366 * DAY).grants.length, 0, `${price}: day 366: expired`);
  assert.equal(at(created + 364 * DAY).spendPence, 0);
}
// The Annual pass bought at a fixed time: Premium for a year, then it ends.
{
  const bought = Date.UTC(2026, 11, 21, 12, 0, 0) / 1000;
  const e = (now) => entitlementFor(oneOff({ created: bought, amount_total: 9999 }), { lineItems: [li(PASS_9999)], charges: [charge({ amount: 9999 })] }, now);
  assert.ok(isPremium(e(Date.UTC(2027, 11, 20, 12, 0, 0) / 1000)), 'Annual pass bought 21 Dec 2026: Premium on 20 Dec 2027');
  assert.ok(!isPremium(e(Date.UTC(2027, 11, 21, 12, 0, 0) / 1000)), 'Annual pass bought 21 Dec 2026: ended on 21 Dec 2027');
}

// --- 2g. Lifetime, legacy 39.99 and course tiers are permanent ------------------
{
  const longAgo = NOW - 3650 * DAY;
  for (const price of [LIFETIME, LEGACY_3999]) {
    const e = entitlementFor(oneOff({ created: longAgo }), { lineItems: [li(price)], charges: [charge()] }, NOW);
    assert.ok(isPremium(e), `${price} permanent`);
    // --- 2h. Premium sessions add no spend.
    assert.equal(e.spendPence, 0, `${price} adds no spend`);
  }
  for (const [price, expected] of [[POKER_BASIC, 'mw_access_poker=basic'], [LOTTERY, 'mw_access_lottery=true']]) {
    const e = entitlementFor(oneOff({ created: longAgo }), { lineItems: [li(price)], charges: [charge()] }, NOW);
    assert.deepEqual(keys(e), [expected]);
  }
}

// --- entitlementFor is pure: no Stripe call was made by anything above ----------
assert.equal(calls.length, 0, 'entitlementFor must not call fetch');

// --- Both Stripe helpers send the one pinned version ----------------------------
assert.equal(W.STRIPE_API_VERSION, '2026-02-25.clover');
assert.equal((worker.match(/Stripe-Version/g) || []).length, 1, 'one Stripe-Version header in worker.js');
assert.ok(!/acacia|pi\.charges|\.charges\.data/.test(worker), 'no old version string or removed charges field');
{
  stripe = () => ({ ok: true });
  calls.length = 0;
  await W.stripeGet('customers', { email: 'a@b.com' }, 'rk_test');
  await W.stripePost('coupons', { amount_off: 100 }, 'rk_test');
  assert.equal(calls.length, 2);
  for (const c of calls) {
    assert.equal(c.headers['Stripe-Version'], '2026-02-25.clover', `${c.method} sends the pinned version`);
    assert.equal(c.headers.Authorization, 'Bearer rk_test');
  }
  assert.equal(calls[1].method, 'POST');
  assert.equal(calls[1].headers['Content-Type'], 'application/x-www-form-urlencoded');
}
// At the pinned version a promotion code names its coupon as promotion[coupon].
{
  calls.length = 0;
  stripe = (u) => (u.pathname.endsWith('/coupons') ? { id: 'co_1' } : { id: 'promo_1', code: 'MW-TEST' });
  const out = await W.createUpgradeCoupon(1299, 'a@b.com', 'rk_test');
  assert.deepEqual(out, { couponId: 'co_1', promoId: 'promo_1', promoCode: 'MW-TEST' });
  const promo = new URLSearchParams(calls[1].body);
  assert.equal(promo.get('promotion[type]'), 'coupon');
  assert.equal(promo.get('promotion[coupon]'), 'co_1');
  assert.equal(promo.has('coupon'), false);
  assert.equal(new URLSearchParams(calls[0].body).get('amount_off'), '1299');
}

// --- lookupPurchases against a fake Stripe ----------------------------------------
// A small fake: sessions by email and by customer, line items, payment intents,
// disputes, subscriptions and invoices. Unknown paths fail the test.
function fakeStripe(db) {
  return (u) => {
    const path = u.pathname.replace('/v1/', '');
    const q = u.searchParams;
    let mt;
    if (path === 'checkout/sessions') {
      assert.equal(q.get('status'), 'complete');
      if (q.get('customer_details[email]')) return { data: db.byEmail[q.get('customer_details[email]')] || [], has_more: false };
      return { data: db.byCustomer[q.get('customer')] || [], has_more: false };
    }
    if (path === 'customers') return { data: db.customers[q.get('email')] || [] };
    if ((mt = path.match(/^checkout\/sessions\/([^/]+)\/line_items$/))) return { data: db.lineItems[mt[1]] };
    if ((mt = path.match(/^payment_intents\/(.+)$/))) {
      assert.equal(q.get('expand[0]'), 'latest_charge', 'payment intent fetched with its latest charge');
      return db.paymentIntents[mt[1]];
    }
    if (path === 'disputes') return { data: db.disputes[q.get('charge')] || [] };
    if ((mt = path.match(/^subscriptions\/(.+)$/))) return db.subscriptions[mt[1]];
    if (path === 'invoices') {
      assert.equal(q.get('status'), 'paid');
      assert.equal(q.get('expand[0]'), 'data.payments');
      return { data: db.invoices[q.get('subscription')] || [], has_more: false };
    }
    throw new Error('fake Stripe: unexpected ' + path);
  };
}
const count = (re) => calls.filter((c) => re.test(c.url.pathname)).length;
const emptyDb = () => ({ byEmail: {}, byCustomer: {}, customers: {}, lineItems: {}, paymentIntents: {}, disputes: {}, subscriptions: {}, invoices: {} });

{ // A session returned by both searches is processed once: spend counted once.
  const s = oneOff({ id: 'cs_dup', customer: 'cus_1' });
  const db = emptyDb();
  db.byEmail['a@b.com'] = [s];
  db.customers['a@b.com'] = [{ id: 'cus_1' }];
  db.byCustomer.cus_1 = [{ ...s }];
  db.lineItems.cs_dup = [li(POKER_PRO)];
  db.paymentIntents.pi_1 = { id: 'pi_1', latest_charge: charge() };
  stripe = fakeStripe(db);
  calls.length = 0;
  const r = await W.lookupPurchases('a@b.com', 'rk_test', NOW);
  assert.equal(r.totalSpendPence, 1799, 'duplicate session counted once');
  assert.deepEqual([...r.products], [['mw_access_poker', 'pro']]);
  assert.equal(r.isPremium, false);
  assert.equal(count(/line_items$/), 1, 'line items fetched once');
  assert.equal(count(/payment_intents\//), 1, 'payment intent fetched once');
  assert.equal(count(/disputes$/), 0, 'no dispute lookup for an undisputed charge');
}
{ // Mixed history: refunded Pro, kept Basic with a partial refund, lost-dispute Lottery,
  // unpaid session, unknown price. Highest valid tier wins; spend is net.
  const db = emptyDb();
  db.byEmail['a@b.com'] = [
    oneOff({ id: 'cs_pro', payment_intent: 'pi_pro', amount_total: 2499 }),
    oneOff({ id: 'cs_basic', payment_intent: 'pi_basic', amount_total: 699 }),
    oneOff({ id: 'cs_lot', payment_intent: 'pi_lot', amount_total: 199 }),
    oneOff({ id: 'cs_unpaid', payment_status: 'unpaid' }),
    oneOff({ id: 'cs_unknown', payment_intent: 'pi_unknown' }),
  ];
  db.lineItems = { cs_pro: [li(POKER_PRO)], cs_basic: [li(POKER_BASIC)], cs_lot: [li(LOTTERY)], cs_unknown: [li('price_other')] };
  db.paymentIntents = {
    pi_pro: { latest_charge: charge({ id: 'ch_pro', amount: 2499, refunded: true, amount_refunded: 2499 }) },
    pi_basic: { latest_charge: charge({ id: 'ch_basic', amount: 699, amount_refunded: 200 }) },
    pi_lot: { latest_charge: charge({ id: 'ch_lot', amount: 199, disputed: true }) },
  };
  db.disputes.ch_lot = [{ id: 'dp_1', status: 'lost' }];
  stripe = fakeStripe(db);
  calls.length = 0;
  const r = await W.lookupPurchases('a@b.com', 'rk_test', NOW);
  assert.deepEqual([...r.products], [['mw_access_poker', 'basic']], 'refunded Pro does not outrank the kept Basic');
  assert.equal(r.totalSpendPence, 499);
  assert.equal(r.isPremium, false);
  assert.equal(count(/disputes$/), 1, 'disputes read only for the disputed charge');
  assert.equal(count(/cs_unpaid/), 0, 'nothing fetched for an unpaid session');
  assert.equal(count(/pi_unknown/), 0, 'no payment lookup for a session with no recognised price');
  assert.deepEqual(W.buildProductList(r), [{ key: 'mw_access_poker', value: 'basic' }]);
}
{ // Annual Premium end to end: paid up, then lapsed; the last paid invoice's payment is the one checked.
  const db = emptyDb();
  db.byEmail['a@b.com'] = [subSession()];
  db.lineItems.cs_sub = [li(ANNUAL)];
  db.subscriptions.sub_1 = sub('active');
  db.invoices.sub_1 = [
    invoice(END, { payments: { data: [
      { status: 'paid', payment: { type: 'payment_intent', payment_intent: 'pi_renew' } },
      { status: 'canceled', payment: { type: 'payment_intent', payment_intent: 'pi_failed' } },
    ] } }),
    invoice(END - 365 * DAY, { payments: { data: [{ status: 'paid', payment: { type: 'payment_intent', payment_intent: 'pi_first' } }] } }),
  ];
  db.paymentIntents.pi_renew = { latest_charge: charge({ id: 'ch_renew', amount: 9999 }) };
  stripe = fakeStripe(db);
  calls.length = 0;
  let r = await W.lookupPurchases('a@b.com', 'rk_test', END - 1);
  assert.equal(r.isPremium, true);
  assert.equal(r.totalSpendPence, 0);
  assert.equal(count(/pi_renew/), 1);
  assert.equal(count(/pi_first|pi_failed/), 0, 'only the last paid period\'s successful payment is read');
  assert.equal(W.buildProductList(r).length, COURSES.length + 1, 'Premium sets mw_premium and every course key');

  r = await W.lookupPurchases('a@b.com', 'rk_test', END + 1);
  assert.equal(r.isPremium, false, 'lapsed 1 s after the period end');
  assert.deepEqual(W.buildProductList(r), []);

  // Renewal refunded in full → no Premium even though the subscription is still active.
  db.paymentIntents.pi_renew = { latest_charge: charge({ id: 'ch_renew', amount: 9999, refunded: true, amount_refunded: 9999 }) };
  r = await W.lookupPurchases('a@b.com', 'rk_test', END - 1);
  assert.equal(r.isPremium, false);
}
{ // A Stripe failure while checking a payment throws; it is never read as "not refunded".
  const db = emptyDb();
  db.byEmail['a@b.com'] = [oneOff()];
  db.lineItems.cs_1 = [li(POKER_PRO)];
  const inner = fakeStripe(db);
  stripe = (u) => (u.pathname.includes('payment_intents') ? { __status: 403, body: { error: { message: 'permission' } } } : inner(u));
  await assert.rejects(() => W.lookupPurchases('a@b.com', 'rk_test', NOW), /payment_intents\/pi_1 403/);
}

console.log('OK: entitlementFor rules 2a-2h at their boundaries, pinned Stripe version on GET and POST, promotion code shape, lookupPurchases dedupe/refund/dispute/Annual against a fake Stripe.');
