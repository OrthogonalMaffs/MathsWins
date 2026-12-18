#!/usr/bin/env node
/*
 * The savings, debt and mortgage tools work their sums on /assets/money-engine.js,
 * never a copy of their own (Q48):
 * 1. none of the seven pages defines the functions it used to carry, or raises
 *    a number to a power itself (Math.pow, **);
 * 2. run in the stand-in page (scripts/page-harness.js) at five points of the
 *    baseline grid (scripts/money-tools-baseline.js), each shows the engine's
 *    figures, to the places it shows them;
 * 3. with the engine changed to give other answers, each page shows those.
 */
'use strict';
var fs = require('fs');
var path = require('path');
var harness = require('./page-harness.js');
var baseline = require('./money-tools-baseline.js');

var ROOT = path.join(__dirname, '..');
var failures = 0;
function check(ok, msg) { if (!ok) { failures++; console.log('FAIL ' + msg); } }

var TOOLS = ['compound-interest', 'mortgage-overpayment', 'savings-goal', 'debt-snowball', 'pension-gap', 'habit-cost', 'rent-vs-buy'];

// 1. The old copies are gone.
var GONE = {
  'savings-goal': ['futureValue', 'requiredPMT', 'monthsToGoal', 'buildSchedule'],
  'debt-snowball': ['calculatePayoff'],
  'pension-gap': ['findRequiredPct', 'calculateExtraImpact'],
  'rent-vs-buy': ['monthlyPayment']
};
TOOLS.forEach(function (slug) {
  var html = fs.readFileSync(path.join(ROOT, 'tools', slug, 'index.html'), 'utf8');
  var code = harness.scriptsOf(html).filter(function (s) { return s.code; }).map(function (s) { return s.code; }).join('\n');
  check(/<script src="\/assets\/tool-numbers\.js"><\/script><script src="\/assets\/money-engine\.js"><\/script>/.test(html), 'tools/' + slug + ' loads tool-numbers.js then money-engine.js');
  (GONE[slug] || []).forEach(function (name) {
    var re = new RegExp('\\bfunction\\s+' + name + '\\s*\\(|\\b' + name + '\\s*=\\s*(function\\b|\\([^)]*\\)\\s*=>|\\w+\\s*=>)');
    check(!re.test(code), 'tools/' + slug + ' defines its own ' + name);
  });
  check(!/Math\.pow\s*\(|\*\*/.test(code), 'tools/' + slug + ' raises a number to a power itself (Math.pow or **): compound growth is the engine\'s');
});

// What each page shows, worked from an engine E: [label, pattern with the
// figure in its first group, the engine's value].
function debtsFor(point, E) {
  var set = baseline.DEBT_SETS.filter(function (s) { return JSON.stringify(s.map(function (d) { return d.slice(0, 4).join(' ') + (d[4] ? ' (interest in balance)' : ''); })) === JSON.stringify(point.debts); })[0];
  return set.map(function (d) { return { name: d[0], balance: d[1], rate: E.monthlyFromApr((d[4] ? 0 : d[2]) / 100), minimum: d[3] }; });
}
var EXPECT = {
  'compound-interest': function (E, p) {
    return [['total value', /^£([\d,.]+) Total value after/, E.futureValue(p.principal, p.monthly, p.rate / 100 / 12, 12 * p.years, true)]];
  },
  'mortgage-overpayment': function (E, p) {
    var r = p.rate / 100 / 12, n = p.term * 12, M = E.payment(p.balance, r, n);
    return [
      ['monthly payment', /Without overpayment Monthly payment £([\d,.]+)/, M],
      ['interest without overpaying', /Without overpayment Monthly payment £[\d,.]+ (?:The last payment .*? over the term\. )?Term \S+ \S+ Total interest £([\d,.]+)/, E.repay(p.balance, r, M, { term: n }).interest],
      ['interest with overpaying', /With overpayment Monthly payment £[\d,.]+ Term \S+ \S+ Total interest £([\d,.]+)/, E.repay(p.balance - p.lump, r, M, { extra: p.overpay, term: n }).interest]
    ];
  },
  'savings-goal': function (E, p) {
    if (p.mode === 'goal') return [['monthly saving', /Save £([\d,.]+) per month/, Math.max(0, E.requiredPayment(p.target, p.current, p.rate / 100 / 12, p.months))]];
    return [['months to the goal', /in (\d+) months/, E.monthsToTarget(p.current, p.monthly, p.rate / 100 / 12, p.goal)]];
  },
  'debt-snowball': function (E, p) {
    var d = debtsFor(p, E);
    return [
      ['snowball interest', /Snowball method Total interest £([\d,.]+)/, E.payoffSchedule(d, p.extra, 'snowball').totalInterest],
      ['avalanche interest', /Avalanche method Total interest £([\d,.]+)/, E.payoffSchedule(d, p.extra, 'avalanche').totalInterest]
    ];
  },
  'pension-gap': function (E, p) {
    var g = (p.growth || 5) / 100 / 12, n = 12 * (67 - p.age);
    return [
      ['pot at 67', /Projected pot at \d+ £([\d,.]+)/, E.futureValue(p.pot, p.salary * 8 / 100 / 12, g, n)],
      ['£50 a month more', /adds £([\d,.]+) to your pot/, E.futureValue(0, 50, g, n)]
    ];
  },
  'habit-cost': function (E, p) {
    return [['ten years invested', /After 10 years £([\d,.]+)/, E.futureValue(0, p.daily * 30.44, (p.growth || 7) / 100 / 12, 120)]];
  },
  'rent-vs-buy': function (E, p) {
    var r = p.rate / 100 / 12, n = p.term * 12, loan = p.price - p.deposit;
    var rows = E.repay(loan, r, E.payment(loan, r, n), { term: n }).rows.slice(0, 12 * p.years);
    return [['mortgage payments', /Total mortgage payments £([\d,.]+)/, rows.reduce(function (t, x) { return t + x.payment; }, 0)]];
  }
};

// A shown figure matches when the engine's value, rounded to the places shown, is it.
function matches(shown, value) {
  var places = (shown.split('.')[1] || '').length, n = Number(shown.replace(/,/g, ''));
  return Math.abs(n - value) <= 0.5 * Math.pow(10, -places) + 1e-9 * Math.abs(value);
}

// Other answers: each function the tools use is changed, the same way in the
// page and here.
var CHANGE = '(function (m) {' +
  ' var f = m.futureValue, q = m.requiredPayment, p = m.payment, r = m.repay, t = m.monthsToTarget, s = m.payoffSchedule, g = m.growth, a = m.monthlyFromApr;' +
  ' m.futureValue = function () { return f.apply(null, arguments) * 1.01; };' +
  ' m.requiredPayment = function () { return q.apply(null, arguments) * 1.01; };' +
  ' m.payment = function () { return p.apply(null, arguments) + 0.37; };' +
  ' m.repay = function () { var x = r.apply(null, arguments); x.interest *= 1.01; return x; };' +
  ' m.monthsToTarget = function () { return t.apply(null, arguments) + 1; };' +
  ' m.payoffSchedule = function () { var x = s.apply(null, arguments); x.totalInterest *= 1.01; return x; };' +
  ' m.growth = function () { return g.apply(null, arguments) * 1.01; };' +
  ' m.monthlyFromApr = function () { return a.apply(null, arguments) * 1.1; };' +
  '})';
var engine = require('../assets/money-engine.js');
// A second copy of the engine, loaded afresh, to change.
function changedEngine() {
  delete require.cache[require.resolve('../assets/money-engine.js')];
  var e = require('../assets/money-engine.js');
  (0, eval)(CHANGE)(e);
  return e;
}
var changed = changedEngine();

TOOLS.forEach(function (tool) {
  var points = [];
  baseline.TOOLS[tool](function (point, values, code, opts) { points.push({ point: point, values: values, code: code, opts: opts }); });
  function run(pt, extra) {
    var page = harness.load('tools/' + tool + '/index.html', Object.assign({}, pt.opts, extra || {}));
    page.set(pt.values);
    try { if (typeof pt.code === 'function') pt.code(page); else page.run(pt.code); } catch (e) { return { error: e.message }; }
    return page.all();
  }
  function textOf(shown) { return [shown.results, shown.resultHero].filter(Boolean).join(' '); }
  // Five points where every figure is on show, spread over the grid.
  var usable = points.filter(function (pt) {
    var text = textOf(run(pt));
    return EXPECT[tool](engine, pt.point).every(function (e) { return e[1].test(text); });
  });
  check(usable.length >= 5, tool + ': at least five grid points show every figure checked (' + usable.length + ')');
  var chosen = [0, 1, 2, 3, 4].map(function (k) { return usable[Math.floor(k * (usable.length - 1) / 4)]; }).filter(Boolean);
  chosen.forEach(function (pt) {
    // 2. The engine's figures.
    var text = textOf(run(pt));
    EXPECT[tool](engine, pt.point).forEach(function (e) {
      var m = e[1].exec(text);
      check(m && matches(m[1], e[2]), tool + ' ' + JSON.stringify(pt.point) + ': ' + e[0] + ' shows ' + (m && m[1]) + ', the engine gives ' + e[2]);
    });
    // 3. The page follows the engine when it gives other answers.
    var after = {}; after['assets/money-engine.js'] = CHANGE + '(mwMoney);';
    var text2 = textOf(run(pt, { after: after }));
    EXPECT[tool](changed, pt.point).forEach(function (e) {
      var m = e[1].exec(text2);
      check(m && matches(m[1], e[2]), tool + ' ' + JSON.stringify(pt.point) + ': with the engine changed, ' + e[0] + ' shows ' + (m && m[1]) + ', the changed engine gives ' + e[2]);
    });
  });
});

// 4. The last payment (Q52). A loan repaid over a fixed term says what its
// last payment is when that is £1 or more off the others; the rule is the
// engine's lastPaymentNote(). Figures within each page's own input limits
// (mortgage overpayment's rate stops at 15%, rent vs buy's at 20% and its
// comparison at 25 years); each worked again here by a month-by-month loop.
function loopLast(loan, annual, years) {
  var r = annual / 100 / 12, n = years * 12, pay = engine.payment(loan, r, n), b = loan;
  for (var i = 0; i < n - 1; i++) b = b * (1 + r) - pay;
  return (Math.round(b * (1 + r) * 100) / 100).toLocaleString('en-GB', { minimumFractionDigits: 2 });
}
var LAST = /The last payment is £([\d,.]+), (more|less) than the others: the pennies that rounding each payment leaves add up over the term\./;
function shown(slug, values, code, after) {
  var page = harness.load('tools/' + slug + '/index.html', after ? { after: after } : {});
  page.set(values); page.run(code);
  var all = page.all(); return [all.results, all.resultHero].filter(Boolean).join(' ');
}
function mortgage(b, r, t) { return { balance: String(b), rate: String(r), term: String(t), overpay: '200', lump: '0' }; }
function rentBuy(price, deposit, rate, term) { return { monthlyRent: '1200', rentIncrease: '3', propertyPrice: String(price), deposit: String(deposit), mortgageRate: String(rate), mortgageTerm: String(term), maintenancePct: '1', houseGrowth: '3', investReturn: '7' }; }
[
  ['mortgage-overpayment', mortgage(300000, 15, 40), 'calculate()', [300000, 15, 40], 'more'],
  ['mortgage-overpayment', mortgage(200000, 15, 40), 'calculate()', [200000, 15, 40], 'less'],
  ['mortgage-overpayment', mortgage(200000, 5, 25), 'calculate()', null],
  ['rent-vs-buy', rentBuy(250000, 50000, 20, 25), 'selectedYears = 25; calculate()', [200000, 20, 25], 'more'],
  ['rent-vs-buy', rentBuy(350000, 50000, 20, 25), 'selectedYears = 25; calculate()', [300000, 20, 25], 'less'],
  ['rent-vs-buy', rentBuy(250000, 50000, 20, 25), 'selectedYears = 15; calculate()', null],
  ['rent-vs-buy', rentBuy(250000, 50000, 5, 25), 'selectedYears = 25; calculate()', null]
].forEach(function (c) {
  var text = shown(c[0], c[1], c[2]), m = LAST.exec(text), tag = c[0] + ' ' + JSON.stringify(c[1]) + ' ' + c[2];
  if (!c[3]) { check(!/The last payment/.test(text), tag + ': shows a last-payment line where none is due'); return; }
  var want = loopLast(c[3][0], c[3][1], c[3][2]);
  check(m && m[1] === want && m[2] === c[4], tag + ': last payment shows ' + (m && m[1] + ' ' + m[2]) + ', the loop gives ' + want + ' ' + c[4]);
  // The line follows the engine's note.
  var t2 = shown(c[0], c[1], c[2], { 'assets/money-engine.js': 'mwMoney.lastPaymentNote = function () { return { last: 1234.5, pay: 1, larger: false }; };' });
  check(/The last payment is £1,234\.50, less than the others/.test(t2), tag + ': with the engine\'s note changed, the page shows ' + (LAST.exec(t2) || [''])[0]);
});
// Any tool that repays a loan over a fixed term says its last payment.
fs.readdirSync(path.join(ROOT, 'tools')).forEach(function (slug) {
  var file = path.join(ROOT, 'tools', slug, 'index.html');
  if (!fs.existsSync(file)) return;
  var code = harness.scriptsOf(fs.readFileSync(file, 'utf8')).filter(function (s) { return s.code; }).map(function (s) { return s.code; }).join('\n');
  if (/repay\([^;]*term\s*:/.test(code)) check(/lastPaymentNote\(/.test(code), 'tools/' + slug + ' repays a loan over a term (repay with term:) and does not call mwMoney.lastPaymentNote');
});

if (failures) { console.log(failures + ' failure(s)'); process.exit(1); }
console.log('test-money-tools: the seven savings, debt and mortgage tools show money-engine.js\'s figures, follow it when it changes, carry no copies of their own, and state a last payment £1 or more off the others');
