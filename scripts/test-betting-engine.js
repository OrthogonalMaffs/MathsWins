#!/usr/bin/env node
/* Checks /assets/betting-engine.js against facts it did not produce:
 *
 *   1. prices are read as typed, and everything else is refused with a reason;
 *   2. fractional to decimal, implied probability, profit and returns match
 *      exact whole-number arithmetic (no division until the comparison);
 *   3. simplestFraction matches a brute-force search of every fraction with
 *      top and bottom numbers up to 2,000 and 100, for every decimal price
 *      from 1.01 to 20.00 (an exact fraction with a bottom number up to 20
 *      first, otherwise the simplest fraction that shows as the price), and
 *      round-trips every fraction with a bottom number up to 20; and the
 *      prices Module 1 teaches come out.
 *
 *   node scripts/test-betting-engine.js
 */
'use strict';
var B = require('../assets/betting-engine.js');
var failures = [];
function check(ok, msg) { if (!ok) failures.push(msg); }

// 1. Reading prices.
function reads(text, kind, decimal, num, den) {
  var p = B.price(text);
  check(!p.error && p.kind === kind && Math.abs(p.decimal - decimal) < 1e-12 && (num === undefined || (p.num === num && p.den === den)),
    'price("' + text + '") should read as ' + kind + ' ' + decimal + ', got ' + JSON.stringify(p));
}
reads('11/4', 'fractional', 3.75, 11, 4);
reads(' 11 / 4 ', 'fractional', 3.75, 11, 4);
reads('6/4', 'fractional', 2.5, 6, 4);          // kept as typed, not reduced to 3/2
reads('Evens', 'fractional', 2, 1, 1);
reads('evs', 'fractional', 2, 1, 1);
reads('1000/1', 'fractional', 1001, 1000, 1);
reads('3.75', 'decimal', 3.75);
reads('3', 'decimal', 3);
reads('1.01', 'decimal', 1.01);
reads('1001', 'decimal', 1001);
['', '1', '1.00', '0.5', '3.755', '1002', '0/4', '11/0', '1001/1', '-3', '11//4', '11/4.5', 'abc', '£3.75', '3,75'].forEach(function (t) {
  check(typeof B.price(t).error === 'string', 'price("' + t + '") should be refused');
});

// 2. Exact arithmetic. For fractional a/b and a stake of s pence:
//    decimal = (a + b) / b; implied = b / (a + b); profit = s·a / b; returns = s·(a + b) / b.
for (var a = 1; a <= 40; a++) for (var b = 1; b <= 40; b++) {
  var d = B.toDecimal(a, b);
  check(Math.abs(d * b - (a + b)) < 1e-9, 'toDecimal(' + a + ', ' + b + ')');
  check(Math.abs(B.implied(d) * (a + b) - b) < 1e-9, 'implied for ' + a + '/' + b);
  [1, 10, 1000, 2550].forEach(function (s) {
    check(Math.abs(B.profit(s, d) * b - s * a) < 1e-6, 'profit for ' + s + ' at ' + a + '/' + b);
    check(Math.abs(B.returns(s, d) * b - s * (a + b)) < 1e-6, 'returns for ' + s + ' at ' + a + '/' + b);
  });
}

// 3. simplestFraction against brute force, in whole hundredths throughout.
//    A fraction a/b "shows as" decimal price D (in hundredths) when
//    100(a + b)/b rounds, halves up, to D: 2·100(a + b) + b lies in [2bD, 2bD + 2b).
function showsAs(a, b, D) { var v = 200 * (a + b) + b; return v >= 2 * b * D && v < 2 * b * D + 2 * b; }
for (var D = 101; D <= 2000; D++) {
  var got = B.simplestFraction(D / 100), want = null;
  // An exact fraction with a bottom number up to 20 comes first.
  for (var ed = 1; ed <= 20 && !want; ed++) {
    for (var en = 1; en <= 2000 && !want; en++) if (100 * (en + ed) === D * ed) want = { num: en, den: ed };
  }
  for (var den = 1; den <= 100 && !want; den++) {
    for (var num = 1; num <= 2000; num++) {
      if (!showsAs(num, den, D)) continue;
      // Closest of the matches at this bottom number: compare |100(a + b) − D·b| across them.
      if (!want || Math.abs(100 * (num + den) - D * den) < Math.abs(100 * (want.num + want.den) - D * want.den)) want = { num: num, den: den };
    }
  }
  check(got && want && got.num === want.num && got.den === want.den,
    'simplestFraction(' + (D / 100).toFixed(2) + '): got ' + (got && got.num + '/' + got.den) + ', expected ' + (want && want.num + '/' + want.den));
  if (got) check(got.exact === (100 * (got.num + got.den) === D * got.den), 'simplestFraction(' + (D / 100).toFixed(2) + ').exact');
}
// Round trip: every fraction in lowest terms with a bottom number up to 20 whose
// decimal price is exact to two places comes back as itself.
function gcd(x, y) { while (y) { var t = x % y; x = y; y = t; } return x; }
for (var n2 = 1; n2 <= 100; n2++) for (var d2 = 1; d2 <= 20; d2++) {
  if (gcd(n2, d2) !== 1 || (100 * (n2 + d2)) % d2 !== 0) continue;
  var back = B.simplestFraction((n2 + d2) / d2);
  check(back.num === n2 && back.den === d2 && back.exact, 'round trip ' + n2 + '/' + d2 + ' gave ' + back.num + '/' + back.den);
}
// The prices Module 1 teaches.
function simplest(dec, num, den, exact) {
  var f = B.simplestFraction(dec);
  check(f.num === num && f.den === den && f.exact === exact, 'simplestFraction(' + dec + ') should be ' + num + '/' + den + (exact ? ' exactly' : '') + ', got ' + JSON.stringify(f));
}
simplest(3.75, 11, 4, true);
simplest(1.91, 10, 11, false);
simplest(3.70, 27, 10, true);
simplest(1.67, 2, 3, false);
simplest(2.00, 1, 1, true);
simplest(1.45, 9, 20, true);
simplest(1.05, 1, 20, true);
simplest(2.38, 11, 8, false);
simplest(1.01, 1, 67, false);  // no exact familiar twin: 1/67 is the simplest fraction that shows as 1.01
simplest(6.00, 5, 1, true);
check(Math.abs(B.implied(3.75) - 4 / 15) < 1e-12 && Math.abs(B.implied(3.70) - 1 / 3.7) < 1e-12, 'Module 1: 26.7% and 27.0%');
check(Math.abs(B.returns(10, 3.75) - 37.5) < 1e-9 && Math.abs(B.returns(10, 3.70) - 37) < 1e-9, 'Module 1: £37.50 and £37.00');

if (failures.length) { console.error('Betting engine:\n  ' + failures.slice(0, 30).join('\n  ') + (failures.length > 30 ? '\n  …and ' + (failures.length - 30) + ' more' : '')); process.exit(1); }
console.log('betting engine: prices read and refused as they should be; conversions, chances and pay-outs match exact arithmetic; simplest fractions match a search of every fraction');
