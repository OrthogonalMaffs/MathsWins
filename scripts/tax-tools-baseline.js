#!/usr/bin/env node
/* The seven personal-tax tools' figures over a fixed grid, run through each
 * page's own scripts in the stand-in page (scripts/page-harness.js). Kept in the
 * repo so a change to the tools' arithmetic can be compared with what they
 * showed before (Q45).
 *
 *   node scripts/tax-tools-baseline.js <out.json>      write the grid's figures
 *   node scripts/tax-tools-baseline.js --set 2 <out.json>   the same for the Q46 tools
 *   node scripts/tax-tools-baseline.js --compare <before.json> <after.json> <report.md>
 *
 * Each grid point is a tool, its inputs, and every element the page wrote into,
 * as text. The comparison lists every point where a money figure changed by
 * more than £0.01.
 */
'use strict';
var fs = require('fs');
var path = require('path');
var harness = require('./page-harness.js');

var INCOMES = [0, 10000, 12570, 25000, 30000, 50270, 55000, 60000, 80000, 100000, 110000, 125140, 150000];
var PLANS = ['none', 'plan1', 'plan2', 'plan4', 'plan5', 'postgrad'];

// Each tool: its page, and the grid points (inputs, then the code that runs it).
var TOOLS = {
  'take-home-pay': function (each) {
    INCOMES.forEach(function (i) { [false, true].forEach(function (scot) { PLANS.concat(['plan2pg']).forEach(function (plan) {
      each({ income: i, scotland: scot, plan: plan }, { grossSalary: String(i), taxCode: '1257L', studentLoan: plan, pensionPct: '0', isScotland: scot, extraPensionSlider: '0' }, { 'input[name="pensionType"]:checked': 'sacrifice' }, 'calculate()');
    }); }); });
  },
  'salary-sacrifice': function (each) {
    INCOMES.forEach(function (i) { ['england', 'scotland'].forEach(function (region) { ['none', 'plan1', 'plan2', 'plan4', 'plan5', 'pg'].forEach(function (plan) {
      each({ income: i, scotland: region === 'scotland', plan: plan }, { salary: String(i), sacrifice: '300', region: region, loan: plan }, {}, 'calculate()');
    }); }); });
  },
  'student-loan': function (each) {
    INCOMES.forEach(function (i) { ['plan1', 'plan2', 'plan4', 'plan5', 'postgrad'].forEach(function (plan) {
      each({ income: i, plan: plan }, { sl_salary: String(i), sl_balance: '45000', sl_payrise: '3', sl_interest: '6' }, {}, 'currentPlan = ' + JSON.stringify(plan) + '; calculate()');
    }); });
  },
  'child-benefit': function (each) {
    INCOMES.forEach(function (i) { [1, 2, 3].forEach(function (children) {
      each({ income: i, children: children }, { numChildren: String(children), income: String(i), pensionCheck: false, pensionAmount: '' }, {}, 'calculate()');
    }); });
  },
  'side-hustle-tax': function (each) {
    INCOMES.forEach(function (i) { PLANS.forEach(function (plan) {
      each({ income: i, plan: plan, side: 10000 }, { employment: String(i), sideIncome: '10000', expenses: '0', studentLoan: plan, tradingAllowance: false }, {}, 'calculate()');
    }); });
  },
  'self-employment-tax': function (each) {
    INCOMES.forEach(function (i) { [false, true].forEach(function (scot) { PLANS.forEach(function (plan) {
      each({ income: i, scotland: scot, plan: plan }, { turnover: String(i), otherIncome: '0', studentLoan: plan, isScotland: scot, useSimplified: false, useHomeOffice: false, milesDriven: '0' }, {}, 'calculate()');
    }); }); });
  },
  'invoice-tax-reserve': function (each) {
    INCOMES.forEach(function (i) {
      each({ income: i, invoice: 1000 }, { invoiceAmount: '1000', annualIncome: String(i), employmentIncome: '0', expenseRate: '20' }, {}, 'calculate()');
    });
  }
};

// Q46: the company and property tax tools.
var PROFITS = [30000, 50000, 100000, 150000, 250000];
var DAY_RATES = [300, 500, 750];
var PRICES = [125000, 250000, 300000, 500000, 925000, 1500000];
var TOOLS_2 = {
  'dividend-vs-salary': function (each) {
    PROFITS.forEach(function (profit) { [false, true].forEach(function (scot) { ['none', 'plan2'].forEach(function (plan) {
      each({ profit: profit, scotland: scot, plan: plan }, { companyProfit: String(profit), otherIncome: '0', studentLoan: plan, isScotland: scot }, {}, 'optimise()');
    }); }); });
  },
  'ir35-calculator': function (each) {
    DAY_RATES.forEach(function (rate) { [false, true].forEach(function (scot) { ['none', 'plan2'].forEach(function (plan) {
      each({ dayRate: rate, days: 220, scotland: scot, plan: plan }, { dayRate: String(rate), workDays: '220', expenses: '5000', studentLoan: plan, scotland: scot, umbrellaMargin: '5' }, {}, 'compare()');
    }); }); });
  },
  'stamp-duty': function (each) {
    // Q53: prices either side of the £40,000 floor of England's higher rates.
    PRICES.concat([30000, 39999, 40000]).forEach(function (price) { ['ftb', 'standard', 'additional'].forEach(function (buyer) { ['england', 'scotland', 'wales'].forEach(function (nation) { ['after', 'before'].forEach(function (date) {
      each({ price: price, buyer: buyer, nation: nation, date: date }, { price: String(price) },
        { 'input[name="buyer"]:checked': buyer, 'input[name="location"]:checked': nation, 'input[name="date"]:checked': date }, 'calculate()');
    }); }); }); });
  },
  'rent-vs-buy': function (each) {
    PRICES.forEach(function (price) {
      each({ price: price }, { monthlyRent: '1200', rentIncrease: '3', propertyPrice: String(price), deposit: String(price / 10), mortgageRate: '5', mortgageTerm: '25', maintenancePct: '1', houseGrowth: '3', investReturn: '7' }, {}, 'calculate()');
    });
  }
};

function grid(tools) {
  var out = [];
  Object.keys(tools).forEach(function (tool) {
    tools[tool](function (point, values, selectors, code) {
      var page = harness.load('tools/' + tool + '/index.html');
      page.set(values, selectors);
      var shown;
      try { page.run(code); shown = page.all(); } catch (e) { shown = { error: String(e && e.message || e) }; }
      out.push({ tool: tool, point: point, shown: shown });
    });
  });
  return out;
}

// The money figures in a piece of text, in order.
var MONEY = /-?£-?[\d,]+(?:\.\d+)?/g;

function money(text) {
  return (String(text).match(MONEY) || []).map(function (s) { return Number(s.replace(/[£,]/g, '')); });
}

// Each money figure with the words just before it, so a report can say which figure moved.
function figures(text) {
  var out = [], m, re = new RegExp(MONEY.source, 'g'), t = String(text);
  while ((m = re.exec(t))) out.push({ value: Number(m[0].replace(/[£,]/g, '')), shown: m[0], label: t.slice(Math.max(0, m.index - 50), m.index).replace(/^\S*\s/, '').trim() });
  return out;
}

// The figures that differ between two texts, paired in order.
function moved(before, after) {
  var x = figures(before), y = figures(after), out = [];
  for (var i = 0; i < Math.max(x.length, y.length); i++) {
    var a = x[i], b = y[i];
    if (!a || !b || Math.abs(a.value - b.value) > 0.01) out.push({ label: (b || a).label, before: a ? a.shown : '(none)', after: b ? b.shown : '(none)' });
  }
  return out;
}

function compare(before, after) {
  var rows = [], counts = {};
  before.forEach(function (b, n) {
    var a = after[n];
    if (!a || a.tool !== b.tool || JSON.stringify(a.point) !== JSON.stringify(b.point)) throw new Error('the two grids differ at point ' + n);
    counts[b.tool] = counts[b.tool] || 0;
    var ids = Object.keys(b.shown).concat(Object.keys(a.shown).filter(function (k) { return !(k in b.shown); }));
    var changed = [];
    ids.forEach(function (id) {
      var x = money(b.shown[id] || ''), y = money(a.shown[id] || '');
      var differs = x.length !== y.length || x.some(function (v, i) { return Math.abs(v - y[i]) > 0.01; });
      if (differs) changed.push({ id: id, before: b.shown[id] || '', after: a.shown[id] || '' });
    });
    if (changed.length) { counts[b.tool]++; rows.push({ tool: b.tool, point: b.point, changed: changed }); }
  });
  return { rows: rows, counts: counts };
}

if (require.main === module) {
  var args = process.argv.slice(2);
  if (args[0] === '--compare') {
    var res = compare(JSON.parse(fs.readFileSync(args[1], 'utf8')), JSON.parse(fs.readFileSync(args[2], 'utf8')));
    var md = ['# Personal-tax tools: figures before and after Q45', '',
      'Every grid point (scripts/tax-tools-baseline.js) where a money figure the tool shows changed by more than £0.01, after the seven tools were moved onto the shared functions in /assets/tax-rates.js.', '',
      '| Tool | Grid points changed |', '|---|---|'];
    Object.keys(res.counts).forEach(function (t) { md.push('| ' + t + ' | ' + res.counts[t] + ' |'); });
    md.push('');
    if (!res.rows.length) md.push('No figure changed.');
    res.rows.forEach(function (r) {
      md.push('## ' + r.tool + ' ' + JSON.stringify(r.point), '');
      r.changed.forEach(function (c) {
        moved(c.before, c.after).forEach(function (f) { md.push('- `' + c.id + '`: …' + f.label + ' **' + f.before + '** → **' + f.after + '**'); });
      });
      md.push('');
    });
    fs.writeFileSync(args[3], md.join('\n') + '\n');
    console.log(JSON.stringify(res.counts));
  } else {
    // --set 2: the Q46 tools.
    var set2 = args[0] === '--set' && args[1] === '2';
    if (set2) args = args.slice(2);
    var file = args[0] || path.join(__dirname, '..', 'docs', 'audits', set2 ? 'tax-tools-2-baseline.json' : 'tax-tools-baseline.json');
    var g = grid(set2 ? TOOLS_2 : TOOLS);
    fs.writeFileSync(file, JSON.stringify(g, null, 1) + '\n');
    console.log(g.length + ' grid points written to ' + file);
  }
}

module.exports = { INCOMES: INCOMES, TOOLS: TOOLS, TOOLS_2: TOOLS_2, grid: grid, money: money, figures: figures, moved: moved, compare: compare };
