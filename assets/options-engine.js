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
  // Below the middle the tail is worked directly, not as 1 less the rest,
  // so a far tail (10⁻²¹ at −9.5) keeps its digits.
  function normCdf(x) {
    if (x < -37) return 0; if (x > 10) return 1;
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
      var tail = Math.exp(-z * z) / Math.sqrt(Math.PI) / f / 2;
      return x >= 0 ? 1 - tail : tail;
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

  // --- Implied volatility (Options Module 7) ---------------------------------------------------------
  // The volatility at which Black-Scholes gives `price`, by bisection between
  // a tenth of a point and 500%, where the price rises with volatility.
  // null when no volatility in that range gives the price (it is below the
  // lowest the model allows, or above the highest).
  var IV_LOW = 0.001, IV_HIGH = 5;
  function impliedVol(type, S, K, r, T, price) {
    var lo = IV_LOW, hi = IV_HIGH;
    if (!(price > blackScholes(type, S, K, r, lo, T).price) || !(price < blackScholes(type, S, K, r, hi, T).price)) return null;
    for (var i = 0; i < 200 && hi - lo > 1e-13; i++) {
      var mid = (lo + hi) / 2;
      if (blackScholes(type, S, K, r, mid, T).price < price) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
  }
  // The straddle's price over the share price, and the shortcut √(2 ÷ π) σ√T it
  // is close to at the money when rT is small.
  function straddle(S, K, r, sigma, T) {
    var c = blackScholes('call', S, K, r, sigma, T).price, p = blackScholes('put', S, K, r, sigma, T).price;
    return { call: c, put: p, price: c + p, share: (c + p) / S, shortcut: Math.sqrt(2 / Math.PI) * sigma * Math.sqrt(T) };
  }
  // Where a figure sits in its range: (now − low) ÷ (high − low).
  function rank(now, low, high) { return high > low ? (now - low) / (high - low) : null; }

  // --- Strategies (Options Module 8) ------------------------------------------------------------------
  // A leg is { kind: 'call' | 'put' | 'share', side: +1 bought, −1 sold, K
  // (options), cost (premium or share price paid), qty (per share; 1 unless
  // said) }. Profit at expiry per share, costs paid at the start and interest
  // left out.
  function legProfit(leg, ST) {
    var q = leg.qty == null ? 1 : leg.qty, value = leg.kind === 'share' ? ST : payoff(leg.kind, ST, leg.K);
    return leg.side * q * (value - leg.cost);
  }
  function strategyProfit(legs, ST) { return legs.reduce(function (a, l) { return a + legProfit(l, ST); }, 0); }
  // Net premium: paid (positive) or received (negative), and the slope above
  // the highest strike (shares and calls), which decides whether the profit
  // has no upper limit or the loss no lower one.
  function strategyShape(legs) {
    var points = [0], net = 0, slopeUp = 0;
    legs.forEach(function (l) {
      var q = l.qty == null ? 1 : l.qty;
      net += l.side * q * l.cost;
      if (l.kind !== 'share') points.push(l.K);
      if (l.kind === 'share' || l.kind === 'call') slopeUp += l.side * q;
    });
    points = points.filter(function (x, i, a) { return a.indexOf(x) === i; }).sort(function (a, b) { return a - b; });
    var top = points[points.length - 1] + 1, values = points.map(function (x) { return strategyProfit(legs, x); });
    var most = Math.max.apply(null, values), least = Math.min.apply(null, values);
    // Break-evens: where the profit crosses nought between corners, or beyond the last.
    var evens = [];
    for (var i = 0; i + 1 < points.length; i++) {
      var a = values[i], b = values[i + 1];
      if (a === 0 && evens.indexOf(points[i]) === -1) evens.push(points[i]);
      if (a * b < 0) evens.push(points[i] + (points[i + 1] - points[i]) * (-a) / (b - a));
    }
    var last = values[values.length - 1];
    if (last === 0 && evens.indexOf(points[points.length - 1]) === -1) evens.push(points[points.length - 1]);
    if (slopeUp !== 0 && last * slopeUp < 0) evens.push(points[points.length - 1] - last / slopeUp);
    return {
      net: net, corners: points, values: values, breakEvens: evens.sort(function (a, b) { return a - b; }),
      mostProfit: slopeUp > 0 ? Infinity : Math.max(most, strategyProfit(legs, top)),
      mostLoss: slopeUp < 0 ? Infinity : -Math.min(least, strategyProfit(legs, top))
    };
  }
  // The risk-neutral chance the share ends below x at T: N(−d₂) at strike x.
  function chanceBelow(S, x, r, sigma, T) {
    if (!(x > 0)) return 0;
    var d2 = (Math.log(S / x) + (r - sigma * sigma / 2) * T) / (sigma * Math.sqrt(T));
    return normCdf(-d2);
  }
  // The average profit at expiry of a strategy in the risk-neutral world, net
  // premiums grown at the rate: nought for any position priced by the model.
  // Worked by integrating the profit against the lognormal density.
  function riskNeutralAverage(legs, S, r, sigma, T) {
    var n = 4000, lo = S * Math.exp((r - sigma * sigma / 2) * T - 9 * sigma * Math.sqrt(T)), hi = S * Math.exp((r - sigma * sigma / 2) * T + 9 * sigma * Math.sqrt(T));
    var sum = 0, prev = chanceBelow(S, lo, r, sigma, T);
    for (var i = 1; i <= n; i++) {
      var x0 = lo + (hi - lo) * (i - 1) / n, x1 = lo + (hi - lo) * i / n, c = chanceBelow(S, x1, r, sigma, T);
      sum += (c - prev) * legs.reduce(function (a, l) { var q = l.qty == null ? 1 : l.qty, v = l.kind === 'share' ? (x0 + x1) / 2 : payoff(l.kind, (x0 + x1) / 2, l.K); return a + l.side * q * (v - l.cost * Math.exp(r * T)); }, 0);
      prev = c;
    }
    return sum;
  }

  // The risk-neutral chance that a strategy ends with a profit: the chance of
  // each stretch between break-evens where the profit, at its middle, is above nought.
  function chanceProfit(legs, S, r, sigma, T) {
    var shape = strategyShape(legs), cuts = [0].concat(shape.breakEvens), total = 0;
    for (var i = 0; i < cuts.length; i++) {
      var a = cuts[i], b = i + 1 < cuts.length ? cuts[i + 1] : Infinity;
      var mid = b === Infinity ? a + Math.max(1, a) : (a + b) / 2;
      if (strategyProfit(legs, mid) > 0) total += (b === Infinity ? 1 : chanceBelow(S, b, r, sigma, T)) - chanceBelow(S, a, r, sigma, T);
    }
    return total;
  }

  // --- Position risk (Options Module 9) ---------------------------------------------------------------
  // Kelly for a bet that wins `win` with chance p and loses `loss` otherwise:
  // the share of the account to put at risk (the loss), p − (1 − p) × loss ÷ win.
  function kellyRisk(p, win, loss) { return p - (1 - p) * loss / win; }
  // What is left after n losses in a row, each the share f of what is left.
  function afterRun(f, n) { return Math.pow(1 - f, n); }
  // The normal curve's chance of a move more than k standard deviations either way.
  function beyond(k) { return 2 * normCdf(-k); }

  var api = {
    payoff: payoff, profit: profit, breakEven: breakEven, intrinsic: intrinsic, timeValue: timeValue,
    parityGap: parityGap, spread: spread, range: range, normCdf: normCdf, normPdf: normPdf, blackScholes: blackScholes, greeks: greeks,
    movesOk: movesOk, oneStep: oneStep, MOST_STEPS: MOST_STEPS, tree: tree, crr: crr,
    IV_LOW: IV_LOW, IV_HIGH: IV_HIGH, impliedVol: impliedVol, straddle: straddle, rank: rank,
    legProfit: legProfit, strategyProfit: strategyProfit, strategyShape: strategyShape, chanceBelow: chanceBelow, chanceProfit: chanceProfit, riskNeutralAverage: riskNeutralAverage,
    kellyRisk: kellyRisk, afterRun: afterRun, beyond: beyond
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.mwOptions = api;
})(this);
