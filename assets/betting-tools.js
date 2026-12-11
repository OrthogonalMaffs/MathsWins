/* MathsWins sports betting tools: the calculators at the end of Sports Betting
 * modules.
 *
 * Each tool registers itself with the course-neutral runner,
 * /assets/lesson-tools.js (window.mwLessonTools), which draws it in its
 * lesson's <section class="tool"> and gives it the shared building blocks
 * (window.mwLessonTools.parts). All betting arithmetic is
 * /assets/betting-engine.js (window.mwBetting), which
 * scripts/test-betting-engine.js checks; every figure is rounded by the one
 * rule in /assets/tool-numbers.js (window.mwNumbers). This file only reads the
 * inputs and shows the working. Everything the learner types is shown with
 * textContent, never as HTML. Nothing is stored or sent.
 *
 * Tools: odds (Module 1).
 */
(function () {
  'use strict';
  var B = window.mwBetting, N = window.mwNumbers, T = window.mwLessonTools;
  if (!B || !T) return;
  var parts = T.parts;
  var el = parts.el, field = parts.field, button = parts.button, mathsBox = parts.mathsBox,
    plain = parts.plain, problem = parts.problem, show = parts.show, fixed = parts.fixed,
    pounds = parts.pounds, amount = parts.amount, sumLines = parts.sumLines;

  // --- Module 1: reading a price ----------------------------------------------
  function oddsTool(ui) {
    var form = el('form', 'tool-form');
    form.appendChild(el('p', 'tool-help', 'Type a price as a fraction (11/4, or evens) or as a decimal (3.75). The profit and returns are for a bet that wins at this price.'));
    var priceIn = field(form, 'Price', '11/4');
    var stakeIn = field(form, 'Stake (£)', '10');
    button(form, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(form); ui.appendChild(out);

    function run() {
      var p = B.price(priceIn.value), stake = amount(stakeIn.value, 1e6);
      if (p.error) return show(out, [problem(p.error)]);
      if (!(stake > 0)) return show(out, [problem('The stake must be an amount above £0 and no more than £1,000,000, with at most two decimal places, such as 10 or 2.50.')]);
      var lines, text, s = pounds(stake), d = p.decimal;
      var dec = fixed(d, 2), imp = fixed(B.implied(d) * 100, 1) + '%';
      var prof = pounds(B.profit(stake, d)), ret = pounds(B.returns(stake, d));
      if (p.kind === 'fractional') {
        var a = String(p.num), b = String(p.den);
        // Shown to three places when two would hide the rounding (10/11 is 1.909, shown 1.91).
        var exact = Math.abs(Number(N.decimals(d, 2)) - d) < 1e-9, dec3 = exact ? dec : fixed(d, 3);
        lines = ['Decimal:  ' + a + ' ÷ ' + b + ' + 1 = ' + dec3]
          .concat(sumLines('Implied:', b + ' ÷ (' + a + ' + ' + b + ')', imp))
          .concat(sumLines('Profit:', s + ' × ' + a + ' ÷ ' + b, prof))
          .concat(sumLines('Returns:', s + ' + ' + prof, ret));
        var named = /^\s*ev/i.test(priceIn.value) ? 'Evens (' + a + '/' + b + ')' : a + '/' + b;
        text = named + ' is ' + dec3 + ' in decimal odds' + (exact ? '' : ' (bookmakers show ' + dec + ')') +
          '. It breaks even if the bet wins ' + imp + ' of the time. A winning ' + s + ' bet makes ' + prof + ' profit, ' + ret + ' back in all.';
      } else {
        var f = B.simplestFraction(d), frac = f.num + '/' + f.den, less = fixed(d - 1, 2);
        lines = ['Fraction:  ' + dec + ' − 1 = ' + less]
          .concat(sumLines('Implied:', '1 ÷ ' + dec, imp))
          .concat(sumLines('Profit:', s + ' × ' + less, prof))
          .concat(sumLines('Returns:', s + ' × ' + dec, ret));
        text = dec + ' is ' + (f.exact ? frac + ' as a fractional price' :
          'nearest ' + frac + ' as a fractional price: ' + frac + ' is ' + fixed(f.decimal, 3) + ', which shows as ' + dec + ' to two places') +
          '. It breaks even if the bet wins ' + imp + ' of the time. A winning ' + s + ' bet makes ' + prof + ' profit, ' + ret + ' back in all.';
      }
      show(out, [mathsBox(lines), plain(text)]);
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
    run();
  }

  T.register('odds', oddsTool);
})();
