#!/usr/bin/env node
/* Proves that every Stripe Payment Link is written in one place, assets/pricing.js:
 *   1. every course has one link for each of its tiers and no other, and
 *      pricing.js has the two Premium links;
 *   2. every link is a plain buy.stripe.com Payment Link, and no two keys share one;
 *   3. outside pricing.js, the Worker (which keeps a copy, checked by
 *      cloudflare-worker/test-price-map.mjs), docs/ and the generator and this
 *      test, buy.stripe.com appears only as the href of an <a> with data-link,
 *      which scripts/build-pay-links.js writes from pricing.js;
 *   4. self-tests: an untagged link planted in a copy of a page is caught, by
 *      this test's scan and by the generator, and a link changed in a copy of
 *      pricing.js changes the page's href and nothing else.
 * Run: node scripts/test-pay-links.js
 */
'use strict';
var assert = require('assert');
var fs = require('fs');
var path = require('path');
var cards = require('./build-course-cards.js');
var gen = require('./build-pay-links.js');

var ROOT = path.join(__dirname, '..');
var P = cards.loadPrices();
var LINK = /^https:\/\/buy\.stripe\.com\/[A-Za-z0-9]+$/;

// 1 and 2. pricing.js's links.
var seen = {};
function checkLink(key, url) {
  assert.ok(LINK.test(url), key + ': not a Payment Link: ' + url);
  assert.ok(!seen[url], key + ' and ' + seen[url] + ' share the link ' + url);
  seen[url] = key;
}
assert.ok(P.links, 'pricing.js has no links');
assert.deepStrictEqual(Object.keys(P.links).sort(), ['annual', 'lifetime'], 'pricing.js links are annual and lifetime');
checkLink('annual', P.links.annual);
checkLink('lifetime', P.links.lifetime);
P.courses.forEach(function (c) {
  assert.ok(c.links, c.slug + ': no links in pricing.js');
  assert.deepStrictEqual(Object.keys(c.links).sort(), Object.keys(c.tiers).sort(), c.slug + ': links has exactly the keys of tiers');
  Object.keys(c.links).forEach(function (t) { checkLink(c.slug + '.' + t, c.links[t]); });
});

// 3. No payment link anywhere else, except as a tagged href.
var ALLOWED = {
  'assets/pricing.js': 1,
  'cloudflare-worker/worker.js': 1,
  'scripts/build-pay-links.js': 1,
  'scripts/test-pay-links.js': 1
};
var SKIP_DIRS = { '.git': 1, 'node_modules': 1, 'docs': 1 };
var BINARY = /\.(png|jpe?g|gif|webp|ico|woff2?|ttf|otf|eot|pdf|zip)$/i;

// Problems in one file's text: buy.stripe.com left over once every tagged
// link's href is taken out.
function strays(text, file) {
  var rest = text.replace(/<a\b[^>]*>/gi, function (tag) {
    return /\sdata-link="[^"]*"/.test(tag) ? tag.replace(/\shref="[^"]*"/, '') : tag;
  });
  var n = rest.split('buy.stripe.com').length - 1;
  return n ? [file + ': ' + n + ' payment link(s) not written by scripts/build-pay-links.js'] : [];
}

function walk(dir, rel, out) {
  fs.readdirSync(dir, { withFileTypes: true }).forEach(function (e) {
    var r = rel ? rel + '/' + e.name : e.name;
    if (e.isDirectory()) { if (!SKIP_DIRS[e.name]) walk(path.join(dir, e.name), r, out); }
    else if (!BINARY.test(e.name) && !ALLOWED[r]) out.push(r);
  });
  return out;
}

var problems = [], tagged = 0;
walk(ROOT, '', []).forEach(function (file) {
  var text = fs.readFileSync(path.join(ROOT, file), 'utf8');
  problems = problems.concat(strays(text, file));
  tagged += (text.match(/<a\b[^>]*\sdata-link="[^"]*"[^>]*>/gi) || []).length;
});
assert.deepStrictEqual(problems, [], 'payment links outside pricing.js:\n' + problems.join('\n'));

// 4. Self-tests on a copy of a page.
var page = 'academy/craps/index.html';
var html = fs.readFileSync(path.join(ROOT, page), 'utf8');
assert.deepStrictEqual(strays(html, page), [], page + ' is clean');
var planted = html.replace('</main>', '<a href="https://buy.stripe.com/abc123">Buy</a></main>');
assert.notStrictEqual(planted, html, 'self-test: the plant went in');
assert.strictEqual(strays(planted, page).length, 1, 'self-test: an untagged link planted in a page is caught by the scan');
assert.ok(gen.applyToHtml(planted, P, page).problems.length > 0, 'self-test: an untagged link planted in a page is caught by the generator');
var unknown = html.replace('data-link="craps.full"', 'data-link="craps.pro"');
assert.ok(gen.applyToHtml(unknown, P, page).problems.length > 0, 'self-test: an unknown data-link key is refused');

var src = fs.readFileSync(path.join(ROOT, 'assets/pricing.js'), 'utf8');
var moved = 'https://buy.stripe.com/testOnly0000';
var P2 = cards.loadPrices(src.replace(P.course('craps').links.full, moved));
var r = gen.applyToHtml(html, P2, page);
assert.deepStrictEqual(r.problems, []);
assert.strictEqual(r.html, html.split(P.course('craps').links.full).join(moved), 'self-test: a link changed in pricing.js changes the page\'s href and nothing else');
assert.strictEqual(gen.applyToHtml(html, P, page).html, html, 'the page matches pricing.js');

console.log('OK: ' + (Object.keys(seen).length) + ' payment links, each in pricing.js once; ' + tagged + ' tagged links on the pages and no other; self-tests caught a planted link, an unknown key and a changed link.');
