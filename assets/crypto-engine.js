/* MathsWins crypto engine: the arithmetic of the Crypto Trading Maths course.
 *
 * On-chain costs (a fixed fee against the size of a trade), stablecoin pegs
 * and collateralised loans, returns (simple and log), volatility over time,
 * the chance of a move of k standard deviations under a normal curve,
 * volatility drag, leverage and liquidation prices, the chance a price
 * touches a level within some days in a random-walk model, funding, the
 * constant-product pool and impermanent loss, funding over time and the
 * cash-and-carry, and token supply, unlocks and false signals.
 *
 * Every function is plain arithmetic with no rounding: figures are rounded for
 * display only, by /assets/tool-numbers.js. scripts/test-crypto-engine.js
 * checks each against an independent sum, a series, numerical integration or
 * a simulation. Loaded in the browser as window.mwCrypto, and in Node with
 * require().
 */
(function (root) {
  'use strict';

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
  function falseSignals(tests, alpha) { return { expected: tests * alpha, atLeastOne: 1 - Math.pow(1 - alpha, tests) }; }

  var api = {
    feeShare: feeShare, breakEvenRise: breakEvenRise, pegBand: pegBand, loan: loan,
    simpleReturn: simpleReturn, logReturn: logReturn, scaleVol: scaleVol, sd: sd,
    phi: phi, beyond: beyond, daysBeyond: daysBeyond, pairFactor: pairFactor, pairsFactor: pairsFactor,
    liquidationPrice: liquidationPrice, touchChance: touchChance, longGap: longGap, shortGap: shortGap, funding: funding,
    poolBuyCost: poolBuyCost, poolValue: poolValue, impermanentLoss: impermanentLoss, feeIncome: feeIncome,
    fundingShare: fundingShare, carry: carry,
    marketCap: marketCap, priceAtSameValue: priceAtSameValue, circulatingAt: circulatingAt, bitcoinTotal: bitcoinTotal, falseSignals: falseSignals
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.mwCrypto = api;
})(this);
