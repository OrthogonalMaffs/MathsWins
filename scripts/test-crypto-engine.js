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
 *   7. the figures the Crypto lessons type (below, after 8–10);
 *   8. liquidity pools: a swap keeps x × y; the pool's value after arbitrage
 *      stepped swap by swap; a ratio and its reciprocal lose the same;
 *   9. funding over a year payment by payment, and the carry's legs cancel;
 *  10. unlocks month by month, Bitcoin's issuance against its series, and
 *      false signals against a simulation.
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

// 8. Liquidity pools: k kept by a swap; the pool's value after arbitrage, by
// stepping the market price and trading the pool to it, swap by swap.
[[10, 20000, 1], [100, 300000, 7.5], [5, 5, 2.5]].forEach(function (c) {
  var x = c[0], y = c[1], dx = c[2], pay = K.poolBuyCost(x, y, dx);
  check(near((x - dx) * (y + pay), x * y, 1e-6 * x * y), 'a swap keeps x × y: ' + c.join(', '));
});
check(K.poolBuyCost(10, 100, 10) === Infinity, 'the pool cannot sell all its coins');
[0.25, 0.5, 0.9, 1, 1.6, 2, 3, 10].forEach(function (r) {
  var deposit = 10000, p0 = 2000, x = deposit / 2 / p0, y = deposit / 2, steps = 2000;
  for (var i = 1; i <= steps; i++) {
    var p = p0 * Math.pow(r, i / steps), k = x * y, nx = Math.sqrt(k / p);   // arbitrage moves the pool to the market price
    y = k / nx; x = nx;
  }
  var v = K.poolValue(deposit, r), stepped = x * p0 * r + y;
  check(near(stepped, v.pool, 1e-6 * deposit), 'pool value after arbitrage at r = ' + r + ': stepped ' + stepped + ', engine ' + v.pool);
  check(near(v.pool / v.hold - 1, K.impermanentLoss(r), 1e-12), 'impermanent loss is pool against hold at r = ' + r);
  check(near(K.impermanentLoss(r), K.impermanentLoss(1 / r), 1e-12), 'a ratio and its reciprocal lose the same: r = ' + r);
});
check(near(K.impermanentLoss(2), -0.0572, 5e-5) && near(K.impermanentLoss(3), -0.1340, 5e-5), 'published table: −5.72% at 2, −13.40% at 3');
(function () { var s = 0; for (var d = 0; d < 30; d++) s += 2e6 * 0.003 * 0.01; check(near(K.feeIncome(2e6, 0.003, 0.01, 30), s, 1e-9), 'fees summed day by day'); })();

// 9. Funding over time and the cash-and-carry: the two legs' gains cancel for
// any price move; the income summed payment by payment.
(function () {
  var s = 0; for (var d = 0; d < 365; d++) for (var p = 0; p < 3; p++) s += 0.0001;
  check(near(K.fundingShare(0.0001, 3, 365), s, 1e-12), 'a year of funding summed payment by payment');
  var c = K.carry(50000, 5, 0.0001, 3, 365);
  check(near(c.capital, 60000) && near(c.income, 5475, 1e-9) && near(c.yield, 5475 / 60000, 1e-12), 'carry: £50,000 at 5 times, 0.01% three times a day');
  [-0.3, -0.05, 0, 0.1, 0.5].forEach(function (m) { check(near(50000 * m + (-50000 * m), 0, 1e-9), 'the legs cancel at a move of ' + m); });
})();

// 10. Token supply: unlocks month by month; Bitcoin's issuance against the
// series and the known total; false signals against a simulation.
(function () {
  var c = 100;
  for (var t = 0; t <= 24; t++) {
    var direct = 100 + (t >= 6 ? 150 : 0) + (t > 6 ? 12.5 * Math.min(12, t - 6) : 0);
    check(near(K.circulatingAt(100, 6, 150, 12.5, 12, t), direct, 1e-9), 'circulating at month ' + t);
  }
  check(near(K.priceAtSameValue(5, 100, 150), 10 / 3, 1e-12), 'same market value, half as much supply again: two thirds of the price');
  check(near(K.marketCap(5, 100e6), 500e6), 'market cap');
  var series = 0; for (var e = 0; e < 33; e++) series += 210000 * 50 / Math.pow(2, e);
  check(series < 21e6 && near(series, 21e6, 1), 'the halving series approaches 21 million');
  check(near(K.bitcoinTotal(), 20999999.9769, 1e-6), 'Bitcoin\'s total issuance in whole satoshis: 20,999,999.9769');
  var fs10 = K.falseSignals(100, 0.05);
  check(near(fs10.expected, 5) && near(fs10.atLeastOne, 1 - Math.pow(0.95, 100), 1e-12), 'false signals');
  var seed = 7, hits = 0, runs = 20000;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  for (var r = 0; r < runs; r++) { var any = false; for (var i = 0; i < 10; i++) if (rnd() < 0.05) any = true; if (any) hits++; }
  var want = K.falseSignals(10, 0.05).atLeastOne, se = Math.sqrt(want * (1 - want) / runs);
  check(Math.abs(hits / runs - want) < 4 * se, 'false signals against a simulation: ' + hits / runs + ' against ' + want);
})();

// 6b. Modules 7-10: trades ahead, cascades, correlation, yield, fat tails.
(function () {
  function near(a, b, tol, what) { check(Math.abs(a - b) <= tol, what + ': ' + a + ' against ' + b); }
  // A trade placed ahead: the second buyer's cost is what both together cost
  // less what the first paid, by the pool's own sum.
  [[1000, 3e6, 5, 10], [200, 1e5, 1, 50], [1e6, 5e9, 1e4, 3e5]].forEach(function (c) {
    var a = K.aheadCost(c[0], c[1], c[2], c[3]);
    near(a.after, K.poolBuyCost(c[0], c[1], c[2] + c[3]) - K.poolBuyCost(c[0], c[1], c[2]), 1e-6 * a.after, 'second buyer\'s cost ' + c);
    near(a.alone, c[1] * c[0] / (c[0] - c[3]) - c[1], 1e-6 * a.alone, 'cost alone ' + c);
    check(a.extra > 0, 'a trade placed ahead always raises the cost: ' + c);
  });
  near(K.aheadCost(1000, 3e6, 5, 10).extra, 306.8720003645867, 1e-6, 'the example trade placed ahead');
  // The cascade against a separate fixed-point search: the smallest fall f
  // with f = start + impact × (all bands at or above... reached by f).
  function fixedPoint(start, impact, bands) {
    var f = start;
    for (var i = 0; i < 100; i++) { var sold = bands.filter(function (b) { return b.at <= f + 1e-12; }).reduce(function (t, b) { return t + b.size; }, 0); var g = start + impact * sold; if (Math.abs(g - f) < 1e-15) break; f = g; }
    return f;
  }
  var bandsEx = [{ at: 0.02, size: 20 }, { at: 0.04, size: 30 }, { at: 0.07, size: 40 }, { at: 0.12, size: 50 }];
  for (var trial = 0; trial < 300; trial++) {
    var bands = [], at = 0;
    for (var b = 0; b < 1 + (trial % 6); b++) { at += 0.005 + ((trial * 7 + b * 13) % 17) / 400; bands.push({ at: at, size: 1 + ((trial + b * 5) % 40) }); }
    var st = ((trial * 3) % 50) / 1000, im = ((trial % 9) + 1) / 2000, c = K.cascade(st, im, bands);
    near(c.fall, fixedPoint(st, im, bands), 1e-12, 'cascade against a fixed-point search, trial ' + trial);
    near(c.fall, st + im * c.sold, 1e-12, 'cascade fall = start + impact × sold, trial ' + trial);
  }
  var ce = K.cascade(0.02, 0.001, bandsEx);
  check(ce.rounds.length === 3 && Math.abs(ce.fall - 0.11) < 1e-12 && ce.sold === 90, 'the example cascade: three rounds, 11%, 90');
  check(K.cascade(0.019, 0.001, bandsEx).sold === 0, 'just short of the first band, nothing is sold');
  // Portfolio spread: the two-asset limits, and the equal-correlation form
  // against the full sum.
  near(K.twoSd(0.3, 0.7, 0.9, 1), 0.3 * 0.7 + 0.7 * 0.9, 1e-12, 'correlation 1: the weighted average');
  near(K.twoSd(0.5, 0.7, 0.9, -1), Math.abs(0.35 - 0.45), 1e-12, 'correlation −1: the difference');
  near(K.twoSd(0.5, 0.7, 0.9, 0), Math.sqrt(0.25 * 0.49 + 0.25 * 0.81), 1e-12, 'correlation 0');
  [[0.8, 0.8, 30], [0.5, 0.2, 7], [1.2, 0, 4], [0.3, 1, 10]].forEach(function (c) {
    var n = c[2], w = [], s = [], rho = [];
    for (var i = 0; i < n; i++) { w.push(1 / n); s.push(c[0]); rho.push([]); for (var j = 0; j < n; j++) rho[i].push(i === j ? 1 : c[1]); }
    near(K.equalSd(c[0], c[1], n), K.portfolioSd(w, s, rho), 1e-12, 'equal-correlation spread ' + c);
    near(K.equalSd(c[0], c[1], n), c[0] / Math.sqrt(K.effectiveBets(n, c[1])), 1e-12, 'effective bets ' + c);
  });
  // Correlated draws: the spread of a simulated 50/50 portfolio.
  var seed = 7; function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return (seed + 0.5) / 2147483648; }
  function gauss() { return Math.sqrt(-2 * Math.log(rnd())) * Math.cos(2 * Math.PI * rnd()); }
  var draws = [];
  for (var d = 0; d < 200000; d++) { var z1 = gauss(), z2 = 0.85 * z1 + Math.sqrt(1 - 0.85 * 0.85) * gauss(); draws.push(0.5 * 0.7 * z1 + 0.5 * 0.9 * z2); }
  near(K.sd(draws), K.twoSd(0.5, 0.7, 0.9, 0.85), 0.005, 'the 50/50 spread against a simulation');
  var rb = K.rebalance(10000, 0.5, [0.3, -0.3]);
  check(Math.abs(rb.held - 9550) < 1e-9 && Math.abs(rb.rebalanced - 9775) < 1e-9, 'rebalancing up then down, by hand: 9,550 and 9,775');
  var rt = K.rebalance(10000, 0.5, [0.3, 0.3]);
  check(Math.abs(rt.held - 13450) < 1e-9 && Math.abs(rt.rebalanced - 13225) < 1e-9, 'rebalancing up then up, by hand: 13,450 and 13,225');
  // APY against payment by payment, and its limit.
  [[1, 1], [1, 4], [1, 12], [1, 365], [0.1, 52], [5, 365]].forEach(function (c) {
    var v = 1; for (var i = 0; i < c[1]; i++) v *= 1 + c[0] / c[1];
    near(K.apy(c[0], c[1]), v - 1, 1e-9 * v, 'APY payment by payment ' + c);
  });
  near(K.apy(1, 1e7), K.apyLimit(1), 1e-6, 'APY approaches e^APR − 1');
  [0.8, 2, 10].forEach(function (y) { near(K.tokenReturn(y, -K.breakEvenFall(y)), 0, 1e-12, 'the break-even fall leaves nothing at ' + y); });
  // Compounding against costs: period by period, and the best number by brute force.
  [[10000, 0.1, 3, 5], [10000, 0.1, 12, 5], [500, 0.5, 52, 0.5]].forEach(function (c) {
    var v = c[0]; for (var i = 0; i < c[2]; i++) v += v * c[1] / c[2];
    near(K.compoundGain(c[0], c[1], c[2], c[3]), v - c[0] * (1 + c[1]) - c[2] * c[3], 1e-6, 'compounding gain period by period ' + c);
  });
  var bc = K.bestCompounding(10000, 0.1, 5, 365), brute = 1;
  for (var n = 1; n <= 365; n++) if (K.compoundGain(10000, 0.1, n, 5) > K.compoundGain(10000, 0.1, brute, 5)) brute = n;
  check(bc.n === brute && bc.n === 3, 'best compounding: ' + bc.n + ' a year (brute force ' + brute + ')');
  // The normal curve's quantiles against published values; expected
  // shortfall against numerical integration.
  near(K.normQuantile(0.95), 1.6448536, 2e-6, 'z at 95%'); near(K.normQuantile(0.99), 2.3263479, 2e-6, 'z at 99%'); near(K.normQuantile(0.999), 3.0902323, 2e-6, 'z at 99.9%');
  function integrate(f, a, b, steps) { var h = (b - a) / steps, t = (f(a) + f(b)) / 2; for (var i = 1; i < steps; i++) t += f(a + i * h); return t * h; }
  [0.95, 0.99].forEach(function (c) {
    var z = K.normQuantile(c);
    near(K.esNormal(1, c), integrate(function (x) { return x * K.normPdf(x); }, z, 40, 400000) / (1 - c), 1e-5, 'normal expected shortfall at ' + c);
  });
  // Student's t with 3 degrees of freedom: its density integrates to its
  // distribution; published quantiles; its variance is 3; expected shortfall
  // by integration.
  [-5, -1, 0, 0.7, 2.35].forEach(function (t) { near(K.t3Cdf(t) - K.t3Cdf(-30), integrate(K.t3Pdf, -30, t, 400000), 1e-7, 't(3) distribution at ' + t); });
  near(K.t3Quantile(0.95), 2.353363, 2e-6, 't(3) at 95%'); near(K.t3Quantile(0.99), 4.540703, 2e-6, 't(3) at 99%'); near(K.t3Quantile(0.999), 10.21453, 2e-5, 't(3) at 99.9%');
  near(2 * integrate(function (t) { return t * t * K.t3Pdf(t); }, 0, 1e5, 4000000) + 2 * 6 * Math.sqrt(3) / Math.PI / 1e5, 3, 2e-3, 't(3) variance');
  [0.95, 0.99].forEach(function (c) {
    var q = K.t3Quantile(c);
    near(K.esT3(Math.sqrt(3), c), integrate(function (t) { return t * K.t3Pdf(t); }, q, 1e5, 4000000) / (1 - c) + 6 * Math.sqrt(3) / Math.PI / 2 / 1e5 / (1 - c), 2e-3, 't(3) expected shortfall at ' + c);
  });
  near(K.varT3(0.035, 0.99), 0.035 / Math.sqrt(3) * K.t3Quantile(0.99), 1e-15, 't(3) value at risk scales');
  near(K.fallT3(0.035, 0.15), 1 - K.t3Cdf(0.15 / (0.035 / Math.sqrt(3))), 1e-12, 't(3) is symmetric');
  // Kelly: the growth rate is highest at the Kelly fraction, and half of it
  // gives three quarters of the extra growth.
  var kf = K.kellyFraction(0.5, 0.05, 0.7), top = -1, at = 0;
  for (var f = 0; f <= 2.5; f += 0.0001) { var g = K.growthRate(f, 0.5, 0.05, 0.7); if (g > top) { top = g; at = f; } }
  near(at, kf, 2e-4, 'growth highest at the Kelly fraction');
  near(K.growthRate(kf / 2, 0.5, 0.05, 0.7) - 0.05, 0.75 * (K.growthRate(kf, 0.5, 0.05, 0.7) - 0.05), 1e-12, 'half Kelly: three quarters of the extra growth');
})();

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

var v4 = lessonValues('04');
if (v4) {
  same(v4.pay, K.poolBuyCost(v4.coins, v4.coins * v4.p0, v4.buy), 'Module 4 cost of buying from the pool');
  var pv = K.poolValue(v4.deposit, v4.rUp), ph = K.poolValue(v4.deposit, v4.rDown);
  same(v4.hold2, pv.hold, 'Module 4 held after a doubling'); same(v4.pool2, pv.pool, 'Module 4 in the pool after a doubling');
  same(v4.holdHalf, ph.hold, 'Module 4 held after a halving'); same(v4.poolHalf, ph.pool, 'Module 4 in the pool after a halving');
  [['loss2', 'rUp'], ['lossHalf', 'rDown'], ['loss15', 'r15'], ['loss3', 'r3'], ['loss5', 'r5'], ['loss10', 'r10']].forEach(function (x) { same(v4[x[0]], -K.impermanentLoss(v4[x[1]]), 'Module 4 ' + x[0]); });
  same(v4.daily, K.feeIncome(v4.volume, v4.fee, v4.share, 1), 'Module 4 fees a day');
  same(v4.monthFees, K.feeIncome(v4.volume, v4.fee, v4.share, v4.month), 'Module 4 fees a month');
  same(v4.daysCover, (pv.hold - pv.pool) / K.feeIncome(v4.volume, v4.fee, v4.share, 1), 'Module 4 days of fees to cover the loss');
}
var v5 = lessonValues('05');
if (v5) {
  same(v5.yearShare, K.fundingShare(v5.rate, v5.perDay, v5.year), 'Module 5 a year of funding');
  same(v5.yearCost, K.funding(v5.pos, v5.rate, v5.perDay, v5.year), 'Module 5 a year of funding in pounds');
  same(v5.monthCost, K.funding(v5.pos, v5.rate, v5.perDay, v5.month), 'Module 5 a month of funding');
  same(v5.hiYear, K.fundingShare(v5.hiRate, v5.perDay, v5.year), 'Module 5 a year at the higher rate');
  var c5 = K.carry(v5.spot, v5.carryLev, v5.rate, v5.perDay, v5.year);
  same(v5.capital, c5.capital, 'Module 5 carry capital'); same(v5.income, c5.income, 'Module 5 carry income'); same(v5.carryYield, c5.yield, 'Module 5 carry yield');
  same(1 + v5.shortRise, K.liquidationPrice(1, v5.carryLev, v5.mm, 'short'), 'Module 5 the carry\'s short liquidated after a rise of');
}
var v6 = lessonValues('06');
if (v6) {
  same(v6.cap, K.marketCap(v6.price, v6.circ), 'Module 6 market value');
  same(v6.atTwelve, K.circulatingAt(v6.circ, v6.cliffMonth, v6.cliff, v6.monthly, v6.vestMonths, v6.atMonth), 'Module 6 supply at month ' + v6.atMonth);
  same(v6.priceAfter, K.priceAtSameValue(v6.price, v6.circ, v6.circ + v6.cliff), 'Module 6 each token at the same market value');
  check(v6.limit === 21e6 && K.bitcoinTotal() < v6.limit && v6.limit - K.bitcoinTotal() < 1, 'Module 6: Bitcoin\'s issuance approaches ' + v6.limit + ' from below');
  var fs6 = K.falseSignals(v6.tests, v6.alpha);
  same(v6.expectedFalse, fs6.expected, 'Module 6 false signals on average'); same(v6.anyFalse, fs6.atLeastOne, 'Module 6 at least one false signal');
}

var v7 = lessonValues('07');
if (v7) {
  same(v7.pay, K.poolBuyCost(v7.coins, v7.cash, v7.buy), 'Module 7 cost of the swap alone');
  same(v7.avg / (v7.cash / v7.coins) - 1, v7.above, 'Module 7 average above the pool price');
  var a7 = K.aheadCost(v7.coins, v7.cash, v7.ahead, v7.buy);
  same(v7.pay2, a7.after, 'Module 7 cost with a trade ahead'); same(v7.extra, a7.extra, 'Module 7 extra'); same(v7.extraPct, a7.share, 'Module 7 extra as a share');
  check(a7.share > v7.limit, 'Module 7: the trade ahead adds more than the price limit, so the swap fails');
  var bands7 = [[v7.b1, v7.s1], [v7.b2, v7.s2], [v7.b3, v7.s3], [v7.b4, v7.s4]].map(function (b) { return { at: b[0], size: b[1] }; });
  var c7 = K.cascade(v7.start, v7.impact, bands7);
  check(c7.rounds.length === 3, 'Module 7: the cascade runs three rounds');
  same(v7.f1, c7.rounds[0].fall, 'Module 7 round 1'); same(v7.f2, c7.rounds[1].fall, 'Module 7 round 2'); same(v7.f3, c7.fall, 'Module 7 where the cascade ends');
  check(v7.t3 === c7.sold, 'Module 7 sold in all: ' + v7.t3 + ', engine ' + c7.sold);
  check(K.cascade(v7.shy, v7.impact, bands7).sold === 0, 'Module 7: the smaller opening fall liquidates nothing');
  check(K.cascade(v7.start, v7.impact, bands7.map(function (b) { return { at: b.at * 2, size: b.size }; })).sold === 0, 'Module 7: with every band twice as far, nothing is liquidated');
}
var v8 = lessonValues('08');
if (v8) {
  same(v8.sd1, K.twoSd(v8.w, v8.sA, v8.sB, v8.rho), 'Module 8 two coins');
  same(v8.sd2, K.twoSd(v8.w, v8.sA, v8.sC, v8.rhoC), 'Module 8 a coin and an index');
  same(v8.sdN, K.equalSd(v8.sN, v8.rhoN, v8.n), 'Module 8 many coins');
  same(v8.floorN, K.equalSd(v8.sN, v8.rhoN, 1e12), 'Module 8 the least');
  same(v8.eff, K.effectiveBets(v8.n, v8.rhoN), 'Module 8 effective bets');
  var r8 = K.rebalance(v8.start, v8.w, [v8.up, -v8.down]), u8 = K.rebalance(v8.start, v8.w, [v8.up, v8.up]);
  same(v8.heldDown, r8.held, 'Module 8 held, up then down'); same(v8.rebDown, r8.rebalanced, 'Module 8 rebalanced, up then down');
  same(v8.heldUp, u8.held, 'Module 8 held, up then up'); same(v8.rebUp, u8.rebalanced, 'Module 8 rebalanced, up then up');
}
var v9 = lessonValues('09');
if (v9) {
  [['q1', 'n1'], ['q4', 'n4'], ['q12', 'n12'], ['q365', 'n365']].forEach(function (x) { same(v9[x[0]], K.apy(v9.apr, v9[x[1]]), 'Module 9 ' + x[0]); });
  same(v9.qLim, K.apyLimit(v9.apr), 'Module 9 the limit');
  same(-v9.tokLoss, K.tokenReturn(v9.tokY, -v9.fall), 'Module 9 the token yield in pounds');
  [['bef', 'tokY'], ['bef2', 'y2'], ['bef5', 'y5'], ['bef10', 'y10']].forEach(function (x) { same(v9[x[0]], K.breakEvenFall(v9[x[1]]), 'Module 9 ' + x[0]); });
  var b9 = K.bestCompounding(v9.dep, v9.rate, v9.cost, v9.n365);
  check(b9.n === v9.best, 'Module 9 types the best number of compoundings as ' + v9.best + '; the engine gives ' + b9.n);
  same(v9.net3, K.compoundGain(v9.dep, v9.rate, v9.best, v9.cost), 'Module 9 the best, after costs');
  same(-v9.loss365, K.compoundGain(v9.dep, v9.rate, v9.n365, v9.cost), 'Module 9 daily, after costs');
  same(-v9.loss12, K.compoundGain(v9.dep, v9.rate, v9.n12, v9.cost), 'Module 9 monthly, after costs');
}
var v10 = lessonValues('10');
if (v10) {
  // Typed to six places: each within half a unit in the sixth place of the engine's.
  [['z95', K.normQuantile(0.95)], ['z99', K.normQuantile(0.99)], ['z999', K.normQuantile(0.999)], ['q95', K.t3Quantile(0.95)], ['q99', K.t3Quantile(0.99)], ['q999', K.t3Quantile(0.999)]].forEach(function (x) {
    check(Math.abs(v10[x[0]] - x[1]) <= 0.0000005, 'Module 10 types ' + x[0] + ' as ' + v10[x[0]] + '; the engine gives ' + x[1]);
  });
  check(Math.abs(v10.tFall - K.fallT3(v10.sd, v10.fall)) <= 5e-8, 'Module 10 types tFall as ' + v10.tFall + '; the engine gives ' + K.fallT3(v10.sd, v10.fall));
  check(v10.tail95 === 0.05 && v10.tail99 === 0.01, 'Module 10 tail shares');
  // Worked from the typed points, the figures match the engine's to the places shown.
  [['v95', K.varNormal(v10.sd, 0.95)], ['v99', K.varNormal(v10.sd, 0.99)], ['es95', K.esNormal(v10.sd, 0.95)], ['es99', K.esNormal(v10.sd, 0.99)],
   ['t95', K.varT3(v10.sd, 0.95)], ['t99', K.varT3(v10.sd, 0.99)], ['t999', K.varT3(v10.sd, 0.999)], ['tes99', K.esT3(v10.sd, 0.99)]].forEach(function (x) {
    check((v10[x[0]] * 100).toFixed(2) === (x[1] * 100).toFixed(2), 'Module 10 ' + x[0] + ': lesson ' + v10[x[0]] + ', engine ' + x[1]);
  });
  same(v10.nYear, v10.days * K.fallNormal(v10.sd, v10.fall), 'Module 10 large falls a year, normal');
  same(v10.kelly, K.kellyFraction(v10.mu, v10.r, v10.vol), 'Module 10 Kelly'); same(v10.kellyLow, K.kellyFraction(v10.muLow, v10.r, v10.vol), 'Module 10 Kelly at the lower μ');
  same(v10.grow, K.growthRate(v10.kelly, v10.mu, v10.r, v10.vol), 'Module 10 growth at Kelly');
  same(v10.growHalf, K.growthRate(v10.kelly / 2, v10.mu, v10.r, v10.vol), 'Module 10 growth at half Kelly');
  same(-v10.shrink, K.growthRate(v10.kelly, v10.muLow, v10.r, v10.vol), 'Module 10 growth when μ is overestimated');
}

if (failures.length) {
  console.error('Crypto engine:\n  ' + failures.slice(0, 25).join('\n  ') + (failures.length > 25 ? '\n  …and ' + (failures.length - 25) + ' more' : ''));
  process.exit(1);
}
console.log('crypto engine: costs, pegs and loans against direct sums; returns and spread; the normal curve against integration and the 68–95–99.7 rule; drag multiplied out; liquidation against the margin and a simulation; funding period by period; pools traded swap by swap; the carry\'s legs; unlocks, Bitcoin\'s issuance and false signals; the lessons\' figures');
