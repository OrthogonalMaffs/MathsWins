#!/usr/bin/env node
/* Proves that every moved address forwards, and that nothing on the site
 * still points at an old one:
 *   1. each entry in scripts/data/redirects.js has its forwarding page, which
 *      is noindex and both refreshes and points its canonical to the entry's `to`,
 *      and is exactly what scripts/build-redirects.js writes;
 *   2. each `to` has a page and is in sitemap.xml; no `from` is in sitemap.xml;
 *   3. no published file other than the forwarding pages links to a `from`;
 *   4. self-tests: a broken `to`, a chain and a link to a `from` are caught.
 * Run: node scripts/test-redirects.js
 */
'use strict';
var assert = require('assert');
var fs = require('fs');
var path = require('path');
var gen = require('./build-redirects.js');
var partialsGen = require('./build-partials.js');
var sitemapGen = require('./build-sitemap.js');

var ROOT = path.join(__dirname, '..');
var SITE = 'https://mathswins.co.uk';
var list = gen.load();
var partials = partialsGen.loadPartials();
var sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');

assert.deepStrictEqual(gen.problems(list, ROOT), [], 'the table is sound');

// 1 and 2.
list.forEach(function (r) {
  var file = path.join(ROOT, gen.pageFile(r.from));
  assert.ok(fs.existsSync(file), r.from + ': no forwarding page');
  var html = fs.readFileSync(file, 'utf8');
  assert.strictEqual(html, gen.render(r, partials), r.from + ': the forwarding page is not the generator\'s output');
  assert.ok(sitemapGen.isNoindex(html), r.from + ': the forwarding page is not noindex');
  assert.ok(html.indexOf('<meta http-equiv="refresh" content="0; url=' + r.to + '">') !== -1, r.from + ': does not refresh to ' + r.to);
  assert.ok(html.indexOf('<link rel="canonical" href="' + SITE + r.to + '">') !== -1, r.from + ': canonical is not ' + r.to);
  assert.ok(html.indexOf('href="' + r.to + '"') !== -1, r.from + ': no link to ' + r.to);
  assert.ok(fs.existsSync(path.join(ROOT, gen.pageFile(r.to))), r.to + ': no page');
  assert.ok(sitemap.indexOf('<loc>' + SITE + r.to + '</loc>') !== -1, r.to + ': not in sitemap.xml');
  assert.ok(sitemap.indexOf(SITE + r.from) === -1, r.from + ': still in sitemap.xml');
});

// 3. Published files: everything outside the folders and files _config.yml
// keeps off the site.
var UNPUBLISHED_DIRS = { '.git': 1, '.github': 1, '.claude': 1, 'node_modules': 1, 'scripts': 1, 'docs': 1, 'cloudflare-worker': 1 };
var TEXT = /\.(html|js|mjs|css|xml|txt|json|svg)$/;
var forwarders = {};
list.forEach(function (r) { forwarders[gen.pageFile(r.from)] = true; });

function walk(dir, rel, out) {
  fs.readdirSync(dir, { withFileTypes: true }).forEach(function (e) {
    var p = rel ? rel + '/' + e.name : e.name;
    if (e.isDirectory()) { if (!UNPUBLISHED_DIRS[e.name]) walk(path.join(dir, e.name), p, out); }
    else if (TEXT.test(e.name) && !forwarders[p]) out.push(p);
  });
  return out;
}
function linksToOld(text, file) {
  return list.filter(function (r) { return text.indexOf(r.from) !== -1; })
    .map(function (r) { return file + ': links to the moved address ' + r.from + ' (use ' + r.to + ')'; });
}
var files = walk(ROOT, '', []), stale = [];
files.forEach(function (f) { stale = stale.concat(linksToOld(fs.readFileSync(path.join(ROOT, f), 'utf8'), f)); });
assert.deepStrictEqual(stale, [], 'published files link to a moved address:\n' + stale.join('\n'));

// 4. Self-tests.
var r0 = list[0];
assert.ok(gen.problems([{ from: r0.from, to: '/learn/no-such-article/', date: 'd', reason: 'r' }], ROOT).length > 0, 'self-test: a broken to is caught');
assert.ok(gen.problems([r0, { from: r0.to, to: '/learn/', date: 'd', reason: 'r' }].map(function (x) { return x; }), ROOT).some(function (p) { return /chain/.test(p); }), 'self-test: a chain is caught');
assert.ok(gen.problems([r0, r0], ROOT).length > 0, 'self-test: two entries with one from are caught');
assert.ok(gen.problems([{ from: '/learn/', to: r0.to, date: 'd', reason: 'r' }], ROOT).some(function (p) { return /did not write/.test(p); }), 'self-test: a real page at a from is never overwritten');
var hub = fs.readFileSync(path.join(ROOT, 'learn/index.html'), 'utf8');
assert.strictEqual(linksToOld(hub, 'learn/index.html').length, 0);
assert.strictEqual(linksToOld(hub.replace('</main>', '<a href="' + r0.from + '">old</a></main>'), 'learn/index.html').length, 1, 'self-test: a link to a from is caught');

console.log('OK: ' + list.length + ' moved address(es) forward, noindex and out of the sitemap; ' + files.length + ' published files link to none; self-tests caught a broken to, a chain, a shared from, a real page and an old link.');
