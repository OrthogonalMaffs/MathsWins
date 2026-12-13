#!/usr/bin/env node
/* Writes each course page's description tags from assets/pricing.js.
 *
 * The <meta name="description"> and <meta property="og:description"> (and
 * <meta name="twitter:description">, where a page has one) on
 * academy/<slug>/index.html all carry the course's `meta` from pricing.js, so a
 * course is described to search engines and link previews in one place. This
 * script rewrites the content attribute of those tags; never edit them by hand:
 * change pricing.js and run
 *
 *   node scripts/build-course-meta.js           rewrite the pages
 *   node scripts/build-course-meta.js --check   exit 1 if a page is out of date
 *
 * scripts/build.js runs this with the other generators.
 */
'use strict';
var fs = require('fs');
var path = require('path');
var cards = require('./build-course-cards.js');
var jsonld = require('./build-course-jsonld.js');
var esc = cards.esc;

var ROOT = path.join(__dirname, '..');
var pageFile = jsonld.pageFile;

// The tags written, and whether a page must have exactly one of each.
var TAGS = [
  { attr: 'name', value: 'description', required: true },
  { attr: 'property', value: 'og:description', required: true },
  { attr: 'name', value: 'twitter:description', required: false }
];

function tagRe(t) {
  return new RegExp('<meta\\b[^>]*\\b' + t.attr + '="' + t.value.replace(/[.:]/g, '\\$&') + '"[^>]*>', 'g');
}

// Returns `html` with each description tag's content set to the course's meta.
function applyToHtml(html, c) {
  var file = pageFile(c.slug);
  if (typeof c.meta !== 'string' || !c.meta) throw new Error(c.slug + ': no meta in assets/pricing.js');
  TAGS.forEach(function (t) {
    var found = html.match(tagRe(t)) || [];
    if (found.length > 1) throw new Error(file + ': ' + found.length + ' <meta ' + t.attr + '="' + t.value + '"> tags; expected one');
    if (t.required && found.length !== 1) throw new Error(file + ': no <meta ' + t.attr + '="' + t.value + '"> tag');
    if (!found.length) return;
    var tag = found[0];
    if (!/\bcontent="[^"]*"/.test(tag)) throw new Error(file + ': <meta ' + t.attr + '="' + t.value + '"> has no content attribute');
    var next = tag.replace(/\bcontent="[^"]*"/, function () { return 'content="' + esc(c.meta) + '"'; });
    html = html.replace(tag, function () { return next; });
  });
  return html;
}

function main(argv) {
  var check = argv.indexOf('--check') !== -1;
  var P = cards.loadPrices();
  var stale = [];
  P.courses.forEach(function (c) {
    var file = path.join(ROOT, pageFile(c.slug));
    var before = fs.readFileSync(file, 'utf8');
    var after = applyToHtml(before, c);
    if (after === before) return;
    stale.push(pageFile(c.slug));
    if (!check) fs.writeFileSync(file, after);
  });
  if (check && stale.length) {
    console.error('Course descriptions are out of date in: ' + stale.join(', '));
    console.error('Run: node scripts/build-course-meta.js   and commit the result.');
    return 1;
  }
  console.log(check ? 'Course descriptions match assets/pricing.js.' : (stale.length ? 'Updated: ' + stale.join(', ') : 'Course descriptions already up to date.'));
  return 0;
}

module.exports = { TAGS: TAGS, tagRe: tagRe, applyToHtml: applyToHtml };

if (require.main === module) process.exit(main(process.argv.slice(2)));
