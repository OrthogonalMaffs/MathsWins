#!/usr/bin/env node
/* Checks /assets/lottery-engine.js against facts it did not produce:
 *
 *   1. choose(n, k) matches Pascal's triangle built by addition alone, for
 *      every n up to 99 and k up to 10, and the published 45,057,474 lines of
 *      6 from 59;
 *   2. every tier of every small game (up to 16 balls, up to 5 drawn, with and
 *      without a bonus ball) matches a count of every possible line against
 *      one fixed draw, tier by tier, and the tiers add up to every line;
 *   3. UK Lotto's tiers match the odds the National Lottery publishes for one
 *      round (Match 5 + Bonus 1 in 7,509,579; Match 5 1 in 144,415; Match 4
 *      1 in 2,180; Match 3 1 in 96.2; Match 2 1 in 10.3);
 *   4. the chance in at least one of r rounds matches exact fraction arithmetic
 *      (BigInt) for chances of one in a few to one in 45 million, and a
 *      simulation of two rounds of a small game;
 *   5. games outside the limits are refused with a reason.
 *
 *   node scripts/test-lottery-engine.js
 */
'use strict';
var L = require('../assets/lottery-engine.js');
var failures = [];
function check(ok, msg) { if (!ok) failures.push(msg); }

// 1. Pascal's triangle by addition: C(n, k) = C(n − 1, k − 1) + C(n − 1, k).
var pascal = [[1]];
for (var n = 1; n <= L.MOST_BALLS; n++) {
  pascal[n] = [];
  for (var k = 0; k <= n; k++) pascal[n][k] = (k === 0 || k === n) ? 1 : pascal[n - 1][k - 1] + (k <= n - 1 ? pascal[n - 1][k] : 0);
}
for (n = 0; n <= L.MOST_BALLS; n++) for (k = 0; k <= Math.min(n, L.MOST_DRAWN); k++) {
  check(L.choose(n, k) === pascal[n][k], 'choose(' + n + ', ' + k + ') = ' + L.choose(n, k) + ', Pascal gives ' + pascal[n][k]);
}
check(L.choose(59, 6) === 45057474, 'choose(59, 6) should be 45,057,474');
check(L.choose(69, 5) === 11238513, 'choose(69, 5) should be 11,238,513');
check(L.choose(5, 7) === 0, 'choose(5, 7) should be 0');

// 2. Every line of small games against one draw: the drawn numbers are 1..k
// and the bonus is k + 1 (any fixed draw gives the same counts).
function lines(nn, kk) {
  var out = [], pick = [];
  (function next(start) {
    if (pick.length === kk) { out.push(pick.slice()); return; }
    for (var b = start; b <= nn; b++) { pick.push(b); next(b + 1); pick.pop(); }
  })(1);
  return out;
}
for (var nn = 3; nn <= 16; nn++) for (var kk = 1; kk <= Math.min(5, nn - 1); kk++) [false, true].forEach(function (bonus) {
  var count = {}, all = lines(nn, kk);
  all.forEach(function (line) {
    var m = line.filter(function (b) { return b <= kk; }).length;
    var hasBonus = line.indexOf(kk + 1) !== -1;
    var key = m + '|' + (bonus && m === kk - 1 ? hasBonus : null);
    count[key] = (count[key] || 0) + 1;
  });
  var t = L.tiers(nn, kk, bonus), total = 0;
  check(t.lines === all.length, 'tiers(' + nn + ', ' + kk + '): ' + t.lines + ' lines, brute force ' + all.length);
  t.tiers.forEach(function (tier) {
    total += tier.ways;
    var want = count[tier.match + '|' + tier.bonus] || 0;
    check(tier.ways === want, 'tiers(' + nn + ', ' + kk + ', ' + bonus + ') match ' + tier.match + ' bonus ' + tier.bonus + ': ' + tier.ways + ', brute force ' + want);
    check(Math.abs(tier.chance - tier.ways / t.lines) < 1e-15, 'tier chance is ways ÷ lines');
  });
  check(total === t.lines, 'tiers(' + nn + ', ' + kk + ', ' + bonus + ') add up to ' + total + ', not ' + t.lines);
});

// 3. UK Lotto, one round: the published odds.
var lotto = L.tiers(59, 6, true).tiers;
function oneIn(tier) { return 45057474 / tier.ways; }
var published = [[6, null, 45057474, 0], [5, true, 7509579, 0], [5, false, 144415, 0], [4, null, 2180, 0], [3, null, 96.2, 1], [2, null, 10.3, 1]];
published.forEach(function (p) {
  var tier = lotto.filter(function (t) { return t.match === p[0] && t.bonus === p[1]; })[0];
  check(tier && Number(oneIn(tier).toFixed(p[3])) === p[2], 'Lotto match ' + p[0] + (p[1] ? ' + bonus' : '') + ': 1 in ' + (tier && oneIn(tier)) + ', published 1 in ' + p[2]);
});

// 4. At least once in r rounds, against exact fractions: with p = a / b,
// 1 − (1 − p)^r = (b^r − (b − a)^r) / b^r.
[[1, 45057474], [1, 7509579], [1, 2180], [468520, 45057474], [4881884, 45057474], [1, 3], [1, 2], [2, 3]].forEach(function (f) {
  for (var r = 1; r <= L.MOST_ROUNDS; r++) {
    var a = BigInt(f[0]), b = BigInt(f[1]), R = BigInt(r);
    var top = b ** R - (b - a) ** R, bottom = b ** R;
    // Twenty significant figures of the exact fraction, then compared as a ratio.
    var scale = 10n ** 20n, exact = Number(top * scale / bottom) / 1e20;
    var got = L.atLeastOnce(f[0] / f[1], r);
    check(Math.abs(got / exact - 1) < 1e-12, 'atLeastOnce(' + f[0] + '/' + f[1] + ', ' + r + ') = ' + got + ', exact ' + exact);
    check(Math.abs(L.never(f[0] / f[1], r) - (1 - exact)) < 1e-12, 'never(' + f[0] + '/' + f[1] + ', ' + r + ')');
  }
});
check(L.atLeastOnce(0, 2) === 0 && L.atLeastOnce(1, 2) === 1, 'atLeastOnce at 0 and 1');
// A simulation of two rounds of 3 from 10 (match 2 or more pays), with its own draws.
(function () {
  var seed = 7, wins = 0, plays = 200000;
  // Park–Miller, high-order bits: the low bits of a power-of-two generator repeat too soon.
  function rnd(m) { seed = (seed * 16807) % 2147483647; return Math.floor(seed / 2147483647 * m); }
  function draw() { var balls = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], out = []; for (var i = 0; i < 3; i++) out.push(balls.splice(rnd(balls.length), 1)[0]); return out; }
  var mine = [2, 5, 9];
  for (var i = 0; i < plays; i++) {
    var won = false;
    for (var r = 0; r < 2; r++) { var d = draw(); if (mine.filter(function (x) { return d.indexOf(x) !== -1; }).length >= 2) won = true; }
    if (won) wins++;
  }
  var t = L.tiers(10, 3, false), p = (t.tiers[0].ways + t.tiers[1].ways) / t.lines, want = L.atLeastOnce(p, 2);
  var sd = Math.sqrt(want * (1 - want) / plays);
  check(Math.abs(wins / plays - want) < 4 * sd, 'simulated two rounds of 3 from 10: ' + (wins / plays) + ', engine ' + want);
})();

// 5. Limits.
[[1, 1], [100, 6], [59, 0], [59, 11], [6, 6], [59.5, 6], [59, 6.5]].forEach(function (g) {
  check(!!L.game(g[0], g[1], false).error, 'game(' + g + ') should be refused');
});
check(!!L.game(5, 1, true).error, "a bonus ball with one number drawn should be refused");
check(!L.game(59, 6, true).error && !L.game(99, 10, true).error && !L.game(2, 1, false).error && !L.game(3, 2, true).error, 'valid games should be read');
check(L.tiers(99, 10, true).lines === L.choose(99, 10), 'the largest game is counted');

if (failures.length) {
  console.error('Lottery engine:\n  ' + failures.slice(0, 25).join('\n  ') + (failures.length > 25 ? '\n  …and ' + (failures.length - 25) + ' more' : ''));
  process.exit(1);
}
console.log('lottery engine: choose up to 99 balls, every tier of the small games by brute force, UK Lotto\'s published odds, rounds against exact fractions and a simulation');
