/* MathsWins blackjack engine: the one place the arithmetic of blackjack is done.
 *
 * Used by the blackjack tools (/assets/blackjack-tools.js) in the browser, and
 * by scripts/test-blackjack-engine.js in Node, which checks it against a second
 * count, simulation and published figures. No DOM, no storage, no network. It
 * grows with the course: each contract adds what its modules' tools need, with
 * its tests. Modules 1–3: the rules, the dealer's results, the value of every
 * play for any starting hand, the strategy table and the house edge.
 *
 * How the values are worked out. For a starting hand, the player's two cards
 * and the dealer's upcard are taken out of the shoe. The dealer's results are
 * then exact for the shoe that is left, cards being taken out as the dealer
 * draws. The player's later cards are drawn from that same shoe (the cards the
 * player draws are not taken out again): the usual "total-dependent" method,
 * within a few hundredths of a per cent of an exact count for 4 to 8 decks,
 * and why this engine allows 4 to 8 decks only. One split is allowed (no
 * resplitting); split aces take one card each.
 *
 * Cards are numbered 0 to 9: 0 is an ace, 1 to 8 are two to nine, 9 is any
 * ten-value card (ten, jack, queen, king).
 */
(function (root) {
  'use strict';

  var CARDS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10'];
  var UPCARDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0]; // the order charts use: 2 to 10, then ace

  // The reference game the lessons use: 6 decks, the dealer stands on soft 17,
  // double on any two cards and after a split, blackjack pays 3 to 2, and no
  // hole card (the dealer's second card comes after the players act; doubles
  // and splits lose in full to a dealer blackjack). No surrender.
  var REFERENCE = { decks: 6, hitSoft17: false, double: 'any', doubleAfterSplit: true, surrender: false, blackjackPays: 1.5, holeCard: false };

  // A full set of rules from the reference and any changes, or null if a
  // change isn't allowed. Late surrender needs a hole card (the dealer checks
  // for blackjack first).
  function rules(o) {
    var r = {}, k;
    for (k in REFERENCE) r[k] = REFERENCE[k];
    for (k in (o || {})) { if (!(k in REFERENCE)) return null; r[k] = o[k]; }
    if ([4, 5, 6, 8].indexOf(r.decks) === -1) return null;
    if (['any', '9-11', '10-11'].indexOf(r.double) === -1) return null;
    if (r.blackjackPays !== 1.5 && r.blackjackPays !== 1.2) return null;
    if (typeof r.hitSoft17 !== 'boolean' || typeof r.doubleAfterSplit !== 'boolean' || typeof r.surrender !== 'boolean' || typeof r.holeCard !== 'boolean') return null;
    if (r.surrender && !r.holeCard) return null;
    return r;
  }

  function shoe(decks) { var c = []; for (var i = 0; i < 9; i++) c.push(4 * decks); c.push(16 * decks); return c; }

  // A total after one more card: [total, soft]. Soft means an ace counted as 11.
  function addCard(total, soft, card) {
    if (card === 0) {
      if (total + 11 <= 21) return [total + 11, true];
      total += 1;
    } else total += card + 1;
    if (total > 21 && soft) return [total - 10, false];
    return [total, soft];
  }
  function handTotal(cards) {
    var t = 0, s = false;
    for (var i = 0; i < cards.length; i++) { var r = addCard(t, s, cards[i]); t = r[0]; s = r[1]; }
    return { total: t, soft: s };
  }

  // The dealer's final results from a shoe, given the upcard: the chance of
  // 17 to 21, of busting and of blackjack. With a hole card the dealer checks
  // for blackjack first, so a hand that goes on is one without blackjack: the
  // hole card is drawn from the cards that don't make one.
  function dealer(r, comp, up) {
    var memo = {};
    function rec(c, total, soft, n) {
      var key = c.join(',') + '|' + total + '|' + soft + '|' + n;
      if (memo[key]) return memo[key];
      var out;
      if (n >= 2 && (total > 17 || (total === 17 && !(r.hitSoft17 && soft)))) {
        out = {}; out[n === 2 && total === 21 ? 'blackjack' : total] = 1;
        return (memo[key] = out);
      }
      out = {};
      var left = 0, skip = -1;
      for (var i = 0; i < 10; i++) left += c[i];
      if (n === 1 && r.holeCard && (up === 0 || up === 9)) { skip = up === 0 ? 9 : 0; left -= c[skip]; }
      for (var card = 0; card < 10; card++) {
        if (!c[card] || card === skip) continue;
        var p = c[card] / left, next = c.slice(); next[card]--;
        var t = addCard(total, soft, card);
        if (t[0] > 21) { out.bust = (out.bust || 0) + p; continue; }
        var sub = rec(next, t[0], t[1], n + 1);
        for (var k in sub) out[k] = (out[k] || 0) + p * sub[k];
      }
      return (memo[key] = out);
    }
    var first = addCard(0, false, up);
    var res = rec(comp, first[0], first[1], 1), full = { 17: 0, 18: 0, 19: 0, 20: 0, 21: 0, bust: 0, blackjack: 0 };
    for (var k in res) full[k] = res[k];
    return full;
  }

  function without(comp, cards) { var c = comp.slice(); for (var i = 0; i < cards.length; i++) c[cards[i]]--; return c; }
  // The chance the dealer has blackjack, before checking, given the shoe left.
  function dealerBlackjack(comp, up) {
    var n = 0; for (var i = 0; i < 10; i++) n += comp[i];
    return up === 0 ? comp[9] / n : up === 9 ? comp[0] / n : 0;
  }

  function canDouble(r, total, soft) {
    if (r.double === 'any') return true;
    if (soft) return false;
    return r.double === '9-11' ? total >= 9 && total <= 11 : total === 10 || total === 11;
  }

  // The value of every play for a starting hand of two cards against an
  // upcard, per £1 of the first stake. With a hole card, the values are those
  // after the dealer has checked and has no blackjack (when the player has to
  // decide); `overall` folds the check back in. Without one, the values carry
  // the risk of a dealer blackjack. Returns null for cards that aren't in the
  // shoe.
  // base: the shoe before these cards come out (a full shoe if not given; a
  // shoe at a true count from atCount() for counting).
  // What every play needs for a starting hand: the shoe left, the chance of
  // each next card, the dealer's results, and the value of standing on a total.
  function situation(r, a, b, up, base) {
    var full = base || shoe(r.decks), comp = without(full, [up, a, b]);
    for (var i = 0; i < 10; i++) if (comp[i] < 0) return null;
    var n = 0; for (i = 0; i < 10; i++) n += comp[i];
    var d = dealer(r, comp, up);
    return {
      comp: comp, q: comp.map(function (x) { return x / n; }), d: d, pBJ: dealerBlackjack(comp, up),
      stand: function (total) {
        var v = d.bust - d.blackjack;
        for (var t = 17; t <= 21; t++) v += total > t ? d[t] : total < t ? -d[t] : 0;
        return v;
      }
    };
  }

  function hand(r, a, b, up, base) {
    var sit = situation(r, a, b, up, base);
    if (!sit) return null;
    var comp = sit.comp, q = sit.q, d = sit.d, pBJ = sit.pBJ, stand = sit.stand;
    var bestMemo = {}, hitMemo = {};
    function best(total, soft) {
      var key = total + '|' + soft;
      if (key in bestMemo) return bestMemo[key];
      var v = stand(total);
      if (total < 21) v = Math.max(v, hit(total, soft));
      return (bestMemo[key] = v);
    }
    function hit(total, soft) {
      var key = total + '|' + soft;
      if (key in hitMemo) return hitMemo[key];
      var v = 0;
      for (var c = 0; c < 10; c++) { var t = addCard(total, soft, c); v += q[c] * (t[0] > 21 ? -1 : best(t[0], t[1])); }
      return (hitMemo[key] = v);
    }
    function double(total, soft) {
      var v = 0;
      for (var c = 0; c < 10; c++) { var t = addCard(total, soft, c); v += q[c] * (t[0] > 21 ? -2 : 2 * stand(t[0])); }
      return v;
    }
    var h = handTotal([a, b]), natural = h.total === 21;
    var out = { cards: [a, b], up: up, total: h.total, soft: h.soft, natural: natural, dealerBlackjack: pBJ, dealer: d, options: {} };
    if (natural) {
      // Paid at the blackjack rate unless the dealer also has blackjack.
      out.options.stand = r.holeCard ? r.blackjackPays : (1 - pBJ) * r.blackjackPays;
    } else {
      out.options.stand = stand(h.total);
      out.options.hit = hit(h.total, h.soft);
      if (canDouble(r, h.total, h.soft)) out.options.double = double(h.total, h.soft);
      if (a === b) {
        var v = 0;
        for (var c = 0; c < 10; c++) {
          var t = addCard(0, false, a); t = addCard(t[0], t[1], c);
          var one;
          if (a === 0) one = stand(t[0]);
          else {
            one = best(t[0], t[1]);
            if (r.doubleAfterSplit && canDouble(r, t[0], t[1])) one = Math.max(one, double(t[0], t[1]));
          }
          v += q[c] * one;
        }
        out.options.split = 2 * v;
      }
      if (r.surrender) out.options.surrender = -0.5;
    }
    var bestPlay = 'stand';
    for (var k in out.options) if (out.options[k] > out.options[bestPlay]) bestPlay = k;
    out.best = bestPlay;
    out.value = out.options[bestPlay];

    // The chance of each result of the round, in stakes, for the best play
    // (used for the spread of results and the chance of ruin). The player hits
    // while hitting is worth more than standing, as in best(). The two hands
    // of a split share the dealer's cards; their results are combined here as
    // if they were independent, which leaves the average exact and the
    // spread very slightly off.
    function finals(total, soft) {
      var res = {};
      if (total >= 21 || stand(total) >= hit(total, soft)) { res[total] = 1; return res; }
      for (var c2 = 0; c2 < 10; c2++) {
        var t2 = addCard(total, soft, c2);
        if (t2[0] > 21) { res.bust = (res.bust || 0) + q[c2]; continue; }
        var sub = finals(t2[0], t2[1]);
        for (var f in sub) res[f] = (res[f] || 0) + q[c2] * sub[f];
      }
      return res;
    }
    function settle(fin, stake) {
      var res = {};
      function put(x, p) { res[x] = (res[x] || 0) + p; }
      for (var f in fin) {
        if (f === 'bust') { put(-stake, fin[f]); continue; }
        var t3 = Number(f);
        put(-stake, fin[f] * d.blackjack);
        put(stake, fin[f] * d.bust);
        for (var dt = 17; dt <= 21; dt++) put(t3 > dt ? stake : t3 < dt ? -stake : 0, fin[f] * d[dt]);
      }
      return res;
    }
    function oneCard(total, soft, then) {
      var res = {};
      for (var c3 = 0; c3 < 10; c3++) {
        var t4 = addCard(total, soft, c3), sub = then(t4[0], t4[1]);
        for (var x in sub) res[x] = (res[x] || 0) + q[c3] * sub[x];
      }
      return res;
    }
    var dist;
    if (natural) { dist = {}; dist[0] = pBJ; dist[r.blackjackPays] = (dist[r.blackjackPays] || 0) + 1 - pBJ; }
    else if (bestPlay === 'surrender') dist = { '-0.5': 1 };
    else if (bestPlay === 'stand') { var f0 = {}; f0[h.total] = 1; dist = settle(f0, 1); }
    else if (bestPlay === 'hit') dist = oneCard(h.total, h.soft, function (t, sf) { return settle(t > 21 ? { bust: 1 } : finals(t, sf), 1); });
    else if (bestPlay === 'double') dist = oneCard(h.total, h.soft, function (t) { var f1 = {}; f1[t > 21 ? 'bust' : t] = 1; return settle(f1, 2); });
    else {
      var one = oneCard.apply(null, (function () { var t0 = addCard(0, false, a); return [t0[0], t0[1]]; })().concat([function (t, sf) {
        if (a === 0) { var f2 = {}; f2[t] = 1; return settle(f2, 1); }
        if (r.doubleAfterSplit && canDouble(r, t, sf) && double(t, sf) > best(t, sf)) return oneCard(t, sf, function (t5) { var f3 = {}; f3[t5 > 21 ? 'bust' : t5] = 1; return settle(f3, 2); });
        return settle(finals(t, sf), 1);
      }]));
      dist = {};
      for (var x1 in one) for (var x2 in one) { var sum = Number(x1) + Number(x2); dist[sum] = (dist[sum] || 0) + one[x1] * one[x2]; }
    }
    if (r.holeCard && !natural && (up === 0 || up === 9)) {
      var withCheck = {}; withCheck[-1] = pBJ;
      for (var y in dist) withCheck[y] = (withCheck[y] || 0) + (1 - pBJ) * dist[y];
      dist = withCheck;
    }
    out.outcomes = dist;
    out.overall = r.holeCard && !natural ? -pBJ + (1 - pBJ) * out.value : r.holeCard && natural ? (1 - pBJ) * r.blackjackPays : out.value;
    return out;
  }

  // Every starting hand, with its chance: two player cards (in either order)
  // and an upcard, dealt from the full shoe.
  function starts(r, base) {
    var full = base || shoe(r.decks), N = 0, list = [];
    for (var i = 0; i < 10; i++) N += full[i];
    for (var up = 0; up < 10; up++) for (var a = 0; a < 10; a++) for (var b = a; b < 10; b++) {
      var c = full.slice(), p = c[up] / N; c[up]--;
      p *= c[a] / (N - 1); c[a]--;
      p *= c[b] / (N - 2);
      if (a !== b) p *= 2;
      list.push({ a: a, b: b, up: up, p: p });
    }
    return list;
  }

  // The house edge: minus the average result per £1 of first stake, playing
  // the best play for every starting hand.
  var edgeMemo = {};
  function houseEdge(r, base) {
    var key = JSON.stringify(r) + (base ? '|' + base.join(',') : '');
    if (key in edgeMemo) return edgeMemo[key];
    var total = 0;
    starts(r, base).forEach(function (s) { total += s.p * hand(r, s.a, s.b, s.up, base).overall; });
    return (edgeMemo[key] = -total);
  }

  // The strategy table: for each kind of hand and upcard, the play with the
  // best value averaged over the two-card hands of that kind, each weighted by
  // its chance. Rows: hard 5 to 17 (not pairs), soft 13 to 20, and pairs.
  var chartMemo = {};
  function chart(r) {
    var key = JSON.stringify(r);
    if (key in chartMemo) return chartMemo[key];
    var groups = {};
    starts(r).forEach(function (s) {
      var h = handTotal([s.a, s.b]);
      if (h.total === 21 && h.soft && s.a !== s.b) return; // blackjack
      var row = s.a === s.b ? 'pair:' + CARDS[s.a] : (h.soft ? 'soft:' : 'hard:') + h.total;
      if (s.a !== s.b && !h.soft && h.total > 17) return; // hard 18 to 20: always stand
      var key = row + '|' + s.up;
      var o = hand(r, s.a, s.b, s.up).options;
      if (!groups[key]) groups[key] = { weight: 0, sums: {} };
      var g = groups[key]; g.weight += s.p;
      for (var k in o) g.sums[k] = (g.sums[k] || 0) + s.p * o[k];
    });
    var table = {};
    Object.keys(groups).forEach(function (key) {
      var g = groups[key], bestPlay = null, bestValue = -Infinity, values = {};
      for (var k in g.sums) {
        // a play every hand of the row can make
        values[k] = g.sums[k] / g.weight;
        if (values[k] > bestValue) { bestValue = values[k]; bestPlay = k; }
      }
      var parts = key.split('|'), row = parts[0], up = Number(parts[1]);
      if (!table[row]) table[row] = {};
      table[row][up] = { play: bestPlay, values: values };
    });
    return (chartMemo[key] = table);
  }

  // The chance the dealer busts with an upcard, from a full shoe less the
  // upcard (after the check for blackjack, when there is a hole card).
  function dealerBust(r, up) { return dealer(r, without(shoe(r.decks), [up]), up).bust; }

  // Insurance against an ace: pays 2 to 1 if the dealer's other card is a ten.
  // known: cards already seen besides the ace (the player's, say).
  function insurance(r, known, base) {
    var comp = without(base || shoe(r.decks), [0].concat(known || []));
    var n = 0; for (var i = 0; i < 10; i++) n += comp[i];
    var p = comp[9] / n;
    return { ten: comp[9], left: n, chance: p, value: 2 * p - (1 - p) };
  }

  // The chance of each result of a round (in stakes), over every starting
  // hand, playing the best play; with its average and standard deviation.
  var roundMemo = {};
  function round(r) {
    var key = JSON.stringify(r);
    if (key in roundMemo) return roundMemo[key];
    var dist = {};
    starts(r).forEach(function (s) {
      var o = hand(r, s.a, s.b, s.up).outcomes;
      for (var x in o) dist[x] = (dist[x] || 0) + s.p * o[x];
    });
    var mean = 0, sq = 0;
    for (var x in dist) { mean += Number(x) * dist[x]; sq += Number(x) * Number(x) * dist[x]; }
    return (roundMemo[key] = { dist: dist, mean: mean, sd: Math.sqrt(sq - mean * mean) });
  }

  // The chance of losing a bankroll of `units` stakes within `hands` rounds,
  // betting one stake a round, by following every running total (in half
  // stakes) through the rounds. The bankroll is lost once it reaches zero or
  // below (a round's loss is allowed to take it below zero).
  var MOST_RUIN_HANDS = 5000, MOST_RUIN_UNITS = 500;
  function ruin(r, units, hands) {
    if (!(units > 0 && units <= MOST_RUIN_UNITS && hands >= 1 && hands <= MOST_RUIN_HANDS && units === Math.round(units) && hands === Math.round(hands))) return null;
    var steps = [], d = round(r).dist, most = 0;
    for (var x in d) if (d[x] > 0) { steps.push([Math.round(Number(x) * 2), d[x]]); most = Math.max(most, Math.round(Number(x) * 2)); }
    // Running totals in half stakes, from 1 (just above ruin) upwards. Only the
    // range that still holds any chance is followed; chances below 1e-16 at the
    // edges are let go (they can't change the answer at the places shown).
    var size = units * 2 + most * hands + 1, cur = new Float64Array(size), gone = 0, lo = units * 2, hi = units * 2;
    cur[units * 2] = 1;
    for (var n = 0; n < hands; n++) {
      var next = new Float64Array(size), nlo = size, nhi = 0;
      for (var i = lo; i <= hi; i++) {
        var p = cur[i]; if (!p) continue;
        for (var k = 0; k < steps.length; k++) {
          var j = i + steps[k][0];
          if (j <= 0) gone += p * steps[k][1];
          else { next[j] += p * steps[k][1]; if (j < nlo) nlo = j; if (j > nhi) nhi = j; }
        }
      }
      while (nhi > nlo && next[nhi] < 1e-16) nhi--;
      cur = next; lo = nlo; hi = nhi;
    }
    return gone;
  }

  // Side bets, from a shoe of `decks` decks of 52 distinct cards. Cards here
  // are 0 to 51: rank = card % 13 (0 ace, 1 two, … 9 ten, 10 jack, 11 queen,
  // 12 king), suit = floor(card / 13); suits 0 and 1 red, 2 and 3 black.
  // Perfect Pairs: the player's first two cards. pays: { perfect, coloured, mixed }.
  function perfectPairs(decks, pays) {
    var n = 52 * decks, same = decks - 1, colour = decks, other = 2 * decks;
    var p = { perfect: same / (n - 1), coloured: colour / (n - 1), mixed: other / (n - 1) };
    p.none = 1 - p.perfect - p.coloured - p.mixed;
    p.value = pays.perfect * p.perfect + pays.coloured * p.coloured + pays.mixed * p.mixed - p.none;
    return p;
  }
  // 21+3: the player's two cards and the dealer's upcard as a three-card
  // poker hand. Straights may be ace low (A-2-3) or ace high (Q-K-A).
  // pays: { suitedTrips, straightFlush, trips, straight, flush }; a missing
  // entry falls to the next hand down (suited trips counts as trips, a
  // straight flush as a straight or flush), as a pay table says.
  var threeMemo = {};
  function threeCard(decks) {
    if (threeMemo[decks]) return threeMemo[decks];
    var counts = { suitedTrips: 0, straightFlush: 0, trips: 0, straight: 0, flush: 0, none: 0 }, total = 0;
    // every set of three cards from the shoe, counted by the ways to pick them
    for (var i = 0; i < 52; i++) for (var j = i; j < 52; j++) for (var k = j; k < 52; k++) {
      var w;
      if (i === j && j === k) w = decks * (decks - 1) * (decks - 2) / 6;
      else if (i === j) w = decks * (decks - 1) / 2 * decks;
      else if (j === k) w = decks * decks * (decks - 1) / 2;
      else w = decks * decks * decks;
      if (!w) continue;
      total += w;
      var ra = [i % 13, j % 13, k % 13].sort(function (x, y) { return x - y; }), su = [Math.floor(i / 13), Math.floor(j / 13), Math.floor(k / 13)];
      var flush = su[0] === su[1] && su[1] === su[2], trips = ra[0] === ra[2];
      var straight = !trips && ra[0] !== ra[1] && ra[1] !== ra[2] && ((ra[2] - ra[0] === 2) || (ra[0] === 0 && ra[1] === 11 && ra[2] === 12));
      if (trips && flush) counts.suitedTrips += w;
      else if (straight && flush) counts.straightFlush += w;
      else if (trips) counts.trips += w;
      else if (straight) counts.straight += w;
      else if (flush) counts.flush += w;
      else counts.none += w;
    }
    var p = { counts: counts, total: total };
    for (var c in counts) p[c] = counts[c] / total;
    return (threeMemo[decks] = p);
  }
  function plus3(decks, pays) {
    var p = threeCard(decks), v = -p.none, order = ['suitedTrips', 'straightFlush', 'trips', 'straight', 'flush'];
    // a hand the table doesn't name is paid as the next one down it does
    var fallback = { suitedTrips: ['suitedTrips', 'trips', 'flush'], straightFlush: ['straightFlush', 'straight', 'flush'], trips: ['trips'], straight: ['straight'], flush: ['flush'] };
    order.forEach(function (h) {
      var pay = null;
      fallback[h].some(function (f) { if (pays[f] != null) { pay = pays[f]; return true; } return false; });
      v += pay == null ? -p[h] : pay * p[h];
    });
    var out = { value: v, pays: {} }; for (var x in p) out[x] = p[x];
    order.forEach(function (h) { var pay = null; fallback[h].some(function (f) { if (pays[f] != null) { pay = pays[f]; return true; } return false; }); out.pays[h] = pay; });
    return out;
  }

  // Even money: a player blackjack against a dealer ace. Taking it pays 1 for
  // certain; declining pays 3 to 2 (or the table's rate) unless the dealer has
  // blackjack, when the stake comes back.
  function evenMoney(r) {
    var ins = insurance(r, [0, 9]);
    return { take: 1, decline: (1 - ins.chance) * r.blackjackPays, ten: ins.chance };
  }

  // Rounds dealt from a real shoe, for the myths: the player plays the
  // strategy table; others at the table (before or after the player) take
  // cards by their own rule. The shoe is reshuffled when three quarters is
  // used. rand: a function giving numbers in [0, 1). Returns the player's
  // results: average per round and its standard error.
  var MOST_ROUNDS = 50000;
  function simulate(r, o, rounds, rand) {
    if (!(rounds >= 1 && rounds <= MOST_ROUNDS)) return null;
    o = o || {};
    var table = chart(r), cards = [], left = 0, cut = Math.floor(52 * r.decks / 4);
    function fill() { cards = []; var c = shoe(r.decks); for (var k = 0; k < 10; k++) for (var m = 0; m < c[k]; m++) cards.push(k); left = cards.length; }
    function deal() { var i = Math.floor(rand() * left), c = cards[i]; cards[i] = cards[left - 1]; left--; return c; }
    function playOther(h, up, rule) {
      for (;;) {
        var t = handTotal(h);
        if (t.total >= 21) return;
        if (rule === 'never') return;
        if (rule === 'always' && t.total <= 16) { h.push(deal()); continue; }
        if (rule === 'always') return;
        if (decide(h, up, false, true) !== 'hit') return;
        h.push(deal());
      }
    }
    // The table's play for a hand; a hand that may not double takes hit or
    // stand, whichever is worth more; noPair: a pair that may not be split again.
    function decide(h, up, canDbl, noPair) {
      var t = handTotal(h);
      if (t.total >= 21) return 'stand';
      var row = !noPair && h.length === 2 && h[0] === h[1] ? 'pair:' + CARDS[h[0]] : (t.soft ? 'soft:' : 'hard:') + t.total;
      var cell = table[row] && table[row][up];
      var play = cell ? cell.play : (t.soft ? (t.total <= 17 ? 'hit' : 'stand') : (t.total <= 11 ? 'hit' : 'stand'));
      if (play === 'double' && !canDbl) {
        var hv = cell.values;
        play = (hv.hit != null && hv.hit > hv.stand) ? 'hit' : 'stand';
      }
      return play;
    }
    function dealerPlay(dh) {
      for (;;) {
        var t = handTotal(dh);
        if (t.total > 21) return 'bust';
        if (t.total > 17 || (t.total === 17 && !(r.hitSoft17 && t.soft))) return dh.length === 2 && t.total === 21 ? 'blackjack' : t.total;
        dh.push(deal());
      }
    }
    function settleHand(h, stake, d) {
      var t = handTotal(h).total;
      if (t > 21) return -stake;
      if (d === 'blackjack') return -stake;
      if (d === 'bust' || t > d) return stake;
      return t < d ? -stake : 0;
    }
    fill();
    var sum = 0, sq = 0, before = o.before || 0, after = o.after || 0;
    for (var g = 0; g < rounds; g++) {
      if (left < cut) fill();
      var others = [], k2, i2;
      for (k2 = 0; k2 < before + after; k2++) others.push([deal()]);
      var mine = [deal()], up = deal();
      others.forEach(function (h) { h.push(deal()); });
      mine.push(deal());
      var hole = deal(), dh = [up, hole];
      var dealerBJ = handTotal(dh).total === 21;
      for (i2 = 0; i2 < before; i2++) if (!(r.holeCard && dealerBJ)) playOther(others[i2], up, o.rule || 'well');
      var result = 0, myT = handTotal(mine);
      if (myT.total === 21) result = dealerBJ ? 0 : r.blackjackPays;
      else if (r.holeCard && dealerBJ) result = -1;
      else {
        var play = decide(mine, up, true), hands = [];
        if (play === 'split') {
          var h1 = [mine[0], deal()], h2 = [mine[1], deal()];
          [h1, h2].forEach(function (h) {
            if (mine[0] === 0) { hands.push([h, 1]); return; }
            var t2 = handTotal(h), p2 = decide(h, up, r.doubleAfterSplit && canDouble(r, t2.total, t2.soft), true);
            if (p2 === 'double') { h.push(deal()); hands.push([h, 2]); return; }
            while (p2 === 'hit') { h.push(deal()); p2 = decide(h, up, false, true); }
            hands.push([h, 1]);
          });
        } else if (play === 'double') { mine.push(deal()); hands.push([mine, 2]); }
        else { while (play === 'hit') { mine.push(deal()); play = decide(mine, up, false, true); } hands.push([mine, 1]); }
        for (i2 = before; i2 < before + after; i2++) playOther(others[i2], up, o.rule || 'well');
        var allBust = hands.every(function (h) { return handTotal(h[0]).total > 21; });
        var d = allBust ? null : dealerPlay(dh);
        hands.forEach(function (h) { result += allBust ? -h[1] : settleHand(h[0], h[1], d); });
      }
      sum += result; sq += result * result;
    }
    var mean = sum / rounds;
    return { rounds: rounds, mean: mean, se: Math.sqrt((sq / rounds - mean * mean) / rounds) };
  }

  // Counting (Hi-Lo): 2 to 6 count +1, 7 to 9 count 0, ten-value cards and
  // aces count −1, as each is seen. The true count is the running count
  // divided by the decks left to deal.
  var HI_LO = [-1, 1, 1, 1, 1, 1, 0, 0, 0, -1];
  function runningCount(cards) { var c = 0; for (var i = 0; i < cards.length; i++) c += HI_LO[cards[i]]; return c; }
  // The shoe left at a true count: `decksLeft` decks of cards in their usual
  // mix, except that the cards already seen held more low cards than high
  // ones, by the running count (true count × decks left). So the shoe left
  // is short of low cards by half the running count, spread evenly over 2 to
  // 6, and has half the running count more high cards, spread over tens and
  // aces in their usual 4 to 1 mix: its high cards outnumber its low cards by
  // the running count. This is the average shoe at that count; card counts
  // can be fractions. Published index numbers come from simulating real
  // shoes and are rounded, so this method lands within a point or two of them.
  function atCount(decksLeft, trueCount) {
    var rc = trueCount * decksLeft, c = shoe(decksLeft);
    for (var i = 1; i <= 5; i++) c[i] -= rc / 2 / 5;
    c[9] += rc / 2 * 4 / 5; c[0] += rc / 2 / 5;
    // at least three of every kind, so any starting hand (two cards and an
    // upcard) can still be dealt from it
    for (i = 0; i < 10; i++) if (c[i] < 3) return null;
    return c;
  }
  // The true count at which a play becomes worth more than another, for a
  // two-card hand against an upcard, searched in steps of one from −10 to
  // +10: the lowest whole count at which `play` is worth at least as much as
  // `instead`, or null if it never is. With a hole card the values are after
  // the dealer's check.
  function index(r, a, b, up, play, instead, decksLeft) {
    for (var t = -10; t <= 10; t++) {
      var base = atCount(decksLeft, t);
      if (!base) continue;
      var o = hand(r, a, b, up, base).options;
      if (o[play] != null && o[instead] != null && o[play] >= o[instead]) return t;
    }
    return null;
  }

  // Playing styles other than the strategy table, for the session review.
  //   table: the strategy table (every play at its best);
  //   noDoubles: the best of hitting and standing, never doubling or splitting;
  //   neverBust: never take a card that could bust the hand: hit hard 11 or
  //     less and soft 17 or less, stand otherwise; never double or split;
  //   mimic: play like the dealer: hit 16 or less, stand on 17 or more (and
  //     hit soft 17 if the dealer does), never double or split.
  var STYLES = ['table', 'noDoubles', 'neverBust', 'mimic'];
  // The value of a starting hand played in a style, per £1 (folding in the
  // dealer's check, as `overall` does), and the first play the style makes.
  function styleHand(r, a, b, up, style, base) {
    if (style === 'table') { var h0 = hand(r, a, b, up, base); return { value: h0.overall, play: h0.best, natural: h0.natural }; }
    var sit = situation(r, a, b, up, base), q = sit.q, stand = sit.stand, memo = {};
    var start = handTotal([a, b]);
    if (start.total === 21) { var hn = hand(r, a, b, up, base); return { value: hn.overall, play: 'stand', natural: true }; }
    function hits(total, soft) {
      if (style === 'neverBust') return soft ? total <= 17 : total <= 11;
      if (style === 'mimic') return total <= 16 || (total === 17 && soft && r.hitSoft17);
      return null;
    }
    function value(total, soft) {
      var key = total + '|' + soft;
      if (key in memo) return memo[key];
      var st = stand(total), h = null;
      if (total < 21) {
        h = 0;
        for (var c = 0; c < 10; c++) { var t = addCard(total, soft, c); h += q[c] * (t[0] > 21 ? -1 : value(t[0], t[1])); }
      }
      var rule = hits(total, soft), v = rule === null ? (h === null ? st : Math.max(st, h)) : (rule && h !== null ? h : st);
      return (memo[key] = v);
    }
    var v = value(start.total, start.soft), firstHit;
    var rule0 = hits(start.total, start.soft);
    if (rule0 === null) { var stand0 = stand(start.total); firstHit = v > stand0 + 1e-15; } else firstHit = rule0;
    var overall = r.holeCard && (up === 0 || up === 9) ? -sit.pBJ + (1 - sit.pBJ) * v : v;
    return { value: overall, play: firstHit ? 'hit' : 'stand', natural: false };
  }
  // The house edge of a style: minus its average result over every starting hand.
  var styleMemo = {};
  function styleEdge(r, style) {
    var key = JSON.stringify(r) + '|' + style;
    if (key in styleMemo) return styleMemo[key];
    var total = 0;
    starts(r).forEach(function (s) { total += s.p * styleHand(r, s.a, s.b, s.up, style).value; });
    return (styleMemo[key] = -total);
  }

  var api = {
    CARDS: CARDS, UPCARDS: UPCARDS, REFERENCE: REFERENCE, rules: rules, shoe: shoe, addCard: addCard, handTotal: handTotal,
    dealer: dealer, dealerBlackjack: dealerBlackjack, dealerBust: dealerBust, hand: hand, starts: starts,
    houseEdge: houseEdge, chart: chart, insurance: insurance,
    round: round, ruin: ruin, MOST_RUIN_HANDS: MOST_RUIN_HANDS, MOST_RUIN_UNITS: MOST_RUIN_UNITS,
    STYLES: STYLES, styleHand: styleHand, styleEdge: styleEdge,
    HI_LO: HI_LO, runningCount: runningCount, atCount: atCount, index: index,
    perfectPairs: perfectPairs, threeCard: threeCard, plus3: plus3, evenMoney: evenMoney, simulate: simulate, MOST_ROUNDS: MOST_ROUNDS
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.mwBlackjack = api;
})(this);
