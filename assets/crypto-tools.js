/* MathsWins crypto tools: the calculators at the end of the Crypto Trading
 * Maths modules.
 *
 * Each tool registers itself with the course-neutral runner,
 * /assets/lesson-tools.js (window.mwLessonTools), which draws it in its
 * lesson's <section class="tool"> and gives it the shared building blocks
 * (window.mwLessonTools.parts). All the arithmetic is /assets/crypto-engine.js
 * (window.mwCrypto), which scripts/test-crypto-engine.js checks; every figure
 * is rounded by the one rule in /assets/tool-numbers.js (window.mwNumbers).
 * This file only reads the inputs and shows the working. Everything the
 * learner types is shown with textContent, never as HTML. Nothing is stored or
 * sent.
 *
 * Tools: chaincost (Crypto Module 1), cryptovol (Module 2), liqprice (Module 3).
 */
(function () {
  'use strict';
  var K = window.mwCrypto, N = window.mwNumbers, T = window.mwLessonTools;
  if (!K || !T) return;
  var parts = T.parts;
  var el = parts.el, field = parts.field, button = parts.button, mathsBox = parts.mathsBox,
    plain = parts.plain, problem = parts.problem, show = parts.show, fixed = parts.fixed,
    grouped = parts.grouped, select = parts.select, number = parts.number;

  function money(x, dp) { return '£' + fixed(x, dp == null ? 2 : dp); }
  function dollars(x, dp) { return '$' + fixed(x, dp == null ? 2 : dp); }
  function placesOk(text, places) { var m = /\.(\d+)\s*$/.exec(String(text).replace(/,/g, '')); return !m || m[1].length <= places; }
  function pct(x, dp) { return fixed(x * 100, dp == null ? 2 : dp) + '%'; }
  function typed(x) { return fixed(x, x === Math.round(x) ? 0 : (Math.round(x * 10) === x * 10 ? 1 : 2)); }
  // A figure shown with enough places that `check(shown)` holds (tool-numbers.js).
  function enough(value, least, check) { return N.shownSoThat(value, least, check); }
  function placesOf(text) { return (String(text).split('.')[1] || '').length; }
  // A price shown so that the fall worked from it, and the price it is compared with, gives the fall shown.
  function priceFor(liq, price, fall, side) {
    return placesOf(enough(liq, 2, function (shown) {
      var f = side === 'short' ? shown / price - 1 : 1 - shown / price;
      return N.decimals(f * 100, 2) === N.decimals(fall * 100, 2);
    }));
  }

  // --- Crypto Module 1: fees, pegs and loans ------------------------------------------------
  function chainCostTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Part one: a trade of a given size that pays the same fixed fee to buy and to sell, as a transaction fee on a blockchain does. Part two: a loan against coins held as collateral, which is liquidated (the coins are sold to repay it) if they fall below the threshold, a multiple of the loan. All figures in dollars, as stablecoins and on-chain fees usually are.'));
    var sizeIn = field(form, 'Trade size ($)', '200');
    var feeIn = field(form, 'Fee each way ($)', '5');
    var unitsIn = field(form, 'Coins held as collateral', '1');
    var priceIn = field(form, 'Price of a coin ($)', '3,000');
    var debtIn = field(form, 'Loan ($)', '1,500');
    var threshIn = field(form, 'Liquidation threshold (%)', '150');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var size = number(sizeIn.value, 100000000), fee = number(feeIn.value, 100000000), units = number(unitsIn.value, 1000000), price = number(priceIn.value, 100000000), debt = number(debtIn.value, 100000000), th = number(threshIn.value, 1000);
      if (!(size > 0) || !placesOk(sizeIn.value, 2)) return show(out, [problem('The trade size must be dollars above 0, with at most two decimal places, such as 200.')]);
      if (!(fee >= 0) || !placesOk(feeIn.value, 2)) return show(out, [problem('The fee must be dollars from 0, with at most two decimal places, such as 5.')]);
      if (!(fee < size)) return show(out, [problem('The fee must be smaller than the trade, or nothing is left to buy with.')]);
      if (!(units > 0) || !placesOk(unitsIn.value, 4)) return show(out, [problem('The coins must be a number above 0, with at most four decimal places, such as 1 or 0.5.')]);
      if (!(price > 0) || !placesOk(priceIn.value, 2)) return show(out, [problem('The price must be dollars above 0, with at most two decimal places, such as 3,000.')]);
      if (!(debt > 0) || !placesOk(debtIn.value, 2)) return show(out, [problem('The loan must be dollars above 0, with at most two decimal places, such as 1,500.')]);
      if (!(th >= 100 && th === Math.round(th))) return show(out, [problem('The threshold must be a whole percentage from 100 to 1,000, such as 150.')]);
      var L = K.loan(units, price, debt, th / 100), rise = K.breakEvenRise(size, fee), u = typed(units);
      var liqText = dollars(L.liquidation, priceFor(L.liquidation, price, L.fall, 'long'));
      var lines = [
        'Fee each way: ' + dollars(fee) + ' ÷ ' + dollars(size) + ' = ' + pct(K.feeShare(size, fee)),
        'Both ways: 2 × ' + dollars(fee) + ' ÷ ' + dollars(size) + ' = ' + pct(2 * K.feeShare(size, fee)),
        'Rise to break even:',
        '  (' + dollars(size) + ' + ' + dollars(fee) + ') ÷ (' + dollars(size) + ' − ' + dollars(fee) + ') − 1',
        '= ' + pct(rise),
        'Collateral ratio: ' + u + ' × ' + dollars(price) + ' ÷ ' + dollars(debt) + ' = ' + pct(L.ratio, 1),
        'Liquidation price: ' + dollars(debt) + ' × ' + th + '% ÷ ' + u + ' = ' + liqText,
        L.fall > 0 ? 'Fall to it: 1 − ' + liqText + ' ÷ ' + dollars(price) + ' = ' + pct(L.fall) : 'Already at or below the liquidation price'
      ];
      var text = 'A fee of ' + dollars(fee) + ' each way is ' + pct(2 * K.feeShare(size, fee)) + ' of a ' + dollars(size) + ' trade there and back, and the price must rise ' + pct(rise) + ' just to get the ' + dollars(size) + ' back. ' + (L.fall > 0 ? 'The loan is liquidated if the coin falls to ' + liqText + ', a fall of ' + pct(L.fall) + '.' : 'The collateral is already below the threshold: the loan would be liquidated now.');
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (ev) { ev.preventDefault(); run(); });
    run();
  }

  // --- Crypto Module 2: volatility --------------------------------------------------------------
  function cryptoVolTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Type a daily standard deviation of returns, the days a year the market trades (365 for crypto, about 252 for shares), a number of standard deviations, and a daily move and leverage for the drag example. It scales the swing to a year, gives how often a normal curve would put a day beyond that many standard deviations, and shows what a rise and an equal fall in turn do, with and without leverage.'));
    var sdIn = field(form, 'Daily standard deviation (%)', '3.5');
    var daysIn = field(form, 'Trading days a year', '365');
    var kIn = field(form, 'Standard deviations', '3');
    var moveIn = field(form, 'Daily move up then down (%)', '10');
    var levIn = field(form, 'Leverage (times)', '3');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var s = number(sdIn.value, 100), days = number(daysIn.value, 366), k = number(kIn.value, 10), mv = number(moveIn.value, 99), lev = number(levIn.value, 100);
      if (!(s > 0) || !placesOk(sdIn.value, 2)) return show(out, [problem('The daily standard deviation must be a percentage above 0, with at most two decimal places, such as 3.5.')]);
      if (!(days >= 1 && days === Math.round(days))) return show(out, [problem('The trading days must be a whole number from 1 to 366, such as 365.')]);
      if (!(k > 0) || !placesOk(kIn.value, 1)) return show(out, [problem('The standard deviations must be above 0 and no more than 10, with at most one decimal place, such as 3.')]);
      if (!(mv > 0) || !placesOk(moveIn.value, 1)) return show(out, [problem('The daily move must be a percentage above 0 and below 100, with at most one decimal place, such as 10.')]);
      if (!(lev >= 1 && lev === Math.round(lev))) return show(out, [problem('The leverage must be a whole number from 1 to 100, such as 3.')]);
      if (!(lev * mv < 100)) return show(out, [problem('At that leverage the fall takes everything: leverage × move must be below 100%.')]);
      var S = s / 100, year = K.scaleVol(S, days), root = Math.sqrt(days);
      var rootShown = enough(root, 3, function (r) { return Number(N.decimals(s * r, 2)) === Number(N.decimals(year * 100, 2)); });
      var b = K.beyond(k), perYear = K.daysBeyond(k, days);
      var bShown = enough(b * 100, 3, function (v) { return Number(N.decimals(days * v / 100, 2)) === Number(N.decimals(perYear, 2)); });
      var up = 100 + mv, down = 100 - mv, upL = 100 + lev * mv, downL = 100 - lev * mv;
      var lines = [
        'A year: ' + typed(s) + '% × ' + rootShown + ' = ' + pct(year),
        '  (' + rootShown + ' is the square root of ' + days + ')',
        'Beyond ' + typed(k) + ' sd on a day: ' + bShown + '%',
        'Such days a year: ' + days + ' × ' + bShown + '% = ' + fixed(perYear, 2),
        'Up then down: ' + typed(up) + '% × ' + typed(down) + '% = ' + fixed(up * down / 100, 2) + '%',
        'At ' + lev + '×: ' + typed(upL) + '% × ' + typed(downL) + '% = ' + fixed(upL * downL / 100, 2) + '%',
        'Fifteen such pairs at ' + lev + '×: ' + pct(K.pairsFactor(mv / 100, lev, 15))
      ];
      var text = 'A daily swing of ' + typed(s) + '% scales to ' + pct(year) + ' over ' + days + ' trading days. If days followed a normal curve, a move beyond ' + typed(k) + ' standard deviations would come ' + fixed(perYear, 2) + ' times a year; real market returns can have more extreme days than that curve, which is why it is a model, not a forecast. A rise of ' + typed(mv) + '% then a fall of ' + typed(mv) + '% leaves ' + fixed(up * down / 100, 2) + '% of the start; at ' + lev + '× leverage, rebalanced each day, ' + fixed(upL * downL / 100, 2) + '%.';
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (ev) { ev.preventDefault(); run(); });
    run();
  }

  // --- Crypto Module 3: liquidation -------------------------------------------------------------
  function liqPriceTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'A leveraged position on a venue that liquidates it when the account falls to the maintenance margin, leaving fees and funding aside. In the UK the FCA has banned the sale of crypto-derivatives to retail consumers since 6 January 2021; this works out what the arithmetic does where they are sold. The chance of touching the price assumes a random walk with no drift and the daily standard deviation given: a model, not a forecast.'));
    var entryIn = field(form, 'Entry price (£)', '60,000');
    var levIn = field(form, 'Leverage (times)', '10');
    var mmIn = field(form, 'Maintenance margin (%)', '0.5');
    var sideIn = select(form, 'Side', [['long', 'Long (gains if the price rises)'], ['short', 'Short (gains if the price falls)']], 'long');
    var sdIn = field(form, 'Daily standard deviation (%)', '3.5');
    var daysIn = field(form, 'Days held', '7');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var entry = number(entryIn.value, 100000000), lev = number(levIn.value, 200), mm = number(mmIn.value, 50), s = number(sdIn.value, 100), days = number(daysIn.value, 3650);
      if (!(entry > 0) || !placesOk(entryIn.value, 2)) return show(out, [problem('The entry price must be pounds above 0, with at most two decimal places, such as 60,000.')]);
      if (!(lev >= 2 && lev === Math.round(lev))) return show(out, [problem('The leverage must be a whole number from 2 to 200, such as 10.')]);
      if (!(mm >= 0) || !placesOk(mmIn.value, 2) || mm / 100 >= 1 / lev) return show(out, [problem('The maintenance margin must be a percentage from 0, with at most two decimal places, and below 1 ÷ leverage (' + pct(1 / lev) + ' here), such as 0.5.')]);
      if (!(s > 0) || !placesOk(sdIn.value, 2)) return show(out, [problem('The daily standard deviation must be a percentage above 0, with at most two decimal places, such as 3.5.')]);
      if (!(days >= 1 && days === Math.round(days))) return show(out, [problem('The days must be a whole number from 1 to 3,650, such as 7.')]);
      var side = sideIn.value, lp = K.liquidationPrice(entry, lev, mm / 100, side);
      var gap = side === 'short' ? K.shortGap(entry, lp) : K.longGap(entry, lp), dist = side === 'short' ? lp / entry - 1 : 1 - lp / entry;
      var c1 = K.touchChance(gap, s / 100, 1), cd = K.touchChance(gap, s / 100, days);
      var lpText = money(lp, priceFor(lp, entry, dist, side));
      var lines = [
        side === 'short' ? 'Short liquidation:' : 'Long liquidation:',
        '  ' + money(entry) + ' × (1 ' + (side === 'short' ? '+' : '−') + ' 1 ÷ ' + lev + ' ' + (side === 'short' ? '−' : '+') + ' ' + typed(mm) + '%)',
        '= ' + lpText,
        side === 'short' ? 'Rise to it: ' + lpText + ' ÷ ' + money(entry) + ' − 1 = ' + pct(dist) : 'Fall to it: 1 − ' + lpText + ' ÷ ' + money(entry) + ' = ' + pct(dist),
        'Touched within a day (model): ' + pct(c1),
        'Touched within ' + grouped(days) + (days === 1 ? ' day' : ' days') + ' (model): ' + pct(cd)
      ];
      var text = 'At ' + lev + '× the position is liquidated after a ' + (side === 'short' ? 'rise' : 'fall') + ' of ' + pct(dist) + ', at ' + lpText + '. With daily swings of ' + typed(s) + '%, a random walk with no drift touches that price within a day ' + pct(c1) + ' of the time and within ' + grouped(days) + (days === 1 ? ' day ' : ' days ') + pct(cd) + ' of the time. Prices that jump or trend do differently; the model shows how fast the chance builds.';
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (ev) { ev.preventDefault(); run(); });
    run();
  }

  T.register('chaincost', chainCostTool);
  T.register('cryptovol', cryptoVolTool);
  T.register('liqprice', liqPriceTool);
})();
