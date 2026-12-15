// Tests for tier enforcement. No network, no browser.
// Run from the repo root:  node cloudflare-worker/test-access-ladder.mjs
//
// Loads the real assets/pricing.js and auth/mw-auth.js into a small fake DOM
// shaped like a course page (module cards + buy boxes) and checks the things
// below. Every module count, tier and ladder value comes from pricing.js: this
// file holds no course data of its own, so it follows a change there. What it
// pins is behaviour (who may open what, given the table) and that the table is
// well formed and agrees with the course pages.
//  - mwAuth.canOpen and the cards' .locked class for every course and tier;
//  - purchase flags count only when signed in, and only with a ladder value;
//  - flags are replaced from every fresh Worker response, left alone on a
//    stale one, and cleared on sign-out;
//  - the buy section: hidden with full access, "Owned" on a lower tier;
//  - the course pages themselves: every card, with data-module, a link to its
//    lesson page; nothing opens a module in the page (no loadMod); no inline
//    access check, no hand-written tier ranges;
//  - the lesson pages (academy/<slug>/module-N/): the real assets/lesson.js
//    shows the lesson exactly when canOpen allows the module;
//  - a free-series lesson (everyday/<topic>/module-N/, data-series="free"):
//    the real lesson.js never locks it, whoever is signed in, with no pricing.js.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const PRICING_SRC = readFileSync(join(root, 'assets', 'pricing.js'), 'utf8');
const AUTH_SRC = readFileSync(join(root, 'auth', 'mw-auth.js'), 'utf8');
const LESSON_SRC = readFileSync(join(root, 'assets', 'lesson.js'), 'utf8');
// Every academy lesson page, from its content file (scripts/lessons-index.js).
// Free-series (everyday) lessons belong to no course in pricing.js; section 7 tests them.
const LESSONS = createRequire(import.meta.url)(join(root, 'scripts', 'lessons-index.js')).list().filter((e) => e.series === 'academy');

// Course data, read from pricing.js (never typed in here).
const P = (() => {
  const sb = {}; sb.window = sb; sb.document = { readyState: 'complete', querySelectorAll: () => [] };
  vm.createContext(sb); vm.runInContext(PRICING_SRC, sb);
  return sb.MW_PRICES;
})();
// Tiered courses: slug -> { modules, unlocks: tier -> highest module it opens }.
const LADDER = Object.fromEntries(P.courses.filter((c) => c.unlocks).map((c) => [c.slug, { modules: c.modules, unlocks: { ...c.unlocks } }]));
// Single-tier courses: slug -> modules.
const SINGLE = Object.fromEntries(P.courses.filter((c) => !c.unlocks).map((c) => [c.slug, c.modules]));
const range = (n) => Array.from({ length: n }, (_, i) => i + 1);
const tiersOf = (slug) => Object.keys(LADDER[slug].unlocks);
const lowest = (slug) => tiersOf(slug)[0];
const top = (slug) => tiersOf(slug).at(-1);
const opens = (slug, tier) => LADDER[slug].unlocks[tier];

function classList(initial) {
  const set = new Set(initial);
  return { add: (c) => set.add(c), remove: (c) => set.delete(c), contains: (c) => set.has(c) };
}
function element(extra = {}) {
  const attrs = new Map();
  return {
    id: '', innerHTML: '', textContent: '', className: '', style: {}, dataset: {}, children: [],
    classList: classList([]),
    getAttribute: (k) => (attrs.has(k) ? attrs.get(k) : null),
    setAttribute: (k, v) => attrs.set(k, String(v)),
    hasAttribute: (k) => attrs.has(k),
    addEventListener() {},
    querySelector() { return null; },
    querySelectorAll() { return []; },
    appendChild(c) { this.children.push(c); return c; },
    insertBefore(c) { this.children.unshift(c); return c; },
    ...extra,
  };
}

// A fake course page for `slug`: one card per module (Module 1 unlocked in
// the markup, the rest .locked, as the real pages ship) and one buy box per tier.
// With `lessonModule`, the page is that module's lesson page instead: the same
// buy boxes, a <main class="lesson locked"> and the real assets/lesson.js.
// With `free`, it is a free-series lesson page instead: <main class="lesson"
// data-series="free">, as built, and no pricing.js.
function coursePage(slug, storageInit, responder, lessonModule, free = false) {
  const modules = (LADDER[slug] || { modules: SINGLE[slug] }).modules;
  const cards = range(modules).map((n) => {
    const c = element();
    c.setAttribute('data-module', n);
    c.classList = classList(n === 1 ? ['mc'] : ['mc', 'locked']);
    return c;
  });
  const boxes = Object.keys((LADDER[slug] || { unlocks: {} }).unlocks).map((tier) => {
    const link = element(); link.style.display = 'inline-block';
    const box = element({
      link,
      querySelector(sel) {
        if (sel.startsWith('a[')) return link;
        if (sel === '.mw-owned-label') return this.children.find((c) => c.className === 'mw-owned-label') || null;
        return null;
      },
    });
    box.setAttribute('data-tier', tier);
    return box;
  });
  const buy = element({ querySelectorAll: (sel) => (sel === '[data-tier]' ? boxes : []) });
  buy.id = 'mw-buy-section';
  buy.dataset.originalHtml = 'x'; // as if gated once; innerHTML swaps don't matter here
  const bar = { inner: element() };
  const byId = new Map([['mw-buy-section', buy]]);
  const body = element({ insertBefore(c) { if (c.id) byId.set(c.id, c); return c; } });
  const head = element({ appendChild(c) { if (c.id) byId.set(c.id, c); return c; } });
  const main = element();
  main.setAttribute('data-course', slug);
  main.setAttribute('data-module', lessonModule);
  main.classList = classList(free ? ['lesson'] : ['lesson', 'locked']);
  if (free) main.setAttribute('data-series', 'free');
  const document = {
    querySelector: (sel) => (lessonModule && sel.startsWith('main.lesson') ? main : null),
    readyState: 'complete', currentScript: null, body, head,
    createElement: () => element({ querySelector: (sel) => (sel === '.mw-auth-inner' ? bar.inner : null) }),
    getElementById: (id) => byId.get(id) || (id === 'mw-signout-btn' ? element() : null),
    querySelectorAll: (sel) => (sel === '.mc[data-module]' ? cards : []),
    addEventListener() {},
  };
  const m = new Map(Object.entries(storageInit));
  const localStorage = {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k),
    key: (i) => [...m.keys()][i] ?? null,
    get length() { return m.size; },
  };
  let reloads = 0;
  const sandbox = {
    document, localStorage, Response, URLSearchParams, JSON, Promise, Error, Array, String, Object, Math, Number, parseInt,
    setTimeout, clearTimeout,
    console: { log() {}, error() {}, warn() {} },
    location: { search: '', pathname: `/academy/${slug}/${lessonModule ? `module-${lessonModule}/` : ''}`, hash: '', reload: () => { reloads++; } },
    history: { replaceState() {} },
    fetch: async (url, opts) => {
      const r = responder(String(url).replace(/^https?:\/\/[^/]+/, ''), opts);
      return new Response(JSON.stringify(r.body ?? {}), { status: r.status });
    },
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  if (!free) vm.runInContext(PRICING_SRC, sandbox);
  vm.runInContext(AUTH_SRC, sandbox);
  if (lessonModule) vm.runInContext(LESSON_SRC, sandbox);
  const page = {
    sandbox, storage: m, buy, boxes, modules,
    lessonShown: () => !main.classList.contains('locked'),
    mwAuth: sandbox.mwAuth,
    settle: async () => { for (let i = 0; i < 10; i++) await new Promise((r) => setTimeout(r, 0)); },
    // Modules whose card is unlocked, and modules canOpen allows: must agree.
    open() {
      const byCard = cards.filter((c) => !c.classList.contains('locked')).map((c) => Number(c.getAttribute('data-module')));
      const byFn = range(modules).filter((n) => sandbox.mwAuth.canOpen(slug, n));
      assert.deepEqual(byCard, byFn, `${slug}: cards and canOpen disagree`);
      return byFn;
    },
    labels: () => Object.fromEntries(boxes.map((b) => {
      const l = b.querySelector('.mw-owned-label');
      const shown = l && l.style.display !== 'none';
      return [b.getAttribute('data-tier'), { label: shown ? l.textContent : null, buyVisible: b.link.style.display !== 'none' }];
    })),
    get reloads() { return reloads; },
  };
  return page;
}

const SIGNED_IN = { mw_session: 'tok', mw_user: JSON.stringify({ email: 'buyer@x.com', name: 'B' }) };
// A Worker that is unreachable: the session and the stored flags are kept, so
// these cases test canOpen against exactly the flags given.
const DOWN = () => ({ status: 503, body: { ok: false, retryable: true } });
async function load(slug, flags, { signedIn = true, responder = DOWN, lessonModule, free = false } = {}) {
  const page = coursePage(slug, { ...(signedIn ? SIGNED_IN : {}), ...flags }, responder, lessonModule, free);
  await page.settle();
  return page;
}

// --- 0. The table in pricing.js is well formed ---------------------------------
{
  assert.ok(Object.keys(LADDER).length > 0, 'at least one tiered course');
  assert.ok(Object.keys(SINGLE).length > 0, 'at least one single-tier course');
  // One course per folder in /academy/, and the reverse.
  const folders = readdirSync(join(root, 'academy'), { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(join(root, 'academy', d.name, 'index.html'))).map((d) => d.name).sort();
  assert.deepEqual(Array.from(P.courses, (c) => c.slug).sort(), folders, 'pricing.js courses and /academy/ folders');
  for (const c of P.courses) {
    assert.ok(Number.isInteger(c.modules) && c.modules > 1, `${c.slug}: modules`);
  }
  for (const [slug, c] of Object.entries(LADDER)) {
    const tiers = Object.keys(c.unlocks);
    assert.deepEqual({ ...P.unlocks(slug) }, c.unlocks, `${slug} ladder`);
    assert.deepEqual(tiers, Object.keys(P.course(slug).tiers), `${slug}: a ladder entry for every priced tier`);
    assert.ok(tiers.length > 1, `${slug}: a tiered course has more than one tier`);
    // A ladder: whole numbers, each tier opens more than the one below, the
    // lowest opens more than the free Module 1, the top opens the last module.
    tiers.forEach((t, i) => {
      assert.ok(Number.isInteger(c.unlocks[t]), `${slug} ${t}: whole number`);
      assert.ok(c.unlocks[t] > (i === 0 ? 1 : c.unlocks[tiers[i - 1]]), `${slug} ${t}: opens more than the tier below`);
    });
    assert.equal(c.unlocks[tiers.at(-1)], c.modules, `${slug}: top tier opens the last module`);
    tiers.forEach((t, i) => {
      const expected = i === tiers.length - 1 ? `All ${c.modules} modules` : `Modules 1–${c.unlocks[t]}`;
      assert.equal(P.tierRange(`${slug}.${t}`), expected);
    });
  }
  for (const [slug, modules] of Object.entries(SINGLE)) {
    assert.equal(P.course(slug).unlocks, undefined, `${slug} is single-tier`);
    assert.equal(Object.keys(P.course(slug).tiers).length, 1, `${slug}: one price`);
    assert.deepEqual({ ...P.unlocks(slug) }, { true: modules });
  }
  assert.equal(P.unlocks('nope'), null);
}

// --- 1. Tiered courses: each tier opens exactly modules 1..unlocks[tier] ------
for (const [slug, c] of Object.entries(LADDER)) {
  const tiers = Object.keys(c.unlocks);
  for (const tier of tiers) {
    const page = await load(slug, { [`mw_access_${slug}`]: tier });
    assert.deepEqual(page.open(), range(c.unlocks[tier]), `${slug} ${tier}`);
    const full = c.unlocks[tier] === c.modules;
    assert.equal(page.mwAuth.hasAccess(slug), full, `${slug} ${tier} hasAccess`);
    // Buy section: hidden only with the top tier; otherwise this tier is
    // "Owned", lower tiers "Included", higher tiers still for sale.
    assert.equal(page.buy.style.display, full ? 'none' : '', `${slug} ${tier} buy section`);
    if (!full) {
      const labels = page.labels();
      for (const t of tiers) {
        const want = t === tier ? 'Owned' : (c.unlocks[t] < c.unlocks[tier] ? 'Included' : null);
        assert.equal(labels[t].label, want, `${slug} ${tier}: label on ${t}`);
        assert.equal(labels[t].buyVisible, want === null, `${slug} ${tier}: buy button on ${t}`);
      }
    }
  }
  // No flag: Module 1 only, every tier for sale.
  const none = await load(slug, {});
  assert.deepEqual(none.open(), [1], `${slug} no purchase`);
  assert.equal(none.buy.style.display, '');
  assert.ok(Object.values(none.labels()).every((l) => l.label === null && l.buyVisible));
  // Premium: everything, buy section hidden.
  const premium = await load(slug, { mw_premium: 'true' });
  assert.deepEqual(premium.open(), range(c.modules), `${slug} premium`);
  assert.equal(premium.buy.style.display, 'none');
  // Values that are not in the ladder open nothing beyond Module 1.
  for (const flags of [
    { [`mw_access_${slug}`]: 'granted' },
    { [`mw_access_${slug}`]: 'true' },
    { [`mw_access_${slug}`]: 'platinum' },
    { [`mw_access_${slug}`]: 'constructor' },
    { [`mw_access_${slug}`]: '' },
    { mw_access_all: 'true' },
    { mw_access_all: 'granted', [`mw_access_${slug}`]: 'granted' },
    { mw_premium: 'granted' },
  ]) {
    const page = await load(slug, flags);
    assert.deepEqual(page.open(), [1], `${slug} ${JSON.stringify(flags)}`);
    assert.equal(page.mwAuth.hasAccess(slug), false);
  }
  // Signed out: flags count for nothing, whatever they say.
  for (const flags of [{ [`mw_access_${slug}`]: tiers.at(-1) }, { mw_premium: 'true' }, { mw_access_all: 'true' }]) {
    const page = await load(slug, flags, { signedIn: false });
    assert.deepEqual(page.open(), [1], `${slug} signed out ${JSON.stringify(flags)}`);
    assert.equal(page.mwAuth.hasAccess(slug), false);
  }
}

// --- 2. Single-tier courses ---------------------------------------------------
for (const [slug, modules] of Object.entries(SINGLE)) {
  const owned = await load(slug, { [`mw_access_${slug}`]: 'true' });
  assert.deepEqual(owned.open(), range(modules), `${slug} owned`);
  assert.equal(owned.buy.style.display, 'none');
  assert.deepEqual((await load(slug, { mw_premium: 'true' })).open(), range(modules));
  assert.deepEqual((await load(slug, {})).open(), [1]);
  assert.deepEqual((await load(slug, { [`mw_access_${slug}`]: 'granted' })).open(), [1]);
  assert.deepEqual((await load(slug, { [`mw_access_${slug}`]: 'basic' })).open(), [1]);
  assert.deepEqual((await load(slug, { mw_access_all: 'true' })).open(), [1]);
  assert.deepEqual((await load(slug, { [`mw_access_${slug}`]: 'true' }, { signedIn: false })).open(), [1]);
}

// Lottery by name: an owner opens every module pricing.js lists, a signed-in
// non-owner only Module 1. (The count is read from pricing.js, so this follows
// the course when a module is added.)
{
  const n = P.course('lottery').modules;
  const owner = await load('lottery', { mw_access_lottery: 'true' });
  assert.deepEqual(owner.open(), range(n), 'lottery owner opens all modules');
  assert.equal(owner.mwAuth.canOpen('lottery', n), true, 'lottery owner opens the last module');
  assert.equal(owner.mwAuth.canOpen('lottery', n + 1), false);
  assert.equal(owner.mwAuth.hasAccess('lottery'), true);
  const visitor = await load('lottery', {});
  assert.deepEqual(visitor.open(), [1], 'lottery non-owner opens Module 1 only');
  assert.equal(visitor.mwAuth.canOpen('lottery', n), false);
  assert.equal(visitor.mwAuth.hasAccess('lottery'), false);
}

// --- 3. canOpen argument handling ----------------------------------------------
{
  const page = await load('poker', { mw_access_poker: top('poker') });
  const can = (n) => page.mwAuth.canOpen('poker', n);
  const last = LADDER.poker.modules;
  assert.equal(can(1), true);
  assert.equal(can(last), true);
  assert.equal(can(last + 1), false);
  for (const bad of [0, -1, 1.5, NaN, undefined, null, 'x']) assert.equal(can(bad), false, String(bad));
  assert.equal(page.mwAuth.canOpen('not-a-course', 2), false);
  assert.equal(page.mwAuth.canOpen('not-a-course', 1), true);
  // Another course's flag opens nothing here.
  assert.equal(page.mwAuth.canOpen('blackjack', 2), false);
}

// --- 4. Reconciliation ----------------------------------------------------------
const session = (products, extra = {}) => () => ({
  status: 200,
  body: { ok: true, user: { email: 'buyer@x.com', name: 'B', picture: '' }, products, premium: products.some((p) => p.key === 'mw_premium'), ...extra },
});
{
  // Stored "granted" + Worker's lowest tier -> that tier; a course the Worker doesn't
  // list is removed; leftovers (mw_access_all, mw_premium) are removed.
  const page = await load('poker', {
    mw_access_poker: 'granted', mw_access_lottery: 'true', mw_access_all: 'true', mw_premium: 'true', mw_cookies: 'accepted',
  }, { responder: session([{ key: 'mw_access_poker', value: lowest('poker') }]) });
  assert.equal(page.storage.get('mw_access_poker'), lowest('poker'));
  assert.equal(page.storage.has('mw_access_lottery'), false);
  assert.equal(page.storage.has('mw_access_all'), false);
  assert.equal(page.storage.has('mw_premium'), false);
  assert.equal(page.storage.get('mw_cookies'), 'accepted', 'unrelated keys untouched');
  assert.equal(page.storage.get('mw_session'), 'tok');
  assert.deepEqual(page.open(), range(opens('poker', lowest('poker'))));
}
{
  // Worker says no purchases at all: every flag goes.
  const page = await load('poker', { mw_access_poker: top('poker'), mw_premium: 'true' }, { responder: session([]) });
  assert.equal([...page.storage.keys()].some((k) => k.startsWith('mw_access_') || k === 'mw_premium'), false);
  assert.deepEqual(page.open(), [1]);
}
{
  // Premium from the Worker.
  const page = await load('options', { mw_access_options: 'granted' }, {
    responder: session([{ key: 'mw_premium', value: 'true' }, { key: 'mw_access_options', value: 'true' }]),
  });
  assert.equal(page.storage.get('mw_premium'), 'true');
  assert.deepEqual(page.open(), range(LADDER.options.modules));
}
{
  // Stale response: flags exactly as they were.
  const before = { mw_access_poker: 'granted', mw_access_lottery: 'true' };
  const page = await load('poker', before, { responder: session([{ key: 'mw_access_poker', value: top('poker') }], { stale: true }) });
  assert.equal(page.storage.get('mw_access_poker'), 'granted');
  assert.equal(page.storage.get('mw_access_lottery'), 'true');
  assert.deepEqual(page.open(), [1]);
}
{
  // The Worker's list can only set purchase keys.
  const second = tiersOf('poker')[1];
  const page = await load('poker', {}, { responder: session([{ key: 'mw_session', value: 'evil' }, { key: 'other', value: 'x' }, { key: 'mw_access_poker', value: second }]) });
  assert.equal(page.storage.get('mw_session'), 'tok');
  assert.equal(page.storage.has('other'), false);
  assert.deepEqual(page.open(), range(opens('poker', second)));
}
{
  // Sign-in (Google or magic link): flags replaced, cards re-locked at once.
  const low = lowest('blackjack');
  const page = await load('blackjack', { mw_access_blackjack: top('blackjack'), mw_access_slots: 'true' }, { signedIn: false });
  assert.deepEqual(page.open(), [1]);
  page.mwAuth.setSessionFromResponse({
    ok: true, session: 's2', user: { email: 'other@x.com', name: '', picture: '' },
    products: [{ key: 'mw_access_blackjack', value: low }], premium: false,
  });
  assert.equal(page.storage.get('mw_access_blackjack'), low);
  assert.equal(page.storage.has('mw_access_slots'), false);
  assert.deepEqual(page.open(), range(opens('blackjack', low)));
  assert.equal(page.labels()[low].label, 'Owned');
}
{
  // Refresh: flags replaced, cards and buy section updated.
  const page = await load('trading', { mw_access_trading: lowest('trading'), mw_access_craps: 'true' }, {
    responder: (path) => (path === '/auth/refresh-purchases'
      ? { status: 200, body: { ok: true, session: 's3', products: [{ key: 'mw_access_trading', value: top('trading') }], premium: false } }
      : DOWN()),
  });
  assert.deepEqual(page.open(), range(opens('trading', lowest('trading'))));
  await page.mwAuth.refreshPurchases();
  assert.equal(page.storage.get('mw_access_trading'), top('trading'));
  assert.equal(page.storage.has('mw_access_craps'), false);
  assert.deepEqual(page.open(), range(LADDER.trading.modules));
  assert.equal(page.buy.style.display, 'none');
}
{
  // Sign-out clears every purchase flag.
  const page = await load('poker', { mw_access_poker: top('poker'), mw_premium: 'true', mw_access_all: 'true', mw_cookies: 'accepted' });
  page.mwAuth.signOut();
  assert.deepEqual([...page.storage.keys()], ['mw_cookies']);
  assert.equal(page.reloads, 1);
}
{
  // A 401 ends the session; the flags it leaves behind open nothing.
  const page = await load('poker', { mw_access_poker: top('poker') }, { responder: () => ({ status: 401, body: { ok: false } }) });
  assert.equal(page.mwAuth.isSignedIn(), false);
  assert.deepEqual(page.open(), [1]);
}

// --- 5. The course pages ---------------------------------------------------------
// Every module of every course is a lesson page, so a course page only lists and
// sells them: every card is a link to its lesson page, and nothing opens a module
// in the page (no loader, no module data, no in-page answer checker).
const ALL = { ...Object.fromEntries(Object.entries(LADDER).map(([s, c]) => [s, c.modules])), ...SINGLE };
function checkCoursePage(slug, modules, html) {
  assert.ok(!/Access check/i.test(html), `${slug}: inline access check`);
  assert.ok(!/ACCESS CONTROL/.test(html), `${slug}: inline access control`);
  assert.ok(!/getItem\(\s*['"]mw_(access|premium)/.test(html), `${slug}: reads a purchase flag itself`);
  assert.ok(!/(om|ct)-buy-section/.test(html), `${slug}: non-standard buy section id`);
  assert.equal((html.match(/id="mw-buy-section"/g) || []).length, 1, `${slug}: one buy section`);
  assert.ok(html.indexOf('/assets/pricing.js') < html.indexOf('/auth/mw-auth.js') && html.includes('/assets/pricing.js'), `${slug}: pricing.js before mw-auth.js`);

  // Every card: data-module 1..N in order, each a link to exactly that module's
  // lesson page (free for Module 1, locked for the rest). A <div> card is matched
  // too, so that one opening a module in the page is caught.
  const cards = [...html.matchAll(/<(div|a) class="mc( locked)?"([^>]*)>/g)].map((c) => ({ tag: c[1], locked: !!c[2], attrs: c[3] }));
  assert.equal(cards.length, modules, `${slug}: card count`);
  const lessonModules = LESSONS.filter((l) => l.course === slug).map((l) => l.module);
  cards.forEach((c, i) => {
    const n = Number((c.attrs.match(/data-module="(\d+)"/) || [])[1]);
    assert.equal(n, i + 1, `${slug}: card ${i + 1} data-module`);
    assert.equal(c.locked, n !== 1, `${slug}: card ${n} default lock`);
    assert.ok(lessonModules.includes(n), `${slug}: Module ${n} has no lesson page; every module is a lesson page`);
    assert.equal(c.tag, 'a', `${slug}: card ${n} opens in the page; every card is a link to its lesson page`);
    assert.equal((c.attrs.match(/href="([^"]*)"/) || [])[1], `/academy/${slug}/module-${n}/`, `${slug}: card ${n} links to its lesson page`);
    assert.ok(!/onclick=/.test(c.attrs), `${slug}: card ${n} is a plain link`);
  });

  // Nothing on the page opens a module in the page: no loader, no module data,
  // no in-page answer checker, and no button that calls them.
  assert.ok(!/function loadMod\(/.test(html), `${slug}: loadMod is in the course page; every module is a lesson page`);
  assert.ok(!/\b(TUTORIALS|SCENARIOS|TOOLS)\s*=/.test(html), `${slug}: module data is in the course page`);
  assert.ok(!/\b(TUTORIALS|SCENARIOS|TOOLS)\.p\d+\b/.test(html), `${slug}: module content is in the course page`);
  assert.ok(!/function checkQAnswer\(/.test(html), `${slug}: the old answer checker is in the course page`);
  assert.ok(!/onclick="(loadMod|startScenarios|advSc|back)\(/.test(html), `${slug}: a button calls the removed in-page engine`);
  // Any other piece of the old engine, by name, however it is defined or assigned.
  const old = html.match(/\b(loadMod|startScenarios|loadSc|showRes|advSc|checkQAnswer|modSummary|MOD_NAMES)\b/);
  assert.ok(!old, `${slug}: "${old && old[0]}" from the old in-page engine is in the course page`);
  assert.ok(!/id="(lesson|results)"/.test(html), `${slug}: an in-page lesson or results screen is in the course page`);

  // No hand-written tier ranges outside module content: none in the landing
  // markup (everything before the first <script> that follows the cards).
  const landing = html.slice(0, html.indexOf('<script', html.lastIndexOf('class="mc locked"')));
  // (Tiered pages only: a single-tier page's "all N modules" is not a tier range.)
  if (LADDER[slug]) {
    assert.ok(!/Modules?\s*\d+\s*(–|-|&ndash;|to)\s*\d+/i.test(landing), `${slug}: hand-written module range`);
    assert.ok(!/\bM\d+\s*(–|-|&ndash;)\s*\d+/.test(landing), `${slug}: hand-written M-range`);
    assert.ok(!/All \d+ modules/i.test(landing), `${slug}: hand-written "All N modules"`);
    for (const tier of Object.keys(LADDER[slug].unlocks)) {
      assert.ok(landing.includes(`data-tier-range="${slug}.${tier}"`), `${slug}: ${tier} range comes from pricing.js`);
      assert.equal((landing.match(new RegExp(`data-tier="${tier}"`, 'g')) || []).length, 1, `${slug}: one ${tier} buy box`);
    }
  }
}
const coursePages = Object.entries(ALL).map(([slug, modules]) => [slug, modules, readFileSync(join(root, 'academy', slug, 'index.html'), 'utf8')]);
for (const [slug, modules, html] of coursePages) checkCoursePage(slug, modules, html);

// Self-test: a real course page with Module 2's card turned back into one that
// opens in the page fails.
{
  const [slug, modules, html] = coursePages[0];
  const card = new RegExp(`<a class="mc locked" data-module="2" href="/academy/${slug}/module-2/">`);
  assert.ok(card.test(html), `self-test: ${slug} has Module 2's lesson link card`);
  const inPage = html.replace(card, '<div class="mc locked" data-module="2" onclick="loadMod(2)">');
  assert.throws(() => checkCoursePage(slug, modules, inPage), /opens in the page/, 'self-test: an in-page card on a course page fails');
}

// --- 6. The lesson pages -----------------------------------------------------------
// The real assets/lesson.js on a page shaped like the built one: the lesson shows
// exactly when canOpen allows the module, and the buy boxes behave as on the course page.
assert.ok(LESSONS.length > 0, 'at least one lesson page');
for (const { course: slug, module: n, page: file } of LESSONS) {
  const c = P.course(slug);
  assert.ok(c && n >= 1 && n <= c.modules, `${file}: a module of a course in pricing.js`);
  const html = readFileSync(join(root, file), 'utf8');
  const tiers = Object.keys(c.tiers);
  const flagFor = (tier) => (c.unlocks ? tier : 'true');
  const opensWith = (tier) => (c.unlocks ? c.unlocks[tier] : c.modules) >= n;

  // The built page: the attributes lesson.js reads, the scripts in order, one buy box per tier, no flag read.
  assert.ok(html.includes(`<main class="lesson${n === 1 ? '' : ' locked'}" data-course="${slug}" data-module="${n}">`), `${file}: <main> names its course and module, locked by default`);
  const at = (src) => html.indexOf(`<script src="${src}"></script>`);
  assert.ok(at('/assets/pricing.js') !== -1 && at('/assets/pricing.js') < at('/auth/mw-auth.js') && at('/auth/mw-auth.js') < at('/assets/lesson.js'), `${file}: pricing.js, mw-auth.js, lesson.js in that order`);
  assert.ok(!/mw_(access|premium)/.test(html) && !/mw_(access|premium)|localStorage/.test(LESSON_SRC), `${file}: reads no purchase flag`);
  if (n > 1) {
    assert.equal((html.match(/id="mw-buy-section"/g) || []).length, 1, `${file}: one buy section`);
    for (const tier of tiers) {
      assert.equal((html.match(new RegExp(`data-tier="${tier}"`, 'g')) || []).length, 1, `${file}: one ${tier} buy box`);
      assert.ok(html.includes(`data-price="${slug}.${tier}"`), `${file}: ${tier} price comes from pricing.js`);
    }
    assert.ok(!/£\s*\d+\.\d\d/.test(html.slice(html.indexOf('class="lesson-buy"'), html.indexOf('</section>'))), `${file}: no typed price in the buy panel`);
  }

  const show = async (flags, opts = {}) => (await load(slug, flags, { ...opts, lessonModule: n })).lessonShown();
  assert.equal(await show({}), n === 1, `${file}: signed in, no purchase`);
  assert.equal(await show({}, { signedIn: false }), n === 1, `${file}: signed out`);
  assert.equal(await show({ mw_premium: 'true' }), true, `${file}: Premium`);
  for (const tier of tiers) {
    assert.equal(await show({ [`mw_access_${slug}`]: flagFor(tier) }), n === 1 || opensWith(tier), `${file}: ${tier}`);
    // A flag without a session opens nothing.
    assert.equal(await show({ [`mw_access_${slug}`]: flagFor(tier), mw_premium: 'true' }, { signedIn: false }), n === 1, `${file}: ${tier} flag, signed out`);
  }
  for (const flags of [{ [`mw_access_${slug}`]: 'granted' }, { mw_access_all: 'true' }, { mw_premium: 'granted' }]) {
    assert.equal(await show(flags), n === 1, `${file}: ${JSON.stringify(flags)}`);
  }
  if (n > 1) {
    // Signing in with a purchase opens the lesson at once; a 401 closes it again.
    const tier = tiers.find(opensWith);
    const visitor = await load(slug, {}, { signedIn: false, lessonModule: n });
    assert.equal(visitor.lessonShown(), false);
    visitor.mwAuth.setSessionFromResponse({ ok: true, session: 's', user: { email: 'b@x.com' }, products: [{ key: `mw_access_${slug}`, value: flagFor(tier) }], premium: false });
    assert.equal(visitor.lessonShown(), true, `${file}: opens on sign-in`);
    const expired = await load(slug, { [`mw_access_${slug}`]: flagFor(tier) }, { responder: () => ({ status: 401, body: { ok: false } }), lessonModule: n });
    assert.equal(expired.lessonShown(), false, `${file}: a 401 locks the lesson`);
    // The buy boxes on a lesson page mark an owned tier as on the course page.
    const low = tiers[0];
    if (c.unlocks && c.unlocks[low] < c.modules) {
      const owner = await load(slug, { [`mw_access_${slug}`]: low }, { lessonModule: n });
      assert.equal(owner.labels()[low].label, 'Owned', `${file}: owned tier labelled`);
    }
  }
}

// --- 7. Free-series lesson pages -------------------------------------------------
// The real assets/lesson.js on a free page (everyday/<topic>/module-N/): open to
// everyone, signed in or out, with or without flags, after a 401 and after a
// sign-in; it leaves no "carry on" note; the page has no pricing.js to ask.
{
  const topics = createRequire(import.meta.url)(join(root, 'scripts', 'data', 'everyday.js'));
  assert.ok(topics.length > 0, 'at least one free topic');
  for (const t of topics) assert.ok(!P.course(t.slug), `${t.slug}: a free topic is not a course in pricing.js`);
  const slug = topics[0].slug, n = topics[0].modules;
  const free = (flags, opts = {}) => load(slug, flags, { ...opts, lessonModule: n, free: true });
  for (const [why, page] of [
    ['signed in', await free({})],
    ['signed out', await free({}, { signedIn: false })],
    ['a stray flag', await free({ mw_premium: 'true', [`mw_access_${slug}`]: 'true' }, { signedIn: false })],
    ['a 401', await free({}, { responder: () => ({ status: 401, body: { ok: false } }) })],
  ]) {
    assert.equal(page.lessonShown(), true, `free lesson open: ${why}`);
    assert.equal(page.sandbox.MW_PRICES, undefined, `free lesson: no pricing.js (${why})`);
    assert.equal(page.storage.has('mw_resume'), false, `free lesson leaves no resume note (${why})`);
  }
  const visitor = await free({}, { signedIn: false });
  visitor.mwAuth.setSessionFromResponse({ ok: true, session: 's', user: { email: 'b@x.com' }, products: [], premium: false });
  assert.equal(visitor.lessonShown(), true, 'free lesson stays open on sign-in');
  // Self-test: the same page without data-series="free" is locked like any module past the first.
  assert.equal((await load(slug, {}, { lessonModule: n })).lessonShown(), false, 'self-test: without data-series="free" the page locks');
}

console.log('test-access-ladder: all passed');
