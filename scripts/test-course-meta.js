#!/usr/bin/env node
/* Proves that pricing.js alone drives each course page's description tags:
 * every course has a short `meta`, each course page's description and
 * og:description (and twitter:description, if present) are it, and a `meta`
 * changed in a copy of pricing.js changes the page and nothing else.
 * Run: node scripts/test-course-meta.js
 */
'use strict';
var assert = require('assert');
var fs = require('fs');
var path = require('path');
var cards = require('./build-course-cards.js');
var jsonld = require('./build-course-jsonld.js');
var gen = require('./build-course-meta.js');

var ROOT = path.join(__dirname, '..');
var source = fs.readFileSync(path.join(ROOT, 'assets/pricing.js'), 'utf8');
var P = cards.loadPrices(source);

function read(slug) { return fs.readFileSync(path.join(ROOT, jsonld.pageFile(slug)), 'utf8'); }
function decode(s) {
  return s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
}
function contents(html, t) {
  return (html.match(gen.tagRe(t)) || []).map(function (tag) { return decode(tag.match(/\bcontent="([^"]*)"/)[1]); });
}

P.courses.forEach(function (c) {
  var file = jsonld.pageFile(c.slug);

  // 1. The course has a short meta with no "!", and a module count in it is the course's.
  assert.strictEqual(typeof c.meta, 'string', c.slug + ': meta in pricing.js');
  assert.ok(c.meta.length > 0 && c.meta.length <= 155, c.slug + ': meta is 1 to 155 characters (' + c.meta.length + ')');
  assert.ok(c.meta.indexOf('!') === -1, c.slug + ': no "!" in meta');
  var n = c.meta.match(/^(\d+) modules\b/);
  if (n) assert.strictEqual(Number(n[1]), c.modules, c.slug + ': meta says ' + n[1] + ' modules; pricing.js has ' + c.modules);

  // 2. Each description tag on the page is it, once.
  var html = read(c.slug);
  gen.TAGS.forEach(function (t) {
    var found = contents(html, t);
    if (!t.required && !found.length) return;
    assert.strictEqual(found.length, 1, file + ': one <meta ' + t.attr + '="' + t.value + '">');
    assert.strictEqual(found[0], c.meta, file + ': ' + t.value + ' is the course meta: run node scripts/build.js');
  });
  assert.strictEqual(gen.applyToHtml(html, c), html, file + ' is out of date: run node scripts/build.js');
});

// 3. Changing a meta in pricing.js changes both tags on the page, and nothing else.
var c0 = P.course('craps');
var line = 'meta: ' + JSON.stringify(c0.meta);
assert.strictEqual(source.split(line).length - 1, 1, 'test fixture: craps meta line');
var P2 = cards.loadPrices(source.replace(line, 'meta: "A new description & a \\"quoted\\" word."'));
var html = read('craps');
var next = gen.applyToHtml(html, P2.course('craps'));
gen.TAGS.filter(function (t) { return t.required; }).forEach(function (t) {
  assert.deepStrictEqual(contents(next, t), ['A new description & a "quoted" word.'], 'craps: new ' + t.value);
});
var strip = function (h) { return h.replace(/<meta\b[^>]*\b(name="description"|property="og:description"|name="twitter:description")[^>]*>/g, ''); };
assert.strictEqual(strip(next), strip(html), 'craps: nothing outside the description tags changed');

// 4. A page with a missing or doubled tag is refused.
assert.throws(function () { gen.applyToHtml(html.replace(gen.tagRe(gen.TAGS[1]), ''), c0); }, /no <meta property="og:description">/);
assert.throws(function () { gen.applyToHtml(html.replace('</head>', '<meta name="description" content="x">\n</head>'), c0); }, /2 <meta name="description">/);

console.log('course meta: ' + P.courses.length + ' course pages carry their pricing.js description; all checks passed');
