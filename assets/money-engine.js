/* MathsWins money engine: the arithmetic of saving, borrowing and paying off.
 *
 * Compound growth, the future value of a lump sum and regular payments, the
 * payment that clears a loan (rounded to the penny, as a lender rounds it), what
 * is still owed after some payments, how long a balance takes to clear or a
 * saving to reach a target, the payment a target needs, and a month-by-month
 * repayment, saving or debt payoff (snowball or avalanche), and Premium Bonds:
 * the chance of a prize, and the exact spread of a year's prizes from a draw's
 * prize table (bondChances, bondPrizeDistribution), and the payment on a loan
 * with a final lump sum, as a PCP has (paymentWithBalloon), and the day's rate
 * behind an effective yearly rate and the interest for some days at it
 * (dailyRate, interestForDays).
 *
 * A rate is per period (a month's rate for monthly payments): the caller turns a
 * yearly rate into a month's through monthlyRate(), saying which kind of yearly
 * rate it is. Payments come at the end of each period unless
 * `due` is set, when they come at the start (before that period's interest).
 * Nothing is rounded except payment(); figures are rounded for display by the
 * page. scripts/test-money-engine.js checks every closed form against a
 * month-by-month loop and the Everyday Maths lessons' figures. Loaded in the
 * browser as window.mwMoney, after /assets/tool-numbers.js, and in Node with
 * require().
 */
(function (root) {
  'use strict';
  var N = typeof module === 'object' && module.exports ? require('./tool-numbers.js') : root.mwNumbers;

  // How much one pound becomes after `periods` at `rate` a period.
  function factor(rate, periods) { return Math.pow(1 + rate, periods); }
  // What a payment of one a period adds up to after `periods` (end of each period).
  function annuity(rate, periods) { return rate === 0 ? periods : (factor(rate, periods) - 1) / rate; }

  // A month's rate from a yearly one, by the kind of yearly rate it is. `yearly`
  // is a fraction (0.05 for 5%).
  // - 'effective': what a whole year comes to, compounding included (an AER, a
  //   UK APR, an assumed yearly growth). Twelve months at the result compound
  //   to `yearly` exactly; it is not `yearly` divided by twelve.
  // - 'nominal': a yearly rate charged at a fraction of it each period, as a
  //   lender charges a mortgage's yearly rate monthly at a twelfth. `perYear`
  //   is how many periods it is split into (12 unless given); the result is the
  //   monthly rate that grows as `perYear` periods a year at yearly / perYear do.
  // Any other kind is refused.
  function monthlyRate(yearly, kind, perYear) {
    if (kind === 'effective') return Math.expm1(Math.log1p(yearly) / 12);
    if (kind === 'nominal') {
      var f = perYear === undefined ? 12 : perYear;
      if (!(f > 0) || Math.floor(f) !== f) throw new Error('monthlyRate: perYear must be a whole number above 0, got ' + perYear);
      return f === 12 ? yearly / 12 : Math.expm1(f * Math.log1p(yearly / f) / 12);
    }
    throw new Error('monthlyRate: kind must be \'effective\' or \'nominal\', got ' + kind);
  }

  // The monthly rate behind a UK APR. An APR is an effective yearly rate: the
  // FCA's rules for it (CONC App 1.2) compound the charges over the year, so
  // twelve months at this rate compound to the APR. It is not the APR divided
  // by twelve. `apr` is a fraction (0.229 for 22.9%).
  function monthlyFromApr(apr) { return monthlyRate(apr, 'effective'); }

  // A day's rate behind an effective yearly rate (an overdraft's EAR, an APR),
  // in a year of `daysInYear` days (365 unless given): the rate that,
  // compounded every day for a year, gives the yearly rate. It is not the
  // yearly rate divided by the days: that leaves out the interest on interest
  // an effective rate counts. Jon chose this reading for Borrowing maths
  // Module 4 (22 Dec 2026): the FCA's overdraft rules (PS19/16) fix the
  // annual rate, not how a lender turns it into a day's.
  function dailyRate(yearly, daysInYear) {
    var d = daysInYear === undefined ? 365 : daysInYear;
    if (!(d > 0) || Math.floor(d) !== d) throw new Error('dailyRate: daysInYear must be a whole number above 0, got ' + daysInYear);
    if (!(yearly > -1)) throw new Error('dailyRate: the yearly rate must be above -100%, got ' + yearly);
    return Math.expm1(Math.log1p(yearly) / d);
  }
  // The interest on a balance that stays the same for `days` days, at an
  // effective yearly rate charged by the day as dailyRate() gives it.
  function interestForDays(balance, yearly, days, daysInYear) {
    if (!(days >= 0) || Math.floor(days) !== days) throw new Error('interestForDays: days must be a whole number from 0, got ' + days);
    return balance * Math.expm1(days * Math.log1p(dailyRate(yearly, daysInYear)));
  }

  // `amount` grown for `periods` at `rate` a period.
  function growth(amount, rate, periods) { return amount * factor(rate, periods); }

  // A lump sum grown, plus `payment` each period, after `periods`.
  function futureValue(lump, payment, rate, periods, due) {
    return lump * factor(rate, periods) + payment * annuity(rate, periods) * (due ? 1 + rate : 1);
  }

  // The payment a period that reaches `target` from `lump` in `periods`.
  function requiredPayment(target, lump, rate, periods, due) {
    return (target - lump * factor(rate, periods)) / (annuity(rate, periods) * (due ? 1 + rate : 1));
  }

  // The level payment that clears `loan` in `periods`, rounded to the penny.
  function payment(loan, rate, periods) {
    var exact = rate === 0 ? loan / periods : loan * rate * factor(rate, periods) / (factor(rate, periods) - 1);
    return N.nearest(exact * 100) / 100;
  }

  // The level payment when a final lump sum, `balloon`, also falls due (a PCP's
  // guaranteed minimum future value): `periods` payments of it and the balloon
  // clear `loan` at `rate` a period. The balloon is paid `monthsAfter` periods
  // after the last level payment: 0 (the default) pays it with the last
  // payment, 1 a period later. Rounded to the penny as payment() is; with a
  // balloon of 0 it is payment()'s answer. As with payment(), a lender's
  // final payment takes up the pence the rounding left.
  function paymentWithBalloon(loan, rate, periods, balloon, monthsAfter) {
    var after = monthsAfter || 0;
    if (!(after >= 0) || Math.floor(after) !== after) throw new Error('paymentWithBalloon: monthsAfter must be a whole number from 0, got ' + monthsAfter);
    if (!balloon) return payment(loan, rate, periods);
    var exact = rate === 0 ? (loan - balloon) / periods
      : (loan - balloon / factor(rate, periods + after)) * rate * factor(rate, periods) / (factor(rate, periods) - 1);
    return N.nearest(exact * 100) / 100;
  }

  // Interest on a loan cleared by `periods` equal payments of payment(): what
  // is paid less what was borrowed (the lessons' convention; a lender's last
  // payment differs by the pence the rounding left).
  function totalInterest(loan, rate, periods) { return payment(loan, rate, periods) * periods - loan; }

  // Still owed after k payments of `pay` (negative once it is cleared).
  function balanceAfter(loan, rate, pay, k) { return loan * factor(rate, k) - pay * annuity(rate, k); }

  // Periods, as a fraction, until payments of `pay` clear `balance`; Infinity
  // if the payment never covers the interest.
  function monthsToClear(balance, rate, pay) {
    if (balance <= 0) return 0;
    if (pay <= balance * rate) return Infinity;
    return rate === 0 ? balance / pay : -Math.log(1 - rate * balance / pay) / Math.log(1 + rate);
  }

  // Whole periods until a saving of `lump` plus `pay` a period (end of each
  // period) reaches `target`; with interest, Infinity if it takes `cap` periods
  // or more (without interest the count is exact, however long).
  function monthsToTarget(lump, pay, rate, target, cap) {
    cap = cap || 1200;
    if (lump >= target) return 0;
    if (pay <= 0 && (rate <= 0 || lump <= 0)) return Infinity;
    var n = rate === 0 ? Math.ceil((target - lump) / pay)
      : Math.ceil(Math.log((target * rate + pay) / (lump * rate + pay)) / Math.log(1 + rate));
    // The closed form can land one either side when the target is met exactly.
    while (n > 1 && futureValue(lump, pay, rate, n - 1) >= target) n--;
    while (futureValue(lump, pay, rate, n) < target && (rate === 0 || n <= cap)) n++;
    return rate > 0 && n >= cap ? Infinity : n;
  }

  // A saving month by month: interest on the balance, then the payment.
  function savingSchedule(lump, pay, rate, periods) {
    var rows = [], balance = lump, paidIn = lump, interestSoFar = 0;
    for (var m = 1; m <= periods; m++) {
      var interest = balance * rate;
      balance += interest + pay;
      paidIn += pay;
      interestSoFar += interest;
      rows.push({ month: m, deposit: pay, interest: interest, totalInterest: interestSoFar, balance: balance, contributions: paidIn });
    }
    return rows;
  }

  // A loan repaid month by month: interest on the balance, then `pay` plus
  // `extra`, the last payment only what is owed. With `term`, the payment in
  // that period clears whatever is left, as a lender's last payment takes up
  // the pence that rounding the payment left. Stops when the balance is
  // cleared (under half a penny) or after `maxPeriods`.
  function repay(balance, rate, pay, opts) {
    var o = opts || {}, extra = o.extra || 0, max = o.maxPeriods || 1200, term = o.term || 0;
    var rows = [], months = 0, interestSum = 0, paid = 0, extraPaid = 0;
    while (balance > 0.005 && months < max) {
      var interest = balance * rate, due = balance + interest, p = months + 1 === term ? due : Math.min(pay + extra, due);
      balance = due - p;
      months++; interestSum += interest; paid += p; extraPaid += Math.max(0, p - pay);
      rows.push({ month: months, interest: interest, payment: p, principal: p - interest, balance: balance });
    }
    return { months: months, interest: interestSum, paid: paid, extraPaid: extraPaid, balance: balance, rows: rows,
      lastPayment: rows.length ? rows[rows.length - 1].payment : 0 };
  }

  // Whether a repay() result's last payment needs saying: null when it is
  // within £1 of the regular payment `pay`, otherwise the two figures and
  // whether the last is the larger. Over a long term the part of a penny
  // that rounding each payment leaves adds up, so the last payment, which
  // clears what is left, can be far from the others.
  function lastPaymentNote(result, pay) {
    var last = N.nearest(result.lastPayment * 100) / 100;
    if (Math.abs(last - pay) < 1) return null;
    return { last: last, pay: pay, larger: last > pay };
  }

  // Several debts paid off together. Each debt: { name, balance, rate (a
  // period's), minimum }. Each month every debt is charged interest and paid its
  // minimum; `extra`, plus the minimums of debts already cleared, goes to the
  // first debt still owed in the order: 'snowball' (smallest balance first) or
  // 'avalanche' (highest rate first). A debt's minimum joins the extra from the
  // month after it is cleared.
  function payoffSchedule(debts, extra, order, maxPeriods) {
    var max = maxPeriods || 600;
    var sorted = debts.slice().sort(order === 'snowball'
      ? function (a, b) { return a.balance - b.balance; }
      : function (a, b) { return b.rate - a.rate; });
    var live = sorted.map(function (d) { return { name: d.name, rate: d.rate, minimum: d.minimum, remaining: d.balance, paidOffMonth: 0 }; });
    var month = 0, interestSum = 0, timeline = [], details = [];
    function owed(d) { return d.remaining > 0.005; }
    while (live.some(owed) && month < max) {
      month++;
      var spare = extra, detail = { month: month, payments: [] };
      live.forEach(function (d) { if (!owed(d) && d.paidOffMonth > 0) spare += d.minimum; });
      live.forEach(function (d) {
        if (!owed(d)) return;
        var interest = d.remaining * d.rate;
        interestSum += interest;
        d.remaining += interest;
      });
      live.forEach(function (d) {
        if (!owed(d)) return;
        var p = Math.min(d.minimum, d.remaining);
        d.remaining -= p;
        detail.payments.push({ name: d.name, payment: p, remaining: d.remaining });
      });
      live.forEach(function (d) {
        if (!owed(d) || spare <= 0) return;
        var p = Math.min(spare, d.remaining);
        d.remaining -= p;
        spare -= p;
        var rec = detail.payments.filter(function (x) { return x.name === d.name; })[0];
        if (rec) rec.payment += p;
      });
      live.forEach(function (d) { if (!owed(d) && d.paidOffMonth === 0) { d.remaining = 0; d.paidOffMonth = month; } });
      detail.payments.forEach(function (x) {
        var d = live.filter(function (y) { return y.name === x.name; })[0];
        x.remaining = Math.max(0, d.remaining);
      });
      timeline.push({ month: month, balances: live.map(function (d) { return { name: d.name, remaining: Math.max(0, d.remaining) }; }) });
      details.push(detail);
    }
    return {
      months: month,
      totalInterest: interestSum,
      timeline: timeline,
      monthlyDetails: details,
      payoffOrder: live.filter(function (d) { return d.paidOffMonth > 0; })
        .sort(function (a, b) { return a.paidOffMonth - b.paidOffMonth; })
        .map(function (d) { return { name: d.name, month: d.paidOffMonth }; }),
      sortedNames: sorted.map(function (d) { return d.name; })
    };
  }

  // Premium Bonds (NS&I). Each £1 Bond is one chance in each monthly draw.
  // `odds` is NS&I's "odds of each £1 Bond winning": one chance in `odds` (the
  // draw's eligible Bonds divided by its prizes). Over `draws` draws a holding
  // of `holding` pounds has holding × draws chances. Returns the average number
  // of prizes, and the chance of none and of at least one, worked through
  // never() and atLeastOnce() in tool-numbers.js.
  function bondChances(holding, odds, draws) {
    var chances = holding * draws, p = 1 / odds;
    return { chances: chances, expected: chances / odds, none: N.never(p, chances), atLeastOne: N.atLeastOnce(p, chances) };
  }

  function gcd(a, b) { while (b) { var t = a % b; a = b; b = t; } return a; }

  // The exact spread of a year's prize money. `table` is a draw's prize table,
  // { eligible, prizes: [{ value, count }] } (premiumBonds in tax-rates.js).
  // Each of the holding × draws chances wins at most one prize, prize i with
  // chance count_i ÷ eligible, independently of the others (a draw of over a
  // hundred billion Bonds makes the dependence between Bonds negligible). The
  // number of prizes won is binomial; the prizes won are drawn from the table in
  // proportion to their counts. The total is worked on steps of the prizes'
  // greatest common divisor (£25 in NS&I's table): the chance of every total is
  // the sum over k of P(k prizes) times the k-fold convolution of one prize's
  // value. Two things are left out, and reported as `truncated`: numbers of
  // prizes beyond the point where the rest of the binomial is below `tol`, and
  // totals above the grid's top, which is doubled until what falls beyond it is
  // below `tol` too. Returns { step, probs (chance of each total, index × step),
  // expected (holding × draws × prize money ÷ eligible), mean (from the spread,
  // the check against expected), median, atLeastMean (chance of a total at or
  // above expected to the penny: a total is in pounds, and NS&I's rounded rate
  // can leave expected a fraction of a penny off a whole step), none,
  // truncated, chanceAtLeast(x), quantile(q) }.
  function bondPrizeDistribution(holding, table, draws, tol) {
    tol = tol || 1e-15;
    var n = holding * draws, prizes = table.prizes, count = 0, money = 0, step = 0, top = 0;
    prizes.forEach(function (p) { count += p.count; money += p.value * p.count; step = gcd(p.value, step); top = Math.max(top, p.value); });
    var q = count / table.eligible;
    var f = prizes.map(function (p) { return { at: p.value / step, chance: p.count / count }; });
    var cap = 4 * top / step, res;
    for (;;) {
      res = spread(n, q, f, cap, tol);
      if (res.beyond < tol) break;
      cap *= 2;
    }
    var probs = res.probs, total = 0, mean = 0;
    for (var x = 0; x < probs.length; x++) { total += probs[x]; mean += probs[x] * x * step; }
    var expected = n * money / table.eligible;
    function chanceAtLeast(v) {
      var s = 0;
      for (var y = Math.max(0, Math.ceil(v / step - 1e-9)); y < probs.length; y++) s += probs[y];
      return s;
    }
    function quantile(level) {
      var c = 0;
      for (var y = 0; y < probs.length; y++) { c += probs[y]; if (c >= level) return y * step; }
      return (probs.length - 1) * step;
    }
    return { step: step, probs: probs, expected: expected, mean: mean, median: quantile(0.5), atLeastMean: chanceAtLeast(N.nearest(expected * 100) / 100),
      none: probs[0], truncated: res.tail + res.beyond, chanceAtLeast: chanceAtLeast, quantile: quantile };
  }

  // The sum over k of binomial(n, q) at k times the k-fold convolution of f, on
  // a grid of cap + 1 steps.
  function spread(n, q, f, cap, tol) {
    var out = new Float64Array(cap + 1), g = new Float64Array(cap + 1), hi = 0, beyond = 0, missing = 0;
    var pk = Math.exp(n * Math.log1p(-q)), k = 0, reach = 0, tail = 0;
    f.forEach(function (p) { reach = Math.max(reach, p.at); });
    g[0] = 1; out[0] = pk;
    while (k < n) {
      var ratio = (n - k) / (k + 1) * q / (1 - q);
      // Past the binomial's peak the terms fall by at least `ratio` each, so the
      // rest is below pk × ratio ÷ (1 − ratio).
      if (k > n * q && ratio < 1 && pk * ratio / (1 - ratio) < tol) { tail = pk * ratio / (1 - ratio); break; }
      k++;
      pk = pk * ratio;
      var next = new Float64Array(cap + 1), lost = 0;
      for (var x = 0; x <= hi; x++) {
        var v = g[x];
        if (!v) continue;
        for (var j = 0; j < f.length; j++) {
          var y = x + f[j].at;
          if (y <= cap) next[y] += v * f[j].chance; else lost += v * f[j].chance;
        }
      }
      hi = Math.min(cap, hi + reach);
      g = next;
      // What fell beyond the top stays beyond it at every later k.
      missing += lost;
      beyond += pk * missing;
      for (var z = 0; z <= hi; z++) if (g[z]) out[z] += pk * g[z];
    }
    return { probs: out, tail: tail, beyond: beyond };
  }

  var api = {
    monthlyRate: monthlyRate, monthlyFromApr: monthlyFromApr, dailyRate: dailyRate, interestForDays: interestForDays, growth: growth, futureValue: futureValue, requiredPayment: requiredPayment, payment: payment, paymentWithBalloon: paymentWithBalloon,
    totalInterest: totalInterest, balanceAfter: balanceAfter, monthsToClear: monthsToClear,
    monthsToTarget: monthsToTarget, savingSchedule: savingSchedule,
    repay: repay, lastPaymentNote: lastPaymentNote, payoffSchedule: payoffSchedule,
    bondChances: bondChances, bondPrizeDistribution: bondPrizeDistribution
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.mwMoney = api;
})(typeof window !== 'undefined' ? window : this);
