#!/usr/bin/env node
/* Checks /assets/options-engine.js against facts it did not produce:
 *
 *   1. payoffs and profits: against the definitions, buyer and seller summing
 *      to nought, and a profit of nought at the break-even price;
 *   2. the normal curve: against published values to twelve places;
 *   3. Black-Scholes: against Hull's worked example (S 42, K 40, r 10%,
 *      sigma 20%, half a year: call 4.76, put 0.81);
 *   4. put-call parity: for Black-Scholes and for every tree, at many figures;
 *   5. the one-step model: the hedge gives the option's payoff in both states,
 *      and costs what the risk-neutral average gives;
 *   6. trees: against a sum over every path, for up to 14 steps;
 *   7. convergence: the Cox-Ross-Rubinstein tree closes in on Black-Scholes;
 *   8. simulation: risk-neutral share prices priced by averaging, and the
 *      share of prices inside a range;
 *   9. the figures the Options lessons type.
 *
 *   node scripts/test-options-engine.js
 */
'use strict';
var O = require('../assets/options-engine.js');
var failures = [];
function check(ok, msg) { if (!ok) failures.push(msg); }
function near(a, b, tol) { return Math.abs(a - b) <= (tol || 1e-12); }

// 1. Payoffs and profits.
[[100, 90], [100, 100], [100, 110], [42, 40], [0.5, 3]].forEach(function (x) {
  var S = x[0], K = x[1];
  check(O.payoff('call', S, K) === (S > K ? S - K : 0) && O.payoff('put', S, K) === (K > S ? K - S : 0), 'payoffs at S ' + S + ', K ' + K);
  check(near(O.payoff('call', S, K) - O.payoff('put', S, K), S - K), 'a call less a put pays S − K at S ' + S + ', K ' + K);
  ['call', 'put'].forEach(function (type) {
    [0, 1.5, 4].forEach(function (prem) {
      check(near(O.profit(type, 'buy', S, K, prem) + O.profit(type, 'sell', S, K, prem), 0), type + ': buyer and seller sum to nought');
      check(near(O.profit(type, 'buy', S, K, prem), O.payoff(type, S, K) - prem), type + ': a buyer makes the payoff less the premium');
    });
    check(near(O.intrinsic(type, S, K) + O.timeValue(type, S, K, 7), 7), type + ': intrinsic and time value make up the price');
  });
});
[[100, 4], [100, 0], [50, 12.5]].forEach(function (x) {
  check(near(O.profit('call', 'buy', O.breakEven('call', x[0], x[1]), x[0], x[1]), 0) && near(O.profit('put', 'buy', O.breakEven('put', x[0], x[1]), x[0], x[1]), 0), 'break-even gives a profit of nought at K ' + x[0] + ', premium ' + x[1]);
});

// 2. The normal curve, against published values.
[[0, 0.5], [1, 0.841344746068543], [-1, 0.158655253931457], [1.96, 0.975002104851780], [2.5, 0.993790334674224],
 [-2.5, 0.006209665325776], [3, 0.998650101968370], [0.5, 0.691462461274013], [-0.25, 0.401293674317076], [4.5, 0.999996602326875]].forEach(function (x) {
  check(near(O.normCdf(x[0]), x[1], 1e-12), 'normCdf(' + x[0] + ') = ' + x[1] + '; the engine gives ' + O.normCdf(x[0]));
});
for (var z = -8; z <= 8; z += 0.37) check(near(O.normCdf(z) + O.normCdf(-z), 1, 1e-14), 'normCdf is symmetric at ' + z);
for (var z2 = -8; z2 < 8; z2 += 0.01) check(O.normCdf(z2 + 0.01) >= O.normCdf(z2), 'normCdf rises at ' + z2);
// Near 2, where the series hands over to the fraction, the two agree with a numerical integral.
(function () {
  function integral(a, b) { var n = 20000, h = (b - a) / n, s = 0; for (var i = 0; i <= n; i++) { var x = a + i * h, f = Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI); s += (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) * f; } return s * h / 3; }
  [2.8, 2.82, 2.83, 2.85, 2.9].forEach(function (x) { check(near(O.normCdf(x), 0.5 + integral(0, x), 1e-12), 'normCdf(' + x + ') against Simpson\'s rule'); });
})();

// 3. Black-Scholes, Hull's example.
var hc = O.blackScholes('call', 42, 40, 0.1, 0.2, 0.5), hp = O.blackScholes('put', 42, 40, 0.1, 0.2, 0.5);
check(hc.price.toFixed(2) === '4.76' && hp.price.toFixed(2) === '0.81', 'Hull: call 4.76, put 0.81; the engine gives ' + hc.price + ', ' + hp.price);
check(hc.d1.toFixed(4) === '0.7693' && hc.d2.toFixed(4) === '0.6278', 'Hull: d1 0.7693, d2 0.6278; the engine gives ' + hc.d1 + ', ' + hc.d2);
check(O.blackScholes('call', 100, 100, 0.05, 0, 1) === null && O.blackScholes('call', 100, 100, 0.05, 0.2, 0) === null, 'no volatility or no time is refused');
// A call is worth at least S − K e^(−rT), at most S; a put at least K e^(−rT) − S, at most K e^(−rT).
[[100, 80], [100, 100], [100, 130]].forEach(function (x) {
  [0.1, 0.3, 0.8].forEach(function (sig) {
    var c = O.blackScholes('call', x[0], x[1], 0.04, sig, 1).price, p = O.blackScholes('put', x[0], x[1], 0.04, sig, 1).price, pv = x[1] * Math.exp(-0.04);
    check(c >= Math.max(x[0] - pv, 0) - 1e-12 && c <= x[0] && p >= Math.max(pv - x[0], 0) - 1e-12 && p <= pv, 'Black-Scholes within its bounds at ' + x + ', ' + sig);
  });
});

// 4. Put-call parity.
[[42, 40, 0.1, 0.2, 0.5], [100, 100, 0.05, 0.3, 1], [100, 120, 0, 0.5, 2], [80, 70, 0.03, 0.15, 0.25]].forEach(function (x) {
  var c = O.blackScholes('call', x[0], x[1], x[2], x[3], x[4]).price, p = O.blackScholes('put', x[0], x[1], x[2], x[3], x[4]).price;
  check(near(c - p, O.parityGap(x[0], x[1], x[2], x[4]), 1e-10), 'Black-Scholes keeps parity at ' + x);
  [1, 2, 7, 50].forEach(function (n) {
    var tc = O.crr('call', x[0], x[1], x[2], x[3], x[4], n).price, tp = O.crr('put', x[0], x[1], x[2], x[3], x[4], n).price;
    check(near(tc - tp, O.parityGap(x[0], x[1], x[2], x[4]), 1e-9), 'a ' + n + '-step tree keeps parity at ' + x);
  });
});

// 5. One step: the hedge copies the option, and its cost is the risk-neutral price.
[[100, 100, 1.2, 0.8, 1.005], [50, 45, 1.1, 0.9, Math.exp(0.01)], [100, 110, 1.3, 0.85, 1], [100, 100, 1.2, 0.8, Math.exp(0.05 / 12)]].forEach(function (x) {
  ['call', 'put'].forEach(function (type) {
    var o = O.oneStep(type, x[0], x[1], x[2], x[3], x[4]);
    var upValue = o.delta * x[0] * x[2] - o.borrow * x[4], downValue = o.delta * x[0] * x[3] - o.borrow * x[4];
    check(near(upValue, o.up, 1e-9) && near(downValue, o.down, 1e-9), type + ': the hedge pays what the option pays at ' + x);
    check(near(o.price, o.riskNeutral, 1e-9), type + ': the hedge costs the risk-neutral price at ' + x);
    check(near(o.q * x[2] + (1 - o.q) * x[3], x[4], 1e-12), 'q makes the share grow as money in the bank does at ' + x);
    check(near(O.tree(type, x[0], x[1], x[2], x[3], x[4], 1).price, o.price, 1e-9), type + ': a one-step tree gives the same price at ' + x);
  });
});
check(O.oneStep('call', 100, 100, 1.01, 0.8, 1.02) === null && O.oneStep('call', 100, 100, 1.2, 1.1, 1.05) === null && O.oneStep('call', 100, 100, 1.2, 0, 1) === null, 'moves that allow free money are refused');

// 6. Trees, against a sum over every path.
[[100, 100, 1.1, 0.92, Math.exp(0.005)], [42, 40, 1.08, 1 / 1.08, Math.exp(0.005)], [100, 95, 1.2, 0.8, 1], [100, 100, 1.2, 0.8, 1.005]].forEach(function (x) {
  for (var n = 1; n <= 14; n++) ['call', 'put'].forEach(function (type) {
    var g = x[4], q = (g - x[3]) / (x[2] - x[3]), total = 0;
    for (var mask = 0; mask < (1 << n); mask++) {
      var price = x[0], p = 1;
      for (var i = 0; i < n; i++) { if (mask & (1 << i)) { price *= x[2]; p *= q; } else { price *= x[3]; p *= 1 - q; } }
      total += p * O.payoff(type, price, x[1]);
    }
    var want = total / Math.pow(g, n), got = O.tree(type, x[0], x[1], x[2], x[3], x[4], n).price;
    check(near(got, want, 1e-9), type + ' tree of ' + n + ' steps at ' + x + ': every path gives ' + want + ', the engine ' + got);
  });
});
check(O.tree('call', 100, 100, 1.1, 0.9, 1.005, 0) === null && O.tree('call', 100, 100, 1.1, 0.9, 1.005, O.MOST_STEPS + 1) === null, 'step counts out of range are refused');

// 7. Convergence to Black-Scholes.
[[42, 40, 0.1, 0.2, 0.5], [100, 100, 0.05, 0.3, 1], [100, 120, 0.02, 0.25, 2]].forEach(function (x) {
  ['call', 'put'].forEach(function (type) {
    var bs = O.blackScholes(type, x[0], x[1], x[2], x[3], x[4]).price;
    var far = Math.abs(O.crr(type, x[0], x[1], x[2], x[3], x[4], 10).price - bs), close = Math.abs(O.crr(type, x[0], x[1], x[2], x[3], x[4], 2000).price - bs);
    check(close < 0.003 && close < far, type + ' at ' + x + ': 2,000 steps within 0.003 of Black-Scholes and closer than 10 steps (' + far + ', ' + close + ')');
  });
});

// 8. Simulation.
var seed = 12345;
function uniform() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
function normal() { return Math.sqrt(-2 * Math.log(uniform())) * Math.cos(2 * Math.PI * uniform()); }
[[42, 40, 0.1, 0.2, 0.5], [100, 110, 0.05, 0.4, 1]].forEach(function (x) {
  var trials = 200000, sums = { call: 0, put: 0 }, squares = { call: 0, put: 0 };
  for (var t = 0; t < trials; t++) {
    var ST = x[0] * Math.exp((x[2] - x[3] * x[3] / 2) * x[4] + x[3] * Math.sqrt(x[4]) * normal());
    ['call', 'put'].forEach(function (type) { var v = O.payoff(type, ST, x[1]) * Math.exp(-x[2] * x[4]); sums[type] += v; squares[type] += v * v; });
  }
  ['call', 'put'].forEach(function (type) {
    var mean = sums[type] / trials, se = Math.sqrt((squares[type] / trials - mean * mean) / trials), bs = O.blackScholes(type, x[0], x[1], x[2], x[3], x[4]).price;
    check(Math.abs(mean - bs) < 4 * se, type + ' at ' + x + ': a simulation gives ' + mean + ' ± ' + se + ', Black-Scholes ' + bs);
  });
});
[[100, 0.3, 1, 1], [100, 0.3, 1, 2], [50, 0.2, 0.25, 1]].forEach(function (x) {
  var r = O.range(x[0], x[1], x[2], x[3]), inside = 0, trials = 100000;
  for (var t = 0; t < trials; t++) { var ST = x[0] * Math.exp(x[1] * Math.sqrt(x[2]) * normal()); if (ST >= r.low && ST <= r.high) inside++; }
  var want = 2 * O.normCdf(x[3]) - 1, se = Math.sqrt(want * (1 - want) / trials);
  check(Math.abs(inside / trials - want) < 4 * se, 'range ' + x + ': a simulation puts ' + inside / trials + ' inside, the curve ' + want);
  check(near(r.low * r.high, x[0] * x[0], 1e-9), 'range ' + x + ': the ends are the same factor either side of the price');
});
check(near(O.spread(0.3, 0.25), 0.15), 'volatility 30% over a quarter of a year: 15%');

// 9. The figures the Options lessons type (from the engine) are checked here.
var path = require('path'), fs = require('fs');
if (fs.existsSync(path.join(__dirname, 'data', 'lessons', 'options', '03.js'))) {
  var m3 = require('./data/lessons/options/03.js').inputs, typed = 0;
  Object.keys(m3).forEach(function (name) {
    var m = /^tree(\d+)$/.exec(name);
    if (!m) return;
    typed++;
    var got = O.crr('call', m3.hullPrice, m3.hullStrike, m3.hullRate, m3.hullVol, m3.hullYears, Number(m[1])).price;
    check(Number(got.toFixed(2)) === m3[name], 'Options Module 3 types the ' + m[1] + '-step tree as ' + m3[name] + '; the engine gives ' + got);
  });
  var bs3 = O.blackScholes('call', m3.hullPrice, m3.hullStrike, m3.hullRate, m3.hullVol, m3.hullYears).price;
  check(Number(bs3.toFixed(2)) === m3.hullCall, 'Options Module 3 types the Black-Scholes price as ' + m3.hullCall + '; the engine gives ' + bs3);
  check(typed >= 3, 'Options Module 3 types at least three tree prices');
}

if (failures.length) {
  console.error('Options engine:\n  ' + failures.slice(0, 25).join('\n  ') + (failures.length > 25 ? '\n  …and ' + (failures.length - 25) + ' more' : ''));
  process.exit(1);
}
console.log('options engine: payoffs against their definitions; the normal curve against published values; Black-Scholes against Hull and its bounds; parity for every model; trees against every path; convergence; simulation');
