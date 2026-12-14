#!/usr/bin/env node
/* The tools hub is generated from scripts/data/tools.js. This checks, without
 * trusting the generator's own bookkeeping:
 *
 *   1. the list's slugs are exactly the tools/<slug>/ folders holding index.html;
 *   2. each tool is listed once, in one known section;
 *   3. the committed hub is what the generator produces: one card per tool,
 *      inside its own section, and every card's link resolves to a page;
 *   4. every tool count on the page equals the length of the list, and the
 *      page's script holds no count of its own;
 *   5. adding a tool to the list changes the cards and every count.
 *
 *   node scripts/test-tool-cards.js
 */
'use strict';
var fs = require('fs');
var path = require('path');
var gen = require('./build-tool-cards.js');

var ROOT = path.join(__dirname, '..');
var data = gen.loadTools();
var N = data.TOOLS.length;
var failures = [];
function check(ok, msg) { if (!ok) failures.push(msg); }
function count(haystack, needle) { return haystack.split(needle).length - 1; }

// 1. The list against the folders.
var folders = fs.readdirSync(path.join(ROOT, 'tools'), { withFileTypes: true })
  .filter(function (d) { return d.isDirectory(); }).map(function (d) { return d.name; }).sort();
var slugs = data.TOOLS.map(function (t) { return t.slug; });
folders.forEach(function (f) {
  if (!fs.existsSync(path.join(ROOT, 'tools', f, 'index.html'))) { failures.push('tools/' + f + '/ has no index.html'); return; }
  check(slugs.indexOf(f) !== -1, 'tools/' + f + '/ has no entry in scripts/data/tools.js, so the hub has no card for it');
});
slugs.forEach(function (s) {
  check(folders.indexOf(s) !== -1, 'scripts/data/tools.js lists "' + s + '" but there is no tools/' + s + '/ folder');
});

// 2. Once each, in one known section, with every field.
data.TOOLS.forEach(function (t) {
  check(slugs.indexOf(t.slug) === slugs.lastIndexOf(t.slug),
    'scripts/data/tools.js lists "' + t.slug + '" more than once');
  check(data.SECTIONS.indexOf(t.section) !== -1, t.slug + ': unknown section "' + t.section + '"');
  ['slug', 'section', 'icon', 'accent', 'badge', 'title', 'desc', 'course'].forEach(function (k) {
    check(typeof t[k] === 'string' && t[k] !== '', t.slug + ': missing ' + k);
  });
  check(t.badge === 'New' || t.badge === 'Live', t.slug + ': badge must be New or Live');
  (t.alsoIn || []).forEach(function (c) {
    check(data.SECTIONS.indexOf(c) !== -1 && c !== t.section, t.slug + ': alsoIn "' + c + '" must be another known section');
  });
});

// 3. The committed page.
var html = fs.readFileSync(path.join(ROOT, gen.FILE), 'utf8');
check(gen.applyToHtml(html, data) === html, gen.FILE + ' is out of date; run node scripts/build.js');

var CARD = /<a href="([^"]*)" class="tool-card"/g;
var hrefs = [], m;
while ((m = CARD.exec(html))) hrefs.push(m[1]);
check(count(html, 'class="tool-card"') === hrefs.length, gen.FILE + ': a tool-card is not an <a href> link');
check(hrefs.length === N, gen.FILE + ': ' + hrefs.length + ' cards for ' + N + ' tools');
hrefs.forEach(function (h) {
  var ok = /^\/tools\/[a-z0-9-]+\/$/.test(h) && fs.existsSync(path.join(ROOT, h.slice(1), 'index.html'));
  check(ok, gen.FILE + ': card link does not resolve to a page: ' + h);
});
data.TOOLS.forEach(function (t) {
  var link = '<a href="/tools/' + t.slug + '/" class="tool-card"';
  check(count(html, link) === 1, gen.FILE + ': expected one card for ' + t.slug + ', found ' + count(html, link));
  data.SECTIONS.forEach(function (sec) {
    var a = html.indexOf(gen.start(sec)), b = html.indexOf(gen.end(sec));
    var inside = a !== -1 && b > a && count(html.slice(a, b), link) === 1;
    check(inside === (sec === t.section), gen.FILE + ': ' + t.slug + (sec === t.section ? ' is missing from' : ' appears in') + ' the "' + sec + '" section');
  });
});
data.SECTIONS.forEach(function (sec) {
  var a = html.indexOf(gen.start(sec));
  var open = html.lastIndexOf('<div class="section-group" data-section="', a);
  check(a !== -1 && html.slice(open).indexOf('<div class="section-group" data-section="' + sec + '">') === 0,
    gen.FILE + ': the "' + sec + '" cards are not inside the section with data-section="' + sec + '"');
});

// 4. Every count on the page, found by this test's own patterns.
var COUNT_PATTERNS = [
  /(\d+) free (?:UK finance )?calculators/g,
  /"numberOfItems":(\d+)/g,
  /<span class="stat-num">(\d+)<\/span><span class="stat-label">Tools</g,
  /Showing (\d+) tools?/g,
  /(\d+) (?:free )?tools\b/gi
];
var seen = 0;
COUNT_PATTERNS.forEach(function (re) {
  var c;
  while ((c = re.exec(html))) {
    seen++;
    check(Number(c[1]) === N, gen.FILE + ': says "' + c[0] + '" but there are ' + N + ' tools');
  }
});
check(seen >= gen.COUNTS.length, gen.FILE + ': found only ' + seen + ' tool counts; expected at least ' + gen.COUNTS.length);
var script = html.slice(html.lastIndexOf('function filterTools('));
script = script.slice(0, script.indexOf('</script>'));
check(script.indexOf('function filterTools(') === 0, gen.FILE + ': filterTools() not found');
check(!/Showing\s*\d/.test(script) && !/['"]\s*\d+\s+tools?/.test(script), gen.FILE + ': the filter script holds a hand-written tool count');
check(script.indexOf("'Showing ' + cards.length + ' tools'") !== -1, gen.FILE + ': the filter script should count the cards on the page for "All"');

// 5. One more tool in the list reaches the cards and every count; nothing else moves.
var more = { SECTIONS: data.SECTIONS, TOOLS: data.TOOLS.concat([{ slug: 'zz-probe', section: 'crypto', icon: '?', accent: 'var(--gold)', badge: 'New', title: 'PROBE & TEST', desc: 'd', course: 'c' }]) };
var grown = gen.applyToHtml(html, more);
check(count(grown, 'class="tool-card"') === N + 1, 'adding a tool to the list should add one card');
check(grown.indexOf('<div class="card-title">PROBE &amp; TEST</div>') !== -1, 'card text should be HTML-escaped');
check(count(grown, (N + 1) + ' free ') === 3 && grown.indexOf('"numberOfItems":' + (N + 1) + '}') !== -1 &&
  grown.indexOf('<span class="stat-num">' + (N + 1) + '</span>') !== -1 && grown.indexOf('Showing ' + (N + 1) + ' tools</div>') !== -1,
  'adding a tool to the list should change every count');
check(gen.applyToHtml(grown, data) === html, 'regenerating from the real list should restore the page exactly');

// The card copy uses no marketing or advice wording (scripts/marketing-phrases.js, the list the course copy and articles use).
var phrases = require('./marketing-phrases.js');
function copyProblems(tools) {
  var out = [];
  tools.forEach(function (t) {
    ['title', 'desc', 'course'].forEach(function (f) {
      var v = String(t[f] == null ? '' : t[f]).toLowerCase();
      phrases.BANNED.concat(phrases.ADVICE).forEach(function (p) { if (v.indexOf(p.toLowerCase()) !== -1) out.push(t.slug + ' ' + f + ' says "' + p + '": no marketing or advice wording in tool copy'); });
    });
  });
  return out;
}
copyProblems(require('./data/tools.js').TOOLS).forEach(function (p) { failures.push(p); });
check(copyProblems([{ slug: 'x', desc: 'A lay-off for guaranteed profit.' }]).length === 1, 'the tool copy check catches a banned phrase');
failures.forEach(function (f) { console.error('FAIL ' + f); });
if (failures.length) process.exit(1);
console.log('tools hub: ' + N + ' tools in the list, ' + folders.length + ' tool folders, ' + hrefs.length + ' cards, ' + seen + ' counts on the page all say ' + N + '.');
