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
var FORBIDDEN = /\bfunction\s+(calculateTax|calcTax|calculateNI|calcNI|calculateIncomeTax\w*|calcIncomeTax\w*|calculateStudentLoan|calcLoan|calcStudentLoan|getMarginalRate\w*|calcClawbackPct|getTaxRate|englandTax|scotlandTax|getPersonalAllowance|calculateEmployeeNI|calculateEmployerNI|calculateCorpTax|calculateDividendTax|calcEmployeeNI|calcEmployerNI|calcCorpTax\w*|calcDividendTax|calcBands|totalTax|calcStampDuty)\s*\(|\b(calculateTax|calcTax|calculateNI|calcNI|calculateIncomeTax\w*|calcIncomeTax\w*|calculateStudentLoan|calcLoan|calcStudentLoan|getMarginalRate\w*|calcClawbackPct|getTaxRate|englandTax|scotlandTax|getPersonalAllowance|calculateEmployeeNI|calculateEmployerNI|calculateCorpTax|calculateDividendTax|calcEmployeeNI|calcEmployerNI|calcCorpTax\w*|calcDividendTax|calcBands|totalTax|calcStampDuty)\s*=\s*(function\b|\([^)]*\)\s*=>|\w+\s*=>)/;
// Tools not yet moved onto the shared sums, each with the contract that moves
// it. The list may only shrink: a listed tool that no longer has its own sum fails.
var NOT_YET_MOVED = {};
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
    rates: { tax: '40%', ni: '2%' }, combined: '42%', last100: '£51.00' },
  { income: 110000, tax: '£33,432.00', ni: '£4,210.60', c4: '£3,456.60', plan2: '£7,255.35', plan2Whole: '£7,255',
    rates: { tax: '60%', ni: '2%' }, combined: '62%', last100: '£71.00' }
];

CASES.forEach(function (c) {
  var at = '£' + c.income.toLocaleString('en-GB');

  shows('take-home-pay', at, run('take-home-pay',
    { grossSalary: String(c.income), taxCode: '1257L', studentLoan: 'plan2', pensionPct: '0', isScotland: false, extraPensionSlider: '0' },
    { 'input[name="pensionType"]:checked': 'sacrifice' }, 'setPeriod("annual"); calculate()'),
  'breakdownTable', ['-' + c.tax, '-' + c.ni, '-' + c.plan2]);

  shows('salary-sacrifice', at, run('salary-sacrifice',
    { salary: String(c.income), sacrifice: '300', region: 'england', loan: 'plan2' }, {}, 'calculate()'),
  'results', ['Income tax -' + c.tax, 'Employee NI -' + c.ni, 'Student loan -' + c.plan2, 'Tax, NI and student loan on the last £100 of your salary: ' + c.last100]);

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

// A sum that moves income is priced by the tax at both incomes (MW_TAX.taxChange),
// never as the amount times the rate of the next pound (Q51).
// Salary sacrifice, England, no student loan: £100 sacrificed from £12,570 saves
// nothing (the pound below the allowance pays no tax or NI), so £1 costs £1.00;
// from £100,000 it saves 40% tax + 2% NI = £42 (the taper starts above
// £100,000), so £1 costs £0.58 and £100 costs £58.00.
[[12570, '£1.00', '£100.00'], [100000, '£0.58', '£58.00']].forEach(function (c) {
  shows('salary-sacrifice', '£' + c[0].toLocaleString('en-GB'), run('salary-sacrifice',
    { salary: String(c[0]), sacrifice: '100', region: 'england', loan: 'none' }, {}, 'calculate()'),
  'results', ['Every £1 sacrificed costs you only ' + c[1] + ' in take-home', 'every £100 into your pension costs you only ' + c[2] + ' in lost take-home']);
});
// The taper message only above £100,000: at exactly £100,000 the next pound keeps its allowance.
check((run('salary-sacrifice', { salary: '100000', sacrifice: '100', region: 'england', loan: 'none' }, {}, 'calculate()').results || '').indexOf('taper zone') === -1, 'salary-sacrifice at £100,000 shows no taper message');
check((run('salary-sacrifice', { salary: '110000', sacrifice: '100', region: 'england', loan: 'none' }, {}, 'calculate()').results || '').indexOf('every £1 sacrificed costs you £0.38') !== -1, 'salary-sacrifice at £110,000: the taper message gives the worked £0.38');
// Invoice tax reserve, a £10,000 invoice on a £45,000 year, crossing £50,270:
//   tax     (50,270 − 45,000) × 20% + (55,000 − 50,270) × 40% = 1,054 + 1,892 = 2,946.00
//   Class 4 (50,270 − 45,000) × 6%  + (55,000 − 50,270) × 2%  = 316.20 + 94.60 = 410.80
//   total 3,356.80; with the page's 20% buffer, rounded up, 4,029.
// One marginal rate (20% + 6%) would have reserved 2,600.
shows('invoice-tax-reserve', '£10,000 on £45,000', run('invoice-tax-reserve',
  { invoiceAmount: '10000', annualIncome: '45000', employmentIncome: '0', expenseRate: '0' }, {}, 'calculate()'),
'breakdown', ['Tax reserve £2,946', 'NI reserve £411', 'Total to set aside £3,357', 'Conservative buffer (+20%) £4,029']);

// No tool multiplies an amount by marginalRate(): it is the rate of the next
// pound only. Pages that call it, and why that is right there:
var MARGINAL_RATE_SHOWN = {
  'take-home-pay': 'shows the next £1 line: what the next pound of pay keeps',
  'side-hustle-tax': 'shows the income tax rate of the next pound as a label',
  'childcare-costs': 'reads which band the next pound is in to pick a parent\'s childcare voucher limit (basic, higher, additional); multiplies nothing by it (Q54)'
};
fs.readdirSync(toolsDir).forEach(function (slug) {
  var file = path.join(toolsDir, slug, 'index.html');
  if (!fs.existsSync(file)) return;
  var uses = /marginalRate\s*\(/.test(fs.readFileSync(file, 'utf8'));
  if (slug in MARGINAL_RATE_SHOWN) check(uses, 'tools/' + slug + ' no longer calls marginalRate(): take it off MARGINAL_RATE_SHOWN');
  else check(!uses, 'tools/' + slug + ' calls marginalRate(): price a change in income with MW_TAX.taxChange, or list the page with its reason');
});

// No tool prices a change in income at one rate it picked itself (Q54): no page
// multiplies by the Class 4 rates (MW_TAX.class4.main or .upper), and none reads a
// radio button or select that offers income tax rates (one valued at the basic
// and the higher rate, as 20 or 0.2 and 40 or 0.4). Such a change is priced by
// MW_TAX.taxChange. Pages that may, and why, are listed here; none today.
var ONE_RATE_ALLOWED = {};
(function () {
  var I = T0().incomeTax;
  function asValues(r) { return [String(r), String(Math.round(r * 100))]; }
  fs.readdirSync(toolsDir).forEach(function (slug) {
    var file = path.join(toolsDir, slug, 'index.html');
    if (!fs.existsSync(file)) return;
    var html = fs.readFileSync(file, 'utf8');
    var js = harness.scriptsOf(html).filter(function (x) { return x.code; }).map(function (x) { return x.code; }).join('\n')
      .replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
    var found = [];
    if (/class4\.(main|upper)\b/.test(js)) found.push('uses MW_TAX.class4.main or .upper');
    // Radio groups and selects whose values include the basic and the higher rate.
    var groups = {};
    var m, re = /<input[^>]*type="radio"[^>]*name="([^"]+)"[^>]*value="([^"]*)"|<input[^>]*name="([^"]+)"[^>]*type="radio"[^>]*value="([^"]*)"/g;
    while ((m = re.exec(html))) { var n = m[1] || m[3]; (groups[n] = groups[n] || []).push(m[2] || m[4]); }
    var sel = /<select[^>]*id="([^"]+)"[^>]*>([\s\S]*?)<\/select>/g;
    while ((m = sel.exec(html))) {
      var vals = [], o, ore = /<option[^>]*value="([^"]*)"/g;
      while ((o = ore.exec(m[2]))) vals.push(o[1]);
      groups[m[1]] = (groups[m[1]] || []).concat(vals);
    }
    Object.keys(groups).forEach(function (name) {
      var v = groups[name];
      var rates = asValues(I.basic).some(function (x) { return v.indexOf(x) !== -1; }) && asValues(I.higher).some(function (x) { return v.indexOf(x) !== -1; });
      if (!rates) return;
      var esc = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (new RegExp('name=[\'"]?' + esc + '[\'"]?|getElementById\\([\'"]' + esc + '[\'"]\\)').test(js)) found.push('reads the tax-rate control "' + name + '"');
    });
    if (slug in ONE_RATE_ALLOWED) check(found.length, 'tools/' + slug + ' no longer prices at one rate: take it off ONE_RATE_ALLOWED');
    else found.forEach(function (f) { check(false, 'tools/' + slug + ' ' + f + ': price a change in income with MW_TAX.taxChange, or list the page with its reason'); });
  });
})();
function T0() { if (!global.window || !global.window.MW_TAX) { global.window = global.window || {}; require(path.join(ROOT, 'assets', 'tax-rates.js')); } return global.window.MW_TAX; }

// The company and property tax tools (Q46). Corporation tax, worked by hand
// from the table's rates: at the lower limit, £50,000 × 19% = £9,500.00; at
// £105,000, the main rate less marginal relief:
// 105,000 × 25% − (250,000 − 105,000) × 3/200 = 26,250 − 2,175 = £24,075.00.
global.window = global.window || {};
require(path.join(ROOT, 'assets', 'tax-rates.js'));
var T = global.window.MW_TAX, ct = T.corporationTax;
function near(a, b, msg) { check(Math.abs(a - b) < 0.005, msg + ': ' + a + ' against ' + b); }
near(ct.smallRate, 0.19, 'the small profits rate the hand-worked figures use');
near(ct.mainRate, 0.25, 'the main rate the hand-worked figures use');
near(ct.fraction, 3 / 200, 'the marginal relief fraction the hand-worked figures use');
near(T.corporationTaxOn(50000), 9500.00, 'corporation tax on £50,000');
near(T.corporationTaxOn(105000), 24075.00, 'corporation tax on £105,000, with marginal relief');
// Stamp duty for a £300,000 home mover in England, by the table's bands:
// 125,000 × 0% + 125,000 × 2% + 50,000 × 5% = 0 + 2,500 + 2,500 = £5,000.
near(T.propertyTaxOn('england', 300000, {}), 5000, 'stamp duty on £300,000, moving home in England');
var sd = T.propertyTaxBands('england', 300000, {});
check(sd.rows.length === 3 && sd.rows[1].tax === 2500 && sd.rows[2].taxable === 50000, 'stamp duty bands on £300,000: 3 rows, £2,500 in the 2% band, £50,000 in the 5% band');

shows('dividend-vs-salary', '£50,000 profit', run('dividend-vs-salary',
  { companyProfit: '50000', otherIncome: '0', studentLoan: 'none', isScotland: false }, {}, 'optimise()'),
'results', ['All dividends Salary £0 Employer NI £0 Corp tax £9,500']);
// IR35 (Q53), £500 a day for 220 days, £5,000 expenses, England, 5% margin.
// Outside: the salary and its employer NI come off before corporation tax:
// 110,000 − 5,000 − 12,570 − (12,570 − 5,000) × 15% = 105,000 − 12,570 − 1,135.50
// = £91,294.50; corporation tax 91,294.50 × 25% − (250,000 − 91,294.50) × 3/200
// = 22,823.625 − 2,380.5825 = £20,443.04.
// Inside: the pot 110,000 × 95% = £104,500 pays the salary S and NI on S:
// S = (104,500 + 15% × 5,000) ÷ 1.15 = £91,521.74, NI 104,500 − S = £12,978.26.
near(T.employerNICost(T.incomeTax.personalAllowance), 1135.50, 'employer NI on a salary at the personal allowance');
near(T.corporationTaxOn(91294.50), 20443.04, 'corporation tax on £91,294.50, with marginal relief');
var IR35_IN = { dayRate: '500', workDays: '220', expenses: '5000', studentLoan: 'none', scotland: false, umbrellaMargin: '5' };
shows('ir35-calculator', '£500 a day for 220 days', run('ir35-calculator', IR35_IN, {}, 'compare()'),
'results', ['Corporation tax -£20,443.04', 'Employer NI on the salary -£12,978.26', 'Taxable salary £91,521.74']);
// The equivalent day rate: the inside take-home at that rate reaches the outside
// take-home, and a pound a day less falls short of it.
(function () {
  var page = harness.load('tools/ir35-calculator/index.html');
  page.set(IR35_IN, {});
  page.run('compare()');
  var m = /day rate of £([\d,]+)/.exec(page.all().results || '');
  check(!!m, 'ir35-calculator shows an equivalent day rate');
  if (!m) return;
  var rate = Number(m[1].replace(/,/g, ''));
  var outside = page.run('calcOutsideIR35(110000, 5000, "none", false).takeHome');
  var at = page.run('calcInsideIR35(' + rate + ' * 220, 5, "none", false).takeHome');
  var below = page.run('calcInsideIR35(' + (rate - 1) + ' * 220, 5, "none", false).takeHome');
  check(at >= outside, 'ir35-calculator: inside at £' + rate + ' a day (' + at + ') reaches the outside take-home (' + outside + ')');
  check(below < outside, 'ir35-calculator: inside at £' + (rate - 1) + ' a day (' + below + ') falls short of the outside take-home (' + outside + ')');
})();
shows('stamp-duty', '£300,000 moving home in England', run('stamp-duty', { price: '300000' },
  { 'input[name="buyer"]:checked': 'standard', 'input[name="location"]:checked': 'england', 'input[name="date"]:checked': 'after' }, 'calculate()'),
'results', ['Stamp Duty Land Tax (SDLT) £5,000', '£250,000 2% £125,000 £2,500', '5% £50,000 £2,500 Total: £5,000']);
shows('rent-vs-buy', '£300,000', run('rent-vs-buy',
  { monthlyRent: '1200', rentIncrease: '3', propertyPrice: '300000', deposit: '30000', mortgageRate: '5', mortgageTerm: '25', maintenancePct: '1', houseGrowth: '3', investReturn: '7' }, {}, 'calculate()'),
'results', ['Stamp duty £5,000']);

if (failures) { console.log(failures + ' failure(s)'); process.exit(1); }
console.log('test-tax-tools: no tool has a tax sum of its own; the eleven tax tools show the hand-worked figures');
