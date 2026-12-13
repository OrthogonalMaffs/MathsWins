#!/usr/bin/env node
/* Runs every options tool (/assets/options-tools.js) in Node on many inputs and
 * checks that each line of working it shows gives the result it shows, with
 * the same check the lesson pages use (scripts/working-check.js). Valid inputs
 * must give working, not an error. Known figures are checked line by line.
 *
 * The tools run unchanged, with tool-numbers.js, lesson-tools.js and
 * options-engine.js, in the shared stand-in for the page
 * (scripts/tool-harness.js). No network, no browser.
 *
 *   node scripts/test-options-tools.js
 */
'use strict';
var workingProblems = require('./working-check.js').workingProblems;
var BUILD_TOOLS = require('./build-lessons.js').TOOLS;
var TOOLS = Object.keys(BUILD_TOOLS).filter(function (name) { return BUILD_TOOLS[name].scripts.indexOf('/assets/options-tools.js') !== -1; });
var use = require('./tool-harness.js').load(['assets/tool-numbers.js', 'assets/lesson-tools.js', 'assets/options-engine.js', 'assets/options-tools.js'], TOOLS).use;

var failures = [], checked = 0, runs = 0, ran = {};
function record(tool, values, choices, r, mustWork) {
  runs++; ran[tool] = true;
  if (r.error && mustWork) { failures.push(tool + ' ' + JSON.stringify(values) + ' ' + JSON.stringify(choices) + ': refused valid input: ' + r.error); return; }
  var w = workingProblems(r.lines);
  checked += w.checked;
  w.problems.forEach(function (p) { failures.push(tool + ' ' + JSON.stringify(values) + ' ' + JSON.stringify(choices) + ': ' + p); });
}
var seed = 29;
function rnd(m) { seed = (seed * 16807) % 2147483647; return Math.floor(seed / 2147483647 * m); }
function pick(a) { return a[rnd(a.length)]; }
function has(r, want) { if (r.lines.join('\n').indexOf(want) === -1) failures.push('missing "' + want + '" in ' + JSON.stringify(r.lines)); }
function refuses(tool, list, choices) { list.forEach(function (v) { runs++; if (!use(tool, v, choices || []).error) failures.push(tool + ' ' + JSON.stringify(v) + ': accepted an input it should refuse'); }); }

if (TOOLS.indexOf('optpayoff') !== -1) {
  for (var i = 0; i < 800; i++) {
    var c = [pick(['call', 'put']), pick(['buy', 'sell'])];
    var v = [pick(['100', '40', '1,250.50', '0.75', '99.99']), pick(['0', '4', '0.35', '12.5', '30']), pick(['0', '82', '100', '115', '0.5', '2,000', '99.99', '40'])];
    var r = use('optpayoff', v, c);
    record('optpayoff', v, c, r, !(c[0] === 'put' && Number(v[1]) >= Number(v[0].replace(/,/g, ''))));
  }
  var p1 = use('optpayoff', ['100', '4', '115'], ['call', 'buy']);
  has(p1, 'Payoff: £115.00 − £100.00 = £15.00'); has(p1, 'Profit: £15.00 − £4.00 = £11.00'); has(p1, 'Break-even: £100.00 + £4.00 = £104.00'); has(p1, 'Most it can make: no limit');
  var p2 = use('optpayoff', ['100', '4', '82'], ['put', 'sell']);
  has(p2, 'Payoff: £100.00 − £82.00 = £18.00'); has(p2, 'Profit: £4.00 − £18.00 = −£14.00'); has(p2, 'Break-even: £100.00 − £4.00 = £96.00'); has(p2, 'Most it can lose: £100.00 − £4.00 = £96.00');
  has(use('optpayoff', ['100', '4', '95'], ['call', 'sell']), 'Payoff: nothing; not exercised');
  refuses('optpayoff', [['0', '4', '100'], ['100', '-1', '100'], ['100', '4.001', '100'], ['100', '4', 'a'], ['100.123', '4', '100']], ['call', 'buy']);
  refuses('optpayoff', [['100', '100', '50'], ['100', '120', '50']], ['put', 'buy']);
}
if (TOOLS.indexOf('optrange') !== -1) {
  for (var j = 0; j < 600; j++) {
    var v2 = [pick(['100', '42', '1', '12.34', '2,500', '999,999.99']), pick(['1', '15', '20', '30', '45.5', '80', '200']), pick(['1', '3', '6', '7', '12', '18', '120']), pick(['1', '2', '3', '4'])];
    record('optrange', v2, [], use('optrange', v2, []), true);
  }
  var g = use('optrange', ['100', '30', '12', '1'], []);
  has(g, 'High: £100.00 × 1.3499 = £134.99'); has(g, 'Low: £100.00 ÷ 1.3499 = £74.08'); has(g, 'Share inside: 68.27%');
  has(use('optrange', ['100', '30', '3', '1'], []), 'Spread: 30% × 0.5000 = 15.00%');
  refuses('optrange', [['0', '30', '12', '1'], ['100', '0.5', '12', '1'], ['100', '30.25', '12', '1'], ['100', '201', '12', '1'], ['100', '30', '0', '1'], ['100', '30', '1.5', '1'], ['100', '30', '121', '1'], ['100', '30', '12', '0'], ['100', '30', '12', '5']]);
}
if (TOOLS.indexOf('optbinom') !== -1) {
  for (var k = 0; k < 1500; k++) {
    var c3 = [pick(['call', 'put'])];
    var v3 = [pick(['100', '42', '1', '7', '250', '9,999']), pick(['100', '40', '95.5', '0.01', '120', '7.77']), pick(['1', '5', '10', '20', '33', '100']), pick(['1', '5', '10', '20', '33', '99']), pick(['0', '0.5', '1', '0.25', '2.75']), pick(['1', '1', '1', '2', '3', '10', '100'])];
    var up = Number(v3[2]), rate = Number(v3[4]);
    record('optbinom', v3, c3, use('optbinom', v3, c3), rate < up);
  }
  var b = use('optbinom', ['100', '100', '20', '20', '0.5', '1'], ['call']);
  has(b, '= 0.5000'); has(b, 'Shares cost: 0.5000 × £100 = £50.00'); has(b, '(0.5000 × £80.00 − £0.00) ÷ 1.0050'); has(b, '= £39.80'); has(b, 'Price: £50.00 − £39.80 = £10.20'); has(b, '= 0.5125');
  has(use('optbinom', ['100', '100', '20', '20', '0.5', '2'], ['call']), 'Price after 2 steps back: £11.44');
  var bp = use('optbinom', ['100', '100', '20', '20', '0.5', '1'], ['put']);
  has(bp, 'Price: −£50.00 + £59.70 = £9.70');
  refuses('optbinom', [['0', '100', '20', '20', '0.5', '1'], ['100.5', '100', '20', '20', '0.5', '1'], ['100', '0', '20', '20', '0.5', '1'], ['100', '100', '0', '20', '0.5', '1'], ['100', '100', '20.5', '20', '0.5', '1'], ['100', '100', '20', '100', '0.5', '1'], ['100', '100', '20', '20', '25', '1'], ['100', '100', '20', '20', '0.5', '0'], ['100', '100', '20', '20', '0.5', '2001']], ['call']);
}

var BS_VALUES = function () {
  var S = pick(['100', '42', '49', '1', '12.34', '2,500', '999,999.99', '80', '120']), n = Number(S.replace(/,/g, ''));
  var K = pick([S, String(Math.round(n * 0.85 * 100) / 100), String(Math.round(n * 1.2 * 100) / 100), String(Math.round(n * 0.101 * 100) / 100), String(Math.round(n * 9.9 * 100) / 100), String(Math.round(n * 1.03 * 100) / 100)]);
  return [S, K,
    pick(['1', '3', '5', '6', '12', '24', '60']), pick(['1', '15', '20', '25.5', '45', '80', '200']), pick(['0', '4', '5', '0.25', '10', '20'])];
};
if (TOOLS.indexOf('bsprice') !== -1) {
  for (var q = 0; q < 1500; q++) {
    var c4 = [pick(['call', 'put'])], v4 = BS_VALUES();
    record('bsprice', v4, c4, use('bsprice', v4, c4), true);
  }
  var bs = use('bsprice', ['100', '100', '3', '20', '4'], ['call']);
  has(bs, '= 0.1500'); has(bs, 'd₂: 0.1500 − 0.1000 = 0.0500'); has(bs, 'N(d₁): N(0.1500) = 0.5596'); has(bs, '= £4.49'); has(bs, '= £3.49');
  var bsHull = use('bsprice', ['42', '40', '6', '20', '10'], ['call']);
  has(bsHull, '= £4.76'); has(bsHull, '= £0.81');
  refuses('bsprice', [['0', '100', '3', '20', '4'], ['100', '0', '3', '20', '4'], ['100', '100', '0', '20', '4'], ['100', '100', '2.5', '20', '4'], ['100', '100', '61', '20', '4'], ['100', '100', '3', '0.5', '4'], ['100', '100', '3', '20.25', '4'], ['100', '100', '3', '20', '21'], ['100', '100', '3', '20', '4.001'], ['100.001', '100', '3', '20', '4'], ['100', '9.99', '3', '20', '4'], ['100', '1,000.01', '3', '20', '4']], ['call']);
}
if (TOOLS.indexOf('optdelta') !== -1) {
  for (var q5 = 0; q5 < 1200; q5++) {
    var c5 = [pick(['call', 'put'])], v5 = BS_VALUES();
    v5.push(pick(['1', '-1', '5', '-5', '0.5', '-0.25', '12.34']), pick(['1', '100', '1,000', '7', '1,000,000']));
    var S5 = Number(v5[0].replace(/,/g, '')), mv5 = Number(v5[5]);
    record('optdelta', v5, c5, use('optdelta', v5, c5), S5 + mv5 > 0 && Math.abs(mv5) <= S5);
  }
  var od = use('optdelta', ['100', '100', '3', '20', '4', '1', '1,000'], ['call']);
  has(od, 'Delta: N(d₁) = 0.55962'); has(od, 'Estimate: 0.55962 × £1.00 = £0.56'); has(od, '= £0.58'); has(od, '= 559.62 shares');
  has(use('optdelta', ['100', '100', '3', '20', '4', '-1', '1,000'], ['put']), 'Delta: N(d₁) − 1 = −0.44038');
  refuses('optdelta', [['100', '100', '3', '20', '4', '0', '1'], ['100', '100', '3', '20', '4', '-100', '1'], ['100', '100', '3', '20', '4', '1.001', '1'], ['100', '100', '3', '20', '4', '1', '0'], ['100', '100', '3', '20', '4', '1', '1.5'], ['100', '100', '3', '20', '4', '1', '1,000,001']], ['call']);
}
if (TOOLS.indexOf('greeks') !== -1) {
  for (var q6 = 0; q6 < 1500; q6++) {
    var c6 = [pick(['call', 'put'])], v6 = BS_VALUES();
    record('greeks', v6, c6, use('greeks', v6, c6), true);
  }
  var gk = use('greeks', ['100', '100', '3', '20', '4'], ['call']);
  has(gk, 'Delta: N(d₁) = 0.5596'); has(gk, '= 0.0394'); has(gk, '= −£0.0273'); has(gk, '= £0.1972'); has(gk, '  £0.1287');
  // Five months, not Hull's 20 weeks: a check that the inputs reach the engine (Hull's Greeks are checked in test-options-engine.js).
  var gh = use('greeks', ['49', '50', '5', '20', '5'], ['call']);
  has(gh, 'Delta: N(d₁) = 0.5277'); has(gh, '= 0.0629');
  refuses('greeks', [['0', '100', '3', '20', '4'], ['100', '100', '0', '20', '4'], ['100', '100', '3', '0', '4'], ['100', '100', '3', '20', '21']], ['put']);
}
TOOLS.forEach(function (name) { if (!ran[name]) failures.push(name + ': no inputs are run for this tool in scripts/test-options-tools.js'); });
if (failures.length) {
  console.error('Options tools: working that does not give the result shown, or valid input refused:\n  ' + failures.slice(0, 25).join('\n  ') + (failures.length > 25 ? '\n  …and ' + (failures.length - 25) + ' more' : ''));
  process.exit(1);
}
console.log('options tools: ' + TOOLS.join(', ') + ' run on ' + runs + ' inputs; ' + checked + ' line(s) of working give the result shown');
