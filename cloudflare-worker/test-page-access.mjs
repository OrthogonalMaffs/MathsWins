// Tests that no page decides access by itself. No network, no browser.
// Run from the repo root:  node cloudflare-worker/test-page-access.mjs
//
// - mwAuth.getTier(slug): 'premium', a tier name, 'full', or null, under the
//   same signed-in and valid-value rules as canOpen.
// - The Academy hub's real inline script: "Premium — Active" only for a
//   signed-in Premium user, never from a stored flag alone.
// - The account page's real inline script: labels match the stored tier and
//   nothing shows as owned when signed out.
// - Site-wide: only auth/mw-auth.js reads mw_access_* / mw_premium from localStorage.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative } from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const read = (...p) => readFileSync(join(root, ...p), 'utf8');
const PRICING_SRC = read('assets', 'pricing.js');
const AUTH_SRC = read('auth', 'mw-auth.js');
const inlineScript = (html, marker) => {
  const m = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((x) => x[1]).filter((x) => x.includes(marker));
  assert.equal(m.length, 1, `one inline script containing ${marker}`);
  return m[0];
};
const HUB_SRC = inlineScript(read('academy', 'index.html'), 'mw-premium-section');
const ACCOUNT_SRC = inlineScript(read('account', 'index.html'), 'account-content');

function element(id = '') {
  const el = {
    id, className: '', style: {}, dataset: {}, children: [], parentNode: null, _html: '',
    setAttribute() {}, addEventListener() {},
    querySelector() { return null; },
    querySelectorAll() { return []; },
    appendChild(c) { c.parentNode = this; this.children.push(c); return c; },
    insertBefore(c) { c.parentNode = this; this.children.unshift(c); return c; },
  };
  Object.defineProperty(el, 'innerHTML', { get() { return this._html; }, set(v) { this._html = String(v); } });
  Object.defineProperty(el, 'textContent', {
    get() { return this._text || ''; },
    set(v) { this._text = String(v); this._html = this._text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); },
  });
  return el;
}

// Loads pricing.js + mw-auth.js + one page's inline script into a fake page.
async function page({ path, pageSrc, ids, storage, responder }) {
  const byId = new Map();
  const container = element();
  const find = (id) => byId.get(id) || container.children.find((c) => c.id === id) || null;
  for (const id of ids) { const e = element(id); e.className = 'all-access'; e.parentNode = container; byId.set(id, e); }
  const body = element(); const head = element();
  const document = {
    readyState: 'complete', currentScript: null, body, head,
    createElement: () => element(),
    getElementById: (id) => find(id) || [...body.children, ...head.children].find((c) => c.id === id) || null,
    querySelectorAll: () => [],
    addEventListener() {},
  };
  const m = new Map(Object.entries(storage));
  const reads = [];
  const localStorage = {
    getItem: (k) => { reads.push(k); return m.has(k) ? m.get(k) : null; },
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k),
    key: (i) => [...m.keys()][i] ?? null,
    get length() { return m.size; },
  };
  const sandbox = {
    document, localStorage, Response, URLSearchParams, JSON, Promise, Error, Array, String, Object, Math, Number, parseInt,
    setTimeout, clearTimeout, setInterval: () => 0, clearInterval() {},
    console: { log() {}, error() {}, warn() {} },
    location: { search: '', pathname: path, hash: '', reload() {} },
    history: { replaceState() {} },
    fetch: async (url) => {
      const r = responder(String(url).replace(/^https?:\/\/[^/]+/, ''));
      return new Response(JSON.stringify(r.body ?? {}), { status: r.status });
    },
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(PRICING_SRC, sandbox);
  vm.runInContext(AUTH_SRC, sandbox);
  const readsBeforePage = reads.length;
  // Reads made while mwAuth's own functions run are mw-auth's, not the page's.
  let inAuth = 0; const pageReads = [];
  for (const k of Object.keys(sandbox.mwAuth)) {
    const fn = sandbox.mwAuth[k];
    sandbox.mwAuth[k] = (...a) => { inAuth++; try { return fn(...a); } finally { inAuth--; } };
  }
  localStorage.getItem = (k) => { if (!inAuth) pageReads.push(k); return m.has(k) ? m.get(k) : null; };
  vm.runInContext(pageSrc, sandbox);
  for (let i = 0; i < 10; i++) await new Promise((r) => setTimeout(r, 0));
  return { sandbox, mwAuth: sandbox.mwAuth, storage: m, find, pageReads, readsBeforePage };
}

const SIGNED_IN = { mw_session: 'tok', mw_user: JSON.stringify({ email: 'buyer@x.com', name: '' }) };
const DOWN = () => ({ status: 503, body: { ok: false, retryable: true } });
const UNAUTHORISED = () => ({ status: 401, body: { ok: false } });
const purchaseReads = (r) => r.pageReads.filter((k) => k === 'mw_premium' || k.startsWith('mw_access_'));

// --- 1. getTier ----------------------------------------------------------------
{
  const tierOf = async (storage, slug) => (await page({ path: '/academy/', pageSrc: '', ids: [], storage, responder: DOWN })).mwAuth.getTier(slug);
  assert.equal(await tierOf({ ...SIGNED_IN, mw_access_poker: 'advanced' }, 'poker'), 'advanced');
  assert.equal(await tierOf({ ...SIGNED_IN, mw_access_poker: 'pro' }, 'poker'), 'pro');
  assert.equal(await tierOf({ ...SIGNED_IN, mw_access_lottery: 'true' }, 'lottery'), 'full');
  assert.equal(await tierOf({ ...SIGNED_IN, mw_premium: 'true' }, 'poker'), 'premium');
  assert.equal(await tierOf({ ...SIGNED_IN, mw_premium: 'true', mw_access_poker: 'basic' }, 'poker'), 'premium');
  assert.equal(await tierOf({ ...SIGNED_IN, mw_access_poker: 'advanced' }, 'blackjack'), null);
  for (const bad of [{ mw_access_poker: 'granted' }, { mw_access_poker: 'true' }, { mw_access_all: 'true' }, { mw_premium: 'granted' }, {}]) {
    assert.equal(await tierOf({ ...SIGNED_IN, ...bad }, 'poker'), null, JSON.stringify(bad));
  }
  assert.equal(await tierOf({ ...SIGNED_IN, mw_access_lottery: 'basic' }, 'lottery'), null);
  // Signed out: nothing, whatever is stored.
  for (const flags of [{ mw_premium: 'true' }, { mw_access_poker: 'pro' }, { mw_access_lottery: 'true' }, { mw_access_all: 'true' }]) {
    for (const slug of ['poker', 'lottery']) assert.equal(await tierOf(flags, slug), null, `signed out ${JSON.stringify(flags)}`);
  }
}

// --- 2. Academy hub: the "Premium — Active" banner ------------------------------
async function hub(storage, responder = DOWN) {
  const r = await page({ path: '/academy/', pageSrc: HUB_SRC, ids: ['mw-premium-section'], storage, responder });
  const banner = r.find('mw-premium-active');
  const offer = r.find('mw-premium-section');
  return { ...r, bannerShown: !!banner && banner.style.display !== 'none', offerHidden: offer.style.display === 'none', banner, offer };
}
{
  // Signed out with a leftover flag: no banner, the offer stays.
  for (const flags of [{ mw_premium: 'true' }, { mw_access_all: 'true' }, { mw_premium: 'true', mw_access_all: 'true' }]) {
    const r = await hub(flags);
    assert.equal(r.bannerShown, false, `signed out ${JSON.stringify(flags)}: no banner`);
    assert.equal(r.offerHidden, false);
    assert.deepEqual(purchaseReads(r), [], 'hub reads no purchase flag itself');
  }
  // Signed in with Premium: banner shown in place of the offer.
  const p = await hub({ ...SIGNED_IN, mw_premium: 'true' });
  assert.equal(p.bannerShown, true);
  assert.equal(p.offerHidden, true);
  assert.ok(p.banner.innerHTML.includes('Premium is active'));
  assert.equal(p.banner.className, p.offer.className, 'the banner takes the class of the offer it replaces');
  assert.deepEqual(purchaseReads(p), []);
  // Signed in without Premium (a course, a stale all-access flag): no banner.
  for (const flags of [{}, { mw_access_poker: 'pro' }, { mw_access_all: 'true' }, { mw_premium: 'granted' }]) {
    const r = await hub({ ...SIGNED_IN, ...flags });
    assert.equal(r.bannerShown, false, `signed in ${JSON.stringify(flags)}: no banner`);
    assert.equal(r.offerHidden, false);
  }
  // Auth change: the Worker confirms Premium after load -> banner appears.
  const confirmed = await hub({ ...SIGNED_IN }, () => ({
    status: 200, body: { ok: true, user: { email: 'buyer@x.com', name: '', picture: '' }, products: [{ key: 'mw_premium', value: 'true' }], premium: true },
  }));
  assert.equal(confirmed.bannerShown, true);
  // Auth change: the session is rejected (401) -> banner goes, offer returns.
  const ended = await hub({ ...SIGNED_IN, mw_premium: 'true' }, UNAUTHORISED);
  assert.equal(ended.mwAuth.isSignedIn(), false);
  assert.equal(ended.bannerShown, false);
  assert.equal(ended.offerHidden, false);
}

// --- 3. Account page: tier labels -------------------------------------------------
async function account(storage, responder = DOWN) {
  const r = await page({ path: '/account/', pageSrc: ACCOUNT_SRC, ids: ['account-content'], storage, responder });
  const html = r.find('account-content').innerHTML;
  // One tile per course: its first line is the tier and what it opens for a course
  // the visitor owns, or "Module 1 free" (with the price as the description) for one they do not.
  const rows = Object.fromEntries([...html.matchAll(/<a class="fs-tile" href="\/academy\/([a-z-]+)\/"><span class="fs-tile-meta">([^<]*)<\/span><span class="fs-tile-title">([^<]*)<\/span><span class="fs-tile-desc">([^<]*)<\/span>/g)]
    .map((x) => { const owned = x[2] !== 'Module 1 free'; return [x[1], { name: x[3], tier: owned ? x[2].split(':')[0] : `${x[2]} · ${x[4]}`, owned }]; }));
  return { ...r, html, rows };
}
{
  // Signed out, with every kind of stored flag: sign-in prompt, no course rows at all.
  const out = await account({ mw_premium: 'true', mw_access_all: 'true', mw_access_poker: 'pro', mw_access_lottery: 'true' });
  assert.ok(out.html.includes('Sign in to see your account'));
  assert.deepEqual(out.rows, {});
  assert.ok(!/Owned|What you own|Premium|Full access|Modules open/i.test(out.html));
  assert.deepEqual(purchaseReads(out), [], 'account page reads no purchase flag itself');

  // Signed in: labels match the stored tiers; everything else is "available".
  const r = await account({ ...SIGNED_IN, mw_access_poker: 'advanced', mw_access_lottery: 'true', mw_access_blackjack: 'granted', mw_access_all: 'true' });
  // Expected rows, prices and accents are read from pricing.js, not typed in here.
  const MP = r.sandbox.MW_PRICES;
  assert.deepEqual(Object.keys(r.rows).sort(), Array.from(MP.courses, (c) => c.slug).sort(), 'one row per course in pricing.js');
  assert.deepEqual(r.rows.poker, { name: 'Poker School', tier: 'Advanced', owned: true });
  assert.deepEqual(r.rows.lottery, { name: 'Lottery Maths', tier: 'Full access', owned: true });
  assert.equal(r.rows.blackjack.owned, false, '"granted" is not a tier');
  assert.equal(r.rows.blackjack.tier, `Module 1 free · ${MP.label('blackjack')}`);
  assert.equal(r.rows.slots.tier, `Module 1 free · ${MP.label('slots')}`);
  assert.match(MP.label('blackjack'), /^From £\d+\.\d\d$/, 'a tiered course shows its entry price');
  assert.match(MP.label('slots'), /^£\d+\.\d\d$/, 'a single-tier course shows its price');
  // The receipt lists what is owned and totals the modules it opens, from pricing.js.
  assert.ok(r.html.includes('<div class="row"><span>Poker School</span><span>Advanced</span></div>'));
  assert.ok(r.html.includes('<div class="row"><span>Lottery Maths</span><span>Full access</span></div>'));
  assert.ok(r.html.includes(`<span>Modules open</span><b>${MP.course('poker').unlocks.advanced + MP.course('lottery').modules}</b>`), 'modules open, counted from pricing.js');
  assert.ok(!/style=/.test(r.html), 'the account page sets no styles of its own');
  assert.equal(r.rows.slots.name, 'Slots Maths');
  assert.equal(Object.values(r.rows).filter((x) => x.owned).length, 2);
  assert.ok(r.html.includes('<h2 class="fs-band">Your courses</h2>'));
  assert.ok(!r.html.includes('ALL ACCESS'));
  assert.ok(r.html.includes('id="upgrade-banner-slot"'), 'upgrade offer still shown to a non-Premium user');
  assert.deepEqual(purchaseReads(r), []);

  // Every tier name gets its label.
  for (const [value, label] of [['basic', 'Basic'], ['advanced', 'Advanced'], ['master', 'Master'], ['pro', 'Pro']]) {
    assert.equal((await account({ ...SIGNED_IN, mw_access_poker: value })).rows.poker.tier, label);
  }

  // Premium: every course owned as Premium, badge shown, no upgrade offer.
  const p = await account({ ...SIGNED_IN, mw_premium: 'true', mw_access_poker: 'basic' });
  assert.equal(Object.values(p.rows).filter((x) => x.owned && x.tier === 'Premium').length, MP.courses.length);
    assert.ok(p.html.includes('Premium opens every course.'));
  assert.ok(p.html.includes(`<span>Modules open</span><b>${MP.courses.reduce((n, c) => n + c.modules, 0)}</b>`), 'Premium opens every module of every course');
  assert.ok(!p.html.includes('upgrade-banner-slot'));

  // Signed in, nothing owned.
  const none = await account({ ...SIGNED_IN });
  assert.equal(Object.values(none.rows).filter((x) => x.owned).length, 0);
  assert.ok(none.html.includes('Nothing bought yet.'));
}

// --- 3b. Carry on where you left off: noteModule / lastModule ---------------------
{
  const at = (storage) => page({ path: '/academy/poker/module-12/', pageSrc: '', ids: [], storage, responder: DOWN });
  // Signed in with Advanced: a module that is open is noted and given back.
  const a = await at({ ...SIGNED_IN, mw_access_poker: 'advanced' });
  a.mwAuth.noteModule('poker', 12, 'Short Stack Maths');
  assert.deepEqual({ ...a.mwAuth.lastModule() }, { course: 'poker', module: 12, title: 'Short Stack Maths' });
  // A module the tier does not open is not noted, and the earlier note stands.
  a.mwAuth.noteModule('poker', 20, 'x');
  assert.equal(a.mwAuth.lastModule().module, 12);
  // Signed out: nothing is written, nothing is given back, whatever is in storage.
  const out = await at({ mw_resume: JSON.stringify({ course: 'poker', module: 1, title: 't' }) });
  out.mwAuth.noteModule('poker', 1, 'Hand Rankings');
  assert.equal(out.mwAuth.lastModule(), null);
  assert.equal(JSON.parse(out.storage.get('mw_resume')).title, 't', 'signed out: the stored note is not overwritten');
  // A stored note is never trusted: unknown course, module out of range, module not owned, junk.
  for (const note of ['{"course":"nope","module":1}', '{"course":"poker","module":99}', '{"course":"poker","module":2.5}', '{"course":"poker","module":20}', 'not json', '[]']) {
    const r = await at({ ...SIGNED_IN, mw_access_poker: 'advanced', mw_resume: note });
    assert.equal(r.mwAuth.lastModule(), null, `stored note ${note} is refused`);
  }
  // A session rejected by the Worker (401) removes the note with the session.
  const ended = await at({ ...SIGNED_IN, mw_access_poker: 'advanced', mw_resume: '{"course":"poker","module":12,"title":"t"}' });
  assert.ok(ended.storage.has('mw_resume'));
  const gone = await page({ path: '/academy/poker/module-12/', pageSrc: '', ids: [], storage: { ...SIGNED_IN, mw_resume: '{"course":"poker","module":12,"title":"t"}' }, responder: UNAUTHORISED });
  assert.equal(gone.storage.has('mw_resume'), false, 'the note goes when the session ends');
}

// --- 4. Site-wide: only mw-auth.js reads purchase flags -------------------------
{
  const SKIP = new Set(['.git', 'node_modules', 'cloudflare-worker', 'qf-dapp']);
  const files = [];
  (function walk(dir) {
    for (const name of readdirSync(dir)) {
      if (SKIP.has(name)) continue;
      const full = join(dir, name);
      if (statSync(full).isDirectory()) walk(full);
      else if (/\.(html|js)$/.test(name)) files.push(full);
    }
  })(root);
  assert.ok(files.length > 60, 'walked the site');
  const offenders = [];
  for (const f of files) {
    const rel = relative(root, f);
    if (rel === join('auth', 'mw-auth.js')) continue;
    const src = readFileSync(f, 'utf8');
    if (/localStorage\s*(\.\s*(getItem|setItem|removeItem)\s*\(|\[)\s*[^)\]]*mw_(access|premium)/.test(src)) offenders.push(rel);
    else if (/['"`]mw_(access_[a-z-]*|premium)['"`]/.test(src) && /localStorage/.test(src) && !/^restore/.test(rel)) offenders.push(rel + ' (flag name + localStorage)');
  }
  assert.deepEqual(offenders, [], 'pages touching purchase flags directly');
}

console.log('test-page-access: all passed');
