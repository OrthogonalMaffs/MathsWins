#!/usr/bin/env node
/*
 * The savings, debt and mortgage tools (Q48): their figures over a fixed grid,
 * kept so a change to their arithmetic can be compared with what they showed before.
 *
 *   node scripts/money-tools-baseline.js <out.json>      write the grid's figures
 *   node scripts/money-tools-baseline.js --compare <before.json> <after.json> <report.md> [title]
 *
 * Each grid point is a tool, its inputs, and every element the page wrote into, as
 * text. Dates are worked from a fixed today (NOW), so a run repeats.
 */
'use strict';
var fs = require('fs');
var path = require('path');
var shared = require('./engine-tools-baseline.js');

var NOW = Date.UTC(2027, 0, 15, 12);
var OPTS = { now: NOW };

function each3(a, b, c, fn) { a.forEach(function (x) { b.forEach(function (y) { c.forEach(function (z) { fn(x, y, z); }); }); }); }

// Debts for debt-snowball: name, balance, APR, minimum, and whether the interest
// is already in the balance.
var DEBT_SETS = [
  [['Card', 3000, 19.9, 90]],
  [['Card', 3000, 19.9, 90], ['Loan', 8000, 7.5, 200]],
  [['Store card', 1000, 29.9, 25], ['Card', 4500, 22.9, 120], ['Car', 12000, 6.9, 280]],
  [['Overdraft', 1000, 0, 50], ['Card A', 2500, 24.9, 75], ['Card B', 6000, 18.9, 150], ['Loan', 300000, 4.5, 1700]],
  [['Phone', 1200, 0, 60, true], ['Card', 5000, 25, 150]]
];
function debtRun(set, extra) {
  return function (page) {
    var v = { extraPayment: String(extra) };
    set.forEach(function (d, i) {
      var id = i + 1;
      v['name-' + id] = d[0]; v['bal-' + id] = String(d[1]); v['apr-' + id] = String(d[2]); v['min-' + id] = String(d[3]); v['precomp-' + id] = !!d[4];
    });
    page.set(v);
    page.run('document.querySelectorAll = function (s) { return s === ".debt-row" ? ' + JSON.stringify(set.map(function (d, i) { return { id: 'debt-' + (i + 1) }; })) + ' : []; }');
    page.run('calculate()');
  };
}

var TOOLS = {
  'compound-interest': function (each) {
    each3([1000, 25000, 300000], [0, 5, 25], [1, 20, 40], function (p, r, y) {
      [0, 200].forEach(function (m) {
        [12, 4, 1, 365].forEach(function (f) {
          each({ principal: p, rate: r, monthly: m, years: y, freq: f }, { principal: String(p), rate: String(r), monthly: String(m), years: String(y), freq: String(f), tax: '0' }, 'calculate()', OPTS);
        });
      });
    });
  },
  'mortgage-overpayment': function (each) {
    each3([50000, 200000, 300000], [2, 5, 25], [1, 25, 40], function (b, r, t) {
      [[0, 0], [200, 0], [500, 0], [200, 10000]].forEach(function (o) {
        each({ balance: b, rate: r, term: t, overpay: o[0], lump: o[1] }, { balance: String(b), rate: String(r), term: String(t), overpay: String(o[0]), lump: String(o[1]) }, 'calculate()', OPTS);
      });
    });
  },
  'savings-goal': function (each) {
    each3([1000, 50000, 300000], [12, 120, 480], [0, 4, 25], function (target, months, rate) {
      [0, 500].forEach(function (cur) {
        each({ mode: 'goal', target: target, current: cur, months: months, rate: rate }, { goalTarget: String(target), goalCurrent: String(cur), goalMonths: String(months), goalDate: '', goalRate: String(rate) }, 'setMode("goal"); calculate()', OPTS);
      });
    });
    each3([50, 500], [1000, 50000, 300000], [0, 4, 25], function (pmt, goal, rate) {
      [0, 1000].forEach(function (cur) {
        each({ mode: 'budget', monthly: pmt, current: cur, goal: goal, rate: rate }, { budgetMonthly: String(pmt), budgetCurrent: String(cur), budgetGoal: String(goal), budgetRate: String(rate) }, 'setMode("budget"); calculate()', OPTS);
      });
    });
  },
  'debt-snowball': function (each) {
    DEBT_SETS.forEach(function (set) {
      [0, 100, 500].forEach(function (extra) {
        each({ debts: set.map(function (d) { return d.slice(0, 4).join(' ') + (d[4] ? ' (interest in balance)' : ''); }), extra: extra }, {}, debtRun(set, extra), OPTS);
      });
    });
  },
  'pension-gap': function (each) {
    each3([25, 45, 60], [20000, 50000, 120000], [0, 5, 10], function (age, salary, growth) {
      [0, 50000].forEach(function (pot) {
        each({ age: age, salary: salary, growth: growth, pot: pot }, { age: String(age), retirementAge: '67', salary: String(salary), currentPot: String(pot), employeePct: '5', employerPct: '3', growthRate: String(growth) }, 'calculate()', OPTS);
      });
    });
  },
  'habit-cost': function (each) {
    each3([1, 5, 20], [1, 10], [2, 7, 25], function (daily, had, growth) {
      each({ daily: daily, yearsHad: had, growth: growth }, { dailyCost: String(daily), weeklyCost: '', yearsHad: String(had), growthRate: String(growth), habitName: 'Test' }, 'calculate()', OPTS);
    });
  },
  'rent-vs-buy': function (each) {
    each3([150000, 300000], [0.05, 0.25], [2, 5, 10], function (price, dep, rate) {
      [[10, 5], [25, 15], [35, 30]].forEach(function (ty) {
        var v = { monthlyRent: '1200', rentIncrease: '3', propertyPrice: String(price), deposit: String(price * dep), mortgageRate: String(rate), mortgageTerm: String(ty[0]), maintenancePct: '1', houseGrowth: '3', investReturn: '7' };
        each({ price: price, deposit: price * dep, rate: rate, term: ty[0], years: ty[1] }, v, 'selectedYears = ' + ty[1] + '; calculate()', OPTS);
      });
    });
  }
};

// The largest gap between paired £ figures in two texts, in pounds.
function poundGap(before, after) {
  var re = /£-?[\d,]*\.?\d+/g;
  var x = (before.match(re) || []).map(function (s) { return Number(s.slice(1).replace(/,/g, '')); });
  var y = (after.match(re) || []).map(function (s) { return Number(s.slice(1).replace(/,/g, '')); });
  if (x.length !== y.length) return Infinity;
  var gap = 0;
  x.forEach(function (v, i) { gap = Math.max(gap, Math.abs(v - y[i])); });
  return gap;
}

function grid(tools) { return shared.grid(tools); }

if (require.main === module) {
  var args = process.argv.slice(2);
  if (args[0] === '--compare') {
    var res = shared.compare(JSON.parse(fs.readFileSync(args[1], 'utf8')), JSON.parse(fs.readFileSync(args[2], 'utf8')));
    var big = {};
    res.rows.forEach(function (r) {
      r.gap = 0;
      r.changed.forEach(function (c) { r.gap = Math.max(r.gap, poundGap(c.before, c.after)); });
      if (r.gap > 0.01) big[r.tool] = (big[r.tool] || 0) + 1;
    });
    var md = ['# ' + (args[4] || 'Savings, debt and mortgage tools on the money engine: figures before and after Q48'), '',
      'Every grid point (scripts/money-tools-baseline.js) where the text a tool shows changed' + (args[4] ? '' : ', after the tools were moved onto /assets/money-engine.js') + '. "Largest £ change" pairs the pound figures in order.', '',
      '| Tool | Grid points changed | Of which a £ figure moved by more than £0.01 |', '|---|---|---|'];
    Object.keys(res.counts).forEach(function (t) { md.push('| ' + t + ' | ' + res.counts[t] + ' | ' + (big[t] || 0) + ' |'); });
    md.push('');
    if (!res.rows.length) md.push('No figure changed.');
    res.rows.forEach(function (r) {
      md.push('## ' + r.tool + ' ' + JSON.stringify(r.point), '', 'Largest £ change: ' + (r.gap === Infinity ? 'figures added or removed' : '£' + r.gap.toFixed(2)), '');
      r.changed.forEach(function (c) {
        shared.moved(c.before, c.after).slice(0, 12).forEach(function (f) { md.push('- `' + c.id + '`: …' + f.label + ' **' + f.before + '** → **' + f.after + '** ' + f.next + '…'); });
      });
      md.push('');
    });
    fs.writeFileSync(args[3], md.join('\n') + '\n');
    console.log(JSON.stringify(res.counts), 'over £0.01:', JSON.stringify(big));
  } else {
    var file = args[0] || path.join(__dirname, '..', 'docs', 'audits', 'money-tools-baseline.json');
    var g = grid(TOOLS);
    var errors = g.filter(function (x) { return x.shown.error; });
    fs.writeFileSync(file, JSON.stringify(g, null, 1) + '\n');
    console.log(g.length + ' grid points written to ' + file + (errors.length ? '; ' + errors.length + ' raised an error, first: ' + errors[0].tool + ' ' + errors[0].shown.error : ''));
  }
}

module.exports = { TOOLS: TOOLS, NOW: NOW, DEBT_SETS: DEBT_SETS, grid: grid, poundGap: poundGap };
