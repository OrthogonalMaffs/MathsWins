#!/usr/bin/env node
/* Proves that pricing.js alone drives each course page's Course JSON-LD: every
 * page's block is what the generator writes and parses, there is no other
 * Course block on the page, the price is the course's lowest tier, and a tier
 * price changed in a copy of pricing.js changes the block.
 * Run: node scripts/test-course-jsonld.js
 */
'use strict';
var assert = require('assert');
var fs = require('fs');
var path = require('path');
var cards = require('./build-course-cards.js');
var gen = require('./build-course-jsonld.js');

var ROOT = path.join(__dirname, '..');
var source = fs.readFileSync(path.join(ROOT, 'assets/pricing.js'), 'utf8');
var P = cards.loadPrices(source);

function read(slug) { return fs.readFileSync(path.join(ROOT, gen.pageFile(slug)), 'utf8'); }
function count(haystack, needle) { return haystack.split(needle).length - 1; }
function block(html) { return html.slice(html.indexOf(gen.START) + gen.START.length, html.indexOf(gen.END)); }
function outside(html) { return html.slice(0, html.indexOf(gen.START)) + html.slice(html.indexOf(gen.END)); }
function jsonIn(text) {
  var re = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g, m, out = [];
  while ((m = re.exec(text))) out.push(m[1]);
  return out;
}
function isCourse(o) { return o && [].concat(o['@type']).indexOf('Course') !== -1; }

P.courses.forEach(function (c) {
  var file = gen.pageFile(c.slug);
  var html = read(c.slug);

  // 1. One marker pair in the <head>, whose contents are the generator's output and parse.
  assert.strictEqual(count(html, gen.START), 1, file + ': one COURSE-JSONLD:START');
  assert.strictEqual(count(html, gen.END), 1, file + ': one COURSE-JSONLD:END');
  assert.ok(html.indexOf(gen.END) < html.indexOf('</head>'), file + ': the block is in the <head>');
  assert.strictEqual(gen.applyToHtml(html, c), html, file + ' is out of date: run node scripts/build.js');
  var inside = jsonIn(block(html));
  assert.strictEqual(inside.length, 1, file + ': one ld+json script in the block');
  var data = JSON.parse(inside[0]);
  assert.ok(isCourse(data), file + ': the block is a Course');

  // 2. No other Course block on the page.
  jsonIn(outside(html)).forEach(function (text) {
    var o; try { o = JSON.parse(text); } catch (e) { return; }
    [].concat(o, o['@graph'] || []).forEach(function (x) {
      assert.ok(!isCourse(x), file + ': a Course JSON-LD block outside the generated one');
    });
  });

  // 3. The price is the lowest tier in pricing.js, and the name and description are the course's.
  var lowest = Math.min.apply(null, Object.keys(c.tiers).map(function (t) { return c.tiers[t]; }));
  assert.strictEqual(data.offers.price, lowest.toFixed(2), file + ': price is the lowest tier');
  assert.strictEqual(data.offers.priceCurrency, 'GBP', file + ': GBP');
  assert.strictEqual(data.name, cards.titleCase(c.name), file + ': name');
  assert.strictEqual(data.description, c.desc, file + ': description');
  assert.strictEqual(data.provider['@type'], 'Organization', file + ': provider is an Organization');
});

// 4. Changing a tier price in pricing.js changes the generated block, and nothing outside it.
var c0 = P.course('roulette');
var oldTier = "slug: 'roulette'" + source.split("slug: 'roulette'")[1].split('tiers: { full: ' + c0.tiers.full + ' }')[0] + 'tiers: { full: ' + c0.tiers.full + ' }';
assert.strictEqual(count(source, oldTier), 1, 'test fixture: roulette tiers line');
var P2 = cards.loadPrices(source.replace(oldTier, oldTier.replace('full: ' + c0.tiers.full, 'full: 7.5')));
var html = read('roulette');
var next = gen.applyToHtml(html, P2.course('roulette'));
assert.strictEqual(JSON.parse(jsonIn(block(next))[0]).offers.price, '7.50', 'roulette: new price in the block');
assert.strictEqual(outside(next), outside(html), 'roulette: nothing outside the block changed');

console.log('course JSON-LD: ' + P.courses.length + ' course pages match pricing.js; all checks passed');
