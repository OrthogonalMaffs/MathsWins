#!/usr/bin/env node
/*
 * The personal-tax tools work out income tax, National Insurance, the personal
 * allowance taper, student loan repayments and the Child Benefit charge only
 * through the shared sums in /assets/tax-rates.js (Q45).
 *
 * 1. No tool page under tools/ defines a function named like one of those sums.
 * 2. Each of the seven tools, run in the stand-in page (scripts/page-harness.js),
 *    shows figures worked out by hand below, at £55,000 and £110,000 in England.
 *
 * The figures, 2026/27 (UK tax maths, Modules 1, 2 and 4):
 *   £55,000:  allowance 12,570; tax 37,700 × 20% + 4,730 × 40% = 9,432.00
 *             employee NI 37,700 × 8% + 4,730 × 2% = 3,110.60
 *             Class 4 NI 37,700 × 6% + 4,730 × 2% = 2,356.60
 *             Plan 2 (55,000 − 29,385) × 9% = 2,305.35
 *   £110,000: allowance 12,570 − 10,000 / 2 = 7,570; taxable 102,430
 *             tax 37,700 × 20% + 64,730 × 40% = 33,432.00
 *             employee NI 3,016 + 59,730 × 2% = 4,210.60
 *             Class 4 NI 2,262 + 59,730 × 2% = 3,456.60
 *             Plan 2 (110,000 − 29,385) × 9% = 7,255.35
 *             the next pound: 40% tax + 20% lost allowance = 60%, NI 2%
 *   Child Benefit, two children, £2,337.40 a year: at £70,000 half is taken
 *             back, £1,168.70; at £110,000 all of it.
 *   A sacrifice from £100,000 to £60,000 saves income tax of
 *             27,432.00 − 11,432.00 = 16,000.00.
 */
'use strict';
var fs = require('fs');
var path = require('path');
var harness = require('./page-harness.js');

var ROOT = path.join(__dirname, '..');
var failures = 0;
function check(ok, msg) {
  if (!ok) { failures++; console.log('FAIL ' + msg); }
}

// 1. No tool defines its own tax sum.
var FORBIDDEN = /\bfunction\s+(calculateTax|calcTax|calculateNI|calcNI|calculateIncomeTax|calcIncomeTax\w*|calculateStudentLoan|calcLoan|calcStudentLoan|getMarginalRate\w*|calcClawbackPct|getTaxRate|englandTax|scotlandTax)\s*\(|\b(calculateTax|calcTax|calculateNI|calcNI|calculateIncomeTax|calcIncomeTax\w*|calculateStudentLoan|calcLoan|calcStudentLoan|getMarginalRate\w*|calcClawbackPct|getTaxRate|englandTax|scotlandTax)\s*=\s*(function\b|\([^)]*\)\s*=>|\w+\s*=>)/;
// Tools not yet moved onto the shared sums, each with the contract that moves
// it. The list may only shrink: a listed tool that no longer has its own sum fails.
var NOT_YET_MOVED = { 'dividend-vs-salary': 'moved in Q46', 'ir35-calculator': 'moved in Q46' };
var toolsDir = path.join(ROOT, 'tools');
fs.readdirSync(toolsDir).forEach(function (slug) {
  var file = path.join(toolsDir, slug, 'index.html');
  if (!fs.existsSync(file)) return;
  var m = fs.readFileSync(file, 'utf8').match(FORBIDDEN);
  if (slug in NOT_YET_MOVED) check(!!m, 'tools/' + slug + ' has no tax sum of its own now: take it off NOT_YET_MOVED');
  else check(!m, 'tools/' + slug + ' defines its own tax sum: ' + (m && (m[1] || m[2])));
});

// 2. Each tool shows the figures worked by hand.
function run(slug, values, selectors, code) {
  var page = harness.load('tools/' + slug + '/index.html');
  page.set(values, selectors || {});
  page.run(code);
  return page.all();
}
function shows(slug, label, shown, id, figures) {
  var text = shown[id] || '';
  figures.forEach(function (f) {
    check(text.indexOf(f) !== -1, slug + ' ' + label + ': #' + id + ' should show ' + f + ' (shows: ' + text.slice(0, 300) + ')');
  });
}

var CASES = [
  { income: 55000, tax: '£9,432.00', ni: '£3,110.60', c4: '£2,356.60', plan2: '£2,305.35', plan2Whole: '£2,305',
    rates: { tax: '40%', ni: '2%' }, combined: '42%' },
  { income: 110000, tax: '£33,432.00', ni: '£4,210.60', c4: '£3,456.60', plan2: '£7,255.35', plan2Whole: '£7,255',
    rates: { tax: '60%', ni: '2%' }, combined: '62%' }
];

CASES.forEach(function (c) {
  var at = '£' + c.income.toLocaleString('en-GB');

  shows('take-home-pay', at, run('take-home-pay',
    { grossSalary: String(c.income), taxCode: '1257L', studentLoan: 'plan2', pensionPct: '0', isScotland: false, extraPensionSlider: '0' },
    { 'input[name="pensionType"]:checked': 'sacrifice' }, 'setPeriod("annual"); calculate()'),
  'breakdownTable', ['-' + c.tax, '-' + c.ni, '-' + c.plan2]);

  shows('salary-sacrifice', at, run('salary-sacrifice',
    { salary: String(c.income), sacrifice: '300', region: 'england', loan: 'plan2' }, {}, 'calculate()'),
  'results', ['Income tax -' + c.tax, 'Employee NI -' + c.ni, 'Student loan -' + c.plan2, 'Your marginal combined rate: ' + c.combined]);

  shows('student-loan', at, run('student-loan',
    { sl_salary: String(c.income), sl_balance: '45000', sl_payrise: '3', sl_interest: '6' }, {}, 'currentPlan = "plan2"; calculate()'),
  'sl_results', [c.plan2Whole + ' Annual repayment']);

  shows('side-hustle-tax', at, run('side-hustle-tax',
    { employment: '0', sideIncome: String(c.income), expenses: '0', studentLoan: 'plan2', tradingAllowance: false }, {}, 'calculate()'),
  'results', ['Income tax on side income ' + c.tax, c.c4, 'Plan 2 (9%) ' + c.plan2]);

  shows('self-employment-tax', at, run('self-employment-tax',
    { turnover: String(c.income), otherIncome: '0', studentLoan: 'plan2', isScotland: false, useSimplified: false, useHomeOffice: false, milesDriven: '0' }, {}, 'calculate()'),
  'breakdownPanel', ['Income tax ' + c.tax, 'Class 4 NI ' + c.c4, 'Student loan (Plan 2) ' + c.plan2]);

  shows('invoice-tax-reserve', at, run('invoice-tax-reserve',
    { invoiceAmount: '1000', annualIncome: String(c.income), employmentIncome: '0', expenseRate: '0' }, {}, 'calculate()'),
  'breakdown', ['Income tax ' + c.rates.tax, 'Class 4 NI ' + c.rates.ni, 'Total marginal rate ' + c.combined]);
});

// Child Benefit: no charge at £55,000, half at £70,000, all of it at £110,000.
var cb = function (income) {
  return run('child-benefit', { numChildren: '2', income: String(income), pensionCheck: false, pensionAmount: '' }, {}, 'calculate()');
};
shows('child-benefit', '£55,000', cb(55000), 'results', ['£2,337.40/year No clawback']);
shows('child-benefit', '£70,000', cb(70000), 'results', ['Clawback 50% of benefit = £1,168.70']);
shows('child-benefit', '£110,000', cb(110000), 'results', ['100% clawed back', 'The entire £2,337.40']);
// The tax saving on a sacrifice is income tax before less income tax after,
// not the sacrifice times one rate: at £100,000, a sacrifice down to £60,000
// saves 27,432.00 − 11,432.00 = 16,000.00 (one rate would give 24,000.00).
shows('child-benefit', '£100,000 to £60,000', cb(100000), 'results', ['Tax saving £16,000.00/year']);
shows('child-benefit', '£100,000 sacrificing £40,000', run('child-benefit',
  { numChildren: '2', income: '100000', pensionCheck: true, pensionAmount: String(40000 / 12) }, {}, 'calculate()'),
'results', ['Tax saving on sacrifice +£16,000.00/year']);

if (failures) { console.log(failures + ' failure(s)'); process.exit(1); }
console.log('test-tax-tools: the seven personal-tax tools use the shared sums and show the hand-worked figures');
