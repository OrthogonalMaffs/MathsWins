#!/usr/bin/env node
/* Article pages (learn/<slug>/index.html) are built by scripts/build-articles.js
 * from scripts/data/articles/<slug>.js to the standard in
 * .claude/rules/article-standard.md. For every article there is, this test
 * fails if
 *   1. the page on disk is not what the builder makes from the content file;
 *   2. a number is typed inside a maths box, or a figure on the page differs
 *      from the same sum worked out again here, by different code
 *      (scripts/content-checks.js, shared with the lesson test); or a line of
 *      working does not give the result it shows, at the article's figures or
 *      with any input nudged; or a maths-box line is too long for a phone;
 *   3. a figure whose direction is said in words has no declared sign;
 *   4. an amount of money or a percentage is typed in the prose instead of
 *      named ({{name}}), so it could not follow a changed input or tax year;
 *   5. a citation has no source on the page, or the sources list is not the
 *      one the content file gives;
 *   6. the page styles itself, or links stylesheets other than the shared ones;
 *   7. it lacks a page partial, carries a notice other than those PAGE_PARTIALS
 *      lists for it, or lacks part of the head (title under 60 characters,
 *      description under 155, canonical, Open Graph, parseable Article
 *      JSON-LD, and FAQPage JSON-LD matching the questions); or is missing
 *      from the sitemap;
 *   8. its text uses a marketing phrase or tells the reader what to do
 *      (scripts/marketing-phrases.js).
 *
 * Run from the repo root:  node scripts/test-articles.js
 */
'use strict';
var fs = require('fs');
var path = require('path');
var assert = require('assert');
var builder = require('./build-articles.js');
var partialsGen = require('./build-partials.js');
var contentChecks = require('./content-checks.js');
var phrases = require('./marketing-phrases.js');

var ROOT = path.join(__dirname, '..');
var read = function (rel) { return fs.readFileSync(path.join(ROOT, rel), 'utf8'); };
var SHEETS = ['/assets/fonts/fonts.css', '/assets/four-signs.css', '/assets/maths-box.css', '/assets/lesson.css'];

// Every block of an article, depth first.
function articleBlocks(article, fn) {
  (article.sections || []).forEach(function (s) { contentChecks.walk(s.body, fn, null); });
}

// Every string in the content file a reader sees, with where it is.
function visibleTexts(article) {
  var out = [];
  (function walk(x, where) {
    if (typeof x === 'string') return out.push([where, x]);
    if (Array.isArray(x)) return x.forEach(function (v, i) { walk(v, where + '[' + i + ']'); });
    if (x && typeof x === 'object') Object.keys(x).forEach(function (k) { walk(x[k], where + '.' + k); });
  })({ title: article.title, description: article.description, sub: article.sub, one: article.one, sections: article.sections, faq: article.faq, closing: article.closing }, 'article');
  return out.filter(function (t) { return typeof t[1] === 'string'; });
}

// 4. Money and percentages are named, never typed, in anything a reader sees.
function typedProseProblems(article) {
  var out = [];
  visibleTexts(article).forEach(function (t) {
    var bare = t[1].replace(/\{\{[^}]*\}\}/g, ' ').replace(/<[^>]+>/g, ' ');
    var m = /£\s?\d[\d,.]*|\d[\d,.]*\s?%|\b\d[\d,.]*p\b/.exec(bare);
    if (m) out.push(t[0] + ': "' + m[0] + '" is typed; name the figure ({{name}}) so it follows the inputs and the tax year');
  });
  return out;
}

// 5. Citations and the sources list.
function sourceProblems(raw, html) {
  var out = [], order;
  try { order = builder.citationOrder(raw); } catch (e) { return [e.message]; }
  var cited = (html.match(/<sup><a href="#src-([a-z0-9-]+)">/g) || []).map(function (s) { return /#src-([a-z0-9-]+)/.exec(s)[1]; });
  cited.forEach(function (k) { if (html.indexOf('<li id="src-' + k + '">') === -1) out.push('a citation to ' + k + ' has no entry in the sources list'); });
  order.forEach(function (k) { if (cited.indexOf(k) === -1) out.push('source ' + k + ' is listed but never cited on the page'); });
  var listed = (html.match(/<li id="src-[a-z0-9-]+">/g) || []).length;
  if (listed !== order.length) out.push('the sources list has ' + listed + ' entries; the content file cites ' + order.length);
  return out;
}

// 7. Partials, notices and the head.
function pageProblems(raw, html, entry, partials, sitemap) {
  var out = [];
  var count = function (s) { return html.split(s).length - 1; };
  partialsGen.REQUIRED.forEach(function (name) { if (count(partialsGen.open(name)) !== 1) out.push('needs exactly one ' + partialsGen.open(name) + ' block'); });
  Object.keys(partialsGen.PAGE_PARTIALS).forEach(function (name) {
    var listed = partialsGen.PAGE_PARTIALS[name].indexOf(entry.page) !== -1;
    var has = count(partialsGen.open(name)) === 1 && html.indexOf(partials[name] || '\u0000') !== -1;
    if (listed && !has) out.push('PAGE_PARTIALS gives this article the ' + name + ', which the page lacks');
    if (!listed && count(partialsGen.open(name)) !== 0) out.push('the page carries a ' + name + ' that PAGE_PARTIALS does not give it');
  });
  partialsGen.lint(html, partials, entry.page).forEach(function (p) { out.push(p); });
  var url = 'https://mathswins.co.uk' + entry.url;
  var title = (/<title>([^<]*)<\/title>/.exec(html) || [])[1] || '';
  var desc = (/<meta name="description" content="([^"]*)">/.exec(html) || [])[1] || '';
  if (!/ \| MathsWins$/.test(title) || title.length >= 60) out.push('title must end "| MathsWins" and be under 60 characters: "' + title + '"');
  if (!desc || desc.length >= 155) out.push('meta description must be present and under 155 characters');
  ['<link rel="canonical" href="' + url + '">', '<meta property="og:url" content="' + url + '">', '<meta property="og:title"', '<meta property="og:description"', '<meta property="og:image"', '<meta name="twitter:card"']
    .forEach(function (tag) { if (count(tag) !== 1) out.push('head needs exactly one ' + tag); });
  if (count('<h1>') !== 1) out.push('the page needs exactly one h1');
  if (count('<script src="/assets/pricing.js"></script>\n<script src="/auth/mw-auth.js"></script>') !== 1) out.push('the page must load /assets/pricing.js then /auth/mw-auth.js, for the top bar and sign-in');
  if (/<meta[^>]*name="robots"[^>]*noindex/i.test(html)) out.push('an article must be indexable');
  if (sitemap.indexOf('<loc>' + url + '</loc>') === -1) out.push('the article is not in sitemap.xml');
  var lds = [], re = /<script type="application\/ld\+json">\n([^\n]*)\n<\/script>/g, m;
  while ((m = re.exec(html))) { try { lds.push(JSON.parse(m[1])); } catch (e) { out.push('JSON-LD that is not valid JSON'); } }
  var art = lds.filter(function (d) { return d['@type'] === 'Article'; })[0];
  if (!art || art.url !== url) out.push('needs Article JSON-LD whose url is the page');
  var faq = lds.filter(function (d) { return d['@type'] === 'FAQPage'; })[0];
  var questions = (raw.faq || []).length;
  if (questions && (!faq || faq.mainEntity.length !== questions)) out.push('FAQPage JSON-LD must hold the ' + questions + ' questions the page asks');
  if (!questions && faq) out.push('FAQPage JSON-LD on a page with no questions');
  if (/<a\b[^>]*href="#?"/.test(html)) out.push('an empty link');
  return out;
}

// 8. Marketing and advice, in what a visitor reads.
function phraseProblems(html) {
  var main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
  var text = main.replace(/<script[\s\S]*?<\/script>|<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, ' ').toLowerCase();
  var out = [];
  phrases.BANNED.concat(phrases.ADVICE).forEach(function (p) { if (text.indexOf(p.toLowerCase()) !== -1) out.push('the page says "' + p + '": no marketing language, and no telling the reader what to do'); });
  return out;
}

// ---------------------------------------------------------------------------
// Every article
// ---------------------------------------------------------------------------

var articles = builder.list();
var ctx = builder.context();
var partials = partialsGen.loadPartials();
var sitemap = read('sitemap.xml');
var failures = [], working = 0, nudged = 0, figures = 0;

articles.forEach(function (entry) {
  var raw = builder.load(entry);
  var fail = function (p) { failures.push(entry.page + ': ' + p); };
  assert.ok(fs.existsSync(path.join(ROOT, entry.page)), entry.page + ' has not been built: run node scripts/build.js');
  var html = read(entry.page);
  if (builder.render(raw, entry, ctx) !== html) fail('differs from what scripts/build-articles.js makes: run node scripts/build.js');

  var article = builder.withTax(raw, ctx.tax);
  var order = builder.citationOrder(raw);
  var checks = contentChecks.make({ blocks: articleBlocks, prepare: builder.prepare(order, article) });
  checks.mathsProblems(article, html).forEach(fail);
  checks.lineLengthProblems(html).forEach(fail);
  var n = checks.nudgedWorkingProblems(article, []);
  n.problems.forEach(fail);
  nudged += n.checked;
  checks.signProblems(article).forEach(fail);
  figures += Object.keys(article.results).length;
  typedProseProblems(raw).forEach(fail);
  sourceProblems(raw, html).forEach(fail);
  contentChecks.styleProblems(html, partials, SHEETS).forEach(fail);
  pageProblems(raw, html, entry, partials, sitemap).forEach(fail);
  phraseProblems(html).forEach(fail);
  working += checks.stats.workingChecked;

  // The checks bite on this very page.
  var firstMb = /<div class="mb">[\s\S]*?<\/div>/.exec(html);
  if (firstMb) assert.ok(checks.mathsProblems(article, html.replace(firstMb[0], firstMb[0].replace(/\d(?=\D*<\/div>$)/, function (d) { return String((Number(d) + 1) % 10); }))).length >= 1, entry.slug + ': a changed digit in a maths box is caught');
  var mbTyped = JSON.parse(JSON.stringify(article)); var seenMb = false;
  articleBlocks(mbTyped, function (b) { if (!seenMb && b && b.mb) { b.mb[b.mb.length - 1] += ' + 2'; seenMb = true; } });
  if (seenMb) assert.ok(checks.mathsProblems(mbTyped, html).some(function (p) { return /a number is typed in a maths box/.test(p); }), entry.slug + ': a number typed in a maths box is caught');
  var typed = JSON.parse(JSON.stringify(raw)); typed.sections[0].body.push('It costs £3,000 a year.');
  assert.ok(typedProseProblems(typed).length >= 1, entry.slug + ': a typed amount in the prose is caught');
  var uncited = JSON.parse(JSON.stringify(raw)); uncited.sections[0].body.push('A claim.^[nowhere]');
  assert.throws(function () { builder.render(uncited, entry, ctx); }, /cites a source that is not in sources/, entry.slug + ': a citation without a source is refused');
  assert.ok(phraseProblems(html.replace('</main>', '<p>This is a no-brainer.</p></main>')).length >= 1, entry.slug + ': advice wording is caught');
  assert.ok(pageProblems(raw, html.replace(partialsGen.open('cookie-banner'), '<!-- gone -->'), entry, partials, sitemap).length >= 1, entry.slug + ': a missing partial is caught');
  if (raw.taxYear) {
    var stale = JSON.parse(JSON.stringify(raw)); stale.taxYear = '2019/20';
    assert.throws(function () { builder.render(stale, entry, ctx); }, /tax table is for/, entry.slug + ': a taxYear the table has moved past is refused');
  }
  // Text from the table follows the table: a changed entry in a scratch copy changes the page, as
  // often as the content file writes it; and the content never types the table's text itself (its
  // sources and checked date, which name what was read and when, aside).
  Object.keys(raw.taxText || {}).forEach(function (name) {
    var scratch = JSON.parse(JSON.stringify(ctx.tax)), p = raw.taxText[name].split('.'), o = scratch;
    p.slice(0, -1).forEach(function (k) { o = o[k]; });
    o[p[p.length - 1]] = 'Scratch 2099';
    var page = builder.render(raw, entry, Object.assign({}, ctx, { tax: scratch }));
    var uses = (JSON.stringify(raw).match(new RegExp('\\{\\{\\s*' + name + '\\s*\\}\\}', 'g')) || []).length;
    assert.ok(uses > 0, entry.slug + ': names ' + name + ' under taxText but never writes {{' + name + '}}');
    // The FAQ is written twice, on the page and in its FAQPage JSON-LD.
    var faqUses = (JSON.stringify(raw.faq || []).match(new RegExp('\\{\\{\\s*' + name + '\\s*\\}\\}', 'g')) || []).length;
    assert.strictEqual(page.split('Scratch 2099').length - 1, uses + faqUses, entry.slug + ': {{' + name + '}} follows ' + raw.taxText[name] + ' when the table changes');
    var now = builder.withTax(raw, ctx.tax).taxTexts[name];
    var words = JSON.stringify(Object.assign({}, raw, { sources: null, checked: null }));
    if (words.indexOf(now) !== -1) fail('types "' + now + '", which the table holds as ' + raw.taxText[name] + ': write {{' + name + '}}');
  });
  if (raw.tax && Object.keys(raw.tax).length) {
    var both = JSON.parse(JSON.stringify(raw)); var name = Object.keys(raw.tax)[0]; both.inputs[name] = 1;
    assert.throws(function () { builder.render(both, entry, ctx); }, /both typed in inputs and named under tax/, entry.slug + ': a tax figure typed as an input is refused');
  }
});

// The Learn index: its cards are the generator's, and every article has exactly one.
(function () {
  var hub = read(builder.HUB), loaded = articles.map(builder.load);
  if (builder.hubHtml(hub, loaded) !== hub) failures.push(builder.HUB + ': the cards differ from what scripts/build-articles.js makes: run node scripts/build.js');
  articles.forEach(function (e) {
    var n = hub.split('<a href="/learn/' + e.slug + '/" class="article-card">').length - 1;
    if (n !== 1) failures.push(builder.HUB + ': ' + n + ' cards for ' + e.slug + '; there must be one');
  });
  var cardLinks = (hub.match(/<a href="\/learn\/([a-z0-9-]+)\/" class="article-card">/g) || []).length;
  phraseProblems(hub).forEach(function (p) { failures.push(builder.HUB + ': ' + p); });
  if (cardLinks !== articles.length) failures.push(builder.HUB + ': ' + cardLinks + ' cards for ' + articles.length + ' articles');
  var noTopic = JSON.parse(JSON.stringify(loaded)); delete noTopic[0].hub;
  assert.throws(function () { builder.hubHtml(hub, noTopic); }, /hub needs a topic/, 'an article without a hub entry is refused');
})();

if (failures.length) {
  console.error('Articles: built from content files to the article standard (.claude/rules/article-standard.md).\n  ' + failures.join('\n  '));
  process.exit(1);
}
console.log('articles: ' + articles.length + ' article page(s) match their content, with ' + figures + ' figure(s) worked out again, ' + working + ' line(s) of working reproducing the result shown, ' + nudged + ' check(s) of working with an input moved, sources cited, shared styles and partials, and no marketing or advice wording');
