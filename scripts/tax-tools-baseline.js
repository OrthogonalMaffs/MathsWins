#!/usr/bin/env node
/* The seven personal-tax tools' figures over a fixed grid, run through each
 * page's own scripts in the stand-in page (scripts/page-harness.js). Kept in the
 * repo so a change to the tools' arithmetic can be compared with what they
 * showed before (Q45).
 *
 *   node scripts/tax-tools-baseline.js <out.json>      write the grid's figures
 *   node scripts/tax-tools-baseline.js --set 2 <out.json>   the same for the Q46 tools
 *   node scripts/tax-tools-baseline.js --set 3 <out.json>   the same for the Q54 rule tools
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

// Q54: the rule tools whose savings moved onto taxChange and the table's flat
// rates. Each point sets the old page's tax-rate choice and the new page's
// profit, so one grid runs on both.
var TOOLS_3 = {
  'mileage-expenses': function (each) {
    [[30000, '20'], [52000, '40'], [80000, '40']].forEach(function (pr) { [20, 60, 120].forEach(function (hours) {
      each({ profit: pr[0], hours: hours, miles: 8000, other: 5000 },
        { businessMiles: '8000', phoneBill: '0', expInsurance: '5000', profitBefore: String(pr[0]), homeHours: String(hours) },
        { 'input[name="vehicleType"]:checked': 'car', 'input[name="homeMethod"]:checked': 'simplified', 'input[name="taxRate"]:checked': pr[1] }, 'calculate()');
    }); });
  },
  'childcare-costs': function (each) {
    [[35000], [60000, 130000], [35000, 35000], [110000]].forEach(function (inc) { ['3-4', '5-11'].forEach(function (age) {
      each({ incomes: inc, age: age, weekly: 250 }, { income1: String(inc[0]), income2: inc[1] ? String(inc[1]) : '', weeksPerYear: '50', over100k: false }, {}, 'calculate()',
        function (page) {
          var rows = [{ querySelector: function (sel) { return { value: /age/.test(sel) ? age : '250' }; }, remove: function () {} }];
          page.context.document.querySelectorAll = function (sel) { return sel === '.child-row' ? rows : []; };
        });
    }); });
  },
  'vat-threshold': function (each) {
    [60000, 89999, 90001].forEach(function (total) {
      var v = { pricePerJob: '100', expensesPct: '30', flatRatePct: '12' };
      for (var i = 0; i < 12; i++) v['month-' + i] = String(i < 11 ? Math.floor(total / 12) : total - 11 * Math.floor(total / 12));
      each({ total: total }, v, {}, 'calculate()');
    });
  }
};

function grid(tools) {
  var out = [];
  Object.keys(tools).forEach(function (tool) {
    tools[tool](function (point, values, selectors, code, prepare) {
      var page = harness.load('tools/' + tool + '/index.html');
      if (prepare) prepare(page);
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
    // --set 2: the Q46 tools; --set 3: the Q54 rule tools.
    var set = args[0] === '--set' ? args[1] : '1';
    if (args[0] === '--set') args = args.slice(2);
    var file = args[0] || path.join(__dirname, '..', 'docs', 'audits', set === '1' ? 'tax-tools-baseline.json' : 'tax-tools-' + set + '-baseline.json');
    var g = grid({ '1': TOOLS, '2': TOOLS_2, '3': TOOLS_3 }[set]);
    fs.writeFileSync(file, JSON.stringify(g, null, 1) + '\n');
    console.log(g.length + ' grid points written to ' + file);
  }
}

module.exports = { INCOMES: INCOMES, TOOLS: TOOLS, TOOLS_2: TOOLS_2, grid: grid, money: money, figures: figures, moved: moved, compare: compare };
