#!/usr/bin/env node
/*
 * /assets/money-engine.js against independent figures:
 * - the Everyday Maths lessons' worked figures (Mortgage maths Modules 1-2,
 *   Compound interest Modules 1-2, Pension maths Module 2);
 * - every closed form against a month-by-month loop written here, at a spread
 *   of amounts, rates and terms;
 * - payoffSchedule against a hand-worked two-debt case and a separate loop.
 * - Premium Bonds (the draw in /assets/tax-rates.js): the spread's mean against
 *   holding × rate, a seeded simulation of 100,000 years, every outcome of a
 *   small invented table, and the Premium Bonds modules' engine figures.
 * - paymentWithBalloon against a search by month-by-month loop, and the Car
 *   finance modules' payments.
 */
'use strict';
var M = require('../assets/money-engine.js');
var fs = require('fs');
var path = require('path');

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

// 4. Premium Bonds (Q61), on the draw in /assets/tax-rates.js.
var TAX = require('./tax-figures.js').loadTax(), PB = TAX.premiumBonds;
// The table's own yearly rate: a year of prize money over the eligible Bonds.
var tableRate = PB.prizeTotal * 12 / PB.eligible;
var bondCache = {};
function bondSpread(h) { return bondCache[h] || (bondCache[h] = M.bondPrizeDistribution(h, PB, 12)); }
// 4a. The spread's mean is the holding times the table's rate, at every holding.
[25, 100, 1000, 5000, 10000, 25000, 50000].forEach(function (h) {
  var d = bondSpread(h), want = h * tableRate;
  check(Math.abs(d.mean - want) <= 1e-9 * want, 'Premium Bonds £' + h + ': the spread\'s mean ' + d.mean + ' is the holding × the rate, ' + want);
  check(Math.abs(d.expected - want) <= 1e-12 * want, 'Premium Bonds £' + h + ': expected is holding × rate');
  check(d.truncated < 1e-12, 'Premium Bonds £' + h + ': truncated ' + d.truncated + ' is below 1e-12');
  var total = 0; for (var x = 0; x < d.probs.length; x++) total += d.probs[x];
  check(Math.abs(total - 1) < 1e-12, 'Premium Bonds £' + h + ': the chances add up to 1, got ' + total);
  check(Math.abs(d.none - M.bondChances(h, PB.eligible / PB.prizeCount, 12).none) < 1e-12, 'Premium Bonds £' + h + ': the spread\'s chance of nothing is bondChances\' at the table\'s own odds');
});
// bondChances against a direct product, and the spec's figures (PC, 20 Dec 2026).
[[1, 21000, 1], [3, 7, 4], [25, 21000, 12]].forEach(function (c) {
  var n = c[0] * c[2], none = 1;
  for (var i = 0; i < n; i++) none *= 1 - 1 / c[1];
  var r = M.bondChances(c[0], c[1], c[2]);
  near(r.none, none, 1e-13, 'bondChances(' + c.join(', ') + ').none against a product');
  near(r.atLeastOne, 1 - none, 1e-13, 'bondChances(' + c.join(', ') + ').atLeastOne against a product');
});
check(M.bondChances(1000, PB.odds, 12).expected.toFixed(3) === '0.571', 'spec: £1,000 averages 0.571 prizes a year');
check((M.bondChances(1000, PB.odds, 12).none * 100).toFixed(2) === '56.47', 'spec: no prize in a year on £1,000 is 56.47%');
check((M.bondChances(10000, PB.odds, 12).none * 100).toFixed(2) === '0.33', 'spec: no prize in a year on £10,000 is 0.33%');
check(M.bondChances(50000, PB.odds, 12).expected.toFixed(1) === '28.6', 'spec: £50,000 averages 28.6 prizes a year');
// 4b. A seeded simulation of 100,000 years, separate from the engine: each
// chance in turn wins with chance prizeCount ÷ eligible (the gaps between wins
// are geometric, so they are drawn directly), and a win is a prize picked in
// proportion to the counts.
function seeded(seed) {
  return function () {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function simulateYears(h, years, seed) {
  var rnd = seeded(seed), q = PB.prizeCount / PB.eligible, lq = Math.log1p(-q), n = h * 12, out = new Float64Array(years);
  for (var y = 0; y < years; y++) {
    var pos = 0, sum = 0;
    for (;;) {
      pos += Math.floor(Math.log(1 - rnd()) / lq) + 1;
      if (pos > n) break;
      var pick = rnd() * PB.prizeCount, j = 0;
      while (pick >= PB.prizes[j].count) { pick -= PB.prizes[j].count; j++; }
      sum += PB.prizes[j].value;
    }
    out[y] = sum;
  }
  return out;
}
[[1000, 61], [50000, 62]].forEach(function (c) {
  var h = c[0], d = bondSpread(h), years = 100000, sim = simulateYears(h, years, c[1]);
  var sorted = Array.prototype.slice.call(sim).sort(function (a, b) { return a - b; });
  var none = 0, atLeast = 0, below = 0, sumSmall = 0, average = Math.round(d.expected * 100) / 100;
  sim.forEach(function (v) { if (v === 0) none++; if (v >= average) atLeast++; if (v < d.median) below++; sumSmall += Math.min(v, 5000); });
  function se(p) { return 4 * Math.sqrt(p * (1 - p) / years) + 1e-9; }
  near(none / years, d.none, se(d.none), 'Premium Bonds £' + h + ' simulated: no prize');
  near(atLeast / years, d.atLeastMean, se(d.atLeastMean), 'Premium Bonds £' + h + ' simulated: at least the average');
  // The median: the simulated share below the engine's median is under a half,
  // and the share at or below it is over a half, within the simulation's error.
  var cdfBelow = 1 - d.chanceAtLeast(d.median);
  near(below / years, cdfBelow, se(cdfBelow), 'Premium Bonds £' + h + ' simulated: below the median');
  check(sorted[years / 2] >= d.quantile(0.49) && sorted[years / 2] <= d.quantile(0.51), 'Premium Bonds £' + h + ' simulated median £' + sorted[years / 2] + ' near the engine\'s £' + d.median);
  // The mean of the total capped at £5,000 (the rare large prizes make the
  // plain mean too noisy to test at 100,000 years).
  var cappedMean = 0, cappedSq = 0;
  for (var x = 0; x < d.probs.length; x++) { var v = Math.min(x * d.step, 5000); cappedMean += d.probs[x] * v; cappedSq += d.probs[x] * v * v; }
  near(sumSmall / years, cappedMean, 4 * Math.sqrt((cappedSq - cappedMean * cappedMean) / years), 'Premium Bonds £' + h + ' simulated: mean capped at £5,000');
});
// 4c. Every outcome counted, on a small invented table: 20 Bonds, prizes of 50
// (one) and 25 (two); a holding of 3 over 2 draws is 6 chances, each winning
// 50, 25 or nothing: all 3^6 sequences.
(function () {
  var small = { eligible: 20, prizes: [{ value: 50, count: 1 }, { value: 25, count: 2 }] };
  var outcomes = [[50, 1 / 20], [25, 2 / 20], [0, 17 / 20]], exact = {};
  (function walk(i, total, p) {
    if (i === 6) { exact[total] = (exact[total] || 0) + p; return; }
    outcomes.forEach(function (o) { walk(i + 1, total + o[0], p * o[1]); });
  })(0, 0, 1);
  var d = M.bondPrizeDistribution(3, small, 2), seen = 0;
  Object.keys(exact).forEach(function (t) {
    seen += exact[t];
    near(d.probs[t / 25] || 0, exact[t], 1e-15, 'small table: chance of a total of ' + t);
  });
  for (var x = 0; x < d.probs.length; x++) if (d.probs[x] && !(String(x * 25) in exact)) check(false, 'small table: a total of ' + x * 25 + ' cannot happen');
  near(d.mean, 6 * (50 + 2 * 25) / 20, 1e-12, 'small table: mean');
})();

// 4d. The Premium Bonds modules: each names the table's draw, read from it; every figure
// typed from the engine or worked with a stated band (engineChecks) is what
// the engine and T.savingsTax give; and the comparisons the modules make in
// words still hold at the table's figures.
(function () {
  var dir = path.join(__dirname, 'data', 'everyday', 'premium-bonds'), B = require('./build-lessons.js'), TF = require('./tax-figures.js');
  var V = {};
  fs.readdirSync(dir).filter(function (f) { return /^\d\d\.js$/.test(f); }).forEach(function (f) {
    var lesson = require(path.join(dir, f)), where = 'premium-bonds/' + f;
    check(lesson.taxText && lesson.taxText.draw === 'premiumBonds.draw' && JSON.stringify(lesson).indexOf('{{draw}} draw') !== -1, where + ' names the draw its figures come from, from the table (taxText draw: premiumBonds.draw, written {{draw}})');
    var v = B.compute(TF.withTax(lesson, TAX)).values;
    V[lesson.module] = v;
    (lesson.engineChecks || []).forEach(function (c) {
      if (c.figure === 'savingsTax') {
        near(v[c.name], TAX.savingsTax(v[c.interest], v[c.otherIncome]).tax, 1e-9, where + ': ' + c.name + ' is T.savingsTax(' + c.interest + ', ' + c.otherIncome + ')');
        return;
      }
      var d = bondSpread(c.holding);
      var got = c.figure === 'median' ? d.median : c.figure === 'atLeastMean' ? d.atLeastMean : NaN;
      check(got.toFixed(c.places) === v[c.name].toFixed(c.places), where + ': ' + c.name + ' is the engine\'s ' + c.figure + ' for £' + c.holding + ', ' + got.toFixed(c.places) + ', not ' + v[c.name]);
    });
  });
  var m3 = V[3], m4 = V[4];
  check(m3.medSmall === 0 && M.bondChances(1000, PB.odds, 12).none > 0.5, 'Module 3 says more than half of years on £1,000 bring no prize');
  check(m3.upSmall < 0.5 && m3.upTen < 0.5 && m3.upMax < 0.5, 'Module 3 says most years fall short of the mean on every holding');
  check(m4.afterHigh < m4.medMax && m4.medMax < m4.meanMax, 'Module 4 says the higher-rate saver\'s interest is below both Bond figures');
  check(m4.medMax < m4.afterBasic && m4.afterBasic < m4.meanMax, 'Module 4 says the basic-rate saver\'s interest is between the median and the mean');
  check(m4.intTen <= m4.psaHigher && m4.intTen > m4.meanTen && m4.intTen > m4.medTen, 'Module 4\'s trap: £10,000 of interest is inside the higher-rate allowance and above both Bond figures');
  check(m4.salaryHigh - TAX.incomeTax.personalAllowance > TAX.incomeTax.basicBand && m4.salaryHigh + m4.intMax < TAX.incomeTax.taperFrom, 'Module 4: the higher-rate salary is in the higher-rate band, with a full allowance');
})();

// 4e. The ISAs and savings tax modules (Q81): every tax figure worked with a
// stated band (engineChecks) is T.savingsTax's; each saver is in the band the
// text says; and Module 4's years, run a second way (the ISA by the engine's
// growth(), the taxed account with each year's tax from T.savingsTax, both to
// the penny each year), give every year's figures. A scratch ISA allowance
// changes the modules' figures (they take it by path, never typed).
(function () {
  var dir = path.join(__dirname, 'data', 'everyday', 'isas'), B = require('./build-lessons.js'), TF = require('./tax-figures.js');
  var V = {}, L = {};
  fs.readdirSync(dir).filter(function (f) { return /^\d\d\.js$/.test(f); }).forEach(function (f) {
    var lesson = require(path.join(dir, f)), where = 'isas/' + f;
    var v = B.compute(TF.withTax(lesson, TAX)).values;
    V[lesson.module] = v; L[lesson.module] = lesson;
    (lesson.engineChecks || []).forEach(function (c) {
      check(c.figure === 'savingsTax', where + ': ' + c.name + ' names a known check');
      near(v[c.name], TAX.savingsTax(v[c.interest], v[c.otherIncome]).tax, 1e-9, where + ': ' + c.name + ' is T.savingsTax(' + c.interest + ', ' + c.otherIncome + ')');
    });
  });
  var m1 = V[1], m2 = V[2], m4 = V[4];
  check(TAX.savingsTax(m1.interest, m1.salaryA).band === 'basic' && TAX.savingsTax(m1.interest, m1.salaryB).band === 'higher' &&
    TAX.savingsTax(m1.interest, m1.salaryC).band === 'additional' && TAX.savingsTax(m1.intD, m1.salaryD).band === 'basic', 'Module 1: the four savers are in the bands the text says');
  check(m1.salaryB + m1.interest < TAX.incomeTax.taperFrom && m1.usedD > 0 && m1.startD > 0 && m1.overD > 0, 'Module 1: the higher-rate saver keeps a full allowance; the fourth saver uses part of the starting rate and pays some tax');
  check(m1.salaryA - TAX.incomeTax.personalAllowance > TAX.savingsStartingRate.limit, 'Module 1 says none of the starting rate is left on the basic-rate salary');
  check(m2.intIsa <= m2.psaBasic && m2.intIsa > m2.psaHigher, 'Module 2: a year\'s allowance earns interest inside the basic-rate allowance and above the higher-rate one');
  check(TAX.savingsTax(m2.intIsa, m2.salaryB).band === 'higher', 'Module 2: the saver on the stated salary is a higher-rate taxpayer');
  var years = m4.years, isa = m4.deposit, taxed = m4.deposit, taxSum = 0, r2 = function (x) { return Math.round(x * 100) / 100; };
  for (var k = 1; k <= years; k++) {
    isa = r2(M.growth(isa, m4.rate, 1));
    var interest = r2(taxed * m4.rate), st = TAX.savingsTax(interest, m4.salary);
    check(st.band === 'higher' && m4.salary + interest < TAX.incomeTax.taperFrom, 'Module 4, year ' + k + ': the saver stays a higher-rate taxpayer with a full allowance');
    var tax = r2(st.tax);
    taxed = r2(taxed + interest - tax); taxSum = r2(taxSum + tax);
    near(m4['i' + k], isa, 1e-9, 'Module 4, year ' + k + ': the ISA balance is the engine\'s growth()');
    near(m4['x' + k], tax, 1e-9, 'Module 4, year ' + k + ': the tax is T.savingsTax\'s');
    near(m4['t' + k], taxed, 1e-9, 'Module 4, year ' + k + ': the taxed account balance');
  }
  near(m4.taxSum, taxSum, 1e-9, 'Module 4: the tax paid in all');
  near(m4.diff, isa - taxed, 1e-9, 'Module 4: the gap after ' + years + ' years');
  check(m4.extra > 0, 'Module 4 says the gap is bigger than the tax paid');
  // A scratch ISA allowance moves Modules 2 to 4's figures.
  var scratch = JSON.parse(JSON.stringify({ isa: TAX.isa, incomeTax: TAX.incomeTax, personalSavingsAllowance: TAX.personalSavingsAllowance, lifetimeIsa: TAX.lifetimeIsa }));
  var T2 = Object.assign({}, TAX, { isa: { allowance: scratch.isa.allowance + 1000 } });
  check(B.compute(TF.withTax(L[2], T2)).values.intIsa !== m2.intIsa && B.compute(TF.withTax(L[4], T2)).values.diff !== m4.diff, 'a scratch isa.allowance changes Modules 2 and 4');
})();

// 5. paymentWithBalloon (Q73): the level payment that, with a final lump sum
// paid with the last payment or some months after it, clears the loan. A
// separate search finds, by a month-by-month loop alone, the payment that leaves
// exactly the balloon owed when it falls due; rounded to the penny it must be
// the engine's. A balloon of 0 is payment()'s answer, a 0% rate (loan −
// balloon) ÷ periods, and the Car finance modules' figures are the engine's.
function loopBalloonPayment(loan, rate, n, balloon, after) {
  function left(pay) { var b = loan; for (var k = 0; k < n; k++) b = b * (1 + rate) - pay; for (var j = 0; j < after; j++) b = b * (1 + rate); return b - balloon; }
  var lo = -loan, hi = loan * 2;
  for (var it = 0; it < 200; it++) { var mid = (lo + hi) / 2; if (left(mid) > 0) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
}
var balloonCases = 0, balloonWorst = 0;
[5000, 16000, 23456.78, 60000].forEach(function (loan) {
  [0, 0.001, 0.0079, 0.012, 0.02].forEach(function (rate) {
    [12, 24, 36, 48, 60].forEach(function (n) {
      [0.1, 0.3, 0.47, 0.6].forEach(function (share) {
        [0, 1, 2].forEach(function (after) {
          var balloon = Math.round(loan * share), got = M.paymentWithBalloon(loan, rate, n, balloon, after);
          var exact = loopBalloonPayment(loan, rate, n, balloon, after);
          balloonCases++;
          balloonWorst = Math.max(balloonWorst, Math.abs(got - exact));
          check(Math.abs(got - exact) <= 0.005 + 1e-9, 'paymentWithBalloon(' + [loan, rate, n, balloon, after].join(', ') + ') = ' + got + ', the loop gives ' + exact);
          if (rate === 0) check(Math.abs(got - (loan - balloon) / n) <= 0.005 + 1e-9, 'paymentWithBalloon at 0%: (loan − balloon) ÷ periods, to the penny, for ' + [loan, n, balloon].join(', '));
        });
      });
      check(M.paymentWithBalloon(loan, rate, n, 0) === M.payment(loan, rate, n) && M.paymentWithBalloon(loan, rate, n, 0, 1) === M.payment(loan, rate, n), 'paymentWithBalloon with no balloon is payment() for ' + [loan, rate, n].join(', '));
    });
  });
});
check(balloonCases === 1200 && balloonWorst <= 0.005 + 1e-9, 'paymentWithBalloon: ' + balloonCases + ' cases, worst gap from the loop £' + balloonWorst);
['x', -1, 0.5].forEach(function (bad) {
  var threw = false; try { M.paymentWithBalloon(16000, 0.01, 48, 7500, bad); } catch (e) { threw = true; }
  check(threw, 'paymentWithBalloon refuses monthsAfter ' + bad);
});
(function () {
  var dir = path.join(__dirname, 'data', 'everyday', 'car-finance'), B = require('./build-lessons.js');
  if (!fs.existsSync(dir)) return;
  fs.readdirSync(dir).filter(function (f) { return /^\d\d\.js$/.test(f); }).forEach(function (f) {
    var lesson = require(path.join(dir, f)), v = B.compute(lesson).values, where = 'car-finance/' + f;
    var rate = M.monthlyRate(v.apr, 'effective');
    if ('i' in v) near(v.i, rate, 1e-15, where + ': the monthly rate is monthlyRate(apr, \'effective\')');
    if ('M' in v) check(money(v.M) === money(M.payment(v.loan, rate, v.n)), where + ': the HP payment is payment(): ' + v.M + ' against ' + M.payment(v.loan, rate, v.n));
    if ('P' in v) check(money(v.P) === money(M.paymentWithBalloon(v.loan, rate, v.n, v.balloon, 1)), where + ': the PCP payment is paymentWithBalloon(…, 1): ' + v.P + ' against ' + M.paymentWithBalloon(v.loan, rate, v.n, v.balloon, 1));
    if ('M60' in v) check(money(v.M60) === money(M.payment(v.loan, rate, v.n60)), where + ': the longer HP payment is payment()');
    if ('P2' in v) check(money(v.P2) === money(M.paymentWithBalloon(v.loan, rate, v.n, v.balloon2, 1)), where + ': the bigger-balloon PCP payment is paymentWithBalloon()');
  });
})();

// dailyRate() and interestForDays(): the day's rate behind an effective yearly
// rate, compounded, against a day-by-day loop and the yearly rate itself.
(function () {
  var cases = 0;
  [0, 0.05, 0.229, 0.399, 0.999].forEach(function (yearly) {
    var d = M.dailyRate(yearly), loop = 1;
    for (var day = 0; day < 365; day++) loop *= 1 + d;
    near(loop - 1, yearly, 1e-12, 'dailyRate(' + yearly + '): 365 days compounded give the yearly rate');
    check(yearly === 0 ? d === 0 : d < yearly / 365, 'dailyRate(' + yearly + ') is below the yearly rate ÷ 365');
    [100, 500, 2500].forEach(function (bal) {
      [0, 1, 20, 31, 365].forEach(function (days) {
        var owed = bal;
        for (var k = 0; k < days; k++) owed += owed * d;
        cases++;
        near(M.interestForDays(bal, yearly, days), owed - bal, 1e-9 * Math.max(1, bal), 'interestForDays(' + [bal, yearly, days].join(', ') + ') against a day-by-day loop');
      });
      near(M.interestForDays(bal, yearly, 365), bal * yearly, 1e-9 * bal, 'interestForDays over a whole year is balance × yearly rate');
    });
  });
  near(M.dailyRate(0.399, 366) * 1, Math.pow(1.399, 1 / 366) - 1, 1e-15, 'dailyRate with a 366-day year');
  [[0.1, 0], [0.1, 1.5], [-1, 365]].forEach(function (bad) {
    var threw = false; try { M.dailyRate(bad[0], bad[1]); } catch (e) { threw = true; }
    check(threw, 'dailyRate refuses ' + bad.join(', '));
  });
  [-1, 2.5].forEach(function (bad) {
    var threw = false; try { M.interestForDays(500, 0.399, bad); } catch (e) { threw = true; }
    check(threw, 'interestForDays refuses ' + bad + ' days');
  });
  check(cases === 75, 'interestForDays: ' + cases + ' cases against the loop');
})();
// The Borrowing maths modules' figures are the engine's.
(function () {
  var dir = path.join(__dirname, 'data', 'everyday', 'borrowing'), B = require('./build-lessons.js');
  if (!fs.existsSync(dir)) return;
  var seen = 0;
  fs.readdirSync(dir).filter(function (f) { return /^\d\d\.js$/.test(f); }).forEach(function (f) {
    var lesson = require(path.join(dir, f)), v = B.compute(lesson).values, where = 'borrowing/' + f;
    if ('apr' in v && 'i' in v) near(v.i, M.monthlyRate(v.apr, 'effective'), 1e-15, where + ': the monthly rate is monthlyRate(apr, \'effective\')');
    if ('M' in v) { seen++; check(money(v.M) === money(M.payment(v.loan, M.monthlyRate(v.apr, 'effective'), v.n)), where + ': the payment at the advertised APR is payment()'); }
    if ('M2' in v) { seen++; check(money(v.M2) === money(M.payment(v.loan, M.monthlyRate(v.offered, 'effective'), v.n)), where + ': the payment at the offered APR is payment()'); }
    if ('MS' in v) { seen++; check(money(v.MS) === money(M.payment(v.loan, v.i, v.nS)), where + ': the shorter loan\'s payment is payment()'); }
    if ('ML' in v) { seen++; check(money(v.ML) === money(M.payment(v.loan, v.i, v.nL)), where + ': the longer loan\'s payment is payment()'); }
    if ('owed' in v) { seen++; check(money(v.owed) === money(M.balanceAfter(v.loan, v.i, v.ML, v.k)), where + ': what is still owed is balanceAfter(): ' + v.owed + ' against ' + M.balanceAfter(v.loan, v.i, v.ML, v.k)); }
    if ('left' in v && 'bal' in v) { seen++; check(money(v.left) === money(M.balanceAfter(v.bal, v.i, v.pay, v.m)), where + ': the old card\'s balance is balanceAfter(): ' + v.left + ' against ' + M.balanceAfter(v.bal, v.i, v.pay, v.m)); }
    if ('ear' in v) {
      seen++;
      near(v.d, M.dailyRate(v.ear, v.year), 1e-15, where + ': the day\'s rate is dailyRate()');
      check(money(v.cost) === money(M.interestForDays(v.bal, v.ear, v.days, v.year)), where + ': the overdraft\'s interest is interestForDays()');
      check(money(v.costCard) === money(M.interestForDays(v.bal, v.card, v.days, v.year)), where + ': the card\'s interest is interestForDays()');
    }
  });
  check(seen === 7, 'the Borrowing maths modules\' engine figures: ' + seen + ' checked, want 7');
})();

if (failures.length) { console.error('Money engine:\n  ' + failures.slice(0, 30).join('\n  ') + (failures.length > 30 ? '\n  … and ' + (failures.length - 30) + ' more' : '')); process.exit(1); }
console.log('money engine: the lessons\' mortgage, compound interest, credit card and pension figures; every closed form against a month-by-month loop; the last payment and when it needs saying; snowball and avalanche against a hand-worked case and a separate loop; Premium Bonds: the spread\'s mean against holding × rate, a seeded simulation of 100,000 years, every outcome of a small table; the payment with a balloon against a search by month-by-month loop, and the Car finance modules\' payments; the day\'s rate behind an effective yearly rate against a day-by-day loop, and the Borrowing maths modules\' figures');
