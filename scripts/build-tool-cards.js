#!/usr/bin/env node
/* Generates the tools hub (tools/index.html) from scripts/data/tools.js.
 *
 * tools.js is the only list of tools. This script writes each section's cards
 * between that section's TOOL-CARDS markers, and writes the number of tools
 * everywhere the page states it (COUNTS below). Never edit a generated block
 * or a count by hand: change tools.js and run
 *
 *   node scripts/build-tool-cards.js           rewrite the page
 *   node scripts/build-tool-cards.js --check   exit 1 if the page is out of date
 *
 * The page's filter script counts the cards it finds, so it holds no number.
 * scripts/build.js runs this with the other generators.
 */
'use strict';
var fs = require('fs');
var path = require('path');

var ROOT = path.join(__dirname, '..');
var FILE = 'tools/index.html';

function start(section) {
  return '<!-- TOOL-CARDS:START ' + section + ' generated from scripts/data/tools.js by scripts/build-tool-cards.js; do not edit by hand -->';
}
function end(section) { return '<!-- TOOL-CARDS:END ' + section + ' -->'; }

// Every place the page states how many tools there are. Each pattern must
// match exactly once; group 1 and group 2 surround the number.
var COUNTS = [
  { name: 'meta description',       re: /(<meta name="description" content=")\d+( free )/g },
  { name: 'og:description',         re: /(<meta property="og:description" content=")\d+( free )/g },
  { name: 'JSON-LD description',    re: /("@type":"CollectionPage","name":"MathsWins Free Tools","description":")\d+( free )/g },
  { name: 'JSON-LD numberOfItems',  re: /("numberOfItems":)\d+(\})/g },
  { name: 'stat block',             re: /(<span class="stat-num">)\d+(<\/span><span class="stat-label">Tools<\/span>)/g },
  { name: 'tool count line',        re: /(<div class="tool-count" id="toolCount">Showing )\d+( tools<\/div>)/g }
];

function loadTools() {
  var file = path.join(__dirname, 'data', 'tools.js');
  delete require.cache[require.resolve(file)];
  return require(file);
}

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// The one function that turns a tool into a card.
function renderCard(t) {
  var cats = [t.section].concat(t.alsoIn || []).join(' ');
  return '<a href="/tools/' + esc(t.slug) + '/" class="tool-card" data-cats="' + esc(cats) + '">' +
    '<div class="card-accent" style="background:' + esc(t.accent) + '"></div>' +
    '<div class="card-icon">' + esc(t.icon) + '</div>' +
    '<div class="card-title">' + esc(t.title) + '</div>' +
    '<div class="card-desc">' + esc(t.desc) + '</div>' +
    '<div class="card-meta"><span class="card-course" style="color:' + esc(t.accent) + '">' + esc(t.course) + '</span>' +
    '<span class="card-badge badge-' + esc(String(t.badge).toLowerCase()) + '">' + esc(t.badge) + '</span></div></a>';
}

function renderSection(data, section) {
  return data.TOOLS.filter(function (t) { return t.section === section; }).map(renderCard).join('\n\n');
}

// Returns `html` with every section's cards and every count rewritten.
function applyToHtml(html, data) {
  data.TOOLS.forEach(function (t) {
    if (data.SECTIONS.indexOf(t.section) === -1) throw new Error('tools.js: ' + t.slug + ' has unknown section "' + t.section + '"');
  });
  data.SECTIONS.forEach(function (section) {
    var s = start(section), e = end(section);
    var a = html.indexOf(s), b = html.indexOf(e);
    if (a === -1 || b === -1 || b < a || html.indexOf(s, a + 1) !== -1 || html.indexOf(e, b + 1) !== -1) {
      throw new Error(FILE + ': expected exactly one TOOL-CARDS:START / TOOL-CARDS:END pair for "' + section + '"');
    }
    html = html.slice(0, a) + s + '\n\n' + renderSection(data, section) + '\n\n' + html.slice(b);
  });
  var n = data.TOOLS.length;
  COUNTS.forEach(function (c) {
    var found = html.match(c.re);
    if (!found || found.length !== 1) throw new Error(FILE + ': expected the ' + c.name + ' count exactly once, found ' + (found ? found.length : 0));
    html = html.replace(c.re, function (_, before, after) { return before + n + after; });
  });
  return html;
}

function main(argv) {
  var check = argv.indexOf('--check') !== -1;
  var file = path.join(ROOT, FILE);
  var before = fs.readFileSync(file, 'utf8');
  var after = applyToHtml(before, loadTools());
  if (after !== before) {
    if (check) {
      console.error('Tool cards or counts are out of date in: ' + FILE);
      console.error('Run: node scripts/build-tool-cards.js   and commit the result.');
      return 1;
    }
    fs.writeFileSync(file, after);
  }
  console.log(check ? 'Tool cards and counts match scripts/data/tools.js.' : (after !== before ? 'Updated: ' + FILE : 'Already up to date.'));
  return 0;
}

module.exports = { FILE: FILE, COUNTS: COUNTS, start: start, end: end, loadTools: loadTools, renderCard: renderCard, applyToHtml: applyToHtml };

if (require.main === module) process.exit(main(process.argv.slice(2)));
