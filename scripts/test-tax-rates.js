#!/usr/bin/env node
/* The tax figures the tools use come from /assets/tax-rates.js and nowhere else.
 *
 *   1. tax-rates.js loads, states its tax year, and every section names the
 *      GOV.UK page it was checked against and the date it was checked.
 *   2. A page that uses MW_TAX loads /assets/tax-rates.js before its first use.
 *   3. No page keeps its own copy of a figure that is in the table: a tool's
 *      script reads it from MW_TAX.
 *   4. No page shows a figure from an earlier tax year (RETIRED). When the
 *      table moves to a new tax year, the values it replaces are added here,
 *      so any copy left behind in a page's text fails.
 *   5. An element with data-tax already shows, in the page's own HTML, the
 *      figure the table will fill in, so visitors without scripts and search
 *      engines see the right one.
 */
'use strict';
var fs = require('fs');
var path = require('path');
var vm = require('vm');
var assert = require('assert');

var ROOT = path.join(__dirname, '..');
var SOURCE = fs.readFileSync(path.join(ROOT, 'assets', 'tax-rates.js'), 'utf8');

function load(src) {
  var sandbox = { window: {} };
  vm.runInNewContext(src, sandbox, { filename: 'assets/tax-rates.js' });
  return sandbox.window.MW_TAX;
}
var T = load(SOURCE);

// The pages whose text and scripts are checked: every page except the course
// pages, whose betting and trading maths uses some of the same numbers.
var DIRS = ['tools', 'everyday', 'learn'];
function pages() {
  var out = ['index.html'];
  DIRS.forEach(function (d) {
    (function walk(rel) {
      fs.readdirSync(path.join(ROOT, rel)).forEach(function (n) {
        var r = rel + '/' + n, st = fs.statSync(path.join(ROOT, r));
        if (st.isDirectory()) walk(r);
        else if (n === 'index.html') out.push(r);
      });
    })(d);
  });
  return out;
}

// Figures from earlier tax years. Each is written as it would appear on a page.
var RETIRED = [
  // Student loan thresholds, 2024/25 and 2025/26
  '24,990', '24990', '27,295', '27295', '31,395', '31395',
  '26,065', '26065', '28,470', '28470', '32,745', '32745',
  // Dividend ordinary and upper rates before April 2026; the £1,000 allowance before April 2024
  '8.75%', '33.75%', '0.0875', '0.3375', 'DIVIDEND_ALLOWANCE = 1000',
  // Employer NI before April 2025
  '13.8%', '0.138', '9,100', '9100',
  // Child Benefit 2025/26
  '26.05', '17.25', '1,354.60', '1354.60', '897.00',
  // NI lower earnings limit 2024/25 and 2025/26
  '6,396', '6,500',
  // Class 2 NI, not payable since April 2024
  '3.45/week', 'CLASS2_WEEKLY', 'CLASS2_ANNUAL',
  // Scottish income tax bands, 2023/24 to 2025/26, as income and as taxable income
  '14,876', '14876', '26,561', '26561', '15,397', '15397', '27,491', '27491',
  '2306', '13991', '2827', '11962', '17025', '30537', '62649',
  // Employee NI's main rate before April 2024 (12%; 8% since)
  '12% NI', 'extra 12%', '12% National Insurance',
  // Approved mileage rate for cars before April 2026
  '45p/mile', 'miles &times; 45p', 'u00D7 45p', 'First 10,000 at 45p',
  // Childcare figures the childcare-costs page typed before 17 Dec 2026: the earnings minimum at
  // the 2023/24 minimum wage, and Universal Credit's childcare caps before April 2025
  '8,670', '8670', '£951', '&pound;951', '£1,630', '&pound;1,630',
  // The full new State Pension, 2024/25 (£221.20 a week) and 2025/26 (£230.25), weekly and yearly
  '221.20', '11,502', '11502', '230.25', '11,973', '11973'
];

// Pages that use tax figures in the browser, and so must load the table. (The
// Everyday Maths tax lessons take theirs at build time: scripts/tax-figures.js.)
var MUST_LOAD = ['tools/child-benefit', 'tools/childcare-costs', 'tools/dividend-vs-salary', 'tools/invoice-tax-reserve', 'tools/ir35-calculator',
  'tools/mileage-expenses', 'tools/rent-vs-buy', 'tools/salary-sacrifice', 'tools/self-employment-tax', 'tools/side-hustle-tax',
  'tools/stamp-duty', 'tools/student-loan', 'tools/take-home-pay', 'tools/vat-threshold'].map(function (d) { return d + '/index.html'; });

// Current figures that a script must read from MW_TAX, never type.
function literals(t) {
  var out = [];
  Object.keys(t.studentLoan).forEach(function (k) {
    var p = t.studentLoan[k];
    if (p && p.threshold) out.push(new RegExp('threshold\\s*:\\s*' + p.threshold + '\\b'));
  });
  ['ordinary', 'upper', 'additional'].forEach(function (k) {
    out.push(new RegExp('\\*\\s*' + String(t.dividend[k]).replace('.', '\\.') + '\\b'));
  });
  out.push(new RegExp('EMPLOYER_NI_RATE\\s*=\\s*[0-9.]'));
  out.push(new RegExp('EMPLOYER_NI_THRESHOLD\\s*=\\s*[0-9]'));
  out.push(new RegExp('DIVIDEND_ALLOWANCE\\s*=\\s*[0-9]'));
  out.push(new RegExp('STATE_PENSION\\s*=\\s*[0-9]'));
  out.push(new RegExp('\\b(' + String(t.statePension.fullWeekly).replace('.', '\\.') + '|' + Math.round(t.statePensionYearly()) + '|' + String(t.statePensionYearly()).replace('.', '\\.') + ')\\b'));
  out.push(new RegExp('_WEEKLY\\s*=\\s*' + String(t.childBenefit.eldest).replace('.', '\\.')));
  // Thresholds and band limits, and mileage rates, typed into a sum
  out.push(new RegExp('\\b(' + [t.incomeTax.personalAllowance, t.incomeTax.personalAllowance + t.incomeTax.basicBand,
    t.incomeTax.additionalFrom, t.incomeTax.basicBand].join('|') + ')\\b'));
  out.push(/miles\s*\*\s*0\.\d+/);
  out.push(/\bfrom:\s*\d+,\s*to:\s*\d+,\s*rate:\s*0\.(19|21|42|48)\b/);
  return out;
}

// Childcare scheme figures typed into childcare-costs' script (Q49). Only that
// page: whole numbers such as 2000 are common elsewhere (a timer, a slider).
function childcareLiterals(t) {
  var c = t.childcare;
  return [new RegExp('\\b(' + [c.taxFree.cap, c.taxFree.disabledCap, c.taxFree.minimumEarnings,
    c.universalCredit.oneChild, c.universalCredit.twoOrMore].join('|') + ')\\b'),
    /getFreeHoursPerWeek[\s\S]{0,80}return\s+[1-9]\d*\s*;/, /TERM_WEEKS\s*=\s*\d/];
}

function scripts(html) {
  var out = [], m, re = /<script(?![^>]*(?:src=|application\/ld\+json))[^>]*>([\s\S]*?)<\/script>/gi;
  while ((m = re.exec(html))) out.push(m[1]);
  return out.join('\n');
}

function decode(s) {
  return s.replace(/<[^>]+>/g, '').replace(/&pound;/g, '£').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').trim();
}

function problems(file, html, t) {
  var out = [];
  var tag = html.indexOf('<script src="/assets/tax-rates.js"></script>');
  var use = html.search(/\bMW_TAX\b/);
  var usesTable = use !== -1 || /\sdata-tax="/.test(html);
  if (usesTable && tag === -1) out.push('uses MW_TAX or data-tax but does not load /assets/tax-rates.js');
  if (MUST_LOAD.indexOf(file) !== -1 && tag === -1) out.push('uses tax figures but does not load /assets/tax-rates.js');
  if (use !== -1 && tag !== -1 && use < tag) out.push('uses MW_TAX before loading /assets/tax-rates.js');
  RETIRED.forEach(function (v) {
    var i = html.indexOf(v);
    if (i !== -1) out.push('shows a figure from an earlier tax year: "' + v + '" (…' + html.slice(Math.max(0, i - 40), i + v.length + 20).replace(/\s+/g, ' ') + '…)');
  });
  var js = scripts(html);
  literals(t).concat(file === 'tools/childcare-costs/index.html' ? childcareLiterals(t) : []).forEach(function (re) {
    var m = js.match(re);
    if (m) out.push('types a figure that is in the tax table: ' + m[0] + ' (read it from MW_TAX)');
  });
  // A tax-year label in a page's title, social titles or main heading names the table's year.
  if (tag !== -1) {
    var heads = [], hm, hre = /<title>([^<]*)<\/title>|<meta (?:property="og:title"|name="twitter:title") content="([^"]*)"|<h1[^>]*>([\s\S]*?)<\/h1>/g;
    while ((hm = hre.exec(html))) heads.push(hm[1] || hm[2] || hm[3] || '');
    heads.forEach(function (h) {
      (h.match(/\b20\d\d\/\d\d\b/g) || []).forEach(function (y) {
        if (y !== t.year) out.push('a title or heading says ' + y + ' but the tax table is for ' + t.year);
      });
    });
  }
  var m, re = /<([a-z]+)[^>]*\sdata-tax="([^"]+)"[^>]*>([\s\S]*?)<\/\1>/g;
  while ((m = re.exec(html))) {
    var p = m[2];
    if (t.get(p) === undefined) { out.push('data-tax="' + p + '" is not in the tax table'); continue; }
    if (decode(m[3]) !== t.show(p)) out.push('data-tax="' + p + '" shows "' + decode(m[3]) + '" in the page, but the table gives "' + t.show(p) + '"');
  }
  return out;
}

// 1. The table itself.
assert.ok(T, 'tax-rates.js did not set window.MW_TAX');
assert.ok(!T.class2.payable || typeof T.class2.weekly === 'number', 'if Class 2 becomes payable, the table holds its weekly rate');
assert.ok(/^\d{4}\/\d{2}$/.test(T.year), 'the table states its tax year');
var sections = ['studentLoan', 'dividend', 'employerNI', 'employeeNI', 'class2', 'childBenefit'];
sections.forEach(function (s) { assert.ok(T[s], 'the table has ' + s); });
var checked = (SOURCE.match(/Checked \d{1,2} [A-Z][a-z]{2} \d{4}/g) || []).length;
var sourced = (SOURCE.match(/Source: gov\.uk\//g) || []).length;
assert.ok(checked >= sections.length, 'every section says when it was checked (' + checked + ' of ' + sections.length + ')');
assert.ok(sourced >= sections.length, 'every section names its GOV.UK source (' + sourced + ' of ' + sections.length + ')');
assert.strictEqual(T.show('studentLoan.plan2.threshold'), '£' + T.studentLoan.plan2.threshold.toLocaleString('en-GB'), 'a threshold shows as money');
assert.strictEqual(T.show('dividend.ordinary'), (T.dividend.ordinary * 100).toFixed(2).replace(/\.?0+$/, '') + '%', 'a rate shows as a percentage');
assert.strictEqual(T.show('childBenefit.other'), '£' + T.childBenefit.other.toFixed(2), 'pence keep two places');

// The shared dividend calculation, against sums worked by hand at this year's figures.
function near(a, b, what, tol) { assert.ok(Math.abs(a - b) < (tol || 0.005), what + ': got ' + a + ', want ' + b); }
var D = T.dividend, B = T.incomeTax;
near(T.dividendTax(20000, 0, 0), (20000 - D.allowance) * D.ordinary, 'dividends inside the basic band');
near(T.dividendTax(50000, 0, 0), (B.basicBand - D.allowance) * D.ordinary + (50000 - B.basicBand) * D.upper,
  'the dividend allowance uses up basic band, so the band ends at its usual place');
near(T.dividendTax(20000, 0, B.personalAllowance), (20000 - B.personalAllowance - D.allowance) * D.ordinary, 'unused personal allowance covers dividends first');
near(T.dividendTax(10000, 35000, 0), (B.basicBand - 35000 - D.allowance) * D.ordinary + (10000 - D.allowance - (B.basicBand - 35000 - D.allowance)) * D.upper,
  'dividends on top of other income start where it ends');
near(T.dividendTax(10000, B.additionalFrom + 5000, 0), (10000 - D.allowance) * D.additional, 'above the additional-rate threshold');
near(T.dividendTax(300, 0, 0), 0, 'dividends within the allowance pay nothing');

// The shared sums, against official worked examples and hand-worked figures.
near(T.propertyTaxOn('scotland', 197000, { additional: true }), 16800, 'Revenue Scotland LBTT example with ADS (LBTT4010)');
near(T.propertyTaxOn('scotland', 1200000, {}), 102350, 'Revenue Scotland LBTT example, main residence (LBTT4010)');
near(T.corporationTaxOn(75000), 75000 * T.corporationTax.mainRate - (T.corporationTax.upperLimit - 75000) * T.corporationTax.fraction, 'corporation tax with marginal relief');
near(T.corporationTaxOn(T.corporationTax.lowerLimit), T.corporationTax.lowerLimit * T.corporationTax.smallRate, 'marginal relief meets the small profits rate at the lower limit');
near(T.corporationTaxOn(T.corporationTax.upperLimit - 1) / (T.corporationTax.upperLimit - 1), T.corporationTax.mainRate, 'and the main rate at the upper limit', 1e-4);
near(T.incomeTaxOn(150000, false), B.basicBand * T.incomeTax.basic + (B.additionalFrom - B.basicBand) * T.incomeTax.higher + (150000 - B.additionalFrom) * T.incomeTax.additional,
  'the additional rate starts at the threshold in taxable income');
near(T.personalAllowance(B.taperFrom + 10001), B.personalAllowance - 5000, 'the allowance tapers 1 for every whole 2');
near(T.personalAllowance(B.additionalFrom), 0, 'the allowance is gone at the additional-rate threshold');
near(T.personalAllowance(150000, -5000), -5000, 'a K code\'s negative allowance adds to taxable income and does not taper');
var S = T.scottishIncomeTax.bands;
near(T.incomeTaxOn(S[1].to, true), S[0].to * S[0].rate + (S[1].to - S[0].to) * S[1].rate, 'Scottish starter and basic bands');
assert.strictEqual(S[S.length - 2].to, B.additionalFrom, 'the Scottish top rate starts where the UK additional rate does');
near(T.employeeNIOn(T.employeeNI.upperEarningsLimit + 1000), (T.employeeNI.upperEarningsLimit - T.employeeNI.primaryThreshold) * T.employeeNI.main + 1000 * T.employeeNI.upper, 'employee NI');
near(T.class4NI(T.class4.lowerProfitsLimit), 0, 'no Class 4 at the lower profits limit');
near(T.propertyTaxOn('wales', 300000, { additional: true }), 180000 * 0.05 + 70000 * 0.085 + 50000 * 0.10, 'Welsh higher rates are their own bands');
near(T.propertyTaxOn('england', 400000, { firstTime: true }), 100000 * 0.05, 'first-time buyer relief in England');
near(T.propertyTaxOn('england', 500001, { firstTime: true }), T.propertyTaxOn('england', 500001, {}), 'no relief over the first-time buyer cap');
// propertyTaxBands: the band rows that propertyTaxOn totals.
(function () {
  var b = T.propertyTaxBands('england', 300000, {});
  assert.strictEqual(JSON.stringify(b.rows.map(function (r) { return [r.from, r.rate, r.taxable, r.tax]; })), JSON.stringify([[0, 0, 125000, 0], [125000, 2, 125000, 2500], [250000, 5, 50000, 2500]]), 'England bands on £300,000');
  near(b.total, 5000, 'England, moving home, £300,000');
  assert.strictEqual(T.propertyTaxBands('england', 500001, { firstTime: true }).firstTime, 'lost', 'relief is lost over the cap');
  assert.strictEqual(T.propertyTaxBands('england', 400000, { firstTime: true }).firstTime, 'applied', 'relief applies under the cap');
  near(T.propertyTaxBands('scotland', 197000, { additional: true }).surcharge.tax, 197000 * 0.08, 'the Scottish surcharge is its own line');
  assert.strictEqual(T.propertyTaxBands('wales', 300000, { additional: true }).surcharge, null, 'Wales has higher bands, not a surcharge');
  var old = { standard: [{ from: 0, to: 250000, rate: 0 }, { from: 250000, to: Infinity, rate: 5 }], additionalSurcharge: 5 };
  near(T.propertyTaxBands('england', 300000, { additional: true }, old).total, 50000 * 0.05 + 300000 * 0.05, 'a rate set passed in is used instead of the table');
  [100000, 300000, 650000, 2000000].forEach(function (p) {
    ['england', 'scotland', 'wales'].forEach(function (n) {
      [{}, { firstTime: true }, { additional: true }].forEach(function (o) {
        var rows = T.propertyTaxBands(n, p, o);
        var sum = rows.rows.reduce(function (a, r) { return a + r.tax; }, 0) + (rows.surcharge ? rows.surcharge.tax : 0);
        near(rows.total, sum, n + ' ' + p + ' ' + JSON.stringify(o) + ': the rows add up to the total');
        near(T.propertyTaxOn(n, p, o), rows.total, n + ' ' + p + ' ' + JSON.stringify(o) + ': propertyTaxOn is the total');
      });
    });
  });
})();

// England's higher rates for an additional home start at £40,000 (Q53): at
// £39,999 the standard bands alone (nil), at £40,000 the surcharge on the whole
// price, 40,000 × 5% = £2,000.
near(T.propertyTaxOn('england', 39999, { additional: true }), 0, 'England, additional home at £39,999: no surcharge');
assert.strictEqual(T.propertyTaxBands('england', 39999, { additional: true }).surcharge, null, 'England, additional home at £39,999: no surcharge line');
near(T.propertyTaxOn('england', 40000, { additional: true }), 2000, 'England, additional home at £40,000: 5% of £40,000');

// salaryFromEmployerBudget: the salary a budget pays with employer NI on it (Q53).
// £104,500: S = (104,500 + 15% × 5,000) ÷ 1.15 = 105,250 ÷ 1.15 = £91,521.74, and
// S + (S − 5,000) × 15% = 91,521.74 + 12,978.26 = £104,500.00. Under the
// threshold no NI is due: £4,000 pays £4,000.
near(T.employerNI.rate, 0.15, 'the employer NI rate the hand-worked salary uses');
near(T.employerNI.threshold, 5000, 'the employer NI threshold the hand-worked salary uses');
(function () {
  var s = T.salaryFromEmployerBudget(104500);
  assert.strictEqual(s.toFixed(2), '91521.74', 'salary from a £104,500 budget: got ' + s);
  assert.strictEqual((s + T.employerNICost(s)).toFixed(2), '104500.00', 'that salary and its employer NI make the budget');
  near(T.salaryFromEmployerBudget(4000), 4000, 'a budget under the threshold is all salary');
  near(T.salaryFromEmployerBudget(T.employerNI.threshold), T.employerNI.threshold, 'a budget at the threshold is all salary');
})();

// taxChange: the change in tax and NI between two incomes, worked at both (Q51).
// £100 sacrificed in England, employee NI: from £12,570 nothing (the pound below
// the allowance pays neither); from £50,270 20% + 8%; from £100,000 40% + 2% (the
// taper starts above £100,000); from £110,000 the taper's 60% + 2%; from
// £150,000 45% + 2%. And Child Benefit's case: £100,000 to £60,000 is £16,000
// of income tax (£27,432 - £11,432).
(function () {
  [[12570, 0], [50270, 28], [100000, 42], [110000, 62], [150000, 47]].forEach(function (c) {
    var d = T.taxChange(c[0], c[0] - 100, { ni: 'employee' });
    assert.strictEqual(d.total.toFixed(2), (-c[1]).toFixed(2), '£100 sacrificed from £' + c[0] + ' changes tax and NI by £' + c[1] + ', got ' + d.total);
  });
  assert.strictEqual(T.taxChange(100000, 60000).tax.toFixed(2), '-16000.00', '£100,000 to £60,000 is £16,000 of income tax');
  assert.strictEqual(T.taxChange(100000, 60000).before.tax.toFixed(2), '27432.00', 'income tax on £100,000');
  var up = T.taxChange(45000, 55000, { ni: 'class4' });
  near(up.total, up.after.total - up.before.total, 'after less before');
  near(up.ni, T.class4NI(55000) - T.class4NI(45000), 'Class 4 when asked');
  near(T.taxChange(45000, 55000, { studentLoan: 'plan2' }).sl, T.studentLoanRepayment(55000, 'plan2') - T.studentLoanRepayment(45000, 'plan2'), 'student loan when asked');
  near(T.taxChange(45000, 55000).ni, 0, 'no NI unless asked');
})();

// The shared personal-tax sums, against figures worked independently (Q45):
// UK tax maths Module 1 (£55,000 in England), the student loan rule on GOV.UK
// (9% of income over the plan's threshold) and Module 2's Child Benefit example.
near(T.incomeTaxOn(55000 - T.personalAllowance(55000), false), 9432.00, '£55,000 in England pays £9,432.00 income tax (UK tax maths, Module 1)');
near(T.employeeNIOn(55000), 3110.60, '£55,000 pays £3,110.60 employee NI (UK tax maths, Module 1)');
near(T.studentLoanRepayment(35000, 'plan2'), 505.35, 'Plan 2 at £35,000 repays (35,000 − 29,385) × 9% = £505.35');
near(T.studentLoanRepayment(35000, 'plan1'), (35000 - 26900) * 0.09, 'Plan 1 at £35,000 uses its own threshold');
near(T.studentLoanRepayment(35000, 'postgrad'), (35000 - 21000) * 0.06, 'a postgraduate loan repays 6% over £21,000');
near(T.studentLoanRepayment(20000, 'plan2'), 0, 'nothing below the threshold');
near(T.studentLoanRepayment(35000, 'none'), 0, 'no plan repays nothing');
near(T.childBenefitCharge(70000, 2337.40), 1168.70, 'adjusted net income £70,000 takes back half of £2,337.40 (UK tax maths, Module 2)');
near(T.childBenefitCharge(60000, 2337.40), 0, 'no charge at £60,000');
near(T.childBenefitCharge(60399, 2337.40), 2337.40 * 0.01, '1% for each whole £200 over £60,000');
near(T.childBenefitCharge(80000, 2337.40), 2337.40, 'all of it from £80,000');
var M = T.marginalRate(110000);
near(M.tax, 0.60, 'the £100,000–£125,140 taper gives 60% on income tax alone', 1e-9);
near(T.marginalRate(110001).tax, 0.60, 'at an odd pound too', 1e-9);
near(T.marginalRate(55000, { ni: 'employee' }).total, 0.42, '40% tax and 2% NI at £55,000', 1e-9);
near(T.marginalRate(30000, { ni: 'class4', studentLoan: 'plan2' }).total, 0.20 + 0.06 + 0.09, 'basic rate, Class 4 main rate and Plan 2 at £30,000', 1e-9);
near(T.marginalRate(50270).tax, 0.40, 'the next pound at the end of the basic band is a higher-rate pound', 1e-9);
near(T.marginalRate(160000, { scottish: true }).tax, 0.48, 'the Scottish top rate', 1e-9);
near(T.marginalRate(55000, { ni: 'employee', pensionShare: 0.05, sacrifice: true }).total, 0.95 * 0.42, 'salary sacrifice takes its share off both tax and NI', 1e-9);
near(T.marginalRate(55000, { ni: 'employee', pensionShare: 0.05 }).total, 0.95 * 0.40 + 0.02, 'relief at source takes its share off tax only', 1e-9);

// 2–5. Every page.
var failures = 0, files = pages(), using = 0;
files.forEach(function (f) {
  var html = fs.readFileSync(path.join(ROOT, f), 'utf8');
  if (html.indexOf('/assets/tax-rates.js') !== -1) using++;
  problems(f, html, T).forEach(function (p) { failures++; console.error('FAIL ' + f + ': ' + p); });
});

// Self-checks: each rule catches its fault and passes the right form.
var ok = '<script src="/assets/tax-rates.js"></script><script>var x = MW_TAX.studentLoan.plan2.threshold;</script>';
assert.deepStrictEqual(problems('x', ok, T), [], 'a page that loads the table and reads it passes');
assert.strictEqual(problems('x', '<script>var x = MW_TAX.year;</script>', T).length, 1, 'using MW_TAX without loading the table is caught');
assert.strictEqual(problems('x', '<script>var x = MW_TAX.year;</script><script src="/assets/tax-rates.js"></script>', T).length, 1, 'using MW_TAX before loading the table is caught');
assert.strictEqual(problems('x', '<p>Plan 2: 9% above £27,295</p>', T).length, 1, 'a retired threshold in text is caught');
assert.strictEqual(problems('x', ok + '<script>const P = { plan2: { threshold: ' + T.studentLoan.plan2.threshold + ', rate: 0.09 } };</script>', T).length, 1, 'a typed current threshold in a script is caught');
assert.strictEqual(problems('x', ok + '<script>tax += d * ' + T.dividend.ordinary + ';</script>', T).length, 1, 'a typed dividend rate in a script is caught');
assert.strictEqual(problems('x', ok + '<span data-tax="dividend.ordinary">8.5%</span>', T).length, 1, 'a data-tax element showing the wrong figure is caught');
assert.strictEqual(T.statePensionYearly(), Math.round(T.statePension.fullWeekly * 52 * 100) / 100, 'the yearly full new State Pension is the weekly rate times 52');
assert.strictEqual(T.statePension.weeks, 52, 'the State Pension year is 52 weeks');
// Premium Bonds (Q61): the prize table adds up to NS&I's stated totals, and the
// stated odds and prize fund rate are the table's own, rounded as NS&I rounds them.
var PB = T.premiumBonds;
assert.ok(PB && /^[A-Z][a-z]+ \d{4}$/.test(PB.draw), 'premiumBonds names its draw');
assert.strictEqual(PB.prizes.reduce(function (a, p) { return a + p.count; }, 0), PB.prizeCount, 'the Premium Bond prizes add up to prizeCount');
assert.strictEqual(PB.prizes.reduce(function (a, p) { return a + p.value * p.count; }, 0), PB.prizeTotal, 'the Premium Bond prizes add up to prizeTotal');
assert.strictEqual((PB.eligible / PB.prizeCount).toFixed(1), PB.odds.toFixed(1), 'eligible Bonds ÷ prizes is the stated odds, to one place');
assert.strictEqual((PB.prizeTotal * 12 / PB.eligible * 100).toFixed(2), (PB.prizeFundRate * 100).toFixed(2), 'a year of prize money ÷ eligible Bonds is the stated prize fund rate, to two places');
PB.prizes.forEach(function (p, i) { assert.ok(i === 0 || p.value < PB.prizes[i - 1].value, 'the prize table runs from the largest prize down'); });
// ISAs (Q81): the figures the ISAs and savings tax modules take by path load,
// and a Lifetime ISA's limit counts towards the overall allowance.
['isa.allowance', 'lifetimeIsa.limit', 'lifetimeIsa.bonus', 'lifetimeIsa.withdrawalCharge', 'lifetimeIsa.propertyCap', 'lifetimeIsa.aboveCapCharge'].forEach(function (p) {
  assert.ok(typeof T.get(p) === 'number' && T.get(p) > 0, p + ' is a figure in the table');
});
assert.ok(T.lifetimeIsa.limit <= T.isa.allowance, 'the Lifetime ISA limit fits inside the ISA allowance');
assert.ok(T.lifetimeIsa.bonus < 1 && T.lifetimeIsa.withdrawalCharge < 1 && T.lifetimeIsa.aboveCapCharge < 1, 'the Lifetime ISA bonus and charges are shares');
// Savings tax, worked by hand: PA 12,570; basic band 37,700; PSA 1,000/500/0; starting rate 5,000 at 0%.
[
  [1000, 40000, 0, 'basic'],      // all within the basic-rate allowance
  [1000, 60000, 200, 'higher'],   // 500 allowance, 500 × 40%
  [500, 130000, 225, 'additional'], // no allowance, 500 × 45%
  [6000, 15000, 486, 'basic'],    // other taxable 2,430; 2,570 at 0%; 1,000 allowance; 2,430 × 20%
  [20000, 0, 286, 'basic'],       // 12,570 covered by the allowance; 5,000 at 0%; 1,000; 1,430 × 20%
  [3000, 10000, 0, 'basic']       // 430 taxable, inside the starting rate
].forEach(function (c) {
  var r = T.savingsTax(c[0], c[1]);
  near(r.tax, c[2], 'savingsTax(' + c[0] + ', ' + c[1] + ')');
  assert.strictEqual(r.band, c[3], 'savingsTax(' + c[0] + ', ' + c[1] + ') band');
});
assert.ok(problems('x', ok + '<script>const STATE_PENSION = 12547.6;</script>', T).length >= 1, 'a typed State Pension in a script is caught');
assert.strictEqual(problems('x', ok + '<p>The full new State Pension is &pound;11,502 a year.</p>', T).length, 1, 'an earlier year\'s State Pension in a page is caught');
['autoEnrolment.minimumTotal', 'autoEnrolment.minimumEmployer'].forEach(function (p) { assert.strictEqual(T.show(p), Math.round(T.get(p) * 100) + '%', p + ' shows as a percentage'); });
assert.deepStrictEqual(problems('x', ok + '<span data-tax="dividend.ordinary">' + T.show('dividend.ordinary') + '</span>', T), [], 'a data-tax element showing the table figure passes');
assert.strictEqual(problems('x', ok + '<span data-tax="dividend.nothing">1%</span>', T).length, 1, 'a data-tax path not in the table is caught');
assert.strictEqual(problems('x', ok + '<title>Tax calculator 2025/26</title>', T).length, 1, 'a title naming another tax year is caught');
assert.deepStrictEqual(problems('x', ok + '<title>Tax calculator ' + T.year + '</title><h1>Tax ' + T.year + '</h1>', T), [], 'a title naming the table year passes');

if (failures) {
  console.error(failures + ' problem(s). Tax figures belong in /assets/tax-rates.js.');
  process.exit(1);
}
console.log('tax-rates: ' + T.year + ' table; ' + files.length + ' pages checked, ' + using + ' load the table');
