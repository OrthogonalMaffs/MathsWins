/* MathsWins trading engine: the arithmetic of the Trading Maths course (and,
 * later, the parts of Options and Crypto Trading that share it).
 *
 * Costs (pips, spreads, a month of trading), leverage and margin under the
 * FCA's rules for retail CFDs, expectancy and the break-even win rate for any
 * reward-to-risk ratio, losing runs, position sizing (fixed amount and fixed
 * fraction, and the units that a stop sets), the Kelly fraction and the growth it maximises, the chance of an
 * account falling to a level, worked exactly, whether a record shows an edge,
 * and survivorship.
 *
 * Every function is plain arithmetic with no rounding: figures are rounded for
 * display only, by /assets/tool-numbers.js. scripts/test-trading-engine.js
 * checks each against an independent count, a closed form or a simulation.
 * Loaded in the browser as window.mwTrading, and in Node with require().
 */
(function (root) {
  'use strict';
  // "At least once" and "never" are worked by /assets/tool-numbers.js, which loads first.
  var N = typeof module === 'object' && module.exports ? require('./tool-numbers.js') : root.mwNumbers;

  // --- The FCA's rules for CFDs sold to retail clients (COBS 22.5, PS19/18,
  // from 1 August 2019) ---------------------------------------------------------------
  // Leverage between 30:1 and 2:1 by the underlying; 30:1 on major currency
  // pairs. A position is closed out when the account's funds fall to half the
  // margin needed to keep the positions open.
  var FCA_MOST_LEVERAGE = 30, FCA_LEAST_LEVERAGE = 2, FCA_CLOSE_OUT = 0.5;

  // --- Costs ---------------------------------------------------------------------------------
  // A pip is the fourth decimal place of a currency price (0.0001). Its value is
  // in the second (quote) currency of the pair: units × 0.0001. `quotePerPound`
  // turns it into pounds (for EUR/USD, the dollars a pound buys).
  var PIP = 0.0001, STANDARD_LOT = 100000;
  function pipValue(units, quotePerPound) {
    var quote = units * PIP;
    return { quote: quote, pounds: quotePerPound ? quote / quotePerPound : null };
  }
  // What a spread of `pips` costs on each trade, and over `trades` trades.
  function spreadCost(pips, units, quotePerPound, trades) {
    var each = pips * pipValue(units, quotePerPound).pounds;
    return { each: each, total: each * (trades || 1) };
  }

  // --- Leverage ------------------------------------------------------------------------------
  // A position worth `exposure` at `leverage` to 1 needs exposure ÷ leverage as
  // margin. A move of m (as a share of the price) changes the account by
  // m × exposure: m × leverage of the margin. The margin is gone after a move of
  // 1 ÷ leverage against the position, and the FCA close-out comes at half that.
  function leverage(exposure, lev) {
    if (!(lev >= 1)) return null;
    var margin = exposure / lev;
    return { margin: margin, perMove: lev, wipeOut: 1 / lev, closeOut: FCA_CLOSE_OUT / lev };
  }

  // --- Expectancy ----------------------------------------------------------------------------
  // A trade that wins `reward` for each 1 it risks, with chance `win`, and loses
  // the 1 otherwise; `cost` is what each trade costs, as a share of the amount
  // risked. The average result per 1 risked, and the win rate at which it is 0.
  function expectancy(win, reward, cost) {
    cost = cost || 0;
    return win * reward - (1 - win) - cost;
  }
  function breakEvenWin(reward, cost) { return (1 + (cost || 0)) / (1 + reward); }

  // The chance of at least one run of `k` or more losses in a row in `n` trades
  // that each lose with chance q (as the casino engine's runChance).
  function lossRun(n, k, q) {
    if (!(k >= 1 && n >= 0)) return null;
    var p = new Float64Array(k); p[0] = 1; var hit = 0;
    for (var i = 0; i < n; i++) {
      var next = new Float64Array(k);
      for (var r = 0; r < k; r++) {
        if (!p[r]) continue;
        next[0] += p[r] * (1 - q);
        if (r + 1 >= k) hit += p[r] * q; else next[r + 1] += p[r] * q;
      }
      p = next;
    }
    return hit;
  }

  // --- Position sizing -------------------------------------------------------------------------
  // After `losses` losing trades in a row: risking a fixed `amount` each time,
  // or a fixed `fraction` of what is left each time. And the gain needed to get
  // back to where it started from a fall of `drop` (a share of the account).
  function afterLosses(balance, losses, o) {
    if (o.amount != null) return Math.max(0, balance - losses * o.amount);
    return balance * Math.pow(1 - o.fraction, losses);
  }
  function recoveryGain(drop) { return drop < 1 ? 1 / (1 - drop) - 1 : Infinity; }

  // Sizing by the stop: how many units to buy or sell so that a loss at the stop
  // is the amount chosen to risk. The amount at risk is account × riskShare
  // (riskShare a fraction above 0, at most 1); the distance to the stop is
  // |entry − stop|, the same for a long (stop below) and a short (stop above);
  // and units = amount ÷ (distance × valuePerPoint), where valuePerPoint is
  // what a one-point move is worth on one unit: 1 for shares or coins priced in
  // pounds, the stake per point for a spread bet or CFD. The units are also
  // rounded down, to a whole unit and to two decimals (rounding down never
  // risks more than the amount chosen), with the loss at the stop and the
  // position's value at entry (units × valuePerPoint × entry) at each. All of
  // it assumes the trade is closed exactly at the stop: a price that jumps past
  // it loses more. Null for a stop equal to the entry, a price, account or
  // value per point that is not above 0, or a share outside 0 to 100%.
  function sizeByStop(account, riskShare, entry, stop, valuePerPoint) {
    var v = valuePerPoint == null ? 1 : valuePerPoint;
    if (!(account > 0 && entry > 0 && stop > 0 && v > 0 && riskShare > 0 && riskShare <= 1) || entry === stop) return null;
    var amount = account * riskShare, distance = Math.abs(entry - stop), perUnit = distance * v, units = amount / perUnit;
    // Rounded down at `scale` (1 or 100); the tiny allowance undoes binary error
    // (10 stored as 9.999...), and the check after it makes sure the loss at the
    // stop never comes out above the amount chosen.
    function down(scale) {
      var n = Math.floor(units * scale * (1 + 1e-12)) / scale;
      while (n > 0 && n * perUnit > amount * (1 + 1e-12)) n = Math.round((n - 1 / scale) * scale) / scale;
      return n;
    }
    function at(n) { return { units: n, loss: n * perUnit, value: n * v * entry }; }
    var w = down(1), c = down(100);
    return {
      amount: amount, distance: distance, units: units, side: stop < entry ? 'long' : 'short',
      value: units * v * entry, whole: at(w), twoPlaces: at(c)
    };
  }

  // The Kelly fraction: the share of the account to risk on each trade that
  // makes it grow fastest over many trades, win − (1 − win) ÷ reward. Below 0,
  // the trade has no edge and the answer is to risk nothing.
  function kelly(win, reward) { return win - (1 - win) / reward; }
  // The average growth of the account per trade, in logarithms, risking
  // `fraction` each time: win × ln(1 + reward × fraction) + (1 − win) × ln(1 − fraction).
  // As a growth factor per trade: exp of that.
  function growth(win, reward, fraction) {
    if (!(fraction >= 0 && fraction < 1)) return -Infinity;
    return win * Math.log(1 + reward * fraction) + (1 - win) * Math.log(1 - fraction);
  }

  // The chance that an account risking `fraction` of itself on each of `trades`
  // trades falls to `level` (a share of where it started, such as 0.5) or below
  // at some point. With a fixed fraction the account after w wins and l losses
  // is (1 + reward × fraction)^w × (1 − fraction)^l whatever the order, so the
  // chance is worked exactly over (wins, losses), stopping each path when it
  // first reaches the level.
  var MOST_TRADES = 1000;
  function fallChance(win, reward, fraction, trades, level) {
    if (!(trades >= 1 && trades <= MOST_TRADES && trades === Math.round(trades))) return null;
    if (!(fraction > 0 && fraction < 1 && level > 0 && level < 1)) return null;
    var up = Math.log(1 + reward * fraction), down = Math.log(1 - fraction), floor = Math.log(level) + 1e-12;
    var cur = new Float64Array(trades + 2), fell = 0; cur[0] = 1; // cur[w] after i trades, l = i − w
    for (var i = 0; i < trades; i++) {
      var next = new Float64Array(trades + 2);
      for (var w = 0; w <= i; w++) {
        var q = cur[w]; if (!q) continue;
        next[w + 1] += q * win;
        var l = i - w + 1;
        if (w * up + l * down <= floor) fell += q * (1 - win); else next[w] += q * (1 - win);
      }
      cur = next;
    }
    return fell;
  }

  // --- Is an edge real? (Trading Module 4) ---------------------------------------------
  // A record of trades that win `win` pounds with chance `rate`, lose `loss`
  // pounds otherwise, and cost `cost` pounds each. The average result per
  // trade, its standard deviation ((win + loss) × √(rate × (1 − rate))), the
  // standard error of the average after `trades` trades (sd ÷ √trades), how
  // many standard errors the average is from nought, and the trades needed for
  // the average to sit `z` standard errors from nought ((z × sd ÷ average)²).
  function edgeStats(rate, win, loss, cost, trades, z) {
    var mean = rate * win - (1 - rate) * loss - (cost || 0), sd = (win + loss) * Math.sqrt(rate * (1 - rate));
    var se = trades ? sd / Math.sqrt(trades) : null;
    return { mean: mean, sd: sd, se: se, errors: se ? mean / se : null, needed: mean ? Math.pow((z || 2) * sd / mean, 2) : Infinity };
  }
  // The chance that a record of `trades` trades, each winning and losing the
  // same amount with chance one half (no edge, no costs), ends ahead.
  function aheadByLuck(trades) {
    var p = 0, c = Math.pow(0.5, trades);
    for (var k = 0; k <= trades; k++) { if (2 * k > trades) p += c; c = c * (trades - k) / (k + 1); }
    return p;
  }

  // --- Survivorship (Trading Module 5) ----------------------------------------------------
  // `traders` traders, each with chance `yearly` of a profitable year, every
  // year independent: how many are expected to have `years` profitable years
  // in a row, and the chance that at least one does.
  function survivors(traders, years, yearly) {
    var each = Math.pow(yearly, years);
    return { each: each, expected: traders * each, atLeastOne: N.atLeastOnce(each, traders) };
  }

  var api = {
    FCA_MOST_LEVERAGE: FCA_MOST_LEVERAGE, FCA_LEAST_LEVERAGE: FCA_LEAST_LEVERAGE, FCA_CLOSE_OUT: FCA_CLOSE_OUT,
    PIP: PIP, STANDARD_LOT: STANDARD_LOT, pipValue: pipValue, spreadCost: spreadCost, leverage: leverage,
    expectancy: expectancy, breakEvenWin: breakEvenWin, lossRun: lossRun,
    afterLosses: afterLosses, recoveryGain: recoveryGain, sizeByStop: sizeByStop, kelly: kelly, growth: growth,
    MOST_TRADES: MOST_TRADES, fallChance: fallChance, edgeStats: edgeStats, aheadByLuck: aheadByLuck, survivors: survivors
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.mwTrading = api;
})(this);
