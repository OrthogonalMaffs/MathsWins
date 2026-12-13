/* MathsWins lottery engine: the one place lottery games are counted and their
 * chances worked out.
 *
 * Used by the Lottery tools (/assets/lottery-tools.js) in the browser, and by
 * scripts/test-lottery-engine.js in Node, which checks it against brute-force
 * counts of every line of small games and against exact BigInt arithmetic. No
 * DOM, no storage, no network. It grows with the course: each module's
 * contract adds what that module's tool needs, with its tests. Module 1:
 * counting lines, the chance of each prize tier with or without a bonus ball,
 * and the chance per line when a line plays more than one round. Module 2: the
 * value of a line from its prizes and the jackpot's share of sales. Module 3:
 * how far each ball's count wanders by chance (exactly, from the binomial
 * distribution), a simulated run of draws, and
 * the average share of a jackpot. Module 4: one draw's value from its
 * advertised jackpot, the break-even jackpot and rolldown prize, and
 * syndicates. Module 5: what regular saving grows to. Module 6: two-drum games
 * such as Powerball, and what a jackpot paid in instalments is worth today.
 *
 * A game is "pick k numbers from n; k numbers are drawn, then (optionally) one
 * bonus ball from the n − k left". Every count is an exact whole number; the
 * largest game a tool accepts keeps every count below 2^53.
 */
(function (root) {
  'use strict';
  // "At least once" and "never" are worked by /assets/tool-numbers.js, which loads first.
  var N = typeof module === 'object' && module.exports ? require('./tool-numbers.js') : root.mwNumbers;

  // The largest game read: at most 99 balls and 10 drawn. C(99, 10) is about
  // 1.6 × 10^13, well inside the whole numbers a double holds exactly. A line
  // plays at most 4 rounds (UK Lotto plays 2).
  var MOST_BALLS = 99, MOST_DRAWN = 10, MOST_ROUNDS = 4;

  // C(n, k): the number of ways to choose k things from n when order doesn't
  // matter. Worked in BigInt, so every step is exact, then returned as a Number
  // (exact for every game this engine accepts).
  function choose(n, k) {
    if (!(k >= 0 && k <= n)) return 0;
    if (k > n - k) k = n - k;
    var top = 1n, bottom = 1n;
    for (var i = 0; i < k; i++) { top *= BigInt(n - i); bottom *= BigInt(i + 1); }
    var c = top / bottom;
    if (c > BigInt(Number.MAX_SAFE_INTEGER)) throw new Error('choose(' + n + ', ' + k + ') is too large to hold exactly');
    return Number(c);
  }

  // Reads a game, or says what is wrong: { n, k, bonus } or { error }.
  function game(n, k, bonus) {
    if (!(Number.isInteger(n) && n >= 2 && n <= MOST_BALLS)) return { error: 'The number of balls must be a whole number from 2 to ' + MOST_BALLS + ', such as 59.' };
    if (!(Number.isInteger(k) && k >= 1 && k <= MOST_DRAWN)) return { error: 'The numbers drawn must be a whole number from 1 to ' + MOST_DRAWN + ', such as 6.' };
    if (!(k < n)) return { error: 'Fewer numbers must be drawn than there are balls.' };
    if (bonus && k < 2) return { error: 'A bonus ball needs at least 2 numbers drawn: it stands in for the one number a line misses.' };
    return { n: n, k: k, bonus: !!bonus };
  }

  // The number of lines that match exactly m of the k numbers drawn:
  // choose which m of your k are drawn, and which k − m of your numbers come
  // from the n − k balls that weren't.
  function matchLines(n, k, m) { return choose(k, m) * choose(n - k, k - m); }

  // Every tier of a game, from matching all k down to matching none. With a
  // bonus ball, the tier one short of the top (k − 1) is split in two: a line
  // matching k − 1 has exactly one number that wasn't drawn in the main draw,
  // and that number is the bonus ball in 1 of the n − k ways it can be chosen.
  // So of the C(k, k − 1) × (n − k) lines matching k − 1, exactly k have the
  // bonus. (A bonus ball is used only for that tier here, as in UK Lotto.)
  // Returns { lines, tiers: [{ match, bonus, ways, chance }] }, where bonus is
  // true or false on a split tier and null elsewhere; the ways add up to lines.
  function tiers(n, k, bonus) {
    var lines = choose(n, k), out = [];
    for (var m = k; m >= 0; m--) {
      var ways = matchLines(n, k, m);
      if (bonus && m === k - 1) {
        var withBonus = choose(k, m) * 1;   // the one missing number must be the bonus ball
        out.push({ match: m, bonus: true, ways: withBonus, chance: withBonus / lines });
        out.push({ match: m, bonus: false, ways: ways - withBonus, chance: (ways - withBonus) / lines });
      } else {
        out.push({ match: m, bonus: null, ways: ways, chance: ways / lines });
      }
    }
    return { lines: lines, tiers: out };
  }

  // The chance of something with chance p in each round happening in at least
  // one of r independent rounds, and of a line winning nothing in any of r rounds
  // when each round pays with chance p: the shared pair in /assets/tool-numbers.js,
  // which keeps a tiny chance's digits either way.
  function atLeastOnce(p, r) { return N.atLeastOnce(p, r); }
  function never(p, r) { return N.never(p, r); }


  // --- Module 2: what a line is worth ----------------------------------------
  // UK Lotto's tiers, in tiers(59, 6, true) order: Match 6 (the jackpot, paid
  // from its share of sales), Match 5 + Bonus, Match 5, Match 4, Match 3,
  // Match 2, Match 1, Match 0.
  var LOTTO = { n: 59, k: 6, bonus: true };

  // The average paid per round by the fixed prizes: each tier's chance times
  // its prize. prizes lines up with tiers(); null (the jackpot) and missing
  // entries pay nothing. Returns { total, parts: [{ tier, ways, prize, value }] }.
  function fixedValue(t, prizes) {
    var parts = [], total = 0;
    t.tiers.forEach(function (tier, i) {
      var prize = prizes[i];
      if (prize == null || !(prize > 0)) return;
      var value = prize * tier.ways / t.lines;
      parts.push({ tier: tier, ways: tier.ways, prize: prize, value: value });
      total += value;
    });
    return { total: total, parts: parts };
  }

  // A line's long-run value: its fixed prizes in every round it plays, plus
  // its share of the jackpot fund (share of sales × price). Every penny of
  // that fund is paid out in the end, to a jackpot winner or in a rolldown.
  function lineValue(perRound, rounds, jackpotShare, price) { return perRound * rounds + jackpotShare * price; }

  // --- Module 3: hot numbers and shared jackpots -----------------------------
  // Over `draws` draws of k from n, each ball's count has mean draws × k ÷ n
  // and standard deviation √(draws × (k ÷ n) × (1 − k ÷ n)).
  function ballCount(n, k, draws) {
    var p = k / n, mean = draws * p;
    return { mean: mean, sd: Math.sqrt(draws * p * (1 - p)) };
  }
  // The exact chance that one ball's count over `draws` draws falls outside
  // lo..hi (below lo or above hi), summed over every count of the binomial
  // distribution, in logarithms so that thousands of draws don't underflow.
  var MOST_DRAWS = 10000;
  function countOutside(n, k, draws, lo, hi) {
    var p = k / n, logs = [0];
    for (var i = 1; i <= draws; i++) logs[i] = logs[i - 1] + Math.log(i);
    var inside = 0;
    for (var c = Math.max(0, Math.ceil(lo)); c <= Math.min(draws, Math.floor(hi)); c++) {
      inside += Math.exp(logs[draws] - logs[c] - logs[draws - c] + c * Math.log(p) + (draws - c) * Math.log(1 - p));
    }
    return Math.max(0, 1 - inside);
  }
  // Counts for every ball over `draws` draws, using rand() (a number from 0 up
  // to 1) for each pick. The tool passes Math.random; the test a fixed series.
  function simulateCounts(n, k, draws, rand) {
    var counts = [];
    for (var b = 0; b < n; b++) counts.push(0);
    for (var d = 0; d < draws; d++) {
      var balls = counts.map(function (c, i) { return i; });
      for (var j = 0; j < k; j++) {
        var at = Math.floor(rand() * balls.length);
        counts[balls.splice(at, 1)[0]]++;
      }
    }
    return counts;
  }
  // The average share of a jackpot a winning line keeps when the number of
  // other winning lines is random with average `others` (a Poisson count, as
  // for lines chosen independently): (1 − e^−others) ÷ others.
  function averageShare(others) { return others < 1e-9 ? 1 - others / 2 : -Math.expm1(-others) / others; }

  // --- Module 4: one draw, rolldowns and syndicates --------------------------
  // One draw's value, from its advertised jackpot J before any sharing: the
  // fixed prizes in each round plus J times the chance of a jackpot.
  function drawValue(perRound, rounds, jackpot, lines) { return perRound * rounds + jackpot * rounds / lines; }
  // The advertised jackpot at which drawValue equals the price.
  function breakEvenJackpot(perRound, rounds, price, lines) { return (price - perRound * rounds) * lines / rounds; }
  // The Match 3 rolldown prize at which a line is worth its price: per round,
  // the other fixed prizes plus the rolldown Match 2 prize, plus R × the Match 3
  // chance, must come to price ÷ rounds.
  function breakEvenRolldown(otherPerRound, match2Prize, match2Chance, match3Chance, price, rounds) {
    return (price / rounds - otherPerRound - match2Prize * match2Chance) / match3Chance;
  }
  // A syndicate of `members` sharing `lines` different lines: the chance one of
  // them wins the jackpot in a draw of `rounds` rounds (no two lines can both
  // win a round), and each member's cost and long-run value.
  function syndicate(lineCount, members, rounds, lines, price, value) {
    return {
      jackpot: atLeastOnce(lineCount / lines, rounds),
      cost: lineCount * price / members,
      value: lineCount * value / members
    };
  }

  // --- Module 5: what regular saving grows to --------------------------------
  // `yearly` saved at the end of each of `years` years, growing at `rate` a
  // year: yearly × ((1 + rate)^years − 1) ÷ rate (or yearly × years at 0%).
  function futureValue(yearly, rate, years) {
    if (rate === 0) return yearly * years;
    return yearly * Math.expm1(years * Math.log1p(rate)) / rate;
  }

  // --- Module 6: two drums, and jackpots paid over years ---------------------
  // Pick k from n in the first drum and 1 from m in the second. Tiers from
  // matching all k down to none, each with and without the second ball:
  // { lines, tiers: [{ match, extra, ways, chance }] }.
  function twoDrumTiers(n, k, m) {
    var lines = choose(n, k) * m, out = [];
    for (var j = k; j >= 0; j--) {
      var main = choose(k, j) * choose(n - k, k - j);
      out.push({ match: j, extra: true, ways: main, chance: main / lines });
      out.push({ match: j, extra: false, ways: main * (m - 1), chance: main * (m - 1) / lines });
    }
    return { lines: lines, tiers: out };
  }
  // A headline jackpot paid as `payments` yearly payments, the first now, each
  // `step` larger than the one before, adding up to the headline. Returns the
  // first and last payments and their present value at `rate` a year: each
  // payment k years away is worth payment ÷ (1 + rate)^k today.
  function instalments(headline, payments, step, rate) {
    var first = step === 0 ? headline / payments : headline * step / Math.expm1(payments * Math.log1p(step));
    var pv = 0, pay = first;
    for (var k = 0; k < payments; k++) { pv += pay / Math.pow(1 + rate, k); if (k < payments - 1) pay *= 1 + step; }
    return { first: first, last: pay, presentValue: pv };
  }

  var api = {
    MOST_BALLS: MOST_BALLS, MOST_DRAWN: MOST_DRAWN, MOST_ROUNDS: MOST_ROUNDS,
    choose: choose, game: game, matchLines: matchLines, tiers: tiers,
    atLeastOnce: atLeastOnce, never: never,
    LOTTO: LOTTO, fixedValue: fixedValue, lineValue: lineValue,
    ballCount: ballCount, MOST_DRAWS: MOST_DRAWS, countOutside: countOutside, simulateCounts: simulateCounts, averageShare: averageShare,
    drawValue: drawValue, breakEvenJackpot: breakEvenJackpot, breakEvenRolldown: breakEvenRolldown, syndicate: syndicate,
    futureValue: futureValue, twoDrumTiers: twoDrumTiers, instalments: instalments
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.mwLottery = api;
})(this);
