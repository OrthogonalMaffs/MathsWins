#!/usr/bin/env node
/* Writes a JSON-LD block into every page that carries the marker pair
 *
 *   <!-- gen:page-jsonld --><!-- /gen:page-jsonld -->
 *
 * in its <head>, built from that page's own <title> (less " | MathsWins"),
 * meta description and canonical, read with the SEO audit's reader
 * (scripts/audit-seo.js). So the block follows the head: a changed title
 * reaches it at the next build, and is never typed a second time.
 *   - a page under games/: a WebApplication (a free game, in any browser);
 *   - any other page: a WebPage.
 * A page with the markers but no title, description or canonical is a build
 * error. Pages with JSON-LD of their own (tools, lessons, articles, course
 * pages, hubs) don't carry the markers. Never edit between them by hand:
 *
 *   node scripts/build-page-jsonld.js           rewrite the pages
 *   node scripts/build-page-jsonld.js --check   exit 1 if a page is out of date
 *
 * scripts/build.js runs this with the other generators; scripts/test-seo.js
 * fails any indexable page with no JSON-LD.
 */
'use strict';
var fs = require('fs');
var path = require('path');
var audit = require('./audit-seo.js');

var ROOT = path.join(__dirname, '..');
var START = '<!-- gen:page-jsonld -->';
var END = '<!-- /gen:page-jsonld -->';
var SUFFIX = ' | MathsWins';
var SKIP = { '.git': 1, node_modules: 1, scripts: 1, docs: 1, 'cloudflare-worker': 1, assets: 1 };

// Every index.html in the site, relative to the root, with forward slashes.
function listPages(root) {
  var out = [];
  (function walk(dir, rel) {
    fs.readdirSync(dir, { withFileTypes: true }).forEach(function (e) {
      if (e.isDirectory()) { if (!SKIP[e.name] && e.name.charAt(0) !== '.') walk(path.join(dir, e.name), rel + e.name + '/'); }
      else if (e.name === 'index.html') out.push(rel + e.name);
    });
  })(root, '');
  return out.sort();
}

// The object for one page, from its own head.
function pageData(html, file) {
  var p = audit.pageFromHtml(html, file);
  var missing = [];
  if (p.titles.length !== 1 || !p.titles[0]) missing.push('<title>');
  if (p.descs.length !== 1 || !p.descs[0]) missing.push('meta description');
  if (p.canon.length !== 1 || !p.canon[0]) missing.push('canonical');
  if (missing.length) throw new Error(file + ': carries the page-jsonld markers but has no single ' + missing.join(', ') + ' to build the block from');
  var name = p.titles[0];
  if (name.slice(-SUFFIX.length) === SUFFIX) name = name.slice(0, -SUFFIX.length);
  if (/^games\//.test(file)) {
    return { '@context': 'https://schema.org', '@type': 'WebApplication', name: name, description: p.descs[0], url: p.canon[0],
      applicationCategory: 'GameApplication', operatingSystem: 'Any', isAccessibleForFree: true };
  }
  return { '@context': 'https://schema.org', '@type': 'WebPage', name: name, description: p.descs[0], url: p.canon[0] };
}

// The <script> block. "<" is escaped so no text can close the script element.
function renderBlock(data) {
  return '<script type="application/ld+json">\n' + JSON.stringify(data).replace(/</g, '\\u003c') + '\n</script>';
}

// Returns `html` with the block between the markers rewritten, or null if the
// page has no markers. The block itself is left out when reading the head.
function applyToHtml(html, file) {
  var a = html.indexOf(START);
  if (a === -1 && html.indexOf(END) === -1) return null;
  var b = html.indexOf(END);
  if (a === -1 || b === -1 || b < a || html.indexOf(START, a + 1) !== -1 || html.indexOf(END, b + 1) !== -1) {
    throw new Error(file + ': expected exactly one gen:page-jsonld marker pair');
  }
  if (html.lastIndexOf('</head>', a) !== -1 || html.indexOf('</head>', b) === -1) throw new Error(file + ': the gen:page-jsonld markers must be inside <head>');
  var bare = html.slice(0, a) + START + END + html.slice(b + END.length);
  return html.slice(0, a) + START + '\n' + renderBlock(pageData(bare, file)) + '\n' + html.slice(b);
}

function main(argv) {
  var check = argv.indexOf('--check') !== -1;
  var stale = [], marked = 0;
  try {
    listPages(ROOT).forEach(function (file) {
      var before = fs.readFileSync(path.join(ROOT, file), 'utf8');
      var after = applyToHtml(before, file);
      if (after === null) return;
      marked++;
      if (after === before) return;
      stale.push(file);
      if (!check) fs.writeFileSync(path.join(ROOT, file), after);
    });
  } catch (e) {
    console.error('Page JSON-LD: ' + e.message);
    return 1;
  }
  if (check && stale.length) {
    console.error('Page JSON-LD is out of date in: ' + stale.join(', '));
    console.error('Run: node scripts/build-page-jsonld.js   and commit the result.');
    return 1;
  }
  console.log(check ? 'Page JSON-LD matches each marked page\'s head (' + marked + ' pages).' : (stale.length ? 'Updated: ' + stale.join(', ') : 'Page JSON-LD already up to date (' + marked + ' pages).'));
  return 0;
}

module.exports = { START: START, END: END, listPages: listPages, pageData: pageData, renderBlock: renderBlock, applyToHtml: applyToHtml };

if (require.main === module) process.exit(main(process.argv.slice(2)));
