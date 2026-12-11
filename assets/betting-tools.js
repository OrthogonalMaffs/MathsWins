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
 * Tools: odds (Module 1), book (Module 2), fair (Module 3), acca (Module 5),
 * goals (Modules 6 and 7), htft (Module 8), asian (Module 9), stake (Module 10),
 * record (Module 11), kellymulti (Module 12), exchange (Module 13), freebet
 * (Module 14), hedge (Module 15), inplay (Module 16).
 */
(function () {
  'use strict';
  var B = window.mwBetting, N = window.mwNumbers, T = window.mwLessonTools;
  if (!B || !T) return;
  var parts = T.parts;
  var el = parts.el, field = parts.field, button = parts.button, mathsBox = parts.mathsBox,
    plain = parts.plain, problem = parts.problem, show = parts.show, fixed = parts.fixed,
    pounds = parts.pounds, amount = parts.amount, sumLines = parts.sumLines, pct = parts.pct,
    placesOf = parts.placesOf, select = parts.select;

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

  // --- Module 5: an accumulator ------------------------------------------------
  var MOST_ACCA = 100000;
  function accaTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Type the price of each leg, separated by commas: fractional (11/4, evens) or decimal (1.91). The book is what each leg\'s whole market adds up to (Module 2); type 100 if you think the prices are fair. The average return assumes every leg\'s fair chances are its prices with the overround taken out in proportion (Module 3).'));
    var legsIn = field(form, 'Prices of the legs', '1.91, 1.91, 1.91, 1.91');
    var stakeIn = field(form, 'Stake (£)', '10');
    var bookIn = field(form, 'Book of each leg\'s market (%)', '104.71');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var m = readLegs(legsIn.value), stake = amount(stakeIn.value, 1e6), bookPct = amount(bookIn.value, 1000);
      if (m.error) return show(out, [problem(m.error)]);
      if (!(stake > 0)) return show(out, [problem('The stake must be an amount above £0 and no more than £1,000,000, with at most two decimal places, such as 10.')]);
      if (!(bookPct >= 100 && bookPct <= 200)) return show(out, [problem('The book must be a percentage from 100 to 200, with at most two decimal places, such as 104.71.')]);
      var decs = m.prices.map(function (p) { return p.decimal; }), n = decs.length;
      var price = B.accumulator(decs), pays = stake * price, back = B.accumulatorReturn(bookPct / 100, n);
      if (price > MOST_ACCA) return show(out, [problem('These legs multiply to a price of more than ' + fixed(MOST_ACCA, 0) + ', beyond what this tool works with. Try fewer or shorter legs.')]);
      var shownPrice = N.decimals(price, 2);
      var lp = enough(decs, function (v) { return N.decimals(v.reduce(function (t, x) { return t * x; }, 1), 2) === shownPrice; });
      var pp = enough([price], function (v) { return N.decimals(stake * v[0], 2) === N.decimals(pays, 2); });
      var lines = sumLines('Price:', decs.map(function (d) { return fixed(d, lp); }).join(' × '), fixed(price, 2))
        .concat(sumLines('Pays:', pounds(stake) + ' × ' + fixed(price, pp), pounds(pays)))
        .concat(['', 'Each leg returns, on average,', '  ' + fixed(100 / bookPct * 100, 2) + 'p per £1', 'All ' + n + ' together: ' + fixed(back * 100, 2) + 'p per £1',
          'Lost on ' + pounds(stake) + ', on average: ' + pounds(stake * (1 - back))]);
      show(out, [mathsBox(lines), plain('An accumulator of ' + n + (n === 1 ? ' leg' : ' legs') + ' at ' + fixed(price, 2) + ' pays ' + pounds(pays) + ' on ' + pounds(stake) + ' if every leg wins. If each leg\'s market has a book of ' + fixed(bookPct, 2) +
        '% and its fair chances are in proportion, each £1 staked comes back as ' + fixed(back * 100, 2) + 'p on average: the bookmaker\'s share is taken once for every leg, not once for the bet.')]);
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
    run();
  }
  // Legs of an accumulator: one price or more, separated by commas.
  function readLegs(text) {
    var t = String(text).trim();
    if (t.indexOf(',') < 0 && !/\s/.test(t)) { var one = B.price(t); return one.error ? { error: one.error } : { prices: [one] }; }
    var m = readMarket(text);
    if (m.error && /at least two/.test(m.error)) return { error: 'Type the price of each leg, separated by commas: for example 1.91, 1.91, 1.91.' };
    return m;
  }

  // --- Expected goals, read the same way by every goals tool (Modules 6 to 9) -----
  // Up to three places, so Module 6's averages (such as 0.968) can be typed as the lesson shows them.
  function rate(text) { var t = String(text).trim(), n = Number(t); return /^\d+(\.\d{1,3})?$/.test(t) && n > 0 && n <= 6 ? n : NaN; }
  // An average is shown to the places it was typed with, two at least.
  function avg(text, n) { return fixed(n, Math.max(2, placesOf(String(text).trim()))); }
  var RATE_PROBLEM = 'Each average must be a number above 0 and no more than 6, with at most three decimal places, such as 1.5 or 0.968.';
  // A share typed as a percentage above 0 and below 100, at most one decimal place.
  function shareOf(text) { var t = String(text).trim(), n = Number(t); return /^\d{1,2}(\.\d)?$/.test(t) && n > 0 && n < 100 ? n / 100 : NaN; }

  // --- Modules 6 and 7: goals, the score grid and its markets ----------------
  function goalsTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Type the average number of goals you expect each team to score in this match (Module 6 works these out from a ratings model). The chances assume goals come independently of each other at those average rates: the Poisson model. They are the model\'s chances, not the true ones.'));
    var homeIn = field(form, 'Home team\'s average goals', '1.5');
    var awayIn = field(form, 'Away team\'s average goals', '1.1');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var lh = rate(homeIn.value), la = rate(awayIn.value);
      if (!(lh > 0) || !(la > 0)) return show(out, [problem(RATE_PROBLEM)]);
      var g = B.scoreGrid(lh, la), r = B.matchResult(lh, la), lines = [];
      [['Home', lh, homeIn.value], ['Away', la, awayIn.value]].forEach(function (team) {
        lines.push(team[0] + ' scores (average ' + avg(team[2], team[1]) + '):');
        var upTo = 0;
        for (var k = 0; k <= 4; k++) { var p = B.poisson(k, team[1]); upTo += p; lines.push('  ' + k + ': ' + pct(p)); }
        lines.push('  5 or more: ' + pct(1 - upTo));
      });
      lines.push('', 'Home win: ' + pct(r.home) + ', fair price ' + fixed(1 / r.home, 2), 'Draw: ' + pct(r.draw) + ', fair price ' + fixed(1 / r.draw, 2), 'Away win: ' + pct(r.away) + ', fair price ' + fixed(1 / r.away, 2), '');
      [0.5, 1.5, 2.5, 3.5, 4.5].forEach(function (line) { var u = B.under(line, lh, la); lines.push('Under ' + line.toFixed(1) + ': ' + pct(u) + '  Over: ' + pct(1 - u)); });
      var bts = B.bothScore(lh, la);
      lines.push('Both teams score: ' + pct(bts) + '  No: ' + pct(1 - bts), '', 'Most likely scores:');
      var scores = [];
      g.cells.forEach(function (row, h) { row.forEach(function (p, a) { scores.push({ h: h, a: a, p: p }); }); });
      scores.sort(function (x, y) { return y.p - x.p || x.h - y.h || x.a - y.a; });
      scores.slice(0, 5).forEach(function (sc) { lines.push('  ' + sc.h + '–' + sc.a + ': ' + pct(sc.p) + ', fair price ' + fixed(1 / sc.p, 2)); });
      show(out, [mathsBox(lines), plain('With ' + avg(homeIn.value, lh) + ' and ' + avg(awayIn.value, la) + ' goals expected, the model gives the home win ' + pct(r.home) + ', the draw ' + pct(r.draw) + ' and the away win ' + pct(r.away) +
        '. A fair price is 1 ÷ the chance; compare it with a bookmaker\'s price only as far as you trust the averages you typed.')]);
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
    run();
  }

  // --- Module 8: half-time/full-time ---------------------------------------------
  function htftTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Type each team\'s expected goals for the whole match, and the share of the goals you expect before half-time (Module 8 uses 45%). Each half is treated as its own Poisson match, the second not depending on the first. They are the model\'s chances, not the true ones.'));
    var homeIn = field(form, 'Home team\'s average goals', '1.62');
    var awayIn = field(form, 'Away team\'s average goals', '0.968');
    var shareIn = field(form, 'First half\'s share of the goals (%)', '45');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    var NAMES = ['Home', 'Draw', 'Away'];
    function run() {
      var lh = rate(homeIn.value), la = rate(awayIn.value), sh = shareOf(shareIn.value);
      if (!(lh > 0) || !(la > 0)) return show(out, [problem(RATE_PROBLEM)]);
      if (!(sh > 0)) return show(out, [problem('The first half\'s share must be a percentage above 0 and below 100, with at most one decimal place, such as 45.')]);
      var c = B.htft(lh, la, sh), lines = ['Half-time result:'];
      c.forEach(function (row, i) { lines.push('  ' + NAMES[i] + ': ' + pct(row[0] + row[1] + row[2])); });
      lines.push('', 'Half-time/full-time:');
      c.forEach(function (row, i) {
        row.forEach(function (p, j) { lines.push('  ' + NAMES[i] + '/' + NAMES[j].toLowerCase() + ': ' + pct(p) + ', fair price ' + fixed(1 / p, 2)); });
      });
      var dh = c[1][0], level = c[1][0] + c[1][1] + c[1][2];
      show(out, [mathsBox(lines), plain('Level at half-time ' + pct(level) + ' of the time; from there the home side goes on to win ' + pct(dh / level) + ' of the time, which is draw/home ÷ level at half-time. The nine results add up to 100%. A fair price is 1 ÷ the chance; it is only as good as the averages and the share you typed.')]);
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
    run();
  }

  // --- Module 9: Asian handicaps ------------------------------------------------------
  function asianTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Type the handicap on the side you back, in quarter goals (−0.75, 0, +0.5, +1.25), its price, and your stake. The handicap is added to that side\'s goals before the result is settled. The expected goals are optional: with them it also gives the model\'s chances and fair price.'));
    var lineIn = field(form, 'Handicap on your side', '-0.75');
    var priceIn = field(form, 'Price', '2.10');
    var stakeIn = field(form, 'Stake (£)', '10');
    var sideIn = field(form, 'Your side\'s average goals (optional)', '1.62');
    var otherIn = field(form, 'Other side\'s average goals (optional)', '0.968');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function readLine(text) {
      var t = String(text).trim().replace(/^\+/, '').replace(/^[−–]/, '-'), n = Number(t);
      return /^-?\d+(\.\d{1,2})?$/.test(t) && B.asianLine(n) && Math.abs(n) <= 5 ? n : NaN;
    }
    function signed(line) { return line > 0 ? '+' + line : line < 0 ? '−' + Math.abs(line) : '0'; }
    function run() {
      var line = readLine(lineIn.value), p = B.price(priceIn.value), stake = amount(stakeIn.value, 1e6);
      if (isNaN(line)) return show(out, [problem('The handicap must be a whole number of quarter goals between −5 and +5, such as −0.75, 0, +0.5 or +1.25.')]);
      if (p.error) return show(out, [problem(p.error)]);
      if (!(stake > 0)) return show(out, [problem('The stake must be an amount above £0 and no more than £1,000,000, with at most two decimal places, such as 10 or 2.50.')]);
      var d = p.decimal, quarter = Math.abs(Math.round(line * 4)) % 2 === 1;
      var places = enough([d], function (v) { return Math.abs(v[0] - d) < 1e-9; }), dt = fixed(d, places);
      var lines = [quarter ? 'A quarter line: half the stake at ' + signed(line + 0.25) + ', half at ' + signed(line - 0.25) + '.' : 'Handicap ' + signed(line) + ':'];
      for (var m = 3; m >= -3; m--) {
        var back = stake * B.asianReturn(line, m, d), label = m > 0 ? 'Wins by ' + m : m === 0 ? 'Draw' : 'Loses by ' + (-m);
        var parts2 = quarter ? [line + 0.25, line - 0.25] : [line], work = [];
        parts2.forEach(function (l) {
          var onText = quarter ? pounds(stake) + ' ÷ 2' : pounds(stake), x = m + l;
          if (x > 0) work.push(onText + ' × ' + dt); else if (x === 0) work.push(onText);
        });
        lines.push(label + ': ' + (work.length ? work.join(' + ') + ' = ' + pounds(back) : 'nothing back'));
      }
      var boxes = [mathsBox(lines)];
      var ls = rate(sideIn.value), lo = rate(otherIn.value), note = 'Settled on the final score: the amount back includes the stake where any of it is returned.';
      if (String(sideIn.value).trim() || String(otherIn.value).trim()) {
        if (!(ls > 0) || !(lo > 0)) return show(out, [problem(RATE_PROBLEM + ' Or leave both average-goals boxes empty.')]);
        var s = B.asianSplit(line, ls, lo), fair = B.asianFair(line, ls, lo), ev = s.won * d + s.pushed - 1;
        boxes.push(mathsBox(['On the model\'s chances:', 'Stake won: ' + pct(s.won), 'Stake back (push): ' + pct(s.pushed), 'Stake lost: ' + pct(s.lost), 'Fair price: ' + fixed(fair, 2), 'Per £1 at this price: ' + (ev < 0 ? '−' : '+') + pounds(Math.abs(ev))]));
        note += ' The model\'s fair price is the one at which £1 comes back as £1 on average; it is only as good as the averages you typed.';
      }
      boxes.push(plain(note));
      show(out, boxes);
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
    run();
  }

  // --- Module 10: staking ----------------------------------------------------------------
  function stakeTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Type your chance that the bet wins, its decimal price and your bankroll. The Kelly stake is the share of the bankroll that makes it grow fastest on average if your chance is right; if your chance is too high, it stakes too much. The losing-run figures are for a run of bets each with the same chance.'));
    var chanceIn = field(form, 'Your chance it wins (%)', '55');
    var priceIn = field(form, 'Decimal price', '2.00');
    var bankIn = field(form, 'Bankroll (£)', '1000');
    var betsIn = field(form, 'Number of bets', '1000');
    var runIn = field(form, 'Losing run (bets in a row)', '10');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var ct = String(chanceIn.value).trim(), chance = /^\d{1,2}(\.\d)?$/.test(ct) ? Number(ct) / 100 : NaN;
      var dtText = String(priceIn.value).trim(), d = /^\d{1,4}(\.\d{1,2})?$/.test(dtText) ? Number(dtText) : NaN;
      var bank = amount(bankIn.value, 1e7), bets = /^\d{1,5}$/.test(String(betsIn.value).trim()) ? Number(betsIn.value) : NaN, len = /^\d{1,3}$/.test(String(runIn.value).trim()) ? Number(runIn.value) : NaN;
      if (!(chance > 0 && chance < 1)) return show(out, [problem('Your chance must be a percentage above 0 and below 100, with at most one decimal place, such as 55.')]);
      if (!(d > 1 && d <= 1000)) return show(out, [problem('The price must be a decimal price above 1 and at most 1000, with at most two decimal places, such as 2.00. (Module 1 converts fractional prices.)')]);
      if (!(bank > 0)) return show(out, [problem('The bankroll must be an amount above £0 and no more than £10,000,000, with at most two decimal places.')]);
      if (!(bets >= 1 && bets <= 10000)) return show(out, [problem('The number of bets must be a whole number from 1 to 10,000.')]);
      if (!(len >= 1 && len <= 100)) return show(out, [problem('The losing run must be a whole number of bets from 1 to 100.')]);
      var cText = fixed(chance * 100, placesOf(ct)) + '%', dText = fixed(d, 2), edge = B.edge(chance, d);
      var edgeP = enough([edge], function (v) { return Math.abs(v[0] - edge) < 1e-9; });
      var edgeText = (edge < 0 ? '−' : '') + fixed(Math.abs(edge), edgeP);
      var lines = ['Edge: ' + cText + ' × ' + dText + ' − 1 = ' + edgeText];
      var boxes = [];
      if (!(edge > 0)) {
        lines.push('No edge on your chance, so Kelly stakes nothing.');
      } else {
        var k = B.kelly(chance, d);
        lines.push('Kelly share: ' + fixed(edge, edgeP) + ' ÷ (' + dText + ' − 1) = ' + pctAt(k, 1));
        lines.push('Kelly stake: ' + pounds(bank) + ' × ' + fixed(edge, edgeP) + ' ÷ ' + fixed(d - 1, 2) + ' = ' + pounds(bank * edge / (d - 1)));
        lines.push('Half Kelly: ' + pounds(bank * edge / (d - 1)) + ' ÷ 2 = ' + pounds(bank * edge / (d - 1) / 2));
        lines.push('', 'Typical growth per bet, if your chance is right:');
        [['Half Kelly', k / 2], ['Kelly', k], ['Twice Kelly', 2 * k]].forEach(function (s) {
          if (s[1] >= 1) { lines.push('  ' + s[0] + ': stakes the whole bankroll or more'); return; }
          var g = Math.exp(B.growth(s[1], chance, d)) - 1;
          lines.push('  ' + s[0] + ' (' + pctAt(s[1], 1) + '): ' + (g < 0 ? '−' : '+') + pctAt(Math.abs(g), 3));
        });
      }
      var hit = B.losingRun(bets, 1 - chance, len);
      lines.push('', len + ' or more losses in a row in ' + bets + ' bets: ' + (hit > 0 && hit < 0.0001 ? 'below 0.01%' : pctAt(hit, 2)));
      boxes.push(mathsBox(lines));
      boxes.push(plain('Kelly needs your true chance. If the chance you typed is higher than the true one, the stake is too big, and at twice Kelly a typical bankroll barely changes. Losing runs happen to every staking plan; the stake decides how much each one costs.'));
      show(out, boxes);
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
    run();
  }

  // --- Module 11: is the edge real? ------------------------------------------------
  function recordTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Type how many bets your record has, their average decimal price, and your profit per £1 staked as a percentage (3 means each £1 came back as £1.03; −2 means 98p). It compares the record with what bets with no edge do by luck alone. It treats the bets as all at the average price, which is close enough when the prices are similar.'));
    var betsIn = field(form, 'Number of bets', '1000');
    var priceIn = field(form, 'Average decimal price', '2.00');
    var roiIn = field(form, 'Profit per £1 staked (%)', '3');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var bt = String(betsIn.value).trim(), bets = /^\d{1,7}$/.test(bt) ? Number(bt) : NaN;
      var pt = String(priceIn.value).trim(), d = /^\d{1,4}(\.\d{1,2})?$/.test(pt) ? Number(pt) : NaN;
      var rt = String(roiIn.value).trim().replace(/^[−–]/, '-'), roi = /^-?\d{1,4}(\.\d)?$/.test(rt) ? Number(rt) / 100 : NaN;
      if (!(bets >= 10 && bets <= 1000000)) return show(out, [problem('The number of bets must be a whole number from 10 to 1,000,000.')]);
      if (!(d > 1 && d <= 1000)) return show(out, [problem('The average price must be a decimal price above 1 and at most 1000, with at most two decimal places, such as 2.00.')]);
      if (!(roi > -1 && roi <= 10)) return show(out, [problem('The profit per £1 must be a percentage above −100 and at most 1000, with at most one decimal place, such as 3 or −2.5.')]);
      var spread = B.roiSpread(d, bets), lines = ['Luck alone moves profit per £1 by about ±' + pctAt(spread, 2) + ' (one spread).'];
      if (roi > 0) {
        lines.push('Your record: ' + fixed(roi / spread, 2) + ' spreads above nothing.');
        lines.push('Bets with no edge do this well or better: ' + pctAt(B.luckChance(roi, d, bets), 1) + ' of the time.');
        lines.push('Bets for an edge of ' + pctAt(roi, 1) + ' to be two spreads clear: about ' + N.nearest(B.betsNeeded(roi, d, 2)).toLocaleString('en-GB') + '.');
      } else {
        lines.push('The record isn\'t above breaking even, so it gives no evidence of an edge.');
      }
      show(out, [mathsBox(lines), plain('These use the normal approximation, which is close once there are a few dozen winners. They measure luck against no edge at all; a bookmaker\'s margin makes the typical no-edge record a little below breaking even, so this is generous to the record.')]);
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
    run();
  }

  // --- Module 12: Kelly for several bets at once -------------------------------------
  function kellyMultiTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Type the chance of each bet winning and each bet\'s decimal price, in the same order, separated by commas. The bets must be on different events that don\'t affect each other, settled before you stake again. The share of Kelly scales every stake down (50 is half Kelly).'));
    var chanceIn = field(form, 'Chances (%)', '55, 55');
    var priceIn = field(form, 'Decimal prices', '2.00, 2.00');
    var shareIn = field(form, 'Share of Kelly (%)', '100');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function list(text, re) { var parts3 = String(text).split(',').map(function (x) { return x.trim(); }); return parts3.every(function (x) { return re.test(x); }) ? parts3.map(Number) : null; }
    function run() {
      var cs = list(chanceIn.value, /^\d{1,2}(\.\d)?$/), ds = list(priceIn.value, /^\d{1,4}(\.\d{1,2})?$/), st = String(shareIn.value).trim(), share = /^\d{1,3}$/.test(st) ? Number(st) / 100 : NaN;
      if (!cs || !cs.every(function (c) { return c > 0 && c < 100; })) return show(out, [problem('Type each chance as a percentage above 0 and below 100, with at most one decimal place, separated by commas: for example 55, 40.')]);
      if (!ds || !ds.every(function (d) { return d > 1 && d <= 1000; })) return show(out, [problem('Type each decimal price above 1 and at most 1000, with at most two decimal places, separated by commas: for example 2.00, 3.10.')]);
      if (cs.length !== ds.length) return show(out, [problem('Type one chance for each price: there are ' + cs.length + ' chances and ' + ds.length + ' prices.')]);
      if (cs.length > 8) return show(out, [problem('Type at most 8 bets.')]);
      if (!(share > 0 && share <= 1)) return show(out, [problem('The share of Kelly must be a whole percentage from 1 to 100.')]);
      var bets = cs.map(function (c, i) { return { p: c / 100, decimal: ds[i] }; }), f = B.multiKelly(bets), total = 0;
      var lines = ['Stakes together, at ' + pctAt(share, 0) + ' of Kelly:'];
      bets.forEach(function (b, i) {
        var own = Math.max(0, B.kelly(b.p, b.decimal)), together = f[i] * share;
        total += together;
        lines.push('Bet ' + (i + 1) + ' (' + fixed(cs[i], placesOf(String(cs[i]))) + '% at ' + fixed(b.decimal, 2) + '): Kelly alone ' + pctAt(own, 1) + '; stake ' + pctAt(together, 1));
      });
      lines.push('', 'Staked in all: ' + pctAt(total, 1) + ' of the bankroll');
      var g = B.multiGrowth(f.map(function (x) { return x * share; }), bets);
      lines.push('Typical growth per round, if the chances are right: ' + (g < 0 ? '−' : '+') + pctAt(Math.abs(Math.exp(g) - 1), 3));
      show(out, [mathsBox(lines), plain('Staked together, each bet gets a little less than its own Kelly stake, because they share one bankroll. A bet with no edge on your chances gets nothing. Bets that depend on each other, such as two bets on the same match, are not independent: treat them as one position, not as separate bets.')]);
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
    run();
  }

  // --- Module 13: exchanges ---------------------------------------------------------------------
  function exchangeTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Type a decimal price, a stake and the commission rate the exchange charges on net winnings in the market (its rules page gives it). It settles a back bet and a lay bet at that price, both ways.'));
    var priceIn = field(form, 'Decimal price', '3.00');
    var stakeIn = field(form, 'Stake (£)', '10');
    var commIn = field(form, 'Commission (%)', '5');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var pt = String(priceIn.value).trim(), d = /^\d{1,4}(\.\d{1,2})?$/.test(pt) ? Number(pt) : NaN;
      var stake = amount(stakeIn.value, 1e6), ct = String(commIn.value).trim(), c = /^\d{1,2}(\.\d)?$/.test(ct) ? Number(ct) / 100 : NaN;
      if (!(d > 1 && d <= 1000)) return show(out, [problem('The price must be a decimal price above 1 and at most 1000, with at most two decimal places, such as 3.00.')]);
      if (!(stake > 0)) return show(out, [problem('The stake must be an amount above £0 and no more than £1,000,000, with at most two decimal places, such as 10 or 2.50.')]);
      if (!(c >= 0 && c < 0.5)) return show(out, [problem('The commission must be a percentage from 0 to 49.9, with at most one decimal place, such as 5 or 2.')]);
      var dt = fixed(d, 2), st = pounds(stake), cText = fixed(c * 100, placesOf(ct)) + '%';
      var lines = [
        'Back ' + st + ' at ' + dt + ':',
        '  Wins: ' + st + ' × (' + dt + ' − 1) × (1 − ' + cText + ') = ' + pounds(stake * (d - 1) * (1 - c)) + ' profit',
        '  Loses: ' + st + ' lost',
        '  Break-even chance: 1 ÷ (1 + (' + dt + ' − 1) × (1 − ' + cText + ')) = ' + pctAt(B.breakEven(d, c), 2),
        '',
        'Lay ' + st + ' at ' + dt + ':',
        '  Selection loses: ' + st + ' × (1 − ' + cText + ') = ' + pounds(stake * (1 - c)) + ' profit',
        '  Selection wins: ' + st + ' × (' + dt + ' − 1) = ' + pounds(B.liability(stake, d)) + ' lost (the liability)',
      ];
      lines.push('  Break-even: the selection must lose ' + pctAt(1 / B.layAsBack(d, c), 2) + ' of the time');
      show(out, [mathsBox(lines), plain('Commission is charged only on net winnings in a market, so a losing bet pays none. A lay risks the liability to win the backer\'s stake, so its break-even chance is the share of the time the selection must lose.')]);
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
    run();
  }

  // --- Module 14: free bets ------------------------------------------------------------------------
  function decimalOf(text) { var t = String(text).trim(), d = /^\d{1,4}(\.\d{1,2})?$/.test(t) ? Number(t) : NaN; return d > 1 && d <= 1000 ? d : NaN; }
  function commissionOf(text) { var t = String(text).trim(), c = /^\d{1,2}(\.\d)?$/.test(t) ? Number(t) / 100 : NaN; return c >= 0 && c < 0.5 ? c : NaN; }
  var PRICE_PROBLEM = 'Each price must be a decimal price above 1 and at most 1000, with at most two decimal places, such as 6.00.';
  var COMMISSION_PROBLEM = 'The commission must be a percentage from 0 to 49.9, with at most one decimal place, such as 5 or 2.';
  function freeBetTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Type the free bet\'s stake and type, the bookmaker\'s price you back it at, and the book of that market: all its prices\' implied chances added up. The lay price, commission and qualifying bet are optional: with them it also works out the lay-off and the whole offer.'));
    var freeIn = field(form, 'Free bet stake (£)', '10');
    var typeIn = select(form, 'Type', [['snr', 'Stake not returned'], ['sr', 'Stake returned']], 'snr');
    var backIn = field(form, 'Back price (bookmaker)', '6.00');
    var bookIn = field(form, 'Book of that market (%)', '105');
    var layIn = field(form, 'Lay price (exchange, optional)', '6.20');
    var commIn = field(form, 'Commission (%)', '5');
    var qStakeIn = field(form, 'Qualifying bet stake (£, optional)', '10');
    var qBackIn = field(form, 'Qualifying back price', '2.10');
    var qLayIn = field(form, 'Qualifying lay price', '2.16');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function filled(input) { return String(input.value).trim() !== ''; }
    function run() {
      var F = amount(freeIn.value, 1e5), sr = typeIn.value === 'sr', b = decimalOf(backIn.value);
      var bt0 = String(bookIn.value).trim(), book = /^\d{3}(\.\d)?$/.test(bt0) ? Number(bt0) / 100 : NaN;
      if (!(F > 0)) return show(out, [problem('The free bet stake must be an amount above £0 and no more than £100,000, with at most two decimal places.')]);
      if (isNaN(b)) return show(out, [problem(PRICE_PROBLEM)]);
      if (!(book >= 1 && book <= 2)) return show(out, [problem('The book must be a percentage from 100 to 200, with at most one decimal place, such as 105. A bookmaker\'s book is usually above 100%.')]);
      var Ft = pounds(F), bt = fixed(b, 2), bookT = fixed(book * 100, placesOf(bt0)) + '%';
      var p = B.fairInProportion(b, book), value = sr ? B.freeBetValueReturned(F, b, p) : B.freeBetValue(F, b, p);
      var lines = [
        'Fair chance: 1 ÷ (' + bt + ' × ' + bookT + ') = ' + pctAt(p, 2),
        'Value: ' + Ft + ' × ' + (sr ? bt : '(' + bt + ' − 1)') + ' ÷ (' + bt + ' × ' + bookT + ') = ' + pounds(value),
        'That is ' + pctAt(value / F, 1) + ' of the free bet.'
      ];
      var boxes = [mathsBox(lines)], notes = ['The value is the pay-out times the fair chance, with the bookmaker\'s margin taken out in proportion to the prices. ' + (sr ? 'A stake-returned free bet pays the stake back too, so it\'s worth close to its stake at any price, less the margin.' : 'A stake-not-returned free bet loses the stake from the pay-out, so it keeps more of its value at longer prices.')];
      var kept = null;
      if (filled(layIn)) {
        var l = decimalOf(layIn.value), c = commissionOf(commIn.value);
        if (isNaN(l)) return show(out, [problem(PRICE_PROBLEM + ' Or leave the lay price empty.')]);
        if (isNaN(c)) return show(out, [problem(COMMISSION_PROBLEM)]);
        var lt = fixed(l, 2), ct = fixed(c * 100, placesOf(String(commIn.value).trim())) + '%', top = Ft + ' × ' + (sr ? bt : '(' + bt + ' − 1)');
        var lay = sr ? B.equalLay(F, b, l, c) : B.freeLayStake(F, b, l, c);
        kept = lay * (1 - c);
        boxes.push(mathsBox([
          'Lay stake: ' + top + ' ÷ (' + lt + ' − ' + ct + ') = ' + pounds(lay),
          'Liability: ' + pounds(lay * (l - 1)),
          'Kept either way: ' + top + ' ÷ (' + lt + ' − ' + ct + ') × (1 − ' + ct + ') = ' + pounds(kept),
          'That is ' + pctAt(kept / F, 1) + ' of the free bet.'
        ]));
        if (filled(qStakeIn)) {
          var S = amount(qStakeIn.value, 1e5), qb = decimalOf(qBackIn.value), ql = decimalOf(qLayIn.value);
          if (!(S > 0)) return show(out, [problem('The qualifying stake must be an amount above £0 and no more than £100,000, with at most two decimal places, or left empty.')]);
          if (isNaN(qb) || isNaN(ql)) return show(out, [problem(PRICE_PROBLEM)]);
          var St = pounds(S), qbt = fixed(qb, 2), qlt = fixed(ql, 2), qLay = B.equalLay(S, qb, ql, c), result = B.equalLayResult(S, qb, ql, c);
          boxes.push(mathsBox([
            'Qualifying lay: ' + St + ' × ' + qbt + ' ÷ (' + qlt + ' − ' + ct + ') = ' + pounds(qLay),
            'Qualifying bet, either way: ' + St + ' × ' + qbt + ' ÷ (' + qlt + ' − ' + ct + ') × (1 − ' + ct + ') − ' + St + ' = ' + (result < 0 ? '−' : '') + pounds(Math.abs(result)),
            'Whole offer, laid off: about ' + (kept + result < 0 ? '−' : '') + pounds(Math.abs(kept + result))
          ]));
        }
        notes.push('Laying off fixes the result once both bets are matched; until the lay is matched, its price can move. The liability must be in your exchange account to place the lay.');
      }
      notes.push('An offer is worth a fixed amount, once, under its terms; read them for the minimum price and expiry.');
      boxes.push(plain(notes.join(' ')));
      show(out, boxes);
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
    run();
  }

  // --- Module 15: hedging and cash-out ---------------------------------------------------------
  function hedgeTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'For a back bet you already have: type its stake and price, the exchange\'s lay price now, and its commission. A cash-out offer from the bookmaker is optional. It gives the lay that makes the result the same either way, and compares a cash-out with that and with a fair value.'));
    var stakeIn = field(form, 'Stake (£)', '10');
    var backIn = field(form, 'Price you backed at', '5.00');
    var layIn = field(form, 'Lay price now', '2.52');
    var commIn = field(form, 'Commission (%)', '5');
    var cashIn = field(form, 'Cash-out offer (£, optional)', '18');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var S = amount(stakeIn.value, 1e6), b = decimalOf(backIn.value), l = decimalOf(layIn.value), c = commissionOf(commIn.value);
      if (!(S > 0)) return show(out, [problem('The stake must be an amount above £0 and no more than £1,000,000, with at most two decimal places.')]);
      if (isNaN(b) || isNaN(l)) return show(out, [problem(PRICE_PROBLEM)]);
      if (isNaN(c)) return show(out, [problem(COMMISSION_PROBLEM)]);
      var cashText = String(cashIn.value).trim(), cash = cashText ? amount(cashText, 1e9) : null;
      if (cashText && !(cash >= 0)) return show(out, [problem('The cash-out offer must be an amount in pounds, with at most two decimal places, or left empty.')]);
      var St = pounds(S), bt = fixed(b, 2), lt = fixed(l, 2), ct = fixed(c * 100, placesOf(String(commIn.value).trim())) + '%';
      var h = B.equalLay(S, b, l, c), result = B.equalLayResult(S, b, l, c), fair = S * b / l;
      var lines = [
        'Lay stake: ' + St + ' × ' + bt + ' ÷ (' + lt + ' − ' + ct + ') = ' + pounds(h),
        'Either way: ' + St + ' × ' + bt + ' ÷ (' + lt + ' − ' + ct + ') × (1 − ' + ct + ') − ' + St + ' = ' + (result < 0 ? '−' : '') + pounds(Math.abs(result)),
        '',
        'Fair cash-out (return) at the lay price\'s chance:',
        '  ' + St + ' × ' + bt + ' ÷ ' + lt + ' = ' + pounds(fair)
      ];
      if (cash !== null) {
        lines.push('', 'Cash-out offer: ' + pounds(cash) + ' back, ' + pctAt(cash / fair, 1) + ' of fair');
        lines.push('Hedging on the exchange: ' + pounds(S + result) + ' back either way');
      }
      show(out, [mathsBox(lines), plain('A hedge or a cash-out swaps an uncertain result for a certain one. At fair prices that changes nothing on average; the cost is the gap between prices, commission, and any margin in a cash-out offer.')]);
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
    run();
  }

  // --- Module 16: in-play --------------------------------------------------------------------------
  function inPlayTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Type each team\'s expected goals for the whole match, the minutes played (0 to 90), the score, and the first half\'s share of the goals (Module 8 uses 45%). The goals still to come are treated as Poisson at the share of each average that is left. They are the model\'s chances, not the true ones.'));
    var homeIn = field(form, 'Home team\'s average goals', '1.62');
    var awayIn = field(form, 'Away team\'s average goals', '0.968');
    var minIn = field(form, 'Minutes played', '35');
    var hgIn = field(form, 'Home goals so far', '1');
    var agIn = field(form, 'Away goals so far', '0');
    var shareIn = field(form, 'First half\'s share of the goals (%)', '45');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function whole(text, most) { var t = String(text).trim(); return /^\d{1,2}$/.test(t) && Number(t) <= most ? Number(t) : NaN; }
    function run() {
      var lh = rate(homeIn.value), la = rate(awayIn.value), m = whole(minIn.value, 90), hg = whole(hgIn.value, 20), ag = whole(agIn.value, 20), sh = shareOf(shareIn.value);
      if (!(lh > 0) || !(la > 0)) return show(out, [problem(RATE_PROBLEM)]);
      if (isNaN(m)) return show(out, [problem('The minutes played must be a whole number from 0 to 90.')]);
      if (isNaN(hg) || isNaN(ag)) return show(out, [problem('Each team\'s goals so far must be a whole number from 0 to 20.')]);
      if (!(sh > 0)) return show(out, [problem('The first half\'s share must be a percentage above 0 and below 100, with at most one decimal place, such as 45.')]);
      var left = m <= 45 ? (1 - sh) + sh * (45 - m) / 45 : (1 - sh) * (90 - m) / 45, r = B.inPlay(lh, la, left, hg - ag);
      var lines = [
        'Share of the goals still to come: ' + pctAt(left, 1),
        'Expected goals still to come: home ' + fixed(left * lh, 3) + ', away ' + fixed(left * la, 3),
        '',
        'Final result from ' + hg + '–' + ag + ' after ' + m + ' minutes:',
        '  Home win: ' + pct(r.home) + (r.home > 0 ? ', fair price ' + fixed(1 / r.home, 2) : ''),
        '  Draw: ' + pct(r.draw) + (r.draw > 0 ? ', fair price ' + fixed(1 / r.draw, 2) : ''),
        '  Away win: ' + pct(r.away) + (r.away > 0 ? ', fair price ' + fixed(1 / r.away, 2) : '')
      ];
      show(out, [mathsBox(lines), plain('As the clock runs, fewer goals are still to come, so the score so far counts for more. The model leaves out red cards, injuries and teams changing how they play when ahead or behind.')]);
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
    run();
  }

  T.register('odds', oddsTool);
  T.register('acca', accaTool);
  T.register('goals', goalsTool);
  T.register('book', bookTool);
  T.register('fair', fairTool);
  T.register('htft', htftTool);
  T.register('asian', asianTool);
  T.register('stake', stakeTool);
  T.register('record', recordTool);
  T.register('kellymulti', kellyMultiTool);
  T.register('exchange', exchangeTool);
  T.register('freebet', freeBetTool);
  T.register('hedge', hedgeTool);
  T.register('inplay', inPlayTool);
})();
