#!/usr/bin/env node
/* What every page that search engines may show must have, checked with the
 * same readers as scripts/audit-seo.js (run that for the full report).
 *
 * Every indexable page (no robots noindex):
 *   - exactly one <title>, at most TITLE_MAX characters, not shared with another page;
 *   - exactly one meta description, at most DESC_MAX characters;
 *   - a canonical link to its own address;
 *   - og:title, og:description, og:url, og:type and og:image, with og:url equal
 *     to the canonical;
 *   - at least one JSON-LD block (a page with none of its own carries the
 *     gen:page-jsonld markers, filled by scripts/build-page-jsonld.js).
 * Every page:
 *   - JSON-LD that parses, and each course page's Course offers price equal to
 *     the course's lowest tier in /assets/pricing.js;
 *   - exactly one <h1>;
 *   - no internal link to a page that does not exist;
 *   - no "coming soon": a page that is live is linked as live, and one that
 *     is not is not mentioned (labels go stale once the page is published);
 *   - the gambling and financial notices its partials require.
 * Every indexable page is linked from another page (no orphans).
 */
'use strict';
var path = require('path');
var assert = require('assert');
var fs = require('fs');
var audit = require('./audit-seo.js');
var PAGE_PARTIALS = require('./build-partials.js').PAGE_PARTIALS;

var ROOT = path.join(__dirname, '..');
var SITE = 'https://mathswins.co.uk';
var TITLE_MAX = 60, DESC_MAX = 160;
var OG = ['og:title', 'og:description', 'og:url', 'og:type', 'og:image'];

function pageProblems(p) {
  var out = [];
  if (p.comingSoon) out.push('says "coming soon" ' + p.comingSoon + ' time(s): link the live page as live, or leave out a page that does not exist');
  if (p.noindex) return out;
  if (p.titles.length !== 1) out.push(p.titles.length + ' <title> tags');
  else if (p.titles[0].length > TITLE_MAX) out.push('title is ' + p.titles[0].length + ' characters (most ' + TITLE_MAX + '): "' + p.titles[0] + '"');
  if (p.descs.length !== 1) out.push(p.descs.length + ' meta descriptions');
  else if (p.descs[0].length > DESC_MAX) out.push('description is ' + p.descs[0].length + ' characters (most ' + DESC_MAX + ')');
  var want = SITE + p.path;
  if (p.canon.length !== 1 || p.canon[0] !== want) out.push('canonical should be ' + want + ', found ' + (p.canon.join(', ') || 'none'));
  OG.forEach(function (k) { if (!p.og[k]) out.push('no ' + k); });
  if (p.og['og:url'] && p.og['og:url'] !== want) out.push('og:url ' + p.og['og:url'] + ' is not the canonical ' + want);
  if (!p.jsonld.length) out.push('no JSON-LD block: add the <!-- gen:page-jsonld --><!-- /gen:page-jsonld --> markers to its <head> and run node scripts/build.js');
  return out;
}

function sectionCount(a, title) {
  var s = a.sections.filter(function (x) { return x.title === title; })[0];
  assert.ok(s, 'audit section "' + title + '" exists');
  return s;
}

var a = audit.runAudit(ROOT);
var failures = [];
if (a.errors.length) failures = failures.concat(a.errors.map(function (e) { return 'cannot read ' + e; }));

var seen = {};
a.pages.forEach(function (p) {
  pageProblems(p).forEach(function (m) { failures.push(p.path + ': ' + m); });
  if (!p.noindex && p.titles.length === 1) {
    if (seen[p.titles[0]]) failures.push(p.path + ': same title as ' + seen[p.titles[0]]);
    seen[p.titles[0]] = p.path;
  }
});

var json = sectionCount(a, 'JSON-LD').summary;
var m = /(\d+) do not parse.*?(\d+) Course price mismatches/.exec(json);
assert.ok(m, 'JSON-LD summary has the expected shape: ' + json);
if (+m[1]) failures.push(m[1] + ' JSON-LD block(s) do not parse');
if (+m[2]) failures.push(m[2] + ' course page(s) whose JSON-LD price is not the lowest tier in pricing.js');
[['H1', 'page(s) without exactly one <h1>'], ['Internal links', 'broken internal link(s)'],
 ['Orphans', 'indexable page(s) no page links to'], ['Gambling and financial notices', 'required notice string(s) missing']]
  .forEach(function (c) {
    var s = sectionCount(a, c[0]);
    if (s.count) failures.push(s.count + ' ' + c[1] + ' (node scripts/audit-seo.js for the list)');
  });

// Self-checks: each page rule catches its fault and passes the right form.
var good = { path: '/x/', noindex: false, titles: ['A good title | MathsWins'], descs: ['A description of the right length for a search result.'],
  canon: [SITE + '/x/'], og: { 'og:title': 't', 'og:description': 'd', 'og:url': SITE + '/x/', 'og:type': 'website', 'og:image': 'i' }, jsonld: ['{}'] };
function variant(change) { var p = JSON.parse(JSON.stringify(good)); change(p); return pageProblems(p).length; }
assert.strictEqual(variant(function () {}), 0, 'a complete page passes');
assert.strictEqual(variant(function (p) { p.titles = [new Array(62).join('x')]; }), 1, 'a long title is caught');
assert.strictEqual(variant(function (p) { p.descs = [new Array(170).join('x')]; }), 1, 'a long description is caught');
assert.strictEqual(variant(function (p) { p.canon = []; }), 1, 'a missing canonical is caught');
assert.strictEqual(variant(function (p) { delete p.og['og:type']; }), 1, 'a missing og:type is caught');
assert.strictEqual(variant(function (p) { p.og['og:url'] = SITE + '/x'; }), 1, 'og:url that differs from the canonical is caught');
assert.strictEqual(variant(function (p) { p.noindex = true; p.titles = []; p.og = {}; }), 0, 'a noindex page is not held to these');
assert.strictEqual(variant(function (p) { p.jsonld = []; }), 1, 'an indexable page with no JSON-LD is caught');
assert.strictEqual(variant(function (p) { p.noindex = true; p.jsonld = []; }), 0, 'a noindex page with no JSON-LD passes');
assert.strictEqual(variant(function (p) { p.comingSoon = 1; }), 1, '"coming soon" is caught');
assert.strictEqual(audit.pageFromHtml('<p>Mortgage maths: Coming\n  Soon</p><!-- COMING SOON -->', 'x/index.html').comingSoon, 1, 'the reader counts "coming soon" in the page, across a line break, and not in a comment');
assert.strictEqual(variant(function (p) { p.noindex = true; p.titles = []; p.og = {}; p.comingSoon = 2; }), 1, '"coming soon" is caught on a noindex page too');

// Self-checks: every notice in PAGE_PARTIALS is checked. A notice with no
// NOTICE_STRINGS entry is checked for its partial's <strong> text; one with
// neither is reported as a problem, never a crash.
var standIn = function (body) { return audit.pageFromHtml('<html><head><title>t</title></head><body>' + body + '</body></html>', 'x/index.html'); };
var partials = { 'stand-in-notice': '<aside><strong>Stand-in&nbsp;notice.</strong> More text.</aside>', 'bare-notice': '<aside>No strong text.</aside>' };
var opts = function (notices) {
  var pp = {}; notices.forEach(function (n) { pp[n] = ['x/index.html']; });
  return { pagePartials: pp, strings: {}, readPartial: function (n) { return partials[n] || null; } };
};
assert.deepStrictEqual(audit.noticeStrings('stand-in-notice', {}, opts([]).readPartial), ['Stand-in notice.'], "a notice with no NOTICE_STRINGS entry takes its partial's <strong> text");
assert.strictEqual(audit.noticeCheck([standIn('<p>Stand-in notice. More text.</p>')], opts(['stand-in-notice'])).count, 0, 'the partial text on the page passes');
assert.strictEqual(audit.noticeCheck([standIn('<p>Something else.</p>')], opts(['stand-in-notice'])).count, 1, 'the partial text missing from the page is caught');
var bare = audit.noticeCheck([standIn('<p>Anything.</p>')], opts(['bare-notice', 'missing-notice']));
assert.deepStrictEqual(bare.unknown, ['bare-notice', 'missing-notice'], 'a notice with no string to check is reported');
assert.strictEqual(bare.count, 2, 'and counted as a problem');
Object.keys(PAGE_PARTIALS).forEach(function (n) {
  assert.ok(audit.noticeStrings(n, audit.NOTICE_STRINGS, function (x) { return fs.readFileSync(path.join(__dirname, 'partials', x + '.html'), 'utf8'); }), n + ': the audit knows what string to check');
});

if (failures.length) {
  failures.forEach(function (f) { console.error('FAIL ' + f); });
  console.error(failures.length + ' problem(s).');
  process.exit(1);
}
console.log('seo: ' + a.pages.length + ' pages, ' + a.pages.filter(function (p) { return !p.noindex; }).length + ' indexable; titles, descriptions, canonicals, Open Graph, JSON-LD, headings, links and notices in order');
