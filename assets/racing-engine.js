/* MathsWins racing engine: the arithmetic of betting on horse racing that the
 * Sports Betting engine does not already hold. Prices, implied chances, a
 * market's book and overround, equal-return stakes, losing runs and record
 * spread stay in /assets/betting-engine.js and are not copied here.
 *
 * Used by the Horse Racing Maths tools (/assets/racing-tools.js) in the
 * browser and by scripts/test-racing-engine.js in Node. No DOM, no storage, no
 * network. It holds:
 *   - the Tattersalls Rule 4 table and a deduction's effect on winnings;
 *   - each-way terms by field size, and each-way settlement;
 *   - dead-heat settlement;
 *   - finishing-order chances under the Harville model, and place chances;
 *   - counts for forecasts, tricasts and full-cover multiples, and the return
 *     of a multiple bet;
 *   - a pool's dividend.
 *
 * Source for Rule 4 and each-way terms: Tattersalls Committee, Rules on
 * Betting and Racecourse Each Way Terms (January 2015 edition, published by
 * The Jockey Club). Every figure a tool shows is rounded by the one rule in
 * /assets/tool-numbers.js, which the tools read.
 */
(function (root) {
  'use strict';

  // ---------------------------------------------------------------------
  // Rule 4. Each band is the run of prices, shortest first, from `from` to
  // `to` (both fractional, inclusive), and the deduction in pence in the
  // pound from winnings when a horse at that price is withdrawn. Over 14/1:
  // no deduction. A price between two bands is not on the table: the engine
  // says so rather than guess.
  var RULE4 = [
    { from: null, to: [1, 9], pence: 90 },        // 1/9 or shorter
    { from: [2, 11], to: [2, 17], pence: 85 },
    { from: [1, 4], to: [1, 5], pence: 80 },
    { from: [3, 10], to: [2, 7], pence: 75 },
    { from: [2, 5], to: [1, 3], pence: 70 },
    { from: [8, 15], to: [4, 9], pence: 65 },
    { from: [8, 13], to: [4, 7], pence: 60 },
    { from: [4, 5], to: [4, 6], pence: 55 },
    { from: [20, 21], to: [5, 6], pence: 50 },
    { from: [1, 1], to: [6, 5], pence: 45 },
    { from: [5, 4], to: [6, 4], pence: 40 },
    { from: [8, 5], to: [7, 4], pence: 35 },
    { from: [9, 5], to: [9, 4], pence: 30 },
    { from: [12, 5], to: [3, 1], pence: 25 },
    { from: [16, 5], to: [4, 1], pence: 20 },
    { from: [9, 2], to: [11, 2], pence: 15 },
    { from: [6, 1], to: [9, 1], pence: 10 },
    { from: [10, 1], to: [14, 1], pence: 5 }
  ];
  var RULE4_MOST = 90; // pence in the pound, however many horses are withdrawn

  // The table lists each band from its longer-looking end; on the decimal
  // scale a band runs from its shorter price to its longer one.
  function frac(f) { return f[0] / f[1] + 1; }
  function bandRange(b) {
    var a = b.from ? frac(b.from) : 1, z = frac(b.to);
    return { low: Math.min(a, z), high: Math.max(a, z) };
  }

  // Deduction in pence for a withdrawn horse at fractional price num/den:
  // { pence } or { offTable: true } for a price between two bands.
  function rule4(num, den) {
    var d = num / den + 1, eps = 1e-12;
    if (d > frac([14, 1]) + eps) return { pence: 0 };
    for (var i = 0; i < RULE4.length; i++) {
      var r = bandRange(RULE4[i]);
      if (d >= r.low - eps && d <= r.high + eps) return { pence: RULE4[i].pence };
    }
    return { offTable: true };
  }

  // Several withdrawals: the deductions add, up to the most the rule allows.
  function rule4Total(pences) {
    var t = pences.reduce(function (s, p) { return s + p; }, 0);
    return Math.min(t, RULE4_MOST);
  }

  // Winnings (profit) after a deduction of `pence` in the pound; the stake is
  // returned in full.
  function afterRule4(profit, pence) { return profit * (100 - pence) / 100; }

  // ---------------------------------------------------------------------
  // Each-way terms by field: Tattersalls racecourse terms, or the terms most
  // off-course bookmakers use, which differ only for big handicaps.
  // Returns { places, fraction: [1, 4] or [1, 5] } or { winOnly: true }.
  function eachWayTerms(runners, handicap, which) {
    if (runners < 5) return { winOnly: true };
    if (runners <= 7) return { places: 2, fraction: [1, 4] };
    if (handicap && runners >= 12) {
      if (runners <= 15) return { places: 3, fraction: [1, 4] };
      if (which === 'tattersalls' && runners <= 21) return { places: 4, fraction: [1, 5] };
      return { places: 4, fraction: [1, 4] };
    }
    return { places: 3, fraction: [1, 5] };
  }

  // The place part's price: the win price's odds times the fraction.
  function placeOdds(num, den, fraction) { return { num: num * fraction[0], den: den * fraction[1] }; }

  // An each-way bet of `unit` on each part (2 × unit staked) at num/den,
  // finishing in `position` (1 = won), under `terms`, with a Rule 4
  // deduction of `pence` (0 if none). Returns the win part's and place
  // part's returns (stake included) and their sum.
  function eachWay(unit, num, den, terms, position, pence) {
    pence = pence || 0;
    var winRet = position === 1 ? unit + afterRule4(unit * num / den, pence) : 0;
    var po = placeOdds(num, den, terms.fraction);
    var placeRet = position >= 1 && position <= terms.places ? unit + afterRule4(unit * po.num / po.den, pence) : 0;
    return { win: winRet, place: placeRet, total: winRet + placeRet, staked: 2 * unit };
  }

  // ---------------------------------------------------------------------
  // Dead heats: when `tied` horses share the last `paid` places a bet covers
  // (paid < tied; for a win bet, paid = 1), the stake is divided by tied and
  // multiplied by paid; that share is settled at full odds and the rest lost.
  function deadHeat(stake, num, den, tied, paid) {
    var share = stake * paid / tied;
    return { share: share, returns: share + share * num / den };
  }

  // ---------------------------------------------------------------------
  // Harville: the chance of a finishing order, given each runner's chance of
  // winning (normalised to add up to 1). The next place goes to a remaining
  // runner in proportion to its win chance among those left.
  function normalise(ps) {
    var t = ps.reduce(function (s, p) { return s + p; }, 0);
    return ps.map(function (p) { return p / t; });
  }
  function orderChance(ps, order) {
    var p = normalise(ps), left = 1, c = 1;
    for (var k = 0; k < order.length; k++) {
      c *= p[order[k]] / left;
      left -= p[order[k]];
    }
    return c;
  }

  // Each runner's chance of finishing in the first `places`, by summing the
  // chance of every order of the first `places` finishers.
  function placeChances(ps, places) {
    var p = normalise(ps), n = p.length, out = p.map(function () { return 0; });
    places = Math.min(places, n);
    (function walk(prefix, used, left, c) {
      if (prefix.length === places) { prefix.forEach(function (i) { out[i] += c; }); return; }
      for (var i = 0; i < n; i++) {
        if (used[i]) continue;
        used[i] = true; prefix.push(i);
        walk(prefix, used, left - p[i], c * p[i] / left);
        prefix.pop(); used[i] = false;
      }
    })([], [], 1, 1);
    return out;
  }

  // ---------------------------------------------------------------------
  // Counting. Ordered finishes of k from n: n × (n − 1) × … (k terms).
  function ordered(n, k) { var r = 1; for (var i = 0; i < k; i++) r *= n - i; return r; }
  function choose(n, k) { if (k < 0 || k > n) return 0; var r = 1; for (var i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); }

  // Full-cover multiples on n selections: every double, treble, … up to the
  // n-fold, with the singles too for the named bets that include them.
  function fullCover(n, singles) {
    var t = 0;
    for (var k = singles ? 1 : 2; k <= n; k++) t += choose(n, k);
    return t;
  }
  var NAMED = {
    trixie: { n: 3, singles: false }, patent: { n: 3, singles: true },
    yankee: { n: 4, singles: false }, lucky15: { n: 4, singles: true },
    canadian: { n: 5, singles: false }, lucky31: { n: 5, singles: true },
    heinz: { n: 6, singles: false }, lucky63: { n: 6, singles: true },
    superHeinz: { n: 7, singles: false }, goliath: { n: 8, singles: false }
  };
  function namedBets(name) { var b = NAMED[name]; return b ? fullCover(b.n, b.singles) : null; }

  // The return of a full-cover bet of `unit` on each line: `decimals` the
  // selections' decimal prices, `won` which selections won. Every line all of
  // whose selections won returns unit × the product of their prices.
  // `winning` lists those lines, smallest first: { picks: [index...], returns }.
  function fullCoverReturn(unit, decimals, won, singles) {
    var n = decimals.length, total = 0, lines = 0, winning = [];
    for (var mask = 1; mask < (1 << n); mask++) {
      var size = 0, all = true, prod = 1, picks = [];
      for (var i = 0; i < n; i++) if (mask & (1 << i)) { size++; picks.push(i); if (!won[i]) all = false; prod *= decimals[i]; }
      if (size < (singles ? 1 : 2)) continue;
      lines++;
      if (all) { total += unit * prod; winning.push({ picks: picks, returns: unit * prod }); }
    }
    winning.sort(function (x, y) { return x.picks.length - y.picks.length; });
    return { lines: lines, staked: unit * lines, returns: total, winning: winning };
  }

  // ---------------------------------------------------------------------
  // A pool: after the operator's deduction, the rest is shared among the
  // winning stakes. Dividend per `unit` staked on the winner.
  function dividend(pool, deduction, winningStakes, unit) {
    return pool * (1 - deduction) / winningStakes * unit;
  }

  var api = {
    RULE4: RULE4, RULE4_MOST: RULE4_MOST,
    rule4: rule4, rule4Total: rule4Total, afterRule4: afterRule4,
    eachWayTerms: eachWayTerms, placeOdds: placeOdds, eachWay: eachWay,
    deadHeat: deadHeat,
    normalise: normalise, orderChance: orderChance, placeChances: placeChances,
    ordered: ordered, choose: choose, fullCover: fullCover, NAMED: NAMED, namedBets: namedBets, fullCoverReturn: fullCoverReturn,
    dividend: dividend
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.mwRacing = api;
})(this);
