/* MathsWins betting engine: the one place betting prices are read, converted
 * and turned into chances and pay-outs.
 *
 * Used by the Sports Betting tools (/assets/betting-tools.js) in the browser,
 * and by scripts/test-betting-engine.js in Node, which checks it with exact
 * whole-number arithmetic and by trying every fraction. No DOM, no storage, no
 * network. It grows with the course: each module's contract adds what that
 * module's tool needs, with its tests: Module 1 prices; Modules 2 and 3 a
 * market's book, overround, margin and fair probabilities; Module 4 expected
 * value; Module 5 accumulators; Modules 6 and 7 goals (Poisson, the score
 * grid, match result, under/over and both teams to score); Module 8
 * half-time/full-time; Module 9 Asian handicaps; Module 10 Kelly stakes,
 * bankroll growth and losing runs; Module 11 how far luck moves a record, and
 * closing-line value; Module 12 Kelly stakes for several bets at once; Module 13
 * exchange commission, lay liability and break-even chances; Module 14 free-bet
 * value and lay-offs; Module 15 hedging and cash-out; Module 16 in-play chances.
 * Every figure a tool shows is rounded by
 * the one rule in /assets/tool-numbers.js, which the tools read.
 *
 * A price is held as { kind, num, den, decimal }: kind 'fractional' (num/den as
 * typed, e.g. 11/4) or 'decimal' (num and den absent).
 */
(function (root) {
  'use strict';

  // The largest figures a price may be typed with. A decimal price of 1,001
  // (1000/1) is the longest price UK bookmakers show; nothing longer is read.
  var MAX_TERM = 1000, MAX_DECIMAL = 1001;

  // A price typed as fractional ("11/4", "11 / 4", "evens", "evs") or decimal
  // ("3.75", "3", at most two decimal places, above 1). Returns a price, or
  // { error } saying what is wrong. A bare whole number is a decimal price.
  function price(text) {
    var t = String(text).trim().toLowerCase();
    if (t === 'evens' || t === 'evs' || t === 'even' || t === 'evns') return fractional(1, 1);
    var f = /^(\d{1,4})\s*\/\s*(\d{1,4})$/.exec(t);
    if (f) {
      var num = Number(f[1]), den = Number(f[2]);
      if (!(num >= 1 && num <= MAX_TERM && den >= 1 && den <= MAX_TERM)) {
        return { error: 'Each side of a fractional price must be a whole number from 1 to ' + MAX_TERM + ', such as 11/4.' };
      }
      return fractional(num, den);
    }
    if (/^\d{1,4}(\.\d{1,2})?$/.test(t)) {
      var d = Number(t);
      if (!(d > 1)) return { error: 'A decimal price is always above 1: it includes your stake coming back. Try 3.75, or a fraction such as 11/4.' };
      if (d > MAX_DECIMAL) return { error: 'A decimal price can be at most ' + MAX_DECIMAL + '.' };
      return { kind: 'decimal', decimal: d };
    }
    return { error: 'Type a fractional price such as 11/4 or evens, or a decimal price such as 3.75 (at most two decimal places).' };
  }
  function fractional(num, den) { return { kind: 'fractional', num: num, den: den, decimal: num / den + 1 }; }

  // Fractional a/b as decimal odds: a / b + 1 (the 1 is the stake coming back).
  function toDecimal(num, den) { return num / den + 1; }

  // The fractional twin of a decimal price. If the price is exactly a fraction
  // with a bottom number of 20 or less, that fraction in lowest terms (3.75 is
  // 11/4; 1.45 is 9/20). Otherwise the simplest fraction that shows as this
  // price when rounded to two places: the smallest bottom number that works,
  // and of those the closest. Bookmakers keep fractional prices to familiar
  // fractions and show decimal prices to two places, so a decimal price often
  // has no exact familiar twin: 1.91 comes from 10/11 (1.909...). `exact` says
  // whether the fraction is the decimal price exactly. Every price with at most
  // two decimal places has one, with a bottom number of 100 at most.
  function simplestFraction(decimal) {
    var target = Math.round(decimal * 100);
    // Exact, with a bottom number of 20 or less: the first such is in lowest terms.
    for (var d = 1; d <= 20; d++) {
      if ((target * d) % 100 === 0 && target * d / 100 > d) return { num: target * d / 100 - d, den: d, decimal: target / 100, exact: true };
    }
    for (var den = 1; den <= 100; den++) {
      var best = null;
      var centre = Math.round((decimal - 1) * den);
      for (var num = Math.max(1, centre - 1); num <= centre + 1; num++) {
        // Rounds as a person does, halves up, from whole hundredths, so no binary error.
        if (Math.floor(((num + den) * 100 * 2 + den) / (2 * den)) !== target) continue;
        var err = Math.abs(num / den + 1 - decimal);
        if (!best || err < best.err) best = { num: num, den: den, err: err };
      }
      if (best) return { num: best.num, den: best.den, decimal: best.num / best.den + 1, exact: (best.num + best.den) * 100 === target * best.den };
    }
    return null;
  }

  // The chance a price assumes: the win rate at which it breaks even.
  function implied(decimal) { return 1 / decimal; }
  // What a winning bet pays: profit, and returns (the stake included).
  function profit(stake, decimal) { return stake * (decimal - 1); }
  function returns(stake, decimal) { return stake * decimal; }

  // --- A market: the prices on every outcome of one event (Modules 2 and 3) ---
  // `decimals` is the decimal price of each outcome; exactly one must happen.

  // The book: the implied probabilities added up. Above 1 on a bookmaker's
  // market; the extra is the overround.
  function book(decimals) { return decimals.reduce(function (t, d) { return t + 1 / d; }, 0); }
  function overround(decimals) { return book(decimals) - 1; }
  // The margin: the share of all money staked that the bookmaker keeps when
  // the stakes are spread so it pays out the same whichever outcome happens.
  function margin(decimals) { return 1 - 1 / book(decimals); }
  // Stakes on each outcome, out of `total`, that return the same whatever
  // happens: in proportion to each implied probability. The return is
  // total / book.
  function spread(total, decimals) {
    var b = book(decimals);
    return { stakes: decimals.map(function (d) { return total / d / b; }), returns: total / b };
  }

  // The stakes that pay `pay` whichever outcome happens: pay ÷ each price,
  // costing pay × book in all.
  function stakesToPay(pay, decimals) {
    return { stakes: decimals.map(function (d) { return pay / d; }), staked: pay * book(decimals) };
  }

  // Fair probabilities: the implied probabilities with the overround taken
  // out, so they add up to 1. Two ways of sharing the overround out:
  // in proportion to each implied probability (each is divided by the book),
  function fairProportional(decimals) {
    var b = book(decimals);
    return decimals.map(function (d) { return 1 / d / b; });
  }
  // or the same number of percentage points from each outcome. That takes a
  // bigger share from long prices; for a long enough price it leaves nothing,
  // or less than nothing, which the tool reports rather than shows.
  function fairEqual(decimals) {
    var cut = overround(decimals) / decimals.length;
    return decimals.map(function (d) { return 1 / d - cut; });
  }

  // --- One bet (Module 4) ---------------------------------------------------
  // Expected value of a bet of `stake` at `decimal` if it wins with chance p:
  // p × profit − (1 − p) × stake, which is stake × (p × decimal − 1).
  function expectedValue(stake, p, decimal) { return stake * (p * decimal - 1); }
  // The edge: expected profit per £1 staked.
  function edge(p, decimal) { return p * decimal - 1; }

  // --- Accumulators (Module 5) ------------------------------------------------
  // An accumulator's price: the legs' decimal prices multiplied together.
  function accumulator(decimals) { return decimals.reduce(function (t, d) { return t * d; }, 1); }
  // What £1 comes back as on average if every leg's market has the same book
  // and its fair chances are in proportion: (1 ÷ book) for each leg, multiplied.
  function accumulatorReturn(bookEach, legs) { return Math.pow(1 / bookEach, legs); }

  // --- Goals (Modules 6 and 7) -----------------------------------------------
  // The chance of exactly k goals when goals come at an average rate lambda,
  // independently of each other (the Poisson distribution).
  function poisson(k, lambda) {
    var p = Math.exp(-lambda);
    for (var i = 1; i <= k; i++) p *= lambda / i;
    return p;
  }
  // The chance of every score up to `most` goals each, with the two teams'
  // goals independent: cells[h][a]. `rest` is the chance left over (either
  // team scoring more than `most`), so cells and rest add up to 1.
  var MOST_GOALS = 40;   // beyond any average a tool accepts (at most 6), the chance left over is below 1e-12
  function scoreGrid(lambdaHome, lambdaAway) {
    var cells = [], total = 0;
    for (var h = 0; h <= MOST_GOALS; h++) {
      cells.push([]);
      for (var a = 0; a <= MOST_GOALS; a++) { var p = poisson(h, lambdaHome) * poisson(a, lambdaAway); cells[h].push(p); total += p; }
    }
    return { cells: cells, rest: 1 - total };
  }
  // Home win, draw and away win from the grid.
  function matchResult(lambdaHome, lambdaAway) {
    var g = scoreGrid(lambdaHome, lambdaAway), r = { home: 0, draw: 0, away: 0 };
    g.cells.forEach(function (row, h) { row.forEach(function (p, a) { if (h > a) r.home += p; else if (h === a) r.draw += p; else r.away += p; }); });
    return r;
  }
  // Total goals: the sum of two independent Poisson counts is a Poisson count
  // at the sum of the rates. Under a half-goal line: total goals below it.
  function under(line, lambdaHome, lambdaAway) {
    var t = 0, total = lambdaHome + lambdaAway;
    for (var k = 0; k < line; k++) t += poisson(k, total);
    return t;
  }
  // Both teams to score: each team scores at least once.
  function bothScore(lambdaHome, lambdaAway) { return (1 - Math.exp(-lambdaHome)) * (1 - Math.exp(-lambdaAway)); }

  // The chance of each goal difference (home goals minus away goals), from the
  // grid: diff[d] for d from −MOST_GOALS to MOST_GOALS, held as an object.
  function goalDiff(lambdaHome, lambdaAway) {
    var g = scoreGrid(lambdaHome, lambdaAway), diff = {};
    for (var d = -MOST_GOALS; d <= MOST_GOALS; d++) diff[d] = 0;
    g.cells.forEach(function (row, h) { row.forEach(function (p, a) { diff[h - a] += p; }); });
    return diff;
  }

  // --- Half-time/full-time (Module 8) ------------------------------------------
  // Each half is its own Poisson match: the first at `share` of each team's
  // average, the second at the rest, independent of the first. Returns
  // cells[ht][ft], with 0 = home ahead, 1 = level, 2 = away ahead, adding up to
  // the chance (all but the grid's tiny remainder) of each half-time and
  // full-time result together.
  function resultOf(d) { return d > 0 ? 0 : d === 0 ? 1 : 2; }
  function htft(lambdaHome, lambdaAway, share) {
    var first = goalDiff(share * lambdaHome, share * lambdaAway),
      second = goalDiff((1 - share) * lambdaHome, (1 - share) * lambdaAway),
      cells = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    for (var d1 = -MOST_GOALS; d1 <= MOST_GOALS; d1++) {
      for (var d2 = -MOST_GOALS; d2 <= MOST_GOALS; d2++) cells[resultOf(d1)][resultOf(d1 + d2)] += first[d1] * second[d2];
    }
    return cells;
  }

  // --- Asian handicaps (Module 9) ------------------------------------------------
  // What £1 on a side comes back as, at handicap `line` (added to that side's
  // goals: −0.75, 0, +1.25 …) and decimal price `decimal`, when that side wins
  // by `margin` goals (negative if it loses). A quarter line (±0.25, ±0.75 …) is
  // two half-stakes, one on the half or whole line each side of it. On each
  // part: ahead after the handicap wins (returns the price), level is a push
  // (returns the stake), behind loses.
  function isQuarter(line) { return Math.abs(Math.round(line * 4)) % 2 === 1; }
  function asianPart(adjusted, decimal) { return adjusted > 0 ? decimal : adjusted === 0 ? 1 : 0; }
  function asianReturn(line, margin, decimal) {
    if (isQuarter(line)) return (asianPart(margin + line - 0.25, decimal) + asianPart(margin + line + 0.25, decimal)) / 2;
    return asianPart(margin + line, decimal);
  }
  // A line must be a whole number of quarter goals; anything else isn't an Asian handicap.
  function asianLine(line) { return isFinite(line) && Math.abs(line * 4 - Math.round(line * 4)) < 1e-9; }
  // The return on £1 is a straight line in the price: (chance of winning parts) × price + (chance of pushed parts).
  // The fair price is where that line reaches £1: price = (1 − pushed) ÷ won.
  function asianSplit(line, lambdaSide, lambdaOther) {
    var diff = goalDiff(lambdaSide, lambdaOther), won = 0, pushed = 0;
    for (var d = -MOST_GOALS; d <= MOST_GOALS; d++) {
      var withPrice = asianReturn(line, d, 2), withOther = asianReturn(line, d, 3);
      won += diff[d] * (withOther - withPrice); pushed += diff[d] * (3 * withPrice - 2 * withOther);
    }
    return { won: won, pushed: pushed, lost: 1 - won - pushed };
  }
  function asianFair(line, lambdaSide, lambdaOther) {
    var s = asianSplit(line, lambdaSide, lambdaOther);
    return (1 - s.pushed) / s.won;
  }

  // --- Staking (Module 10) ---------------------------------------------------------
  // The Kelly stake, as a share of the bankroll, for a bet at decimal price
  // `decimal` that wins with chance p: the edge divided by the odds, (p × decimal − 1) ÷ (decimal − 1).
  // Zero or negative means no bet.
  function kelly(p, decimal) { return (p * decimal - 1) / (decimal - 1); }
  // The average growth of the bankroll's logarithm per bet when a share f of it
  // is staked each time: p × ln(1 + f × (decimal − 1)) + (1 − p) × ln(1 − f).
  function growth(f, p, decimal) { return p * Math.log(1 + f * (decimal - 1)) + (1 - p) * Math.log(1 - f); }
  // The chance of at least one run of `run` or more losses in a row in `bets`
  // independent bets that each lose with chance `lose`. Exact: it follows the
  // chance of each current run length (0 to run − 1) bet by bet.
  function losingRun(bets, lose, run) {
    if (run <= 0) return 1;
    var state = [1], hit = 0, i, k;
    for (k = 1; k < run; k++) state.push(0);
    for (i = 0; i < bets; i++) {
      var next = [], total = 0;
      for (k = 0; k < run; k++) { next.push(0); total += state[k]; }
      next[0] = total * (1 - lose);
      for (k = 0; k < run - 1; k++) next[k + 1] = state[k] * lose;
      hit += state[run - 1] * lose;
      state = next;
    }
    return hit;
  }
  // The usual shortcut: the expected number of such runs is lose^run × (1 + (bets − run) × (1 − lose)),
  // and when that is small, the chance of at least one is close to 1 − e^(−expected).
  function losingRunShortcut(bets, lose, run) {
    if (run > bets) return 0;
    return 1 - Math.exp(-Math.pow(lose, run) * (1 + (bets - run) * (1 - lose)));
  }

  // --- Is the edge real? (Module 11) ---------------------------------------------
  // The spread (standard error) of the profit per £1 over `bets` bets at decimal
  // price `decimal` when each wins with chance 1 ÷ price (no edge): each £1
  // returns the price or nothing, so its spread is the square root of
  // (price − 1), and over many bets the average's spread shrinks with the
  // square root of their number.
  function roiSpread(decimal, bets) { return Math.sqrt((decimal - 1) / bets); }
  // How many bets before an edge is `spreads` spreads above nothing.
  function betsNeeded(edgePerPound, decimal, spreads) { return spreads * spreads * (decimal - 1) / (edgePerPound * edgePerPound); }
  // The chance of a record at least this good from bets with no edge, by the
  // normal approximation: 1 − Φ(profit per £1 ÷ spread).
  function normal(z) {
    // Φ(z), the standard normal distribution: the error function's power series near the middle,
    // its continued fraction in the tails.
    var t = Math.abs(z) / Math.SQRT2, sum = t, term = t;
    if (t < 3) {
      for (var n = 1; n < 200; n++) { term *= -t * t / n; sum += term / (2 * n + 1); if (Math.abs(term) < 1e-17) break; }
      var erf = 2 / Math.sqrt(Math.PI) * sum;
      return z >= 0 ? 0.5 * (1 + erf) : 0.5 * (1 - erf);
    }
    // Far out: the continued fraction for the tail.
    var x = Math.abs(z), f = 0;
    for (var k = 60; k >= 1; k--) f = k / (x + f);
    var tail = Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI) / (x + f);
    return z >= 0 ? 1 - tail : tail;
  }
  function luckChance(roi, decimal, bets) { return 1 - normal(roi / roiSpread(decimal, bets)); }
  // Closing-line value: what £1 at your price is worth on the closing market's
  // fair chance (the closing prices with the margin taken out in proportion).
  function closingValue(yourDecimal, closingDecimals, index) { return yourDecimal * fairProportional(closingDecimals)[index] - 1; }

  // --- Several bets at once (Module 12) ---------------------------------------------
  // Kelly stakes for independent bets settled together: the shares f that make
  // the average of ln(1 + Σ f × (each bet's profit per £1)) largest, over every
  // combination of wins and losses. Each stake is improved in turn (a one-variable
  // Newton step, never below 0) until nothing moves; the function is concave, so
  // this finds the best stakes. bets: [{ p, decimal }], at most 10.
  function multiKelly(bets) {
    var n = bets.length, f = bets.map(function (b) { return Math.max(0, kelly(b.p, b.decimal)) / n; }), outcomes = [];
    for (var mask = 0; mask < (1 << n); mask++) {
      var pr = 1, r = [];
      for (var i = 0; i < n; i++) { var won = (mask >> i) & 1; pr *= won ? bets[i].p : 1 - bets[i].p; r.push(won ? bets[i].decimal - 1 : -1); }
      outcomes.push({ p: pr, r: r });
    }
    function wealth(o) { var w = 1; for (var i = 0; i < n; i++) w += f[i] * o.r[i]; return w; }
    for (var sweep = 0; sweep < 500; sweep++) {
      var moved = 0;
      for (var j = 0; j < n; j++) {
        for (var step = 0; step < 50; step++) {
          var g = 0, h = 0;
          outcomes.forEach(function (o) { var w = wealth(o); g += o.p * o.r[j] / w; h -= o.p * o.r[j] * o.r[j] / (w * w); });
          var next = Math.max(0, f[j] - g / h), old = f[j];
          // Keep every outcome's bankroll above nothing: halve the step until it is.
          while (outcomes.some(function (o) { f[j] = next; return wealth(o) <= 0; })) next = (next + old) / 2;
          f[j] = next;
          moved = Math.max(moved, Math.abs(next - old));
          if (Math.abs(next - old) < 1e-13) break;
        }
      }
      if (moved < 1e-12) break;
    }
    return f;
  }
  // The average of ln(bankroll) per round when shares f are staked on independent bets together.
  function multiGrowth(f, bets) {
    var n = bets.length, total = 0;
    for (var mask = 0; mask < (1 << n); mask++) {
      var pr = 1, w = 1;
      for (var i = 0; i < n; i++) { var won = (mask >> i) & 1; pr *= won ? bets[i].p : 1 - bets[i].p; w += f[i] * (won ? bets[i].decimal - 1 : -1); }
      total += pr * Math.log(w);
    }
    return total;
  }

  // --- Exchanges (Module 13) ---------------------------------------------------------------
  // Commission is a share of net winnings. A back bet's price after commission:
  // 1 + (price − 1) × (1 − commission).
  function afterCommission(decimal, commission) { return 1 + (decimal - 1) * (1 - commission); }
  // A lay of `stake` at decimal price `decimal`: you win the backer's stake if the
  // selection loses, and pay (price − 1) × stake if it wins: the liability.
  function liability(stake, decimal) { return stake * (decimal - 1); }
  // Laying at `decimal` is backing "not this selection" at an equivalent price:
  // 1 + (1 − commission) ÷ (price − 1).
  function layAsBack(decimal, commission) { return 1 + (1 - commission) / (decimal - 1); }
  // The chance a bet must have to break even: 1 ÷ its price after commission.
  function breakEven(decimal, commission) { return 1 / afterCommission(decimal, commission); }

  // --- Free bets (Module 14) --------------------------------------------------------
  // A free bet's stake is not returned: if it wins at decimal price `decimal` it
  // pays stake × (price − 1). Its value on a fair chance p is that times p.
  function freeBetValue(stake, decimal, p) { return stake * (decimal - 1) * p; }
  // A stake-returned free bet pays the whole return, stake × price, if it wins.
  function freeBetValueReturned(stake, decimal, p) { return stake * decimal * p; }
  // One selection's fair chance when its market's book is `book` and the margin
  // is taken out in proportion (Module 3): 1 ÷ (price × book).
  function fairInProportion(decimal, book) { return 1 / (decimal * book); }
  // Laying off a free bet backed at `back`: the lay stake at `lay` (commission c)
  // that leaves the same amount whichever way it goes, and that amount.
  function freeLayStake(stake, back, lay, commission) { return stake * (back - 1) / (lay - commission); }
  function freeLayKept(stake, back, lay, commission) { return freeLayStake(stake, back, lay, commission) * (1 - commission); }

  // --- Hedging (Modules 14 and 15) -------------------------------------------------
  // A back of `stake` at `back`, laid at `lay` (commission c) so that it comes
  // out the same whichever way: lay stake = stake × back ÷ (lay − c).
  function equalLay(stake, back, lay, commission) { return stake * back / (lay - commission); }
  // What that leaves either way: the lay's winnings less the back stake.
  function equalLayResult(stake, back, lay, commission) { return equalLay(stake, back, lay, commission) * (1 - commission) - stake; }
  // A fair cash-out of a back bet that would return stake × back: that return times the chance it now has.
  function fairCashOut(stake, back, pNow) { return stake * back * pNow; }

  // --- In-play (Module 16) ------------------------------------------------------------
  // Partway through a match, with `remaining` the share of each side's goals
  // still to come and the home side `lead` goals ahead (negative if behind):
  // the chance of each final result, the goals still to come being Poisson.
  function inPlay(lambdaHome, lambdaAway, remaining, lead) {
    var diff = goalDiff(remaining * lambdaHome, remaining * lambdaAway), r = { home: 0, draw: 0, away: 0 };
    for (var d = -MOST_GOALS; d <= MOST_GOALS; d++) { var f = lead + d; if (f > 0) r.home += diff[d]; else if (f === 0) r.draw += diff[d]; else r.away += diff[d]; }
    return r;
  }

  var api = {
    MAX_TERM: MAX_TERM, MAX_DECIMAL: MAX_DECIMAL,
    price: price, toDecimal: toDecimal, simplestFraction: simplestFraction,
    implied: implied, profit: profit, returns: returns,
    book: book, overround: overround, margin: margin, spread: spread, stakesToPay: stakesToPay,
    fairProportional: fairProportional, fairEqual: fairEqual,
    expectedValue: expectedValue, edge: edge,
    accumulator: accumulator, accumulatorReturn: accumulatorReturn,
    poisson: poisson, MOST_GOALS: MOST_GOALS, scoreGrid: scoreGrid, matchResult: matchResult, under: under, bothScore: bothScore,
    goalDiff: goalDiff, htft: htft,
    asianLine: asianLine, asianReturn: asianReturn, asianSplit: asianSplit, asianFair: asianFair,
    kelly: kelly, growth: growth, losingRun: losingRun, losingRunShortcut: losingRunShortcut,
    roiSpread: roiSpread, betsNeeded: betsNeeded, normal: normal, luckChance: luckChance, closingValue: closingValue,
    multiKelly: multiKelly, multiGrowth: multiGrowth,
    afterCommission: afterCommission, liability: liability, layAsBack: layAsBack, breakEven: breakEven,
    freeBetValue: freeBetValue, freeBetValueReturned: freeBetValueReturned, fairInProportion: fairInProportion, freeLayStake: freeLayStake, freeLayKept: freeLayKept,
    equalLay: equalLay, equalLayResult: equalLayResult, fairCashOut: fairCashOut, inPlay: inPlay
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.mwBetting = api;
})(this);
