/* MathsWins poker engine: the one place poker hands are read, ranked and counted.
 *
 * Used by the poker tools (/assets/poker-tools.js) in the browser, and by
 * scripts/test-poker-engine.js in Node, which checks it against independent
 * counts. No DOM, no storage, no network. Every figure is rounded by the one
 * rule in /assets/tool-numbers.js (nearest, decimals, shownSoThat), which this
 * file reads and scripts/test-tool-numbers.js checks.
 *
 * Cards are numbers 0..51: rank = c >> 2 (0 is a two, 12 an ace), suit = c & 3
 * (spades, hearts, diamonds, clubs).
 */
(function (root) {
  'use strict';

  // The rounding rule (nearest, decimals, shownSoThat) is /assets/tool-numbers.js,
  // shared by every course: loaded before this file in the browser, required in Node.
  var N = typeof module === 'object' && module.exports ? require('./tool-numbers.js') : root.mwNumbers;
  var nearest = N.nearest, decimals = N.decimals, shownSoThat = N.shownSoThat;

  var RANKS = '23456789TJQKA', SUITS = 'shdc';
  var SUIT_SIGNS = { '♠': 's', '♥': 'h', '♦': 'd', '♣': 'c' };

  // 'Ah' -> 50; -1 if it isn't a card. Takes "10" for a ten and suit symbols.
  function card(text) {
    var t = String(text).trim().replace(/^10/, 'T');
    if (t.length !== 2) return -1;
    var r = RANKS.indexOf(t[0].toUpperCase());
    var s = SUITS.indexOf(SUIT_SIGNS[t[1]] || t[1].toLowerCase());
    return r < 0 || s < 0 ? -1 : r * 4 + s;
  }
  function cardName(c) { return RANKS[c >> 2] + SUITS[c & 3]; }

  // "Ah Kd", "AhKd", "A h K d" or "A♥ K♦" -> { cards: [50, 47], bad: [], repeated: [] }.
  // Spaces and commas are ignored and the rest is read two characters at a
  // time, so nothing typed is skipped: a stray character is reported as bad.
  function cards(text) {
    var out = { cards: [], bad: [], repeated: [] };
    var t = String(text).replace(/\uFE0F/g, '').replace(/10/g, 'T').replace(/[\s,]+/g, '');
    var tokens = t.match(/[\s\S]{1,2}/g) || [];
    tokens.forEach(function (tok) {
      var c = card(tok);
      if (c < 0) out.bad.push(tok);
      else if (out.cards.indexOf(c) !== -1) out.repeated.push(tok);
      else out.cards.push(c);
    });
    return out;
  }

  // ---------------------------------------------------------------------------
  // Ranking a hand
  // ---------------------------------------------------------------------------
  function straightHigh(mask) {
    for (var hi = 12; hi >= 4; hi--) { var m = 31 << (hi - 4); if ((mask & m) === m) return hi; }
    if ((mask & 0x100F) === 0x100F) return 3; // ace-two-three-four-five
    return -1;
  }
  function topBits(mask, n) { var out = []; for (var r = 12; r >= 0 && out.length < n; r--) if (mask & (1 << r)) out.push(r); return out; }
  function pack(cat, ks) { var v = cat; for (var i = 0; i < 5; i++) v = v * 16 + (ks[i] === undefined ? 0 : ks[i]); return v; }

  // The best five-card hand among 5, 6 or 7 cards, as a number: higher is better.
  function evaluate(cs) {
    var rc = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], sm = [0, 0, 0, 0], sc = [0, 0, 0, 0], rm = 0, i, r;
    for (i = 0; i < cs.length; i++) { var c = cs[i]; r = c >> 2; var s = c & 3; rc[r]++; sm[s] |= 1 << r; sc[s]++; rm |= 1 << r; }
    var flushMask = 0;
    for (i = 0; i < 4; i++) if (sc[i] >= 5) flushMask = sm[i];
    if (flushMask) { var sf = straightHigh(flushMask); if (sf >= 0) return pack(8, [sf]); }
    var quads = -1, trips = [], pairs = [];
    for (r = 12; r >= 0; r--) { if (rc[r] === 4) quads = r; else if (rc[r] === 3) trips.push(r); else if (rc[r] === 2) pairs.push(r); }
    if (quads >= 0) return pack(7, [quads, topBits(rm & ~(1 << quads), 1)[0]]);
    if (trips.length && (trips.length > 1 || pairs.length)) {
      var pr = trips.length > 1 ? trips[1] : -1; if (pairs.length && pairs[0] > pr) pr = pairs[0];
      return pack(6, [trips[0], pr]);
    }
    if (flushMask) return pack(5, topBits(flushMask, 5));
    var st = straightHigh(rm); if (st >= 0) return pack(4, [st]);
    if (trips.length) return pack(3, [trips[0]].concat(topBits(rm & ~(1 << trips[0]), 2)));
    if (pairs.length >= 2) return pack(2, [pairs[0], pairs[1]].concat(topBits(rm & ~(1 << pairs[0]) & ~(1 << pairs[1]), 1)));
    if (pairs.length) return pack(1, [pairs[0]].concat(topBits(rm & ~(1 << pairs[0]), 3)));
    return pack(0, topBits(rm, 5));
  }
  var CATEGORIES = ['High card', 'One pair', 'Two pair', 'Three of a kind', 'Straight', 'Flush', 'Full house', 'Four of a kind', 'Straight flush'];
  function category(v) { return Math.floor(v / 1048576); }

  // ---------------------------------------------------------------------------
  // Ranges: the 169 kinds of starting hand
  // ---------------------------------------------------------------------------
  // A kind is { hi, lo, type }: ranks 0..12, type 'pair', 's' (suited) or 'o' (offsuit).
  function kindName(k) { return RANKS[k.hi] + RANKS[k.lo] + (k.type === 'pair' ? '' : k.type); }

  // "QQ+, AK, A2s-A5s, 77-55, KTo+, any" -> { kinds: [...], bad: [...] }, each kind once.
  function range(text) {
    var seen = {}, kinds = [], bad = [];
    function add(hi, lo, type) {
      if (hi === lo) type = 'pair';
      if (hi < lo) { var x = hi; hi = lo; lo = x; }
      var types = type === '' ? ['s', 'o'] : [type];
      types.forEach(function (t) {
        var k = { hi: hi, lo: lo, type: t }, name = kindName(k);
        if (!seen[name]) { seen[name] = true; kinds.push(k); }
      });
    }
    function rk(ch) { return RANKS.indexOf(ch.toUpperCase()); }
    // "top 40%" is one part, however it is spaced.
    String(text).replace(/top\s*(\d+(?:\.\d+)?)\s*%/gi, 'top$1%').split(/[\s,]+/).filter(Boolean).forEach(function (t) {
      if (!/^top/i.test(t)) t = t.replace(/10/g, 'T');
      var m, i, j;
      if (/^(any|all|random)$/i.test(t)) { for (i = 0; i < 13; i++) for (j = 0; j <= i; j++) add(i, j, i === j ? 'pair' : ''); return; }
      if ((m = /^top(\d{1,3}(?:\.\d+)?)%$/i.exec(t)) && Number(m[1]) > 0 && Number(m[1]) <= 100) {
        var want = Number(m[1]) / 100 * 1326, got = 0;
        for (i = 0; i < RANKING.length && got < want - 1e-9; i++) {
          var name = RANKING[i], kind = name.length === 2 ? 'pair' : name[2];
          add(rk(name[0]), rk(name[1]), kind);
          got += kind === 'pair' ? 6 : kind === 's' ? 4 : 12;
        }
        return;
      }
      if ((m = /^([2-9TJQKA])\1(\+)?$/i.exec(t))) { for (i = rk(m[1]); i <= (m[2] ? 12 : rk(m[1])); i++) add(i, i, 'pair'); return; }
      if ((m = /^([2-9TJQKA])\1-([2-9TJQKA])\2$/i.exec(t))) {
        var a = rk(m[1]), b = rk(m[2]);
        for (i = Math.min(a, b); i <= Math.max(a, b); i++) add(i, i, 'pair');
        return;
      }
      if ((m = /^([2-9TJQKA])([2-9TJQKA])([so]?)(\+)?$/i.exec(t)) && rk(m[1]) !== rk(m[2])) {
        var hi = Math.max(rk(m[1]), rk(m[2])), lo = Math.min(rk(m[1]), rk(m[2]));
        for (j = lo; j <= (m[4] ? hi - 1 : lo); j++) add(hi, j, m[3].toLowerCase());
        return;
      }
      if ((m = /^([2-9TJQKA])([2-9TJQKA])([so]?)-([2-9TJQKA])([2-9TJQKA])\3$/i.exec(t)) && rk(m[1]) === rk(m[4])) {
        var h = rk(m[1]), l1 = rk(m[2]), l2 = rk(m[5]);
        if (l1 < h && l2 < h) { for (j = Math.min(l1, l2); j <= Math.max(l1, l2); j++) add(h, j, m[3].toLowerCase()); return; }
      }
      bad.push(t);
    });
    return { kinds: kinds, bad: bad };
  }

  // The 169 kinds of starting hand, strongest first, ranked by equity against
  // one random hand: exact, every board and opposing hand counted (9 Dec 2026;
  // docs/audits/poker-ranking.md, figures in scripts/data/poker-preflop-equity.js). "top 40%" in a
  // range means hands from the front of this list until they make up at least
  // that share of the 1,326 two-card combinations.
  var RANKING = ('AA KK QQ JJ TT 99 88 AKs 77 AQs AJs AKo ATs AQo AJo KQs 66 A9s ATo KJs A8s KTs KQo A7s A9o KJo 55 QJs K9s A5s A6s A8o KTo QTs A4s A7o K8s A3s QJo K9o A5o A6o Q9s K7s JTs A2s QTo 44 A4o K6s K8o Q8s A3o K5s J9s Q9o JTo K7o A2o K4s Q7s K6o K3s T9s J8s 33 Q6s Q8o K5o J9o K2s Q5s T8s K4o J7s Q4s Q7o T9o J8o K3o Q6o Q3s 98s T7s J6s K2o 22 Q2s Q5o J5s T8o J7o Q4o 97s J4s T6s J3s Q3o 98o 87s T7o J6o 96s J2s Q2o T5s J5o T4s 97o 86s J4o T6o 95s T3s 76s J3o 87o T2s 85s 96o J2o T5o 94s 75s T4o 93s 86o 65s 84s 95o T3o 92s 76o 74s T2o 54s 85o 64s 83s 94o 75o 82s 73s 93o 65o 53s 63s 84o 92o 43s 74o 72s 54o 64o 52s 62s 83o 42s 82o 73o 53o 63o 32s 43o 72o 52o 62o 42o 32o').split(' ');

  // Every two-card combination of one kind that uses no dead card.
  function combosOfKind(k, dead) {
    var out = [], isDead = {};
    (dead || []).forEach(function (c) { isDead[c] = true; });
    for (var s1 = 0; s1 < 4; s1++) for (var s2 = 0; s2 < 4; s2++) {
      if (k.type === 'pair' && s2 <= s1) continue;
      if (k.type === 's' && s1 !== s2) continue;
      if (k.type === 'o' && s1 === s2) continue;
      var a = k.hi * 4 + s1, b = k.lo * 4 + s2;
      if (!isDead[a] && !isDead[b]) out.push([a, b]);
    }
    return out;
  }
  function combos(kinds, dead) {
    var out = [];
    kinds.forEach(function (k) { out.push.apply(out, combosOfKind(k, dead)); });
    return out;
  }

  // ---------------------------------------------------------------------------
  // Equity: one known hand against one opponent's range
  // ---------------------------------------------------------------------------
  // A small, fast generator with a seed (sfc32), so a test can repeat a run.
  function generator(seed) {
    var a = 0x9E3779B9, b = 0x243F6A88, c = 0xB7E15162, d = seed >>> 0;
    function next() {
      a >>>= 0; b >>>= 0; c >>>= 0; d >>>= 0;
      var t = (a + b) | 0; a = b ^ (b >>> 9); b = (c + (c << 3)) | 0;
      c = (c << 21) | (c >>> 11); d = (d + 1) | 0; t = (t + d) | 0; c = (c + t) | 0;
      return (t >>> 0) / 4294967296;
    }
    for (var i = 0; i < 15; i++) next();
    return next;
  }

  // { win, tie, n, exact }: shares of deals won and tied. Equity = win + tie / 2.
  // Exact (every remaining board) when two cards or fewer are to come; otherwise
  // `sims` random deals, each opponent combination equally likely.
  function equity(hero, board, opp, sims, rand) {
    var w = 0, t = 0, n = 0, need = 5 - board.length, used = {};
    hero.concat(board).forEach(function (c) { used[c] = true; });
    var live = opp.filter(function (v) { return !used[v[0]] && !used[v[1]]; });
    if (!live.length) return null;
    function score(b, v) {
      var x = evaluate(hero.concat(b)), y = evaluate([v[0], v[1]].concat(b));
      if (x > y) w++; else if (x === y) t++;
      n++;
    }
    if (need <= 2) {
      live.forEach(function (v) {
        var deck = [];
        for (var c = 0; c < 52; c++) if (!used[c] && c !== v[0] && c !== v[1]) deck.push(c);
        if (need === 0) score(board, v);
        else if (need === 1) deck.forEach(function (x) { score(board.concat([x]), v); });
        else for (var i = 0; i < deck.length; i++) for (var j = i + 1; j < deck.length; j++) score(board.concat([deck[i], deck[j]]), v);
      });
      return { win: w / n, tie: t / n, n: n, exact: true };
    }
    rand = rand || Math.random;
    for (var k = 0; k < sims; k++) {
      var v = live[Math.floor(rand() * live.length)], b = board.slice(), taken = {};
      taken[v[0]] = taken[v[1]] = true;
      while (b.length < 5) {
        var c2 = Math.floor(rand() * 52);
        if (used[c2] || taken[c2]) continue;
        taken[c2] = true; b.push(c2);
      }
      score(b, v);
    }
    return { win: w / n, tie: t / n, n: n, exact: false };
  }

  // { win, tie, lose, n }: one known hand against several opponents, each the
  // cards known of their hand ([c1, c2], [c1] or null for none, the rest dealt
  // at random), over `sims` random deals of the
  // cards not yet seen. A deal is won when the hand beats every opponent, tied
  // when nobody beats it and at least one opponent matches it, lost otherwise.
  function equityMulti(hero, board, opponents, sims, rand) {
    rand = rand || Math.random;
    var used = {}, deck = [], w = 0, t = 0, n = 0, c;
    hero.concat(board).forEach(function (x) { used[x] = true; });
    opponents.forEach(function (o) { if (o) o.forEach(function (x) { used[x] = true; }); });
    for (c = 0; c < 52; c++) if (!used[c]) deck.push(c);
    var toCome = 5 - board.length, need = toCome;
    opponents.forEach(function (o) { need += 2 - (o ? o.length : 0); });
    for (var k = 0; k < sims; k++) {
      for (var i = 0; i < need; i++) { var j = i + Math.floor(rand() * (deck.length - i)); var s = deck[i]; deck[i] = deck[j]; deck[j] = s; }
      var b = board.concat(deck.slice(0, toCome)), next = toCome, x = evaluate(hero.concat(b)), beaten = false, tied = false;
      for (var o = 0; o < opponents.length && !beaten; o++) {
        var h = (opponents[o] || []).slice();
        while (h.length < 2) h.push(deck[next++]);
        var y = evaluate(h.concat(b));
        if (y > x) beaten = true; else if (y === x) tied = true;
      }
      if (!beaten) { if (tied) t++; else w++; }
      n++;
    }
    return { win: w / n, tie: t / n, lose: (n - w - t) / n, n: n };
  }

  // ---------------------------------------------------------------------------
  // Short stacks: small blind against big blind, no antes, chips only
  // ---------------------------------------------------------------------------
  // The step a short-stack sum is shown in: whole chips for tournament-sized
  // blinds, tenths or hundredths when the blinds are small (0.5 and 1 big blinds).
  function chipUnit(sb) { return sb >= 100 ? 1 : sb >= 10 ? 0.1 : 0.01; }
  function roundTo(x, unit) { return nearest(x / unit) * unit; }

  // All amounts in chips; stack is the smaller of the two stacks before the blinds.
  // The verdict (`better`) is from the exact figures. `shown` is the same working
  // rounded to `unit`, each step from the one shown before it, so a learner adding
  // up the lines on screen gets the total shown; it never decides anything.
  function shove(o) {
    var called = o.equity * (o.stack + o.stack) - o.stack;
    var ev = o.foldRate * o.bb + (1 - o.foldRate) * called;
    var fold = -o.sb;
    // The fold rate at which shoving and folding are worth the same. If being
    // called is worth at least as much as folding, any fold rate will do (0).
    var breakEven = called >= fold ? 0 : (fold - called) / (o.bb - called);
    var unit = o.unit || chipUnit(o.sb);
    var c = roundTo(called, unit), fp = roundTo(o.foldRate * o.bb, unit), cp = roundTo((1 - o.foldRate) * c, unit);
    return {
      called: called, ev: ev, fold: fold, breakEven: breakEven, better: ev > fold,
      shown: { unit: unit, called: c, foldPart: fp, callPart: cp, ev: roundTo(fp + cp, unit), fold: roundTo(fold, unit) }
    };
  }
  function callShove(o) {
    var toCall = o.stack - o.bb, pot = o.stack + o.stack;
    return { toCall: toCall, pot: pot, need: toCall / pot, ev: o.equity * pot - toCall, better: o.equity * pot - toCall > 0 };
  }

  // Calling an all-in for `stack` when you have `posted` in already and `dead`
  // more is in the pot from players who folded. Chips only.
  function allInPrice(stack, posted, dead) {
    var toCall = stack - posted, pot = stack + stack + dead;
    return { toCall: toCall, pot: pot, need: toCall / pot };
  }

  // A win rate that mixes two ways of playing: `share` of hands at `worst`, the rest at `best`.
  function mixedRate(best, worst, share) { return (1 - share) * best + share * worst; }
  // The share of hands at `worst` at which a winning `best` game breaks even overall.
  function breakEvenShare(best, worst) { return best / (best - worst); }

  // ---------------------------------------------------------------------------
  // Deals
  // ---------------------------------------------------------------------------
  function sum(list) { return list.reduce(function (a, b) { return a + b; }, 0); }

  // Each player's chip share of the prize pool.
  function chipChop(stacks, prizes) {
    var chips = sum(stacks), pool = sum(prizes);
    return stacks.map(function (s) { return s / chips * pool; });
  }
  // Everyone first takes the smallest prize still to come; the rest is chip
  // chopped. With fewer prizes than players, some players are guaranteed nothing.
  function floorChop(stacks, prizes) {
    var floor = prizes[stacks.length - 1] || 0, rest = sum(prizes) - floor * stacks.length, chips = sum(stacks);
    return stacks.map(function (s) { return floor + s / chips * rest; });
  }
  // The Independent Chip Model (Malmuth-Harville): chance of first in proportion
  // to chips; then the next place among the players left, the same way.
  function icm(stacks, prizes) {
    var n = stacks.length, value = stacks.map(function () { return 0; });
    function place(left, total, chance, p) {
      if (p >= prizes.length || !left.length) return;
      left.forEach(function (i) {
        var c = chance * stacks[i] / total;
        value[i] += c * prizes[p];
        place(left.filter(function (j) { return j !== i; }), total - stacks[i], c, p + 1);
      });
    }
    place(stacks.map(function (s, i) { return i; }), sum(stacks), 1, 0);
    return value.slice(0, n);
  }

  // Prize money by ICM when some players may have no chips: they have finished
  // in the lowest places and share those prizes; the rest play for the others.
  function icmWithBusts(stacks, prizes) {
    var live = [], out = stacks.map(function () { return 0; });
    stacks.forEach(function (s, i) { if (s > 0) live.push(i); });
    var v = icm(live.map(function (i) { return stacks[i]; }), prizes.slice(0, live.length));
    live.forEach(function (i, k) { out[i] = v[k]; });
    var bust = stacks.length - live.length, left = sum(prizes.slice(live.length, stacks.length));
    stacks.forEach(function (s, i) { if (!(s > 0)) out[i] = left / bust; });
    return out;
  }

  // Player `me` is all-in against player `them` for the smaller of their stacks,
  // with nothing else in the pot. What `me` is worth now, after winning and after
  // losing; the bubble factor (loss / gain); and the share of the time `me` must
  // win for the all-in to pay: loss / (loss + gain).
  function allIn(stacks, prizes, me, them) {
    var m = Math.min(stacks[me], stacks[them]);
    var w = stacks.slice(), l = stacks.slice();
    w[me] += m; w[them] -= m; l[me] -= m; l[them] += m;
    var now = icmWithBusts(stacks, prizes)[me], win = icmWithBusts(w, prizes)[me], lose = icmWithBusts(l, prizes)[me];
    // The factor and the win rate needed always come from the exact figures:
    // rounded money can move them (a gain of pennies rounds to nothing).
    // Less than a penny at stake either way counts as nothing at stake: null.
    var loss = now - lose, gain = win - now, atStake = loss >= 0.005 || gain >= 0.005;
    // `shown`: the money to the penny, with a loss and gain that follow from
    // the figures shown. For display only; nothing is worked out from it.
    var sn = roundTo(now, 0.01), sw = roundTo(win, 0.01), sl = roundTo(lose, 0.01);
    return {
      now: now, win: win, lose: lose, loss: loss, gain: gain,
      factor: !atStake ? null : gain > 0 ? loss / gain : Infinity,
      need: !atStake ? null : loss / (loss + gain),
      shown: { now: sn, win: sw, lose: sl, loss: roundTo(sn - sl, 0.01), gain: roundTo(sw - sn, 0.01) }
    };
  }

  // ---------------------------------------------------------------------------
  // Betting
  // ---------------------------------------------------------------------------
  // A bet into a pot on the last card. alpha: how often they must fold for a
  // bluff to break even. defend: the least they must continue with (1 - alpha).
  // bluffShare: the share of your bets that can be bluffs in balance.
  // bluffsPerValue: balanced bluffs for each value combination.
  function bet(pot, size) {
    return { alpha: size / (pot + size), defend: pot / (pot + size), bluffShare: size / (pot + size + size), bluffsPerValue: size / (pot + size) };
  }
  // What a bluff with no chance of winning at showdown is worth, if they fold `foldRate` of the time.
  function bluffValue(pot, size, foldRate) { return foldRate * pot - (1 - foldRate) * size; }

  // The same fraction of the pot on each remaining street, called each time,
  // that puts the whole stack in by the last one. { fraction, growth, streets: [{ pot, bet }] }.
  function geometric(pot, stack, streets) {
    var growth = Math.pow((pot + stack + stack) / pot, 1 / streets), fraction = (growth - 1) / 2;
    var out = [], p = pot, left = stack;
    for (var i = 0; i < streets; i++) {
      var b = i === streets - 1 ? left : fraction * p;
      out.push({ pot: p, bet: b });
      left -= b; p += b + b;
    }
    // `shown`: the multiplier with enough decimal places (four or more) that
    // (multiplier - 1) / 2, worked out from the figure shown, gives the
    // fraction shown (a percentage to one decimal place).
    var places = 4, tenths = function (x) { return decimals(x * 100, 1); };
    while (places < 12 && tenths((Number(decimals(growth, places)) - 1) / 2) !== tenths(fraction)) places++;
    return { fraction: fraction, growth: growth, streets: out, shown: { growth: decimals(growth, places), fraction: tenths(fraction) + '%' } };
  }

  // ---------------------------------------------------------------------------
  // Reading an opponent (Bayes' rule, by counting)
  // ---------------------------------------------------------------------------
  // Out of `hands` times an opponent reaches the last card: how many bets are
  // strong hands and how many are bluffs. Shares are 0 to 1. share is null if
  // they never bet.
  function betCount(hands, strongShare, betStrong, betWeak) {
    var strong = hands * strongShare, weak = hands - strong, value = strong * betStrong, bluffs = weak * betWeak;
    return { strong: strong, weak: weak, value: value, bluffs: bluffs, bets: value + bluffs, share: value + bluffs > 0 ? bluffs / (value + bluffs) : null };
  }
  // What calling a bet is worth with a hand that beats only a bluff.
  function callValue(pot, size, bluffShare) { return bluffShare * (pot + size) - (1 - bluffShare) * size; }

  // ---------------------------------------------------------------------------
  // Results over time: win rate and standard deviation per 100 hands, in big blinds
  // ---------------------------------------------------------------------------
  // The share of a normal curve below x standard deviations (a series).
  function normalBelow(x) {
    // Far out, the tail by its standard expansion: tiny, but never nought
    // (the series below loses its accuracy there, as a small difference of large numbers).
    if (x < -6) return Math.exp(-x * x / 2) / (-x * Math.sqrt(2 * Math.PI)) * (1 - 1 / (x * x) + 3 / (x * x * x * x));
    if (x > 8) return 1;
    var term = x, total = x;
    for (var k = 1; k < 400 && Math.abs(term) > 1e-17 * Math.abs(total); k++) { term = term * x * x / (2 * k + 1); total += term; }
    return 0.5 + total * Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
  }
  var Z95 = 1.96;
  // The chance of ever falling `drop` big blinds below where you are now. With
  // the bankroll as the drop, it is the risk of ruin. Certain without an edge.
  function fallChance(winRate, sd, drop) { return winRate > 0 ? Math.exp(-2 * winRate * drop / (sd * sd)) : 1; }
  function fallPower(winRate, sd, drop) { return 2 * winRate * drop / (sd * sd); }
  // The bankroll at which the game is a full-Kelly bet, and the one for a chosen risk of ruin.
  function kellyBankroll(winRate, sd) { return sd * sd / winRate; }
  function bankrollFor(winRate, sd, risk) { return -Math.log(risk) * sd * sd / (2 * winRate); }
  // Kelly share of a bankroll for a bet won `p` of the time at `odds` to 1.
  function kellyShare(p, odds) { return (odds * p - (1 - p)) / odds; }
  // Results after a number of hands: the average, the typical swing, the chance
  // of a loss, and the range 95 results in 100 fall in.
  function resultsAfter(winRate, sd, hands) {
    var h = hands / 100, average = winRate * h, swing = sd * Math.sqrt(h);
    return { hundreds: h, average: average, swing: swing, ratio: average / swing, lossChance: normalBelow(-average / swing), low: average - Z95 * swing, high: average + Z95 * swing };
  }
  // How closely results pin down a win rate: the 95% margin either side.
  function winRateMargin(sd, hands) { return Z95 * sd / Math.sqrt(hands / 100); }
  function handsForMargin(sd, margin) { return Math.pow(Z95 * sd / margin, 2) * 100; }

  // Rounds each share to a whole `unit` (1 for pounds, 0.01 for pence) so that
  // the rounded shares still add up to `total`: the largest remainders get the
  // spare units. This is how a deal is paid out.
  function roundToTotal(values, total, unit) {
    var units = Math.round(total / unit), exact = values.map(function (v) { return v / unit; });
    var floors = exact.map(Math.floor), spare = units - floors.reduce(function (a, b) { return a + b; }, 0);
    exact.map(function (v, i) { return { i: i, rem: v - floors[i] }; })
      .sort(function (a, b) { return b.rem - a.rem || a.i - b.i; })
      .slice(0, Math.max(0, spare)).forEach(function (x) { floors[x.i]++; });
    return floors.map(function (f) { return Math.round(f * unit * 100) / 100; });
  }

  var api = {
    RANKS: RANKS, SUITS: SUITS, CATEGORIES: CATEGORIES, RANKING: RANKING,
    card: card, cardName: cardName, cards: cards,
    evaluate: evaluate, category: category,
    range: range, kindName: kindName, combosOfKind: combosOfKind, combos: combos,
    generator: generator, equity: equity, equityMulti: equityMulti,
    shove: shove, callShove: callShove, allInPrice: allInPrice, mixedRate: mixedRate, breakEvenShare: breakEvenShare, chipUnit: chipUnit, roundTo: roundTo,
    chipChop: chipChop, floorChop: floorChop, icm: icm, roundToTotal: roundToTotal,
    icmWithBusts: icmWithBusts, allIn: allIn,
    bet: bet, bluffValue: bluffValue, geometric: geometric,
    betCount: betCount, callValue: callValue,
    normalBelow: normalBelow, Z95: Z95, fallChance: fallChance, fallPower: fallPower,
    kellyBankroll: kellyBankroll, bankrollFor: bankrollFor, kellyShare: kellyShare,
    resultsAfter: resultsAfter, winRateMargin: winRateMargin, handsForMargin: handsForMargin
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.mwPoker = api;
})(this);
