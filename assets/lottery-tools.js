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
 * Tools: lines (Module 1).
 */
(function () {
  'use strict';
  var L = window.mwLottery, N = window.mwNumbers, T = window.mwLessonTools;
  if (!L || !T) return;
  var parts = T.parts;
  var el = parts.el, field = parts.field, button = parts.button, mathsBox = parts.mathsBox,
    plain = parts.plain, problem = parts.problem, show = parts.show, fixed = parts.fixed,
    grouped = parts.grouped, select = parts.select;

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
      // (With one round, its own figure is the answer.)
      var noneShown = fixed(none * 100, 1), anyShown = 100 - Number(N.decimals(none * 100, 1));
      // The no-prize figure is worked from the any-prize figure as shown, so the subtraction always gives it.
      var places = 1, miss;
      for (;;) {
        miss = 100 - Number(N.decimals(q * 100, places));
        if (places >= 10 || N.decimals(Math.pow(miss / 100, r) * 100, 1) === N.decimals(none * 100, 1)) break;
        places++;
      }
      var qShown = fixed(q * 100, places) + '%', missShown = fixed(miss, places) + '%';
      line.push('Any prize, one round:');
      line.push('  ' + grouped(winning) + ' ÷ ' + grouped(lines) + ' = ' + qShown);
      line.push('Nothing, one round: 100% − ' + qShown + ' = ' + missShown);
      if (r > 1) {
        line.push('Nothing in ' + r + ' rounds:');
        line.push('  ' + Array(r + 1).join(missShown + ' × ').slice(0, -3) + ' = ' + noneShown + '%');
        line.push('Any prize per line: 100% − ' + noneShown + '% = ' + fixed(anyShown, 1) + '%');
      }
      var text = k + ' from ' + n + ' has ' + grouped(lines) + ' different lines, and yours is one of them. ' +
        'In one round the top prize is 1 in ' + oneIn(lines) + (r > 1 ? '; a line that plays ' + r + ' rounds has about ' + TIMES[r] + ' the chance, 1 in ' + oneIn(1 / jackpot) : '') + '. ' +
        'A line wins something (' + least + ' or more matches) ' + (r > 1 ? 'in at least one round ' : '') + fixed(anyShown, 1) + '% of the time, about 1 line in ' + oneIn(1 / (1 - none)) +
        ', and wins nothing ' + noneShown + '% of the time.';
      show(out, [mathsBox(one), mathsBox(line), plain(text)]);
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
    run();
  }

  T.register('lines', linesTool);
})();
