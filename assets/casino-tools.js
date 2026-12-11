/* MathsWins casino tools: the calculators at the end of the Roulette, Craps
 * and Baccarat modules.
 *
 * Each tool registers itself with the course-neutral runner,
 * /assets/lesson-tools.js (window.mwLessonTools), which draws it in its
 * lesson's <section class="tool"> and gives it the shared building blocks
 * (window.mwLessonTools.parts). All the arithmetic is /assets/casino-engine.js
 * (window.mwCasino), which scripts/test-casino-engine.js checks; every figure
 * is rounded by the one rule in /assets/tool-numbers.js (window.mwNumbers).
 * This file only reads the inputs and shows the working. Everything the
 * learner types is shown with textContent, never as HTML. Nothing is stored or
 * sent.
 *
 * Tools: wheel (Roulette Module 1), martingale (Roulette Module 2).
 */
(function () {
  'use strict';
  var C = window.mwCasino, N = window.mwNumbers, T = window.mwLessonTools;
  if (!C || !T) return;
  var parts = T.parts;
  var el = parts.el, field = parts.field, button = parts.button, mathsBox = parts.mathsBox,
    plain = parts.plain, problem = parts.problem, show = parts.show, fixed = parts.fixed,
    grouped = parts.grouped, select = parts.select, number = parts.number;

  function money(x, dp) { return '£' + fixed(x, dp == null ? 2 : dp); }
  // An amount of pounds typed in a field: at most two decimal places, up to `most`; or NaN.
  function pounds(text, most) { var n = number(text, most); return /\.\d{3,}\s*$/.test(String(text)) ? NaN : n; }
  function wholePounds(text, most) { var n = pounds(text, most); return n === Math.round(n) ? n : NaN; }
  function wheelChoices() { return Object.keys(C.WHEELS).map(function (w) { return [w, C.WHEELS[w].name]; }); }
  // A bet's edge as a fraction of whole numbers: (pockets − covers × (payout + 1)) ÷ pockets.
  function edgeParts(bet) { return { top: bet.pockets - bet.covers * (bet.payout + 1), bottom: bet.pockets }; }

  // --- Roulette Module 1: any bet on either wheel ----------------------------------
  function wheelTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Choose a wheel and a bet, and type a stake. A winning bet pays its odds and you keep your stake; a losing bet loses the stake. It shows the chance of winning, what the bet gives back on average, and the edge: the share of every stake the wheel keeps on average.'));
    var wheelIn = select(form, 'Wheel', wheelChoices(), 'european');
    var betIn = select(form, 'Bet', C.BETS.map(function (b) { return [b.id, b.name + ', pays ' + b.payout + ' to 1']; }), 'even');
    var stakeIn = field(form, 'Stake (£)', '10');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var bet = C.rouletteBet(wheelIn.value, betIn.value), stake = pounds(stakeIn.value, 100000);
      if (!bet) return show(out, [problem('The five-number bet (0, 00, 1, 2, 3) is only on the American wheel. Choose another bet, or the American wheel.')]);
      if (!(stake > 0)) return show(out, [problem('The stake must be an amount of pounds above 0 and no more than 100,000, with at most two decimal places, such as 10.')]);
      var back = stake * bet.covers * (bet.payout + 1) / bet.pockets, loss = stake - back, e = edgeParts(bet);
      var dp = N.placesForSums([{ of: [stake, back], op: '-', is: loss }], 2);
      var lines = [
        'Covers ' + bet.covers + ' of ' + bet.pockets + ' pockets',
        'Chance: ' + bet.covers + ' ÷ ' + bet.pockets + ' = ' + fixed(bet.p * 100, 2) + '%',
        'A win returns ' + money(stake) + ' × ' + (bet.payout + 1) + ' = ' + money(stake * (bet.payout + 1)),
        'Back on average:',
        '  ' + money(stake) + ' × ' + bet.covers + ' × ' + (bet.payout + 1) + ' ÷ ' + bet.pockets,
        '= ' + money(back, dp),
        'Average loss: ' + money(stake) + ' − ' + money(back, dp) + ' = ' + money(loss, dp),
        'Edge: ' + e.top + ' ÷ ' + e.bottom + ' = ' + fixed(e.top / e.bottom * 100, 2) + '%'
      ];
      var text = 'This bet wins ' + bet.covers + ' times in ' + bet.pockets + ', ' + fixed(bet.p * 100, 2) + '% of spins. Each ' + money(stake) + ' stake gives back ' + money(back) + ' on average, a loss of ' + money(loss) + ': an edge of ' + fixed(e.top / e.bottom * 100, 2) + '%. ' +
        (wheelIn.value === 'european' ? 'On the European wheel every bet has this same edge, 1 in 37.' : (betIn.value === 'five' ? 'The five-number bet has the biggest edge on the American wheel.' : 'On the American wheel every bet but the five-number bet has this edge, 2 in 38.'));
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
    run();
  }

  // --- Roulette Module 2: a Martingale session, exactly --------------------------------
  function martingaleTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'A Martingale on even-money bets (red, black and so on): bet the base amount, double after every loss, go back to the base after a win. A bet is never more than the table maximum or the money you have left. The session stops when the spins run out or you have less than the base bet left. Every possible session is worked out exactly, not simulated. Whole pounds only; the bankroll can be at most 200 base bets, and a session at most 500 spins.'));
    var wheelIn = select(form, 'Wheel', wheelChoices(), 'european');
    var baseIn = field(form, 'Base bet (£)', '10');
    var bankIn = field(form, 'Money to play with (£)', '1,000');
    var maxIn = field(form, 'Table maximum bet (£)', '5,000');
    var spinsIn = field(form, 'Spins in the session', '100');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var base = wholePounds(baseIn.value, 1000), bank = wholePounds(bankIn.value, 200000), max = wholePounds(maxIn.value, 1000000), spins = number(spinsIn.value, C.MOST_MARTINGALE_SPINS);
      if (!(base >= 1)) return show(out, [problem('The base bet must be a whole number of pounds from 1 to 1,000, such as 10.')]);
      if (!(bank >= base && bank <= base * C.MOST_UNITS)) return show(out, [problem('The money to play with must be a whole number of pounds, at least the base bet and at most ' + C.MOST_UNITS + ' base bets (' + money(base * C.MOST_UNITS, 0) + ').')]);
      if (!(max >= base)) return show(out, [problem('The table maximum must be a whole number of pounds, at least the base bet and at most 1,000,000.')]);
      if (!(spins >= 1 && spins === Math.round(spins))) return show(out, [problem('The spins must be a whole number from 1 to ' + C.MOST_MARTINGALE_SPINS + ', such as 100.')]);
      var bet = C.rouletteBet(wheelIn.value, 'even'), e = edgeParts(bet);
      var r = C.martingale({ base: base, bankroll: bank, tableMax: max, spins: spins, p: bet.p });
      var stakedShown = Number(N.decimals(r.staked, 2));
      var lines = [
        'Each spin: wins ' + bet.covers + ' times in ' + bet.pockets,
        'Sessions that end:',
        '  ahead: ' + fixed(r.ahead * 100, 2) + '%',
        '  level: ' + fixed(r.even * 100, 2) + '%',
        '  behind: ' + fixed(r.behind * 100, 2) + '%',
        'Down to less than the base bet: ' + fixed(r.stopped * 100, 2) + '%',
        'Staked on average: ' + money(r.staked),
        'Average loss:',
        '  ' + money(stakedShown) + ' × ' + e.top + ' ÷ ' + e.bottom + ' = ' + money(stakedShown * e.top / e.bottom)
      ];
      var text = 'Over ' + spins + ' spins, ' + fixed(r.ahead * 100, 1) + '% of sessions end ahead and ' + fixed(r.stopped * 100, 1) + '% end with less than ' + money(base, 0) + ' left of the ' + money(bank, 0) + '. On average a session stakes ' + money(r.staked) + ' and loses ' + money(-r.average) + ': the edge, ' + e.top + ' in ' + e.bottom + ', of everything staked. Doubling after losses changes how the losses arrive, not their average.';
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
    run();
  }

  T.register('wheel', wheelTool);
  T.register('martingale', martingaleTool);
})();
