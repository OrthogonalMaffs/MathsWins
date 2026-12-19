#!/usr/bin/env node
/*
 * The savings, debt and mortgage tools work their sums on /assets/money-engine.js,
 * never a copy of their own (Q48):
 * 1. none of the seven pages defines the functions it used to carry, or raises
 *    a number to a power itself (Math.pow, **);
 * 2. run in the stand-in page (scripts/page-harness.js) at five points of the
 *    baseline grid (scripts/money-tools-baseline.js), each shows the engine's
 *    figures, to the places it shows them;
 * 3. with the engine changed to give other answers, each page shows those;
 * 4. a loan repaid over a fixed term states its last payment (Q52);
 * 5. no tool page divides a rate or a growth figure by twelve itself: a yearly
 *    rate becomes a month's only through mwMoney.monthlyRate(yearly, kind)
 *    (Q57), and the worked examples on savings-goal and debt-snowball are the
 *    engine's figures;
 * 6. engine figures in worked examples are filled from the engine (Q58);
 * 7. a rate of 0 is never replaced by a non-zero default (Q58).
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
    return [['total value', /^£([\d,.]+) Total value after/, E.futureValue(p.principal, p.monthly, E.monthlyRate(p.rate / 100, 'nominal', p.freq), 12 * p.years, true)]];
  },
  'mortgage-overpayment': function (E, p) {
    var r = E.monthlyRate(p.rate / 100, 'nominal'), n = p.term * 12, M = E.payment(p.balance, r, n);
    return [
      ['monthly payment', /Without overpayment Monthly payment £([\d,.]+)/, M],
      ['interest without overpaying', /Without overpayment Monthly payment £[\d,.]+ (?:The last payment .*? over the term\. )?Term \S+ \S+ Total interest £([\d,.]+)/, E.repay(p.balance, r, M, { term: n }).interest],
      ['interest with overpaying', /With overpayment Monthly payment £[\d,.]+ Term \S+ \S+ Total interest £([\d,.]+)/, E.repay(p.balance - p.lump, r, M, { extra: p.overpay, term: n }).interest]
    ];
  },
  'savings-goal': function (E, p) {
    var r = E.monthlyRate(p.rate / 100, 'effective');
    if (p.mode === 'goal') return [['monthly saving', /Save £([\d,.]+) per month/, Math.max(0, E.requiredPayment(p.target, p.current, r, p.months))]];
    return [['months to the goal', /in (\d+) months/, E.monthsToTarget(p.current, p.monthly, r, p.goal)]];
  },
  'debt-snowball': function (E, p) {
    var d = debtsFor(p, E);
    return [
      ['snowball interest', /Snowball method Total interest £([\d,.]+)/, E.payoffSchedule(d, p.extra, 'snowball').totalInterest],
      ['avalanche interest', /Avalanche method Total interest £([\d,.]+)/, E.payoffSchedule(d, p.extra, 'avalanche').totalInterest]
    ];
  },
  'pension-gap': function (E, p) {
    var g = E.monthlyRate(p.growth / 100, 'effective'), n = 12 * (67 - p.age);
    return [
      ['pot at 67', /Projected pot at \d+ £([\d,.]+)/, E.futureValue(p.pot, p.salary * 8 / 100 / 12, g, n)],
      ['£50 a month more', /adds £([\d,.]+) to your pot/, E.futureValue(0, 50, g, n)]
    ];
  },
  'habit-cost': function (E, p) {
    return [['ten years invested', /After 10 years £([\d,.]+)/, E.futureValue(0, p.daily * 30.44, E.monthlyRate(p.growth / 100, 'effective'), 120)]];
  },
  'rent-vs-buy': function (E, p) {
    var r = E.monthlyRate(p.rate / 100, 'nominal'), n = p.term * 12, loan = p.price - p.deposit;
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
  ' var f = m.futureValue, q = m.requiredPayment, p = m.payment, r = m.repay, t = m.monthsToTarget, s = m.payoffSchedule, g = m.growth, a = m.monthlyFromApr, mr = m.monthlyRate;' +
  ' m.futureValue = function () { return f.apply(null, arguments) * 1.01; };' +
  ' m.requiredPayment = function () { return q.apply(null, arguments) * 1.01; };' +
  ' m.payment = function () { return p.apply(null, arguments) + 0.37; };' +
  ' m.repay = function () { var x = r.apply(null, arguments); x.interest *= 1.01; return x; };' +
  ' m.monthsToTarget = function () { return t.apply(null, arguments) + 1; };' +
  ' m.payoffSchedule = function () { var x = s.apply(null, arguments); x.totalInterest *= 1.01; return x; };' +
  ' m.growth = function () { return g.apply(null, arguments) * 1.01; };' +
  ' m.monthlyFromApr = function () { return a.apply(null, arguments) * 1.1; };' +
  ' m.monthlyRate = function () { return mr.apply(null, arguments) * 1.1; };' +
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
  var r = engine.monthlyRate(annual / 100, 'nominal'), n = years * 12, pay = engine.payment(loan, r, n), b = loan;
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

// 5. A yearly rate becomes a month's only through mwMoney.monthlyRate (Q57).
// No tool page, in its script or its text, divides a name containing rate,
// Rate or growth by 12 (perhaps after dividing it by 100): the same pattern as
// the contract's grep. Contributions and salaries are not rates. Exceptions,
// each matched by its whole line:
var RATE_BY_TWELVE = /(rate|Rate|growth)[A-Za-z]* *\/ *(100 *\/ *)?12/;
var RATE_EXCEPTIONS = [
  ['stamp-duty', 'const r = ratePercent / 100 / 12;', 'not a savings, debt or mortgage tool (Q57 left it alone); a mortgage\'s yearly rate is nominal, so a twelfth is the right month\'s rate'],
  ['mortgage-overpayment', 'r = monthly interest rate (annual rate / 12)', 'text in the page\'s maths box stating the nominal rule the tool uses through monthlyRate(rate, \'nominal\')']
];
fs.readdirSync(path.join(ROOT, 'tools')).forEach(function (slug) {
  var file = path.join(ROOT, 'tools', slug, 'index.html');
  if (!fs.existsSync(file)) return;
  fs.readFileSync(file, 'utf8').split('\n').forEach(function (line, i) {
    if (!RATE_BY_TWELVE.test(line)) return;
    var ok = RATE_EXCEPTIONS.some(function (x) { return x[0] === slug && line.trim() === x[1]; });
    check(ok, 'tools/' + slug + ':' + (i + 1) + ' divides a rate by 12 itself; turn a yearly rate into a month\'s with mwMoney.monthlyRate(yearly, kind): ' + line.trim());
  });
});
RATE_EXCEPTIONS.forEach(function (x) {
  var html = fs.readFileSync(path.join(ROOT, 'tools', x[0], 'index.html'), 'utf8');
  check(html.split('\n').some(function (l) { return l.trim() === x[1]; }), 'the exception for tools/' + x[0] + ' (' + x[1] + ') is no longer needed: remove it');
});
// Each money tool that takes a yearly rate converts it through monthlyRate (or
// monthlyFromApr, its effective case), and says the kind in the rate's hint.
[['compound-interest', 'nominal', /The yearly rate before compounding/],
 ['savings-goal', 'effective', /The AER your account quotes/],
 ['pension-gap', 'effective', /Growth over a whole year/],
 ['habit-cost', 'effective', /Growth over a whole year/],
 ['mortgage-overpayment', 'nominal', /The lender(?:'|&rsquo;)s yearly rate; interest is charged monthly at a twelfth of it/],
 ['rent-vs-buy', 'nominal', /The lender(?:'|&rsquo;)s yearly rate; interest is charged monthly at a twelfth of it/]
].forEach(function (t) {
  var html = fs.readFileSync(path.join(ROOT, 'tools', t[0], 'index.html'), 'utf8');
  check(new RegExp('monthlyRate\\([^)]*\'' + t[1] + '\'').test(html), 'tools/' + t[0] + ' turns its yearly rate into a month\'s with mwMoney.monthlyRate(..., \'' + t[1] + '\')');
  check(t[2].test(html), 'tools/' + t[0] + ': the rate\'s hint says what kind of rate it is (' + t[2] + ')');
});

// savings-goal's worked example: each figure, as typed for a reader without
// JavaScript and as the page fills it, is the engine's, at the AER as an
// effective rate.
var sgHtml = fs.readFileSync(path.join(ROOT, 'tools', 'savings-goal', 'index.html'), 'utf8');
var sgSpans = [], sgRe = /<span data-saving="(\d+) (\d+) ([\d.]+)">&pound;([\d,]+)<\/span>/g, sgM;
while ((sgM = sgRe.exec(sgHtml))) sgSpans.push(sgM);
check(sgSpans.length === 2, 'savings-goal: the worked example has two engine figures, found ' + sgSpans.length);
sgSpans.forEach(function (x) {
  var want = Math.round(engine.futureValue(0, +x[1], engine.monthlyRate(x[3] / 100, 'effective'), +x[2]));
  check(Number(x[4].replace(/,/g, '')) === want, 'savings-goal: £' + x[1] + ' a month for ' + x[2] + ' months at an AER of ' + x[3] + '% shows £' + x[4] + ', the engine gives £' + want.toLocaleString('en-GB'));
});
check(/for 10 years at an AER of 4% gives you <span data-saving="100 120 4">/.test(sgHtml) && /for 5 years at the same rate gives you <span data-saving="200 60 4">/.test(sgHtml), 'savings-goal: the worked example\'s words and its data-saving figures agree');
check(sgSpans.length === 2 && Number(sgSpans[0][4].replace(/,/g, '')) > Number(sgSpans[1][4].replace(/,/g, '')), 'savings-goal: the example says the longer saver came out ahead; the figures must agree');
(function () {
  var page = harness.load('tools/savings-goal/index.html');
  page.run('var __spans = ' + JSON.stringify(sgSpans.map(function (x) { return x[1] + ' ' + x[2] + ' ' + x[3]; })) + '.map(function (v) { return { getAttribute: function () { return v; }, textContent: "" }; });' +
    ' document.querySelectorAll = function (s) { return s === "[data-saving]" ? __spans : []; }; fillWorkedExample();');
  var filled = page.run('__spans.map(function (e) { return e.textContent; })');
  sgSpans.forEach(function (x, i) { check(filled[i] === '£' + x[4], 'savings-goal: the page fills ' + x[1] + ' ' + x[2] + ' ' + x[3] + ' with ' + filled[i] + ', typed £' + x[4]); });
})();

// debt-snowball's worked example: when each debt clears, from the table in the
// page, by the engine (APRs through monthlyFromApr, as the tool does).
var dsHtml = fs.readFileSync(path.join(ROOT, 'tools', 'debt-snowball', 'index.html'), 'utf8');
var dsRows = [], dsRe = /<tr><td>([^<]+)<\/td><td>&pound;([\d,]+)<\/td><td>([\d.]+)%<\/td><td>&pound;([\d,]+)<\/td><\/tr>/g, dsM;
while ((dsM = dsRe.exec(dsHtml))) dsRows.push({ name: dsM[1], balance: +dsM[2].replace(/,/g, ''), rate: engine.monthlyFromApr(dsM[3] / 100), minimum: +dsM[4].replace(/,/g, '') });
var dsExtra = Number((/Three debts, &pound;(\d+)\/month extra/.exec(dsHtml) || [])[1]);
var dsText = /The store card is gone in about (\d+) months\. That frees up &pound;(\d+)\/month for the credit card, which clears in roughly (\d+) more months\. Then &pound;(\d+)\/month hits the car loan\./.exec(dsHtml);
check(dsRows.length === 3 && dsExtra > 0 && dsText, 'debt-snowball: the worked example (three debts, the extra, the payoff sentence) is in the page');
if (dsRows.length === 3 && dsText) {
  var dsOrder = engine.payoffSchedule(dsRows, dsExtra, 'snowball').payoffOrder;
  var first = dsOrder[0].month, second = dsOrder[1].month;
  check(+dsText[1] === first, 'debt-snowball: the store card clears in month ' + first + ' by the engine, the page says about ' + dsText[1]);
  check(+dsText[3] === second - first, 'debt-snowball: the credit card clears ' + (second - first) + ' months after the store card by the engine, the page says roughly ' + dsText[3]);
  check(+dsText[2] === dsExtra + dsRows[0].minimum && +dsText[4] === dsExtra + dsRows[0].minimum + dsRows[1].minimum + dsRows[2].minimum, 'debt-snowball: the freed-up payments in the worked example add up');
}

// 6. Worked examples show the engine's figures (Q58, Q59). A figure the engine
// works out is written in a money tool's text only inside a data-worked (or
// savings-goal's data-saving; a tax-table figure, data-tax) span that the page fills from the engine on load,
// and the span's own text, for a reader without JavaScript, is that same
// figure. Every other pound figure in a money tool's text is one the example
// states (an input, a fact, or plain arithmetic on inputs), listed in STATED.
// There are no exceptions.
function bodyFigures(html) {
  var body = html.replace(/<head>[\s\S]*?<\/head>/, '').replace(/<script[\s\S]*?<\/script>/g, '')
    .replace(/<!-- LESSON-LINKS -->[\s\S]*?<!-- \/LESSON-LINKS -->/, '')
    .replace(/<span data-(?:worked|saving|tax)="[^"]*">[^<]*<\/span>/g, '');
  var out = [], re = /(?:&pound;|£)(\d[\d,]*(?:\.\d+)?)/g, m;
  while ((m = re.exec(body))) { var f = m[1].replace(/[,.]$/, ''); if (out.indexOf(f) === -1) out.push(f); }
  return out;
}
var STATED = {
  'compound-interest': ['1,000'],
  'mortgage-overpayment': ['200,000', '200'],
  'savings-goal': ['200', '12,000', '100', '2,400', '24,000'],
  'debt-snowball': ['50', '5,000', '95.42', '200', '800', '25', '4,200', '85', '8,500', '180', '225', '490'],
  'pension-gap': ['100', '50,400', '38,400', '12,000', '35,000', '1,750', '8,000', '145.83', '87.50', '300', '23,450'],
  'habit-cost': ['14', '4', '1,460', '5,110', '51,100'],
  'rent-vs-buy': ['1,200', '30,000', '270,000', '300,000', '125,000', '250,001', '925,000', '60,000']
};
TOOLS.forEach(function (slug) {
  var figs = bodyFigures(fs.readFileSync(path.join(ROOT, 'tools', slug, 'index.html'), 'utf8'));
  var stated = STATED[slug] || [];
  figs.forEach(function (f) {
    check(stated.indexOf(f) !== -1, 'tools/' + slug + ' types £' + f + ' in its text: a figure the engine works out goes in a data-worked span filled from the engine; a figure the example states goes in STATED');
  });
  stated.forEach(function (f) {
    check(figs.indexOf(f) !== -1, 'tools/' + slug + ': £' + f + ' is in STATED but no longer typed in the page: remove it');
  });
});

// Each page's data-worked spans: the typed text is the page's workedFigures(),
// and the page fills each span from it.
var TAX = (function () { var box = { window: {} }; require('vm').runInNewContext(fs.readFileSync(path.join(ROOT, 'assets', 'tax-rates.js'), 'utf8'), box); return box.window.MW_TAX; })();
var WORKED = {};
TOOLS.forEach(function (slug) {
  var html = fs.readFileSync(path.join(ROOT, 'tools', slug, 'index.html'), 'utf8');
  var spans = [], re = /<span data-worked="([\w]+)">([^<]*)<\/span>/g, m;
  while ((m = re.exec(html))) spans.push([m[1], m[2].replace(/&pound;/g, '£')]);
  check(spans.length > 0, 'tools/' + slug + ' has data-worked spans');
  var page = harness.load('tools/' + slug + '/index.html');
  var figures = WORKED[slug] = JSON.parse(page.run('JSON.stringify(workedFigures())'));
  spans.forEach(function (x) {
    check(figures[x[0]] === x[1], 'tools/' + slug + ': data-worked="' + x[0] + '" is typed ' + x[1] + ', the engine gives ' + figures[x[0]]);
  });
  var fill = page.run('typeof fillWorkedFigures === "function" ? "fillWorkedFigures" : "fillWorkedExample"');
  page.run('var __spans = ' + JSON.stringify(spans.map(function (x) { return x[0]; })) + '.map(function (k) { return { getAttribute: function () { return k; }, textContent: "" }; });' +
    ' document.querySelectorAll = function (s) { return s === "[data-worked]" ? __spans : []; }; ' + fill + '();');
  var filled = page.run('__spans.map(function (e) { return e.textContent; })');
  spans.forEach(function (x, i) { check(filled[i] === figures[x[0]], 'tools/' + slug + ': the page fills data-worked="' + x[0] + '" with ' + filled[i]); });
});

// The figures, worked here from the engine (and the tax table) directly.
(function () {
  function pounds(x) { return '£' + Math.round(x).toLocaleString('en-GB'); }
  function pence(x) { return '£' + x.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  var g5 = engine.monthlyRate(0.05, 'effective'), g7 = engine.monthlyRate(0.07, 'effective'), g4 = engine.monthlyRate(0.04, 'effective');
  var n5 = engine.monthlyRate(0.05, 'nominal');
  var ex = engine.futureValue(8000, 35000 * 0.08 / 12, g5, 444), sp = TAX.statePensionYearly();
  var m = engine.payment(200000, n5, 300), plain = engine.repay(200000, n5, m, { term: 300 }), over = engine.repay(200000, n5, m, { extra: 200, term: 300 });
  var rp = engine.payment(270000, n5, 300), loan = engine.repay(270000, n5, rp, { term: 300 }), rentTotal = 0;
  for (var y = 1; y <= 25; y++) rentTotal += engine.growth(1200, 0.03, y - 1) * 12;
  var want = {
    'pension-gap': { early: pounds(engine.futureValue(0, 100, g5, 504)), late: pounds(engine.futureValue(0, 100, g5, 384)), pot: pounds(ex),
      match: pounds(engine.futureValue(0, 1750 / 12, g5, 384)), statePension: pounds(sp), statePensionYear: pence(sp), income: pounds(ex * 0.04 + sp) },
    'habit-cost': { coffee30: pounds(engine.futureValue(0, 4 * 30.44, g7, 360)), smoke10: pounds(engine.futureValue(0, 14 * 30.44, g7, 120)), smoke40: pounds(engine.futureValue(0, 14 * 30.44, g7, 480)) },
    'compound-interest': { y1: pence(1000 * 1.05), y2: pence(1000 * 1.05 * 1.05), i1: pence(50) },
    'mortgage-overpayment': { saved: pence(plain.interest - over.interest), early: Math.floor((300 - over.months) / 12) + ' years and ' + ((300 - over.months) % 12) + ' months' },
    'savings-goal': { earlier: pounds(engine.futureValue(0, 200, g5, 132) - engine.futureValue(0, 200, g5, 120)), ten: pounds(engine.futureValue(0, 200, g4, 120)), twentyInterest: pounds(engine.futureValue(0, 200, g4, 240) - 48000) },
    'debt-snowball': { firstMonth: pence(5000 * engine.monthlyFromApr(0.229)), year: pounds(5000 * 1.229), yearInterest: pounds(5000 * 0.229) },
    'rent-vs-buy': { rent10: pounds(1200 * Math.pow(1.03, 10)), rentTotal: pounds(rentTotal), deposit25: pounds(30000 * Math.pow(1.07, 25)), paid: pounds(loan.paid),
      stampDuty: pounds(TAX.propertyTaxOn('england', 300000, {})), house25: pounds(300000 * Math.pow(1.03, 25)), payment: pounds(rp), firstInterest: pounds(270000 * 0.05 / 12) }
  };
  Object.keys(want).forEach(function (slug) {
    Object.keys(want[slug]).forEach(function (k) {
      check(WORKED[slug] && WORKED[slug][k] === want[slug][k], 'tools/' + slug + ': ' + k + ' is ' + (WORKED[slug] || {})[k] + ', worked here it is ' + want[slug][k]);
    });
  });
  // FAQPage JSON-LD cannot hold a span: each engine or table figure in it is
  // checked here against the page's own figures.
  var LD = {
    'habit-cost': ['that becomes ' + WORKED['habit-cost'].coffee30 + '.', 'Invested at 7%: ' + WORKED['habit-cost'].smoke10 + '.', 'invested at 7%: ' + WORKED['habit-cost'].smoke40 + '.'],
    'compound-interest': ['becomes ' + WORKED['compound-interest'].y1 + ' after year one, then ' + WORKED['compound-interest'].y2 + ' after year two — the ' + WORKED['compound-interest'].i1 + ' interest'],
    'mortgage-overpayment': ['saves ' + WORKED['mortgage-overpayment'].saved + ' in interest and clears it ' + WORKED['mortgage-overpayment'].early + ' early.'],
    'savings-goal': ['gives you ' + WORKED['savings-goal'].ten + ' —', 'The remaining ' + WORKED['savings-goal'].tenInterest + ' is', 'interest contributes ' + WORKED['savings-goal'].twentyInterest + ' on'],
    'pension-gap': ['for ' + TAX.year + ' is ' + TAX.show('statePension.fullWeekly') + ' a week, ' + WORKED['pension-gap'].statePensionYear + ' a year.']
  };
  Object.keys(LD).forEach(function (slug) {
    var html = fs.readFileSync(path.join(ROOT, 'tools', slug, 'index.html'), 'utf8');
    var ld = (/<script type="application\/ld\+json">[^<]*"FAQPage"[\s\S]*?<\/script>/.exec(html) || [''])[0];
    LD[slug].forEach(function (t) { check(ld.indexOf(t) !== -1, 'tools/' + slug + ' FAQPage JSON-LD should read "' + t + '"'); });
    check(bodyFigures(ld.replace(/^<script[^>]*>/, '')).every(function (f) { return (STATED[slug] || []).indexOf(f) !== -1 || LD[slug].some(function (t) { return t.indexOf('£' + f) !== -1; }); }), 'tools/' + slug + ' FAQPage JSON-LD types a pound figure that is neither stated nor checked: ' + bodyFigures(ld.replace(/^<script[^>]*>/, '')).join(', '));
  });
})();

// 7. A rate read from the page is never replaced by a default when it is 0
// (Q58): `|| <non-zero>` on a rate or growth field turns a typed 0% into that.
TOOLS.forEach(function (slug) {
  var code = harness.scriptsOf(fs.readFileSync(path.join(ROOT, 'tools', slug, 'index.html'), 'utf8')).filter(function (x) { return x.code; }).map(function (x) { return x.code; }).join('\n');
  code.split('\n').forEach(function (line) {
    if (/(rate|Rate|growth|Growth|Return)/.test(line) && /\|\|\s*[1-9]/.test(line)) check(false, 'tools/' + slug + ' reads a rate with || a non-zero default, so a typed 0% becomes that: ' + line.trim());
  });
});
// 0% gives no growth: the pot is the contributions.
(function () {
  var page = harness.load('tools/pension-gap/index.html');
  page.set({ age: '30', retirementAge: '67', salary: '35000', currentPot: '8000', employeePct: '5', employerPct: '3', growthRate: '0' });
  page.run('calculate()');
  var text = page.all().results || '', pot = /Projected pot at \d+ £([\d,]+)/.exec(text);
  check(pot && pot[1] === Math.round(8000 + 35000 * 0.08 * 37).toLocaleString('en-GB'), 'pension-gap at 0% growth: the pot is the contributions, shows ' + (pot && pot[1]));
  page.set({ growthRate: '' }); page.run('calculate()');
  var pot5 = /Projected pot at \d+ £([\d,]+)/.exec(page.all().results || '');
  check(pot5 && pot5[1] === '339,674', 'pension-gap with the growth field blank uses 5%: shows ' + (pot5 && pot5[1]));
  var h = harness.load('tools/habit-cost/index.html');
  h.set({ dailyCost: '4', weeklyCost: '', yearsHad: '10', growthRate: '0', habitName: 'Test' });
  h.run('calculate()');
  var ten = /After 10 years £([\d,]+)/.exec(h.all().results || '');
  check(ten && ten[1] === Math.round(4 * 30.44 * 120).toLocaleString('en-GB'), 'habit-cost at 0% growth: ten years is the money put in, shows ' + (ten && ten[1]));
  h.set({ growthRate: '' }); h.run('calculate()');
  var ten7 = /After 10 years £([\d,]+)/.exec(h.all().results || '');
  check(ten7 && ten7[1] === Math.round(engine.futureValue(0, 4 * 30.44, engine.monthlyRate(0.07, 'effective'), 120)).toLocaleString('en-GB'), 'habit-cost with the growth field blank uses 7%: shows ' + (ten7 && ten7[1]));
})();

if (failures) { console.log(failures + ' failure(s)'); process.exit(1); }
console.log('test-money-tools: the seven savings, debt and mortgage tools show money-engine.js\'s figures, follow it when it changes, carry no copies of their own, state a last payment £1 or more off the others, and turn a yearly rate into a month\'s only through monthlyRate');
