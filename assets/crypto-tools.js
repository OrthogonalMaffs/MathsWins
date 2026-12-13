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
 * poolloss (Module 4), fundcost (Module 5), tokensupply (Module 6).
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

  T.register('chaincost', chainCostTool);
  T.register('cryptovol', cryptoVolTool);
  T.register('liqprice', liqPriceTool);
  T.register('poolloss', poolLossTool);
  T.register('fundcost', fundCostTool);
  T.register('tokensupply', tokenSupplyTool);
})();
