/* MathsWins lesson tools: the course-neutral runner for the calculator at the
 * end of a lesson.
 *
 * A lesson with a tool has <section class="tool" data-tool="<name>"> holding an
 * empty <div class="tool-ui">, built by scripts/build-lessons.js, which lists
 * every tool once (TOOLS: name, title, scripts). Each course's tools live in
 * their own file, /assets/<course>-tools.js, loaded after this one; each tool
 * registers itself here with window.mwLessonTools.register(name, make). Once
 * the page is parsed, this file calls the registered maker for every tool
 * section with its .tool-ui. scripts/test-lessons.js fails if the registered
 * names and TOOLS disagree.
 *
 * This file holds no tool of any course and reads no course's engine. It holds
 * only the building blocks every tool shares (window.mwLessonTools.parts):
 * fields, buttons, maths boxes and the way figures are written. Every figure is
 * rounded by the one rounding rule, /assets/tool-numbers.js (window.mwNumbers),
 * loaded first and checked by scripts/test-tool-numbers.js. Everything the
 * learner types is shown with textContent, never as HTML. Nothing is stored or
 * sent.
 */
(function () {
  'use strict';
  var N = window.mwNumbers;
  if (!N) return;

  // --- Building blocks -------------------------------------------------------
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  var fieldCount = 0;
  function field(form, label, value, help) {
    var id = 'tool-field-' + (++fieldCount);
    var wrap = el('div', 'tool-field');
    var l = el('label', '', label);
    l.htmlFor = id;
    var input = el('input', 'tool-input');
    input.type = 'text'; input.id = id; input.value = value; input.autocomplete = 'off';
    wrap.appendChild(l);
    if (help) { var h = el('p', 'tool-help', help); h.id = id + '-help'; input.setAttribute('aria-describedby', h.id); wrap.appendChild(h); }
    wrap.appendChild(input);
    form.appendChild(wrap);
    return input;
  }
  function button(form, text) {
    var b = el('button', 'tool-go', text);
    b.type = 'submit';
    form.appendChild(b);
    return b;
  }
  // A maths-box line holds MB_MAX characters on a 320px phone; the same width as
  // a lesson page's (scripts/content-checks.js, checked equal by
  // scripts/test-tool-lines.js). Every line a tool shows passes through
  // fitLine(): a longer one is carried on at its last " = " ("  = result"),
  // then a label ("Label:") goes on a line of its own. A part still too wide is
  // left as it is, and scripts/tool-harness.js reports it.
  var MB_MAX = 38;
  function width(s) { return Array.from(s.replace(/\s+$/, '')).length; }
  function fitLine(line) {
    if (width(line) <= MB_MAX) return [line];
    var parts = [line], eq = line.lastIndexOf(' = ');
    if (eq !== -1) parts = [line.slice(0, eq), '  = ' + line.slice(eq + 3)];
    var first = parts[0], colon = first.indexOf(': ');
    if (width(first) > MB_MAX && colon !== -1) parts.splice(0, 1, first.slice(0, colon + 1), '  ' + first.slice(colon + 2));
    return parts;
  }
  function mathsBox(lines) {
    var fitted = [];
    lines.join('\n').split('\n').forEach(function (l) { fitted = fitted.concat(fitLine(l)); });
    return el('div', 'mb', fitted.join('\n'));
  }
  function plain(text) { return el('p', 'pln', text); }
  function problem(text) { return el('p', 'tool-error', text); }
  function show(out, nodes) {
    out.textContent = '';
    nodes.forEach(function (n) { out.appendChild(n); });
  }

  // --- Numbers ---------------------------------------------------------------
  function grouped(n) { return String(Math.round(Math.abs(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function whole(n) { return (n < 0 ? '\u2212' : '') + grouped(n); }
  function signed(n) { return (Math.round(n) < 0 ? '\u2212' : '+') + grouped(n); }
  // A number to a given number of decimal places, thousands grouped: 1234.5 -> "1,234.50".
  function fixed(n, dp) {
    var p = N.decimals(Math.abs(n), dp).split('.');
    return p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (p[1] ? '.' + p[1] : '');
  }
  function places(unit) { return unit >= 1 ? 0 : unit >= 0.1 ? 1 : 2; }
  // A number as the learner typed it: 10,000 or 0.5.
  function asTyped(n) { return fixed(n, n === Math.round(n) ? 0 : Math.min(2, (String(n).split('.')[1] || '').length)); }
  // Every figure a tool shows is rounded by the one rule in /assets/tool-numbers.js (N.decimals).
  function pct(x) { return N.percent(x, 1); }
  function wholePounds(n) { return (Math.round(n) < 0 ? '\u2212' : '') + '\u00a3' + grouped(n); }
  function pounds(n) {
    var p = N.decimals(Math.abs(n), 2).split('.');
    return (Number(N.decimals(n, 2)) < 0 ? '−' : '') + '£' + grouped(Number(p[0])) + '.' + p[1];
  }
  // An average gain or loss in pounds, for a line of working and for a sentence.
  // Its sign is the sign of the exact figure; under half a penny it says so
  // rather than showing nought. { line: "+£6.33", gain: true, loss: false, words: "makes about £6.33" }
  function average(x) {
    var none = Math.abs(x) < 1e-9, tiny = !none && Number(N.decimals(Math.abs(x), 2)) === 0;
    var size = tiny ? 'less than £0.01' : pounds(Math.abs(x));
    return { none: none, gain: !none && x > 0, loss: !none && x < 0,
      line: none ? '£0.00' : tiny ? (x > 0 ? 'a gain' : 'a loss') + ' of ' + size : (x > 0 ? '+' : '−') + size,
      words: none ? 'neither makes nor loses money' : (x > 0 ? 'makes ' : 'loses ') + (tiny ? size : 'about ' + size) };
  }
  // "10,000" or "10000" -> 10000; NaN if it isn't a number. A comma is read only as a thousands comma.
  // `most` is the field's own ceiling (a win rate is not a million); without one, a million million.
  function number(text, most) {
    var t = String(text).replace(/[\s\u00a3]/g, '');
    if (!/^(\d{1,3}(,\d{3})+|\d+)(\.\d+)?$/.test(t)) return NaN;
    // Nothing a learner means is over a million million, or longer than 20 characters.
    var n = Number(t.replace(/,/g, ''));
    return t.length <= 20 && n <= (most || 1e12) ? n : NaN;
  }
  function choose2(n) { return n * (n - 1) / 2; }

  // --- Stacks and prizes: shared by the deal and bubble tools -------------------
  // One box per stack and per prize, so a number is never split or joined by a
  // comma. read() gives { stacks, prizes } as numbers, or { error }.
  var PLACES = ['1st', '2nd', '3rd', '4th', '5th', '6th'];
  var selectCount = 0;
  function select(form, label, options, value) {
    var id = 'tool-select-' + (++selectCount), wrap = el('div', 'tool-field'), l = el('label', '', label), s = el('select', 'tool-input');
    l.htmlFor = id; s.id = id;
    options.forEach(function (o) { var op = el('option', '', o[1]); op.value = String(o[0]); s.appendChild(op); });
    s.value = String(value);
    wrap.appendChild(l); wrap.appendChild(s); form.appendChild(wrap);
    return s;
  }
  function playersInput(form, defaults, onCount) {
    var count = select(form, 'Players left', [2, 3, 4, 5, 6].map(function (n) { return [n, String(n)]; }), defaults.stacks.length);
    var grid = el('div', 'tool-grid');
    form.appendChild(grid);
    var stacks = [], prizes = [];
    function rows() {
      var n = Number(count.value), keepS = stacks.map(function (i) { return i.value; }), keepP = prizes.map(function (i) { return i.value; });
      grid.textContent = ''; stacks = []; prizes = [];
      for (var i = 0; i < n; i++) {
        stacks.push(field(grid, 'Player ' + (i + 1) + ' chips', keepS[i] !== undefined ? keepS[i] : (defaults.stacks[i] || '')));
        prizes.push(field(grid, PLACES[i] + ' prize (£)', keepP[i] !== undefined ? keepP[i] : (defaults.prizes[i] || '')));
      }
    }
    count.addEventListener('change', function () { rows(); onCount(Number(count.value)); });
    rows();
    return {
      count: function () { return Number(count.value); },
      read: function () {
        var s = stacks.map(function (i) { return number(i.value, 1e9); });
        var p = prizes.map(function (i) { return i.value.trim() === '' ? 0 : number(i.value, 1e9); });
        if (s.some(function (x) { return !(x > 0); })) return { error: 'Each player\'s chips must be a number above 0 and no more than 1,000,000,000, such as 150,000.' };
        if (p.some(function (x) { return !(x >= 0); })) return { error: 'Each prize must be a number of no more than 1,000,000,000, such as 5,000, or left empty.' };
        if (p.some(function (x, i) { return i && x > p[i - 1]; })) return { error: 'Each prize must be no bigger than the one for the place above it.' };
        if (!p[0]) return { error: 'Type at least the prize for 1st place.' };
        return { stacks: s, prizes: p };
      }
    };
  }
  // Whole pounds when every figure is, pence otherwise.
  function moneyUnit(total) { return Math.abs(total - Math.round(total)) < 1e-9 ? 1 : 0.01; }
  // "Label:  sum = result" on one line if it fits a phone, otherwise on two.
  function sumLines(label, working, result) {
    var one = label + '  ' + working + ' = ' + result;
    return one.length <= 34 ? [one] : [label + '  ' + working, '  = ' + result];
  }

  // --- Shared by the tools below ----------------------------------------------
  // A plain amount (pounds, chips or big blinds): whole if it is, otherwise two decimals.
  function plainAmount(n) { return fixed(n, Math.abs(n - Math.round(n)) < 0.005 ? 0 : 2); }
  // An amount typed with at most two decimal places; NaN otherwise.
  function amount(text, most) { var n = number(text, most); return /\.\d{3,}\s*$/.test(String(text)) ? NaN : n; }
  function ordinal(n) { return PLACES[n - 1] || n + 'th'; }

  // --- Shared by the tools below ----------------------------------------------
  // A whole percentage from 0 to 100, typed as "30" or "30%"; NaN otherwise.
  function wholePercent(text) { var t = String(text).trim().replace(/%$/, '').trim(); return /^\d{1,3}$/.test(t) && Number(t) <= 100 ? Number(t) : NaN; }
  // An amount that may be negative, with at most two decimal places; NaN otherwise.
  function signedAmount(text, most) {
    var t = String(text).trim(), neg = /^[-−]/.test(t), n = amount(t.replace(/^[-−+]/, ''), most);
    return neg ? -n : n;
  }
  // A figure with a sign: +500, -0.68 shown as "−0.68".
  function withSign(n, dp) { return (Number(N.decimals(n, dp)) < 0 ? '−' : '+') + fixed(n, dp); }
  // Whole if it is, otherwise up to `dp` decimal places.
  function tidy(n, dp) { return Math.abs(n - Math.round(n)) < 1e-9 ? fixed(n, 0) : fixed(n, dp); }
  // A chance read off the normal curve, which is never exactly nought or certain:
  // one place from 1% to 99%, two outside it. 26.6%, 0.04%, "less than 0.01%",
  // 99.96%, "more than 99.99%".
  function share(x) { return N.percent(x, x >= 0.01 && x <= 0.99 ? 1 : 2, { uncertain: true }); }
  // A figure already written out as text ("-1234.5"), with its thousands grouped; and with a sign.
  function placesOf(t) { return (String(t).split('.')[1] || '').length; }
  function groupedText(t) { var p = t.replace('-', '').split('.'); return (t.charAt(0) === '-' && Number(t) !== 0 ? '−' : '') + p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (p[1] ? '.' + p[1] : ''); }
  function signedText(t) { var g = groupedText(t); return g.charAt(0) === '−' ? g : '+' + g; }

  // --- Registering and running the tools ----------------------------------------
  var makers = Object.create(null);
  function register(name, make) {
    if (makers[name]) throw new Error('the lesson tool "' + name + '" is registered twice');
    makers[name] = make;
  }
  function run() {
    Array.prototype.forEach.call(document.querySelectorAll('section.tool[data-tool]'), function (section) {
      var make = makers[section.getAttribute('data-tool')], ui = section.querySelector('.tool-ui');
      if (make && ui) make(ui);
    });
  }

  window.mwLessonTools = {
    register: register,
    parts: {
      el: el,
      field: field,
      button: button,
      mathsBox: mathsBox,
      fitLine: fitLine,
      MB_MAX: MB_MAX,
      plain: plain,
      problem: problem,
      show: show,
      grouped: grouped,
      whole: whole,
      signed: signed,
      fixed: fixed,
      places: places,
      asTyped: asTyped,
      pct: pct,
      percent: N.percent,
      signedPercent: N.signedPercent,
      wholePounds: wholePounds,
      pounds: pounds,
      average: average,
      number: number,
      choose2: choose2,
      PLACES: PLACES,
      select: select,
      playersInput: playersInput,
      moneyUnit: moneyUnit,
      sumLines: sumLines,
      plainAmount: plainAmount,
      amount: amount,
      ordinal: ordinal,
      wholePercent: wholePercent,
      signedAmount: signedAmount,
      withSign: withSign,
      tidy: tidy,
      share: share,
      placesOf: placesOf,
      groupedText: groupedText,
      signedText: signedText
    }
  };
  // The course's tools file loads after this one, so the tools run once the page is parsed.
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
