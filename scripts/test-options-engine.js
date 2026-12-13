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
 *   9. the figures the Options lessons type;
 *  10. the Greeks: against Hull's published example (S 49, K 50, r 5%,
 *      sigma 20%, 20 weeks: delta 0.522, gamma 0.066, theta −4.31 a year,
 *      vega 12.1, rho 8.91), against finite differences of the price at many
 *      figures, the Black-Scholes equation, and call-put relations.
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

// 10. The Greeks.
var hg = O.greeks('call', 49, 50, 0.05, 0.2, 20 / 52);
check(Number(hg.delta.toFixed(3)) === 0.522, 'Hull: delta 0.522; the engine gives ' + hg.delta);
check(Number(hg.gamma.toFixed(3)) === 0.066, 'Hull: gamma 0.066; the engine gives ' + hg.gamma);
check(Number(hg.theta.toFixed(2)) === -4.31, 'Hull: theta −4.31 a year; the engine gives ' + hg.theta);
check(Number(hg.vega.toFixed(1)) === 12.1, 'Hull: vega 12.1; the engine gives ' + hg.vega);
check(Number(hg.rho.toFixed(2)) === 8.91, 'Hull: rho 8.91; the engine gives ' + hg.rho);
check(near(O.normPdf(0), 1 / Math.sqrt(2 * Math.PI), 1e-15) && near(O.normPdf(1), 0.24197072451914337, 1e-15), 'the normal curve\'s height at 0 and 1');
var greekCases = 0;
[42, 49, 80, 100, 120].forEach(function (S) {
  [40, 50, 100, 110].forEach(function (K) {
    [0, 0.04, 0.1].forEach(function (r) {
      [0.15, 0.2, 0.45].forEach(function (sigma) {
        [7 / 365, 0.25, 1, 2].forEach(function (T) {
          ['call', 'put'].forEach(function (type) {
            greekCases++;
            var g = O.greeks(type, S, K, r, sigma, T), f = function (s, rr, v, t) { return O.blackScholes(type, s, K, rr, v, t).price; };
            var h = S * 1e-4, scale = Math.max(1, g.price);
            var dS = (f(S + h, r, sigma, T) - f(S - h, r, sigma, T)) / (2 * h);
            var gS = (f(S + h, r, sigma, T) - 2 * g.price + f(S - h, r, sigma, T)) / (h * h);
            var dV = (f(S, r, sigma + 1e-5, T) - f(S, r, sigma - 1e-5, T)) / 2e-5;
            var dR = (f(S, r + 1e-5, sigma, T) - f(S, r - 1e-5, sigma, T)) / 2e-5;
            var dT = -(f(S, r, sigma, T + 1e-6) - f(S, r, sigma, T - 1e-6)) / 2e-6;
            var tag = type + ' S ' + S + ' K ' + K + ' r ' + r + ' sigma ' + sigma + ' T ' + T.toFixed(4) + ': ';
            check(Math.abs(g.delta - dS) < 1e-6, tag + 'delta against a finite difference');
            check(Math.abs(g.gamma - gS) < 1e-4 * Math.max(1, g.gamma), tag + 'gamma against a second difference');
            check(Math.abs(g.vega - dV) < 1e-5 * scale * 10, tag + 'vega against a finite difference');
            check(Math.abs(g.rho - dR) < 1e-5 * scale * 10, tag + 'rho against a finite difference');
            check(Math.abs(g.theta - dT) < 1e-4 * scale * 10, tag + 'theta against a finite difference');
            // The Black-Scholes equation: theta + half sigma² S² gamma + r S delta = r × price.
            check(Math.abs(g.theta + 0.5 * sigma * sigma * S * S * g.gamma + r * S * g.delta - r * g.price) < 1e-9 * Math.max(1, S), tag + 'the Black-Scholes equation');
          });
          var c = O.greeks('call', S, K, r, sigma, T), p = O.greeks('put', S, K, r, sigma, T);
          check(near(c.delta - p.delta, 1, 1e-12), 'call delta − put delta = 1 at S ' + S + ', K ' + K);
          check(near(c.gamma, p.gamma, 1e-15) && near(c.vega, p.vega, 1e-12), 'calls and puts share gamma and vega at S ' + S + ', K ' + K);
          check(near(c.rho - p.rho, T * K * Math.exp(-r * T), 1e-9), 'call rho − put rho = T K e^(−rT) at S ' + S + ', K ' + K);
        });
      });
    });
  });
});
check(greekCases === 1440, 'the Greeks were checked at every figure');
check(O.greeks('call', 100, 100, 0.05, 0, 1) === null && O.greeks('call', 100, 100, 0.05, 0.2, 0) === null, 'no Greeks without volatility or time');

// --- Modules 7 to 10 -------------------------------------------------------------------------------
// The normal curve's far tail, against published values: N(−5) = 2.866515718791939e-7,
// N(−9) = 1.128588405953e-19 (Abramowitz and Stegun's table, to its digits).
check(Math.abs(O.normCdf(-5) / 2.866515718791939e-7 - 1) < 1e-9, 'N(−5) matches the table');
check(Math.abs(O.normCdf(-9) / 1.128588405953e-19 - 1) < 1e-8, 'N(−9) keeps its digits');
check(Math.abs(O.normCdf(9) - 1) < 1e-15 && O.normCdf(-40) === 0, 'the far tails at the ends');
check(Math.abs(O.beyond(3) - 0.0026997960632601) < 1e-12, 'beyond three standard deviations');
// Implied volatility: price at a volatility, then solve back, for calls and puts across strikes and times.
var ivCases = 0;
[0.05, 0.12, 0.2, 0.45, 1.2, 3].forEach(function (sig) {
  [60, 90, 100, 115, 160].forEach(function (K) {
    [7 / 365, 0.25, 2].forEach(function (T) {
      ['call', 'put'].forEach(function (type) {
        var p = O.blackScholes(type, 100, K, 0.04, sig, T).price;
        // Only where a volatility moves the price enough to be read back from it.
        if (O.greeks(type, 100, K, 0.04, sig, T).vega < 1e-4) return;
        ivCases++;
        var back = O.impliedVol(type, 100, K, 0.04, T, p);
        check(back !== null && Math.abs(back - sig) < 1e-7, 'implied volatility reads back ' + sig + ' for a ' + type + ' at ' + K + ', ' + T + ' years; got ' + back);
      });
    });
  });
});
check(ivCases > 120, 'implied volatility was checked on many prices');
check(O.impliedVol('call', 100, 100, 0.04, 0.25, 0.01) === null && O.impliedVol('call', 100, 100, 0.04, 0.25, 100) === null, 'no volatility for a price outside the model\'s range');
// Straddle: call plus put, and close to √(2 ÷ π) σ√T at the money when rT is small.
var sd0 = O.straddle(100, 100, 0, 0.2, 0.25);
check(Math.abs(sd0.price - sd0.call - sd0.put) < 1e-12 && Math.abs(sd0.share - sd0.shortcut) < 0.001, 'the straddle and its shortcut');
check(O.rank(42, 18, 55) === 24 / 37 && O.rank(1, 2, 2) === null, 'IV rank');
// Strategies: the profit at every penny from 0 to 250 against the legs added up by hand,
// the limits and break-evens against that grid, and the risk-neutral average of nought.
function bsP(t, K) { return O.blackScholes(t, 100, K, 0.04, 0.2, 0.25).price; }
var STRATS = {
  covered: [{ kind: 'share', side: 1, cost: 100 }, { kind: 'call', side: -1, K: 105, cost: bsP('call', 105) }],
  bull: [{ kind: 'call', side: 1, K: 100, cost: bsP('call', 100) }, { kind: 'call', side: -1, K: 110, cost: bsP('call', 110) }],
  bear: [{ kind: 'put', side: 1, K: 100, cost: bsP('put', 100) }, { kind: 'put', side: -1, K: 90, cost: bsP('put', 90) }],
  straddle: [{ kind: 'call', side: 1, K: 100, cost: bsP('call', 100) }, { kind: 'put', side: 1, K: 100, cost: bsP('put', 100) }],
  condor: [{ kind: 'put', side: -1, K: 90, cost: bsP('put', 90) }, { kind: 'put', side: 1, K: 85, cost: bsP('put', 85) }, { kind: 'call', side: -1, K: 110, cost: bsP('call', 110) }, { kind: 'call', side: 1, K: 115, cost: bsP('call', 115) }],
  nakedCall: [{ kind: 'call', side: -1, K: 100, cost: bsP('call', 100) }]
};
Object.keys(STRATS).forEach(function (k) {
  var legs = STRATS[k], shape = O.strategyShape(legs), hi = -Infinity, lo = Infinity, crossings = [];
  var prev = null;
  for (var c = 0; c <= 25000; c++) {
    var ST = c / 100, byHand = legs.reduce(function (a, l) {
      var v = l.kind === 'share' ? ST : l.kind === 'call' ? Math.max(ST - l.K, 0) : Math.max(l.K - ST, 0);
      return a + l.side * (v - l.cost);
    }, 0);
    check(Math.abs(O.strategyProfit(legs, ST) - byHand) < 1e-9, k + ': profit at ' + ST);
    hi = Math.max(hi, byHand); lo = Math.min(lo, byHand);
    if (prev !== null && prev * byHand < 0) crossings.push(ST);
    prev = byHand;
  }
  if (shape.mostProfit !== Infinity) check(Math.abs(shape.mostProfit - hi) < 1e-9, k + ': most profit ' + shape.mostProfit + ' against the grid ' + hi);
  else check(O.strategyProfit(legs, 1e6) > hi, k + ': no limit to the profit');
  if (shape.mostLoss !== Infinity) check(Math.abs(shape.mostLoss + lo) < 1e-9, k + ': most loss ' + shape.mostLoss + ' against the grid ' + -lo);
  else check(O.strategyProfit(legs, 1e6) < lo, k + ': no limit to the loss');
  check(shape.breakEvens.length === crossings.length && shape.breakEvens.every(function (b, i) { return Math.abs(b - crossings[i]) < 0.01 && Math.abs(O.strategyProfit(legs, b)) < 1e-9; }), k + ': break-evens ' + JSON.stringify(shape.breakEvens) + ' against the grid ' + JSON.stringify(crossings));
  check(Math.abs(O.riskNeutralAverage(legs, 100, 0.04, 0.2, 0.25)) < 1e-4, k + ': its risk-neutral average profit is nought');
  // The chance of a profit against a simulation of the risk-neutral share (seeded, 200,000 paths; within 0.4 points).
  var seed = 7, wins = 0, n = 200000;
  function u() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  for (var j = 0; j < n; j++) {
    var z = Math.sqrt(-2 * Math.log(u())) * Math.cos(2 * Math.PI * u());
    if (O.strategyProfit(legs, 100 * Math.exp((0.04 - 0.02) * 0.25 + 0.2 * 0.5 * z)) > 0) wins++;
  }
  check(Math.abs(wins / n - O.chanceProfit(legs, 100, 0.04, 0.2, 0.25)) < 0.004, k + ': chance of a profit ' + O.chanceProfit(legs, 100, 0.04, 0.2, 0.25) + ' against simulation ' + wins / n);
});
// Kelly: the share at risk that grows the account fastest, found by a search, and nought with no edge.
[[0.7, 2, 3], [0.55, 1, 1], [0.4, 3, 1], [0.9, 0.5, 2]].forEach(function (c) {
  var best = 0, bestG = 0;
  for (var f = 0.0001; f < 1; f += 0.0001) {
    var g = c[0] * Math.log(1 + f * c[1] / c[2]) + (1 - c[0]) * Math.log(1 - f);
    if (g > bestG) { bestG = g; best = f; }
  }
  check(Math.abs(O.kellyRisk(c[0], c[1], c[2]) - best) < 0.0002, 'Kelly for ' + JSON.stringify(c) + ': ' + O.kellyRisk(c[0], c[1], c[2]) + ' against the search ' + best);
});
check(O.kellyRisk(0.6, 2, 3) === 0 || Math.abs(O.kellyRisk(0.6, 2, 3)) < 1e-12, 'Kelly is nought for a bet with no edge');
check(Math.abs(O.afterRun(0.02, 10) - 0.8170728068875465) < 1e-15, 'ten losses of 2%');

// The figures the Options lessons work out with the builder's own formulas
// (phi, exp, ln, sqrt) are checked against the engine.
var lessonFigures = 0;
if (fs.existsSync(path.join(__dirname, 'data', 'lessons', 'options', '04.js'))) {
  var B = require('./build-lessons.js');
  ['04', '05', '06', '07', '08', '09', '10'].forEach(function (nn) {
    var file = path.join(__dirname, 'data', 'lessons', 'options', nn + '.js');
    if (!fs.existsSync(file)) return;
    var lesson = require(file), v = B.compute(lesson).values, checks = lesson.engineChecks || [];
    checks.forEach(function (c) {
      lessonFigures++;
      // The first argument is the option type, never a figure; the rest are named figures or numbers.
      // 'call' and 'put' are option types, never figures (Module 4 also has a result named call).
      var a = c.args.map(function (x) { return typeof x === 'string' && x !== 'call' && x !== 'put' && x in v ? v[x] : x; });
      // `fn` names another engine function (impliedVol, say), with `key` for a field of its result;
      // `places` is for a figure typed from the engine to that many decimal places.
      var got = c.fn ? O[c.fn].apply(null, a) : O.greeks.apply(null, a)[c.greek];
      if (c.key) got = got[c.key];
      var want = c.scale ? got * c.scale : got;
      var close = c.places != null ? Math.abs(v[c.name] - want) <= 0.5 * Math.pow(10, -c.places) + 1e-12 : Math.abs(v[c.name] - want) < 1e-9 * Math.max(1, Math.abs(want));
      check(typeof want === 'number' && close, 'Options Module ' + Number(nn) + ': ' + c.name + ' is ' + v[c.name] + '; the engine gives ' + want);
    });
    check(checks.length >= 3, 'Options Module ' + Number(nn) + ' checks at least three of its figures against the engine');
  });
}

if (failures.length) {
  console.error('Options engine:\n  ' + failures.slice(0, 25).join('\n  ') + (failures.length > 25 ? '\n  …and ' + (failures.length - 25) + ' more' : ''));
  process.exit(1);
}
console.log('options engine: payoffs against their definitions; the normal curve against published values; Black-Scholes against Hull and its bounds; parity for every model; trees against every path; convergence; simulation; the Greeks against Hull, finite differences and the Black-Scholes equation at ' + greekCases + ' figures; the far tail against the table; implied volatility read back at ' + ivCases + ' prices; six strategies against a grid of every penny, the risk-neutral average and simulation; Kelly against a search; ' + lessonFigures + ' lesson figure(s) against the engine');
