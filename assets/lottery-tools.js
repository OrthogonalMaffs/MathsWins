/* MathsWins lottery tools: the calculators at the end of Lottery modules.
 *
 * Each tool registers itself with the course-neutral runner,
 * /assets/lesson-tools.js (window.mwLessonTools), which draws it in its
 * lesson's <section class="tool"> and gives it the shared building blocks
 * (window.mwLessonTools.parts). All lottery arithmetic is
 * /assets/lottery-engine.js (window.mwLottery), which
 * scripts/test-lottery-engine.js checks; every figure is rounded by the one
 * rule in /assets/tool-numbers.js (window.mwNumbers). This file only reads the
 * inputs and shows the working. Everything the learner types is shown with
 * textContent, never as HTML. Nothing is stored or sent.
 *
 * Tools: lines (Module 1), value (Module 2), hot (Module 3), rolldown (Module 4),
 * cost (Module 5), annuity (Module 6).
 */
(function () {
  'use strict';
  var L = window.mwLottery, N = window.mwNumbers, T = window.mwLessonTools;
  if (!L || !T) return;
  var parts = T.parts;
  var el = parts.el, field = parts.field, button = parts.button, mathsBox = parts.mathsBox,
    plain = parts.plain, problem = parts.problem, show = parts.show, fixed = parts.fixed,
    grouped = parts.grouped, select = parts.select, number = parts.number, pct = parts.pct, placesOf = parts.placesOf;

  // A whole number typed in a field, or NaN.
  function wholeNumber(text) { var t = String(text).trim(); return /^\d{1,3}$/.test(t) ? Number(t) : NaN; }

  function linesWord(n) { return grouped(n) + (n === 1 ? ' line' : ' lines'); }
  var TIMES = { 2: 'twice', 3: 'three times', 4: 'four times' };

  // "1 in X": a whole number from 100 up, one decimal place below.
  function oneIn(x) { return x >= 99.95 ? fixed(x, 0) : fixed(x, 1); }

  // --- Module 1: counting lines and the chance of each prize --------------------
  function linesTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Describe a draw: how many balls are in the machine and how many are drawn. You pick as many numbers as are drawn, order doesn\'t matter, and every ball is equally likely. A bonus ball is drawn after the main numbers and only counts for a line one short of the top prize. UK Lotto is 59 balls, 6 drawn, a bonus ball and 2 rounds, with prizes from 2 matches.'));
    var nIn = field(form, 'Balls in the machine', '59');
    var kIn = field(form, 'Numbers drawn (you pick as many)', '6');
    var bonusIn = select(form, 'Bonus ball', [['yes', 'Yes'], ['no', 'No']], 'yes');
    var roundsIn = select(form, 'Rounds each line plays', [1, 2, 3, 4].map(function (r) { return [r, String(r)]; }), 2);
    var leastIn = field(form, 'Fewest matches that win a prize', '2');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var n = wholeNumber(nIn.value), k = wholeNumber(kIn.value), least = wholeNumber(leastIn.value);
      var g = L.game(n, k, bonusIn.value === 'yes');
      if (g.error) return show(out, [problem(g.error)]);
      if (!(least >= 1 && least <= k)) return show(out, [problem('The fewest matches that win must be a whole number from 1 to ' + k + ', the numbers drawn.')]);
      var r = Number(roundsIn.value), t = L.tiers(n, k, g.bonus), lines = t.lines, rest = n - k;

      // One round: every tier, its lines and its odds.
      var one = ['Lines: C(' + n + ', ' + k + ') = ' + grouped(lines), ''];
      var winning = 0;
      t.tiers.forEach(function (tier) {
        var name = 'Match ' + tier.match + (tier.bonus === true ? ' + bonus' : '');
        if (tier.bonus === true) {
          one.push(name + ': C(' + k + ', ' + tier.match + ') = ' + linesWord(tier.ways));
        } else if (tier.bonus === false) {
          one.push(name + ': ' + grouped(L.choose(k, tier.match)) + ' × ' + grouped(rest) + ' − ' + grouped(L.choose(k, tier.match)) + ' = ' + linesWord(tier.ways));
        } else {
          one.push(name + ': C(' + k + ', ' + tier.match + ') × C(' + rest + ', ' + (k - tier.match) + ')');
          one.push('= ' + grouped(L.choose(k, tier.match)) + ' × ' + grouped(L.choose(rest, k - tier.match)) + ' = ' + linesWord(tier.ways));
        }
        // A tier no line can reach (too few other balls) has no odds to show.
        if (tier.ways > 0) one.push('  1 in: ' + grouped(lines) + ' ÷ ' + grouped(tier.ways) + ' = ' + oneIn(lines / tier.ways));
        else one.push('  No line can do this.');
        if (tier.match >= least) winning += tier.ways;
      });
      var top = t.tiers[0], q = winning / lines;

      // Per line: the top prize, and any prize, over the rounds.
      var line = [], jackpot = L.atLeastOnce(top.chance, r), none = L.never(q, r);
      if (r > 1) {
        var rough = lines / r;
        // The quick rule (divide by the rounds), shown only where it gives the exact answer as shown.
        if (oneIn(rough) === oneIn(1 / jackpot)) line.push('Top prize per line: ' + grouped(lines) + ' ÷ ' + r + ' ≈ ' + oneIn(rough));
        else line.push('Top prize per line: 1 in ' + oneIn(1 / jackpot));
        line.push('');
      }
      // The no-prize chance for one round, shown with enough places that the rounds' product gives the answer shown.
      // (With one round, its own figure is the answer.) These figures are operands of the working below, so
      // they are plain numbers, never bounds: a chance that is neither nought nor certain gets the places it
      // needs, up to 10, not to show as 0% or 100%.
      function roundsToEnd(x, dp) { var v = Number(N.decimals(x * 100, dp)); return x > 0 && x < 1 && (v === 0 || v === 100); }
      var nonePlaces = 1;
      while (nonePlaces < 10 && roundsToEnd(none, nonePlaces)) nonePlaces++;
      // Whether the no-prize chance can be shown as a plain figure, and so be worked from.
      var noneFits = !roundsToEnd(none, nonePlaces);
      var noneShown = fixed(none * 100, nonePlaces);
      var noneText = noneFits ? noneShown + '%' : N.percent(none, 1, { uncertain: true });
      // In range of the no-prize figure as shown: the same digits, or under the bound.
      function givesNone(x) { return noneFits ? N.decimals(x * 100, nonePlaces) === noneShown : roundsToEnd(none, nonePlaces) && Number(N.decimals(x * 100, nonePlaces)) === Number(noneShown); }
      // The no-prize figure is worked from the any-prize figure as shown, so the subtraction always gives it.
      // The any-prize figure is an operand too, so it gets the places it needs not to show as 0% or 100%.
      var places = 1, miss;
      for (;;) {
        miss = 100 - Number(N.decimals(q * 100, places));
        if (places >= 20 || (!roundsToEnd(q, places) && givesNone(Math.pow(miss / 100, r)))) break;
        places++;
      }
      // Any prize: 100% less the no-prize figure as shown, at its places, while that figure can be shown;
      // otherwise the chance on its own, never shown as certain.
      var anyText = noneFits ? fixed(100 - Number(noneShown), nonePlaces) + '%' : N.percent(L.atLeastOnce(q, r), 1, { uncertain: true });
      var qShown = fixed(q * 100, places) + '%', missShown = fixed(miss, places) + '%';
      line.push('Any prize, one round:');
      line.push('  ' + grouped(winning) + ' ÷ ' + grouped(lines) + ' = ' + qShown);
      line.push('Nothing, one round: 100% − ' + qShown + ' = ' + missShown);
      if (r > 1) {
        line.push('Nothing in ' + r + ' rounds:');
        line.push('  ' + Array(r + 1).join(missShown + ' × ').slice(0, -3) + ' = ' + noneText);
        line.push(noneFits ? 'Any prize per line: 100% − ' + noneShown + '% = ' + anyText : 'Any prize per line: ' + anyText);
      }
      var text = k + ' from ' + n + ' has ' + grouped(lines) + ' different lines, and yours is one of them. ' +
        'In one round the top prize is 1 in ' + oneIn(lines) + (r > 1 ? '; a line that plays ' + r + ' rounds has about ' + TIMES[r] + ' the chance, 1 in ' + oneIn(1 / jackpot) : '') + '. ' +
        'A line wins something (' + least + ' or more matches) ' + (r > 1 ? 'in at least one round ' : '') + anyText + ' of the time, about 1 line in ' + oneIn(1 / L.atLeastOnce(q, r)) +
        ', and wins nothing ' + noneText + ' of the time.';
      show(out, [mathsBox(one), mathsBox(line), plain(text)]);
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
    run();
  }


  // --- Shared by the value tools (Modules 2 and 4) -----------------------------
  // UK Lotto: 6 from 59 with a bonus ball, and its tiers in the engine's order.
  var LT = L.tiers(L.LOTTO.n, L.LOTTO.k, L.LOTTO.bonus);
  var TIER_NAMES = ['Match 6', 'Match 5 + bonus', 'Match 5', 'Match 4', 'Match 3', 'Match 2'];
  var NOW = { prizes: [null, 1000000, 1000, 50, 10, 1], share: 8.88, price: 2, rounds: 2 };
  // Pounds to dp places: £0.1332.
  function money(x, dp) { return '£' + fixed(x, dp); }
  // A prize as typed: £1,000,000 or £12.34.
  function prizeText(x) { return x === Math.round(x) ? money(x, 0) : money(x, 2); }
  // Working made of rounded figures: the shared rule in tool-numbers.js.
  var placesFor = N.placesForSums;
  // An amount of pounds typed in a field (commas allowed), or NaN.
  function pounds(text, most) { var n = number(text, most); return /\.\d{3,}\s*$/.test(String(text)) ? NaN : n; }

  // --- Module 2: the value of a line ----------------------------------------------
  function valueTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'For UK Lotto: 6 numbers from 59 with a bonus ball. Type the prize for each tier (0 if it pays nothing), the share of sales that goes to the jackpot, the price of a line and the rounds it plays. It starts on the prizes from 7 June 2026. The jackpot share is counted as paid out in full in the long run, to a jackpot winner or in a rolldown.'));
    var prizeIn = [null];
    for (var i = 1; i <= 5; i++) prizeIn.push(field(form, TIER_NAMES[i] + ' prize (£)', String(NOW.prizes[i])));
    var shareIn = field(form, 'Jackpot share of sales (%)', String(NOW.share));
    var priceIn = field(form, 'Price of a line (£)', '2');
    var roundsIn = select(form, 'Rounds each line plays', [1, 2, 3, 4].map(function (r) { return [r, String(r)]; }), NOW.rounds);
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var prizes = [null];
      for (var i = 1; i <= 5; i++) {
        var v = pounds(prizeIn[i].value, 1e9);
        if (!(v >= 0)) return show(out, [problem('Each prize must be an amount of pounds from 0 to 1,000,000,000, with at most two decimal places, such as 50 or 1,000,000.')]);
        prizes.push(v);
      }
      var share = Number(String(shareIn.value).trim().replace(/%$/, ''));
      if (!/^\d{1,2}(\.\d{1,2})?%?$/.test(String(shareIn.value).trim()) || !(share >= 0 && share < 100)) return show(out, [problem('The jackpot share must be a percentage from 0 to 99.99, with at most two decimal places, such as 8.88.')]);
      var price = pounds(priceIn.value, 1000);
      if (!(price > 0)) return show(out, [problem('The price must be an amount of pounds above 0 and no more than 1,000, such as 2 or 2.50.')]);
      var r = Number(roundsIn.value), f = L.fixedValue(LT, prizes);
      var fund = share / 100 * price, value = L.lineValue(f.total, r, share / 100, price), perLine = f.total * r;
      var values = f.parts.map(function (p) { return p.value; });
      // Each figure is shown with enough places that the line worked from it gives the next result,
      // working back from the value at four places: a figure used as working may need more places
      // than the result it gives (shownSoThat), so one count of places for every line can fall short.
      var dp = 4, shownAt = function (x, places) { return Number(N.decimals(x, places)); };
      var dpLine = placesOf(N.shownSoThat(perLine, dp, function (x) { return N.decimals(x + shownAt(fund, 12), dp) === N.decimals(value, dp); }));
      var dpTotal = placesOf(N.shownSoThat(f.total, dpLine, function (x) { return N.decimals(x * r, dpLine) === N.decimals(perLine, dpLine); }));
      var dpParts = dpTotal;
      while (dpParts < 12 && N.decimals(values.reduce(function (t, x) { return t + shownAt(x, dpParts); }, 0), dpTotal) !== N.decimals(f.total, dpTotal)) dpParts++;
      var dpFund = Math.max(dp, dpLine);
      var lines = ['Per round, prize × lines ÷ ' + grouped(LT.lines) + ':'];
      f.parts.forEach(function (p) {
        var name = TIER_NAMES[LT.tiers.indexOf(p.tier)];
        lines.push(name + ':');
        lines.push('  ' + prizeText(p.prize) + ' × ' + grouped(p.ways) + ' ÷ ' + grouped(LT.lines) + ' = ' + money(p.value, dpParts));
      });
      if (f.parts.length > 1) {
        lines.push('Per round:');
        lines.push('  ' + values.map(function (x) { return money(x, dpParts); }).join(' + '));
        lines.push('= ' + money(f.total, dpTotal));
      }
      lines.push('Fixed prizes per line:');
      lines.push('  ' + money(f.total, f.parts.length > 1 ? dpTotal : dpParts) + ' × ' + r + ' = ' + money(perLine, dpLine));
      lines.push('Jackpot fund: ' + fixed(share, 2) + '% × ' + money(price, 2) + ' = ' + money(fund, dpFund));
      lines.push('Value: ' + money(perLine, dpLine) + ' + ' + money(fund, dpFund) + ' = ' + money(value, dp));
      if (value <= price) lines.push('Loss: ' + money(price, 2) + ' − ' + money(value, dp) + ' = ' + money(price - value, dp));
      else lines.push('Gain: ' + money(value, dp) + ' − ' + money(price, 2) + ' = ' + money(value - price, dp));
      lines.push('Paid back: ' + money(value, dp) + ' ÷ ' + money(price, 2) + ' = ' + N.percent(Number(N.decimals(value, dp)) / price, 1));
      var loses = price - value;
      var text = 'A ' + money(price, 2) + ' line is worth about ' + money(value, 2) + ' in the long run: ' + money(perLine, 2) + ' from the fixed prizes and ' + money(fund, 2) + ' from the jackpot fund. ' +
        (loses > 0 ? 'On average it loses ' + money(loses, 2) + ', ' + N.percent(loses / price, 1) + ' of what it costs.' : 'On these figures it is worth at least its price, which no real lottery\'s is.');
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
    run();
  }

  // --- Module 3: hot and cold numbers -------------------------------------------
  function hotTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'How far does each ball\'s count wander by chance alone? Type the balls, how many are drawn each time and how many draws. Every ball is assumed equally likely in every draw, as in a fair lottery. The usual range is the average count give or take two standard deviations. Each time you work it out, it also runs that many draws at random, so you can see a set of "hot" and "cold" numbers appear from nothing.'));
    var nIn = field(form, 'Balls in the machine', '59');
    var kIn = field(form, 'Numbers drawn each time', '6');
    var dIn = field(form, 'Draws', '100');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var n = wholeNumber(nIn.value), k = wholeNumber(kIn.value), d = number(dIn.value, L.MOST_DRAWS);
      var g = L.game(n, k, false);
      if (g.error) return show(out, [problem(g.error)]);
      if (!(d >= 1 && d === Math.round(d))) return show(out, [problem('The draws must be a whole number from 1 to ' + grouped(L.MOST_DRAWS) + ', such as 100.')]);
      var bc = L.ballCount(n, k, d), lo = bc.mean - 2 * bc.sd, hi = bc.mean + 2 * bc.sd;
      var from = Math.max(0, Math.ceil(lo - 1e-9)), to = Math.min(d, Math.floor(hi + 1e-9));
      var out1 = L.countOutside(n, k, d, from, to), balls = n * out1;
      // The share outside, shown with enough places that the count of balls worked from it is the one shown.
      var pdp = 1;
      while (pdp < 8 && N.decimals(n * Number(N.decimals(out1 * 100, pdp)) / 100, 1) !== N.decimals(balls, 1)) pdp++;
      var lines = [
        'Average count: ' + grouped(d) + ' × ' + k + ' ÷ ' + n + ' = ' + fixed(bc.mean, 1),
        'Spread (one standard deviation):',
        '  √(' + grouped(d) + ' × ' + k + ' ÷ ' + n + ' × (1 − ' + k + ' ÷ ' + n + '))',
        '= ' + fixed(bc.sd, 1),
        'Usual range: average ± 2 spreads,',
        '  counts from ' + from + ' to ' + to,
        'Outside it, one ball: ' + N.percent(out1, pdp),
        'Balls outside, on average:',
        '  ' + n + ' × ' + fixed(out1 * 100, pdp) + '% = ' + fixed(balls, 1)
      ];
      var counts = L.simulateCounts(n, k, d, Math.random), most = 0, least = 0, wild = 0;
      counts.forEach(function (c, i) { if (c > counts[most]) most = i; if (c < counts[least]) least = i; if (c < from || c > to) wild++; });
      var text = 'Over ' + grouped(d) + ' draws each ball comes up ' + fixed(bc.mean, 1) + ' times on average, and a count from ' + from + ' to ' + to + ' is ordinary. Even with every ball equally likely, about ' + fixed(balls, 1) + ' of the ' + n + ' balls land outside that range by chance alone.';
      var sim = 'One run of ' + grouped(d) + ' draws at random, just now: ball ' + (most + 1) + ' came up most, ' + counts[most] + ' times; ball ' + (least + 1) + ' least, ' + counts[least] + ' times; ' + wild + (wild === 1 ? ' ball was' : ' balls were') + ' outside ' + from + ' to ' + to + '. Work it out again for a different run: the "hot" numbers change every time.';
      show(out, [mathsBox(lines), plain(text), el('p', 'tool-help', sim)]);
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
    run();
  }

  // --- Module 4: rollovers, rolldowns and syndicates ------------------------------
  function rolldownTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'For UK Lotto as it is from 7 June 2026: £2 a line, two rounds, the fixed prizes, 8.88% of sales to the jackpot, and a £5 Match 2 prize in a rolldown. Type an advertised jackpot, a Match 3 rolldown prize, and a syndicate. The jackpot value is before any sharing; the rolldown value is for a draw where nobody wins the jackpot, which you only know afterwards.'));
    var jIn = field(form, 'Advertised jackpot (£)', '12,000,000');
    var rIn = field(form, 'Match 3 rolldown prize (£)', '35');
    var lIn = field(form, 'Lines the syndicate buys', '10');
    var mIn = field(form, 'People in the syndicate', '10');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var J = pounds(jIn.value, 1e9), R = pounds(rIn.value, 1e6), lineCount = number(lIn.value, 1e6), members = number(mIn.value, 1e6);
      if (!(J >= 0)) return show(out, [problem('The jackpot must be an amount of pounds from 0 to 1,000,000,000, such as 12,000,000.')]);
      if (!(R >= 0)) return show(out, [problem('The rolldown prize must be an amount of pounds from 0 to 1,000,000, with at most two decimal places, such as 35.')]);
      if (!(lineCount >= 1 && lineCount === Math.round(lineCount) && members >= 1 && members === Math.round(members))) return show(out, [problem('The lines and the people must each be a whole number from 1 to 1,000,000.')]);
      var price = NOW.price, r = NOW.rounds, f = L.fixedValue(LT, NOW.prizes).total, perLine = f * r;
      var jack = J * r / LT.lines, draw = L.drawValue(f, r, J, LT.lines), be = L.breakEvenJackpot(f, r, price, LT.lines);
      var dp1 = placesFor([{ of: [perLine, jack], op: '+', is: draw }], 2);
      var box1 = [
        'Fixed prizes per line: ' + money(perLine, dp1),
        'Jackpot, before sharing:',
        '  ' + money(J, 0) + ' × ' + r + ' ÷ ' + grouped(LT.lines) + ' = ' + money(jack, dp1),
        'This draw: ' + money(perLine, dp1) + ' + ' + money(jack, dp1) + ' = ' + money(draw, dp1)
      ];
      var other = L.fixedValue(LT, [null, 1000000, 1000, 50]).total, p2 = LT.tiers[5], p3 = LT.tiers[4];
      // Per line: each tier over both rounds, so the parts add up to the line's value.
      var o2 = other * r, m2 = 5 * p2.ways * r / LT.lines, m3 = R * p3.ways * r / LT.lines, roll = o2 + m2 + m3;
      var rbe = L.breakEvenRolldown(other, 5, p2.chance, p3.chance, price, r);
      var dp2 = placesFor([{ of: [o2, m2, m3], op: '+', is: roll }], 2);
      var box2 = [
        'Rolldown, per line (' + r + ' rounds):',
        '  Match 4, 5, 5 + bonus: ' + money(o2, dp2),
        '  Match 2: £5 × ' + grouped(p2.ways) + ' × ' + r + ' ÷ ' + grouped(LT.lines),
        '  = ' + money(m2, dp2),
        '  Match 3: ' + money(R, 2) + ' × ' + grouped(p3.ways) + ' × ' + r + ' ÷ ' + grouped(LT.lines),
        '  = ' + money(m3, dp2),
        'Per line: ' + money(o2, dp2) + ' + ' + money(m2, dp2) + ' + ' + money(m3, dp2),
        '= ' + money(roll, dp2)
      ];
      var value = L.lineValue(f, r, 0.0888, price), sy = L.syndicate(lineCount, members, r, LT.lines, price, value);
      var shownValue = Number(N.decimals(value, 4));
      var dp3 = placesFor([{ of: [lineCount * shownValue], op: '/', by: members, is: lineCount * shownValue / members }], 2);
      var box3 = [
        'Syndicate: ' + grouped(lineCount) + (lineCount === 1 ? ' line, ' : ' lines, ') + grouped(members) + (members === 1 ? ' person' : ' people'),
        'Cost each: ' + grouped(lineCount) + ' × ' + money(price, 2) + ' ÷ ' + grouped(members) + ' = ' + money(sy.cost, 2),
        'Value each: ' + grouped(lineCount) + ' × ' + money(value, 4) + ' ÷ ' + grouped(members) + ' = ' + money(lineCount * shownValue / members, dp3)
      ];
      var text = 'With a ' + money(J, 0) + ' jackpot, a line is worth about ' + money(draw, 2) + ' in this draw before any sharing; it would take an advertised jackpot of about £' + fixed(be / 1e6, 1) + ' million to reach ' + money(price, 2) + '. ' +
        'If nobody wins the jackpot and Match 3 rolls down to ' + money(R, 2) + ', a line is worth ' + money(roll, 2) + '; the break-even Match 3 prize is ' + money(rbe, 2) + '. ' +
        'The syndicate has a 1 in ' + oneIn(1 / sy.jackpot) + ' chance of a jackpot in a draw, and each person pays ' + money(sy.cost, 2) + ' for ' + money(sy.value, 2) + ' of long-run value: the same ' + N.percent(value / price, 1) + ' back as playing alone.';
      show(out, [mathsBox(box1), mathsBox(box2), mathsBox(box3), plain(text)]);
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
    run();
  }

  // A percentage typed in a field, from 0 to `most`, with at most two decimal places; or NaN.
  function percent(text, most) {
    var t = String(text).trim().replace(/%$/, '');
    if (!/^\d{1,3}(\.\d{1,2})?$/.test(t)) return NaN;
    var v = Number(t);
    return v <= most ? v : NaN;
  }

  // --- Module 5: what a weekly line costs over the years --------------------------
  function costTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Type what you spend on lines each week, for how many years, and how much of each pound comes back as prizes on average (Lotto: about 45.33%, from Module 2). The last field is a yearly growth rate for the same money saved instead, paid in once at the end of each year. It is an illustration, not a forecast: savings rates change, and investments can fall as well as rise.'));
    var stakeIn = field(form, 'Spent each week (£)', '2');
    var yearsIn = field(form, 'Years', '50');
    var backIn = field(form, 'Paid back as prizes (%)', '45.33');
    var rateIn = field(form, 'Growth rate if saved instead (% a year)', '4');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var stake = pounds(stakeIn.value, 1000), years = number(yearsIn.value, 80), back = percent(backIn.value, 100), rate = percent(rateIn.value, 20);
      if (!(stake > 0)) return show(out, [problem('The weekly spend must be an amount of pounds above 0 and no more than 1,000, such as 2.')]);
      if (!(years >= 1 && years === Math.round(years))) return show(out, [problem('The years must be a whole number from 1 to 80.')]);
      if (!(back >= 0)) return show(out, [problem('The share paid back must be a percentage from 0 to 100, with at most two decimal places, such as 45.33.')]);
      if (!(rate >= 0)) return show(out, [problem('The growth rate must be a percentage from 0 to 20, with at most two decimal places, such as 4.')]);
      // Back is rounded to the penny first, so the loss is the subtraction as shown.
      var yearly = stake * 52, spent = yearly * years, returned = Number(N.decimals(spent * back / 100, 2)), lost = spent - returned;
      var saved = L.futureValue(yearly, rate / 100, years);
      var lines = [
        'A year: ' + money(stake, 2) + ' × 52 = ' + money(yearly, 2),
        'Spent: ' + money(yearly, 2) + ' × ' + years + ' = ' + money(spent, 2),
        'Back: ' + money(spent, 2) + ' × ' + fixed(back, 2) + '% = ' + money(returned, 2),
        'Lost: ' + money(spent, 2) + ' − ' + money(returned, 2) + ' = ' + money(lost, 2)
      ];
      var grow = [
        'Saved instead, ' + fixed(rate, 2) + '% a year:',
        '  each year\'s ' + money(yearly, 2) + ' grows until year ' + years,
        'Pot after ' + years + ' years: ' + money(saved, 2)
      ];
      var text = 'Over ' + years + (years === 1 ? ' year' : ' years') + ', ' + money(stake, 2) + ' a week is ' + money(spent, 2) + '. At ' + fixed(back, 2) + '% back, about ' + money(returned, 2) + ' comes back as prizes on average and ' + money(lost, 2) + ' is lost. The same money saved at ' + fixed(rate, 2) + '% a year would come to about ' + money(saved, 2) + ': ' + money(saved - spent, 2) + ' more than was put in.';
      show(out, [mathsBox(lines), mathsBox(grow), plain(text)]);
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
    run();
  }

  // --- Module 6: a jackpot paid over years ------------------------------------------
  function annuityTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'A jackpot paid in yearly payments, the first straight away, each a set percentage bigger than the one before, adding up to the headline. Type the headline, the number of payments, the step (0 for equal payments) and a yearly rate to value future money at: what money held today could earn. UK Powerball pays over 30 years. The rate is an illustration, not a forecast.'));
    var jIn = field(form, 'Headline jackpot (£)', '100,000,000');
    var nIn = field(form, 'Yearly payments', '30');
    var stepIn = field(form, 'Each payment bigger by (%)', '5');
    var rateIn = field(form, 'Rate to value future money (% a year)', '4');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var J = pounds(jIn.value, 1e10), n = number(nIn.value, 50), step = percent(stepIn.value, 20), rate = percent(rateIn.value, 20);
      if (!(J > 0)) return show(out, [problem('The jackpot must be an amount of pounds above 0 and no more than 10,000,000,000, such as 100,000,000.')]);
      if (!(n >= 1 && n === Math.round(n))) return show(out, [problem('The payments must be a whole number from 1 to 50, such as 30.')]);
      if (!(step >= 0)) return show(out, [problem('The step must be a percentage from 0 to 20, with at most two decimal places, such as 5.')]);
      if (!(rate >= 0)) return show(out, [problem('The rate must be a percentage from 0 to 20, with at most two decimal places, such as 4.')]);
      var a = L.instalments(J, n, step / 100, rate / 100);
      var lines = [
        'First payment: ' + money(a.first, 0),
        'Last payment: ' + money(a.last, 0),
        'Worth today: each payment divided',
        '  by ' + String(Number((1 + rate / 100).toFixed(4))) + ' for every year it waits',
        '= ' + money(a.presentValue, 0),
        'Share of headline: ' + N.percent(a.presentValue / J, 1)
      ];
      var text = 'A ' + money(J, 0) + ' jackpot paid in ' + n + (n === 1 ? ' payment' : ' payments') + (step > 0 ? ', each ' + fixed(step, 2) + '% bigger than the last,' : ' of equal size') + ' starts at ' + money(a.first, 0) + (n > 1 ? ' and ends at ' + money(a.last, 0) : '') + '. Valued at ' + fixed(rate, 2) + '% a year, the payments are worth about ' + money(a.presentValue, 0) + ' today: ' + N.percent(a.presentValue / J, 1) + ' of the headline.';
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
    run();
  }

  T.register('lines', linesTool);
  T.register('value', valueTool);
  T.register('hot', hotTool);
  T.register('rolldown', rolldownTool);
  T.register('cost', costTool);
  T.register('annuity', annuityTool);
})();
