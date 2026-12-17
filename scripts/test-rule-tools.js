#!/usr/bin/env node
/*
 * The five tools with no course engine and no shared tax sum (Q49): childcare
 * costs, VAT threshold, mileage and expenses, emergency fund and life
 * insurance. Each runs in the stand-in page (scripts/page-harness.js) and must
 * show figures worked here by hand, at three inputs each. Government figures
 * in those sums are read from /assets/tax-rates.js, never typed here, so a
 * change to the table moves the expected figures with it; and no tool's own
 * script types a figure the table holds.
 */
'use strict';
var fs = require('fs');
var path = require('path');
var vm = require('vm');
var harness = require('./page-harness.js');

var ROOT = path.join(__dirname, '..');
var failures = 0, checks = 0;
function check(ok, msg) { checks++; if (!ok) { failures++; console.log('FAIL ' + msg); } }

var sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'assets', 'tax-rates.js'), 'utf8'), sandbox);
var T = sandbox.window.MW_TAX;

function gbp(n, dp) { return '£' + n.toLocaleString('en-GB', { minimumFractionDigits: dp || 0, maximumFractionDigits: dp || 0 }); }
function has(text, want, what) { check(text.indexOf(want) !== -1, what + ': want "' + want + '" in: ' + text.slice(0, 400)); }

// 1. No tool types a figure the table holds, in its own script.
function code(slug) {
  var html = fs.readFileSync(path.join(ROOT, 'tools', slug, 'index.html'), 'utf8');
  return harness.scriptsOf(html).filter(function (s) { return s.code; }).map(function (s) { return s.code; }).join('\n');
}
// The table's figures for each tool, as a typed literal would look: whole
// numbers of 100 or more, and every fraction (0.2 and 0.20 alike).
function literalsOf(section) {
  var out = [];
  (function walk(o) {
    Object.keys(o).forEach(function (k) {
      var v = o[k];
      if (v && typeof v === 'object') walk(v);
      else if (typeof v === 'number' && (v >= 100 || v % 1)) out.push(v);
    });
  })(section);
  return out;
}
var OWN = {
  'childcare-costs': [T.childcare],
  'vat-threshold': [T.vat],
  'mileage-expenses': [T.mileage],
  'emergency-fund': [],
  'life-insurance': []
};
// Typed numbers that happen to equal a table figure but are not it. The list
// may only shrink.
var NOT_TABLE = {
  // The page's own estimate of what a free hour a week is worth in a year.
  'childcare-costs': ['WORTH_PER_WEEKLY_HOUR = 500',
    // The childcare-voucher saving, capped at 20% of the cost (the basic rate),
    // beside a typed £933 worked with the 12% NI of before April 2024: reported
    // in Q49 for a ruling, not moved.
    'totalAnnualCost * 0.2)']
};
Object.keys(OWN).forEach(function (slug) {
  var js = code(slug).replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
  (NOT_TABLE[slug] || []).forEach(function (t) {
    check(js.indexOf(t) !== -1, 'tools/' + slug + ': NOT_TABLE entry "' + t + '" is no longer in the page; remove it');
    js = js.split(t).join('');
  });
  OWN[slug].forEach(function (section) {
    literalsOf(section).forEach(function (v) {
      var s = String(v).replace('.', '\\.');
      var re = v % 1 ? new RegExp('(^|[^\\w.])' + s + '0*(?![\\d.])') : new RegExp('(^|[^\\w.,])(' + s + '|' + v.toLocaleString('en-GB') + ')(?![\\d,])');
      var m = js.match(re);
      check(!m, 'tools/' + slug + ' types ' + v + ', which is in the tax table: read it from MW_TAX (…' + (m ? js.slice(Math.max(0, m.index - 40), m.index + 20).replace(/\s+/g, ' ') : '') + '…)');
    });
  });
});

// The childcare page's typed figures in the head (meta and JSON-LD text, which
// cannot hold a data-tax span) are the table's.
(function () {
  var html = fs.readFileSync(path.join(ROOT, 'tools', 'childcare-costs', 'index.html'), 'utf8');
  var head = html.slice(0, html.indexOf('</head>'));
  var C = T.childcare.taxFree;
  check(head.indexOf('adds ' + T.show('childcare.taxFree.rate')) !== -1, 'childcare-costs head states the top-up as ' + T.show('childcare.taxFree.rate'));
  (head.match(/£[\d,]+(?:\.\d\d)?/g) || []).forEach(function (f) {
    var v = Number(f.replace(/[£,]/g, ''));
    var known = [2, 8, C.cap, C.minimumEarnings, C.incomeLimit, T.childcare.universalCredit.oneChild];
    check(known.indexOf(v) !== -1, 'childcare-costs head types ' + f + ', which is not the table\'s figure');
  });
  var body = html.slice(html.indexOf('<main'), html.indexOf('</main>')).replace(/<span data-tax="[^"]*">[^<]*<\/span>/g, '').replace(/<script[\s\S]*?<\/script>/g, '');
  [C.cap, C.quarterCap, C.disabledCap, C.minimumEarnings, C.incomeLimit, T.childcare.universalCredit.oneChild, T.childcare.universalCredit.twoOrMore].forEach(function (v) {
    var f = v.toLocaleString('en-GB');
    check(body.indexOf('&pound;' + f) === -1 && body.indexOf('£' + f) === -1, 'childcare-costs types £' + f + ' outside a data-tax span');
  });
})();

// 2. Hand-worked figures.

// Childcare: children are read from the rows the page drew; the stand-in gives
// the page the rows a test names.
function childcare(kids, inc1, inc2, weeks) {
  var page = harness.load('tools/childcare-costs/index.html');
  var rows = kids.map(function (k) {
    return { querySelector: function (sel) { return { value: /age/.test(sel) ? k.age : String(k.weekly) }; }, remove: function () {} };
  });
  page.context.document.querySelectorAll = function (sel) { return sel === '.child-row' ? rows : []; };
  page.set({ income1: inc1, income2: inc2 || '', weeksPerYear: weeks || 50, over100k: false });
  page.run('calculate()');
  return page.text('results');
}
(function () {
  var C = T.childcare.taxFree, H = T.childcare.freeHours, U = T.childcare.universalCredit;
  // a. A school-age child at £200 a week for 50 weeks: £10,000 a year, so the
  //    top-up is the yearly cap (£8,000 paid in, £2,000 added).
  var cost = 200 * 50, top = Math.min(cost * C.rate, C.cap);
  var r = childcare([{ age: '5-11', weekly: 200 }], 35000);
  has(r, 'Annual childcare cost ' + gbp(cost), 'childcare a: cost');
  has(r, 'Government top-up ' + gbp(top), 'childcare a: top-up');
  check(top === C.cap, 'childcare a: £10,000 of care reaches the cap');
  has(r, 'You actually pay ' + gbp(cost - top), 'childcare a: you pay');
  has(r, 'Maximum: ' + gbp(C.cap) + ' per child per year (' + gbp(C.quarterCap) + ' per quarter)', 'childcare a: the cap note');
  // b. A 3-year-old at £300 a week for 50 weeks, two earners: the free hours
  //    are worth hours × term weeks × (£300 ÷ 50 hours); the top-up is the
  //    rate on what is left.
  cost = 300 * 50;
  var free = Math.min(H.threeFour * H.weeks * (300 / 50), cost);
  top = Math.min((cost - free) * C.rate, C.cap);
  r = childcare([{ age: '3-4', weekly: 300 }], 35000, 30000);
  has(r, 'Free hours value: ' + gbp(free) + '/year', 'childcare b: free hours');
  has(r, 'Government top-up ' + gbp(top), 'childcare b: top-up');
  has(r, 'You actually pay ' + gbp(cost - free - top), 'childcare b: you pay');
  // c. Earnings a pound under the minimum: no top-up; two school-age children
  //    at £250 a week, Universal Credit pays its share up to the 2+ cap.
  cost = 2 * 250 * 50;
  var uc = Math.min(cost * U.share, U.twoOrMore * 12);
  r = childcare([{ age: '5-11', weekly: 250 }, { age: '5-11', weekly: 250 }], C.minimumEarnings - 1);
  has(r, 'You may not be eligible', 'childcare c: not eligible');
  has(r, 'Government top-up £0', 'childcare c: no top-up');
  has(r, 'Universal Credit help ' + gbp(cost) + ' ' + gbp(cost - uc) + ' ' + gbp(uc), 'childcare c: Universal Credit row');
})();

// VAT: twelve months of turnover.
function vat(months, opts) {
  var page = harness.load('tools/vat-threshold/index.html');
  var v = { pricePerJob: (opts || {}).price || 100, expensesPct: (opts || {}).exp || 30, flatRatePct: (opts || {}).flat || 12 };
  months.forEach(function (m, i) { v['month-' + i] = m; });
  page.set(v);
  page.run('calculate()');
  return page.all();
}
function spread(total) { var m = []; for (var i = 0; i < 11; i++) m.push(Math.floor(total / 12)); m.push(total - 11 * Math.floor(total / 12)); return m; }
(function () {
  var R = T.vat.registration, rate = T.vat.standardRate;
  // a. The threshold plus £1 crosses it.
  var r = vat(spread(R + 1));
  has(r.statusLabel, 'Over threshold', 'vat a: crosses');
  has(r.statusDetail, 'You are £1 over the ' + gbp(R) + ' threshold.', 'vat a: by £1');
  // b. The threshold less £1 does not.
  r = vat(spread(R - 1));
  check(r.statusLabel.indexOf('Over threshold') === -1, 'vat b: £1 under does not cross (' + r.statusLabel + ')');
  has(r.keyNumbers, 'Headroom £1', 'vat b: headroom');
  // c. £60,000 with expenses at 30%: VAT owed is the rate on 70% of turnover;
  //    the flat rate (12%) is charged on turnover with VAT added.
  var total = 60000, owed = total * rate - total * 0.3 * rate, gross = total * (1 + rate);
  r = vat(spread(total));
  has(r.vatImpactRows, 'VAT you owe HMRC ' + gbp(Math.round(owed)), 'vat c: VAT owed');
  has(r.vatImpactRows, 'With VAT (' + T.show('vat.standardRate') + ') £' + (100 * (1 + rate)).toFixed(2), 'vat c: price with VAT');
  has(r.flatRateCompare, 'Gross turnover (inc. VAT) ' + gbp(Math.round(gross)), 'vat c: gross turnover');
  has(r.flatRateCompare, 'You pay HMRC ' + gbp(Math.round(gross * 0.12)), 'vat c: flat-rate payment');
})();

// Mileage: business miles and the approved rates.
function mileage(miles, vehicle) {
  var page = harness.load('tools/mileage-expenses/index.html');
  page.set({ businessMiles: miles, phoneBill: 0 }, {
    'input[name="vehicleType"]:checked': vehicle,
    'input[name="homeMethod"]:checked': 'actual',
    'input[name="taxRate"]:checked': '20'
  });
  page.run('calculate()');
  return page.text('results');
}
(function () {
  var M = T.mileage;
  // a. 12,000 car miles: the first 10,000 at the first rate, 2,000 at the second.
  var r = mileage(12000, 'car');
  has(r, gbp(M.carMiles * M.carFirst10000 + (12000 - M.carMiles) * M.carAfter10000, 2), 'mileage a: 12,000 car miles');
  has(r, M.carMiles.toLocaleString('en-GB') + ' miles × ' + Math.round(M.carFirst10000 * 100) + 'p + 2,000 miles × ' + Math.round(M.carAfter10000 * 100) + 'p', 'mileage a: the working');
  // b. 8,000 car miles, all at the first rate.
  r = mileage(8000, 'car');
  has(r, '8,000 miles × ' + Math.round(M.carFirst10000 * 100) + 'p ' + gbp(8000 * M.carFirst10000, 2), 'mileage b: 8,000 car miles');
  // c. 3,000 bicycle miles.
  r = mileage(3000, 'bicycle');
  has(r, '3,000 miles × ' + Math.round(M.bicycle * 100) + 'p ' + gbp(3000 * M.bicycle, 2), 'mileage c: 3,000 bicycle miles');
})();

// Emergency fund: months covered and the three targets.
function emergency(rent, food, savings, saving) {
  var page = harness.load('tools/emergency-fund/index.html');
  page.set({ rent: rent, councilTax: 0, utilities: 0, food: food, transport: 0, insurance: 0, debtPayments: 0, otherEssentials: 0, currentSavings: savings, monthlySaving: saving });
  page.run('calculate()');
  return page.all();
}
(function () {
  // a. £1,500 a month of essentials, £6,000 saved, £300 a month: 4.0 months;
  //    six months is £9,000, £3,000 short, 10 months away.
  var r = emergency(1000, 500, 6000, 300);
  has(r.statusCard, '4.0 months covered', 'emergency a: months');
  has(r.targetCards, '6 MONTHS Target £9,000.00 Still needed £3,000.00 Time to reach 10 months (0.8 years)', 'emergency a: six months');
  // b. £1,000 a month, £500 saved: 15 days.
  r = emergency(800, 200, 500, 0);
  has(r.statusCard, '15 days of expenses covered', 'emergency b: days');
  has(r.targetCards, '3 MONTHS Target £3,000.00 Still needed £2,500.00 Time to reach Set a monthly saving amount', 'emergency b: three months');
  // c. £2,000 a month, £30,000 saved: 15.0 months, every target reached.
  r = emergency(1500, 500, 30000, 0);
  has(r.statusCard, '15.0 months covered — excellent', 'emergency c: months');
  has(r.targetCards, '12 MONTHS Target £24,000.00 Still needed £0.00 Time to reach Already reached', 'emergency c: twelve months');
})();

// Life insurance: needs less what is in place, rounded up to £25,000.
function life(v) {
  var page = harness.load('tools/life-insurance/index.html');
  page.set(Object.assign({ income: 0, years: 10, mortgage: 0, otherDebts: 0, funeral: 0, emergency: 0, uniFund: 0, children: 0, existingCover: 0, partnerIncome: 0 }, v));
  page.run('calculate()');
  return page.text('results');
}
(function () {
  // a. £40,000 for 10 years + £150,000 mortgage + £5,000 funeral = £555,000,
  //    rounded up to £575,000.
  var r = life({ income: 40000, years: 10, mortgage: 150000, funeral: 5000 });
  has(r, 'Total need £555,000', 'life a: need');
  has(r, 'Rounded up £575,000', 'life a: rounded');
  // b. Two children at £20,000 each, less £100,000 existing cover and a
  //    partner's £10,000 for 5 years: 200,000 + 40,000 − 100,000 − 50,000 = £90,000 → £100,000.
  r = life({ income: 40000, years: 5, uniFund: 20000, children: 2, existingCover: 100000, partnerIncome: 10000 });
  has(r, 'Total need £240,000', 'life b: need');
  has(r, 'Cover needed £90,000', 'life b: cover');
  has(r, 'Rounded up £100,000', 'life b: rounded');
  // c. Exactly £250,000: no rounding line.
  r = life({ income: 25000, years: 10 });
  has(r, 'Cover needed £250,000', 'life c: cover');
  check(r.indexOf('Rounded up') === -1, 'life c: a multiple of £25,000 is not rounded');
})();

if (failures) { console.log(failures + ' of ' + checks + ' checks failed'); process.exit(1); }
console.log('rule tools: ' + checks + ' checks passed (childcare-costs, vat-threshold, mileage-expenses, emergency-fund, life-insurance)');
