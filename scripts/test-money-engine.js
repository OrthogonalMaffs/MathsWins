#!/usr/bin/env node
/*
 * /assets/money-engine.js against independent figures:
 * - the Everyday Maths lessons' worked figures (Mortgage maths Modules 1-2,
 *   Compound interest Modules 1-2, Pension maths Module 2);
 * - every closed form against a month-by-month loop written here, at a spread
 *   of amounts, rates and terms;
 * - payoffSchedule against a hand-worked two-debt case and a separate loop.
 */
'use strict';
var M = require('../assets/money-engine.js');

var failures = [];
function check(ok, msg) { if (!ok) failures.push(msg); }
function near(a, b, tol, msg) { check(Math.abs(a - b) <= tol, msg + ': got ' + a + ', want ' + b); }
function money(x) { return (Math.round(x * 100) / 100).toFixed(2); }

// 1. The lessons' figures.
var r5 = 0.05 / 12;
check(money(M.payment(200000, r5, 300)) === '1169.18', 'Mortgage maths Module 1: £200,000 at 5% over 25 years is £1,169.18 a month, got ' + M.payment(200000, r5, 300));
check(money(M.totalInterest(200000, r5, 300)) === '150754.00', 'Mortgage maths Module 2: total interest £150,754.00, got ' + M.totalInterest(200000, r5, 300));
check(money(M.growth(1000, 0.05, 10)) === '1628.89', 'Compound interest Module 1: £1,000 at 5% for 10 years is £1,628.89, got ' + M.growth(1000, 0.05, 10));
check(M.monthsToClear(3000, 0.016, 100).toFixed(1) === '41.2', 'Compound interest Module 2: £3,000 at 1.6% a month paid £100 clears in 41.2 months, got ' + M.monthsToClear(3000, 0.016, 100));
check(Math.floor(M.futureValue(0, 2400, 0.05, 40)) === 289919, 'Pension maths Module 2: £2,400 a year at 5% for 40 years is £289,919, got ' + M.futureValue(0, 2400, 0.05, 40));
// A lender's last payment takes up the pence the rounding left: 300 payments,
// the last within a few pence of the rest, and interest within pence of the lesson's.
var std = M.repay(200000, r5, M.payment(200000, r5, 300), { term: 300 });
check(std.months === 300, 'the standard mortgage clears in 300 months, got ' + std.months);
near(std.rows[299].payment, 1169.18, 0.10, 'the last payment is the others give or take pence');
near(std.interest, 150754, 0.10, 'month-by-month interest is the lesson\'s give or take pence');

// A UK APR is an effective yearly rate (FCA Handbook, CONC App 1.2): twelve
// months at monthlyFromApr() compound back to it, worked here by a loop; it is
// not the APR over twelve; and it matches Compound interest Module 3's 21.9%.
[0, 0.001, 0.069, 0.219, 0.229, 0.299, 0.4365, 1, 5].forEach(function (apr) {
  var m = M.monthlyFromApr(apr), b = 1;
  for (var k = 0; k < 12; k++) b *= 1 + m;
  near(b - 1, apr, 1e-12 * (1 + apr), 'monthlyFromApr(' + apr + ') compounded twelve times');
  if (apr > 0) check(m < apr / 12, 'monthlyFromApr(' + apr + ') is below the APR over twelve, got ' + m);
});
check(M.monthlyFromApr(0) === 0, 'monthlyFromApr(0) is 0');
check((M.monthlyFromApr(0.219) * 100).toFixed(3) === '1.664', 'Compound interest Module 3: 21.9% a year as an effective rate is 1.664% a month, got ' + M.monthlyFromApr(0.219));
check(money(5000 * M.monthlyFromApr(0.229)) === '86.66', 'debt snowball: £5,000 at 22.9% APR is £86.66 in the first month, got ' + 5000 * M.monthlyFromApr(0.229));

// monthlyRate(yearly, kind): every tool turns a yearly rate into a month's
// through it (Q57). Effective: twelve months compound to the yearly rate, by a
// loop. Nominal: a twelfth, exactly; split into another number of periods a
// year, a loop over a year of those periods gives what twelve months at the
// result give. Any other kind is refused. monthlyFromApr is the effective case.
[0, 0.01, 0.04, 0.05, 0.07, 0.25, 1].forEach(function (y) {
  var m = M.monthlyRate(y, 'effective'), b = 1;
  for (var k = 0; k < 12; k++) b *= 1 + m;
  near(b - 1, y, 1e-12, 'monthlyRate(' + y + ', \'effective\') compounded twelve times');
  check(M.monthlyFromApr(y) === m, 'monthlyFromApr(' + y + ') is monthlyRate(' + y + ', \'effective\')');
  check(M.monthlyRate(y, 'nominal') === y / 12 && M.monthlyRate(y, 'nominal', 12) === y / 12, 'monthlyRate(' + y + ', \'nominal\') is ' + y + ' / 12');
  [1, 4, 365].forEach(function (f) {
    var mf = M.monthlyRate(y, 'nominal', f), yearByPeriods = 1, yearByMonths = 1;
    for (var j = 0; j < f; j++) yearByPeriods *= 1 + y / f;
    for (var k2 = 0; k2 < 12; k2++) yearByMonths *= 1 + mf;
    near(yearByMonths, yearByPeriods, 1e-12, 'monthlyRate(' + y + ', \'nominal\', ' + f + ') grows as ' + f + ' periods a year at ' + y + ' / ' + f);
  });
});
near(Math.pow(1 + M.monthlyRate(0.05, 'effective'), 12) - 1, 0.05, 1e-12, 'effective 5% compounds twelve times to 5%');
check(M.monthlyRate(0.05, 'nominal') === 0.05 / 12, 'nominal 5% is 0.05 / 12');
['', 'apr', 'Effective', undefined].forEach(function (kind) {
  var threw = false;
  try { M.monthlyRate(0.05, kind); } catch (e) { threw = true; }
  check(threw, 'monthlyRate refuses the kind ' + JSON.stringify(kind));
});
[0, 2.5, -4].forEach(function (f) {
  var threw = false;
  try { M.monthlyRate(0.05, 'nominal', f); } catch (e) { threw = true; }
  check(threw, 'monthlyRate refuses ' + f + ' periods a year');
});

// 2. Every closed form against a month-by-month loop.
function loopSave(lump, pay, rate, n, due) {
  var b = lump;
  for (var k = 0; k < n; k++) { if (due) b += pay; b *= 1 + rate; if (!due) b += pay; }
  return b;
}
function loopOwed(loan, rate, pay, k) { var b = loan; for (var i = 0; i < k; i++) b = b * (1 + rate) - pay; return b; }
function loopClear(balance, rate, pay) { var b = balance, k = 0; while (b > 1e-9 && k < 100000) { b = b * (1 + rate) - pay; k++; } return k; }
[1000, 25000, 300000].forEach(function (amount) {
  [0, 0.005, 0.02 / 12, 0.05 / 12, 0.25 / 12].forEach(function (rate) {
    [1, 12, 300, 480].forEach(function (n) {
      [0, 50, 500].forEach(function (pay) {
        var tag = ' at ' + amount + ', rate ' + rate + ', ' + n + ' periods, payment ' + pay;
        near(M.growth(amount, rate, n), loopSave(amount, 0, rate, n), 1e-9 * amount * Math.pow(1 + rate, n), 'growth' + tag);
        [false, true].forEach(function (due) {
          var fv = loopSave(amount, pay, rate, n, due);
          near(M.futureValue(amount, pay, rate, n, due), fv, 1e-9 * fv, 'futureValue' + (due ? ' (due)' : '') + tag);
          if (pay > 0) {
            var target = fv + 1000, need = M.requiredPayment(target, amount, rate, n, due);
            near(loopSave(amount, need, rate, n, due), target, 1e-7 * target, 'requiredPayment' + (due ? ' (due)' : '') + tag);
          }
        });
        if (pay > 0) {
          var mt = M.monthsToTarget(amount, pay, rate, amount * 3);
          if (mt !== Infinity) {
            check(loopSave(amount, pay, rate, mt) >= amount * 3 && (mt === 0 || loopSave(amount, pay, rate, mt - 1) < amount * 3), 'monthsToTarget' + tag + ': ' + mt);
          } else check(loopSave(amount, pay, rate, 1199) < amount * 3, 'monthsToTarget' + tag + ' says never within 1,200');
        }
      });
    });
    [1, 12, 300].forEach(function (n) {
      var pay = M.payment(amount, rate, n), tag = ' at ' + amount + ', rate ' + rate + ', ' + n + ' periods';
      var exact = rate === 0 ? amount / n : amount * rate / (1 - Math.pow(1 + rate, -n));
      near(pay, exact, 0.005 + 1e-9, 'payment is the level payment to the penny' + tag);
      check(Math.abs(pay * 100 - Math.round(pay * 100)) < 1e-6, 'payment is whole pence' + tag);
      [1, Math.ceil(n / 2), n].forEach(function (k) {
        near(M.balanceAfter(amount, rate, pay, k), loopOwed(amount, rate, pay, k), 1e-8 * amount, 'balanceAfter ' + k + tag);
      });
      // Rounding moves the payment by under half a penny; that much a period,
      // with interest on it, is all repay's interest may differ by. A small
      // loan at a high rate whose payment rounded up clears a little early.
      var rp = M.repay(amount, rate, pay, { term: n }), slack = Math.abs(pay - exact) * (rate === 0 ? n : (Math.pow(1 + rate, n) - 1) / rate);
      check(rp.months === n || (pay > exact && rp.months < n && slack > pay), 'repay clears in its term' + tag + ': ' + rp.months);
      near(rp.paid - rp.interest, amount, 1e-6 * amount, 'repay: paid less interest is the loan' + tag);
      near(rp.interest, M.totalInterest(amount, rate, n), slack + Math.abs(pay - exact) * n + 1e-6, 'repay interest against equal payments' + tag);
      var mc = M.monthsToClear(amount, rate, pay * 1.5);
      check(Math.ceil(mc - 1e-9) === loopClear(amount, rate, pay * 1.5), 'monthsToClear' + tag + ': ' + mc + ' against ' + loopClear(amount, rate, pay * 1.5));
    });
  });
});
check(M.monthsToClear(3000, 0.016, 48) === Infinity, 'a payment that only covers the interest never clears');
var od = M.repay(200000, r5, M.payment(200000, r5, 300), { extra: 200, term: 300 });
var odLoop = (function () { var b = 200000, k = 0, i = 0; while (b > 0.005) { var x = b * r5; i += x; b = b + x - Math.min(1169.18 + 200, b + x); k++; } return { k: k, i: i }; })();
check(od.months === odLoop.k, 'repay with £200 a month extra: months ' + od.months + ' against ' + odLoop.k);
near(od.interest, odLoop.i, 1e-6, 'repay with £200 a month extra: interest');

// The last payment (Q52): a lender's last payment clears what the penny
// rounding left. Worked again by a separate loop: owed after n − 1 payments,
// plus a month's interest.
function lastByLoop(loan, rate, n) { var pay = M.payment(loan, rate, n); return money(loopOwed(loan, rate, pay, n - 1) * (1 + rate)); }
[
  [200000, 0.05, 25, null, '1169.23'],
  [300000, 0.25, 40, { last: 10513.38, pay: 6250.31, larger: true }, '10513.38'],
  [200000, 0.25, 40, { last: 649.00, pay: 4166.88, larger: false }, '649.00']
].forEach(function (c) {
  var rate = c[1] / 12, n = c[2] * 12, pay = M.payment(c[0], rate, n), res = M.repay(c[0], rate, pay, { term: n });
  var tag = ' (£' + c[0] + ', ' + c[1] * 100 + '%, ' + c[2] + ' years)';
  check(money(res.lastPayment) === c[4], 'repay lastPayment' + tag + ': got ' + money(res.lastPayment) + ', want ' + c[4]);
  check(lastByLoop(c[0], rate, n) === c[4], 'the loop\'s last payment' + tag + ': got ' + lastByLoop(c[0], rate, n));
  var note = M.lastPaymentNote(res, pay);
  check(JSON.stringify(note) === JSON.stringify(c[3]), 'lastPaymentNote' + tag + ': got ' + JSON.stringify(note) + ', want ' + JSON.stringify(c[3]));
});
check(M.lastPaymentNote({ lastPayment: 100.99 }, 100) === null && M.lastPaymentNote({ lastPayment: 101 }, 100) !== null && M.lastPaymentNote({ lastPayment: 99 }, 100) !== null, 'lastPaymentNote: under £1 off is null, £1 off either way is a note');
var sched = M.savingSchedule(500, 100, 0.004, 24);
near(sched[23].balance, M.futureValue(500, 100, 0.004, 24), 1e-9, 'savingSchedule ends at the future value');
near(sched[23].totalInterest, sched[23].balance - 500 - 2400, 1e-9, 'savingSchedule interest is the balance less what was paid in');

// 3. payoffSchedule. Hand-worked: A £1,000 at 2% a month, minimum £50; B £500 at
// 1% a month, minimum £25; £100 extra.
// Snowball (smallest first, B): month 1, A 1,000 + 20 - 50 = 970; B 500 + 5 - 25 - 100 = 380.
// Avalanche (highest rate first, A): A 1,000 + 20 - 50 - 100 = 870; B 500 + 5 - 25 = 480.
var two = [{ name: 'A', balance: 1000, rate: 0.02, minimum: 50 }, { name: 'B', balance: 500, rate: 0.01, minimum: 25 }];
var sb = M.payoffSchedule(two, 100, 'snowball'), av = M.payoffSchedule(two, 100, 'avalanche');
function at(res, m, name) { return res.timeline[m - 1].balances.filter(function (b) { return b.name === name; })[0].remaining; }
near(at(sb, 1, 'A'), 970, 1e-9, 'snowball month 1, A');
near(at(sb, 1, 'B'), 380, 1e-9, 'snowball month 1, B');
near(at(av, 1, 'A'), 870, 1e-9, 'avalanche month 1, A');
near(at(av, 1, 'B'), 480, 1e-9, 'avalanche month 1, B');
check(sb.sortedNames.join() === 'B,A' && av.sortedNames.join() === 'A,B', 'the order: snowball B then A, avalanche A then B');
check(sb.payoffOrder[0].name === 'B' && av.payoffOrder[0].name === 'A', 'the debt cleared first follows the order');
check(av.totalInterest < sb.totalInterest, 'avalanche pays less interest than snowball here');
// The same rules in a separate loop: interest, minimums, then the extra plus
// cleared debts' minimums (from the month after) to the first debt still owed.
function loopPayoff(debts, extra, first) {
  var ds = debts.map(function (d) { return { name: d.name, b: d.balance, r: d.rate, min: d.minimum, done: 0 }; });
  ds.sort(first);
  var m = 0, interest = 0;
  while (ds.some(function (d) { return d.b > 0.005; }) && m < 600) {
    m++;
    var spare = extra;
    ds.forEach(function (d) { if (d.done) spare += d.min; });
    ds.forEach(function (d) { if (d.b > 0.005) { interest += d.b * d.r; d.b *= 1 + d.r; } });
    ds.forEach(function (d) { if (d.b > 0.005) d.b -= Math.min(d.min, d.b); });
    ds.forEach(function (d) { if (d.b > 0.005 && spare > 0) { var p = Math.min(spare, d.b); d.b -= p; spare -= p; } });
    ds.forEach(function (d) { if (d.b <= 0.005 && !d.done) { d.b = 0; d.done = m; } });
  }
  return { months: m, interest: interest };
}
[[two, 100], [two, 0], [[{ name: 'C', balance: 3000, rate: 0.199 / 12, minimum: 90 }, { name: 'L', balance: 8000, rate: 0.075 / 12, minimum: 200 }, { name: 'S', balance: 1000, rate: 0.299 / 12, minimum: 25 }], 250]].forEach(function (c) {
  var byRate = function (a, b) { return b.r - a.r; };
  var ls = loopPayoff(c[0], c[1], function (a, b) { return a.b - b.b; }), la = loopPayoff(c[0], c[1], byRate);
  var es = M.payoffSchedule(c[0], c[1], 'snowball'), ea = M.payoffSchedule(c[0], c[1], 'avalanche');
  check(es.months === ls.months && Math.abs(es.totalInterest - ls.interest) < 1e-6, 'snowball against the loop: ' + es.months + '/' + ls.months + ' months, ' + es.totalInterest + '/' + ls.interest);
  check(ea.months === la.months && Math.abs(ea.totalInterest - la.interest) < 1e-6, 'avalanche against the loop: ' + ea.months + '/' + la.months + ' months, ' + ea.totalInterest + '/' + la.interest);
});

if (failures.length) { console.error('Money engine:\n  ' + failures.slice(0, 30).join('\n  ') + (failures.length > 30 ? '\n  … and ' + (failures.length - 30) + ' more' : '')); process.exit(1); }
console.log('money engine: the lessons\' mortgage, compound interest, credit card and pension figures; every closed form against a month-by-month loop; the last payment and when it needs saying; snowball and avalanche against a hand-worked case and a separate loop');
