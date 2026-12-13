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
 * exactly from the binomial distribution. Craps: two dice, the pass and don't
 * pass lines, odds bets, every other bet's chances and edge, and how many rolls
 * a decision takes.
 */
(function (root) {
  'use strict';
  // "At least once" and "never" are worked by /assets/tool-numbers.js, which loads first.
  var N = typeof module === 'object' && module.exports ? require('./tool-numbers.js') : root.mwNumbers;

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

  // --- Craps ---------------------------------------------------------------------
  // Two dice: the ways to roll each total, out of 36.
  function diceWays(total) { return total >= 2 && total <= 12 ? 6 - Math.abs(total - 7) : 0; }
  // The chance a total comes before a 7, when only those two end it.
  function beforeSeven(total) { var w = diceWays(total); return w / (w + 6); }
  var POINTS = [4, 5, 6, 8, 9, 10];
  // The pass line: win on 7 or 11, lose on 2, 3 or 12; any other total is the
  // point, which must come again before a 7. Returns the win chance and each
  // point's share of it.
  function passLine() {
    var win = 8 / 36, parts = [];
    POINTS.forEach(function (t) {
      var come = diceWays(t) / 36, p = beforeSeven(t);
      parts.push({ point: t, come: come, before: p, win: come * p });
      win += come * p;
    });
    return { win: win, lose: 1 - win, value: 2 * win - 1, parts: parts };
  }
  // Don't pass (bar 12): win on 2 or 3, lose on 7 or 11, a 12 is a push; on a
  // point, win if the 7 comes first.
  function dontPass() {
    var win = 3 / 36, lose = 8 / 36, push = 1 / 36;
    POINTS.forEach(function (t) { var come = diceWays(t) / 36, p = beforeSeven(t); win += come * (1 - p); lose += come * p; });
    return { win: win, lose: lose, push: push, value: win - lose, valueResolved: (win - lose) / (win + lose) };
  }
  // The average number of rolls a pass-line bet takes to settle: one come-out
  // roll, then, on a point, the rolls until the point or a 7.
  function rollsPerDecision() {
    var rolls = 1;
    POINTS.forEach(function (t) { rolls += diceWays(t) / 36 * 36 / (diceWays(t) + 6); });
    return rolls;
  }
  // Odds paid on a point: true odds, 6 to (ways to roll the point).
  function oddsPayout(t) { return 6 / diceWays(t); }
  // The chance a point is set on the come-out roll.
  function pointChance() { return POINTS.reduce(function (a, t) { return a + diceWays(t) / 36; }, 0); }
  // A pass bet plus k times odds whenever a point is set: the edge per pound
  // wagered, and the average loss per decision for a stake of 1.
  function passWithOdds(k) {
    var pass = passLine(), loss = -pass.value;
    return { lossPerDecision: loss, wagered: 1 + k * pointChance(), edge: loss / (1 + k * pointChance()) };
  }
  // Every other bet, from the dice. Each is { win, lose, push, payout } for a
  // stake of 1 (payout to 1), and its value per bet made. One-roll bets settle
  // on the next roll; place, hard and big bets stay up until they win or lose.
  var CRAPS_BETS = [
    { id: 'pass', name: 'Pass line (or Come)', payText: '1 to 1' },
    { id: 'dontpass', name: 'Don\'t pass (or Don\'t come), bar 12', payText: '1 to 1' },
    { id: 'place6', name: 'Place 6 or 8, pays 7 to 6', point: 6, pays: 7 / 6, payText: '7 to 6' },
    { id: 'place5', name: 'Place 5 or 9, pays 7 to 5', point: 5, pays: 7 / 5, payText: '7 to 5' },
    { id: 'place4', name: 'Place 4 or 10, pays 9 to 5', point: 4, pays: 9 / 5, payText: '9 to 5' },
    { id: 'big6', name: 'Big 6 or big 8, pays even money', point: 6, pays: 1, payText: '1 to 1' },
    { id: 'field', name: 'Field, 2 and 12 pay double', field: 2, payText: '1 to 1; 2 to 1 on 2 and 12' },
    { id: 'field3', name: 'Field, 12 pays triple', field: 3, payText: '1 to 1; 2 to 1 on 2, 3 to 1 on 12' },
    { id: 'hard6', name: 'Hard 6 or 8, pays 9 to 1', hard: 6, pays: 9, payText: '9 to 1' },
    { id: 'hard4', name: 'Hard 4 or 10, pays 7 to 1', hard: 4, pays: 7, payText: '7 to 1' },
    { id: 'anycraps', name: 'Any craps (2, 3 or 12), pays 7 to 1', totals: [2, 3, 12], pays: 7, payText: '7 to 1' },
    { id: 'yo', name: 'Yo (11), pays 15 to 1', totals: [11], pays: 15, payText: '15 to 1' },
    { id: 'aces', name: 'Aces (2) or twelve, pays 30 to 1', totals: [2], pays: 30, payText: '30 to 1' },
    { id: 'hilo', name: 'Hi-lo (2 or 12), pays 15 to 1', totals: [2, 12], pays: 15, payText: '15 to 1' },
    { id: 'any7', name: 'Any 7, pays 4 to 1', totals: [7], pays: 4, payText: '4 to 1' },
    { id: 'horn', name: 'Horn (2, 3, 11, 12; a quarter on each)', horn: true, payText: '30 to 1 on 2 and 12, 15 to 1 on 3 and 11' }
  ];
  function crapsBet(id) {
    var b = CRAPS_BETS.filter(function (x) { return x.id === id; })[0];
    if (!b) return null;
    var r, out = function (o) { o.id = id; o.name = b.name; o.pays = b.payText; o.edge = -o.value; return o; };
    if (id === 'pass') { var p = passLine(); r = { win: p.win, lose: p.lose, push: 0, payout: 1 }; }
    else if (id === 'dontpass') { var d = dontPass(); r = { win: d.win, lose: d.lose, push: d.push, payout: 1 }; }
    else if (b.point) { var q = beforeSeven(b.point); r = { win: q, lose: 1 - q, push: 0, payout: b.pays }; }
    else if (b.field) {
      // Wins on 2, 3, 4, 9, 10, 11, 12; 2 pays double; 12 pays double or triple.
      var winWays = [2, 3, 4, 9, 10, 11, 12].reduce(function (a, t) { return a + diceWays(t); }, 0);
      var value = (winWays - 2 + 2 * 1 + b.field * 1 - (36 - winWays)) / 36;
      return out({ win: winWays / 36, lose: 1 - winWays / 36, push: 0, payout: null, value: value });
    }
    else if (b.hard) { var hw = 1 / (1 + 6 + (diceWays(b.hard) - 1)); r = { win: hw, lose: 1 - hw, push: 0, payout: b.pays }; }
    else if (b.totals) { var w = b.totals.reduce(function (a, t) { return a + diceWays(t); }, 0) / 36; r = { win: w, lose: 1 - w, push: 0, payout: b.pays }; }
    else {
      // Horn: a quarter of the stake on each of 2 and 12 (30 to 1) and 3 and 11 (15 to 1).
      var hv = (2 * (30 / 4 - 3 / 4) + 4 * (15 / 4 - 3 / 4) - 30) / 36;
      return out({ win: 6 / 36, lose: 30 / 36, push: 0, payout: null, value: hv });
    }
    var v = r.win * r.payout - r.lose;
    return out({ win: r.win, lose: r.lose, push: r.push, payout: r.payout, value: v });
  }

  // --- Baccarat ------------------------------------------------------------------------
  // Card values: ace 1, two to nine their number, ten and the court cards 0.
  // A hand's total is the last digit of the sum of its cards.
  function handTotal(cards) { var t = 0; for (var i = 0; i < cards.length; i++) t += cards[i]; return t % 10; }

  // Does the Player draw a third card? Not on a natural (either hand 8 or 9);
  // otherwise on 0 to 5.
  function playerDraws(player, banker) {
    if (player >= 8 || banker >= 8) return false;
    return player <= 5;
  }

  // Does the Banker draw a third card? p3 is the Player's third card's value, or
  // null when the Player stood. Never after a natural.
  function bankerDraws(banker, p3, player) {
    if (player != null && (player >= 8 || banker >= 8)) return false;
    if (banker >= 7) return false;
    if (p3 == null) return banker <= 5;
    if (banker <= 2) return true;
    if (banker === 3) return p3 !== 8;
    if (banker === 4) return p3 >= 2 && p3 <= 7;
    if (banker === 5) return p3 >= 4 && p3 <= 7;
    return p3 === 6 || p3 === 7; // banker 6
  }

  // Deal a coup from given cards (values), following the rules. cards: [p1, p2, b1, b2, ...third cards in order].
  function playCoup(p1, p2, b1, b2, next) {
    var player = handTotal([p1, p2]), banker = handTotal([b1, b2]), p3 = null, b3 = null, i = 0;
    var natural = player >= 8 || banker >= 8;
    if (playerDraws(player, banker)) { p3 = next[i++]; player = handTotal([p1, p2, p3]); }
    if (!natural && bankerDraws(banker, p3, null)) { b3 = next[i++]; banker = handTotal([b1, b2, b3]); }
    return { player: player, banker: banker, p3: p3, b3: b3, natural: natural,
      result: player > banker ? 'player' : banker > player ? 'banker' : 'tie' };
  }

  // Exact chances for a shoe of `decks` decks, by going through every order the
  // rules can use the first six cards in, each weighted by how many ways the shoe
  // can deal it (cards are not replaced). Returns the chance of each result, the
  // chance of a tie on each total, and of a Banker win with a total of 6.
  var shoeCache = {};
  function shoe(decks) {
    if (!(decks >= 1 && decks <= 8 && decks === Math.round(decks))) return null;
    if (shoeCache[decks]) return shoeCache[decks];
    var count = [16 * decks]; for (var v = 1; v <= 9; v++) count.push(4 * decks);
    var size = 52 * decks;
    var banker = 0, player = 0, tie = 0, banker6 = 0, ties = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], naturals = 0;
    function take(v, left) { var w = count[v] / left; count[v]--; return w; }
    for (var p1 = 0; p1 < 10; p1++) { var w1 = take(p1, size);
     for (var b1 = 0; b1 < 10; b1++) { var w2 = w1 * take(b1, size - 1);
      for (var p2 = 0; p2 < 10; p2++) { var w3 = w2 * take(p2, size - 2);
       for (var b2 = 0; b2 < 10; b2++) { var w4 = w3 * take(b2, size - 3);
        var pt = (p1 + p2) % 10, bt = (b1 + b2) % 10;
        var add = function (w, ptot, btot) {
          if (ptot > btot) player += w; else if (btot > ptot) { banker += w; if (btot === 6) banker6 += w; } else { tie += w; ties[ptot] += w; }
        };
        if (pt >= 8 || bt >= 8) { naturals += w4; add(w4, pt, bt); }
        else if (pt <= 5) {
          for (var p3 = 0; p3 < 10; p3++) { var w5 = w4 * take(p3, size - 4); var pt3 = (pt + p3) % 10;
            if (bankerDraws(bt, p3, null)) {
              for (var b3 = 0; b3 < 10; b3++) { var w6 = w5 * take(b3, size - 5); add(w6, pt3, (bt + b3) % 10); count[b3]++; }
            } else add(w5, pt3, bt);
            count[p3]++; }
        } else if (bt <= 5) {
          for (var c3 = 0; c3 < 10; c3++) { var w7 = w4 * take(c3, size - 4); add(w7, pt, (bt + c3) % 10); count[c3]++; }
        } else add(w4, pt, bt);
        count[b2]++; }
       count[p2]++; }
      count[b1]++; }
     count[p1]++; }
    var r = { decks: decks, banker: banker, player: player, tie: tie, banker6: banker6, ties: ties, naturals: naturals };
    shoeCache[decks] = r;
    return r;
  }

  // Each bet's value per pound staked. Banker and Player push on a tie.
  // commission: the share taken from a Banker win (0.05 usually); halfOn6: a
  // Banker win with a total of 6 pays half (the usual "no commission" rule).
  function baccaratBet(decks, bet, o) {
    var s = shoe(decks); if (!s) return null; o = o || {};
    if (bet === 'banker') {
      var c = o.commission == null ? 0.05 : o.commission;
      var paid = o.halfOn6 ? (s.banker - s.banker6) + 0.5 * s.banker6 : s.banker * (1 - c);
      var v = paid - s.player;
      return { win: s.banker, lose: s.player, push: s.tie, value: v, edge: -v };
    }
    if (bet === 'player') { var pv = s.player - s.banker; return { win: s.player, lose: s.banker, push: s.tie, value: pv, edge: -pv }; }
    if (bet === 'tie') { var pays = o.tiePays == null ? 8 : o.tiePays, tv = s.tie * pays - (1 - s.tie); return { win: s.tie, lose: 1 - s.tie, push: 0, value: tv, edge: -tv, pays: pays }; }
    return null;
  }

  // --- Slots -------------------------------------------------------------------------
  // The rules for online slots in Great Britain that the lessons and tools use:
  // at most £5 a game cycle (£2 for 18 to 24-year-olds), from 9 April and 21 May
  // 2025, and at least 2.5 seconds between the starts of two game cycles (RTS
  // 14D, from 31 October 2021), so at most 1,440 spins an hour.
  var GB_MOST_STAKE = 5, GB_MOST_STAKE_UNDER_25 = 2, GB_LEAST_SECONDS = 2.5;
  var MOST_SPINS_AN_HOUR = 3600 / GB_LEAST_SECONDS;

  // What a run of spins costs on average: the edge (1 − RTP) on everything staked.
  function slotCost(rtp, stake, spins) { var staked = stake * spins; return { staked: staked, back: staked * rtp, cost: staked * (1 - rtp) }; }

  // The example game (Slots Modules 2 and 3): three reels, each with the same
  // strip of 32 stops in this order (the stop on the line is drawn at random
  // for each reel; the stops either side show above and below it).
  var SLOT_SYMBOLS = [
    { id: 'seven', name: 'Seven' }, { id: 'bar', name: 'BAR' }, { id: 'bell', name: 'Bell' },
    { id: 'cherry', name: 'Cherry' }, { id: 'blank', name: 'Blank' }
  ];
  var EXAMPLE_STRIP = ['seven', 'cherry', 'bell', 'cherry', 'bar', 'cherry', 'bell', 'cherry',
    'bar', 'bell', 'cherry', 'bell', 'bar', 'cherry', 'bell', 'cherry']
    .reduce(function (a, sym) { a.push(sym, 'blank'); return a; }, []);
  // What each line returns, as a multiple of the stake (the stake included).
  var EXAMPLE_PAYS = { seven: 1000, bar: 125, bell: 25, cherry: 10, twoCherries: 2, oneCherry: 1 };
  var PAY_LINES = [
    { id: 'seven', name: 'Seven, Seven, Seven' }, { id: 'bar', name: 'BAR, BAR, BAR' },
    { id: 'bell', name: 'Bell, Bell, Bell' }, { id: 'cherry', name: 'Cherry, Cherry, Cherry' },
    { id: 'twoCherries', name: 'Exactly two cherries' }, { id: 'oneCherry', name: 'Exactly one cherry' }
  ];
  function stripCounts(strip) {
    var c = {}; SLOT_SYMBOLS.forEach(function (x) { c[x.id] = 0; });
    strip.forEach(function (x) { c[x]++; });
    return c;
  }
  // The line a set of three symbols (one per reel, on the line) wins, or null.
  function slotLine(a, b, c) {
    if (a === b && b === c && a !== 'blank') return a;
    var cherries = (a === 'cherry') + (b === 'cherry') + (c === 'cherry');
    return cherries === 2 ? 'twoCherries' : cherries === 1 ? 'oneCherry' : null;
  }
  // Every line's ways, chance and share of the return, counted over every
  // combination of stops: `counts` is each reel's count of each symbol (the
  // same on all three reels), `pays` what each line returns. Also the RTP, the
  // chance that a line pays something (hit rate), and the standard deviation of one spin's
  // return per £1 staked.
  function payTable(counts, pays) {
    var ids = SLOT_SYMBOLS.map(function (x) { return x.id; }), stops = 0;
    ids.forEach(function (id) { stops += counts[id] || 0; });
    if (!(stops > 0)) return null;
    var ways = {}; PAY_LINES.forEach(function (l) { ways[l.id] = 0; });
    ids.forEach(function (a) { ids.forEach(function (b) { ids.forEach(function (c) {
      var line = slotLine(a, b, c); if (line) ways[line] += (counts[a] || 0) * (counts[b] || 0) * (counts[c] || 0);
    }); }); });
    var outcomes = stops * stops * stops, rtp = 0, square = 0, hit = 0;
    var lines = PAY_LINES.map(function (l) {
      var p = ways[l.id] / outcomes, r = pays[l.id] || 0;
      rtp += p * r; square += p * r * r; if (r > 0) hit += p;
      return { id: l.id, name: l.name, ways: ways[l.id], chance: p, returns: r, share: p * r };
    });
    return { stops: stops, outcomes: outcomes, lines: lines, rtp: rtp, edge: 1 - rtp, hit: hit,
      hitWays: Math.round(hit * outcomes), sd: Math.sqrt(square - rtp * rtp) };
  }

  // Near misses (Slots Module 3): on reels of `stops` stops, each with `sevens`
  // sevens at least three stops apart (so no stop is next to two sevens), a
  // seven is on the line with
  // chance sevens ÷ stops, and one stop above or below it with chance
  // 2 × sevens ÷ stops. A near miss is two sevens on the line and the third
  // reel's seven one stop away; any of the three reels can be the one that misses.
  function nearMiss(sevens, stops) {
    if (!(sevens >= 1 && stops >= 3 * sevens)) return null;
    var on = sevens / stops, beside = 2 * sevens / stops;
    var jackpot = on * on * on, miss = 3 * on * on * beside;
    return { on: on, beside: beside, jackpot: jackpot, nearMiss: miss, ratio: miss / jackpot };
  }

  // A second game on the same reels, with the same return to player
  // (31,405 ÷ 32,768) and a far wider spread (Slots Module 4): bigger top
  // prizes, a single cherry pays nothing.
  var SWINGY_PAYS = { seven: 16400, bar: 200, bell: 20, cherry: 10, twoCherries: 1, oneCherry: 0 };
  var SLOT_GAMES = { steady: { name: 'Steady (the example game)', pays: EXAMPLE_PAYS }, swingy: { name: 'Swingy', pays: SWINGY_PAYS } };

  // One spin's return, as a list of { r, p }: each multiple of the stake a spin
  // can return (0 included) and its chance, from a pay table.
  function returnDistribution(counts, pays) {
    var t = payTable(counts, pays); if (!t) return null;
    var by = {}; by[0] = 1;
    t.lines.forEach(function (l) { by[0] -= l.chance; by[l.returns] = (by[l.returns] || 0) + l.chance; });
    return Object.keys(by).map(Number).sort(function (a, b) { return a - b; }).map(function (r) { return { r: r, p: by[r] }; })
      .filter(function (x) { return x.p > 1e-15; });
  }

  // `spins` spins of one unit each (Slots Modules 4 and 7). The chances that
  // what comes back in all is more than, equal to or less than what was
  // staked, worked exactly by following the total returned, which only matters
  // up to one more than the stakes. Returns must be whole multiples of the
  // stake. Also the average result and its standard deviation, per unit.
  var MOST_SLOT_SPINS = 2000;
  function slotSession(dist, spins) {
    if (!(spins >= 1 && spins <= MOST_SLOT_SPINS && spins === Math.round(spins))) return null;
    var top = spins + 1, cur = new Float64Array(top + 1); cur[0] = 1;
    var mean = 0, square = 0;
    dist.forEach(function (x) { mean += x.p * x.r; square += x.p * x.r * x.r; });
    for (var i = 0; i < spins; i++) {
      var next = new Float64Array(top + 1);
      for (var t = 0; t <= top; t++) {
        var q = cur[t]; if (!q) continue;
        for (var k = 0; k < dist.length; k++) { var u = Math.min(top, t + dist[k].r); next[u] += q * dist[k].p; }
      }
      cur = next;
    }
    var behind = 0; for (var b = 0; b < spins; b++) behind += cur[b];
    return { ahead: cur[top], level: cur[spins], behind: behind, average: spins * (mean - 1), sd: Math.sqrt(spins * (square - mean * mean)) };
  }

  // The chance that `bankroll` units are enough to play `spins` spins of one
  // unit (Slots Module 4): a spin needs a unit left to stake. Worked exactly,
  // following the money left; with at least as many units as spins left, the
  // session can't stop early, so those are counted as finished.
  var MOST_SLOT_BANKROLL = 2000;
  function slotOutlast(dist, bankroll, spins) {
    if (!(spins >= 1 && spins <= MOST_SLOT_SPINS && spins === Math.round(spins))) return null;
    if (!(bankroll >= 1 && bankroll <= MOST_SLOT_BANKROLL && bankroll === Math.round(bankroll))) return null;
    var cur = {}, safe = 0; cur[bankroll] = 1;
    for (var i = 0; i < spins; i++) {
      var left = spins - i, next = {};
      Object.keys(cur).forEach(function (key) {
        var b = Number(key), q = cur[key];
        if (b >= left) { safe += q; return; }
        if (b < 1) return;
        dist.forEach(function (x) { var nb = b - 1 + x.r; next[nb] = (next[nb] || 0) + q * x.p; });
      });
      cur = next;
    }
    Object.keys(cur).forEach(function (key) { if (Number(key) >= 0) safe += cur[key]; });
    return safe;
  }

  // A free-spins feature (Slots Module 5): the line `trigger` pays nothing in
  // cash and awards `freeSpins` free spins instead, each played on the full pay
  // table (in a free spin the trigger line pays its cash prize, and free spins
  // don't win more free spins). Returns the free spins' value in stakes, the
  // return to player from cash lines and from the feature, the total, and the
  // average spins between features.
  function freeSpinsGame(counts, pays, trigger, freeSpins) {
    var t = payTable(counts, pays); if (!t) return null;
    var line = t.lines.filter(function (l) { return l.id === trigger; })[0];
    if (!line || !(line.ways > 0)) return null;
    var value = freeSpins * t.rtp, cash = t.rtp - line.share, feature = line.chance * value;
    return { trigger: line, freeSpins: freeSpins, spinValue: t.rtp, value: value, cash: cash, feature: feature,
      rtp: cash + feature, between: 1 / line.chance, featureShare: feature / (cash + feature) };
  }

  // A progressive jackpot (Slots Module 6): three sevens pay the pot, `pot`
  // stakes, instead of their fixed prize. The return to player without the
  // jackpot, with a pot of that size, and the pot at which the game returns
  // all it takes; the chance of hitting it at least once in `spins` spins.
  function progressive(counts, pays, pot, spins) {
    var t = payTable(counts, pays); if (!t) return null;
    var seven = t.lines.filter(function (l) { return l.id === 'seven'; })[0];
    var base = t.rtp - seven.share, p = seven.chance;
    return { base: base, chance: p, rtp: base + p * pot, breakEven: (1 - base) / p,
      atLeastOnce: spins ? N.atLeastOnce(p, spins) : null };
  }

  var api = {
    betValue: betValue, WHEELS: WHEELS, BETS: BETS, rouletteBet: rouletteBet,
    runChance: runChance,
    MOST_MARTINGALE_SPINS: MOST_MARTINGALE_SPINS, MOST_UNITS: MOST_UNITS, martingale: martingale,
    SYSTEMS: SYSTEMS, playSystem: playSystem, simulateSystem: simulateSystem,
    runsExpected: runsExpected, MOST_SESSION_SPINS: MOST_SESSION_SPINS, flatSession: flatSession,
    diceWays: diceWays, beforeSeven: beforeSeven, POINTS: POINTS, passLine: passLine, dontPass: dontPass,
    rollsPerDecision: rollsPerDecision, oddsPayout: oddsPayout, pointChance: pointChance, passWithOdds: passWithOdds,
    CRAPS_BETS: CRAPS_BETS, crapsBet: crapsBet,
    handTotal: handTotal, playerDraws: playerDraws, bankerDraws: bankerDraws, playCoup: playCoup, shoe: shoe, baccaratBet: baccaratBet,
    GB_MOST_STAKE: GB_MOST_STAKE, GB_MOST_STAKE_UNDER_25: GB_MOST_STAKE_UNDER_25, GB_LEAST_SECONDS: GB_LEAST_SECONDS,
    MOST_SPINS_AN_HOUR: MOST_SPINS_AN_HOUR, slotCost: slotCost, SLOT_SYMBOLS: SLOT_SYMBOLS, EXAMPLE_STRIP: EXAMPLE_STRIP,
    EXAMPLE_PAYS: EXAMPLE_PAYS, PAY_LINES: PAY_LINES, stripCounts: stripCounts, slotLine: slotLine, payTable: payTable, nearMiss: nearMiss,
    SWINGY_PAYS: SWINGY_PAYS, SLOT_GAMES: SLOT_GAMES, returnDistribution: returnDistribution, MOST_SLOT_SPINS: MOST_SLOT_SPINS,
    slotSession: slotSession, MOST_SLOT_BANKROLL: MOST_SLOT_BANKROLL, slotOutlast: slotOutlast, freeSpinsGame: freeSpinsGame, progressive: progressive
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.mwCasino = api;
})(this);
