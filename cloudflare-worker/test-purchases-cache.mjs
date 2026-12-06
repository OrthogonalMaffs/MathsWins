// Unit test for the Worker's purchases cache and Stripe webhook. No network.
// Run from the repo root:  node cloudflare-worker/test-purchases-cache.mjs
//
// Covers: Stripe signature accept / bad signature / stale timestamp;
// getPurchases cache hit, miss and force (stub KV, stubbed lookupPurchases);
// the webhook handler's invalidation for each event type.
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
async function lookupPurchases(email, stripeKey) {
  lookupCalls.push({ email, stripeKey });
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

const api = new Function(
  'lookupPurchases', 'buildProductList', 'console',
  `${m[1]}\nreturn { getPurchases, invalidatePurchases, verifyStripeSignature, handleStripeWebhook };`,
)(lookupPurchases, buildProductList, fakeConsole);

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
  assert.deepEqual(got, cachedList);
  assert.equal(lookupCalls.length, 0, 'cache hit must not call Stripe');
  assert.deepEqual(kv.ops.map((o) => o[0]), ['get']);
}
// Miss: Stripe, write with TTL 3600, clear upgrade credit.
{
  lookupCalls.length = 0;
  const kv = makeKV({ 'upgrade-credit:a@b.com': '{"stale":true}' });
  const got = await api.getPurchases('A@B.com ', { RESTORE_KV: kv, STRIPE_SECRET_KEY: 'sk' });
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
  const got = await api.getPurchases('a@b.com', { RESTORE_KV: kv, STRIPE_SECRET_KEY: 'sk' }, { force: true });
  assert.equal(got[0].src, 'forced');
  assert.equal(lookupCalls.length, 1);
  assert.ok(!kv.ops.some((o) => o[0] === 'get'), 'force must not read the cache');
  assert.equal(JSON.parse(kv.store.get('purchases:a@b.com'))[0].src, 'forced');
  assert.equal(kv.store.has('upgrade-credit:a@b.com'), false);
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
const env = (kv) => ({ RESTORE_KV: kv, STRIPE_WEBHOOK_SECRET: SECRET });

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

console.log('OK: signature accept/reject/stale, getPurchases hit/miss/force, webhook invalidation, purchases:${...} only inside getPurchases block.');
