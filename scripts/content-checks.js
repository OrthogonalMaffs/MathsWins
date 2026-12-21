/* The checks every content page shares: lessons (scripts/test-lessons.js) and
 * articles (scripts/test-articles.js) are both built from content files with
 * inputs, results worked from formulas, and text holding {{name|format}}
 * placeholders. These checks work every figure out again by code separate from
 * the builder's, check each line of working against the result it shows (also
 * with each input nudged), refuse numbers typed into maths boxes and maths-box
 * lines too long for a phone, and check figures whose direction is in words.
 *
 * Moved here from scripts/test-lessons.js unchanged in behaviour, so lessons
 * and articles run the same code. What differs between them is where blocks
 * and prose working live in a content file, given to make() as:
 *   blocks(content, fn)  calls fn(block, parentKind, siblings, i) for every block;
 *   prose(content)       returns [[where, text], ...] of prose that may hold working;
 *   card(code, large)    renders a playing card (lessons), or is left out.
 */
'use strict';
var assert = require('assert');
var partialsGen = require('./build-partials.js');
var workingProblems = require('./working-check.js').workingProblems;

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

function kindOf(b) {
  if (typeof b === 'string') return 'p';
  return b.box || Object.keys(b)[0];
}

// A second, separate way to work the numbers out, so a fault in the builder's
// own arithmetic or formatting cannot agree with itself.
// The formula functions, worked out here without the builder's code. phi, the
// share of a normal curve below x, is added up as an area (Simpson's rule): the
// tail below -|x| directly, over the twelve standard deviations beyond it (the
// rest is below 1e-30 of it), so a far tail keeps its relative precision
// instead of being lost against one half; above nought, one less that tail.
function normalTail(y) {
  var a = y - 12, n = 4000, h = (y - a) / n, area = 0, f = function (t) { return Math.exp(-t * t / 2); };
  for (var i = 0; i <= n; i++) area += f(a + i * h) * (i === 0 || i === n ? 1 : i % 2 ? 4 : 2);
  return area * h / 3 / Math.sqrt(2 * Math.PI);
}
function phiByArea(x) {
  return x <= 0 ? normalTail(x) : 1 - normalTail(-x);
}
var FORMULA_FUNCTIONS = { sqrt: function (x) { return Math.pow(x, 0.5); }, exp: function (x) { return Math.pow(Math.E, x); }, ln: function (x) { return Math.log2(x) * Math.LN2; }, phi: phiByArea, pence: function (x) { return Math.floor(x * 100 + 0.5) / 100; }, ceil: function (x) { return -Math.floor(-x); } };

function make(opts) {
  var allBlocks = opts.blocks;
  var proseTexts = opts.prose || function () { return []; };
  // Articles: citations and the tax year, as the builder writes them, before the figures are shown.
  var prepare = opts.prepare || function (t) { return t; };
  var stats = { workingChecked: 0 };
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
    // Text from the tax table (taxText) and its year ({tax year}): words, not figures,
    // shown as the table has them.
    return { values: values, formats: formats, texts: lesson.taxTexts || {}, taxYear: lesson.taxYearLabel };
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
    pct3: function (v) { return notCertain(v, (Math.round(v * 100000) / 1000).toFixed(3) + '%'); },
    pp1: function (v) { var p = (Math.round(v * 1000) / 10).toFixed(1); return p + (p === '1.0' ? ' point' : ' points'); },
    oneIn: function (v) { var n = 1 / v; return '1 in ' + (n < 10 ? (Math.round(n * 10) / 10).toFixed(1) : money(Math.round(n), 0).slice(1)); }
  };
  function show(text, nums) {
    if (nums.taxYear !== undefined) text = text.split('{tax year}').join(nums.taxYear);
    return text.replace(/\{\{\s*(\w+)\s*(?:\|\s*(\w+)\s*)?\}\}/g, function (m, name, fmt) {
      if (!fmt && nums.texts && Object.prototype.hasOwnProperty.call(nums.texts, name)) return nums.texts[name];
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
      stats.workingChecked += working.checked;
    });
    var onPage = (html.match(/<div class="mb">/g) || []).length;
    if (onPage !== boxes) out.push('the page has ' + onPage + ' maths boxes; the content file has ' + boxes);
    // Results quoted outside the boxes (tables, prose) are worked out again too.
    var plain = function (s) { return s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(); };
    var pageText = plain(html);
    // A text with only {tax year} filled is checked too: the year is written here from the
    // tax table (nums.taxYear), before the builder's own substitution in prepare() can.
    JSON.stringify(lesson, function (k, v) {
      if (typeof v === 'string' && (/\{\{/.test(v) || v.indexOf('{tax year}') !== -1)) {
        var year = nums.taxYear !== undefined ? v.split('{tax year}').join(nums.taxYear) : v;
        var want = plain(show(prepare(year), nums).replace(/\[\[(\w+)\]\]/g, function (m, code) { return opts.card(code, false); }));
        if (pageText.indexOf(want) === -1) out.push('text on the page differs from the sum worked out again: ' + v.slice(0, 70));
      }
      return v;
    });
    return out;
  }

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

  // The parts of a piece of prose that are working: each sentence or clause
  // holding an "=".
  function workingParts(text) {
    return text.split(/(?<=[.;:])\s+|,\s+(?=[a-z])/).filter(function (part) { return part.indexOf('=') !== -1; }).map(function (part) { return part.replace(/[.;:]$/, ''); });
  }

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
  var STEP = { int: 1, count: 1, gbp: 1, gbpRound: 1, countRound: 1, chipsSigned: 1, pct0: 0.01, pct1: 0.001, pct2: 0.0001, pct3: 0.00001, pp1: 0.001, dec1: 0.1, dec2: 0.01, dec3: 0.001, dec4: 0.0001, dec6: 0.000001, signed1: 0.1, signed2: 0.01, gbpAbs: 0.01, gbpSigned: 0.01, gbp4: 0.0001 };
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
  return {
    stats: stats, recompute: recompute, show: show, SHOW: SHOW, typedNumber: typedNumber,
    mathsProblems: mathsProblems, lineLengthProblems: lineLengthProblems, MB_MAX: MB_MAX, MB_MAX_IN_ANSWER: MB_MAX_IN_ANSWER,
    workingParts: workingParts, CONSTANTS: CONSTANTS, STEP: STEP, inputSteps: inputSteps,
    namedWorking: namedWorking, workingId: workingId, nudgedWorkingProblems: nudgedWorkingProblems,
    DIRECTION_WORDS: DIRECTION_WORDS, signProblems: signProblems
  };
}

// 5. Shared styles only: no <style> block, style attribute, colour or CSS
// variable of the page's own, and exactly the stylesheets given.
function styleProblems(html, partials, sheetsWanted) {
  var out = [];
  var own = partialsGen.outsideBlocks(html, partials);
  if (/<style\b/i.test(own)) out.push('the page has a <style> block of its own');
  if (/\sstyle\s*=/i.test(own.replace(/<script[\s\S]*?<\/script>/g, ''))) out.push('the page has a style attribute of its own');
  if (/--[\w-]+\s*:/.test(own)) out.push('the page defines a CSS variable of its own');
  if (/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i.test(own.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '').replace(/&#\d+;/g, ''))) out.push('the page sets a colour of its own');
  var sheets = (html.match(/<link rel="stylesheet" href="[^"]*">/g) || []).map(function (l) { return /href="([^"]*)"/.exec(l)[1]; });
  if (JSON.stringify(sheets) !== JSON.stringify(sheetsWanted)) out.push('the page must link exactly the shared stylesheets ' + sheetsWanted.join(', ') + '; it links ' + sheets.join(', '));
  return out;
}

module.exports = { styleProblems: styleProblems, make: make, walk: walk, kindOf: kindOf, FORMULA_FUNCTIONS: FORMULA_FUNCTIONS, phiByArea: phiByArea, workingProblems: workingProblems };
