/* MathsWins options engine: the arithmetic of the Options Maths course.
 *
 * Payoffs and profits for calls and puts, bought or sold; intrinsic and time
 * value; put-call parity; price ranges for a lognormal share price; the
 * binomial model (one step with its hedge, any number of steps with stated up
 * and down moves, and the Cox-Ross-Rubinstein tree from a volatility); the
 * Black-Scholes price and its Greeks (delta, gamma, theta, vega, rho). European options, no dividends, continuous interest.
 *
 * Every function is plain arithmetic with no rounding: figures are rounded for
 * display only, by /assets/tool-numbers.js. scripts/test-options-engine.js
 * checks each against published values, brute force over every path of small
 * trees, a convergence test and a simulation.
 * Loaded in the browser as window.mwOptions, and in Node with require().
 */
(function (root) {
  'use strict';

  // --- Payoffs ---------------------------------------------------------------------------
  // At expiry a call pays max(S − K, 0) and a put max(K − S, 0). A buyer pays
  // the premium; a seller receives it and pays the payoff.
  function payoff(type, S, K) { return type === 'call' ? Math.max(S - K, 0) : Math.max(K - S, 0); }
  function profit(type, side, S, K, premium) {
    var p = payoff(type, S, K) - premium;
    return side === 'sell' ? -p : p;
  }
  // The share price at expiry at which a bought option exactly earns back its premium.
  function breakEven(type, K, premium) { return type === 'call' ? K + premium : K - premium; }
  // What the option would pay if exercised now, and the rest of its price.
  function intrinsic(type, S, K) { return payoff(type, S, K); }
  function timeValue(type, S, K, price) { return price - intrinsic(type, S, K); }

  // --- Put-call parity --------------------------------------------------------------------
  // A bought call and a sold put with the same strike and expiry pay S − K at
  // expiry, whatever happens: the same as a share bought with a loan of K. So
  // call − put = S − K e^(−rT) for European options on a share with no dividends.
  function parityGap(S, K, r, T) { return S - K * Math.exp(-r * T); }

  // --- Price ranges ----------------------------------------------------------------------------
  // With volatility sigma (a year's standard deviation of the log return) and
  // no drift, the log of the price after T years is spread with standard
  // deviation sigma √T, so k standard deviations either side span
  // S e^(−k sigma √T) to S e^(k sigma √T).
  function spread(sigma, T) { return sigma * Math.sqrt(T); }
  function range(S, sigma, T, k) { var s = spread(sigma, T) * k; return { low: S * Math.exp(-s), high: S * Math.exp(s) }; }

  // --- The normal curve ----------------------------------------------------------------------
  // The share of a standard normal curve below x: erf by its series near 0,
  // erfc by its continued fraction further out; good to about 1e-14.
  function normCdf(x) {
    if (x < -10) return 0; if (x > 10) return 1;
    var z = Math.abs(x) / Math.SQRT2, cdf;
    if (z < 2) {
      // erf(z) by its Maclaurin series: 2/√π Σ (−1)^n z^(2n+1) / (n! (2n+1))
      var sum = 0, term = z, n = 0;
      while (Math.abs(term) > 1e-17 && n < 200) { sum += term / (2 * n + 1); n++; term *= -z * z / n; }
      cdf = 0.5 * (1 + 2 / Math.sqrt(Math.PI) * sum);
    } else {
      // erfc(z) by its continued fraction (Lentz), accurate for z ≥ 2.
      var f = z, C = z, D = 0, tiny = 1e-300;
      for (var i = 1; i < 200; i++) {
        var a = i / 2;
        D = z + a * D; if (Math.abs(D) < tiny) D = tiny; D = 1 / D;
        C = z + a / C; if (Math.abs(C) < tiny) C = tiny;
        var delta = C * D; f *= delta; if (Math.abs(delta - 1) < 1e-16) break;
      }
      cdf = 1 - Math.exp(-z * z) / Math.sqrt(Math.PI) / f / 2;
    }
    return x >= 0 ? cdf : 1 - cdf;
  }

  // --- Black-Scholes ----------------------------------------------------------------------------
  function blackScholes(type, S, K, r, sigma, T) {
    if (!(S > 0 && K > 0 && sigma > 0 && T > 0)) return null;
    var sd = sigma * Math.sqrt(T), d1 = (Math.log(S / K) + (r + sigma * sigma / 2) * T) / sd, d2 = d1 - sd;
    var disc = K * Math.exp(-r * T);
    var price = type === 'call' ? S * normCdf(d1) - disc * normCdf(d2) : disc * normCdf(-d2) - S * normCdf(-d1);
    return { price: price, d1: d1, d2: d2, n1: normCdf(d1), n2: normCdf(d2) };
  }

  // The height of the standard normal curve at x.
  function normPdf(x) { return Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI); }

  // --- The Greeks ------------------------------------------------------------------------------------
  // How the Black-Scholes price moves with each input, for one option on one
  // share. Per unit of each input: delta per £1 of share price, gamma per £1
  // (the change in delta), theta per year that passes (negative when the
  // price falls as time passes), vega per 1.00 of volatility (100 points),
  // rho per 1.00 of the yearly rate. The lessons and tools divide theta by 365
  // for a calendar day and vega and rho by 100 for one point.
  function greeks(type, S, K, r, sigma, T) {
    var b = blackScholes(type, S, K, r, sigma, T);
    if (!b) return null;
    var root = Math.sqrt(T), pdf = normPdf(b.d1), disc = K * Math.exp(-r * T), call = type === 'call';
    var decay = -S * pdf * sigma / (2 * root);
    return {
      price: b.price, d1: b.d1, d2: b.d2, n1: b.n1, n2: b.n2, pdf: pdf,
      delta: call ? b.n1 : b.n1 - 1,
      gamma: pdf / (S * sigma * root),
      theta: call ? decay - r * disc * b.n2 : decay + r * disc * normCdf(-b.d2),
      vega: S * root * pdf,
      rho: call ? T * disc * b.n2 : -T * disc * normCdf(-b.d2)
    };
  }

  // --- The binomial model --------------------------------------------------------------------------
  // One step: the share goes from S to S u or S d, and money in the bank grows
  // by the factor `growth` (e^(r dt) for a rate r a year taken continuously over
  // dt years). The option is copied by holding delta shares and borrowing B,
  // so it costs delta S − B today. The same price comes from the risk-neutral
  // chance of an up move, q = (growth − d) ÷ (u − d), and discounting the
  // average payoff at that chance.
  function movesOk(u, d, growth) { return u > growth && growth > d && d > 0; }
  function oneStep(type, S, K, u, d, growth) {
    if (!movesOk(u, d, growth)) return null;
    var up = payoff(type, S * u, K), down = payoff(type, S * d, K);
    var delta = (up - down) / (S * (u - d)), borrow = (delta * S * d - down) / growth;
    var q = (growth - d) / (u - d);
    return { up: up, down: down, delta: delta, borrow: borrow, q: q, price: delta * S - borrow, riskNeutral: (q * up + (1 - q) * down) / growth };
  }
  // n steps with the same moves and growth each step, worked backwards from
  // expiry. European exercise only.
  var MOST_STEPS = 2000;
  function tree(type, S, K, u, d, growth, n) {
    if (!(n >= 1 && n <= MOST_STEPS && n === Math.round(n)) || !movesOk(u, d, growth)) return null;
    var q = (growth - d) / (u - d), v = new Float64Array(n + 1);
    for (var j = 0; j <= n; j++) v[j] = payoff(type, S * Math.pow(u, j) * Math.pow(d, n - j), K);
    for (var step = n - 1; step >= 0; step--) for (var k = 0; k <= step; k++) v[k] = (q * v[k + 1] + (1 - q) * v[k]) / growth;
    return { price: v[0], q: q };
  }
  // The Cox-Ross-Rubinstein tree: n steps over T years, u = e^(sigma √dt),
  // d = 1 ÷ u, growth e^(r dt).
  function crr(type, S, K, r, sigma, T, n) {
    if (!(sigma > 0 && T > 0)) return null;
    var dt = T / n, u = Math.exp(sigma * Math.sqrt(dt));
    var t = tree(type, S, K, u, 1 / u, Math.exp(r * dt), n);
    return t && { price: t.price, q: t.q, u: u, d: 1 / u, dt: dt };
  }

  var api = {
    payoff: payoff, profit: profit, breakEven: breakEven, intrinsic: intrinsic, timeValue: timeValue,
    parityGap: parityGap, spread: spread, range: range, normCdf: normCdf, normPdf: normPdf, blackScholes: blackScholes, greeks: greeks,
    movesOk: movesOk, oneStep: oneStep, MOST_STEPS: MOST_STEPS, tree: tree, crr: crr
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.mwOptions = api;
})(this);
