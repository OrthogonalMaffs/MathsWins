/* MathsWins blackjack lesson tools, registered with the shared tool runner
 * (/assets/lesson-tools.js). Every figure comes from the blackjack engine
 * (/assets/blackjack-engine.js); these tools only take the inputs, call it and
 * show the result. Tools: bjplay (Module 1), bjsoft (Module 2), bjsplit (Module 3).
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
      lines.push('Dealer busts: ' + fixed(h.dealer.bust * 100, 2) + '%');
      if (!r.holeCard && (u === 0 || u === 9)) lines.push('Dealer blackjack: ' + fixed(h.dealer.blackjack * 100, 2) + '%');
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

  T.register('bjplay', function (ui) { playTool(ui, '9', '5', '9'); });
  T.register('bjsoft', function (ui) { playTool(ui, '0', '5', '7'); });
  T.register('bjsplit', splitTool);
})();
