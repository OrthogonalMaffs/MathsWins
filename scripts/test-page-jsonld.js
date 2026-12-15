#!/usr/bin/env node
/* The JSON-LD that scripts/build-page-jsonld.js writes from a page's own head:
 *   - every page with the gen:page-jsonld markers carries exactly the
 *     generator's block, and it parses, with the page's name, description and
 *     address;
 *   - a page under games/ is a WebApplication, any other a WebPage;
 *   - a changed <title> leaves the block out of date (so the build check fails)
 *     until the build is run;
 *   - a marked page with no title, description or canonical is refused.
 */
'use strict';
var assert = require('assert');
var fs = require('fs');
var path = require('path');
var gen = require('./build-page-jsonld.js');

var ROOT = path.join(__dirname, '..');
var failures = [], marked = [];

gen.listPages(ROOT).forEach(function (file) {
  var html = fs.readFileSync(path.join(ROOT, file), 'utf8');
  var after;
  try { after = gen.applyToHtml(html, file); } catch (e) { failures.push(e.message); return; }
  if (after === null) return;
  marked.push(file);
  if (after !== html) failures.push(file + ': its JSON-LD is not the generator\'s output: run node scripts/build.js');
  var body = html.slice(html.indexOf(gen.START) + gen.START.length, html.indexOf(gen.END));
  var m = /<script type="application\/ld\+json">\n([\s\S]*?)\n<\/script>/.exec(body);
  if (!m) { failures.push(file + ': no JSON-LD block between the markers'); return; }
  var v;
  try { v = JSON.parse(m[1]); } catch (e) { failures.push(file + ': its JSON-LD does not parse: ' + e.message); return; }
  var want = /^games\//.test(file) ? 'WebApplication' : 'WebPage';
  if (v['@type'] !== want) failures.push(file + ': @type is ' + v['@type'] + ', expected ' + want);
  if (v.url !== 'https://mathswins.co.uk/' + file.replace(/index\.html$/, '')) failures.push(file + ': url is ' + v.url);
  if (!v.name || / \| MathsWins$/.test(v.name)) failures.push(file + ': name is "' + v.name + '"');
  if (!v.description) failures.push(file + ': no description');
});

assert.ok(marked.length > 0, 'some page carries the gen:page-jsonld markers');

// A changed title reaches the block only through the build.
var game = 'games/memory-matrix/index.html';
var html = fs.readFileSync(path.join(ROOT, game), 'utf8');
var retitled = html.replace(/<title>[^<]*<\/title>/, '<title>Another title | MathsWins</title>');
assert.notStrictEqual(retitled, html, 'the stand-in title change applies');
assert.notStrictEqual(gen.applyToHtml(retitled, game), retitled, 'a changed title leaves the block out of date');
assert.ok(gen.applyToHtml(retitled, game).indexOf('"name":"Another title"') !== -1, 'the rebuilt block takes the new title, less " | MathsWins"');

// The two kinds, and a page that has nothing to build from.
var head = function (extra) {
  return '<html><head><title>A &amp; B | MathsWins</title>' + extra + '<!-- gen:page-jsonld --><!-- /gen:page-jsonld --></head><body></body></html>';
};
var full = '<meta name="description" content="What it is."><link rel="canonical" href="https://mathswins.co.uk/x/">';
var page = gen.applyToHtml(head(full), 'x/index.html');
var block = JSON.parse(/<script type="application\/ld\+json">\n(.*)\n<\/script>/.exec(page)[1]);
assert.deepStrictEqual(block, { '@context': 'https://schema.org', '@type': 'WebPage', name: 'A & B', description: 'What it is.', url: 'https://mathswins.co.uk/x/' }, 'a page outside games/ is a WebPage, its name decoded');
assert.strictEqual(JSON.parse(/\n(.*)\n<\/script>/.exec(gen.applyToHtml(head(full), 'games/x/index.html'))[1])['@type'], 'WebApplication', 'a page under games/ is a WebApplication');
assert.strictEqual(gen.applyToHtml(head(full), 'x/index.html'), gen.applyToHtml(gen.applyToHtml(head(full), 'x/index.html'), 'x/index.html'), 'a built block reads back the same');
assert.throws(function () { gen.applyToHtml(head('<meta name="description" content="What it is.">'), 'x/index.html'); }, /canonical/, 'a page with no canonical is refused');
assert.throws(function () { gen.applyToHtml(head('<link rel="canonical" href="https://mathswins.co.uk/x/">'), 'x/index.html'); }, /description/, 'a page with no description is refused');
assert.ok(gen.renderBlock({ name: '</script>' }).indexOf('</script>"') === -1, '"<" is escaped');
assert.strictEqual(gen.applyToHtml('<html><head></head></html>', 'x/index.html'), null, 'a page without the markers is left alone');

if (failures.length) {
  failures.forEach(function (f) { console.error('FAIL ' + f); });
  process.exit(1);
}
console.log('page JSON-LD: ' + marked.length + ' marked pages, each block the generator\'s output from its own head');
