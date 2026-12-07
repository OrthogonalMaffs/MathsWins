// Unit test for auth/mw-auth.js failure handling. No network, no browser.
// Run from the repo root:  node cloudflare-worker/test-mw-auth.mjs
//
// Loads the real mw-auth.js into a small fake DOM and checks that only an
// HTTP 401 signs the user out: a 503, a 500 or a network error keeps the
// session and the purchase flags. After a checkout return, a transient
// failure shows the "Reload in a minute" notice instead.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const here = dirname(fileURLToPath(import.meta.url));
const SRC = readFileSync(join(here, '..', 'auth', 'mw-auth.js'), 'utf8');

function fakeElement(tag, registry) {
  const el = {
    tagName: tag, id: '', innerHTML: '', textContent: '', style: {}, dataset: {},
    children: [], parentNode: null,
    setAttribute(k, v) { this[k] = v; },
    addEventListener() {},
    querySelector() { return null; },
    querySelectorAll() { return []; },
    appendChild(c) { c.parentNode = this; this.children.push(c); registry.push(c); return c; },
    insertBefore(c, ref) {
      c.parentNode = this;
      const i = this.children.indexOf(ref);
      this.children.splice(i < 0 ? 0 : i, 0, c);
      registry.push(c);
      return c;
    },
  };
  el.classList = { add() {}, remove() {}, contains() { return false; } };
  return el;
}

function fakeLocalStorage(initial) {
  const m = new Map(Object.entries(initial));
  return {
    map: m,
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k),
    key: (i) => [...m.keys()][i] ?? null,
    get length() { return m.size; },
  };
}

// responder(path) → { status, body } or throws (network error).
async function runMwAuth({ search = '', responder }) {
  const registry = [];
  const body = fakeElement('body', registry);
  const head = fakeElement('head', registry);
  const parent = fakeElement('main', registry);
  const buy = fakeElement('div', registry);
  buy.id = 'mw-buy-section';
  parent.appendChild(buy);

  const document = {
    readyState: 'complete',
    currentScript: null,
    body, head,
    createElement: (tag) => fakeElement(tag, []),
    getElementById: (id) => registry.find((e) => e.id === id) || null,
    querySelectorAll: () => [],
    addEventListener() {},
  };
  const localStorage = fakeLocalStorage({
    mw_session: 'tok',
    mw_user: JSON.stringify({ email: 'buyer@x.com', name: 'B' }),
    mw_access_lottery: 'true',
  });
  const calls = [];
  let reloads = 0;
  const warnings = [];
  const fetch = async (url, opts) => {
    const path = String(url).replace(/^https?:\/\/[^/]+/, '');
    calls.push(path);
    const r = responder(path, opts);
    return new Response(JSON.stringify(r.body ?? {}), { status: r.status });
  };
  const sandbox = {
    document, localStorage, fetch, Response, URLSearchParams, JSON, Promise, Error, Array, String,
    setTimeout, clearTimeout,
    console: { log() {}, error() {}, warn: (...a) => warnings.push(a.map(String).join(' ')) },
    location: { search, pathname: '/academy/lottery/', hash: '', reload: () => { reloads++; } },
    history: { replaceState() {} },
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(SRC, sandbox);
  for (let i = 0; i < 10; i++) await new Promise((r) => setTimeout(r, 0));

  const notice = registry.find((e) => e.id === 'mw-payment-notice');
  return {
    signedIn: sandbox.mwAuth.isSignedIn(),
    session: localStorage.getItem('mw_session'),
    user: localStorage.getItem('mw_user'),
    lottery: localStorage.getItem('mw_access_lottery'),
    storage: localStorage.map,
    notice: notice ? notice.textContent : null,
    reloads, calls, warnings,
  };
}

const RETRY = "Couldn't confirm your purchase just now. Reload in a minute.";
const SIGN_IN = 'Payment received. Sign in with the Google account for the email you paid with to unlock your course.';
const sessionOk = (extra = {}) => ({
  status: 200,
  body: { ok: true, user: { email: 'buyer@x.com', name: 'B', picture: '' }, products: [{ key: 'mw_access_poker', value: 'pro' }], premium: false, ...extra },
});

// 1. Page load, /auth/session transient failures: stay signed in, flags kept.
for (const [label, responder] of [
  ['503', () => ({ status: 503, body: { ok: false, error: 'Purchase lookup temporarily unavailable', retryable: true } })],
  ['500', () => ({ status: 500, body: {} })],
  ['network error', () => { throw new TypeError('Failed to fetch'); }],
]) {
  const r = await runMwAuth({ responder });
  assert.deepEqual(r.calls, ['/auth/session'], label);
  assert.equal(r.session, 'tok', `${label}: session kept`);
  assert.ok(r.user, `${label}: cached user kept`);
  assert.equal(r.signedIn, true, `${label}: still signed in`);
  assert.equal(r.lottery, 'true', `${label}: purchase flag kept`);
  assert.ok(r.warnings.some((w) => w.includes('keeping the session')), `${label}: warning logged`);
}

// 2. Page load, /auth/session 401: signed out (purchase flags untouched, as before).
{
  const r = await runMwAuth({ responder: () => ({ status: 401, body: { ok: false, error: 'Invalid or expired session.' } }) });
  assert.equal(r.session, null, '401: session cleared');
  assert.equal(r.user, null, '401: cached user cleared');
  assert.equal(r.signedIn, false, '401: signed out');
}

// 3. Page load, stale 200 (Worker fell back to token products): signed in,
//    purchase flags left exactly as they were (a stale list is not verified).
{
  const r = await runMwAuth({ responder: () => sessionOk({ stale: true }) });
  assert.equal(r.signedIn, true);
  assert.equal(r.lottery, 'true');
  assert.equal(r.storage.has('mw_access_poker'), false);
  assert.ok(r.warnings.some((w) => w.includes('last-known purchases')));
}

// 4. Checkout return, refresh 503: stay signed in, retry notice, no reload.
{
  const r = await runMwAuth({
    search: '?session_id=cs_test_1',
    responder: (path) => (path === '/auth/refresh-purchases'
      ? { status: 503, body: { ok: false, retryable: true } }
      : sessionOk()),
  });
  assert.ok(r.calls.includes('/auth/refresh-purchases'));
  assert.equal(r.session, 'tok');
  assert.equal(r.signedIn, true);
  assert.equal(r.notice, RETRY);
  assert.equal(r.reloads, 0);
}

// 5. Checkout return, refresh network error: same as 503.
{
  const r = await runMwAuth({
    search: '?session_id=cs_test_2',
    responder: (path) => {
      if (path === '/auth/refresh-purchases') throw new TypeError('Failed to fetch');
      return sessionOk();
    },
  });
  assert.equal(r.session, 'tok');
  assert.equal(r.notice, RETRY);
}

// 6. Checkout return, refresh 401: signed out, sign-in notice.
{
  const r = await runMwAuth({
    search: '?session_id=cs_test_3',
    responder: (path) => (path === '/auth/refresh-purchases'
      ? { status: 401, body: { ok: false } }
      : sessionOk()),
  });
  assert.equal(r.session, null);
  assert.equal(r.notice, SIGN_IN);
  assert.equal(r.reloads, 0);
}

// 7. Checkout return, refresh OK: reload to show the unlocked course.
{
  const r = await runMwAuth({
    search: '?session_id=cs_test_4',
    responder: (path) => (path === '/auth/refresh-purchases'
      ? { status: 200, body: { ok: true, session: 'tok2', products: [{ key: 'mw_access_lottery', value: 'true' }], premium: false } }
      : sessionOk()),
  });
  assert.equal(r.reloads, 1);
  assert.equal(r.notice, null);
  assert.equal(r.session, 'tok2');
}

console.log('OK: mw-auth signs out only on 401; 503/500/network keep the session and flags; checkout-return retry notice.');
