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

// The liquidation tool states the UK ban where it teaches leverage.
var src = require('fs').readFileSync(require('path').join(__dirname, '..', 'assets', 'crypto-tools.js'), 'utf8');
if (!/banned the sale of crypto-derivatives to retail consumers since 6 January 2021/.test(src)) failures.push('liqprice: the help text must state the FCA ban on crypto-derivatives for UK retail consumers from 6 January 2021');

TOOLS.forEach(function (name) { if (!ran[name]) failures.push(name + ': no inputs are run for this tool in scripts/test-crypto-tools.js'); });
if (failures.length) {
  console.error('Crypto tools: working that does not give the result shown, or valid input refused:\n  ' + failures.slice(0, 25).join('\n  ') + (failures.length > 25 ? '\n  …and ' + (failures.length - 25) + ' more' : ''));
  process.exit(1);
}
console.log('crypto tools: ' + TOOLS.join(', ') + ' run on ' + runs + ' inputs; ' + checked + ' line(s) of working give the result shown');
