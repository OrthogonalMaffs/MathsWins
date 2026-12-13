#!/usr/bin/env node
/* Checks /assets/blackjack-engine.js against facts it did not produce:
 *
 *   1. the rules: the reference game, and changes the engine must refuse;
 *   2. totals: hard and soft totals for known hands;
 *   3. the dealer: every upcard's results against a second count that follows
 *      every sequence of cards the dealer can draw, with and without a hole
 *      card and with the dealer standing on or hitting soft 17; against a
 *      simulation of shuffled shoes; and against the published bust chances
 *      for 8 decks;
 *   4. the value of a play: several hands against a simulation that deals
 *      from a shuffled shoe, taking every card out as it is dealt;
 *   5. the strategy table for 6 decks, dealer stands on soft 17, double after
 *      split, with and without a hole card, against the published charts,
 *      cell by cell;
 *   6. what each rule does to the house edge, against the published effects
 *      (Wizard of Odds, rule variations), within 0.035 percentage points;
 *   7. insurance: the chance of a ten against a count of the shoe;
 *   8. every figure the lessons type from the engine;
 *   9. a round's results: average and spread against rounds dealt from a
 *      real shoe, with and without other players at the table;
 *  10. the chance of ruin against sampled paths;
 *  11. Perfect Pairs, 21+3 and even money against the published figures;
 *  12. counting: Hi-Lo, the shoe at a true count, the edge by count, and the
 *      Illustrious 18 against the published index numbers;
 *  13. playing styles, against the strategy table and the published figure
 *      for playing like the dealer.
 *
 *   node scripts/test-blackjack-engine.js
 */
'use strict';
var B = require('../assets/blackjack-engine.js');
var failures = [];
function check(ok, msg) { if (!ok) failures.push(msg); }
function near(a, b, tol) { return Math.abs(a - b) <= (tol == null ? 1e-12 : tol); }
var A = 0, T = 9;

// 1. Rules.
var ref = B.rules();
check(ref.decks === 6 && !ref.hitSoft17 && ref.double === 'any' && ref.doubleAfterSplit && !ref.surrender && ref.blackjackPays === 1.5 && !ref.holeCard, 'the reference game');
[{ decks: 1 }, { decks: 2 }, { decks: 7 }, { double: 'soft' }, { blackjackPays: 1 }, { surrender: true }, { colour: 'red' }, { holeCard: 'yes' }].forEach(function (o) {
  check(B.rules(o) === null, 'refuses ' + JSON.stringify(o));
});
check(B.rules({ surrender: true, holeCard: true }) !== null, 'late surrender with a hole card is allowed');

// 2. Totals.
[[[A, 5], 17, true], [[A, 5, 9], 17, false], [[A, A], 12, true], [[A, A, 8], 21, true], [[9, 5], 16, false], [[A, 5, 4], 12, false], [[A, 5, 5], 13, false], [[A, T], 21, true]].forEach(function (x) {
  var h = B.handTotal(x[0]);
  check(h.total === x[1] && h.soft === x[2], 'total of ' + x[0].map(function (c) { return B.CARDS[c]; }).join('+') + ': ' + h.total + (h.soft ? ' soft' : ' hard'));
});

// 3. The dealer, by a second count: every sequence of cards, written without
// the engine's shortcuts (an ace counted as 1, then as 11 if that stays 21 or under).
function secondCount(r, comp, up) {
  var out = { 17: 0, 18: 0, 19: 0, 20: 0, 21: 0, bust: 0, blackjack: 0 };
  (function go(cards, c, p) {
    var hard = 0, aces = 0;
    cards.forEach(function (x) { hard += x === A ? 1 : x + 1; if (x === A) aces++; });
    var total = aces && hard + 10 <= 21 ? hard + 10 : hard, soft = aces && hard + 10 <= 21;
    if (total > 21) { out.bust += p; return; }
    var stands = cards.length >= 2 && (total > 17 || (total === 17 && !(r.hitSoft17 && soft)));
    if (stands) { out[cards.length === 2 && total === 21 ? 'blackjack' : total] += p; return; }
    var left = c.reduce(function (s, x) { return s + x; }, 0), skip = -1;
    if (cards.length === 1 && r.holeCard && (up === A || up === T)) { skip = up === A ? T : A; left -= c[skip]; }
    for (var k = 0; k < 10; k++) {
      if (!c[k] || k === skip) continue;
      var n = c.slice(); n[k]--;
      go(cards.concat([k]), n, p * c[k] / left);
    }
  })([up], comp, 1);
  return out;
}
[B.rules({ decks: 4 }), B.rules({ decks: 4, holeCard: true }), B.rules({ decks: 4, hitSoft17: true })].forEach(function (r) {
  [A, 1, 4, 5, 6, T].forEach(function (up) {
    var comp = B.shoe(r.decks); comp[up]--; comp[T]--; comp[5]--; // the player's 10 and 6 out too
    var e = B.dealer(r, comp, up), s = secondCount(r, comp, up);
    Object.keys(s).forEach(function (k) { check(near(e[k], s[k], 1e-12), JSON.stringify(r) + ' upcard ' + B.CARDS[up] + ' ' + k + ': ' + e[k] + ', second count ' + s[k]); });
  });
});
// Published: 8 decks, dealer stands on soft 17, after the check for blackjack:
// a 6 busts 42.3% of the time, an ace 16.7%.
var r8 = B.rules({ decks: 8, holeCard: true });
check((B.dealerBust(r8, 5) * 100).toFixed(1) === '42.3', 'dealer 6 busts 42.3% (8 decks): ' + B.dealerBust(r8, 5));
check((B.dealerBust(r8, A) * 100).toFixed(1) === '16.7', 'dealer ace busts 16.7% (8 decks): ' + B.dealerBust(r8, A));

// A shuffled shoe, by a seeded generator so the test always deals the same cards.
var seed = 12345;
function rand() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
function freshShoe(r, out) {
  var cards = [], comp = B.shoe(r.decks);
  for (var k = 0; k < 10; k++) for (var i = 0; i < comp[k]; i++) cards.push(k);
  out.forEach(function (c) { cards.splice(cards.indexOf(c), 1); });
  return cards;
}
function draw(cards) { var i = Math.floor(rand() * cards.length), c = cards[i]; cards[i] = cards[cards.length - 1]; cards.pop(); return c; }
function dealerPlays(r, cards, up) {
  var hand = [up];
  if (r.holeCard && (up === A || up === T)) { // a hole card that doesn't make blackjack
    var c; do { c = draw(cards); if ((up === A && c === T) || (up === T && c === A)) { cards.push(c); c = -1; } } while (c < 0);
    hand.push(c);
  }
  for (;;) {
    var h = B.handTotal(hand);
    if (h.total > 21) return 'bust';
    if (hand.length >= 2 && (h.total > 17 || (h.total === 17 && !(r.hitSoft17 && h.soft)))) return hand.length === 2 && h.total === 21 ? 'blackjack' : h.total;
    hand.push(draw(cards));
  }
}
(function () {
  var r = B.rules(), up = 5, n = 60000, tally = {};
  for (var g = 0; g < n; g++) { var res = dealerPlays(r, freshShoe(r, [up]), up); tally[res] = (tally[res] || 0) + 1; }
  var e = B.dealer(r, (function () { var c = B.shoe(6); c[up]--; return c; })(), up);
  Object.keys(e).forEach(function (k) {
    var p = e[k], got = (tally[k] || 0) / n, sd = Math.sqrt(p * (1 - p) / n);
    check(Math.abs(got - p) <= 4 * sd + 1e-9, 'simulated dealer 6, ' + k + ': ' + got + ', exact ' + p);
  });
})();

// 4. The value of a play, by simulation with every card taken out as it is dealt.
// After the first decision the simulated player follows a fixed hit-or-stand
// rule (below), which is the engine's best play for those totals.
function playMore(h, up) {
  var u = up === A ? 11 : up + 1;
  if (h.soft) return h.total <= 17 || (h.total === 18 && u >= 9);
  if (h.total <= 11) return true;
  if (h.total === 12) return u <= 3 || u >= 7;
  if (h.total <= 16) return u >= 7;
  return false;
}
function doubleAfterSplit(t, up) {
  var u = up === A ? 11 : up + 1;
  return !t.soft && (t.total === 11 ? u <= 10 : t.total === 10 ? u <= 9 : t.total === 9 ? u >= 3 && u <= 6 : false);
}
function simulate(r, a, b, up, play, n) {
  var sum = 0, sumsq = 0;
  for (var g = 0; g < n; g++) {
    var cards = freshShoe(r, [a, b, up]), hands = []; // [cards, stake]
    if (play === 'stand') hands.push([[a, b], 1]);
    else if (play === 'hit' || play === 'double') hands.push([[a, b, draw(cards)], play === 'double' ? 2 : 1]);
    else { hands.push([[a, draw(cards)], 1]); hands.push([[b, draw(cards)], 1]); }
    hands.forEach(function (h) {
      if (play === 'split') {
        if (a === A) return;
        if (r.doubleAfterSplit && doubleAfterSplit(B.handTotal(h[0]), up)) { h[0].push(draw(cards)); h[1] = 2; return; }
      }
      if (h[1] === 2 || play === 'stand') return;
      for (;;) { var t = B.handTotal(h[0]); if (t.total >= 21 || !playMore(t, up)) break; h[0].push(draw(cards)); }
    });
    var d = null, v = 0;
    hands.forEach(function (h) {
      var t = B.handTotal(h[0]).total;
      if (t > 21) { v -= h[1]; return; }
      if (d === null) d = dealerPlays(r, cards, up);
      if (d === 'blackjack') v -= h[1];
      else if (d === 'bust' || t > d) v += h[1];
      else if (t < d) v -= h[1];
    });
    sum += v; sumsq += v * v;
  }
  var mean = sum / n, se = Math.sqrt(sumsq / n - mean * mean) / Math.sqrt(n);
  return { mean: mean, se: se, engine: B.hand(r, a, b, up).options[play] };
}
[[B.rules(), 8, 5, T, 'stand'], [B.rules(), 8, 5, T, 'hit'], [B.rules(), 4, 5, T, 'double'], [B.rules(), 4, 5, T, 'hit'], [B.rules({ holeCard: true }), 4, 5, T, 'double'],
 [B.rules(), 7, 7, A, 'split'], [B.rules(), 7, 7, 4, 'split'], [B.rules({ holeCard: true }), 7, 7, A, 'split'], [B.rules(), T, 1, 2, 'stand'], [B.rules(), A, 5, 4, 'double']].forEach(function (x) {
  var s = simulate(x[0], x[1], x[2], x[3], x[4], 80000);
  check(Math.abs(s.mean - s.engine) <= 4 * s.se + 0.005, (x[0].holeCard ? 'hole card ' : 'no hole card ') + B.CARDS[x[1]] + ',' + B.CARDS[x[2]] + ' v ' + B.CARDS[x[3]] + ' ' + x[4] + ': simulated ' + s.mean.toFixed(4) + ' ± ' + s.se.toFixed(4) + ', engine ' + s.engine.toFixed(4));
});

// 5. The published chart: 4 to 8 decks, dealer stands on soft 17, double after
// split, dealer checks for blackjack, no surrender. Columns: 2 to 10, then ace.
// H hit, S stand, D double (else hit), d double (else stand), P split.
var PUBLISHED = {
  'hard:5': 'HHHHHHHHHH', 'hard:6': 'HHHHHHHHHH', 'hard:7': 'HHHHHHHHHH', 'hard:8': 'HHHHHHHHHH',
  'hard:9': 'HDDDDHHHHH', 'hard:10': 'DDDDDDDDHH', 'hard:11': 'DDDDDDDDDH',
  'hard:12': 'HHSSSHHHHH', 'hard:13': 'SSSSSHHHHH', 'hard:14': 'SSSSSHHHHH', 'hard:15': 'SSSSSHHHHH', 'hard:16': 'SSSSSHHHHH', 'hard:17': 'SSSSSSSSSS',
  'soft:13': 'HHHDDHHHHH', 'soft:14': 'HHHDDHHHHH', 'soft:15': 'HHDDDHHHHH', 'soft:16': 'HHDDDHHHHH', 'soft:17': 'HDDDDHHHHH',
  'soft:18': 'SddddSSHHH', 'soft:19': 'SSSSSSSSSS', 'soft:20': 'SSSSSSSSSS',
  'pair:2': 'PPPPPPHHHH', 'pair:3': 'PPPPPPHHHH', 'pair:4': 'HHHPPHHHHH', 'pair:5': 'DDDDDDDDHH', 'pair:6': 'PPPPPHHHHH',
  'pair:7': 'PPPPPPHHHH', 'pair:8': 'PPPPPPPPPP', 'pair:9': 'PPPPPSPPSS', 'pair:10': 'SSSSSSSSSS', 'pair:A': 'PPPPPPPPPP'
};
var CODE = { hit: 'H', stand: 'S', double: 'D', split: 'P' };
var table = B.chart(B.rules({ holeCard: true }));
Object.keys(PUBLISHED).forEach(function (row) {
  B.UPCARDS.forEach(function (up, i) {
    var want = PUBLISHED[row][i], cell = table[row] && table[row][up];
    var got = cell ? CODE[cell.play] : '?';
    if (want === 'd') want = 'D';
    check(got === want, 'chart ' + row + ' v ' + B.CARDS[up] + ': ' + got + ', published ' + want);
  });
});

// The no-hole-card chart (the reference game): published as the hole-card chart
// with four changes, because doubles and splits lose in full to a dealer
// blackjack: hit 11 against 10, don't split 8s against 10 or an ace, and don't
// split aces against an ace (gambling.com, "Blackjack double down or split
// strategy"). The hole-card chart above already hits 11 against an ace.
var NO_HOLE = JSON.parse(JSON.stringify(PUBLISHED));
NO_HOLE['hard:11'] = 'DDDDDDDDHH'; NO_HOLE['pair:8'] = 'PPPPPPPPHH'; NO_HOLE['pair:A'] = 'PPPPPPPPPH';
var refTable = B.chart(B.rules());
Object.keys(NO_HOLE).forEach(function (row) {
  B.UPCARDS.forEach(function (up, i) {
    var want = NO_HOLE[row][i] === 'd' ? 'D' : NO_HOLE[row][i], cell = refTable[row] && refTable[row][up];
    var got = cell ? CODE[cell.play] : '?';
    check(got === want, 'no-hole-card chart ' + row + ' v ' + B.CARDS[up] + ': ' + got + ', published ' + want);
  });
});

// 6. Rule effects against the published ones, each from 8 decks, dealer stands
// on soft 17, double after split, hole card. The engine allows one split, so
// these are compared within 0.035 percentage points.
var base = B.rules({ decks: 8, holeCard: true }), baseEdge = B.houseEdge(base);
[[{ decks: 6 }, 0.02], [{ decks: 4 }, 0.06], [{ hitSoft17: true }, -0.22], [{ doubleAfterSplit: false }, -0.14], [{ double: '9-11' }, -0.09], [{ double: '10-11' }, -0.18],
 [{ surrender: true }, 0.07], [{ blackjackPays: 1.2 }, -1.39], [{ holeCard: false }, -0.11]].forEach(function (x) {
  var o = { decks: 8, holeCard: true }; for (var k in x[0]) o[k] = x[0][k];
  var effect = (baseEdge - B.houseEdge(B.rules(o))) * 100; // on the player's return, as published
  check(Math.abs(effect - x[1]) <= 0.035, 'rule ' + JSON.stringify(x[0]) + ': ' + effect.toFixed(3) + ' points, published ' + x[1]);
});
check(B.houseEdge(B.rules()) > 0 && B.houseEdge(B.rules()) < 0.01, 'the reference game\'s edge is between 0 and 1%: ' + B.houseEdge(B.rules()));

// 7. Insurance: 6 decks, an ace showing: 96 tens among 311 cards.
var ins = B.insurance(B.rules());
check(ins.ten === 96 && ins.left === 311 && near(ins.value, 2 * 96 / 311 - 215 / 311), 'insurance, 6 decks: 96 tens in 311');
check(B.insurance(B.rules(), [T, T]).ten === 94, 'insurance counts the cards seen');

// 8. The figures the lessons type, with the engine function each comes from,
// to four decimal places (the lessons show two, as percentages).
(function () {
  var r = B.rules(), hole = B.rules({ holeCard: true });
  function o(rr, a, b, up) { return B.hand(rr, a, b, up).options; }
  [
    ['Module 1 bust2', B.dealerBust(r, 1), 0.3535], ['Module 1 bust5', B.dealerBust(r, 4), 0.4184], ['Module 1 bust6', B.dealerBust(r, 5), 0.4228], ['Module 1 bust10', B.dealerBust(r, T), 0.2125],
    ['Module 1 stand16v10', -o(r, T, 5, T).stand, 0.5766], ['Module 1 hit16v10', -o(r, T, 5, T).hit, 0.5706],
    ['Module 1 stand16v6', -o(r, T, 5, 5).stand, 0.1575], ['Module 1 hit16v6', -o(r, T, 5, 5).hit, 0.4258],
    ['Module 1 hit11v6', o(r, 4, 5, 5).hit, 0.3402], ['Module 1 double11v6', o(r, 4, 5, 5).double, 0.6803],
    ['Module 1 hit11v10', o(r, 4, 5, T).hit, 0.0330], ['Module 1 double11v10', o(r, 4, 5, T).double, 0.0115],
    ['Module 1 edge', B.houseEdge(r), 0.0057],
    ['Slots Module 1 bjEdge', B.houseEdge(r), require('./data/lessons/slots/01.js').inputs.bjEdge],
    ['Module 2 stand17v8', -o(r, A, 5, 7).stand, 0.3826], ['Module 2 hit17v8', -o(r, A, 5, 7).hit, 0.0722],
    ['Module 2 double17v5', o(r, A, 5, 4).double, 0.1995], ['Module 2 hit17v5', o(r, A, 5, 4).hit, 0.0998], ['Module 2 stand17v5', -o(r, A, 5, 4).stand, 0.0373],
    ['Module 2 stand18v9', -o(r, A, 6, 8).stand, 0.1826], ['Module 2 hit18v9', -o(r, A, 6, 8).hit, 0.0992],
    ['Module 2 stand18v2', o(r, A, 6, 1).stand, 0.1240], ['Module 2 double18v2', o(r, A, 6, 1).double, 0.1205],
    ['Module 3 split88v6', o(r, 7, 7, 5).split, 0.3264], ['Module 3 stand88v6', -o(r, 7, 7, 5).stand, 0.1575],
    ['Module 3 split88v10', -o(r, 7, 7, T).split, 0.6102], ['Module 3 hit88v10', -o(r, 7, 7, T).hit, 0.5712],
    ['Module 3 split88v10Hole', -o(hole, 7, 7, T).split, 0.4840], ['Module 3 hit88v10Hole', -o(hole, 7, 7, T).hit, 0.5351],
    ['Module 3 splitAAv6', o(r, A, A, 5).split, 0.6800], ['Module 3 doubleAAv6', o(r, A, A, 5).double, 0.1900],
    ['Module 3 stand1010v6', o(r, T, T, 5).stand, 0.7028], ['Module 3 split1010v6', o(r, T, T, 5).split, 0.5655],
    ['Module 3 double55v6', o(r, 4, 4, 5).double, 0.5977], ['Module 3 split55v6', o(r, 4, 4, 5).split, 0.1342],
    ['Module 3 hitAAvA', -o(r, A, A, A).hit, 0.3247], ['Module 3 splitAAvA', -o(r, A, A, A).split, 0.5362],
    ['Module 5 edge', B.houseEdge(r), 0.0057],
    ['Module 6 sd', B.round(r).sd, 1.114, 3], ['Module 6 edge', B.houseEdge(r), 0.0057],
    ['Module 6 ruin20', B.ruin(r, 20, 1000), 0.6163], ['Module 6 ruin50', B.ruin(r, 50, 1000), 0.1909], ['Module 6 ruin100', B.ruin(r, 100, 1000), 0.0068],
    ['Module 6 winRound', (function () { var d = B.round(r).dist, w = 0; for (var k in d) if (Number(k) > 0) w += d[k]; return w; })(), 0.4318],
    ['Module 6 loseRound', (function () { var d = B.round(r).dist, w = 0; for (var k in d) if (Number(k) < 0) w += d[k]; return w; })(), 0.4765],
    ['Module 6 pushRound', B.round(r).dist[0], 0.0916],
    ['Module 7 course', B.houseEdge(r), 0.0057], ['Module 7 holeCard', B.houseEdge(hole), 0.0046], ['Module 7 hitSoft17', B.houseEdge(B.rules({ hitSoft17: true })), 0.0078],
    ['Module 7 noDoubleAfterSplit', B.houseEdge(B.rules({ doubleAfterSplit: false })), 0.0068], ['Module 7 double911', B.houseEdge(B.rules({ double: '9-11' })), 0.0066],
    ['Module 7 double1011', B.houseEdge(B.rules({ double: '10-11' })), 0.0075], ['Module 7 sixFive', B.houseEdge(B.rules({ blackjackPays: 1.2 })), 0.0193],
    ['Module 7 eightDecks', B.houseEdge(B.rules({ decks: 8 })), 0.0060], ['Module 7 fourDecks', B.houseEdge(B.rules({ decks: 4 })), 0.0051],
    ['Module 7 restricted', B.houseEdge(B.rules({ double: '9-11', doubleAfterSplit: false })), 0.0077],
    ['Module 8 edgeMinus1', B.houseEdge(r, B.atCount(4, -1)), 0.0100], ['Module 8 edge0', B.houseEdge(r, B.atCount(4, 0)), 0.0051],
    ['Module 8 edge1', B.houseEdge(r, B.atCount(4, 1)), 0.0001], ['Module 8 player2', -B.houseEdge(r, B.atCount(4, 2)), 0.0048],
    ['Module 8 player3', -B.houseEdge(r, B.atCount(4, 3)), 0.0096],
    ['Module 9 perCount', (B.houseEdge(r, B.atCount(4, 0)) - B.houseEdge(r, B.atCount(4, 3))) / 3, 0.0049],
    ['Module 10 stand0', -B.hand(hole, T, 5, T, B.atCount(4, 0)).options.stand, 0.5412], ['Module 10 hit0', -B.hand(hole, T, 5, T, B.atCount(4, 0)).options.hit, 0.5317],
    ['Module 10 stand3', -B.hand(hole, T, 5, T, B.atCount(4, 3)).options.stand, 0.5543], ['Module 10 hit3', -B.hand(hole, T, 5, T, B.atCount(4, 3)).options.hit, 0.5666],
    ['Module 10 insurance at +3', B.insurance(hole, [], B.atCount(4, 3)).value, -0.0029],
    ['Module 11 tableEdge', B.styleEdge(r, 'table'), 0.0057], ['Module 11 noDoublesEdge', B.styleEdge(r, 'noDoubles'), 0.0234],
    ['Module 11 neverBustEdge', B.styleEdge(r, 'neverBust'), 0.0602], ['Module 11 mimicEdge', B.styleEdge(r, 'mimic'), 0.0567],
    ['Module 11 stand13', -o(r, T, 2, 6).stand, 0.4746], ['Module 11 hit13', -o(r, T, 2, 6).hit, 0.2695]
  ].forEach(function (x) { check(Number(x[1].toFixed(x[3] || 4)) === x[2], 'lessons type ' + x[0] + ' as ' + x[2] + '; the engine gives ' + x[1].toFixed(6)); });
})();

// 9. A round's results: the average is minus the house edge; the spread and
// the average against rounds dealt from a real shoe (simulate), with other
// players at the table playing well, always hitting to 16, or never hitting.
(function () {
  var r = B.rules(), rd = B.round(r), total = 0;
  for (var x in rd.dist) total += rd.dist[x];
  check(near(total, 1, 1e-9), 'a round\'s result chances add to 1: ' + total);
  check(near(rd.mean, -B.houseEdge(r), 1e-12), 'a round\'s average is minus the house edge');
  var rand = (function () { var sd = 99; return function () { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }; })();
  var alone = B.simulate(r, {}, 50000, rand);
  check(Math.abs(alone.mean - rd.mean) <= 4 * alone.se, 'simulated rounds: ' + alone.mean + ' ± ' + alone.se + ', engine ' + rd.mean);
  var simSd = alone.se * Math.sqrt(alone.rounds);
  check(Math.abs(simSd - rd.sd) <= 0.03, 'spread of a round: simulated ' + simSd.toFixed(4) + ', engine ' + rd.sd.toFixed(4));
  ['well', 'always', 'never'].forEach(function (rule) {
    var s2 = B.simulate(r, { before: 2, rule: rule }, 30000, rand);
    check(Math.abs(s2.mean - rd.mean) <= 4 * s2.se, 'with two players before you who play ' + rule + ': ' + s2.mean + ' ± ' + s2.se);
  });
  check(B.simulate(r, {}, 0, rand) === null && B.simulate(r, {}, B.MOST_ROUNDS + 1, rand) === null, 'simulate refuses too few or too many rounds');
})();

// 10. Ruin, against paths sampled from the same round results.
(function () {
  var r = B.rules(), d = B.round(r).dist, keys = Object.keys(d), cum = [], acc = 0;
  keys.forEach(function (k) { acc += d[k]; cum.push([acc, Number(k)]); });
  var sd = 5;
  function rand() { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }
  function step() { var u = rand() * acc; for (var i = 0; i < cum.length; i++) if (u < cum[i][0]) return cum[i][1]; return cum[cum.length - 1][1]; }
  [[10, 200], [25, 300]].forEach(function (x) {
    var paths = 20000, lost = 0;
    for (var p = 0; p < paths; p++) { var bank = x[0]; for (var h = 0; h < x[1]; h++) { bank += step(); if (bank <= 0) { lost++; break; } } }
    var exact = B.ruin(r, x[0], x[1]), got = lost / paths, se = Math.sqrt(exact * (1 - exact) / paths);
    check(Math.abs(got - exact) <= 4 * se, 'ruin, ' + x[0] + ' stakes, ' + x[1] + ' hands: sampled ' + got + ', engine ' + exact);
  });
  check(B.ruin(r, 0, 10) === null && B.ruin(r, 10, 0) === null && B.ruin(r, 10.5, 10) === null && B.ruin(r, 10, B.MOST_RUIN_HANDS + 1) === null, 'ruin refuses bankrolls and hand counts out of range');
  check(B.ruin(r, 1000, 10) === null, 'ruin refuses a bankroll above ' + B.MOST_RUIN_UNITS + ' stakes');
})();

// 11. Side bets against the published figures (Wizard of Odds): Perfect Pairs,
// 8 decks, 25/12/6: perfect 0.016867, coloured 0.019277, mixed 0.038554, house
// edge 4.0964%. 21+3, 6 decks: suited trips 0.000207, straight flush 0.002068,
// trips 0.005041, straight 0.031021, flush 0.058424; 9 to 1 on all four hands
// 3.24%; 100/35/33/10/5 4.14%; 8 decks, 100/40/30/10/5 3.70%.
(function () {
  var pp = B.perfectPairs(8, { perfect: 25, coloured: 12, mixed: 6 });
  check(pp.perfect.toFixed(6) === '0.016867' && pp.coloured.toFixed(6) === '0.019277' && pp.mixed.toFixed(6) === '0.038554', 'Perfect Pairs chances, 8 decks');
  check((-pp.value * 100).toFixed(4) === '4.0964', 'Perfect Pairs 25/12/6, 8 decks: ' + (-pp.value * 100).toFixed(4) + '%');
  var t6 = B.threeCard(6);
  [['suitedTrips', '0.000207'], ['straightFlush', '0.002068'], ['trips', '0.005041'], ['straight', '0.031021'], ['flush', '0.058424']].forEach(function (x) {
    check(t6[x[0]].toFixed(6) === x[1], '21+3, 6 decks, ' + x[0] + ': ' + t6[x[0]].toFixed(6) + ', published ' + x[1]);
  });
  check((-B.plus3(6, { straightFlush: 9, trips: 9, straight: 9, flush: 9 }).value * 100).toFixed(2) === '3.24', '21+3 at 9 to 1, 6 decks: 3.24%');
  check((-B.plus3(6, { suitedTrips: 100, straightFlush: 35, trips: 33, straight: 10, flush: 5 }).value * 100).toFixed(2) === '4.14', '21+3 100/35/33/10/5, 6 decks: 4.14%');
  check((-B.plus3(8, { suitedTrips: 100, straightFlush: 40, trips: 30, straight: 10, flush: 5 }).value * 100).toFixed(2) === '3.70', '21+3 100/40/30/10/5, 8 decks: 3.70%');
  var em = B.evenMoney(B.rules());
  check(em.take === 1 && near(em.decline, (1 - 95 / 309) * 1.5), 'even money, 6 decks: declining is worth (1 − 95/309) × 1.5');
})();

// 12. Counting. Hi-Lo tags; the shoe at a true count; the edge falling about
// half a point per true count (the usual rule of thumb); insurance breaking
// even a little above +3; and the Illustrious 18 index numbers published by
// Wizard of Odds (Schlesinger's list, hole-card game), which the engine's
// average-shoe method must reproduce within two.
(function () {
  check(B.runningCount([4, 9, 1, 8, A, 5, 2, 9]) === 1, 'running count of 5, 10, 2, 9, A, 6, 3, 10 is +1');
  var c = B.atCount(4, 3), low = 0, high = c[0] + c[9], total = 0;
  for (var i = 1; i <= 5; i++) low += c[i];
  for (i = 0; i < 10; i++) total += c[i];
  check(near(total, 208, 1e-9), 'the shoe at true count +3 with 4 decks left holds 208 cards');
  check(near(high - low, 12, 1e-9), 'high minus low cards at +3, 4 decks left: ' + (high - low));
  check(B.atCount(4, 50) === null, 'atCount refuses a count the shoe can\'t hold');
  var r = B.rules(), prev = null;
  for (var t = -1; t <= 5; t++) {
    var e = B.houseEdge(r, B.atCount(4, t));
    if (prev !== null) check(prev - e > 0.0045 && prev - e < 0.0055, 'edge falls about half a point from ' + (t - 1) + ' to ' + t + ': ' + ((prev - e) * 100).toFixed(3));
    prev = e;
  }
  var hole = B.rules({ holeCard: true });
  check(B.insurance(hole, [], B.atCount(4, 3)).value < 0 && B.insurance(hole, [], B.atCount(4, 3.5)).value > 0, 'insurance breaks even between +3 and +3.5');
  [['16 v 10', T, 5, T, 'stand', 'hit', 0], ['15 v 10', T, 4, T, 'stand', 'hit', 4], ['10,10 v 5', T, T, 4, 'split', 'stand', 5], ['10,10 v 6', T, T, 5, 'split', 'stand', 4],
   ['10 v 10', 5, 3, T, 'double', 'hit', 4], ['12 v 3', T, 1, 2, 'stand', 'hit', 2], ['12 v 2', T, 1, 1, 'stand', 'hit', 3], ['11 v A', 5, 4, A, 'double', 'hit', 1],
   ['9 v 2', 5, 2, 1, 'double', 'hit', 1], ['10 v A', 5, 3, A, 'double', 'hit', 4], ['9 v 7', 5, 2, 6, 'double', 'hit', 3], ['16 v 9', T, 5, 8, 'stand', 'hit', 5],
   ['13 v 2', T, 2, 1, 'stand', 'hit', -1], ['12 v 4', T, 1, 3, 'stand', 'hit', 0], ['12 v 5', T, 1, 4, 'stand', 'hit', -2], ['12 v 6', T, 1, 5, 'stand', 'hit', -1], ['13 v 3', T, 2, 2, 'stand', 'hit', -2]
  ].forEach(function (x) {
    var got = B.index(hole, x[1], x[2], x[3], x[4], x[5], 4);
    check(got !== null && Math.abs(got - x[6]) <= 2, 'index ' + x[0] + ': engine ' + got + ', published ' + x[6]);
  });
})();

// Module 10 says the no-hole-card game never doubles 10 v 10, 11 v A or 10 v A
// by count: the engine finds no true count from −10 to +10 where it pays.
[[5, 3, T], [5, 4, A], [5, 3, A]].forEach(function (x) {
  check(B.index(B.rules(), x[0], x[1], x[2], 'double', 'hit', 4) === null, 'no hole card: doubling ' + B.handTotal([x[0], x[1]]).total + ' v ' + B.CARDS[x[2]] + ' never pays from −10 to +10');
});

// 13. Playing styles: the strategy table's style is the house edge; no style
// is worth more than the strategy table on any starting hand; playing like
// the dealer against the published figure (Baldwin, Cantey, Maisel and
// McDermott: −5.6%; Thorp: −5.73%), within 5.4% to 6.0% for this game.
(function () {
  var r = B.rules();
  check(near(B.styleEdge(r, 'table'), B.houseEdge(r), 1e-12), 'the strategy table style is the house edge');
  var worse = 0;
  B.starts(r).forEach(function (s) {
    var t = B.styleHand(r, s.a, s.b, s.up, 'table').value;
    ['noDoubles', 'neverBust', 'mimic'].forEach(function (st) { if (B.styleHand(r, s.a, s.b, s.up, st).value > t + 1e-12) worse++; });
  });
  check(worse === 0, 'no style beats the strategy table on any starting hand: ' + worse);
  var mimic = B.styleEdge(r, 'mimic');
  check(mimic > 0.054 && mimic < 0.060, 'playing like the dealer: ' + (mimic * 100).toFixed(2) + '%');
})();

if (failures.length) {
  console.log('Blackjack engine:\n  ' + failures.slice(0, 40).join('\n  ') + (failures.length > 40 ? '\n  …and ' + (failures.length - 40) + ' more' : ''));
  process.exit(1);
}
console.log('blackjack engine: rules, totals, the dealer against a second count, a simulation and the published bust chances, plays against simulation, the strategy table against the published chart, rule effects against the published ones, and insurance');
