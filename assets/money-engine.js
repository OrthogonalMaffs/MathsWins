/* MathsWins money engine: the arithmetic of saving, borrowing and paying off.
 *
 * Compound growth, the future value of a lump sum and regular payments, the
 * payment that clears a loan (rounded to the penny, as a lender rounds it), what
 * is still owed after some payments, how long a balance takes to clear or a
 * saving to reach a target, the payment a target needs, and a month-by-month
 * repayment, saving or debt payoff (snowball or avalanche).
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

  var api = {
    monthlyRate: monthlyRate, monthlyFromApr: monthlyFromApr, growth: growth, futureValue: futureValue, requiredPayment: requiredPayment, payment: payment,
    totalInterest: totalInterest, balanceAfter: balanceAfter, monthsToClear: monthsToClear,
    monthsToTarget: monthsToTarget, savingSchedule: savingSchedule,
    repay: repay, lastPaymentNote: lastPaymentNote, payoffSchedule: payoffSchedule
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.mwMoney = api;
})(typeof window !== 'undefined' ? window : this);
