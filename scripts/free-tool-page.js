/* The one check of a free tool page that mounts a course tool (tools-list.md:
 * "Where the calculator is a course tool"). Used by each course's tool test,
 * which also passes the page's hand-written worked figures, worked out from
 * the engine, so that a page whose example no longer matches the engine fails.
 *
 * A page passes when it:
 *   - mounts exactly one tool, the one named, with <section class="tool" data-tool="<name>">;
 *   - loads /assets/tool-numbers.js, then /assets/lesson-tools.js, then the
 *     scripts the tool's lessons load (TOOLS in scripts/build-lessons.js, the
 *     one list), each once and in that order;
 *   - has no script of its own outside the generated blocks: the arithmetic
 *     belongs to the engines;
 *   - holds every wanted string (its worked figures, as the engine gives them);
 *   - uses none of the phrases in BANNED, and says "lucky numbers" only in a
 *     sentence that says they make no difference.
 *
 * Build-time only (scripts/ is not published). Returns a list of problems.
 */
'use strict';
var fs = require('fs');
var path = require('path');

var ROOT = path.join(__dirname, '..');
var BANNED = ['guaranteed profit', 'value bet', 'sure thing', 'beat the bookies', 'beat the casino', 'winning system'];

function freeToolPageProblems(slug, tool, want) {
  var file = 'tools/' + slug + '/index.html', out = [];
  var page = fs.readFileSync(path.join(ROOT, file), 'utf8');
  var def = require('./build-lessons.js').TOOLS[tool];
  if (!def) return [file + ': mounts "' + tool + '", which is not a tool in TOOLS in scripts/build-lessons.js'];

  var mounts = page.match(/data-tool="[^"]*"/g) || [];
  if (mounts.length !== 1 || page.indexOf('<section class="tool" data-tool="' + tool + '">') === -1) {
    out.push(file + ': should mount exactly one tool, with <section class="tool" data-tool="' + tool + '">');
  }
  var scripts = ['/assets/tool-numbers.js', '/assets/lesson-tools.js'].concat(def.scripts), at = -1;
  scripts.forEach(function (s) {
    var tag = '<script src="' + s + '"></script>', parts = page.split(tag);
    if (parts.length !== 2) { out.push(file + ': should load ' + s + ' once'); return; }
    var here = page.indexOf(tag);
    if (here < at) out.push(file + ': loads ' + s + ' too early; the order is ' + scripts.join(', '));
    at = here;
  });
  if (/<script>/.test(page.replace(/<!-- gen:[a-z-]+ -->[\s\S]*?<!-- \/gen:[a-z-]+ -->/g, ''))) {
    out.push(file + ': has a script of its own; the arithmetic belongs to the engines');
  }
  (want || []).forEach(function (w) {
    if (page.indexOf(w) === -1) out.push(file + ': missing "' + w + '" (its worked examples must be what the engine gives)');
  });

  // The FAQ crawlers read (FAQPage JSON-LD) is the FAQ visitors read, question for question, so the
  // figures checked in one are the figures in the other.
  var shown = [], m, re = /<details class="faq-item"><summary>([\s\S]*?)<\/summary><p>([\s\S]*?)<\/p><\/details>/g;
  while ((m = re.exec(page))) shown.push([m[1], m[2].replace(/<[^>]+>/g, '')]);
  var ld = null;
  (page.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g) || []).forEach(function (block) {
    try { var j = JSON.parse(block.replace(/^<script[^>]*>|<\/script>$/g, '')); if (j['@type'] === 'FAQPage') ld = j; } catch (e) { out.push(file + ': JSON-LD does not parse'); }
  });
  var crawled = ld ? ld.mainEntity.map(function (q) { return [q.name, q.acceptedAnswer.text]; }) : [];
  if (!shown.length || JSON.stringify(shown) !== JSON.stringify(crawled)) out.push(file + ': the FAQPage JSON-LD should hold exactly the questions and answers shown on the page');

  // What a visitor reads (the JSON-LD FAQ is checked above to be the same words).
  var text = page.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').toLowerCase();
  BANNED.forEach(function (w) { if (text.indexOf(w) !== -1) out.push(file + ': says "' + w + '"'); });
  // "Lucky numbers" only where they are said to make no difference: in the same sentence, or, for a
  // question, in the answer's first sentence.
  var sentences = text.split(/(?<=[.?!])\s/);
  sentences.forEach(function (sentence, i) {
    if (sentence.indexOf('lucky numbers') === -1) return;
    var said = sentence.indexOf('no difference') !== -1 || (/\?$/.test(sentence.trim()) && (sentences[i + 1] || '').indexOf('no difference') !== -1);
    if (!said) out.push(file + ': says "lucky numbers" other than to say they make no difference: "' + sentence.trim() + '"');
  });
  return out;
}

module.exports = { freeToolPageProblems: freeToolPageProblems, BANNED: BANNED };
