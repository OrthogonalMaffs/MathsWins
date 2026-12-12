/* MathsWins casino engine: the one place the arithmetic of roulette, craps
 * and baccarat is done.
 *
 * Used by the casino tools (/assets/casino-tools.js) in the browser, and by
 * scripts/test-casino-engine.js in Node, which checks it against brute-force
 * counts, exact fractions and simulation. No DOM, no storage, no network. It
 * grows with the courses: each contract adds what its modules' tools need,
 * with its tests. Roulette Modules 1–2: the wheels and every bet on them, a
 * bet's expected value, the chance of a run of losses, and a Martingale session
 * worked out exactly. Roulette Modules 3–5: other staking systems played out
 * at random, runs of one outcome, and a flat-betting session worked out
 * exactly from the binomial distribution.
 */
(function (root) {
  'use strict';

  // --- Bets ------------------------------------------------------------------
  // A bet that wins `payout` times the stake (plus the stake back) with chance
  // p, and loses the stake otherwise: its average result per £1 staked.
  function betValue(p, payout) { return p * payout - (1 - p); }

  // --- Roulette ---------------------------------------------------------------
  // European: 0 and 1–36, 37 pockets. American: 0, 00 and 1–36, 38 pockets.
  var WHEELS = {
    european: { name: 'European (single zero)', pockets: 37 },
    american: { name: 'American (double zero)', pockets: 38 }
  };
  // Every inside and outside bet: the numbers it covers and what it pays.
  // The five-number bet (0, 00, 1, 2, 3) exists only on the American wheel.
  var BETS = [
    { id: 'straight', name: 'Straight up (one number)', covers: 1, payout: 35 },
    { id: 'split', name: 'Split (two numbers)', covers: 2, payout: 17 },
    { id: 'street', name: 'Street (three numbers)', covers: 3, payout: 11 },
    { id: 'corner', name: 'Corner (four numbers)', covers: 4, payout: 8 },
    { id: 'five', name: 'Five numbers (0, 00, 1, 2, 3)', covers: 5, payout: 6, only: 'american' },
    { id: 'line', name: 'Six line (six numbers)', covers: 6, payout: 5 },
    { id: 'dozen', name: 'Dozen or column (12 numbers)', covers: 12, payout: 2 },
    { id: 'even', name: 'Red, black, odd, even, high or low (18)', covers: 18, payout: 1 }
  ];
  function rouletteBet(wheel, id) {
    var w = WHEELS[wheel], b = BETS.filter(function (x) { return x.id === id; })[0];
    if (!w || !b || (b.only && b.only !== wheel)) return null;
    var p = b.covers / w.pockets;
    return { id: id, name: b.name, covers: b.covers, pockets: w.pockets, payout: b.payout, p: p, value: betValue(p, b.payout) };
  }

  // --- Runs ---------------------------------------------------------------------
  // The chance of at least one run of `k` or more in a row, in `n` independent
  // tries that each succeed with chance q. Worked by keeping, after each try,
  // the chance of each current run length below k.
  function runChance(n, k, q) {
    if (k <= 0) return 1;
    if (k > n) return 0;
    var state = [1], hit = 0;
    for (var j = 1; j < k; j++) state.push(0);
    for (var i = 0; i < n; i++) {
      var next = [0];
      for (j = 1; j < k; j++) next.push(0);
      for (j = 0; j < k; j++) {
        if (!state[j]) continue;
        next[0] += state[j] * (1 - q);
        if (j + 1 === k) hit += state[j] * q; else next[j + 1] += state[j] * q;
      }
      state = next;
    }
    return hit;
  }

  // --- The Martingale -----------------------------------------------------------
  // A session of up to `spins` even-money bets (chance p each): start at `base`,
  // double after every loss, go back to `base` after a win. A bet is never more
  // than the table maximum or the money left; a session stops early when the
  // money left is below `base`. Amounts are whole pounds. Worked exactly, by
  // following the chance of every (money left, losses in a row) pair.
  // Returns { ahead, even, behind, stopped, average, staked, worst, worstChance }:
  // the chances of finishing ahead, level or behind, of ending with less than
  // the base bet left, the average result, the average total staked, and the
  // biggest possible loss with its chance.
  // The tool limits a session to 500 spins and a bankroll of 200 base bets,
  // which keeps the number of pairs, and the time, small.
  var MOST_MARTINGALE_SPINS = 500, MOST_UNITS = 200, LEVELS = 64;
  function martingale(o) {
    // Each pair is one number: money left × 64 + losses in a row (capped at 63,
    // far beyond any bet a bankroll allows).
    var states = new Map(), start = o.bankroll, staked = 0;
    states.set(start * LEVELS, 1);
    for (var s = 0; s < o.spins; s++) {
      var next = new Map();
      states.forEach(function (pr, key) {
        var bank = Math.floor(key / LEVELS), level = key % LEVELS;
        if (bank < o.base) { next.set(key, (next.get(key) || 0) + pr); return; }
        var bet = Math.min(o.base * Math.pow(2, level), o.tableMax, bank);
        staked += pr * bet;
        var win = (bank + bet) * LEVELS, lose = (bank - bet) * LEVELS + Math.min(level + 1, LEVELS - 1);
        next.set(win, (next.get(win) || 0) + pr * o.p);
        next.set(lose, (next.get(lose) || 0) + pr * (1 - o.p));
      });
      states = next;
    }
    var out = { ahead: 0, even: 0, behind: 0, stopped: 0, average: 0, staked: staked, worst: 0, worstChance: 0 };
    states.forEach(function (pr, key) {
      var bank = Math.floor(key / LEVELS), result = bank - start;
      // Below the base bet the session can't go on: it stopped, or would have.
      if (bank < o.base) out.stopped += pr;
      if (result > 0) out.ahead += pr; else if (result === 0) out.even += pr; else out.behind += pr;
      out.average += pr * result;
      if (result < out.worst) { out.worst = result; out.worstChance = pr; } else if (result === out.worst) out.worstChance += pr;
    });
    return out;
  }

  // --- Other staking systems (Roulette Module 3) --------------------------------
  // One session of even-money bets under a staking system, played with rand()
  // (a number from 0 up to 1) for each spin. Amounts are in pounds; `base` is
  // one unit. A bet is never more than the table maximum or the money left;
  // the session stops when the spins run out or less than one unit is left.
  //   flat:        always one unit.
  //   fibonacci:   units 1, 1, 2, 3, 5, 8…; a loss moves one step on, a win two steps back.
  //   dalembert:   one unit more after a loss, one less after a win (never below one).
  //   labouchere:  a list 1, 2, 3, 4; bet the first plus the last; a win crosses
  //                both off, a loss adds the bet to the end; an empty list starts again.
  //   paroli:      one unit, doubled after each win, back to one after three wins or a loss.
  // Returns { result, staked }.
  var SYSTEMS = ['flat', 'fibonacci', 'dalembert', 'labouchere', 'paroli'];
  var FIB = [1, 1];
  while (FIB.length < 80) FIB.push(FIB[FIB.length - 1] + FIB[FIB.length - 2]);
  function playSystem(system, o, rand) {
    var bank = o.bankroll, staked = 0, i = 0, units = 1, list = [1, 2, 3, 4], wins = 0;
    for (var s = 0; s < o.spins && bank >= o.base; s++) {
      var want;
      if (system === 'flat') want = 1;
      else if (system === 'fibonacci') want = FIB[i];
      else if (system === 'dalembert') want = units;
      else if (system === 'labouchere') want = list.length === 1 ? list[0] : list[0] + list[list.length - 1];
      else want = Math.pow(2, wins);
      var bet = Math.min(want * o.base, o.tableMax, bank);
      staked += bet;
      var won = rand() < o.p;
      bank += won ? bet : -bet;
      if (system === 'fibonacci') i = won ? Math.max(0, i - 2) : Math.min(i + 1, FIB.length - 1);
      else if (system === 'dalembert') units = won ? Math.max(1, units - 1) : units + 1;
      else if (system === 'labouchere') {
        if (won) { list.shift(); if (list.length) list.pop(); if (!list.length) list = [1, 2, 3, 4]; }
        else list.push(want);
      } else if (system === 'paroli') wins = won && wins < 2 ? wins + 1 : 0;
    }
    return { result: bank - o.bankroll, staked: staked };
  }
  // Many sessions: the share ahead, the average result and staked, and the
  // standard errors that say how far the simulated averages can be out.
  function simulateSystem(system, o, sessions, rand) {
    var ahead = 0, sum = 0, sumSq = 0, staked = 0;
    for (var k = 0; k < sessions; k++) {
      var r = playSystem(system, o, rand);
      if (r.result > 0) ahead++;
      sum += r.result; sumSq += r.result * r.result; staked += r.staked;
    }
    var mean = sum / sessions, sd = Math.sqrt(Math.max(0, sumSq / sessions - mean * mean));
    return { ahead: ahead / sessions, aheadError: Math.sqrt(ahead / sessions * (1 - ahead / sessions) / sessions), average: mean, averageError: sd / Math.sqrt(sessions), staked: staked / sessions };
  }

  // --- Runs of one outcome (Roulette Module 4) -----------------------------------
  // The average number of runs of k or more in a row, in n tries with chance q
  // each: a run starts at the first try, or just after a try that wasn't one.
  function runsExpected(n, k, q) {
    if (k > n) return 0;
    return Math.pow(q, k) * (1 + (n - k) * (1 - q));
  }

  // --- A flat-betting session, exactly (Roulette Module 5) --------------------------
  // `spins` bets of `stake` on one roulette bet. Wins W are binomial(spins, p);
  // the result is stake × (W × (payout + 1) − spins). Returns the average, the
  // standard deviation, and the chances of finishing ahead, level and behind,
  // summed over every W in logarithms.
  var MOST_SESSION_SPINS = 10000;
  function flatSession(bet, stake, spins) {
    var p = bet.p, back = bet.payout + 1, logs = [0];
    for (var i = 1; i <= spins; i++) logs[i] = logs[i - 1] + Math.log(i);
    var ahead = 0, level = 0, behind = 0;
    for (var w = 0; w <= spins; w++) {
      var pr = Math.exp(logs[spins] - logs[w] - logs[spins - w] + w * Math.log(p) + (spins - w) * Math.log(1 - p));
      var units = w * back - spins;
      if (units > 0) ahead += pr; else if (units === 0) level += pr; else behind += pr;
    }
    var mean = spins * stake * (p * back - 1);
    var sd = stake * back * Math.sqrt(spins * p * (1 - p));
    return { average: mean, sd: sd, ahead: ahead, level: level, behind: behind, staked: spins * stake };
  }

  var api = {
    betValue: betValue, WHEELS: WHEELS, BETS: BETS, rouletteBet: rouletteBet,
    runChance: runChance,
    MOST_MARTINGALE_SPINS: MOST_MARTINGALE_SPINS, MOST_UNITS: MOST_UNITS, martingale: martingale,
    SYSTEMS: SYSTEMS, playSystem: playSystem, simulateSystem: simulateSystem,
    runsExpected: runsExpected, MOST_SESSION_SPINS: MOST_SESSION_SPINS, flatSession: flatSession
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.mwCasino = api;
})(this);
