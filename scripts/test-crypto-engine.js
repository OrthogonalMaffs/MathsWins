#!/usr/bin/env node
/* Checks /assets/crypto-engine.js against facts it did not produce:
 *
 *   1. on-chain costs: the break-even rise against a direct buy-and-sell;
 *      a loan's liquidation price gives exactly the threshold ratio;
 *   2. returns: log returns add over days, simple returns don't; the sample
 *      standard deviation against a direct sum;
 *   3. the normal curve: phi against numerical integration of the density,
 *      and the published 68–95–99.7 shares;
 *   4. volatility drag: pairs of moves multiplied out step by step;
 *   5. liquidation: at the liquidation price the account holds exactly the
 *      maintenance margin; the touch chance against a fine-stepped simulation
 *      of the random walk;
 *   6. funding against a sum period by period;
 *   7. the figures the Crypto lessons type.
 *
 *   node scripts/test-crypto-engine.js
 */
'use strict';
var K = require('../assets/crypto-engine.js');
var failures = [];
function check(ok, msg) { if (!ok) failures.push(msg); }
function near(a, b, tol) { return Math.abs(a - b) <= (tol || 1e-12); }

// 1. Costs, pegs and loans.
[[200, 5], [1000, 2], [50, 10], [10000, 25]].forEach(function (x) {
  var size = x[0], fee = x[1], r = 1 + K.breakEvenRise(size, fee);
  var back = (size - fee) * r - fee;
  check(near(back, size, 1e-9), 'buying ' + size + ' with a ' + fee + ' fee and selling after the break-even rise returns ' + size);
  check(near(K.feeShare(size, fee), fee / size), 'fee share');
});
check(K.breakEvenRise(5, 5) === Infinity, 'a fee as big as the trade can never be made back');
var pb = K.pegBand(0.001); check(near(pb.low, 0.999) && near(pb.high, 1.001), 'peg band at 0.1%');
var ln = K.loan(1, 3000, 1500, 1.5);
check(near(ln.ratio, 2) && near(ln.liquidation, 2250) && near(ln.fall, 0.25), 'a 1 ETH loan of 1,500 at 150%: liquidated at 2,250, a 25% fall');
check(near(1 * ln.liquidation / 1500, 1.5, 1e-12), 'at the liquidation price the collateral is exactly the threshold');

// 2. Returns.
var prices = [100, 110, 99, 120, 80, 95];
var logSum = 0, simpleProd = 1;
for (var i = 1; i < prices.length; i++) { logSum += K.logReturn(prices[i - 1], prices[i]); simpleProd *= 1 + K.simpleReturn(prices[i - 1], prices[i]); }
check(near(logSum, Math.log(95 / 100), 1e-12) && near(simpleProd, 0.95, 1e-12), 'log returns add; simple returns multiply');
check(near(K.logReturn(30000, 60000), -K.logReturn(60000, 30000)) && near(K.simpleReturn(30000, 60000), 1) && near(K.simpleReturn(60000, 30000), -0.5), 'a doubling and a halving: log returns opposite, simple returns +100% and −50%');
var xs = [2.1, -1.5, 3.8, -4.2, 0.7, -0.3, 5.1, -2.8, 1.9, -1.3], m = xs.reduce(function (a, b) { return a + b; }) / xs.length, ss = 0;
xs.forEach(function (x) { ss += (x - m) * (x - m); });
check(near(K.sd(xs), Math.sqrt(ss / 9), 1e-12) && K.sd([1]) === null, 'sample standard deviation');
check(near(K.scaleVol(0.035, 365), 0.035 * Math.sqrt(365)), 'scaling with the square root of time');

// 3. The normal curve.
function integrate(z) { var n = 200000, a = -12, h = (z - a) / n, s = 0; for (var j = 0; j <= n; j++) { var x = a + j * h, f = Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI); s += (j === 0 || j === n ? 0.5 : 1) * f; } return s * h; }
[-3, -2.714, -1, 0, 0.5, 1.96, 3, 4].forEach(function (z) { check(near(K.phi(z), integrate(z), 3e-7), 'phi(' + z + ') against integration: ' + K.phi(z) + ' / ' + integrate(z)); });
check(near(1 - K.beyond(1), 0.6827, 1e-4) && near(1 - K.beyond(2), 0.9545, 1e-4) && near(1 - K.beyond(3), 0.9973, 1e-4), 'the 68–95–99.7 rule');
check(near(K.daysBeyond(3, 365), 365 * K.beyond(3)), 'days a year beyond three standard deviations');

// 4. Volatility drag.
[[0.1, 1], [0.05, 3], [0.035, 10], [0.2, 2]].forEach(function (x) {
  var v = 1; for (var d = 0; d < 30; d++) v *= d % 2 === 0 ? 1 + x[1] * x[0] : 1 - x[1] * x[0];
  check(near(K.pairsFactor(x[0], x[1], 15), v, 1e-12), 'thirty days of ±' + x[0] + ' at ' + x[1] + '× multiplied out');
});

// 5. Liquidation.
[[60000, 10, 0.005], [3000, 20, 0.005], [100, 2, 0.01], [100, 100, 0.005]].forEach(function (x) {
  var entry = x[0], L = x[1], mm = x[2], margin = 1000, pos = margin * L, units = pos / entry;
  var lp = K.liquidationPrice(entry, L, mm, 'long'), equity = margin + units * (lp - entry);
  check(near(equity, mm * pos, 1e-6), L + '× long: at the liquidation price the account holds the maintenance margin of the position at entry');
  var sp = K.liquidationPrice(entry, L, mm, 'short'), eqS = margin - units * (sp - entry);
  check(near(eqS, mm * pos, 1e-6), L + '× short: the same');
});
check(K.liquidationPrice(100, 0.5, 0, 'long') === null, 'leverage below 1 is refused');
(function () {
  var seed = 3; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function gauss() { var u = rnd(), v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  [[Math.log(1 / 0.905), 0.035, 7], [Math.log(1 / 0.955), 0.035, 1]].forEach(function (x) {
    var gap = x[0], sdd = x[1], days = x[2], steps = 400 * days, step = sdd / Math.sqrt(400), sims = 4000, hit = 0;
    for (var s = 0; s < sims; s++) { var w = 0; for (var k = 0; k < steps; k++) { w += step * gauss(); if (w <= -gap) { hit++; break; } } }
    var exact = K.touchChance(gap, sdd, days), se = Math.sqrt(exact * (1 - exact) / sims);
    // A stepped walk touches slightly less often than a continuous one.
    check(hit / sims <= exact + 4 * se && hit / sims >= exact - 4 * se - 0.03, 'touchChance(' + gap.toFixed(4) + ', ' + sdd + ', ' + days + ') ' + exact + ' against a simulation ' + hit / sims);
  });
})();

// 6. Funding.
(function () { var s = 0; for (var d = 0; d < 30; d++) for (var p = 0; p < 3; p++) s += 10000 * 0.0001; check(near(K.funding(10000, 0.0001, 3, 30), s, 1e-9), 'funding summed period by period'); })();

// 7. The lessons' own figures, as the builder works them out, against the engine.
var path = require('path'), fs = require('fs');
var B = require('./build-lessons.js');
function lessonValues(n) {
  var f = path.join(__dirname, 'data', 'lessons', 'crypto-trading', n + '.js');
  return fs.existsSync(f) ? B.compute(require(f)).values : null;
}
function same(a, b, what) { check(Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b)), what + ': the lesson gives ' + a + ', the engine ' + b); }
var v1 = lessonValues('01');
if (v1) {
  same(v1.feeEach, K.feeShare(v1.size, v1.fee), 'Module 1 fee share');
  same(v1.rise, K.breakEvenRise(v1.size, v1.fee), 'Module 1 break-even rise');
  same(v1.low, K.pegBand(v1.cost).low, 'Module 1 bottom of the band');
  same(v1.high, K.pegBand(v1.cost).high, 'Module 1 top of the band');
  var L1 = K.loan(v1.units, v1.price, v1.debt, v1.thresh);
  same(v1.ratio, L1.ratio, 'Module 1 collateral ratio');
  same(v1.liq, L1.liquidation, 'Module 1 liquidation price');
  same(v1.fall, L1.fall, 'Module 1 fall to liquidation');
}
var v2 = lessonValues('02');
if (v2) {
  same(v2.logUp, K.logReturn(v2.p0, v2.p1), 'Module 2 log return');
  same(v2.up, K.simpleReturn(v2.p0, v2.p1), 'Module 2 simple return');
  same(v2.yearVol, K.scaleVol(v2.sdDay, v2.days), 'Module 2 a year of swings');
  [['b2', 'k2'], ['b3', 'k3']].forEach(function (x) { check(Math.abs(v2[x[0]] - K.beyond(v2[x[1]])) < 1e-7, 'Module 2 ' + x[0] + ': lesson ' + v2[x[0]] + ', engine ' + K.beyond(v2[x[1]])); });
  check(Math.abs(v2.y5 - 1 / K.daysBeyond(v2.k5, v2.days)) / v2.y5 < 1e-3, 'Module 2 once in ' + v2.y5 + ' years; the engine gives ' + 1 / K.daysBeyond(v2.k5, v2.days));
  same(v2.pairsLeft, K.pairsFactor(v2.move, 1, v2.pairs), 'Module 2 drag');
  same(v2.levLeft, K.pairsFactor(v2.move, v2.lev, v2.pairs), 'Module 2 drag with leverage');
}
var v3 = lessonValues('03');
if (v3) {
  same(v3.liqLong, K.liquidationPrice(v3.entry, v3.lev, v3.mm, 'long'), 'Module 3 long liquidation');
  same(v3.liqShort, K.liquidationPrice(v3.entry, v3.lev, v3.mm, 'short'), 'Module 3 short liquidation');
  var g3 = K.longGap(v3.entry, K.liquidationPrice(v3.entry, v3.lev, v3.mm, 'long'));
  same(v3.gap, g3, 'Module 3 distance in log terms');
  [['touch1', 'day'], ['touch7', 'week'], ['touch30', 'month']].forEach(function (x) {
    check(Math.abs(v3[x[0]] - K.touchChance(g3, v3.sdDay, v3[x[1]])) < 1e-7, 'Module 3 ' + x[0] + ': lesson ' + v3[x[0]] + ', engine ' + K.touchChance(g3, v3.sdDay, v3[x[1]]));
  });
  [['t5', 'lev5'], ['t20', 'lev20'], ['t50', 'lev50'], ['t100', 'lev100']].forEach(function (x) {
    var g = K.longGap(v3.entry, K.liquidationPrice(v3.entry, v3[x[1]], v3.mm, 'long'));
    check(Math.abs(v3[x[0]] - K.touchChance(g, v3.sdDay, v3.week)) < 1e-7, 'Module 3 ' + x[0] + ': lesson ' + v3[x[0]] + ', engine ' + K.touchChance(g, v3.sdDay, v3.week));
  });
  same(v3.funding, K.funding(v3.pos, v3.rate, v3.perDay, v3.month), 'Module 3 funding');
}

if (failures.length) {
  console.error('Crypto engine:\n  ' + failures.slice(0, 25).join('\n  ') + (failures.length > 25 ? '\n  …and ' + (failures.length - 25) + ' more' : ''));
  process.exit(1);
}
console.log('crypto engine: costs, pegs and loans against direct sums; returns and spread; the normal curve against integration and the 68–95–99.7 rule; drag multiplied out; liquidation against the margin and a simulation; funding period by period');
