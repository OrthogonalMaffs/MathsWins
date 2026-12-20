/* MathsWins horse racing tools: the calculators at the end of Horse Racing
 * Maths modules.
 *
 * Each tool registers itself with the course-neutral runner,
 * /assets/lesson-tools.js (window.mwLessonTools), which draws it in its
 * lesson's <section class="tool"> and gives it the shared building blocks
 * (window.mwLessonTools.parts). Racing arithmetic is /assets/racing-engine.js
 * (window.mwRacing, checked by scripts/test-racing-engine.js); prices, the
 * book, stakes and luck are /assets/betting-engine.js (window.mwBetting,
 * checked by scripts/test-betting-engine.js). Every figure is rounded by the
 * one rule in /assets/tool-numbers.js (window.mwNumbers). This file only reads
 * the inputs and shows the working, and scripts/test-racing-tools.js checks
 * that every line of it gives the result it shows. Everything the learner
 * types is shown with textContent, never as HTML. Nothing is stored or sent.
 *
 * Tools: rprice (Module 1), rbook (Module 2), eachway (Module 3), rplace
 * (Module 4), rule4 (Module 5), deadheat (Module 6), sp (Module 7), dutch
 * (Module 8), tricast (Module 9), multiples (Module 10), pool (Module 11),
 * rseason (Module 12).
 */
(function () {
  'use strict';
  var B = window.mwBetting, R = window.mwRacing, N = window.mwNumbers, T = window.mwLessonTools;
  if (!B || !R || !T) return;
  var parts = T.parts;
  var el = parts.el, field = parts.field, button = parts.button, mathsBox = parts.mathsBox,
    plain = parts.plain, problem = parts.problem, show = parts.show, fixed = parts.fixed,
    pounds = parts.pounds, amount = parts.amount, number = parts.number, sumLines = parts.sumLines,
    select = parts.select, grouped = parts.grouped;

  // --- Shared by the tools below ----------------------------------------------
  function form(ui, help) {
    var f = el('form', 'tool-form');
    f.appendChild(el('p', 'tool-help', help));
    return f;
  }
  function finish(ui, f, run) {
    button(f, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(f); ui.appendChild(out);
    f.addEventListener('submit', function (e) { e.preventDefault(); run(out); });
    run(out);
  }
  var STAKE_PROBLEM = 'The stake must be an amount above £0 and no more than £1,000,000, with at most two decimal places, such as 10 or 2.50.';
  function stakeOf(text) { return amount(text, 1e6); }
  // A price as shown: the fraction typed, or the decimal to two places.
  function shown(p) { return p.kind === 'fractional' ? p.num + '/' + p.den : fixed(p.decimal, 2); }
  // Its implied chance as working: b ÷ (a + b) for a fraction, 1 ÷ d for a decimal.
  function impliedWorking(p) { return p.kind === 'fractional' ? p.den + ' ÷ (' + p.num + ' + ' + p.den + ')' : '1 ÷ ' + fixed(p.decimal, 2); }
  // Profit on a stake as working: stake × a ÷ b, or stake × (d − 1).
  function profitWorking(stake, p) { return p.kind === 'fractional' ? pounds(stake) + ' × ' + p.num + ' ÷ ' + p.den : pounds(stake) + ' × (' + fixed(p.decimal, 2) + ' − 1)'; }
  // A stake times the decimal price, as working: stake × (a + b) ÷ b, or stake × d.
  function returnsWorking(stake, p) { return p.kind === 'fractional' ? pounds(stake) + ' × (' + p.num + ' + ' + p.den + ') ÷ ' + p.den : pounds(stake) + ' × ' + fixed(p.decimal, 2); }
  function pc(x, places) { return N.percent(x, places); }
  // The fewest places (from `least`) at which `ok`, given the figures as they
  // would be shown at that many places, says the working gives its result.
  function enough(values, ok, least) {
    for (var p = least === undefined ? 2 : least; p < 12; p++) {
      var at = values.map(function (v) { return Number(N.decimals(v, p)); });
      if (ok(at, p)) return p;
    }
    return 12;
  }
  // Working from shown figures gives the result shown: the same at `places`, and
  // not on a half (which binary arithmetic could round either way).
  function same(a, b, places) {
    var x = Math.abs(a) * Math.pow(10, places);
    return Math.abs(x - Math.floor(x) - 0.5) > 1e-6 && N.decimals(a, places) === N.decimals(b, places);
  }
  // A line of working, or the result alone where no number of places makes the
  // working give it (enough() found none).
  function sumOr(q, label, working, result) { return q < 12 ? sumLines(label, working, result) : [label + ' ' + result]; }
  // Prices separated by commas: { prices } or { error }.
  function readPrices(text, least, most, what) {
    var t = String(text).trim(), bits = (t.indexOf(',') >= 0 ? t.split(',') : t.split(/\s+/)).map(function (b) { return b.trim(); }).filter(Boolean);
    if (bits.length < least) return { error: 'Type at least ' + least + ' prices, separated by commas: for example ' + what + '.' };
    if (bits.length > most) return { error: 'This tool takes at most ' + most + ' prices.' };
    var prices = [];
    for (var i = 0; i < bits.length; i++) {
      var p = B.price(bits[i]);
      if (p.error) return { error: 'Price ' + (i + 1) + ' ("' + bits[i] + '"): ' + p.error };
      prices.push(p);
    }
    return { prices: prices };
  }
  function decimalsOf(prices) { return prices.map(function (p) { return p.decimal; }); }
  function whole(text, least, most) { var n = number(text, most); return n === Math.floor(n) && n >= least ? n : NaN; }
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }

  // --- Module 1: reading a racing price ----------------------------------------
  function rpriceTool(ui) {
    var f = form(ui, 'Type a price as a fraction (5/2, 11/4, evens) or a decimal (3.75). The profit and returns are for a bet that wins at this price.');
    var priceIn = field(f, 'Price', '11/4');
    var stakeIn = field(f, 'Stake (£)', '10');
    finish(ui, f, function (out) {
      var p = B.price(priceIn.value), stake = stakeOf(stakeIn.value);
      if (p.error) return show(out, [problem(p.error)]);
      if (!(stake > 0)) return show(out, [problem(STAKE_PROBLEM)]);
      var d = p.decimal, imp = pc(B.implied(d), 2), prof = pounds(B.profit(stake, d)), ret = pounds(B.returns(stake, d));
      var lines = [];
      if (p.kind === 'fractional') {
        var dp = enough([d], function (v, q) { return Math.abs(v[0] - d) < 1e-9 || q >= 3; }, 0);
        var dec = fixed(d, dp);
        lines = lines.concat(Math.abs(Number(N.decimals(d, dp)) - d) < 1e-9 ? sumLines('Decimal:', p.num + ' ÷ ' + p.den + ' + 1', dec) : ['Decimal:  about ' + dec]);
      }
      lines = lines.concat(sumLines('Implied:', impliedWorking(p), imp))
        .concat(sumLines('Profit:', profitWorking(stake, p), prof))
        .concat(sumLines('Returns:', pounds(stake) + ' + ' + prof, ret));
      show(out, [mathsBox(lines), plain(shown(p) + ' breaks even if the horse wins ' + imp + ' of the time. A winning ' + pounds(stake) + ' bet makes ' + prof + ' profit, ' + ret + ' back in all, stake included.')]);
    });
  }

  // --- Module 2: the book on a race ---------------------------------------------
  function rbookTool(ui) {
    var f = form(ui, 'Type the price of every runner in the race, separated by commas. The fair chances take the margin out in proportion, which assumes the prices are the only information about the runners.');
    var pricesIn = field(f, 'Prices', '5/2, 7/2, 4/1, 6/1, 8/1, 10/1, 14/1, 20/1');
    finish(ui, f, function (out) {
      var m = readPrices(pricesIn.value, 2, 40, '5/2, 7/2, 4/1');
      if (m.error) return show(out, [problem(m.error)]);
      var decs = decimalsOf(m.prices), bk = B.book(decs), lines = [];
      m.prices.forEach(function (p, i) { lines = lines.concat(sumLines((i + 1) + ': ' + shown(p), impliedWorking(p), pc(1 / p.decimal, 2))); });
      lines.push('Book (added up): ' + pc(bk, 2));
      if (bk < 1) return show(out, [mathsBox(lines), plain('These prices add up to less than 100%, so they are not one bookmaker\'s prices on a whole race. Check every runner is included.')]);
      var mg = B.margin(decs);
      var mp = enough([bk - 1, bk], function (v) { return same(v[0] / v[1], mg, 4); }, 4);
      lines = lines.concat(sumLines('Overround:', pc(bk, 2) + ' − 100%', pc(bk - 1, 2)))
        .concat(sumOr(mp, 'Margin:', pc(bk - 1, mp - 2) + ' ÷ ' + pc(bk, mp - 2), pc(mg, 2)))
        .concat(['', 'Fair chances, in proportion:']);
      var fair = B.fairProportional(decs);
      m.prices.forEach(function (p, i) {
        var fp = enough([1 / p.decimal, bk], function (v) { return same(v[0] / v[1], fair[i], 4); }, 4);
        lines = lines.concat(sumOr(fp, (i + 1) + ':', pc(1 / p.decimal, fp - 2) + ' ÷ ' + pc(bk, fp - 2), pc(fair[i], 2)));
      });
      show(out, [mathsBox(lines), plain('The ' + m.prices.length + ' prices add up to ' + pc(bk, 2) + ': an overround of ' + pc(bk - 1, 2) + ' and a margin of ' + pc(mg, 2) + ' of the stakes. Divided by the book, the implied chances become fair chances that add up to 100%.')]);
    });
  }

  // --- Module 3: each-way --------------------------------------------------------
  function eachwayTool(ui) {
    var f = form(ui, 'An each-way bet is two bets of the same stake: one to win, one to be placed. The place terms come from the number of runners and the kind of race; on course they are the Tattersalls rules, off course the terms most bookmakers use. A bookmaker may offer other terms.');
    var priceIn = field(f, 'Price', '10/1');
    var unitIn = field(f, 'Stake on each part (£)', '5');
    var runnersIn = field(f, 'Runners', '10');
    var handicapIn = select(f, 'Handicap?', [['no', 'No'], ['yes', 'Yes']], 'no');
    var termsIn = select(f, 'Terms', [['tattersalls', 'On course (Tattersalls)'], ['off', 'Off course (customary)']], 'tattersalls');
    var placeIn = select(f, 'The horse finished', [[1, '1st'], [2, '2nd'], [3, '3rd'], [4, '4th'], [0, 'Unplaced']], 1);
    finish(ui, f, function (out) {
      var p = B.price(priceIn.value), unit = stakeOf(unitIn.value), runners = whole(runnersIn.value, 1, 40);
      if (p.error) return show(out, [problem(p.error)]);
      if (!(unit > 0)) return show(out, [problem(STAKE_PROBLEM)]);
      if (!(runners >= 2)) return show(out, [problem('Runners must be a whole number from 2 to 40.')]);
      if (p.kind !== 'fractional') return show(out, [problem('Type the price as a fraction, such as 10/1: each-way place terms are a fraction of the odds.')]);
      var terms = R.eachWayTerms(runners, handicapIn.value === 'yes', termsIn.value);
      if (terms.winOnly) return show(out, [problem('With ' + runners + ' runners there is no each-way bet: the rules pay only the winner.')]);
      var position = Number(placeIn.value), fr = terms.fraction, res = R.eachWay(unit, p.num, p.den, terms, position, 0);
      var pn = p.num * fr[0], pd = p.den * fr[1], g = gcd(pn, pd); pn /= g; pd /= g;
      var lines = ['Terms: ' + fr[0] + '/' + fr[1] + ' the odds, ' + terms.places + ' places'];
      lines = lines.concat(sumLines('Staked:', pounds(unit) + ' × 2', pounds(res.staked)));
      lines = lines.concat(sumLines('Place odds:', p.num + '/' + p.den + ' × ' + fr[0] + '/' + fr[1], pn + '/' + pd));
      var winProfit = B.profit(unit, p.decimal), placeProfit = B.profit(unit, pn / pd + 1);
      if (position === 1) {
        lines = lines.concat(sumLines('Win part:', pounds(unit) + ' × ' + p.num + ' ÷ ' + p.den, pounds(winProfit)))
          .concat(sumLines('  back:', pounds(winProfit) + ' + ' + pounds(unit), pounds(res.win)));
      } else lines.push('Win part: lost');
      if (res.place > 0) {
        lines = lines.concat(sumLines('Place part:', pounds(unit) + ' × ' + pn + ' ÷ ' + pd, pounds(placeProfit)))
          .concat(sumLines('  back:', pounds(placeProfit) + ' + ' + pounds(unit), pounds(res.place)));
      } else lines.push('Place part: lost');
      if (res.win > 0 && res.place > 0) {
        var tp = enough([res.win, res.place], function (v) { return same(v[0] + v[1], res.total, 2); }, 2);
        lines = lines.concat(sumOr(tp, 'Back in all:', '£' + fixed(res.win, tp) + ' + £' + fixed(res.place, tp), pounds(res.total)));
      }
      var words = position === 0 || position > terms.places ? 'Unplaced, both parts lose: ' + pounds(res.staked) + ' lost.' :
        'Back in all: ' + pounds(res.total) + ' for ' + pounds(res.staked) + ' staked' + (res.total < res.staked ? ', less than the stake: placed at short place odds, an each-way bet can lose money.' : '.');
      show(out, [mathsBox(lines), plain(words)]);
    });
  }

  // --- Module 4: chances of a place --------------------------------------------
  function rplaceTool(ui) {
    var f = form(ui, 'Type every runner\'s price, separated by commas. The win chances are the prices with the margin taken out in proportion; the place chances share each later place among the runners left in proportion to their win chances (the Harville model). The model tends to overstate favourites\' chances of a place and understate outsiders\'.');
    var pricesIn = field(f, 'Prices', '5/2, 7/2, 4/1, 6/1, 8/1, 10/1, 14/1, 20/1');
    var placesIn = select(f, 'Places paid', [[2, '2'], [3, '3'], [4, '4']], 3);
    finish(ui, f, function (out) {
      var m = readPrices(pricesIn.value, 3, 16, '5/2, 7/2, 4/1');
      if (m.error) return show(out, [problem(m.error)]);
      var places = Number(placesIn.value);
      if (places >= m.prices.length) return show(out, [problem('Places paid must be fewer than the runners.')]);
      var decs = decimalsOf(m.prices), win = B.fairProportional(decs), placed = R.placeChances(win, places);
      var lines = ['Book: ' + pc(B.book(decs), 2), 'Runner: win, placed (first ' + places + ')'];
      m.prices.forEach(function (p, i) { lines.push((i + 1) + ': ' + shown(p) + '  ' + pc(win[i], 2) + ', ' + pc(placed[i], 2)); });
      show(out, [mathsBox(lines), plain('Together the place chances add up to ' + places + ' whole horses, because ' + places + ' horses are placed in every race. Compare each with the chance the place odds imply to see whether the place part is priced above or below the model.')]);
    });
  }

  // --- Module 5: Rule 4 ----------------------------------------------------------
  function bandLabel(b) {
    var to = b.to[0] + '/' + b.to[1];
    return (b.from ? b.from[0] + '/' + b.from[1] + ' to ' + to : to + ' or shorter') + ': ' + b.pence + 'p';
  }
  var BANDS = R.RULE4.map(function (b, i) { return [i, bandLabel(b)]; }).concat([['off', 'Longer than 14/1: 0p']]);
  function rule4Tool(ui) {
    var f = form(ui, 'Choose the price band of each withdrawn horse from the Tattersalls Rule 4(C) table. The deduction comes off the winnings, not the stake, and only from bets struck at a fixed price before the withdrawal.');
    var priceIn = field(f, 'Your winner\'s price', '4/1');
    var stakeIn = field(f, 'Stake (£)', '10');
    var first = select(f, 'First horse withdrawn', BANDS, 12);
    var second = select(f, 'Second horse withdrawn', [['none', 'None']].concat(BANDS), 'none');
    finish(ui, f, function (out) {
      var p = B.price(priceIn.value), stake = stakeOf(stakeIn.value);
      if (p.error) return show(out, [problem(p.error)]);
      if (!(stake > 0)) return show(out, [problem(STAKE_PROBLEM)]);
      var pick = function (v) { return v === 'off' ? 0 : v === 'none' ? null : R.RULE4[Number(v)].pence; };
      var ds = [pick(first.value), pick(second.value)].filter(function (x) { return x !== null; });
      var added = ds.reduce(function (t, x) { return t + x; }, 0), total = R.rule4Total(ds);
      var profit = B.profit(stake, p.decimal), after = R.afterRule4(profit, total), back = after + stake;
      var lines = sumLines('Winnings:', profitWorking(stake, p), pounds(profit));
      lines = lines.concat(ds.length > 1 ? sumLines('Deductions:', ds.map(function (x) { return x + 'p'; }).join(' + '), added + 'p') : ['Deduction: ' + added + 'p']);
      if (added > total) lines.push('At most ' + total + 'p in the pound');
      var ap = enough([profit], function (v) { return same(v[0] * (100 - total) / 100, after, 2); }, 2);
      lines = lines.concat(sumOr(ap, 'Kept:', '£' + fixed(profit, ap) + ' × (100 − ' + total + ') ÷ 100', pounds(after)))
        .concat(sumLines('Returns:', pounds(after) + ' + ' + pounds(stake), pounds(back)));
      show(out, [mathsBox(lines), plain('A deduction of ' + total + 'p in the pound leaves ' + pounds(after) + ' of the ' + pounds(profit) + ' winnings; with the stake, ' + pounds(back) + ' comes back. A bet at the Starting Price has no deduction: the SP is returned on the race as it was run.')]);
    });
  }

  // --- Module 6: dead heats --------------------------------------------------------
  function deadheatTool(ui) {
    var f = form(ui, 'When horses tie for the last place a bet pays on, the stake is divided by the number tied and multiplied by the places left to share, and that part is paid at full odds (Tattersalls Rule 10). The rest of the stake is lost.');
    var priceIn = field(f, 'Price', '6/1');
    var stakeIn = field(f, 'Stake (£)', '10');
    var tiedIn = field(f, 'Horses tied', '2');
    var paidIn = field(f, 'Places left among them', '1');
    finish(ui, f, function (out) {
      var p = B.price(priceIn.value), stake = stakeOf(stakeIn.value), tied = whole(tiedIn.value, 2, 20), paid = whole(paidIn.value, 1, 19);
      if (p.error) return show(out, [problem(p.error)]);
      if (!(stake > 0)) return show(out, [problem(STAKE_PROBLEM)]);
      if (!(tied >= 2)) return show(out, [problem('Horses tied must be a whole number from 2 to 20.')]);
      if (!(paid >= 1 && paid < tied)) return show(out, [problem('Places left among them must be a whole number from 1 to one fewer than the horses tied.')]);
      var frac = p.kind === 'fractional', dh = R.deadHeat(stake, frac ? p.num : p.decimal - 1, frac ? p.den : 1, tied, paid);
      var profit = dh.returns - dh.share;
      // Worked from the stake itself, so no rounded share is used as working.
      var counted = pounds(stake) + ' × ' + paid + ' ÷ ' + tied, shareShown = pounds(dh.share);
      var lines = sumLines('Stake counted:', counted, shareShown)
        .concat(sumLines('Winnings:', counted + (frac ? ' × ' + p.num + ' ÷ ' + p.den : ' × (' + fixed(p.decimal, 2) + ' − 1)'), pounds(profit)))
        .concat(sumLines('Returns:', counted + (frac ? ' × (' + p.num + ' + ' + p.den + ') ÷ ' + p.den : ' × ' + fixed(p.decimal, 2)), pounds(dh.returns)));
      var full = B.returns(stake, p.decimal);
      show(out, [mathsBox(lines), plain('Of the ' + pounds(stake) + ' stake, ' + shareShown + ' is settled at ' + shown(p) + ' and the rest is lost: ' + pounds(dh.returns) + ' back, against ' + pounds(full) + ' without the dead heat.')]);
    });
  }

  // --- Module 7: an early price against the SP -------------------------------------
  function spTool(ui) {
    var f = form(ui, 'Type the price you took and the Starting Price the horse went off at. A bet at a fixed price is paid at that price; a bet at SP is paid at the SP.');
    var earlyIn = field(f, 'Price you took', '5/1');
    var spIn = field(f, 'Starting Price', '4/1');
    var stakeIn = field(f, 'Stake (£)', '10');
    finish(ui, f, function (out) {
      var a = B.price(earlyIn.value), s = B.price(spIn.value), stake = stakeOf(stakeIn.value);
      if (a.error) return show(out, [problem('Price you took: ' + a.error)]);
      if (s.error) return show(out, [problem('Starting Price: ' + s.error)]);
      if (!(stake > 0)) return show(out, [problem(STAKE_PROBLEM)]);
      var pa = B.profit(stake, a.decimal), ps = B.profit(stake, s.decimal);
      var lines = sumLines('At ' + shown(a) + ':', profitWorking(stake, a), pounds(pa))
        .concat(sumLines('At SP ' + shown(s) + ':', profitWorking(stake, s), pounds(ps)));
      var hi = Math.max(pa, ps), lo = Math.min(pa, ps);
      var dp = enough([hi, lo], function (v) { return same(v[0] - v[1], hi - lo, 2); }, 2);
      lines = lines.concat(sumOr(dp, 'Difference:', '£' + fixed(hi, dp) + ' − £' + fixed(lo, dp), pounds(hi - lo)))
        .concat(['']).concat(sumLines('Implied ' + shown(a) + ':', impliedWorking(a), pc(1 / a.decimal, 2)))
        .concat(sumLines('Implied ' + shown(s) + ':', impliedWorking(s), pc(1 / s.decimal, 2)));
      var words = Math.abs(pa - ps) < 0.005 ? 'Both prices pay the same profit, ' + pounds(pa) + '.' :
        (pa > ps ? 'The price you took pays ' + pounds(hi - lo) + ' more profit than a bet at SP: the price shortened after you bet.' :
          'A bet at SP would have paid ' + pounds(hi - lo) + ' more profit: the price drifted after you bet.');
      show(out, [mathsBox(lines), plain(words)]);
    });
  }

  // --- Module 8: several runners (dutching) ----------------------------------------
  function dutchTool(ui) {
    var f = form(ui, 'Type the prices of the runners you want to back, separated by commas, and the total to stake. Each stake is in proportion to its runner\'s implied chance, to the penny, so whichever of them wins pays about the same. If none of them wins, every stake is lost.');
    var pricesIn = field(f, 'Prices', '3/1, 4/1, 6/1');
    var totalIn = field(f, 'Total to stake (£)', '100');
    finish(ui, f, function (out) {
      var m = readPrices(pricesIn.value, 2, 12, '3/1, 4/1, 6/1'), total = stakeOf(totalIn.value);
      if (m.error) return show(out, [problem(m.error)]);
      if (!(total >= 1)) return show(out, [problem('The total must be an amount from £1 to £1,000,000, with at most two decimal places, such as 100.')]);
      var decs = decimalsOf(m.prices), bk = B.book(decs), sp = B.spread(total, decs), lines = [];
      m.prices.forEach(function (p, i) { lines = lines.concat(sumLines((i + 1) + ': ' + shown(p), impliedWorking(p), pc(1 / p.decimal, 2))); });
      lines.push('Together: ' + pc(bk, 2), '');
      var stakes = sp.stakes.map(function (x) { return Number(N.decimals(x, 2)); }), staked = 0;
      m.prices.forEach(function (p, i) {
        var q = enough([1 / p.decimal, bk], function (v) { return same(total * v[0] / v[1], sp.stakes[i], 2); }, 4);
        // An exact half-penny can't be shown as working that rounds the same way: say so instead.
        if (q >= 12) lines.push('Stake ' + (i + 1) + ': £' + fixed(sp.stakes[i], 3) + ', staked as ' + pounds(stakes[i]));
        else lines = lines.concat(sumLines('Stake ' + (i + 1) + ':', pounds(total) + ' × ' + pc(1 / p.decimal, q - 2) + ' ÷ ' + pc(bk, q - 2), pounds(stakes[i])));
        staked += stakes[i];
      });
      lines.push('');
      var backs = m.prices.map(function (p, i) {
        var r = B.returns(stakes[i], p.decimal);
        lines = lines.concat(sumLines('If ' + (i + 1) + ' wins:', returnsWorking(stakes[i], p), pounds(r)));
        return r;
      });
      var low = Math.min.apply(null, backs), high = Math.max.apply(null, backs);
      var range = N.decimals(low, 2) === N.decimals(high, 2) ? pounds(low) : 'from ' + pounds(low) + ' to ' + pounds(high);
      show(out, [mathsBox(lines), plain('Staking ' + pounds(staked) + ' this way pays ' + range + ' whichever of them wins, like one bet at a decimal price of ' + fixed(1 / bk, 2) + '. The prices imply a ' + pc(bk, 2) + ' chance that one of them wins; if none does, the whole ' + pounds(staked) + ' is lost.')]);
    });
  }

  // --- Module 9: forecasts and tricasts -----------------------------------------------
  function tricastTool(ui) {
    var f = form(ui, 'Type every runner\'s price, separated by commas, and the runners (by their place in your list) you think finish first, second and third. The chance of that order is the Harville model on the fair chances, which assumes the prices are the only information about the runners. Bookmakers settle forecasts and tricasts by their own published method, not by this model.');
    var pricesIn = field(f, 'Prices', '5/2, 7/2, 4/1, 6/1, 8/1, 10/1, 14/1, 20/1');
    var aIn = field(f, 'First', '1'), bIn = field(f, 'Second', '2'), cIn = field(f, 'Third', '3');
    var nIn = field(f, 'Horses in a combination bet', '5');
    finish(ui, f, function (out) {
      var m = readPrices(pricesIn.value, 3, 20, '5/2, 7/2, 4/1');
      if (m.error) return show(out, [problem(m.error)]);
      var n = m.prices.length, a = whole(aIn.value, 1, n), b = whole(bIn.value, 1, n), c = whole(cIn.value, 1, n), k = whole(nIn.value, 2, n);
      if (!(a >= 1 && b >= 1 && c >= 1)) return show(out, [problem('First, second and third must each be a runner\'s place in your list, from 1 to ' + n + '.')]);
      if (a === b || a === c || b === c) return show(out, [problem('First, second and third must be three different runners.')]);
      if (!(k >= 3)) return show(out, [problem('Horses in a combination bet must be a whole number from 3 to the number of runners, ' + n + '.')]);
      var lines = sumLines('Forecasts on ' + k + ':', k + ' × ' + (k - 1), grouped(R.ordered(k, 2)))
        .concat(sumLines('Tricasts on ' + k + ':', k + ' × ' + (k - 1) + ' × ' + (k - 2), grouped(R.ordered(k, 3))));
      var fair = B.fairProportional(decimalsOf(m.prices)), p1 = fair[a - 1], p2 = fair[b - 1], p3 = fair[c - 1];
      var order = R.orderChance(fair, [a - 1, b - 1, c - 1]), price = 1 / order;
      // The working is done from the chances as shown, each figure rounded as it
      // is shown, so every line gives the next; enough places that the last
      // two lines also agree with the engine's exact chance and price.
      var chain = function (dp) {
        var at = function (x) { return Number(N.decimals(x, dp)); };
        var s1 = at(p1), s2 = at(p2), s3 = at(p3), r1 = at(1 - s1), c2 = at(s2 / r1), r2 = at(r1 - s2), c3 = at(s3 / r2), two = at(s1 * c2), all = at(two * c3);
        return { p1: s1, p2: s2, p3: s3, r1: r1, c2: c2, r2: r2, c3: c3, two: two, all: all };
      };
      // A long price is shown to the penny below 1,000 and whole above it.
      var pd = price < 1000 ? 2 : 0;
      var fits = function (dp) { var ch = chain(dp); return ch.all > 0 && same(ch.all, order, 4) && same(1 / ch.all, price, pd); };
      var q = enough([0], function (v, dp) { return fits(dp); }, 5);
      var w = chain(q), P = function (x) { return pc(x, q - 2); };
      lines = lines.concat(['', 'Fair chances: ' + P(w.p1) + ', ' + P(w.p2) + ', ' + P(w.p3)])
        .concat(sumLines('Left after 1st:', '100% − ' + P(w.p1), P(w.r1)))
        .concat(sumLines('2nd, given 1st:', P(w.p2) + ' ÷ ' + P(w.r1), P(w.c2)))
        .concat(sumLines('Left after 2nd:', P(w.r1) + ' − ' + P(w.p2), P(w.r2)))
        .concat(sumLines('3rd, given both:', P(w.p3) + ' ÷ ' + P(w.r2), P(w.c3)))
        .concat(sumLines('First two:', P(w.p1) + ' × ' + P(w.c2), P(w.two)))
        .concat(sumLines('All three:', P(w.two) + ' × ' + P(w.c3), P(w.all)))
        .concat(fits(q) ? sumLines('Fair price:', '1 ÷ ' + P(w.all), fixed(price, pd)) : ['Fair price: about ' + fixed(price, 0)]);
      show(out, [mathsBox(lines), plain('A combination forecast on ' + k + ' horses is ' + grouped(R.ordered(k, 2)) + ' bets and a combination tricast ' + grouped(R.ordered(k, 3)) + '. Runners ' + a + ', ' + b + ' and ' + c + ' finish in that order about ' + pc(order, 2) + ' of the time by the model: a fair decimal price of about ' + fixed(price, pd) + ', with no margin.')]);
    });
  }

  // --- Module 10: multiples -------------------------------------------------------------
  var NAMES = { 3: ['Trixie', 'Patent'], 4: ['Yankee', 'Lucky 15'], 5: ['Canadian', 'Lucky 31'], 6: ['Heinz', 'Lucky 63'], 7: ['Super Heinz', null], 8: ['Goliath', null] };
  var MOST_LINES_SHOWN = 15;
  function multiplesTool(ui) {
    var f = form(ui, 'Type your selections\' prices, separated by commas (two to eight, each in a different race), and which of them won, by their place in your list. A full-cover bet is every double, treble and larger multiple of them, each at the stake; with singles it adds a single on each. The margin line assumes each race\'s book is the same and is shared out in proportion.');
    var pricesIn = field(f, 'Prices', '2/1, 3/1, 5/2, evens');
    var wonIn = field(f, 'Which won', '1, 2, 4');
    var unitIn = field(f, 'Stake on each bet (£)', '1');
    var singlesIn = select(f, 'Singles', [['no', 'Without singles'], ['yes', 'With singles']], 'no');
    var bookIn = field(f, 'Book of each race (%)', '110');
    finish(ui, f, function (out) {
      var m = readPrices(pricesIn.value, 2, 8, '2/1, 3/1, 5/2'), unit = stakeOf(unitIn.value), bookPct = amount(bookIn.value, 1000);
      if (m.error) return show(out, [problem(m.error)]);
      if (!(unit > 0)) return show(out, [problem(STAKE_PROBLEM)]);
      if (!(bookPct >= 100 && bookPct <= 200)) return show(out, [problem('The book must be a percentage from 100 to 200, with at most two decimal places, such as 110.')]);
      var n = m.prices.length, won = m.prices.map(function () { return false; }), wt = String(wonIn.value).trim();
      if (wt && !/^(none|no|-)$/i.test(wt)) {
        var bits = wt.split(/[\s,]+/).filter(Boolean);
        for (var i = 0; i < bits.length; i++) {
          var w = whole(bits[i], 1, n);
          if (!(w >= 1)) return show(out, [problem('Which won: type the winners\' places in your list, from 1 to ' + n + ', separated by commas, or leave it empty if none won.')]);
          won[w - 1] = true;
        }
      }
      var singles = singlesIn.value === 'yes', decs = decimalsOf(m.prices), res = R.fullCoverReturn(unit, decs, won, singles);
      var name = NAMES[n] ? NAMES[n][singles ? 1 : 0] : null;
      var power = '2' + '\u2070\u00b9\u00b2\u00b3\u2074\u2075\u2076\u2077\u2078\u2079'.charAt(n);
      var lines = sumLines((name || 'Bets') + ':', power + ' − 1' + (singles ? '' : ' − ' + n), String(res.lines))
        .concat(sumLines('Staked:', pounds(unit) + ' × ' + res.lines, pounds(res.staked)));
      var winning = res.winning;
      if (!winning.length) lines.push('No bet is made only of winners: nothing back');
      else if (winning.length <= MOST_LINES_SHOWN) {
        var shownBacks = winning.map(function (wl) {
          var ds = wl.picks.map(function (i) { return decs[i]; });
          var dp = enough(ds, function (v) { return same(unit * v.reduce(function (t, x) { return t * x; }, 1), wl.returns, 2); }, 0);
          lines = lines.concat(sumOr(dp, wl.picks.map(function (i) { return i + 1; }).join(', ') + ':', pounds(unit) + ' × ' + ds.map(function (d) { return fixed(d, dp); }).join(' × '), pounds(wl.returns)));
          return wl.returns;
        });
        if (winning.length > 1) {
          var bp = enough(shownBacks, function (v) { return same(v.reduce(function (t, x) { return t + x; }, 0), res.returns, 2); }, 2);
          lines = lines.concat(sumOr(bp, 'Back:', shownBacks.map(function (x) { return '£' + fixed(x, bp); }).join(' + '), pounds(res.returns)));
        }
      } else lines.push(winning.length + ' winning bets: ' + pounds(res.returns) + ' back');
      var keep1 = B.accumulatorReturn(bookPct / 100, 1), keepN = B.accumulatorReturn(bookPct / 100, n);
      lines.push('', 'Share of a fair return, book ' + fixed(bookPct, bookPct % 1 ? 2 : 0) + '%:', '  a single: ' + pc(keep1, 2), '  the ' + n + '-fold: ' + pc(keepN, 2));
      var words = (name ? 'A ' + name + ' is ' : 'This full-cover bet is ') + res.lines + ' bets, ' + pounds(res.staked) + ' at ' + pounds(unit) + ' each. ' +
        (winning.length ? winning.length + (winning.length === 1 ? ' bet is' : ' bets are') + ' made only of winners and ' + (winning.length === 1 ? 'pays ' : 'pay ') + pounds(res.returns) + ' in all.' : 'None of its bets is made only of winners, so nothing comes back.') +
        ' With the same margin on every race, the ' + n + '-fold pays ' + pc(keepN, 2) + ' of its fair return, where a single pays ' + pc(keep1, 2) + '.';
      show(out, [mathsBox(lines), plain(words)]);
    });
  }

  // --- Module 11: pool betting ------------------------------------------------------------
  function poolTool(ui) {
    var f = form(ui, 'Type the pool, the deduction the operator keeps, and the total staked on the winner. The dividend is what each winning £1 gets back, stake included. It is known only when betting closes: every stake until then changes it.');
    var poolIn = field(f, 'Pool (£)', '10000');
    var dedIn = field(f, 'Deduction (%)', '20');
    var winIn = field(f, 'Staked on the winner (£)', '2000');
    finish(ui, f, function (out) {
      var pool = amount(poolIn.value, 1e9), ded = amount(dedIn.value, 100), win = amount(winIn.value, 1e9);
      if (!(pool > 0)) return show(out, [problem('The pool must be an amount above £0, with at most two decimal places, such as 10000.')]);
      if (!(ded >= 0 && ded < 100)) return show(out, [problem('The deduction must be a percentage from 0 to below 100, with at most two decimal places, such as 20.')]);
      if (!(win > 0 && win <= pool)) return show(out, [problem('The stakes on the winner must be above £0 and no more than the pool.')]);
      var keep = 1 - ded / 100, net = pool * keep, div = R.dividend(pool, ded / 100, win, 1);
      var np = enough([net], function (v) { return same(v[0] / win, div, 2) && same(v[0], net, 2); }, 2);
      var lines = sumLines('Left to share:', pounds(pool) + ' × ' + pc(keep, 2), '£' + fixed(net, np))
        .concat(sumOr(np, 'Per £1:', '£' + fixed(net, np) + ' ÷ ' + pounds(win), pounds(div)))
        .concat(sumLines('Book of the pool:', '100% ÷ ' + pc(keep, 2), pc(1 / keep, 2)));
      show(out, [mathsBox(lines), plain('After a deduction of ' + pc(ded / 100, 2) + ', ' + pounds(net) + ' is shared among ' + pounds(win) + ' of winning stakes: ' + pounds(div) + ' for each £1, stake included. The deduction works like a book of ' + pc(1 / keep, 2) + ' on every race in the pool.')]);
    });
  }

  // --- Module 12: a season of bets -----------------------------------------------------------
  function rseasonTool(ui) {
    var f = form(ui, 'Type the price of every bet, the number of bets and a run length. Each bet wins with the chance its price implies, so there is no edge either way, and the bets are independent. The run chance is worked bet by bet; how far luck moves the record uses the normal curve, which is close for many bets.');
    var priceIn = field(f, 'Price of each bet', '8/1');
    var betsIn = field(f, 'Bets', '200');
    var runIn = field(f, 'Losing run of at least', '20');
    var upIn = field(f, 'Season\'s profit per £1 staked (%)', '20');
    finish(ui, f, function (out) {
      var p = B.price(priceIn.value), bets = whole(betsIn.value, 1, 10000), run = whole(runIn.value, 1, 10000), up = amount(upIn.value, 1000);
      if (p.error) return show(out, [problem(p.error)]);
      if (!(bets >= 1)) return show(out, [problem('Bets must be a whole number from 1 to 10,000.')]);
      if (!(run >= 1 && run <= bets)) return show(out, [problem('The run length must be a whole number from 1 to the number of bets.')]);
      if (!(up >= 0)) return show(out, [problem('The profit must be a percentage from 0 to 1,000, with at most two decimal places, such as 20.')]);
      var d = p.decimal, winP = 1 / d, loseP = 1 - winP, chance = B.losingRun(bets, loseP, run);
      var spread = B.roiSpread(d, bets), luck = B.luckChance(up / 100, d, bets), spreads = up / 100 / spread;
      var lp = enough([winP], function (v, dp) { return same(1 - v[0], loseP, dp); }, 4);
      var lines = sumLines('Win chance:', impliedWorking(p), pc(winP, lp - 2))
        .concat(sumLines('Lose chance:', '100% − ' + pc(winP, lp - 2), pc(loseP, lp - 2)))
        .concat(sumLines('Winners expected:', grouped(bets) + ' ÷ ' + (p.kind === 'fractional' ? '((' + p.num + ' + ' + p.den + ') ÷ ' + p.den + ')' : fixed(d, 2)), fixed(bets * winP, 1)))
        .concat(['Run of ' + run + '+ losers: ' + N.percent(chance, 2, { uncertain: true })]);
      var sq = enough([up / 100, spread], function (v) { return same(v[0] / v[1], spreads, 2); }, 3);
      lines = lines.concat(['Spread of profit per £1: ' + pc(spread, 1)])
        .concat(sumOr(sq, 'Spreads:', pc(up / 100, sq - 2) + ' ÷ ' + pc(spread, sq - 2), fixed(spreads, 2)))
        .concat(['By luck alone, this or better: ' + N.percent(luck, 1, { uncertain: true })]);
      show(out, [mathsBox(lines), plain('Over ' + grouped(bets) + ' bets at ' + shown(p) + ' with no edge, a run of ' + run + ' or more losers happens ' + N.percent(chance, 2, { uncertain: true }) + ' of the time. Luck typically moves the profit per £1 by about ' + pc(spread, 1) + ' either way, so a season ' + pc(up / 100, 0) + ' up happens by luck alone about ' + N.percent(luck, 1, { uncertain: true }) + ' of the time.')]);
    });
  }

  T.register('rprice', rpriceTool);
  T.register('rbook', rbookTool);
  T.register('eachway', eachwayTool);
  T.register('rplace', rplaceTool);
  T.register('rule4', rule4Tool);
  T.register('deadheat', deadheatTool);
  T.register('sp', spTool);
  T.register('dutch', dutchTool);
  T.register('tricast', tricastTool);
  T.register('multiples', multiplesTool);
  T.register('pool', poolTool);
  T.register('rseason', rseasonTool);
})();
