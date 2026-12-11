/* MathsWins lottery engine: the one place lottery games are counted and their
 * chances worked out.
 *
 * Used by the Lottery tools (/assets/lottery-tools.js) in the browser, and by
 * scripts/test-lottery-engine.js in Node, which checks it against brute-force
 * counts of every line of small games and against exact BigInt arithmetic. No
 * DOM, no storage, no network. It grows with the course: each module's
 * contract adds what that module's tool needs, with its tests. Module 1:
 * counting lines, the chance of each prize tier with or without a bonus ball,
 * and the chance per line when a line plays more than one round.
 *
 * A game is "pick k numbers from n; k numbers are drawn, then (optionally) one
 * bonus ball from the n − k left". Every count is an exact whole number; the
 * largest game a tool accepts keeps every count below 2^53.
 */
(function (root) {
  'use strict';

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
  // one of r independent rounds: 1 − (1 − p)^r, worked so that a tiny p keeps
  // its digits (1 − p would round a one-in-45-million chance).
  function atLeastOnce(p, r) {
    if (p <= 0) return 0;
    if (p >= 1) return 1;
    return -Math.expm1(r * Math.log1p(-p));
  }

  // The chance of a line winning nothing in any of r rounds, when each round
  // pays with chance p.
  function never(p, r) { return 1 - atLeastOnce(p, r); }

  var api = {
    MOST_BALLS: MOST_BALLS, MOST_DRAWN: MOST_DRAWN, MOST_ROUNDS: MOST_ROUNDS,
    choose: choose, game: game, matchLines: matchLines, tiers: tiers,
    atLeastOnce: atLeastOnce, never: never
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.mwLottery = api;
})(this);
