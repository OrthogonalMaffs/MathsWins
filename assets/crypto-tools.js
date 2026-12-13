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
 * Tools: chaincost (Crypto Module 1), cryptovol (Module 2), liqprice (Module 3),
 * poolloss (Module 4), fundcost (Module 5), tokensupply (Module 6),
 * forcedsell (Module 7), cryptomix (Module 8), apycalc (Module 9), fattail (Module 10).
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

  // --- Crypto Module 4: liquidity pools ---------------------------------------------------------
  function poolLossTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'A deposit split half and half between a coin and a stablecoin worth £1, in a constant-product pool. The price ratio is the coin\'s price now ÷ its price at the deposit (2 if it has doubled, 0.5 if it has halved). The fee, daily volume and your share of the pool are suppositions: they are taken to stay the same over the days given, which real pools don\'t.'));
    var depIn = field(form, 'Deposit (£)', '10,000');
    var rIn = field(form, 'Price ratio', '2');
    var feeIn = field(form, 'Pool fee (%)', '0.3');
    var volIn = field(form, 'Volume a day (£)', '2,000,000');
    var shareIn = field(form, 'Your share of the pool (%)', '1');
    var daysIn = field(form, 'Days', '30');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var dep = number(depIn.value, 100000000), r = number(rIn.value, 1000), fee = number(feeIn.value, 10), vol = number(volIn.value, 1e12), share = number(shareIn.value, 100), days = number(daysIn.value, 3650);
      if (!(dep > 0) || !placesOk(depIn.value, 2)) return show(out, [problem('The deposit must be pounds above 0, with at most two decimal places, such as 10,000.')]);
      if (!(r > 0) || !placesOk(rIn.value, 4)) return show(out, [problem('The price ratio must be above 0 and no more than 1,000, with at most four decimal places, such as 2 or 0.5.')]);
      if (!(fee >= 0) || !placesOk(feeIn.value, 2)) return show(out, [problem('The pool fee must be a percentage from 0 to 10, with at most two decimal places, such as 0.3.')]);
      if (!(vol >= 0) || !placesOk(volIn.value, 2)) return show(out, [problem('The volume must be pounds from 0, with at most two decimal places, such as 2,000,000.')]);
      if (!(share > 0) || !placesOk(shareIn.value, 4)) return show(out, [problem('Your share must be a percentage above 0 and no more than 100, with at most four decimal places, such as 1.')]);
      if (!(days >= 1 && days === Math.round(days))) return show(out, [problem('The days must be a whole number from 1 to 3,650, such as 30.')]);
      var v = K.poolValue(dep, r), loss = v.hold - v.pool, il = -K.impermanentLoss(r);
      var daily = K.feeIncome(vol, fee / 100, share / 100, 1), fees = K.feeIncome(vol, fee / 100, share / 100, days), net = fees - loss;
      var cover = daily > 0 ? loss / daily : null;
      // Pounds shown with enough places that each difference worked from the figures shown gives the figure shown.
      var dp = N.placesForSums([{ of: [v.hold, v.pool], op: '-', is: loss }, { of: [fees, loss], op: '-', is: net }, { of: [loss, fees], op: '-', is: -net }], 2);
      var root = Math.sqrt(r), rootShown = enough(root, 4, function (x) { return N.decimals(dep * x, dp) === N.decimals(v.pool, dp); });
      var R = String(r), F = String(fee) + '%', S = String(share) + '%', D = grouped(days), dWord = days === 1 ? ' day' : ' days';
      var lines = [
        'Held: ' + money(dep) + ' ÷ 2 × (1 + ' + R + ')',
        '= ' + money(v.hold, dp),
        'Square root of ' + R + ': ' + rootShown,
        'In the pool: ' + money(dep) + ' × ' + rootShown,
        '= ' + money(v.pool, dp),
        loss > 0 ? 'Less than held: ' + money(v.hold, dp) + ' − ' + money(v.pool, dp) + ' = ' + money(loss, dp) : 'The same as held: the price is where it started',
        'Loss against holding: ' + pct(il),
        'Fees a day: ' + money(vol) + ' × ' + F + ' × ' + S,
        '= ' + money(daily, Math.max(dp, 2)),
        'Fees in ' + D + dWord + ': ' + money(vol) + ' × ' + F + ' × ' + S + ' × ' + D,
        '= ' + money(fees, dp),
        net >= 0 ? 'Fees less the loss: ' + money(fees, dp) + ' − ' + money(loss, dp) + ' = ' + money(net, dp)
          : 'Loss less the fees: ' + money(loss, dp) + ' − ' + money(fees, dp) + ' = ' + money(-net, dp),
        loss <= 0 ? 'No loss to cover' : cover === null ? 'No fees, so nothing covers the loss' : 'Days of fees to cover the loss: ' + fixed(cover, 1)
      ];
      var text = 'At a price ratio of ' + R + ', the deposit is worth ' + money(v.pool, dp) + ' in the pool against ' + money(v.hold, dp) + ' held: ' + pct(il) + ' less. ' +
        (cover === null ? 'With no fees coming in, nothing makes that up.' : 'At the supposed fee, volume and share it earns ' + money(daily, Math.max(dp, 2)) + ' a day' + (loss > 0 ? ', so ' + fixed(cover, 1) + ' days of fees cover the loss' : '') + '; over ' + D + dWord + ' it ends ' + money(Math.abs(net), dp) + (net >= 0 ? ' ahead of' : ' behind') + ' holding.') +
        ' Both holding and the pool lose if the coin\'s price falls; this compares only the two.';
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (ev) { ev.preventDefault(); run(); });
    run();
  }

  // --- Crypto Module 5: funding rates --------------------------------------------------------------
  function fundCostTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Funding on a perpetual future, a crypto-derivative: in the UK the FCA has banned their sale to retail consumers since 6 January 2021. The rate is taken to stay the same for every payment, which real rates don\'t; a positive rate is paid by longs to shorts. Part two is a cash-and-carry: the coin held and the same amount sold short on the future, receiving the funding.'));
    var posIn = field(form, 'Position (£)', '10,000');
    var levIn = field(form, 'Leverage (times)', '10');
    var rateIn = field(form, 'Funding rate a payment (%)', '0.01');
    var perIn = field(form, 'Payments a day', '3');
    var daysIn = field(form, 'Days held', '365');
    var spotIn = field(form, 'Carry: coin held (£)', '50,000');
    var cLevIn = field(form, 'Carry: short leverage (times)', '5');
    var mmIn = field(form, 'Maintenance margin (%)', '0.5');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var pos = number(posIn.value, 100000000), lev = number(levIn.value, 200), rate = number(rateIn.value, 1), per = number(perIn.value, 24), days = number(daysIn.value, 3650), spot = number(spotIn.value, 100000000), cLev = number(cLevIn.value, 200), mm = number(mmIn.value, 50);
      if (!(pos > 0) || !placesOk(posIn.value, 2)) return show(out, [problem('The position must be pounds above 0, with at most two decimal places, such as 10,000.')]);
      if (!(lev >= 1 && lev === Math.round(lev))) return show(out, [problem('The leverage must be a whole number from 1 to 200, such as 10.')]);
      if (!(rate > 0) || !placesOk(rateIn.value, 4)) return show(out, [problem('The funding rate must be a percentage above 0 and no more than 1, with at most four decimal places, such as 0.01.')]);
      if (!(per >= 1 && per === Math.round(per))) return show(out, [problem('The payments a day must be a whole number from 1 to 24, such as 3.')]);
      if (!(days >= 1 && days === Math.round(days))) return show(out, [problem('The days must be a whole number from 1 to 3,650, such as 365.')]);
      if (!(spot > 0) || !placesOk(spotIn.value, 2)) return show(out, [problem('The coin held must be pounds above 0, with at most two decimal places, such as 50,000.')]);
      if (!(cLev >= 1 && cLev === Math.round(cLev))) return show(out, [problem('The short leverage must be a whole number from 1 to 200, such as 5.')]);
      if (!(mm >= 0) || !placesOk(mmIn.value, 2) || mm / 100 >= 1 / cLev) return show(out, [problem('The maintenance margin must be a percentage from 0, with at most two decimal places, and below 1 ÷ the short leverage (' + pct(1 / cLev) + ' here), such as 0.5.')]);
      var r = rate / 100, share = K.fundingShare(r, per, days), cost = K.funding(pos, r, per, days), margin = pos / lev;
      var c = K.carry(spot, cLev, r, per, days), rise = 1 / cLev - mm / 100;
      var RT = String(rate);   // at most 1, with at most four decimal places, as typed
      var D = grouped(days), dWord = days === 1 ? ' day' : ' days';
      var lines = [
        'Margin: ' + money(pos) + ' ÷ ' + lev + ' = ' + money(margin),
        'A payment: ' + money(pos) + ' × ' + RT + '% = ' + money(pos * r),
        'Of the position, ' + D + dWord + ':',
        '  ' + RT + '% × ' + per + ' × ' + D + ' = ' + pct(share),
        'In pounds: ' + money(pos) + ' × ' + RT + '% × ' + per + ' × ' + D,
        '= ' + money(cost),
        'Of the margin:',
        '  ' + RT + '% × ' + per + ' × ' + D + ' × ' + lev + ' = ' + pct(share * lev),
        'Days to use the margin:',
        '  1 ÷ (' + lev + ' × ' + RT + '% × ' + per + ') = ' + fixed(1 / (lev * r * per), 1),
        'Carry capital: ' + money(spot) + ' + ' + money(spot) + ' ÷ ' + cLev,
        '= ' + money(c.capital),
        'Carry funding: ' + money(spot) + ' × ' + RT + '% × ' + per + ' × ' + D,
        '= ' + money(c.income),
        'Carry yield on the capital: ' + pct(c.yield),
        'Short liquidated after a rise of:',
        '  1 ÷ ' + cLev + ' − ' + typed(mm) + '% = ' + pct(rise)
      ];
      var text = 'At ' + RT + '% ' + per + (per === 1 ? ' time' : ' times') + ' a day, ' + D + dWord + ' of funding cost ' + money(cost) + ': ' + pct(share) + ' of the position, so the price must rise that much just to cover it, and ' + pct(share * lev) + ' of the ' + money(margin) + ' margin. The same rate would pay the cash-and-carry ' + money(c.income) + ', ' + pct(c.yield) + ' of the ' + money(c.capital) + ' it ties up, for as long as the rate stays positive and the short, which is liquidated after a rise of ' + pct(rise) + ', is kept open.';
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (ev) { ev.preventDefault(); run(); });
    run();
  }

  // --- Crypto Module 6: token supply ---------------------------------------------------------------
  // For a chance that can be neither certain nor impossible: never shown as
  // 100% or 0% at the places shown. (In floating point 1 − 0.5^100,000 is
  // exactly 1, though the chance is not, so the test is on the shown figure.)
  function chance(p, dp) {
    var t = pct(p, dp);
    if (Number(N.decimals(p * 100, dp)) >= 100) return 'more than ' + pct(1 - Math.pow(10, -dp - 2), dp);
    if (p > 0 && Number(N.decimals(p * 100, dp)) === 0) return 'less than ' + pct(Math.pow(10, -dp - 2), dp);
    return t;
  }
  function tokenSupplyTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Part one: a token\'s price, the tokens in circulation now, all that will ever exist, and a release of new tokens. The price after the release is worked out in one case only, if the market value of all the tokens stays the same; real prices can do anything. Part two: tests of signals that mean nothing, each passing by chance at the significance level, the tests independent.'));
    var priceIn = field(form, 'Price of a token (£)', '5');
    var circIn = field(form, 'In circulation', '100,000,000');
    var maxIn = field(form, 'Maximum supply', '500,000,000');
    var unlockIn = field(form, 'Tokens released', '150,000,000');
    var testsIn = field(form, 'Signals tested', '100');
    var alphaIn = field(form, 'Significance level (%)', '5');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var price = number(priceIn.value, 1000000), circ = number(circIn.value, 1e15), max = number(maxIn.value, 1e15), un = number(unlockIn.value, 1e15), tests = number(testsIn.value, 100000), alpha = number(alphaIn.value, 50);
      if (!(price > 0) || !placesOk(priceIn.value, 4)) return show(out, [problem('The price must be pounds above 0, with at most four decimal places, such as 5 or 0.0125.')]);
      if (!(circ >= 1 && circ === Math.round(circ))) return show(out, [problem('The tokens in circulation must be a whole number from 1, such as 100,000,000.')]);
      if (!(max >= circ && max === Math.round(max))) return show(out, [problem('The maximum supply must be a whole number no smaller than the tokens in circulation.')]);
      if (!(un >= 0 && un === Math.round(un)) || circ + un > max) return show(out, [problem('The tokens released must be a whole number from 0, and with those in circulation no more than the maximum supply.')]);
      if (!(tests >= 1 && tests === Math.round(tests))) return show(out, [problem('The signals tested must be a whole number from 1 to 100,000, such as 100.')]);
      if (!(alpha > 0) || !placesOk(alphaIn.value, 2)) return show(out, [problem('The significance level must be a percentage above 0 and no more than 50, with at most two decimal places, such as 5.')]);
      var cap = K.marketCap(price, circ), fdv = K.marketCap(price, max), after = circ + un;
      var pAfter = K.priceAtSameValue(price, circ, after), fall = 1 - circ / after, fsig = K.falseSignals(tests, alpha / 100);
      var P = money(price, placesOf(priceIn.value.replace(/,/g, '')) > 2 ? 4 : 2);
      var pAfterText = money(pAfter, placesOf(enough(pAfter, 2, function (x) { return N.decimals(1 - x / price, 4) === N.decimals(fall, 4); })));
      var lines = [
        'Market value: ' + P + ' × ' + grouped(circ) + ' = ' + money(cap),
        'Fully diluted: ' + P + ' × ' + grouped(max) + ' = ' + money(fdv),
        'Ratio: ' + grouped(max) + ' ÷ ' + grouped(circ) + ' = ' + fixed(max / circ, 2),
        'After the release: ' + grouped(circ) + ' + ' + grouped(un) + ' = ' + grouped(after),
        'Each, same market value:',
        '  ' + P + ' × ' + grouped(circ) + ' ÷ ' + grouped(after) + ' = ' + pAfterText,
        'Less: 1 − ' + grouped(circ) + ' ÷ ' + grouped(after) + ' = ' + pct(fall),
        'Signals passing by chance: ' + grouped(tests) + ' × ' + typed(alpha) + '% = ' + fixed(fsig.expected, 2),
        'At least one passes: ' + chance(fsig.atLeastOne, 2)
      ];
      var text = 'At ' + P + ', the ' + grouped(circ) + ' tokens in circulation are worth ' + money(cap) + ', and all ' + grouped(max) + ' would be worth ' + money(fdv) + '. If the market value stayed the same after ' + grouped(un) + ' more were released, each would be worth ' + pAfterText + ', ' + pct(fall) + ' less; that is one case, not a forecast. Of ' + grouped(tests) + ' signals that mean nothing, tested at ' + typed(alpha) + '%, about ' + fixed(fsig.expected, 2) + ' pass by chance, and at least one passes ' + chance(fsig.atLeastOne, 2) + ' of the time.';
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (ev) { ev.preventDefault(); run(); });
    run();
  }

  // --- Crypto Module 7: a swap, a trade placed ahead, and a cascade ------------------------
  // The fewest places, from `least`, at which each line of working, worked out
  // from its figures as shown, lands within half a unit of its result as shown
  // (the test working-check.js applies); exact half-pennies are avoided.
  function placesHolding(least, rows) {
    for (var p = least; p < 8; p++) {
      var ok = rows.every(function (r) {
        var got = r.calc(function (x) { return Number(N.decimals(x, p)); });
        return Math.abs(got - Number(N.decimals(r.is, p))) < Math.pow(10, -p) / 2 - 1e-9;
      });
      if (ok) return p;
    }
    return 8;
  }
  // The fewest places, from `least`, to show a figure that working multiplies
  // up, so that the results, shown at `places`, still come out within half a
  // unit when worked from it.
  function inputPlaces(least, places, rows) {
    for (var q = least; q < 12; q++) {
      var ok = rows.every(function (r) {
        var got = r.calc(function (x) { return Number(N.decimals(x, q)); });
        return Math.abs(got - Number(N.decimals(r.is, places))) < Math.pow(10, -places) / 2 - 1e-9;
      });
      if (ok) return q;
    }
    return 12;
  }
  function forcedSellTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Part one: a constant-product pool with no fee, a swap that buys coins from it, a trade that buys first, and the swap\'s price limit, worked from the buyer\'s side. Part two is a model of a liquidation cascade: an opening fall, the extra fall each £1m of forced selling causes (a straight line, which real markets are not), and up to four bands of leveraged longs with the fall that liquidates each and what it sells (0 for a band not used). It shows how forced selling feeds itself, not how far a real fall will go.'));
    var coinsIn = field(form, 'Pool: coins', '1,000');
    var cashIn = field(form, 'Pool: pounds (£)', '3,000,000');
    var buyIn = field(form, 'Coins you buy', '10');
    var aheadIn = field(form, 'Coins bought just before', '8');
    var limitIn = field(form, 'Your price limit (%)', '1');
    var startIn = field(form, 'Opening fall (%)', '2');
    var impactIn = field(form, 'Extra fall per £1m sold (%)', '0.1');
    var bandIns = [['2', '20'], ['4', '30'], ['7', '40'], ['12', '50']].map(function (d, k) {
      return [field(form, 'Band ' + (k + 1) + ': liquidated at a fall of (%)', d[0]), field(form, 'Band ' + (k + 1) + ': sells (£m)', d[1])];
    });
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var coins = number(coinsIn.value, 1e9), cash = number(cashIn.value, 1e8), buy = number(buyIn.value, 1e9), ahead = number(aheadIn.value, 1e9), limit = number(limitIn.value, 50);
      var start = number(startIn.value, 50), impact = number(impactIn.value, 10);
      if (!(coins >= 2 && coins === Math.round(coins))) return show(out, [problem('The pool\'s coins must be a whole number from 2, such as 1,000.')]);
      if (!(cash > 0) || !placesOk(cashIn.value, 2)) return show(out, [problem('The pool\'s pounds must be above 0 and no more than 100,000,000, with at most two decimal places, such as 3,000,000.')]);
      if (!(buy >= 1 && buy === Math.round(buy))) return show(out, [problem('The coins you buy must be a whole number from 1, such as 10.')]);
      if (!(ahead >= 0 && ahead === Math.round(ahead)) || 2 * (ahead + buy) > coins) return show(out, [problem('The coins bought just before must be a whole number from 0, and with yours no more than half the pool\'s coins (' + grouped(Math.floor(coins / 2)) + ' here).')]);
      if (!(limit > 0) || !placesOk(limitIn.value, 2)) return show(out, [problem('The price limit must be a percentage above 0 and no more than 50, with at most two decimal places, such as 1.')]);
      if (!(start > 0) || !placesOk(startIn.value, 2)) return show(out, [problem('The opening fall must be a percentage above 0 and no more than 50, with at most two decimal places, such as 2.')]);
      if (!(impact > 0) || !placesOk(impactIn.value, 2)) return show(out, [problem('The extra fall per £1m must be a percentage above 0 and no more than 10, with at most two decimal places, such as 0.1.')]);
      var bands = [];
      for (var k = 0; k < bandIns.length; k++) {
        var at = number(bandIns[k][0].value, 100), size = number(bandIns[k][1].value, 1e6);
        if (!(at > 0) || !placesOk(bandIns[k][0].value, 2)) return show(out, [problem('Band ' + (k + 1) + '\'s fall must be a percentage above 0 and no more than 100, with at most two decimal places, such as 4.')]);
        if (!(size >= 0) || !placesOk(bandIns[k][1].value, 2)) return show(out, [problem('Band ' + (k + 1) + ' must sell £m from 0, with at most two decimal places, such as 30.')]);
        if (size > 0) bands.push({ at: at / 100, size: size, atText: typed(at), sizeText: typed(size) });
      }
      // Part one: the swap.
      var x = coins, dx = buy, left = x - dx, kk = x * cash, pay = K.poolBuyCost(x, cash, dx), after = cash + pay, avg = pay / dx;
      var dp = placesHolding(2, [{ calc: function (sh) { return sh(after) - cash; }, is: pay }, { calc: function (sh) { return sh(pay) / dx; }, is: avg }, { calc: function (sh) { return kk / left; }, is: after }]);
      var KK = fixed(kk, placesOf(String(cashIn.value).replace(/,/g, '')) ? 2 : 0);
      var lines = [
        'Coins × pounds: ' + grouped(x) + ' × ' + money(cash),
        '= ' + KK,
        'Pounds after: ' + KK + ' ÷ ' + grouped(left),
        '= ' + money(after, dp),
        'You pay: ' + money(after, dp) + ' − ' + money(cash),
        '= ' + money(pay, dp),
        'Average: ' + money(pay, dp) + ' ÷ ' + grouped(dx) + ' = ' + money(avg, dp),
        'Above the pool price: ' + grouped(dx) + ' ÷ ' + grouped(left) + ' = ' + pct(dx / left)
      ];
      var text1;
      if (ahead > 0) {
        var a = K.aheadCost(x, cash, ahead, dx), l2 = x - ahead, l3 = x - ahead - dx, prodA = x * left, den = l2 * l3, gap = prodA - den;
        var dq = inputPlaces(dp, dp, [{ calc: function (sh) { return sh(pay) * prodA / den; }, is: a.after }, { calc: function (sh) { return sh(pay) * gap / den; }, is: a.extra }]);
        lines.push('Coins before × after, alone:', '  ' + grouped(x) + ' × ' + grouped(left) + ' = ' + grouped(prodA),
          'With theirs first:', '  ' + grouped(l2) + ' × ' + grouped(l3) + ' = ' + grouped(den),
          'You pay with theirs first:', '  ' + money(pay, dq) + ' × ' + grouped(prodA) + ' ÷ ' + grouped(den), '= ' + money(a.after, dp),
          'Extra: ' + money(pay, dq) + ' × ' + grouped(gap) + ' ÷ ' + grouped(den), '= ' + money(a.extra, dp),
          'As a share: ' + grouped(gap) + ' ÷ ' + grouped(den) + ' = ' + pct(a.share));
        var fails = a.share > limit / 100;
        text1 = 'Alone, the ' + grouped(dx) + ' coins cost ' + money(pay, dp) + ', ' + pct(dx / left) + ' above the pool\'s price. With ' + grouped(ahead) + ' bought just before, they would cost ' + money(a.after, dp) + ', ' + money(a.extra, dp) + ' (' + pct(a.share) + ') more' + (fails ? ': more than your ' + typed(limit) + '% limit, so the swap fails and only the network fee is paid.' : ': within your ' + typed(limit) + '% limit, so the swap fills at the higher price.');
      } else {
        text1 = 'Alone, the ' + grouped(dx) + ' coins cost ' + money(pay, dp) + ', ' + pct(dx / left) + ' above the pool\'s price. No trade is placed ahead.';
      }
      var cap = pay * limit / 100, dc = inputPlaces(dp, dp, [{ calc: function (sh) { return sh(pay) * limit / 100; }, is: cap }]);
      lines.push('Most a ' + typed(limit) + '% limit lets a trade ahead add:', '  ' + money(pay, dc) + ' × ' + typed(limit) + '% = ' + money(cap, dp));
      // Part two: the cascade, round by round.
      var c = K.cascade(start / 100, impact / 100, bands), S = typed(start), I = typed(impact);
      function fallText(total) { var places = Math.min(6, placesOf(S) > placesOf(I) + placesOf(String(total)) ? placesOf(S) : placesOf(I) + placesOf(String(total))); return N.decimals(start + impact * total, Math.max(1, places)) + '%'; }
      var used = [], text2;
      if (!c.rounds.length) {
        lines.push('No band reached: the fall stays ' + S + '%');
        text2 = 'In the model, the opening fall of ' + S + '% reaches no band, so nothing is sold by force and the fall stays ' + S + '%.';
      } else {
        c.rounds.forEach(function (r, i) {
          var total = Math.round(r.total * 100) / 100;
          lines.push('Round ' + (i + 1) + ': ' + S + '% + ' + I + '% × ' + typed(total), '= ' + fallText(total));
        });
        bands.forEach(function (b) { if (b.at > c.fall + 1e-12) used.push(b.atText + '%'); });
        if (used.length) lines.push('Not reached: bands at ' + used.join(', '));
        var soldText = typed(Math.round(c.sold * 100) / 100);
        text2 = 'In the model, the opening fall of ' + S + '% sets off ' + c.rounds.length + (c.rounds.length === 1 ? ' round' : ' rounds') + ' of forced selling, £' + soldText + 'm in all, and ends at ' + fallText(Math.round(c.sold * 100) / 100) + (used.length ? ', short of the band' + (used.length > 1 ? 's' : '') + ' at ' + used.join(', ') + '.' : ', with every band liquidated.');
      }
      show(out, [mathsBox(lines), plain(text1 + ' ' + text2)]);
    }
    form.addEventListener('submit', function (ev) { ev.preventDefault(); run(); });
    run();
  }

  // --- Crypto Module 8: portfolio spread and correlation -------------------------------------
  function cryptoMixTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Spreads are standard deviations of return over the same period, and correlations are taken to stay the same; both are suppositions, and figures measured over one period need not hold in the next. This calculator takes correlations from 0 to 1. Part two is many coins in equal shares, each with the same spread and every pair with the same correlation.'));
    var wIn = field(form, 'Share in the first (%)', '50');
    var s1In = field(form, 'First spread (%)', '70');
    var s2In = field(form, 'Second spread (%)', '90');
    var rIn = field(form, 'Correlation (0 to 1)', '0.8');
    var nIn = field(form, 'Many coins: how many', '30');
    var snIn = field(form, 'Many coins: each one\'s spread (%)', '80');
    var rnIn = field(form, 'Many coins: correlation (0 to 1)', '0.8');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var wp = number(wIn.value, 100), s1p = number(s1In.value, 1000), s2p = number(s2In.value, 1000), rho = number(rIn.value, 1), n = number(nIn.value, 100000), snp = number(snIn.value, 1000), rn = number(rnIn.value, 1);
      if (!(wp >= 0) || !placesOk(wIn.value, 2)) return show(out, [problem('The share in the first must be a percentage from 0 to 100, with at most two decimal places, such as 50.')]);
      if (!(s1p > 0) || !placesOk(s1In.value, 2) || !(s2p > 0) || !placesOk(s2In.value, 2)) return show(out, [problem('Each spread must be a percentage above 0 and no more than 1,000, with at most two decimal places, such as 70.')]);
      if (!(rho >= 0) || !placesOk(rIn.value, 2)) return show(out, [problem('The correlation must be from 0 to 1, with at most two decimal places, such as 0.8.')]);
      if (!(n >= 2 && n === Math.round(n))) return show(out, [problem('The number of coins must be a whole number from 2 to 100,000, such as 30.')]);
      if (!(snp > 0) || !placesOk(snIn.value, 2)) return show(out, [problem('The spread of each coin must be a percentage above 0 and no more than 1,000, with at most two decimal places, such as 80.')]);
      if (!(rn >= 0) || !placesOk(rnIn.value, 2)) return show(out, [problem('The correlation must be from 0 to 1, with at most two decimal places, such as 0.8.')]);
      var w = wp / 100, wb = Math.round((1 - w) * 10000) / 10000, s1 = s1p / 100, s2 = s2p / 100;
      var a2 = w * w * s1 * s1, b2 = wb * wb * s2 * s2, ab = 2 * w * wb * rho * s1 * s2, v = a2 + b2 + ab, sd = K.twoSd(w, s1, s2, rho), avg = w * s1 + wb * s2;
      var dp = N.placesForSums([{ of: [a2, b2, ab], op: '+', is: v }], 4);
      var W = typed4(w), WB = typed4(wb), S1 = typed4(s1), S2 = typed4(s2), R = typed4(rho);
      var lines = [
        'First: ' + W + ' × ' + W + ' × ' + S1 + ' × ' + S1 + ' = ' + N.decimals(a2, dp),
        'Second: ' + WB + ' × ' + WB + ' × ' + S2 + ' × ' + S2 + ' = ' + N.decimals(b2, dp),
        'Together: 2 × ' + W + ' × ' + WB + ' × ' + R + ' × ' + S1 + ' × ' + S2 + ' = ' + N.decimals(ab, dp),
        'Variance: ' + N.decimals(a2, dp) + ' + ' + N.decimals(b2, dp) + ' + ' + N.decimals(ab, dp) + ' = ' + N.decimals(v, dp),
        'Spread: square root of ' + N.decimals(v, dp),
        '= ' + pct(sd),
        'Average of the two spreads: ' + pct(avg)
      ];
      var sn = snp / 100, inside = rn + (1 - rn) / n, sdN = K.equalSd(sn, rn, n), floorN = K.equalSd(sn, rn, Infinity), eff = K.effectiveBets(n, rn);
      var RN = typed4(rn);
      lines.push('Many coins, inside: ' + RN + ' + (1 − ' + RN + ') ÷ ' + grouped(n), '= ' + N.decimals(inside, 6),
        'Spread: ' + typed(snp) + '% × square root of ' + N.decimals(inside, 6), '= ' + pct(sdN),
        'The least, for any number:', '  ' + typed(snp) + '% × square root of ' + RN, '= ' + pct(floorN),
        'Effective bets:', '  ' + grouped(n) + ' ÷ (1 + ' + grouped(n - 1) + ' × ' + RN + ')', '= ' + fixed(eff, 2));
      var text = 'With ' + typed(wp) + '% in the first, the pair swings ' + pct(sd) + ', against an average of the two spreads of ' + pct(avg) + '. ' + grouped(n) + ' coins each swinging ' + typed(snp) + '%, every pair correlated ' + RN + ', swing ' + pct(sdN) + ' together, never less than ' + pct(floorN) + ' however many, and are worth ' + fixed(eff, 2) + ' unrelated coins.';
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (ev) { ev.preventDefault(); run(); });
    run();
  }
  // A typed decimal as it stands (at most four places), without trailing zeros.
  function typed4(x) { return String(Math.round(x * 10000) / 10000); }

  // --- Crypto Module 9: APR, APY, token yield and compounding ---------------------------------
  function apyCalcTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Part one: an APR and how many times a year it is paid and reinvested. Part two: a yield paid in a token, and the fall in the token\'s price over the year (0 for none). Part three: a deposit, a yearly rate and a fixed cost for each compounding, paid separately; it tries every number of compoundings from 1 to 365 a year. Rates are taken to stay the same all year.'));
    var aprIn = field(form, 'APR (%)', '100');
    var nIn = field(form, 'Payments a year', '12');
    var yIn = field(form, 'Yield paid in tokens (%)', '80');
    var fIn = field(form, 'Fall in the token\'s price (%)', '70');
    var dIn = field(form, 'Deposit (£)', '10,000');
    var rIn = field(form, 'Yearly rate (%)', '10');
    var cIn = field(form, 'Cost of each compounding (£)', '5');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var aprP = number(aprIn.value, 1000), n = number(nIn.value, 365), yP = number(yIn.value, 100000), fP = number(fIn.value, 100), dep = number(dIn.value, 1e9), rP = number(rIn.value, 1000), cost = number(cIn.value, 1e6);
      if (!(aprP > 0) || !placesOk(aprIn.value, 2)) return show(out, [problem('The APR must be a percentage above 0 and no more than 1,000, with at most two decimal places, such as 100.')]);
      if (!(n >= 1 && n === Math.round(n))) return show(out, [problem('The payments a year must be a whole number from 1 to 365, such as 12.')]);
      if (!(yP >= 0) || !placesOk(yIn.value, 2)) return show(out, [problem('The yield in tokens must be a percentage from 0, with at most two decimal places, such as 80.')]);
      if (!(fP >= 0 && fP < 100) || !placesOk(fIn.value, 2)) return show(out, [problem('The fall in price must be a percentage from 0 and below 100, with at most two decimal places, such as 70.')]);
      if (!(dep > 0) || !placesOk(dIn.value, 2)) return show(out, [problem('The deposit must be pounds above 0, with at most two decimal places, such as 10,000.')]);
      if (!(rP > 0) || !placesOk(rIn.value, 2)) return show(out, [problem('The yearly rate must be a percentage above 0 and no more than 1,000, with at most two decimal places, such as 10.')]);
      if (!(cost >= 0) || !placesOk(cIn.value, 2)) return show(out, [problem('The cost of each compounding must be pounds from 0, with at most two decimal places, such as 5.')]);
      var apr = aprP / 100, A = typed(aprP), m = 1 + apr / n, g = Math.pow(m, n), y = K.apy(apr, n);
      var lines = [
        'Each payment: 1 + ' + A + '% ÷ ' + grouped(n) + ' = ' + N.decimals(m, 6),
        'A year: ' + N.decimals(m, 6) + ' to the power ' + grouped(n),
        '= ' + N.decimals(g, 4),
        'APY: ' + N.decimals(g, 4) + ' − 1 = ' + pct(y),
        'Limit, however often: e to the power ' + A + '%, less 1',
        '= ' + pct(K.apyLimit(apr))
      ];
      var yy = yP / 100, ff = fP / 100, end = (1 + yy) * (1 - ff), ret = K.tokenReturn(yy, -ff), bef = K.breakEvenFall(yy), Y = typed(yP), F = typed(fP);
      lines.push('Per £1 in pounds:', '  (1 + ' + Y + '%) × (1 − ' + F + '%) = ' + N.decimals(end, 4),
        ret < 0 ? 'Loss: 1 − ' + N.decimals(end, 4) + ' = ' + pct(-ret) : 'Gain: ' + N.decimals(end, 4) + ' − 1 = ' + pct(ret),
        'Fall that wipes out the yield:', '  1 − 1 ÷ (1 + ' + Y + '%) = ' + pct(bef));
      var rate = rP / 100, R = typed(rP), best = K.bestCompounding(dep, rate, cost, 365);
      function compound(k) {
        var mk = 1 + rate / k, gk = Math.pow(mk, k), gain = dep * (gk - 1 - rate), costs = k * cost, net = gain - costs;
        var gp = placesOf(N.shownSoThat(gk, 6, function (sh) { return N.decimals(dep * (sh - 1 - rate), 2) === N.decimals(gain, 2); }));
        var G = N.decimals(gk, gp), dpk = N.placesForSums([{ of: [gain, costs], op: '-', is: net }, { of: [costs, gain], op: '-', is: -net }], 2);
        var out = ['Compounding ' + grouped(k) + (k === 1 ? ' time' : ' times') + ' a year:',
          '  1 + ' + R + '% ÷ ' + grouped(k) + ' = ' + N.decimals(mk, 6),
          '  ' + N.decimals(mk, 6) + ' to the power ' + grouped(k),
          '= ' + G,
          'Gain over simple interest:', '  ' + money(dep) + ' × (' + G + ' − 1 − ' + R + '%)', '= ' + money(gain, dpk),
          'Costs: ' + grouped(k) + ' × ' + money(cost) + ' = ' + money(costs)];
        out.push(net >= 0 ? 'After costs: ' + money(gain, dpk) + ' − ' + money(costs) + ' = ' + money(net, dpk) : 'Behind: ' + money(costs) + ' − ' + money(gain, dpk) + ' = ' + money(-net, dpk));
        return { lines: out, net: net, dpk: dpk };
      }
      var cb = compound(best.n);
      lines = lines.concat(cb.lines);
      var cd = best.n === 365 ? null : compound(365);
      if (cd) lines = lines.concat(cd.lines);
      var text = A + '% APR paid ' + grouped(n) + (n === 1 ? ' time' : ' times') + ' a year and reinvested is ' + pct(y) + ' APY. A ' + Y + '% yield in a token that falls ' + F + '% ' + (ret < 0 ? 'loses ' + pct(-ret) : 'gains ' + pct(ret)) + ' in pounds; any fall beyond ' + pct(bef) + ' wipes the yield out. On ' + money(dep) + ' at ' + R + '% with ' + money(cost) + ' a compounding, the most after costs comes from compounding ' + grouped(best.n) + (best.n === 1 ? ' time' : ' times') + ' a year: ' + (cb.net >= 0 ? money(cb.net, cb.dpk) + ' over simple interest' : money(-cb.net, cb.dpk) + ' behind simple interest, the least behind') + '.' + (cd ? ' Daily, it is ' + (cd.net >= 0 ? money(cd.net, cd.dpk) + ' ahead.' : money(-cd.net, cd.dpk) + ' behind.') : '');
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (ev) { ev.preventDefault(); run(); });
    run();
  }

  // --- Crypto Module 10: value at risk, fat tails and the Kelly fraction ----------------------
  function fatTailTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'One day\'s return is modelled with no drift and the daily spread you type, first on a normal curve and then as Student\'s t with 3 degrees of freedom scaled to the same spread, a fat-tailed model. Both are models, not the market. Part two is the Kelly fraction for an average yearly return (a supposition: no one knows it), a safe rate and a yearly spread, in a model with no jumps.'));
    var sIn = field(form, 'Daily spread (%)', '3.5');
    var pIn = field(form, 'Holding (£)', '100,000');
    var fIn = field(form, 'A fall in a day of (%)', '15');
    var muIn = field(form, 'Average yearly return (%)', '50');
    var rIn = field(form, 'Safe rate (%)', '5');
    var vIn = field(form, 'Yearly spread (%)', '70');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var sP = number(sIn.value, 50), pos = number(pIn.value, 1e12), fP = number(fIn.value, 100), muP = number(muIn.value, 1000), rP = number(rIn.value, 100), vP = number(vIn.value, 1000);
      if (!(sP > 0) || !placesOk(sIn.value, 2)) return show(out, [problem('The daily spread must be a percentage above 0 and no more than 50, with at most two decimal places, such as 3.5.')]);
      if (!(pos > 0) || !placesOk(pIn.value, 2)) return show(out, [problem('The holding must be pounds above 0, with at most two decimal places, such as 100,000.')]);
      if (!(fP > 0) || !placesOk(fIn.value, 2)) return show(out, [problem('The fall must be a percentage above 0 and no more than 100, with at most two decimal places, such as 15.')]);
      if (!(muP >= 0) || !placesOk(muIn.value, 2) || !(rP >= 0) || !placesOk(rIn.value, 2)) return show(out, [problem('The average return and the safe rate must be percentages from 0, with at most two decimal places, such as 50 and 5.')]);
      if (!(vP > 0) || !placesOk(vIn.value, 2)) return show(out, [problem('The yearly spread must be a percentage above 0 and no more than 1,000, with at most two decimal places, such as 70.')]);
      var sd = sP / 100, S = typed(sP), P = money(pos);
      var z95 = K.normQuantile(0.95), v95 = K.varNormal(sd, 0.95), e95 = K.esNormal(sd, 0.95);
      var zp = placesOf(N.shownSoThat(z95, 4, function (z) { return N.decimals(z * sP, 2) === N.decimals(v95 * 100, 2) && N.decimals(pos * z * sd, 2) === N.decimals(pos * v95, 2); }));
      var Z = N.decimals(z95, zp), h = K.normPdf(z95);
      var hp = placesOf(N.shownSoThat(h, 6, function (x) { return N.decimals(sP * x / 5 * 100, 2) === N.decimals(e95 * 100, 2); }));
      var H = N.decimals(h, hp);
      var q99 = K.t3Quantile(0.99), scale = sd / Math.sqrt(3), t99 = K.varT3(sd, 0.99);
      var qp = placesOf(N.shownSoThat(q99, 4, function (q) { return N.decimals(q * Number(N.decimals(scale, 6)) * 100, 2) === N.decimals(t99 * 100, 2); }));
      var scp = placesOf(N.shownSoThat(scale, 6, function (sc) { return N.decimals(Number(N.decimals(q99, qp)) * sc * 100, 2) === N.decimals(t99 * 100, 2); }));
      var Q = N.decimals(q99, qp), SC = N.decimals(scale, scp);
      var z99 = K.normQuantile(0.99), v99 = K.varNormal(sd, 0.99);
      var z99p = placesOf(N.shownSoThat(z99, 4, function (z) { return N.decimals(z * sP, 2) === N.decimals(v99 * 100, 2); }));
      var lines = [
        'Normal VaR, 1 day in 20:', '  ' + Z + ' × ' + S + '% = ' + pct(v95),
        'In pounds: ' + P + ' × ' + Z + ' × ' + S + '%', '= ' + money(pos * v95),
        'Curve height at ' + Z + ': ' + H,
        'Shortfall: ' + S + '% × ' + H + ' ÷ 5%', '= ' + pct(e95),
        'Normal VaR, 1 day in 100:', '  ' + N.decimals(z99, z99p) + ' × ' + S + '% = ' + pct(v99),
        'Fat-tailed scale: ' + S + '% ÷ square root of 3', '= ' + SC,
        'Fat-tailed VaR, 1 day in 100:', '  ' + Q + ' × ' + SC + ' = ' + pct(t99),
        'Worst 1% of days, on average:',
        '  normal ' + pct(K.esNormal(sd, 0.99)) + ', fat-tailed ' + pct(K.esT3(sd, 0.99)),
        '1 day in 1,000: normal ' + pct(K.varNormal(sd, 0.999)) + ', fat-tailed ' + pct(K.varT3(sd, 0.999))
      ];
      var fall = fP / 100, perN = 365 * K.fallNormal(sd, fall), perT = 365 * K.fallT3(sd, fall);
      function perYear(x) { return x >= 0.01 ? fixed(x, 2) : x >= 0.0001 ? N.decimals(x, 4) : 'less than 0.0001'; }
      lines.push('Falls of ' + typed(fP) + '% or more, days a year:', '  normal ' + perYear(perN) + ', fat-tailed ' + perYear(perT));
      var mu = muP / 100, r = rP / 100, vol = vP / 100, kf = K.kellyFraction(mu, r, vol), V = typed4(vol);
      var text = 'On a normal curve with a ' + S + '% daily spread, the loss on ' + P + ' is more than ' + money(pos * v95) + ' one day in twenty, and averages ' + pct(e95) + ' on those days. The fat-tailed model with the same spread puts the one-day-in-a-hundred loss at ' + pct(t99) + ' against ' + pct(v99) + '. A fall of ' + typed(fP) + '% or more comes ' + perYear(perN) + ' days a year on the normal curve and ' + perYear(perT) + ' in the fat-tailed model. ';
      if (mu > r) {
        var g = K.growthRate(kf, mu, r, vol), gh = K.growthRate(kf / 2, mu, r, vol);
        lines.push('Kelly: (' + typed(muP) + '% − ' + typed(rP) + '%) ÷ (' + V + ' × ' + V + ')', '= ' + fixed(kf * 100, 1) + '%', 'Growth at Kelly: ' + pct(g) + ' a year', 'At half Kelly: ' + pct(gh) + ' a year');
        text += 'With an average return of ' + typed(muP) + '% (a guess) the Kelly fraction is ' + fixed(kf * 100, 1) + '% of capital, growing at ' + pct(g) + ' a year in the model; half of it grows at ' + pct(gh) + '.';
      } else {
        text += 'With an average return no higher than the safe rate, the Kelly fraction is ' + (kf < 0 ? 'below nothing: the model says hold none.' : 'nothing.');
      }
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (ev) { ev.preventDefault(); run(); });
    run();
  }

  T.register('chaincost', chainCostTool);
  T.register('cryptovol', cryptoVolTool);
  T.register('liqprice', liqPriceTool);
  T.register('poolloss', poolLossTool);
  T.register('fundcost', fundCostTool);
  T.register('tokensupply', tokenSupplyTool);
  T.register('forcedsell', forcedSellTool);
  T.register('cryptomix', cryptoMixTool);
  T.register('apycalc', apyCalcTool);
  T.register('fattail', fatTailTool);
})();
