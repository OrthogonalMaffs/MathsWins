#!/usr/bin/env node
/* Builds one page per lesson, in two series (scripts/lessons-index.js):
 *   academy   scripts/data/lessons/<course>/<NN>.js -> academy/<course>/module-<N>/index.html
 *   everyday  scripts/data/everyday/<topic>/<NN>.js -> everyday/<topic>/module-<N>/index.html
 *
 * The content file holds the words and the inputs of each example. This script
 * supplies everything else, the same for every lesson: the head (title, meta,
 * canonical, Open Graph, JSON-LD), the shared stylesheets, the page partials,
 * the lesson's notices, and every number that is the result of a sum. Tax
 * figures a content file names under `tax` come from /assets/tax-rates.js
 * (scripts/tax-figures.js).
 *
 * An academy lesson belongs to a paid course in assets/pricing.js: Module 1 is
 * free, and every other module is locked behind a buy panel. An everyday lesson
 * belongs to a free topic in scripts/data/everyday.js: every module is open,
 * with no buy panel, no lock and no pricing.js, and <main> carries
 * data-series="free" so /assets/lesson.js never locks it.
 * The teaching standard and the content format: .claude/rules/lesson-standard.md.
 *
 *   node scripts/build-lessons.js           write the pages
 *   node scripts/build-lessons.js --check   exit 1 if a page is out of date
 *
 * Never edit a built lesson page by hand. scripts/build.js runs this first, so
 * the partials and sitemap generators see the pages it writes.
 */
'use strict';
var fs = require('fs');
var path = require('path');
var vm = require('vm');
var index = require('./lessons-index.js');
var partialsGen = require('./build-partials.js');
var taxFigures = require('./tax-figures.js');
var everydayTopics = require('./data/everyday.js');
var lessonLinks = require('./lesson-links.js');
var practiceCheck = require('../assets/practice-check.js');

var ROOT = index.ROOT;
var SITE = 'https://mathswins.co.uk';

// ---------------------------------------------------------------------------
// Course data: assets/pricing.js, payment links included
// ---------------------------------------------------------------------------

function loadPricing() {
  var sb = {};
  sb.window = sb;
  sb.document = { readyState: 'complete', querySelectorAll: function () { return []; } };
  vm.createContext(sb);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'assets', 'pricing.js'), 'utf8'), sb);
  return sb.MW_PRICES;
}

// "POKER SCHOOL" -> "Poker School"
function titleCase(s) {
  return s.toLowerCase().replace(/(^|[\s:(-])([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); });
}

// tier -> its Stripe payment link, from the course's `links` in pricing.js,
// the one place a payment link is written. The buy panel's anchors also carry
// data-link="<slug>.<tier>", so scripts/build-pay-links.js checks them.
function tierLinks(course) {
  var out = {};
  Object.keys(course.tiers).forEach(function (tier) {
    var url = course.links && Object.prototype.hasOwnProperty.call(course.links, tier) && course.links[tier];
    if (!url) throw new Error(course.slug + ': assets/pricing.js has no payment link for tier "' + tier + '"');
    out[tier] = url;
  });
  return out;
}

// ---------------------------------------------------------------------------
// Numbers: inputs, formulas, formats
// ---------------------------------------------------------------------------

// The functions a formula may call, each of one number: sqrt(x), exp(x), ln(x)
// and phi(x), the share of a normal curve below x standard deviations.
// phi is summed as a series here, and beyond 5 standard deviations its tail is
// worked directly by a continued fraction, so a far tail is a true small number
// (phi(-9) is 1.1286e-19) down to where doubles underflow, never 0. The test
// works it out a different way.
function phiTail(x) {
  // The share below x, for x < 0: erfc(|x| ÷ √2) ÷ 2, with erfc by its continued
  // fraction (Lentz), as /assets/options-engine.js's normCdf works its lower tail.
  var z = -x / Math.SQRT2, f = z, C = z, D = 0, tiny = 1e-300;
  for (var i = 1; i < 300; i++) {
    var a = i / 2;
    D = z + a * D; if (Math.abs(D) < tiny) D = tiny; D = 1 / D;
    C = z + a / C; if (Math.abs(C) < tiny) C = tiny;
    var delta = C * D; f *= delta; if (Math.abs(delta - 1) < 1e-16) break;
  }
  return Math.exp(-z * z) / Math.sqrt(Math.PI) / f / 2;
}
function phi(x) {
  if (x < -5) return phiTail(x);
  if (x > 5) return 1 - phiTail(-x);
  var term = x, total = x;
  for (var k = 1; k < 400 && Math.abs(term) > 1e-17 * Math.abs(total); k++) { term = term * x * x / (2 * k + 1); total += term; }
  return 0.5 + total * Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
}
// pence(x): x rounded to the nearest penny, halves up, as a lender rounds a monthly payment.
var FUNCTIONS = { sqrt: Math.sqrt, exp: Math.exp, ln: Math.log, phi: phi, pence: function (x) { return Math.round(x * 100) / 100; } };

// A formula is + - * / ( ) > < over numbers, names already worked out, and
// the functions above.
function evaluate(src, scope) {
  var tokens = src.match(/\s*(\d+(?:\.\d+)?|[A-Za-z_]\w*|[-+*\/()<>])/g);
  if (!tokens || tokens.join('').replace(/\s/g, '') !== src.replace(/\s/g, '')) throw new Error('cannot read formula: ' + src);
  tokens = tokens.map(function (t) { return t.trim(); });
  var i = 0;
  function peek() { return tokens[i]; }
  function take() { return tokens[i++]; }
  function atom() {
    var t = take();
    if (t === undefined) throw new Error('formula ends early: ' + src);
    if (t === '(') { var v = compare(); if (take() !== ')') throw new Error('missing ) in: ' + src); return v; }
    if (t === '-') return -atom();
    if (/^\d/.test(t)) return Number(t);
    if (/^[A-Za-z_]/.test(t)) {
      if (Object.prototype.hasOwnProperty.call(FUNCTIONS, t)) {
        if (take() !== '(') throw new Error(t + ' needs brackets in: ' + src);
        var arg = compare();
        if (take() !== ')') throw new Error('missing ) after ' + t + '( in: ' + src);
        var y = FUNCTIONS[t](arg);
        if (typeof y !== 'number' || !isFinite(y)) throw new Error(t + '(' + arg + ') is not a number in: ' + src);
        return y;
      }
      if (!Object.prototype.hasOwnProperty.call(scope, t)) throw new Error('unknown name "' + t + '" in formula: ' + src);
      return scope[t];
    }
    throw new Error('unexpected "' + t + '" in formula: ' + src);
  }
  function product() {
    var v = atom();
    while (peek() === '*' || peek() === '/') { var op = take(), r = atom(); v = op === '*' ? v * r : v / r; }
    return v;
  }
  function sum() {
    var v = product();
    while (peek() === '+' || peek() === '-') { var op = take(), r = product(); v = op === '+' ? v + r : v - r; }
    return v;
  }
  function compare() {
    var v = sum();
    if (peek() === '>' || peek() === '<') { var op = take(), r = sum(); return op === '>' ? v > r : v < r; }
    return v;
  }
  var out = compare();
  if (i !== tokens.length) throw new Error('unexpected "' + peek() + '" in formula: ' + src);
  return out;
}

function whole(v, what) {
  if (typeof v !== 'number' || Math.abs(v - Math.round(v)) > 1e-9) throw new Error(what + ' needs a whole number, got ' + v);
  return Math.round(v);
}
// 1350 -> "1,350": every money format groups thousands.
function grouped(digits) { return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
function pounds(v, dp) { var p = Math.abs(v).toFixed(dp).split('.'); return '£' + grouped(p[0]) + (p[1] ? '.' + p[1] : ''); }
// A percentage shown to `dp` places. A value strictly between nought and a whole
// (or its negative) never shows as 0% or 100%: the build stops instead, as the
// tools' percent() in /assets/tool-numbers.js never shows it either.
function percentText(v, dp) {
  var text = (dp === 0 ? String(Math.round(v * 100)) : (v * 100).toFixed(dp)) + '%', n = Math.abs(Number(text.slice(0, -1)));
  if (Math.abs(v) > 0 && Math.abs(v) < 1 && (n === 0 || n === 100)) throw new Error(v + ' would show as ' + text + '; show more places or say it in words');
  return text;
}
var FORMATS = {
  int: function (v) { return String(whole(v, 'int')); },
  pct0: function (v) { return percentText(v, 0); },
  pct1: function (v) { return percentText(v, 1); },
  dec1: function (v) { return v.toFixed(1); },
  dec2: function (v) { return v.toFixed(2); },
  signed2: function (v) { var t = Math.abs(v).toFixed(2); return (v < 0 && Number(t) !== 0 ? '−' : '+') + grouped(t.split('.')[0]) + '.' + t.split('.')[1]; },
  signed1: function (v) { var t = Math.abs(v).toFixed(1); return (v < 0 && Number(t) !== 0 ? '−' : '+') + grouped(t.split('.')[0]) + '.' + t.split('.')[1]; },
  countRound: function (v) { return grouped(String(Math.round(v))); },
  dec3: function (v) { return v.toFixed(3); },
  dec4: function (v) { return v.toFixed(4); },
  dec6: function (v) { return v.toFixed(6); },
  gbp: function (v) { var n = whole(v, 'gbp'); return (n < 0 ? '−' : '') + pounds(n, 0); },
  gbpRound: function (v) { return pounds(Math.round(v), 0); },
  gbpAbs: function (v) { return pounds(v, 2); },
  // Pounds to four places, for the small sums a lottery line is made of (£0.1332). Never negative.
  gbp4: function (v) { if (v < 0) throw new Error('gbp4 shows a sum that is never negative; this one is ' + v); return pounds(v, 4); },
  gbpSigned: function (v) { return (v < 0 ? '−' : '+') + pounds(v, 2); },
  chipsSigned: function (v) { var n = Math.round(v); return (n < 0 ? '−' : '+') + grouped(String(Math.abs(n))); },
  callFold: function (v) { return v ? 'Call' : 'Fold'; },
  cmp: function (v) { return v ? '&gt;' : '&lt;'; },
  count: function (v) { return grouped(String(whole(v, 'count'))); },
  pct2: function (v) { return percentText(v, 2); },
  pct3: function (v) { return percentText(v, 3); },
  pp1: function (v) { var p = (v * 100).toFixed(1); return p + (p === '1.0' ? ' point' : ' points'); },
  oneIn: function (v) { var n = 1 / v; return '1 in ' + (n < 10 ? n.toFixed(1) : grouped(String(Math.round(n)))); }
};

// { values: name -> number or true/false, formats: name -> default format,
//   taxYear: the tax table's year, for content that came through withTax(), else undefined,
//   texts: name -> text from the tax table (taxText in the content file), never a number }
function compute(lesson) {
  var values = {}, formats = {};
  Object.keys(lesson.inputs || {}).forEach(function (k) {
    if (typeof lesson.inputs[k] !== 'number') throw new Error('input "' + k + '" must be a number');
    if (Object.prototype.hasOwnProperty.call(FUNCTIONS, k)) throw new Error('"' + k + '" is a function; give the input another name');
    values[k] = lesson.inputs[k]; formats[k] = 'int';
  });
  Object.keys(lesson.results || {}).forEach(function (k) {
    var r = lesson.results[k];
    if (k in values) throw new Error('"' + k + '" is defined twice');
    if (Object.prototype.hasOwnProperty.call(FUNCTIONS, k)) throw new Error('"' + k + '" is a function; give the result another name');
    if (!FORMATS[r.as]) throw new Error('result "' + k + '": unknown format "' + r.as + '"');
    values[k] = evaluate(r.is, values); formats[k] = r.as;
    // A result whose direction is said in words ("loses {{ev|gbpAbs}}", "{{gap}} more") declares
    // its sign, so new figures that turn it round stop the build instead of printing "−5% more".
    if (r.sign !== undefined) {
      if (r.sign !== 'positive' && r.sign !== 'negative') throw new Error('result "' + k + '": sign must be "positive" or "negative"');
      if (!(r.sign === 'positive' ? values[k] > 0 : values[k] < 0)) throw new Error('result "' + k + '" is declared ' + r.sign + ' but comes to ' + values[k] + ' at these figures; the words around it say which way it goes, so change the words or the figures');
    }
  });
  var texts = lesson.taxTexts || {};
  Object.keys(texts).forEach(function (k) { if (k in values) throw new Error('"' + k + '" is both text from the tax table and a figure'); });
  return { values: values, formats: formats, taxYear: lesson.taxYearLabel, texts: texts };
}

// ---------------------------------------------------------------------------
// Text: {{name}}, {{name|format}}, [[card]] and {tax year}
// ---------------------------------------------------------------------------

var TOKEN = /\{\{\s*([A-Za-z_]\w*)\s*(?:\|\s*(\w+)\s*)?\}\}/g;
var SUIT = { s: '♠', h: '♥', d: '♦', c: '♣' };

function card(code, large) {
  var cls = 'pc' + (large ? ' pc-lg' : '');
  if (code === 'back') return '<span class="' + cls + ' pc-back" aria-label="face-down card"></span>';
  var rank = code.slice(0, -1), suit = code.slice(-1);
  if (!SUIT[suit] || !/^(?:[2-9TJQKA])$/.test(rank)) throw new Error('unknown card "' + code + '"');
  if (rank === 'T') rank = '10';
  return '<span class="' + cls + ' pc-' + suit + '">' + rank + (large ? '<i>' + SUIT[suit] + '</i>' : SUIT[suit]) + '</span>';
}

// {tax year} -> the tax table's year, and {{name}} -> text the content file names
// from the table under taxText (no format: it is text, not a figure). The one
// substitution of the table's words, used by fill() and by the article test's
// prepare (build-articles.js), which shows text without fill().
function withTaxYear(text, year, texts) {
  text = String(text);
  if (texts) text = text.replace(TOKEN, function (m, name, fmt) {
    if (!Object.prototype.hasOwnProperty.call(texts, name)) return m;
    if (fmt) throw new Error('{{' + name + '|' + fmt + '}}: ' + name + ' is text from the tax table and takes no format');
    return texts[name];
  });
  if (text.indexOf('{tax year}') === -1) return text;
  if (year === undefined) throw new Error('{tax year} used, but this file has no tax table');
  return text.split('{tax year}').join(year);
}

function fill(text, nums) {
  var out = withTaxYear(text, nums.taxYear, nums.texts).replace(TOKEN, function (m, name, fmt) {
    if (!(name in nums.values)) throw new Error('unknown value {{' + name + '}}');
    fmt = fmt || nums.formats[name];
    if (!FORMATS[fmt]) throw new Error('unknown format in ' + m);
    return FORMATS[fmt](nums.values[name]);
  }).replace(/\[\[(\w+)\]\]/g, function (m, code) { return card(code, false); });
  // Any token left over: an unfinished {{ }} or [[ ]], or a single-brace {word} that
  // fill() does not know ({tax year} is the only one).
  if (/\{\{|\}\}|\[\[|\]\]|\{[a-z][a-z ]*\}/.test(out)) throw new Error('unfinished {{ }} or [[ ]], or unknown {word} token, in: ' + text);
  return out;
}

function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

// ---------------------------------------------------------------------------
// Assumptions: the one wording of each, shared by every question
// ---------------------------------------------------------------------------

// What a question's sum takes for granted. A practice or Your-turn question
// names the ones it relies on (assumes: [keys], in this order) and the builder
// writes them, word for word, after the question. scripts/test-lessons.js
// says which questions must name them.
var ASSUMPTIONS = {
  lastCard: 'This is the last card, with none to come.',
  noMoreBetting: 'There is no more betting after this call.',
  neverRaises: 'Your opponent never raises.',
  winWhenCalled: 'You win whenever you are called.',
  loseWhenCalled: 'You lose the bet whenever you are called.',
  polarised: 'Your bets are either the best hand or a bluff, and a hand that calls beats only your bluffs.',
  foldOnMiss: 'You fold if you miss.',
  sameShare: 'You bet the same share of the pot on each street.',
  separately: 'Each opponent decides separately.',
  chipChance: 'Each player\'s chance of finishing first is their share of the chips.',
  eachCalled: 'Every bet is called.',
  icmPrize: 'Prize money is worked out with ICM.',
  pricesOnly: 'The prices are the only information about the runners.',
  harville: 'Places go to runners in proportion to their win chances (the Harville model).'
};
var ASSUMPTION_ORDER = Object.keys(ASSUMPTIONS);

// The question as shown: its own text, then the sentences it names.
function withAssumptions(text, keys, where) {
  if (keys === undefined) return text;
  if (!Array.isArray(keys)) throw new Error(where + ': assumes must be a list of assumption names');
  keys.forEach(function (k, i) {
    if (!Object.prototype.hasOwnProperty.call(ASSUMPTIONS, k)) throw new Error(where + ': unknown assumption "' + k + '"; the assumptions are ' + ASSUMPTION_ORDER.join(', '));
    if (i && ASSUMPTION_ORDER.indexOf(k) <= ASSUMPTION_ORDER.indexOf(keys[i - 1])) throw new Error(where + ': list assumptions once each, in the order ' + ASSUMPTION_ORDER.join(', '));
  });
  return keys.length ? text + ' ' + keys.map(function (k) { return ASSUMPTIONS[k]; }).join(' ') : text;
}

// ---------------------------------------------------------------------------
// Blocks
// ---------------------------------------------------------------------------

var TAGS = {
  problem: 'The problem', one: 'The one-sentence version', term: 'Term', met: 'You\'ve already met this',
  think: 'How to think through it', turn: 'Your turn', recap: 'Recap', wonder: 'You might be wondering'
};
var NEEDS_TAG = { example: 1, trap: 1, rule: 1, 'card-sheet': 1, mistakes: 1 };

function renderer(lesson, nums) {
  var f = function (t) { return fill(t, nums); };

  function felt(spec) {
    var rows = spec.rows;
    if (spec.hand) {
      var h = lesson.hands && lesson.hands[spec.hand];
      if (!h) throw new Error('unknown hand "' + spec.hand + '"');
      rows = [[{ label: 'Your cards', cards: h.hole }], [{ label: 'The board', cards: h.board }]];
    }
    var out = '<div class="felt">\n';
    rows.forEach(function (row) {
      out += '  <div class="row">' + row.map(function (part) {
        return '<span class="pc-label">' + esc(part.label) + '</span>' + part.cards.map(function (c) { return card(c, true); }).join('');
      }).join('') + '</div>\n';
    });
    if (spec.money) {
      var pot = f('{{' + spec.money.pot + '|gbp}}'), bet = f('{{' + spec.money.bet + '|gbp}}');
      out += '  <div class="money"><span>Pot <b>' + pot + '</b></span><span>Opponent bets <b>' + bet + '</b></span><span>To call <b>' + bet + '</b></span></div>\n';
    }
    return out + '</div>';
  }

  function box(kind, tag, inner) {
    return '<div class="box ' + kind + '"><span class="tag">' + f(tag) + '</span>\n' + inner + '</div>';
  }

  function list(tagName, items) {
    return '<' + tagName + '>' + items.map(function (i) { return '<li>' + f(i) + '</li>'; }).join('\n') + '</' + tagName + '>';
  }

  function block(b) {
    if (typeof b === 'string') return '<p>' + f(b) + '</p>';
    var keys = Object.keys(b);
    var type = keys[0];
    switch (type) {
      case 'h3': return '<h3>' + f(b.h3) + '</h3>';
      case 'pln': return '<p class="pln">' + f(b.pln) + '</p>';
      case 'mb': return '<div class="mb">' + b.mb.map(f).join('\n') + '</div>';
      case 'felt': return felt(b.felt);
      case 'ol': return list('ol', b.ol);
      case 'ul': return list('ul', b.ul);
      case 'why': return '<div class="why"><span class="tag">Why it matters</span>' + f(b.why) + '</div>';
      case 'term': return box('term', TAGS.term, '<p>' + f(b.term) + '</p>' + (b.more ? '\n' + blocks(b.more) : ''));
      case 'recap': return box('recap', TAGS.recap, list('ol', b.recap));
      case 'wonder': return box('wonder', TAGS.wonder, '<p class="q">' + f(b.wonder.title) + '</p>\n' + blocks(b.wonder.body));
      case 'details': return '<details><summary>' + f(b.details.summary) + '</summary>\n' + blocks(b.details.body) + '\n</details>';
      case 'table':
        var num = b.table.numeric || [];
        var cls = function (i) { return num.indexOf(i) !== -1 ? ' class="n"' : ''; };
        return '<div class="tw"><table><thead><tr>' + b.table.head.map(function (h, i) { return '<th' + cls(i) + '>' + f(h) + '</th>'; }).join('') + '</tr></thead>\n<tbody>' +
          b.table.rows.map(function (r) { return '<tr>' + r.map(function (c, i) { return '<td' + cls(i) + '>' + f(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
      case 'turn':
        var qs = b.turn.questions;
        return box('turn', TAGS.turn,
          qs.map(function (q, i) { return '<p><strong>Q' + (i + 1) + '.</strong> ' + withAssumptions(f(q.q), q.assumes, 'Your turn Q' + (i + 1)) + '</p>'; }).join('\n') + '\n' +
          '<details><summary>' + f(b.turn.summary) + '</summary>\n' +
          qs.map(function (q, i) {
            if (!q.verdict || !q.a || !q.think) throw new Error('Your turn Q' + (i + 1) + ' needs a verdict, an answer and the thinking');
            return '<p><strong>Q' + (i + 1) + '. ' + f(q.verdict) + '</strong> ' + f(q.a) + '<br>\n<em>Think: ' + f(q.think) + '</em></p>';
          }).join('\n') + '\n</details>');
      case 'mistakes':
        return box('mistakes', b.mistakes.tag, '<ul>\n' + b.mistakes.items.map(function (m) {
          if (!m.wrong || !m.right) throw new Error('each common mistake needs a wrong and a right');
          return '<li><span class="wrong">Wrong:</span> ' + f(m.wrong) + ' <span class="right">Right:</span> ' + f(m.right) + '</li>';
        }).join('\n') + '\n</ul>');
      case 'box':
        var tag = b.tag || TAGS[b.box];
        if (!tag || (NEEDS_TAG[b.box] && !b.tag)) throw new Error('box "' + b.box + '" needs a tag');
        if (!(b.box in TAGS) && !NEEDS_TAG[b.box]) throw new Error('unknown box type "' + b.box + '"');
        return box(b.box, tag, blocks(b.body));
      default: throw new Error('unknown block: ' + JSON.stringify(b).slice(0, 80));
    }
  }
  function blocks(list) { return list.map(block).join('\n'); }
  return { blocks: blocks, block: block, fill: f, box: box, list: list };
}

// ---------------------------------------------------------------------------
// Practice
// ---------------------------------------------------------------------------

// The practice set. Each question shows its answer with no script; the data
// attributes are what /assets/lesson.js needs to let the learner answer it and
// /assets/practice-check.js to mark it.
function practice(items, nums, r) {
  if (!Array.isArray(items) || !items.length) throw new Error('practice must be a list of questions');
  return '<div class="practice">\n<h2>Practice</h2>\n' +
    '<p class="tally">0 of ' + items.length + ' correct</p>\n' +
    items.map(function (item, i) {
      var where = 'practice question ' + (i + 1);
      Object.keys(item).forEach(function (k) { if (['q', 'assumes', 'options', 'answer', 'explain'].indexOf(k) === -1) throw new Error(where + ': unknown field "' + k + '"'); });
      if (!item.q || !item.answer || !item.explain || !item.explain.length) throw new Error(where + ' needs a question, an answer and an explanation');
      var attrs, shown;
      if (item.options) {
        if (item.options.length < 2 || item.options.some(function (o, at) { return typeof o !== 'string' || !o || /\{\{|\[\[/.test(o) || item.options.indexOf(o) !== at; })) throw new Error(where + ' needs at least two different options, in plain text');
        if (item.options.indexOf(item.answer) === -1) throw new Error(where + ': the answer "' + item.answer + '" is not one of its options');
        attrs = ' data-options="' + esc(JSON.stringify(item.options)) + '" data-answer="' + esc(item.answer) + '"';
        shown = esc(item.answer);
      } else {
        if (!Object.prototype.hasOwnProperty.call(nums.values, item.answer)) throw new Error(where + ': no input or result is named "' + item.answer + '"');
        var format = nums.formats[item.answer];
        if (practiceCheck.FORMATS.indexOf(format) === -1) throw new Error(where + ': an answer shown as "' + format + '" cannot be typed; ask for a number, or make it a choice');
        attrs = ' data-format="' + format + '" data-answer="' + nums.values[item.answer] + '"';
        shown = FORMATS[format](nums.values[item.answer]);
      }
      return '<div class="box pq"' + attrs + '>\n' +
        '<p class="pq-q"><strong>' + (i + 1) + '.</strong> ' + withAssumptions(r.fill(item.q), item.assumes, where) + '</p>\n' +
        '<details><summary>Show the answer</summary>\n' +
        '<p class="pq-answer"><strong>' + shown + '</strong></p>\n' +
        r.blocks([].concat(item.explain)) + '\n</details>\n</div>';
    }).join('\n') + '\n</div>';
}

// ---------------------------------------------------------------------------
// Tool
// ---------------------------------------------------------------------------

// The calculators a lesson may end with, listed once here. Each is drawn in the
// browser by the course-neutral runner /assets/lesson-tools.js; `scripts` are
// the course's engine and its tools file (/assets/<course>-tools.js), which
// registers the tool with the runner. scripts/test-lessons.js fails if the
// registered names and this list disagree.
var TOOLS = {
  combos: { title: 'Combination counter', scripts: ['/assets/poker-engine.js', '/assets/poker-tools.js'] },
  shove: { title: 'Shove or fold', scripts: ['/assets/poker-engine.js', '/assets/poker-tools.js'] },
  deal: { title: 'Deal calculator', scripts: ['/assets/poker-engine.js', '/assets/poker-tools.js'] },
  bubble: { title: 'Bubble factor calculator', scripts: ['/assets/poker-engine.js', '/assets/poker-tools.js'] },
  bluff: { title: 'Bluff calculator', scripts: ['/assets/poker-engine.js', '/assets/poker-tools.js'] },
  sizing: { title: 'Bet sizing planner', scripts: ['/assets/poker-engine.js', '/assets/poker-tools.js'] },
  reads: { title: 'Bluff share calculator', scripts: ['/assets/poker-engine.js', '/assets/poker-tools.js'] },
  bankroll: { title: 'Bankroll calculator', scripts: ['/assets/poker-engine.js', '/assets/poker-tools.js'] },
  swings: { title: 'Swings calculator', scripts: ['/assets/poker-engine.js', '/assets/poker-tools.js'] },
  tilt: { title: 'Tilt cost calculator', scripts: ['/assets/poker-engine.js', '/assets/poker-tools.js'] },
  bully: { title: 'All-in call calculator', scripts: ['/assets/poker-engine.js', '/assets/poker-tools.js'] },
  odds: { title: 'Odds converter', scripts: ['/assets/betting-engine.js', '/assets/betting-tools.js'] },
  book: { title: 'Book and margin calculator', scripts: ['/assets/betting-engine.js', '/assets/betting-tools.js'] },
  fair: { title: 'Fair chances calculator', scripts: ['/assets/betting-engine.js', '/assets/betting-tools.js'] },
  acca: { title: 'Accumulator calculator', scripts: ['/assets/betting-engine.js', '/assets/betting-tools.js'] },
  goals: { title: 'Goals calculator', scripts: ['/assets/betting-engine.js', '/assets/betting-tools.js'] },
  htft: { title: 'Half-time/full-time calculator', scripts: ['/assets/betting-engine.js', '/assets/betting-tools.js'] },
  asian: { title: 'Asian handicap calculator', scripts: ['/assets/betting-engine.js', '/assets/betting-tools.js'] },
  stake: { title: 'Staking calculator', scripts: ['/assets/betting-engine.js', '/assets/betting-tools.js'] },
  record: { title: 'Record calculator', scripts: ['/assets/betting-engine.js', '/assets/betting-tools.js'] },
  kellymulti: { title: 'Several-bet Kelly calculator', scripts: ['/assets/betting-engine.js', '/assets/betting-tools.js'] },
  exchange: { title: 'Exchange calculator', scripts: ['/assets/betting-engine.js', '/assets/betting-tools.js'] },
  freebet: { title: 'Free bet calculator', scripts: ['/assets/betting-engine.js', '/assets/betting-tools.js'] },
  hedge: { title: 'Hedge and cash-out calculator', scripts: ['/assets/betting-engine.js', '/assets/betting-tools.js'] },
  inplay: { title: 'In-play calculator', scripts: ['/assets/betting-engine.js', '/assets/betting-tools.js'] },
  lines: { title: 'Lottery odds calculator', scripts: ['/assets/lottery-engine.js', '/assets/lottery-tools.js'] },
  value: { title: 'Line value calculator', scripts: ['/assets/lottery-engine.js', '/assets/lottery-tools.js'] },
  hot: { title: 'Hot numbers calculator', scripts: ['/assets/lottery-engine.js', '/assets/lottery-tools.js'] },
  rolldown: { title: 'Rollover and rolldown calculator', scripts: ['/assets/lottery-engine.js', '/assets/lottery-tools.js'] },
  cost: { title: 'Weekly cost calculator', scripts: ['/assets/lottery-engine.js', '/assets/lottery-tools.js'] },
  annuity: { title: 'Jackpot instalments calculator', scripts: ['/assets/lottery-engine.js', '/assets/lottery-tools.js'] },
  wheel: { title: 'Roulette bet calculator', scripts: ['/assets/casino-engine.js', '/assets/casino-tools.js'] },
  martingale: { title: 'Martingale calculator', scripts: ['/assets/casino-engine.js', '/assets/casino-tools.js'] },
  systems: { title: 'Staking system simulator', scripts: ['/assets/casino-engine.js', '/assets/casino-tools.js'] },
  streak: { title: 'Streak calculator', scripts: ['/assets/casino-engine.js', '/assets/casino-tools.js'] },
  session: { title: 'Session calculator', scripts: ['/assets/casino-engine.js', '/assets/casino-tools.js'] },
  dice: { title: 'Two-dice calculator', scripts: ['/assets/casino-engine.js', '/assets/casino-tools.js'] },
  passline: { title: 'Pass line calculator', scripts: ['/assets/casino-engine.js', '/assets/casino-tools.js'] },
  oddsbet: { title: 'Odds bet calculator', scripts: ['/assets/casino-engine.js', '/assets/casino-tools.js'] },
  crapsbet: { title: 'Craps bet calculator', scripts: ['/assets/casino-engine.js', '/assets/casino-tools.js'] },
  crapshour: { title: 'Cost per hour calculator', scripts: ['/assets/casino-engine.js', '/assets/casino-tools.js'] },
  coup: { title: 'Baccarat dealer', scripts: ['/assets/casino-engine.js', '/assets/casino-tools.js'] },
  shoe: { title: 'Shoe calculator', scripts: ['/assets/casino-engine.js', '/assets/casino-tools.js'] },
  commission: { title: 'Commission calculator', scripts: ['/assets/casino-engine.js', '/assets/casino-tools.js'] },
  scorecard: { title: 'Scorecard run calculator', scripts: ['/assets/casino-engine.js', '/assets/casino-tools.js'] },
  slotcost: { title: 'Slots cost calculator', scripts: ['/assets/casino-engine.js', '/assets/casino-tools.js'] },
  paytable: { title: 'Pay table calculator', scripts: ['/assets/casino-engine.js', '/assets/casino-tools.js'] },
  nearmiss: { title: 'Near miss counter', scripts: ['/assets/casino-engine.js', '/assets/casino-tools.js'] },
  volatility: { title: 'Volatility comparison', scripts: ['/assets/casino-engine.js', '/assets/casino-tools.js'] },
  feature: { title: 'Free spins calculator', scripts: ['/assets/casino-engine.js', '/assets/casino-tools.js'] },
  jackpot: { title: 'Jackpot calculator', scripts: ['/assets/casino-engine.js', '/assets/casino-tools.js'] },
  slotsession: { title: 'Slots session calculator', scripts: ['/assets/casino-engine.js', '/assets/casino-tools.js'] },
  tradecost: { title: 'Trading costs calculator', scripts: ['/assets/trading-engine.js', '/assets/trading-tools.js'] },
  rr: { title: 'Reward and risk calculator', scripts: ['/assets/trading-engine.js', '/assets/trading-tools.js'] },
  possize: { title: 'Position sizing calculator', scripts: ['/assets/trading-engine.js', '/assets/trading-tools.js'] },
  tradeedge: { title: 'Edge calculator', scripts: ['/assets/trading-engine.js', '/assets/trading-tools.js'] },
  survivors: { title: 'Survivorship calculator', scripts: ['/assets/trading-engine.js', '/assets/trading-tools.js'] },
  drawdown: { title: 'Drawdown calculator', scripts: ['/assets/trading-engine.js', '/assets/trading-tools.js'] },
  chaincost: { title: 'Fees, pegs and loans calculator', scripts: ['/assets/crypto-engine.js', '/assets/crypto-tools.js'] },
  cryptovol: { title: 'Crypto volatility calculator', scripts: ['/assets/crypto-engine.js', '/assets/crypto-tools.js'] },
  liqprice: { title: 'Liquidation price calculator', scripts: ['/assets/crypto-engine.js', '/assets/crypto-tools.js'] },
  poolloss: { title: 'Pool against holding calculator', scripts: ['/assets/crypto-engine.js', '/assets/crypto-tools.js'] },
  fundcost: { title: 'Funding calculator', scripts: ['/assets/crypto-engine.js', '/assets/crypto-tools.js'] },
  tokensupply: { title: 'Token supply calculator', scripts: ['/assets/crypto-engine.js', '/assets/crypto-tools.js'] },
  forcedsell: { title: 'Swap and cascade calculator', scripts: ['/assets/crypto-engine.js', '/assets/crypto-tools.js'] },
  cryptomix: { title: 'Portfolio spread calculator', scripts: ['/assets/crypto-engine.js', '/assets/crypto-tools.js'] },
  apycalc: { title: 'APR, APY and compounding calculator', scripts: ['/assets/crypto-engine.js', '/assets/crypto-tools.js'] },
  fattail: { title: 'Value at risk calculator', scripts: ['/assets/crypto-engine.js', '/assets/crypto-tools.js'] },
  optpayoff: { title: 'Option payoff calculator', scripts: ['/assets/options-engine.js', '/assets/options-tools.js'] },
  optrange: { title: 'Price range calculator', scripts: ['/assets/options-engine.js', '/assets/options-tools.js'] },
  optbinom: { title: 'Binomial tree calculator', scripts: ['/assets/options-engine.js', '/assets/options-tools.js'] },
  bsprice: { title: 'Black-Scholes calculator', scripts: ['/assets/options-engine.js', '/assets/options-tools.js'] },
  optdelta: { title: 'Delta calculator', scripts: ['/assets/options-engine.js', '/assets/options-tools.js'] },
  greeks: { title: 'Greeks calculator', scripts: ['/assets/options-engine.js', '/assets/options-tools.js'] },
  impliedvol: { title: 'Implied volatility calculator', scripts: ['/assets/options-engine.js', '/assets/options-tools.js'] },
  optstrategy: { title: 'Option strategy calculator', scripts: ['/assets/options-engine.js', '/assets/options-tools.js'] },
  optrisk: { title: 'Position risk calculator', scripts: ['/assets/options-engine.js', '/assets/options-tools.js'] },
  optcase: { title: 'Earnings move calculator', scripts: ['/assets/options-engine.js', '/assets/options-tools.js'] },
  bjplay: { title: 'Hand calculator', scripts: ['/assets/blackjack-engine.js', '/assets/blackjack-tools.js'] },
  bjsoft: { title: 'Soft hand calculator', scripts: ['/assets/blackjack-engine.js', '/assets/blackjack-tools.js'] },
  bjsplit: { title: 'Split calculator', scripts: ['/assets/blackjack-engine.js', '/assets/blackjack-tools.js'] },
  bjside: { title: 'Side bet calculator', scripts: ['/assets/blackjack-engine.js', '/assets/blackjack-tools.js'] },
  bjmyth: { title: 'Other players simulator', scripts: ['/assets/blackjack-engine.js', '/assets/blackjack-tools.js'] },
  bjruin: { title: 'Bankroll calculator', scripts: ['/assets/blackjack-engine.js', '/assets/blackjack-tools.js'] },
  bjrules: { title: 'Table rules calculator', scripts: ['/assets/blackjack-engine.js', '/assets/blackjack-tools.js'] },
  bjcount: { title: 'True count calculator', scripts: ['/assets/blackjack-engine.js', '/assets/blackjack-tools.js'] },
  bjdrill: { title: 'Counting practice', scripts: ['/assets/blackjack-engine.js', '/assets/blackjack-tools.js'] },
  bjindex: { title: 'Index number calculator', scripts: ['/assets/blackjack-engine.js', '/assets/blackjack-tools.js'] },
  bjsession: { title: 'Session review', scripts: ['/assets/blackjack-engine.js', '/assets/blackjack-tools.js'] },
  rprice: { title: 'Racing price converter', scripts: ['/assets/betting-engine.js', '/assets/racing-engine.js', '/assets/racing-tools.js'] },
  rbook: { title: 'Race book calculator', scripts: ['/assets/betting-engine.js', '/assets/racing-engine.js', '/assets/racing-tools.js'] },
  eachway: { title: 'Each-way calculator', scripts: ['/assets/betting-engine.js', '/assets/racing-engine.js', '/assets/racing-tools.js'] },
  rplace: { title: 'Place chance calculator', scripts: ['/assets/betting-engine.js', '/assets/racing-engine.js', '/assets/racing-tools.js'] },
  rule4: { title: 'Rule 4 calculator', scripts: ['/assets/betting-engine.js', '/assets/racing-engine.js', '/assets/racing-tools.js'] },
  deadheat: { title: 'Dead heat calculator', scripts: ['/assets/betting-engine.js', '/assets/racing-engine.js', '/assets/racing-tools.js'] },
  sp: { title: 'Starting Price comparison', scripts: ['/assets/betting-engine.js', '/assets/racing-engine.js', '/assets/racing-tools.js'] },
  dutch: { title: 'Dutching calculator', scripts: ['/assets/betting-engine.js', '/assets/racing-engine.js', '/assets/racing-tools.js'] },
  tricast: { title: 'Forecast and tricast calculator', scripts: ['/assets/betting-engine.js', '/assets/racing-engine.js', '/assets/racing-tools.js'] },
  multiples: { title: 'Multiple bet calculator', scripts: ['/assets/betting-engine.js', '/assets/racing-engine.js', '/assets/racing-tools.js'] },
  pool: { title: 'Pool dividend calculator', scripts: ['/assets/betting-engine.js', '/assets/racing-engine.js', '/assets/racing-tools.js'] },
  rseason: { title: 'Season of bets calculator', scripts: ['/assets/betting-engine.js', '/assets/racing-engine.js', '/assets/racing-tools.js'] },
  bondodds: { title: 'Premium Bonds chances calculator', scripts: ['/assets/tax-rates.js', '/assets/money-engine.js', '/assets/bonds-tools.js'] },
  bondspread: { title: 'Premium Bonds prize spread', scripts: ['/assets/tax-rates.js', '/assets/money-engine.js', '/assets/bonds-tools.js'] },
  bondcompare: { title: 'Prizes against taxed interest', scripts: ['/assets/tax-rates.js', '/assets/money-engine.js', '/assets/bonds-tools.js'] },
};

// The empty tool, with its heading and a line on what it does. Without
// JavaScript it says so; everything it works out is taught above it.
function tool(spec, r) {
  if (!spec || typeof spec !== 'object') throw new Error('tool must be { name, intro }');
  Object.keys(spec).forEach(function (k) { if (['name', 'intro'].indexOf(k) === -1) throw new Error('tool: unknown field "' + k + '"'); });
  if (!TOOLS[spec.name]) throw new Error('unknown tool "' + spec.name + '"; the tools are ' + Object.keys(TOOLS).join(', '));
  if (!spec.intro) throw new Error('tool needs an intro: one line on what it works out');
  return '<section class="tool" data-tool="' + spec.name + '">\n' +
    '<h2>Tool: ' + TOOLS[spec.name].title + '</h2>\n' +
    '<p>' + r.fill(spec.intro) + '</p>\n' +
    '<div class="tool-ui"></div>\n' +
    '<noscript><p>This tool needs JavaScript. Everything it works out is taught in the module above.</p></noscript>\n' +
    '</section>';
}

// ---------------------------------------------------------------------------
// The page
// ---------------------------------------------------------------------------

function buyPanel(course, courseName, links) {
  var tiers = Object.keys(course.tiers);
  var out = '<section class="lesson-buy">\n' +
    '<h3>Unlock this module</h3>\n' +
    '<p>This module is part of ' + esc(courseName) + '. Module 1 is free.</p>\n' +
    '<div id="mw-buy-section">\n<div class="tiers">\n';
  tiers.forEach(function (tier) {
    var key = course.slug + '.' + tier;
    var name = tiers.length > 1 ? tier.charAt(0).toUpperCase() + tier.slice(1) : 'Full course';
    out += '<div class="tier" data-tier="' + tier + '"><div class="name">' + name + '</div>' +
      '<div class="price"><span data-price="' + key + '"></span></div>' +
      '<div class="range">' + (course.unlocks ? '<span data-tier-range="' + key + '"></span>' : 'Every module') + '</div>' +
      '<a class="buy" href="' + links[tier] + '" data-link="' + key + '" target="_blank" rel="noopener">' + (tiers.length > 1 ? 'Get ' + name : 'Get the full course') + '</a></div>\n';
  });
  // The purchase notice (scripts/partials/purchase-notice.html), filled in by applyToHtml.
  return out + '</div>\n<!-- gen:purchase-notice -->\n<!-- /gen:purchase-notice -->\n</div>\n' +
    '<p class="more"><a href="/academy/' + course.slug + '/">See everything in ' + esc(courseName) + '</a></p>\n' +
    '</section>';
}

// What a lesson's series gives its page: the course or topic it belongs to,
// its name, its home page, how many modules it has, whether every module is
// free, and its notices.
function seriesOf(entry, ctx) {
  if (entry.series === 'everyday') {
    var topic = Object.prototype.hasOwnProperty.call(ctx.everyday, entry.course) && ctx.everyday[entry.course];
    if (!topic) throw new Error('no topic "' + entry.course + '" in scripts/data/everyday.js');
    (topic.notices || []).forEach(function (n) {
      if (!Object.prototype.hasOwnProperty.call(partialsGen.PAGE_PARTIALS, n)) throw new Error('topic "' + topic.slug + '": unknown notice "' + n + '"; notices are named in PAGE_PARTIALS in scripts/build-partials.js');
    });
    return { free: true, course: null, name: topic.title, home: '/everyday/' + entry.course + '/', modules: topic.modules, notices: topic.notices || [] };
  }
  var course = ctx.pricing.course(entry.course);
  if (!course) throw new Error('no course "' + entry.course + '" in assets/pricing.js');
  return {
    free: false, course: course, name: titleCase(course.name), home: '/academy/' + entry.course + '/', modules: course.modules,
    // An academy lesson carries the notices of its course page (build-partials.js lists it with them).
    notices: Object.keys(partialsGen.PAGE_PARTIALS).filter(function (n) { return partialsGen.PAGE_PARTIALS[n].indexOf(entry.page) !== -1; })
  };
}

// The link at the end of a lesson: to the next module of the same course or
// topic, or, from the last module, back to the course or topic page. The next
// entry comes from the lesson list (scripts/lessons-index.js) and its title
// from its content file; a missing one is a build error.
function nextLink(entry, series, lessons) {
  if (entry.module === series.modules) {
    return '<p class="next-link"><a class="fs-btn" href="' + series.home + '">Back to ' + esc(series.name) + '</a></p>\n';
  }
  var next = lessons.filter(function (e) { return e.series === entry.series && e.course === entry.course && e.module === entry.module + 1; })[0];
  if (!next || !fs.existsSync(next.source)) throw new Error('module ' + (entry.module + 1) + ' of ' + entry.course + ' has no content file, so this module cannot link to it');
  return '<p class="next-link"><a class="fs-btn" href="' + next.url + '">Module ' + next.module + ': ' + esc(load(next).title) + '</a></p>\n';
}

// `lessons` is the list the next module is found in: index.list() unless the
// caller builds from another folder (scripts/test-everyday.js, through run()).
function render(raw, entry, ctx, lessons) {
  var series = seriesOf(entry, ctx);
  var course = series.course;
  var lesson = taxFigures.withTax(raw, ctx.tax);
  if (lesson.course !== entry.course || lesson.module !== entry.module) throw new Error('course/module in the file do not match its path');
  if (!(entry.module >= 1 && entry.module <= series.modules)) throw new Error('module ' + entry.module + ' is outside the ' + (series.free ? 'topic' : 'course'));
  var courseName = series.name;
  var free = series.free || entry.module === 1;
  var nums = compute(lesson);
  var r = renderer(lesson, nums);
  var url = SITE + entry.url;
  var title = lesson.title + ': ' + courseName + ' Module ' + entry.module + ' | MathsWins';
  if (title.length >= 60) throw new Error('title is ' + title.length + ' characters; it must be under 60: ' + title);
  if (!lesson.description || lesson.description.length >= 155) throw new Error('description must be present and under 155 characters');
  if (!lesson.sections || !lesson.sections.length) throw new Error('a lesson needs sections');

  var ld = {
    '@context': 'https://schema.org', '@type': 'LearningResource',
    name: lesson.title, description: lesson.description, url: url, inLanguage: 'en-GB',
    learningResourceType: 'lesson', isAccessibleForFree: free,
    // The course's entry price, from pricing.js: it follows a price change at the next build.
    // A free topic is a course with no offer.
    isPartOf: series.free ? { '@type': 'Course', name: courseName, url: SITE + series.home, isAccessibleForFree: true } : {
      '@type': 'Course', name: courseName, url: SITE + series.home,
      offers: { '@type': 'Offer', price: Math.min.apply(null, Object.keys(course.tiers).map(function (t) { return course.tiers[t]; })).toFixed(2), priceCurrency: 'GBP' }
    },
    provider: { '@type': 'Organization', name: 'MathsWins', url: SITE }
  };
  if (!free) ld.hasPart = { '@type': 'WebPageElement', isAccessibleForFree: false, cssSelector: '.paid' };

  var notices = series.notices;
  var marker = function (n) { return partialsGen.open(n) + '\n' + partialsGen.close(n) + '\n'; };

  var head = '<!DOCTYPE html>\n<html lang="en-GB">\n<head>\n<meta charset="UTF-8">\n' +
    '<meta name="viewport" content="width=device-width, initial-scale=1.0">\n' +
    '<title>' + esc(title) + '</title>\n' +
    '<meta name="description" content="' + esc(lesson.description) + '">\n' +
    '<link rel="canonical" href="' + url + '">\n' +
    '<meta property="og:title" content="' + esc(lesson.title + ': ' + courseName + ' Module ' + entry.module) + '">\n' +
    '<meta property="og:description" content="' + esc(lesson.description) + '">\n' +
    '<meta property="og:type" content="article">\n' +
    '<meta property="og:url" content="' + url + '">\n' +
    '<meta property="og:image" content="' + SITE + '/assets/og-image.png">\n' +
    '<meta name="twitter:card" content="summary_large_image">\n' +
    '<script type="application/ld+json">\n' + JSON.stringify(ld).replace(/</g, '\\u003c') + '\n</script>\n' +
    marker('fonts').trimEnd() + '\n' +
    '<link rel="stylesheet" href="/assets/maths-box.css">\n' +
    '<link rel="stylesheet" href="/assets/cards.css">\n' +
    '<link rel="stylesheet" href="/assets/lesson.css">\n' +
    marker('analytics') +
    '</head>\n';

  var opener = r.box('problem', TAGS.problem, r.blocks(lesson.problem)) + '\n\n' +
    r.box('one', TAGS.one, '<p>' + r.fill(lesson.one) + '</p>');
  var sections = lesson.sections.map(function (s, i) {
    return '<h2><span class="num">' + (i + 1) + '</span>' + r.fill(s.title) + '</h2>\n' + r.blocks(s.body);
  }).join('\n\n');

  var body = '<body class="lesson-page fs">\n' +
    '<!-- Built by scripts/build-lessons.js from ' + path.relative(ROOT, entry.source).split(path.sep).join('/') + '. Do not edit by hand. -->\n' +
    '<main class="lesson' + (free ? '' : ' locked') + '"' + (series.free ? ' data-series="free"' : '') + ' data-course="' + entry.course + '" data-module="' + entry.module + '">\n\n' +
    '<div class="kicker"><a href="' + series.home + '">' + esc(courseName) + '</a> · Module ' + entry.module + '</div>\n' +
    '<h1>' + r.fill(lesson.title) + '</h1>\n' +
    '<p class="sub">' + r.fill(lesson.sub) + '</p>\n\n' +
    '<div class="paid">\n' + opener + '\n</div>\n\n' +
    '<h3>Today</h3>\n<div class="roadmap">\n' +
    lesson.sections.map(function (s, i) { return '<div><b>' + (i + 1) + '</b>' + r.fill(s.title) + '</div>'; }).join('\n') + '\n</div>\n\n' +
    '<h3>By the end you can…</h3>\n<ul class="outcomes">\n' +
    lesson.outcomes.map(function (o) { return '<li>' + r.fill(o) + '</li>'; }).join('\n') + '\n</ul>\n\n' +
    (free ? '' : buyPanel(course, courseName, ctx.links(entry.course)) + '\n\n') +
    '<div class="paid">\n' +
    r.block({ why: lesson.why }) + '\n\n' +
    sections + '\n\n' +
    (lesson.practice ? practice(lesson.practice, nums, r) + '\n\n' : '') +
    (lesson.tool ? tool(lesson.tool, r) + '\n\n' : '') +
    '<p class="next">' + r.fill(lesson.next) + '</p>\n' +
    nextLink(entry, series, lessons || index.list()) +
    '</div>\n</main>\n' +
    // Back to each tool and article that names this module (scripts/lesson-links.js),
    // outside .paid, so a locked visitor sees it too.
    lessonLinks.backBlock(entry, ctx.lessonLinks) +
    notices.map(marker).join('') +
    marker('cookie-banner') +
    (series.free ? '' : '<script src="/assets/pricing.js"></script>\n') +
    '<script src="/auth/mw-auth.js"></script>\n' +
    (lesson.practice ? '<script src="/assets/practice-check.js"></script>\n' : '') +
    '<script src="/assets/lesson.js"></script>\n' +
    // A tool needs the rounding rule, then the runner, then its own scripts.
    (lesson.tool ? ['/assets/tool-numbers.js', '/assets/lesson-tools.js'].concat(TOOLS[lesson.tool.name].scripts).map(function (src) { return '<script src="' + src + '"></script>\n'; }).join('') : '') +
    '</body>\n</html>\n';

  return partialsGen.applyToHtml(head + body, ctx.partials, entry.page);
}

function context() {
  var pricing = loadPricing();
  var everyday = {};
  everydayTopics.forEach(function (t) { everyday[t.slug] = t; });
  return {
    pricing: pricing,
    everyday: everyday,
    tax: taxFigures.loadTax(),
    partials: partialsGen.loadPartials(),
    links: function (slug) { return tierLinks(pricing.course(slug)); },
    // Which tools and articles name which lessons (scripts/lesson-links.js).
    lessonLinks: lessonLinks.declarations()
  };
}

function load(entry) {
  delete require.cache[require.resolve(entry.source)];
  return require(entry.source);
}

// Builds every lesson in `entries` into `root`; with `check`, writes nothing and
// fails if a page differs. Options default to the repo's own lessons and root;
// scripts/test-everyday.js passes a temporary folder.
function run(opts) {
  var check = !!opts.check, root = opts.root || ROOT;
  var ctx = opts.ctx || context(), stale = [], failed = false;
  var lessons = opts.entries || index.list();
  lessons.forEach(function (entry) {
    var html;
    try { html = render(load(entry), entry, ctx, lessons); }
    catch (e) { console.error(entry.page + ': ' + e.message); failed = true; return; }
    var file = path.join(root, entry.page);
    var before = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
    if (before === html) return;
    stale.push(entry.page);
    if (!check) { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, html); }
  });
  if (failed) return 1;
  if (check && stale.length) {
    console.error('Lesson pages are out of date: ' + stale.join(', '));
    console.error('Run: node scripts/build.js   and commit the result.');
    return 1;
  }
  if (!opts.quiet) console.log(check ? 'Lesson pages match their content files (' + lessons.length + ').' : (stale.length ? 'Updated: ' + stale.join(', ') : 'Already up to date.'));
  return 0;
}

function main(argv) {
  return run({ check: argv.indexOf('--check') !== -1 });
}

module.exports = { run: run, seriesOf: seriesOf, nextLink: nextLink, renderer: renderer, esc: esc, render: render, compute: compute, evaluate: evaluate, fill: fill, withTaxYear: withTaxYear, card: card, context: context, load: load, tierLinks: tierLinks, titleCase: titleCase, FORMATS: FORMATS, FUNCTIONS: FUNCTIONS, ASSUMPTIONS: ASSUMPTIONS, withAssumptions: withAssumptions, TOKEN: TOKEN, TAGS: TAGS, TOOLS: TOOLS };

if (require.main === module) process.exit(main(process.argv.slice(2)));
