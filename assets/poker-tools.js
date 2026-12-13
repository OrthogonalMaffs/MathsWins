/* MathsWins poker tools: the calculators at the end of Poker Modules 11 to 21.
 *
 * Each tool registers itself with the course-neutral runner,
 * /assets/lesson-tools.js (window.mwLessonTools), which draws it in its
 * lesson's <section class="tool"> and gives it the shared building blocks
 * (window.mwLessonTools.parts). All poker arithmetic is /assets/poker-engine.js
 * (window.mwPoker), which scripts/test-poker-engine.js checks; every figure is
 * rounded by the one rule in /assets/tool-numbers.js (window.mwNumbers). This
 * file only reads the inputs and shows the working. Everything the learner
 * types is shown with textContent, never as HTML. Nothing is stored or sent.
 *
 * Tools: combos (Module 11), shove (Module 12), deal (Module 13),
 * bubble (Module 14), bluff (Module 15), sizing (Module 16),
 * reads (Module 17), bankroll (Module 18), swings (Module 19),
 * tilt (Module 20), bully (Module 21).
 */
(function () {
  'use strict';
  var P = window.mwPoker, N = window.mwNumbers, T = window.mwLessonTools;
  if (!P || !T) return;
  var parts = T.parts;
  var el = parts.el, field = parts.field, button = parts.button, mathsBox = parts.mathsBox,
    plain = parts.plain, problem = parts.problem, show = parts.show, grouped = parts.grouped,
    fixed = parts.fixed, places = parts.places, asTyped = parts.asTyped, pct = parts.pct,
    wholePounds = parts.wholePounds, pounds = parts.pounds, average = parts.average, number = parts.number,
    choose2 = parts.choose2, select = parts.select, playersInput = parts.playersInput,
    moneyUnit = parts.moneyUnit, sumLines = parts.sumLines, plainAmount = parts.plainAmount,
    amount = parts.amount, ordinal = parts.ordinal, wholePercent = parts.wholePercent,
    signedAmount = parts.signedAmount, withSign = parts.withSign, tidy = parts.tidy, share = parts.share,
    placesOf = parts.placesOf, groupedText = parts.groupedText, signedText = parts.signedText,
    percent = parts.percent;

  // Chips in the step a sum is shown in, with a sign: +221, \u22120.50.
  function chips(n, unit) { var dp = places(unit); return (Number(N.decimals(n, dp)) < 0 ? '\u2212' : '+') + fixed(n, dp); }
  // The equity is simulated: about 0.3 of a percentage point either way.
  var MARGIN = 0.003;

  function readCards(text, want, what) {
    var r = P.cards(text);
    if (r.bad.length) return { error: 'I can\'t read ' + r.bad.join(', ') + ' in ' + what + '. Write a card as its rank then its suit, such as Ah or Td.' };
    if (r.repeated.length) return { error: r.repeated.join(', ') + ' is in ' + what + ' twice.' };
    if (want && r.cards.length !== want) return { error: what.charAt(0).toUpperCase() + what.slice(1) + ' must be ' + want + ' cards; I read ' + r.cards.length + '.' };
    return { cards: r.cards };
  }
  // "top 40%" depends on how hands are ranked, so a field that can take a share
  // says which ranking is used, in a note under the field, whenever it holds one.
  // The note follows the field's own text and nothing else: one listener for the
  // whole page re-reads every such field after any typing, click or submit, so it
  // cannot depend on which of a tool's checks runs or fails first.
  var SHARE_NOTE = '"Top" ranks hands by how often each one beats a single random hand, all-in before the flop. It is one fair way to rank hands, not the only one.';
  var shareFields = [];
  function hasShare(text) { return /top\s*\d/i.test(String(text)) && !P.range(text).bad.length; }
  function syncShares() { shareFields.forEach(function (f) { f.note.hidden = !hasShare(f.input.value); }); }
  ['input', 'change', 'click', 'submit'].forEach(function (type) {
    document.addEventListener(type, function () { setTimeout(syncShares, 0); }, true);
  });
  function shareField(input) {
    var note = el('p', 'tool-help tool-share', SHARE_NOTE);
    input.parentNode.appendChild(note);
    shareFields.push({ input: input, note: note });
    note.hidden = !hasShare(input.value);
    return input;
  }
  function readRange(text, what) {
    var r = P.range(text);
    if (r.bad.length) return { error: 'I can\'t read ' + r.bad.join(', ') + ' in ' + what + '. Write hands such as AK, QQ+, A2s-A5s or KTo+, a share such as top 40%, or "any".' };
    if (!r.kinds.length) return { error: 'Type at least one hand in ' + what + '.' };
    return { kinds: r.kinds };
  }

  // --- Module 11: combinations -----------------------------------------------
  function combosTool(ui) {
    var form = el('form', 'tool-form');
    var hands = shareField(field(form, 'Hands to count', 'AK',
      'One hand, or a list: AK, QQ, KQs (suited), AKo (offsuit), QQ+ (queens or better), A2s-A5s, or "any".'));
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
    var range = shareField(field(form, 'Hands the big blind calls with', '22+, A2+, KT+', 'Such as 22+ (any pair), A2+ (any ace), KT+ (king-ten or better), or "any".'));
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
      var st = number(stack.value, 1e9), s = number(sb.value, 1e9), b = number(bb.value, 1e9);
      if (!(s > 0 && b > s && st >= b)) return show(out, [problem('The small blind must be more than 0, the big blind more than the small blind, and each stack at least the big blind and no more than 1,000,000,000.')]);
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
  function dealTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Each player\'s chips, and the prize for each place still to pay, in pounds. Leave a prize empty if that place pays nothing.'));
    var players = playersInput(form, { stacks: ['150,000', '100,000', '50,000'], prizes: ['5,000', '3,000', '2,000'] }, function () { run(); });
    button(form, 'Compare deals');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var typed = players.read();
      if (typed.error) return show(out, [problem(typed.error)]);
      var s = typed.stacks, p = typed.prizes;
      var pool = p.reduce(function (a, b) { return a + b; }, 0);
      // Paid in whole pounds (pence if the prizes have pence), each column still adding up to the pool.
      var unit = moneyUnit(pool);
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
    run();
  }

  // --- Module 14: bubble factor ------------------------------------------------
  function bubbleTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'An all-in between two players with nothing else in the pot (no blinds or antes). Prize money is worked out by ICM, as in Module 10. Leave a prize empty if that place pays nothing.'));
    var me, them, pickers = el('div', 'tool-grid');
    function options(n) { var o = []; for (var i = 1; i <= n; i++) o.push([i, 'Player ' + i]); return o; }
    function pick(n) {
      var keepMe = me ? Number(me.value) : 2, keepThem = them ? Number(them.value) : 1;
      pickers.textContent = '';
      if (keepMe > n) keepMe = 2;
      if (keepThem > n || keepThem === keepMe) keepThem = keepMe === 1 ? 2 : 1;
      me = select(pickers, 'You are', options(n), keepMe);
      them = select(pickers, 'All-in against', options(n), keepThem);
    }
    var players = playersInput(form, { stacks: ['200,000', '100,000', '60,000', '40,000'], prizes: ['5,000', '3,000', '2,000', ''] }, function (n) { pick(n); run(); });
    form.appendChild(pickers);
    pick(players.count());
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var typed = players.read();
      if (typed.error) return show(out, [problem(typed.error)]);
      var s = typed.stacks, p = typed.prizes, a = Number(me.value) - 1, b = Number(them.value) - 1;
      if (a === b) return show(out, [problem('Choose two different players.')]);
      // Money to the penny. The factor and the win rate come from the exact
      // figures (rounded money can move them), so their lines are in words.
      var m = pounds;
      function side(i, j) {
        var r = P.allIn(s, p, i, j), w = r.shown;
        var lines = ['Player ' + (i + 1) + ', ' + grouped(s[i]) + (s[i] === 1 ? ' chip' : ' chips'), 'Now:   ' + m(w.now), 'Win:   ' + m(w.win), 'Lose:  ' + m(w.lose)]
          .concat(sumLines('Loss:', m(w.now) + ' \u2212 ' + m(w.lose), m(w.loss)))
          .concat(sumLines('Gain:', m(w.win) + ' \u2212 ' + m(w.now), m(w.gain)));
        if (r.need === null) lines.push('Nothing at stake');
        else {
          if (r.factor !== Infinity) lines.push('Bubble factor:  loss \u00f7 gain', '  = ' + fixed(r.factor, 1));
          lines.push('Must win:  loss \u00f7 (loss + gain)', '  = ' + pct(r.need));
        }
        return { r: r, box: mathsBox(lines) };
      }
      var x = side(a, b), y = side(b, a), n = s.length;
      function says(i, r, j) {
        var who = 'Player ' + (i + 1);
        if (r.need === null) return who + ' has nothing at stake: winning or losing this all-in changes none of their prize money.';
        var t = who + ' must win ' + pct(r.need) + ' of the time for the all-in to pay';
        if (s[i] <= s[j]) t += '; if they lose they are out in ' + ordinal(n) + ' place, which pays ' + m(p[n - 1] || 0);
        return t + '.';
      }
      show(out, [x.box, y.box, plain(says(a, x.r, b) + ' ' + says(b, y.r, a) + ' With chips worth their face value, as in a cash game, each would need 50.0%. Money is shown to the penny; the bubble factor and the win rate are worked out from the unrounded figures.')]);
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
    run();
  }

  // --- Module 15: bluffs -------------------------------------------------------
  function bluffTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'A bet on the last card, against one opponent, with a bluff that cannot win if it is called.'));
    var pot = field(form, 'Pot before your bet (£)', '100');
    var bet = field(form, 'Your bet (£)', '100');
    var value = field(form, 'Value combinations you bet', '12', 'Optional. How many strong combinations you bet with; the tool then counts the bluffs that balance them.');
    var folds = field(form, 'How often they fold (%)', '', 'Optional. If you have a read on this opponent, type it to see what each bluff is worth.');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var p = amount(pot.value, 1e9), b = amount(bet.value, 1e9);
      if (!(p > 0 && b > 0)) return show(out, [problem('The pot and the bet must each be an amount above 0 and no more than 1,000,000,000, with no more than two decimal places.')]);
      var hasValue = value.value.trim() !== '', v = hasValue ? number(value.value, 1e6) : 0;
      if (hasValue && !(v >= 0 && v === Math.round(v))) return show(out, [problem('Value combinations must be a whole number of no more than 1,000,000, or left empty.')]);
      var hasFold = folds.value.trim() !== '', f = hasFold ? amount(folds.value.replace('%', '')) : 0;
      if (hasFold && !(f >= 0 && f <= 100)) return show(out, [problem('How often they fold must be a percentage from 0 to 100 with no more than two decimal places, or left empty.')]);
      var r = P.bet(p, b), m = function (x) { return '£' + plainAmount(x); };
      var lines = sumLines('Break-even folds:', m(b) + ' ÷ ' + m(p + b), pct(r.alpha))
        .concat(sumLines('They must continue:', m(p) + ' ÷ ' + m(p + b), pct(r.defend)))
        .concat(sumLines('Bluff share:', m(b) + ' ÷ ' + m(p + b + b), pct(r.bluffShare)));
      var text = 'A bluff of ' + m(b) + ' into ' + m(p) + ' breaks even if they fold ' + pct(r.alpha) + ' of the time. In balance, ' + pct(r.bluffShare) + ' of your bets of this size can be bluffs.';
      if (hasValue) {
        var n = v * r.bluffsPerValue, shown = fixed(n, 1);
        lines = lines.concat(sumLines('Bluffs:', grouped(v) + ' × ' + m(b) + ' ÷ ' + m(p + b), shown));
        text += ' With ' + grouped(v) + ' value combination' + (v === 1 ? '' : 's') + ', that is ' + (Math.abs(n - Math.round(n)) < 0.05 ? grouped(Math.round(n)) : 'about ' + shown) + ' bluff combination' + (Math.abs(n - 1) < 0.05 ? '' : 's') + '.';
      }
      var nodes = [mathsBox(lines)];
      if (hasFold) {
        var worth = P.bluffValue(p, b, f / 100);
        nodes.push(mathsBox(['Bluff value:', '  ' + plainAmount(f) + '% × ' + m(p) + ' − ' + plainAmount(100 - f) + '% × ' + m(b), '  = ' + average(worth).line]));
        text += ' Against a player who folds ' + plainAmount(f) + '% of the time, each bluff ' +
          (average(worth).none ? 'breaks even.' : average(worth).gain ? average(worth).words + ' on average, so bluffing more than the balanced number pays.' : average(worth).words + ' on average, so don\'t bluff this player with this bet.');
      }
      nodes.push(plain(text));
      show(out, nodes);
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
    run();
  }

  // --- Module 16: bet sizes across streets ---------------------------------------
  var STREETS = { 3: ['Flop: ', 'Turn: ', 'River:'], 2: ['Turn: ', 'River:'], 1: ['River:'] };
  function sizingTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'One opponent, who calls every bet. Use pounds, chips or big blinds, the same for both amounts.'));
    var pot = field(form, 'Pot now', '20');
    var stack = field(form, 'The smaller stack', '70', 'What the shorter of the two players has left to bet.');
    var streets = select(form, 'Rounds of betting left', [[3, 'Three: flop, turn and river'], [2, 'Two: turn and river'], [1, 'One: the river']], 3);
    streets.addEventListener('change', function () { run(); });
    button(form, 'Plan the bets');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var p = amount(pot.value, 1e9), s = amount(stack.value, 1e9), n = Number(streets.value);
      if (!(p > 0 && s > 0)) return show(out, [problem('The pot and the stack must each be an amount above 0 and no more than 1,000,000,000, with no more than two decimal places.')]);
      var g = P.geometric(p, s, n), a = plainAmount;
      // Bets to the penny that still add up to the stack; each pot follows from the bets shown.
      var bets = P.roundToTotal(g.streets.map(function (x) { return x.bet; }), s, 0.01), running = p;
      if (bets.some(function (b) { return !(b > 0); })) return show(out, [problem('These amounts are too small to split into bets to the nearest 0.01. Use a bigger unit, such as chips in place of big blinds.')]);
      // The fraction exactly as the engine shows it (it follows from the multiplier shown), thousands grouped.
      var share = fixed(Number(g.shown.fraction.slice(0, -1)), 1) + '%';
      var growth = groupedText(g.shown.growth);
      var lines = sumLines('Final pot:', a(p) + ' + ' + a(s) + ' + ' + a(s), a(p + s + s))
        .concat(sumLines('Growth:', a(p + s + s) + ' ÷ ' + a(p), fixed((p + s + s) / p, 2) + ' times'))
        .concat(['Each street multiplies the pot', '  by ' + growth, 'Fraction:  (' + growth + ' \u2212 1) \u00f7 2', '  = ' + share + ' of the pot']);
      var plan = [];
      bets.forEach(function (b, i) { plan.push(STREETS[n][i] + '  ' + a(b) + ' into ' + a(running)); running += b + b; });
      if (n > 1) plan = plan.concat(sumLines('Total:', bets.map(a).join(' + '), a(s)));
      var text = n === 1
        ? 'With one round left the bet is the whole stack: ' + a(s) + ' into ' + a(p) + ', ' + share + ' of the pot.'
        : 'Bet about ' + share + ' of the pot on each of the ' + (n === 2 ? 'two' : 'three') + ' streets and the last bet is exactly all-in.';
      if (g.fraction > 1.5) text += ' That is more than one and a half times the pot each time: with stacks this deep, bets of a normal size won\'t get it all in.';
      if (g.fraction < 0.1) text += ' That is a very small bet: with stacks this short, the money goes in whatever size you choose.';
      show(out, [mathsBox(lines), mathsBox(plan), plain(text)]);
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
    run();
  }

  // --- Module 17: how often a bet is a bluff -----------------------------------
  var COUNTED = 10000; // hands counted, so that whole percentages give whole numbers of bets
  function readsTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'A bet on the last card from one opponent, and you hold a hand that beats only a bluff. The three percentages are your read on this player; whole numbers from 0 to 100.'));
    var strong = field(form, 'They hold a strong hand (%)', '30', 'By the last card, how often they have a hand worth betting for value. The rest of the time they have nothing.');
    var betStrong = field(form, 'They bet a strong hand (%)', '85');
    var betWeak = field(form, 'They bet with nothing (%)', '20');
    var pot = field(form, 'Pot before their bet (£)', '100');
    var bet = field(form, 'Their bet (£)', '100');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var s = wholePercent(strong.value), bs = wholePercent(betStrong.value), bw = wholePercent(betWeak.value);
      if (isNaN(s) || isNaN(bs) || isNaN(bw)) return show(out, [problem('Each of the three percentages must be a whole number from 0 to 100.')]);
      var p = amount(pot.value, 1e9), b = amount(bet.value, 1e9);
      if (!(p > 0 && b > 0)) return show(out, [problem('The pot and the bet must each be an amount above 0 and no more than 1,000,000,000, with no more than two decimal places.')]);
      var c = P.betCount(COUNTED, s / 100, bs / 100, bw / 100), n = function (x) { return grouped(Math.round(x)); }, m = function (x) { return '£' + plainAmount(x); };
      var counts = mathsBox([
        'In ' + grouped(COUNTED) + ' hands:',
        'Strong:   ' + s + '% of them = ' + n(c.strong),
        'Nothing:  ' + (100 - s) + '% of them = ' + n(c.weak),
        'Strong and bets:   ' + bs + '% of ' + n(c.strong),
        '  = ' + n(c.value),
        'Nothing and bets:  ' + bw + '% of ' + n(c.weak),
        '  = ' + n(c.bluffs)
      ].concat(sumLines('All bets:', n(c.value) + ' + ' + n(c.bluffs), n(c.bets))));
      if (c.share === null) return show(out, [counts, plain('On this read the player never bets, so there is no bet to call. Check the two betting percentages.')]);
      var need = P.bet(p, b).bluffShare, worth = P.callValue(p, b, c.share);
      var value = average(worth), verdict = value.none ? 'Break even. ' : value.gain ? 'Call. ' : 'Fold. ';
      show(out, [counts,
        mathsBox(sumLines('Bluff share:', n(c.bluffs) + ' ÷ ' + n(c.bets), pct(c.share))
          .concat(sumLines('Need:', m(b) + ' ÷ ' + m(p + b + b), pct(need)))
          .concat(['Calling, per bet they make:', '  (' + n(c.bluffs) + ' × ' + m(p + b), '  − ' + n(c.value) + ' × ' + m(b) + ') ÷ ' + n(c.bets), '  = ' + value.line])),
        plain(verdict + pct(c.share) + ' of this player\'s bets are bluffs, and a bet of ' + m(b) + ' into ' + m(p) + ' needs ' + pct(need) + '. Calling ' +
          value.words + (value.none ? '.' : ' a time.') +
          ' The answer is only as good as the three percentages you typed.')]);
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
    run();
  }

  // --- Module 18: bankroll -------------------------------------------------------
  function bankrollTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'A cash game you keep playing at the same stakes, never moving down or adding money, with a win rate that is true and steady. Win rate and standard deviation are in big blinds per 100 hands.'));
    var wr = field(form, 'Win rate', '5', 'Big blinds won per 100 hands, on average.');
    var sd = field(form, 'Standard deviation', '80', 'The typical swing over 100 hands. If you don\'t know yours, 80 is the figure this module assumes.');
    var buyIns = field(form, 'Bankroll, in buy-ins', '10');
    var size = field(form, 'Big blinds in a buy-in', '100');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var w = signedAmount(wr.value, 1e5), s = amount(sd.value, 1e5), n = amount(buyIns.value, 1e6), per = number(size.value, 1e6);
      if (isNaN(w)) return show(out, [problem('The win rate must be a number between −100,000 and 100,000 with no more than two decimal places, such as 5 or 2.5.')]);
      if (!(s > 0)) return show(out, [problem('The standard deviation must be a number above 0 and no more than 100,000, with no more than two decimal places, such as 80.')]);
      if (!(n > 0) || !(per > 0 && per === Math.round(per))) return show(out, [problem('The bankroll must be above 0 and no more than 1,000,000 buy-ins, and a buy-in a whole number of big blinds, no more than 1,000,000.')]);
      var roll = n * per, sq = s * s;
      var first = sumLines('Bankroll:', tidy(n, 2) + ' × ' + grouped(per), tidy(roll, 2) + ' big blinds')
        .concat(sumLines('Swing squared:', tidy(s, 2) + ' × ' + tidy(s, 2), tidy(sq, 4)));
      if (!(w > 0)) return show(out, [mathsBox(first), plain('With a win rate of nought or less there is no edge to protect: whatever the bankroll, a player who keeps playing loses it in the end. Risk of ruin: 100%.')]);
      var risk = P.fallChance(w, s, roll), power = P.fallPower(w, s, roll);
      // With an edge and a bankroll, ruin can happen and can fail, even where e to the power gives exactly 0 or 1.
      var RUIN = { uncertain: true };
      // The power, with enough decimal places that e to minus the figure shown gives the risk shown.
      var powerShown = N.shownSoThat(power, 2, function (x) { return percent(Math.exp(-x), Math.exp(-x) >= 0.01 ? 1 : 2, RUIN) === percent(risk, risk >= 0.01 ? 1 : 2, RUIN); });
      var kelly = P.kellyBankroll(w, s) / per, half = fixed(kelly * 2, 1);
      var kellyShown = N.shownSoThat(kelly, 1, function (x) { return fixed(x * 2, 1) === half; }), kellyText = groupedText(kellyShown), kellyAsShown = Number(kellyShown);
      show(out, [
        mathsBox(first.concat(['Power:  2 × win rate × bankroll', '  ÷ swing squared = ' + groupedText(powerShown), 'Risk of ruin:  e to the power ' + (Number(powerShown) === 0 ? '' : '−') + groupedText(powerShown), '  = ' + percent(risk, risk >= 0.01 ? 1 : 2, RUIN)])),
        mathsBox(['Kelly bankroll:  swing squared', '  ÷ win rate, in buy-ins = ' + kellyText, 'Half Kelly:  2 × ' + kellyText + ' = ' + half, 'For a 5% risk:  ' + fixed(P.bankrollFor(w, s, 0.05) / per, 1) + ' buy-ins', 'For a 1% risk:  ' + fixed(P.bankrollFor(w, s, 0.01) / per, 1) + ' buy-ins']),
        plain('With ' + tidy(n, 2) + ' buy-in' + (n === 1 ? '' : 's') + ', the chance of losing the whole bankroll at some point is ' + percent(risk, risk >= 0.01 ? 1 : 2, RUIN) + '. ' +
          (n < kellyAsShown ? 'That is less than the Kelly bankroll of ' + kellyText + ' buy-ins, so this game is too big for the bankroll.' :
            n === kellyAsShown ? 'That is the Kelly bankroll: the least a player who wants the fastest growth should hold, and less than most careful players do.' :
              n < Number(N.decimals(kelly * 2, 1)) ? 'That is between full Kelly (' + kellyText + ' buy-ins) and half Kelly (' + half + ').' :
                'That is at least half Kelly (' + half + ' buy-ins), the usual careful choice.') +
          ' If your true win rate is lower than the one you typed, the real risk is higher.')
      ]);
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
    run();
  }

  // --- Module 19: swings ---------------------------------------------------------
  function swingsTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Cash-game results over many hands, which follow the normal curve closely. Tournament results do not. Win rates and the standard deviation are in big blinds per 100 hands.'));
    var wr = field(form, 'True win rate', '5', 'What the player really averages. It can be negative.');
    var sd = field(form, 'Standard deviation', '80', 'The typical swing over 100 hands. If you don\'t know yours, 80 is the figure this module assumes.');
    var hands = field(form, 'Hands played', '10,000');
    var seen = field(form, 'Win rate seen over those hands', '', 'Optional. Type what your results show to see the 95% range for the true win rate.');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var w = signedAmount(wr.value, 1e5), s = amount(sd.value, 1e5), n = number(hands.value, 1e9);
      if (isNaN(w)) return show(out, [problem('The true win rate must be a number between −100,000 and 100,000 with no more than two decimal places, such as 5 or −2.5.')]);
      if (!(s > 0)) return show(out, [problem('The standard deviation must be a number above 0 and no more than 100,000, with no more than two decimal places, such as 80.')]);
      if (!(n >= 1 && n === Math.round(n))) return show(out, [problem('Hands played must be a whole number of at least 1 and no more than 1,000,000,000.')]);
      var hasSeen = seen.value.trim() !== '', o = hasSeen ? signedAmount(seen.value, 1e5) : 0;
      if (hasSeen && isNaN(o)) return show(out, [problem('The win rate seen must be a number between −100,000 and 100,000 with no more than two decimal places, or left empty.')]);
      var r = P.resultsAfter(w, s, n);
      // Each figure is shown with enough decimal places that the next line follows
      // from it as shown: the chance from the ratio, the ratio from the average and the swing.
      var lossText = share(r.lossChance);
      var ratioShown = N.shownSoThat(r.ratio, 3, function (x) { return share(P.normalBelow(-x)) === lossText; });
      var ratioPlaces = placesOf(ratioShown);
      // The average is exact: a win rate to two places times hundreds of hands to two places.
      var average = Math.round(w * 100) * n / 10000, averageText = N.decimals(average, 4).replace(/\.?0+$/, '');
      var swingPlaces = Math.abs(r.swing) >= 100 ? 0 : 1;
      var bbs = function (x) { return withSign(x, swingPlaces); };
      var swingShown = N.shownSoThat(r.swing, swingPlaces, function (x) {
        return N.decimals(Number(averageText) / x, ratioPlaces) === ratioShown && bbs(average - P.Z95 * x) === bbs(r.low) && bbs(average + P.Z95 * x) === bbs(r.high);
      });
      var avgOut = signedText(averageText), swingOut = groupedText(swingShown), ratioOut = groupedText(ratioShown);
      var nodes = [mathsBox(sumLines('Hundreds of hands (H):', grouped(n) + ' ÷ 100', tidy(r.hundreds, 2))
        .concat(['Average:  win rate × H', '  = ' + avgOut + ' big blinds', 'Swing:  SD × square root of H', '  = ' + swingOut + ' big blinds'])
        .concat(sumLines('Average ÷ swing:', avgOut.replace('+', '') + ' ÷ ' + swingOut, ratioOut))
        .concat(['Chance of a loss, from the normal', '  curve at that figure = ' + lossText, '95 results in 100 fall within 1.96', '  swings of the average:', '  ' + bbs(r.low) + ' to ' + bbs(r.high)]))];
      var text = 'After ' + grouped(n) + ' hand' + (n === 1 ? '' : 's') + ' a player whose true win rate is ' + withSign(w, w === Math.round(w) ? 0 : 2) + ' is on average ' + avgOut + ' big blinds, give or take ' + swingOut + '. They have lost money ' + lossText + ' of the time.';
      if (hasSeen) {
        var margin = P.winRateMargin(s, n), low = withSign(o - margin, 1), high = withSign(o + margin, 1);
        // The margin, with enough decimal places that the range follows from the figure shown.
        var marginShown = N.shownSoThat(margin, 2, function (x) { return withSign(o - x, 1) === low && withSign(o + x, 1) === high; });
        var mText = groupedText(marginShown), oText = withSign(o, o === Math.round(o) ? 0 : 2);
        nodes.push(mathsBox(['Margin:  1.96 × SD ÷ square root of H', '  = ' + mText]
          .concat(sumLines('Low:', oText + ' − ' + mText, low)).concat(sumLines('High:', oText + ' + ' + mText, high))));
        text += ' Results of ' + oText + ' per 100 over these hands put the true win rate between ' + low + ' and ' + high + ', 95 times in 100' +
          (o - margin <= 0 && o + margin >= 0 ? ': that range includes nought, so the results don\'t yet show a winning or a losing player.' : '.');
      }
      nodes.push(plain(text));
      show(out, nodes);
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
    run();
  }

  // --- Module 20: the cost of tilt ------------------------------------------------
  function tiltTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Win rates are in big blinds per 100 hands. All five figures are your own estimates, and the answer is only as good as they are.'));
    var best = field(form, 'Win rate at your best', '8');
    var worst = field(form, 'Win rate on tilt', '-15', 'Usually a loss: type it with a minus sign.');
    var share = field(form, 'Hands played on tilt (%)', '30');
    var hands = field(form, 'Hands played in a year', '104,000');
    var blind = field(form, 'Big blind (£)', '2');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var b = signedAmount(best.value, 1e5), w = signedAmount(worst.value, 1e5), s = amount(String(share.value).replace('%', '')), n = number(hands.value, 1e9), bb = amount(blind.value, 1e6);
      if (isNaN(b) || isNaN(w)) return show(out, [problem('Each win rate must be a number between −100,000 and 100,000 with no more than two decimal places, such as 8 or −15.')]);
      if (!(s >= 0 && s <= 100)) return show(out, [problem('Hands played on tilt must be a percentage from 0 to 100, with no more than two decimal places.')]);
      if (!(n >= 1 && n === Math.round(n)) || !(bb > 0)) return show(out, [problem('Hands in a year must be a whole number from 1 to 1,000,000,000, and the big blind an amount above 0 and no more than 1,000,000.')]);
      if (!(w < b)) return show(out, [plain('The win rate on tilt is not below the win rate at your best, so on these figures tilt costs nothing. Check the two win rates.')]);
      var real = P.mixedRate(b, w, s / 100), cost = b - real, yearBb = cost * n / 100, year = pounds(yearBb * bb);
      // Each figure is shown with enough decimal places that the next line follows from it as shown:
      // the pounds from the big blinds, the big blinds from the cost, the cost from the real win rate.
      var bbShown = N.shownSoThat(yearBb, 0, function (x) { return pounds(x * bb) === year; }), bbPlaces = (bbShown.split('.')[1] || '').length;
      var costShown = N.shownSoThat(cost, 2, function (x) { return N.decimals(x * n / 100, bbPlaces) === bbShown; }), costPlaces = costShown.split('.')[1].length;
      var realShown = N.shownSoThat(real, 2, function (x) { return N.decimals(b - x, costPlaces) === costShown; });
      var rate = function (x) { return withSign(x, 2); }, realText = signedText(realShown), costText = groupedText(costShown), bbText = groupedText(bbShown), bestText = signedText(N.decimals(b, 2));
      var lines = ['Real win rate:', '  ' + plainAmount(100 - s) + '% × ' + rate(b) + ' + ' + plainAmount(s) + '% × ' + rate(w), '  = ' + realText]
        .concat(sumLines('Cost of tilt:', bestText.replace('+', '') + ' − ' + (Number(realShown) < 0 ? '(' + realText + ')' : realText.replace('+', '')), costText))
        .concat(sumLines('In a year:', costText + ' × ' + grouped(n) + ' ÷ 100', bbText + ' big blinds'))
        .concat(sumLines('In pounds:', bbText + ' × £' + plainAmount(bb), year));
      var text = 'On these figures your real win rate is ' + realText + ' big blinds per 100 hands, not ' + bestText + '. Tilt costs ' + costText + ' per 100 hands: about ' + year + ' a year.';
      if (b > 0 && w < 0) {
        var even = P.breakEvenShare(b, w);
        lines = lines.concat(sumLines('Break-even tilt share:', plainAmount(b) + ' ÷ ' + plainAmount(b - w), pct(even)));
        text += ' You stop being a winning player if tilt reaches ' + pct(even) + ' of your hands.';
      } else if (b > 0) text += ' Even on tilt you do not lose on these figures, so tilt costs you money without making you a losing player.';
      else text += ' Even at your best this game does not show a profit on these figures.';
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
    run();
  }

  // --- Module 21: calling an all-in -----------------------------------------------
  function bullyTool(ui) {
    var current = 0;
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Before the flop, a player on the button goes all-in. The small blind (half a big blind) folds, and you are in the big blind with one big blind posted. Stacks are in big blinds. Chips only: prize money in a tournament is not counted.'));
    var mine = field(form, 'Your two cards', 'Ac 9d', 'Such as Ac 9d, or K♥ J♦.');
    var stack = field(form, 'Big blinds each player has', '50', 'If the two stacks differ, use the smaller.');
    var range = shareField(field(form, 'Hands they shove', 'top 40%', 'A share of all hands, such as top 40%, or a list such as 22+, A2+, KT+, or "any".'));
    var go = button(form, 'Work it out');
    var out = el('div', 'tool-out');
    out.setAttribute('aria-live', 'polite');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var token = ++current, live = function () { return token === current; };
      go.disabled = false;
      var h = readCards(mine.value, 2, 'your cards');
      if (h.error) return show(out, [problem(h.error)]);
      var st = amount(stack.value, 1e6);
      if (!(st > 1)) return show(out, [problem('Each stack must be more than 1 big blind and no more than 1,000,000, with no more than two decimal places.')]);
      var r = readRange(range.value, 'the hands they shove');
      if (r.error) return show(out, [problem(r.error)]);
      var opp = P.combos(r.kinds, h.cards);
      if (!opp.length) return show(out, [problem('Those hands all need one of your cards, so the other player can\'t hold any of them.')]);
      go.disabled = true;
      show(out, [el('p', 'tool-help', 'Dealing ' + grouped(SIMS) + ' hands…')]);
      simulate(h.cards, opp, live, function (sim) {
        if (!live()) return;
        go.disabled = false;
        // Shown to 0.1%, and used as shown, so the working gives the answer on screen.
        var eq = Math.round(sim * 1000) / 1000, price = P.allInPrice(st, 1, 0.5), worth = eq * price.pot - price.toCall, a = plainAmount;
        var near = Math.abs(eq - price.need) < MARGIN;
        show(out, [
          mathsBox(['Their hands:  ' + grouped(opp.length) + ' combinations']
            .concat(sumLines('To call:', a(st) + ' − 1', a(price.toCall)))
            .concat(sumLines('Pot:', a(st) + ' + ' + a(st) + ' + 0.5', a(price.pot)))
            .concat(sumLines('Need:', a(price.toCall) + ' ÷ ' + a(price.pot), pct(price.need)))
            .concat(['Equity:  ' + pct(eq) + ' (' + grouped(SIMS) + ' deals)'])
            .concat(sumLines('Call:', pct(eq) + ' × ' + a(price.pot) + ' − ' + a(price.toCall), withSign(worth, 2)))),
          plain((near ? 'Too close to call. ' : worth > 0 ? 'Call. ' : 'Fold. ') + 'Your hand wins ' + pct(eq) + ' of the time against these hands, and the call needs ' + pct(price.need) + '. Calling is worth about ' + withSign(worth, 2) + ' big blinds a time.' +
            (near ? ' The equity is simulated and can be out by about 0.3 of a percentage point, enough to change the answer here.' : ' The equity is simulated, so it can be out by about 0.3 of a percentage point.'))
        ]);
      });
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); if (!go.disabled) run(); });
    run();
  }

  T.register('combos', combosTool);
  T.register('shove', shoveTool);
  T.register('deal', dealTool);
  T.register('bubble', bubbleTool);
  T.register('bluff', bluffTool);
  T.register('sizing', sizingTool);
  T.register('reads', readsTool);
  T.register('bankroll', bankrollTool);
  T.register('swings', swingsTool);
  T.register('tilt', tiltTool);
  T.register('bully', bullyTool);
})();
