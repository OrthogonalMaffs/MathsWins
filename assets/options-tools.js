/* MathsWins options tools: the calculators at the end of the Options Maths
 * modules.
 *
 * Each tool registers itself with the course-neutral runner,
 * /assets/lesson-tools.js (window.mwLessonTools), which draws it in its
 * lesson's <section class="tool"> and gives it the shared building blocks
 * (window.mwLessonTools.parts). All the arithmetic is /assets/options-engine.js
 * (window.mwOptions), which scripts/test-options-engine.js checks; every figure
 * is rounded by the one rule in /assets/tool-numbers.js (window.mwNumbers).
 * This file only reads the inputs and shows the working. Everything the
 * learner types is shown with textContent, never as HTML. Nothing is stored or
 * sent.
 *
 * Tools: optpayoff (Options Module 1), optrange (Module 2), optbinom (Module 3).
 */
(function () {
  'use strict';
  var O = window.mwOptions, N = window.mwNumbers, T = window.mwLessonTools;
  if (!O || !T) return;
  var parts = T.parts;
  var el = parts.el, field = parts.field, button = parts.button, mathsBox = parts.mathsBox,
    plain = parts.plain, problem = parts.problem, show = parts.show, fixed = parts.fixed,
    number = parts.number, select = parts.select;

  // Pounds to `dp` places (two unless said), with a minus sign when below nought.
  function money(x, dp) { dp = dp == null ? 2 : dp; return (Number(N.decimals(x, dp)) < 0 ? '−' : '') + '£' + fixed(Math.abs(x), dp); }
  // At most `places` decimal places in what was typed.
  function placesOk(text, places) { var m = /\.(\d+)\s*$/.exec(String(text).replace(/,/g, '')); return !m || m[1].length <= places; }
  // Does a sum worked from shown figures, x, round to `target` shown to `dp`
  // places? Strictly inside half a unit, so a sum landing on a half still does.
  function roundsTo(x, target, dp) { return Math.abs(x - Number(N.decimals(target, dp))) < 0.5 * Math.pow(10, -dp) - 1e-9; }
  // A figure as typed: whole, or with the places it was typed with.
  function typed(x, text) { var m = /\.(\d+)\s*$/.exec(String(text).replace(/,/g, '')); return fixed(x, m ? m[1].length : 0); }

  // --- Options Module 1: payoff and profit at expiry ---------------------------------------------
  function payoffTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'A European option on one share, held to expiry. Choose a call or a put, and whether you buy it or sell it; then type the strike, the premium and the share price at expiry. It works out what the option pays, the profit, the share price at which the buyer breaks even, and the most the position can make and lose. Costs and interest are left out.'));
    var typeIn = select(form, 'Option', [['call', 'Call: the right to buy'], ['put', 'Put: the right to sell']], 'call');
    var sideIn = select(form, 'You', [['buy', 'Buy it'], ['sell', 'Sell it']], 'buy');
    var strikeIn = field(form, 'Strike (£)', '100');
    var premIn = field(form, 'Premium (£)', '4');
    var priceIn = field(form, 'Share price at expiry (£)', '115');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var type = typeIn.value === 'put' ? 'put' : 'call', side = sideIn.value === 'sell' ? 'sell' : 'buy';
      var K = number(strikeIn.value, 1000000), prem = number(premIn.value, 1000000), S = number(priceIn.value, 10000000);
      if (!(K > 0) || !placesOk(strikeIn.value, 2)) return show(out, [problem('The strike must be an amount of pounds above 0 and no more than 1,000,000, with at most two decimal places, such as 100.')]);
      if (!(prem >= 0) || !placesOk(premIn.value, 2)) return show(out, [problem('The premium must be an amount of pounds from 0 to 1,000,000, with at most two decimal places, such as 4.')]);
      if (!(S >= 0) || !placesOk(priceIn.value, 2)) return show(out, [problem('The share price at expiry must be an amount of pounds from 0 to 10,000,000, with at most two decimal places, such as 115.')]);
      if (type === 'put' && prem >= K) return show(out, [problem('A put can never pay more than its strike, so its premium must be below the strike.')]);
      var pay = O.payoff(type, S, K), prof = O.profit(type, side, S, K, prem), be = O.breakEven(type, K, prem);
      var name = type === 'call' ? 'call' : 'put', paying = type === 'call' ? S > K : S < K;
      var lines = [paying
        ? 'Payoff: ' + (type === 'call' ? money(S) + ' − ' + money(K) : money(K) + ' − ' + money(S)) + ' = ' + money(pay)
        : 'Payoff: nothing; not exercised'];
      lines.push(side === 'buy' ? 'Profit: ' + money(pay) + ' − ' + money(prem) + ' = ' + money(prof) : 'Profit: ' + money(prem) + ' − ' + money(pay) + ' = ' + money(prof));
      lines.push('Break-even: ' + money(K) + (type === 'call' ? ' + ' : ' − ') + money(prem) + ' = ' + money(be));
      var most = type === 'call' ? 'no limit' : money(K) + ' − ' + money(prem) + ' = ' + money(K - prem);
      if (side === 'buy') lines.push('Most it can lose: ' + money(prem), 'Most it can make: ' + most);
      else lines.push('Most it can make: ' + money(prem), 'Most it can lose: ' + most);
      var text = 'At ' + money(S) + ' the ' + name + ' ' + (paying ? 'is exercised and pays ' + money(pay) : 'is not exercised and pays nothing') + '. ' +
        (side === 'buy' ? 'The buyer paid ' + money(prem) + ', so ' : 'The seller took ' + money(prem) + ', so ') +
        (prof > 0 ? 'makes ' + money(prof) : prof < 0 ? 'loses ' + money(-prof) : 'breaks even') + '. ' +
        'The buyer breaks even with the share at ' + money(be) + '. ' +
        (side === 'buy'
          ? 'A buyer can lose at most the premium; ' + (type === 'call' ? 'a call\'s gain has no limit, because a share price has none.' : 'a put gains most, ' + money(K - prem) + ', if the share falls to nothing.')
          : 'A seller can make at most the premium; ' + (type === 'call' ? 'a call seller\'s loss has no limit, because a share price has none.' : 'a put seller loses most, ' + money(K - prem) + ', if the share falls to nothing.'));
      show(out, [mathsBox(lines), plain(text)]);
    }
    typeIn.addEventListener('change', run); sideIn.addEventListener('change', run);
    form.addEventListener('submit', function (ev) { ev.preventDefault(); run(); });
    run();
  }

  // --- Options Module 2: how far a price spreads ------------------------------------------------------
  function rangeTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Suppose the log of the share price at the end spreads like a normal curve with no drift, with the volatility you type as the standard deviation over a year. Type the share price, the volatility, the months ahead and a number of standard deviations. It works out the range of prices that many standard deviations either side of today\'s price, and the share of outcomes inside it on that supposition.'));
    var priceIn = field(form, 'Share price (£)', '100');
    var volIn = field(form, 'Volatility (% a year)', '30');
    var monthsIn = field(form, 'Months ahead', '12');
    var kIn = field(form, 'Standard deviations', '1');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var S = number(priceIn.value, 1000000), vol = number(volIn.value, 200), m = number(monthsIn.value, 120), k = number(kIn.value, 4);
      if (!(S > 0) || !placesOk(priceIn.value, 2)) return show(out, [problem('The share price must be an amount of pounds above 0 and no more than 1,000,000, with at most two decimal places, such as 100.')]);
      if (!(vol >= 1) || !placesOk(volIn.value, 1)) return show(out, [problem('The volatility must be a percentage from 1 to 200, with at most one decimal place, such as 30.')]);
      if (!(m >= 1 && m === Math.round(m))) return show(out, [problem('The months ahead must be a whole number from 1 to 120, such as 12.')]);
      if (!(k >= 1 && k === Math.round(k))) return show(out, [problem('The standard deviations must be a whole number from 1 to 4, such as 1 or 2.')]);
      var years = m / 12, sigma = vol / 100, spread = O.spread(sigma, years), dist = k * spread, r = O.range(S, sigma, years, k);
      var factor = Math.exp(dist), inside = 2 * O.normCdf(k) - 1;
      // Each figure used in a line of working is shown with enough places that the working gives the answer shown.
      var yearsShown = N.decimals(years, 4);
      var root = Math.sqrt(years);
      var rootShown = N.shownSoThat(root, 4, function (x) { return roundsTo(sigma * x, spread, 4) && roundsTo(k * sigma * x, dist, 4); });
      var distShown = N.decimals(dist, 4);
      // Strictly inside half a penny, so a sum that lands on a half still rounds to the figure shown.
      var factorShown = N.shownSoThat(factor, 4, function (f) { return roundsTo(S * f, r.high, 2) && roundsTo(S / f, r.low, 2); });
      var lines = [
        'Years: ' + m + ' ÷ 12 = ' + yearsShown,
        'Square root of the years:',
        '  ' + rootShown,
        'Spread: ' + typed(vol, volIn.value) + '% × ' + rootShown + ' = ' + fixed(spread * 100, 2) + '%',
        'Distance on the log scale:',
        '  ' + k + ' × ' + typed(vol, volIn.value) + '% × ' + rootShown,
        '= ' + distShown,
        'Factor: e to the power ' + distShown,
        '= ' + factorShown,
        'High: ' + money(S) + ' × ' + factorShown + ' = ' + money(r.high),
        'Low: ' + money(S) + ' ÷ ' + factorShown + ' = ' + money(r.low),
        'Share inside: ' + fixed(inside * 100, 2) + '%'
      ];
      var text = 'Over ' + m + (m === 1 ? ' month' : ' months') + ' a volatility of ' + typed(vol, volIn.value) + '% a year spreads the log of the price by ' + fixed(spread * 100, 2) + '%. ' + k + (k === 1 ? ' standard deviation' : ' standard deviations') + ' either side of ' + money(S) + ' run from ' + money(r.low) + ' to ' + money(r.high) + ': the range is lopsided, because rises and falls compound, and on this supposition ' + fixed(inside * 100, 2) + '% of outcomes land inside it. Real share prices have more large moves than a normal curve allows, so the true share outside can be larger.';
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (ev) { ev.preventDefault(); run(); });
    run();
  }

  // --- Options Module 3: the binomial model -----------------------------------------------------------
  function binomialTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'A European option in a binomial model: at each step the share either rises or falls by the percentages you type, and money in the bank grows by the interest over a step. Type the share price, the strike, the moves, the interest a step and the number of steps. With one step it shows the hedge that copies the option and the risk-neutral average; with more it works back through every step. No dividends or costs.'));
    var typeIn = select(form, 'Option', [['call', 'Call'], ['put', 'Put']], 'call');
    var priceIn = field(form, 'Share price (£, whole)', '100');
    var strikeIn = field(form, 'Strike (£)', '100');
    var upIn = field(form, 'Up move a step (%)', '20');
    var downIn = field(form, 'Down move a step (%)', '20');
    var rateIn = field(form, 'Interest a step (%)', '0.5');
    var stepsIn = field(form, 'Steps', '1');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var type = typeIn.value === 'put' ? 'put' : 'call';
      var S = number(priceIn.value, 1000000), K = number(strikeIn.value, 10000000), up = number(upIn.value, 100), down = number(downIn.value, 99),
        rate = number(rateIn.value, 50), n = number(stepsIn.value, O.MOST_STEPS);
      if (!(S >= 1 && S === Math.round(S))) return show(out, [problem('The share price must be a whole number of pounds from 1 to 1,000,000, such as 100.')]);
      if (!(K > 0) || !placesOk(strikeIn.value, 2)) return show(out, [problem('The strike must be an amount of pounds above 0, with at most two decimal places, such as 100.')]);
      if (!(up >= 1 && up === Math.round(up))) return show(out, [problem('The up move must be a whole percentage from 1 to 100, such as 20.')]);
      if (!(down >= 1 && down === Math.round(down))) return show(out, [problem('The down move must be a whole percentage from 1 to 99, such as 20.')]);
      if (!(rate >= 0) || !placesOk(rateIn.value, 2)) return show(out, [problem('The interest a step must be a percentage from 0 to 50, with at most two decimal places, such as 0.5.')]);
      if (!(n >= 1 && n === Math.round(n))) return show(out, [problem('The steps must be a whole number from 1 to ' + O.MOST_STEPS + ', such as 1 or 2.')]);
      var u = 1 + up / 100, d = 1 - down / 100, g = 1 + rate / 100;
      if (!O.movesOk(u, d, g)) return show(out, [problem('The interest a step must be less than the up move: otherwise the bank always beats the share, or the share always beats the bank, and no price is fair.')]);
      var uShown = fixed(u, 2), dShown = fixed(d, 2), gShown = fixed(g, 4);
      var t = O.tree(type, S, K, u, d, g, n), q = t.q;
      var name = type === 'call' ? 'call' : 'put';
      var lines = [
        'Up: ' + money(S, 0) + ' × ' + uShown + ' = ' + money(S * u),
        'Down: ' + money(S, 0) + ' × ' + dShown + ' = ' + money(S * d),
        'Growth: 1 + ' + typed(rate, rateIn.value) + '% = ' + gShown
      ];
      var qShown;
      if (n === 1) {
        var o = O.oneStep(type, S, K, u, d, g);
        // Money to the places at which the hedge's cost adds up as shown.
        var dp = N.placesForSums([{ of: [o.delta * S, o.borrow], op: '-', is: o.price }], 2);
        var deltaShown = N.shownSoThat(o.delta, 4, function (x) {
          return roundsTo(x * S, o.delta * S, dp) && roundsTo((x * S * d - o.down) / g, o.borrow, dp);
        });
        qShown = N.shownSoThat(q, 4, function (x) {
          return roundsTo((x * o.up + (1 - x) * o.down) / g, o.price, dp);
        });
        var qPlaces = qShown.split('.')[1].length, rest = N.decimals(1 - Number(qShown), qPlaces);
        lines.push(
          'Pays: up ' + money(o.up) + ', down ' + money(o.down),
          'Shares to hold:',
          '  (' + money(o.up) + ' − ' + money(o.down) + ') ÷ (' + money(S * u) + ' − ' + money(S * d) + ')',
          '= ' + deltaShown,
          'Shares cost: ' + deltaShown + ' × ' + money(S, 0) + ' = ' + money(o.delta * S, dp),
          'Borrow:',
          '  (' + deltaShown + ' × ' + money(S * d) + ' − ' + money(o.down) + ') ÷ ' + gShown,
          '= ' + money(o.borrow, dp),
          'Price: ' + money(o.delta * S, dp) + (o.borrow >= 0 ? ' − ' + money(o.borrow, dp) : ' + ' + money(-o.borrow, dp)) + ' = ' + money(o.price, dp),
          'q: (' + gShown + ' − ' + dShown + ') ÷ (' + uShown + ' − ' + dShown + ')',
          '= ' + qShown,
          'Average, discounted:',
          '  (' + qShown + ' × ' + money(o.up) + ' + ' + rest + ' × ' + money(o.down) + ') ÷ ' + gShown,
          '= ' + money(o.price, dp)
        );
        var hedge = o.delta >= 0 ? 'holding ' + deltaShown + ' of a share and borrowing ' + money(o.borrow, dp) : 'selling ' + fixed(-o.delta, deltaShown.split('.')[1].length) + ' of a share short and lending ' + money(-o.borrow, dp);
        var text = 'The ' + name + ' pays ' + money(o.up) + ' if the share rises to ' + money(S * u) + ' and ' + money(o.down) + ' if it falls to ' + money(S * d) + '. ' +
          'It is copied exactly by ' + hedge + ', which costs ' + money(o.price, dp) + ' today, so that is its price. ' +
          'The same price comes from the risk-neutral chance of a rise, ' + qShown + ', which makes the share grow on average only as fast as money in the bank. The real chance of a rise is not needed.';
        return show(out, [mathsBox(lines), plain(text)]);
      }
      qShown = N.decimals(q, 4);
      lines.push(
        'q: (' + gShown + ' − ' + dShown + ') ÷ (' + uShown + ' − ' + dShown + ')',
        '= ' + qShown,
        'Price after ' + n + ' steps back: ' + money(t.price)
      );
      var text2 = 'At expiry, after ' + n + ' steps, the share can end at ' + (n + 1) + ' prices. Working back a step at a time, each value is the risk-neutral average of the two after it, at q = ' + qShown + ', divided by the growth of ' + gShown + '. That gives the ' + name + ' a price of ' + money(t.price) + ' today.';
      show(out, [mathsBox(lines), plain(text2)]);
    }
    typeIn.addEventListener('change', run);
    form.addEventListener('submit', function (ev) { ev.preventDefault(); run(); });
    run();
  }

  T.register('optpayoff', payoffTool);
  T.register('optrange', rangeTool);
  T.register('optbinom', binomialTool);
})();
