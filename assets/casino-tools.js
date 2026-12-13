/* MathsWins casino tools: the calculators at the end of the Roulette, Craps,
 * Baccarat and Slots modules.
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
 * dice, passline, oddsbet, crapsbet, crapshour (Craps Modules 1–5),
 * coup, shoe, commission, scorecard (Baccarat Modules 1–4),
 * slotcost, paytable, nearmiss, volatility, feature, jackpot, slotsession
 * (Slots Modules 1–7).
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

  // --- Baccarat ---------------------------------------------------------------------------
  var CARDS = [['1', 'Ace (1)'], ['2', '2'], ['3', '3'], ['4', '4'], ['5', '5'], ['6', '6'], ['7', '7'], ['8', '8'], ['9', '9'], ['0', '10, jack, queen or king (0)']];
  var DECKS = [1, 2, 4, 6, 8].map(function (d) { return [String(d), d === 1 ? '1 deck' : d + ' decks']; });
  function sum(cards) { return cards.join(' + '); }
  function pc4(x) { return fixed(x * 100, 4) + '%'; }
  function signedPct(x, dp) { return (x < 0 ? '−' : '') + fixed(x * 100, dp) + '%'; }
  function totalLine(who, cards) {
    var raw = cards.reduce(function (a, b) { return a + b; }, 0);
    return who + ': ' + sum(cards) + ' = ' + raw + (raw >= 10 ? ', counts as ' + raw % 10 : '');
  }

  // Baccarat Module 1: deal a coup by the rules.
  function coupTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Choose the cards in the order the shoe deals them: the Player\'s two, the Banker\'s two, then the next two cards in the shoe. The rules decide whether either hand takes a third card; the tool shows each step and the result. A hand counts the last digit of its total.'));
    var p1 = select(form, 'Player\'s first card', CARDS, '2');
    var p2 = select(form, 'Player\'s second card', CARDS, '3');
    var b1 = select(form, 'Banker\'s first card', CARDS, '4');
    var b2 = select(form, 'Banker\'s second card', CARDS, '0');
    var n1 = select(form, 'Next card in the shoe', CARDS, '6');
    var n2 = select(form, 'The card after that', CARDS, '5');
    button(form, 'Deal it');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);
    function run() {
      var v = [p1, p2, b1, b2, n1, n2].map(function (x) { return Number(x.value); });
      var r = C.playCoup(v[0], v[1], v[2], v[3], [v[4], v[5]]);
      var pt = C.handTotal([v[0], v[1]]), bt = C.handTotal([v[2], v[3]]);
      var lines = [totalLine('Player', [v[0], v[1]]), totalLine('Banker', [v[2], v[3]])], why;
      if (r.natural) { lines.push('A natural (8 or 9): no more cards'); why = 'A hand of 8 or 9 on two cards is a natural, so neither hand draws.'; }
      else {
        if (r.p3 != null) { lines.push('Player has 0 to 5: draws ' + r.p3); lines.push('  ' + totalLine('Player', [v[0], v[1], r.p3])); }
        else lines.push('Player has 6 or 7: stands');
        if (r.b3 != null) { lines.push('Banker on ' + bt + (r.p3 != null ? ', Player drew ' + r.p3 : ', Player stood') + ': draws ' + r.b3); lines.push('  ' + totalLine('Banker', [v[2], v[3], r.b3])); }
        else lines.push('Banker on ' + bt + (r.p3 != null ? ', Player drew ' + r.p3 : ', Player stood') + ': stands');
        why = r.p3 == null ? 'The Player stood, so the Banker draws on 0 to 5 and stands on 6 or 7.' : 'The Player drew a ' + r.p3 + ', so the Banker\'s table decides: on ' + bt + ' the Banker ' + (C.bankerDraws(bt, r.p3, null) ? 'draws' : 'stands') + ' against a third card of ' + r.p3 + '.';
      }
      lines.push('Player ' + r.player + ', Banker ' + r.banker + ': ' + (r.result === 'tie' ? 'a tie' : (r.result === 'banker' ? 'Banker' : 'Player') + ' wins'));
      show(out, [mathsBox(lines), plain(why + ' ' + (r.result === 'tie' ? 'The totals are equal: a tie, so Player and Banker bets are returned.' : (r.result === 'banker' ? 'Banker' : 'Player') + ' has the higher total and wins.'))]);
    }
    form.addEventListener('submit', function (ev) { ev.preventDefault(); run(); });
    run();
  }

  // Baccarat Module 2: the three bets for a shoe of any size.
  function shoeTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Choose how many decks are in the shoe and type a stake. It works out exactly how often Banker, Player and Tie win, by going through every order the rules can deal the cards in, and what each bet costs on average: Banker paid 19 to 20 (a 5% commission), Player 1 to 1, Tie 8 to 1. Banker and Player bets are returned on a tie.'));
    var dIn = select(form, 'Decks', DECKS, '8');
    var stakeIn = field(form, 'Stake (£)', '10');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);
    function run() {
      var stake = pounds(stakeIn.value, 100000), d = Number(dIn.value);
      if (!(stake > 0)) return show(out, [problem('The stake must be an amount of pounds above 0 and no more than 100,000, with at most two decimal places, such as 10.')]);
      var s = C.shoe(d), b = C.baccaratBet(d, 'banker'), p = C.baccaratBet(d, 'player'), t = C.baccaratBet(d, 'tie');
      var lines = [
        'Banker wins: ' + fixed(s.banker * 100, 4) + '%',
        'Player wins: ' + fixed(s.player * 100, 4) + '%',
        'Tie: ' + fixed(s.tie * 100, 4) + '%',
        'Banker, per pound:',
        '  ' + pc4(s.banker) + ' × 0.95 − ' + pc4(s.player) + ' = ' + signedPct(b.value, 2),
        'Player, per pound:',
        '  ' + pc4(s.player) + ' − ' + pc4(s.banker) + ' = ' + signedPct(p.value, 2),
        'Tie, per pound:',
        '  ' + pc4(s.tie) + ' × 8 − ' + pc4(1 - s.tie) + ' = ' + signedPct(t.value, 2),
        'On ' + money(stake) + ': Banker ' + money(stake * b.edge) + ', Player ' + money(stake * p.edge) + ',',
        '  Tie ' + money(stake * t.edge)
      ];
      var text = 'With ' + (d === 1 ? 'one deck' : d + ' decks') + ', a ' + money(stake) + ' bet loses on average ' + money(stake * b.edge) + ' on Banker, ' + money(stake * p.edge) + ' on Player and ' + money(stake * t.edge) + ' on Tie. Banker has the lowest edge per pound, ' + fixed(b.edge * 100, 2) + '%; Tie the highest, ' + fixed(t.edge * 100, 2) + '%.';
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (ev) { ev.preventDefault(); run(); });
    run();
  }

  // Baccarat Module 3: what the commission does.
  function commissionTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'The Banker bet wins more often than Player, so it is paid less. Choose how it is paid: a commission taken from each win (type the percentage, 5 usually), or the "no commission" rule where a Banker win with a total of 6 pays half. It works out the Banker bet\'s edge, against Player\'s, for an 8-deck shoe.'));
    var ruleIn = select(form, 'Banker is paid', [['commission', 'Less a commission'], ['half6', 'No commission, a 6 pays half']], 'commission');
    var cIn = field(form, 'Commission (%)', '5');
    var stakeIn = field(form, 'Stake (£)', '100');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);
    function run() {
      var stake = pounds(stakeIn.value, 100000), c = number(cIn.value, 100);
      if (!(stake > 0)) return show(out, [problem('The stake must be an amount of pounds above 0 and no more than 100,000, with at most two decimal places, such as 100.')]);
      if (ruleIn.value === 'commission' && !(c >= 0 && c <= 100 && /^\s*\d+(\.\d{1,2})?\s*$/.test(cIn.value))) return show(out, [problem('The commission must be a percentage from 0 to 100, with at most two decimal places, such as 5.')]);
      var s = C.shoe(8), half = ruleIn.value === 'half6';
      var b = C.baccaratBet(8, 'banker', half ? { halfOn6: true } : { commission: c / 100 }), p = C.baccaratBet(8, 'player');
      var lines;
      if (half) {
        lines = ['Banker wins, not on 6: ' + pc4(s.banker - s.banker6), 'Banker wins on 6: ' + pc4(s.banker6) + ', paid half',
          'Banker loses: ' + pc4(s.player),
          'Banker paid, on average:', '  ' + pc4(s.banker - s.banker6) + ' + ' + pc4(s.banker6) + ' ÷ 2 = ' + pc4(s.banker - s.banker6 / 2),
          'Banker, per pound:', '  ' + pc4(s.banker - s.banker6 / 2) + ' − ' + pc4(s.player) + ' = ' + signedPct(b.value, 2)];
      } else {
        var paid = s.banker * (1 - c / 100);
        var bankerShown = N.shownSoThat(s.banker * 100, 4, function (x) { return N.decimals(x * (100 - c) / 100, 4) === N.decimals(paid * 100, 4); });
        lines = ['Banker paid, after ' + fixed(c, c === Math.round(c) ? 0 : 2) + '%:', '  ' + bankerShown + '% × (100% − ' + fixed(c, c === Math.round(c) ? 0 : 2) + '%) = ' + pc4(paid),
          'Banker, per pound:', '  ' + pc4(paid) + ' − ' + pc4(s.player) + ' = ' + signedPct(b.value, 2)];
      }
      lines.push('Player, per pound:');
      lines.push('  ' + pc4(s.player) + ' − ' + pc4(s.banker) + ' = ' + signedPct(p.value, 2));
      lines.push('On ' + money(stake) + ': Banker ' + (b.value <= 0 ? 'loses ' + money(-b.value * stake) : 'gains ' + money(b.value * stake)) + ', Player loses ' + money(p.edge * stake));
      var text = (b.value <= 0 ? 'Paid this way, the Banker bet loses ' + fixed(b.edge * 100, 2) + '% of each stake on average' : 'Paid this way, the Banker bet would gain ' + fixed(b.value * 100, 2) + '% of each stake on average: no casino pays it so') + ', against ' + fixed(p.edge * 100, 2) + '% on Player. ' + (b.edge < p.edge ? 'Banker has the lower edge per pound.' : 'Player has the lower edge per pound.');
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (ev) { ev.preventDefault(); run(); });
    run();
  }

  // Baccarat Module 4: runs on the scorecard.
  function scorecardTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'How likely is a run on the scorecard? A scorecard marks each hand Banker or Player; ties are noted but don\'t break a run. Choose a side, and type how many hands are decided (not tied) and how long a run. Each hand is treated as independent of the last: removing a few cards from a big shoe changes the chances very little.'));
    var sideIn = select(form, 'Side', [['banker', 'Banker'], ['player', 'Player']], 'banker');
    var nIn = field(form, 'Hands decided', '70');
    var kIn = field(form, 'Run of at least', '6');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);
    function run() {
      var n = number(nIn.value, C.MOST_SESSION_SPINS), k = number(kIn.value, 50);
      if (!(n >= 1 && n === Math.round(n))) return show(out, [problem('The hands must be a whole number from 1 to ' + grouped(C.MOST_SESSION_SPINS) + ', such as 70.')]);
      if (!(k >= 1 && k === Math.round(k))) return show(out, [problem('The run must be a whole number from 1 to 50, such as 6.')]);
      var s = C.shoe(8), side = s[sideIn.value], q = side / (s.banker + s.player), name = sideIn.value === 'banker' ? 'Banker' : 'Player';
      var chance = C.runChance(n, k, q), runs = C.runsExpected(n, k, q), inRow = Math.pow(q, k);
      var lines = [
        name + ', of hands decided:',
        '  ' + pc4(side) + ' ÷ (' + pc4(s.banker) + ' + ' + pc4(s.player) + ')',
        '  = ' + fixed(q * 100, 2) + '%',
        k + ' in a row from a given hand:',
        '  1 in ' + grouped(Math.round(1 / inRow)),
        'At least one run in ' + grouped(n) + ' hands: ' + fixed(chance * 100, 2) + '%',
        'Runs on average: ' + fixed(runs, 2)
      ];
      var text = 'Any particular ' + k + ' hands all go ' + name + ' about 1 time in ' + grouped(Math.round(1 / inRow)) + ', but over ' + grouped(n) + ' decided hands the chance of at least one ' + name + ' run of ' + k + ' or more is ' + fixed(chance * 100, 1) + '%. A run on the card says nothing about the next hand.';
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (ev) { ev.preventDefault(); run(); });
    run();
  }

  // --- Slots Module 1: what a run of spins costs ------------------------------------------
  function slotCostTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Type a game\'s return to player (RTP: the share of everything staked that it pays back on average), the stake each spin, the spins an hour and the hours played. It works out what is staked and what that costs on average. Online slots in Great Britain allow at most £' + C.GB_MOST_STAKE + ' a spin (£' + C.GB_MOST_STAKE_UNDER_25 + ' for 18 to 24-year-olds) and a spin every ' + C.GB_LEAST_SECONDS + ' seconds at most: ' + grouped(C.MOST_SPINS_AN_HOUR) + ' spins an hour.'));
    var rtpIn = field(form, 'Return to player (%)', '96');
    var stakeIn = field(form, 'Stake each spin (£)', '0.50');
    var rateIn = field(form, 'Spins an hour', '600');
    var hoursIn = field(form, 'Hours played', '1');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var rtpText = String(rtpIn.value).trim(), rtp = number(rtpText, 100), stake = pounds(stakeIn.value, 100000), rate = number(rateIn.value, 100000), hours = number(hoursIn.value, 24);
      if (!(rtp > 0 && rtp < 100) || /\.\d{3,}$/.test(rtpText)) return show(out, [problem('The return to player must be a percentage above 0 and below 100, with at most two decimal places, such as 96.')]);
      if (!(stake > 0)) return show(out, [problem('The stake must be an amount of pounds above 0, with at most two decimal places, such as 0.50.')]);
      if (stake > C.GB_MOST_STAKE) return show(out, [problem('Online slots in Great Britain allow at most £' + C.GB_MOST_STAKE + ' a spin (£' + C.GB_MOST_STAKE_UNDER_25 + ' for 18 to 24-year-olds). Type a stake of £' + C.GB_MOST_STAKE + ' or less.')]);
      if (!(rate >= 1 && rate === Math.round(rate))) return show(out, [problem('The spins an hour must be a whole number from 1, such as 600.')]);
      if (rate > C.MOST_SPINS_AN_HOUR) return show(out, [problem('Online slots in Great Britain must leave at least ' + C.GB_LEAST_SECONDS + ' seconds between spins, so at most ' + grouped(C.MOST_SPINS_AN_HOUR) + ' spins an hour. Type ' + grouped(C.MOST_SPINS_AN_HOUR) + ' or fewer.')]);
      if (!(hours > 0) || /\.\d{3,}\s*$/.test(String(hoursIn.value))) return show(out, [problem('The hours must be a number above 0 and no more than 24, with at most two decimal places, such as 1 or 2.5.')]);
      var spins = rate * hours;
      if (spins !== Math.round(spins)) return show(out, [problem('Those hours don\'t make a whole number of spins at that rate. Try a whole number of hours, such as 1.')]);
      var r = rtp / 100, c = C.slotCost(r, stake, spins), edge = 100 - rtp;
      var dp = N.placesForSums([{ of: [c.staked, c.cost], op: '-', is: c.staked - c.cost }], 2);
      var rtpShown = fixed(rtp, rtp === Math.round(rtp) ? 0 : 2), edgeShown = fixed(edge, edge === Math.round(edge * 1) ? 0 : 2);
      var lines = [
        'Spins: ' + grouped(rate) + ' × ' + fixed(hours, hours === Math.round(hours) ? 0 : 2) + ' = ' + grouped(spins),
        'Staked: ' + money(stake) + ' × ' + grouped(spins) + ' = ' + money(c.staked),
        'Edge: 100% − ' + rtpShown + '% = ' + edgeShown + '%',
        'Average cost:',
        '  ' + money(c.staked) + ' × ' + edgeShown + '% = ' + money(c.cost, dp),
        'Back on average:',
        '  ' + money(c.staked) + ' − ' + money(c.cost, dp) + ' = ' + money(c.staked - c.cost, dp)
      ];
      var text = grouped(spins) + (spins === 1 ? ' spin' : ' spins') + ' at ' + money(stake) + ' stake ' + money(c.staked) + '. At an RTP of ' + rtpShown + '%, the game keeps ' + edgeShown + '% of that on average: ' + money(c.cost, dp) + '. The cost is set by what is staked, not by what was paid in: money won and staked again is staked again.';
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (ev) { ev.preventDefault(); run(); });
    run();
  }

  // --- Slots Module 2: a pay table, counted ------------------------------------------------
  function payTableTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Three reels, each with the same stops. Type how many stops of each symbol a reel has, and what each line returns as a multiple of the stake (the stake included: 2 means double the stake back). It counts every combination of stops, every way to win, the return to player and the hit rate (the share of spins on which some line wins). It opens on the course\'s example game.'));
    var counts = C.stripCounts(C.EXAMPLE_STRIP), countIns = {}, payIns = {};
    C.SLOT_SYMBOLS.forEach(function (x) { countIns[x.id] = field(form, x.name + ' stops a reel', String(counts[x.id])); });
    C.PAY_LINES.forEach(function (l) { payIns[l.id] = field(form, l.name + ' returns (× stake)', String(C.EXAMPLE_PAYS[l.id])); });
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);
    var SHORT = { seven: 'Seven ×3', bar: 'BAR ×3', bell: 'Bell ×3', cherry: 'Cherry ×3', twoCherries: 'Two cherries', oneCherry: 'One cherry' };

    function run() {
      var c = {}, p = {}, bad = null;
      C.SLOT_SYMBOLS.forEach(function (x) { var v = number(countIns[x.id].value, 100); if (!(v >= 0 && v === Math.round(v))) bad = bad || x.name; c[x.id] = v; });
      if (bad) return show(out, [problem('Each symbol\'s stops must be a whole number from 0 to 100, such as 5. Check ' + bad + '.')]);
      var stops = 0; C.SLOT_SYMBOLS.forEach(function (x) { stops += c[x.id]; });
      if (!(stops >= 1 && stops <= 200)) return show(out, [problem('A reel must have from 1 to 200 stops in all.')]);
      C.PAY_LINES.forEach(function (l) { var v = number(payIns[l.id].value, 100000); if (!(v >= 0 && v === Math.round(v))) bad = bad || l.name; p[l.id] = v; });
      if (bad) return show(out, [problem('Each line\'s return must be a whole number from 0 to 100,000, such as 25. Check ' + bad + '.')]);
      var t = C.payTable(c, p), others = stops - c.cherry;
      var lines = [
        'Stops a reel: ' + C.SLOT_SYMBOLS.map(function (x) { return c[x.id]; }).join(' + ') + ' = ' + stops,
        'Outcomes: ' + stops + ' × ' + stops + ' × ' + stops + ' = ' + grouped(t.outcomes)
      ];
      var total = 0;
      t.lines.forEach(function (l) {
        var how = l.id === 'twoCherries' ? '3 × ' + c.cherry + ' × ' + c.cherry + ' × ' + others
          : l.id === 'oneCherry' ? '3 × ' + c.cherry + ' × ' + others + ' × ' + others
          : c[l.id] + ' × ' + c[l.id] + ' × ' + c[l.id];
        lines.push(SHORT[l.id] + ', ways: ' + how + ' = ' + grouped(l.ways));
        lines.push('  returned: ' + grouped(l.ways) + ' × ' + grouped(l.returns) + ' = ' + grouped(l.ways * l.returns));
        total += l.ways * l.returns;
      });
      lines.push('Returned, every outcome: ' + grouped(total));
      lines.push('RTP: ' + grouped(total) + ' ÷ ' + grouped(t.outcomes) + ' = ' + fixed(t.rtp * 100, 2) + '%');
      var edgeShown = 100 - Number(fixed(t.rtp * 100, 2));
      lines.push('Edge: 100% − ' + fixed(t.rtp * 100, 2) + '% = ' + (edgeShown < 0 ? '−' : '') + fixed(Math.abs(edgeShown), 2) + '%');
      lines.push('Ways to win: ' + grouped(t.hitWays));
      lines.push('Hit rate: ' + grouped(t.hitWays) + ' ÷ ' + grouped(t.outcomes) + ' = ' + fixed(t.hit * 100, 2) + '%');
      var text = 'Each reel stops at random, so all ' + grouped(t.outcomes) + ' combinations are equally likely. Adding up what every winning combination returns gives ' + grouped(total) + ' stakes back in all, ' + fixed(t.rtp * 100, 2) + '% of the ' + grouped(t.outcomes) + ' staked: that is the return to player. Some line wins on ' + fixed(t.hit * 100, 2) + '% of spins, but a win counts here even when it returns no more than the stake.' + (t.rtp >= 1 ? ' This pay table returns more than it takes: no licensed game is built like that.' : '');
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (ev) { ev.preventDefault(); run(); });
    run();
  }

  // --- Slots Module 3: near misses on fair reels ---------------------------------------------
  function nearMissTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Three reels, each with the same number of stops and the same number of sevens, the sevens at least three stops apart. Each reel stops at random. A near miss here is two sevens on the line and the third reel\'s seven one stop above or below it. It counts the jackpots and near misses among every combination of stops.'));
    var sevensIn = field(form, 'Sevens on each reel', '1');
    var stopsIn = field(form, 'Stops on each reel', '32');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var k = number(sevensIn.value, 20), n = number(stopsIn.value, 200);
      if (!(k >= 1 && k === Math.round(k))) return show(out, [problem('The sevens must be a whole number from 1 to 20, such as 1.')]);
      if (!(n >= 3 && n === Math.round(n))) return show(out, [problem('The stops must be a whole number from 3 to 200, such as 32.')]);
      var r = C.nearMiss(k, n);
      if (!r) return show(out, [problem('With sevens at least three stops apart, ' + k + (k === 1 ? ' seven needs' : ' sevens need') + ' at least ' + 3 * k + ' stops. Type more stops or fewer sevens.')]);
      var outcomes = n * n * n, jack = k * k * k, beside = 2 * k, near = 3 * k * k * beside;
      var lines = [
        'Outcomes: ' + n + ' × ' + n + ' × ' + n + ' = ' + grouped(outcomes),
        'Jackpots: ' + k + ' × ' + k + ' × ' + k + ' = ' + grouped(jack),
        'Stops beside a seven: 2 × ' + k + ' = ' + beside,
        'Near misses:',
        '  3 × ' + k + ' × ' + k + ' × ' + beside + ' = ' + grouped(near),
        'Near misses per jackpot: ' + grouped(near) + ' ÷ ' + grouped(jack) + ' = ' + grouped(near / jack),
        'A jackpot every: ' + grouped(outcomes) + ' ÷ ' + grouped(jack) + ' = ' + fixed(outcomes / jack, outcomes % jack ? 1 : 0) + ' spins',
        'A near miss every: ' + grouped(outcomes) + ' ÷ ' + grouped(near) + ' = ' + fixed(outcomes / near, outcomes % near ? 1 : 0) + ' spins'
      ];
      var text = 'On reels that stop fairly at random, a seven lands one stop above or below the line twice as often as on it, because there are two stops beside every seven. So near misses come ' + grouped(near / jack) + ' times as often as jackpots, by chance alone. A near miss returns what any losing spin returns: nothing.';
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (ev) { ev.preventDefault(); run(); });
    run();
  }

  // Shared by the Slots tools: the example reels, and a game's edge as a fraction
  // of the 32,768 outcomes (what it keeps of every 32,768 staked).
  var SLOT_COUNTS = C.stripCounts(C.EXAMPLE_STRIP);
  function slotGameChoices() { return Object.keys(C.SLOT_GAMES).map(function (g) { return [g, C.SLOT_GAMES[g].name]; }); }
  function keptOf(pays) { var t = C.payTable(SLOT_COUNTS, pays), back = Math.round(t.rtp * t.outcomes); return { kept: t.outcomes - back, outcomes: t.outcomes, table: t }; }
  function slotStake(text) {
    var stake = pounds(text, 100000);
    if (!(stake > 0)) return { error: 'The stake must be an amount of pounds above 0, with at most two decimal places, such as 1.' };
    if (stake > C.GB_MOST_STAKE) return { error: 'Online slots in Great Britain allow at most £' + C.GB_MOST_STAKE + ' a spin (£' + C.GB_MOST_STAKE_UNDER_25 + ' for 18 to 24-year-olds). Type a stake of £' + C.GB_MOST_STAKE + ' or less.' };
    return { stake: stake };
  }
  function wholeSpins(text) { var n = number(text, C.MOST_SLOT_SPINS); return n >= 1 && n === Math.round(n) ? n : NaN; }

  // --- Slots Module 4: two games, same RTP, different spread -------------------------------
  function volatilityTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Two games on the course\'s example reels, with the same return to player. Type a stake, the spins and the money brought. For each game it works out exactly the average cost, how far a session\'s result usually spreads, the chance of finishing ahead, and the chance the money lasts all the spins (a spin needs a stake left to play it).'));
    var stakeIn = field(form, 'Stake each spin (£)', '1');
    var spinsIn = field(form, 'Spins', '200');
    var bankIn = field(form, 'Money brought (£)', '50');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var st = slotStake(stakeIn.value); if (st.error) return show(out, [problem(st.error)]);
      var stake = st.stake, spins = wholeSpins(spinsIn.value), bank = pounds(bankIn.value, 1000000);
      if (!(spins >= 1)) return show(out, [problem('The spins must be a whole number from 1 to ' + grouped(C.MOST_SLOT_SPINS) + ', such as 200.')]);
      var units = bank / stake;
      if (!(bank > 0) || Math.abs(units - Math.round(units)) > 1e-9 || Math.round(units) > C.MOST_SLOT_BANKROLL) return show(out, [problem('The money brought must be a whole number of stakes, from one stake to ' + grouped(C.MOST_SLOT_BANKROLL) + ' stakes, such as 50 at £1 a spin.')]);
      units = Math.round(units);
      var staked = stake * spins, lines = ['Staked: ' + money(stake) + ' × ' + grouped(spins) + ' = ' + money(staked)], parts = [];
      Object.keys(C.SLOT_GAMES).forEach(function (g) {
        var k = keptOf(C.SLOT_GAMES[g].pays), d = C.returnDistribution(SLOT_COUNTS, C.SLOT_GAMES[g].pays);
        var s = C.slotSession(d, spins), last = C.slotOutlast(d, units, spins), name = g === 'steady' ? 'Steady' : 'Swingy';
        lines.push(name + ', average cost:');
        lines.push('  ' + money(staked) + ' × ' + grouped(k.kept) + ' ÷ ' + grouped(k.outcomes) + ' = ' + money(staked * k.kept / k.outcomes));
        lines.push(name + ', hit rate: ' + fixed(k.table.hit * 100, 2) + '%');
        lines.push(name + ', spread: ' + money(stake * s.sd));
        lines.push(name + ', ends ahead: ' + fixed(s.ahead * 100, 2) + '%');
        lines.push(name + ', ' + money(bank) + ' lasts: ' + fixed(last * 100, 2) + '%');
        parts.push([name.toLowerCase(), s, last]);
      });
      var text = 'Both games cost ' + money(staked * keptOf(C.EXAMPLE_PAYS).kept / 32768) + ' on average over ' + grouped(spins) + (spins === 1 ? ' spin' : ' spins') + ': the same return to player means the same average. What differs is the spread. The steady game ends ahead ' + fixed(parts[0][1].ahead * 100, 1) + '% of the time and the money lasts ' + fixed(parts[0][2] * 100, 1) + '% of the time; the swingy game ends ahead ' + fixed(parts[1][1].ahead * 100, 1) + '% of the time and the money lasts ' + fixed(parts[1][2] * 100, 1) + '% of the time.';
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (ev) { ev.preventDefault(); run(); });
    run();
  }

  // --- Slots Module 5: a free-spins feature ---------------------------------------------------
  function featureTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'The course\'s example game, with one line changed: instead of its cash prize it awards free spins, played on the full pay table (free spins don\'t win more free spins). Choose the line and type the free spins. It works out what the free spins are worth, how often the feature comes, and the game\'s return to player with it.'));
    var lineIn = select(form, 'Line that triggers the feature', C.PAY_LINES.map(function (l) { return [l.id, l.name + ' (cash prize ' + C.EXAMPLE_PAYS[l.id] + ')']; }), 'bell');
    var spinsIn = field(form, 'Free spins awarded', '10');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var n = number(spinsIn.value, 1000);
      if (!(n >= 1 && n === Math.round(n))) return show(out, [problem('The free spins must be a whole number from 1 to 1,000, such as 10.')]);
      var f = C.freeSpinsGame(SLOT_COUNTS, C.EXAMPLE_PAYS, lineIn.value, n), t = C.payTable(SLOT_COUNTS, C.EXAMPLE_PAYS);
      var O = t.outcomes, back = Math.round(t.rtp * O), w = f.trigger.ways, pay = f.trigger.returns, cashBack = back - w * pay;
      var cashPct = cashBack / O * 100, featPct = w * n * back / O / O * 100, totalPct = cashPct + featPct;
      var dp = N.placesForSums([{ of: [cashPct, featPct], op: '+', is: totalPct }], 2);
      var lines = [
        'Free spins worth: ' + n + ' × ' + grouped(back) + ' ÷ ' + grouped(O) + ' = ' + fixed(f.value, 2) + ' stakes',
        'Feature chance: ' + grouped(w) + ' ÷ ' + grouped(O) + ' = ' + fixed(f.trigger.chance * 100, 3) + '%',
        'Spins between features: ' + grouped(O) + ' ÷ ' + grouped(w) + ' = ' + fixed(f.between, 1),
        'Cash returned: ' + grouped(back) + ' − ' + grouped(w) + ' × ' + grouped(pay) + ' = ' + grouped(cashBack),
        'Cash RTP: ' + grouped(cashBack) + ' ÷ ' + grouped(O) + ' = ' + fixed(cashPct, dp) + '%',
        'Feature RTP:',
        '  ' + grouped(w) + ' × ' + n + ' × ' + grouped(back) + ' ÷ ' + grouped(O) + ' ÷ ' + grouped(O) + ' = ' + fixed(featPct, dp) + '%',
        'Total RTP: ' + fixed(cashPct, dp) + '% + ' + fixed(featPct, dp) + '% = ' + fixed(totalPct, dp) + '%',
        'Before, with the cash prize: ' + grouped(back) + ' ÷ ' + grouped(O) + ' = ' + fixed(t.rtp * 100, 2) + '%',
        'Free spins to match the cash prize:',
        '  ' + grouped(pay) + ' × ' + grouped(O) + ' ÷ ' + grouped(back) + ' = ' + fixed(pay * O / back, 1)
      ];
      var text = 'Each free spin is worth what a paid spin returns on average, ' + fixed(t.rtp * 100, 2) + '% of a stake, so ' + n + ' free spins are worth ' + fixed(f.value, 2) + ' stakes. The feature comes once in ' + fixed(f.between, 1) + ' spins on average, and adds ' + fixed(featPct, dp) + ' points to the return to player: part of the same ' + fixed(totalPct, dp) + '%, paid for by the spins in between. ' + (f.value < pay ? 'Here the free spins are worth less than the ' + pay + ' stakes of cash they replace.' : f.value > pay ? 'Here the free spins are worth more than the ' + pay + ' stakes of cash they replace.' : '');
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (ev) { ev.preventDefault(); run(); });
    run();
  }

  // --- Slots Module 6: a progressive jackpot --------------------------------------------------
  function jackpotTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'The course\'s example game, with three sevens paying a jackpot pot instead of their fixed prize. Type the pot, in stakes (a pot of £2,000 at £1 a spin is 2,000 stakes), and a number of spins. It works out the return to player at that pot, the pot at which the game would give back all it takes, and the chance of hitting the jackpot at least once.'));
    var potIn = field(form, 'Pot (stakes)', '1,000');
    var spinsIn = field(form, 'Spins', '10,000');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var pot = number(potIn.value, 100000000), spins = number(spinsIn.value, 10000000);
      if (!(pot >= 0 && pot === Math.round(pot))) return show(out, [problem('The pot must be a whole number of stakes from 0 to 100,000,000, such as 1,000.')]);
      if (!(spins >= 1 && spins === Math.round(spins))) return show(out, [problem('The spins must be a whole number from 1 to 10,000,000, such as 10,000.')]);
      var pr = C.progressive(SLOT_COUNTS, C.EXAMPLE_PAYS, pot, spins), t = C.payTable(SLOT_COUNTS, C.EXAMPLE_PAYS), O = t.outcomes;
      var back = Math.round(t.rtp * O), seven = C.EXAMPLE_PAYS.seven, base = back - seven, withPot = base + pot;
      var lines = [
        'Returned without sevens: ' + grouped(back) + ' − ' + grouped(seven) + ' = ' + grouped(base),
        'RTP without the jackpot: ' + grouped(base) + ' ÷ ' + grouped(O) + ' = ' + fixed(pr.base * 100, 2) + '%',
        'With the pot: ' + grouped(base) + ' + ' + grouped(pot) + ' = ' + grouped(withPot),
        'RTP at this pot: ' + grouped(withPot) + ' ÷ ' + grouped(O) + ' = ' + fixed(pr.rtp * 100, 2) + '%',
        'Break-even pot: ' + grouped(O) + ' − ' + grouped(base) + ' = ' + grouped(O - base) + ' stakes',
        'Chance of a jackpot each spin: 1 in ' + grouped(O),
        'At least one in ' + grouped(spins) + ' spins: ' + fixed(pr.atLeastOnce * 100, 2) + '%'
      ];
      var text = 'Without the jackpot the game returns ' + fixed(pr.base * 100, 2) + '%. A pot of ' + grouped(pot) + ' stakes adds its share for the one outcome in ' + grouped(O) + ' that wins it, making ' + fixed(pr.rtp * 100, 2) + '%. Only above ' + grouped(O - base) + ' stakes would the game return more than it takes, and that return is reached only by the player who hits it: over ' + grouped(spins) + ' spins, ' + fixed(pr.atLeastOnce * 100, 2) + '% of players do.';
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (ev) { ev.preventDefault(); run(); });
    run();
  }

  // --- Slots Module 7: a session ------------------------------------------------------------------
  function slotSessionTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Choose a game on the course\'s example reels and type a stake and the spins. It works out exactly what the session costs on average, how far results spread, and the chances of finishing ahead, level or behind, then plays one session at random so you can see one result among them.'));
    var gameIn = select(form, 'Game', slotGameChoices(), 'steady');
    var stakeIn = field(form, 'Stake each spin (£)', '1');
    var spinsIn = field(form, 'Spins', '100');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var st = slotStake(stakeIn.value); if (st.error) return show(out, [problem(st.error)]);
      var stake = st.stake, spins = wholeSpins(spinsIn.value);
      if (!(spins >= 1)) return show(out, [problem('The spins must be a whole number from 1 to ' + grouped(C.MOST_SLOT_SPINS) + ', such as 100.')]);
      var pays = C.SLOT_GAMES[gameIn.value].pays, k = keptOf(pays), d = C.returnDistribution(SLOT_COUNTS, pays), s = C.slotSession(d, spins), staked = stake * spins;
      var lines = [
        'Staked: ' + money(stake) + ' × ' + grouped(spins) + ' = ' + money(staked),
        'Average cost:',
        '  ' + money(staked) + ' × ' + grouped(k.kept) + ' ÷ ' + grouped(k.outcomes) + ' = ' + money(staked * k.kept / k.outcomes),
        'Spread (one standard deviation): ' + money(stake * s.sd),
        'Ends ahead: ' + fixed(s.ahead * 100, 2) + '%',
        'Ends level: ' + fixed(s.level * 100, 2) + '%',
        'Ends behind: ' + fixed(s.behind * 100, 2) + '%'
      ];
      var stakeBack = k.table.lines.filter(function (l) { return l.returns === 1; }).reduce(function (a, l) { return a + l.ways; }, 0);
      if (stakeBack) lines.push('Spins returning just the stake: ' + grouped(spins) + ' × ' + grouped(stakeBack) + ' ÷ ' + grouped(k.outcomes) + ' = ' + fixed(spins * stakeBack / k.outcomes, 1));
      var back = 0;
      for (var i = 0; i < spins; i++) { var u = Math.random(), acc = 0, r = d[d.length - 1].r; for (var j = 0; j < d.length; j++) { acc += d[j].p; if (u < acc) { r = d[j].r; break; } } back += r; }
      var result = stake * (back - spins);
      var text = grouped(spins) + (spins === 1 ? ' spin' : ' spins') + ' at ' + money(stake) + ' cost ' + money(staked * k.kept / k.outcomes) + ' on average, but results spread about ' + money(stake * s.sd) + ' either way, so ' + fixed(s.ahead * 100, 1) + '% of sessions end ahead. One session played at random just now ended ' + (result > 0 ? money(result) + ' ahead' : result < 0 ? money(-result) + ' behind' : 'level') + '. Press Work it out again for another: each lands somewhere in that spread.' + (stakeBack ? ' A spin that returns just the stake is no win: it leaves the money where it was.' : '');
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
  T.register('coup', coupTool);
  T.register('shoe', shoeTool);
  T.register('commission', commissionTool);
  T.register('scorecard', scorecardTool);
  T.register('slotcost', slotCostTool);
  T.register('paytable', payTableTool);
  T.register('nearmiss', nearMissTool);
  T.register('volatility', volatilityTool);
  T.register('feature', featureTool);
  T.register('jackpot', jackpotTool);
  T.register('slotsession', slotSessionTool);
})();
