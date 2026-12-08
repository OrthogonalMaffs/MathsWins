// Unit test for the Worker's purchases cache and Stripe webhook. No network.
// Run from the repo root:  node cloudflare-worker/test-purchases-cache.mjs
//
// Covers: Stripe signature accept / bad signature / stale timestamp;
// getPurchases cache hit, miss and force (stub KV, stubbed lookupPurchases);
// the webhook handler's invalidation for each of its five event types,
// including the no-email and failed-lookup paths.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { createHmac } from 'node:crypto';
import assert from 'node:assert/strict';

const here = dirname(fileURLToPath(import.meta.url));
const worker = readFileSync(join(here, 'worker.js'), 'utf8');

// Every read or write of purchases:<email> lives inside the marked block.
const m = worker.match(/\/\/ PURCHASES-CACHE-START[^\n]*\n([\s\S]*?)\/\/ PURCHASES-CACHE-END/);
assert.ok(m, 'PURCHASES-CACHE-START/END markers not found in worker.js');
const outside = worker.replace(m[0], '');
assert.ok(!/purchases:\$\{/.test(outside), 'purchases:${...} used outside the getPurchases block');

// --- Stubs -----------------------------------------------------------------
const lookupCalls = [];
let stripeAnswer = { label: 'from-stripe' };
let stripeDown = false;
async function lookupPurchases(email, stripeKey) {
  lookupCalls.push({ email, stripeKey });
  if (stripeDown) throw new Error('Stripe checkout/sessions 401: invalid api key');
  return stripeAnswer;
}
function buildProductList(result) {
  return [{ key: 'mw_access_lottery', value: 'true', src: result.label }];
}
const logs = [];
const fakeConsole = {
  warn: (...a) => logs.push(['warn', a.join(' ')]),
  error: (...a) => logs.push(['error', a.join(' ')]),
};

function makeKV(initial = {}) {
  const store = new Map(Object.entries(initial));
  const ops = [];
  return {
    store,
    ops,
    async get(k) { ops.push(['get', k]); return store.has(k) ? store.get(k) : null; },
    async put(k, v, opts) { ops.push(['put', k, opts]); store.set(k, v); },
    async delete(k) { ops.push(['delete', k]); store.delete(k); },
  };
}

// Stripe reads made by the webhook (customers/{id}, charges/{id}).
const stripeGetCalls = [];
let stripeObjects = {};
async function stripeGet(path, params, apiKey) {
  stripeGetCalls.push({ path, apiKey });
  if (!(path in stripeObjects)) throw new Error(`Stripe ${path} 404: no such object`);
  return stripeObjects[path];
}

const api = new Function(
  'lookupPurchases', 'buildProductList', 'console', 'stripeGet',
  `${m[1]}\nreturn { getPurchases, invalidatePurchases, verifyStripeSignature, handleStripeWebhook };`,
)(lookupPurchases, buildProductList, fakeConsole, stripeGet);

// --- 1. Signature ------------------------------------------------------------
const SECRET = 'whsec_test_secret';
const sign = (body, t, secret = SECRET) =>
  `t=${t},v1=${createHmac('sha256', secret).update(`${t}.${body}`).digest('hex')}`;
const now = 1_800_000_000;
const body = JSON.stringify({ id: 'evt_1', type: 'checkout.session.completed' });

assert.equal(await api.verifyStripeSignature(body, sign(body, now), SECRET, now), true, 'valid signature accepted');
assert.equal(await api.verifyStripeSignature(body, `t=${now},v1=deadbeef,` + sign(body, now).split(',')[1], SECRET, now), true,
  'any matching v1 accepted (secret rotation)');
assert.equal(await api.verifyStripeSignature(body, sign(body, now, 'whsec_wrong'), SECRET, now), false, 'wrong secret rejected');
assert.equal(await api.verifyStripeSignature(body + ' ', sign(body, now), SECRET, now), false, 'tampered body rejected');
assert.equal(await api.verifyStripeSignature(body, sign(body, now - 301), SECRET, now), false, 'stale timestamp (301 s old) rejected');
assert.equal(await api.verifyStripeSignature(body, sign(body, now + 301), SECRET, now), false, 'future timestamp (301 s ahead) rejected');
assert.equal(await api.verifyStripeSignature(body, sign(body, now - 300), SECRET, now), true, 'exactly 300 s old still accepted');
assert.equal(await api.verifyStripeSignature(body, null, SECRET, now), false, 'missing header rejected');
assert.equal(await api.verifyStripeSignature(body, 'garbage', SECRET, now), false, 'malformed header rejected');
assert.equal(await api.verifyStripeSignature(body, sign(body, now), undefined, now), false, 'missing secret rejected');

// --- 2. getPurchases -------------------------------------------------------
const cachedList = [{ key: 'mw_access_poker', value: 'pro' }];

// Hit: KV only, Stripe untouched.
{
  lookupCalls.length = 0;
  const kv = makeKV({ 'purchases:a@b.com': JSON.stringify(cachedList) });
  const got = await api.getPurchases('a@b.com', { RESTORE_KV: kv, STRIPE_SECRET_KEY: 'sk' });
  assert.deepEqual(got, { products: cachedList, upstreamError: false });
  assert.equal(lookupCalls.length, 0, 'cache hit must not call Stripe');
  assert.deepEqual(kv.ops.map((o) => o[0]), ['get']);
}
// Miss: Stripe, write with TTL 3600, clear upgrade credit.
{
  lookupCalls.length = 0;
  const kv = makeKV({ 'upgrade-credit:a@b.com': '{"stale":true}' });
  const { products: got, upstreamError } = await api.getPurchases('A@B.com ', { RESTORE_KV: kv, STRIPE_SECRET_KEY: 'sk' });
  assert.equal(upstreamError, false);
  assert.deepEqual(got, [{ key: 'mw_access_lottery', value: 'true', src: 'from-stripe' }]);
  assert.deepEqual(lookupCalls, [{ email: 'a@b.com', stripeKey: 'sk' }], 'email normalised before Stripe lookup');
  assert.deepEqual(JSON.parse(kv.store.get('purchases:a@b.com')), got);
  assert.deepEqual(kv.ops.find((o) => o[0] === 'put')[2], { expirationTtl: 3600 });
  assert.equal(kv.store.has('upgrade-credit:a@b.com'), false, 'miss clears upgrade credit');
}
// Force: ignores a cached value, goes to Stripe, overwrites the cache.
{
  lookupCalls.length = 0;
  stripeAnswer = { label: 'forced' };
  const kv = makeKV({ 'purchases:a@b.com': JSON.stringify(cachedList), 'upgrade-credit:a@b.com': 'x' });
  const { products: got } = await api.getPurchases('a@b.com', { RESTORE_KV: kv, STRIPE_SECRET_KEY: 'sk' }, { force: true });
  assert.equal(got[0].src, 'forced');
  assert.equal(lookupCalls.length, 1);
  assert.ok(!kv.ops.some((o) => o[0] === 'get'), 'force must not read the cache');
  assert.equal(JSON.parse(kv.store.get('purchases:a@b.com'))[0].src, 'forced');
  assert.equal(kv.store.has('upgrade-credit:a@b.com'), false);
}

// Stripe error: no throw, products null, upstreamError, cache untouched.
for (const force of [false, true]) {
  stripeDown = true;
  logs.length = 0;
  const kv = makeKV({ 'upgrade-credit:a@b.com': 'keep' });
  const got = await api.getPurchases('a@b.com', { RESTORE_KV: kv, STRIPE_SECRET_KEY: 'sk_wrong' }, { force });
  assert.deepEqual(got, { products: null, upstreamError: true });
  assert.ok(!kv.ops.some((o) => o[0] === 'put' || o[0] === 'delete'), 'never write or clear the cache on error');
  assert.ok(logs.some(([lvl]) => lvl === 'warn'), 'logs a warning');
  stripeDown = false;
}

// --- 3. Webhook handler ------------------------------------------------------
function webhookRequest(evt, { secret = SECRET, t = Math.floor(Date.now() / 1000) } = {}) {
  const raw = JSON.stringify(evt);
  return new Request('https://api.mathswins.co.uk/stripe/webhook', {
    method: 'POST',
    headers: { 'Stripe-Signature': sign(raw, t, secret) },
    body: raw,
  });
}
const seeded = () => makeKV({
  'purchases:buyer@x.com': '[]',
  'upgrade-credit:buyer@x.com': '{}',
  'purchases:other@x.com': '[]',
});
const env = (kv) => ({ RESTORE_KV: kv, STRIPE_WEBHOOK_SECRET: SECRET, STRIPE_SECRET_KEY: 'rk_hook' });

{ // checkout.session.completed
  const kv = seeded();
  const r = await api.handleStripeWebhook(webhookRequest({
    id: 'evt_c', type: 'checkout.session.completed',
    data: { object: { customer_details: { email: 'Buyer@X.com' } } },
  }), env(kv));
  assert.equal(r.status, 200);
  assert.equal(kv.store.has('purchases:buyer@x.com'), false);
  assert.equal(kv.store.has('upgrade-credit:buyer@x.com'), false);
  assert.equal(kv.store.has('purchases:other@x.com'), true, 'other buyers untouched');
}
{ // charge.refunded via billing_details, then via receipt_email
  for (const object of [{ billing_details: { email: 'buyer@x.com' } }, { billing_details: {}, receipt_email: 'buyer@x.com' }]) {
    const kv = seeded();
    const r = await api.handleStripeWebhook(webhookRequest({ id: 'evt_r', type: 'charge.refunded', data: { object } }), env(kv));
    assert.equal(r.status, 200);
    assert.equal(kv.store.has('purchases:buyer@x.com'), false);
    assert.equal(kv.store.has('upgrade-credit:buyer@x.com'), false);
  }
}
// Subscription changed or ended: email comes from the subscription's customer.
for (const type of ['customer.subscription.updated', 'customer.subscription.deleted']) {
  for (const customer of ['cus_1', { id: 'cus_1' }]) { // id, or an expanded object
    const kv = seeded();
    stripeGetCalls.length = 0;
    stripeObjects = { 'customers/cus_1': { id: 'cus_1', email: 'Buyer@X.com' } };
    const r = await api.handleStripeWebhook(webhookRequest({ id: 'evt_s', type, data: { object: { id: 'sub_1', customer } } }), env(kv));
    assert.equal(r.status, 200);
    assert.deepEqual(stripeGetCalls, [{ path: 'customers/cus_1', apiKey: 'rk_hook' }]);
    assert.equal(kv.store.has('purchases:buyer@x.com'), false, `${type} clears purchases`);
    assert.equal(kv.store.has('upgrade-credit:buyer@x.com'), false, `${type} clears upgrade credit`);
    assert.equal(kv.store.has('purchases:other@x.com'), true, 'other buyers untouched');
  }
}
// Dispute closed: email comes from the dispute's charge (billing details, then receipt email).
for (const chargeObj of [{ billing_details: { email: 'buyer@x.com' } }, { billing_details: { email: null }, receipt_email: 'buyer@x.com' }]) {
  const kv = seeded();
  stripeGetCalls.length = 0;
  stripeObjects = { 'charges/ch_1': chargeObj };
  const r = await api.handleStripeWebhook(webhookRequest({
    id: 'evt_d', type: 'charge.dispute.closed', data: { object: { id: 'dp_1', charge: 'ch_1', status: 'lost' } },
  }), env(kv));
  assert.equal(r.status, 200);
  assert.deepEqual(stripeGetCalls, [{ path: 'charges/ch_1', apiKey: 'rk_hook' }]);
  assert.equal(kv.store.has('purchases:buyer@x.com'), false, 'charge.dispute.closed clears purchases');
  assert.equal(kv.store.has('upgrade-credit:buyer@x.com'), false);
  assert.equal(kv.store.has('purchases:other@x.com'), true);
}
// The three looked-up events with no email to be found: 200, a warning, nothing deleted.
for (const [type, object, objects] of [
  ['customer.subscription.updated', { customer: 'cus_gone' }, { 'customers/cus_gone': { id: 'cus_gone', deleted: true } }],
  ['customer.subscription.deleted', { customer: 'cus_blank' }, { 'customers/cus_blank': { id: 'cus_blank', email: null } }],
  ['customer.subscription.updated', {}, {}], // no customer on the event at all
  ['charge.dispute.closed', { charge: 'ch_blank' }, { 'charges/ch_blank': { billing_details: {}, receipt_email: null } }],
  ['charge.dispute.closed', {}, {}],
]) {
  logs.length = 0;
  const kv = seeded();
  stripeObjects = objects;
  const r = await api.handleStripeWebhook(webhookRequest({ id: 'evt_noemail', type, data: { object } }), env(kv));
  assert.equal(r.status, 200, `${type} with no email still 200`);
  assert.equal(kv.ops.length, 0, `${type} with no email deletes nothing`);
  assert.ok(logs.some(([lvl, msg]) => lvl === 'warn' && msg.includes('evt_noemail')), `${type} with no email is logged`);
}
// The Stripe lookup itself fails: logged as an error, still 200, nothing deleted.
for (const [type, object] of [
  ['customer.subscription.updated', { customer: 'cus_404' }],
  ['customer.subscription.deleted', { customer: 'cus_404' }],
  ['charge.dispute.closed', { charge: 'ch_404' }],
]) {
  logs.length = 0;
  const kv = seeded();
  stripeObjects = {};
  const r = await api.handleStripeWebhook(webhookRequest({ id: 'evt_fail', type, data: { object } }), env(kv));
  assert.equal(r.status, 200, `${type}: failed lookup still 200`);
  assert.equal(kv.ops.length, 0);
  assert.ok(logs.some(([lvl, msg]) => lvl === 'error' && msg.includes('evt_fail')), `${type}: failed lookup is logged`);
}
// Neighbouring events are still ignored without touching Stripe.
for (const type of ['customer.subscription.created', 'charge.dispute.created', 'customer.subscription.paused']) {
  const kv = seeded();
  stripeGetCalls.length = 0;
  const r = await api.handleStripeWebhook(webhookRequest({ id: 'evt_i', type, data: { object: { customer: 'cus_1', charge: 'ch_1' } } }), env(kv));
  assert.equal(r.status, 200);
  assert.equal(await r.text(), 'Ignored');
  assert.equal(kv.ops.length + stripeGetCalls.length, 0);
}
{ // other event: 200, nothing deleted
  const kv = seeded();
  const r = await api.handleStripeWebhook(webhookRequest({ id: 'evt_o', type: 'invoice.paid', data: { object: {} } }), env(kv));
  assert.equal(r.status, 200);
  assert.equal(kv.ops.length, 0);
}
{ // verified event with no email: 200 + warning
  logs.length = 0;
  const kv = seeded();
  const r = await api.handleStripeWebhook(webhookRequest({
    id: 'evt_n', type: 'checkout.session.completed', data: { object: { customer_details: {} } },
  }), env(kv));
  assert.equal(r.status, 200);
  assert.equal(kv.ops.length, 0);
  assert.ok(logs.some(([lvl, msg]) => lvl === 'warn' && msg.includes('evt_n')));
}
{ // bad signature: 400, nothing deleted, nothing from the body logged
  logs.length = 0;
  const kv = seeded();
  const r = await api.handleStripeWebhook(webhookRequest({
    id: 'evt_bad', type: 'checkout.session.completed',
    data: { object: { customer_details: { email: 'buyer@x.com' } } },
  }, { secret: 'whsec_wrong' }), env(kv));
  assert.equal(r.status, 400);
  assert.equal(kv.ops.length, 0);
  assert.ok(!logs.some(([, msg]) => msg.includes('buyer@x.com') || msg.includes('evt_bad')), 'no body content logged');
}
{ // stale signature: 400
  const kv = seeded();
  const r = await api.handleStripeWebhook(webhookRequest({
    id: 'evt_old', type: 'checkout.session.completed',
    data: { object: { customer_details: { email: 'buyer@x.com' } } },
  }, { t: Math.floor(Date.now() / 1000) - 600 }), env(kv));
  assert.equal(r.status, 400);
  assert.equal(kv.ops.length, 0);
}

// --- 4. Whole Worker: Stripe failing (deliberately wrong STRIPE_SECRET_KEY) ----
// Runs the real worker.js routing and handlers with a stub fetch: Stripe
// answers 401 (bad key), Google's tokeninfo answers as a valid sign-in.
{
  const src = worker.replace('export default {', 'const __worker = {');
  let stripeOk = false;
  const fetchLog = [];
  const stubFetch = async (url) => {
    const u = String(url);
    fetchLog.push(u);
    if (u.startsWith('https://api.stripe.com/')) {
      return stripeOk
        ? new Response(JSON.stringify({ data: [], has_more: false }), { status: 200 })
        : new Response('{"error":{"message":"Invalid API Key provided"}}', { status: 401 });
    }
    if (u.startsWith('https://oauth2.googleapis.com/tokeninfo')) {
      return new Response(JSON.stringify({
        aud: 'cid', iss: 'accounts.google.com', exp: String(Math.floor(Date.now() / 1000) + 600),
        email: 'Buyer@X.com', email_verified: 'true', name: 'B', picture: '',
      }), { status: 200 });
    }
    throw new Error('unexpected fetch ' + u);
  };
  const { worker: W, signToken } = new Function('fetch', 'console', `${src}\nreturn { worker: __worker, signToken };`)(stubFetch, fakeConsole);

  const HMAC = 'a'.repeat(64);
  const tokenProducts = [{ key: 'mw_access_lottery', value: 'true' }];
  const nowS = Math.floor(Date.now() / 1000);
  const goodToken = await signToken({ email: 'buyer@x.com', name: 'B', picture: '', products: tokenProducts, premium: false, iat: nowS - 7200, exp: nowS + 3600 }, HMAC);
  const expiredToken = await signToken({ email: 'buyer@x.com', products: tokenProducts, iat: nowS - 7200, exp: nowS - 1 }, HMAC);
  const tamperedToken = goodToken.slice(0, -1) + (goodToken.endsWith('0') ? '1' : '0');
  const envFor = (kv) => ({ RESTORE_KV: kv, STRIPE_SECRET_KEY: 'sk_wrong', HMAC_SECRET: HMAC, GOOGLE_CLIENT_ID: 'cid' });
  const call = async (kv, method, path, { token, body } = {}) => {
    const headers = {};
    if (token) headers.Authorization = 'Bearer ' + token;
    if (body) headers['Content-Type'] = 'application/json';
    const r = await W.fetch(new Request('https://api.mathswins.co.uk' + path, { method, headers, body: body && JSON.stringify(body) }), envFor(kv));
    return { status: r.status, json: await r.json() };
  };
  const writes = (kv) => kv.ops.filter((o) => o[0] === 'put' || o[0] === 'delete');

  // /auth/session, cache miss, Stripe down: 200, token products, stale, nothing cached.
  let kv = makeKV();
  let r = await call(kv, 'GET', '/auth/session', { token: goodToken });
  assert.equal(r.status, 200);
  assert.equal(r.json.ok, true);
  assert.deepEqual(r.json.products, tokenProducts);
  assert.equal(r.json.stale, true);
  assert.equal(r.json.premium, false);
  assert.equal(r.json.user.email, 'buyer@x.com');
  assert.deepEqual(writes(kv), [], 'no cache write when Stripe fails');

  // /auth/session, cache hit: cache wins, Stripe not called, no stale flag.
  kv = makeKV({ 'purchases:buyer@x.com': JSON.stringify([{ key: 'mw_access_poker', value: 'pro' }]) });
  fetchLog.length = 0;
  r = await call(kv, 'GET', '/auth/session', { token: goodToken });
  assert.equal(r.status, 200);
  assert.deepEqual(r.json.products, [{ key: 'mw_access_poker', value: 'pro' }]);
  assert.equal('stale' in r.json, false);
  assert.equal(fetchLog.length, 0);

  // Tampered, expired or missing token: still 401.
  for (const token of [tamperedToken, expiredToken, undefined]) {
    r = await call(makeKV(), 'GET', '/auth/session', { token });
    assert.equal(r.status, 401, 'bad session → 401');
    assert.equal(r.json.ok, false);
  }

  // /auth/google with Stripe down: 503 retryable, nothing cached.
  kv = makeKV();
  r = await call(kv, 'POST', '/auth/google', { body: { credential: 'google-id-token' } });
  assert.equal(r.status, 503);
  assert.deepEqual(r.json, { ok: false, error: 'Purchase lookup temporarily unavailable', retryable: true });
  assert.deepEqual(writes(kv), []);

  // /auth/refresh-purchases with Stripe down: 503 retryable, nothing cached.
  kv = makeKV({ 'purchases:buyer@x.com': '[]' });
  r = await call(kv, 'POST', '/auth/refresh-purchases', { token: goodToken, body: {} });
  assert.equal(r.status, 503);
  assert.equal(r.json.retryable, true);
  assert.deepEqual(writes(kv), []);
  r = await call(makeKV(), 'POST', '/auth/refresh-purchases', { token: tamperedToken, body: {} });
  assert.equal(r.status, 401, 'refresh with a bad token is still 401');

  // Stripe healthy again: fresh list, cached, no stale flag.
  stripeOk = true;
  kv = makeKV();
  r = await call(kv, 'GET', '/auth/session', { token: goodToken });
  assert.equal(r.status, 200);
  assert.deepEqual(r.json.products, []);
  assert.equal('stale' in r.json, false);
  assert.ok(kv.store.has('purchases:buyer@x.com'));
  r = await call(makeKV(), 'POST', '/auth/google', { body: { credential: 'google-id-token' } });
  assert.equal(r.status, 200);
  assert.equal(r.json.ok, true);
}

console.log('OK: signature accept/reject/stale, getPurchases hit/miss/force/Stripe-error, webhook invalidation, whole-Worker Stripe-down (session 200 stale, google/refresh 503, bad token 401), purchases:${...} only inside getPurchases block.');
