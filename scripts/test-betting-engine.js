#!/usr/bin/env node
/* Checks /assets/betting-engine.js against facts it did not produce:
 *
 *   1. prices are read as typed, and everything else is refused with a reason;
 *   2. fractional to decimal, implied probability, profit and returns match
 *      exact whole-number arithmetic (no division until the comparison);
 *   3. simplestFraction matches a brute-force search of every fraction with
 *      top and bottom numbers up to 2,000 and 100, for every decimal price
 *      from 1.01 to 20.00 (an exact fraction with a bottom number up to 20
 *      first, otherwise the simplest fraction that shows as the price), and
 *      round-trips every fraction with a bottom number up to 20; and the
 *      prices Module 1 teaches come out;
 *   4. a market's book, overround and margin match exact fraction arithmetic
 *      (BigInt) for random fractional prices; spread stakes add up to the total
 *      and return the same whichever outcome wins; both kinds of fair
 *      probability add up to 1, the proportional ones keep the ratios of the
 *      implied probabilities and the equal-points ones keep their differences;
 *   5. expected value matches the result of exactly k wins in 100 bets;
 *   6. an accumulator's price is the product of its legs, and its return at
 *      proportional fair chances is (1 ÷ book) per leg, checked on two-way legs;
 *   7. Poisson chances match k! worked out separately, add up to 1, and have
 *      mean and variance lambda; the score grid adds up to 1, its scores with
 *      n goals in all match a Poisson count at the sum of the rates, and under,
 *      both-teams-to-score and the match result match sums over the grid; and
 *      a simulation that never uses the Poisson formula (goals as events at
 *      random times through the match) agrees with the grid.
 *
 *   node scripts/test-betting-engine.js
 */
'use strict';
var B = require('../assets/betting-engine.js');
var failures = [];
function check(ok, msg) { if (!ok) failures.push(msg); }

// 1. Reading prices.
function reads(text, kind, decimal, num, den) {
  var p = B.price(text);
  check(!p.error && p.kind === kind && Math.abs(p.decimal - decimal) < 1e-12 && (num === undefined || (p.num === num && p.den === den)),
    'price("' + text + '") should read as ' + kind + ' ' + decimal + ', got ' + JSON.stringify(p));
}
reads('11/4', 'fractional', 3.75, 11, 4);
reads(' 11 / 4 ', 'fractional', 3.75, 11, 4);
reads('6/4', 'fractional', 2.5, 6, 4);          // kept as typed, not reduced to 3/2
reads('Evens', 'fractional', 2, 1, 1);
reads('evs', 'fractional', 2, 1, 1);
reads('1000/1', 'fractional', 1001, 1000, 1);
reads('3.75', 'decimal', 3.75);
reads('3', 'decimal', 3);
reads('1.01', 'decimal', 1.01);
reads('1001', 'decimal', 1001);
['', '1', '1.00', '0.5', '3.755', '1002', '0/4', '11/0', '1001/1', '-3', '11//4', '11/4.5', 'abc', '£3.75', '3,75'].forEach(function (t) {
  check(typeof B.price(t).error === 'string', 'price("' + t + '") should be refused');
});

// 2. Exact arithmetic. For fractional a/b and a stake of s pence:
//    decimal = (a + b) / b; implied = b / (a + b); profit = s·a / b; returns = s·(a + b) / b.
for (var a = 1; a <= 40; a++) for (var b = 1; b <= 40; b++) {
  var d = B.toDecimal(a, b);
  check(Math.abs(d * b - (a + b)) < 1e-9, 'toDecimal(' + a + ', ' + b + ')');
  check(Math.abs(B.implied(d) * (a + b) - b) < 1e-9, 'implied for ' + a + '/' + b);
  [1, 10, 1000, 2550].forEach(function (s) {
    check(Math.abs(B.profit(s, d) * b - s * a) < 1e-6, 'profit for ' + s + ' at ' + a + '/' + b);
    check(Math.abs(B.returns(s, d) * b - s * (a + b)) < 1e-6, 'returns for ' + s + ' at ' + a + '/' + b);
  });
}

// 3. simplestFraction against brute force, in whole hundredths throughout.
//    A fraction a/b "shows as" decimal price D (in hundredths) when
//    100(a + b)/b rounds, halves up, to D: 2·100(a + b) + b lies in [2bD, 2bD + 2b).
function showsAs(a, b, D) { var v = 200 * (a + b) + b; return v >= 2 * b * D && v < 2 * b * D + 2 * b; }
for (var D = 101; D <= 2000; D++) {
  var got = B.simplestFraction(D / 100), want = null;
  // An exact fraction with a bottom number up to 20 comes first.
  for (var ed = 1; ed <= 20 && !want; ed++) {
    for (var en = 1; en <= 2000 && !want; en++) if (100 * (en + ed) === D * ed) want = { num: en, den: ed };
  }
  for (var den = 1; den <= 100 && !want; den++) {
    for (var num = 1; num <= 2000; num++) {
      if (!showsAs(num, den, D)) continue;
      // Closest of the matches at this bottom number: compare |100(a + b) − D·b| across them.
      if (!want || Math.abs(100 * (num + den) - D * den) < Math.abs(100 * (want.num + want.den) - D * want.den)) want = { num: num, den: den };
    }
  }
  check(got && want && got.num === want.num && got.den === want.den,
    'simplestFraction(' + (D / 100).toFixed(2) + '): got ' + (got && got.num + '/' + got.den) + ', expected ' + (want && want.num + '/' + want.den));
  if (got) check(got.exact === (100 * (got.num + got.den) === D * got.den), 'simplestFraction(' + (D / 100).toFixed(2) + ').exact');
}
// Round trip: every fraction in lowest terms with a bottom number up to 20 whose
// decimal price is exact to two places comes back as itself.
function gcd(x, y) { while (y) { var t = x % y; x = y; y = t; } return x; }
for (var n2 = 1; n2 <= 100; n2++) for (var d2 = 1; d2 <= 20; d2++) {
  if (gcd(n2, d2) !== 1 || (100 * (n2 + d2)) % d2 !== 0) continue;
  var back = B.simplestFraction((n2 + d2) / d2);
  check(back.num === n2 && back.den === d2 && back.exact, 'round trip ' + n2 + '/' + d2 + ' gave ' + back.num + '/' + back.den);
}
// The prices Module 1 teaches.
function simplest(dec, num, den, exact) {
  var f = B.simplestFraction(dec);
  check(f.num === num && f.den === den && f.exact === exact, 'simplestFraction(' + dec + ') should be ' + num + '/' + den + (exact ? ' exactly' : '') + ', got ' + JSON.stringify(f));
}
simplest(3.75, 11, 4, true);
simplest(1.91, 10, 11, false);
simplest(3.70, 27, 10, true);
simplest(1.67, 2, 3, false);
simplest(2.00, 1, 1, true);
simplest(1.45, 9, 20, true);
simplest(1.05, 1, 20, true);
simplest(2.38, 11, 8, false);
simplest(1.01, 1, 67, false);  // no exact familiar twin: 1/67 is the simplest fraction that shows as 1.01
simplest(6.00, 5, 1, true);
check(Math.abs(B.implied(3.75) - 4 / 15) < 1e-12 && Math.abs(B.implied(3.70) - 1 / 3.7) < 1e-12, 'Module 1: 26.7% and 27.0%');
check(Math.abs(B.returns(10, 3.75) - 37.5) < 1e-9 && Math.abs(B.returns(10, 3.70) - 37) < 1e-9, 'Module 1: £37.50 and £37.00');

// 4. Markets, in exact fractions. A fraction is [numerator, denominator] in BigInt.
function frac(n, d) { var g = bgcd(n < 0n ? -n : n, d); return [n / g, d / g]; }
function bgcd(x, y) { while (y) { var t = x % y; x = y; y = t; } return x; }
function add(p, q) { return frac(p[0] * q[1] + q[0] * p[1], p[1] * q[1]); }
function val(p) { return Number(p[0]) / Number(p[1]); }
var seed = 12345;
function rnd(n) { seed = (seed * 1103515245 + 12345) % 2147483648; return 1 + seed % n; }
for (var trial = 0; trial < 3000; trial++) {
  var size = 2 + rnd(4) % 4, prices = [];     // 2 to 5 outcomes
  for (var k = 0; k < size; k++) prices.push([rnd(40), rnd(20)]);
  var decs = prices.map(function (q) { return (q[0] + q[1]) / q[1]; });
  var exactBook = prices.reduce(function (t, q) { return add(t, frac(BigInt(q[1]), BigInt(q[0] + q[1]))); }, [0n, 1n]);
  var bookNow = B.book(decs);
  check(Math.abs(bookNow - val(exactBook)) < 1e-12, 'book ' + JSON.stringify(prices));
  check(Math.abs(B.overround(decs) - (val(exactBook) - 1)) < 1e-12, 'overround ' + JSON.stringify(prices));
  // margin = (book − 1) / book, exactly
  var exactMargin = frac(exactBook[0] - exactBook[1], exactBook[0]);
  check(Math.abs(B.margin(decs) - val(exactMargin)) < 1e-12, 'margin ' + JSON.stringify(prices));
  var sp = B.spread(100, decs), staked = 0;
  sp.stakes.forEach(function (st, i) {
    staked += st;
    check(Math.abs(st * decs[i] - sp.returns) < 1e-9, 'spread returns the same on outcome ' + i + ' of ' + JSON.stringify(prices));
  });
  check(Math.abs(staked - 100) < 1e-9, 'spread stakes add up to the total, ' + JSON.stringify(prices));
  check(Math.abs(sp.returns - 100 * (1 - val(exactMargin))) < 1e-9, 'spread returns are the total less the margin');
  // Paid 100 whatever happens: each stake times its price is exactly 100, and
  // the stakes add up to 100 × the book (in exact fractions: 100·b/(a + b) each).
  var tp = B.stakesToPay(100, decs), exactStaked = [0n, 1n];
  tp.stakes.forEach(function (st, i) {
    check(Math.abs(st * decs[i] - 100) < 1e-9, 'stakesToPay pays 100 on outcome ' + i + ' of ' + JSON.stringify(prices));
    exactStaked = add(exactStaked, frac(100n * BigInt(prices[i][1]), BigInt(prices[i][0] + prices[i][1])));
  });
  check(Math.abs(tp.staked - val(exactStaked)) < 1e-9, 'stakesToPay total is 100 × the book, ' + JSON.stringify(prices));
  var fp = B.fairProportional(decs), fe = B.fairEqual(decs), sumP = 0, sumE = 0;
  fp.forEach(function (x) { sumP += x; }); fe.forEach(function (x) { sumE += x; });
  check(Math.abs(sumP - 1) < 1e-12 && Math.abs(sumE - 1) < 1e-12, 'fair probabilities add up to 1, ' + JSON.stringify(prices));
  for (var i = 1; i < size; i++) {
    check(Math.abs(fp[i] / fp[0] - decs[0] / decs[i]) < 1e-9, 'proportional keeps the ratios, ' + JSON.stringify(prices));
    check(Math.abs((fe[i] - fe[0]) - (1 / decs[i] - 1 / decs[0])) < 1e-12, 'equal points keeps the differences, ' + JSON.stringify(prices));
  }
}
// The match Modules 1 to 3 use: 2.10, 3.40, 3.60.
var match = [2.10, 3.40, 3.60];
check(Math.abs(B.book(match) - (1 / 2.1 + 1 / 3.4 + 1 / 3.6)) < 1e-12 && B.book(match).toFixed(4) === '1.0481', 'Module 2: the book is 104.81%');
check(B.margin(match).toFixed(4) === '0.0459', 'Module 2: the margin is 4.59%');
check(B.spread(100, match).returns.toFixed(2) === '95.41', 'Module 2: £100 spread returns £95.41');
check(B.stakesToPay(100, match).stakes.map(function (x) { return x.toFixed(2); }).join(' ') === '47.62 29.41 27.78' && B.stakesToPay(100, match).staked.toFixed(2) === '104.81', 'Module 2: £47.62, £29.41, £27.78, £104.81 in all');

// 5. Expected value: exactly k wins in 100 bets of `stake` at a fractional price a/b.
[[2, 1], [11, 4], [4, 6], [1, 1], [9, 1]].forEach(function (q) {
  var dec = (q[0] + q[1]) / q[1];
  for (var wins = 0; wins <= 100; wins += 5) {
    // In pence and whole fractions: each win makes stake·a/b, each loss costs stake.
    var stakeP = 1000, total = frac(BigInt(wins * stakeP * q[0]) - BigInt((100 - wins) * stakeP * q[1]), BigInt(q[1]));
    var perBet = val(total) / 100 / 100;      // pounds per bet
    check(Math.abs(B.expectedValue(10, wins / 100, dec) - perBet) < 1e-9, 'expected value at ' + q.join('/') + ' winning ' + wins + ' in 100');
    check(Math.abs(B.edge(wins / 100, dec) - perBet / 10) < 1e-12, 'edge at ' + q.join('/') + ' winning ' + wins + ' in 100');
  }
});

// 6. Accumulators.
[[1.91, 1.91], [2.10, 3.40, 3.60], [1.5, 1.5, 1.5, 1.5, 1.5]].forEach(function (legs) {
  var prod = 1; legs.forEach(function (d) { prod *= d; });
  check(Math.abs(B.accumulator(legs) - prod) < 1e-9, 'accumulator of ' + legs.join(', '));
});
// n legs, each a two-way market priced 1.91 both sides: each side's fair chance is
// exactly 1/2, so an n-fold wins with chance 1/2^n and pays 1.91^n.
for (var legsN = 1; legsN <= 12; legsN++) {
  var direct = Math.pow(0.5, legsN) * Math.pow(1.91, legsN);
  check(Math.abs(B.accumulatorReturn(B.book([1.91, 1.91]), legsN) - direct) < 1e-12, 'accumulatorReturn for a ' + legsN + '-fold at 1.91');
}

// 7. Poisson goals.
function factorial(n) { var f = 1n; for (var i = 2n; i <= BigInt(n); i++) f *= i; return Number(f); }
[0.3, 1.1, 1.5, 2.7, 4].forEach(function (lam) {
  var sum = 0, mean = 0, sq = 0;
  for (var k = 0; k <= 40; k++) {
    var p = B.poisson(k, lam);
    if (k <= 15) check(Math.abs(p - Math.exp(-lam) * Math.pow(lam, k) / factorial(k)) < 1e-12, 'poisson(' + k + ', ' + lam + ')');
    sum += p; mean += k * p; sq += k * k * p;
  }
  check(Math.abs(sum - 1) < 1e-12 && Math.abs(mean - lam) < 1e-9 && Math.abs(sq - mean * mean - lam) < 1e-9, 'poisson(·, ' + lam + ') adds up to 1 with mean and variance ' + lam);
});
[[1.5, 1.1], [1.8, 0.9], [1.3, 1.3], [0.4, 3.2], [2.5, 2.5]].forEach(function (pair) {
  var lh = pair[0], la = pair[1], g = B.scoreGrid(lh, la), all = g.rest, byTotal = [], tag = lh + ' v ' + la;
  g.cells.forEach(function (row, h) { row.forEach(function (p, a) { all += p; byTotal[h + a] = (byTotal[h + a] || 0) + p; }); });
  check(Math.abs(all - 1) < 1e-12 && g.rest >= 0 && g.rest < 1e-6, 'score grid adds up to 1, ' + tag);
  for (var n = 0; n <= 10; n++) check(Math.abs(byTotal[n] - B.poisson(n, lh + la)) < 1e-12, 'scores with ' + n + ' goals in all match Poisson(' + (lh + la) + '), ' + tag);
  [0.5, 1.5, 2.5, 3.5, 4.5].forEach(function (line) {
    var u = 0; g.cells.forEach(function (row, h) { row.forEach(function (p, a) { if (h + a < line) u += p; }); });
    check(Math.abs(B.under(line, lh, la) - u) < 1e-12, 'under ' + line + ', ' + tag);
  });
  var c = g.cells, colZero = 0, rowZero = 0;
  for (var i = 0; i <= B.MOST_GOALS; i++) { rowZero += c[0][i]; colZero += c[i][0]; }
  // The grid stops at MOST_GOALS a side, so a sum over it can miss up to its leftover share (g.rest).
  check(Math.abs(B.bothScore(lh, la) - (1 - rowZero - colZero + c[0][0])) <= 2 * g.rest + 1e-12, 'both teams to score, ' + tag);
  var r = B.matchResult(lh, la), home = 0, draw = 0, away = 0;
  c.forEach(function (row, h) { row.forEach(function (p, a) { if (h > a) home += p; else if (h === a) draw += p; else away += p; }); });
  check(Math.abs(r.home - home) < 1e-12 && Math.abs(r.draw - draw) < 1e-12 && Math.abs(r.away - away) < 1e-12, 'match result, ' + tag);
  if (lh === la) check(Math.abs(r.home - r.away) < 1e-12, 'equal rates give equal home and away chances, ' + tag);
});
// Simulation: each team's goals arrive as events at random times through the
// match (gaps drawn from an exponential at the team's rate). No Poisson formula.
var simSeed = 7;
function uniform() { simSeed = (simSeed * 16807) % 2147483647; return simSeed / 2147483647; }
function goalsIn(rate) { var t = -Math.log(uniform()) / rate, n = 0; while (t < 1) { n++; t += -Math.log(uniform()) / rate; } return n; }
[[1.5, 1.1], [1.8, 0.9]].forEach(function (pair) {
  var matches = 200000, hw = 0, dr = 0, u25 = 0, both = 0;
  for (var m = 0; m < matches; m++) {
    var h = goalsIn(pair[0]), a = goalsIn(pair[1]);
    if (h > a) hw++; else if (h === a) dr++;
    if (h + a < 2.5) u25++;
    if (h > 0 && a > 0) both++;
  }
  var r = B.matchResult(pair[0], pair[1]), tol = 0.005;
  check(Math.abs(hw / matches - r.home) < tol && Math.abs(dr / matches - r.draw) < tol, 'simulated match result agrees, ' + pair.join(' v '));
  check(Math.abs(u25 / matches - B.under(2.5, pair[0], pair[1])) < tol && Math.abs(both / matches - B.bothScore(pair[0], pair[1])) < tol, 'simulated under 2.5 and both teams to score agree, ' + pair.join(' v '));
});

// 8. Half-time/full-time. Each half is a separate Poisson match; added over the
// half-time results, each full-time column must be the whole match's result
// (two independent Poisson halves make one Poisson match), and each half-time
// row must be the first half's own result.
[[1.62, 0.968, 0.45], [1.5, 1.1, 0.5], [0.4, 2.3, 0.4], [2.8, 0.6, 0.55]].forEach(function (t) {
  var c = B.htft(t[0], t[1], t[2]), whole = B.matchResult(t[0], t[1]), first = B.matchResult(t[2] * t[0], t[2] * t[1]), tag = t.join(', ');
  var col = [0, 1, 2].map(function (j) { return c[0][j] + c[1][j] + c[2][j]; }), row = c.map(function (r) { return r[0] + r[1] + r[2]; });
  check(Math.abs(col[0] - whole.home) < 1e-9 && Math.abs(col[1] - whole.draw) < 1e-9 && Math.abs(col[2] - whole.away) < 1e-9, 'half-time/full-time columns add up to the full-time result, ' + tag);
  check(Math.abs(row[0] - first.home) < 1e-9 && Math.abs(row[1] - first.draw) < 1e-9 && Math.abs(row[2] - first.away) < 1e-9, 'half-time/full-time rows add up to the half-time result, ' + tag);
});
// Simulation of halves: goal times through the match, the half-time score read at `share` of the way.
(function () {
  var share = 0.45, lh = 1.62, la = 0.968, n = 200000, cells = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  function times(rate) { var out = [], t = -Math.log(uniform()) / rate; while (t < 1) { out.push(t); t += -Math.log(uniform()) / rate; } return out; }
  function res(d) { return d > 0 ? 0 : d === 0 ? 1 : 2; }
  for (var m = 0; m < n; m++) {
    var h = times(lh), a = times(la);
    var hh = h.filter(function (x) { return x < share; }).length, ah = a.filter(function (x) { return x < share; }).length;
    cells[res(hh - ah)][res(h.length - a.length)]++;
  }
  var c = B.htft(lh, la, share), worst = 0;
  for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) worst = Math.max(worst, Math.abs(cells[i][j] / n - c[i][j]));
  check(worst < 0.005, 'simulated half-time/full-time agrees (worst cell off by ' + worst.toFixed(4) + ')');
})();

// 9. Asian handicaps. Settlement against the rules written out case by case,
// and fair prices against an independent sum over goal differences.
function settleByHand(line, margin, d) {
  // Whole and half lines: one bet. Quarter lines: half the stake on each neighbour.
  function one(l) { var x = margin + l; return x > 0 ? d : x === 0 ? 1 : 0; }
  var q = Math.round(line * 4);
  if (q % 2 === 0) return one(line);
  return (one((q - 1) / 4) + one((q + 1) / 4)) / 2;
}
for (var q4 = -12; q4 <= 12; q4++) for (var mg = -5; mg <= 5; mg++) [1.5, 1.95, 2.4].forEach(function (d) {
  check(Math.abs(B.asianReturn(q4 / 4, mg, d) - settleByHand(q4 / 4, mg, d)) < 1e-12, 'Asian settlement, line ' + q4 / 4 + ', margin ' + mg + ', price ' + d);
});
check(B.asianReturn(-0.75, 1, 2) === 1.5 && B.asianReturn(-0.25, 0, 2) === 0.5 && B.asianReturn(0.25, 0, 2) === 1.5 && B.asianReturn(0, 0, 2) === 1, 'Asian settlement on the four lines Module 9 works through');
check(B.asianLine(-0.75) && B.asianLine(2) && !B.asianLine(-0.6) && !B.asianLine(NaN), 'only quarter-goal steps are Asian lines');
[[1.62, 0.968], [1.1, 1.4], [2.5, 0.7]].forEach(function (pair) {
  var r = B.matchResult(pair[0], pair[1]);
  // Level ball (0): win on a win, stake back on a draw. Fair price: (1 − draw) ÷ win.
  check(Math.abs(B.asianFair(0, pair[0], pair[1]) - (1 - r.draw) / r.home) < 1e-9, 'level-ball fair price, ' + pair.join(' v '));
  // −0.5 is the plain win: fair price 1 ÷ win.
  check(Math.abs(B.asianFair(-0.5, pair[0], pair[1]) - 1 / r.home) < 1e-9, '−0.5 fair price is 1 ÷ win, ' + pair.join(' v '));
  // At its fair price, every line returns exactly £1 on average.
  for (var q = -8; q <= 8; q++) {
    var line = q / 4, fair = B.asianFair(line, pair[0], pair[1]), diff = B.goalDiff(pair[0], pair[1]), back = 0;
    for (var d = -B.MOST_GOALS; d <= B.MOST_GOALS; d++) back += diff[d] * settleByHand(line, d, fair);
    check(Math.abs(back - 1) < 1e-9, 'line ' + line + ' returns £1 on average at its fair price, ' + pair.join(' v '));
  }
});

// 10. Staking. Kelly's stake is where growth is greatest; losing runs against
// every sequence of results counted one by one, and the shortcut close by.
[[0.55, 2], [0.3, 4], [0.62, 1.8], [0.1, 12]].forEach(function (t) {
  var f = B.kelly(t[0], t[1]), g = B.growth(f, t[0], t[1]);
  check(g >= B.growth(f - 0.001, t[0], t[1]) && g >= B.growth(f + 0.001, t[0], t[1]), 'growth is greatest at the Kelly stake, ' + t.join(' at '));
  check(Math.abs(B.growth(2 * f, t[0], t[1])) < Math.abs(g), 'twice Kelly grows less than Kelly, ' + t.join(' at '));
});
check(Math.abs(B.kelly(0.55, 2) - 0.1) < 1e-12 && B.kelly(0.5, 1.91) < 0, 'Kelly on Module 10\'s figures, and no bet without an edge');
[[12, 0.45, 3], [14, 0.6, 4], [10, 0.5, 1], [16, 0.3, 2], [8, 0.45, 9]].forEach(function (t) {
  var bets = t[0], lose = t[1], run = t[2], total = 0;
  for (var mask = 0; mask < (1 << bets); mask++) {
    var p = 1, longest = 0, cur = 0;
    for (var b = 0; b < bets; b++) { var lost = (mask >> b) & 1; p *= lost ? lose : 1 - lose; cur = lost ? cur + 1 : 0; if (cur > longest) longest = cur; }
    if (longest >= run) total += p;
  }
  check(Math.abs(B.losingRun(bets, lose, run) - total) < 1e-12, 'losing run of ' + run + ' in ' + bets + ' bets counted one by one');
});
[[1000, 0.45, 10], [1000, 0.45, 15], [500, 0.5, 12], [2000, 0.6, 20]].forEach(function (t) {
  var exact = B.losingRun(t[0], t[1], t[2]), quick = B.losingRunShortcut(t[0], t[1], t[2]);
  check(Math.abs(quick - exact) <= 0.01 * exact + 1e-9, 'the losing-run shortcut is within 1% of the exact chance, ' + t.join(', '));
});

// 11. Is the edge real? The spread of profit per £1 against the variance worked
// out from the two outcomes; Φ against known values; closing-line value by hand.
[[2, 1000], [3.5, 400], [1.5, 2500], [11, 100]].forEach(function (t) {
  var d = t[0], n = t[1], p = 1 / d, mean = p * (d - 1) - (1 - p), variance = p * Math.pow(d - 1 - mean, 2) + (1 - p) * Math.pow(-1 - mean, 2);
  check(Math.abs(B.roiSpread(d, n) - Math.sqrt(variance / n)) < 1e-12, 'spread of profit per £1, price ' + d + ', ' + n + ' bets');
  check(Math.abs(B.roiSpread(d, B.betsNeeded(0.05, d, 2)) * 2 - 0.05) < 1e-12, 'bets needed puts a 5% edge two spreads above nothing, price ' + d);
});
[[0, 0.5], [1, 0.8413447460685429], [-1.96, 0.024997895148220435], [2.5, 0.9937903346742238], [-4, 3.167124183311992e-5], [6, 0.9999999990134123]].forEach(function (t) {
  check(Math.abs(B.normal(t[0]) - t[1]) < 1e-12, 'Φ(' + t[0] + ')');
});
check(Math.abs(B.luckChance(0.03, 2, 1000) - (1 - B.normal(0.03 / Math.sqrt(1 / 1000)))) < 1e-15, 'chance of a record by luck');
(function () {
  var closing = [2.0, 3.5, 4.0], book = 1 / 2 + 1 / 3.5 + 1 / 4;
  check(Math.abs(B.closingValue(2.2, closing, 0) - (2.2 * (1 / 2) / book - 1)) < 1e-12, 'closing-line value by hand');
  check(Math.abs(B.closingValue(2.0 * book, closing, 0)) < 1e-12, 'no closing-line value at the closing fair price');
})();
// Simulated records: how often bets with no edge show a profit per £1 above two spreads.
(function () {
  var seed = 3, d = 2.5, n = 400, runs = 20000, above = 0, line = 2 * B.roiSpread(d, n);
  function u() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  for (var r = 0; r < runs; r++) { var profit = 0; for (var i = 0; i < n; i++) profit += u() < 1 / d ? d - 1 : -1; if (profit / n > line) above++; }
  check(Math.abs(above / runs - (1 - B.normal(2))) < 0.006, 'simulated no-edge records beat two spreads about 2.3% of the time (' + (100 * above / runs).toFixed(2) + '%)');
})();

// 12. Several bets at once: one bet is Kelly; two identical even-money bets have
// a closed form; every case beats a grid of nearby stakes, and at the best stakes
// no stake can move (each is either 0 with a downhill slope, or flat).
check(Math.abs(B.multiKelly([{ p: 0.55, decimal: 2 }])[0] - 0.1) < 1e-10, 'one bet: the Kelly stake');
check(B.multiKelly([{ p: 0.5, decimal: 1.91 }])[0] === 0, 'no edge: no stake');
(function () {
  var p = 0.55, q = 0.45, f = B.multiKelly([{ p: p, decimal: 2 }, { p: p, decimal: 2 }]), closed = (p * p - q * q) / (2 * (p * p + q * q));
  check(Math.abs(f[0] - closed) < 1e-10 && Math.abs(f[1] - closed) < 1e-10, 'two even-money bets at 55%: each (p² − q²) ÷ (2(p² + q²))');
})();
[[{ p: 0.3, decimal: 4 }, { p: 0.55, decimal: 2 }], [{ p: 0.6, decimal: 1.8 }, { p: 0.12, decimal: 10 }, { p: 0.5, decimal: 2.1 }], [{ p: 0.5, decimal: 1.95 }, { p: 0.55, decimal: 2 }], [{ p: 0.9, decimal: 1.3 }, { p: 0.85, decimal: 1.35 }, { p: 0.95, decimal: 1.2 }, { p: 0.8, decimal: 1.4 }]].forEach(function (bets, c) {
  var f = B.multiKelly(bets), best = B.multiGrowth(f, bets), worse = 0;
  for (var j = 0; j < bets.length; j++) [-0.002, 0.002].forEach(function (dx) {
    var g = f.slice(); g[j] = Math.max(0, g[j] + dx);
    var wsum = g.reduce(function (t, x) { return t + x; }, 0);
    if (wsum < 1 && B.multiGrowth(g, bets) > best + 1e-12) worse++;
  });
  check(worse === 0, 'several bets, case ' + (c + 1) + ': no nearby stakes grow faster');
  check(f.reduce(function (t, x) { return t + x; }, 0) < 1, 'several bets, case ' + (c + 1) + ': the stakes together are less than the bankroll');
});

// 13. Exchanges: settlement written out for a back and a lay, with commission on net winnings.
[[3, 10, 0.05], [1.5, 40, 0.02], [11, 2.5, 0.05], [2, 100, 0]].forEach(function (t) {
  var d = t[0], s = t[1], c = t[2];
  var backWin = s * (d - 1) * (1 - c), layWin = s * (1 - c), layLoss = s * (d - 1);
  check(Math.abs(s * (B.afterCommission(d, c) - 1) - backWin) < 1e-9, 'back bet profit after commission, ' + t.join(', '));
  check(Math.abs(B.liability(s, d) - layLoss) < 1e-9, 'lay liability, ' + t.join(', '));
  // The lay risks the liability to win the backer's stake less commission: as a back bet of the liability.
  check(Math.abs(layLoss * (B.layAsBack(d, c) - 1) - layWin) < 1e-9, 'a lay is a back bet on "not this" at the equivalent price, ' + t.join(', '));
  check(Math.abs(B.breakEven(d, c) * B.afterCommission(d, c) - 1) < 1e-12, 'break-even chance, ' + t.join(', '));
});

// 14 and 15. Free bets and hedging: settlement written out both ways must come
// out equal, and equal to the amount the engine says.
[[10, 6, 6.2, 0.05], [25, 2, 2.06, 0.02], [5, 11, 12, 0], [100, 1.5, 1.52, 0.05]].forEach(function (t) {
  var F = t[0], b = t[1], l = t[2], c = t[3], h = B.freeLayStake(F, b, l, c);
  var backWins = F * (b - 1) - h * (l - 1), backLoses = h * (1 - c);
  check(Math.abs(backWins - backLoses) < 1e-9 && Math.abs(backLoses - B.freeLayKept(F, b, l, c)) < 1e-9, 'free bet laid off comes out the same both ways, ' + t.join(', '));
  check(Math.abs(B.freeBetValue(F, b, 1 / b) - F * (b - 1) / b) < 1e-12, 'free bet value at the price\'s own chance, ' + t.join(', '));
  var e = B.equalLay(F, b, l, c), wins = F * (b - 1) - e * (l - 1), loses = -F + e * (1 - c);
  check(Math.abs(wins - loses) < 1e-9 && Math.abs(loses - B.equalLayResult(F, b, l, c)) < 1e-9, 'a back laid to come out equal does, ' + t.join(', '));
});
check(Math.abs(B.fairCashOut(10, 5, 0.4) - 20) < 1e-12, 'fair cash-out: the return times the chance now');
// A selection's fair chance in proportion matches the market's: the same as fairProportional for that selection.
[[2.1, 3.4, 3.6], [1.25, 6, 11], [6, 1.5, 4.5]].forEach(function (m) {
  var book = m.reduce(function (t, d) { return t + 1 / d; }, 0), fair = B.fairProportional(m);
  m.forEach(function (d, i) { check(Math.abs(B.fairInProportion(d, book) - fair[i]) < 1e-12, 'one selection\'s fair chance in proportion, ' + m.join(', ')); });
});
// A stake-returned free bet is worth the whole return times the chance; at the price's own chance that is the stake.
check(Math.abs(B.freeBetValueReturned(10, 6, 1 / 6) - 10) < 1e-12 && Math.abs(B.freeBetValueReturned(10, 6, B.fairInProportion(6, 1.05)) - 10 / 1.05) < 1e-12, 'stake-returned free bet value');

// 16. In-play: with everything still to come and level, it's the whole match;
// with nothing to come, the score decides; and the chances match a simulation of
// the rest of the match.
[[1.62, 0.968], [1.1, 1.4]].forEach(function (pair) {
  var whole = B.matchResult(pair[0], pair[1]), start = B.inPlay(pair[0], pair[1], 1, 0);
  check(Math.abs(whole.home - start.home) < 1e-12 && Math.abs(whole.draw - start.draw) < 1e-12, 'in-play at kick-off is the match result, ' + pair.join(' v '));
  var end = B.inPlay(pair[0], pair[1], 0, 1);
  check(Math.abs(end.home - 1) < 1e-12 && end.draw < 1e-12, 'in-play at the final whistle, one goal up, is a home win, ' + pair.join(' v '));
});
(function () {
  var seed = 21, n = 200000, home = 0, draw = 0, lh = 1.62 * 0.65, la = 0.968 * 0.65;
  function u() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function count(rate) { var t = -Math.log(u()) / rate, k = 0; while (t < 1) { k++; t += -Math.log(u()) / rate; } return k; }
  for (var m = 0; m < n; m++) { var f = 1 + count(lh) - count(la); if (f > 0) home++; else if (f === 0) draw++; }
  var r = B.inPlay(1.62, 0.968, 0.65, 1);
  check(Math.abs(home / n - r.home) < 0.005 && Math.abs(draw / n - r.draw) < 0.005, 'simulated rest of the match agrees with in-play chances');
})();

if (failures.length) { console.error('Betting engine:\n  ' + failures.slice(0, 30).join('\n  ') + (failures.length > 30 ? '\n  …and ' + (failures.length - 30) + ' more' : '')); process.exit(1); }
console.log('betting engine: prices read and refused as they should be; conversions, chances and pay-outs match exact arithmetic; simplest fractions match a search of every fraction; books, margins, spread stakes and fair probabilities match exact fractions in 3,000 random markets; expected value matches k wins in 100 bets; accumulators multiply; Poisson goals, the score grid and its markets match independent sums and a 400,000-match simulation; half-time/full-time adds up to both halves and matches a 200,000-match simulation; Asian settlement matches the rules case by case and every line returns £1 at its fair price; Kelly maximises growth; losing runs match every sequence counted one by one; record spreads match the two-outcome variance and 20,000 simulated records; Φ matches known values; several-bet Kelly stakes match the closed form and beat every nearby stake; exchange settlement matches commission on net winnings; free-bet lay-offs and hedges come out equal both ways; in-play chances match kick-off, the final whistle and a 200,000-match simulation');
