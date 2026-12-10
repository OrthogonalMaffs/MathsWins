// Tests for typed tokens and the magic-link sign-in. No network, no browser.
// Run from the repo root:  node cloudflare-worker/test-typed-tokens.mjs
//
// Part 1 loads the real worker.js (Stripe stubbed at fetch) and checks that
// each endpoint accepts only its own token type, that untyped tokens are
// accepted at session endpoints only (transition window), and that /verify
// returns a session usable at /auth/session, single-use as before.
// Part 2 loads the real restore/index.html script and the real mw-auth.js in
// a fake DOM and checks the page signs in through mw-auth and never writes
// purchase flags itself.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { createHmac } from 'node:crypto';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const workerSrc = readFileSync(join(here, 'worker.js'), 'utf8');
const worker = (await import('data:text/javascript,' + encodeURIComponent(workerSrc))).default;

// --- Part 1: Worker ----------------------------------------------------------
const SECRET = 'test-hmac-secret';
const EMAIL = 'buyer@example.com';
const LOTTERY_PRICE = 'price_1TBDEf5tIQAZCUbihOyVJ8AP';

// Same format as the Worker's signToken: base64url(JSON).hex(HMAC-SHA256(JSON)).
function sign(payload, secret = SECRET) {
  const json = JSON.stringify(payload);
  const b64 = Buffer.from(json, 'binary').toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `${b64}.${createHmac('sha256', secret).update(json).digest('hex')}`;
}
function decode(token) {
  const b64 = token.slice(0, token.lastIndexOf('.')).replace(/-/g, '+').replace(/_/g, '/');
  return JSON.parse(Buffer.from(b64, 'base64').toString('binary'));
}

function makeKV() {
  const store = new Map();
  return {
    store,
    async get(k) { return store.has(k) ? store.get(k) : null; },
    async put(k, v) { store.set(k, v); },
    async delete(k) { store.delete(k); },
  };
}

let stripeDown = false;
let stripeCalls = 0;
// Google's tokeninfo answer for the next /auth/google call (null = not expected).
let googleUser = null;
const realFetch = globalThis.fetch;
globalThis.fetch = async (url) => {
  const u = String(url);
  if (u.startsWith('https://oauth2.googleapis.com/tokeninfo') && googleUser) return Response.json(googleUser);
  if (!u.startsWith('https://api.stripe.com/')) throw new Error('unexpected fetch: ' + u);
  stripeCalls++;
  if (stripeDown) return new Response('down', { status: 500 });
  if (u.includes('/line_items')) {
    return Response.json({ data: [{ price: { id: LOTTERY_PRICE }, amount_total: 199 }], has_more: false });
  }
  if (u.includes('/checkout/sessions')) {
    return Response.json({
      data: [{ id: 'cs_test_1', payment_status: 'paid', amount_total: 199, customer_details: { email: EMAIL } }],
      has_more: false,
    });
  }
  return Response.json({ data: [], has_more: false });
};

const env = () => ({ HMAC_SECRET: SECRET, STRIPE_SECRET_KEY: 'sk_test', RESTORE_KV: makeKV() });
const now = Math.floor(Date.now() / 1000);
const call = async (e, path, { method = 'GET', token, json } = {}) => {
  const headers = { Origin: 'https://mathswins.co.uk' };
  if (token) headers.Authorization = 'Bearer ' + token;
  const res = await worker.fetch(new Request('https://api.mathswins.co.uk' + path, { method, headers, body: method === 'POST' ? JSON.stringify(json || {}) : undefined }), e, {});
  let body = null;
  try { body = await res.json(); } catch { /* no body */ }
  return { status: res.status, body };
};

const magic = (extra = {}) => sign({ typ: 'magic', email: EMAIL, products: [], premium: false, iat: now, exp: now + 3600, ...extra });
const session = (extra = {}) => sign({ typ: 'session', email: EMAIL, name: 'B', picture: '', products: [], premium: false, iat: now, exp: now + 86400, ...extra });
const untyped = () => sign({ email: EMAIL, name: 'B', picture: '', products: [], premium: false, iat: now, exp: now + 86400 });
const SESSION_ENDPOINTS = [
  ['/auth/session', 'GET'],
  ['/auth/refresh-purchases', 'POST'],
  ['/auth/upgrade-credit', 'GET'],
];

// 1. A magic-link token is rejected at every session endpoint.
for (const [path, method] of SESSION_ENDPOINTS) {
  const r = await call(env(), path, { method, token: magic() });
  assert.equal(r.status, 401, `magic token at ${path}`);
}

// 2. A session token and an untyped token are rejected at /verify, and do not
//    get marked as used.
for (const [label, tok] of [['session', session()], ['untyped', untyped()]]) {
  const e = env();
  const r = await call(e, '/verify?token=' + encodeURIComponent(tok));
  assert.equal(r.status, 401, `${label} token at /verify`);
  assert.equal([...e.RESTORE_KV.store.keys()].filter((k) => k.startsWith('used:')).length, 0, `${label}: nothing consumed`);
}

// 3. Typed session tokens and (transition) untyped tokens work at session endpoints.
for (const [label, tok] of [['session', session()], ['untyped', untyped()]]) {
  for (const [path, method] of SESSION_ENDPOINTS) {
    const r = await call(env(), path, { method, token: tok });
    assert.equal(r.status, 200, `${label} token at ${path}`);
    assert.equal(r.body.ok, true);
  }
}

// 4. An unknown typ, a bad signature and an expired token are rejected everywhere.
for (const tok of [session({ typ: 'other' }), sign({ typ: 'session', email: EMAIL, exp: now + 60 }, 'wrong-secret'), session({ exp: now - 10 })]) {
  assert.equal((await call(env(), '/auth/session', { token: tok })).status, 401);
}
assert.equal((await call(env(), '/verify?token=' + encodeURIComponent(magic({ exp: now - 10 })))).status, 401);

// 5. /verify returns the /auth/google response shape with a typed 30-day
//    session that /auth/session accepts; the link is single-use.
{
  const e = env();
  const link = magic();
  const r = await call(e, '/verify?token=' + encodeURIComponent(link));
  assert.equal(r.status, 200);
  assert.deepEqual(Object.keys(r.body).sort(), ['ok', 'premium', 'products', 'session', 'user']);
  assert.deepEqual(r.body.user, { email: EMAIL, name: '', picture: '' });
  assert.deepEqual(r.body.products, [{ key: 'mw_access_lottery', value: 'true' }]);
  assert.equal(r.body.premium, false);
  const claims = decode(r.body.session);
  assert.equal(claims.typ, 'session');
  assert.equal(claims.email, EMAIL);
  assert.equal(claims.exp - claims.iat, 30 * 24 * 3600);

  const s = await call(e, '/auth/session', { token: r.body.session });
  assert.equal(s.status, 200);
  assert.equal(s.body.user.email, EMAIL);
  assert.deepEqual(s.body.products, [{ key: 'mw_access_lottery', value: 'true' }]);

  assert.equal((await call(e, '/verify?token=' + encodeURIComponent(r.body.session))).status, 401, 'issued session is not a magic link');
  assert.equal((await call(e, '/verify?token=' + encodeURIComponent(link))).status, 410, 'link is single-use');
}

// 6. /verify with Stripe down: 503 retryable, as /auth/google.
{
  stripeDown = true;
  const r = await call(env(), '/verify?token=' + encodeURIComponent(magic()));
  stripeDown = false;
  assert.equal(r.status, 503);
  assert.equal(r.body.retryable, true);
}

// 7. A refreshed session is typed too.
{
  const r = await call(env(), '/auth/refresh-purchases', { method: 'POST', token: untyped() });
  assert.equal(decode(r.body.session).typ, 'session');
}

// 7b. Google sign-in and /verify read purchases from the cache when an entry
//     exists (no Stripe call); refresh bypasses the cache.
{
  const CACHED = [{ key: 'mw_access_slots', value: 'true' }];
  const FRESH = [{ key: 'mw_access_lottery', value: 'true' }];
  const cachedEnv = () => {
    const e = env();
    e.GOOGLE_CLIENT_ID = 'client-id';
    e.RESTORE_KV.store.set(`purchases:${EMAIL}`, JSON.stringify(CACHED));
    return e;
  };

  googleUser = { aud: 'client-id', iss: 'https://accounts.google.com', email: EMAIL, email_verified: 'true', name: 'B', picture: '', exp: String(now + 600) };
  stripeCalls = 0;
  const g = await call(cachedEnv(), '/auth/google', { method: 'POST', json: { credential: 'google-id-token' } });
  googleUser = null;
  assert.equal(g.status, 200);
  assert.deepEqual(g.body.products, CACHED, 'Google sign-in uses the cached purchases');
  assert.equal(stripeCalls, 0, 'Google sign-in made no Stripe call');
  assert.equal(decode(g.body.session).typ, 'session');

  stripeCalls = 0;
  const v = await call(cachedEnv(), '/verify?token=' + encodeURIComponent(magic()));
  assert.equal(v.status, 200);
  assert.deepEqual(v.body.products, CACHED, '/verify uses the cached purchases');
  assert.equal(stripeCalls, 0, '/verify made no Stripe call');

  stripeCalls = 0;
  const e = cachedEnv();
  const r = await call(e, '/auth/refresh-purchases', { method: 'POST', token: session() });
  assert.equal(r.status, 200);
  assert.deepEqual(r.body.products, FRESH, 'refresh bypasses the cache');
  assert.ok(stripeCalls > 0, 'refresh called Stripe');
  assert.equal(e.RESTORE_KV.store.get(`purchases:${EMAIL}`), JSON.stringify(FRESH), 'refresh re-cached the fresh list');
}

// 8. Every verifyToken call names its expected type.
assert.ok(!/verifyToken\([^,)]*,[^,)]*\)/.test(workerSrc.replace(/async function verifyToken[^\n]*/, '')), 'verifyToken called without expectedType');

globalThis.fetch = realFetch;

// --- Part 2: restore page + mw-auth ------------------------------------------
const AUTH_SRC = readFileSync(join(root, 'auth', 'mw-auth.js'), 'utf8');
const RESTORE_HTML = readFileSync(join(root, 'restore', 'index.html'), 'utf8');
const RESTORE_SRC = RESTORE_HTML.match(/<script>\s*(\(function\(\)\{\s*const params[\s\S]*?)<\/script>/)[1];

assert.ok(!/setItem\(\s*['"`]mw_(access|premium)/.test(RESTORE_HTML), 'restore page writes a purchase flag');
assert.ok(!/setItem\(\s*p\.key/.test(RESTORE_HTML), 'restore page writes product keys');
assert.ok(RESTORE_SRC.includes('mwAuth.setSessionFromResponse('), 'restore page uses the shared session setter');

async function runRestore(verifyResponse) {
  const byId = new Map();
  const el = (id) => {
    const e = {
      id, innerHTML: '', textContent: '', style: {}, dataset: {}, children: [], value: '', firstChild: null,
      setAttribute() {}, addEventListener() {}, focus() {},
      querySelector(sel) { return sel === '.mw-auth-inner' ? (this._inner ||= el('')) : null; },
      querySelectorAll() { return []; },
      appendChild(c) { if (c.id) byId.set(c.id, c); return c; },
      insertBefore(c) { if (c.id) byId.set(c.id, c); return c; },
      classList: { add() {}, remove() {} },
    };
    Object.defineProperty(e, 'textContent', {
      get() { return this._t || ''; },
      set(v) { this._t = String(v); this.innerHTML = this._t.replace(/&/g, '&amp;').replace(/</g, '&lt;'); },
    });
    if (id) byId.set(id, e);
    return e;
  };
  ['request-view', 'verify-view', 'restore-form', 'submit-btn', 'request-result', 'email-input'].forEach(el);
  const m = new Map();
  const writes = [];
  const localStorage = {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { writes.push(k); m.set(k, String(v)); },
    removeItem: (k) => m.delete(k),
    key: (i) => [...m.keys()][i] ?? null,
    get length() { return m.size; },
  };
  const document = {
    readyState: 'complete', currentScript: null, body: el(''), head: el(''),
    createElement: () => el(''),
    getElementById: (id) => {
      const e = byId.get(id);
      if (e || id !== 'mw-signout-btn' && id !== 'new-request-btn') return e || null;
      return el(id);
    },
    querySelectorAll: () => [],
    addEventListener() {},
  };
  const sandbox = {
    document, localStorage, Response, URLSearchParams, JSON, Promise, Error, Array, String, encodeURIComponent,
    setTimeout, clearTimeout,
    console: { log() {}, error() {}, warn() {} },
    location: { search: '?token=abc', pathname: '/restore/', hash: '', reload() {} },
    history: { replaceState() {} },
    fetch: async (url) => {
      assert.ok(String(url).includes('/verify?token=abc'), 'unexpected call ' + url);
      return new Response(JSON.stringify(verifyResponse.body), { status: verifyResponse.status });
    },
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(AUTH_SRC, sandbox);
  const writesBeforePage = writes.length;
  // Any write the page script makes itself (not through mw-auth) shows up
  // here: mw-auth's setter is wrapped to mark its own writes.
  const inner = sandbox.mwAuth.setSessionFromResponse;
  let viaAuth = 0;
  sandbox.mwAuth.setSessionFromResponse = (d) => { const before = writes.length; inner(d); viaAuth += writes.length - before; };
  vm.runInContext(RESTORE_SRC, sandbox);
  for (let i = 0; i < 10; i++) await new Promise((r) => setTimeout(r, 0));
  return {
    storage: m, view: byId.get('verify-view').innerHTML, bar: document.body, byId,
    signedIn: sandbox.mwAuth.isSignedIn(), user: sandbox.mwAuth.getUser(),
    pageWrites: writes.length - writesBeforePage - viaAuth,
    barHtml: [...byId.values()].map((e) => (e._inner ? e._inner.innerHTML : '')).join(''),
  };
}

// 9. Success: session stored by mw-auth, flags set by mw-auth, page writes nothing.
{
  const r = await runRestore({
    status: 200,
    body: {
      ok: true, session: 'sess-token',
      user: { email: EMAIL, name: '', picture: '' },
      products: [{ key: 'mw_access_lottery', value: 'true' }, { key: 'mw_access_poker', value: 'basic' }],
      premium: false,
    },
  });
  assert.equal(r.storage.get('mw_session'), 'sess-token');
  assert.equal(r.signedIn, true);
  assert.equal(r.user.email, EMAIL);
  assert.equal(r.storage.get('mw_access_lottery'), 'true');
  assert.equal(r.storage.get('mw_access_poker'), 'basic');
  assert.equal(r.pageWrites, 0, 'restore page wrote to localStorage itself');
  assert.ok(r.view.includes('Access restored'));
  assert.ok(r.view.includes('href="/academy/lottery/"'));
  assert.ok(r.view.includes('Poker (Basic)'));
  // Empty name and picture: the bar shows the email and the account link. The
  // Four Signs bar has no avatar, so there is never an <img> to break.
  assert.ok(r.barHtml.includes(EMAIL), 'auth bar shows the email');
  assert.ok(r.barHtml.includes('href="/account/"'), 'auth bar links to the account page');
  assert.ok(!r.barHtml.includes('<img'), 'no avatar image');
}

// 10. Used or expired link: not signed in, nothing stored.
{
  const r = await runRestore({ status: 410, body: { ok: false } });
  assert.equal(r.signedIn, false);
  assert.equal(r.storage.size, 0);
  assert.ok(r.view.includes('expired or has already been used'));
}

// 11. Stripe unavailable (503): not signed in, asks for a new link.
{
  const r = await runRestore({ status: 503, body: { ok: false, retryable: true } });
  assert.equal(r.signedIn, false);
  assert.equal(r.storage.size, 0);
  assert.ok(r.view.includes('request a new link in a minute'));
}

console.log('test-typed-tokens: all passed');
