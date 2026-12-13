#!/usr/bin/env node
/* Generates the "More in the Academy" tiles on every course page from
 * assets/pricing.js.
 *
 * Each course in pricing.js has a one-line `tile` and three `related` course
 * slugs. This script writes, into academy/<slug>/index.html between the
 * RELATED-TILES markers (inside the page's <div class="fs-tiles">), one tile per
 * related course, in order, so every page that links to a course describes it
 * the same way. Never edit the generated block by hand: change pricing.js and run
 *
 *   node scripts/build-related-tiles.js           rewrite the pages
 *   node scripts/build-related-tiles.js --check   exit 1 if a page is out of date
 *
 * scripts/build.js runs this with the other generators.
 */
'use strict';
var fs = require('fs');
var path = require('path');
var cards = require('./build-course-cards.js');
var esc = cards.esc;
var titleCase = cards.titleCase;

var ROOT = path.join(__dirname, '..');
var START = '<!-- RELATED-TILES:START generated from assets/pricing.js by scripts/build-related-tiles.js; do not edit by hand -->';
var END = '<!-- RELATED-TILES:END -->';

function pageFile(slug) { return 'academy/' + slug + '/index.html'; }

// The tiles for one course page. Throws if its `related` list is not three
// distinct other courses.
function renderTiles(P, c) {
  var related = c.related;
  if (!Array.isArray(related) || related.length !== 3) throw new Error(c.slug + ': `related` must list three courses');
  var seen = {};
  return related.map(function (slug) {
    if (slug === c.slug) throw new Error(c.slug + ': relates to itself');
    if (seen[slug]) throw new Error(c.slug + ': relates to ' + slug + ' twice');
    seen[slug] = true;
    var r = P.course(slug);
    if (!r) throw new Error(c.slug + ': related course ' + slug + ' is not in pricing.js');
    if (!r.tile) throw new Error(slug + ': no `tile` in pricing.js');
    return '<a class="fs-tile" href="/academy/' + esc(r.slug) + '/"><span class="fs-tile-title">' + esc(titleCase(r.name)) +
      '</span><span class="fs-tile-desc">' + esc(r.tile) + '</span><span class="fs-tile-foot">Open the course</span></a>';
  }).join('\n');
}

// Returns `html` with the block between the markers replaced.
function applyToHtml(html, P, c) {
  var a = html.indexOf(START);
  var b = html.indexOf(END);
  if (a === -1 || b === -1 || b < a || html.indexOf(START, a + 1) !== -1 || html.indexOf(END, b + 1) !== -1) {
    throw new Error(pageFile(c.slug) + ': expected exactly one RELATED-TILES:START / RELATED-TILES:END pair');
  }
  return html.slice(0, a) + START + '\n' + renderTiles(P, c) + '\n' + html.slice(b);
}

function main(argv) {
  var check = argv.indexOf('--check') !== -1;
  var P = cards.loadPrices();
  var stale = [];
  P.courses.forEach(function (c) {
    var file = path.join(ROOT, pageFile(c.slug));
    var before = fs.readFileSync(file, 'utf8');
    var after = applyToHtml(before, P, c);
    if (after === before) return;
    stale.push(pageFile(c.slug));
    if (!check) fs.writeFileSync(file, after);
  });
  if (check && stale.length) {
    console.error('Related-course tiles are out of date in: ' + stale.join(', '));
    console.error('Run: node scripts/build-related-tiles.js   and commit the result.');
    return 1;
  }
  console.log(check ? 'Related-course tiles match assets/pricing.js.' : (stale.length ? 'Updated: ' + stale.join(', ') : 'Related-course tiles already up to date.'));
  return 0;
}

module.exports = { START: START, END: END, pageFile: pageFile, renderTiles: renderTiles, applyToHtml: applyToHtml };

if (require.main === module) process.exit(main(process.argv.slice(2)));
