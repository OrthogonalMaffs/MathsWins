/* MathsWins car finance tool: the HP and PCP calculator, at the end of Car
 * finance maths Module 3 (Everyday Maths) and on tools/car-finance-calculator/.
 *
 * It registers itself with the course-neutral runner, /assets/lesson-tools.js
 * (window.mwLessonTools), which draws it in its <section class="tool"> and
 * gives it the shared building blocks. Every sum is the money engine's
 * (/assets/money-engine.js, window.mwMoney: monthlyRate, payment,
 * paymentWithBalloon), checked by scripts/test-money-engine.js; every figure
 * is rounded by the one rule in /assets/tool-numbers.js (window.mwNumbers).
 * This file only reads the inputs and shows the working, and
 * scripts/test-car-tools.js checks that every line of it gives the result it
 * shows. Everything typed is shown with textContent, never as HTML. Nothing is
 * stored or sent.
 *
 * As in the modules, the final payment (if any) falls one month after the last
 * monthly payment (Jon, 21 Dec 2026), and the APR is taken as the rate charged.
 */
(function () {
  'use strict';
  var M = window.mwMoney, N = window.mwNumbers, T = window.mwLessonTools;
  if (!M || !N || !T) return;
  var parts = T.parts;
  var el = parts.el, field = parts.field, button = parts.button, mathsBox = parts.mathsBox,
    plain = parts.plain, problem = parts.problem, show = parts.show, fixed = parts.fixed,
    pounds = parts.pounds, amount = parts.amount, sumLines = parts.sumLines;

  // The figure as shown, read back as a number.
  function shown(text) { return Number(String(text).replace(/[£,%]/g, '')); }
  // Working from shown figures gives the result shown at `places`, and not on a half.
  function same(a, b, places) {
    var x = Math.abs(a) * Math.pow(10, places);
    return Math.abs(x - Math.floor(x) - 0.5) > 1e-6 && N.decimals(a, places) === N.decimals(b, places);
  }
  function lineOr(ok, label, working, result) { return ok ? sumLines(label, working, result) : [label + ' ' + result]; }
  // Whole pounds when the figure is whole, pence otherwise.
  function money(n) { return Math.abs(n - Math.round(n)) < 1e-9 ? pounds(n).replace(/\.00$/, '') : pounds(n); }
  // An APR typed as "9.9" or "9.9%": from 0 to 100, at most two places.
  function aprPercent(text) {
    var t = String(text).trim().replace(/%$/, '').trim();
    return /^\d{1,3}(\.\d{1,2})?$/.test(t) && Number(t) <= 100 ? Number(t) : NaN;
  }
  function wholeMonths(text) { var t = String(text).trim(); return /^\d{1,3}$/.test(t) && Number(t) >= 1 && Number(t) <= 120 ? Number(t) : NaN; }

  function carTool(ui) {
    var f = el('form', 'tool-form');
    f.appendChild(el('p', 'tool-help', 'Assumes the APR is the rate charged, each payment is made on time, and the final payment (0 for hire purchase) falls one month after the last monthly payment. Fees other than the option fee typed here are not included.'));
    var priceIn = field(f, 'Price of the car (£)', '18000');
    var depositIn = field(f, 'Deposit (£)', '2000');
    var monthsIn = field(f, 'Monthly payments', '48');
    var aprIn = field(f, 'APR (%), an effective yearly rate', '9.9');
    var balloonIn = field(f, 'Final payment (£), 0 for HP', '7500');
    var feeIn = field(f, 'Option-to-purchase fee (£)', '10');
    button(f, 'Work it out');
    var out = el('div', 'tool-out');
    ui.appendChild(f); ui.appendChild(out);
    function run() {
      var price = amount(priceIn.value, 1e7), deposit = amount(depositIn.value, 1e7), months = wholeMonths(monthsIn.value);
      var aprPc = aprPercent(aprIn.value), balloon = amount(balloonIn.value, 1e7), fee = amount(feeIn.value, 1e5);
      if (!(price > 0)) return show(out, [problem('The price must be an amount above 0 and up to 10,000,000, with at most two decimal places, such as 18000.')]);
      if (!(deposit >= 0) || deposit >= price) return show(out, [problem('The deposit must be an amount from 0 up to less than the price, such as 2000.')]);
      if (!(months > 0)) return show(out, [problem('Monthly payments must be a whole number from 1 to 120, such as 48.')]);
      if (!(aprPc >= 0)) return show(out, [problem('The APR must be a percentage from 0 to 100 with at most two decimal places, such as 9.9.')]);
      var loan = Number(N.decimals(price - deposit, 2));
      if (!(balloon >= 0) || balloon >= loan) return show(out, [problem('The final payment must be an amount from 0 up to less than the amount borrowed, ' + money(loan) + ', such as 7500.')]);
      if (!(fee >= 0)) return show(out, [problem('The option fee must be an amount from 0 to 100,000, such as 10.')]);

      var apr = aprPc / 100, rate = M.monthlyRate(apr, 'effective');
      var pay = balloon > 0 ? M.paymentWithBalloon(loan, rate, months, balloon, 1) : M.payment(loan, rate, months);
      var repaid = pay * months, total = deposit + repaid + balloon + fee, interest = repaid + balloon - loan;
      var half = total / 2, aprText = fixed(aprPc, (String(aprPc).split('.')[1] || '').length) + '%';
      var payText = pounds(pay), repaidText = pounds(repaid), totalText = pounds(total), halfText = pounds(half);

      var lines = sumLines('Borrowed:', money(price) + ' − ' + money(deposit), money(loan));
      lines.push('Monthly rate:', '  (1 + ' + aprText + ') to the power', '  one twelfth, less one', 'Monthly: ' + N.percent(rate, 3));
      if (balloon > 0) {
        lines.push('Final payment, worth today:', '  ' + money(balloon) + ' ÷ (1 + ' + aprText + ')', '  to the power (months + 1) ÷ 12');
        var pv = balloon / Math.exp((months + 1) / 12 * Math.log1p(apr)), pvText = pounds(pv), rest = loan - pv;
        lines.push('Worth today: ' + pvText);
        lines = lines.concat(lineOr(same(loan - shown(pvText), rest, 2), 'Rest:', money(loan) + ' − ' + pvText, pounds(rest)));
        lines.push('Payment: the payment that', '  clears ' + pounds(rest) + ' in ' + months + ' months', '  = ' + payText);
      } else {
        lines.push('Payment: the payment that', '  clears ' + money(loan) + ' in ' + months + ' months', '  = ' + payText);
      }
      lines = lines.concat(sumLines('Payments:', payText + ' × ' + months, repaidText));
      var totalWorking = money(deposit) + ' + ' + repaidText + (balloon > 0 ? ' + ' + money(balloon) : '') + ' + ' + money(fee);
      lines = lines.concat(lineOr(same(deposit + shown(repaidText) + balloon + fee, total, 2), 'Total payable:', totalWorking, totalText));
      var interestText = pounds(interest);
      lines = lines.concat(lineOr(same(shown(repaidText) + balloon - loan, interest, 2), 'Interest:', repaidText + (balloon > 0 ? ' + ' + money(balloon) : '') + ' − ' + money(loan), interestText));
      lines = lines.concat(lineOr(same(shown(totalText) / 2, half, 2), 'Half:', totalText + ' × 50%', halfText));

      var words = 'The ' + months + ' payments are ' + payText + ' a month. With the deposit' + (balloon > 0 ? ', the final payment' : '') + ' and the fee, the total amount payable is ' + totalText + ', of which ' + interestText + ' is interest.';
      if (deposit >= half) {
        lines.push('Half reached with the deposit');
        words += ' The deposit alone is half the total amount payable, so the agreement could be ended at any time by handing the car back.';
      } else {
        var ratio = (half - deposit) / pay, k = Math.ceil(ratio - 1e-12);
        var ratioText = N.decimals(ratio, 2);
        if (same((shown(halfText) - deposit) / shown(payText), ratio, 2)) lines.push('Payments to half:', '  (' + halfText + ' − ' + money(deposit) + ') ÷ ' + payText, '  = ' + ratioText);
        else lines.push('Payments to half: ' + ratioText);
        if (k <= months) {
          lines.push('Half reached with payment ' + k);
          words += ' Half of it, ' + halfText + ', is reached with payment ' + k + ' of ' + months + ': from then on, ending the agreement by handing the car back costs nothing more, if every payment has been made.';
        } else {
          lines.push('Half not reached before the final payment');
          words += ' The monthly payments never reach half of it, ' + halfText + ', because the final payment is so large: ending early always costs the difference.';
        }
      }
      show(out, [mathsBox(lines), plain(words)]);
    }
    f.addEventListener('submit', function (e) { e.preventDefault(); run(); });
    run();
  }

  T.register('carfinance', carTool);
})();
