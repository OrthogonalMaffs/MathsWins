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

if (failures.length) { console.error('Poker engine:\n  ' + failures.join('\n  ')); process.exit(1); }
console.log('poker engine: 2,598,960 five-card hands in their textbook counts; ranges, exact and simulated equities, ICM and the short-stack sums agree with independent figures and Modules 11-13');
