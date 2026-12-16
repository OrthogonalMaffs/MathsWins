#!/usr/bin/env node
/* Checks /assets/poker-engine.js against facts it did not produce:
 *
 *   1. every five-card hand (2,598,960) falls into the textbook count for its category;
 *   2. ranges count the combinations the lessons count by hand (Module 11 and 12);
 *   3. exact equities match a separate evaluator (eval7, enumerated in Python
 *      on 8 Dec 2026; the counts are written below);
 *   4. simulated equities land within sampling error of the lesson inputs;
 *   5. ICM matches a separate calculation that lists every finishing order, and
 *      every deal adds up to the prize pool; Module 13's figures come out;
 *   6. the short-stack sums give Module 12's figures.
 *
 *   node scripts/test-poker-engine.js
 */
'use strict';
var assert = require('assert');
var P = require('../assets/poker-engine.js');
var failures = [];
function check(ok, msg) { if (!ok) failures.push(msg); }
function near(a, b, tol, msg) { check(Math.abs(a - b) <= tol, msg + ': got ' + a + ', expected ' + b + ' within ' + tol); }
function hand(text) { var r = P.cards(text); assert.deepStrictEqual(r.bad, [], 'bad cards in ' + text); return r.cards; }

// 1. Every five-card hand.
var counts = [0, 0, 0, 0, 0, 0, 0, 0, 0];
for (var a = 0; a < 52; a++) for (var b = a + 1; b < 52; b++) for (var c = b + 1; c < 52; c++)
  for (var d = c + 1; d < 52; d++) for (var e = d + 1; e < 52; e++) counts[P.category(P.evaluate([a, b, c, d, e]))]++;
assert.deepStrictEqual(counts, [1302540, 1098240, 123552, 54912, 10200, 5108, 3744, 624, 40], 'five-card category counts');

// Order within and across categories.
function beats(x, y) { return P.evaluate(hand(x)) > P.evaluate(hand(y)); }
check(beats('6s5h4d3c2s', 'As2h3d4c5s'), 'a six-high straight beats the wheel');
check(beats('AhKhQhJhTh', '9s9h9d9cAs'), 'a straight flush beats four of a kind');
check(beats('KsKh7d7c2s', 'KdKc7h7s2d') === false && P.evaluate(hand('KsKh7d7c2s')) === P.evaluate(hand('KdKc7h7s2d')), 'equal two pairs tie');
check(beats('AsAd7h7d2c9sQd', 'KdKc7h7s2d9cQs'), 'seven cards: the best five count');
check(P.evaluate(hand('AsAhAdKsKh2c2d')) === P.evaluate(hand('AsAhAdKsKh')), 'a full house ignores spare pairs');

// Card reading.
check(P.cards('A♥ 10♦').cards.join() === hand('Ah Td').join(), 'suit symbols and "10"');
check(P.cards('Ah Ah').repeated.length === 1, 'a repeated card is reported');
check(P.cards('Ax Kd').bad.length === 1, 'a bad card is reported');
check(P.cards('A h K h').cards.join() === hand('AhKh').join(), 'spaces inside a card are ignored');
check(P.cards('Ah,Kh').cards.join() === hand('AhKh').join(), 'commas between cards');
check(P.cards('Ah K').bad.join() === 'K', 'a card with no suit is reported');
check(P.cards('A\u2665\uFE0F K\u2666').cards.join() === hand('AhKd').join(), 'emoji-style suit symbols');

// 2. Ranges and card removal.
function count(text, dead) { var r = P.range(text); assert.deepStrictEqual(r.bad, [], 'bad range ' + text); return P.combos(r.kinds, dead ? hand(dead) : []).length; }
check(count('any') === 1326, 'any two cards: 1,326');
check(count('QQ+, AK') === 34, 'QQ+, AK: 34');
check(count('A2s-A5s') === 16, 'A2s-A5s: 16');
check(count('77-55') === 18, '77-55: 18');
check(count('KTo+') === 36, 'KTo+: 36');
check(count('AA', 'As8d3c') === 3, 'Module 11: AA on A-8-3: 3');
check(count('KQs', 'KhQd5s') === 2, 'Module 11: KQs on K-Q-5: 2');
check(count('AK', 'AhKhQsJd3c') === 9, 'Module 11: AK holding AK: 9');
check(count('KJ', 'KhKdKsJh7d') === 3, 'Module 11: KJ holding KK on K-J-7: 3');
check(count('22+, A2+, KT+', '7s6s') === 304, 'Module 12: callers holding 7-6 suited: 304');
check(count('22+, A2+, KT+', '7s2c') === 304, 'Module 12: callers holding 7-2: 304');
check(count('any', '7s6s') === 1225, 'two cards from 50: 1,225');
check(P.range('AK, AKs').kinds.length === 2, 'a kind is listed once');
check(P.range('XY, AK').bad.join() === 'XY', 'a bad range part is reported');

// 3. Exact equities against eval7: [opponent combos, wins, ties, deals].
function exact(hero, board, text, want) {
  var r = P.equity(hand(hero), hand(board), P.combos(P.range(text).kinds, []), 0);
  check(r.exact, hero + ' on ' + board + ' should be exact');
  var live = P.combos(P.range(text).kinds, hand(hero + board)).length;
  check(live === want[0] && Math.round(r.win * r.n) === want[1] && Math.round(r.tie * r.n) === want[2] && r.n === want[3],
    hero + ' on ' + board + ' v ' + text + ': ' + [live, Math.round(r.win * r.n), Math.round(r.tie * r.n), r.n] + ' should be ' + want);
}
exact('AsKs', 'QsJs2d', '22+, A2+, KT+', [225, 157103, 9080, 222750]);
exact('7s6s', '8h5cKd', '22+, A2+, KT+', [271, 112384, 1059, 268290]);
exact('AhKh', 'Ks7s7d2c', '77, K7, 99, 22, K9, QJ', [38, 1263, 28, 1672]);

// 4. Simulated equities, with a fixed seed. Three standard errors is about 0.4 points at 200,000 deals.
function sim(hero, text, seed) {
  var r = P.equity(hand(hero), [], P.combos(P.range(text).kinds, []), 200000, P.generator(seed));
  return r.win + r.tie / 2;
}
near(sim('7s6s', '22+, A2+, KT+', 1), 0.393, 0.004, 'Module 12: 7-6 suited when called');
near(sim('7s2c', '22+, A2+, KT+', 2), 0.283, 0.004, 'Module 12: 7-2 when called');
near(sim('Kh4s', 'any', 3), 0.524, 0.004, 'Module 12: K-4 against any two');
near(sim('Ks9d', '22+, A2+, KT+, QT+, JT', 4), 0.387, 0.004, 'Module 13: K-9 against the shove');

// 5. Deals. ICM checked by listing every finishing order.
function permutations(list) {
  if (list.length <= 1) return [list];
  var out = [];
  list.forEach(function (x, i) { permutations(list.slice(0, i).concat(list.slice(i + 1))).forEach(function (p) { out.push([x].concat(p)); }); });
  return out;
}
function icmByOrders(stacks, prizes) {
  var value = stacks.map(function () { return 0; });
  permutations(stacks.map(function (s, i) { return i; })).forEach(function (order) {
    var left = stacks.reduce(function (x, y) { return x + y; }, 0), chance = 1;
    order.forEach(function (i) { chance *= stacks[i] / left; left -= stacks[i]; });
    order.forEach(function (i, place) { if (place < prizes.length) value[i] += chance * prizes[place]; });
  });
  return value;
}
var rand = P.generator(7);
for (var trial = 0; trial < 40; trial++) {
  var n = 2 + Math.floor(rand() * 5), stacks = [], prizes = [];
  for (var i = 0; i < n; i++) stacks.push(1 + Math.floor(rand() * 100000));
  var left = 10000;
  for (var p = 0; p < n; p++) { var take = p === n - 1 ? left : Math.floor(left * (0.3 + rand() * 0.4)); prizes.push(take); left -= take; }
  prizes.sort(function (x, y) { return y - x; });
  var want = icmByOrders(stacks, prizes), got = P.icm(stacks, prizes);
  got.forEach(function (v, k) { near(v, want[k], 1e-6, 'ICM trial ' + trial + ' player ' + k); });
  [got, P.chipChop(stacks, prizes), P.floorChop(stacks, prizes)].forEach(function (deal, k) {
    near(deal.reduce(function (x, y) { return x + y; }, 0), 10000, 1e-6, 'deal ' + k + ' of trial ' + trial + ' adds up to the pool');
    var whole = P.roundToTotal(deal, 10000, 1);
    check(whole.reduce(function (x, y) { return x + y; }, 0) === 10000, 'rounded deal ' + k + ' of trial ' + trial + ' still adds up to the pool');
    whole.forEach(function (v, j) { check(v === Math.round(v) && Math.abs(v - deal[j]) < 1, 'rounded share within £1, trial ' + trial); });
  });
}
var m13 = [150000, 100000, 50000], m13p = [5000, 3000, 2000];
near(P.icm(m13, m13p)[0], 3850, 1e-6, 'Module 13: A by ICM');
near(P.icm(m13, m13p)[1], 3400, 1e-6, 'Module 13: B by ICM');
near(P.icm(m13, m13p)[2], 2750, 1e-6, 'Module 13: C by ICM');
near(P.chipChop(m13, m13p)[2], 10000 / 6, 1e-6, 'Module 13: C by chip chop');
near(P.floorChop(m13, m13p)[2], 2000 + 4000 / 6, 1e-6, 'Module 13: C with third paid first');
near(P.icm([200000, 200000, 200000], m13p)[0], 10000 / 3, 1e-6, 'equal stacks share equally');
check(P.roundToTotal(P.chipChop(m13, m13p), 10000, 1).join() === '5000,3333,1667', 'Module 13 chip chop in whole pounds: ' + P.roundToTotal(P.chipChop(m13, m13p), 10000, 1));
check(P.roundToTotal([3.335, 3.335, 3.33], 10, 0.01).reduce(function (x, y) { return x + y; }, 0).toFixed(2) === '10.00', 'pence rounding adds up');

// 5b. All-ins near the money (Modules 10 and 14), bluffs (15) and bet sizes (16).
var m14 = P.allIn([200000, 100000, 60000, 40000], [5000, 3000, 2000], 1, 0);
near(m14.now, 2773.34, 0.01, 'Module 14: B now');
near(m14.win, 3728.00, 0.01, 'Module 14: B after doubling');
check(m14.lose === 0, 'Module 14: B out in fourth gets nothing');
near(m14.need, 0.7439, 0.0001, 'Module 14: B must win 74.4%');
near(P.allIn([200000, 100000, 60000, 40000], [5000, 3000, 2000], 0, 1).need, 0.5640, 0.0005, 'Module 14: A must win 56.4%');
near(P.allIn([5000, 3000, 2000], [500, 300, 200], 1, 0).need, 0.6071, 0.0001, 'Module 10: B must win 60.7%');
check(P.allIn([5000, 3000, 2000], [500, 300, 200], 1, 0).lose === 200, 'a player knocked out third of three takes third prize');
near(P.allIn([5000, 3000, 2000], [1000], 1, 0).need, 0.5, 1e-12, 'one prize: chips are money, half is enough');
// Rounded money must never move the answer (found in review: whole pounds gave 52.4% and 100%).
near(P.allIn([200000, 100000, 60000, 10000], [500, 300, 200], 0, 3).need, 0.505, 0.0005, 'leader against a tiny stack: 50.5%');
near(P.allIn([234000, 1000, 173000], [499, 309, 192], 0, 1).need, 0.500, 0.0005, 'leader against 1,000 chips: 50.0%');
var flat = P.allIn([5000, 3000], [100, 100], 1, 0);
check(flat.need === null && flat.factor === null, 'equal prizes already won: nothing at stake');
// A knockout's prizes: the values always add up to the pool, whoever is out.
var r3 = P.generator(21);
for (var t3 = 0; t3 < 300; t3++) {
  var n3 = 2 + Math.floor(r3() * 5), st3 = [], pz3 = [];
  for (var i3 = 0; i3 < n3; i3++) { st3.push(r3() < 0.25 && i3 ? 0 : 1 + Math.floor(r3() * 90000)); pz3.push(Math.floor(r3() * 5000)); }
  pz3.sort(function (x, y) { return y - x; });
  if (r3() < 0.4) pz3.length = 1 + Math.floor(r3() * n3);
  var tot3 = pz3.reduce(function (x, y) { return x + y; }, 0);
  near(P.icmWithBusts(st3, pz3).reduce(function (x, y) { return x + y; }, 0), tot3, 1e-6, 'values with knockouts add up to the pool, trial ' + t3);
  var me3 = Math.floor(r3() * n3), th3 = (me3 + 1 + Math.floor(r3() * (n3 - 1))) % n3;
  if (st3[me3] > 0 && st3[th3] > 0) {
    var ai = P.allIn(st3, pz3, me3, th3);
    check(ai.win >= ai.now - 1e-9 && ai.now >= ai.lose - 1e-9, 'winning chips never loses prize money, trial ' + t3);
    check(ai.need === null || (ai.need >= 0 && ai.need <= 1), 'the win rate needed is a share, trial ' + t3);
    check(Math.abs(ai.shown.loss - (ai.shown.now - ai.shown.lose)) < 0.001 && Math.abs(ai.shown.gain - (ai.shown.win - ai.shown.now)) < 0.001, 'shown all-in sums add up');
    check(ai.need === null ? (ai.loss < 0.005 && ai.gain < 0.005) : Math.abs(ai.need - ai.loss / (ai.loss + ai.gain)) < 1e-12, 'the win rate needed is from the exact figures, trial ' + t3);
  }
}
var potBet = P.bet(100, 100), halfBet = P.bet(100, 50), overBet = P.bet(100, 200);
check(potBet.alpha === 0.5 && potBet.defend === 0.5 && Math.abs(potBet.bluffShare - 1 / 3) < 1e-12, 'pot-sized bet: 50%, 50%, one in three');
near(halfBet.alpha, 1 / 3, 1e-12, 'half pot needs a third'); near(overBet.bluffShare, 0.4, 1e-12, 'double pot: 40% bluffs');
check(12 * halfBet.bluffsPerValue === 4 && 12 * potBet.bluffsPerValue === 6 && 12 * overBet.bluffsPerValue === 8, 'Module 15: 4, 6 and 8 bluffs for 12 value hands');
near(P.bluffValue(100, 100, 0.7), 40, 1e-9, 'Module 15: +40'); near(P.bluffValue(100, 100, 0.25), -50, 1e-9, 'Module 15: -50');
near(P.bluffValue(80, 40, P.bet(80, 40).alpha), 0, 1e-9, 'a bluff at the break-even fold rate is worth nothing');
var g3 = P.geometric(20, 70, 3), g2 = P.geometric(20, 80, 2);
check(g3.fraction === 0.5 && g3.streets.map(function (s) { return s.bet; }).join() === '10,20,40', 'Module 16: half pot three times, 10, 20, 40');
check(g2.fraction === 1 && g2.streets.map(function (s) { return s.bet; }).join() === '20,60', 'Module 16: pot twice, 20 and 60');
near(P.geometric(10, 50, 3).fraction, 0.612, 0.0005, 'pot 10, stack 50, three streets: 61.2%');
var r4 = P.generator(31);
for (var t4 = 0; t4 < 500; t4++) {
  var gp = 1 + r4() * 500, gs = 0.5 + r4() * 5000, gn = 1 + Math.floor(r4() * 3), gg = P.geometric(gp, gs, gn), put = 0, pot4 = gp;
  gg.streets.forEach(function (s) { near(s.pot, pot4, 1e-6 * pot4, 'pot before a street'); near(s.bet / s.pot, gg.fraction, 1e-6, 'same fraction each street'); put += s.bet; pot4 += 2 * s.bet; });
  near(put, gs, 1e-9 * gs, 'the bets add up to the stack'); near(pot4, gp + 2 * gs, 1e-6 * pot4, 'final pot is pot plus both stacks');
}
// The fraction shown follows from the multiplier shown, for every pot and stack
// (found in review: 23% did not, then 0.8% on exact halves). Checked in whole
// numbers, halves rounding up as a person rounds, with no floating point:
// tenths of a percent = round((G - 10^p) * 1000 / (2 * 10^p)), G the multiplier's digits.
function tenthsFromShown(growthText) {
  var p = growthText.split('.')[1].length, scale = 10n ** BigInt(p), G = BigInt(growthText.replace('.', ''));
  var a = (G - scale) * 1000n, b = 2n * scale;
  return (2n * a + b) / (2n * b);
}
var shownBad = [];
for (var gp2 = 1; gp2 <= 100; gp2++) for (var gs2 = 1; gs2 <= 150; gs2++) for (var gn2 = 1; gn2 <= 3; gn2++) {
  var sh2 = P.geometric(gp2, gs2, gn2).shown;
  if (!/^\d+\.\d{4,}$/.test(sh2.growth) || !/^\d+\.\d%$/.test(sh2.fraction) || tenthsFromShown(sh2.growth) !== BigInt(sh2.fraction.replace(/[.%]/g, ''))) shownBad.push([gp2, gs2, gn2].join('/'));
}
[[12, 10, 2], [10, 115, 2], [80, 1, 1]].forEach(function (c) {
  var sh = P.geometric(c[0], c[1], c[2]).shown;
  check(tenthsFromShown(sh.growth) === BigInt(sh.fraction.replace(/[.%]/g, '')), 'sizing tie ' + c.join('/') + ': ' + sh.growth + ' gives ' + sh.fraction);
});
check(P.roundTo(-530.5, 1) === -531 && P.roundTo(0.125, 0.01).toFixed(2) === '0.13', 'roundTo rounds halves away from zero');
check(!shownBad.length, 'sizing: the shown fraction follows from the shown multiplier: ' + shownBad.length + ' failed, e.g. ' + shownBad[0]);
check(P.geometric(20, 60, 3).shown.fraction === '45.6%', 'pot 20, stack 60, three streets: 45.6%, shown multiplier ' + P.geometric(20, 60, 3).shown.growth);

// 5c. Reads (Module 17), bankroll (18) and swings (19).
var bc = P.betCount(1000, 0.3, 0.85, 0.2);
check(Math.round(bc.value) === 255 && Math.round(bc.bluffs) === 140 && Math.round(bc.bets) === 395, 'Module 17: 255 value bets and 140 bluffs');
near(bc.share, 140 / 395, 1e-12, 'Module 17: 35.4% of bets are bluffs');
near(P.callValue(100, 100, bc.share), (140 * 200 - 255 * 100) / 395, 1e-9, 'Module 17: calling is worth +6.33');
near(P.callValue(100, 100, P.betCount(1000, 0.3, 0.85, 0.1).share), -35.38, 0.005, 'Module 17: -35.38 against the tight player');
near(P.callValue(100, 100, 1 / 3), 0, 1e-9, 'a call at the balanced bluff share is worth nothing');
check(P.betCount(1000, 0.3, 0, 0).share === null, 'a player who never bets has no bluff share');
// The normal curve, against an area added up here (Simpson's rule) and table values.
function areaBelow(x) {
  var n = 4000, h = x / n, a = 0;
  for (var i = 0; i <= n; i++) a += Math.exp(-(i * h) * (i * h) / 2) * (i === 0 || i === n ? 1 : i % 2 ? 4 : 2);
  return 0.5 + a * h / 3 / Math.sqrt(2 * Math.PI);
}
[-6, -3, -1.96, -0.625, -0.1, 0, 0.3, 1, 1.976, 2.5, 5].forEach(function (x) { near(P.normalBelow(x), areaBelow(x), 1e-12, 'normal curve below ' + x); });
near(P.normalBelow(1.959964), 0.975, 1e-6, 'normal table: 1.96'); near(P.normalBelow(-1), 0.158655254, 1e-8, 'normal table: -1');
check(P.normalBelow(-50) === 0 && P.normalBelow(50) === 1, 'far tails');
check(P.normalBelow(-9) > 1e-19 && P.normalBelow(-9) < 1.3e-19 && Math.abs(P.normalBelow(-6.0001) / P.normalBelow(-5.9999) - 1) < 0.01, 'the far tail is tiny but not nought, and joins the series smoothly');
near(P.fallChance(5, 80, 1000), 0.2096, 0.0001, 'Module 18: 10 buy-ins, 21.0%');
near(P.fallChance(5, 80, 3000), 0.0092, 0.0001, 'Module 18: 30 buy-ins, 0.9%');
check(P.fallChance(0, 80, 1000) === 1 && P.fallChance(-2, 80, 1000) === 1, 'without an edge, ruin is certain');
check(P.kellyBankroll(5, 80) === 1280, 'Module 18: Kelly bankroll 1,280 big blinds');
near(P.fallChance(5, 80, P.kellyBankroll(5, 80)), Math.exp(-2), 1e-12, 'at the Kelly bankroll the risk is e to the -2');
near(P.fallChance(5, 80, P.bankrollFor(5, 80, 0.01)), 0.01, 1e-12, 'the bankroll for a 1% risk has a 1% risk');
near(P.kellyShare(0.55, 1), 0.10, 1e-12, 'Module 18: Kelly share 10%'); near(P.kellyShare(0.5, 1), 0, 1e-12, 'no edge, no stake');
// The risk-of-ruin formula against a simulated bankroll: steps of 25 hands,
// 4,000 players, 400,000 hands each. Checking only every 25 hands misses some
// dips below zero, so the simulation should come out a little under 21.0%.
(function () {
  var rnd = P.generator(99), broke = 0, players = 4000, steps = 16000, drift = 5 / 4, spread = 80 / 2;
  for (var pl = 0; pl < players; pl++) {
    var roll = 1000;
    for (var st = 0; st < steps; st += 2) {
      var u = Math.sqrt(-2 * Math.log(1 - rnd())), v = 2 * Math.PI * rnd();
      roll += drift + spread * u * Math.cos(v); if (roll <= 0) { broke++; break; }
      roll += drift + spread * u * Math.sin(v); if (roll <= 0) { broke++; break; }
      if (roll > 12000) break; // from here the chance of ruin is under one in a hundred million
    }
  }
  var share = broke / players;
  check(share > 0.17 && share < 0.225, 'simulated risk of ruin with 10 buy-ins is close to 21.0%: ' + share);
})();
var ra = P.resultsAfter(5, 80, 10000);
check(ra.average === 500 && ra.swing === 800 && ra.ratio === 0.625, 'Module 19: +500, give or take 800');
near(ra.lossChance, 0.2660, 0.0001, 'Module 19: 26.6% behind after 10,000 hands');
near(P.resultsAfter(5, 80, 100000).lossChance, 0.0241, 0.0001, 'Module 19: 2.4% behind after 100,000 hands');
near(P.winRateMargin(80, 10000), 15.68, 1e-9, 'Module 19: margin 15.68'); near(P.handsForMargin(80, 2), 614656, 1e-6, 'Module 19: 614,656 hands');
near(P.winRateMargin(80, P.handsForMargin(80, 2)), 2, 1e-9, 'the hands for a margin give that margin');

// 5d. Tilt (Module 20), and the ranking, semi-bluffs and all-in price of Module 21.
near(P.mixedRate(8, -15, 0.3), 1.1, 1e-12, 'Module 20: real win rate +1.1'); near(P.breakEvenShare(8, -15), 8 / 23, 1e-12, 'Module 20: break-even tilt share 34.8%');
near(P.mixedRate(8, -15, P.breakEvenShare(8, -15)), 0, 1e-12, 'at the break-even share the win rate is nought');
check(P.RANKING.length === 169 && P.RANKING[0] === 'AA' && P.RANKING[168] === '32o', 'the ranking has 169 hands, aces first');
check(P.combos(P.range(P.RANKING.join(' ')).kinds, []).length === 1326 && P.range(P.RANKING.join(' ')).kinds.length === 169 && P.range(P.RANKING.join(' ')).bad.length === 0, 'the ranking is every starting hand once');
check(count('top 100%') === 1326 && count('top 40%') === 536 && count('top40%') === 536 && count('top 20%') === 276, 'top 40% is 536 combinations, top 20% is 276');
// The ranking is the exact order: each hand's equity against a random hand, every board counted.
(function () {
  var rows = require('./data/poker-preflop-equity.js'), exact = {}, names = rows.map(function (r) { exact[r[0]] = r[1]; return r[0]; });
  var weight = function (h) { return h.length === 2 ? 6 : h[2] === 's' ? 4 : 12; };
  check(names.length === 169 && names.every(function (h, i) { return !i || exact[names[i - 1]] > exact[h]; }), 'the exact table has 169 hands, strictly strongest first');
  near(names.reduce(function (s, h) { return s + weight(h) * exact[h]; }, 0) / 1326, 50, 0.0001, 'over all starting hands the exact equities average 50%');
  check(P.RANKING.join(' ') === names.join(' '), 'RANKING is the exact order');
  near(exact.AA, 85.2037, 0.0001, 'aces beat a random hand 85.2%'); near(exact['32o'], 32.3032, 0.0001, 'three-two offsuit 32.3%');
})();
check(P.range('top 110%').bad.length === 1 && P.range('top 0%').bad.length === 1, 'an impossible share is reported');
check(count('A10s, 1010') === 10, 'tens typed as 10 still read');
// The ranking's order, spot-checked: a hand 40 places higher beats a random hand more often.
(function () {
  var rnd = P.generator(17), any = P.combos(P.range('any').kinds, []);
  function vsRandom(name) { var c = P.combosOfKind(P.range(name).kinds[0], [])[0], r = P.equity(c, [], any, 40000, rnd); return r.win + r.tie / 2; }
  var marks = [0, 40, 80, 120, 168].map(function (i) { return vsRandom(P.RANKING[i]); });
  for (var i = 1; i < marks.length; i++) check(marks[i - 1] > marks[i] + 0.01, 'ranking order: ' + P.RANKING[(i - 1) * 40] + ' beats a random hand more often than the hand 40 places down');
})();
[['9s8s', 394], ['As5s', 454], ['4c3d', 47]].forEach(function (c) {
  var r = P.equity(hand(c[0]), hand('Ks7s2d'), [hand('KdQc')], 0);
  check(r.exact && r.n === 990 && Math.round(r.win * r.n) === c[1] && r.tie === 0, 'Module 21: ' + c[0] + ' wins ' + c[1] + ' of 990');
});
var price = P.allInPrice(50, 1, 0.5);
check(price.toCall === 49 && price.pot === 100.5, 'Module 21: 49 to call into 100.5'); near(price.need, 0.4876, 0.0001, 'Module 21: need 48.8%');
near(sim('Ac9d', 'top 40%', 5), 0.550, 0.004, 'Module 21: A-9 against the top 40%');
near(sim('QsTs', 'top 40%', 6), 0.466, 0.004, 'Module 21: Q-T suited against the top 40%');

// 6. Short stacks: Module 12's figures.
var fold = 921 / 1225;
var s76 = P.shove({ stack: 10000, sb: 500, bb: 1000, foldRate: fold, equity: 0.393 });
check(Math.round(s76.ev) === 221 && s76.better, 'Module 12: shoving 7-6 suited is worth +221: ' + s76.ev);
check(Math.round(s76.breakEven * 1000) === 522, 'Module 12: break-even fold rate 52.2%: ' + s76.breakEven);
var s72 = P.shove({ stack: 10000, sb: 500, bb: 1000, foldRate: fold, equity: 0.283 });
check(Math.round(s72.ev) === -325 && s72.better, 'Module 12: shoving 7-2 is worth -325 and beats folding: ' + s72.ev);
// A hand that wins more when called than when they fold: any fold rate will do.
var aa = P.shove({ stack: 10000, sb: 500, bb: 1000, foldRate: fold, equity: 0.85 });
check(aa.breakEven === 0 && aa.better, 'aces shove at any fold rate: ' + aa.breakEven);
// The working shown adds up at every blind size, from 0.5/1 (stacks in big
// blinds) to 500/1,000, and the verdict always comes from the exact figures.
var r2 = P.generator(11), sweepBad = [];
[[0.5, 1], [1, 2], [5, 10], [25, 50], [500, 1000]].forEach(function (bl) {
  for (var t2 = 0; t2 < 3000; t2++) {
    var o = { sb: bl[0], bb: bl[1], stack: bl[1] * (1 + Math.floor(r2() * 40)), foldRate: r2(), equity: Math.round(r2() * 1000) / 1000 };
    var res = P.shove(o), sh = res.shown, u = sh.unit, eq = function (x, y) { return Math.abs(x - y) < u / 1000; };
    var ok = eq(sh.called, P.roundTo(o.equity * 2 * o.stack - o.stack, u)) && eq(sh.foldPart, P.roundTo(o.foldRate * o.bb, u)) &&
      eq(sh.callPart, P.roundTo((1 - o.foldRate) * sh.called, u)) && eq(sh.ev, P.roundTo(sh.foldPart + sh.callPart, u)) &&
      eq(sh.fold, -o.sb) && Math.abs(sh.ev - res.ev) <= 1.5 * u && res.better === (res.ev > -o.sb);
    if (!ok) sweepBad.push(bl.join('/') + ' ' + JSON.stringify(o));
  }
});
check(!sweepBad.length, 'the shown shove working adds up and the verdict is exact: ' + sweepBad.length + ' failed, e.g. ' + sweepBad[0]);
check(P.shove({ stack: 10, sb: 0.5, bb: 1, foldRate: fold, equity: 0.393 }).shown.fold === -0.5, 'in big blinds, folding is -0.5');
check(P.chipUnit(0.5) === 0.01 && P.chipUnit(25) === 0.1 && P.chipUnit(500) === 1, 'the step shown follows the blinds');
var k4 = P.callShove({ stack: 10000, bb: 1000, equity: 0.524 });
check(k4.need === 0.45 && Math.round(k4.ev) === 1480 && k4.better, 'Module 12: K-4 calls for +1,480');

// equityMulti: several opponents, checked against exact counts of every deal.
(function () {
  // Exact share won, tied and lost, counting every remaining board and every
  // pair of cards a random opponent could hold, each deal equally likely.
  function exact(hero, board, opps) {
    var used = {}, w = 0, t = 0, n = 0;
    hero.concat(board).forEach(function (x) { used[x] = true; });
    opps.forEach(function (o) { if (o) o.forEach(function (x) { used[x] = true; }); });
    function deal(b, i, taken) {
      if (b.length < 5) {
        for (var c = 0; c < 52; c++) if (!used[c] && !taken[c] && (b.length === board.length || c > b[b.length - 1])) { taken[c] = 1; deal(b.concat([c]), i, taken); delete taken[c]; }
        return;
      }
      if (i < opps.length && !opps[i]) {
        for (var p = 0; p < 52; p++) for (var q = p + 1; q < 52; q++) {
          if (used[p] || used[q] || taken[p] || taken[q]) continue;
          taken[p] = taken[q] = 1; var o2 = opps.slice(); o2[i] = [p, q]; deal2(b, o2, taken); delete taken[p]; delete taken[q];
        }
        return;
      }
      deal2(b, opps, taken);
    }
    function deal2(b, o2, taken) {
      var next = o2.indexOf(null);
      if (next !== -1) { var saved = opps; opps = o2; deal(b, next, taken); opps = saved; return; }
      var x = P.evaluate(hero.concat(b)), beaten = false, tied = false;
      o2.forEach(function (h) { var y = P.evaluate(h.concat(b)); if (y > x) beaten = true; else if (y === x) tied = true; });
      if (!beaten) { if (tied) t++; else w++; }
      n++;
    }
    deal(board.slice(), opps.indexOf(null), {});
    return { win: w / n, tie: t / n, n: n };
  }
  var cases = [
    { hero: 'AhKh', board: 'QhJh2c7d', opps: ['7c7s', 'QcQd'] },
    { hero: 'AsKd', board: 'QsJsTh2d9c', opps: [null] },
    { hero: '7c2d', board: 'Ah8c3sKd', opps: ['QhQs', null] },
    { hero: 'AcAd', board: 'KhKsQdJc', opps: [null, '9s9h'] }
  ];
  var r = P.generator(47);
  cases.forEach(function (cs) {
    var hero = hand(cs.hero), board = hand(cs.board), opps = cs.opps.map(function (o) { return o ? hand(o) : null; });
    var e = exact(hero, board, opps), m = P.equityMulti(hero, board, opps, 60000, r);
    var se = function (p) { return 4 * Math.sqrt(p * (1 - p) / m.n) + 1e-9; };
    near(m.win, e.win, se(e.win), 'equityMulti ' + cs.hero + ' on ' + cs.board + ' against ' + cs.opps.join(', ') + ': win');
    near(m.tie, e.tie, se(e.tie), 'equityMulti ' + cs.hero + ' on ' + cs.board + ' against ' + cs.opps.join(', ') + ': tie');
    check(Math.abs(m.win + m.tie + m.lose - 1) < 1e-12, 'equityMulti shares add to one');
  });
  // One card of the opponent's hand known: every second card is equally likely,
  // and each leaves as many boards, so the exact share is the mean over them.
  [{ hero: 'AsKs', board: 'Qs7s2dJh', known: 'Ts' }, { hero: '9c9d', board: '9h5h2cKd4s', known: 'Kh' }].forEach(function (cs) {
    var hero = hand(cs.hero), board = hand(cs.board), known = hand(cs.known)[0], dead = hero.concat(board, [known]);
    var w = 0, t = 0, k = 0;
    for (var q = 0; q < 52; q++) if (dead.indexOf(q) === -1) { var e = exact(hero, board, [[known, q]]); w += e.win; t += e.tie; k++; }
    var m = P.equityMulti(hero, board, [[known]], 60000, r), se = function (p) { return 4 * Math.sqrt(p * (1 - p) / m.n) + 1e-9; };
    near(m.win, w / k, se(w / k), 'equityMulti ' + cs.hero + ' on ' + cs.board + ' against ' + cs.known + ' and one unknown card: win');
    near(m.tie, t / k, se(t / k), 'equityMulti ' + cs.hero + ' on ' + cs.board + ' against ' + cs.known + ' and one unknown card: tie');
  });
  // Before the flop, one opponent: Ac Ad against Kh Ks. Counting all 1,712,304
  // boards gives 81.0646% won and 0.3818% tied, equity 81.2555%.
  var one = P.equityMulti(hand('AcAd'), [], [hand('KhKs')], 100000, P.generator(3));
  near(one.win, 0.810646, 4 * Math.sqrt(0.81 * 0.19 / 1e5), 'equityMulti: Ac Ad against Kh Ks before the flop, won');
  near(one.tie, 0.003818, 4 * Math.sqrt(0.0038 / 1e5), 'equityMulti: Ac Ad against Kh Ks before the flop, tied');
})();

if (failures.length) { console.error('Poker engine:\n  ' + failures.join('\n  ')); process.exit(1); }
console.log('poker engine: 2,598,960 five-card hands in their textbook counts; ranges, exact and simulated equities, ICM and the short-stack sums agree with independent figures and Modules 11-13');
