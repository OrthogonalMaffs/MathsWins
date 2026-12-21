// Tests for the upgrade-credit promotion code: one live code per buyer.
// No network. Run from the repo root:  node cloudflare-worker/test-upgrade-credit.mjs
//
// Loads the real worker.js with Stripe stubbed at fetch (as test-typed-tokens.mjs
// does) and calls GET /auth/upgrade-credit, clearing the 24-hour upgrade-credit
// cache between calls as a day passing would. Checks that:
// 1. the same credit on a second call reuses the code and creates no coupon;
// 2. a changed credit switches the old code off and creates a new one;
// 3. a redeemed code is not reused;
// 4. a Stripe error on the lookup still returns a (new) code;
// and that the response shape is the same in every case.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { createHmac } from 'node:crypto';
import assert from 'node:assert/strict';

const here = dirname(fileURLToPath(import.meta.url));
const workerSrc = readFileSync(join(here, 'worker.js'), 'utf8');
const worker = (await import('data:text/javascript,' + encodeURIComponent(workerSrc))).default;

const SECRET = 'test-hmac-secret';
const EMAIL = 'buyer@example.com';
const LOTTERY_PRICE = 'price_1TBDEf5tIQAZCUbihOyVJ8AP';

function sign(payload, secret = SECRET) {
  const json = JSON.stringify(payload);
  const b64 = Buffer.from(json, 'binary').toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `${b64}.${createHmac('sha256', secret).update(json).digest('hex')}`;
}
function makeKV() {
  const store = new Map(), options = new Map();
  return {
    store, options,
    async get(k) { return store.has(k) ? store.get(k) : null; },
    async put(k, v, o) { store.set(k, v); options.set(k, o); },
    async delete(k) { store.delete(k); },
  };
}

// --- Stripe, stubbed at fetch ---------------------------------------------------
let spendPence = 199;           // what the buyer has paid for courses
let lookupFails = false;        // GET promotion_codes/<id> answers 500
const coupons = [];             // coupons created
const promos = new Map();       // promotion codes, by id
const calls = [];               // [method, path, body]
const realFetch = globalThis.fetch;
globalThis.fetch = async (url, init = {}) => {
  const u = new URL(String(url));
  if (u.origin !== 'https://api.stripe.com') throw new Error('unexpected fetch: ' + u);
  const method = init.method || 'GET';
  const path = u.pathname.replace('/v1/', '');
  const body = init.body ? Object.fromEntries(new URLSearchParams(init.body)) : {};
  calls.push([method, path, body]);
  if (method === 'POST' && path === 'coupons') {
    const c = { id: 'co_' + (coupons.length + 1), amount_off: Number(body.amount_off) };
    coupons.push(c);
    return Response.json(c);
  }
  if (method === 'POST' && path === 'promotion_codes') {
    const id = 'promo_' + (promos.size + 1);
    const p = { id, code: body.code, active: true, times_redeemed: 0, promotion: { type: 'coupon', coupon: body['promotion[coupon]'] } };
    promos.set(id, p);
    return Response.json(p);
  }
  const promoPath = path.match(/^promotion_codes\/(.+)$/);
  if (promoPath) {
    const p = promos.get(decodeURIComponent(promoPath[1]));
    if (method === 'GET' && lookupFails) return new Response('down', { status: 500 });
    if (!p) return new Response('no such promotion code', { status: 404 });
    if (method === 'POST') { if ('active' in body) p.active = body.active === 'true'; return Response.json(p); }
    return Response.json(p);
  }
  if (path.endsWith('/line_items')) {
    return Response.json({ data: [{ price: { id: LOTTERY_PRICE }, amount_total: spendPence }], has_more: false });
  }
  if (path === 'checkout/sessions') {
    return Response.json({
      data: [{ id: 'cs_test_1', payment_status: 'paid', amount_total: spendPence, customer_details: { email: EMAIL } }],
      has_more: false,
    });
  }
  return Response.json({ data: [], has_more: false });
};

const now = Math.floor(Date.now() / 1000);
const token = sign({ typ: 'session', email: EMAIL, name: 'B', picture: '', products: [], premium: false, iat: now, exp: now + 86400 });
const errors = [];
const realError = console.error;
console.error = (...a) => errors.push(a.join(' '));

async function credit(env) {
  env.RESTORE_KV.store.delete(`upgrade-credit:${EMAIL}`); // a cache miss: a day has passed, or the cache was cleared
  const res = await worker.fetch(new Request('https://api.mathswins.co.uk/auth/upgrade-credit', {
    headers: { Origin: 'https://mathswins.co.uk', Authorization: 'Bearer ' + token },
  }), env, {});
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.deepEqual(Object.keys(body).sort(), ['annualEffective', 'annualLink', 'annualPrice', 'couponError', 'isPremium', 'lifetimeEffective', 'lifetimeLink', 'lifetimePrice', 'ok', 'promoCode', 'state', 'totalSpend'].sort(), 'response shape unchanged');
  return body;
}
function reset() {
  spendPence = 199; lookupFails = false;
  coupons.length = 0; promos.clear(); calls.length = 0; errors.length = 0;
  return { HMAC_SECRET: SECRET, STRIPE_SECRET_KEY: 'sk_test', RESTORE_KV: makeKV() };
}
const record = (env) => JSON.parse(env.RESTORE_KV.store.get(`upgrade-promo:${EMAIL}`));
const switchOffs = () => calls.filter(([m, p, b]) => m === 'POST' && /^promotion_codes\//.test(p) && b.active === 'false');

// 1. The same credit on a second call reuses the code and creates no coupon.
{
  const env = reset();
  const first = await credit(env);
  assert.ok(first.promoCode, 'a code on the first call');
  assert.equal(coupons.length, 1);
  assert.deepEqual(record(env), { promoId: 'promo_1', code: first.promoCode, couponId: 'co_1', pence: 199 }, 'the record is written');
  assert.deepEqual(env.RESTORE_KV.options.get(`upgrade-promo:${EMAIL}`), { expirationTtl: 90 * 86400 }, 'the record expires after 90 days (Privacy Notice)');
  const second = await credit(env);
  assert.equal(second.promoCode, first.promoCode, 'same credit: the code is reused');
  assert.ok(second.lifetimeLink.endsWith('?prefilled_promo_code=' + encodeURIComponent(first.promoCode)));
  assert.equal(coupons.length, 1, 'same credit: no new coupon');
  assert.equal(promos.size, 1, 'same credit: no new promotion code');
  assert.equal(switchOffs().length, 0, 'same credit: nothing switched off');
}

// 2. A changed credit switches the old code off and creates a new one.
{
  const env = reset();
  const first = await credit(env);
  spendPence = 398;
  const second = await credit(env);
  assert.notEqual(second.promoCode, first.promoCode, 'changed credit: a new code');
  assert.equal(coupons.length, 2);
  assert.equal(coupons[1].amount_off, 398, 'the new coupon is for the new credit');
  assert.equal(promos.get('promo_1').active, false, 'the old code is switched off');
  assert.deepEqual(switchOffs().map(([, p]) => p), ['promotion_codes/promo_1']);
  assert.deepEqual(record(env), { promoId: 'promo_2', code: second.promoCode, couponId: 'co_2', pence: 398 }, 'the record is overwritten');
}

// 3. A redeemed code is not reused.
{
  const env = reset();
  const first = await credit(env);
  promos.get('promo_1').times_redeemed = 1;
  const second = await credit(env);
  assert.notEqual(second.promoCode, first.promoCode, 'redeemed: a new code');
  assert.equal(coupons.length, 2, 'redeemed: a new coupon');
  assert.equal(record(env).promoId, 'promo_2');
}

// 4. A Stripe error on the lookup still returns a code.
{
  const env = reset();
  const first = await credit(env);
  lookupFails = true;
  const second = await credit(env);
  assert.ok(second.promoCode, 'lookup error: a code is still returned');
  assert.equal(second.couponError, null);
  assert.notEqual(second.promoCode, first.promoCode, 'lookup error: a new code, as before');
  assert.equal(coupons.length, 2);
  assert.ok(errors.some((e) => /Upgrade promo lookup or switch-off failed/.test(e)), 'the error is logged');
}

// 5. Two codes made in the same millisecond are different (they were once made from the email and the time).
{
  const env = reset();
  const realNow = Date.now, frozen = realNow();
  Date.now = () => frozen;
  try {
    const first = await credit(env);
    lookupFails = true;
    const second = await credit(env);
    assert.notEqual(second.promoCode, first.promoCode, 'same millisecond: a different code');
    assert.match(first.promoCode, /^MW-[0-9A-F]{8}$/, 'the code keeps its form');
  } finally { Date.now = realNow; }
}

console.error = realError;
globalThis.fetch = realFetch;
console.log('test-upgrade-credit: same credit reuses the code; a changed credit switches the old one off; a redeemed code is not reused; a lookup error still returns a code; codes made in the same millisecond differ');
