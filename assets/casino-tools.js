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
 * Tools: wheel (Roulette Module 1), martingale (Roulette Module 2), systems
 * (Roulette Module 3), streak (Roulette Module 4), session (Roulette Module 5),
 * dice, passline, oddsbet, crapsbet, crapshour (Craps Modules 1–5).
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

  // --- Roulette Module 3: other staking systems, played out at random ----------------
  var SYSTEM_NAMES = { flat: 'Flat (the same bet every spin)', fibonacci: 'Fibonacci', dalembert: 'D\'Alembert', labouchere: 'Labouchère (1, 2, 3, 4)', paroli: 'Paroli (up to three wins)' };
  var SYSTEM_SESSIONS = 10000;
  function systemsTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Choose a staking system for even-money bets and type a base bet (one unit), your money, the table maximum and the spins. It plays ' + grouped(SYSTEM_SESSIONS) + ' sessions at random, so its figures are simulated: each says how far out it can be, and each run gives slightly different ones. A bet is never more than the table maximum or the money left.'));
    var sysIn = select(form, 'System', C.SYSTEMS.map(function (x) { return [x, SYSTEM_NAMES[x]]; }), 'fibonacci');
    var wheelIn = select(form, 'Wheel', wheelChoices(), 'european');
    var baseIn = field(form, 'Base bet, one unit (£)', '10');
    var bankIn = field(form, 'Money to play with (£)', '1,000');
    var maxIn = field(form, 'Table maximum bet (£)', '5,000');
    var spinsIn = field(form, 'Spins in a session', '100');
    button(form, 'Play the sessions');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var base = wholePounds(baseIn.value, 1000), bank = wholePounds(bankIn.value, 1000000), max = wholePounds(maxIn.value, 1000000), spins = number(spinsIn.value, 500);
      if (!(base >= 1)) return show(out, [problem('The base bet must be a whole number of pounds from 1 to 1,000, such as 10.')]);
      if (!(bank >= base)) return show(out, [problem('The money to play with must be a whole number of pounds, at least the base bet and at most 1,000,000.')]);
      if (!(max >= base)) return show(out, [problem('The table maximum must be a whole number of pounds, at least the base bet and at most 1,000,000.')]);
      if (!(spins >= 1 && spins === Math.round(spins))) return show(out, [problem('The spins must be a whole number from 1 to 500, such as 100.')]);
      var bet = C.rouletteBet(wheelIn.value, 'even'), e = edgeParts(bet);
      var r = C.simulateSystem(sysIn.value, { base: base, bankroll: bank, tableMax: max, spins: spins, p: bet.p }, SYSTEM_SESSIONS, Math.random);
      var stakedShown = Number(N.decimals(r.staked, 2));
      var lines = [
        'Simulated, ' + grouped(SYSTEM_SESSIONS) + ' sessions:',
        '  ahead: ' + fixed(r.ahead * 100, 1) + '%, give or take ' + fixed(2 * r.aheadError * 100, 1) + '%',
        '  staked on average: ' + money(r.staked),
        '  average result: ' + (r.average < 0 ? '−' : '') + money(Math.abs(r.average)) + ', give or take ' + money(2 * r.averageError),
        'The edge on what was staked:',
        '  ' + money(stakedShown) + ' × ' + e.top + ' ÷ ' + e.bottom + ' = ' + money(stakedShown * e.top / e.bottom)
      ];
      var text = SYSTEM_NAMES[sysIn.value] + ': about ' + fixed(r.ahead * 100, 0) + '% of these sessions ended ahead. On average they staked ' + money(r.staked) + ' and the edge on that is ' + money(stakedShown * e.top / e.bottom) + '; the simulated average loss, ' + money(Math.abs(r.average)) + ', agrees within its margin. Whatever the system, the average loss is the edge times what it stakes.';
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (ev) { ev.preventDefault(); run(); });
    run();
  }

  // --- Roulette Module 4: runs of one outcome ------------------------------------------
  function streakTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'How likely is a run of the same result? Choose a wheel and an outcome, and type how many spins and how long a run. It works out exactly the chance of at least one run that long somewhere in the spins, and how many such runs there are on average. "Not red" counts black and the zero together: a losing run for a bet on red.'));
    var wheelIn = select(form, 'Wheel', wheelChoices(), 'european');
    var whatIn = select(form, 'Outcome', [['black', 'Black (or red)'], ['notred', 'Not red (a loss on red)'], ['zero', 'Zero']], 'black');
    var nIn = field(form, 'Spins', '1,000');
    var kIn = field(form, 'Run of at least', '8');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var n = number(nIn.value, C.MOST_SESSION_SPINS), k = number(kIn.value, 50);
      if (!(n >= 1 && n === Math.round(n))) return show(out, [problem('The spins must be a whole number from 1 to ' + grouped(C.MOST_SESSION_SPINS) + '.')]);
      if (!(k >= 1 && k === Math.round(k))) return show(out, [problem('The run must be a whole number from 1 to 50, such as 8.')]);
      var P = C.WHEELS[wheelIn.value].pockets, ways = whatIn.value === 'black' ? 18 : whatIn.value === 'notred' ? P - 18 : 1;
      var q = ways / P, inRow = Math.pow(q, k), chance = C.runChance(n, k, q), runs = C.runsExpected(n, k, q);
      var lines = [
        'Each spin: ' + ways + ' ÷ ' + P + ' = ' + fixed(q * 100, 2) + '%',
        k + ' in a row from a given spin:',
        '  ' + fixed(q * 100, 2) + '%, multiplied ' + k + ' times',
        '  = 1 in ' + grouped(Math.round(1 / inRow)),
        'At least one run in ' + grouped(n) + ' spins: ' + fixed(chance * 100, 2) + '%',
        'Runs on average: ' + fixed(runs, 2)
      ];
      var text = 'Any particular ' + k + ' spins all come up this way about 1 time in ' + grouped(Math.round(1 / inRow)) + '. But ' + grouped(n) + ' spins give many places for a run to start: the chance of at least one run of ' + k + ' or more is ' + fixed(chance * 100, 1) + '%. Whatever has just happened, the next spin is ' + ways + ' in ' + P + ' as always.';
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (ev) { ev.preventDefault(); run(); });
    run();
  }

  // --- Roulette Module 5: a session's cost and spread, exactly ----------------------------
  function sessionTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'The same bet, the same stake, every spin. Choose a wheel and a bet, and type the stake and the spins. It works out exactly what the session costs on average, how far results usually spread, and the chances of finishing ahead, level or behind.'));
    var wheelIn = select(form, 'Wheel', wheelChoices(), 'european');
    var betIn = select(form, 'Bet', C.BETS.map(function (b) { return [b.id, b.name + ', pays ' + b.payout + ' to 1']; }), 'even');
    var stakeIn = field(form, 'Stake each spin (£)', '5');
    var spinsIn = field(form, 'Spins', '50');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var bet = C.rouletteBet(wheelIn.value, betIn.value), stake = pounds(stakeIn.value, 10000), spins = number(spinsIn.value, C.MOST_SESSION_SPINS);
      if (!bet) return show(out, [problem('The five-number bet (0, 00, 1, 2, 3) is only on the American wheel. Choose another bet, or the American wheel.')]);
      if (!(stake > 0)) return show(out, [problem('The stake must be an amount of pounds above 0 and no more than 10,000, with at most two decimal places, such as 5.')]);
      if (!(spins >= 1 && spins === Math.round(spins))) return show(out, [problem('The spins must be a whole number from 1 to ' + grouped(C.MOST_SESSION_SPINS) + ', such as 50.')]);
      var f = C.flatSession(bet, stake, spins), e = edgeParts(bet), staked = stake * spins;
      var lines = [
        'Staked: ' + money(stake) + ' × ' + grouped(spins) + ' = ' + money(staked),
        'Average loss:',
        '  ' + money(staked) + ' × ' + e.top + ' ÷ ' + e.bottom + ' = ' + money(staked * e.top / e.bottom),
        'Spread (one standard deviation): ' + money(f.sd),
        'Finish ahead: ' + fixed(f.ahead * 100, 2) + '%',
        'Finish level: ' + fixed(f.level * 100, 2) + '%',
        'Finish behind: ' + fixed(f.behind * 100, 2) + '%'
      ];
      var text = grouped(spins) + (spins === 1 ? ' spin' : ' spins') + ' at ' + money(stake) + ' stakes ' + money(staked) + ' and costs ' + money(-f.average) + ' on average, the edge on what is staked. Results usually land within about ' + money(f.sd) + ' of that, either way, so ' + fixed(f.ahead * 100, 1) + '% of sessions finish ahead. The more spins, the more the average cost outweighs the spread.';
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (ev) { ev.preventDefault(); run(); });
    run();
  }

  // --- Craps Module 1: two dice ----------------------------------------------------------
  function diceTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Choose a total. It counts the ways two dice can make it out of 36, its chance on one roll, and its chance of coming before a 7 when only that total and 7 end the wait, as with a point.'));
    var tIn = select(form, 'Total', [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function (t) { return [t, String(t)]; }), 6);
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);
    function run() {
      var t = Number(tIn.value), w = C.diceWays(t);
      var lines = ['Ways to roll ' + t + ': ' + w + ' of 36', 'Chance: ' + w + ' ÷ 36 = ' + fixed(w / 36 * 100, 2) + '%', 'About 1 roll in ' + fixed(36 / w, 1)];
      if (t !== 7) lines.push('Before a 7: ' + w + ' ÷ (' + w + ' + 6) = ' + fixed(C.beforeSeven(t) * 100, 2) + '%');
      var text = t + ' can be rolled ' + w + (w === 1 ? ' way' : ' ways') + ' out of 36: ' + fixed(w / 36 * 100, 2) + '% of rolls. ' + (t === 7 ? '7 is the most likely total, with 6 ways.' : 'Waiting for ' + t + ' or a 7, the ' + t + ' comes first ' + fixed(C.beforeSeven(t) * 100, 1) + '% of the time, because 7 has 6 ways to its ' + w + '.');
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (ev) { ev.preventDefault(); run(); });
    run();
  }

  // --- Craps Module 2: the pass and don't pass lines -------------------------------------
  function passTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'The pass line wins on a come-out 7 or 11 and loses on 2, 3 or 12; any other total becomes the point, which must come again before a 7. Don\'t pass is the opposite, except that a come-out 12 is a push (the stake comes back). Choose a line and type a stake.'));
    var lineIn = select(form, 'Bet', [['pass', 'Pass line'], ['dont', 'Don\'t pass (bar 12)']], 'pass');
    var stakeIn = field(form, 'Stake (£)', '10');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);
    function run() {
      var stake = pounds(stakeIn.value, 100000);
      if (!(stake > 0)) return show(out, [problem('The stake must be an amount of pounds above 0 and no more than 100,000, with at most two decimal places, such as 10.')]);
      var pl = C.passLine(), lines, text;
      if (lineIn.value === 'pass') {
        // Every part as a count out of 1,980 (36 × 55), so the parts add up exactly.
        var outOf = [440].concat(pl.parts.map(function (x) { return Math.round(x.win * 1980); }));
        lines = ['Out of every 1,980 bets:', 'Come-out 7 or 11: 8 ÷ 36 = 440 ÷ 1,980'];
        pl.parts.forEach(function (x, i) { var w = C.diceWays(x.point); lines.push('Point ' + x.point + ': ' + w + ' ÷ 36 × ' + w + ' ÷ ' + (w + 6) + ' = ' + outOf[i + 1] + ' ÷ 1,980'); });
        lines.push('Wins: ' + outOf.join(' + ') + ' = 976');
        lines.push('Win chance: 976 ÷ 1,980 = ' + fixed(pl.win * 100, 2) + '%');
        lines.push('Average loss: ' + money(stake) + ' × 7 ÷ 495 = ' + money(stake * 7 / 495, 2));
        text = 'The pass line wins 244 bets in 495, ' + fixed(pl.win * 100, 2) + '%, and loses the rest. A ' + money(stake) + ' bet loses ' + money(stake * 7 / 495) + ' on average: an edge of ' + fixed(700 / 495, 2) + '%.';
      } else {
        var d = C.dontPass();
        lines = ['Win: 949 ÷ 1,980 = ' + fixed(d.win * 100, 2) + '%', 'Lose: 976 ÷ 1,980 = ' + fixed(d.lose * 100, 2) + '%', 'Push (come-out 12): 55 ÷ 1,980 = ' + fixed(d.push * 100, 2) + '%',
          'Average loss:', '  ' + money(stake) + ' × (976 − 949) ÷ 1,980 = ' + money(stake * 27 / 1980, 2)];
        text = 'Don\'t pass wins 949 times and loses 976 times in 1,980, with 55 pushes on a come-out 12. A ' + money(stake) + ' bet loses ' + money(stake * 27 / 1980) + ' on average: an edge of ' + fixed(2700 / 1980, 2) + '% per bet made.';
      }
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (ev) { ev.preventDefault(); run(); });
    run();
  }

  // --- Craps Module 3: odds bets ---------------------------------------------------------
  function oddsTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Once a point is set, a pass bet can be backed with odds: a further bet paid at true odds, with no edge. Type a pass stake and how many times it you take in odds (0 for none). The odds are only bet when a point is set, 24 come-out rolls in 36.'));
    var stakeIn = field(form, 'Pass stake (£)', '10');
    var kIn = field(form, 'Odds, times the pass stake', '3');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);
    function run() {
      var stake = pounds(stakeIn.value, 100000), k = number(kIn.value, 100);
      if (!(stake > 0)) return show(out, [problem('The pass stake must be an amount of pounds above 0 and no more than 100,000, with at most two decimal places, such as 10.')]);
      if (!(k >= 0 && k === Math.round(k))) return show(out, [problem('The odds must be a whole number of times the pass stake, from 0 to 100, such as 3.')]);
      var r = C.passWithOdds(k), wagered = stake * r.wagered;
      var lines = [
        'Odds pay 2 to 1 on 4 or 10,',
        '  3 to 2 on 5 or 9, 6 to 5 on 6 or 8',
        'Wagered on average:',
        '  ' + money(stake) + ' + ' + k + ' × ' + money(stake) + ' × 24 ÷ 36 = ' + money(wagered),
        'Average loss: ' + money(stake) + ' × 7 ÷ 495 = ' + money(stake * 7 / 495),
        'Edge per pound wagered:',
        '  7 ÷ 495 ÷ (1 + ' + k + ' × 24 ÷ 36) = ' + fixed(r.edge * 100, 3) + '%'
      ];
      var text = 'With ' + k + '× odds, each decision wagers ' + money(wagered) + ' on average and still loses ' + money(stake * 7 / 495) + ' on average: the odds add money at no edge, so the edge per pound wagered falls to ' + fixed(r.edge * 100, 3) + '%, while the pounds lost stay the same.';
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (ev) { ev.preventDefault(); run(); });
    run();
  }

  // --- Craps Module 4: every bet ----------------------------------------------------------
  function betsTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Choose a bet and type a stake. It shows the chance the bet wins and loses (and pushes, where it can), what it pays, and the edge: the share of each stake it loses on average. Place, hard and big bets stay up until they win or lose; one-roll bets settle on the next roll.'));
    var betIn = select(form, 'Bet', C.CRAPS_BETS.map(function (b) { return [b.id, b.name]; }), 'place6');
    var stakeIn = field(form, 'Stake (£)', '12');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);
    function run() {
      var stake = pounds(stakeIn.value, 100000), b = C.crapsBet(betIn.value);
      if (!(stake > 0)) return show(out, [problem('The stake must be an amount of pounds above 0 and no more than 100,000, with at most two decimal places, such as 12.')]);
      var lines = ['Wins: ' + fixed(b.win * 100, 2) + '%', 'Loses: ' + fixed(b.lose * 100, 2) + '%'];
      if (b.push) lines.push('Pushes: ' + fixed(b.push * 100, 2) + '%');
      if (b.pays) lines.push('Pays: ' + b.pays);
      lines.push('Edge: ' + fixed(b.edge * 100, 2) + '% of each stake');
      lines.push('On ' + money(stake) + ', average loss: ' + money(stake * b.edge));
      var text = b.name + ': loses ' + fixed(b.edge * 100, 2) + '% of each stake on average, ' + money(stake * b.edge) + ' on ' + money(stake) + '.';
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (ev) { ev.preventDefault(); run(); });
    run();
  }

  // --- Craps Module 5: the cost of play ---------------------------------------------------
  function hourTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'A pass bet every decision, backed with odds whenever a point is set. Type the rolls an hour at your table, the pass stake and the odds (0 for none). A pass decision takes 557 ÷ 165, about 3.4, rolls on average.'));
    var rIn = field(form, 'Rolls an hour', '60');
    var stakeIn = field(form, 'Pass stake (£)', '5');
    var kIn = field(form, 'Odds, times the pass stake', '3');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);
    function run() {
      var rolls = number(rIn.value, 1000), stake = pounds(stakeIn.value, 100000), k = number(kIn.value, 100);
      if (!(rolls >= 1 && rolls === Math.round(rolls))) return show(out, [problem('The rolls an hour must be a whole number from 1 to 1,000, such as 60.')]);
      if (!(stake > 0)) return show(out, [problem('The pass stake must be an amount of pounds above 0 and no more than 100,000, with at most two decimal places, such as 5.')]);
      if (!(k >= 0 && k === Math.round(k))) return show(out, [problem('The odds must be a whole number of times the pass stake, from 0 to 100, such as 3.')]);
      var decisions = rolls / C.rollsPerDecision(), r = C.passWithOdds(k);
      var loss = decisions * stake * 7 / 495, wagered = decisions * stake * r.wagered;
      var lines = [
        'Decisions an hour:',
        '  ' + rolls + ' × 165 ÷ 557 = ' + fixed(decisions, 2),
        'Wagered an hour: ' + money(wagered),
        'Average loss an hour: ' + money(loss),
        '  the same with or without odds',
        'Edge per pound wagered: ' + fixed(r.edge * 100, 3) + '%'
      ];
      var text = 'At ' + rolls + ' rolls an hour there are about ' + fixed(decisions, 1) + ' pass decisions. A ' + money(stake) + ' pass bet loses about ' + money(loss) + ' an hour on average. ' + (k > 0 ? 'Adding ' + k + '× odds raises the money wagered to ' + money(wagered) + ' an hour and cuts the edge per pound to ' + fixed(r.edge * 100, 3) + '%, but the pounds lost an hour stay at ' + money(loss) + ', because the odds have no edge.' : 'Odds would add money at no edge: the pounds lost an hour would stay the same.');
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (ev) { ev.preventDefault(); run(); });
    run();
  }

  T.register('wheel', wheelTool);
  T.register('martingale', martingaleTool);
  T.register('systems', systemsTool);
  T.register('streak', streakTool);
  T.register('session', sessionTool);
  T.register('dice', diceTool);
  T.register('passline', passTool);
  T.register('oddsbet', oddsTool);
  T.register('crapsbet', betsTool);
  T.register('crapshour', hourTool);
})();
