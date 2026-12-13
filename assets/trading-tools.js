/* MathsWins trading tools: the calculators at the end of the Trading Maths
 * modules.
 *
 * Each tool registers itself with the course-neutral runner,
 * /assets/lesson-tools.js (window.mwLessonTools), which draws it in its
 * lesson's <section class="tool"> and gives it the shared building blocks
 * (window.mwLessonTools.parts). All the arithmetic is /assets/trading-engine.js
 * (window.mwTrading), which scripts/test-trading-engine.js checks; every figure
 * is rounded by the one rule in /assets/tool-numbers.js (window.mwNumbers).
 * This file only reads the inputs and shows the working. Everything the
 * learner types is shown with textContent, never as HTML. Nothing is stored or
 * sent.
 *
 * Tools: tradecost (Trading Module 1), rr (Module 2), possize (Module 3).
 */
(function () {
  'use strict';
  var R = window.mwTrading, N = window.mwNumbers, T = window.mwLessonTools;
  if (!R || !T) return;
  var parts = T.parts;
  var el = parts.el, field = parts.field, button = parts.button, mathsBox = parts.mathsBox,
    plain = parts.plain, problem = parts.problem, show = parts.show, fixed = parts.fixed,
    grouped = parts.grouped, number = parts.number;

  function money(x, dp) { return (Number(N.decimals(x, dp == null ? 2 : dp)) < 0 ? '−' : '') + '£' + fixed(Math.abs(x), dp == null ? 2 : dp); }
  // At most `places` decimal places in what was typed.
  function placesOk(text, places) { var m = /\.(\d+)\s*$/.exec(String(text).replace(/,/g, '')); return !m || m[1].length <= places; }
  // The fewest decimal places, from 2 to 4, that show x exactly (the expectancy
  // from a whole win rate and figures typed to two places, so 4 always does).
  function exactPlaces(x) { for (var d = 2; d < 4; d++) if (Math.abs(Number(N.decimals(x, d)) - x) < 1e-9) return d; return 4; }
  function pct(x, dp) { return fixed(x * 100, dp == null ? 2 : dp) + '%'; }
  // A percentage as typed (whole or with up to two places), for working.
  function typedPct(p) { return fixed(p, p === Math.round(p) ? 0 : (Math.round(p * 10) === p * 10 ? 1 : 2)) + '%'; }
  function typedNum(x) { return fixed(x, x === Math.round(x) ? 0 : (Math.round(x * 10) === x * 10 ? 1 : 2)); }

  // --- Trading Module 1: what trading costs, and what leverage does -------------------------
  function tradeCostTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Part one: the spread on a currency pair priced in dollars, such as EUR/USD. A pip is 0.0001 of the price; a standard lot is 100,000 units of the first currency, so a pip on it is worth $10. Type the lots, the spread in pips, the dollars a pound buys and the trades a month. Part two: a leveraged position. Type its size in pounds and the leverage; the FCA allows retail clients at most ' + R.FCA_MOST_LEVERAGE + ':1, on major currency pairs.'));
    var lotsIn = field(form, 'Standard lots a trade', '1');
    var spreadIn = field(form, 'Spread (pips)', '1.2');
    var rateIn = field(form, 'Dollars a pound buys', '1.27');
    var tradesIn = field(form, 'Trades a month', '100');
    var posIn = field(form, 'Position size (£)', '10,000');
    var levIn = field(form, 'Leverage (to 1)', '30');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var lots = number(lotsIn.value, 100), pips = number(spreadIn.value, 100), rate = number(rateIn.value, 10), trades = number(tradesIn.value, 10000);
      var pos = number(posIn.value, 10000000), lev = number(levIn.value, 1000);
      if (!(lots > 0) || !placesOk(lotsIn.value, 2)) return show(out, [problem('The lots must be a number above 0 and no more than 100, with at most two decimal places, such as 1 or 0.1.')]);
      if (!(pips > 0) || !placesOk(spreadIn.value, 1)) return show(out, [problem('The spread must be a number of pips above 0 and no more than 100, with at most one decimal place, such as 1.2.')]);
      if (!(rate > 0) || !placesOk(rateIn.value, 4)) return show(out, [problem('The dollars a pound buys must be above 0 and no more than 10, with at most four decimal places, such as 1.27.')]);
      if (!(trades >= 1 && trades === Math.round(trades))) return show(out, [problem('The trades a month must be a whole number from 1 to 10,000, such as 100.')]);
      if (!(pos > 0) || !placesOk(posIn.value, 2)) return show(out, [problem('The position size must be an amount of pounds above 0, with at most two decimal places, such as 10,000.')]);
      if (!(lev >= 1 && lev === Math.round(lev))) return show(out, [problem('The leverage must be a whole number from 1, such as 30 for 30:1.')]);
      if (lev > R.FCA_MOST_LEVERAGE) return show(out, [problem('The FCA allows retail clients leverage of at most ' + R.FCA_MOST_LEVERAGE + ':1, on major currency pairs, and less on everything else. Type ' + R.FCA_MOST_LEVERAGE + ' or less.')]);
      var units = lots * R.STANDARD_LOT, pv = R.pipValue(units, rate), sc = R.spreadCost(pips, units, rate, trades), L = R.leverage(pos, lev);
      var lines = [
        'Pip value: ' + typedNum(lots) + ' × ' + grouped(R.STANDARD_LOT) + ' × 0.0001 = $' + fixed(pv.quote, 2),
        'Spread a trade:',
        '  ' + typedNum(pips) + ' × $' + fixed(pv.quote, 2) + ' ÷ ' + fixed(rate, String(rateIn.value).split('.')[1] ? String(rateIn.value).split('.')[1].length : 0) + ' = ' + money(sc.each),
        'A month:',
        '  ' + grouped(trades) + ' × ' + typedNum(pips) + ' × $' + fixed(pv.quote, 2) + ' ÷ ' + fixed(rate, String(rateIn.value).split('.')[1] ? String(rateIn.value).split('.')[1].length : 0) + ' = ' + money(sc.total),
        'Margin: ' + money(pos) + ' ÷ ' + lev + ' = ' + money(L.margin),
        'A 1% move: 1% × ' + lev + ' = ' + (lev) + '% of the margin',
        'Margin gone after a move of: 1 ÷ ' + lev + ' = ' + pct(L.wipeOut),
        'FCA close-out after: 50% ÷ ' + lev + ' = ' + pct(L.closeOut)
      ];
      var text = 'Each trade starts ' + money(sc.each) + ' down, the spread; ' + grouped(trades) + ' trades a month cost ' + money(sc.total) + ' before any profit. At ' + lev + ':1, a ' + money(pos) + ' position needs ' + money(L.margin) + ' of margin, and every 1% the price moves is ' + lev + '% of that margin. A move of ' + pct(L.wipeOut) + ' against the position would take it all; under the FCA\'s rules the position is closed once half the margin is gone, after a move of ' + pct(L.closeOut) + '.';
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (ev) { ev.preventDefault(); run(); });
    run();
  }

  // --- Trading Module 2: reward, risk and expectancy -------------------------------------------
  function rrTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'A trade risks an amount and, when it wins, makes the reward-to-risk ratio times that amount (2 means it wins £2 for each £1 it risks). Type the win rate, the ratio, the cost of each trade as a share of the amount risked, the amount risked, and a number of trades. It works out the average result, the win rate needed to break even, and the chance of a run of losses in a row.'));
    var winIn = field(form, 'Win rate (%)', '55');
    var rIn = field(form, 'Reward to risk (to 1)', '2');
    var costIn = field(form, 'Cost a trade (% of the amount risked)', '0');
    var riskIn = field(form, 'Amount risked a trade (£)', '100');
    var nIn = field(form, 'Trades', '500');
    var kIn = field(form, 'Losses in a row', '10');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var w = number(winIn.value, 99), r = number(rIn.value, 100), c = number(costIn.value, 100), risk = number(riskIn.value, 1000000), n = number(nIn.value, 100000), k = number(kIn.value, 100);
      if (!(w >= 1 && w === Math.round(w))) return show(out, [problem('The win rate must be a whole percentage from 1 to 99, such as 55.')]);
      if (!(r > 0) || !placesOk(rIn.value, 2)) return show(out, [problem('The reward to risk must be above 0 and no more than 100, with at most two decimal places, such as 2.')]);
      if (!(c >= 0) || !placesOk(costIn.value, 2)) return show(out, [problem('The cost must be a percentage from 0 to 100, with at most two decimal places, such as 5.')]);
      if (!(risk > 0) || !placesOk(riskIn.value, 2)) return show(out, [problem('The amount risked must be pounds above 0, with at most two decimal places, such as 100.')]);
      if (!(n >= 1 && n === Math.round(n))) return show(out, [problem('The trades must be a whole number from 1 to 100,000, such as 500.')]);
      if (!(k >= 1 && k === Math.round(k))) return show(out, [problem('The losses in a row must be a whole number from 1 to 100, such as 10.')]);
      var W = w / 100, C = c / 100, e = R.expectancy(W, r, C), dp = exactPlaces(e), be = R.breakEvenWin(r, C), run = R.lossRun(n, k, 1 - W);
      var each = risk * e, eachDp = 2, eShown = (e < 0 ? '−' : '') + fixed(Math.abs(e), dp);
      var lines = [
        'A trade, per £1 risked:',
        '  ' + typedPct(w) + ' × ' + typedNum(r) + ' − ' + typedPct(100 - w) + ' − ' + typedPct(c) + ' = ' + (e < 0 ? '−' : '') + fixed(Math.abs(e), dp),
        'On ' + money(risk) + ': ' + money(risk) + ' × ' + eShown + ' = ' + money(each, eachDp),
        'Over ' + grouped(n) + ' trades:',
        '  ' + grouped(n) + ' × ' + money(risk) + ' × ' + eShown + ' = ' + money(n * each, eachDp),
        'Break-even win rate:',
        '  (1 + ' + typedPct(c) + ') ÷ (1 + ' + typedNum(r) + ') = ' + pct(be),
        k + ' losses in a row in ' + grouped(n) + ' trades: ' + pct(run)
      ];
      var text = 'Each trade ' + (e > 0 ? 'makes ' + money(each, eachDp) + ' on average' : e < 0 ? 'loses ' + money(-each, eachDp) + ' on average' : 'breaks even on average') + ': ' + grouped(n) + ' trades ' + (e >= 0 ? 'make ' + money(n * each, eachDp) : 'lose ' + money(-n * each, eachDp)) + '. At a reward of ' + typedNum(r) + ' to 1 and these costs, a win rate of ' + pct(be) + ' breaks even. The chance of at least one run of ' + k + ' losses in ' + grouped(n) + ' trades is ' + pct(run) + ': an average says nothing about the order the results come in.';
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (ev) { ev.preventDefault(); run(); });
    run();
  }

  // --- Trading Module 3: position sizing -----------------------------------------------------------
  function sizingTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'A trade that wins the reward-to-risk ratio times what it risks with the win rate, and loses what it risks otherwise, with no costs. Type the account, the win rate, the ratio, the share of the account risked on each trade, the trades and a number of losses in a row. It works out the Kelly fraction, what the losses leave, how fast the account grows on average, and the chance it halves at some point.'));
    var accIn = field(form, 'Account (£)', '10,000');
    var winIn = field(form, 'Win rate (%)', '55');
    var rIn = field(form, 'Reward to risk (to 1)', '2');
    var fIn = field(form, 'Risked a trade (% of the account)', '10');
    var nIn = field(form, 'Trades', '300');
    var kIn = field(form, 'Losses in a row', '5');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var acc = number(accIn.value, 100000000), w = number(winIn.value, 99), r = number(rIn.value, 100), f = number(fIn.value, 99), n = number(nIn.value, R.MOST_TRADES), k = number(kIn.value, 100);
      if (!(acc > 0) || !placesOk(accIn.value, 2)) return show(out, [problem('The account must be pounds above 0, with at most two decimal places, such as 10,000.')]);
      if (!(w >= 1) || !placesOk(winIn.value, 1)) return show(out, [problem('The win rate must be a percentage from 1 to 99, with at most one decimal place, such as 55.')]);
      if (!(r > 0) || !placesOk(rIn.value, 2)) return show(out, [problem('The reward to risk must be above 0 and no more than 100, with at most two decimal places, such as 2.')]);
      if (!(f >= 0.1) || !placesOk(fIn.value, 1)) return show(out, [problem('The share risked must be a percentage from 0.1 to 99, with at most one decimal place, such as 2.')]);
      if (!(n >= 1 && n === Math.round(n))) return show(out, [problem('The trades must be a whole number from 1 to ' + grouped(R.MOST_TRADES) + ', such as 300.')]);
      if (!(k >= 1 && k === Math.round(k))) return show(out, [problem('The losses in a row must be a whole number from 1 to 100, such as 5.')]);
      var W = w / 100, F = f / 100, kel = R.kelly(W, r), left = R.afterLosses(acc, k, { fraction: F }), fixedLeft = R.afterLosses(acc, k, { amount: acc * F });
      var g = Math.exp(R.growth(W, r, F)), fall = R.fallChance(W, r, F, n, 0.5);
      var lines = [
        'Kelly: ' + typedPct(w) + ' − ' + typedPct(100 - w) + ' ÷ ' + typedNum(r) + ' = ' + (kel < 0 ? '−' : '') + pct(Math.abs(kel)),
        k + ' losses at ' + typedPct(f) + ' of what is left: ' + money(left),
        k + ' losses at a fixed ' + money(acc * F) + ': ' + money(fixedLeft),
        'Gain needed to get back: ' + (left > 0 ? pct(R.recoveryGain(1 - left / acc)) : 'impossible'),
        'Average growth a trade: × ' + fixed(g, 4),
        'Halved at some point in ' + grouped(n) + ' trades: ' + pct(fall)
      ];
      var text = (kel > 0 ? 'The Kelly fraction here is ' + pct(kel) + ': risking more than that grows the account more slowly, and twice it grows it not at all. ' : 'This trade has no edge, so the Kelly fraction is to risk nothing. ') + 'Risking ' + typedPct(f) + ' of what is left, ' + k + ' losses in a row leave ' + money(left) + ', and getting back needs a gain of ' + (left > 0 ? pct(R.recoveryGain(1 - left / acc)) : 'more than any') + '. Over ' + grouped(n) + ' trades the account halves at some point ' + pct(fall) + ' of the time.';
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (ev) { ev.preventDefault(); run(); });
    run();
  }

  T.register('tradecost', tradeCostTool);
  T.register('rr', rrTool);
  T.register('possize', sizingTool);
})();
