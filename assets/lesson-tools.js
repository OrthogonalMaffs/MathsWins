/* MathsWins lesson tools: the calculator at the end of a lesson.
 *
 * A lesson with a tool has <section class="tool" data-tool="<name>"> holding an
 * empty <div class="tool-ui">, built by scripts/build-lessons.js. This script
 * fills it. All poker arithmetic is /assets/poker-engine.js (loaded first),
 * which scripts/test-poker-engine.js checks; this file only reads the inputs
 * and shows the working. Everything the learner types is shown with
 * textContent, never as HTML. Nothing is stored or sent.
 *
 * Tools: combos (Module 11), shove (Module 12), deal (Module 13).
 */
(function () {
  'use strict';
  var P = window.mwPoker;
  if (!P) return;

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
  function mathsBox(lines) { return el('div', 'mb', lines.join('\n')); }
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
    var p = Math.abs(n).toFixed(dp).split('.');
    return p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (p[1] ? '.' + p[1] : '');
  }
  function places(unit) { return unit >= 1 ? 0 : unit >= 0.1 ? 1 : 2; }
  // Chips in the step a sum is shown in, with a sign: +221, \u22120.50.
  function chips(n, unit) { var dp = places(unit); return (Number(n.toFixed(dp)) < 0 ? '\u2212' : '+') + fixed(n, dp); }
  // A number as the learner typed it: 10,000 or 0.5.
  function asTyped(n) { return fixed(n, n === Math.round(n) ? 0 : Math.min(2, (String(n).split('.')[1] || '').length)); }
  // The equity is simulated: about 0.3 of a percentage point either way.
  var MARGIN = 0.003;
  function pct(x) { return (x * 100).toFixed(1) + '%'; }
  function wholePounds(n) { return (Math.round(n) < 0 ? '\u2212' : '') + '\u00a3' + grouped(n); }
  function pounds(n) {
    var p = Math.abs(n).toFixed(2).split('.');
    return (n < -0.005 ? '−' : '') + '£' + grouped(Number(p[0])) + '.' + p[1];
  }
  // "10,000" or "10000" -> 10000; NaN if it isn't a number. A comma is read only as a thousands comma.
  function number(text) {
    var t = String(text).replace(/[\s\u00a3]/g, '');
    if (!/^(\d{1,3}(,\d{3})+|\d+)(\.\d+)?$/.test(t)) return NaN;
    return Number(t.replace(/,/g, ''));
  }
  function choose2(n) { return n * (n - 1) / 2; }

  function readCards(text, want, what) {
    var r = P.cards(text);
    if (r.bad.length) return { error: 'I can\'t read ' + r.bad.join(', ') + ' in ' + what + '. Write a card as its rank then its suit, such as Ah or Td.' };
    if (r.repeated.length) return { error: r.repeated.join(', ') + ' is in ' + what + ' twice.' };
    if (want && r.cards.length !== want) return { error: what.charAt(0).toUpperCase() + what.slice(1) + ' must be ' + want + ' cards; I read ' + r.cards.length + '.' };
    return { cards: r.cards };
  }
  function readRange(text, what) {
    var r = P.range(text);
    if (r.bad.length) return { error: 'I can\'t read ' + r.bad.join(', ') + ' in ' + what + '. Write hands such as AK, QQ+, A2s-A5s or KTo+, or "any".' };
    if (!r.kinds.length) return { error: 'Type at least one hand in ' + what + '.' };
    return { kinds: r.kinds };
  }

  // --- Module 11: combinations -----------------------------------------------
  function combosTool(ui) {
    var form = el('form', 'tool-form');
    var hands = field(form, 'Hands to count', 'AK',
      'One hand, or a list: AK, QQ, KQs (suited), AKo (offsuit), QQ+ (queens or better), A2s-A5s, or "any".');
    var seen = field(form, 'Cards you can see', 'Ah Kh Qs Jd 3c',
      'Your two cards and the board, such as Ah Kh Qs Jd 3c. Leave it empty to count before any card is dealt.');
    button(form, 'Count');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var r = readRange(hands.value, 'the hands');
      if (r.error) return show(out, [problem(r.error)]);
      var s = readCards(seen.value, 0, 'the cards you can see');
      if (s.error) return show(out, [problem(s.error)]);
      var dead = s.cards;
      var unseen = function (rank) { return 4 - dead.filter(function (c) { return c >> 2 === rank; }).length; };
      var before = 0, left = 0, lines = [], rows = [];
      r.kinds.forEach(function (k) {
        var all = P.combosOfKind(k, []).length, live = P.combosOfKind(k, dead).length, name = P.kindName(k), line;
        if (k.type === 'pair') line = name + ':  ' + unseen(k.hi) + ' × (' + unseen(k.hi) + ' − 1) ÷ 2 = ' + live;
        else if (k.type === 's') line = name + ':  suits with both left = ' + live;
        else line = name + ':  ' + unseen(k.hi) + ' × ' + unseen(k.lo) + ' − ' + P.combosOfKind({ hi: k.hi, lo: k.lo, type: 's' }, dead).length + ' suited = ' + live;
        before += all; left += live;
        lines.push(line); rows.push([name, String(all), String(live)]);
      });
      var possible = choose2(52 - dead.length);
      var nodes = [];
      if (r.kinds.length <= 8) nodes.push(mathsBox(lines.concat(['Total:  ' + left + ' of ' + before])));
      else {
        var tw = el('div', 'tw'), table = el('table'), head = el('tr');
        ['Hand', 'Before any card', 'Left now'].forEach(function (h, i) { var th = el('th', i ? 'n' : '', h); head.appendChild(th); });
        var thead = el('thead'); thead.appendChild(head); table.appendChild(thead);
        var body = el('tbody');
        rows.concat([['Total', String(before), String(left)]]).forEach(function (row) {
          var tr = el('tr');
          row.forEach(function (c, i) { tr.appendChild(el('td', i ? 'n' : '', c)); });
          body.appendChild(tr);
        });
        table.appendChild(body); tw.appendChild(table); nodes.push(tw);
      }
      nodes.push(mathsBox(['Share of their possible hands:', '  = ' + left + ' ÷ ' + grouped(possible), '  = ' + pct(left / possible)]));
      nodes.push(plain('Your opponent can hold ' + left + ' combination' + (left === 1 ? '' : 's') + ' of these hands' +
        (before !== left ? '; the cards you can see have removed ' + (before - left) + ' of the ' + before + ' there would be' : '') +
        '. That\'s ' + pct(left / possible) + ' of the ' + grouped(possible) + ' two-card hands they could hold.'));
      show(out, nodes);
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
    run();
  }

  // --- Module 12: shove or fold ----------------------------------------------
  var SIMS = 100000, CHUNK = 10000;

  // Equity by simulation, in chunks so the page stays responsive. Stops early
  // if `live()` turns false: a newer run has replaced this one.
  function simulate(hero, opp, live, done) {
    var w = 0, t = 0, n = 0;
    (function step() {
      if (!live()) return;
      var r = P.equity(hero, [], opp, CHUNK);
      w += r.win * r.n; t += r.tie * r.n; n += r.n;
      if (n < SIMS) setTimeout(step, 0);
      else done((w + t / 2) / n);
    })();
  }

  function shoveTool(ui) {
    var mode = 'shove', current = 0;
    var modes = el('div', 'tool-modes');
    modes.setAttribute('role', 'group');
    modes.setAttribute('aria-label', 'Which seat you are in');
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Small blind against big blind, everyone else has folded, no antes. Chips only: prize money (Modules 10 and 13) is not counted.'));
    var mine = field(form, 'Your two cards', '7s 6s', 'Such as 7s 6s, or A♥ J♦.');
    var stack = field(form, 'Chips each player has', '10,000', 'If the two stacks differ, use the smaller: nobody can win or lose more than that.');
    var sb = field(form, 'Small blind', '500');
    var bb = field(form, 'Big blind', '1,000');
    var range = field(form, 'Hands the big blind calls with', '22+, A2+, KT+', 'Such as 22+ (any pair), A2+ (any ace), KT+ (king-ten or better), or "any".');
    var rangeLabel = range.parentNode.querySelector('label');
    var go = button(form, 'Work it out');
    var out = el('div', 'tool-out');
    out.setAttribute('aria-live', 'polite');

    [['shove', 'I\'m in the small blind: shove or fold?'], ['call', 'I\'m in the big blind: call a shove?']].forEach(function (m) {
      var b = el('button', 'tool-mode', m[1]);
      b.type = 'button';
      b.setAttribute('aria-pressed', String(m[0] === mode));
      b.addEventListener('click', function () {
        if (mode === m[0]) return;
        mode = m[0];
        Array.prototype.forEach.call(modes.children, function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        rangeLabel.textContent = mode === 'shove' ? 'Hands the big blind calls with' : 'Hands the small blind shoves with';
        range.value = mode === 'shove' ? '22+, A2+, KT+' : 'any';
        mine.value = mode === 'shove' ? '7s 6s' : 'Kh 4s';
        run();
      });
      modes.appendChild(b);
    });
    ui.appendChild(modes); ui.appendChild(form); ui.appendChild(out);

    // Every run takes a number; only the latest may show its result, so a
    // slow run can never overwrite a newer answer or message.
    function run() {
      var token = ++current, live = function () { return token === current; };
      go.disabled = false;
      var h = readCards(mine.value, 2, 'your cards');
      if (h.error) return show(out, [problem(h.error)]);
      var st = number(stack.value), s = number(sb.value), b = number(bb.value);
      if (!(s > 0 && b > s && st >= b)) return show(out, [problem('The small blind must be more than 0, the big blind more than the small blind, and each stack at least the big blind.')]);
      var r = readRange(range.value, mode === 'shove' ? 'the calling hands' : 'the shoving hands');
      if (r.error) return show(out, [problem(r.error)]);
      var opp = P.combos(r.kinds, h.cards), all = choose2(50), seat = mode;
      if (!opp.length) return show(out, [problem('Those hands all need one of your cards, so the other player can\'t hold any of them.')]);
      go.disabled = true;
      show(out, [el('p', 'tool-help', 'Dealing ' + grouped(SIMS) + ' hands…')]);
      simulate(h.cards, opp, live, function (sim) {
        if (!live()) return;
        go.disabled = false;
        // Shown to 0.1%, and used as shown, so the working gives the answers on screen.
        var eq = Math.round(sim * 1000) / 1000;
        var eqLine = 'Equity:  ' + pct(eq) + ' (' + grouped(SIMS) + ' deals)';
        if (seat === 'shove') {
          var foldRate = (all - opp.length) / all;
          var res = P.shove({ stack: st, sb: s, bb: b, foldRate: foldRate, equity: eq }), w = res.shown, u = w.unit;
          // Too close to call when the simulation's margin could change the answer.
          var close = Math.abs(res.ev - res.fold) < (1 - foldRate) * (st + st) * MARGIN;
          var need = res.breakEven === 0
            ? 'it beats folding even if they never fold: being called is worth ' + chips(w.called, u) + ', more than folding.'
            : 'the shove needs them to fold at least ' + pct(res.breakEven) + '.';
          show(out, [
            mathsBox([
              'Callers:  ' + grouped(opp.length) + ' of ' + grouped(all),
              'Fold rate:  ' + grouped(all - opp.length) + ' ÷ ' + grouped(all) + ' = ' + pct(foldRate),
              eqLine,
              'Called:  ' + pct(eq) + ' × ' + asTyped(st + st),
              '  − ' + asTyped(st) + ' = ' + chips(w.called, u),
              'Folds:  ' + grouped(all - opp.length) + ' ÷ ' + grouped(all) + ' × ' + chips(b, u),
              '  = ' + chips(w.foldPart, u),
              'Calls:  ' + grouped(opp.length) + ' ÷ ' + grouped(all) + ' × ' + chips(w.called, u),
              '  = ' + chips(w.callPart, u),
              'Shove:  ' + chips(w.foldPart, u) + ' + (' + chips(w.callPart, u) + ')',
              '  = ' + chips(w.ev, u),
              'Fold:  ' + chips(w.fold, u),
              'Break-even fold rate:  ' + (res.breakEven === 0 ? 'any' : pct(res.breakEven))
            ]),
            plain((close ? 'Too close to call. ' : res.better ? 'Shove. ' : 'Fold. ') +
              'Against these calling hands a shove is worth about ' + chips(w.ev, u) + ' a time, and folding ' + chips(w.fold, u) + '. ' +
              'The big blind folds ' + pct(foldRate) + ' of the time; ' + need +
              ' The equity is simulated, so it can be out by about 0.3 of a percentage point' +
              (close ? ', and here that is enough to change the answer.' : '.'))
          ]);
        } else {
          var c = P.callShove({ stack: st, bb: b, equity: eq }), cu = P.chipUnit(s);
          var near = Math.abs(eq - c.need) < MARGIN;
          show(out, [
            mathsBox([
              'Their hands:  ' + grouped(opp.length) + ' combinations',
              'To call:  ' + asTyped(st) + ' − ' + asTyped(b) + ' = ' + asTyped(c.toCall),
              'Need:  ' + asTyped(c.toCall) + ' ÷ ' + asTyped(c.pot) + ' = ' + pct(c.need),
              eqLine,
              'Call:  ' + pct(eq) + ' × ' + asTyped(c.pot),
              '  − ' + asTyped(c.toCall) + ' = ' + chips(c.ev, cu)
            ]),
            plain((near ? 'Too close to call. ' : c.better ? 'Call. ' : 'Fold. ') + 'Your hand wins ' + pct(eq) + ' of the pot against these shoves, and the call needs ' + pct(c.need) + '. ' +
              'Calling is worth about ' + chips(c.ev, cu) + ' a time; folding loses nothing more than the blind you\'ve posted.' +
              (near ? ' The simulation can be out by about 0.3 of a percentage point, enough to change the answer here.' : ''))
          ]);
        }
      });
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); if (!go.disabled) run(); });
    run();
  }

  // --- Module 13: deals --------------------------------------------------------
  // One box per stack and per prize, so a number is never split or joined by a comma.
  var PLACES = ['1st', '2nd', '3rd', '4th', '5th', '6th'];
  function dealTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Each player\'s chips, and the prize for each place still to pay, in pounds. Leave a prize empty if that place pays nothing.'));
    var countWrap = el('div', 'tool-field');
    var countLabel = el('label', '', 'Players left');
    countLabel.htmlFor = 'tool-deal-count';
    var count = el('select', 'tool-input');
    count.id = 'tool-deal-count';
    [2, 3, 4, 5, 6].forEach(function (n) { var o = el('option', '', String(n)); o.value = String(n); count.appendChild(o); });
    count.value = '3';
    countWrap.appendChild(countLabel); countWrap.appendChild(count); form.appendChild(countWrap);
    var grid = el('div', 'tool-grid');
    form.appendChild(grid);
    button(form, 'Compare deals');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    var DEFAULT = { stacks: ['150,000', '100,000', '50,000'], prizes: ['5,000', '3,000', '2,000'] };
    var stacks = [], prizes = [];
    function rows() {
      var n = Number(count.value), keepS = stacks.map(function (i) { return i.value; }), keepP = prizes.map(function (i) { return i.value; });
      grid.textContent = ''; stacks = []; prizes = [];
      for (var i = 0; i < n; i++) {
        stacks.push(field(grid, 'Player ' + (i + 1) + ' chips', keepS[i] !== undefined ? keepS[i] : (DEFAULT.stacks[i] || '')));
        prizes.push(field(grid, PLACES[i] + ' prize (£)', keepP[i] !== undefined ? keepP[i] : (DEFAULT.prizes[i] || '')));
      }
    }
    count.addEventListener('change', function () { rows(); run(); });

    function run() {
      var s = stacks.map(function (i) { return number(i.value); });
      var p = prizes.map(function (i) { return i.value.trim() === '' ? 0 : number(i.value); });
      if (s.some(function (x) { return !(x > 0); })) return show(out, [problem('Each player\'s chips must be a number above 0, such as 150,000.')]);
      if (p.some(function (x) { return !(x >= 0); })) return show(out, [problem('Each prize must be a number, such as 5,000, or left empty.')]);
      if (p.some(function (x, i) { return i && x > p[i - 1]; })) return show(out, [problem('Each prize must be no bigger than the one for the place above it.')]);
      if (!p[0]) return show(out, [problem('Type at least the prize for 1st place.')]);
      var pool = p.reduce(function (a, b) { return a + b; }, 0);
      // Paid in whole pounds (pence if the prizes have pence), each column still adding up to the pool.
      var unit = Math.abs(pool - Math.round(pool)) < 1e-9 ? 1 : 0.01;
      var money = unit === 1 ? wholePounds : pounds;
      var chip = P.roundToTotal(P.chipChop(s, p), pool, unit), floor = P.roundToTotal(P.floorChop(s, p), pool, unit), icm = P.roundToTotal(P.icm(s, p), pool, unit);

      // Stacks name the rows, so the table needs only four narrow columns.
      var tw = el('div', 'tw'), table = el('table', 'tool-table'), head = el('tr');
      ['Chips', 'Chip chop', 'Last prize first', 'ICM'].forEach(function (h, i) { head.appendChild(el('th', i ? 'n' : '', h)); });
      var thead = el('thead'); thead.appendChild(head); table.appendChild(thead);
      var body = el('tbody');
      s.forEach(function (x, i) {
        var tr = el('tr');
        [grouped(x), money(chip[i]), money(floor[i]), money(icm[i])].forEach(function (c, j) { tr.appendChild(el('td', j ? 'n' : '', c)); });
        body.appendChild(tr);
      });
      var total = el('tr');
      ['Total', money(pool), money(pool), money(pool)].forEach(function (c, j) { total.appendChild(el('td', j ? 'n' : '', c)); });
      body.appendChild(total);
      table.appendChild(body); tw.appendChild(table);

      var low = s.indexOf(Math.min.apply(null, s)), last = p[s.length - 1];
      var text = 'The shortest stack (' + grouped(s[low]) + ' chips) is offered ' + money(chip[low]) + ' by a chip chop and ' + money(floor[low]) +
        ' with the last prize paid first; by ICM its chips are worth ' + money(icm[low]) + '.';
      if (last && chip[low] < last) text += ' A chip chop pays it less than the ' + money(last) + ' it is already sure of.';
      var leader = s.indexOf(Math.max.apply(null, s)), gap = chip[leader] - icm[leader];
      if (gap >= unit) text += ' The chip chop gives the chip leader ' + money(gap) + ' more than ICM does.';
      text += ' Amounts are rounded to the ' + (unit === 1 ? 'pound' : 'penny') + ', and every column adds up to the ' + money(pool) + ' prize pool.';
      show(out, [tw, plain(text)]);
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
    rows();
    run();
  }

  var TOOLS = { combos: combosTool, shove: shoveTool, deal: dealTool };
  Array.prototype.forEach.call(document.querySelectorAll('section.tool[data-tool]'), function (section) {
    var make = TOOLS[section.getAttribute('data-tool')], ui = section.querySelector('.tool-ui');
    if (make && ui) make(ui);
  });
})();
