#!/usr/bin/env node
/* Proves that pricing.js alone drives the "More in the Academy" tiles on every
 * course page: each course has a short tile and three valid related courses,
 * every page's block is what the generator writes, no tile is written by hand
 * outside it, and a change to a course's tile in a copy of pricing.js reaches
 * every page that relates to it. Run: node scripts/test-related-tiles.js
 */
'use strict';
var assert = require('assert');
var fs = require('fs');
var path = require('path');
var cards = require('./build-course-cards.js');
var gen = require('./build-related-tiles.js');

var ROOT = path.join(__dirname, '..');
var source = fs.readFileSync(path.join(ROOT, 'assets/pricing.js'), 'utf8');
var P = cards.loadPrices(source);
var slugs = P.courses.map(function (c) { return c.slug; });

function read(slug) { return fs.readFileSync(path.join(ROOT, gen.pageFile(slug)), 'utf8'); }
function count(haystack, needle) { return haystack.split(needle).length - 1; }
function outside(html) { return html.slice(0, html.indexOf(gen.START)) + html.slice(html.indexOf(gen.END)); }
function block(html) { return html.slice(html.indexOf(gen.START), html.indexOf(gen.END)); }

// 1. Every course has a tile and three valid, distinct related courses, none itself.
P.courses.forEach(function (c) {
  assert.strictEqual(typeof c.tile, 'string', c.slug + ': no tile');
  assert.ok(c.tile.length > 0 && c.tile.length <= 120, c.slug + ': tile must be 1 to 120 characters (is ' + c.tile.length + ')');
  assert.strictEqual(c.tile.indexOf('!'), -1, c.slug + ': tile has "!"');
  assert.ok(Array.isArray(c.related) && c.related.length === 3, c.slug + ': related must list three courses');
  c.related.forEach(function (r, i) {
    assert.ok(slugs.indexOf(r) !== -1, c.slug + ': related ' + r + ' is not a course');
    assert.notStrictEqual(r, c.slug, c.slug + ': relates to itself');
    assert.strictEqual(c.related.indexOf(r), i, c.slug + ': related ' + r + ' twice');
  });
});

// 2. Every course page has one marker pair, inside its one fs-tiles block, whose
//    contents are the generator's output; no tile link sits outside the markers.
P.courses.forEach(function (c) {
  var html = read(c.slug);
  var file = gen.pageFile(c.slug);
  assert.strictEqual(count(html, gen.START), 1, file + ': one RELATED-TILES:START');
  assert.strictEqual(count(html, gen.END), 1, file + ': one RELATED-TILES:END');
  assert.strictEqual(count(html, '<div class="fs-tiles">'), 1, file + ': one fs-tiles block');
  var tiles = html.indexOf('<div class="fs-tiles">');
  assert.ok(tiles < html.indexOf(gen.START) && html.indexOf('</div>', tiles) > html.indexOf(gen.END), file + ': markers sit inside <div class="fs-tiles">');
  assert.strictEqual(gen.applyToHtml(html, P, c), html, file + ' is out of date: run node scripts/build.js');
  assert.strictEqual(count(outside(html), 'class="fs-tile"'), 0, file + ': a hand-written fs-tile outside the generated block');
  assert.strictEqual(count(block(html), 'class="fs-tile"'), 3, file + ': three tiles');
});

// 3. Changing one course's tile in pricing.js changes it on every page that relates to it, and nothing else.
var target = P.course('roulette');
var oldTile = 'tile: ' + JSON.stringify(target.tile);
assert.strictEqual(count(source, oldTile), 1, 'test fixture: roulette tile line');
var P2 = cards.loadPrices(source.replace(oldTile, 'tile: "TEST-TILE-1"'));
var reached = 0;
P.courses.forEach(function (c) {
  var html = read(c.slug);
  var next = gen.applyToHtml(html, P2, c);
  var relates = c.related.indexOf('roulette') !== -1;
  assert.strictEqual(block(next).indexOf('TEST-TILE-1') !== -1, relates, gen.pageFile(c.slug) + ': new tile shown exactly where the page relates to roulette');
  if (relates) assert.strictEqual(block(next).indexOf(cards.esc(target.tile)), -1, gen.pageFile(c.slug) + ': old tile gone');
  assert.strictEqual(outside(next), outside(html), gen.pageFile(c.slug) + ': nothing outside the generated block changed');
  if (relates) reached++;
});
assert.ok(reached > 0, 'test fixture: some course relates to roulette');

// 4. The generator refuses a bad related list.
function refuses(related, why) {
  var c = { slug: 'poker', name: 'POKER SCHOOL', related: related };
  assert.throws(function () { gen.renderTiles(P, c); }, why);
}
refuses(['poker', 'lottery', 'slots'], 'a course relating to itself');
refuses(['lottery', 'lottery', 'slots'], 'a repeated course');
refuses(['lottery', 'nope', 'slots'], 'an unknown course');
refuses(['lottery', 'slots'], 'two courses');

console.log('related tiles: ' + P.courses.length + ' course pages match pricing.js; all checks passed');
