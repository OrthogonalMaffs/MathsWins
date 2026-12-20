#!/usr/bin/env node
/* Runs every Premium Bonds tool (/assets/bonds-tools.js) in Node on many
 * inputs and checks that each line of working it shows gives the result it
 * shows, with the same check the lesson pages use (scripts/working-check.js).
 * Valid inputs must give working, not an error, and invalid ones an error. It
 * also checks that each tool shows the engine's and the tax table's figures,
 * and that the Modules' examples come out of the tools as the modules show
 * them.
 *
 * The tools run unchanged, with tool-numbers.js, lesson-tools.js,
 * tax-rates.js and money-engine.js, in the shared stand-in for the page
 * (scripts/tool-harness.js). No network, no browser.
 *
 *   node scripts/test-bonds-tools.js
 */
'use strict';
var workingProblems = require('./working-check.js').workingProblems;
var M = require('../assets/money-engine.js');
var N = require('../assets/tool-numbers.js');
var X = require('./tax-figures.js').loadTax(), PB = X.premiumBonds;

var LESSON_TOOLS = require('./build-lessons.js').TOOLS;
var TOOLS = Object.keys(LESSON_TOOLS).filter(function (name) { return LESSON_TOOLS[name].scripts.indexOf('/assets/bonds-tools.js') !== -1; });
var harness = require('./tool-harness.js').load(['assets/tool-numbers.js', 'assets/lesson-tools.js', 'assets/tax-rates.js', 'assets/money-engine.js', 'assets/bonds-tools.js'], TOOLS);
var use = harness.use;

var failures = [], checked = 0, runs = 0, ran = {};
function record(tool, values, mustWork) {
  var r = use(tool, values);
  runs++; ran[tool] = true;
  var where = tool + ' ' + JSON.stringify(values);
  if (r.error && mustWork) { failures.push(where + ': refused valid input: ' + r.error); return r; }
  if (!r.error && mustWork === false) failures.push(where + ': took input it should refuse');
  var w = workingProblems(r.lines);
  checked += w.checked;
  w.problems.forEach(function (p) { failures.push(where + ': ' + p); });
  return r;
}
function has(tool, r, texts) {
  var all = r.lines.join('\n') + '\n' + r.text;
  texts.forEach(function (t) { if (all.indexOf(t) === -1) failures.push(tool + ': expected "' + t + '" in its output'); });
}
function money(x) { return '£' + N.decimals(x, 2).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
function wholeMoney(x) { return '£' + String(x).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
function pct(x, p) { return N.percent(x, p); }

var HOLDINGS = [PB.minimum, 26, 30, 99, 100, 101, 250, 333, 999, 1000, 1001, 2500, 4999, 5000, 7777, 10000, 12345, 20000, 25000, 33333, 49999, PB.maximum];

// --- Module 2: bondodds ------------------------------------------------------------
HOLDINGS.forEach(function (h) {
  [1, 2, 6, 11, 12, 24, 60, 120].forEach(function (m) {
    var r = record('bondodds', [String(h), String(m)], true), c = M.bondChances(h, PB.odds, m);
    has('bondodds', r, [pct(c.none, 2), pct(c.atLeastOne, 2), N.decimals(c.expected, 3)]);
  });
});
has('bondodds', record('bondodds', ['1000', '12'], true), ['= 12,000', '= 0.571', 'No prize: 56.47%', '= 43.53%']);
has('bondodds', record('bondodds', ['10,000', '12'], true), ['= 120,000', 'No prize: 0.33%', '= 99.67%']);
has('bondodds', record('bondodds', ['50000', '12'], true), ['= 600,000', '28.571']);
[['24', '12'], ['50001', '12'], ['1000.50', '12'], ['abc', '12'], ['1000', '0'], ['1000', '121'], ['1000', '1.5'], ['', '12']].forEach(function (v) { record('bondodds', v, false); });

// --- Module 3: bondspread ----------------------------------------------------------
[PB.minimum, 99, 1000, 3333, 10000, 25000, PB.maximum].forEach(function (h) {
  var r = record('bondspread', [String(h)], true), d = M.bondPrizeDistribution(h, PB, 12);
  has('bondspread', r, ['Median: ' + wholeMoney(d.median), wholeMoney(d.quantile(0.25)) + ' to ' + wholeMoney(d.quantile(0.75)), money(h * PB.prizeFundRate),
    'At least the mean: ' + pct(d.chanceAtLeast(Number(N.decimals(h * PB.prizeFundRate, 2))), 2)]);
});
// The modules' figures: Module 3's medians and chances of at least the mean.
has('bondspread', record('bondspread', ['50000'], true), ['= £2,175.00', 'Median: £1,900', '= 3.80%', 'At least the mean: 31.03%']);
has('bondspread', record('bondspread', ['10000'], true), ['= £435.00', 'Median: £350', '= 3.50%', 'At least the mean: 32.44%']);
has('bondspread', record('bondspread', ['1000'], true), ['= £43.50', 'Median: £0', 'At least the mean: 35.04%']);
[['10'], ['60000'], ['1e3'], ['-100']].forEach(function (v) { record('bondspread', v, false); });

// --- Module 4: bondcompare ---------------------------------------------------------
var RATES = ['0', '0.5', '1', '2.25', '3', '4', '4.5', '4.99', '5', '7.25', '12', '20'];
var OTHER = [0, 5000, 12570, 15000, 17570, 30000, 45000, 50270, 60000, 99999, 100000, 110000, 125140, 125141, 200000];
[100, 1000, 10000, 20000, 33333, PB.maximum].forEach(function (h) {
  RATES.forEach(function (rate) {
    OTHER.forEach(function (o) {
      var r = record('bondcompare', [String(h), rate, String(o)], true);
      var s = X.savingsTax(h * Number(rate) / 100, o);
      has('bondcompare', r, [money(h * Number(rate) / 100 - s.tax), money(h * PB.prizeFundRate)]);
    });
  });
});
// Module 4's examples.
has('bondcompare', record('bondcompare', ['50000', '4.5', '60000'], true), ['= £2,250.00', 'Allowance used (higher rate): £500.00', '£1,750.00 × 40% = £700.00', '= £1,550.00', '= £2,175.00', 'Bonds, median: £1,900']);
has('bondcompare', record('bondcompare', ['50000', '4.5', '30000'], true), ['Allowance used (basic rate): £1,000.00', '£1,250.00 × 20% = £250.00', '= £2,000.00']);
has('bondcompare', record('bondcompare', ['10000', '4.5', '60000'], true), ['= £450.00', 'Tax: £0.00', 'Bonds, median: £350']);
has('bondcompare', record('bondcompare', ['50000', '4.5', '130000'], true), ['Allowance used (additional rate): £0.00', '= £1,237.50']);
[['50000', '21', '60000'], ['50000', '4.555', '60000'], ['50000', '4.5', '-1'], ['50000', 'x', '60000'], ['20', '4.5', '60000']].forEach(function (v) { record('bondcompare', v, false); });

TOOLS.forEach(function (t) { if (!ran[t]) failures.push(t + ' was not run'); });
if (TOOLS.length !== 3) failures.push('expected the three Premium Bonds tools in TOOLS, found ' + TOOLS.join(', '));

if (failures.length) {
  console.error('Premium Bonds tools:\n  ' + failures.slice(0, 40).join('\n  ') + (failures.length > 40 ? '\n  … and ' + (failures.length - 40) + ' more' : ''));
  process.exit(1);
}
console.log('bonds tools: ' + TOOLS.join(', ') + ' run on ' + runs + ' inputs; ' + checked + ' line(s) of working reproduce the result shown; the engine\'s and the tax table\'s figures and the modules\' examples come out');
