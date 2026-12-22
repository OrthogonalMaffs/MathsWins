#!/usr/bin/env node
/* Runs the car finance tool (/assets/car-tools.js) in Node on many inputs and
 * checks that each line of working it shows gives the result it shows, with
 * the same check the lesson pages use (scripts/working-check.js). Valid inputs
 * must give working, and invalid ones an error. Its payments, totals and half
 * point are the money engine's; Car finance Modules 1 and 3's examples come
 * out of it as the modules show them; and the free page,
 * tools/car-finance-calculator/, mounts it as the one shared check
 * (scripts/free-tool-page.js) requires, with worked figures that are the
 * engine's, no script of its own and no lender's name.
 *
 * The tool runs unchanged, with tool-numbers.js, lesson-tools.js and
 * money-engine.js, in the shared stand-in for the page (scripts/tool-harness.js).
 *
 *   node scripts/test-car-tools.js
 */
'use strict';
var fs = require('fs');
var path = require('path');
var workingProblems = require('./working-check.js').workingProblems;
var M = require('../assets/money-engine.js');
var N = require('../assets/tool-numbers.js');
var builder = require('./build-lessons.js');

var LESSON_TOOLS = builder.TOOLS;
var TOOLS = Object.keys(LESSON_TOOLS).filter(function (name) { return LESSON_TOOLS[name].scripts.indexOf('/assets/car-tools.js') !== -1; });
var harness = require('./tool-harness.js').load(['assets/tool-numbers.js', 'assets/lesson-tools.js', 'assets/money-engine.js', 'assets/car-tools.js'], TOOLS);
var use = harness.use;

var failures = [], checked = 0, runs = 0, ran = {};
function record(values, mustWork) {
  var r = use('carfinance', values);
  runs++; ran.carfinance = true;
  var where = 'carfinance ' + JSON.stringify(values);
  if (r.error && mustWork) { failures.push(where + ': refused valid input: ' + r.error); return r; }
  if (!r.error && mustWork === false) failures.push(where + ': took input it should refuse');
  var w = workingProblems(r.lines);
  checked += w.checked;
  w.problems.forEach(function (p) { failures.push(where + ': ' + p); });
  return r;
}
function has(r, texts, where) {
  var all = r.lines.join('\n') + '\n' + r.text;
  texts.forEach(function (t) { if (all.indexOf(t) === -1) failures.push((where || 'carfinance') + ': expected "' + t + '" in its output'); });
}
function money(x) { return '£' + N.decimals(x, 2).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

// What the engine gives for a set of inputs.
function engine(price, deposit, months, aprPc, balloon, fee) {
  var loan = price - deposit, rate = M.monthlyRate(aprPc / 100, 'effective');
  var pay = balloon > 0 ? M.paymentWithBalloon(loan, rate, months, balloon, 1) : M.payment(loan, rate, months);
  var total = deposit + pay * months + balloon + fee;
  var k = deposit >= total / 2 ? 0 : Math.ceil((total / 2 - deposit) / pay - 1e-12);
  return { pay: pay, total: total, interest: pay * months + balloon - loan, k: k };
}

// --- Many inputs ----------------------------------------------------------------
[[18000, 2000], [9999.99, 0], [25000, 5000], [40000, 12345.67], [6000, 500], [120000, 20000]].forEach(function (pd) {
  [1, 12, 24, 36, 47, 48, 60, 120].forEach(function (months) {
    ['0', '0.5', '4.9', '9.9', '14.75', '29.9', '100'].forEach(function (apr) {
      var loan = pd[0] - pd[1];
      [0, Math.round(loan * 0.25), Math.round(loan * 0.47), Math.round(loan * 0.6)].forEach(function (balloon) {
        [0, 10].forEach(function (fee) {
          var r = record([String(pd[0]), String(pd[1]), String(months), apr, String(balloon), String(fee)], true);
          if (r.error) return;
          var e = engine(pd[0], pd[1], months, Number(apr), balloon, fee);
          has(r, [money(e.pay), money(e.total)], 'carfinance ' + [pd[0], pd[1], months, apr, balloon, fee].join(' '));
          if (e.k > 0 && e.k <= months) has(r, ['Half reached with payment ' + e.k]);
        });
      });
    });
  });
});

// --- The modules' examples ---------------------------------------------------------
var hp = record(['18000', '2000', '48', '9.9', '0', '10'], true);
has(hp, ['Borrowed:  £18,000 − £2,000', '  = £16,000', 'Monthly: 0.790%', '= £401.80', '£401.80 × 48', '£19,286.40', '= £21,296.40', '= £3,286.40', '= £10,648.20', 'Half reached with payment 22'], 'Module 1 (HP)');
var pcp = record(['18,000', '2,000', '48', '9.9%', '7,500', '10'], true);
has(pcp, ['Worth today: £5,100.98', '= £10,899.02', '= £273.70', '£273.70 × 48', '£13,137.60', '= £22,647.60', '= £4,637.60', '= £11,323.80', 'Half reached with payment 35'], 'Module 3 (PCP)');
var mod = {};
[1, 3, 4].forEach(function (n) {
  var lesson = require('./data/everyday/car-finance/0' + n + '.js');
  mod[n] = builder.compute(lesson).values;
});
if (money(mod[1].M) !== '£401.80' || money(mod[3].P) !== '£273.70' || money(mod[4].pcpHalf) !== '£11,323.80' || mod[4].hpK !== 22 || mod[4].pcpK !== 35) {
  failures.push('the modules\' figures have moved: Module 1 ' + mod[1].M + ', Module 3 ' + mod[3].P + ', Module 4 ' + mod[4].pcpHalf + ', ' + mod[4].hpK + ', ' + mod[4].pcpK + '; update the examples checked here and on the page');
}

// --- Refused ----------------------------------------------------------------------
[
  ['0', '0', '48', '9.9', '0', '10'], ['18000', '18000', '48', '9.9', '0', '10'], ['18000', '2000', '0', '9.9', '0', '10'],
  ['18000', '2000', '121', '9.9', '0', '10'], ['18000', '2000', '4.5', '9.9', '0', '10'], ['18000', '2000', '48', '101', '0', '10'],
  ['18000', '2000', '48', '9.999', '0', '10'], ['18000', '2000', '48', '-1', '0', '10'], ['18000', '2000', '48', '9.9', '16000', '10'],
  ['18000', '2000', '48', '9.9', 'abc', '10'], ['18000', '2000', '48', '9.9', '0', '-5'], ['', '2000', '48', '9.9', '0', '10']
].forEach(function (v) { record(v, false); });

// --- The free page ------------------------------------------------------------------
(function () {
  var page = require('./free-tool-page.js').freeToolPageProblems;
  var L = 16000, rate = M.monthlyRate(0.099, 'effective'), hpPay = M.payment(L, rate, 48), pcpPay = M.paymentWithBalloon(L, rate, 48, 7500, 1);
  var hpTotal = 2000 + hpPay * 48 + 10, pcpTotal = 2000 + pcpPay * 48 + 7500 + 10;
  var hpInt = hpPay * 48 - L, pcpInt = pcpPay * 48 + 7500 - L;
  var pv = 7500 / Math.exp(49 / 12 * Math.log(1.099));
  failures.push.apply(failures, page('car-finance-calculator', 'carfinance', [
    'Monthly rate: ' + N.percent(rate, 3),
    'Payment: ' + money(hpPay),
    'Total: £2,000 + ' + money(hpPay * 48) + ' + £10\n  = ' + money(hpTotal),
    'Interest: ' + money(hpPay * 48) + ' − £16,000\n  = ' + money(hpInt),
    'Worth today: ' + money(pv),
    'Payment: ' + money(pcpPay),
    'Interest: ' + money(pcpPay * 48) + ' + £7,500 − £16,000\n  = ' + money(pcpInt),
    'half of ' + money(hpTotal) + ', is reached with payment ' + Math.ceil((hpTotal / 2 - 2000) / hpPay),
    'half of ' + money(pcpTotal) + ', with payment ' + Math.ceil((pcpTotal / 2 - 2000) / pcpPay),
    // The FAQ
    'HP payment of ' + money(hpPay) + ' a month',
    'PCP payment of ' + money(pcpPay)
  ]));
  var html = fs.readFileSync(path.join(__dirname, '..', 'tools', 'car-finance-calculator', 'index.html'), 'utf8');
  // No lender, dealer or product is named; the page links the law on ending early and the topic.
  if (!/legislation\.gov\.uk\/ukpga\/1974\/39\/section\/99/.test(html) || !/legislation\.gov\.uk\/ukpga\/1974\/39\/section\/100/.test(html)) failures.push('car-finance-calculator: links sections 99 and 100 of the Consumer Credit Act on ending early');
  if (html.indexOf('href="/everyday/car-finance/"') === -1) failures.push('car-finance-calculator: links the Car finance maths topic');
  if (/commission claim|redress/i.test(html)) failures.push('car-finance-calculator: says nothing about commission claims');
})();

TOOLS.forEach(function (name) { if (!ran[name]) failures.push(name + ': no inputs are run for this tool in scripts/test-car-tools.js'); });
if (failures.length) {
  console.error('Car finance tool: working that does not give the result shown, or valid input refused:\n  ' + failures.slice(0, 25).join('\n  ') + (failures.length > 25 ? '\n  …and ' + (failures.length - 25) + ' more' : ''));
  process.exit(1);
}
console.log('car tools: ' + runs + ' runs of carfinance, ' + checked + ' lines of working give the result shown; the payments, totals and half points are the money engine\'s; Modules 1 and 3\'s examples come out; the free page mounts the tool with the engine\'s worked figures');
