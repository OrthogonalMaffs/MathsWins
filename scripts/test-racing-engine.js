#!/usr/bin/env node
/* Checks /assets/racing-engine.js against facts it did not produce:
 *
 *   1. Rule 4: every band end of the Tattersalls table gives its deduction;
 *      prices other sources quote (2/1 30p, 10/3 20p, 13/8 35p, 15/8 30p,
 *      5/2 25p, 11/4 25p, 7/2 20p, 5/1 15p, 13/2 10p, 1/2 65p) fall in the right band;
 *      a price between two bands is reported as off the table; over 14/1 is
 *      nothing; several withdrawals add and stop at 90p; a deduction comes off
 *      winnings only.
 *   2. Each-way terms: every row of the Tattersalls racecourse table, and the
 *      off-course terms for big handicaps; each-way settlement on hand-worked
 *      bets, with and without Rule 4.
 *   3. Dead heats on hand-worked bets.
 *   4. Harville: every finishing order of small fields adds up to 1; win
 *      chances come back from the place chances for one place; place chances
 *      for k places add up to k; place chances match a sum over every full
 *      order built separately; a hand-worked three-runner order; and a
 *      simulation that draws finishers one at a time agrees with the place
 *      chances.
 *   5. Counting: ordered and choose against brute-force counts; every named
 *      full-cover bet's line count against a count of the subsets; a full-cover
 *      return, and its list of winning lines, against a brute-force sum.
 *   6. Pool dividend on a hand-worked pool.
 *
 *   node scripts/test-racing-engine.js
 */
'use strict';
var R = require('../assets/racing-engine.js');
var failures = [];
function check(ok, msg) { if (!ok) failures.push(msg); }
function near(a, b, tol) { return Math.abs(a - b) <= (tol || 1e-9); }

// 1. Rule 4.
var ENDS = [ // [num, den, pence]: both ends of every band, as the table prints them
  [1, 9, 90], [1, 20, 90], [2, 11, 85], [2, 17, 85], [1, 4, 80], [1, 5, 80], [3, 10, 75], [2, 7, 75],
  [2, 5, 70], [1, 3, 70], [8, 15, 65], [4, 9, 65], [8, 13, 60], [4, 7, 60], [4, 5, 55], [4, 6, 55],
  [20, 21, 50], [5, 6, 50], [1, 1, 45], [6, 5, 45], [5, 4, 40], [6, 4, 40], [8, 5, 35], [7, 4, 35],
  [9, 5, 30], [9, 4, 30], [12, 5, 25], [3, 1, 25], [16, 5, 20], [4, 1, 20], [9, 2, 15], [11, 2, 15],
  [6, 1, 10], [9, 1, 10], [10, 1, 5], [14, 1, 5], [15, 1, 0], [33, 1, 0], [100, 1, 0]
];
var QUOTED = [[2, 1, 30], [10, 3, 20], [13, 8, 35], [15, 8, 30], [5, 2, 25], [11, 4, 25], [7, 2, 20], [5, 1, 15], [13, 2, 10], [11, 8, 40], [1, 2, 65], [8, 11, 55]];
ENDS.concat(QUOTED).forEach(function (t) {
  var r = R.rule4(t[0], t[1]);
  check(r.pence === t[2], 'Rule 4 at ' + t[0] + '/' + t[1] + ' should be ' + t[2] + 'p, got ' + JSON.stringify(r));
});
[[3, 16], [11, 40], [23, 4], [4, 15]].forEach(function (t) {
  check(R.rule4(t[0], t[1]).offTable === true, t[0] + '/' + t[1] + ' lies between two bands and should be reported as off the table, got ' + JSON.stringify(R.rule4(t[0], t[1])));
});
// The table runs shortest to longest with falling deductions, and no two bands overlap.
for (var i = 1; i < R.RULE4.length; i++) check(R.RULE4[i].pence < R.RULE4[i - 1].pence, 'Rule 4 deductions should fall band by band');
check(R.rule4Total([45, 30]) === 75 && R.rule4Total([55, 50]) === 90 && R.rule4Total([]) === 0, 'Several withdrawals should add and stop at 90p');
check(near(R.afterRule4(100, 25), 75) && near(R.afterRule4(100, 0), 100), 'A deduction comes off winnings: 25p in the pound leaves £75 of £100');

// 2. Each-way terms (Tattersalls racecourse terms, January 2015 edition).
function terms(runners, handicap, which, places, a, b) {
  var t = R.eachWayTerms(runners, handicap, which), want = places ? JSON.stringify({ places: places, fraction: [a, b] }) : JSON.stringify({ winOnly: true });
  check(JSON.stringify(t) === want, runners + ' runners' + (handicap ? ' (handicap)' : '') + ' ' + (which || '') + ': expected ' + want + ', got ' + JSON.stringify(t));
}
terms(4, false, 'tattersalls', 0); terms(4, true, 'tattersalls', 0);
terms(5, false, 'tattersalls', 2, 1, 4); terms(7, true, 'tattersalls', 2, 1, 4);
terms(8, false, 'tattersalls', 3, 1, 5); terms(11, true, 'tattersalls', 3, 1, 5); terms(20, false, 'tattersalls', 3, 1, 5);
terms(12, true, 'tattersalls', 3, 1, 4); terms(15, true, 'tattersalls', 3, 1, 4);
terms(16, true, 'tattersalls', 4, 1, 5); terms(21, true, 'tattersalls', 4, 1, 5);
terms(22, true, 'tattersalls', 4, 1, 4); terms(30, true, 'tattersalls', 4, 1, 4);
terms(16, true, 'bookmaker', 4, 1, 4); terms(21, true, 'bookmaker', 4, 1, 4); terms(15, true, 'bookmaker', 3, 1, 4);

// £5 each-way at 10/1, a fifth the odds, three places.
var t3 = { places: 3, fraction: [1, 5] };
var e = R.eachWay(5, 10, 1, t3, 1, 0);
check(near(e.win, 55) && near(e.place, 15) && near(e.total, 70) && e.staked === 10, 'Won at 10/1: £55 + £15 = £70 of £10 staked, got ' + JSON.stringify(e));
e = R.eachWay(5, 10, 1, t3, 2, 0);
check(near(e.win, 0) && near(e.place, 15), 'Second at 10/1: the place part pays £15 (2/1), got ' + JSON.stringify(e));
e = R.eachWay(5, 10, 1, t3, 4, 0);
check(near(e.total, 0), 'Fourth with three places: nothing back');
e = R.eachWay(5, 10, 1, t3, 1, 25);
check(near(e.win, 5 + 50 * 0.75) && near(e.place, 5 + 10 * 0.75), 'Rule 4 of 25p comes off both parts\' winnings, got ' + JSON.stringify(e));
var po = R.placeOdds(11, 4, [1, 4]);
check(po.num * 16 === po.den * 11, 'A quarter of 11/4 is 11/16, got ' + JSON.stringify(po));

// 3. Dead heats.
var d = R.deadHeat(10, 6, 1, 2, 1);
check(near(d.share, 5) && near(d.returns, 35), 'Two dead-heat for first at 6/1 on £10: £5 at 6/1 returns £35, got ' + JSON.stringify(d));
d = R.deadHeat(10, 4, 1, 3, 1);
check(near(d.share, 10 / 3) && near(d.returns, 50 / 3), 'Three dead-heat for the last paid place: a third of the stake at full odds');
d = R.deadHeat(12, 4, 1, 3, 2);
check(near(d.share, 8) && near(d.returns, 40), 'Three dead-heat for the last two paid places: two thirds of the stake');

// 4. Harville.
function perms(n) {
  if (n === 0) return [[]];
  var out = [];
  perms(n - 1).forEach(function (p) { for (var k = 0; k <= p.length; k++) out.push(p.slice(0, k).concat([n - 1], p.slice(k))); });
  return out;
}
var FIELDS = [[0.5, 0.3, 0.2], [0.4, 0.25, 0.2, 0.1, 0.05], [3, 2, 2, 1, 1, 1], [0.3, 0.2, 0.15, 0.12, 0.1, 0.08, 0.05]];
FIELDS.forEach(function (ps, f) {
  var n = ps.length, all = perms(n), p = R.normalise(ps);
  var total = all.reduce(function (s, o) { return s + R.orderChance(ps, o); }, 0);
  check(near(total, 1, 1e-12), 'Field ' + f + ': every finishing order should add up to 1, got ' + total);
  for (var k = 1; k <= Math.min(4, n); k++) {
    var pc = R.placeChances(ps, k);
    var byOrders = p.map(function () { return 0; });
    all.forEach(function (o) { var c = R.orderChance(ps, o); for (var j = 0; j < k; j++) byOrders[o[j]] += c; });
    pc.forEach(function (x, j) { check(near(x, byOrders[j], 1e-12), 'Field ' + f + ', ' + k + ' places, runner ' + j + ': ' + x + ' against ' + byOrders[j] + ' from every full order'); });
    check(near(pc.reduce(function (s, x) { return s + x; }, 0), k, 1e-12), 'Field ' + f + ': place chances for ' + k + ' places should add up to ' + k);
    if (k === 1) pc.forEach(function (x, j) { check(near(x, p[j], 1e-12), 'Field ' + f + ': one place should give the win chance back'); });
  }
});
check(near(R.orderChance([0.5, 0.3, 0.2], [0, 1, 2]), 0.3, 1e-12), '0.5, 0.3, 0.2 finishing in that order: 0.5 × 0.3 ÷ 0.5 × 1 = 0.3');
check(near(R.orderChance([0.5, 0.3, 0.2], [2, 1, 0]), 0.2 * 0.3 / 0.8, 1e-12), '0.2 first then 0.3: 0.2 × 0.3 ÷ 0.8');

// A simulation that draws finishers one at a time (seeded), against place chances.
var seed = 12345;
function rand() { // mulberry32
  seed = (seed + 0x6D2B79F5) | 0; var t = seed;
  t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
(function () {
  var ps = FIELDS[1], p = R.normalise(ps), k = 3, N = 200000, hits = p.map(function () { return 0; });
  for (var s = 0; s < N; s++) {
    var left = p.slice(), used = [];
    for (var j = 0; j < k; j++) {
      var tot = 0; for (var m = 0; m < left.length; m++) if (used.indexOf(m) < 0) tot += left[m];
      var u = rand() * tot, acc = 0;
      for (m = 0; m < left.length; m++) { if (used.indexOf(m) >= 0) continue; acc += left[m]; if (u < acc) break; }
      if (m === left.length) for (m = left.length - 1; used.indexOf(m) >= 0; m--);
      used.push(m); hits[m]++;
    }
  }
  var pc = R.placeChances(ps, k);
  pc.forEach(function (x, j) {
    var sim = hits[j] / N, se = Math.sqrt(x * (1 - x) / N);
    check(Math.abs(sim - x) < 5 * se, 'Simulated place chance for runner ' + j + ': ' + sim + ' against ' + x + ' (5 standard errors ' + 5 * se + ')');
  });
})();

// 5. Counting.
for (var n = 1; n <= 12; n++) {
  for (var k = 0; k <= n; k++) {
    var subsets = 0; for (var mask = 0; mask < (1 << n); mask++) { var c = 0; for (var b = 0; b < n; b++) if (mask & (1 << b)) c++; if (c === k) subsets++; }
    check(R.choose(n, k) === subsets, 'choose(' + n + ', ' + k + ') should be ' + subsets);
    var ord = 1; for (var q = 0; q < k; q++) ord *= n - q;
    check(R.ordered(n, k) === ord, 'ordered(' + n + ', ' + k + ')');
  }
}
var NAMED_COUNTS = { trixie: 4, patent: 7, yankee: 11, lucky15: 15, canadian: 26, lucky31: 31, heinz: 57, lucky63: 63, superHeinz: 120, goliath: 247 };
Object.keys(NAMED_COUNTS).forEach(function (name) {
  var spec = R.NAMED[name], brute = 0;
  for (var mask = 1; mask < (1 << spec.n); mask++) { var c = 0; for (var b = 0; b < spec.n; b++) if (mask & (1 << b)) c++; if (c >= (spec.singles ? 1 : 2)) brute++; }
  check(R.namedBets(name) === NAMED_COUNTS[name] && brute === NAMED_COUNTS[name], name + ' should be ' + NAMED_COUNTS[name] + ' bets, got ' + R.namedBets(name) + ' (subsets counted: ' + brute + ')');
});
check(R.ordered(8, 2) === 56 && R.ordered(8, 3) === 336, 'A combination forecast on 8 is 56 bets, a combination tricast 336');

// A Yankee at evens, all four winning: 6 doubles at 4, 4 trebles at 8, one fourfold at 16 = 72 per £1.
var y = R.fullCoverReturn(1, [2, 2, 2, 2], [true, true, true, true], false);
check(y.lines === 11 && near(y.returns, 72) && y.staked === 11, 'Yankee at evens, all winning: 11 lines, £72 back, got ' + JSON.stringify(y));
// Brute force on random prices and results.
for (var trial = 0; trial < 200; trial++) {
  var m = 3 + (trial % 4), dec = [], won = [];
  for (var j = 0; j < m; j++) { dec.push(1.5 + rand() * 10); won.push(rand() < 0.5); }
  var singles = trial % 2 === 0, want = 0;
  for (var mask = 1; mask < (1 << m); mask++) {
    var sel = []; for (var b = 0; b < m; b++) if (mask & (1 << b)) sel.push(b);
    if (sel.length < (singles ? 1 : 2)) continue;
    if (sel.every(function (s) { return won[s]; })) want += 2 * sel.reduce(function (pp, s) { return pp * dec[s]; }, 1);
  }
  var got = R.fullCoverReturn(2, dec, won, singles);
  check(near(got.returns, want, 1e-9) && got.lines === R.fullCover(m, singles), 'Full-cover return, trial ' + trial + ': ' + got.returns + ' against ' + want);
  // Its winning lines: every line made only of winners, once each, adding up to the return.
  var wantLines = 0;
  for (var mask2 = 1; mask2 < (1 << m); mask2++) {
    var sel2 = []; for (var b2 = 0; b2 < m; b2++) if (mask2 & (1 << b2)) sel2.push(b2);
    if (sel2.length >= (singles ? 1 : 2) && sel2.every(function (s) { return won[s]; })) wantLines++;
  }
  var sumLines = got.winning.reduce(function (t, w) { return t + w.returns; }, 0);
  var linesOk = got.winning.every(function (w, i) {
    return w.picks.every(function (s) { return won[s]; }) && w.picks.length >= (singles ? 1 : 2) &&
      near(w.returns, 2 * w.picks.reduce(function (pp, s) { return pp * dec[s]; }, 1), 1e-9) &&
      (i === 0 || got.winning[i - 1].picks.length <= w.picks.length);
  });
  check(got.winning.length === wantLines && linesOk && near(sumLines, want, 1e-9), 'Full-cover winning lines, trial ' + trial + ': ' + got.winning.length + ' lines against ' + wantLines);
}

// 6. Pool dividend: £10,000 pool, 20% deduction, £2,000 on the winner: £4 per £1.
check(near(R.dividend(10000, 0.2, 2000, 1), 4) && near(R.dividend(10000, 0.2, 2000, 2), 8), 'Pool dividend: £10,000 less 20% over £2,000 is £4 per £1');

if (failures.length) {
  failures.forEach(function (f) { console.error('FAIL ' + f); });
  console.error(failures.length + ' failure(s)');
  process.exit(1);
}
console.log('racing engine: all checks passed');
