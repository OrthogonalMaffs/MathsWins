/* MathsWins crypto engine: the arithmetic of the Crypto Trading Maths course.
 *
 * On-chain costs (a fixed fee against the size of a trade), stablecoin pegs
 * and collateralised loans, returns (simple and log), volatility over time,
 * the chance of a move of k standard deviations under a normal curve,
 * volatility drag, leverage and liquidation prices, the chance a price
 * touches a level within some days in a random-walk model, funding, the
 * constant-product pool and impermanent loss, funding over time and the
 * cash-and-carry, token supply, unlocks and false signals, a trade placed
 * ahead of another and a liquidation cascade in a stated model, portfolio
 * spread and correlation, APR, APY and compounding against a fixed cost,
 * and value at risk and expected shortfall under a normal and a fat-tailed
 * (Student's t) model, with the continuous Kelly fraction.
 *
 * Every function is plain arithmetic with no rounding: figures are rounded for
 * display only, by /assets/tool-numbers.js. scripts/test-crypto-engine.js
 * checks each against an independent sum, a series, numerical integration or
 * a simulation. Loaded in the browser as window.mwCrypto, and in Node with
 * require().
 */
(function (root) {
  'use strict';
  // "At least once" and "never" are worked by /assets/tool-numbers.js, which loads first.
  var N = typeof module === 'object' && module.exports ? require('./tool-numbers.js') : root.mwNumbers;

  // --- On-chain costs (Module 1) ---------------------------------------------------------
  // A trade of `size` that pays a fixed `fee` to open and the same to close.
  // The fee as a share of the trade, the round trip, and the rise in price
  // needed to get the size back: buying spends size − fee on the asset, so
  // selling at a price r times higher returns (size − fee) × r − fee.
  function feeShare(size, fee) { return fee / size; }
  function breakEvenRise(size, fee) { return size > fee ? (size + fee) / (size - fee) - 1 : Infinity; }

  // A stablecoin that can be swapped with its issuer for $1, at a cost of
  // `cost` (a share of a dollar) either way: buying below 1 − cost and
  // redeeming, or creating at 1 and selling above 1 + cost, makes money, so
  // trading at those prices pulls the price back inside the band.
  function pegBand(cost) { return { low: 1 - cost, high: 1 + cost }; }

  // A loan against collateral: `units` of a coin at `price`, a `debt`, and a
  // liquidation `threshold` (the collateral must be worth at least threshold ×
  // debt). The collateral ratio now, the price at which the loan is
  // liquidated, and the fall that takes it there.
  function loan(units, price, debt, threshold) {
    var value = units * price, liq = debt * threshold / units;
    return { ratio: value / debt, liquidation: liq, fall: 1 - liq / price };
  }

  // --- Returns and volatility (Module 2) ------------------------------------------------
  function simpleReturn(p0, p1) { return p1 / p0 - 1; }
  function logReturn(p0, p1) { return Math.log(p1 / p0); }
  // A standard deviation over one day, scaled to `days` days (365 for a
  // market that trades every day): it grows with the square root of time when
  // days are independent.
  function scaleVol(sdDay, days) { return sdDay * Math.sqrt(days); }
  // Sample standard deviation of a list of numbers.
  function sd(xs) {
    var n = xs.length; if (n < 2) return null;
    var m = xs.reduce(function (a, b) { return a + b; }, 0) / n;
    return Math.sqrt(xs.reduce(function (a, x) { return a + (x - m) * (x - m); }, 0) / (n - 1));
  }

  // The normal curve: phi(z), the share below z standard deviations. By the
  // complementary error function (Numerical Recipes' erfc, error below 1.2e-7).
  function phi(z) {
    var x = Math.abs(z) / Math.SQRT2, t = 1 / (1 + 0.5 * x);
    var r = t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
    return z >= 0 ? 1 - r / 2 : r / 2;
  }
  // The chance of a day moving more than k standard deviations either way, if
  // daily moves followed a normal curve, and how many such days a year of
  // `days` trading days would have on average.
  function beyond(k) { return 2 * (1 - phi(k)); }
  function daysBeyond(k, days) { return days * beyond(k); }

  // Volatility drag: a price that rises by x and falls by x in turn ends each
  // pair of days at (1 + x)(1 − x) = 1 − x² of where it started, though the
  // average daily move is nought. With leverage L rebalanced each day, the
  // moves are L × x and the pair leaves 1 − (L x)².
  function pairFactor(x, lev) { var y = (lev || 1) * x; return (1 + y) * (1 - y); }
  function pairsFactor(x, lev, pairs) { return Math.pow(pairFactor(x, lev), pairs); }

  // --- Leverage and liquidation (Module 3) ---------------------------------------------------
  // A position worth margin × leverage. With maintenance margin `mm` (a share
  // of the position that must stay in the account), a long position is
  // liquidated at entry × (1 − 1/L + mm), a short one at entry × (1 + 1/L − mm),
  // leaving fees and funding aside.
  function liquidationPrice(entry, lev, mm, side) {
    if (!(lev >= 1)) return null;
    return side === 'short' ? entry * (1 + 1 / lev - mm) : entry * (1 - 1 / lev + mm);
  }
  // In a model where the log price moves as a random walk with no drift and a
  // standard deviation of sdDay a day, the chance it touches a level at a
  // log-distance of `gap` (a positive number) at some point within `days`
  // days: 2 × phi(−gap ÷ (sdDay × √days)) (the reflection principle).
  function touchChance(gap, sdDay, days) { return 2 * phi(-Math.abs(gap) / (sdDay * Math.sqrt(days))); }
  // The log-distance from entry to a long position's liquidation price.
  function longGap(entry, liq) { return Math.log(entry / liq); }
  function shortGap(entry, liq) { return Math.log(liq / entry); }

  // Funding on a perpetual future: a payment of rate × position every
  // `perDay` periods a day (3 for every eight hours), for `days` days.
  function funding(position, rate, perDay, days) { return position * rate * perDay * days; }

  // --- Liquidity pools (Module 4) --------------------------------------------------------
  // A constant-product pool holds x of a coin and y of a stablecoin, with
  // x × y = k kept by every swap (fees aside). Buying dx coins leaves x − dx,
  // so the pool must then hold k ÷ (x − dx) stablecoins: the buyer pays the
  // difference.
  function poolBuyCost(x, y, dx) { return dx < x ? x * y / (x - dx) - y : Infinity; }
  // Half of `deposit` in the coin and half in the stablecoin, then the coin's
  // price moves by a ratio r. Held, it is worth deposit ÷ 2 × (1 + r). In the
  // pool, arbitrage keeps the pool's price at the market's, so the deposit
  // holds x ÷ √r coins and y × √r stablecoins: deposit × √r. Impermanent loss
  // is the pool against holding: 2√r ÷ (1 + r) − 1.
  function poolValue(deposit, r) { return { hold: deposit / 2 * (1 + r), pool: deposit * Math.sqrt(r) }; }
  function impermanentLoss(r) { return 2 * Math.sqrt(r) / (1 + r) - 1; }
  // Fees earned: volume a day × fee rate × share of the pool × days.
  function feeIncome(volume, fee, share, days) { return volume * fee * share * days; }

  // --- Funding (Module 5) ---------------------------------------------------------------
  // Funding as a share of the position over `days` days: rate × payments a day
  // × days, a simple sum because each payment is on the position, not on the
  // payments before it. As a share of the margin it is that × leverage.
  function fundingShare(rate, perDay, days) { return rate * perDay * days; }
  // A cash-and-carry: `spot` of the coin bought and the same amount sold
  // short on a perpetual at leverage `lev`, so price moves cancel. The short
  // receives funding while the rate is positive. Capital is the spot plus the
  // short's margin.
  function carry(spot, lev, rate, perDay, days) {
    var income = spot * rate * perDay * days, capital = spot + spot / lev;
    return { income: income, capital: capital, yield: income / capital };
  }

  // --- Token supply (Module 6) -----------------------------------------------------------
  function marketCap(price, circulating) { return price * circulating; }
  // If the market value of all the tokens stays the same while the supply
  // grows from `before` to `after`, each token is worth before ÷ after as much.
  function priceAtSameValue(price, before, after) { return price * before / after; }
  // A schedule: `launch` tokens at the start, then `cliff` released at month
  // `cliffMonth`, then `monthly` each month after it for `months` months.
  function circulatingAt(launch, cliffMonth, cliff, monthly, months, t) {
    if (t < cliffMonth) return launch;
    return launch + cliff + monthly * Math.min(months, t - cliffMonth);
  }
  // Bitcoin's issuance: a subsidy of 50 coins a block, halved every 210,000
  // blocks (the protocol's rule). All the subsidies ever paid, summed era by
  // era, with the subsidy counted in whole satoshis (a hundred-millionth of a
  // coin) as the protocol does.
  function bitcoinTotal() {
    var sats = 50 * 1e8, total = 0;
    while (sats >= 1) { total += 210000 * sats; sats = Math.floor(sats / 2); }
    return total / 1e8;
  }
  // `tests` independent tests of signals with no real effect, each passing by
  // chance with probability `alpha`: how many pass on average, and the chance
  // that at least one does.
  function falseSignals(tests, alpha) { return { expected: tests * alpha, atLeastOne: N.atLeastOnce(alpha, tests) }; }

  // --- Forced selling and trades placed ahead (Module 7) ---------------------------------
  // The extra a buyer of dx coins pays when someone else buys `ahead` coins
  // from the same pool first: the same constant-product sum from the pool as
  // the other buyer leaves it. Seen from the buyer's side only.
  function aheadCost(x, y, ahead, dx) {
    var alone = poolBuyCost(x, y, dx);
    if (ahead + dx >= x) return { alone: alone, after: Infinity, extra: Infinity, share: Infinity };
    var x2 = x - ahead, y2 = x * y / x2, after = poolBuyCost(x2, y2, dx);
    return { alone: alone, after: after, extra: after - alone, share: after / alone - 1 };
  }
  // A liquidation cascade in a stated model: an opening fall `start` (a
  // share of the price); every pound of forced selling deepens the fall by
  // `impact` (a share of the price per unit sold); `bands` are leveraged
  // longs, each { at: the fall that liquidates it, size: what it sells }.
  // Round by round, every band the fall has reached sells, and the fall
  // becomes start + impact × everything sold so far, until a round
  // liquidates nothing more. Real impact isn't linear and buyers arrive;
  // the model shows only how forced selling feeds itself.
  function cascade(start, impact, bands) {
    var done = bands.map(function () { return false; }), sold = 0, fall = start, rounds = [];
    for (;;) {
      var more = 0;
      bands.forEach(function (b, i) { if (!done[i] && b.at <= fall + 1e-12) { done[i] = true; more += b.size; } });
      if (!more) break;
      sold += more; fall = start + impact * sold; rounds.push({ sold: more, total: sold, fall: fall });
    }
    return { fall: fall, sold: sold, rounds: rounds };
  }

  // --- Correlation (Module 8) -------------------------------------------------------------
  // Spread of a portfolio with weights w, spreads s and correlations rho
  // (rho[i][j], with rho[i][i] = 1): the square root of
  // Σ Σ w_i w_j rho_ij s_i s_j.
  function portfolioSd(w, s, rho) {
    var v = 0;
    for (var i = 0; i < w.length; i++) for (var j = 0; j < w.length; j++) v += w[i] * w[j] * rho[i][j] * s[i] * s[j];
    return Math.sqrt(v);
  }
  function twoSd(w1, s1, s2, rho) { return portfolioSd([w1, 1 - w1], [s1, s2], [[1, rho], [rho, 1]]); }
  // n assets, equal weights, the same spread s and every pair correlated rho:
  // s × √(rho + (1 − rho) ÷ n), which falls towards s × √rho however many.
  function equalSd(s, rho, n) { return s * Math.sqrt(rho + (1 - rho) / n); }
  // How many independent assets would give the same spread: n ÷ (1 + (n − 1) rho).
  function effectiveBets(n, rho) { return n / (1 + (n - 1) * rho); }
  // `start` split between a coin (share w) and a stablecoin worth a steady
  // £1, through the coin's returns `rets`: held as it was bought, and put
  // back to the share w after every return.
  function rebalance(start, w, rets) {
    var coin = start * w, cash = start * (1 - w), rc = coin, rs = cash;
    rets.forEach(function (r) { coin *= 1 + r; rc *= 1 + r; var t = rc + rs; rc = t * w; rs = t * (1 - w); });
    return { held: coin + cash, rebalanced: rc + rs };
  }

  // --- Yield (Module 9) -------------------------------------------------------------------
  // APR paid n times a year and reinvested: APY = (1 + APR ÷ n)^n − 1; the
  // limit for ever more frequent payments is e^APR − 1.
  function apy(apr, n) { return Math.pow(1 + apr / n, n) - 1; }
  function apyLimit(apr) { return Math.exp(apr) - 1; }
  // A yield paid in a token whose price changes by `change`: the return in
  // pounds, and the fall in price that leaves the holder where they began.
  function tokenReturn(y, change) { return (1 + y) * (1 + change) - 1; }
  function breakEvenFall(y) { return 1 - 1 / (1 + y); }
  // `deposit` at `apr`, compounded n times a year, each compounding costing a
  // fixed `cost` paid separately: the gain over simple interest, after costs.
  function compoundGain(deposit, apr, n, cost) { return deposit * (Math.pow(1 + apr / n, n) - 1 - apr) - n * cost; }
  // The number of compoundings a year, from 1 to `most`, that gives the most.
  function bestCompounding(deposit, apr, cost, most) {
    var best = 1, gain = compoundGain(deposit, apr, 1, cost);
    for (var n = 2; n <= (most || 365); n++) { var g = compoundGain(deposit, apr, n, cost); if (g > gain + 1e-9) { best = n; gain = g; } }
    return { n: best, gain: gain };
  }

  // --- Fat tails (Module 10) --------------------------------------------------------------
  function normPdf(z) { return Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI); }
  // The z with phi(z) = p, by bisection (phi is accurate to about 1e-7).
  function normQuantile(p) { var lo = -40, hi = 40; for (var i = 0; i < 200; i++) { var m = (lo + hi) / 2; if (phi(m) < p) lo = m; else hi = m; } return (lo + hi) / 2; }
  // One day's value at risk and expected shortfall at confidence c, for a
  // normal day with spread sd (no drift), as shares of the position.
  function varNormal(sd, c) { return sd * normQuantile(c); }
  function esNormal(sd, c) { return sd * normPdf(normQuantile(c)) / (1 - c); }
  // A fat-tailed model: Student's t with 3 degrees of freedom, scaled to the
  // same spread sd (its own variance is 3, so the scale is sd ÷ √3).
  // Distribution and density in closed form.
  function t3Cdf(t) { var u = t / Math.sqrt(3); return 0.5 + (u / (1 + u * u) + Math.atan(u)) / Math.PI; }
  function t3Pdf(t) { return 6 * Math.sqrt(3) / (Math.PI * Math.pow(3 + t * t, 2)); }
  function t3Quantile(p) { var lo = -1e6, hi = 1e6; for (var i = 0; i < 300; i++) { var m = (lo + hi) / 2; if (t3Cdf(m) < p) lo = m; else hi = m; } return (lo + hi) / 2; }
  function varT3(sd, c) { return sd / Math.sqrt(3) * t3Quantile(c); }
  // Expected shortfall of a t with ν degrees of freedom: scale × (ν + q²) ÷
  // (ν − 1) × density(q) ÷ (1 − c).
  function esT3(sd, c) { var q = t3Quantile(c); return sd / Math.sqrt(3) * (3 + q * q) / 2 * t3Pdf(q) / (1 - c); }
  // The chance of a day falling more than `fall` (a share), in each model.
  function fallNormal(sd, fall) { return phi(-fall / sd); }
  function fallT3(sd, fall) { return t3Cdf(-fall / (sd / Math.sqrt(3))); }
  // The Kelly fraction for a continuously traded asset with average return mu,
  // a safe rate r and spread sd: (mu − r) ÷ sd²; and the growth of a fraction
  // f: r + f (mu − r) − f² sd² ÷ 2.
  function kellyFraction(mu, r, sd) { return (mu - r) / (sd * sd); }
  function growthRate(f, mu, r, sd) { return r + f * (mu - r) - f * f * sd * sd / 2; }

  var api = {
    feeShare: feeShare, breakEvenRise: breakEvenRise, pegBand: pegBand, loan: loan,
    simpleReturn: simpleReturn, logReturn: logReturn, scaleVol: scaleVol, sd: sd,
    phi: phi, beyond: beyond, daysBeyond: daysBeyond, pairFactor: pairFactor, pairsFactor: pairsFactor,
    liquidationPrice: liquidationPrice, touchChance: touchChance, longGap: longGap, shortGap: shortGap, funding: funding,
    poolBuyCost: poolBuyCost, poolValue: poolValue, impermanentLoss: impermanentLoss, feeIncome: feeIncome,
    fundingShare: fundingShare, carry: carry,
    marketCap: marketCap, priceAtSameValue: priceAtSameValue, circulatingAt: circulatingAt, bitcoinTotal: bitcoinTotal, falseSignals: falseSignals,
    aheadCost: aheadCost, cascade: cascade,
    portfolioSd: portfolioSd, twoSd: twoSd, equalSd: equalSd, effectiveBets: effectiveBets, rebalance: rebalance,
    apy: apy, apyLimit: apyLimit, tokenReturn: tokenReturn, breakEvenFall: breakEvenFall, compoundGain: compoundGain, bestCompounding: bestCompounding,
    normPdf: normPdf, normQuantile: normQuantile, varNormal: varNormal, esNormal: esNormal,
    t3Cdf: t3Cdf, t3Pdf: t3Pdf, t3Quantile: t3Quantile, varT3: varT3, esT3: esT3, fallNormal: fallNormal, fallT3: fallT3,
    kellyFraction: kellyFraction, growthRate: growthRate
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.mwCrypto = api;
})(this);
