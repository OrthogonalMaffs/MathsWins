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
  function hand(r, a, b, up) {
    var full = shoe(r.decks), comp = without(full, [up, a, b]);
    for (var i = 0; i < 10; i++) if (comp[i] < 0) return null;
    var n = 0; for (i = 0; i < 10; i++) n += comp[i];
    var q = comp.map(function (x) { return x / n; });
    var d = dealer(r, comp, up), pBJ = dealerBlackjack(comp, up);
    function stand(total) {
      var v = d.bust - d.blackjack;
      for (var t = 17; t <= 21; t++) v += total > t ? d[t] : total < t ? -d[t] : 0;
      return v;
    }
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
    out.overall = r.holeCard && !natural ? -pBJ + (1 - pBJ) * out.value : r.holeCard && natural ? (1 - pBJ) * r.blackjackPays : out.value;
    return out;
  }

  // Every starting hand, with its chance: two player cards (in either order)
  // and an upcard, dealt from the full shoe.
  function starts(r) {
    var full = shoe(r.decks), N = 52 * r.decks, list = [];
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
  function houseEdge(r) {
    var key = JSON.stringify(r);
    if (key in edgeMemo) return edgeMemo[key];
    var total = 0;
    starts(r).forEach(function (s) { total += s.p * hand(r, s.a, s.b, s.up).overall; });
    return (edgeMemo[key] = -total);
  }

  // The strategy table: for each kind of hand and upcard, the play with the
  // best value averaged over the two-card hands of that kind, each weighted by
  // its chance. Rows: hard 5 to 17 (not pairs), soft 13 to 20, and pairs.
  function chart(r) {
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
    return table;
  }

  // The chance the dealer busts with an upcard, from a full shoe less the
  // upcard (after the check for blackjack, when there is a hole card).
  function dealerBust(r, up) { return dealer(r, without(shoe(r.decks), [up]), up).bust; }

  // Insurance against an ace: pays 2 to 1 if the dealer's other card is a ten.
  // known: cards already seen besides the ace (the player's, say).
  function insurance(r, known) {
    var comp = without(shoe(r.decks), [0].concat(known || []));
    var n = 0; for (var i = 0; i < 10; i++) n += comp[i];
    var p = comp[9] / n;
    return { ten: comp[9], left: n, chance: p, value: 2 * p - (1 - p) };
  }

  var api = {
    CARDS: CARDS, UPCARDS: UPCARDS, REFERENCE: REFERENCE, rules: rules, shoe: shoe, addCard: addCard, handTotal: handTotal,
    dealer: dealer, dealerBlackjack: dealerBlackjack, dealerBust: dealerBust, hand: hand, starts: starts,
    houseEdge: houseEdge, chart: chart, insurance: insurance
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.mwBlackjack = api;
})(this);
