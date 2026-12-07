#!/usr/bin/env node
/* Generates the static Academy course cards from assets/pricing.js.
 *
 * pricing.js is the only source of course data. This script writes the cards
 * into every page listed in PAGES, between the COURSE-CARDS markers, so the
 * links and text are in the HTML that crawlers read. Never edit the generated
 * block by hand: change pricing.js and run
 *
 *   node scripts/build-course-cards.js           rewrite the pages
 *   node scripts/build-course-cards.js --check   exit 1 if a page is out of date
 *
 * scripts/build.js runs this with the other generators; its --check form
 * runs in .github/workflows/generated-html.yml on every PR.
 */
'use strict';
var fs = require('fs');
var path = require('path');
var vm = require('vm');

var ROOT = path.join(__dirname, '..');
var START = '<!-- COURSE-CARDS:START generated from assets/pricing.js by scripts/build-course-cards.js; do not edit by hand -->';
var END = '<!-- COURSE-CARDS:END -->';

// One entry per page that shows course cards. `classes` maps the card's parts
// to that page's CSS; `stats` and `freeLine` are the only layout differences.
var PAGES = [
  {
    file: 'index.html',
    classes: { card: 'academy-card', accent: 'ac-accent', eyebrow: 'ac-eyebrow', title: 'ac-title', desc: 'ac-desc', price: 'ac-price', stats: 'ac-stats', stat: 'ac-stat', num: 'as-num', label: 'as-label' },
    stats: true,
    priceInAccent: false,
    freeLine: null
  },
  {
    file: 'academy/index.html',
    classes: { card: 'course-card', accent: 'card-accent', eyebrow: 'card-eyebrow', title: 'card-title', desc: 'card-desc', price: 'card-price', free: 'card-free' },
    stats: false,
    priceInAccent: true,
    freeLine: 'Module 1 free — try before you buy'
  }
];

// Runs pricing.js (a browser script) with a stand-in window and document and
// returns MW_PRICES. `source` lets the test pass in an edited copy.
function loadPrices(source) {
  if (source == null) source = fs.readFileSync(path.join(ROOT, 'assets/pricing.js'), 'utf8');
  var sandbox = {
    window: {},
    document: { readyState: 'complete', querySelectorAll: function () { return []; }, addEventListener: function () {} }
  };
  vm.runInNewContext(source, sandbox, { filename: 'assets/pricing.js' });
  if (!sandbox.window.MW_PRICES) throw new Error('assets/pricing.js did not set window.MW_PRICES');
  return sandbox.window.MW_PRICES;
}

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// The one function that turns a course into a card, for every page.
function renderCard(P, c, page) {
  var k = page.classes;
  var lines = [];
  lines.push('<a href="/academy/' + esc(c.slug) + '/" class="' + k.card + '">');
  lines.push('<div class="' + k.accent + '" style="background:' + esc(c.accent) + '"></div>');
  lines.push('<div class="' + k.eyebrow + '" style="color:' + esc(c.accent) + '">' + esc(P.eyebrow(c)) + '</div>');
  lines.push('<div class="' + k.title + '">' + esc(c.name) + '</div>');
  lines.push('<div class="' + k.desc + '">' + esc(c.desc) + '</div>');
  if (page.stats) {
    lines.push('<div class="' + k.stats + '">');
    c.stats.forEach(function (x) {
      lines.push('<div class="' + k.stat + '"><div class="' + k.num + '"' + (x.color ? ' style="color:' + esc(x.color) + '"' : '') + '>' + esc(x.num) + '</div><div class="' + k.label + '">' + esc(x.label) + '</div></div>');
    });
    lines.push('</div>');
  }
  lines.push('<div class="' + k.price + '"' + (page.priceInAccent ? ' style="color:' + esc(c.accent) + '"' : '') + ' data-price="' + esc(c.slug) + '">' + esc(P.label(c.slug)) + '</div>');
  if (page.freeLine) lines.push('<div class="' + k.free + '">' + esc(page.freeLine) + '</div>');
  lines.push('</a>');
  return lines.join('\n');
}

function renderCards(P, page) {
  return P.courses.map(function (c) { return renderCard(P, c, page); }).join('\n');
}

// Returns `html` with the block between the markers replaced.
function applyToHtml(html, P, page) {
  var a = html.indexOf(START);
  var b = html.indexOf(END);
  if (a === -1 || b === -1 || b < a || html.indexOf(START, a + 1) !== -1 || html.indexOf(END, b + 1) !== -1) {
    throw new Error(page.file + ': expected exactly one COURSE-CARDS:START / COURSE-CARDS:END pair');
  }
  return html.slice(0, a) + START + '\n' + renderCards(P, page) + '\n' + html.slice(b);
}

function main(argv) {
  var check = argv.indexOf('--check') !== -1;
  var P = loadPrices();
  var stale = [];
  PAGES.forEach(function (page) {
    var file = path.join(ROOT, page.file);
    var before = fs.readFileSync(file, 'utf8');
    var after = applyToHtml(before, P, page);
    if (after === before) return;
    stale.push(page.file);
    if (!check) fs.writeFileSync(file, after);
  });
  if (check && stale.length) {
    console.error('Course cards are out of date in: ' + stale.join(', '));
    console.error('Run: node scripts/build-course-cards.js   and commit the result.');
    return 1;
  }
  console.log(check ? 'Course cards match assets/pricing.js.' : (stale.length ? 'Updated: ' + stale.join(', ') : 'Already up to date.'));
  return 0;
}

module.exports = { PAGES: PAGES, START: START, END: END, loadPrices: loadPrices, renderCards: renderCards, applyToHtml: applyToHtml };

if (require.main === module) process.exit(main(process.argv.slice(2)));
