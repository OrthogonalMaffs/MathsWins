#!/usr/bin/env node
/* Checks /assets/trading-engine.js against facts it did not produce:
 *
 *   1. pips and spreads: a pip on a standard lot is 10 units of the quote
 *      currency, and the spread cost is pips × pip value × trades;
 *   2. leverage: the margin, and that a move of 1 ÷ leverage takes the whole
 *      margin, and the FCA close-out at half of it;
 *   3. expectancy: against every sequence of wins and losses for short runs;
 *      the break-even win rate gives an expectancy of nought;
 *   4. losing runs: against a count of every sequence for n up to 16;
 *   5. sizing: losses at a fixed amount and a fixed fraction, multiplied out;
 *      the recovery gain against a direct calculation;
 *   6. Kelly: the growth rate is highest at the Kelly fraction, by a search;
 *   7. falling to a level: against every sequence of wins and losses for short
 *      runs, followed trade by trade, and against a simulation of longer ones;
 *   8. the figures the Trading lessons type;
 *   9. edges: the average and spread against every sequence of trades; luck
 *      alone against every sequence; survivors against a simulation.
 *
 *   node scripts/test-trading-engine.js
 */
'use strict';
var T = require('../assets/trading-engine.js');
var failures = [];
function check(ok, msg) { if (!ok) failures.push(msg); }
function near(a, b, tol) { return Math.abs(a - b) <= (tol || 1e-12); }

// 1. Pips and spreads.
check(near(T.pipValue(T.STANDARD_LOT).quote, 10, 1e-9), 'a pip on a standard lot is 10 units of the quote currency');
check(near(T.pipValue(T.STANDARD_LOT, 1.25).pounds, 8, 1e-9), 'at 1.25 dollars a pound, $10 is £8');
var sc = T.spreadCost(1.2, 100000, 1.25, 100);
check(near(sc.each, 9.6, 1e-9) && near(sc.total, 960, 1e-9), 'a 1.2-pip spread on a lot at 1.25: £9.60 a trade, £960 over 100');

// 2. Leverage.
[1, 2, 5, 10, 20, 30].forEach(function (lev) {
  var l = T.leverage(10000, lev), move = l.wipeOut;
  check(near(l.margin, 10000 / lev, 1e-9) && near(move * 10000, l.margin, 1e-9), lev + ':1: a move of 1 ÷ leverage takes the margin');
  check(near(l.closeOut * 10000, l.margin * T.FCA_CLOSE_OUT, 1e-9), lev + ':1: the close-out comes when half the margin is gone');
});
check(T.leverage(1000, 0.5) === null && T.FCA_MOST_LEVERAGE === 30 && T.FCA_CLOSE_OUT === 0.5, 'leverage below 1 is refused; FCA 30:1 and 50% close-out');

// 3. Expectancy, against every sequence.
[[0.55, 1, 0], [0.7, 1 / 3, 0], [0.35, 3, 0], [0.45, 2, 0.1], [0.5, 1.5, 0.05]].forEach(function (x) {
  var w = x[0], r = x[1], c = x[2], n = 8, total = 0;
  for (var mask = 0; mask < (1 << n); mask++) {
    var p = 1, res = 0;
    for (var i = 0; i < n; i++) { if (mask & (1 << i)) { p *= w; res += r - c; } else { p *= 1 - w; res += -1 - c; } }
    total += p * res;
  }
  check(near(total / n, T.expectancy(w, r, c), 1e-12), 'expectancy(' + x + ') against every sequence of 8 trades');
  check(near(T.expectancy(T.breakEvenWin(r, c), r, c), 0, 1e-12), 'breakEvenWin(' + r + ', ' + c + ') gives nought');
});
check(near(T.breakEvenWin(1), 0.5, 1e-12) && near(T.breakEvenWin(2), 1 / 3, 1e-12) && near(T.breakEvenWin(3), 0.25, 1e-12), 'break-even at 1, 2 and 3 to 1: 50%, 33.3%, 25%');

// 4. Losing runs, against every sequence.
for (var n = 1; n <= 16; n++) [1, 2, 3, 5].forEach(function (k) {
  [0.45, 0.55].forEach(function (q) {
    var hit = 0;
    for (var mask = 0; mask < (1 << n); mask++) {
      var p = 1, run = 0, best = 0;
      for (var i = 0; i < n; i++) { if (mask & (1 << i)) { p *= q; run++; if (run > best) best = run; } else { p *= 1 - q; run = 0; } }
      if (best >= k) hit += p;
    }
    check(near(T.lossRun(n, k, q), hit, 1e-12), 'lossRun(' + n + ', ' + k + ', ' + q + ') against every sequence');
  });
});

// 5. Sizing.
check(T.afterLosses(10000, 5, { amount: 1000 }) === 5000 && T.afterLosses(10000, 5, { amount: 200 }) === 9000, 'fixed amounts: £5,000 and £9,000 after five losses');
check(near(T.afterLosses(10000, 5, { fraction: 0.1 }), 10000 * 0.9 * 0.9 * 0.9 * 0.9 * 0.9, 1e-9), 'a fixed 10% multiplied out over five losses');
[0.1, 0.2, 0.3, 0.5, 0.7].forEach(function (d) { check(near((1 + T.recoveryGain(d)) * (1 - d), 1, 1e-12), 'recovering from a ' + d + ' fall gets back to the start'); });

// 6. Kelly maximises growth.
[[0.55, 2], [0.6, 1], [0.45, 2], [0.4, 3]].forEach(function (x) {
  var k = T.kelly(x[0], x[1]), best = 0, bestF = 0;
  for (var f = 0; f < 0.999; f += 0.0005) { var g = T.growth(x[0], x[1], f); if (g > best) { best = g; bestF = f; } }
  check(Math.abs(bestF - Math.max(0, k)) <= 0.0006, 'kelly(' + x + ') = ' + k + ' and a search finds the best fraction at ' + bestF);
});
check(near(T.kelly(0.55, 2), 0.325, 1e-12), 'Kelly at 55% and 2 to 1 is 32.5%');
check(T.growth(0.55, 2, 2 * T.kelly(0.55, 2)) < 0.001 && T.growth(0.55, 2, 0.02) > 0, 'twice Kelly barely grows; 2% grows');

// 7. Falling to a level.
[[0.55, 2, 0.1, 12, 0.5], [0.55, 2, 0.25, 10, 0.5], [0.5, 1, 0.2, 14, 0.6], [0.4, 3, 0.15, 12, 0.7]].forEach(function (x) {
  var w = x[0], r = x[1], f = x[2], n = x[3], level = x[4], fell = 0;
  for (var mask = 0; mask < (1 << n); mask++) {
    var p = 1, bal = 1, down = false;
    for (var i = 0; i < n; i++) {
      if (mask & (1 << i)) { p *= w; bal *= 1 + r * f; } else { p *= 1 - w; bal *= 1 - f; }
      if (bal <= level + 1e-12) down = true;
    }
    if (down) fell += p;
  }
  check(near(T.fallChance(w, r, f, n, level), fell, 1e-12), 'fallChance(' + x + ') against every sequence: ' + T.fallChance(w, r, f, n, level) + ', counted ' + fell);
});
(function () {
  var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  var sims = 20000, fell = 0;
  for (var s = 0; s < sims; s++) { var bal = 1; for (var i = 0; i < 300; i++) { bal *= rnd() < 0.55 ? 1.2 : 0.9; if (bal <= 0.5) { fell++; break; } } }
  var exact = T.fallChance(0.55, 2, 0.1, 300, 0.5), se = Math.sqrt(exact * (1 - exact) / sims);
  check(Math.abs(fell / sims - exact) < 4 * se, 'fallChance(55%, 2 to 1, 10%, 300, half) ' + exact + ' against a simulation ' + fell / sims);
})();
check(T.fallChance(0.55, 2, 0, 10, 0.5) === null && T.fallChance(0.55, 2, 0.1, T.MOST_TRADES + 1, 0.5) === null, 'out-of-range sizing is refused');

// 9. Edges and survivorship.
(function () {
  var seed = 3; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  [[0.45, 200, 100, 10], [0.55, 100, 100, 0], [0.3, 300, 100, 5]].forEach(function (x) {
    var e = T.edgeStats(x[0], x[1], x[2], x[3], 100, 2), n = 6, m = 0, sq = 0;
    for (var mask = 0; mask < (1 << n); mask++) {
      var p = 1, tot = 0;
      for (var i = 0; i < n; i++) { if (mask & (1 << i)) { p *= x[0]; tot += x[1] - x[3]; } else { p *= 1 - x[0]; tot -= x[2] + x[3]; } }
      m += p * tot / n; sq += p * tot * tot;
    }
    var sdN = Math.sqrt(sq - Math.pow(m * n, 2));
    check(near(e.mean, m, 1e-9) && near(e.sd * Math.sqrt(n), sdN, 1e-9), 'edgeStats(' + x + ') against every sequence of 6 trades');
    check(near(e.se, e.sd / 10, 1e-12) && near(Math.sqrt(e.needed) * e.mean, 2 * e.sd, 1e-9), 'edgeStats: standard error and trades needed');
  });
  for (var n = 1; n <= 14; n++) {
    var ahead = 0;
    for (var mask = 0; mask < (1 << n); mask++) { var w = 0; for (var i = 0; i < n; i++) if (mask & (1 << i)) w++; if (2 * w > n) ahead++; }
    check(near(T.aheadByLuck(n), ahead / (1 << n), 1e-12), 'aheadByLuck(' + n + ') against every sequence');
  }
  var sims = 20000, hits = 0;
  for (var s2 = 0; s2 < sims; s2++) { var any = false; for (var t = 0; t < 50 && !any; t++) { var ok = true; for (var y = 0; y < 5; y++) if (rnd() >= 0.5) { ok = false; break; } if (ok) any = true; } if (any) hits++; }
  var sv = T.survivors(50, 5, 0.5), se = Math.sqrt(sv.atLeastOne * (1 - sv.atLeastOne) / sims);
  check(near(T.survivors(1000, 5, 0.5).expected, 31.25, 1e-9) && Math.abs(hits / sims - sv.atLeastOne) < 4 * se, 'survivors: 31.25 of 1,000; at least one of 50, against a simulation');
})();

// 7b. Sizing by the stop, against direct arithmetic in whole pennies and price steps.
(function () {
  var seed = 97;
  function rn(m) { seed = (seed * 16807) % 2147483647; return Math.floor(seed / 2147483647 * m); }
  var cases = 0;
  for (var i = 0; i < 4000; i++) {
    // Typed figures: an account in pennies, a share in hundredths of a percent, prices in steps of 0.0001 to 1.
    var step = [0.0001, 0.01, 0.5, 1][rn(4)];
    var acc = (1 + rn(5000000)) / 100, share = (1 + rn(10000)) / 10000, entry = (1 + rn(20000)) * step, stop = (1 + rn(20000)) * step;
    var vpp = [1, 1, 0.1, 2, 10, 0.25][rn(6)];
    if (Math.abs(entry - stop) < step / 2) continue;
    var s = T.sizeByStop(acc, share, entry, stop, vpp);
    var amount = acc * share, dist = Math.abs(entry - stop), units = amount / (dist * vpp);
    cases++;
    if (!s) { check(false, 'sizeByStop refused ' + [acc, share, entry, stop, vpp]); continue; }
    check(near(s.amount, amount, 1e-9 * amount) && near(s.distance, dist, 1e-12) && near(s.units, units, 1e-9 * units) && near(s.value, units * vpp * entry, 1e-9 * units * vpp * entry), 'sizeByStop direct arithmetic at ' + [acc, share, entry, stop, vpp]);
    check(s.side === (stop < entry ? 'long' : 'short'), 'sizeByStop side at ' + [entry, stop]);
    // Rounding down: never more than the amount, and one more step would be more.
    [[s.whole, 1], [s.twoPlaces, 100]].forEach(function (x) {
      var r = x[0], sc = x[1];
      check(Math.abs(r.units * sc - Math.round(r.units * sc)) < 1e-6, 'sizeByStop rounds to steps of ' + 1 / sc);
      check(r.loss <= amount * (1 + 1e-9) && near(r.loss, r.units * dist * vpp, 1e-9 * Math.max(1, r.loss)), 'sizeByStop: the loss at the stop after rounding down is at most the amount at ' + [acc, share, entry, stop, vpp]);
      check((Math.round(r.units * sc) + 1) / sc * dist * vpp > amount * (1 - 1e-9), 'sizeByStop rounds down by no more than a step at ' + [acc, share, entry, stop, vpp]);
      check(near(r.value, r.units * vpp * entry, 1e-9 * Math.max(1, r.value)), 'sizeByStop value at entry');
    });
    // A long and a short with the same distance: the same units.
    var mirror = entry + (entry - stop);
    if (mirror > 0) { var m = T.sizeByStop(acc, share, entry, mirror, vpp); check(m && near(m.units, s.units, 1e-9 * s.units) && m.side !== s.side, 'sizeByStop: a long and a short the same distance from the entry give the same units'); }
    // Doubling the value of a point halves the units.
    var d = T.sizeByStop(acc, share, entry, stop, vpp * 2); check(near(d.units, s.units / 2, 1e-9 * s.units), 'sizeByStop: twice the value per point, half the units');
  }
  // Exact cases where binary error would round a whole answer down: 1% of £10,000, a 10-point stop: 10 units, £100 at the stop.
  var e = T.sizeByStop(10000, 0.01, 250, 240);
  check(e.units === 10 && e.whole.units === 10 && e.twoPlaces.units === 10 && e.whole.loss === 100 && e.value === 2500, 'sizeByStop(10,000, 1%, 250, 240) is 10 units, £100 at the stop, £2,500 at entry');
  var fx = T.sizeByStop(5000, 0.02, 1.2345, 1.2300, 10);
  check(fx.twoPlaces.units === 2222.22 && fx.whole.units === 2222, 'sizeByStop on a 0.0045 stop: 2,222.22 and 2,222 (not one step lower from binary error)');
  var c3 = T.sizeByStop(3000, 0.03, 0.3, 0.2);
  check(c3.whole.units === 900 && c3.twoPlaces.units === 900, 'sizeByStop: 3% of £3,000 over a 0.1 stop is 900 units exactly, though 0.3 − 0.2 is not 0.1 in binary');
  check(T.sizeByStop(1000, 0.01, 100, 100) === null && T.sizeByStop(0, 0.01, 100, 90) === null && T.sizeByStop(1000, 0, 100, 90) === null && T.sizeByStop(1000, 1.01, 100, 90) === null && T.sizeByStop(1000, 0.01, 0, 10) === null && T.sizeByStop(1000, 0.01, 100, -5) === null && T.sizeByStop(1000, 0.01, 100, 90, 0) === null, 'sizeByStop refuses a stop at the entry, no account, a share outside 0 to 100%, a price or value per point not above 0');
  check(T.sizeByStop(1000, 1, 100, 90).whole.units === 100, 'sizeByStop accepts a share of 100%');
  check(cases > 3000, 'sizeByStop: enough cases run (' + cases + ')');
})();

// 8. The figures the Trading lessons type are checked here as lessons arrive.
var lessonsDir = require('path').join(__dirname, 'data', 'lessons', 'trading');
if (require('fs').existsSync(lessonsDir)) {
  var m3 = require('./data/lessons/trading/03.js').inputs;
  [[T.fallChance(m3.win, m3.reward, m3.bigRisk, m3.trades, m3.half), m3.fallBig, 4, 'fallBig'],
   [T.fallChance(m3.win, m3.reward, m3.smallRisk, m3.trades, m3.half), m3.fallSmall, 4, 'fallSmall']].forEach(function (x) {
    check(Number(x[0].toFixed(x[2])) === x[1], 'Trading Module 3 types ' + x[3] + ' as ' + x[1] + '; the engine gives ' + x[0]);
  });
  check(T.fallChance(m3.win, m3.reward, 0.02, m3.trades, m3.half) < 1e-9, 'Trading Module 3 says risking 2% a trade, halving in ' + m3.trades + ' trades is below one in a billion; the engine gives ' + T.fallChance(m3.win, m3.reward, 0.02, m3.trades, m3.half));
  var m6 = require('./data/lessons/trading/06.js').inputs;
  [['s10', m6.small, m6.f10], ['b10', m6.big, m6.f10], ['s20', m6.small, m6.f20], ['b20', m6.big, m6.f20], ['s30', m6.small, m6.f30], ['b30', m6.big, m6.f30]].forEach(function (x) {
    var v = T.fallChance(m6.win, m6.reward, x[1], m6.trades, 1 - x[2]);
    check(Number(v.toFixed(4)) === m6[x[0]], 'Trading Module 6 types ' + x[0] + ' as ' + m6[x[0]] + '; the engine gives ' + v);
  });
  var m4 = require('./data/lessons/trading/04.js').inputs;
  check(Number(T.aheadByLuck(m4.coinTrades).toFixed(4)) === m4.coinAhead, 'Trading Module 4 types aheadByLuck as ' + m4.coinAhead + '; the engine gives ' + T.aheadByLuck(m4.coinTrades));
  var m2 = require('./data/lessons/trading/02.js').inputs;
  check(Number(T.lossRun(m2.longTrades, m2.runLength, 1 - m2.winB).toFixed(4)) === m2.runChance, 'Trading Module 2 types lossRun as ' + m2.runChance + '; the engine gives ' + T.lossRun(m2.longTrades, m2.runLength, 1 - m2.winB));
}

if (failures.length) {
  console.error('Trading engine:\n  ' + failures.slice(0, 25).join('\n  ') + (failures.length > 25 ? '\n  …and ' + (failures.length - 25) + ' more' : ''));
  process.exit(1);
}
console.log('trading engine: pips, spreads and leverage against direct sums and the FCA rules; expectancy, losing runs and falls against every sequence; Kelly against a search; falls against a simulation; sizing by the stop against direct arithmetic');
