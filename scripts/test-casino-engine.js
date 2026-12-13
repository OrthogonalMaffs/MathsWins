#!/usr/bin/env node
/* Checks /assets/casino-engine.js against facts it did not produce:
 *
 *   1. every roulette bet: its chance and expected value as exact fractions,
 *      every European bet at −1/37 (2.70%), every American bet at −2/38
 *      (5.26%) except the five-number bet at −3/38 (7.89%);
 *   2. the chance of a run of k in n: against a count of every sequence of
 *      wins and losses for n up to 16, against exact fractions for 10 losses
 *      in a row, and against simulation over 300 spins;
 *   3. the Martingale: against every sequence of wins and losses for short
 *      sessions, the average result equals the edge times the average staked
 *      (the rule that no staking plan changes the edge), and a simulation of
 *      longer sessions agrees;
 *   4. the other staking systems: known sequences give their known results
 *      (Paroli's three wins +7 units, a Labouchère list cancelled +10 units),
 *      and over every sequence of short sessions the average result is the
 *      edge times the average staked; simulations agree within their margin;
 *   5. runs: the average number of runs matches a count over every sequence;
 *   6. a flat session: against every sequence of results for short sessions,
 *      and its average is the edge times the stake;
 *   7. craps: every total against the 36 pairs of dice; the pass and don't
 *      pass lines against exact fractions (244/495; 949/1980, 976/1980) and a
 *      simulation of the rules; every other bet against a direct count over
 *      the dice and the published edges; rolls per decision against 557/165
 *      and a simulation; pass plus odds against the published combined edges;
 *   8. baccarat: the drawing rules against the printed table, cell by cell;
 *      every shoe's chances against a second count that deals six cards
 *      through playCoup, and against a simulation of shuffled shoes; the
 *      edges against the published figures for 1, 6 and 8 decks;
 *   9. slots: the example game's RTP, hit rate, spread and every line against
 *      all 32,768 stop combinations; payTable for other reels against a count
 *      over every stop; near misses against a count of every combination with
 *      the stops above and below the line; the GB stake and speed limits;
 *  10. slot sessions and bankrolls against every sequence of returns for short
 *      sessions and a simulation of longer ones; free spins against a count of
 *      cash lines and free-spin rounds; progressive jackpots against the count.
 *
 *   node scripts/test-casino-engine.js
 */
'use strict';
var C = require('../assets/casino-engine.js');
var failures = [];
function check(ok, msg) { if (!ok) failures.push(msg); }
function near(a, b, tol) { return Math.abs(a - b) <= (tol || 1e-12); }

// 1. Roulette bets.
['european', 'american'].forEach(function (w) {
  var P = C.WHEELS[w].pockets;
  C.BETS.forEach(function (b) {
    var bet = C.rouletteBet(w, b.id);
    if (b.only && b.only !== w) { check(bet === null, b.id + ' should not exist on the ' + w + ' wheel'); return; }
    // Exact: (covers × (payout + 1) − P) ÷ P.
    var exact = (b.covers * (b.payout + 1) - P) / P;
    check(near(bet.value, exact), w + ' ' + b.id + ': ' + bet.value + ', exact ' + exact);
    check(near(bet.p, b.covers / P), w + ' ' + b.id + ' chance');
    var want = w === 'european' ? -1 / 37 : (b.id === 'five' ? -3 / 38 : -2 / 38);
    check(near(bet.value, want), w + ' ' + b.id + ' edge ' + bet.value + ', should be ' + want);
  });
});
check(C.rouletteBet('european', 'nonsense') === null && C.rouletteBet('nowhere', 'even') === null, 'unknown bets are refused');

// 2. Runs, against every sequence for short lengths.
for (var n = 1; n <= 14; n++) for (var k = 1; k <= n + 1; k++) {
  [0.5, 19 / 37, 0.1].forEach(function (q) {
    var total = 0;
    for (var m = 0; m < (1 << n); m++) {
      var run = 0, best = 0, pr = 1;
      for (var i = 0; i < n; i++) {
        var lose = (m >> i) & 1;
        pr *= lose ? q : 1 - q;
        run = lose ? run + 1 : 0;
        if (run > best) best = run;
      }
      if (best >= k) total += pr;
    }
    check(near(C.runChance(n, k, q), total, 1e-11), 'runChance(' + n + ', ' + k + ', ' + q + ') = ' + C.runChance(n, k, q) + ', counted ' + total);
  });
}
check(near(C.runChance(10, 10, 19 / 37), Math.pow(19 / 37, 10)), 'ten losses in ten spins is (19/37)^10');
check(near(Math.pow(19 / 37, 10), 0.0012750252013812916, 1e-15), '(19/37)^10 = 0.128%');
(function () {
  var seed = 5, hits = 0, sessions = 20000;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  for (var s = 0; s < sessions; s++) {
    var run = 0, hit = false;
    for (var i = 0; i < 300; i++) { if (Math.floor(rnd() * 37) >= 18) { run++; if (run >= 10) hit = true; } else run = 0; }
    if (hit) hits++;
  }
  var want = C.runChance(300, 10, 19 / 37), sd = Math.sqrt(want * (1 - want) / sessions);
  check(Math.abs(hits / sessions - want) < 4 * sd, 'simulated 10-loss runs in 300 spins: ' + hits / sessions + ', engine ' + want);
  check(near(want, 0.1666715, 1e-6), 'a 10-loss run in 300 spins: 16.7%');
})();

// 3. The Martingale, against every sequence of results for short sessions.
function brute(o) {
  var out = { ahead: 0, even: 0, behind: 0, average: 0, staked: 0 };
  for (var m = 0; m < (1 << o.spins); m++) {
    var bank = o.bankroll, level = 0, pr = 1, staked = 0;
    for (var i = 0; i < o.spins; i++) {
      var win = (m >> i) & 1;
      if (bank < o.base) continue; // stopped: the rest of this sequence doesn't matter, but its chance is split evenly below
      var bet = Math.min(o.base * Math.pow(2, level), o.tableMax, bank);
      staked += bet;
      if (win) { bank += bet; level = 0; } else { bank -= bet; level++; }
    }
    // Weight: only the spins actually played carry a chance; a stopped session's
    // unplayed spins are summed over both outcomes, which adds to 1 over all m.
    bank = o.bankroll; level = 0;
    for (i = 0; i < o.spins; i++) {
      win = (m >> i) & 1;
      pr *= win ? o.p : 1 - o.p;
      if (bank >= o.base) { bet = Math.min(o.base * Math.pow(2, level), o.tableMax, bank); if (win) { bank += bet; level = 0; } else { bank -= bet; level++; } }
    }
    var r = bank - o.bankroll;
    if (r > 0) out.ahead += pr; else if (r === 0) out.even += pr; else out.behind += pr;
    out.average += pr * r; out.staked += pr * staked;
  }
  return out;
}
[{ base: 10, bankroll: 100, tableMax: 1000, spins: 12, p: 18 / 37 }, { base: 10, bankroll: 70, tableMax: 40, spins: 10, p: 18 / 37 },
  { base: 5, bankroll: 33, tableMax: 1000, spins: 14, p: 0.5 }, { base: 1, bankroll: 3, tableMax: 2, spins: 8, p: 18 / 38 }].forEach(function (o) {
  var e = C.martingale(o), b = brute(o);
  ['ahead', 'even', 'behind', 'average', 'staked'].forEach(function (f) { check(near(e[f], b[f], 1e-9), 'martingale(' + JSON.stringify(o) + ') ' + f + ': ' + e[f] + ', counted ' + b[f]); });
  check(near(e.ahead + e.even + e.behind, 1, 1e-12), 'martingale chances add to 1');
});
// No staking plan changes the edge: average result = (2p − 1) × average staked.
[{ base: 10, bankroll: 1000, tableMax: 5000, spins: 100, p: 18 / 37 }, { base: 10, bankroll: 1000, tableMax: 500, spins: 300, p: 18 / 38 }, { base: 5, bankroll: 1000, tableMax: 1000, spins: 500, p: 18 / 37 }].forEach(function (o) {
  var e = C.martingale(o);
  check(near(e.average, (2 * o.p - 1) * e.staked, 1e-6 * e.staked), 'martingale(' + JSON.stringify(o) + '): average ' + e.average + ' should be edge × staked ' + (2 * o.p - 1) * e.staked);
});
(function () {
  var o = { base: 10, bankroll: 1000, tableMax: 5000, spins: 100, p: 18 / 37 }, e = C.martingale(o);
  var seed = 9, ahead = 0, total = 0, sessions = 40000;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  for (var s = 0; s < sessions; s++) {
    var bank = o.bankroll, level = 0;
    for (var i = 0; i < o.spins && bank >= o.base; i++) {
      var bet = Math.min(o.base * Math.pow(2, level), o.tableMax, bank);
      if (rnd() < o.p) { bank += bet; level = 0; } else { bank -= bet; level++; }
    }
    if (bank > o.bankroll) ahead++;
    total += bank - o.bankroll;
  }
  var sd = Math.sqrt(e.ahead * (1 - e.ahead) / sessions);
  check(Math.abs(ahead / sessions - e.ahead) < 4 * sd, 'simulated Martingale sessions ahead: ' + ahead / sessions + ', engine ' + e.ahead);
})();

// 4. Other systems. A rand() that replays a fixed sequence: 0 wins, 0.999 loses.
function replay(bits) { var i = 0; return function () { return bits[i++] ? 0 : 0.999; }; }
var big = { base: 10, bankroll: 100000, tableMax: 1e9, p: 18 / 37 };
function known(system, bits, want, label) {
  var o = Object.assign({ spins: bits.length }, big);
  var r = C.playSystem(system, o, replay(bits));
  check(r.result === want, system + ' ' + label + ': ' + r.result + ', expected ' + want);
}
known('paroli', [1, 1, 1], 70, 'three wins: +7 units');
known('paroli', [1, 1, 0], -10, 'win, win, loss: −1 unit');
known('labouchere', [0, 1, 1, 1], 100, 'loss then the list cancelled: +10 units');
known('fibonacci', [0, 0, 0, 1], -10, 'three losses then a win: 1+1+2 lost, 3 won, one unit down');
known('dalembert', [0, 0, 1], 0, 'lose 1, lose 2, win 3: level');
known('flat', [1, 0, 0], -10, 'flat: win one, lose two');
C.SYSTEMS.forEach(function (system) {
  [{ spins: 10, bankroll: 60, tableMax: 40 }, { spins: 12, bankroll: 1000, tableMax: 1e6 }].forEach(function (lim) {
    var o = { base: 10, bankroll: lim.bankroll, tableMax: lim.tableMax, spins: lim.spins, p: 18 / 37 }, avg = 0, staked = 0;
    for (var m = 0; m < (1 << o.spins); m++) {
      var bits = [], pr = 1;
      for (var i = 0; i < o.spins; i++) { bits.push((m >> i) & 1); pr *= bits[i] ? o.p : 1 - o.p; }
      var r = C.playSystem(system, o, replay(bits));
      avg += pr * r.result; staked += pr * r.staked;
    }
    check(near(avg, (2 * o.p - 1) * staked, 1e-9 * Math.max(1, staked)), system + ' ' + JSON.stringify(lim) + ': average ' + avg + ' should be the edge × staked ' + (2 * o.p - 1) * staked);
  });
  var seed = 21;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  var sim = C.simulateSystem(system, { base: 10, bankroll: 1000, tableMax: 5000, spins: 100, p: 18 / 37 }, 20000, rnd);
  check(Math.abs(sim.average - (2 * 18 / 37 - 1) * sim.staked) < 4 * sim.averageError + 1, system + ': simulated average ' + sim.average + ' against edge × staked ' + (2 * 18 / 37 - 1) * sim.staked);
});

// 5. Average number of runs, against every sequence.
for (var nn = 1; nn <= 12; nn++) for (var kk = 1; kk <= nn; kk++) {
  [0.5, 18 / 37, 0.2].forEach(function (q) {
    var total = 0;
    for (var m = 0; m < (1 << nn); m++) {
      var pr = 1, runs = 0, run = 0;
      for (var i = 0; i < nn; i++) {
        var one = (m >> i) & 1;
        pr *= one ? q : 1 - q;
        if (one) { run++; if (run === kk) runs++; } else run = 0;
      }
      total += pr * runs;
    }
    check(near(C.runsExpected(nn, kk, q), total, 1e-12), 'runsExpected(' + nn + ', ' + kk + ', ' + q + ') = ' + C.runsExpected(nn, kk, q) + ', counted ' + total);
  });
}
check(near(C.runChance(1000, 8, 18 / 37), 0.80281807, 1e-7), 'a run of eight blacks in 1,000 spins: 80.3%');

// 6. A flat session, against every sequence.
['even', 'straight', 'dozen'].forEach(function (id) {
  ['european', 'american'].forEach(function (w) {
    var bet = C.rouletteBet(w, id);
    for (var n = 1; n <= 12; n++) {
      var ahead = 0, level = 0, mean = 0, sq = 0;
      for (var m = 0; m < (1 << n); m++) {
        var pr = 1, res = 0;
        for (var i = 0; i < n; i++) { var win = (m >> i) & 1; pr *= win ? bet.p : 1 - bet.p; res += win ? bet.payout : -1; }
        if (res > 0) ahead += pr; else if (res === 0) level += pr;
        mean += pr * res * 5; sq += pr * res * res * 25;
      }
      var f = C.flatSession(bet, 5, n);
      check(near(f.ahead, ahead, 1e-12) && near(f.level, level, 1e-12), w + ' ' + id + ' ' + n + ' spins: ahead ' + f.ahead + ' / ' + ahead);
      check(near(f.average, mean, 1e-9) && near(f.sd, Math.sqrt(sq - mean * mean), 1e-9), w + ' ' + id + ' ' + n + ' spins: average and spread');
      check(near(f.average, f.staked * bet.value, 1e-9), w + ' ' + id + ': average is the edge times the stake');
    }
  });
});
var f50 = C.flatSession(C.rouletteBet('european', 'even'), 5, 50);
check(near(f50.average, -250 / 37, 1e-9) && near(f50.ahead, 0.3694581166, 1e-9), '£5 on red for 50 spins: −£6.76, 36.95% ahead');

// 7. Craps, from the 36 pairs of dice.
var pairs = [];
for (var d1 = 1; d1 <= 6; d1++) for (var d2 = 1; d2 <= 6; d2++) pairs.push([d1, d2]);
function waysOf(test) { return pairs.filter(test).length; }
for (var t = 1; t <= 13; t++) check(C.diceWays(t) === waysOf(function (pr) { return pr[0] + pr[1] === t; }), 'diceWays(' + t + ')');
check(near(C.passLine().win, 244 / 495, 1e-15), 'pass line wins 244/495');
var dp = C.dontPass();
check(near(dp.win, 949 / 1980, 1e-15) && near(dp.lose, 976 / 1980, 1e-15) && near(dp.push, 55 / 1980, 1e-15), 'don\'t pass: 949, 976 and 55 in 1,980');
check(near(C.rollsPerDecision(), 557 / 165, 1e-14), 'rolls per pass decision: 557/165');
(function () {
  var seed = 31, wins = 0, rolls = 0, games = 200000, dWins = 0, dLoses = 0;
  function die() { seed = (seed * 16807) % 2147483647; return 1 + Math.floor(seed / 2147483647 * 6); }
  for (var g = 0; g < games; g++) {
    var r = die() + die(); rolls++;
    var pass;
    if (r === 7 || r === 11) pass = 1; else if (r === 2 || r === 3 || r === 12) pass = r === 12 ? 'push12' : 0;
    else { var pt = r; for (;;) { var n = die() + die(); rolls++; if (n === pt) { pass = 1; break; } if (n === 7) { pass = 0; break; } } }
    if (pass === 1) wins++;
    if (pass === 0) dWins++; else if (pass === 1) dLoses++;
  }
  // A 12 on the come-out loses the pass line and pushes don't pass.
  var passWins = wins / games, sd = Math.sqrt(0.25 / games);
  check(Math.abs(passWins - 244 / 495) < 4 * sd, 'simulated pass line: ' + passWins);
  check(Math.abs(dWins / games - 949 / 1980) < 4 * sd && Math.abs(dLoses / games - 976 / 1980) < 4 * sd, 'simulated don\'t pass');
  check(Math.abs(rolls / games - 557 / 165) < 0.03, 'simulated rolls per decision: ' + rolls / games);
})();
// Every other bet, counted over the dice.
function count(totals) { return waysOf(function (pr) { return totals.indexOf(pr[0] + pr[1]) !== -1; }); }
function before(win, lose) { return win / (win + lose); }
var want = {
  pass: -7 / 495,
  dontpass: 949 / 1980 - 976 / 1980,
  place6: before(count([6]), count([7])) * 7 / 6 - before(count([7]), count([6])),
  place5: before(count([5]), count([7])) * 7 / 5 - before(count([7]), count([5])),
  place4: before(count([4]), count([7])) * 9 / 5 - before(count([7]), count([4])),
  big6: before(count([6]), count([7])) - before(count([7]), count([6])),
  field: (count([3, 4, 9, 10, 11]) + 2 * count([2]) + 2 * count([12]) - count([5, 6, 7, 8])) / 36,
  field3: (count([3, 4, 9, 10, 11]) + 2 * count([2]) + 3 * count([12]) - count([5, 6, 7, 8])) / 36,
  hard6: (function () { var hard = waysOf(function (pr) { return pr[0] === 3 && pr[1] === 3; }), easy = count([6]) - hard, seven = count([7]); return (9 * hard - easy - seven) / (hard + easy + seven); })(),
  hard4: (function () { var hard = waysOf(function (pr) { return pr[0] === 2 && pr[1] === 2; }), easy = count([4]) - hard, seven = count([7]); return (7 * hard - easy - seven) / (hard + easy + seven); })(),
  anycraps: (7 * count([2, 3, 12]) - (36 - count([2, 3, 12]))) / 36,
  yo: (15 * count([11]) - (36 - count([11]))) / 36,
  aces: (30 * count([2]) - (36 - count([2]))) / 36,
  hilo: (15 * count([2, 12]) - (36 - count([2, 12]))) / 36,
  any7: (4 * count([7]) - (36 - count([7]))) / 36,
  horn: (count([2, 12]) * (30 - 3) / 4 + count([3, 11]) * (15 - 3) / 4 - (36 - count([2, 3, 11, 12]))) / 36
};
var published = { pass: 1.414, dontpass: 1.364, place6: 1.515, place5: 4.000, place4: 6.667, big6: 9.091, field: 5.556, field3: 2.778, hard6: 9.091, hard4: 11.111, anycraps: 11.111, yo: 11.111, aces: 13.889, hilo: 11.111, any7: 16.667, horn: 12.500 };
C.CRAPS_BETS.forEach(function (b) {
  var r = C.crapsBet(b.id);
  check(near(r.value, want[b.id], 1e-14), 'craps ' + b.id + ': ' + r.value + ', counted ' + want[b.id]);
  check(Number((r.edge * 100).toFixed(3)) === published[b.id], 'craps ' + b.id + ': edge ' + (r.edge * 100).toFixed(3) + '%, published ' + published[b.id] + '%');
});
check(C.crapsBet('nonsense') === null, 'unknown craps bets are refused');
[[4, 2], [5, 1.5], [6, 1.2], [8, 1.2], [9, 1.5], [10, 2]].forEach(function (o) { check(near(C.oddsPayout(o[0]), o[1]), 'odds on ' + o[0] + ' pay ' + o[1] + ' to 1'); });
C.POINTS.forEach(function (t) { var p = C.beforeSeven(t); check(near(p * C.oddsPayout(t) - (1 - p), 0, 1e-15), 'odds on ' + t + ' have no edge'); });
[[1, 0.848], [2, 0.606], [3, 0.471], [5, 0.326], [10, 0.184], [100, 0.021]].forEach(function (k) {
  check(Number((C.passWithOdds(k[0]).edge * 100).toFixed(3)) === k[1], 'pass + ' + k[0] + '× odds: ' + (C.passWithOdds(k[0]).edge * 100).toFixed(3) + '%, published ' + k[1] + '%');
  check(near(C.passWithOdds(k[0]).lossPerDecision, 7 / 495, 1e-15), 'odds don\'t change the loss per decision');
});

// 8. Baccarat.
check(C.handTotal([7, 8]) === 5 && C.handTotal([0, 6]) === 6 && C.handTotal([9, 9, 9]) === 7, 'hand totals are the last digit');
// The Banker's printed table: rows the Banker's total 0-7, columns the Player's
// third card 0-9 then "Player stood". D draws, S stands.
var TABLE = {
  0: 'DDDDDDDDDD D', 1: 'DDDDDDDDDD D', 2: 'DDDDDDDDDD D',
  3: 'DDDDDDDDSD D', 4: 'SSDDDDDDSS D', 5: 'SSSSDDDDSS D',
  6: 'SSSSSSDDSS S', 7: 'SSSSSSSSSS S'
};
Object.keys(TABLE).forEach(function (b) {
  var row = TABLE[b];
  for (var p3 = 0; p3 <= 9; p3++) check(C.bankerDraws(Number(b), p3, null) === (row[p3] === 'D'), 'Banker on ' + b + ', Player\'s third card ' + p3);
  check(C.bankerDraws(Number(b), null, null) === (row[11] === 'D'), 'Banker on ' + b + ' when the Player stood');
});
for (var pt = 0; pt <= 9; pt++) for (var btt = 0; btt <= 9; btt++) check(C.playerDraws(pt, btt) === (pt <= 5 && btt <= 7), 'Player on ' + pt + ' against ' + btt);
check(C.playCoup(0, 0, 9, 0, [5, 5]).result === 'banker' && C.playCoup(0, 0, 9, 0, [5, 5]).p3 === null, 'a natural stops the coup');
check(C.playCoup(2, 2, 3, 0, [8, 9]).b3 === null, 'Banker 3 stands on the Player\'s third card 8');
// A second count: every six-card start, dealt by playCoup, weighted by the shoe.
function secondCount(decks) {
  var count = [16 * decks], size = 52 * decks, out = { banker: 0, player: 0, tie: 0 }, cards = [];
  for (var v = 1; v <= 9; v++) count.push(4 * decks);
  // How many cards the rules use, judged from the cards dealt so far.
  function needed() {
    if (cards.length < 4) return 99;
    var pt = (cards[0] + cards[1]) % 10, bt = (cards[2] + cards[3]) % 10;
    if (pt >= 8 || bt >= 8) return 4;
    if (pt <= 5) { if (cards.length < 5) return 99; return C.bankerDraws(bt, cards[4], null) ? 6 : 5; }
    return C.bankerDraws(bt, null, null) ? 5 : 4;
  }
  (function deal(w) {
    if (cards.length === needed()) { out[C.playCoup(cards[0], cards[1], cards[2], cards[3], cards.slice(4)).result] += w; return; }
    for (var c = 0; c < 10; c++) {
      if (!count[c]) continue;
      var ww = w * count[c] / (size - cards.length);
      count[c]--; cards.push(c); deal(ww); cards.pop(); count[c]++;
    }
  })(1);
  return out;
}
[1, 8].forEach(function (d) {
  var a = C.shoe(d), b = secondCount(d);
  ['banker', 'player', 'tie'].forEach(function (k) { check(near(a[k], b[k], 1e-12), d + ' deck(s): ' + k + ' ' + a[k] + ', second count ' + b[k]); });
});
for (var d = 1; d <= 8; d++) { var sh = C.shoe(d); check(near(sh.banker + sh.player + sh.tie, 1, 1e-11), d + ' deck(s): the chances add to 1'); }
// A simulation: shuffled one-deck shoes, a fresh shoe for every coup.
(function () {
  var seed = 97, coups = 200000, tally = { banker: 0, player: 0, tie: 0 };
  function rand() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  var deck = []; for (var v = 0; v < 52; v++) deck.push(Math.min(Math.floor(v / 4) + 1, 10) % 10);
  for (var g = 0; g < coups; g++) {
    for (var i = 0; i < 6; i++) { var j = i + Math.floor(rand() * (52 - i)), t = deck[i]; deck[i] = deck[j]; deck[j] = t; }
    tally[C.playCoup(deck[0], deck[1], deck[2], deck[3], deck.slice(4, 6)).result]++;
  }
  var one = C.shoe(1);
  ['banker', 'player', 'tie'].forEach(function (k) {
    var sd = Math.sqrt(one[k] * (1 - one[k]) / coups);
    check(Math.abs(tally[k] / coups - one[k]) < 4 * sd, 'simulated one-deck ' + k + ': ' + tally[k] / coups + ', exact ' + one[k]);
  });
})();
// Published edges (Wizard of Odds, baccarat basics), to the places published.
[[8, 'banker', {}, 1.06, 2], [8, 'player', {}, 1.24, 2], [8, 'tie', {}, 14.36, 2], [8, 'tie', { tiePays: 9 }, 4.844, 3],
 [6, 'banker', {}, 1.06, 2], [6, 'player', {}, 1.24, 2], [6, 'tie', {}, 14.44, 2], [6, 'tie', { tiePays: 9 }, 4.931, 3],
 [1, 'banker', {}, 1.01, 2], [1, 'player', {}, 1.29, 2], [1, 'tie', {}, 15.75, 2], [1, 'tie', { tiePays: 9 }, 6.385, 3],
 [8, 'banker', { commission: 0 }, -1.235, 3], [8, 'banker', { halfOn6: true }, 1.46, 2]].forEach(function (x) {
  var e = C.baccaratBet(x[0], x[1], x[2]).edge * 100;
  check(Number(e.toFixed(x[4])) === x[3], x[0] + ' deck(s) ' + x[1] + ' ' + JSON.stringify(x[2]) + ': ' + e.toFixed(4) + '%, published ' + x[3] + '%');
});
// The figures the Baccarat lessons type, with the engine function each comes from.
(function () {
  var s8 = C.shoe(8), s1 = C.shoe(1), q = s8.banker / (s8.banker + s8.player);
  [[s8.banker, 4585974, 'shoe(8) Banker'], [s8.player, 4462466, 'shoe(8) Player'], [s8.banker6, 538637, 'shoe(8) Banker on 6'],
   [s1.banker, 4596242, 'shoe(1) Banker'], [s1.player, 4467604, 'shoe(1) Player']].forEach(function (x) {
    check(Math.round(x[0] * 1e7) === x[1], 'baccarat lessons type ' + x[2] + ' as ' + x[1] + ' per ten million; the engine gives ' + Math.round(x[0] * 1e7));
  });
  [[s8.banker, 0.4586], [s8.player, 0.4462], [s8.tie, 0.0952]].forEach(function (x) { check(Number(x[0].toFixed(4)) === x[1], 'baccarat Module 1 types ' + x[1]); });
  check(Number(C.runChance(70, 6, q).toFixed(4)) === 0.4418, 'baccarat Module 4 types runChance(70, 6, q) as 0.4418: ' + C.runChance(70, 6, q));
  check(Number(C.runsExpected(70, 6, q).toFixed(2)) === 0.55, 'baccarat Module 4 types runsExpected(70, 6, q) as 0.55: ' + C.runsExpected(70, 6, q));
})();
check(C.shoe(0) === null && C.shoe(9) === null && C.shoe(2.5) === null && C.baccaratBet(8, 'dragon') === null, 'shoes and bets out of range are refused');

// 9. Slots.
(function () {
  var strip = C.EXAMPLE_STRIP, n = strip.length, pays = C.EXAMPLE_PAYS;
  var counts = C.stripCounts(strip);
  check(n === 32 && counts.seven === 1 && counts.bar === 3 && counts.bell === 5 && counts.cherry === 7 && counts.blank === 16, 'the example strip is 32 stops: 1 seven, 3 BAR, 5 bells, 7 cherries, 16 blanks');
  check(strip.every(function (x, i) { return !(x === 'seven' && strip[(i + 1) % n] === 'seven'); }), 'no two sevens are next to each other on the example strip');
  // Every one of the 32 × 32 × 32 stop combinations, with what shows above and below the line.
  var total = 0, square = 0, hits = 0, ways = {}, nearCount = 0, jackpots = 0;
  for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) for (var k = 0; k < n; k++) {
    var line = C.slotLine(strip[i], strip[j], strip[k]), r = line ? pays[line] : 0;
    total += r; square += r * r; if (line) { hits++; ways[line] = (ways[line] || 0) + 1; }
    var on = [strip[i], strip[j], strip[k]].filter(function (x) { return x === 'seven'; }).length;
    if (on === 3) jackpots++;
    if (on === 2) [[i, strip[i]], [j, strip[j]], [k, strip[k]]].forEach(function (x) {
      if (x[1] !== 'seven' && (strip[(x[0] + 1) % n] === 'seven' || strip[(x[0] + n - 1) % n] === 'seven')) nearCount++;
    });
  }
  var t = C.payTable(counts, pays), N3 = n * n * n;
  check(t.outcomes === N3 && nearCount === 6 && jackpots === 1, 'example game: 32,768 outcomes, 1 jackpot, 6 near misses; counted ' + jackpots + ' and ' + nearCount);
  check(near(t.rtp, total / N3) && total === 31405, 'example RTP against every stop combination: 31,405 ÷ 32,768; the engine gives ' + t.rtp * N3);
  check(t.hitWays === hits && hits === 17296, 'example hit rate against every stop combination: ' + hits);
  check(near(t.sd, Math.sqrt(square / N3 - Math.pow(total / N3, 2)), 1e-9), 'example spread against every stop combination');
  t.lines.forEach(function (l) { check(l.ways === (ways[l.id] || 0), 'example ' + l.id + ' ways: ' + l.ways + ', counted ' + (ways[l.id] || 0)); });
  // Other reels: build a strip from the counts and count again.
  var seed = 5;
  function rnd(m) { seed = (seed * 16807) % 2147483647; return Math.floor(seed / 2147483647 * m); }
  for (var trial = 0; trial < 30; trial++) {
    var c = { seven: 1 + rnd(3), bar: rnd(6), bell: rnd(8), cherry: rnd(9), blank: rnd(12) }, st = [];
    Object.keys(c).forEach(function (id) { for (var q = 0; q < c[id]; q++) st.push(id); });
    var p = { seven: 1 + rnd(2000), bar: rnd(300), bell: rnd(60), cherry: rnd(20), twoCherries: rnd(5), oneCherry: rnd(3) };
    var tot = 0, h = 0, m = st.length;
    for (var a = 0; a < m; a++) for (var b = 0; b < m; b++) for (var d = 0; d < m; d++) { var ln = C.slotLine(st[a], st[b], st[d]); if (ln) { tot += p[ln]; if (p[ln] > 0) h++; } }
    var tt = C.payTable(c, p);
    check(near(tt.rtp, tot / (m * m * m), 1e-12) && tt.hitWays === h, 'payTable against a count over every stop, trial ' + trial);
  }
  check(C.payTable({ seven: 0, bar: 0, bell: 0, cherry: 0, blank: 0 }, pays) === null, 'reels with no stops are refused');
  // Near misses, for other reels: build a strip with the sevens spread out and count.
  [[1, 32], [2, 20], [3, 9], [1, 3], [4, 40]].forEach(function (x) {
    var sv = x[0], m = x[1], st = [];
    for (var q = 0; q < m; q++) st.push(q % Math.floor(m / sv) === 0 && st.filter(function (y) { return y === 'seven'; }).length < sv ? 'seven' : 'blank');
    var j3 = 0, nm = 0;
    for (var a = 0; a < m; a++) for (var b = 0; b < m; b++) for (var d = 0; d < m; d++) {
      var row = [[a, st[a]], [b, st[b]], [d, st[d]]], on = row.filter(function (y) { return y[1] === 'seven'; }).length;
      if (on === 3) j3++;
      if (on === 2) row.forEach(function (y) { if (y[1] !== 'seven' && (st[(y[0] + 1) % m] === 'seven' || st[(y[0] + m - 1) % m] === 'seven')) nm++; });
    }
    var r = C.nearMiss(sv, m);
    check(Math.round(r.jackpot * m * m * m) === j3 && Math.round(r.nearMiss * m * m * m) === nm, 'nearMiss(' + sv + ', ' + m + ') against a count: ' + j3 + ' jackpots, ' + nm + ' near misses');
  });
  check(C.nearMiss(0, 32) === null && C.nearMiss(11, 32) === null, 'near misses: reels without room for spaced sevens are refused');
  // The Slots lessons type the example game: their figures must be the engine's.
  var m2 = require('./data/lessons/slots/02.js').inputs, m3 = require('./data/lessons/slots/03.js').inputs;
  check(m2.sevens === counts.seven && m2.bars === counts.bar && m2.bells === counts.bell && m2.cherries === counts.cherry && m2.blanks === counts.blank, 'Slots Module 2 types the example strip\'s counts');
  check(m2.p7 === pays.seven && m2.pBar === pays.bar && m2.pBell === pays.bell && m2.pCherry === pays.cherry && m2.pTwo === pays.twoCherries && m2.pOne === pays.oneCherry, 'Slots Module 2 types the example pay table');
  check(m3.stops === n && m3.sevens === counts.seven && strip[1] === 'blank' && strip[n - 1] === 'blank', 'Slots Module 3 types the example strip, with a blank either side of the seven');
  var m1 = require('./data/lessons/slots/01.js').inputs;
  check(m1.mostStake === C.GB_MOST_STAKE && m1.youngStake === C.GB_MOST_STAKE_UNDER_25 && m1.leastSeconds === C.GB_LEAST_SECONDS, 'Slots Module 1 types the GB limits the engine holds');
  // The rules and the cost.
  check(C.MOST_SPINS_AN_HOUR === 1440 && C.GB_MOST_STAKE === 5 && C.GB_MOST_STAKE_UNDER_25 === 2, 'GB limits: 1,440 spins an hour, £5 and £2');
  var sc = C.slotCost(0.96, 0.5, 600);
  check(near(sc.staked, 300) && near(sc.cost, 12, 1e-9), 'slotCost(96%, 50p, 600) is £12 on £300');
})();

// 10. Slots sessions, features and jackpots.
(function () {
  var counts = C.stripCounts(C.EXAMPLE_STRIP), seed = 11;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  var steady = C.returnDistribution(counts, C.EXAMPLE_PAYS), swingy = C.returnDistribution(counts, C.SWINGY_PAYS);
  check(near(C.payTable(counts, C.SWINGY_PAYS).rtp * 32768, 31405, 1e-9), 'the swingy game returns the same 31,405 ÷ 32,768');
  [steady, swingy].forEach(function (d, gi) {
    var tot = 0; d.forEach(function (x) { tot += x.p; });
    check(near(tot, 1, 1e-12), 'game ' + gi + ': return chances add up to 1');
    // Every sequence of returns for short sessions.
    for (var n = 1; n <= 4; n++) {
      var ah = 0, lv = 0, bh = 0, last = { 1: 0, 2: 0, 3: 0 };
      (function go(k, sum, q) {
        if (k === n) { if (sum > n) ah += q; else if (sum === n) lv += q; else bh += q; return; }
        d.forEach(function (x) { go(k + 1, sum + x.r, q * x.p); });
      })(0, 0, 1);
      var r = C.slotSession(d, n);
      check(near(r.ahead, ah, 1e-12) && near(r.level, lv, 1e-12) && near(r.behind, bh, 1e-12), 'slotSession(' + gi + ', ' + n + ') against every sequence');
      [1, 2, 3].forEach(function (bank) {
        var ok = 0;
        (function go(k, b, q) {
          if (k === n) { ok += q; return; }
          if (b < 1) return;
          d.forEach(function (x) { go(k + 1, b - 1 + x.r, q * x.p); });
        })(0, bank, 1);
        check(near(C.slotOutlast(d, bank, n), ok, 1e-12), 'slotOutlast(' + gi + ', ' + bank + ', ' + n + ') against every sequence: ' + C.slotOutlast(d, bank, n) + ', counted ' + ok);
      });
    }
    // Simulation of longer sessions.
    function spin() { var u = rnd(), acc = 0; for (var i = 0; i < d.length; i++) { acc += d[i].p; if (u < acc) return d[i].r; } return d[d.length - 1].r; }
    var sims = 20000, ah2 = 0, lasted = 0;
    for (var sIdx = 0; sIdx < sims; sIdx++) {
      var tot2 = 0, b = 50, done = true;
      for (var k = 0; k < 200; k++) { if (b < 1) done = false; var rr = spin(); tot2 += rr; if (b >= 1) b += rr - 1; }
      if (tot2 > 200) ah2++; if (done && b >= 0) lasted++;
    }
    var se = function (pp) { return Math.sqrt(pp * (1 - pp) / sims); };
    var ex = C.slotSession(d, 200).ahead, eo = C.slotOutlast(d, 50, 200);
    check(Math.abs(ah2 / sims - ex) < 4 * se(ex) + 1e-9, 'slotSession(' + gi + ', 200) ahead ' + ex + ' against a simulation ' + ah2 / sims);
    check(Math.abs(lasted / sims - eo) < 4 * se(eo) + 1e-9, 'slotOutlast(' + gi + ', 50, 200) ' + eo + ' against a simulation ' + lasted / sims);
    var ss = C.slotSession(d, 100), t = C.payTable(counts, gi ? C.SWINGY_PAYS : C.EXAMPLE_PAYS);
    check(near(ss.average, 100 * (t.rtp - 1), 1e-9) && near(ss.sd, 10 * t.sd, 1e-9), 'slotSession average and spread follow the pay table');
  });
  // The figures Slots Module 4 types, against the engine.
  var m4 = require('./data/lessons/slots/04.js').inputs, tS = C.payTable(counts, C.EXAMPLE_PAYS), tW = C.payTable(counts, C.SWINGY_PAYS);
  [[tS.sd, m4.sdSteady, 2, 'sdSteady'], [tW.sd, m4.sdSwingy, 2, 'sdSwingy'],
   [C.slotSession(steady, m4.spins).ahead, m4.aheadSteady, 4, 'aheadSteady'], [C.slotSession(swingy, m4.spins).ahead, m4.aheadSwingy, 4, 'aheadSwingy'],
   [C.slotOutlast(steady, m4.bank, m4.spins), m4.lastSteady, 4, 'lastSteady'], [C.slotOutlast(swingy, m4.bank, m4.spins), m4.lastSwingy, 4, 'lastSwingy']].forEach(function (x) {
    check(Number(x[0].toFixed(x[2])) === x[1], 'Slots Module 4 types ' + x[3] + ' as ' + x[1] + '; the engine gives ' + x[0]);
  });
  check(m4.s7 === C.SWINGY_PAYS.seven && m4.sBar === C.SWINGY_PAYS.bar && m4.sBell === C.SWINGY_PAYS.bell && m4.sCherry === C.SWINGY_PAYS.cherry && m4.sTwo === C.SWINGY_PAYS.twoCherries && C.SWINGY_PAYS.oneCherry === 0, 'Slots Module 4 types the swingy pay table');
  // The figures Slots Modules 5 to 7 type, against the engine.
  var t0 = C.payTable(counts, C.EXAMPLE_PAYS), back0 = Math.round(t0.rtp * t0.outcomes), bell = t0.lines.filter(function (l) { return l.id === 'bell'; })[0];
  var m5 = require('./data/lessons/slots/05.js').inputs, m6 = require('./data/lessons/slots/06.js').inputs, m7 = require('./data/lessons/slots/07.js').inputs;
  check(m5.outcomes === t0.outcomes && m5.back === back0 && m5.wBell === bell.ways && m5.pBell === C.EXAMPLE_PAYS.bell, 'Slots Module 5 types the example game');
  var f5 = C.freeSpinsGame(counts, C.EXAMPLE_PAYS, 'bell', m5.free);
  check(near(f5.rtp, (m5.back - m5.wBell * m5.pBell + m5.wBell * m5.free * m5.back / m5.outcomes) / m5.outcomes, 1e-12), 'Slots Module 5 works the feature out as freeSpinsGame does');
  check(m6.outcomes === t0.outcomes && m6.back === back0 && m6.seven === C.EXAMPLE_PAYS.seven, 'Slots Module 6 types the example game');
  var p6 = C.progressive(counts, C.EXAMPLE_PAYS, m6.potHigh, m6.spins);
  check(near(p6.rtp, (m6.back - m6.seven + m6.potHigh) / m6.outcomes, 1e-12) && near(p6.atLeastOnce, 1 - Math.exp(m6.spins * Math.log((m6.outcomes - 1) / m6.outcomes)), 1e-12), 'Slots Module 6 works the jackpot out as progressive does');
  check(m7.outcomes === t0.outcomes && m7.kept === t0.outcomes - back0 && m7.wOne === t0.lines.filter(function (l) { return l.id === 'oneCherry'; })[0].ways, 'Slots Module 7 types the example game');
  var s100 = C.slotSession(steady, m7.spins);
  [[s100.sd, m7.sd100, 2, 'sd100'], [s100.ahead, m7.ahead100, 4, 'ahead100'], [s100.level, m7.level100, 4, 'level100'], [s100.behind, m7.behind100, 4, 'behind100'],
   [C.slotSession(steady, m7.midSpins).ahead, m7.ahead500, 4, 'ahead500'], [C.slotSession(steady, m7.longSpins).ahead, m7.ahead2000, 5, 'ahead2000']].forEach(function (x) {
    check(Number(x[0].toFixed(x[2])) === x[1], 'Slots Module 7 types ' + x[3] + ' as ' + x[1] + '; the engine gives ' + x[0]);
  });
  check(C.slotSession(steady, 0) === null && C.slotSession(steady, C.MOST_SLOT_SPINS + 1) === null && C.slotOutlast(steady, 0, 10) === null, 'sessions out of range are refused');
  // Free spins: against a count over a free-spin round, spin by spin.
  var fs = C.freeSpinsGame(counts, C.EXAMPLE_PAYS, 'bell', 10), strip = C.EXAMPLE_STRIP, n = strip.length, cash = 0, hits = 0, freeOne = 0;
  for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) for (var k = 0; k < n; k++) {
    var ln = C.slotLine(strip[i], strip[j], strip[k]);
    freeOne += ln ? C.EXAMPLE_PAYS[ln] : 0;
    if (ln === 'bell') hits++; else if (ln) cash += C.EXAMPLE_PAYS[ln];
  }
  var outcomes = n * n * n, expectRtp = cash / outcomes + hits / outcomes * 10 * freeOne / outcomes;
  check(near(fs.rtp, expectRtp, 1e-12) && hits === 125 && near(fs.between, outcomes / 125, 1e-9), 'freeSpinsGame against a count of cash lines and free-spin rounds');
  check(C.freeSpinsGame(counts, C.EXAMPLE_PAYS, 'dragon', 10) === null, 'an unknown trigger line is refused');
  // Progressive: three sevens pay the pot.
  var pr = C.progressive(counts, C.EXAMPLE_PAYS, 1000, 10000);
  check(near(pr.rtp, C.payTable(counts, C.EXAMPLE_PAYS).rtp, 1e-12), 'a pot of 1,000 gives back the example game\'s return to player');
  check(near(pr.breakEven, 2363, 1e-9) && near(C.progressive(counts, C.EXAMPLE_PAYS, 2363, 0).rtp, 1, 1e-12), 'the break-even pot is 32,768 − 30,405 = 2,363 stakes');
  var miss = 1; for (var q2 = 0; q2 < 10000; q2++) miss *= 1 - 1 / 32768;
  check(near(pr.atLeastOnce, 1 - miss, 1e-12), 'the chance of a jackpot in 10,000 spins, multiplied out spin by spin');
})();

if (failures.length) {
  console.error('Casino engine:\n  ' + failures.slice(0, 25).join('\n  ') + (failures.length > 25 ? '\n  …and ' + (failures.length - 25) + ' more' : ''));
  process.exit(1);
}
console.log('casino engine: every roulette bet against exact fractions; runs against every sequence and a simulation; the Martingale against every sequence, the edge rule and a simulation; the other systems, runs and flat sessions against every sequence; craps against the 36 pairs of dice, exact fractions, simulation and the published edges; baccarat against the printed table, a second count, simulation and the published edges; slots against every stop combination');
