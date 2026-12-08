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
  function whole(n) { return (n < 0 ? '−' : '') + grouped(n); }
  function signed(n) { return (Math.round(n) < 0 ? '−' : '+') + grouped(n); }
  function pct(x) { return (x * 100).toFixed(1) + '%'; }
  function pounds(n) {
    var p = Math.abs(n).toFixed(2).split('.');
    return (n < -0.005 ? '−' : '') + '£' + grouped(Number(p[0])) + '.' + p[1];
  }
  // "10,000" or "10000" -> 10000; NaN if it isn't a number.
  function number(text) { var t = String(text).replace(/[,\s£]/g, ''); return /^\d+(\.\d+)?$/.test(t) ? Number(t) : NaN; }
  function numbers(text) {
    // A comma separates numbers unless it is a thousands comma: 150,000 is one number.
    var parts = String(text).split(/[;\s]+|,(?!\d{3}(?!\d))/).map(function (t) { return t.trim(); }).filter(Boolean);
    return parts.map(number);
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

  // Equity by simulation, in chunks so the page stays responsive.
  function simulate(hero, opp, done) {
    var w = 0, t = 0, n = 0;
    (function step() {
      var r = P.equity(hero, [], opp, CHUNK);
      w += r.win * r.n; t += r.tie * r.n; n += r.n;
      if (n < SIMS) setTimeout(step, 0);
      else done((w + t / 2) / n);
    })();
  }

  function shoveTool(ui) {
    var mode = 'shove';
    var modes = el('div', 'tool-modes');
    modes.setAttribute('role', 'group');
    modes.setAttribute('aria-label', 'Which seat you are in');
    var form = el('form', 'tool-form');
    var note = el('p', 'tool-help', 'Small blind against big blind, everyone else has folded, no antes. Chips only: prize money (Modules 10 and 13) is not counted.');
    form.appendChild(note);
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

    function run() {
      var h = readCards(mine.value, 2, 'your cards');
      if (h.error) return show(out, [problem(h.error)]);
      var st = number(stack.value), s = number(sb.value), b = number(bb.value);
      if (!(s > 0 && b > s && st >= b)) return show(out, [problem('The small blind must be more than 0, the big blind more than the small blind, and each stack at least the big blind.')]);
      var r = readRange(range.value, mode === 'shove' ? 'the calling hands' : 'the shoving hands');
      if (r.error) return show(out, [problem(r.error)]);
      var opp = P.combos(r.kinds, h.cards), all = choose2(50);
      if (!opp.length) return show(out, [problem('Those hands all need one of your cards, so the other player can\'t hold any of them.')]);
      go.disabled = true;
      show(out, [el('p', 'tool-help', 'Dealing ' + grouped(SIMS) + ' hands…')]);
      simulate(h.cards, opp, function (sim) {
        go.disabled = false;
        // Shown to 0.1%, and used as shown, so the working gives the answers on screen.
        var eq = Math.round(sim * 1000) / 1000;
        var eqLine = 'Equity:  ' + pct(eq) + ' (' + grouped(SIMS) + ' deals)';
        if (mode === 'shove') {
          var foldRate = (all - opp.length) / all;
          var res = P.shove({ stack: st, sb: s, bb: b, foldRate: foldRate, equity: eq });
          show(out, [
            mathsBox([
              'Callers:  ' + opp.length + ' of ' + grouped(all),
              'Fold rate:  ' + (all - opp.length) + ' ÷ ' + grouped(all) + ' = ' + pct(foldRate),
              eqLine,
              'Called:  ' + pct(eq) + ' × ' + grouped(st + st),
              '  − ' + grouped(st) + ' = ' + signed(res.called),
              'Folds:  ' + (all - opp.length) + ' ÷ ' + grouped(all) + ' × ' + signed(b),
              '  = ' + signed(foldRate * b),
              'Calls:  ' + opp.length + ' ÷ ' + grouped(all) + ' × ' + signed(res.called),
              '  = ' + signed((1 - foldRate) * res.called),
              'Shove:  ' + signed(foldRate * b) + ' + (' + signed((1 - foldRate) * res.called) + ')',
              '  = ' + signed(res.ev),
              'Fold:  ' + signed(-s),
              'Break-even fold rate:  ' + (res.breakEven >= 0 && res.breakEven <= 1 ? pct(res.breakEven) : (res.breakEven < 0 ? 'any' : 'never'))
            ]),
            plain((res.better ? 'Shove. ' : 'Fold. ') + 'Against these calling hands a shove is worth about ' + signed(res.ev) + ' chips a time, and folding ' + signed(-s) + '. ' +
              'The big blind folds ' + pct(foldRate) + ' of the time; ' +
              (res.breakEven <= 0 ? 'this hand would shove for more than folding even if they never folded.' :
                res.breakEven >= 1 ? 'this hand can\'t beat folding however often they fold.' :
                  'the shove needs them to fold at least ' + pct(res.breakEven) + '.') +
              ' The equity is simulated, so it can be out by about 0.3 of a percentage point.')
          ]);
        } else {
          var c = P.callShove({ stack: st, bb: b, equity: eq });
          show(out, [
            mathsBox([
              'Their hands:  ' + grouped(opp.length) + ' combinations',
              'To call:  ' + grouped(st) + ' − ' + grouped(b) + ' = ' + grouped(c.toCall),
              'Need:  ' + grouped(c.toCall) + ' ÷ ' + grouped(c.pot) + ' = ' + pct(c.need),
              eqLine,
              'Call:  ' + pct(eq) + ' × ' + grouped(c.pot),
              '  − ' + grouped(c.toCall) + ' = ' + signed(c.ev)
            ]),
            plain((c.better ? 'Call. ' : 'Fold. ') + 'Your hand wins ' + pct(eq) + ' of the pot against these shoves, and the call needs ' + pct(c.need) + '. ' +
              'Calling is worth about ' + signed(c.ev) + ' chips a time; folding loses nothing more than the blind you\'ve posted.' +
              (Math.abs(eq - c.need) < 0.005 ? ' It\'s close enough that the simulation\'s margin, about 0.3 of a percentage point, could change the answer.' : ''))
          ]);
        }
      });
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); if (!go.disabled) run(); });
    run();
  }

  // --- Module 13: deals --------------------------------------------------------
  function dealTool(ui) {
    var form = el('form', 'tool-form');
    var stacks = field(form, 'Chip stacks, one per player', '150000, 100000, 50000', 'Two to six players, separated by commas or spaces.');
    var prizes = field(form, 'Prizes still to pay, first place first', '5000, 3000, 2000', 'In pounds. One per paid place, no more than there are players.');
    button(form, 'Compare deals');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var s = numbers(stacks.value), p = numbers(prizes.value);
      if (s.length < 2 || s.length > 6 || s.some(function (x) { return !(x > 0); })) return show(out, [problem('Type between two and six chip stacks, each a number above 0.')]);
      if (!p.length || p.length > s.length || p.some(function (x) { return !(x >= 0); })) return show(out, [problem('Type at least one prize, and no more prizes than players.')]);
      if (p.some(function (x, i) { return i && x > p[i - 1]; })) return show(out, [problem('List the prizes from first place down: each no bigger than the one before.')]);
      var chip = P.chipChop(s, p), floor = P.floorChop(s, p), icm = P.icm(s, p);
      var pool = p.reduce(function (a, b) { return a + b; }, 0);
      var tw = el('div', 'tw'), table = el('table'), head = el('tr');
      ['Player', 'Chips', 'Chip chop', 'Last prize first', 'ICM chop'].forEach(function (h, i) { head.appendChild(el('th', i ? 'n' : '', h)); });
      var thead = el('thead'); thead.appendChild(head); table.appendChild(thead);
      var body = el('tbody');
      s.forEach(function (x, i) {
        var tr = el('tr');
        [String(i + 1), grouped(x), pounds(chip[i]), pounds(floor[i]), pounds(icm[i])].forEach(function (c, j) { tr.appendChild(el('td', j ? 'n' : '', c)); });
        body.appendChild(tr);
      });
      var total = el('tr');
      ['Total', grouped(s.reduce(function (a, b) { return a + b; }, 0)), pounds(pool), pounds(pool), pounds(pool)].forEach(function (c, j) { total.appendChild(el('td', j ? 'n' : '', c)); });
      body.appendChild(total);
      table.appendChild(body); tw.appendChild(table);

      var low = s.indexOf(Math.min.apply(null, s)), last = p.length === s.length ? p[p.length - 1] : 0;
      var text = 'The shortest stack, player ' + (low + 1) + ', is offered ' + pounds(chip[low]) + ' by a chip chop and ' + pounds(floor[low]) +
        ' with the last prize paid first; by ICM its chips are worth ' + pounds(icm[low]) + '.';
      if (last && chip[low] < last) text += ' A chip chop pays it less than the ' + pounds(last) + ' it is already sure of.';
      var leader = s.indexOf(Math.max.apply(null, s));
      text += ' The chip chop gives the chip leader ' + pounds(chip[leader] - icm[leader]) + ' more than ICM does. Every column adds up to the ' + pounds(pool) + ' prize pool.';
      show(out, [tw, plain(text)]);
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
    run();
  }

  var TOOLS = { combos: combosTool, shove: shoveTool, deal: dealTool };
  Array.prototype.forEach.call(document.querySelectorAll('section.tool[data-tool]'), function (section) {
    var make = TOOLS[section.getAttribute('data-tool')], ui = section.querySelector('.tool-ui');
    if (make && ui) make(ui);
  });
})();
