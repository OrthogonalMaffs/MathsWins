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
 * Tools: tradecost (Trading Module 1), rr (Module 2), possize (Module 3),
 * tradeedge (Module 4), survivors (Module 5), drawdown (Module 6), and stopsize,
 * mounted by the free position size calculator page and by no lesson.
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
  function pct(x, dp, options) { return N.percent(x, dp == null ? 2 : dp, options); }
  // A percentage as typed (whole or with up to two places), for working.
  function typedPct(p) { return fixed(p, p === Math.round(p) ? 0 : (Math.round(p * 10) === p * 10 ? 1 : 2)) + '%'; }
  // A whole number as superscript digits, for a power in working: 5 -> "⁵".
  function superscript(n) { return String(n).replace(/\d/g, function (d) { return '\u2070\u00b9\u00b2\u00b3\u2074\u2075\u2076\u2077\u2078\u2079'.charAt(Number(d)); }); }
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
        k + ' losses in a row in ' + grouped(n) + ' trades: ' + pct(run, null, { uncertain: n >= k })
      ];
      var text = 'Each trade ' + (e > 0 ? 'makes ' + money(each, eachDp) + ' on average' : e < 0 ? 'loses ' + money(-each, eachDp) + ' on average' : 'breaks even on average') + ': ' + grouped(n) + ' trades ' + (e >= 0 ? 'make ' + money(n * each, eachDp) : 'lose ' + money(-n * each, eachDp)) + '. At a reward of ' + typedNum(r) + ' to 1 and these costs, a win rate of ' + pct(be) + ' breaks even. The chance of at least one run of ' + k + ' losses in ' + grouped(n) + ' trades is ' + pct(run, null, { uncertain: n >= k }) + ': an average says nothing about the order the results come in.';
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
      // A fall is possible when straight losses reach the level within the trades (the chance with no wins is then 1), and never certain, as every trade can win.
      var fallCan = { uncertain: R.fallChance(0, r, F, n, 0.5) === 1 };
      var lines = [
        'Kelly: ' + typedPct(w) + ' − ' + typedPct(100 - w) + ' ÷ ' + typedNum(r) + ' = ' + (kel < 0 ? '−' : '') + pct(Math.abs(kel)),
        k + ' losses at ' + typedPct(f) + ' of what is left: ' + money(left),
        k + ' losses at a fixed ' + money(acc * F) + ': ' + money(fixedLeft),
        'Gain needed to get back: ' + (left > 0 ? pct(R.recoveryGain(1 - left / acc)) : 'impossible'),
        'Average growth a trade: × ' + fixed(g, 4),
        'Halved at some point in ' + grouped(n) + ' trades: ' + pct(fall, null, fallCan)
      ];
      var text = (kel > 0 ? 'The Kelly fraction here is ' + pct(kel) + ': risking more than that grows the account more slowly, and twice it grows it not at all. ' : 'This trade has no edge, so the Kelly fraction is to risk nothing. ') + 'Risking ' + typedPct(f) + ' of what is left, ' + k + ' losses in a row leave ' + money(left) + ', and getting back needs a gain of ' + (left > 0 ? pct(R.recoveryGain(1 - left / acc)) : 'more than any') + '. Over ' + grouped(n) + ' trades the account halves at some point ' + pct(fall, null, fallCan) + ' of the time.';
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (ev) { ev.preventDefault(); run(); });
    run();
  }

  // --- Trading Module 4: is an edge real? ---------------------------------------------------
  function edgeTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'A record of trades: the share that win, the average win and loss in pounds, and the cost of each trade. It works out the average result a trade, how far single results spread around it (the standard deviation), how far the average of the record can be out by chance (the standard error), and how many trades it takes for the average to sit two standard errors from nought.'));
    var winIn = field(form, 'Win rate (%)', '45');
    var wIn = field(form, 'Average win (£)', '200');
    var lIn = field(form, 'Average loss (£)', '100');
    var cIn = field(form, 'Cost a trade (£)', '10');
    var nIn = field(form, 'Trades in the record', '100');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var w = number(winIn.value, 99), win = number(wIn.value, 1000000), loss = number(lIn.value, 1000000), cost = number(cIn.value, 1000000), n = number(nIn.value, 1000000);
      if (!(w >= 1 && w === Math.round(w))) return show(out, [problem('The win rate must be a whole percentage from 1 to 99, such as 45.')]);
      if (!(win > 0) || !placesOk(wIn.value, 2) || !(loss > 0) || !placesOk(lIn.value, 2)) return show(out, [problem('The average win and loss must be pounds above 0, with at most two decimal places, such as 200.')]);
      if (!(cost >= 0) || !placesOk(cIn.value, 2)) return show(out, [problem('The cost must be pounds from 0, with at most two decimal places, such as 10.')]);
      if (!(n >= 1 && n === Math.round(n))) return show(out, [problem('The trades must be a whole number from 1 to 1,000,000, such as 100.')]);
      var e = R.edgeStats(w / 100, win, loss, cost, n, 2);
      var lines = [
        'Average a trade:',
        '  ' + w + '% × ' + money(win) + ' − ' + (100 - w) + '% × ' + money(loss) + ' − ' + money(cost),
        '= ' + money(e.mean),
        'Spread of one trade: ' + money(e.sd),
        'Standard error after ' + grouped(n) + ': ' + money(e.se),
        'Standard errors from nought: ' + (e.errors < 0 ? '−' : '') + fixed(Math.abs(e.errors), 2),
        e.mean > 0 ? 'Trades needed for two: ' + grouped(Math.ceil(e.needed - 1e-9)) : 'No edge to find: the average is not above nought'
      ];
      var text = 'Each trade makes ' + money(e.mean) + ' on average, but single trades spread about ' + money(e.sd) + ' around that, so the average of ' + grouped(n) + ' trades can be out by about ' + money(e.se) + ' by chance alone. ' + (e.mean > 0 ? 'The record\'s average is ' + fixed(e.errors, 2) + ' standard errors above nought; it takes about ' + grouped(Math.ceil(e.needed - 1e-9)) + ' trades for an edge this size to sit two standard errors clear.' : 'With an average at or below nought, there is no edge for more trades to show.');
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (ev) { ev.preventDefault(); run(); });
    run();
  }

  // --- Trading Module 5: survivorship -----------------------------------------------------------
  function survivorTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Many traders with no edge, each with the same chance of a profitable year, every year independent. Type how many traders, the years and that chance. It works out how many are expected to have a profitable year every year by luck alone, and the chance that at least one does.'));
    var tIn = field(form, 'Traders', '1,000');
    var yIn = field(form, 'Years', '5');
    var pIn = field(form, 'Chance of a profitable year (%)', '50');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var t = number(tIn.value, 100000000), y = number(yIn.value, 50), p = number(pIn.value, 99);
      if (!(t >= 1 && t === Math.round(t))) return show(out, [problem('The traders must be a whole number from 1 to 100,000,000, such as 1,000.')]);
      if (!(y >= 1 && y === Math.round(y))) return show(out, [problem('The years must be a whole number from 1 to 50, such as 5.')]);
      if (!(p >= 1 && p === Math.round(p))) return show(out, [problem('The chance must be a whole percentage from 1 to 99, such as 50.')]);
      var s = R.survivors(t, y, p / 100);
      var lines = [
        'One trader, every year: ' + N.percent(s.each, 4, { uncertain: true }),
        // Worked from the typed figures, so no operand is a rounded chance: 1,000 × 50%⁵.
        'Expected: ' + grouped(t) + ' × ' + typedPct(p) + superscript(y) + ' = ' + fixed(s.expected, 1),
        'At least one: ' + N.percent(s.atLeastOne, 2, { uncertain: true })
      ];
      var text = 'With no edge, each trader has a profitable year every year for ' + y + ' years with a chance of ' + N.percent(s.each, 2, { uncertain: true }) + ', so about ' + fixed(s.expected, 1) + ' of ' + grouped(t) + ' are expected to, by luck alone, and the chance that at least one does is ' + N.percent(s.atLeastOne, 2, { uncertain: true }) + '. Their records are real; they show only that some of many will look skilled.';
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (ev) { ev.preventDefault(); run(); });
    run();
  }

  // --- Trading Module 6: drawdowns ----------------------------------------------------------------
  function drawdownTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'A trade that wins the reward-to-risk ratio times what it risks with the win rate and loses what it risks otherwise, risking a fixed share of the account each time, with no costs. Type the win rate, the ratio, the share risked, the trades and a fall. It works out exactly the chance the account falls that far below where it started at some point, and the gain needed to get back.'));
    var winIn = field(form, 'Win rate (%)', '45');
    var rIn = field(form, 'Reward to risk (to 1)', '1.5');
    var fIn = field(form, 'Risked a trade (% of the account)', '2');
    var nIn = field(form, 'Trades', '1,000');
    var dIn = field(form, 'Fall (%)', '20');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var w = number(winIn.value, 99), r = number(rIn.value, 100), f = number(fIn.value, 99), n = number(nIn.value, R.MOST_TRADES), d = number(dIn.value, 99);
      if (!(w >= 1 && w === Math.round(w))) return show(out, [problem('The win rate must be a whole percentage from 1 to 99, such as 45.')]);
      if (!(r > 0) || !placesOk(rIn.value, 2)) return show(out, [problem('The reward to risk must be above 0 and no more than 100, with at most two decimal places, such as 1.5.')]);
      if (!(f >= 0.1) || !placesOk(fIn.value, 1)) return show(out, [problem('The share risked must be a percentage from 0.1 to 99, with at most one decimal place, such as 2.')]);
      if (!(n >= 1 && n === Math.round(n))) return show(out, [problem('The trades must be a whole number from 1 to ' + grouped(R.MOST_TRADES) + ', such as 1,000.')]);
      if (!(d >= 1 && d === Math.round(d))) return show(out, [problem('The fall must be a whole percentage from 1 to 99, such as 20.')]);
      var fall = R.fallChance(w / 100, r, f / 100, n, 1 - d / 100), gain = R.recoveryGain(d / 100);
      // As above: possible when straight losses reach the fall within the trades, never certain.
      var fallCan = { uncertain: R.fallChance(0, r, f / 100, n, 1 - d / 100) === 1 };
      var lines = [
        'Expectancy per £1 risked: ' + w + '% × ' + typedNum(r) + ' − ' + (100 - w) + '% = ' + (R.expectancy(w / 100, r) < 0 ? '−' : '') + fixed(Math.abs(R.expectancy(w / 100, r)), exactPlaces(R.expectancy(w / 100, r))),
        'Falls ' + d + '% at some point in ' + grouped(n) + ' trades: ' + pct(fall, null, fallCan),
        'Gain to get back: 1 ÷ (1 − ' + d + '%) − 1 = ' + pct(gain)
      ];
      var text = 'Risking ' + typedPct(f) + ' of the account on each trade, it falls ' + d + '% below where it started at some point in ' + grouped(n) + ' trades ' + pct(fall, null, fallCan) + ' of the time, ' + (R.expectancy(w / 100, r) > 0 ? 'even though each trade makes money on average' : 'and each trade loses money on average') + '. A fall of ' + d + '% needs a gain of ' + pct(gain) + ' to get back.';
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (ev) { ev.preventDefault(); run(); });
    run();
  }

  // --- Free page: the position size that a stop sets ----------------------------------------
  // Mounted by tools/position-size-calculator/, by no lesson. The working uses the
  // figures as typed, so no line is worked from a rounded figure.
  function stopSizeTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'The sum takes the trade to be closed exactly at the stop. A price can jump past a stop (a gap), for example between one day\'s close and the next day\'s open, and the loss is then larger than the amount chosen. Type the account, the share of it to risk, the entry and stop prices and what a one-point move is worth on one unit. A stop below the entry is a buy (long); a stop above it is a sell (short).'));
    var accIn = field(form, 'Account (£)', '10,000');
    var shareIn = field(form, 'Share of the account to risk (%)', '1');
    var entryIn = field(form, 'Entry price', '250');
    var stopIn = field(form, 'Stop price', '240');
    var vIn = field(form, 'Value of a one-point move on one unit (£)', '1', 'For shares or coins priced in pounds, 1: each unit gains or loses £1 when the price moves by 1. For a spread bet or CFD, the stake per point.');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    // A typed figure shown as typed, thousands grouped: "10,000", "1.2345".
    function asTypedText(text) { var t = String(text).replace(/[\s,\u00a3]/g, ''), dp = (t.split('.')[1] || '').length; return fixed(Number(t), dp); }
    function dpOf(text) { return (String(text).replace(/[\s,\u00a3]/g, '').split('.')[1] || '').length; }

    function run() {
      var acc = number(accIn.value, 1000000000), share = number(shareIn.value, 100), entry = number(entryIn.value, 10000000), stop = number(stopIn.value, 10000000), v = number(vIn.value, 1000000);
      if (!(acc > 0) || !placesOk(accIn.value, 2)) return show(out, [problem('The account must be pounds above 0 and no more than 1,000,000,000, with at most two decimal places, such as 10,000.')]);
      if (!(share > 0) || !placesOk(shareIn.value, 2)) return show(out, [problem('The share to risk must be a percentage above 0 and no more than 100, with at most two decimal places, such as 1.')]);
      if (!(entry > 0) || !placesOk(entryIn.value, 5)) return show(out, [problem('The entry price must be above 0, with at most five decimal places, such as 250.')]);
      if (!(stop > 0) || !placesOk(stopIn.value, 5)) return show(out, [problem('The stop price must be above 0, with at most five decimal places, such as 240.')]);
      if (!(v > 0) || !placesOk(vIn.value, 4)) return show(out, [problem('The value of a one-point move must be pounds above 0, with at most four decimal places, such as 1.')]);
      var s = R.sizeByStop(acc, share / 100, entry, stop, v);
      if (!s) return show(out, [problem('The stop must be a different price from the entry: below it for a buy, above it for a sell.')]);
      if (s.units > 1e12) return show(out, [problem('That comes to more than a million million units: check the stop and the value of a one-point move.')]);
      // The exact units to four places, fewer for a very large number, so binary error never reaches the last place shown.
      var uDp = Math.min(4, Math.max(0, 11 - Math.floor(Math.log(s.units) / Math.LN10)));
      var dDp = Math.max(dpOf(entryIn.value), dpOf(stopIn.value)), accT = '£' + asTypedText(accIn.value), shareT = asTypedText(shareIn.value) + '%', vT = '£' + asTypedText(vIn.value);
      var distT = fixed(s.distance, dDp), hi = s.side === 'long' ? entryIn.value : stopIn.value, lo = s.side === 'long' ? stopIn.value : entryIn.value;
      var entryT = asTypedText(entryIn.value);
      function units(r, dp) { return fixed(r.units, dp); }
      var lines = [
        'Amount at risk: ' + shareT + ' × ' + accT + ' = ' + money(s.amount),
        'Distance to the stop:',
        '  ' + asTypedText(hi) + ' − ' + asTypedText(lo) + ' = ' + distT,
        'Units:',
        '  ' + shareT + ' × ' + accT + ' ÷ (' + distT + ' × ' + vT + ')',
        '= ' + fixed(s.units, uDp),
        'Whole units, rounded down: ' + grouped(s.whole.units),
        'Loss at the stop:',
        '  ' + grouped(s.whole.units) + ' × ' + distT + ' × ' + vT + ' = ' + money(s.whole.loss),
        'Value at entry:',
        '  ' + grouped(s.whole.units) + ' × ' + vT + ' × ' + entryT + ' = ' + money(s.whole.value),
        'To two decimals, rounded down: ' + units(s.twoPlaces, 2),
        'Loss at the stop:',
        '  ' + units(s.twoPlaces, 2) + ' × ' + distT + ' × ' + vT + ' = ' + money(s.twoPlaces.loss),
        'Value at entry:',
        '  ' + units(s.twoPlaces, 2) + ' × ' + vT + ' × ' + entryT + ' = ' + money(s.twoPlaces.value)
      ];
      var side = s.side === 'long' ? 'A buy at ' + entryT + ' with the stop at ' + asTypedText(stopIn.value) + ', below it' : 'A sell at ' + entryT + ' with the stop at ' + asTypedText(stopIn.value) + ', above it';
      var text = side + ', is ' + distT + ' points from its stop. Risking ' + shareT + ' of ' + accT + ', ' + money(s.amount) + ', sets the size at ' + fixed(s.units, uDp) + ' units. ' +
        (s.whole.units > 0 ? 'Rounded down to whole units, ' + grouped(s.whole.units) + ' lose ' + money(s.whole.loss) + ' at the stop, ' + N.percent(s.whole.loss / acc, 2) + ' of the account, in a position worth ' + money(s.whole.value) + ' at entry. ' : 'The amount at risk does not cover one whole unit at this stop: a whole-unit trade would risk more than the amount chosen. ') +
        'Where fractions of a unit can be bought, ' + units(s.twoPlaces, 2) + ' units lose ' + money(s.twoPlaces.loss) + ' at the stop. These losses hold only if the trade closes at the stop; a gap past it loses more.';
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (ev) { ev.preventDefault(); run(); });
    run();
  }

  T.register('tradecost', tradeCostTool);
  T.register('rr', rrTool);
  T.register('possize', sizingTool);
  T.register('tradeedge', edgeTool);
  T.register('survivors', survivorTool);
  T.register('drawdown', drawdownTool);
  T.register('stopsize', stopSizeTool);
})();
