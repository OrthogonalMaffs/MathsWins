#!/usr/bin/env node
/* Proves that pricing.js alone drives the course cards on every page:
 * edit a module count and a description in a copy of pricing.js, regenerate each
 * page in memory, and check both pages changed and nothing outside the
 * generated block did. Run: node scripts/test-course-cards.js
 */
'use strict';
var assert = require('assert');
var fs = require('fs');
var path = require('path');
var gen = require('./build-course-cards.js');

var ROOT = path.join(__dirname, '..');
var source = fs.readFileSync(path.join(ROOT, 'assets/pricing.js'), 'utf8');
var P = gen.loadPrices(source);

function outside(html) {
  return html.slice(0, html.indexOf(gen.START)) + html.slice(html.indexOf(gen.END));
}
function block(html) {
  return html.slice(html.indexOf(gen.START), html.indexOf(gen.END));
}
function count(haystack, needle) { return haystack.split(needle).length - 1; }

// 1. The committed pages are what the generator produces, and list every course once.
gen.PAGES.forEach(function (page) {
  var html = fs.readFileSync(path.join(ROOT, page.file), 'utf8');
  assert.strictEqual(gen.applyToHtml(html, P, page), html, page.file + ' is out of date');
  P.courses.forEach(function (c) {
    assert.strictEqual(count(block(html), 'href="/academy/' + c.slug + '/"'), 1, page.file + ': one card for ' + c.slug);
    assert.strictEqual(count(outside(html), 'href="/academy/' + c.slug + '/" class="' + page.classes.card + '"'), 0, page.file + ': hand-written card for ' + c.slug);
  });
  assert.strictEqual(count(block(html), 'class="' + page.classes.card + '"'), P.courses.length, page.file + ': card count');
});

// 2. Change one module count and one description in pricing.js only.
var lottery = P.course('lottery');
var oldModules = "slug: 'lottery', name: \"LOTTERY MATHS\", accent: '#facc15', modules: " + lottery.modules + ',';
var oldDesc = 'desc: ' + JSON.stringify(lottery.desc);
assert.strictEqual(count(source, oldModules), 1, 'test fixture: lottery modules line');
assert.strictEqual(count(source, oldDesc), 1, 'test fixture: lottery description');
var edited = source.replace(oldModules, oldModules.replace('modules: ' + lottery.modules, 'modules: 97')).replace(oldDesc, 'desc: "TEST-DESC-1"');
var P2 = gen.loadPrices(edited);

gen.PAGES.forEach(function (page) {
  var html = fs.readFileSync(path.join(ROOT, page.file), 'utf8');
  var next = gen.applyToHtml(html, P2, page);
  assert.ok(block(next).indexOf('97 modules') !== -1, page.file + ': new module count shown');
  assert.strictEqual(block(next).indexOf(lottery.modules + ' modules · Single tier'), -1, page.file + ': old lottery module count gone');
  assert.ok(block(next).indexOf('TEST-DESC-1') !== -1, page.file + ': new description shown');
  assert.strictEqual(block(next).indexOf(gen.esc(lottery.desc)), -1, page.file + ': old lottery description gone');
  assert.strictEqual(outside(next), outside(html), page.file + ': nothing outside the generated block changed');
});

// 3. No course carries `stats`: nothing shows them, and a second copy of course
//    facts (module counts, unsourced figures) would drift.
P.courses.forEach(function (c) {
  assert.ok(!Object.prototype.hasOwnProperty.call(c, 'stats'), c.slug + ': `stats` in pricing.js (unused; removed 13 Dec 2026)');
});

// 4. Both pages carry the same course data: same slugs, names, eyebrows, descriptions, prices, in the same order.
function data(page) {
  var html = block(fs.readFileSync(path.join(ROOT, page.file), 'utf8'));
  var k = page.classes;
  function all(cls) {
    var re = new RegExp('<div class="' + cls + '"[^>]*>([^<]*)</div>', 'g'), m, out = [];
    while ((m = re.exec(html))) out.push(m[1]);
    return out;
  }
  return { hrefs: html.match(/href="[^"]+"/g), eyebrow: all(k.eyebrow), title: all(k.title), desc: all(k.desc), price: all(k.price) };
}
assert.deepStrictEqual(data(gen.PAGES[0]), data(gen.PAGES[1]), 'homepage and hub show the same course data');

console.log('course cards: all checks passed');
