#!/usr/bin/env node
/* Writes the Everyday Maths hub's generated parts, everyday/index.html:
 *   - one card per topic, in the order of scripts/data/everyday.js, between the
 *     EVERYDAY-CARDS markers: the topic page's link, "<modules> modules · free",
 *     the topic's title and its description;
 *   - the tax year of /assets/tax-rates.js between the EVERYDAY-TAXYEAR markers
 *     in the disclaimer, read through scripts/tax-figures.js (the year {tax year}
 *     gives in lessons).
 * So the hub follows everyday.js and the tax table, as the topic pages do, and
 * never types a topic's description or a year a second time. Never edit between
 * the markers by hand: change everyday.js or tax-rates.js and run
 *
 *   node scripts/build-everyday-hub.js           rewrite the hub
 *   node scripts/build-everyday-hub.js --check   exit 1 if the hub is out of date
 *
 * scripts/build.js runs this straight after build-everyday.js;
 * scripts/test-everyday-hub.js checks it.
 */
'use strict';
var fs = require('fs');
var path = require('path');
var esc = require('./build-lessons.js').esc;
var taxFigures = require('./tax-figures.js');

var ROOT = path.join(__dirname, '..');
var FILE = 'everyday/index.html';
var CARDS_START = '<!-- EVERYDAY-CARDS:START generated from scripts/data/everyday.js by scripts/build-everyday-hub.js; do not edit by hand -->';
var CARDS_END = '<!-- EVERYDAY-CARDS:END -->';
var YEAR_START = '<!-- EVERYDAY-TAXYEAR:START generated from assets/tax-rates.js by scripts/build-everyday-hub.js -->';
var YEAR_END = '<!-- EVERYDAY-TAXYEAR:END -->';

function loadTopics() {
  var p = require.resolve('./data/everyday.js');
  delete require.cache[p];
  return require(p);
}

// One topic's card, in the hub's card markup (classes from /assets/content.css).
function card(t) {
  return '  <a href="/everyday/' + esc(t.slug) + '/" class="course-card">\n' +
    '    <div class="card-eyebrow">' + t.modules + ' modules · free</div>\n' +
    '    <div class="card-title">' + esc(t.title) + '</div>\n' +
    '    <div class="card-description">' + esc(t.description) + '</div>\n' +
    '  </a>';
}

function renderCards(topics) { return topics.map(card).join('\n'); }

// Replaces what lies between one marker pair; exactly one pair is required.
function between(html, start, end, inner, inline, name) {
  var a = html.indexOf(start), b = html.indexOf(end);
  if (a === -1 || b === -1 || b < a || html.indexOf(start, a + 1) !== -1 || html.indexOf(end, b + 1) !== -1) {
    throw new Error(FILE + ': expected exactly one ' + name + ':START / ' + name + ':END marker pair');
  }
  var sep = inline ? '' : '\n';
  return html.slice(0, a) + start + sep + inner + sep + html.slice(b);
}

function applyToHtml(html, topics, year) {
  return between(between(html, CARDS_START, CARDS_END, renderCards(topics), false, 'EVERYDAY-CARDS'), YEAR_START, YEAR_END, esc(year), true, 'EVERYDAY-TAXYEAR');
}

function main(argv) {
  var check = argv.indexOf('--check') !== -1;
  var file = path.join(ROOT, FILE);
  var before = fs.readFileSync(file, 'utf8');
  var after;
  try { after = applyToHtml(before, loadTopics(), taxFigures.loadTax().year); } catch (e) { console.error('Everyday hub: ' + e.message); return 1; }
  if (after === before) { console.log('Everyday hub matches scripts/data/everyday.js and the tax table.'); return 0; }
  if (check) {
    console.error('Everyday hub is out of date: ' + FILE);
    console.error('Run: node scripts/build-everyday-hub.js   and commit the result.');
    return 1;
  }
  fs.writeFileSync(file, after);
  console.log('Updated: ' + FILE);
  return 0;
}

module.exports = { FILE: FILE, CARDS_START: CARDS_START, CARDS_END: CARDS_END, YEAR_START: YEAR_START, YEAR_END: YEAR_END, card: card, renderCards: renderCards, applyToHtml: applyToHtml, loadTopics: loadTopics };

if (require.main === module) process.exit(main(process.argv.slice(2)));
