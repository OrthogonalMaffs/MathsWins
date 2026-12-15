#!/usr/bin/env node
/* The Everyday Maths hub, everyday/index.html, as scripts/build-everyday-hub.js
 * writes it:
 *   - its cards are the generator's output: one per topic in
 *     scripts/data/everyday.js, in that order, each linking to its topic page
 *     and showing its module count;
 *   - no card says "Interactive" or carries a card-stats block;
 *   - the tax year in the disclaimer is the tax table's;
 *   - a topic's description changed in everyday.js leaves the hub out of date,
 *     so `node scripts/build.js --check` fails until the build is run.
 */
'use strict';
var assert = require('assert');
var fs = require('fs');
var path = require('path');
var hub = require('./build-everyday-hub.js');
var taxFigures = require('./tax-figures.js');

var ROOT = path.join(__dirname, '..');
var html = fs.readFileSync(path.join(ROOT, hub.FILE), 'utf8');
var topics = hub.loadTopics();
var year = taxFigures.loadTax().year;

assert.strictEqual(hub.applyToHtml(html, topics, year), html, hub.FILE + ' is the generator\'s output: run node scripts/build.js');

var cards = html.slice(html.indexOf(hub.CARDS_START) + hub.CARDS_START.length, html.indexOf(hub.CARDS_END));
var links = [];
cards.replace(/<a href="([^"]*)" class="course-card">/g, function (m, href) { links.push(href); });
assert.deepStrictEqual(links, topics.map(function (t) { return '/everyday/' + t.slug + '/'; }), 'one card per topic in everyday.js, in order, each linking to its topic page');
assert.strictEqual((html.match(/class="course-card"/g) || []).length, topics.length, 'no card outside the generated block');
topics.forEach(function (t) {
  assert.ok(fs.existsSync(path.join(ROOT, 'everyday', t.slug, 'index.html')), t.slug + ': its topic page exists');
  assert.ok(cards.indexOf('<a href="/everyday/' + t.slug + '/" class="course-card">\n    <div class="card-eyebrow">' + t.modules + ' modules · free</div>') !== -1, t.slug + ': the card shows its module count');
});
assert.ok(!/Interactive/i.test(cards), 'no card says "Interactive"');
assert.ok(cards.indexOf('card-stats') === -1, 'no card carries a card-stats block');

var shown = html.slice(html.indexOf(hub.YEAR_START) + hub.YEAR_START.length, html.indexOf(hub.YEAR_END));
assert.strictEqual(shown, year, 'the disclaimer shows the tax table\'s year');

// A changed description reaches the hub only through the build.
var changed = topics.map(function (t, i) { return i ? t : Object.assign({}, t, { description: t.description + ' More.' }); });
assert.notStrictEqual(hub.applyToHtml(html, changed, year), html, 'a changed description leaves the hub out of date');
assert.notStrictEqual(hub.applyToHtml(html, topics, 'another year'), html, 'a changed tax year leaves the hub out of date');
assert.ok(hub.card({ slug: 'x', modules: 2, title: 'A & B', description: '<b>' }).indexOf('&lt;b&gt;') !== -1, 'a description is escaped');
assert.throws(function () { hub.applyToHtml('<p>no markers</p>', topics, year); }, /EVERYDAY-CARDS/, 'a hub without its markers is refused');

console.log('everyday hub: ' + topics.length + ' cards from everyday.js, tax year ' + year);
