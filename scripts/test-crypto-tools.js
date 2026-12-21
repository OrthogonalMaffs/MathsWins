#!/usr/bin/env node
/* Runs every crypto tool (/assets/crypto-tools.js) in Node on many inputs and
 * checks that each line of working it shows gives the result it shows, with
 * the same check the lesson pages use (scripts/working-check.js). Valid inputs
 * must give working, not an error. Known figures are checked line by line.
 *
 * The tools run unchanged, with tool-numbers.js, lesson-tools.js and
 * crypto-engine.js, in the shared stand-in for the page
 * (scripts/tool-harness.js). No network, no browser.
 *
 *   node scripts/test-crypto-tools.js
 */
'use strict';
var workingProblems = require('./working-check.js').workingProblems;
var BUILD_TOOLS = require('./build-lessons.js').TOOLS;
var TOOLS = Object.keys(BUILD_TOOLS).filter(function (name) { return BUILD_TOOLS[name].scripts.indexOf('/assets/crypto-tools.js') !== -1; });
var use = require('./tool-harness.js').load(['assets/tool-numbers.js', 'assets/lesson-tools.js', 'assets/crypto-engine.js', 'assets/crypto-tools.js'], TOOLS).use;

var failures = [], checked = 0, runs = 0, ran = {};
function record(tool, values, choices, mustWork) {
  var r = use(tool, values, choices);
  runs++; ran[tool] = true;
  if (r.error && mustWork) { failures.push(tool + ' ' + JSON.stringify(values) + ': refused valid input: ' + r.error); return r; }
  var w = workingProblems(r.lines);
  checked += w.checked;
  w.problems.forEach(function (p) { failures.push(tool + ' ' + JSON.stringify(values) + ' ' + JSON.stringify(choices) + ': ' + p); });
  return r;
}
var seed = 29;
function rnd(m) { seed = (seed * 16807) % 2147483647; return Math.floor(seed / 2147483647 * m); }
function pick(a) { return a[rnd(a.length)]; }
function has(r, want) { if ((r.lines.join('\n') + '\n' + r.text).indexOf(want) === -1) failures.push('missing "' + want + '" in ' + JSON.stringify(r.lines)); }
function refuses(tool, list, choices) { list.forEach(function (v) { runs++; if (!use(tool, v, choices || []).error) failures.push(tool + ' ' + JSON.stringify(v) + ': accepted an input it should refuse'); }); }

if (TOOLS.indexOf('chaincost') !== -1) {
  for (var i = 0; i < 400; i++) {
    var v = [pick(['200', '50', '1,000', '12.34', '5,000', '100,000']), pick(['0', '0.5', '5', '12.34', '20']), pick(['1', '0.5', '2.25', '10']), pick(['3,000', '1.23', '65,432.10', '0.5']), pick(['1,500', '100', '0.25', '20,000']), pick(['100', '110', '150', '175', '1000'])];
    if (Number(v[1]) >= Number(v[0].replace(/,/g, ''))) continue;
    record('chaincost', v, [], true);
  }
  var cc = record('chaincost', ['200', '5', '1', '3,000', '1,500', '150'], [], true);
  has(cc, 'Both ways: 2 × $5.00 ÷ $200.00 = 5.00%'); has(cc, '= 5.13%'); has(cc, 'Liquidation price: $1,500.00 × 150% ÷ 1 = $2,250.00'); has(cc, 'Fall to it: 1 − $2,250.00 ÷ $3,000.00 = 25.00%');
  has(record('chaincost', ['200', '5', '1', '2,000', '1,500', '150'], [], true), 'already below the threshold');
  refuses('chaincost', [['0', '5', '1', '3000', '1500', '150'], ['200', '200', '1', '3000', '1500', '150'], ['200', '5', '0', '3000', '1500', '150'], ['200', '5', '1', '0', '1500', '150'], ['200', '5', '1', '3000', '0', '150'], ['200', '5', '1', '3000', '1500', '99'], ['200', '5', '1', '3000', '1500', '150.5'], ['200.123', '5', '1', '3000', '1500', '150']]);
}
if (TOOLS.indexOf('cryptovol') !== -1) {
  for (var j = 0; j < 400; j++) {
    var v2 = [pick(['0.5', '1', '2.25', '3.5', '5', '12.34']), pick(['1', '7', '252', '365', '366']), pick(['0.5', '1', '2', '3', '4.5', '6']), pick(['0.5', '1', '5', '10', '33.3']), pick(['1', '2', '3', '5'])];
    if (Number(v2[3]) * Number(v2[4]) >= 100) continue;
    record('cryptovol', v2, [], true);
  }
  var cv = record('cryptovol', ['3.5', '365', '3', '10', '3'], [], true);
  has(cv, 'A year: 3.5% × 19.105 = 66.87%'); has(cv, 'Such days a year: 365 × 0.270% = 0.99'); has(cv, 'Up then down: 110% × 90% = 99.00%'); has(cv, 'At 3×: 130% × 70% = 91.00%'); has(cv, 'Fifteen such pairs at 3×: 24.30%');
  refuses('cryptovol', [['0', '365', '3', '10', '3'], ['3.5', '0', '3', '10', '3'], ['3.5', '367', '3', '10', '3'], ['3.5', '365', '0', '10', '3'], ['3.5', '365', '3.25', '10', '3'], ['3.5', '365', '3', '0', '3'], ['3.5', '365', '3', '10', '0'], ['3.5', '365', '3', '40', '3']]);
}
if (TOOLS.indexOf('liqprice') !== -1) {
  for (var q = 0; q < 400; q++) {
    var lev = pick(['2', '3', '5', '10', '20', '50', '100', '125']);
    var v3 = [pick(['60,000', '1.5', '3,210.98', '100']), lev, pick(['0', '0.4', '0.5', '0.25']), pick(['1', '3.5', '5.25', '10']), pick(['1', '7', '30', '365'])];
    record('liqprice', v3, [pick(['long', 'short'])], true);
  }
  var lp = record('liqprice', ['60,000', '10', '0.5', '3.5', '7'], ['long'], true);
  has(lp, '£60,000.00 × (1 − 1 ÷ 10 + 0.5%)'); has(lp, '= £54,300.00'); has(lp, 'Fall to it: 1 − £54,300.00 ÷ £60,000.00 = 9.50%'); has(lp, 'Touched within a day (model): 0.43%'); has(lp, 'Touched within 7 days (model): 28.11%');
  var sp = record('liqprice', ['60,000', '10', '0.5', '3.5', '7'], ['short'], true);
  has(sp, '= £65,700.00'); has(sp, 'Rise to it: £65,700.00 ÷ £60,000.00 − 1 = 9.50%');
  refuses('liqprice', [['0', '10', '0.5', '3.5', '7'], ['60000', '1', '0.5', '3.5', '7'], ['60000', '10.5', '0.5', '3.5', '7'], ['60000', '10', '10', '3.5', '7'], ['60000', '10', '0.5', '0', '7'], ['60000', '10', '0.5', '3.5', '0'], ['60000', '201', '0.5', '3.5', '7']], ['long']);
}

if (TOOLS.indexOf('poolloss') !== -1) {
  for (var a4 = 0; a4 < 500; a4++) {
    record('poolloss', [pick(['10,000', '1', '2,500.55', '1,000,000']), pick(['2', '0.5', '1', '1.6', '0.4', '3', '10', '0.0001', '1000', '1.2345']), pick(['0', '0.05', '0.3', '1', '2.5']), pick(['0', '2,000,000', '12,345.67', '100']), pick(['1', '0.5', '100', '0.0001', '12.3456']), pick(['1', '30', '365', '3650'])], [], true);
  }
  var pl = record('poolloss', ['10,000', '2', '0.3', '2,000,000', '1', '30'], [], true);
  has(pl, '= £15,000.00'); has(pl, '= £14,142.14'); has(pl, 'Less than held: £15,000.00 − £14,142.14 = £857.86'); has(pl, 'Loss against holding: 5.72%');
  has(pl, '= £60.00'); has(pl, 'Fees in 30 days: £2,000,000.00 × 0.3% × 1% × 30'); has(pl, '= £1,800.00'); has(pl, 'Fees less the loss: £1,800.00 − £857.86 = £942.14'); has(pl, 'Days of fees to cover the loss: 14.3');
  has(record('poolloss', ['10,000', '0.5', '0.3', '2,000,000', '1', '30'], [], true), 'Loss against holding: 5.72%');
  has(record('poolloss', ['10,000', '2', '0', '2,000,000', '1', '30'], [], true), 'No fees, so nothing covers the loss');
  refuses('poolloss', [['0', '2', '0.3', '2000000', '1', '30'], ['10000', '0', '0.3', '2000000', '1', '30'], ['10000', '2', '11', '2000000', '1', '30'], ['10000', '2', '0.3', '2000000', '0', '30'], ['10000', '2', '0.3', '2000000', '101', '30'], ['10000', '2', '0.3', '2000000', '1', '0'], ['10000', '2', '0.3', '2000000', '1', '1.5'], ['10000.123', '2', '0.3', '2000000', '1', '30']]);
}
if (TOOLS.indexOf('fundcost') !== -1) {
  for (var a5 = 0; a5 < 500; a5++) {
    var cl = pick(['1', '2', '5', '10', '100']);
    record('fundcost', [pick(['10,000', '1', '12,345.67', '1,000,000']), pick(['1', '3', '10', '125']), pick(['0.01', '0.0001', '0.05', '0.1234', '1']), pick(['1', '3', '24']), pick(['1', '7', '30', '365', '3650']), pick(['50,000', '0.01', '1,234.56']), cl, pick(['0', '0.5', '0.25'])], [], true);
  }
  var fc = record('fundcost', ['10,000', '10', '0.01', '3', '365', '50,000', '5', '0.5'], [], true);
  has(fc, 'Margin: £10,000.00 ÷ 10 = £1,000.00'); has(fc, 'A payment: £10,000.00 × 0.01% = £1.00'); has(fc, '0.01% × 3 × 365 = 10.95%'); has(fc, '= £1,095.00');
  has(fc, '0.01% × 3 × 365 × 10 = 109.50%'); has(fc, '1 ÷ (10 × 0.01% × 3) = 333.3'); has(fc, '= £60,000.00'); has(fc, '= £5,475.00'); has(fc, 'Carry yield on the capital: 9.13%'); has(fc, '1 ÷ 5 − 0.5% = 19.50%');
  refuses('fundcost', [['0', '10', '0.01', '3', '365', '50000', '5', '0.5'], ['10000', '0', '0.01', '3', '365', '50000', '5', '0.5'], ['10000', '10', '0', '3', '365', '50000', '5', '0.5'], ['10000', '10', '1.5', '3', '365', '50000', '5', '0.5'], ['10000', '10', '0.01', '0', '365', '50000', '5', '0.5'], ['10000', '10', '0.01', '3', '0', '50000', '5', '0.5'], ['10000', '10', '0.01', '3', '365', '0', '5', '0.5'], ['10000', '10', '0.01', '3', '365', '50000', '5', '20']]);
}
if (TOOLS.indexOf('tokensupply') !== -1) {
  for (var a6 = 0; a6 < 500; a6++) {
    var c6 = pick([1, 100, 1000000, 100000000, 123456789]), m6 = c6 * pick([1, 2, 5, 10]), u6 = Math.floor((m6 - c6) * pick([0, 0.3, 1]));
    record('tokensupply', [pick(['5', '0.0125', '1,234.5', '0.0001']), String(c6), String(m6), String(u6), pick(['1', '20', '100', '1,000', '100,000']), pick(['5', '1', '0.01', '50', '12.34'])], [], true);
  }
  var ts = record('tokensupply', ['5', '100,000,000', '500,000,000', '150,000,000', '100', '5'], [], true);
  has(ts, 'Market value: £5.00 × 100,000,000 = £500,000,000.00'); has(ts, 'Ratio: 500,000,000 ÷ 100,000,000 = 5.00'); has(ts, '= £2.00'); has(ts, 'Less: 1 − 100,000,000 ÷ 250,000,000 = 60.00%');
  has(ts, 'Signals passing by chance: 100 × 5% = 5.00'); has(ts, 'At least one passes: 99.41%');
  // A chance that is not certain is never shown as 100%.
  has(record('tokensupply', ['5', '100', '500', '0', '100,000', '50'], [], true), 'At least one passes: more than 99.99%');
  refuses('tokensupply', [['0', '100', '500', '0', '100', '5'], ['5', '0', '500', '0', '100', '5'], ['5', '100', '99', '0', '100', '5'], ['5', '100', '500', '401', '100', '5'], ['5', '100', '500', '0', '0', '5'], ['5', '100', '500', '0', '100', '0'], ['5', '100', '500', '0', '100', '51'], ['5', '100.5', '500', '0', '100', '5']]);
}

if (TOOLS.indexOf('forcedsell') !== -1) {
  for (var a7 = 0; a7 < 500; a7++) {
    var co = pick([1000, 2, 37, 123456]), bu = Math.max(1, Math.floor(co / 2 * pick([0.001, 0.01, 0.3, 1]))), ah = Math.floor((co / 2 - bu) * pick([0, 0.001, 0.2, 1]));
    record('forcedsell', [String(co), pick(['3,000,000', '0.01', '12,345.67', '100,000,000']), String(bu), String(ah), pick(['1', '0.5', '0.01', '50']), pick(['2', '1.9', '0.01', '50', '12.34']), pick(['0.1', '0.01', '1', '10', '0.37']),
      pick(['2', '1', '0.5']), pick(['20', '0', '12.5']), pick(['4', '3', '60']), pick(['30', '0', '1']), pick(['7', '7', '100']), pick(['40', '0.01']), pick(['12', '0.02', '99.99']), pick(['50', '0', '1000'])], [], true);
  }
  var fs7 = record('forcedsell', ['1,000', '3,000,000', '10', '8', '1', '2', '0.1', '2', '20', '4', '30', '7', '40', '12', '50'], [], true);
  has(fs7, '= £3,030,303.03'); has(fs7, '= £30,303.03'); has(fs7, 'Average: £30,303.03 ÷ 10 = £3,030.30'); has(fs7, 'Above the pool price: 10 ÷ 990 = 1.01%');
  has(fs7, '  992 × 982 = 974,144'); has(fs7, '= £30,796.27'); has(fs7, '= £493.24'); has(fs7, 'As a share: 15,856 ÷ 974,144 = 1.63%'); has(fs7, '  £30,303.03 × 1% = £303.03');
  has(fs7, 'Round 1: 2% + 0.1% × 20'); has(fs7, '= 4.0%'); has(fs7, 'Round 3: 2% + 0.1% × 90'); has(fs7, '= 11.0%'); has(fs7, 'Not reached: bands at 12%');
  // Ties on large figures: pay × 50% ends in half a penny. The shared check accepts a correct rounding at any size,
  // so the pay is shown at its own two places (crypto's own place-choosing pair, which showed more, is gone).
  has(record('forcedsell', ['2', '99,999,999.99', '1', '0', '50', '2', '0.1', '2', '20', '4', '30', '7', '40', '12', '50'], [], true), '  £99,999,999.99 × 50% = £50,000,000.00');
  has(record('forcedsell', ['2', '96,077,061.31', '1', '0', '50', '2', '0.1', '2', '20', '4', '30', '7', '40', '12', '50'], [], true), '  £96,077,061.31 × 50% = £48,038,530.66');
  has(record('forcedsell', ['1,000', '3,000,000', '10', '8', '1', '1.9', '0.1', '2', '20', '4', '30', '7', '40', '12', '50'], [], true), 'No band reached: the fall stays 1.9%');
  refuses('forcedsell', [['1000', '100000000.01', '10', '8', '1', '2', '0.1', '2', '20', '4', '30', '7', '40', '12', '50'], ['1', '3000000', '10', '8', '1', '2', '0.1', '2', '20', '4', '30', '7', '40', '12', '50'], ['1000', '0', '10', '8', '1', '2', '0.1', '2', '20', '4', '30', '7', '40', '12', '50'], ['1000', '3000000', '0', '8', '1', '2', '0.1', '2', '20', '4', '30', '7', '40', '12', '50'], ['1000', '3000000', '10', '491', '1', '2', '0.1', '2', '20', '4', '30', '7', '40', '12', '50'], ['1000', '3000000', '10', '8', '0', '2', '0.1', '2', '20', '4', '30', '7', '40', '12', '50'], ['1000', '3000000', '10', '8', '1', '0', '0.1', '2', '20', '4', '30', '7', '40', '12', '50'], ['1000', '3000000', '10', '8', '1', '2', '0', '2', '20', '4', '30', '7', '40', '12', '50'], ['1000', '3000000', '10', '8', '1', '2', '0.1', '0', '20', '4', '30', '7', '40', '12', '50'], ['1000.5', '3000000', '10', '8', '1', '2', '0.1', '2', '20', '4', '30', '7', '40', '12', '50']]);
}
if (TOOLS.indexOf('cryptomix') !== -1) {
  for (var a8 = 0; a8 < 500; a8++) {
    record('cryptomix', [pick(['50', '0', '100', '33.33', '12.5']), pick(['70', '0.01', '16', '123.45']), pick(['90', '5', '1000']), pick(['0.8', '0', '1', '0.37']), pick(['30', '2', '1000', '100000']), pick(['80', '0.5', '250']), pick(['0.8', '0', '1', '0.05'])], [], true);
  }
  var cm = record('cryptomix', ['50', '70', '90', '0.8', '30', '80', '0.8'], [], true);
  has(cm, 'First: 0.5 × 0.5 × 0.7 × 0.7 = 0.1225'); has(cm, 'Variance: 0.1225 + 0.2025 + 0.2520 = 0.5770'); has(cm, '= 75.96%'); has(cm, '= 71.85%'); has(cm, '= 71.55%'); has(cm, '= 1.24');
  has(record('cryptomix', ['50', '70', '16', '0.4', '30', '80', '0.8'], [], true), '= 38.90%');
  refuses('cryptomix', [['101', '70', '90', '0.8', '30', '80', '0.8'], ['50', '0', '90', '0.8', '30', '80', '0.8'], ['50', '70', '90', '1.2', '30', '80', '0.8'], ['50', '70', '90', '0.8', '1', '80', '0.8'], ['50', '70', '90', '0.8', '30', '0', '0.8'], ['50', '70', '90', '0.8', '30', '80', '1.5'], ['50', '70', '90', '0.123', '30', '80', '0.8']]);
}
if (TOOLS.indexOf('apycalc') !== -1) {
  for (var a9 = 0; a9 < 500; a9++) {
    record('apycalc', [pick(['100', '0.01', '5', '1000', '12.34']), pick(['1', '4', '12', '52', '365']), pick(['80', '0', '200', '10000', '0.5']), pick(['70', '0', '99.99', '30']), pick(['10,000', '0.01', '1,000,000', '123.45']), pick(['10', '0.01', '1000', '3.5']), pick(['5', '0', '0.01', '1,000'])], [], true);
  }
  var ap = record('apycalc', ['100', '12', '80', '70', '10,000', '10', '5'], [], true);
  has(ap, 'Each payment: 1 + 100% ÷ 12 = 1.083333'); has(ap, '= 2.6130'); has(ap, 'APY: 2.6130 − 1 = 161.30%'); has(ap, '= 171.83%');
  has(ap, '  (1 + 80%) × (1 − 70%) = 0.5400'); has(ap, 'Loss: 1 − 0.5400 = 46.00%'); has(ap, '  1 − 1 ÷ (1 + 80%) = 44.44%');
  has(ap, 'Compounding 3 times a year:'); has(ap, '= £33.70'); has(ap, 'Costs: 3 × £5.00 = £15.00'); has(ap, 'After costs: £33.70 − £15.00 = £18.70');
  has(ap, 'Costs: 365 × £5.00 = £1,825.00'); has(ap, 'Behind: £1,825.00 − £51.56 = £1,773.44');
  refuses('apycalc', [['0', '12', '80', '70', '10000', '10', '5'], ['100', '0', '80', '70', '10000', '10', '5'], ['100', '366', '80', '70', '10000', '10', '5'], ['100', '12', '80', '100', '10000', '10', '5'], ['100', '12', '80', '70', '0', '10', '5'], ['100', '12', '80', '70', '10000', '0', '5'], ['100', '12', '80', '70', '10000', '10', '5.123']]);
}
if (TOOLS.indexOf('fattail') !== -1) {
  for (var a10 = 0; a10 < 500; a10++) {
    record('fattail', [pick(['3.5', '0.01', '1', '50', '12.34']), pick(['100,000', '0.01', '1,000,000,000', '123.45']), pick(['15', '0.01', '100', '5']), pick(['50', '0', '5', '1000']), pick(['5', '0', '50']), pick(['70', '0.5', '1000'])], [], true);
  }
  var ft = record('fattail', ['3.5', '100,000', '15', '50', '5', '70'], [], true);
  has(ft, '  1.644854 × 3.5% = 5.76%'); has(ft, '= £5,756.99'); has(ft, 'Curve height at 1.644854: 0.103136'); has(ft, '= 7.22%'); has(ft, '= 8.14%'); has(ft, '= 9.18%');
  has(ft, '  normal 9.33%, fat-tailed 14.15%'); has(ft, '1 day in 1,000: normal 10.82%, fat-tailed 20.64%'); has(ft, '  normal 0.0033, fat-tailed 0.92'); has(ft, '= 91.8%'); has(ft, 'Growth at Kelly: 25.66% a year'); has(ft, 'At half Kelly: 20.50% a year');
  refuses('fattail', [['0', '100000', '15', '50', '5', '70'], ['51', '100000', '15', '50', '5', '70'], ['3.5', '0', '15', '50', '5', '70'], ['3.5', '100000', '0', '50', '5', '70'], ['3.5', '100000', '15', '50', '5', '0'], ['3.5', '100000', '15', '50.123', '5', '70']]);
}

// The liquidation tool states the UK ban where it teaches leverage.
var src = require('fs').readFileSync(require('path').join(__dirname, '..', 'assets', 'crypto-tools.js'), 'utf8');
if (!/banned the sale of crypto-derivatives to retail consumers since 6 January 2021/.test(src)) failures.push('liqprice: the help text must state the FCA ban on crypto-derivatives for UK retail consumers from 6 January 2021');

// The APY calculator page mounts the apycalc tool, and its worked examples, from Module 9, are written by
// hand: every figure must be what the engine gives.
(function () {
  var Kc = require('../assets/crypto-engine.js'), N = require('../assets/tool-numbers.js'), page = require('./free-tool-page.js').freeToolPageProblems;
  function pc(x, n) { return N.decimals(x * 100, n) + '%'; }
  function pounds(x) { return '£' + N.nearest(x).toLocaleString('en-GB'); }
  var best = Kc.bestCompounding(10000, 0.1, 5, 365), y3 = Math.pow(1 + 0.1 / 3, 3), y365 = Math.pow(1 + 0.1 / 365, 365);
  var tok = 1 + Kc.tokenReturn(0.8, -0.7);
  failures.push.apply(failures, page('apy-calculator', 'apycalc', [
    'A year: 1.083333 to the power 12\n= ' + N.decimals(Math.pow(1 + 1 / 12, 12), 4) + '\nAPY: ' + N.decimals(Math.pow(1 + 1 / 12, 12), 4) + ' − 1 = ' + pc(Kc.apy(1, 12), 2),
    'Paid daily it is ' + pc(Kc.apy(1, 365), 2) + ', and however often it is paid it never passes e to the power APR, less 1: ' + pc(Kc.apyLimit(1), 2),
    '  (1 + 80%) × (1 − 70%) = ' + N.decimals(tok, 2) + '\nLoss: 1 − ' + N.decimals(tok, 2) + ' = ' + pc(1 - tok, 0) + '\nFall that wipes out the yield:\n  1 − 1 ÷ (1 + 80%)\n= ' + pc(Kc.breakEvenFall(0.8), 2),
    '  £10,000 × (' + N.decimals(y3, 6) + ' − 1 − 10%)\n= ' + pounds(10000 * (y3 - 1.1)) + '\nCosts: 3 × £5 = £15\nAfter costs: ' + pounds(10000 * (y3 - 1.1)) + ' − £15\n= ' + pounds(best.gain),
    '  £10,000 × (' + N.decimals(y365, 6) + ' − 1 − 10%)\n= ' + pounds(10000 * (y365 - 1.1)) + '\nCosts: 365 × £5 = £1,825\nBehind: £1,825 − ' + pounds(10000 * (y365 - 1.1)) + '\n= ' + pounds(-Kc.compoundGain(10000, 0.1, 365, 5)),
    'compounding ' + best.n + ' times a year leaves the most at these figures, ' + pounds(best.gain),
    // The FAQ
    '100% APR paid monthly is ' + pc(Kc.apy(1, 12), 2) + ' APY',
    best.n + ' times a year leaves the most, ' + pounds(best.gain) + ' over simple interest'
  ]));
  if (best.n !== 3) failures.push('apy-calculator: the page says 3 compoundings a year leave the most on £10,000 at 10% with £5 each');
})();

TOOLS.forEach(function (name) { if (!ran[name]) failures.push(name + ': no inputs are run for this tool in scripts/test-crypto-tools.js'); });
if (failures.length) {
  console.error('Crypto tools: working that does not give the result shown, or valid input refused:\n  ' + failures.slice(0, 25).join('\n  ') + (failures.length > 25 ? '\n  …and ' + (failures.length - 25) + ' more' : ''));
  process.exit(1);
}
console.log('crypto tools: ' + TOOLS.join(', ') + ' run on ' + runs + ' inputs; ' + checked + ' line(s) of working give the result shown');
