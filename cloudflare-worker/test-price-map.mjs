// Unit test for the Worker's price-ID mapping. No network, no dependencies.
// Run from the repo root:  node cloudflare-worker/test-price-map.mjs
//
// 1. mapPrice() returns exactly the expected { key, value } for every Stripe
//    price ID, and null for an unknown ID.
// 2. Every amount below matches /assets/pricing.js (course tiers and Premium).
// 3. worker.js's copy of the two Premium Payment Links (LIFETIME_LINK,
//    ANNUAL_LINK) equals pricing.js's links.lifetime and links.annual.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');

// [priceId, key, value, premium, pricing.js slug, pricing.js tier or 'annual'/'lifetime'/null, amount]
const TABLE = [
  ['price_1TBD3x5tIQAZCUbikewx1OXg', 'mw_access_blackjack', 'basic', false, 'blackjack', 'basic', 6.99],
  ['price_1TBD3x5tIQAZCUbiFfvBqsRq', 'mw_access_blackjack', 'advanced', false, 'blackjack', 'advanced', 12.99],
  ['price_1TBD3x5tIQAZCUbi1U6bSsbS', 'mw_access_blackjack', 'master', false, 'blackjack', 'master', 17.99],
  ['price_1TBD545tIQAZCUbiPMBckdDP', 'mw_access_poker', 'basic', false, 'poker', 'basic', 6.99],
  ['price_1TBD6Y5tIQAZCUbiHcTv2aw6', 'mw_access_poker', 'advanced', false, 'poker', 'advanced', 12.99],
  ['price_1TBD695tIQAZCUbi2BCWjkM3', 'mw_access_poker', 'master', false, 'poker', 'master', 17.99],
  ['price_1TBDIR5tIQAZCUbiSMTEfkFM', 'mw_access_poker', 'pro', false, 'poker', 'pro', 24.99],
  ['price_1TBD7r5tIQAZCUbiX1fxwsrc', 'mw_access_sports-betting', 'basic', false, 'sports-betting', 'basic', 6.99],
  ['price_1TBD7r5tIQAZCUbiVM9iLG2c', 'mw_access_sports-betting', 'advanced', false, 'sports-betting', 'advanced', 12.99],
  ['price_1TBD7r5tIQAZCUbiL0OkahYM', 'mw_access_sports-betting', 'master', false, 'sports-betting', 'master', 17.99],
  ['price_1UnkJP5tIQAZCUbihlD6UT46', 'mw_access_horse-racing', 'basic', false, 'horse-racing', 'basic', 4.99],
  ['price_1UnkJP5tIQAZCUbie4nN7ZMP', 'mw_access_horse-racing', 'advanced', false, 'horse-racing', 'advanced', 8.99],
  ['price_1UnkJP5tIQAZCUbib61e1oSL', 'mw_access_horse-racing', 'master', false, 'horse-racing', 'master', 12.99],
  ['price_1TBD8N5tIQAZCUbi4EmFO8rn', 'mw_access_trading', 'basic', false, 'trading', 'basic', 6.99],
  ['price_1TBD9w5tIQAZCUbi7p73J7Lx', 'mw_access_trading', 'advanced', false, 'trading', 'advanced', 12.99],
  ['price_1TBcg35tIQAZCUbiM33j8rrH', 'mw_access_crypto-trading', 'basic', false, 'crypto-trading', 'basic', 9.99],
  ['price_1TBcga5tIQAZCUbiWMGchWKR', 'mw_access_crypto-trading', 'advanced', false, 'crypto-trading', 'advanced', 14.99],
  ['price_1TBcgm5tIQAZCUbir7FBORdn', 'mw_access_crypto-trading', 'master', false, 'crypto-trading', 'master', 24.99],
  ['price_1TBchH5tIQAZCUbivgTHQaPS', 'mw_access_options', 'basic', false, 'options', 'basic', 9.99],
  ['price_1TBchT5tIQAZCUbijLdKJzGY', 'mw_access_options', 'advanced', false, 'options', 'advanced', 17.99],
  ['price_1TBchd5tIQAZCUbiTnfoqMAP', 'mw_access_options', 'master', false, 'options', 'master', 29.99],
  ['price_1TBDAL5tIQAZCUbitkKQxpyv', 'mw_access_roulette', 'true', false, 'roulette', 'full', 3.99],
  ['price_1TBDDR5tIQAZCUbiSevmwTg9', 'mw_access_craps', 'true', false, 'craps', 'full', 3.99],
  ['price_1TBDEJ5tIQAZCUbiB24CcBjX', 'mw_access_slots', 'true', false, 'slots', 'full', 1.99],
  ['price_1TBDEf5tIQAZCUbihOyVJ8AP', 'mw_access_lottery', 'true', false, 'lottery', 'full', 1.99],
  ['price_1TBDHX5tIQAZCUbiLwFWc6uW', 'mw_access_baccarat', 'true', false, 'baccarat', 'full', 1.99],
  ['price_1TBLoK5tIQAZCUbi3dRdR2fh', 'mw_premium', 'true', true, null, 'lifetime', 149.99],
  ['price_1Up4NF5tIQAZCUbi7MyK0Hly', 'mw_premium', 'true', true, null, 'annual', 99.99], // one-off 12-month pass, from 21 Dec 2026
  ['price_1TBLnT5tIQAZCUbir1J9czLr', 'mw_premium', 'true', true, null, null, 99.99], // Annual subscription, no longer sold
  ['price_1TBLlx5tIQAZCUbiUlacboBR', 'mw_premium', 'true', true, null, null, 99.99], // legacy one-off, not on sale
  ['price_1TBDKf5tIQAZCUbi6tdVAmBk', 'mw_premium', 'true', true, null, null, 39.99], // legacy, not on sale
];

// --- Load PRICE_MAP + mapPrice from worker.js (the marked block only) ---
const worker = readFileSync(join(here, 'worker.js'), 'utf8');
const m = worker.match(/\/\/ PRICE-MAP-START[^\n]*\n([\s\S]*?)\/\/ PRICE-MAP-END/);
assert.ok(m, 'PRICE-MAP-START/END markers not found in worker.js');
const warnings = [];
const fakeConsole = { warn: (msg) => warnings.push(String(msg)) };
const { PRICE_MAP, mapPrice } = new Function('console', `${m[1]}\nreturn { PRICE_MAP, mapPrice };`)(fakeConsole);

// --- 1. mapping ---
assert.equal(TABLE.length, 31);
assert.equal(Object.keys(PRICE_MAP).length, 31, 'PRICE_MAP must hold exactly the 31 contracted IDs');
for (const [id, key, value, premium] of TABLE) {
  const expected = premium ? { key, value, premium: true } : { key, value };
  assert.deepEqual(mapPrice({ price: { id } }), expected, id);
}
assert.equal(warnings.length, 0, 'known IDs must not warn');

assert.equal(mapPrice({ price: { id: 'price_UNKNOWN123' } }), null);
assert.equal(warnings.length, 1);
assert.match(warnings[0], /price_UNKNOWN123/);
assert.equal(mapPrice({ price: { id: 'toString' } }), null, 'prototype keys are not prices');
assert.equal(mapPrice({ description: 'Lottery Maths' }), null, 'a name alone never maps');
assert.equal(mapPrice({}), null);
assert.equal(mapPrice(null), null);

// A returned object is a copy: mutating it can't change the map.
mapPrice({ price: { id: TABLE[0][0] } }).value = 'pro';
assert.equal(mapPrice({ price: { id: TABLE[0][0] } }).value, 'basic');

// --- 2. amounts vs /assets/pricing.js ---
const stubDoc = { readyState: 'complete', querySelectorAll: () => [], addEventListener() {} };
const sandbox = { window: {}, document: stubDoc };
vm.runInNewContext(readFileSync(join(root, 'assets', 'pricing.js'), 'utf8'), sandbox);
const P = sandbox.window.MW_PRICES;
assert.ok(P, 'pricing.js did not set window.MW_PRICES');

let compared = 0;
for (const [id, , , , slug, tier, amount] of TABLE) {
  if (tier === null) continue;
  const live = slug ? P.course(slug).tiers[tier] : P[tier];
  assert.equal(live, amount, `${id}: pricing.js has ${live}, table has ${amount}`);
  compared++;
}
// Every course tier on sale in pricing.js has a price ID.
for (const c of P.courses) {
  for (const tier of Object.keys(c.tiers)) {
    assert.ok(TABLE.some((r) => r[4] === c.slug && r[5] === tier), `no price ID for ${c.slug}.${tier}`);
  }
}

// --- 3. the Worker's Premium links vs /assets/pricing.js ---
for (const [name, key] of [['LIFETIME_LINK', 'lifetime'], ['ANNUAL_LINK', 'annual']]) {
  const lm = new RegExp('^const ' + name + " = '([^']*)';", 'm').exec(worker);
  assert.ok(lm, `${name} not found in worker.js`);
  assert.ok(P.links && P.links[key], `pricing.js has no links.${key}`);
  assert.equal(lm[1], P.links[key], `worker.js ${name} differs from pricing.js links.${key}`);
}

console.log(`OK: ${TABLE.length} price IDs map as contracted; unknown ID returns null with a warning; ${compared} amounts match pricing.js; the Worker's two Premium links match pricing.js.`);
