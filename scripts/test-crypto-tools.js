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

// The liquidation tool states the UK ban where it teaches leverage.
var src = require('fs').readFileSync(require('path').join(__dirname, '..', 'assets', 'crypto-tools.js'), 'utf8');
if (!/banned the sale of crypto-derivatives to retail consumers since 6 January 2021/.test(src)) failures.push('liqprice: the help text must state the FCA ban on crypto-derivatives for UK retail consumers from 6 January 2021');

TOOLS.forEach(function (name) { if (!ran[name]) failures.push(name + ': no inputs are run for this tool in scripts/test-crypto-tools.js'); });
if (failures.length) {
  console.error('Crypto tools: working that does not give the result shown, or valid input refused:\n  ' + failures.slice(0, 25).join('\n  ') + (failures.length > 25 ? '\n  …and ' + (failures.length - 25) + ' more' : ''));
  process.exit(1);
}
console.log('crypto tools: ' + TOOLS.join(', ') + ' run on ' + runs + ' inputs; ' + checked + ' line(s) of working give the result shown');
