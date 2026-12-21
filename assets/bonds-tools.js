/* MathsWins Premium Bonds tools: the calculators at the end of the Premium
 * Bonds maths modules (Everyday Maths).
 *
 * Each tool registers itself with the course-neutral runner,
 * /assets/lesson-tools.js (window.mwLessonTools), which draws it in its
 * module's <section class="tool"> and gives it the shared building blocks
 * (window.mwLessonTools.parts). NS&I's figures (premiumBonds) and the tax on
 * savings interest (savingsTax) come from /assets/tax-rates.js (window.MW_TAX);
 * the chances and the spread of a year's prizes from /assets/money-engine.js
 * (window.mwMoney: bondChances, bondPrizeDistribution), checked by
 * scripts/test-money-engine.js. Every figure is rounded by the one rule in
 * /assets/tool-numbers.js (window.mwNumbers). This file only reads the inputs
 * and shows the working, and scripts/test-bonds-tools.js checks that every
 * line of it gives the result it shows. Everything the learner types is shown
 * with textContent, never as HTML. Nothing is stored or sent.
 *
 * Tools: bondodds (Module 2), bondspread (Module 3), bondcompare (Module 4).
 */
(function () {
  'use strict';
  var M = window.mwMoney, X = window.MW_TAX, N = window.mwNumbers, T = window.mwLessonTools;
  if (!M || !X || !T) return;
  var PB = X.premiumBonds;
  var parts = T.parts;
  var el = parts.el, field = parts.field, button = parts.button, mathsBox = parts.mathsBox,
    plain = parts.plain, problem = parts.problem, show = parts.show, fixed = parts.fixed,
    pounds = parts.pounds, number = parts.number, sumLines = parts.sumLines;

  // --- Shared by the tools below ----------------------------------------------
  function form(ui, help) {
    var f = el('form', 'tool-form');
    f.appendChild(el('p', 'tool-help', help));
    return f;
  }
  function finish(ui, f, run) {
    button(f, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(f); ui.appendChild(out);
    f.addEventListener('submit', function (e) { e.preventDefault(); run(out); });
    run(out);
  }
  function whole(text, least, most) { var n = number(text, most); return n === Math.floor(n) && n >= least && n <= most ? n : NaN; }
  var DRAW = 'NS&I\'s ' + PB.draw + ' draw';
  var HOLDING_PROBLEM = 'The holding must be a whole number of pounds from ' + pounds(PB.minimum).replace('.00', '') + ' to ' + pounds(PB.maximum).replace('.00', '') + ', such as 1000.';
  function holdingOf(text) { return whole(text, PB.minimum, PB.maximum); }
  function poundsWhole(n) { return pounds(n).replace(/\.00$/, ''); }
  function count(n) { return fixed(n, 0); }
  // The spread of a year's prizes on a holding, kept for the last holding asked
  // about, so changing the rate or the income does not work it out again.
  var lastSpread = null;
  function spreadOf(holding) {
    if (!lastSpread || lastSpread.holding !== holding) lastSpread = { holding: holding, d: M.bondPrizeDistribution(holding, PB, 12) };
    return lastSpread.d;
  }
  function pc(x, places) { return N.percent(x, places); }
  // Working from shown figures gives the result shown: the same at `places`, and
  // not on a half (which binary arithmetic could round either way).
  function same(a, b, places) {
    var x = Math.abs(a) * Math.pow(10, places);
    return Math.abs(x - Math.floor(x) - 0.5) > 1e-6 && N.decimals(a, places) === N.decimals(b, places);
  }
  // A line of working where the shown figures give the result; the result alone otherwise.
  function lineOr(ok, label, working, result) { return ok ? sumLines(label, working, result) : [label + ' ' + result]; }
  // A rate typed as a percentage, "4.5" or "4.5%", from 0 to 20 with at most two places.
  function ratePercent(text) {
    var t = String(text).trim().replace(/%$/, '').trim();
    return /^\d{1,2}(\.\d{1,2})?$/.test(t) && Number(t) <= 20 ? Number(t) : NaN;
  }

  // --- Module 2: chances of a prize ---------------------------------------------
  function oddsTool(ui) {
    var f = form(ui, 'Each £1 Bond is one chance in each monthly draw, at ' + DRAW + '\'s odds of one in ' + count(PB.odds) + '. Each chance is taken to be separate from the others, and the odds the same every month.');
    var holdingIn = field(f, 'Holding (£)', '1000');
    var monthsIn = field(f, 'Months', '12');
    finish(ui, f, function (out) {
      var holding = holdingOf(holdingIn.value), months = whole(monthsIn.value, 1, 120);
      if (!(holding > 0)) return show(out, [problem(HOLDING_PROBLEM)]);
      if (!(months > 0)) return show(out, [problem('Months must be a whole number from 1 to 120.')]);
      var c = M.bondChances(holding, PB.odds, months), top = PB.prizes[0];
      var jack = M.bondChances(holding, PB.eligible / top.count, months);
      var noneText = pc(c.none, 2), someText = pc(c.atLeastOne, 2);
      var lines = sumLines('Chances:', poundsWhole(holding) + ' × ' + months, count(c.chances))
        .concat(sumLines('Average prizes:', count(c.chances) + ' ÷ ' + count(PB.odds), N.decimals(c.expected, 3)))
        .concat(['No prize: (1 − 1 ÷ ' + count(PB.odds) + '),', '  to the power ' + count(c.chances), 'No prize: ' + noneText]);
      var noneShown = /^\d/.test(noneText) ? Number(noneText.replace(/[,%]/g, '')) / 100 : NaN;
      lines = lines.concat(lineOr(noneShown === noneShown && same(1 - noneShown, c.atLeastOne, 4), 'At least one:', '100% − ' + noneText, someText));
      var words = 'Over ' + months + (months === 1 ? ' month' : ' months') + ', ' + poundsWhole(holding) + ' of Bonds has ' + count(c.chances) + ' chances: ' + N.decimals(c.expected, 3) +
        ' prizes on average, no prize at all ' + noneText + ' of the time, and at least one ' + someText + ' of the time. ';
      var jackWords = 'The chance of one of the ' + top.count + ' prizes of ' + poundsWhole(top.value) + ' is ' + pc(jack.atLeastOne, 4) +
        ', about 1 in ' + count(1 / jack.atLeastOne) + '. Figures from ' + DRAW + '.';
      show(out, [mathsBox(lines), plain(words + jackWords)]);
    });
  }

  // --- Module 3: mean and median ---------------------------------------------------
  function spreadTool(ui) {
    var f = form(ui, 'The chance of every possible total of a year\'s prizes, worked out exactly from ' + DRAW + '\'s prize table, with each chance separate from the others and the table the same every month.');
    var holdingIn = field(f, 'Holding (£)', '50000');
    finish(ui, f, function (out) {
      var holding = holdingOf(holdingIn.value);
      if (!(holding > 0)) return show(out, [problem(HOLDING_PROBLEM)]);
      var d = spreadOf(holding), mean = holding * PB.prizeFundRate;
      var meanShown = pounds(mean), atLeast = d.chanceAtLeast(Number(N.decimals(mean, 2)));
      var q1 = d.quantile(0.25), q3 = d.quantile(0.75);
      var lines = sumLines('Mean:', poundsWhole(holding) + ' × ' + pc(PB.prizeFundRate, 2), meanShown)
        .concat(['Median: ' + poundsWhole(d.median)])
        .concat(lineOr(same(d.median / holding * 100, d.median / holding * 100, 2), 'As a rate:', poundsWhole(d.median) + ' ÷ ' + poundsWhole(holding), pc(d.median / holding, 2)))
        .concat(['Middle half: ' + poundsWhole(q1) + ' to ' + poundsWhole(q3), 'At least the mean: ' + pc(atLeast, 2), 'No prize: ' + pc(d.none, 2)]);
      var words = 'In a typical year (the median) ' + poundsWhole(holding) + ' of Bonds brings ' + poundsWhole(d.median) + ', against a mean of ' + meanShown +
        '. About half of years bring between ' + poundsWhole(q1) + ' and ' + poundsWhole(q3) + ', and ' + pc(atLeast, 2) + ' of years bring at least the mean. ' +
        'The rest of the mean comes from large prizes that most years never see. Figures from ' + DRAW + '; what the exact sum leaves out is less than one chance in a million million.';
      show(out, [mathsBox(lines), plain(words)]);
    });
  }

  // --- Module 4: prizes against taxed interest ------------------------------------
  function compareTool(ui) {
    var f = form(ui, 'A supposed savings rate, paid once a year and steady for the year, taxed with the Personal Savings Allowance and the ' + X.year + ' income tax bands (savings interest is taxed at these rates in Scotland too). Other income is earnings or a pension, before tax.');
    var holdingIn = field(f, 'Holding (£)', '50000');
    var rateIn = field(f, 'Supposed savings rate (%)', '4.5');
    var otherIn = field(f, 'Other income a year (£)', '60000');
    finish(ui, f, function (out) {
      var holding = holdingOf(holdingIn.value), r = ratePercent(rateIn.value), other = whole(otherIn.value, 0, 1e7);
      if (!(holding > 0)) return show(out, [problem(HOLDING_PROBLEM)]);
      if (!(r >= 0)) return show(out, [problem('The savings rate must be a percentage from 0 to 20 with at most two decimal places, such as 4.5.')]);
      if (!(other >= 0)) return show(out, [problem('Other income must be a whole number of pounds from 0 to 10,000,000, such as 30000.')]);
      var interest = holding * r / 100, s = X.savingsTax(interest, other), after = interest - s.tax;
      var lines = lineOr(same(interest, interest, 2), 'Interest:', poundsWhole(holding) + ' × ' + r + '%', pounds(interest));
      if (s.taxable < interest) lines.push('Covered by the personal allowance: ' + pounds(interest - s.taxable));
      if (s.startingRate) lines.push('At the starting rate (0%): ' + pounds(s.startingRate));
      lines.push('Allowance used (' + s.band + ' rate): ' + pounds(s.nil));
      s.slices.forEach(function (slice) {
        var amt = Number(N.decimals(slice.amount, 2));
        lines = lines.concat(lineOr(same(amt * slice.rate, slice.tax, 2), 'Taxed:', pounds(slice.amount) + ' × ' + pc(slice.rate, 0), pounds(slice.tax)));
      });
      var shownTaxes = s.slices.map(function (x) { return Number(N.decimals(x.tax, 2)); });
      if (s.slices.length > 1) lines = lines.concat(lineOr(same(shownTaxes.reduce(function (a, b) { return a + b; }, 0), s.tax, 2), 'Tax:', s.slices.map(function (x) { return pounds(x.tax); }).join(' + '), pounds(s.tax)));
      else if (!s.slices.length) lines.push('Tax: ' + pounds(0));
      lines = lines.concat(lineOr(same(Number(N.decimals(interest, 2)) - Number(N.decimals(s.tax, 2)), after, 2), 'After tax:', pounds(interest) + ' − ' + pounds(s.tax), pounds(after)));
      var d = spreadOf(holding), mean = holding * PB.prizeFundRate;
      lines = lines.concat(sumLines('Bonds, mean:', poundsWhole(holding) + ' × ' + pc(PB.prizeFundRate, 2), pounds(mean)))
        .concat(['Bonds, median: ' + poundsWhole(d.median)]);
      function against(x, name) {
        var diff = after - x;
        return Math.abs(diff) < 0.005 ? 'the same as the ' + name : pounds(Math.abs(diff)) + (diff > 0 ? ' more than the ' : ' less than the ') + name;
      }
      var words = 'Interest of ' + pounds(interest) + ' leaves ' + pounds(after) + ' after ' + pounds(s.tax) + ' of tax (' + pc(after / holding, 2) + ' of the holding): ' +
        against(mean, 'Premium Bonds mean of ' + pounds(mean)) + ', and ' + against(d.median, 'median year of ' + poundsWhole(d.median)) + '. ' +
        'Prizes are free of tax; the mean counts rare large prizes, and the median is the typical year. Prize figures from ' + DRAW + '.';
      show(out, [mathsBox(lines), plain(words)]);
    });
  }

  T.register('bondodds', oddsTool);
  T.register('bondspread', spreadTool);
  T.register('bondcompare', compareTool);
})();
