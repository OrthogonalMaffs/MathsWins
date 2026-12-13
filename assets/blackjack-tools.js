/* MathsWins blackjack lesson tools, registered with the shared tool runner
 * (/assets/lesson-tools.js). Every figure comes from the blackjack engine
 * (/assets/blackjack-engine.js); these tools only take the inputs, call it and
 * show the result. Tools: bjplay (Module 1), bjsoft (Module 2), bjsplit (Module 3),
 * bjside (Module 4), bjmyth (Module 5), bjruin (Module 6), bjrules (Module 7),
 * bjcount (Module 8), bjdrill (Module 9), bjindex (Module 10), bjsession (Module 11).
 */
(function () {
  'use strict';
  var B = window.mwBlackjack, N = window.mwNumbers, T = window.mwLessonTools;
  if (!B || !T) return;
  var parts = T.parts;
  var el = parts.el, field = parts.field, button = parts.button, mathsBox = parts.mathsBox,
    plain = parts.plain, problem = parts.problem, show = parts.show, fixed = parts.fixed,
    select = parts.select, number = parts.number;

  function pounds(text, most) { var n = number(text, most); return /\.\d{3,}\s*$/.test(String(text)) ? NaN : n; }
  // Pounds and pence, with a minus sign only if the amount shown isn't zero.
  function signedMoney(x) { return (Number(N.decimals(x, 2)) < 0 ? '−' : '') + '£' + fixed(x, 2); }
  var NAMES = { stand: 'Stand', hit: 'Hit', double: 'Double', split: 'Split', surrender: 'Surrender' };
  var CARD_CHOICES = B.CARDS.map(function (c, i) { return [String(i), i === 9 ? '10, jack, queen or king' : i === 0 ? 'Ace' : c]; });
  var UP_CHOICES = B.UPCARDS.map(function (i) { return [String(i), i === 9 ? '10, jack, queen or king' : i === 0 ? 'Ace' : B.CARDS[i]]; });
  function cardName(i) { return i === 0 ? 'ace' : i === 9 ? '10' : B.CARDS[i]; }

  // The table's rules: the reference game, with the choices a reader can change.
  function ruleFields(form) {
    return {
      hole: select(form, 'Dealer\'s second card', [['no', 'Dealt after the players act (no hole card)'], ['yes', 'Dealt face down; dealer checks for blackjack']], 'no'),
      soft17: select(form, 'Dealer on soft 17', [['stand', 'Stands'], ['hit', 'Hits']], 'stand'),
      decks: select(form, 'Decks', [['4', '4 decks'], ['6', '6 decks'], ['8', '8 decks']], '6')
    };
  }
  function readRules(f) { return B.rules({ holeCard: f.hole.value === 'yes', hitSoft17: f.soft17.value === 'hit', decks: Number(f.decks.value) }); }

  // A value per £1 as a percentage of the stake, shown with enough places that
  // the stake times the percentage gives the pounds shown.
  function moneyLine(name, stake, v) {
    var pct = N.shownSoThat(v * 100, 2, function (x) { return N.decimals(Math.abs(stake * x / 100), 2) === N.decimals(Math.abs(stake * v), 2); });
    return name + ': £' + fixed(stake, 2) + ' × ' + (v < 0 ? '−' : '') + pct.replace('-', '') + '% = ' + signedMoney(stake * v);
  }
  function ranked(options) {
    return Object.keys(options).sort(function (a, b) { return options[b] - options[a]; });
  }

  // Modules 1 and 2: the value of every play for a hand against an upcard.
  // Module 1 opens on hard 16 against a 10, Module 2 on soft 17 against an 8.
  function playTool(ui, first, second, upcard) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Choose your two cards and the dealer\'s face-up card, and type your stake. It works out what each play gives back on average, from every way the rest of the hand can go: stand (take no more cards), hit (take a card, and keep playing well), double (double the stake for exactly one more card) and, with a pair, split. The best play is the one that loses least, or wins most, on average. The table\'s rules are set to the course\'s game; you can change them.'));
    var c1 = select(form, 'Your first card', CARD_CHOICES, first);
    var c2 = select(form, 'Your second card', CARD_CHOICES, second);
    var up = select(form, 'Dealer\'s face-up card', UP_CHOICES, upcard);
    var stakeIn = field(form, 'Stake (£)', '10');
    var rf = ruleFields(form);
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);
    function run() {
      var stake = pounds(stakeIn.value, 100000);
      if (!(stake > 0)) return show(out, [problem('The stake must be an amount of pounds above 0 and no more than 100,000, with at most two decimal places, such as 10.')]);
      var r = readRules(rf), a = Number(c1.value), b = Number(c2.value), u = Number(up.value);
      var h = B.hand(r, a, b, u);
      var desc = (h.soft ? 'soft ' : 'hard ') + h.total + ' against a dealer ' + cardName(u);
      if (h.natural) return show(out, [mathsBox(['Blackjack: an ace and a 10-value card']), plain('That\'s blackjack: no decision to make. It is paid at 3 to 2 unless the dealer also has blackjack, when the stake comes back.')]);
      var order = ranked(h.options), lines = ['Your hand: ' + desc];
      order.forEach(function (k) { lines.push(moneyLine(NAMES[k], stake, h.options[k])); });
      lines.push('Dealer busts: ' + N.percent(h.dealer.bust, 2));
      if (!r.holeCard && (u === 0 || u === 9)) lines.push('Dealer blackjack: ' + N.percent(h.dealer.blackjack, 2));
      var bestName = NAMES[order[0]].toLowerCase(), second = order[1];
      var gap = h.options[order[0]] - h.options[second];
      var text = 'With ' + desc + ', the best play is to ' + bestName + ': on average it ' + (h.options[order[0]] < 0 ? 'loses ' + signedMoney(-stake * h.options[order[0]]).replace('−', '') : 'wins ' + signedMoney(stake * h.options[order[0]])) + ' on a ' + signedMoney(stake) + ' stake. The next best, to ' + NAMES[second].toLowerCase() + ', is ' + signedMoney(stake * gap).replace('−', '') + ' worse on average.' + (r.holeCard && (u === 0 || u === 9) ? ' These values are after the dealer has checked and found no blackjack.' : '');
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (ev) { ev.preventDefault(); run(); });
    run();
  }

  // Module 3: splitting a pair, against playing it as one hand.
  function splitTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Choose a pair and the dealer\'s face-up card, and type your stake. Splitting makes two hands, each with its own stake. It compares what the split gives back on average, over both hands, with the best way to play the pair as one hand. Doubling after a split is allowed; split aces take one card each.'));
    var pair = select(form, 'Your pair', B.CARDS.map(function (c, i) { return [String(i), i === 9 ? 'Two 10-value cards' : i === 0 ? 'Two aces' : 'Two ' + c + 's']; }), '7');
    var up = select(form, 'Dealer\'s face-up card', UP_CHOICES, '9');
    var stakeIn = field(form, 'Stake per hand (£)', '10');
    var rf = ruleFields(form);
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);
    function run() {
      var stake = pounds(stakeIn.value, 100000);
      if (!(stake > 0)) return show(out, [problem('The stake must be an amount of pounds above 0 and no more than 100,000, with at most two decimal places, such as 10.')]);
      var r = readRules(rf), p = Number(pair.value), u = Number(up.value), h = B.hand(r, p, p, u);
      var others = Object.keys(h.options).filter(function (k) { return k !== 'split'; });
      var keep = ranked(others.reduce(function (o, k) { o[k] = h.options[k]; return o; }, {}))[0];
      var lines = [moneyLine('Split, both hands', stake, h.options.split), moneyLine(NAMES[keep] + ' as one hand', stake, h.options[keep])];
      var diff = h.options.split - h.options[keep];
      // the difference of the two amounts as shown, so the line adds up on screen
      var shownSplit = Number(N.decimals(stake * h.options.split, 2)), shownKeep = Number(N.decimals(stake * h.options[keep], 2));
      lines.push('Difference: ' + signedMoney(shownSplit) + ' − (' + signedMoney(shownKeep) + ') = ' + signedMoney(shownSplit - shownKeep));
      var text = diff > 0 ? 'Splitting gives back ' + signedMoney(stake * diff).replace('−', '') + ' more on average than the best way to play the pair as one hand (' + NAMES[keep].toLowerCase() + '), even though it puts twice the stake on the table.' : 'Playing the pair as one hand (' + NAMES[keep].toLowerCase() + ') gives back ' + signedMoney(-stake * diff).replace('−', '') + ' more on average than splitting.';
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (ev) { ev.preventDefault(); run(); });
    run();
  }

  function grouped(n) { return parts.grouped ? parts.grouped(n) : String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  // A percentage of the stake shown with enough places that stake × it gives the pounds shown.
  function pctFor(stake, v) {
    return N.shownSoThat(v * 100, 2, function (x) { return N.decimals(Math.abs(stake * x / 100), 2) === N.decimals(Math.abs(stake * v), 2); }).replace('-', '');
  }
  var DECK_CHOICES = [['4', '4 decks'], ['6', '6 decks'], ['8', '8 decks']];

  // Module 4: insurance, even money and two side bets.
  var SIDE = {
    insurance: 'Insurance (pays 2 to 1)',
    evenMoney: 'Even money on a blackjack',
    pp25: 'Perfect pairs, paying 25 / 12 / 6',
    pp30: 'Perfect pairs, paying 30 / 10 / 5',
    plus9: '21+3, paying 9 to 1',
    plus100: '21+3, paying 100 / 40 / 30 / 10 / 5'
  };
  function sideTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Choose a bet, the number of decks and a stake. Insurance is a side bet that the dealer\'s ace is joined by a ten-value card; even money is the same bet offered when you have blackjack. The perfect pairs bet pays when your first two cards are a pair: same suit (perfect), same colour (coloured) or different colours (mixed). 21+3 pays when your two cards and the dealer\'s upcard make a three-card poker hand: suited three of a kind, straight flush, three of a kind, straight or flush. It counts every way the cards can come from the shoe.'));
    var betIn = select(form, 'Bet', Object.keys(SIDE).map(function (k) { return [k, SIDE[k]]; }), 'insurance');
    var dIn = select(form, 'Decks', DECK_CHOICES, '6');
    var stakeIn = field(form, 'Stake (£)', '10');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);
    function run() {
      var stake = pounds(stakeIn.value, 100000), d = Number(dIn.value), bet = betIn.value, lines, text, v;
      if (!(stake > 0)) return show(out, [problem('The stake must be an amount of pounds above 0 and no more than 100,000, with at most two decimal places, such as 10.')]);
      if (bet === 'insurance') {
        var ins = B.insurance(B.rules({ decks: d })), won = 2 * ins.ten, lost = ins.left - ins.ten;
        v = (won - lost) / ins.left;
        lines = ['Ten-value cards: ' + grouped(ins.ten) + ' of ' + grouped(ins.left), 'Won: 2 × ' + grouped(ins.ten) + ' = ' + grouped(won), 'Lost: ' + grouped(ins.left) + ' − ' + grouped(ins.ten) + ' = ' + grouped(lost),
          'Value: (' + grouped(won) + ' − ' + grouped(lost) + ') ÷ ' + grouped(ins.left), '  = −' + pctFor(stake, v) + '%', moneyLine('On the stake', stake, v)];
        text = 'Insurance wins when the dealer\'s other card is one of the ' + grouped(ins.ten) + ' ten-value cards among the ' + grouped(ins.left) + ' left, ' + N.percent(ins.chance, 2) + ' of the time. At 2 to 1 it loses ' + N.percent(Math.abs(v), 2) + ' of the insurance stake on average: ' + signedMoney(-stake * v) + ' on ' + signedMoney(stake) + '.';
      } else if (bet === 'evenMoney') {
        var em = B.evenMoney(B.rules({ decks: d })), ins2 = B.insurance(B.rules({ decks: d }), [0, 9]), notTen = ins2.left - ins2.ten;
        lines = ['Take even money: ' + signedMoney(stake) + ' for certain', 'Decline: no dealer blackjack', '  ' + grouped(notTen) + ' of ' + grouped(ins2.left) + ' times, paid 3 to 2',
          'Decline, on average: 1.5 × ' + grouped(notTen) + ' ÷ ' + grouped(ins2.left), '  = ' + pctFor(stake, em.decline) + '%', moneyLine('On the stake', stake, em.decline)];
        text = 'Taking even money pays ' + signedMoney(stake) + ' for certain. Declining pays ' + signedMoney(1.5 * stake) + ' unless the dealer has blackjack (' + N.percent(em.ten, 2) + ' of the time), when the stake comes back: ' + signedMoney(stake * em.decline) + ' on average, ' + signedMoney(stake * (em.decline - 1)) + ' more than taking it. Taking even money is the same as insuring a blackjack.';
      } else if (bet === 'pp25' || bet === 'pp30') {
        var pay = bet === 'pp25' ? { perfect: 25, coloured: 12, mixed: 6 } : { perfect: 30, coloured: 10, mixed: 5 };
        var n1 = 52 * d - 1, perf = d - 1, col = d, mix = 2 * d, none = n1 - perf - col - mix;
        var wonP = pay.perfect * perf + pay.coloured * col + pay.mixed * mix;
        v = (wonP - none) / n1;
        lines = ['Second cards: ' + grouped(n1), 'Perfect ' + perf + ', coloured ' + col + ', mixed ' + mix, 'Won: ' + pay.perfect + ' × ' + perf + ' + ' + pay.coloured + ' × ' + col + ' + ' + pay.mixed + ' × ' + mix + ' = ' + grouped(wonP),
          'Lost: ' + grouped(n1) + ' − ' + perf + ' − ' + col + ' − ' + mix + ' = ' + grouped(none), 'Value: (' + grouped(wonP) + ' − ' + grouped(none) + ') ÷ ' + grouped(n1), '  = −' + pctFor(stake, v) + '%', moneyLine('On the stake', stake, v)];
        text = 'Whatever your first card, ' + perf + ' of the ' + grouped(n1) + ' cards left make a perfect pair, ' + col + ' a coloured pair and ' + mix + ' a mixed pair. At this pay table the bet loses ' + N.percent(Math.abs(v), 2) + ' of the stake on average: ' + signedMoney(-stake * v) + ' on ' + signedMoney(stake) + '.';
      } else {
        var pays = bet === 'plus9' ? { straightFlush: 9, trips: 9, straight: 9, flush: 9 } : { suitedTrips: 100, straightFlush: 40, trips: 30, straight: 10, flush: 5 };
        var p3 = B.plus3(d, pays), c = p3.counts, wonT = 0, names = { suitedTrips: 'Suited three of a kind', straightFlush: 'Straight flush', trips: 'Three of a kind', straight: 'Straight', flush: 'Flush' };
        lines = ['Sets of three cards: ' + grouped(p3.total)];
        ['suitedTrips', 'straightFlush', 'trips', 'straight', 'flush'].forEach(function (h) {
          lines.push(names[h] + ': ' + grouped(c[h]) + ', paid ' + p3.pays[h] + ' to 1');
          wonT += p3.pays[h] * c[h];
        });
        lines.push('Won: ' + grouped(wonT));
        lines.push('Lost: ' + grouped(c.none));
        lines.push('Value: (' + grouped(wonT) + ' − ' + grouped(c.none) + ')');
        lines.push('  ÷ ' + grouped(p3.total) + ' = −' + pctFor(stake, p3.value) + '%');
        lines.push(moneyLine('On the stake', stake, p3.value));
        v = p3.value;
        text = 'Of the ' + grouped(p3.total) + ' ways three cards can come from the shoe, ' + grouped(p3.total - c.none) + ' make a paying hand (' + N.percent((1 - p3.none), 2) + '). At this pay table the bet loses ' + N.percent(Math.abs(v), 2) + ' of the stake on average: ' + signedMoney(-stake * v) + ' on ' + signedMoney(stake) + '.';
      }
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (ev) { ev.preventDefault(); run(); });
    run();
  }

  // Module 5: do other players change your results? Rounds dealt from a
  // shuffled shoe, with and without two other players before you.
  function mythTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Deals rounds from a shuffled shoe in the course\'s game, with you playing the strategy table. It does this four times: alone, and with two other players before you who play well, who always hit to 16, and who never take a card. It shows your average result in each case, with a margin: if the true averages were the same, each would land within its margin of the others about 19 times in 20. A new run deals new cards.'));
    var nIn = field(form, 'Rounds each time', '20,000');
    button(form, 'Deal them');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);
    function run() {
      var n = number(nIn.value, B.MOST_ROUNDS);
      if (!(n >= 1000 && n === Math.round(n))) return show(out, [problem('The rounds must be a whole number from 1,000 to ' + grouped(B.MOST_ROUNDS) + ', such as 20,000.')]);
      var r = B.rules(), lines = ['Your average result, per 100 rounds:'], cases = [['Alone', {}], ['Two who play well', { before: 2, rule: 'well' }], ['Two who always hit to 16', { before: 2, rule: 'always' }], ['Two who never take a card', { before: 2, rule: 'never' }]];
      var edge = B.houseEdge(r);
      cases.forEach(function (c) {
        var s = B.simulate(r, c[1], n, Math.random);
        lines.push('  ' + c[0] + ': ' + (s.mean < 0 ? '−' : '') + fixed(Math.abs(s.mean) * 100, 2) + ' ± ' + fixed(2 * s.se * 100, 2) + ' stakes');
      });
      lines.push('Worked out exactly: −' + fixed(edge * 100, 2) + ' stakes');
      show(out, [mathsBox(lines), plain('The four averages differ only by chance: each lands within its margin of the exact figure, −' + fixed(edge * 100, 2) + ' stakes per 100 rounds, about 19 times in 20. Other players take cards you can\'t see before they\'re dealt, so every card you get is still equally likely to be any card left; what they do changes which cards you get, not their chances.')]);
    }
    form.addEventListener('submit', function (ev) { ev.preventDefault(); run(); });
    run();
  }

  // Module 6: the spread of results, and the chance of losing a bankroll.
  function ruinTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Betting one stake a round in the course\'s game and playing the strategy table: type the stake, your bankroll (how many stakes you bring) and how many rounds you play. It works out the average result, how far results typically spread around it, and the chance of losing the whole bankroll before the rounds are up.'));
    var stakeIn = field(form, 'Stake (£)', '10');
    var unitsIn = field(form, 'Bankroll, in stakes', '20');
    var nIn = field(form, 'Rounds', '1,000');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);
    function run() {
      var stake = pounds(stakeIn.value, 100000), units = number(unitsIn.value, B.MOST_RUIN_UNITS), n = number(nIn.value, B.MOST_RUIN_HANDS);
      if (!(stake > 0)) return show(out, [problem('The stake must be an amount of pounds above 0 and no more than 100,000, with at most two decimal places, such as 10.')]);
      if (!(units >= 1 && units === Math.round(units))) return show(out, [problem('The bankroll must be a whole number of stakes from 1 to ' + B.MOST_RUIN_UNITS + ', such as 20.')]);
      if (!(n >= 1 && n === Math.round(n))) return show(out, [problem('The rounds must be a whole number from 1 to ' + grouped(B.MOST_RUIN_HANDS) + ', such as 1,000.')]);
      var r = B.rules(), rd = B.round(r), avg = n * rd.mean * stake, spread = rd.sd * Math.sqrt(n) * stake, gone = B.ruin(r, units, n);
      var meanPct = N.shownSoThat(-rd.mean * 100, 2, function (x) { return N.decimals(n * x / 100 * stake, 2) === N.decimals(-avg, 2); });
      var lines = [
        'Average: ' + grouped(n) + ' × −' + meanPct + '% × £' + fixed(stake, 2),
        '  = ' + signedMoney(avg),
        'Spread of one round: ' + fixed(rd.sd, 4) + ' stakes',
        'Spread over ' + grouped(n) + ' rounds: ' + signedMoney(spread),
        'Chance of losing ' + signedMoney(units * stake) + ': ' + N.percent(gone, 2, { uncertain: gone > 0 })
      ];
      var text = 'Over ' + grouped(n) + ' rounds at ' + signedMoney(stake) + ' you lose ' + signedMoney(-avg) + ' on average, but results typically land ' + signedMoney(spread) + ' either side of that, so the average says little about one session. A bankroll of ' + units + ' stakes (' + signedMoney(units * stake) + ') is lost completely before the rounds are up ' + N.percent(gone, 1, { uncertain: gone > 0 }) + ' of the time.';
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (ev) { ev.preventDefault(); run(); });
    run();
  }

  // Module 7: what the table's rules do to the house edge.
  function rulesTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Set the table\'s rules and type a stake. It works out the house edge (what the casino keeps on average, as a share of each first stake, playing the best strategy for these rules), and compares it with the course\'s game: 6 decks, dealer stands on soft 17, double any two cards and after a split, blackjack 3 to 2, no hole card, no surrender. Surrender (giving up half the stake after the dealer checks for blackjack) needs a hole card.'));
    var dIn = select(form, 'Decks', DECK_CHOICES, '6');
    var softIn = select(form, 'Dealer on soft 17', [['stand', 'Stands'], ['hit', 'Hits']], 'stand');
    var holeIn = select(form, 'Dealer\'s second card', [['no', 'After the players act (no hole card)'], ['yes', 'Face down; dealer checks for blackjack']], 'no');
    var dblIn = select(form, 'Double on', [['any', 'Any two cards'], ['9-11', '9, 10 or 11 only'], ['10-11', '10 or 11 only']], 'any');
    var dasIn = select(form, 'Double after a split', [['yes', 'Allowed'], ['no', 'Not allowed']], 'yes');
    var surIn = select(form, 'Surrender', [['no', 'Not offered'], ['yes', 'Offered']], 'no');
    var bjIn = select(form, 'Blackjack pays', [['1.5', '3 to 2'], ['1.2', '6 to 5']], '1.5');
    var stakeIn = field(form, 'Stake (£)', '10');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);
    function run() {
      var stake = pounds(stakeIn.value, 100000);
      if (!(stake > 0)) return show(out, [problem('The stake must be an amount of pounds above 0 and no more than 100,000, with at most two decimal places, such as 10.')]);
      if (surIn.value === 'yes' && holeIn.value === 'no') return show(out, [problem('Surrender here means giving up after the dealer has checked for blackjack, so it needs a hole card: choose "Face down; dealer checks for blackjack", or no surrender.')]);
      var r = B.rules({ decks: Number(dIn.value), hitSoft17: softIn.value === 'hit', holeCard: holeIn.value === 'yes', double: dblIn.value, doubleAfterSplit: dasIn.value === 'yes', surrender: surIn.value === 'yes', blackjackPays: Number(bjIn.value) });
      var e = B.houseEdge(r), base = B.houseEdge(B.rules()), diff = e - base;
      var ePct = pctFor(stake, e), bPct = fixed(base * 100, 2);
      var lines = ['House edge: ' + ePct + '%', 'Per hand: £' + fixed(stake, 2) + ' × ' + ePct + '% = ' + signedMoney(stake * e), 'Course\'s game: ' + bPct + '%',
        'Difference: ' + ePct + ' − ' + bPct + ' = ' + (Number(ePct) - Number(bPct) < 0 ? '−' : '') + fixed(Math.abs(Number(ePct) - Number(bPct)), 2) + ' points'];
      var text = 'With these rules the casino keeps ' + N.percent(Math.abs(e), 2) + ' of each first stake on average: ' + signedMoney(stake * e) + ' a hand on ' + signedMoney(stake) + '. That is ' + (Math.abs(diff) < 0.00005 ? 'the same as the course\'s game.' : fixed(Math.abs(diff) * 100, 2) + ' points ' + (diff > 0 ? 'more' : 'less') + ' than the course\'s game.');
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (ev) { ev.preventDefault(); run(); });
    run();
  }

  // Counting, in the course's game. The edge at a true count is worked out for
  // the average shoe at that count with 4 decks left (the engine's atCount).
  var COUNT_DECKS_LEFT = 4;
  function signedNumber(x, dp) { return (Number(N.decimals(x, dp)) < 0 ? '−' : Number(N.decimals(x, dp)) > 0 ? '+' : '') + fixed(Math.abs(x), dp); }
  function decksLeftOk(text) { var d = number(text, 8); return d >= 0.5 && d <= 8 && Math.round(d * 2) === d * 2 ? d : NaN; }

  // Module 8: from running count to true count, and the edge at that count.
  function countTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Type a running count (the Hi-Lo total of the cards seen: +1 for each 2 to 6, −1 for each ten-value card or ace) and the decks left to deal, to the nearest half deck. It works out the true count and the house edge in the course\'s game for a shoe at that count. A negative edge means the player has the advantage.'));
    var rcIn = field(form, 'Running count', '8');
    var dIn = field(form, 'Decks left', '4');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);
    function run() {
      var rcText = String(rcIn.value).trim().replace(/^[−-]/, '-'), rc = /^[+-]?\d+$/.test(rcText) ? Number(rcText) : NaN, d = decksLeftOk(dIn.value);
      if (!(rc === Math.round(rc) && Math.abs(rc) <= 200)) return show(out, [problem('The running count must be a whole number from −200 to 200, such as 8 or −3.')]);
      if (isNaN(d)) return show(out, [problem('The decks left must be from 0.5 to 8, in half decks, such as 4 or 2.5.')]);
      var tc = rc / d, base = B.atCount(COUNT_DECKS_LEFT, tc);
      if (!base) return show(out, [problem('A true count of ' + signedNumber(tc, 1) + ' is further from zero than a shoe can reach with every kind of card still in it. Check the running count and the decks left.')]);
      var e = B.houseEdge(B.rules(), base), full = B.houseEdge(B.rules());
      var lines = ['True count: ' + signedNumber(rc, 0) + ' ÷ ' + fixed(d, d === Math.round(d) ? 0 : 1) + ' = ' + signedNumber(tc, 2),
        'House edge at that count: ' + N.signedPercent(e, 2), 'Full shoe, no count: ' + N.percent(full, 2)];
      var text = 'A running count of ' + signedNumber(rc, 0) + ' with ' + fixed(d, d === Math.round(d) ? 0 : 1) + ' decks left is a true count of ' + signedNumber(tc, 2) + '. ' + (e < 0 ? 'At that count the player has the edge: about ' + N.percent(-e, 2) + ' of each first stake on average.' : 'At that count the house still has the edge: about ' + N.percent(e, 2) + ' of each first stake on average.') + ' The edge moves about half a point for each true count.';
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (ev) { ev.preventDefault(); run(); });
    run();
  }

  // Module 9: count a run of cards, then turn it into a true count.
  var CARD_TEXT = { a: 0, ace: 0, '1': 0, '2': 1, '3': 2, '4': 3, '5': 4, '6': 5, '7': 6, '8': 7, '9': 8, '10': 9, t: 9, j: 9, q: 9, k: 9, jack: 9, queen: 9, king: 9 };
  function readCards(text) {
    var bits = String(text).toLowerCase().split(/[\s,]+/).filter(Boolean), cards = [];
    for (var i = 0; i < bits.length; i++) { if (!(bits[i] in CARD_TEXT)) return null; cards.push(CARD_TEXT[bits[i]]); }
    return cards;
  }
  function drillTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Type the cards seen, separated by spaces or commas (A, 2 to 10, J, Q, K), and the decks left. Or press "Deal me cards" for a random run of cards to count in your head first, then press "Check my count". It counts each card (+1 for 2 to 6, 0 for 7 to 9, −1 for ten-value cards and aces), in groups of eight, and turns the running count into a true count.'));
    var cardsIn = field(form, 'Cards seen', '5 K 2 9 A 6 3 10');
    var dIn = field(form, 'Decks left', '3');
    var deal = el('button', 'tool-btn', 'Deal me cards'); deal.type = 'button';
    form.appendChild(deal);
    button(form, 'Check my count');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);
    var NAMES = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10'], FACES = ['10', 'J', 'Q', 'K'];
    deal.addEventListener('click', function () {
      var c = B.shoe(6), list = [], n = 16 + Math.floor(Math.random() * 9);
      for (var i = 0; i < n; i++) { var k = Math.floor(Math.random() * 13); list.push(k === 0 ? 'A' : k < 9 ? NAMES[k] : FACES[k - 9]); }
      cardsIn.value = list.join(' ');
      show(out, [plain('Count these ' + n + ' cards in your head, then press "Check my count".')]);
    });
    function run() {
      var cards = readCards(cardsIn.value), d = decksLeftOk(dIn.value);
      if (!cards || !cards.length || cards.length > 200) return show(out, [problem('Type up to 200 cards, separated by spaces or commas, using A, 2 to 10, J, Q and K, such as 5 K 2 9.')]);
      if (isNaN(d)) return show(out, [problem('The decks left must be from 0.5 to 8, in half decks, such as 3 or 2.5.')]);
      var lines = [], subtotals = [];
      for (var i = 0; i < cards.length; i += 8) {
        var chunk = cards.slice(i, i + 8), tags = chunk.map(function (c) { return B.HI_LO[c]; }), sum = B.runningCount(chunk);
        var expr = tags.map(function (t, j) { return j === 0 ? (t < 0 ? '−1' : t > 0 ? '1' : '0') : (t < 0 ? ' − 1' : t > 0 ? ' + 1' : ' + 0'); }).join('');
        lines.push((chunk.length === 1 ? 'Card ' + (i + 1) : 'Cards ' + (i + 1) + ' to ' + (i + chunk.length)) + ': ' + expr + ' = ' + (sum < 0 ? '−' : '') + Math.abs(sum));
        subtotals.push(sum);
      }
      var rc = B.runningCount(cards);
      if (subtotals.length > 1) lines.push('Running count: ' + subtotals.map(function (x, j) { return j === 0 ? (x < 0 ? '−' : '') + Math.abs(x) : (x < 0 ? ' − ' : ' + ') + Math.abs(x); }).join('') + ' = ' + (rc < 0 ? '−' : '') + Math.abs(rc));
      lines.push('True count: ' + (rc < 0 ? '−' : '') + Math.abs(rc) + ' ÷ ' + fixed(d, d === Math.round(d) ? 0 : 1) + ' = ' + signedNumber(rc / d, 2));
      show(out, [mathsBox(lines), plain('These ' + cards.length + ' cards count ' + signedNumber(rc, 0) + '. With ' + fixed(d, d === Math.round(d) ? 0 : 1) + ' decks left, that is a true count of ' + signedNumber(rc / d, 2) + '.')]);
    }
    form.addEventListener('submit', function (ev) { ev.preventDefault(); run(); });
    run();
  }

  // Module 10: how an index number arises: two plays' values as the count rises.
  var I18 = [
    ['16v10', '16 against 10: stand or hit', 9, 5, 9, 'stand', 'hit', 0],
    ['15v10', '15 against 10: stand or hit', 9, 4, 9, 'stand', 'hit', 4],
    ['1010v5', '10,10 against 5: split or stand', 9, 9, 4, 'split', 'stand', 5],
    ['1010v6', '10,10 against 6: split or stand', 9, 9, 5, 'split', 'stand', 4],
    ['10v10', '10 against 10: double or hit', 5, 3, 9, 'double', 'hit', 4],
    ['12v3', '12 against 3: stand or hit', 9, 1, 2, 'stand', 'hit', 2],
    ['12v2', '12 against 2: stand or hit', 9, 1, 1, 'stand', 'hit', 3],
    ['11vA', '11 against ace: double or hit', 5, 4, 0, 'double', 'hit', 1],
    ['9v2', '9 against 2: double or hit', 5, 2, 1, 'double', 'hit', 1],
    ['10vA', '10 against ace: double or hit', 5, 3, 0, 'double', 'hit', 4],
    ['9v7', '9 against 7: double or hit', 5, 2, 6, 'double', 'hit', 3],
    ['16v9', '16 against 9: stand or hit', 9, 5, 8, 'stand', 'hit', 5],
    ['13v2', '13 against 2: stand or hit', 9, 2, 1, 'stand', 'hit', -1],
    ['12v4', '12 against 4: stand or hit', 9, 1, 3, 'stand', 'hit', 0],
    ['12v5', '12 against 5: stand or hit', 9, 1, 4, 'stand', 'hit', -2],
    ['12v6', '12 against 6: stand or hit', 9, 1, 5, 'stand', 'hit', -1],
    ['13v3', '13 against 3: stand or hit', 9, 2, 2, 'stand', 'hit', -2]
  ];
  function indexTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Choose one of the Illustrious 18 plays and the game. For true counts from −3 to +7, it works out the average result of each of the two plays, for the average shoe at that count with 4 decks left, and shows the count at which the first becomes worth at least as much as the second. The published index numbers come from simulating real shoes, with a hole card, and are rounded; this method lands within a point or two of them.'));
    var playIn = select(form, 'Play', I18.map(function (x) { return [x[0], x[1]]; }), '16v10');
    var holeIn = select(form, 'Game', [['yes', 'Dealer checks for blackjack (hole card)'], ['no', 'The course\'s game (no hole card)']], 'yes');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);
    function run() {
      var p = I18.filter(function (x) { return x[0] === playIn.value; })[0], r = B.rules({ holeCard: holeIn.value === 'yes' });
      var lines = [NAMES[p[5]] + ' against ' + NAMES[p[6]].toLowerCase() + ', per £1:'], found = null;
      for (var t = -3; t <= 7; t++) {
        var o = B.hand(r, p[2], p[3], p[4], B.atCount(COUNT_DECKS_LEFT, t)).options, a = o[p[5]], b = o[p[6]];
        lines.push('  ' + (t > 0 ? '+' : t < 0 ? '−' : '') + Math.abs(t) + ': ' + N.signedPercent(a, 2) + ' against ' + N.signedPercent(b, 2));
        if (found === null && a >= b) found = t;
      }
      lines.push('Published index: ' + (p[7] > 0 ? '+' : p[7] < 0 ? '−' : '') + Math.abs(p[7]));
      var text = found === null ? 'In this game ' + NAMES[p[5]].toLowerCase() + ' never becomes worth as much as ' + NAMES[p[6]].toLowerCase() + ' at these counts, so the play doesn\'t apply.' + (p[5] === 'double' ? ' With no hole card a dealer blackjack takes the doubled stake, which outweighs the count.' : '') : 'Here ' + NAMES[p[5]].toLowerCase() + ' becomes worth at least as much as ' + NAMES[p[6]].toLowerCase() + ' from a true count of ' + (found > 0 ? '+' : found < 0 ? '−' : '') + Math.abs(found) + '; the published index is ' + (p[7] > 0 ? '+' : p[7] < 0 ? '−' : '') + Math.abs(p[7]) + '. Near the index the two plays are worth almost the same, so a point either way costs very little.';
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (ev) { ev.preventDefault(); run(); });
    run();
  }

  // Module 11: a dealt session, each first decision priced against the
  // strategy table by the engine.
  var STYLE_NAMES = { table: 'The strategy table', noDoubles: 'Never doubles or splits', neverBust: 'Never takes a card that could bust', mimic: 'Plays like the dealer' };
  var PLAY_NAMES = { stand: 'stand', hit: 'hit', double: 'double', split: 'split', surrender: 'surrender' };
  function sessionTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Deals a session of hands from a shuffled 6-deck shoe in the course\'s game, played in the style you choose. For every hand it works out the average result of the style\'s play and of the strategy table\'s, and lists the hands where they differ with what the difference costs on average. The total is the average cost of the session\'s decisions, not its result: the cards themselves still decide whether you won.'));
    var styleIn = select(form, 'Style', B.STYLES.filter(function (x) { return x !== 'table'; }).map(function (x) { return [x, STYLE_NAMES[x]]; }), 'noDoubles');
    var nIn = field(form, 'Hands', '100');
    var stakeIn = field(form, 'Stake (£)', '10');
    button(form, 'Deal the session');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);
    function run() {
      var n = number(nIn.value, 500), stake = pounds(stakeIn.value, 100000), style = styleIn.value;
      if (!(n >= 1 && n === Math.round(n))) return show(out, [problem('The hands must be a whole number from 1 to 500, such as 100.')]);
      if (!(stake > 0)) return show(out, [problem('The stake must be an amount of pounds above 0 and no more than 100,000, with at most two decimal places, such as 10.')]);
      var r = B.rules(), cards = [], total = 0, listed = [], differ = 0;
      function fill() { cards = []; var c = B.shoe(6); for (var k = 0; k < 10; k++) for (var m = 0; m < c[k]; m++) cards.push(k); }
      function deal() { var i = Math.floor(Math.random() * cards.length), c = cards[i]; cards[i] = cards[cards.length - 1]; cards.pop(); return c; }
      fill();
      for (var g = 0; g < n; g++) {
        if (cards.length < 78) fill();
        var a = deal(), up = deal(), b = deal();
        var best = B.hand(r, a, b, up), mine = B.styleHand(r, a, b, up, style);
        var cost = best.overall - mine.value;
        if (cost > 0.00005) {
          differ++; total += cost;
          if (listed.length < 10) listed.push([a, b, up, mine.play, best.best, cost]);
        }
      }
      var lines = ['Hands where the play differs: ' + differ + ' of ' + n];
      listed.forEach(function (x) {
        var h = B.handTotal([x[0], x[1]]), shown = Number(N.decimals(stake * x[5], 2));
        lines.push((x[0] === x[1] ? 'Pair of ' + cardName(x[0]) + 's' : (h.soft ? 'Soft ' : 'Hard ') + h.total) + ' against a dealer ' + cardName(x[2]) + ': ' + (x[3] === x[4] ? 'later cards played differently' : PLAY_NAMES[x[3]] + ', not ' + PLAY_NAMES[x[4]]) + ': ' + signedMoney(shown));
      });
      if (differ > listed.length) lines.push('…and ' + (differ - listed.length) + ' more');
      var edge = B.styleEdge(r, style), tableEdge = B.houseEdge(r);
      lines.push('Cost of the decisions: ' + signedMoney(stake * total));
      lines.push('This style\'s house edge: ' + N.percent(edge, 2));
      lines.push('The strategy table\'s: ' + N.percent(tableEdge, 2));
      var text = 'In this session ' + differ + ' of ' + n + ' hands were played differently from the strategy table, costing ' + signedMoney(stake * total) + ' on average at ' + signedMoney(stake) + ' a hand. Over every possible hand, this style gives the casino ' + N.percent(Math.abs(edge), 2) + ' of each stake, against ' + N.percent(Math.abs(tableEdge), 2) + ' for the strategy table: ' + signedMoney(100 * stake * (edge - tableEdge)) + ' more per 100 hands on average.';
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (ev) { ev.preventDefault(); run(); });
    run();
  }

  T.register('bjplay', function (ui) { playTool(ui, '9', '5', '9'); });
  T.register('bjsoft', function (ui) { playTool(ui, '0', '5', '7'); });
  T.register('bjsplit', splitTool);
  T.register('bjside', sideTool);
  T.register('bjmyth', mythTool);
  T.register('bjruin', ruinTool);
  T.register('bjrules', rulesTool);
  T.register('bjcount', countTool);
  T.register('bjdrill', drillTool);
  T.register('bjindex', indexTool);
  T.register('bjsession', sessionTool);
})();
