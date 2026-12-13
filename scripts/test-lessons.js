#!/usr/bin/env node
/* Lesson pages (academy/<course>/module-<N>/index.html) are built by
 * scripts/build-lessons.js from scripts/data/lessons/<course>/<NN>.js to the
 * standard in .claude/rules/lesson-standard.md. For every lesson there is,
 * this test fails if
 *   1. the page on disk is not what the builder makes from the content file;
 *   2. the standard's parts are missing or out of order;
 *   3. a word defined in a Term box is used in the teaching text before that box;
 *   4. a number is typed inside a maths box, or a result on the page differs
 *      from the same sum worked out again here, by different code; or a line
 *      of working, worked out from the numbers it shows, does not give the
 *      result shown;
 *   5. the page styles itself: a <style> block, a style attribute, a colour or
 *      a CSS variable of its own, or a stylesheet other than the shared ones;
 *   6. it lacks a page partial, a notice its course page carries, or part of
 *      the head every page needs; or is missing from the sitemap;
 *   7. a practice question has no explanation, or an answer that is neither a
 *      value in the content file nor one of its options; or the page shows or
 *      records a different answer from the one worked out again here;
 *   7b. a sum written out in a practice explanation or a Your-turn answer does
 *      not give the answer it states;
 *   8. a tool on the page differs from its content file: missing, out of place,
 *      outside .paid, registered by no tools file, or without its scripts in
 *      order (the rounding rule, the runner, then the tool's own); and, once,
 *      if the tools build-lessons.js lists and the tools registered with
 *      /assets/lesson-tools.js disagree;
 * and, once, if the shared layer itself drifts: a box type without a colour in
 * lesson.css, a changed suit colour in cards.css, or a link to the old /lab/.
 * Access (who sees the lesson) is tested in cloudflare-worker/test-access-ladder.mjs.
 *
 * Run from the repo root:  node scripts/test-lessons.js
 */
'use strict';
var fs = require('fs');
var path = require('path');
var assert = require('assert');
var vm = require('vm');
var index = require('./lessons-index.js');
var builder = require('./build-lessons.js');
var partialsGen = require('./build-partials.js');
var check = require('../assets/practice-check.js');

var ROOT = index.ROOT;
var read = function (rel) { return fs.readFileSync(path.join(ROOT, rel), 'utf8'); };

var SHARED_SHEETS = ['/assets/fonts/fonts.css', '/assets/four-signs.css', '/assets/maths-box.css', '/assets/cards.css', '/assets/lesson.css'];
var BOX_KINDS = ['problem', 'one', 'term', 'met', 'rule', 'example', 'think', 'turn', 'trap', 'mistakes', 'recap', 'card-sheet', 'wonder'];
// The four-colour deck: spades black, hearts red, diamonds blue, clubs green.
var SUIT_CANON = { '--suit-s': '#1d2330', '--suit-h': '#c42b2b', '--suit-d': '#1f5fc4', '--suit-c': '#16804a' };

// ---------------------------------------------------------------------------
// Walking a content file
// ---------------------------------------------------------------------------

// Every block in the lesson, depth first: fn(block, parentBoxKind, siblings, i).
function walk(list, fn, parent) {
  (list || []).forEach(function (b, i) {
    fn(b, parent || null, list, i);
    if (typeof b !== 'object') return;
    if (b.box) walk(b.body, fn, b.box);
    if (b.term) walk(b.more, fn, 'term');
    if (b.wonder) walk(b.wonder.body, fn, 'wonder');
    if (b.details) walk(b.details.body, fn, parent);
  });
}
function allBlocks(lesson, fn) {
  walk(lesson.problem, fn, 'problem');
  lesson.sections.forEach(function (s) { walk(s.body, fn, null); });
  (lesson.practice || []).forEach(function (p) { walk([].concat(p.explain || []), fn, null); });
}
function kindOf(b) {
  if (typeof b === 'string') return 'p';
  return b.box || Object.keys(b)[0];
}

// ---------------------------------------------------------------------------
// 2. The standard's parts, in order
// ---------------------------------------------------------------------------

function structureProblems(lesson, html) {
  var out = [];
  var need = function (ok, msg) { if (!ok) out.push(msg); };

  need(Array.isArray(lesson.problem) && lesson.problem.length > 0, 'no opening problem');
  need(typeof lesson.one === 'string' && lesson.one, 'no one-sentence version');
  need(Array.isArray(lesson.outcomes) && lesson.outcomes.length >= 2, '"By the end you can" needs at least two outcomes');
  need(typeof lesson.why === 'string' && lesson.why, 'no "Why it matters" after the outcomes');
  need(Array.isArray(lesson.sections) && lesson.sections.length >= 2, 'a lesson needs at least two sections');
  if (out.length) return out;

  // The opening, as built: problem, one sentence, roadmap, outcomes, why, then section 1.
  var marks = ['<div class="box problem">', '<div class="box one">', '<div class="roadmap">', '<ul class="outcomes">', '<div class="why">', '<h2>'];
  var at = marks.map(function (m) { return html.indexOf(m); });
  at.forEach(function (p, i) {
    need(p !== -1, 'page has no ' + marks[i]);
    if (i) need(p > at[i - 1], marks[i] + ' must come after ' + marks[i - 1]);
  });
  // The roadmap lists the sections, in order.
  var road = (/<div class="roadmap">([\s\S]*?)\n<\/div>/.exec(html) || ['', ''])[1].split('\n').filter(Boolean).map(function (l) { return l.replace(/^<div><b>\d+<\/b>|<\/div>$/g, ''); });
  var heads = (html.match(/<h2><span class="num">\d+<\/span>[^\n]*<\/h2>/g) || []).map(function (h) { return h.replace(/^<h2><span class="num">\d+<\/span>|<\/h2>$/g, ''); });
  need(heads.length === lesson.sections.length, 'page has ' + heads.length + ' section headings for ' + lesson.sections.length + ' sections');
  need(JSON.stringify(road) === JSON.stringify(heads), 'the roadmap does not match the section headings');

  var counts = {}, order = [];
  lesson.sections.forEach(function (s, si) {
    var where = 'section ' + (si + 1);
    need(typeof s.title === 'string' && s.title, where + ' has no title');
    need(s.body.length && kindOf(s.body[s.body.length - 1]) === 'recap', where + ' must end with a recap');
    need(s.body.filter(function (b) { return kindOf(b) === 'recap'; }).length === 1, where + ' must have exactly one recap');
    walk(s.body, function (b, parent, siblings, i) {
      var k = kindOf(b);
      counts[k] = (counts[k] || 0) + 1;
      order.push({ kind: k, section: si });
      if (b.box) need(BOX_KINDS.indexOf(b.box) !== -1, where + ': unknown box type "' + b.box + '"');
      if (k === 'term') need(/<dfn>[^<]+<\/dfn>/.test(b.term), where + ': a Term box must mark the word it defines with <dfn>');
      if (k === 'mb' && parent !== 'card-sheet') need(siblings[i + 1] && kindOf(siblings[i + 1]) === 'pln', where + ': a maths box must be followed by its plain-English line');
      if (k === 'trap') need(b.body.some(function (c) { return kindOf(c) === 'details'; }), where + ': a trap question needs its answer in a "Show the answer" block');
      if (k === 'turn') {
        need(b.turn.questions && b.turn.questions.length > 0, where + ': Your turn has no questions');
        (b.turn.questions || []).forEach(function (q, qi) { need(q.q && q.verdict && q.a && q.think, where + ': Your turn Q' + (qi + 1) + ' needs a question, a verdict, an answer and the thinking'); });
      }
      if (k === 'mistakes') {
        need(b.mistakes.items && b.mistakes.items.length > 0, where + ': Common mistakes is empty');
        (b.mistakes.items || []).forEach(function (m) { need(m.wrong && m.right, where + ': each common mistake needs a wrong and a right'); });
      }
      if (k === 'wonder') need(/\?$/.test(b.wonder.title || '') && b.wonder.body && b.wonder.body.length, where + ': a "You might be wondering" box needs a question as its title, and an answer');
    }, null);
  });
  walk(lesson.problem, function (b, parent, siblings, i) {
    if (kindOf(b) === 'mb') need(siblings[i + 1] && kindOf(siblings[i + 1]) === 'pln', 'opening problem: a maths box must be followed by its plain-English line');
  }, 'problem');

  // Worked example -> how to think it through -> your turn -> common mistakes -> formula card.
  var last = lesson.sections.length - 1;
  var first = function (k) { return order.findIndex(function (o) { return o.kind === k; }); };
  ['example', 'think', 'trap'].forEach(function (k) { need(counts[k] >= 1, 'a lesson needs at least one "' + k + '" box'); });
  ['turn', 'mistakes', 'card-sheet'].forEach(function (k) {
    need(counts[k] === 1, 'a lesson needs exactly one "' + k + '" box (found ' + (counts[k] || 0) + ')');
    if (counts[k] === 1) need(order[first(k)].section === last, 'the "' + k + '" box belongs in the last section');
  });
  if (!out.length) {
    need(first('example') < first('think'), 'a worked example must come before "How to think through it"');
    var chain = ['think', 'turn', 'mistakes', 'card-sheet'];
    var lastThink = order.map(function (o) { return o.kind; }).lastIndexOf('think');
    need(lastThink < first('turn'), '"How to think through it" must come before "Your turn"');
    for (var i = 2; i < chain.length; i++) need(first(chain[i - 1]) < first(chain[i]), '"' + chain[i - 1] + '" must come before "' + chain[i] + '"');
  }
  return out;
}

// ---------------------------------------------------------------------------
// 3. A Term is defined before its word is used
// ---------------------------------------------------------------------------

// "Bet, call, fold." -> ['bet', 'call', 'fold'];  "Expected value (EV)" -> ['expected value', 'ev']
function termWords(dfn) {
  var words = [];
  dfn.replace(/\(([^)]*)\)/g, function (m, inner) { words.push(inner); return ''; }).split(',').forEach(function (w) { words.push(w); });
  return words.map(function (w) { return w.replace(/[.:;]/g, '').trim().replace(/^(the|an|a)\s+/i, '').toLowerCase(); }).filter(Boolean);
}

// The teaching text is everything from section 1 on, headings left out: a
// heading may name what its section is about to define.
function termProblems(html, waivers) {
  var out = [];
  var start = html.indexOf('<h2>'), end = html.indexOf('</main>');
  if (start === -1) return out;
  var text = html.slice(start, end)
    .replace(/<h[23][^>]*>[\s\S]*?<\/h[23]>/g, ' ')
    .replace(/<div class="box term">/g, '\u0001')
    .replace(/<[^>]+>/g, function (tag) { return /^<dfn>$/.test(tag) ? '\u0002' : /^<\/dfn>$/.test(tag) ? '\u0003' : ' '; });
  var re = /\u0001[^\u0001\u0002]*\u0002([^\u0003]*)\u0003/g, m;
  var waived = {};
  (waivers || []).forEach(function (w) { waived[w.word.toLowerCase()] = false; });
  while ((m = re.exec(text))) {
    var before = text.slice(0, m.index).replace(/[\u0001-\u0003]/g, ' ');
    termWords(m[1]).forEach(function (word) {
      var use = new RegExp('(^|[^A-Za-z])' + word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?:s|es)?(?![A-Za-z])', 'i').exec(before);
      if (!use) return;
      if (word in waived) { waived[word] = true; return; }
      out.push('"' + word + '" is used before its Term box: "…' + before.slice(Math.max(0, use.index - 40), use.index + word.length + 25).replace(/\s+/g, ' ').trim() + '…"');
    });
  }
  Object.keys(waived).forEach(function (w) { if (!waived[w]) out.push('termWaivers lists "' + w + '", which is no longer used early: remove the waiver'); });
  (waivers || []).forEach(function (w) { if (!w.why) out.push('the waiver for "' + w.word + '" must say why'); });
  return out;
}

// ---------------------------------------------------------------------------
// 4. Maths: nothing typed, everything worked out again
// ---------------------------------------------------------------------------

// A second, separate way to work the numbers out, so a fault in the builder's
// own arithmetic or formatting cannot agree with itself.
// The formula functions, worked out here without the builder's code. phi, the
// share of a normal curve below x, is added up as an area (Simpson's rule).
function phiByArea(x) {
  if (x < -8) return 0;
  if (x > 8) return 1;
  var n = 4000, h = x / n, area = 0, f = function (t) { return Math.exp(-t * t / 2); };
  for (var i = 0; i <= n; i++) area += f(i * h) * (i === 0 || i === n ? 1 : i % 2 ? 4 : 2);
  return 0.5 + area * h / 3 / Math.sqrt(2 * Math.PI);
}
var FORMULA_FUNCTIONS = { sqrt: function (x) { return Math.pow(x, 0.5); }, exp: function (x) { return Math.pow(Math.E, x); }, ln: function (x) { return Math.log2(x) * Math.LN2; }, phi: phiByArea };
assert.deepStrictEqual(Object.keys(FORMULA_FUNCTIONS).sort(), Object.keys(builder.FUNCTIONS).sort(), 'the test knows every function a formula may call');
[-3, -1.96, -0.625, 0, 0.5, 1, 1.976, 2.5, 4].forEach(function (x) {
  assert.ok(Math.abs(phiByArea(x) - builder.FUNCTIONS.phi(x)) < 1e-12, 'phi(' + x + ') agrees between the builder and the test');
});
assert.ok(Math.abs(phiByArea(1.959964) - 0.975) < 1e-6 && Math.abs(phiByArea(-1) - 0.158655254) < 1e-8, 'phi matches the normal table');
// Far tails: the builder's phi gives a true small number, not 0, checked against the published values
// (Abramowitz and Stegun, 26.2: Q(9) = 1.1285884e-19, Q(10) = 7.6198530e-24) to 1e-6 relative.
[[-9, 1.1285884e-19], [-10, 7.6198530e-24]].forEach(function (c) {
  var got = builder.FUNCTIONS.phi(c[0]);
  assert.ok(got > 0 && Math.abs(got - c[1]) / c[1] < 1e-6, 'phi(' + c[0] + ') is ' + c[1] + ' within 1e-6 relative, not ' + got);
});
// Beyond the table's five figures: the tail agrees with a second sum, the asymptotic series, to 1e-6 relative.
function phiAsymptotic(x) {
  var y = -x, sum = 1, term = 1;
  for (var k = 1; k < 12; k++) { term *= -(2 * k - 1) / (y * y); sum += term; }
  return Math.exp(-y * y / 2) / (y * Math.sqrt(2 * Math.PI)) * sum;
}
[-9, -10, -12, -20, -37].forEach(function (x) {
  var got = builder.FUNCTIONS.phi(x), want = phiAsymptotic(x);
  assert.ok(Math.abs(got - want) / want < 1e-6, 'phi(' + x + ') is ' + want + ' within 1e-6 relative, not ' + got);
});
assert.ok(Math.abs(builder.FUNCTIONS.phi(9) - (1 - 1.1286e-19)) < 1e-15 && builder.FUNCTIONS.phi(6) < 1 && builder.FUNCTIONS.phi(-6) > 0, 'phi above 5 is one less the tail');
[-5.5, -5, -4.99, 5, 5.5].forEach(function (x) {
  assert.ok(Math.abs(builder.FUNCTIONS.phi(x) - (x < 0 ? phiAsymptotic(x) : 1 - phiAsymptotic(-x))) < 1e-9, 'phi is continuous where the tail takes over, at ' + x);
});
assert.strictEqual(builder.evaluate('sqrt(a * a) + exp(ln(b)) - phi(0)', { a: 3, b: 2 }), 4.5, 'functions in a formula');
assert.throws(function () { builder.evaluate('sqrt(0 - 1)', {}); }, 'the root of a negative number is refused');
assert.throws(function () { builder.evaluate('sqrt + 1', {}); }, 'a function needs brackets');
// A percentage format never shows a chance that is neither nought nor certain as 0% or 100%: the builder stops instead.
[['pct0', 0.004], ['pct0', 0.996], ['pct1', 0.0004], ['pct1', 0.99996], ['pct2', 0.00004], ['pct2', 0.999996], ['pct2', -0.00004]].forEach(function (c) {
  assert.throws(function () { builder.FORMATS[c[0]](c[1]); }, /would show as .*; show more places or say it in words/, c[0] + ' refuses ' + c[1]);
});
assert.strictEqual(builder.FORMATS.pct2(0), '0.00%'); assert.strictEqual(builder.FORMATS.pct2(1), '100.00%'); assert.strictEqual(builder.FORMATS.pct1(0.5), '50.0%'); assert.strictEqual(builder.FORMATS.pct0(1.25), '125%');
// A lesson-shaped input: a result that would show as 0.00% stops the build.
assert.throws(function () { builder.fill('{{tiny}}', builder.compute({ inputs: { a: 1, b: 100000 }, results: { tiny: { is: 'a / b', as: 'pct2' } } })); }, /would show as/, 'a lesson result that would show as 0.00% is refused');

function recompute(lesson) {
  var names = Object.keys(FORMULA_FUNCTIONS), vals = names.map(function (n) { return FORMULA_FUNCTIONS[n]; }), formats = {};
  Object.keys(lesson.inputs).forEach(function (k) { names.push(k); vals.push(lesson.inputs[k]); formats[k] = 'int'; });
  Object.keys(lesson.results).forEach(function (k) {
    var r = lesson.results[k];
    assert.ok(/^[\w\s+\-*\/()<>.]+$/.test(r.is), 'formula for ' + k + ' uses only names, numbers and + - * / ( ) < >');
    vals.push(Function.apply(null, names.concat('"use strict"; return (' + r.is + ');')).apply(null, vals));
    names.push(k); formats[k] = r.as;
  });
  var values = {};
  names.forEach(function (n, i) { values[n] = vals[i]; });
  return { values: values, formats: formats };
}
var money = function (v, dp) {
  var parts = (Math.round(Math.abs(v) * Math.pow(10, dp)) / Math.pow(10, dp)).toFixed(dp).split('.');
  var whole = parts[0], out = '';
  while (whole.length > 3) { out = ',' + whole.slice(-3) + out; whole = whole.slice(0, -3); }
  return '£' + whole + out + (parts[1] ? '.' + parts[1] : '');
};
// A percentage never shows a value strictly between nought and a whole as 0% or 100% (the builder's rule, worked here its own way).
function notCertain(v, text) {
  var n = Math.abs(Number(text.replace('%', '')));
  assert.ok(!(v !== 0 && Math.abs(v) < 1 && (n === 0 || n === 100)), v + ' shows as ' + text + ', which it is not');
  return text;
}
var SHOW = {
  int: function (v) { assert.ok(Number.isInteger(Math.round(v * 1e6) / 1e6), 'int from a whole number'); return String(Math.round(v)); },
  pct0: function (v) { return notCertain(v, Math.round(v * 100) + '%'); },
  pct1: function (v) { return notCertain(v, (Math.round(v * 1000) / 10).toFixed(1) + '%'); },
  dec1: function (v) { return (Math.round(v * 10) / 10).toFixed(1); },
  dec2: function (v) { return (Math.round(v * 100) / 100).toFixed(2); },
  signed2: function (v) { var n = Math.round(Math.abs(v) * 100) / 100; return (v < 0 && n !== 0 ? '−' : '+') + money(n, 2).slice(1); },
  signed1: function (v) { var n = Math.round(Math.abs(v) * 10) / 10; return (v < 0 && n !== 0 ? '−' : '+') + money(n, 1).slice(1); },
  countRound: function (v) { return money(Math.round(v), 0).slice(1); },
  dec3: function (v) { return (Math.round(v * 1000) / 1000).toFixed(3); },
  dec4: function (v) { return (Math.round(v * 10000) / 10000).toFixed(4); },
  dec6: function (v) { return (Math.round(v * 1000000) / 1000000).toFixed(6); },
  gbp: function (v) { assert.ok(Number.isInteger(Math.round(v * 1e6) / 1e6), 'gbp from whole pounds'); return (v < 0 ? '−' : '') + money(v, 0); },
  gbpRound: function (v) { return money(v, 0); },
  gbpAbs: function (v) { return money(v, 2); },
  gbp4: function (v) { assert.ok(v >= 0, 'gbp4 is never negative'); return money(v, 4); },
  gbpSigned: function (v) { return (v < 0 ? '−' : '+') + money(v, 2); },
  chipsSigned: function (v) { var n = Math.round(v); return (n < 0 ? '−' : '+') + money(Math.abs(n), 0).slice(1); },
  callFold: function (v) { return v === true ? 'Call' : 'Fold'; },
  cmp: function (v) { return v === true ? '&gt;' : '&lt;'; },
  count: function (v) { assert.ok(Number.isInteger(Math.round(v * 1e6) / 1e6), 'count from a whole number'); return money(Math.round(v), 0).slice(1); },
  pct2: function (v) { return notCertain(v, (Math.round(v * 10000) / 100).toFixed(2) + '%'); },
  pp1: function (v) { var p = (Math.round(v * 1000) / 10).toFixed(1); return p + (p === '1.0' ? ' point' : ' points'); },
  oneIn: function (v) { var n = 1 / v; return '1 in ' + (n < 10 ? (Math.round(n * 10) / 10).toFixed(1) : money(Math.round(n), 0).slice(1)); }
};
function show(text, nums) {
  return text.replace(/\{\{\s*(\w+)\s*(?:\|\s*(\w+)\s*)?\}\}/g, function (m, name, fmt) {
    assert.ok(name in nums.values, 'value ' + name + ' exists');
    return SHOW[fmt || nums.formats[name]](nums.values[name]);
  });
}

// A typed number in a maths box: any digit outside {{ }}, other than in the
// line's label (the words before its first colon, e.g. "5s and 10s, not spades:").
function typedNumber(line) {
  var bare = line.replace(/\{\{[^}]*\}\}/g, '').replace(/<[^>]+>/g, '').replace(/&\w+;/g, '');
  var colon = bare.indexOf(':');
  return /\d/.test(colon === -1 ? bare : bare.slice(colon + 1));
}

// Displayed working must reproduce the displayed answer: scripts/working-check.js.
var workingProblems = require('./working-check.js').workingProblems;

function mathsProblems(lesson, html) {
  var out = [], nums = recompute(lesson), boxes = 0;
  allBlocks(lesson, function (b) {
    if (kindOf(b) !== 'mb') return;
    boxes++;
    b.mb.forEach(function (line) { if (typedNumber(line)) out.push('a number is typed in a maths box (use {{name}}): ' + line.trim()); });
    var expect = '<div class="mb">' + b.mb.map(function (l) { return show(l, nums).replace(/\[\[\w+\]\]/g, ''); }).join('\n') + '</div>';
    if (html.indexOf(expect) === -1) out.push('a maths box on the page differs from the sum worked out again: ' + b.mb[0].trim());
    var working = workingProblems(b.mb.map(function (l) { return show(l, nums); }));
    working.problems.forEach(function (p) { out.push(p); });
    workingChecked += working.checked;
  });
  var onPage = (html.match(/<div class="mb">/g) || []).length;
  if (onPage !== boxes) out.push('the page has ' + onPage + ' maths boxes; the content file has ' + boxes);
  // Results quoted outside the boxes (tables, prose) are worked out again too.
  var plain = function (s) { return s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(); };
  var pageText = plain(html);
  JSON.stringify(lesson, function (k, v) {
    if (typeof v === 'string' && /\{\{/.test(v)) {
      var want = plain(show(v, nums).replace(/\[\[(\w+)\]\]/g, function (m, code) { return builder.card(code, false); }));
      if (pageText.indexOf(want) === -1) out.push('text on the page differs from the sum worked out again: ' + v.slice(0, 70));
    }
    return v;
  });
  return out;
}

// ---------------------------------------------------------------------------
// 5. Shared styles only
// ---------------------------------------------------------------------------

function styleProblems(html, partials) {
  var out = [];
  var own = partialsGen.outsideBlocks(html, partials);
  if (/<style\b/i.test(own)) out.push('the page has a <style> block of its own');
  if (/\sstyle\s*=/i.test(own.replace(/<script[\s\S]*?<\/script>/g, ''))) out.push('the page has a style attribute of its own');
  if (/--[\w-]+\s*:/.test(own)) out.push('the page defines a CSS variable of its own');
  if (/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i.test(own.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '').replace(/&#\d+;/g, ''))) out.push('the page sets a colour of its own');
  var sheets = (html.match(/<link rel="stylesheet" href="[^"]*">/g) || []).map(function (l) { return /href="([^"]*)"/.exec(l)[1]; });
  if (JSON.stringify(sheets) !== JSON.stringify(SHARED_SHEETS)) out.push('the page must link exactly the shared stylesheets ' + SHARED_SHEETS.join(', ') + '; it links ' + sheets.join(', '));
  return out;
}

// A numbered part of a course is a module, never a lesson (decided 9 Dec 2026).
// Checked in what a visitor reads: the page text, without scripts, styles,
// comments or markup.
function wordingProblems(html) {
  var body = html.slice(html.indexOf('<body'));
  var text = body.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, ' ');
  var out = [];
  var re = /\blessons?\b/gi, m;
  while ((m = re.exec(text))) out.push('the page says "' + text.slice(Math.max(0, m.index - 30), m.index + 30).replace(/\s+/g, ' ').trim() + '": a numbered part of a course is a module');
  return out;
}

// ---------------------------------------------------------------------------
// 6. Partials, notices and the head
// ---------------------------------------------------------------------------

function pageProblems(html, entry, partials, sitemap) {
  var out = [];
  var count = function (s) { return html.split(s).length - 1; };
  partialsGen.REQUIRED.forEach(function (name) {
    if (count(partialsGen.open(name)) !== 1) out.push('needs exactly one ' + partialsGen.open(name) + ' block');
  });
  var coursePage = 'academy/' + entry.course + '/index.html';
  Object.keys(partialsGen.PAGE_PARTIALS).forEach(function (name) {
    var courseHas = partialsGen.PAGE_PARTIALS[name].indexOf(coursePage) !== -1;
    var listed = partialsGen.PAGE_PARTIALS[name].indexOf(entry.page) !== -1;
    if (courseHas !== listed) out.push('the ' + name + ' list does not treat the lesson as it treats its course page');
    var body = partials[name] || '';
    if (courseHas && (count(partialsGen.open(name)) !== 1 || html.indexOf(body) === -1)) out.push('the lesson must carry the ' + name + ' its course page carries');
    if (!courseHas && count(partialsGen.open(name)) !== 0) out.push('the lesson carries a ' + name + ' its course page does not');
  });
  partialsGen.lint(html, partials, entry.page).forEach(function (p) { out.push(p); });

  var url = 'https://mathswins.co.uk' + entry.url;
  var title = (/<title>([^<]*)<\/title>/.exec(html) || [])[1] || '';
  var desc = (/<meta name="description" content="([^"]*)">/.exec(html) || [])[1] || '';
  if (!/ \| MathsWins$/.test(title) || title.length >= 60) out.push('title must end "| MathsWins" and be under 60 characters: "' + title + '"');
  if (!desc || desc.length >= 155) out.push('meta description must be present and under 155 characters');
  ['<link rel="canonical" href="' + url + '">', '<meta property="og:url" content="' + url + '">', '<meta property="og:title"', '<meta property="og:description"', '<meta property="og:image"', '<meta name="twitter:card"']
    .forEach(function (tag) { if (count(tag) !== 1) out.push('head needs exactly one ' + tag); });
  if (/<meta[^>]*name="robots"[^>]*noindex/i.test(html)) out.push('a lesson page must be indexable');
  if (sitemap.indexOf('<loc>' + url + '</loc>') === -1) out.push('the lesson is not in sitemap.xml');
  var ld = /<script type="application\/ld\+json">\n([^\n]*)\n<\/script>/.exec(html);
  try {
    var data = JSON.parse(ld[1]);
    if (data.url !== url) out.push('JSON-LD url is not the page');
    if (data.isAccessibleForFree !== (entry.module === 1)) out.push('JSON-LD isAccessibleForFree must be true only for Module 1');
    if (entry.module !== 1 && !(data.hasPart && data.hasPart.cssSelector === '.paid' && count('<div class="paid">') > 0)) out.push('JSON-LD must mark the paid part of the page (.paid)');
  } catch (e) { out.push('JSON-LD missing or not valid JSON'); }
  if (/<a\b[^>]*href="#?"/.test(html)) out.push('an empty link');
  if (count('<a href="/academy/' + entry.course + '/">') < 1) out.push('no link back to the course page');
  return out;
}

// ---------------------------------------------------------------------------
// 7. Practice
// ---------------------------------------------------------------------------

// Cards named in a piece of text ("A♠", "10♦", "[[Kh]]") that appear more than once.
function repeatedCards(text) {
  var SUIT = { '\u2660': 's', '\u2665': 'h', '\u2666': 'd', '\u2663': 'c' }, seen = {}, twice = [];
  (String(text).match(/(?:10|[2-9TJQKA])[\u2660\u2665\u2666\u2663]|\[\[(?:10|[2-9TJQKA])[shdc]\]\]/g) || []).forEach(function (t) {
    var c = t.charAt(0) === '[' ? t.slice(2, -2) : t.slice(0, -1) + SUIT[t.slice(-1)];
    c = c.replace(/^10/, 'T');
    if (seen[c] && twice.indexOf(c) === -1) twice.push(c);
    seen[c] = true;
  });
  return twice;
}
assert.deepStrictEqual(repeatedCards('You hold 8\u26667\u2666. The board is K\u2660 9\u2660 4\u2660 7\u2666 2\u2663.'), ['7d'], 'a card dealt twice is found');
assert.deepStrictEqual(repeatedCards('You hold [[Ah]] and A\u2665, on 10\u2660 T\u2660'), ['Ah', 'Ts'], 'small cards and tens are read too');
assert.deepStrictEqual(repeatedCards('A\u2660 5\u2666 or 8\u2666 6\u2666 on K\u2660 9\u2660 4\u2660 7\u2666 2\u2663'), [], 'different cards pass');

function practiceProblems(lesson, html) {
  var out = [];
  var need = function (ok, msg) { if (!ok) out.push(msg); };
  var unesc = function (s) { return s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'); };
  var loads = html.indexOf('<script src="/assets/practice-check.js"></script>');
  var set = html.indexOf('<div class="practice">');
  if (!lesson.practice) {
    need(set === -1 && loads === -1, 'the page has a practice set its content file does not');
    return out;
  }
  need(Array.isArray(lesson.practice) && lesson.practice.length > 0, 'practice has no questions');
  // After the last section, before the "next" line, inside the last .paid part.
  need(set > html.lastIndexOf('<h2><span class="num">') && set < html.indexOf('<p class="next">'), 'practice must come after the last section');
  need(set > html.lastIndexOf('<div class="paid">') && html.lastIndexOf('<div class="paid">') > html.indexOf('<main'), 'practice must be inside the .paid part');
  need(html.indexOf('<h2>Practice</h2>\n<p class="tally">0 of ' + lesson.practice.length + ' correct</p>') !== -1, 'practice needs its heading and tally');
  need(loads !== -1 && loads < html.indexOf('<script src="/assets/lesson.js"></script>'), 'a page with practice loads practice-check.js before lesson.js');

  var nums = recompute(lesson);
  var built = html.slice(set).split('<div class="box pq"').slice(1);
  need(built.length === lesson.practice.length, 'the page has ' + built.length + ' practice questions; the content file has ' + lesson.practice.length);
  lesson.practice.forEach(function (p, i) {
    var where = 'practice question ' + (i + 1);
    need(p.q, where + ' has no question');
    var twice = repeatedCards(String(p.q) + ' ' + (p.options || []).join(' '));
    need(!twice.length, where + ' names the same card twice (' + twice.join(', ') + '): no deal has two of a card');
    need(p.explain && p.explain.length, where + ' has no explanation');
    need(Object.keys(p).every(function (k) { return ['q', 'assumes', 'options', 'answer', 'explain'].indexOf(k) !== -1; }), where + ' has a field that is not q, assumes, options, answer or explain');
    var attrs = unesc(String(built[i]).split('>\n')[0]);
    var shown, answer;
    if (p.options) {
      if (p.options.indexOf(p.answer) === -1) { out.push(where + ': the answer is not one of its options'); return; }
      shown = p.answer;
      answer = { option: p.answer };
      need(attrs === ' data-options="' + JSON.stringify(p.options) + '" data-answer="' + p.answer + '"', where + ': the page does not record its options and answer');
    } else {
      if (!Object.prototype.hasOwnProperty.call(nums.values, p.answer)) { out.push(where + ': the answer "' + p.answer + '" is not a value in the content file'); return; }
      var format = nums.formats[p.answer], value = nums.values[p.answer];
      if (check.FORMATS.indexOf(format) === -1) { out.push(where + ': an answer shown as "' + format + '" cannot be typed'); return; }
      shown = SHOW[format](value);
      answer = { value: value, format: format };
      var got = /^ data-format="(\w+)" data-answer="([^"]+)"$/.exec(attrs);
      need(got && got[1] === format && Math.abs(Number(got[2]) - value) <= 1e-9 * Math.max(1, Math.abs(value)), where + ': the page does not record the answer worked out again here');
    }
    var page = /<details><summary>Show the answer<\/summary>\n<p class="pq-answer"><strong>([^\n]*)<\/strong><\/p>\n/.exec(String(built[i]));
    need(page && unesc(page[1]) === shown, where + ': the page must show the answer as ' + shown);
    // The answer the page shows must be marked right when it is typed back ("1.7 points" is typed "1.7").
    need(check(p.options ? shown : shown.replace(/ points?$/, ''), answer), where + ': the answer shown, ' + shown + ', would be marked wrong');
  });
  return out;
}

// ---------------------------------------------------------------------------
// The checks must catch what they are for
// ---------------------------------------------------------------------------

assert.deepStrictEqual(termWords('Bet, call, fold.'), ['bet', 'call', 'fold']);
assert.deepStrictEqual(termWords('Expected value (EV)'), ['ev', 'expected value']);
assert.deepStrictEqual(termWords('The pot'), ['pot']);
var T = function (body) { return '<main><h2><span class="num">1</span>Outs first</h2>' + body + '</main>'; };
var TERM = function (w) { return '<div class="box term"><span class="tag">Term</span><p><dfn>' + w + '</dfn>: meaning.</p></div>'; };
assert.strictEqual(termProblems(T('<p>Count your outs.</p>' + TERM('An out')), []).length, 1, 'a word used before its Term box is caught');
assert.strictEqual(termProblems(T(TERM('An out') + '<p>Count your outs.</p>'), []).length, 0, 'a word used after its Term box is fine');
assert.strictEqual(termProblems(T('<p>Without doubt.</p>' + TERM('An out')), []).length, 0, 'a longer word that contains the term is not a use');
assert.strictEqual(termProblems(T('<p>Count your outs.</p>' + TERM('An out')), [{ word: 'out', why: 'x' }]).length, 0, 'a waiver covers its word');
assert.strictEqual(termProblems(T(TERM('An out')), [{ word: 'out', why: 'x' }]).length, 1, 'a waiver that is no longer needed is reported');
assert.strictEqual(typedNumber('Hearts still to come:   {{suit}} − {{seen}} = <span class="hl">{{outs}} outs</span>'), false);
assert.strictEqual(typedNumber('Hearts still to come:   13 − {{seen}} = {{outs}}'), true, 'a typed input is caught');
assert.strictEqual(typedNumber('  = {{bet|gbp}} ÷ {{finalPot}} = 25.0%'), true, 'a typed result is caught');
assert.strictEqual(typedNumber('5s and 10s, not spades:   {{offSuit}} + {{offSuit}} = {{sideOuts}}'), false, 'digits in a label are words, not numbers');
assert.strictEqual(typedNumber('Decide:      your % &gt; break-even → call'), false);
var W = function (lines) { return workingProblems(lines); };
assert.strictEqual(W(['EV of calling', '  = 0.196 × £150 − 0.804 × £50', '  = <span class="hl">−£10.87</span>']).problems.length, 1, 'rounded decimals that do not give the answer shown are caught (they give −£10.80)');
assert.deepStrictEqual(W(['EV of calling', '  = 9/46 × £150 − 37/46 × £50', '  = (£1,350 − £1,850) ÷ 46', '  = <span class="hl">−£10.87</span>']), { problems: [], checked: 2 }, 'fraction working that gives the answer shown passes, both lines checked');
assert.strictEqual(W(['  = (£1,350 − £1,850) ÷ 46', '  = −£10.86']).problems.length, 1, 'a result a penny out is caught');
assert.deepStrictEqual(W(['Flush draw on the turn:   9 ÷ 46 = <span class="hl">19.6%</span>']), { problems: [], checked: 1 }, 'a ÷ b = a percentage');
assert.strictEqual(W(['You win:   9 ÷ 46 = 19.5%']).problems.length, 1, 'a ÷ b with the wrong percentage is caught');
assert.deepStrictEqual(W(['5s and 10s, not spades:   3 + 3 = 6', 'You pay:   4 calls × £50     = £200', 'Hearts still to come:   13 − 4 = 9 outs']), { problems: [], checked: 3 }, 'labels with digits and unit words are read');
assert.strictEqual(W(['You pay:   4 calls × £50     = £250']).problems.length, 1);
assert.deepStrictEqual(W(['Needed to break even', '  = your call ÷ the pot after you call', '  = £50 ÷ (£100 + £50 + £50)', '  = £50 ÷ £200 = 25.0%']), { problems: [], checked: 2 }, 'a sum carried over several lines is checked against the result at its end');
assert.strictEqual(W(['Hit once or more:   1 − 0.650 = 35.1%']).problems.length, 1);
assert.deepStrictEqual(W(['19.6% &lt; 25.0%  →  FOLD']), { problems: [], checked: 1 });
assert.strictEqual(W(['19.6% &gt; 25.0%  →  CALL']).problems.length, 1, 'a false comparison is caught');
assert.deepStrictEqual(W(['  =  eq × (pot + bet) − (1 − eq) × call', 'Two cards to come: 1 − miss × miss', '                   (≈ outs × 2)', 'Decide:      your % &gt; break-even → call', 'EV = +£5.43']), { problems: [], checked: 0 }, 'formulas in words are not working');

// ---------------------------------------------------------------------------
// 4b. Maths-box lines fit a 320px phone
// ---------------------------------------------------------------------------

// A maths box keeps its lines (white-space: pre-wrap), so a line too long for
// the screen breaks mid-sum. Measured on the built pages with DM Mono at 320px
// (lesson.css, max-width:400px): a box holds 38 characters, and 35 inside a
// "Show the answer" block. Carry a longer sum on to a line starting with "=".
var MB_MAX = 38, MB_MAX_IN_ANSWER = 35;
function lineLengthProblems(html) {
  var out = [], re = /<div class="mb">([\s\S]*?)<\/div>/g, m;
  while ((m = re.exec(html))) {
    var before = html.slice(0, m.index);
    var inAnswer = (before.match(/<details\b[^>]*>/g) || []).length > (before.match(/<\/details>/g) || []).length;
    var max = inAnswer ? MB_MAX_IN_ANSWER : MB_MAX;
    m[1].replace(/<[^>]+>/g, '').replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;/g, '&').split('\n').forEach(function (line) {
      var n = Array.from(line.replace(/\s+$/, '')).length;
      if (n > max) out.push('a maths-box line is ' + n + ' characters' + (inAnswer ? ' inside an answer' : '') + ' (most ' + max + '), so it breaks on a 320px phone: "' + line.trim() + '"');
    });
  }
  return out;
}
assert.strictEqual(lineLengthProblems('<div class="mb">' + 'x'.repeat(MB_MAX) + '</div>').length, 0, 'a line at the limit passes');
assert.strictEqual(lineLengthProblems('<div class="mb">' + 'x'.repeat(MB_MAX + 1) + '</div>').length, 1, 'a long line is caught');
assert.strictEqual(lineLengthProblems('<details><div class="mb">' + 'x'.repeat(MB_MAX_IN_ANSWER + 1) + '</div></details>').length, 1, 'a long line in an answer is caught');
assert.strictEqual(lineLengthProblems('<details open class="x"><div class="mb">' + 'x'.repeat(MB_MAX_IN_ANSWER + 1) + '</div></details>').length, 1, 'an answer block with attributes is still an answer');

// The tool at the end of a lesson: listed once in build-lessons.js (TOOLS:
// name, title, scripts) and registered by its course's tools file with the
// course-neutral runner, /assets/lesson-tools.js. The rounding rule, the runner
// and every file named in TOOLS are run here in a vm with a stub window and
// document (the page is still "loading", so no tool is drawn), and each
// register() call is recorded with the file that made it: { name: [files] }.
var TOOL_BASE = ['/assets/tool-numbers.js', '/assets/lesson-tools.js'];
function toolRegistry(tools) {
  var files = TOOL_BASE.slice(), registered = Object.create(null), current = null;
  Object.keys(tools).forEach(function (name) {
    tools[name].scripts.forEach(function (src) { if (files.indexOf(src) === -1) files.push(src); });
  });
  var noop = function () {};
  var sandbox = { console: console, setTimeout: setTimeout,
    document: { readyState: 'loading', addEventListener: noop, querySelectorAll: function () { return []; } } };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  files.forEach(function (src) {
    current = src;
    vm.runInContext(read(src.slice(1)), sandbox, { filename: src });
    if (src === '/assets/lesson-tools.js') {
      var runner = sandbox.mwLessonTools, real = runner.register;
      runner.register = function (name, make) { (registered[name] = registered[name] || []).push(current); return real(name, make); };
    }
  });
  return registered;
}
// What is wrong between the list in TOOLS and the registrations.
function registryProblems(tools, registered) {
  var out = [];
  Object.keys(tools).forEach(function (name) {
    var by = registered[name] || [];
    if (!by.length) out.push('the tool "' + name + '" is in TOOLS in build-lessons.js, but no tools file registers it');
    else if (by.length > 1) out.push('the tool "' + name + '" is registered more than once: ' + by.join(', '));
    else if (tools[name].scripts.indexOf(by[0]) === -1) out.push('the tool "' + name + '" is registered by ' + by[0] + ', which is not in its scripts in TOOLS');
  });
  Object.keys(registered).forEach(function (name) {
    if (!Object.prototype.hasOwnProperty.call(tools, name)) out.push(registered[name].join(', ') + ' registers the tool "' + name + '", which is not in TOOLS in build-lessons.js');
  });
  return out;
}
// A name written twice in build-lessons.js's TOOLS list would silently replace
// the first tool with the second (an object keeps the last key), so the names
// are read from the source and must all differ.
function duplicateToolNames(source) {
  var start = source.indexOf('var TOOLS = {'), end = source.indexOf('\n};', start), seen = {}, dup = [];
  (source.slice(start, end).match(/^  ([A-Za-z0-9_]+): \{/gm) || []).forEach(function (m) { var n = m.trim().split(':')[0]; if (seen[n]) dup.push(n); seen[n] = true; });
  return dup;
}
assert.deepStrictEqual(duplicateToolNames(fs.readFileSync(path.join(__dirname, 'build-lessons.js'), 'utf8')), [], 'no tool name is listed twice in build-lessons.js');
assert.deepStrictEqual(duplicateToolNames('var TOOLS = {\n  a: { title: 1 },\n  b: { title: 2 },\n  a: { title: 3 }\n};'), ['a'], 'a tool name listed twice is caught');
var TOOL_FILES = toolRegistry(builder.TOOLS);
assert.deepStrictEqual(Object.keys(TOOL_FILES).sort(), Object.keys(builder.TOOLS).sort(), 'the tools registered with /assets/lesson-tools.js are the tools build-lessons.js lists');
assert.deepStrictEqual(registryProblems(builder.TOOLS, TOOL_FILES), [], 'each tool is registered once, by a file in its own scripts');
(function () {
  var extraTool = Object.assign({}, builder.TOOLS, { nothing: { title: 'Nothing', scripts: ['/assets/poker-engine.js', '/assets/poker-tools.js'] } });
  assert.ok(registryProblems(extraTool, TOOL_FILES).length >= 1, 'a TOOLS entry that no file registers is caught');
  var extraRegistration = Object.assign({}, TOOL_FILES, { nothing: ['/assets/poker-tools.js'] });
  assert.ok(registryProblems(builder.TOOLS, extraRegistration).length >= 1, 'a registration with no TOOLS entry is caught');
  var elsewhere = Object.assign({}, TOOL_FILES, { combos: ['/assets/lesson-tools.js'] });
  assert.ok(registryProblems(builder.TOOLS, elsewhere).length >= 1, 'a tool registered by a file outside its scripts is caught');
})();
function toolProblems(lesson, html) {
  var out = [];
  var need = function (ok, msg) { if (!ok) out.push(msg); };
  var at = html.indexOf('<section class="tool"');
  var runs = html.indexOf('<script src="/assets/lesson-tools.js"></script>');
  if (!lesson.tool) {
    need(at === -1 && runs === -1, 'the page has a tool its content file does not');
    return out;
  }
  var name = lesson.tool.name;
  need(Object.prototype.hasOwnProperty.call(TOOL_FILES, name), 'the tool "' + name + '" is not one a tools file registers with /assets/lesson-tools.js');
  need(html.split('<section class="tool"').length === 2, 'a lesson has at most one tool');
  need(html.indexOf('<section class="tool" data-tool="' + name + '">') === at && at !== -1, 'the page does not have the "' + name + '" tool');
  need(at > html.lastIndexOf('<h2><span class="num">') && at > html.indexOf('<div class="practice">') && at < html.indexOf('<p class="next">'), 'the tool must come after the last section and the practice set');
  need(at > html.lastIndexOf('<div class="paid">') && html.lastIndexOf('<div class="paid">') > html.indexOf('<main'), 'the tool must be inside the .paid part');
  need(html.indexOf('<div class="tool-ui"></div>', at) !== -1 && html.indexOf('<noscript>', at) !== -1, 'the tool needs its empty .tool-ui and a line for no JavaScript');
  var scripts = TOOL_BASE.concat((builder.TOOLS[name] || {}).scripts || []);
  var last = html.indexOf('<script src="/assets/lesson.js"></script>');
  scripts.forEach(function (src) {
    var i = html.indexOf('<script src="' + src + '"></script>');
    need(i > last, 'the tool needs ' + src + ', loaded after the one before it');
    need(fs.existsSync(path.join(ROOT, src)), src + ' does not exist');
    last = i;
  });
  return out;
}

// Sums written out in prose must reproduce their answers too: the explanation of
// a practice question and the worked answer of a Your-turn question. Each
// sentence or clause holding an "=" is read as a line of working, as shown.
// The sums written out in prose: each practice explanation and each Your-turn
// answer, as [where, text].
function proseTexts(lesson) {
  var texts = [];
  (lesson.practice || []).forEach(function (p, i) { if (typeof p.explain === 'string') texts.push(['practice question ' + (i + 1), p.explain]); });
  turnQuestions(lesson).forEach(function (q, i) { texts.push(['Your turn Q' + (i + 1), q.a]); });
  return texts;
}
// The parts of a piece of prose that are working: each sentence or clause
// holding an "=".
function workingParts(text) {
  return text.split(/(?<=[.;:])\s+|,\s+(?=[a-z])/).filter(function (part) { return part.indexOf('=') !== -1; }).map(function (part) { return part.replace(/[.;:]$/, ''); });
}
function turnQuestions(lesson) {
  var qs = [];
  (function walk(x) {
    if (Array.isArray(x)) return x.forEach(walk);
    if (!x || typeof x !== 'object') return;
    if (x.turn) x.turn.questions.forEach(function (q) { qs.push(q); });
    Object.keys(x).forEach(function (k) { walk(x[k]); });
  })(lesson.sections);
  return qs;
}
function proseWorkingProblems(lesson) {
  var nums = recompute(lesson), out = [], checked = 0;
  proseTexts(lesson).forEach(function (t) {
    workingParts(show(t[1], nums).replace(/<[^>]+>/g, '')).forEach(function (part) {
      var r = workingProblems([part]);
      checked += r.checked;
      r.problems.forEach(function (p) { out.push(t[0] + ': ' + p.replace('the box shows', 'the text says')); });
    });
  });
  return { problems: out, checked: checked };
}

// ---------------------------------------------------------------------------
// 4c. What a question's sum assumes is stated, in the standard words
// ---------------------------------------------------------------------------

// The fold, call, equity and raise figures of each lesson: fold and call
// rates, equities, the equity or fold rate a bet or call needs, and what a
// bluff, a value bet or a call is worth. A question whose sum uses one of them,
// directly or through a result built from it, must say what it assumes
// (assumes: [...], with the sentences in build-lessons.js ASSUMPTIONS), or
// declare that it relies on none of them (assumes: []). The sum of a question:
// the answer of a number question, the values named in the explanation of a
// choice question, the values named in the verdict and answer of a Your-turn
// question.
var RELIES_ON = {
  'poker/01': ['eqAA', 'eqAKs', 'eqAKo', 'eq22', 'eq76s', 'eq76o', 'eq72o', 'akEq', 'twosEq', 'offAkEq', 'offTwosEq'],
  'poker/02': ['need', 'smallNeed', 'q1need', 'needPotBet', 'ev', 'smallEv', 'comboEv', 'maxBet'],
  'poker/03': ['vsAA', 'vsKK', 'vsQQ', 'vsJJ', 'vsAK', 'vsAJ', 'vsKQ'],
  'poker/04': ['foldNeed', 'qNeed', 'tNeed', 'hNeed', 'tqNeed', 'pNeed', 'ev', 'works', 'q1need', 'q3fold', 'q3ev', 'p4fold', 'p4quarter', 'p4win', 'p4lose', 'p4ev', 'p4need'],
  'poker/05': ['eqAA', 'eqKK', 'eqQQ', 'eqAK', 'pairsEq', 'akEq', 'rangeEq', 'naive', 'need', 'ev', 'cheapNeed', 'cheapEv', 'qEqA', 'qEqB', 'qEq', 'p5eq', 'p5need', 'p5ev'],
  'poker/06': ['need', 'later', 'missShare', 'q1setNeed', 'q1miss', 'q3miss', 'q3later', 'p6need', 'p6miss', 'p6later', 'p6fl', 'ajEq', 'ajHitEq'],
  'poker/07': ['thirdNeed', 'halfNeed', 'twoThirdNeed', 'potNeed', 'overNeed', 'thirdFold', 'halfFold', 'twoThirdFold', 'potFold', 'overFold', 'valuePerBluffPot', 'valuePerBluffHalf', 'valuePerBluffThird', 'callHalf', 'callPot', 'callOver', 'evHalf', 'evPot', 'evOver', 'q1need', 'q3fold', 'q3need', 'p7third', 'p7over', 'p7fold', 'p7foldOver', 'p7small', 'p7big', 'p7value'],
  'poker/08': ['foldNeed', 'foldsStation', 'foldsTight', 'callsWorseStation', 'callsWorseTight', 'evBluffStation', 'evBluffTight', 'evValueStation', 'evValueTight', 'p8bluff', 'p8bluffTight', 'p8value'],
  'poker/09': ['bluffShare', 'callEv', 'mdfThird', 'mdfHalf', 'mdfTwoThird', 'mdfPot', 'mdfOver', 'foldMaxPot', 'bluffsHigh', 'bluffsLow', 'evHigh', 'evLow', 'q1mdf', 'q1bluffs', 'q2mdf', 'p9third', 'p9over', 'p9mdfSmall', 'p9mdfOver', 'p9evHigh', 'p9evLow'],
  'poker/10': ['need', 'premium', 'wtaNeed'],
  'poker/11': ['bluffShare', 'need'],
  'poker/12': ['eq76', 'eq72', 'eqK4', 'eqT5', 'eqQ9', 'eqAJ', 'eq72any', 'foldP', 'callP', 'needFold', 'need', 'pNeedBig'],
  'poker/13': ['aaWin', 'aaTie', 'kkWin', 'kkTie', 'eqK9', 'needPlain', 'needKo'],
  'poker/14': ['eqHand', 'aNeed', 'bNeed', 'cNeed', 'dNeed', 'needGap', 'evenNeed'],
  'poker/15': ['alphaHalf', 'alphaPot', 'alphaOver', 'foldsOften', 'foldsRarely', 'shareHalf', 'sharePot', 'shareOver', 'bluffsHalf', 'bluffsPot', 'bluffsOver', 'qAlpha', 'qBluffs', 'qFold', 'qShare'],
  'poker/16': ['callsSmall', 'callsMid', 'callsBig', 'bigNeeds'],
  'poker/17': ['need', 'callEv', 'callEvTight', 'foldsBalanced', 'foldsTooMuch', 'foldsTooLittle'],
  'poker/18': [],
  'poker/19': [],
  'poker/20': [],
  'poker/21': ['eqDraw', 'eqNut', 'eqAir', 'calledDraw', 'calledAir', 'checkDraw', 'checkAir', 'betDraw', 'betAir', 'drawGain', 'airLoss', 'needDraw', 'needNut', 'needAir', 'foldsHere', 'foldEach', 'potBluffNeeds', 'eqA9', 'eqKJ', 'eq55', 'eqQT', 'foldScared', 'eqScared', 'foldSensible', 'eqSensible', 'need', 'bullyNeeds', 'qFold', 'qBet', 'qNeed'],
  // Sports Betting Modules 1–7 teach prices, the book, fair chances, expected value, accumulators and goals; no question relies on a fold, call, equity or raise figure.
  'sports-betting/01': [],
  'sports-betting/02': [],
  'sports-betting/03': [],
  'sports-betting/04': [],
  'sports-betting/05': [],
  'sports-betting/06': [],
  'sports-betting/07': [],
  'sports-betting/08': [],
  'sports-betting/09': [],
  'sports-betting/10': [],
  'sports-betting/11': [],
  'sports-betting/12': [],
  'sports-betting/13': [],
  'sports-betting/14': [],
  'sports-betting/15': [],
  'sports-betting/16': [],
  // Module 1 counts lines and chances; no question relies on a fold, call, equity or raise figure.
  'lottery/01': [],
  'lottery/02': [],
  'lottery/03': [],
  'lottery/04': [],
  'lottery/05': [],
  'lottery/06': [],
  'roulette/01': [],
  'roulette/02': [],
  'roulette/03': [],
  'roulette/04': [],
  'roulette/05': [],
  'slots/01': [],
  'slots/02': [],
  'slots/03': [],
  'slots/04': [],
  'slots/05': [],
  'slots/06': [],
  'slots/07': [],
  'trading/01': [],
  'trading/02': [],
  'trading/03': [],
  'trading/04': [],
  'trading/05': [],
  'trading/06': [],
  'crypto-trading/01': [],
  'crypto-trading/02': [],
  'crypto-trading/03': [],
  'crypto-trading/04': [],
  'crypto-trading/05': [],
  'crypto-trading/06': [],
  'crypto-trading/07': [],
  'crypto-trading/08': [],
  'crypto-trading/09': [],
  'crypto-trading/10': [],
  'options/01': [],
  'options/02': [],
  'options/03': [],
  'options/04': [],
  'options/05': [],
  'options/06': [],
  'options/07': [],
  'options/08': [],
  'options/09': [],
  'options/10': [],
  'craps/01': [],
  'craps/02': [],
  'craps/03': [],
  'craps/04': [],
  'craps/05': [],
  'baccarat/01': [],
  'baccarat/02': [],
  'baccarat/03': [],
  'baccarat/04': [],
  'blackjack/01': [],
  'blackjack/02': [],
  'blackjack/03': [],
  'blackjack/04': [],
  'blackjack/05': [],
  'blackjack/06': [],
  'blackjack/07': [],
  'blackjack/08': [],
  'blackjack/09': [],
  'blackjack/10': [],
  'blackjack/11': []
};
function lessonKey(entry) { return entry.course + '/' + (entry.module < 10 ? '0' : '') + entry.module; }
// Every input and result a value is built from, itself included.
function builtFrom(lesson, names) {
  var seen = {}, todo = names.slice();
  while (todo.length) {
    var n = todo.pop();
    if (seen[n]) continue;
    seen[n] = true;
    if (lesson.results[n]) (lesson.results[n].is.match(/[A-Za-z_]\w*/g) || []).forEach(function (t) { todo.push(t); });
  }
  return Object.keys(seen);
}
var named = function (x) { return (JSON.stringify(x || '').match(/\{\{\s*\w+/g) || []).map(function (t) { return t.replace(/^\{\{\s*/, ''); }); };
function assumptionProblems(lesson, entry, html, emptyAllowed) {
  var out = [], key = lessonKey(entry), figures = RELIES_ON[key];
  if (!figures) return [key + ' has no entry in RELIES_ON: list its fold, call, equity and raise figures'];
  var nums = recompute(lesson), empty = emptyAllowed || {}, unused = Object.assign({}, empty);
  figures.forEach(function (f) { if (!(f in nums.values)) out.push('RELIES_ON lists "' + f + '", which is not a value in ' + key); });
  var plain = function (s) { return s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(); };
  var pageText = plain(html);
  var questions = (lesson.practice || []).map(function (p, i) { return ['practice question ' + (i + 1), p, p.options ? named(p.explain) : [p.answer]]; })
    .concat(turnQuestions(lesson).map(function (q, i) { return ['Your turn Q' + (i + 1), q, named([q.verdict, q.a])]; }));
  questions.forEach(function (t) {
    var q = t[1], uses = builtFrom(lesson, t[2]).filter(function (n) { return figures.indexOf(n) !== -1; });
    if (uses.length && !Array.isArray(q.assumes)) out.push(t[0] + ' uses ' + uses.join(', ') + ' but does not say what it assumes (assumes: [...])');
    var excused = Object.prototype.hasOwnProperty.call(empty, t[0]);
    if (excused) delete unused[t[0]];
    if (excused && !(Array.isArray(q.assumes) && q.assumes.length === 0)) out.push('EMPTY_ASSUMES lists ' + t[0] + ', which does not have assumes: []: remove it from the list');
    if (q.assumes === undefined) return;
    if (!Array.isArray(q.assumes)) { out.push(t[0] + ': assumes must be a list'); return; }
    if (!q.assumes.length && !excused) out.push(t[0] + ' has assumes: [] but is not in EMPTY_ASSUMES: name what it assumes, or list it there with the reason none of the sentences applies');
    var order = Object.keys(builder.ASSUMPTIONS), last = -1;
    q.assumes.forEach(function (k) {
      var at = order.indexOf(k);
      if (at === -1) out.push(t[0] + ': unknown assumption "' + k + '"');
      else if (at <= last) out.push(t[0] + ': assumptions are listed once each, in the order of build-lessons.js ASSUMPTIONS');
      last = at;
    });
    var want = plain(show(q.q, nums).replace(/\[\[(\w+)\]\]/g, function (m, code) { return builder.card(code, false); })) +
      q.assumes.map(function (k) { return ' ' + builder.ASSUMPTIONS[k]; }).join('');
    if (pageText.indexOf(want) === -1) out.push(t[0] + ': the page does not show the question followed by its assumptions: "' + want.slice(0, 90) + '"');
  });
  Object.keys(unused).forEach(function (w) { out.push('EMPTY_ASSUMES lists ' + w + ', which ' + key + ' does not have'); });
  return out;
}

// ---------------------------------------------------------------------------
// 4d. Working that is right only by coincidence
// ---------------------------------------------------------------------------

// Working written with named figures is worked out again with each input
// moved a little, one at a time. Working that names the wrong figure can still
// add up when two figures happen to be equal (a fold rate of 50% is also the
// call rate); once an input moves, it no longer does. Each input moves by one
// step of the coarsest precision it is shown at, so every number on the page
// stays exact: 1 for an input shown whole, 0.01 for one shown as a whole
// percentage. An input that is never shown moves by 7%. A nudge that leaves a
// value its format cannot show (a count that is no longer whole) is skipped
// for that piece of working. Prose working that has a number typed by hand
// cannot follow a nudge, so it is left to the typed-figure list below.
// Inputs that are constants of the arithmetic, not figures of an example: one
// whole, two, a half, nothing, and the orderings of three, five or seven cards.
var CONSTANTS = ['whole', 'two', 'half', 'halves', 'none', 'even', 'order3', 'order5', 'order7', 'six'];
var STEP = { int: 1, count: 1, gbp: 1, gbpRound: 1, countRound: 1, chipsSigned: 1, pct0: 0.01, pct1: 0.001, pct2: 0.0001, pp1: 0.001, dec1: 0.1, dec2: 0.01, dec3: 0.001, dec4: 0.0001, dec6: 0.000001, signed1: 0.1, signed2: 0.01, gbpAbs: 0.01, gbpSigned: 0.01, gbp4: 0.0001 };
function inputSteps(lesson) {
  var shownAs = {};
  JSON.stringify(lesson, function (k, v) {
    if (typeof v === 'string') v.replace(/\{\{\s*(\w+)\s*(?:\|\s*(\w+)\s*)?\}\}/g, function (m, name, fmt) {
      if (Object.prototype.hasOwnProperty.call(lesson.inputs, name)) (shownAs[name] = shownAs[name] || []).push(fmt || 'int');
      return m;
    });
    return v;
  });
  var steps = {};
  Object.keys(lesson.inputs).forEach(function (name) {
    var units = (shownAs[name] || []).map(function (f) { return STEP[f]; }).filter(function (u) { return u !== undefined; });
    steps[name] = units.length ? { by: Math.max.apply(null, units) } : { times: 1.07 };
  });
  return steps;
}
// Every piece of working written with named figures only: maths-box lines (a
// box at a time) and prose parts with no number typed in them.
function namedWorking(lesson) {
  var pieces = [];
  allBlocks(lesson, function (b) { if (kindOf(b) === 'mb') pieces.push({ box: b.mb[0].trim(), lines: b.mb }); });
  proseTexts(lesson).forEach(function (t) {
    workingParts(t[1].replace(/<[^>]+>/g, '')).forEach(function (part) {
      if (!/\d/.test(part.replace(/\{\{[^}]*\}\}/g, ''))) pieces.push({ where: t[0], lines: [part] });
    });
  });
  return pieces;
}
// The line a failure is in, as listed in NUDGE_ONLY: 'maths box "<its first
// line>", line N: <line>' or '<question>: <part>'.
function workingId(piece, shown) {
  if (piece.where) return piece.where + ': ' + piece.lines[0];
  for (var i = 0; i < shown.length; i++) if (workingProblems(shown.slice(0, i + 1)).problems.length) break;
  return 'maths box "' + piece.box + '", line ' + (i + 1) + ': ' + piece.lines[Math.min(i, shown.length - 1)].trim();
}
// -> { problems, checked }. allowed: the NUDGE_ONLY entries of this lesson.
function nudgedWorkingProblems(lesson, allowed) {
  var out = [], pieces = namedWorking(lesson), steps = inputSteps(lesson), checked = 0, failed = {};
  var showAll = function (piece, nums) { try { return piece.lines.map(function (l) { return show(l, nums); }); } catch (e) { return null; } };
  var base = recompute(lesson);
  var good = pieces.filter(function (piece) { var shown = showAll(piece, base); return shown && workingProblems(shown).problems.length === 0; });
  Object.keys(steps).forEach(function (name) {
    if (CONSTANTS.indexOf(name) !== -1) return;
    var inputs = Object.assign({}, lesson.inputs);
    inputs[name] = steps[name].by ? inputs[name] + steps[name].by : inputs[name] * steps[name].times;
    var nums;
    try { nums = recompute({ inputs: inputs, results: lesson.results }); } catch (e) { return; }
    good.forEach(function (piece) {
      var shown = showAll(piece, nums);
      if (!shown || shown.some(function (l) { return /NaN|Infinity/.test(l); })) return;
      var r = workingProblems(shown);
      checked += r.checked;
      if (!r.problems.length) return;
      var id = workingId(piece, shown);
      if (!failed[id]) failed[id] = 'when ' + name + ' moves from ' + lesson.inputs[name] + ' to ' + Number(inputs[name].toPrecision(10)) + ' (' + r.problems[0] + ')';
    });
  });
  Object.keys(failed).forEach(function (id) {
    if ((allowed || []).indexOf(id) === -1) out.push(id + ': the working adds up only at these figures; it stops giving the result ' + failed[id]);
  });
  (allowed || []).forEach(function (id) { if (!failed[id]) out.push('NUDGE_ONLY lists ' + id + ', which no longer fails: remove it from the list'); });
  return { problems: out, checked: checked, failed: Object.keys(failed) };
}

// ---------------------------------------------------------------------------
// 4e. Numbers typed by hand in working
// ---------------------------------------------------------------------------

// New working names its figures ({{name}}), so it follows a changed input and
// is checked above. The numbers typed by hand in prose working today are
// listed here, question by question, until a later change turns them into
// named figures. The list may only shrink: a typed number not on it fails, and
// so does an entry that is no longer on the page.
function typedFigures(lesson) {
  var found = {};
  proseTexts(lesson).forEach(function (t) {
    workingParts(t[1].replace(/<[^>]+>/g, '')).forEach(function (part) {
      (part.replace(/\{\{[^}]*\}\}/g, ' ').replace(/\[\[\w+\]\]/g, ' ').replace(/&\w+;/g, ' ').match(/\d[\d,]*(?:\.\d+)?/g) || []).forEach(function (n) {
        (found[t[0]] = found[t[0]] || []).push(n);
      });
    });
  });
  return found;
}
function typedFigureProblems(lesson, entry, list) {
  var out = [], key = lessonKey(entry), found = typedFigures(lesson), allowed = list[key] || {};
  Object.keys(found).concat(Object.keys(allowed)).filter(function (w, i, all) { return all.indexOf(w) === i; }).forEach(function (where) {
    var have = (found[where] || []).slice().sort(), ok = (allowed[where] || []).slice().sort();
    have.forEach(function (n) {
      var at = ok.indexOf(n);
      if (at === -1) out.push(where + ': the number ' + n + ' is typed in its working; name the figure ({{name}}) instead');
      else ok.splice(at, 1);
    });
    ok.forEach(function (n) { out.push(where + ': TYPED_FIGURES lists ' + n + ', which is no longer typed there: remove it from the list'); });
  });
  return out;
}

// A figure whose direction is said in words must declare its sign, and the declaration must hold:
// a result shown without its sign (gbpAbs, named where it is used or as the result's own format), or followed straight away by a word that says which way
// it goes ("{{gap}} more"), would read wrongly if new figures turned it round.
var DIRECTION_WORDS = 'more|less|fewer|higher|lower|above|below|better|worse|short|ahead|behind|up|down';
function signProblems(lesson) {
  var out = [], nums = recompute(lesson), text = JSON.stringify(lesson), needs = {}, m;
  var unsigned = /\{\{\s*(\w+)\s*\|\s*gbpAbs\s*\}\}/g;
  var worded = new RegExp('\\{\\{\\s*(\\w+)\\s*(?:\\|\\s*\\w+\\s*)?\\}\\}\\s+(?:' + DIRECTION_WORDS + ')\\b', 'g');
  while ((m = unsigned.exec(text))) needs[m[1]] = 'is shown without its sign (gbpAbs)';
  Object.keys(lesson.results || {}).forEach(function (k) { if (lesson.results[k].as === 'gbpAbs') needs[k] = 'is shown without its sign (as: \'gbpAbs\')'; });
  while ((m = worded.exec(text))) if (!needs[m[1]]) needs[m[1]] = 'is followed by a word that says which way it goes';
  Object.keys(needs).forEach(function (k) {
    if (Object.prototype.hasOwnProperty.call(lesson.inputs || {}, k)) return;   // typed in the content file, where its sign is plain
    var r = (lesson.results || {})[k];
    if (r && r.sign === undefined) out.push('result "' + k + '" ' + needs[k] + ': declare sign: \'positive\' or \'negative\'');
  });
  Object.keys(lesson.results || {}).forEach(function (k) {
    var r = lesson.results[k];
    if (r.sign === undefined) return;
    if (!(r.sign === 'positive' ? nums.values[k] > 0 : r.sign === 'negative' ? nums.values[k] < 0 : false)) out.push('result "' + k + '" is declared ' + r.sign + ' but comes to ' + nums.values[k]);
  });
  return out;
}
var signedCount = 0;

var TYPED_FIGURES = {
  'poker/01': {
    'practice question 3': ['52', '51', '2'],
    'practice question 4': ['4', '3', '2']
  },
  'poker/03': {
    'practice question 1': ['2', '4'],
    'practice question 2': ['90', '3', '9'],
    'practice question 3': ['2'],
    'practice question 5': ['3', '2', '2'],
    'practice question 7': ['24', '4', '12']
  },
  'poker/04': {
    'practice question 4': ['20', '30', '20'],
    'practice question 5': ['10', '40', '10'],
    'practice question 6': ['0.45', '50', '0.55', '25'],
    'practice question 7': ['25', '50', '25'],
    'Your turn Q3': ['1']
  },
  'poker/05': {
    'practice question 1': ['6', '6', '16'],
    'practice question 4': ['12', '0.7', '6', '0.2', '18', '8.4', '1.2', '18'],
    'practice question 5': ['25', '100'],
    'practice question 6': ['0.45', '120', '50', '54', '50']
  },
  'poker/06': {
    'practice question 1': ['10', '30', '10'],
    'practice question 3': ['5', '20'],
    'practice question 5': ['20', '40']
  },
  'poker/07': {
    'practice question 1': ['30', '90', '30', '30'],
    'practice question 2': ['100', '50', '100', '100'],
    'practice question 3': ['45', '90', '45'],
    'practice question 4': ['150', '100', '150'],
    'practice question 6': ['0.5', '40', '0.3', '80'],
    'practice question 7': ['0.45', '50']
  },
  'poker/08': {
    'practice question 1': ['14', '50'],
    'practice question 2': ['9', '50'],
    'practice question 3': ['10', '4'],
    'practice question 5': ['0.25', '20', '0.75', '10', '5', '7.50'],
    'practice question 6': ['0.6', '20', '0.4', '10', '12', '4'],
    'practice question 7': ['0.6', '15']
  },
  'poker/09': {
    'practice question 1': ['30', '90', '30', '30'],
    'practice question 2': ['200', '100', '200', '200'],
    'practice question 3': ['100', '100', '25'],
    'practice question 4': ['100', '100', '150'],
    'practice question 5': ['0.4', '120', '0.6', '60', '48', '36'],
    'practice question 6': ['0.2', '120', '0.8', '60', '24', '48']
  },
  'poker/10': {
    'practice question 7': ['0.3', '600', '0.7', '400', '180', '280']
  },
  'poker/11': {
    'practice question 1': ['4', '3', '2'],
    'practice question 4': ['3', '2', '2'],
    'practice question 7': ['3', '3'],
    'practice question 10': ['3', '3'],
    'practice question 12': ['7', '2'],
    'Your turn Q1': ['3', '2', '2'],
    'Your turn Q2': ['1', '3'],
    'Your turn Q3': ['7', '2']
  },
  'poker/12': {
    'practice question 10': ['1']
  },
  'poker/13': {
    'Your turn Q2': ['5']
  },
  'poker/15': {
    'practice question 12': ['1', '2'],
    'practice question 13': ['1', '2']
  },
  'poker/16': {
    'practice question 4': ['1', '2', '1']
  },
  'poker/18': {
    'practice question 14': ['2']
  },
  'poker/19': {
    'practice question 3': ['1,000']
  }
};
var NUDGE_ONLY_COUNT, EMPTY_COUNT;
var typedCount = Object.keys(TYPED_FIGURES).reduce(function (n, k) { return n + Object.keys(TYPED_FIGURES[k]).reduce(function (m, w) { return m + TYPED_FIGURES[k][w].length; }, 0); }, 0);

// Questions with assumes: [], each with the reason none of the sentences
// applies. The list may only shrink.
var ALL_IN = 'an all-in call: nobody can bet again, and the question states every figure its sum uses';
var EMPTY_ASSUMES = {
  'poker/05': {
    'practice question 4': 'equity against a range, worked out from the counts and win rates the question gives; no betting is involved',
    'practice question 7': 'a question about how to average equities, not about a bet',
    'Your turn Q3': 'equity against a range, worked out from the counts and win rates the question gives; no betting is involved'
  },
  'poker/06': {
    'practice question 6': 'asks which kind of hand has reverse implied odds; the explanation quotes an equity but the answer is a definition'
  },
  'poker/11': {
    'practice question 15': 'the opening problem it refers to states the last card and the hands the bettor can hold'
  },
  'poker/12': {
    'practice question 4': 'a fold share counted from the calling range the question states',
    'practice question 5': ALL_IN,
    'practice question 6': ALL_IN,
    'practice question 7': ALL_IN,
    'practice question 8': ALL_IN,
    'practice question 9': ALL_IN,
    'practice question 10': ALL_IN,
    'practice question 12': ALL_IN,
    'practice question 13': ALL_IN,
    'practice question 14': ALL_IN,
    'practice question 15': ALL_IN,
    'practice question 16': ALL_IN,
    'Your turn Q1': ALL_IN,
    'Your turn Q2': ALL_IN
  },
  'poker/13': {
    'practice question 11': ALL_IN + ', in satellite seats',
    'practice question 14': ALL_IN,
    'practice question 15': ALL_IN + ', with the bounty counted in chips',
    'practice question 16': ALL_IN + ', with the bounty counted in chips'
  },
  'poker/14': {
    'practice question 6': ALL_IN + ', in prize money under ICM',
    'practice question 7': ALL_IN + ', in prize money under ICM',
    'practice question 9': ALL_IN + ', in prize money under ICM',
    'practice question 10': ALL_IN + ', in prize money under ICM',
    'practice question 11': ALL_IN + ', in prize money under ICM',
    'practice question 12': ALL_IN + ', in prize money under ICM',
    'practice question 14': ALL_IN + ', with one prize',
    'Your turn Q2': ALL_IN + ', in prize money under ICM'
  },
  'poker/17': {
    'practice question 14': 'a choice of strategy against a player type; it compares a bluff and a value bet, which rest on opposite assumptions, so no one sentence fits'
  },
  'poker/21': {
    'practice question 1': 'an equity counted from the boards the question states; no betting is involved',
    'practice question 5': 'checking, not calling: the question states in its own words that both cards come for nothing',
    'practice question 12': ALL_IN,
    'practice question 13': ALL_IN,
    'practice question 14': ALL_IN,
    'Your turn Q3': ALL_IN
  }
};
// Working that adds up as shown on the page but only at the lesson's own
// figures: it works from figures shown rounded, so a nudged input moves it a
// penny or a point. Listed by lesson, then 'maths box "<first line>", line N:
// <line>' or '<question>: <working>'. The list may only shrink.
var NUDGE_ONLY = {
  // Seen once working-check.js read dollar sums (they were skipped as words before):
  // the month's spreads are worked from the pip value rounded to the cent.
  'poker/10': [
    'maths box "All chips:", line 4: A:  {{aChips}} × {{pool}} = {{aCev}}',
    'maths box "First:   {{p1|gbp}} × {{bFirst}} = {{b1v}}", line 1: First:   {{p1|gbp}} × {{bFirst}} = {{b1v}}',
    'Your turn Q2: {{cChips}} × {{pool}} = {{cCev}}',
    'maths box "First:   {{p1|gbp}} × {{bFirst}} = {{b1v}}", line 6: = <span class="hl">{{bIcm}}</span>',
    'practice question 2: {{b1v}} + {{b2v}} + {{b3v}} = {{bIcm}}'
  ],
  'poker/12': [
    'maths box "Called:  {{eq76|pct1}} × {{potAll|count}}", line 7: = {{shoveEv}}',
    'maths box "Called:  {{eq72|pct1}} × {{potAll|count}}", line 6: = {{shoveEv72}}',
    'practice question 6: {{folders}} ÷ {{deals|count}} × {{stealEv}} + {{callers}} ÷ {{deals|count}} × ({{calledEv}}) = {{foldPart}} + ({{callPart}}) = {{shoveEv}}',
    'practice question 8: {{folders}} ÷ {{deals|count}} × {{stealEv}} + {{callers}} ÷ {{deals|count}} × ({{calledEv72}}) = {{foldPart}} + ({{callPart72}}) = {{shoveEv72}}'
  ],
  'poker/13': [
    'maths box "Chips: {{A|count}} + {{B|count}} + {{C|count}}", line 4: B:  {{bShare}} × {{pool}} = {{bChop}}',
    'maths box "First:  {{p1|gbp}} × {{C|count}} ÷ {{Tot}}", line 7: = <span class="hl">{{cIcm}}</span>',
    'practice question 5: {{c1v}} + {{c2v}} + {{c3v}} = {{cIcm}}',
    'practice question 6: {{aIcm}} + {{bIcm}} + {{cIcm}} = {{pool}}'
  ],
  'poker/14': [
    'maths box "A now:   {{aNow}}", line 5: Gain:  {{aWin}} − {{aNow}} = {{aGain}}',
    'maths box "You:  {{bAfter}} − {{bNow}} = {{bFree}}", line 1: You:  {{bAfter}} − {{bNow}} = {{bFree}}',
    'practice question 9: {{cNow}} ÷ ({{cNow}} + {{cGain}}) = {{cNeed}}',
    'practice question 13: {{bAfter}} − {{bNow}} = {{bFree}}',
    'maths box "Now:   {{bNow}}", line 5: Gain:  {{bWin}} − {{bNow}} = {{bGain}}',
    'maths box "A now:   {{aNow}}", line 4: Loss:  {{aNow}} − {{aLose}} = {{aLoss}}',
    'practice question 4: {{bWin}} − {{bNow}} = {{bGain}}',
    'Your turn Q3: {{cAfter}} − {{cNow}} = {{cFree}}'
  ],
  'poker/20': [
    'maths box "Best game:  {{bestShare}} × {{best}} = {{bestPart}}", line 4: = <span class="hl">{{blended}}</span>',
    'practice question 3: {{bestPart}} + ({{tiltPart}}) = {{blended}}',
    'practice question 6: {{cost}} × {{yearHundreds}} × {{bb|gbp}} = {{costPounds}}',
    'maths box "Best game:  {{stuckBestShare}} × {{best}} = {{stuckBestPart}}", line 4: = {{stuckBlend}}',
    'practice question 9: {{stuckBestPart}} + ({{stuckTiltPart}}) = {{stuckBlend}}'
  ]
};

NUDGE_ONLY_COUNT = Object.keys(NUDGE_ONLY).reduce(function (n, k) { return n + NUDGE_ONLY[k].length; }, 0);
EMPTY_COUNT = Object.keys(EMPTY_ASSUMES).reduce(function (n, k) { return n + Object.keys(EMPTY_ASSUMES[k]).length; }, 0);

// Marking a practice answer (assets/practice-check.js).
var marks = function (answer, right, wrong) {
  right.forEach(function (typed) { assert.strictEqual(check(typed, answer), true, '"' + typed + '" is right for ' + JSON.stringify(answer)); });
  wrong.forEach(function (typed) { assert.strictEqual(check(typed, answer), false, '"' + typed + '" is wrong for ' + JSON.stringify(answer)); });
};
marks({ value: 0.488, format: 'pct1' }, ['48.8', '49', '48.8%', ' 48.8 % ', '+48.8', '48.80'], ['8%', '8', '48', '4', '48.9', '-48.8', '0.488', '', ' ', '%', 'x', '48.8x', '4.88e1', '48.8.0', '--48.8']);
marks({ value: 1 / 3, format: 'pct1' }, ['33.3', '33', '33.3%', '33.33'], ['30', '3', '34', '33.4']);
marks({ value: -500 / 46, format: 'gbpSigned' }, ['\u221210.87', '-10.87', '-11', '-£10.87', '\u2212£10.87', '£-10.87', '-10.9'], ['10.87', '+10.87', '11', '-10', '-10.86']);
marks({ value: 500 / 92, format: 'gbpSigned' }, ['+£5.43', '5.43', '5'], ['-5.43', '6']);
marks({ value: 220.7, format: 'chipsSigned' }, ['+221', '221', '220.7'], ['-221', '220', '2,207']);
marks({ value: -325.3, format: 'chipsSigned' }, ['\u2212325', '-325', '-325.3'], ['325', '-326']);
marks({ value: -500 / 46, format: 'gbpAbs' }, ['10.87', '£10.87'], ['-10.87']);
marks({ value: 15, format: 'int' }, ['15', '15.0'], ['14', '16', '1', '-15', '15.4']);
marks({ value: 14, format: 'int' }, ['14'], ['15.0']);
marks({ value: 2598960, format: 'count' }, ['2,598,960', '2598960', '2 598 960'], ['2,598,961', '2,598', '2.6']);
marks({ value: 0.625, format: 'pct1' }, ['62.5', '63'], ['62']);
marks({ value: 0.285, format: 'pct1' }, ['28.5', '29'], ['28']);
marks({ value: 2.905, format: 'dec1' }, ['2.9', '3', '2.91'], ['2.8', '2', '29']);
marks({ value: 15.68, format: 'dec2' }, ['15.68', '15.7', '16'], ['15.6', '15']);
marks({ value: -10.68, format: 'signed1' }, ['-10.7', '\u221210.7', '-11'], ['10.7', '-10.6']);
marks({ value: -0.0837, format: 'signed2' }, ['-0.08', '\u22120.08', '-0.1'], ['0.08', '-0.09']);
marks({ value: 614656, format: 'countRound' }, ['614656', '614,656'], ['614,000', '614657']);
marks({ value: 0.488, format: 'dec3' }, ['0.488', '.488', '0.49'], ['48.8', '0.4']);
marks({ value: 0, format: 'gbp' }, ['0', '£0', '-0', '0.00'], ['1', '-1']);
marks({ value: 0.0019, format: 'pct1' }, ['0.2', '0.19'], ['0', '0.0', '-0.2', '1']);
marks({ value: -0.04, format: 'signed1' }, ['-0.04'], ['0', '-0', '0.0', '0.04']);
marks({ option: 'Fold' }, ['Fold'], ['Call', 'fold', 'FOLD', 'Fol', '']);

// Practice questions: one lesson built here, then broken one way at a time.
var fixture = builder.load(index.list().filter(function (e) { return e.course === 'poker' && e.module === 2; })[0]);
(function () {
  var entry = index.list().filter(function (e) { return e.course === 'poker' && e.module === 2; })[0];
  var ctx = builder.context();
  var withPractice = function (items) { var l = JSON.parse(JSON.stringify(fixture)); l.practice = items; return l; };
  var GOOD = [
    { q: 'How many?', answer: 'flushOuts', explain: 'Because {{flushOuts}}.' },
    { q: 'Which?', options: ['Call', 'Raise "big"'], answer: 'Raise "big"', explain: [{ mb: ['{{flushOuts}} ÷ {{unseenTurn}} = {{hit}}'] }, { pln: 'Nine in forty-six.' }] }
  ];
  var lesson = withPractice(GOOD), html = builder.render(lesson, entry, ctx);
  assert.deepStrictEqual(practiceProblems(lesson, html).concat(lineLengthProblems(html)), [], 'a good practice set passes');
  var refused = function (change, why) {
    var items = JSON.parse(JSON.stringify(GOOD)); change(items);
    assert.throws(function () { builder.render(withPractice(items), entry, ctx); }, why + ': the builder refuses it');
    assert.ok(practiceProblems(withPractice(items), html).length >= 1, why + ': the test catches it');
  };
  refused(function (p) { p[0].answer = 'nothing'; }, 'an answer that names no value');
  refused(function (p) { p[0].answer = 'verdict'; }, 'an answer that is not a number');
  refused(function (p) { p[1].answer = 'Fold'; }, 'an answer that is not an option');
  refused(function (p) { p[0].explain = ''; }, 'a question with no explanation');
  refused(function (p) { p[0].accept = ['nine']; }, 'a field outside the format');
  assert.ok(practiceProblems(lesson, html.replace('<p class="pq-answer"><strong>9<', '<p class="pq-answer"><strong>8<')).length >= 1, 'a wrong answer on the page is caught');
  assert.ok(practiceProblems(lesson, html.replace('data-format="int" data-answer="9"', 'data-format="int" data-answer="8"')).length >= 1, 'a wrong answer behind the page is caught');
  assert.ok(practiceProblems(withPractice(undefined), html).length >= 1, 'a practice set the content file does not have is caught');
  // A sum in an explanation that does not give its answer.
  var wrongSum = JSON.parse(JSON.stringify(GOOD)); wrongSum[0].explain = 'Nine outs: {{flushOuts}} + {{flushOuts}} = {{flushOuts}}.';
  assert.strictEqual(proseWorkingProblems(withPractice(wrongSum)).problems.length, 1, 'a sum in an explanation that does not give its answer is caught');
  assert.strictEqual(proseWorkingProblems(lesson).problems.length, 0, 'a good explanation passes');
  // A tool, built here and then broken.
  var withTool = function (t) { var l = JSON.parse(JSON.stringify(lesson)); l.tool = t; return l; };
  var tooled = withTool({ name: 'combos', intro: 'Count {{flushOuts}} things.' }), toolHtml = builder.render(tooled, entry, ctx);
  assert.deepStrictEqual(toolProblems(tooled, toolHtml), [], 'a good tool passes');
  assert.throws(function () { builder.render(withTool({ name: 'nothing', intro: 'x' }), entry, ctx); }, 'an unknown tool is refused');
  assert.throws(function () { builder.render(withTool({ name: 'deal' }), entry, ctx); }, 'a tool without an intro is refused');
  assert.ok(toolProblems(tooled, toolHtml.replace('<script src="/assets/poker-engine.js"></script>\n', '')).length >= 1, 'a missing tool script is caught');
  assert.ok(toolProblems(tooled, toolHtml.replace(/<section class="tool"[\s\S]*?<\/section>/, '')).length >= 1, 'a missing tool is caught');
  assert.ok(toolProblems(lesson, toolHtml).length >= 1, 'a tool the content file does not have is caught');
  var long = JSON.parse(JSON.stringify(GOOD));
  long[1].explain[0].mb = ['x'.repeat(MB_MAX_IN_ANSWER + 1)];
  assert.strictEqual(lineLengthProblems(builder.render(withPractice(long), entry, ctx)).length, 1, 'a long maths-box line in a practice explanation is caught');
})();

// ---------------------------------------------------------------------------
// Every lesson
// ---------------------------------------------------------------------------

var lessons = index.list();
assert.ok(lessons.length > 0, 'no lessons found: the scan is broken');
var partials = partialsGen.loadPartials();
var ctx = builder.context();
var sitemap = read('sitemap.xml');
var failures = [];
var boxesSeen = {};
var workingChecked = 0;
var nudgedChecked = 0;
var practiceQuestions = 0;
var toolsBuilt = [];

lessons.forEach(function (entry) {
  var lesson = builder.load(entry);
  var fail = function (p) { failures.push(entry.page + ': ' + p); };
  assert.ok(fs.existsSync(path.join(ROOT, entry.page)), entry.page + ' has not been built: run node scripts/build.js');
  var html = read(entry.page);
  if (builder.render(lesson, entry, ctx) !== html) fail('differs from what scripts/build-lessons.js makes: run node scripts/build.js');

  structureProblems(lesson, html).forEach(fail);
  termProblems(html, lesson.termWaivers).forEach(fail);
  mathsProblems(lesson, html).forEach(fail);
  lineLengthProblems(html).forEach(fail);
  practiceProblems(lesson, html).forEach(fail);
  practiceQuestions += (lesson.practice || []).length;
  var prose = proseWorkingProblems(lesson);
  prose.problems.forEach(fail);
  workingChecked += prose.checked;
  assumptionProblems(lesson, entry, html, EMPTY_ASSUMES[lessonKey(entry)]).forEach(fail);
  var nudged = nudgedWorkingProblems(lesson, NUDGE_ONLY[lessonKey(entry)]);
  nudged.problems.forEach(fail);
  nudgedChecked += nudged.checked;
  typedFigureProblems(lesson, entry, TYPED_FIGURES).forEach(fail);
  signProblems(lesson).forEach(fail);
  signedCount += Object.keys(lesson.results || {}).filter(function (k) { return lesson.results[k].sign !== undefined; }).length;
  toolProblems(lesson, html).forEach(fail);
  if (lesson.tool) toolsBuilt.push(lesson.tool.name);
  styleProblems(html, partials).forEach(fail);
  wordingProblems(html).forEach(fail);
  pageProblems(html, entry, partials, sitemap).forEach(fail);
  (html.match(/<div class="box ([\w-]+)">/g) || []).forEach(function (b) { boxesSeen[/box ([\w-]+)/.exec(b)[1]] = true; });

  // The checks bite on this very page.
  var broken = function (from, to) { assert.ok(html.indexOf(from) !== -1, 'fixture text present: ' + from); return html.replace(from, to); };
  assert.ok(styleProblems(broken('<main class="lesson', '<main style="color:#fff" class="lesson'), partials).length >= 2, 'an inline colour is caught');
  assert.ok(wordingProblems(broken('</h1>', '</h1><p>By the end of this lesson you will know.</p>')).length === 1, '"lesson" in page text is caught');
  assert.equal(wordingProblems(html).length, 0, 'class names and scripts that say lesson are not page text');
  assert.ok(styleProblems(broken('</head>', '<style>.lesson{--accent:red}</style></head>'), partials).length >= 2, 'a page-level variable is caught');
  assert.ok(pageProblems(broken(partialsGen.open('cookie-banner'), '<!-- gone -->'), entry, partials, sitemap).length >= 1, 'a missing partial is caught');
  var firstMb = /<div class="mb">[\s\S]*?<\/div>/.exec(html);
  if (firstMb) assert.ok(mathsProblems(lesson, html.replace(firstMb[0], firstMb[0].replace(/\d(?=\D*<\/div>$)/, function (d) { return String((Number(d) + 1) % 10); }))).length >= 1, 'a changed digit in a maths box is caught');
  var shuffled = JSON.parse(JSON.stringify(lesson));
  shuffled.sections[0].body.pop();
  assert.ok(structureProblems(shuffled, html).length >= 1, 'a section without its recap is caught');
});

// ---------------------------------------------------------------------------
// The assumption, nudge and typed-figure checks catch what they are for
// ---------------------------------------------------------------------------

(function () {
  var find = function (m) { return lessons.filter(function (e) { return e.course === 'poker' && e.module === m; })[0]; };
  var copy = function (x) { return JSON.parse(JSON.stringify(x)); };
  var e2 = find(2), l2 = builder.load(e2);
  var check2 = function (l) { return assumptionProblems(l, e2, builder.render(l, e2, ctx), EMPTY_ASSUMES['poker/02']); };
  assert.deepStrictEqual(check2(l2), [], 'Module 2 names what its questions assume');
  var none = copy(l2); delete none.practice[1].assumes;
  assert.ok(check2(none).some(function (p) { return /does not say what it assumes/.test(p); }), 'a question with no assumes: is caught');
  var blank = copy(l2); blank.practice[1].assumes = [];
  assert.ok(check2(blank).some(function (p) { return /is not in EMPTY_ASSUMES/.test(p); }), 'an empty assumes: [] that is not on the exception list is caught');
  var unknown = copy(l2); unknown.practice[1].assumes = ['noRake'];
  assert.throws(function () { builder.render(unknown, e2, ctx); }, 'the builder refuses an unknown assumption');
  var backwards = copy(l2); backwards.practice[1].assumes = ['noMoreBetting', 'lastCard'];
  assert.throws(function () { builder.render(backwards, e2, ctx); }, 'the builder refuses assumptions out of order');
  assert.ok(assumptionProblems(l2, e2, read(e2.page).replace(builder.ASSUMPTIONS.noMoreBetting, 'Betting goes on.'), EMPTY_ASSUMES['poker/02']).length >= 1, 'a page that does not show the assumption is caught');

  // Module 15 Your-turn Q3: fold rate where the call rate belongs, right only at 50%.
  var l15 = builder.load(find(15)), old15 = copy(l15);
  assert.strictEqual(nudgedWorkingProblems(l15, NUDGE_ONLY['poker/15']).problems.length, 0, 'Module 15 working follows a nudged input');
  turnQuestions(old15)[2].a = '{{qFold|pct0}} × {{qPot|gbp}} − {{qFold|pct0}} × {{qBet|gbp}} = {{qEv}}.';
  assert.strictEqual(proseWorkingProblems(old15).problems.length, 0, 'the old Module 15 working adds up at the lesson\'s own figures');
  assert.ok(nudgedWorkingProblems(old15, NUDGE_ONLY['poker/15']).problems.some(function (p) { return /^Your turn Q3/.test(p); }), 'the old Module 15 working is caught once an input moves');

  // Module 18 Kelly: "p − q" is the edge only at even money.
  var l18 = builder.load(find(18)), old18 = copy(l18);
  assert.strictEqual(nudgedWorkingProblems(l18, NUDGE_ONLY['poker/18']).problems.length, 0, 'Module 18 working follows a nudged input');
  allBlocks(old18, function (b) { if (kindOf(b) === 'mb') b.mb = b.mb.map(function (l) { return l.replace('{{odds}} × {{p|pct0}}', '{{p|pct0}}'); }); });
  old18.practice.forEach(function (p) { p.explain = p.explain.replace('({{odds}} × {{p|pct0}}', '({{p|pct0}}'); });
  turnQuestions(old18)[2].a = 'Edge: {{qP|pct0}} − {{qQ}} = {{qKelly}}; divided by odds of {{odds}}: {{qKelly}}.';
  var caught18 = nudgedWorkingProblems(old18, NUDGE_ONLY['poker/18']).problems;
  assert.strictEqual(caught18.length, 3, 'each of the three old Module 18 Kelly workings is caught once the odds move');

  // A number typed by hand, and a listed one that has gone.
  var typed = copy(l2); typed.practice[0].explain += ' Nine outs: 9 + 0 = {{flushOuts}}.';
  assert.ok(typedFigureProblems(typed, e2, TYPED_FIGURES).some(function (p) { return /the number 9 is typed/.test(p); }), 'a typed figure not on the list is caught');
  var listed = copy(TYPED_FIGURES); listed['poker/02'] = Object.assign({}, listed['poker/02'], { 'practice question 1': ['46'] });
  assert.ok(typedFigureProblems(l2, e2, listed).some(function (p) { return /no longer typed/.test(p); }), 'a listed typed figure that has gone is caught');
  assert.ok(nudgedWorkingProblems(l15, ['maths box "x", line 1: x']).problems.some(function (p) { return /no longer fails/.test(p); }), 'a NUDGE_ONLY entry that no longer fails is caught');

  // A worded direction with no declared sign, and a declared sign the figures turn round.
  var unsignedLesson = { inputs: { a: 3, b: 5 }, results: { gap: { is: 'a - b', as: 'gbpAbs' } }, problem: ['It loses {{gap|gbpAbs}}.'] };
  assert.ok(signProblems(unsignedLesson).some(function (p) { return /"gap" is shown without its sign/.test(p); }), 'a gbpAbs figure with no declared sign is caught');
  var declaredAbs = { inputs: { a: 3, b: 5 }, results: { gap: { is: 'b - a', as: 'gbpAbs' } }, problem: ['It pays {{gap}}.'] };
  assert.ok(signProblems(declaredAbs).some(function (p) { return /"gap" is shown without its sign \(as: 'gbpAbs'\)/.test(p); }), 'a result whose own format is gbpAbs, used without naming the format, is caught');
  var wordedLesson = { inputs: { a: 3, b: 5 }, results: { gap: { is: 'b - a', as: 'pct0' } }, problem: ['It scores {{gap}} more.'] };
  assert.ok(signProblems(wordedLesson).some(function (p) { return /followed by a word/.test(p); }), 'a figure followed by "more" with no declared sign is caught');
  wordedLesson.results.gap.sign = 'positive'; assert.deepStrictEqual(signProblems(wordedLesson), [], 'a declared sign that holds passes');
  wordedLesson.inputs.a = 7; assert.ok(signProblems(wordedLesson).some(function (p) { return /declared positive but comes to -2/.test(p); }), 'new figures that turn a declared sign round are caught');
  assert.throws(function () { builder.compute(wordedLesson); }, /declared positive but comes to -2/, 'the builder refuses to build a page whose declared sign no longer holds');
})();

// ---------------------------------------------------------------------------
// The shared layer
// ---------------------------------------------------------------------------

var lessonCss = read('assets/lesson.css').replace(/\/\*[\s\S]*?\*\//g, '');
var cardsCss = read('assets/cards.css').replace(/\/\*[\s\S]*?\*\//g, '');
BOX_KINDS.concat(Object.keys(boxesSeen)).forEach(function (kind) {
  if (!new RegExp('\\.lesson \\.' + kind + '[\\s{.>:,]').test(lessonCss)) failures.push('assets/lesson.css has no rule for the "' + kind + '" box');
});
var wonder = (/--c-wonder:\s*(#[0-9a-f]{6})/i.exec(lessonCss) || [])[1];
if (!wonder) failures.push('assets/lesson.css must give "You might be wondering" its own colour, --c-wonder');
(lessonCss.match(/--c-[\w]+:\s*#[0-9a-f]{6}/gi) || []).forEach(function (decl) {
  if (!/^--c-wonder:/.test(decl) && wonder && decl.split(':')[1].trim().toLowerCase() === wonder.toLowerCase()) failures.push('--c-wonder must differ from ' + decl.split(':')[0]);
});
if (!/\.lesson \.wonder\{[^}]*var\(--c-wonder\)/.test(lessonCss)) failures.push('the .wonder box must use --c-wonder');
Object.keys(SUIT_CANON).forEach(function (v) {
  var got = (new RegExp(v + ':\\s*(#[0-9a-f]{6})', 'i').exec(cardsCss) || [])[1];
  if ((got || '').toLowerCase() !== SUIT_CANON[v]) failures.push('assets/cards.css ' + v + ' is ' + got + '; the four-colour deck fixes it at ' + SUIT_CANON[v]);
});
if (/--suit-|--card-/.test(lessonCss)) failures.push('assets/lesson.css must not define card or suit variables: they belong to cards.css');

// The pilot has gone: nothing links to /lab/, and no page lives there.
partialsGen.listPages().forEach(function (file) {
  if (/^lab\//.test(file)) failures.push(file + ': the /lab/ pilot should have been deleted');
  if (/["'(]\/lab\//.test(read(file))) failures.push(file + ': links to /lab/');
});
if (/\/lab\//.test(sitemap)) failures.push('sitemap.xml lists /lab/');

if (failures.length) {
  console.error('Lessons: built from content files to the lesson standard (.claude/rules/lesson-standard.md).\n  ' + failures.join('\n  '));
  process.exit(1);
}
console.log('lessons: ' + lessons.length + ' lesson page(s) match their content, the standard\'s order, Term-before-use, recomputed maths, shared styles and partials; ' + workingChecked + ' line(s) of working reproduce the result shown; ' + practiceQuestions + ' practice question(s) show and mark the answer worked out again; ' + nudgedChecked + ' check(s) of working with an input moved (' + NUDGE_ONLY_COUNT + ' listed as adding up only at the lesson\'s figures); ' + typedCount + ' typed figure(s) listed; ' + signedCount + ' figure(s) whose direction is in words declare their sign; ' + EMPTY_COUNT + ' question(s) excused from naming an assumption; ' + toolsBuilt.length + ' tool(s) in place with their scripts');
