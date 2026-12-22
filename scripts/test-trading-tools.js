#!/usr/bin/env node
/* Runs every trading tool (/assets/trading-tools.js) in Node on many inputs and
 * checks that each line of working it shows gives the result it shows, with
 * the same check the lesson pages use (scripts/working-check.js). Valid inputs
 * must give working, not an error. Known figures are checked line by line.
 *
 * The tools run unchanged, with tool-numbers.js, lesson-tools.js and
 * trading-engine.js, in the shared stand-in for the page
 * (scripts/tool-harness.js). No network, no browser.
 *
 *   node scripts/test-trading-tools.js
 */
'use strict';
var workingProblems = require('./working-check.js').workingProblems;
var BUILD_TOOLS = require('./build-lessons.js').TOOLS;
var TOOLS = Object.keys(BUILD_TOOLS).filter(function (name) { return BUILD_TOOLS[name].scripts.indexOf('/assets/trading-tools.js') !== -1; });
var use = require('./tool-harness.js').load(['assets/tool-numbers.js', 'assets/lesson-tools.js', 'assets/trading-engine.js', 'assets/trading-tools.js'], TOOLS).use;

var failures = [], checked = 0, runs = 0, ran = {};
function record(tool, values, r, mustWork) {
  runs++; ran[tool] = true;
  if (r.error && mustWork) { failures.push(tool + ' ' + JSON.stringify(values) + ': refused valid input: ' + r.error); return; }
  var w = workingProblems(r.lines);
  checked += w.checked;
  w.problems.forEach(function (p) { failures.push(tool + ' ' + JSON.stringify(values) + ': ' + p); });
}
var seed = 23;
function rnd(m) { seed = (seed * 16807) % 2147483647; return Math.floor(seed / 2147483647 * m); }
function pick(a) { return a[rnd(a.length)]; }
function has(r, want) { if (r.lines.join('\n').indexOf(want) === -1) failures.push('missing "' + want + '" in ' + JSON.stringify(r.lines)); }
function refuses(tool, list) { list.forEach(function (v) { runs++; if (!use(tool, v, []).error) failures.push(tool + ' ' + JSON.stringify(v) + ': accepted an input it should refuse'); }); }

if (TOOLS.indexOf('tradecost') !== -1) {
  for (var i = 0; i < 400; i++) {
    var v = [pick(['1', '0.1', '0.25', '2', '10', '100', '0.01']), pick(['0.1', '0.6', '1', '1.2', '2.5', '15']), pick(['1.27', '1.25', '1.3456', '0.9', '2']), pick(['1', '20', '100', '333', '10,000']), pick(['1', '500', '10,000', '12,345.67']), pick(['1', '2', '5', '10', '20', '30'])];
    record('tradecost', v, use('tradecost', v, []), true);
  }
  var tc = use('tradecost', ['1', '1.2', '1.27', '100', '10,000', '30'], []);
  has(tc, 'Pip value: 1 × 100,000 × 0.0001 = $10.00'); has(tc, '1.2 × $10.00 ÷ 1.27 = £9.45'); has(tc, '100 × 1.2 × $10.00 ÷ 1.27 = £944.88');
  has(tc, 'Margin: £10,000.00 ÷ 30 = £333.33'); has(tc, 'Margin gone after a move of: 1 ÷ 30 = 3.33%'); has(tc, 'FCA close-out after: 50% ÷ 30 = 1.67%');
  refuses('tradecost', [['0', '1', '1.27', '1', '1', '1'], ['1', '0', '1.27', '1', '1', '1'], ['1', '1.25', '1.27', '1', '1', '1'], ['1', '1', '0', '1', '1', '1'], ['1', '1', '1.27', '1.5', '1', '1'], ['1', '1', '1.27', '1', '0', '1'], ['1', '1', '1.27', '1', '1', '31'], ['1', '1', '1.27', '1', '1', '0.5']]);
}
if (TOOLS.indexOf('rr') !== -1) {
  for (var j = 0; j < 500; j++) {
    var v2 = [pick(['1', '25', '33', '35', '45', '50', '55', '70', '99']), pick(['0.33', '0.5', '1', '1.5', '2', '3', '10']), pick(['0', '1', '2.5', '10', '0.75']), pick(['1', '50', '100', '250.5']), pick(['1', '20', '100', '500', '10,000']), pick(['1', '3', '5', '10', '20'])];
    record('rr', v2, use('rr', v2, []), true);
  }
  var a = use('rr', ['70', '0.33', '0', '1', '100', '10'], []);
  var b = use('rr', ['35', '3', '0', '1', '100', '10'], []);
  has(b, '35% × 3 − 65% − 0% = 0.40'); has(b, '100 × £1.00 × 0.40 = £40.00');
  has(use('rr', ['55', '2', '0', '100', '500', '10'], []), '(1 + 0%) ÷ (1 + 2) = 33.33%');
  has(use('rr', ['45', '2', '0', '100', '500', '10'], []), '10 losses in a row in 500 trades: 43.32%');
  record('rr', ['a'], a, true);
  refuses('rr', [['0', '2', '0', '1', '1', '1'], ['100', '2', '0', '1', '1', '1'], ['55.5', '2', '0', '1', '1', '1'], ['55', '0', '0', '1', '1', '1'], ['55', '2.123', '0', '1', '1', '1'], ['55', '2', '-1', '1', '1', '1'], ['55', '2', '0', '0', '1', '1'], ['55', '2', '0', '1', '1.5', '1'], ['55', '2', '0', '1', '1', '0']]);
}
if (TOOLS.indexOf('possize') !== -1) {
  for (var q = 0; q < 200; q++) {
    var v3 = [pick(['1,000', '10,000', '2,500.50']), pick(['30', '45', '50', '55', '60', '70']), pick(['0.5', '1', '2', '3']), pick(['0.1', '1', '2', '10', '25', '32.5', '65']), pick(['1', '50', '300', '1,000']), pick(['1', '5', '10'])];
    record('possize', v3, use('possize', v3, []), true);
  }
  var sz = use('possize', ['10,000', '55', '2', '10', '300', '5'], []);
  has(sz, 'Kelly: 55% − 45% ÷ 2 = 32.50%'); has(sz, '5 losses at 10% of what is left: £5,904.90'); has(sz, '5 losses at a fixed £1,000.00: £5,000.00'); has(sz, 'Halved at some point in 300 trades: 1.78%');
  refuses('possize', [['0', '55', '2', '10', '300', '5'], ['10000', '55', '2', '0', '300', '5'], ['10000', '55', '2', '10.25', '300', '5'], ['10000', '55', '2', '10', '1001', '5'], ['10000', '55', '2', '10', '300', '0']]);
}

if (TOOLS.indexOf('tradeedge') !== -1) {
  for (var e1 = 0; e1 < 300; e1++) { var ve = [pick(['10', '30', '45', '50', '55', '70']), pick(['50', '100', '200', '333.33']), pick(['50', '100', '150.5']), pick(['0', '1', '10', '2.5']), pick(['1', '20', '100', '1,000'])]; record('tradeedge', ve, use('tradeedge', ve, []), true); }
  var te = use('tradeedge', ['45', '200', '100', '10', '100'], []);
  has(te, '45% × £200.00 − 55% × £100.00 − £10.00'); has(te, '= £25.00'); has(te, 'Spread of one trade: £149.25'); has(te, 'Standard error after 100: £14.92'); has(te, 'Trades needed for two: 143');
  refuses('tradeedge', [['0', '200', '100', '10', '100'], ['45.5', '200', '100', '10', '100'], ['45', '0', '100', '10', '100'], ['45', '200', '100', '-1', '100'], ['45', '200', '100', '10', '0']]);
}
if (TOOLS.indexOf('survivors') !== -1) {
  for (var s1 = 0; s1 < 100; s1++) { var vs = [pick(['1', '50', '1,000', '100,000']), pick(['1', '3', '5', '10', '20']), pick(['10', '45', '50', '60', '99'])]; record('survivors', vs, use('survivors', vs, []), true); }
  var sv = use('survivors', ['1,000', '5', '50'], []);
  has(sv, 'Expected: 1,000 × 50%⁵ = 31.3'); has(sv, 'At least one: more than 99.99%');
  // The input that stopped Q18's second run: a chance far too small to show as a plain operand. The working uses the typed figures.
  var svTiny = use('survivors', ['1,000', '10', '1'], []); record('survivors', ['1,000', '10', '1'], svTiny, true);
  has(svTiny, 'One trader, every year: less than 0.0001%'); has(svTiny, 'Expected: 1,000 × 1%¹⁰ = 0.0'); has(svTiny, 'At least one: less than 0.01%');
  refuses('survivors', [['0', '5', '50'], ['1000', '0', '50'], ['1000', '5', '0'], ['1000', '5', '50.5']]);
}
if (TOOLS.indexOf('drawdown') !== -1) {
  for (var d1 = 0; d1 < 120; d1++) { var vd = [pick(['30', '45', '50', '55']), pick(['1', '1.5', '2', '3']), pick(['0.5', '1', '2', '5']), pick(['10', '100', '500', '1,000']), pick(['5', '10', '20', '30', '50'])]; record('drawdown', vd, use('drawdown', vd, []), true); }
  var dd = use('drawdown', ['45', '1.5', '2', '1,000', '20'], []);
  has(dd, 'Expectancy per £1 risked: 45% × 1.5 − 55% = 0.125'); has(dd, 'Falls 20% at some point in 1,000 trades: 18.50%'); has(dd, 'Gain to get back: 1 ÷ (1 − 20%) − 1 = 25.00%');
  refuses('drawdown', [['45', '1.5', '2', '1001', '20'], ['45', '1.5', '0', '100', '20'], ['45', '1.5', '2', '100', '0'], ['45', '1.5', '2', '100', '20.5']]);
}

if (TOOLS.indexOf('stopsize') !== -1) {
  for (var z = 0; z < 600; z++) {
    var vz = [pick(['10,000', '2,500.50', '500', '1,000,000', '0.01']), pick(['1', '2', '0.5', '0.25', '10', '100']), pick(['250', '1.2345', '0.00052', '7,500', '31.6', '19.99']), pick(['240', '1.23', '0.0005', '7,560', '33', '20.01', '1.2346']), pick(['1', '1', '2', '0.1', '10', '0.0001'])];
    if (vz[2].replace(/,/g, '') === vz[3].replace(/,/g, '')) continue;
    var rz = use('stopsize', vz, []);
    // More than a million million units is refused on purpose (binary error would reach the units shown).
    record('stopsize', vz, rz, !(rz.error && /million million/.test(rz.error)));
  }
  var st = use('stopsize', ['10,000', '1', '250', '240', '1'], []);
  has(st, 'Amount at risk: 1% × £10,000 = £100.00'); has(st, '  250 − 240 = 10'); has(st, '  1% × £10,000 ÷ (10 × £1)'); has(st, '= 10.0000');
  has(st, '  10 × 10 × £1 = £100.00'); has(st, '  10 × £1 × 250 = £2,500.00');
  var sh = use('stopsize', ['5,000', '2', '1.2345', '1.2390', '10'], []);
  has(sh, '  1.2390 − 1.2345 = 0.0045'); has(sh, '= 2222.2222'.replace('2222.2222', '2,222.2222')); has(sh, 'Whole units, rounded down: 2,222'); has(sh, '  2,222 × 0.0045 × £10 = £99.99');
  if (sh.text.indexOf('A sell at 1.2345') === -1) failures.push('stopsize: a stop above the entry is a sell');
  if (st.text.indexOf('A buy at 250') === -1) failures.push('stopsize: a stop below the entry is a buy');
  var tiny = use('stopsize', ['100', '1', '500', '400', '1'], []); record('stopsize', ['100', '1', '500', '400', '1'], tiny, true);
  has(tiny, 'Whole units, rounded down: 0');
  if (tiny.text.indexOf('does not cover one whole unit') === -1) failures.push('stopsize: says when the amount does not cover one unit');
  refuses('stopsize', [['0', '1', '250', '240', '1'], ['10000', '0', '250', '240', '1'], ['10000', '101', '250', '240', '1'], ['10000', '1.255', '250', '240', '1'], ['10000', '1', '250', '250', '1'], ['10000', '1', '0', '240', '1'], ['10000', '1', '250', '0', '1'], ['10000', '1', '250', '240', '0'], ['10000', '1', '250', '240', 'x'], ['1000000000', '100', '1.00001', '1', '0.0001']]);
}

// The risk per trade calculator page mounts the possize tool, and its worked examples, from Module 3, are
// written by hand: every figure must be what the engine gives.
(function () {
  var Tr = require('../assets/trading-engine.js'), N = require('../assets/tool-numbers.js'), page = require('./free-tool-page.js').freeToolPageProblems;
  function pc(x, n) { return N.decimals(x * 100, n) + '%'; }
  function g(f) { return N.decimals(Math.exp(Tr.growth(0.55, 2, f)), 4); }
  var k = Tr.kelly(0.55, 2), fk = Tr.fallChance(0.55, 2, k, 300, 0.5), f10 = Tr.fallChance(0.55, 2, 0.1, 300, 0.5);
  failures.push.apply(failures, page('risk-per-trade-calculator', 'possize', [
    '  £10,000 − 5 × £1,000 = £' + N.decimals(Tr.afterLosses(10000, 5, { amount: 1000 }), 2) + '\nGain to get back:\n  £10,000 ÷ £5,000.00 − 1 = ' + pc(Tr.recoveryGain(0.5), 0),
    '  £10,000 − 5 × £200 = £' + N.decimals(Tr.afterLosses(10000, 5, { amount: 200 }), 2) + '\nGain to get back:\n  £10,000 ÷ £9,000.00 − 1 = ' + pc(Tr.recoveryGain(0.1), 1),
    'five losses leave £5,904.90',
    'Kelly: 55% − 45% ÷ 2 = ' + pc(k, 1) + '\nTypical growth a trade:\n  at 10%: × ' + g(0.1) + '\n  at ' + pc(k, 1) + ' (Kelly): × ' + g(k) + '\n  at 65%: × ' + g(0.65),
    'is ' + pc(fk, 1) + ' risking the Kelly fraction, and ' + pc(f10, 1) + ' risking 10%',
    // The FAQ
    'has a Kelly fraction of ' + pc(k, 1),
    'halves at some point in 300 trades ' + pc(fk, 1) + ' of the time at the Kelly fraction, against ' + pc(f10, 1) + ' at 10%'
  ]));
  if (N.decimals(Tr.afterLosses(10000, 5, { fraction: 0.1 }), 2) !== '5904.90' || Math.abs(2 * k - 0.65) > 1e-12) failures.push('risk-per-trade-calculator: five 10% losses leave £5,904.90, and twice Kelly is 65%');
})();

// The position size calculator page mounts the stopsize tool; its two worked examples (invented
// figures) are written by hand: every figure must be what the engine gives.
(function () {
  var Tr = require('../assets/trading-engine.js'), N = require('../assets/tool-numbers.js'), page = require('./free-tool-page.js').freeToolPageProblems;
  function f(x, d) { var p = N.decimals(x, d).split('.'); return p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (p[1] ? '.' + p[1] : ''); }
  var a = Tr.sizeByStop(20000, 0.01, 42.5, 40), b = Tr.sizeByStop(8000, 0.02, 12.4, 13);
  failures.push.apply(failures, page('position-size-calculator', 'stopsize', [
    '  1% × £20,000 = £' + f(a.amount, 2) + '\nDistance to the stop:\n  42.50 − 40.00 = ' + f(a.distance, 2) + '\nUnits:\n  £' + f(a.amount, 2) + ' ÷ (' + f(a.distance, 2) + ' × £1) = ' + f(a.units, 0) +
      '\nLoss at the stop:\n  ' + f(a.whole.units, 0) + ' × ' + f(a.distance, 2) + ' × £1 = £' + f(a.whole.loss, 2) + '\nValue at entry:\n  ' + f(a.whole.units, 0) + ' × £42.50 = £' + f(a.whole.value, 2),
    '  2% × £8,000 = £' + f(b.amount, 2) + '\nDistance to the stop:\n  13.00 − 12.40 = ' + f(b.distance, 2) + '\nUnits:\n  £' + f(b.amount, 2) + ' ÷ (' + f(b.distance, 2) + ' × £1) = ' + f(b.units, 4) +
      '\nWhole shares, rounded down: ' + f(b.whole.units, 0) + '\nLoss at the stop:\n  ' + f(b.whole.units, 0) + ' × ' + f(b.distance, 2) + ' × £1 = £' + f(b.whole.loss, 2) + '\nValue at entry:\n  ' + f(b.whole.units, 0) + ' × £12.40 = £' + f(b.whole.value, 2),
    'one more share would lose £' + f((b.whole.units + 1) * b.distance, 2),
    // The FAQ
    '£' + f(a.amount, 2) + ' ÷ (' + f(a.distance, 2) + ' × £1) = ' + f(a.units, 0) + ' shares',
    f(b.whole.units, 0) + ' whole shares lose £' + f(b.whole.loss, 2) + ' at the stop, just under the £' + f(b.amount, 2) + ' chosen; ' + f(b.whole.units + 1, 0) + ' would lose £' + f((b.whole.units + 1) * b.distance, 2)
  ]));
  if (a.whole.units !== 80 || b.whole.units !== 266 || b.side !== 'short' || a.side !== 'long') failures.push('position-size-calculator: the examples are a buy of 80 and a sell of 266');
})();

TOOLS.forEach(function (name) { if (!ran[name]) failures.push(name + ': no inputs are run for this tool in scripts/test-trading-tools.js'); });
if (failures.length) {
  console.error('Trading tools: working that does not give the result shown, or valid input refused:\n  ' + failures.slice(0, 25).join('\n  ') + (failures.length > 25 ? '\n  …and ' + (failures.length - 25) + ' more' : ''));
  process.exit(1);
}
console.log('trading tools: ' + TOOLS.join(', ') + ' run on ' + runs + ' inputs; ' + checked + ' line(s) of working give the result shown');
