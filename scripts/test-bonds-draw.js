#!/usr/bin/env node
/* Every page that quotes NS&I's Premium Bonds figures names only the draw the
 * table holds them for (premiumBonds.draw in /assets/tax-rates.js):
 *   1. on every published page that mentions Premium Bonds, every month and
 *      year it names ("December 2026", not a day's date such as a "Checked"
 *      line) is the table's draw, and every NS&I press-release address names
 *      the draw's month and year; an exception is listed with its reason;
 *   2. no published page shows an unfilled {{name}} token outside its scripts
 *      and styles (a description is shown as it is, never through fill());
 *   3. with a scratch draw in the table, the Premium Bonds modules, their topic
 *      page and the article all follow it, except the article's NS&I source,
 *      whose title and address name the document that was read: check 1 fails
 *      on them until they are updated with the table;
 *   4. self-test: a typed month in a module's prose fails check 1.
 * Run: node scripts/test-bonds-draw.js
 */
'use strict';
var fs = require('fs');
var path = require('path');
var lessons = require('./build-lessons.js');
var everyday = require('./build-everyday.js');
var articles = require('./build-articles.js');
var index = require('./lessons-index.js');
var taxFigures = require('./tax-figures.js');

var ROOT = path.join(__dirname, '..');
var T = taxFigures.loadTax();
var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
var failures = [];
function fail(msg) { failures.push(msg); }

// A month and year named on a page that is not some other date the page has a
// reason to give: { page, text, reason }. None today.
var EXCEPTIONS = [];

// Not published (_config.yml), or not pages.
var SKIP = { '.git': 1, '.github': 1, '.claude': 1, docs: 1, scripts: 1, 'cloudflare-worker': 1, node_modules: 1, assets: 1 };
function pages(dir, out) {
  out = out || [];
  fs.readdirSync(dir).forEach(function (f) {
    var p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) { if (!SKIP[f]) pages(p, out); }
    else if (/\.html$/.test(f)) out.push(p);
  });
  return out;
}

// The months and years a page names, and the draws its NS&I press-release
// addresses name, that are not `draw`. A month and year after a day number is a
// date (a "Checked" line), not a draw.
function wrongDraws(html, draw, page) {
  var found = [];
  var re = new RegExp('(\\d{1,2}\\s+)?\\b(' + MONTHS.join('|') + ')\\s+(\\d{4})\\b', 'g'), m;
  while ((m = re.exec(html))) {
    if (m[1]) continue;
    var named = m[2] + ' ' + m[3];
    if (named === draw) continue;
    if (EXCEPTIONS.some(function (e) { return e.page === page && e.text === named; })) continue;
    found.push(named + ' (…' + html.slice(Math.max(0, m.index - 40), m.index + 30).replace(/\s+/g, ' ') + '…)');
  }
  var want = draw.split(' '), url = /nsandi\.com\/about-us\/press-releases\/(\d{4})\/([a-z]+)-/g;
  while ((m = url.exec(html))) {
    if (!(m[1] === want[1] && m[2] === want[0].toLowerCase())) found.push('a press release for ' + m[2] + ' ' + m[1] + ' (' + m[0] + ')');
  }
  return found;
}

function bondsPage(html) { return /Premium Bond/i.test(html); }

// 1 and 2: the published pages.
var checked = 0;
pages(ROOT).forEach(function (file) {
  var rel = path.relative(ROOT, file), html = fs.readFileSync(file, 'utf8');
  var shown = html.replace(/<script\b[\s\S]*?<\/script>/gi, '').replace(/<style\b[\s\S]*?<\/style>/gi, '');
  if (/\{\{\s*[A-Za-z_]/.test(shown)) fail(rel + ': shows an unfilled {{ }} token');
  if (!bondsPage(html)) return;
  checked++;
  wrongDraws(html, T.premiumBonds.draw, rel).forEach(function (w) { fail(rel + ': names ' + w + ', but the table\'s draw is ' + T.premiumBonds.draw); });
});
if (checked < 6) fail('found only ' + checked + ' pages that mention Premium Bonds; expected the four modules, their topic page and the article at least');

// 3: a scratch draw.
var SCRATCH = 'November 2099';
var scratch = JSON.parse(JSON.stringify(T));
Object.keys(T).forEach(function (k) { if (typeof T[k] === 'function') scratch[k] = T[k]; });
scratch.premiumBonds.draw = SCRATCH;
var lessonCtx = Object.assign({}, lessons.context(), { tax: scratch });
var all = index.list();
var modules = all.filter(function (e) { return e.series === 'everyday' && e.course === 'premium-bonds'; });
if (modules.length !== 4) fail('expected four Premium Bonds modules, found ' + modules.length);
modules.forEach(function (e) {
  var html = lessons.render(lessons.load(e), e, lessonCtx, all);
  var w = wrongDraws(html, SCRATCH, e.page);
  if (w.length) fail(e.page + ': with the table\'s draw set to ' + SCRATCH + ', still names ' + w.join('; '));
  if (html.indexOf(SCRATCH) === -1) fail(e.page + ': does not name the table\'s draw');
});
var topic = require('./data/everyday.js').filter(function (t) { return t.slug === 'premium-bonds'; })[0];
var topicHtml = everyday.render(topic, modules, lessonCtx);
var tw = wrongDraws(topicHtml, SCRATCH, 'everyday/premium-bonds/index.html');
if (tw.length) fail('everyday/premium-bonds/index.html: with a scratch draw, its cards still name ' + tw.join('; '));
var articleCtx = Object.assign({}, articles.context(), { tax: scratch });
articles.list().forEach(function (entry) {
  var raw = articles.load(entry);
  if (!raw.taxText || !Object.keys(raw.taxText).some(function (k) { return raw.taxText[k] === 'premiumBonds.draw'; })) return;
  // The module tiles ("Modules that teach this") are built from the build's own table
  // (lesson-links.js), which the scratch does not reach; check 1 covers them.
  var html = articles.render(raw, entry, articleCtx).replace(/<span class="fs-tile-desc">[^<]*<\/span>/g, '');
  // Only the NS&I source's own title and address may still name the old draw.
  var w = wrongDraws(html, SCRATCH, entry.page);
  var source = raw.sources && raw.sources['nsi-draw'];
  var fromSource = w.filter(function (x) { return source && (x.indexOf(source.title.slice(0, 20)) !== -1 || /^a press release/.test(x)); });
  if (!fromSource.length) fail(entry.page + ': with a scratch draw, the NS&I source no longer fails the check, so it would not be updated with the table');
  if (w.length !== fromSource.length) fail(entry.page + ': with a scratch draw, names an old draw outside its NS&I source: ' + w.filter(function (x) { return fromSource.indexOf(x) === -1; }).join('; '));
});

// 4: self-test, a typed month in a module's prose.
(function () {
  var e = modules[0], raw = lessons.load(e);
  var typed = Object.assign({}, raw, { one: raw.one + ' The November 2026 draw is the one used here.' });
  var html = lessons.render(typed, e, lessons.context(), all);
  if (!wrongDraws(html, T.premiumBonds.draw, e.page).some(function (w) { return /^November 2026/.test(w); })) fail('self-test: a typed "November 2026" in a module is not caught');
})();

if (failures.length) {
  failures.forEach(function (f) { console.error('FAIL ' + f); });
  process.exit(1);
}
console.log('Premium Bonds draw: ' + checked + ' pages name only ' + T.premiumBonds.draw + '; the modules, topic page and article follow a scratch draw; the NS&I source fails until updated.');
