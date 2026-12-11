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
 *   5. games outside the limits are refused with a reason;
 *   6. a line's value: the fixed prizes match exact fractions (BigInt) for
 *      UK Lotto's prizes before and after 7 June 2026, and a line's value adds
 *      the jackpot's share of sales;
 *   7. hot numbers: each ball's count matches the binomial mean and spread
 *      worked out by summing every count, and so does the chance of a count
 *      outside a range; a simulated run of draws has the right totals and
 *      spread; and
 *      the average jackpot share matches a direct sum over the number of
 *      other winners;
 *   8. one draw: the break-even jackpot and rolldown prize give a line worth
 *      exactly its price, and a syndicate's jackpot chance matches exact
 *      fractions;
 *   9. saving: the future value matches adding up year by year; two drums:
 *      every tier of small games matches a count of every line, and
 *      Powerball's odds match the published ones; instalments add up to the
 *      headline, and their present value matches discounting each payment.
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

// 6. A line's value, against exact fractions: Σ prize × ways ÷ lines.
function exactValue(prizes, t) {
  var top = 0n, lines = BigInt(t.lines);
  t.tiers.forEach(function (tier, i) { if (prizes[i]) top += BigInt(prizes[i]) * BigInt(tier.ways); });
  // Pounds to 12 places.
  return Number(top * 10n ** 12n / lines) / 1e12;
}
var lottoT = L.tiers(59, 6, true);
[[null, 1000000, 1000, 50, 10, 1], [null, 1000000, 1750, 140, 30, 2], [null, 7, 0, 3, 0, 1]].forEach(function (prizes) {
  var f = L.fixedValue(lottoT, prizes), want = exactValue(prizes, lottoT);
  check(Math.abs(f.total - want) < 1e-11, 'fixedValue(' + prizes + ') = ' + f.total + ', exact ' + want);
  check(Math.abs(f.parts.reduce(function (a, p) { return a + p.value; }, 0) - f.total) < 1e-15, 'fixedValue parts add up');
});
check(Math.abs(L.lineValue(0.25, 2, 0.1, 2) - 0.7) < 1e-15, 'lineValue = per round × rounds + share × price');
var lottoNow = L.fixedValue(lottoT, [null, 1000000, 1000, 50, 10, 1]).total;
check(Math.abs(L.lineValue(lottoNow, 2, 0.0888, 2) - 0.906583) < 1e-6, 'UK Lotto line value £0.9066');

// 7. Hot numbers. A ball's count over D draws is binomial(D, k ÷ n): sum every count.
[[59, 6, 100], [10, 3, 37], [49, 6, 500]].forEach(function (g) {
  var nn = g[0], kk = g[1], D = g[2], p = kk / nn, mean = 0, sq = 0, prob = Math.pow(1 - p, D);
  for (var c = 0; c <= D; c++) {
    if (c > 0) prob *= (D - c + 1) / c * p / (1 - p);
    mean += c * prob; sq += c * c * prob;
  }
  var bc = L.ballCount(nn, kk, D);
  check(Math.abs(bc.mean - mean) < 1e-9 && Math.abs(bc.sd - Math.sqrt(sq - mean * mean)) < 1e-9, 'ballCount(' + g + ') = ' + JSON.stringify(bc) + ', summed ' + mean + ' ± ' + Math.sqrt(sq - mean * mean));
});
// The chance outside a range, against the direct sum of the probabilities kept above.
[[59, 6, 100, 5, 15], [10, 3, 37, 8, 14], [59, 6, 2000, 175, 230], [59, 6, 1, 0, 0]].forEach(function (g) {
  var nn = g[0], kk = g[1], D = g[2], p = kk / nn, inside = 0, prob = Math.pow(1 - p, D);
  for (var c = 0; c <= D; c++) { if (c > 0) prob *= (D - c + 1) / c * p / (1 - p); if (c >= g[3] && c <= g[4]) inside += prob; }
  check(Math.abs(L.countOutside(nn, kk, D, g[3], g[4]) - (1 - inside)) < 1e-10, 'countOutside(' + g + ') = ' + L.countOutside(nn, kk, D, g[3], g[4]) + ', summed ' + (1 - inside));
});
check(L.countOutside(59, 6, L.MOST_DRAWS, 0, L.MOST_DRAWS) < 1e-9, 'countOutside over every count is nought');
(function () {
  var seed = 3;
  function rand() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  var D = 20000, counts = L.simulateCounts(59, 6, D, rand), total = counts.reduce(function (a, b) { return a + b; }, 0);
  check(total === D * 6, 'simulateCounts draws 6 a time: ' + total);
  var bc = L.ballCount(59, 6, D), m = total / 59, v = counts.reduce(function (a, c) { return a + (c - m) * (c - m); }, 0) / 58;
  // The spread across 59 balls is itself random: allow a wide band.
  check(Math.abs(Math.sqrt(v) / bc.sd - 1) < 0.3, 'simulated spread ' + Math.sqrt(v) + ' against ' + bc.sd);
  var one = L.simulateCounts(10, 10 - 1, 1, function () { return 0; });
  check(one.filter(function (c) { return c === 1; }).length === 9, 'one draw never picks a ball twice');
})();
[0, 1e-12, 0.01, 0.666, 1, 5, 40].forEach(function (lam) {
  var sum = 0, prob = Math.exp(-lam);
  for (var x = 0; x < 400; x++) { sum += prob / (1 + x); prob *= lam / (x + 1); }
  check(Math.abs(L.averageShare(lam) - sum) < 1e-12, 'averageShare(' + lam + ') = ' + L.averageShare(lam) + ', summed ' + sum);
});

// 8. One draw, rolldowns, syndicates.
var be = L.breakEvenJackpot(lottoNow, 2, 2, lottoT.lines);
check(Math.abs(L.drawValue(lottoNow, 2, be, lottoT.lines) - 2) < 1e-12, 'a draw at the break-even jackpot is worth £2');
check(Math.abs(be - 28634399) < 1, 'UK Lotto break-even jackpot about £28.6m: ' + be);
var other = L.fixedValue(lottoT, [null, 1000000, 1000, 50]).total, p2 = lottoT.tiers[5].chance, p3 = lottoT.tiers[4].chance;
var R = L.breakEvenRolldown(other, 5, p2, p3, 2, 2);
check(Math.abs(2 * (other + 5 * p2 + R * p3) - 2) < 1e-12, 'a line at the break-even rolldown prize is worth £2');
check(Math.abs(R - 33.6167) < 0.0001, 'UK Lotto break-even Match 3 rolldown about £33.62: ' + R);
[[1, 1], [10, 10], [50, 7], [1000, 3]].forEach(function (sy) {
  var r = L.syndicate(sy[0], sy[1], 2, lottoT.lines, 2, 0.9);
  var a = BigInt(sy[0]), b = BigInt(lottoT.lines), exact = Number((b * b - (b - a) * (b - a)) * 10n ** 20n / (b * b)) / 1e20;
  check(Math.abs(r.jackpot / exact - 1) < 1e-12, 'syndicate jackpot chance, ' + sy[0] + ' lines');
  check(Math.abs(r.cost - sy[0] * 2 / sy[1]) < 1e-12 && Math.abs(r.value - sy[0] * 0.9 / sy[1]) < 1e-12, 'syndicate cost and value per member');
});

// 9. Saving, two drums, instalments.
[[104, 0.04, 50], [104, 0.07, 50], [520, 0, 10], [1, 0.1, 1], [250, 0.035, 37]].forEach(function (f) {
  var pot = 0;
  for (var y = 0; y < f[2]; y++) pot = pot * (1 + f[1]) + f[0];
  check(Math.abs(L.futureValue(f[0], f[1], f[2]) / pot - 1) < 1e-12, 'futureValue(' + f + ') = ' + L.futureValue(f[0], f[1], f[2]) + ', year by year ' + pot);
});
check(Math.abs(L.futureValue(104, 0.04, 50) - 15877.37) < 0.01, 'future value of £104 a year for 50 years at 4%');
[[8, 3, 4], [10, 2, 5], [12, 4, 3], [7, 1, 2]].forEach(function (g) {
  var n = g[0], k = g[1], m = g[2], count = {}, total = 0;
  lines(n, k).forEach(function (line) {
    var j = line.filter(function (b) { return b <= k; }).length;
    for (var ball = 1; ball <= m; ball++) { var key = j + '|' + (ball === 1); count[key] = (count[key] || 0) + 1; total++; }
  });
  var t = L.twoDrumTiers(n, k, m), sum = 0;
  check(t.lines === total, 'twoDrumTiers(' + g + ') lines');
  t.tiers.forEach(function (tier) { sum += tier.ways; check(tier.ways === (count[tier.match + '|' + tier.extra] || 0), 'twoDrumTiers(' + g + ') match ' + tier.match + ' ' + tier.extra + ': ' + tier.ways + ', brute force ' + count[tier.match + '|' + tier.extra]); });
  check(sum === t.lines, 'twoDrumTiers(' + g + ') add up');
});
var pb = L.twoDrumTiers(69, 5, 26);
check(pb.lines === 292201338, 'Powerball: 292,201,338 lines');
[[5, true, 292201338, 0], [5, false, 11688054, 0], [4, true, 913129, 0], [4, false, 36525, 0], [3, true, 14494, 0], [3, false, 579.8, 1], [2, true, 701.3, 1], [1, true, 91.98, 2], [0, true, 38.32, 2]].forEach(function (p) {
  var tier = pb.tiers.filter(function (t) { return t.match === p[0] && t.extra === p[1]; })[0];
  check(Number((pb.lines / tier.ways).toFixed(p[3])) === p[2], 'Powerball match ' + p[0] + (p[1] ? ' + Powerball' : '') + ': 1 in ' + (pb.lines / tier.ways) + ', expected ' + p[2]);
});
[[100e6, 30, 0, 0.04], [100e6, 30, 0.05, 0.04], [1e6, 1, 0.05, 0.04], [5e6, 10, 0.02, 0]].forEach(function (a) {
  var r = L.instalments(a[0], a[1], a[2], a[3]), pay = r.first, sum = 0, pv = 0;
  for (var k = 0; k < a[1]; k++) { sum += pay; pv += pay / Math.pow(1 + a[3], k); pay *= 1 + a[2]; }
  check(Math.abs(sum / a[0] - 1) < 1e-12, 'instalments(' + a + ') add up to the headline');
  check(Math.abs(r.presentValue / pv - 1) < 1e-12, 'instalments(' + a + ') present value');
  check(Math.abs(r.last / (r.first * Math.pow(1 + a[2], a[1] - 1)) - 1) < 1e-12, 'instalments(' + a + ') last payment');
});
check(Math.abs(L.instalments(100e6, 30, 0, 0.04).presentValue - 59946.0e3) < 1e3 && Math.abs(L.instalments(100e6, 30, 0.05, 0.04).presentValue - 52054e3) < 2e3, 'a £100m jackpot over 30 years at 4%: about £59.9m level, £52.1m rising 5%');

if (failures.length) {
  console.error('Lottery engine:\n  ' + failures.slice(0, 25).join('\n  ') + (failures.length > 25 ? '\n  …and ' + (failures.length - 25) + ' more' : ''));
  process.exit(1);
}
console.log('lottery engine: choose up to 99 balls, every tier of the small games by brute force, UK Lotto\'s published odds, rounds against exact fractions and a simulation; line values against exact fractions; ball counts, the chance outside a range and jackpot shares against direct sums; break-even jackpot and rolldown; syndicates; saving, two drums and instalments');
