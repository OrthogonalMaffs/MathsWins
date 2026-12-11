/* MathsWins sports betting tools: the calculators at the end of Sports Betting
 * modules.
 *
 * Each tool registers itself with the course-neutral runner,
 * /assets/lesson-tools.js (window.mwLessonTools), which draws it in its
 * lesson's <section class="tool"> and gives it the shared building blocks
 * (window.mwLessonTools.parts). All betting arithmetic is
 * /assets/betting-engine.js (window.mwBetting), which
 * scripts/test-betting-engine.js checks; every figure is rounded by the one
 * rule in /assets/tool-numbers.js (window.mwNumbers). This file only reads the
 * inputs and shows the working. Everything the learner types is shown with
 * textContent, never as HTML. Nothing is stored or sent.
 *
 * Tools: odds (Module 1), book (Module 2), fair (Module 3).
 */
(function () {
  'use strict';
  var B = window.mwBetting, N = window.mwNumbers, T = window.mwLessonTools;
  if (!B || !T) return;
  var parts = T.parts;
  var el = parts.el, field = parts.field, button = parts.button, mathsBox = parts.mathsBox,
    plain = parts.plain, problem = parts.problem, show = parts.show, fixed = parts.fixed,
    pounds = parts.pounds, amount = parts.amount, sumLines = parts.sumLines, pct = parts.pct;

  // --- Module 1: reading a price ----------------------------------------------
  function oddsTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Type a price as a fraction (11/4, or evens) or as a decimal (3.75). The profit and returns are for a bet that wins at this price.'));
    var priceIn = field(form, 'Price', '11/4');
    var stakeIn = field(form, 'Stake (£)', '10');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var p = B.price(priceIn.value), stake = amount(stakeIn.value, 1e6);
      if (p.error) return show(out, [problem(p.error)]);
      if (!(stake > 0)) return show(out, [problem('The stake must be an amount above £0 and no more than £1,000,000, with at most two decimal places, such as 10 or 2.50.')]);
      var lines, text, s = pounds(stake), d = p.decimal;
      var dec = fixed(d, 2), imp = fixed(B.implied(d) * 100, 1) + '%';
      var prof = pounds(B.profit(stake, d)), ret = pounds(B.returns(stake, d));
      if (p.kind === 'fractional') {
        var a = String(p.num), b = String(p.den);
        // Shown to three places when two would hide the rounding (10/11 is 1.909, shown 1.91).
        var exact = Math.abs(Number(N.decimals(d, 2)) - d) < 1e-9, dec3 = exact ? dec : fixed(d, 3);
        lines = ['Decimal:  ' + a + ' ÷ ' + b + ' + 1 = ' + dec3]
          .concat(sumLines('Implied:', b + ' ÷ (' + a + ' + ' + b + ')', imp))
          .concat(sumLines('Profit:', s + ' × ' + a + ' ÷ ' + b, prof))
          .concat(sumLines('Returns:', s + ' + ' + prof, ret));
        var named = /^\s*ev/i.test(priceIn.value) ? 'Evens (' + a + '/' + b + ')' : a + '/' + b;
        text = named + ' is ' + dec3 + ' in decimal odds' + (exact ? '' : ' (bookmakers show ' + dec + ')') +
          '. It breaks even if the bet wins ' + imp + ' of the time. A winning ' + s + ' bet makes ' + prof + ' profit, ' + ret + ' back in all.';
      } else {
        var f = B.simplestFraction(d), frac = f.num + '/' + f.den, less = fixed(d - 1, 2);
        lines = ['Fraction:  ' + dec + ' − 1 = ' + less]
          .concat(sumLines('Implied:', '1 ÷ ' + dec, imp))
          .concat(sumLines('Profit:', s + ' × ' + less, prof))
          .concat(sumLines('Returns:', s + ' × ' + dec, ret));
        text = dec + ' is ' + (f.exact ? frac + ' as a fractional price' :
          'nearest ' + frac + ' as a fractional price: ' + frac + ' is ' + fixed(f.decimal, 3) + ', which shows as ' + dec + ' to two places') +
          '. It breaks even if the bet wins ' + imp + ' of the time. A winning ' + s + ' bet makes ' + prof + ' profit, ' + ret + ' back in all.';
      }
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
    run();
  }

  // --- Shared by the market tools (Modules 2 and 3) ---------------------------
  // Every result's price, separated by commas (or spaces when there are no
  // commas): { prices: [price...] } or { error }.
  var MOST_RESULTS = 12;
  function readMarket(text) {
    var t = String(text).trim(), bits = (t.indexOf(',') >= 0 ? t.split(',') : t.split(/\s+/)).map(function (b) { return b.trim(); }).filter(Boolean);
    if (bits.length < 2) return { error: 'Type the price of every result in the market, at least two, separated by commas: for example 2.10, 3.40, 3.60.' };
    if (bits.length > MOST_RESULTS) return { error: 'This tool takes at most ' + MOST_RESULTS + ' results.' };
    var prices = [];
    for (var i = 0; i < bits.length; i++) {
      var p = B.price(bits[i]);
      if (p.error) return { error: 'Result ' + (i + 1) + ' ("' + bits[i] + '"): ' + p.error };
      prices.push(p);
    }
    return { prices: prices };
  }
  function shown(p) { return p.kind === 'fractional' ? p.num + '/' + p.den : fixed(p.decimal, 2); }
  // 1 ÷ a price, as working: the decimal price, or b ÷ (a + b) for a fraction.
  function impliedWorking(p) { return p.kind === 'fractional' ? p.den + ' ÷ (' + p.num + ' + ' + p.den + ')' : '1 ÷ ' + fixed(p.decimal, 2); }
  function pct2(x) { return fixed(x * 100, 2) + '%'; }
  // Working must give the result it shows (scripts/test-betting-tools.js checks
  // every line). A figure that is itself rounded is shown with as many decimal
  // places as it takes (two at least) for the working done from the figures as
  // shown to round to the result shown. `values` are the figures; `ok` is given
  // them as shown and says whether the working still gives the result.
  function enough(values, ok) {
    for (var p = 2; p < 12; p++) {
      var shownValues = values.map(function (v) { return Number(N.decimals(v, p)); });
      if (ok(shownValues)) return p;
    }
    return 12;
  }
  function pctAt(x, p) { return fixed(x * 100, p) + '%'; }
  // A stake that pays `pay` at price p, as working: pay ÷ a decimal price, or
  // pay × b ÷ (a + b) for a fraction, so a rounded decimal is never used as working.
  function stakeWorking(pay, p) { return p.kind === 'fractional' ? pounds(pay) + ' × ' + p.den + ' ÷ (' + p.num + ' + ' + p.den + ')' : pounds(pay) + ' ÷ ' + fixed(p.decimal, 2); }
  var BELOW_100 = 'These prices add up to less than 100%. One bookmaker\'s prices on one market almost never do; prices from different places, or a typing slip, can.';

  // --- Module 2: a market's book, overround and margin -------------------------
  function bookTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Type the price of every result in one market, separated by commas: fractional (11/4, evens) or decimal (3.75). The stakes are the ones that pay the same amount whichever result happens.'));
    var marketIn = field(form, 'Prices', '2.10, 3.40, 3.60');
    var payIn = field(form, 'Paid whichever result happens (£)', '100');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var m = readMarket(marketIn.value), pay = amount(payIn.value, 1e6);
      if (m.error) return show(out, [problem(m.error)]);
      if (!(pay > 0)) return show(out, [problem('The amount paid must be above £0 and no more than £1,000,000, with at most two decimal places, such as 100.')]);
      var decs = m.prices.map(function (p) { return p.decimal; });
      var bk = B.book(decs), sp = B.stakesToPay(pay, decs), staked = sp.staked, lines = [];
      m.prices.forEach(function (p, i) { lines = lines.concat(sumLines((i + 1) + ': ' + shown(p), impliedWorking(p), pct2(1 / p.decimal))); });
      lines.push('Book (added up): ' + pct2(bk));
      if (bk < 1) return show(out, [mathsBox(lines), plain(BELOW_100)]);
      var marginShown = pct2(B.margin(decs));
      var mp = enough([(bk - 1) * 100, bk * 100], function (v) { return N.decimals(v[0] / v[1] * 100, 2) === N.decimals(B.margin(decs) * 100, 2); });
      var sp2 = enough([bk * 100], function (v) { return N.decimals(pay * v[0] / 100, 2) === N.decimals(staked, 2); });
      lines = lines.concat(sumLines('Overround:', pct2(bk) + ' − 100%', pct2(bk - 1)))
        .concat(sumLines('Margin:', pctAt(bk - 1, mp) + ' ÷ ' + pctAt(bk, mp), marginShown))
        .concat(['']);
      m.prices.forEach(function (p, i) { lines = lines.concat(sumLines('Stake ' + (i + 1) + ':', stakeWorking(pay, p), pounds(sp.stakes[i]))); });
      lines = lines.concat(sumLines('Staked:', pounds(pay) + ' × ' + pctAt(bk, sp2), pounds(staked)))
        .concat(sumLines('Kept:', pounds(staked) + ' − ' + pounds(pay), pounds(staked - pay)));
      show(out, [mathsBox(lines), plain('The ' + m.prices.length + ' prices add up to ' + pct2(bk) + ', an overround of ' + pct2(bk - 1) + '. To be paid ' + pounds(pay) +
        ' whichever result happens you would stake ' + pounds(staked) + ' in all, and the bookmaker would keep ' + pounds(staked - pay) + ': a margin of ' + pct2(B.margin(decs)) + ' of the stakes.')]);
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
    run();
  }

  // --- Module 3: fair chances, two ways ----------------------------------------
  function fairTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Type the price of every result in one market, separated by commas. The tool takes the overround out two ways: in proportion to each price\'s implied probability, and as the same number of points from each. Neither is the true chance; where they differ shows how much the answer depends on how the bookmaker shared out its margin.'));
    var marketIn = field(form, 'Prices', '2.10, 3.40, 3.60');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var m = readMarket(marketIn.value);
      if (m.error) return show(out, [problem(m.error)]);
      var decs = m.prices.map(function (p) { return p.decimal; });
      var bk = B.book(decs);
      if (bk < 1) return show(out, [problem(BELOW_100 + ' With no overround there is nothing to take out.')]);
      var prop = B.fairProportional(decs), eq = B.fairEqual(decs), cut = (bk - 1) / decs.length;
      var cp = enough([(bk - 1) * 100], function (v) { return N.decimals(v[0] / decs.length, 2) === N.decimals(cut * 100, 2); });
      var lines = ['Book: ' + pct2(bk) + '  Overround: ' + pct2(bk - 1)].concat(sumLines('Taken from each:', pctAt(bk - 1, cp) + ' ÷ ' + decs.length, pct2(cut)), ['']);
      var broken = [];
      m.prices.forEach(function (p, i) {
        var imp = 1 / p.decimal;
        lines.push((i + 1) + ': ' + shown(p) + ', implied ' + pct2(imp));
        var pp = enough([imp * 100, bk * 100], function (v) { return N.decimals(v[0] / v[1] * 100, 2) === N.decimals(prop[i] * 100, 2); });
        lines = lines.concat(sumLines('  In proportion:', pctAt(imp, pp) + ' ÷ ' + pctAt(bk, pp), pct2(prop[i])));
        lines.push('    fair price ' + fixed(1 / prop[i], 2));
        if (eq[i] > 0) {
          var ep = enough([imp * 100, cut * 100], function (v) { return N.decimals(v[0] - v[1], 2) === N.decimals(eq[i] * 100, 2); });
          lines = lines.concat(sumLines('  Equal points:', pctAt(imp, ep) + ' − ' + pctAt(cut, ep), pct2(eq[i])));
          lines.push('    fair price ' + fixed(1 / eq[i], 2));
        } else {
          lines.push('  Equal points: below 0%');
          broken.push(i + 1);
        }
      });
      var longest = 0;
      decs.forEach(function (d, i) { if (d > decs[longest]) longest = i; });
      var text = 'The two methods agree that the chances add up to 100%, and disagree about where the overround came from. In proportion takes it mostly from the short prices; equal points takes the same from each, which is a bigger share of a long price. For the longest price here (result ' + (longest + 1) + '), they give ' + pct2(prop[longest]) + ' and ' + (eq[longest] > 0 ? pct2(eq[longest]) : 'nothing') + '.';
      if (broken.length) text += ' Equal points takes more than the whole implied probability of result ' + broken.join(' and ') + ', so it can\'t be right for a price that long: that method breaks down on long prices.';
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
    run();
  }

  T.register('odds', oddsTool);
  T.register('book', bookTool);
  T.register('fair', fairTool);
})();
