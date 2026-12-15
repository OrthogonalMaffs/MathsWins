#!/usr/bin/env node
/* Checks the shared partials and the rules around them.
 * Run: node scripts/test-partials.js
 */
'use strict';
var assert = require('assert');
var fs = require('fs');
var path = require('path');
var vm = require('vm');
var gen = require('./build-partials.js');

var ROOT = path.join(__dirname, '..');
var partials = gen.loadPartials();
var pages = gen.listPages();

// 1. Every page is up to date, carries each required partial once, and has no
//    analytics or banner code of its own.
assert.ok(pages.length > 60, 'expected the whole site, found ' + pages.length + ' pages');
pages.forEach(function (file) {
  var html = fs.readFileSync(path.join(ROOT, file), 'utf8');
  assert.strictEqual(gen.applyToHtml(html, partials, file), html, file + ' is out of date');
  assert.deepStrictEqual(gen.lint(html, partials, file), [], file + ' breaks a rule');
});

// 2. The analytics partial requests nothing from Google until consent.
var a = partials.analytics;
assert.ok(!/<script[^>]+src=/.test(a), 'no static script tag: the Google tag is added only by mwLoadAnalytics()');
assert.ok(a.indexOf("gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'})") !== -1, 'consent default denies all four storage types');
assert.ok(!/storage\s*:\s*['"]none['"]/.test(a), "no storage:'none'");
assert.deepStrictEqual((a.match(/G-[A-Z0-9]{6,}/g) || []).filter(function (id) { return id !== 'G-7GTLYCZMXN'; }), [], 'only the live measurement ID');

// Runs the partial's script in a stand-in browser and returns what it did.
function runAnalytics(choice) {
  var appended = [];
  var store = choice ? { mw_cookies: choice } : {};
  var sandbox = {
    localStorage: { getItem: function (k) { return k in store ? store[k] : null; }, setItem: function (k, v) { store[k] = String(v); } },
    document: { createElement: function () { return {}; }, head: { appendChild: function (el) { appended.push(el.src); } } },
    Date: Date
  };
  sandbox.window = sandbox;
  vm.runInNewContext(a.replace(/^<script>/, '').replace(/<\/script>$/, ''), sandbox);
  return { w: sandbox, appended: appended, store: store, events: function () { return JSON.parse(JSON.stringify(Array.prototype.slice.call(sandbox.dataLayer).map(function (x) { return Array.prototype.slice.call(x); }))); } };
}
function sent(run) { return run.events().filter(function (e) { return e[0] === 'event'; }); }

var fresh = runAnalytics(null);
assert.deepStrictEqual(fresh.appended.slice(), [], 'fresh visitor: Google tag not requested');
assert.ok(!fresh.events().some(function (e) { return e[0] === 'config' || e[0] === 'js'; }), 'fresh visitor: no config queued');
assert.strictEqual(fresh.w.mwTrack('calculate', { tool: 'take-home-pay', salary_band: '30k-50k' }), false, 'mwTrack is a no-op without consent');
assert.deepStrictEqual(sent(fresh), [], 'nothing queued before consent, so nothing is flushed later');

var declined = runAnalytics('declined');
assert.deepStrictEqual(declined.appended.slice(), [], 'declined visitor: Google tag not requested');
assert.strictEqual(declined.w.mwTrack('calculate', { tool: 'take-home-pay' }), false, 'declined visitor: mwTrack is a no-op');

var accepted = runAnalytics('accepted');
assert.deepStrictEqual(accepted.appended.slice(), ['https://www.googletagmanager.com/gtag/js?id=G-7GTLYCZMXN'], 'accepted visitor: Google tag requested once');
var order = accepted.events().map(function (e) { return e[0] + (e[0] !== 'js' && typeof e[1] === 'string' ? ':' + e[1] : ''); });
assert.deepStrictEqual(order.slice(0, 4), ['consent:default', 'consent:update', 'js', 'config:G-7GTLYCZMXN'], 'default denied, then granted, then config');
accepted.w.mwLoadAnalytics();
assert.strictEqual(accepted.appended.length, 1, 'the tag is never added twice');

// mwTrack: no number and no free text can leave the page.
accepted.w.mwTrack('calculate_everything', {
  tool: 'stamp-duty',
  property_price: 350000, income: '48250', annual_income: 48250.5, value: 12, children: 3,
  habit: 'two flat whites a day', event_label: '2_children_61000', effective_rate: 31,
  salary_band: 48250, income_band: 'about 48k', price_band: '250k-500k', winner: 'buy', eligible: true,
  location: 'england', buyer_type: 'ftb<script>', nested: { income: 1 }, list: [1, 2]
});
assert.deepStrictEqual(sent(accepted), [['event', 'calculate_everything', { tool: 'stamp-duty', price_band: '250k-500k', location: 'england', winner: 'buy' }]], 'only approved bands and labels are sent');
var allowed = accepted.w.MW_TRACK_PARAMS;
Object.keys(allowed).forEach(function (k) {
  allowed[k].forEach(function (v) {
    assert.ok(typeof v === 'string' && !/^[\d.,\s£-]+$/.test(v), 'approved value ' + k + '=' + v + ' is a label, not a number');
  });
});
assert.strictEqual(accepted.w.mwTrack('Bad Name 123', { tool: 'x' }), false, 'event names are fixed slugs');
assert.strictEqual(accepted.w.mwTrack('calculate', { tool: '48250' }), true);
assert.deepStrictEqual(sent(accepted)[1], ['event', 'calculate', {}], 'a numeric tool name is dropped');
[0, 29999, 30000, 49999, 50000, 99999, 100000, 1e7].forEach(function (n) {
  assert.ok(allowed.income_band.indexOf(accepted.w.mwBand.income(n)) !== -1, 'income band for ' + n);
});
[0, 249999, 250000, 499999, 500000, 999999, 1000000, 1e8].forEach(function (n) {
  assert.ok(allowed.price_band.indexOf(accepted.w.mwBand.price(n)) !== -1, 'price band for ' + n);
});

// Withdrawing consent stops further events in the same page view.
accepted.store.mw_cookies = 'declined';
accepted.w.mwStopAnalytics();
assert.strictEqual(accepted.w.mwTrack('calculate', { tool: 'stamp-duty' }), false, 'no events after Decline');
assert.strictEqual(accepted.w['ga-disable-G-7GTLYCZMXN'], true, 'Google Analytics is switched off after Decline');

// 3. The banner loads analytics only on Accept and links to the privacy page.
var b = partials['cookie-banner'];
assert.ok(b.indexOf('href="/privacy/"') !== -1, 'banner links to /privacy/');
assert.strictEqual(b.split('mwLoadAnalytics()').length - 1, 1, 'analytics is loaded from the banner only in acceptCookies');
assert.ok(/function acceptCookies\(\)\{[^}]*mwLoadAnalytics\(\)/.test(b), 'Accept loads analytics');
assert.ok(/function declineCookies\(\)\{[^}]*mwStopAnalytics\(\)[^}]*mwClearAnalyticsCookies\(\)/.test(b), 'Decline stops analytics and clears its cookies');
assert.ok(!/\bgtag\b/.test(b), 'the banner never calls gtag itself');

// 4. A change to a partial reaches every page, and nothing else on the page moves.
var edited = Object.assign({}, partials, { analytics: partials.analytics + '\n<!-- TEST-EDIT -->' });
pages.forEach(function (file) {
  var html = fs.readFileSync(path.join(ROOT, file), 'utf8');
  var next = gen.applyToHtml(html, edited, file);
  assert.strictEqual(next.split('<!-- TEST-EDIT -->').length - 1, 1, file + ': edit reaches the page once');
  assert.strictEqual(gen.outsideBlocks(next, edited), gen.outsideBlocks(html, partials), file + ': nothing outside the blocks changed');
});

// 5. The lint catches hand-written analytics, a second banner, and a missing partial.
var sample = fs.readFileSync(path.join(ROOT, 'about/index.html'), 'utf8');
function breaks(html) { return gen.lint(html, partials, 'sample').length > 0; }
assert.ok(!breaks(sample), 'clean sample passes');
assert.ok(breaks(sample.replace('</body>', "<script>gtag('config','G-7GTLYCZMXN',{storage:'none'});</script></body>")), 'hand-written config is caught');
assert.ok(breaks(sample.replace('</body>', '<script async src="https://www.googletagmanager.com/gtag/js?id=G-X"></script></body>')), 'hand-written loader is caught');
assert.ok(breaks(sample.replace('</body>', '<div id="cookieBanner"></div></body>')), 'hand-written banner is caught');
assert.ok(breaks(sample.replace(gen.open('analytics'), '').replace(gen.close('analytics'), '')), 'missing partial is caught');
assert.ok(breaks(sample.replace('</head>', '<script async src="https://js.stripe.com/v3/buy-button.js"></script></head>')), 'Stripe buy-button script is caught');
assert.ok(breaks(sample.replace('</body>', "<script>gtag('event','calculate',{income:48250});</script></body>")), 'a direct gtag event is caught');
assert.ok(!breaks(sample.replace('</body>', "<script>mwTrack('calculate',{tool:'about'});</script></body>")), 'mwTrack calls are allowed');

// Fonts and KaTeX are served from this site only.
var gf = 'https://fonts.' + 'googleapis.com/css2?family=Outfit', gs = 'https://fonts.' + 'gstatic.com', jd = 'https://cdn.' + 'jsdelivr.net/npm/katex@0.16.9/dist/katex.min.js';
assert.ok(breaks(sample.replace('</head>', '<link href="' + gf + '" rel="stylesheet"></head>')), 'a Google Fonts stylesheet is caught');
assert.ok(breaks(sample.replace('</head>', '<link rel="preconnect" href="' + gs + '" crossorigin></head>')), 'a Google Fonts preconnect is caught');
assert.ok(breaks(sample.replace('</head>', '<style>@import url(' + gf + ');</style></head>')), 'a Google Fonts @import is caught');
assert.ok(breaks(sample.replace('</head>', '<script defer src="' + jd + '"></script></head>')), 'a jsDelivr script is caught');
assert.ok(breaks(sample.replace(gen.open('fonts'), '').replace(gen.close('fonts'), '')), 'a page without the fonts partial is caught');

// The fonts partial and fonts.css point only at files that exist in the repo.
var f = partials.fonts;
assert.ok(!/https?:|\/\//.test(f.replace(/font\/woff2/g, '')), 'fonts partial has no absolute URL');
assert.ok(f.indexOf('<link rel="stylesheet" href="/assets/fonts/fonts.css">') !== -1, 'fonts partial links fonts.css');
assert.strictEqual((f.match(/rel="preload"/g) || []).length, 2, 'two preloads');
var css = fs.readFileSync(path.join(ROOT, 'assets/fonts/fonts.css'), 'utf8');
var refs = (f.match(/href="([^"]+\.woff2)"/g) || []).map(function (x) { return x.slice(6, -1); }).concat((css.match(/url\(([^)]+)\)/g) || []).map(function (x) { return x.slice(4, -1); }));
assert.ok(refs.length > 20, 'font files are referenced');
refs.forEach(function (u) {
  assert.ok(/^\/assets\/fonts\/[a-z0-9-]+\.woff2$/.test(u), 'font URL is local: ' + u);
  assert.ok(fs.existsSync(path.join(ROOT, u)), 'font file exists: ' + u);
});
var faces = css.match(/@font-face\s*\{[^}]*\}/g) || [];
assert.ok(faces.length > 0 && faces.every(function (x) { return /font-display:\s*swap/.test(x); }), 'every @font-face uses font-display: swap');

// 6. Compliance notices: PAGE_PARTIALS decides which page carries which.
var notices = Object.keys(gen.PAGE_PARTIALS);
assert.deepStrictEqual(notices.slice().sort(), ['crypto-notice', 'debt-notice', 'gambling-notice', 'mortgage-notice', 'nfa-notice', 'risk-notice'], 'the six notices');
var g = partials['gambling-notice'];
assert.ok(g.indexOf('<a href="tel:08088020133">0808 8020 133</a>') !== -1, 'the helpline number is a phone link');
assert.ok(notices.every(function (n) { return partials[n].indexOf('style=') === -1; }), 'a notice carries no styles of its own: /assets/four-signs.css draws it');
assert.ok(g.indexOf('GamCare') !== -1 && !/gamble\s?aware/i.test(g), 'the gambling notice names GamCare and not GambleAware');
assert.ok(partials['crypto-notice'].indexOf('Cryptoassets are not regulated in the UK. Capital at risk.') !== -1, 'crypto wording');
assert.ok(partials['nfa-notice'].indexOf('Not financial advice.') !== -1, 'not-financial-advice wording');
assert.ok(partials['risk-notice'].indexOf('Capital at risk.') !== -1, 'capital-at-risk wording');
assert.ok(partials['mortgage-notice'].indexOf('YOUR HOME MAY BE REPOSSESSED IF YOU DO NOT KEEP UP REPAYMENTS ON YOUR MORTGAGE.') !== -1, 'the statutory mortgage warning, word for word');
assert.ok(gen.PAGE_PARTIALS['mortgage-notice'].indexOf('everyday/mortgages/module-1/index.html') !== -1, 'the mortgage lessons carry the mortgage warning');
assert.ok(partials['debt-notice'].indexOf('https://www.stepchange.org/') !== -1, 'the debt notice links to StepChange');
assert.ok(gen.PAGE_PARTIALS['debt-notice'].indexOf('everyday/compound-interest/module-2/index.html') !== -1, 'the compound interest lessons carry the debt notice');
function block(name) { return gen.open(name) + '\n' + partials[name] + '\n' + gen.close(name) + '\n'; }
notices.forEach(function (name) {
  gen.PAGE_PARTIALS[name].forEach(function (file) {
    assert.ok(pages.indexOf(file) !== -1, 'PAGE_PARTIALS lists a real page: ' + file);
    var html = fs.readFileSync(path.join(ROOT, file), 'utf8');
    var without = html.replace(block(name), '');
    assert.notStrictEqual(without, html, file + ' carries ' + name);
    assert.ok(gen.lint(without, partials, file).length > 0, file + ': a missing ' + name + ' is caught');
    assert.ok(gen.lint(html.replace(block(name), block(name) + block(name)), partials, file).length > 0, file + ': a second ' + name + ' is caught');
    // In the page body, not in a script: no <script> is open where the block starts.
    var before = html.slice(0, html.indexOf(gen.open(name)));
    assert.ok(before.lastIndexOf('</script>') > before.lastIndexOf('<script'), file + ': ' + name + ' is in the page HTML');
  });
  assert.ok(breaks(sample.replace('</body>', block(name) + '</body>')), name + ' on an unlisted page is caught');
});

// The helpline number and GambleAware are caught when hand-written, in a page
// or in a script it loads. Only the Terms page may carry the number.
var number = '<p>0808 8020 133</p></body>', closed = '<a href="https://www.begambleaware.org">x</a></body>';
assert.ok(breaks(sample.replace('</body>', number)), 'a hand-written helpline number is caught');
assert.ok(breaks(sample.replace('</body>', closed)), 'GambleAware is caught');
var terms = fs.readFileSync(path.join(ROOT, 'terms/index.html'), 'utf8');
assert.deepStrictEqual(gen.lint(terms.replace('</body>', number), partials, 'terms/index.html'), [], 'Terms may carry the helpline number');
assert.ok(gen.lint(terms.replace('</body>', closed), partials, 'terms/index.html').length > 0, 'Terms may not name GambleAware');
assert.ok(gen.loadedScripts('<script src="../../assets/crypto-engine.js"></script><script src="/assets/pricing.js"></script><script src="https://example.com/x.js"></script>', 'academy/crypto-trading/index.html').join() === 'assets/crypto-engine.js,assets/pricing.js', 'the scripts a page loads are found');
var readFile = fs.readFileSync;
fs.readFileSync = function (p) { return /pricing\.js$/.test(String(p)) ? 'x = "0808 8020 133"' : readFile.apply(fs, arguments); };
try {
  assert.ok(breaks(sample.replace('</body>', '<script src="/assets/pricing.js"></script></body>')), 'the helpline number in a loaded script is caught');
} finally { fs.readFileSync = readFile; }

// The tab icon: one MathsWins favicon, from the fonts partial, on every page that
// carries it; no page has an icon of its own, and nothing points at MaffsGames files.
var ICON = '<link rel="icon" type="image/svg+xml" href="/assets/mathswins-favicon.svg">';
assert.ok(partials.fonts.indexOf(ICON) !== -1, 'the fonts partial carries the MathsWins favicon');
function iconProblems(html) {
  var out = [], outside = html.replace(/<!-- gen:fonts -->[\s\S]*?<!-- \/gen:fonts -->/, '');
  if (/<link[^>]+rel=["'](?:shortcut )?icon["']/i.test(outside)) out.push('has an icon link of its own');
  if (/schools\/assets\//.test(html)) out.push('points at a MaffsGames file (schools/assets/)');
  return out;
}
pages.forEach(function (p) {
  iconProblems(fs.readFileSync(path.join(ROOT, p), 'utf8')).forEach(function (m) { assert.fail(p + ' ' + m); });
});
assert.strictEqual(iconProblems('<head><!-- gen:fonts -->' + ICON + '<!-- /gen:fonts --></head>').length, 0, 'the partial\'s icon passes');
assert.strictEqual(iconProblems('<head><link rel="icon" href="../../schools/assets/favicon.svg"></head>').length, 2, 'a stray MaffsGames icon is caught twice over');
assert.ok(fs.existsSync(path.join(ROOT, 'assets/mathswins-favicon.svg')), 'the favicon file exists');

console.log('partials: all checks passed on ' + pages.length + ' pages');
