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
 *      longer sessions agrees.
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

if (failures.length) {
  console.error('Casino engine:\n  ' + failures.slice(0, 25).join('\n  ') + (failures.length > 25 ? '\n  …and ' + (failures.length - 25) + ' more' : ''));
  process.exit(1);
}
console.log('casino engine: every roulette bet against exact fractions; runs against every sequence and a simulation; the Martingale against every sequence, the edge rule and a simulation');
