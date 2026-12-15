#!/usr/bin/env node
/* Writes, on every tool page, the links to the lesson modules that teach its
 * maths, from the tool's `lessons` in scripts/data/tools.js
 * (scripts/lesson-links.js renders them). The block goes between the page's
 * LESSON-LINKS markers, at the end of its <main>; a tool that names no lessons
 * keeps the pair empty. Never edit between the markers by hand: change the
 * list and run
 *
 *   node scripts/build-lesson-links.js           rewrite the pages
 *   node scripts/build-lesson-links.js --check   exit 1 if a page is out of date
 *
 * scripts/build.js runs this before the partials and sitemap generators.
 * The other direction (a lesson back to its tools and articles) is written by
 * scripts/build-lessons.js; articles by scripts/build-articles.js.
 */
'use strict';
var fs = require('fs');
var path = require('path');
var links = require('./lesson-links.js');

var ROOT = links.ROOT;
var START = '<!-- LESSON-LINKS -->';
var END = '<!-- /LESSON-LINKS -->';

function pageFile(slug) { return 'tools/' + slug + '/index.html'; }

// The page with its block written from `decl`. Throws if the markers are not
// there exactly once, in order.
function apply(html, decl) {
  var a = html.indexOf(START), b = html.indexOf(END);
  if (a === -1 || b === -1 || b < a || html.indexOf(START, a + 1) !== -1 || html.indexOf(END, b + 1) !== -1) {
    throw new Error('needs one ' + START + ' ' + END + ' marker pair');
  }
  return html.slice(0, a + START.length) + '\n' + links.forwardBlock(decl) + html.slice(b);
}

function run(check) {
  var stale = [], failed = false;
  var decls;
  try { decls = links.declarations(); }
  catch (e) { console.error('scripts/data/tools.js: ' + e.message); return 1; }
  decls.filter(function (d) { return d.kind === 'tool'; }).forEach(function (d) {
    var rel = pageFile(d.slug), file = path.join(ROOT, rel);
    if (!fs.existsSync(file)) { console.error(rel + ': no such page'); failed = true; return; }
    var before = fs.readFileSync(file, 'utf8'), after;
    try { after = apply(before, d); }
    catch (e) { console.error(rel + ': ' + e.message); failed = true; return; }
    if (after === before) return;
    stale.push(rel);
    if (!check) fs.writeFileSync(file, after);
  });
  if (failed) return 1;
  if (check && stale.length) {
    console.error('Lesson links are out of date: ' + stale.join(', '));
    console.error('Run: node scripts/build.js   and commit the result.');
    return 1;
  }
  console.log(check ? 'Tool pages carry their lesson links.' : (stale.length ? 'Updated: ' + stale.join(', ') : 'Lesson links already up to date.'));
  return 0;
}

module.exports = { apply: apply, pageFile: pageFile, START: START, END: END };

if (require.main === module) process.exit(run(process.argv.indexOf('--check') !== -1));
