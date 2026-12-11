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
 * grid, match result, under/over and both teams to score). Every figure a tool shows is rounded by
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

  var api = {
    MAX_TERM: MAX_TERM, MAX_DECIMAL: MAX_DECIMAL,
    price: price, toDecimal: toDecimal, simplestFraction: simplestFraction,
    implied: implied, profit: profit, returns: returns,
    book: book, overround: overround, margin: margin, spread: spread, stakesToPay: stakesToPay,
    fairProportional: fairProportional, fairEqual: fairEqual,
    expectedValue: expectedValue, edge: edge,
    accumulator: accumulator, accumulatorReturn: accumulatorReturn,
    poisson: poisson, MOST_GOALS: MOST_GOALS, scoreGrid: scoreGrid, matchResult: matchResult, under: under, bothScore: bothScore
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.mwBetting = api;
})(this);
