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
var O7 = require('../assets/options-engine.js');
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
if (TOOLS.indexOf('impliedvol') !== -1) {
  for (var q7 = 0; q7 < 1200; q7++) {
    var c7 = [pick(['call', 'put'])], v7 = BS_VALUES();
    var S7 = Number(v7[0].replace(/,/g, '')), K7 = Number(v7[1].replace(/,/g, ''));
    // A traded price from the formula at some volatility, so a volatility exists.
    var sig7 = pick([0.08, 0.2, 0.35, 0.9]), p7 = O7.blackScholes(c7[0], S7, K7, Number(v7[4]) / 100, sig7, Number(v7[2]) / 12).price;
    var t7 = (Math.round(p7 * 100) / 100).toFixed(2);
    var val7 = [v7[0], v7[1], v7[2], v7[4], t7];
    var ok7 = O7.impliedVol(c7[0], S7, K7, Number(v7[4]) / 100, Number(v7[2]) / 12, Number(t7)) !== null && Number(t7) > 0;
    var r7 = use('impliedvol', val7, c7);
    if (ok7) record('impliedvol', val7, c7, r7, true); else { runs++; ran.impliedvol = true; }
  }
  var iv = use('impliedvol', ['100', '100', '3', '4', '6.50'], ['call']);
  has(iv, 'Implied volatility: 30.21%'); has(iv, 'Break-evens: £100.00 − £'); 
  refuses('impliedvol', [['100', '100', '3', '4', '0'], ['100', '100', '3', '4', '0.001'], ['100', '100', '3', '4', '100'], ['100', '100', '3', '4', '0.01']], ['call']);
}
if (TOOLS.indexOf('optstrategy') !== -1) {
  for (var q8 = 0; q8 < 1500; q8++) {
    var c8 = [pick(['covered', 'bull', 'bear', 'straddle', 'condor'])];
    var S8 = pick(['100', '42', '250', '1,000', '12.5']), n8 = Number(S8.replace(/,/g, ''));
    var v8 = [S8, String(Math.round(n8 * pick([0.02, 0.05, 0.1, 0.25]) * 100) / 100), String(Math.round(n8 * pick([0.02, 0.05, 0.1]) * 100) / 100), pick(['1', '3', '12']), pick(['10', '20', '45']), pick(['0', '4', '10'])];
    record('optstrategy', v8, c8, use('optstrategy', v8, c8), Number(v8[1]) > 0 && Number(v8[2]) > 0);
  }
  var sc = use('optstrategy', ['100', '10', '5', '3', '20', '4'], ['condor']);
  has(sc, '= £1.08'); has(sc, 'Most loss: £3.92'); has(sc, 'Break-even: £88.92'); has(sc, 'Break-even: £111.08'); has(sc, 'Model chance of a profit: 73.10%');
  var sb = use('optstrategy', ['100', '10', '5', '3', '20', '4'], ['bull']);
  has(sb, 'Most profit: £6.66'); has(sb, 'Break-even: £103.34');
  has(use('optstrategy', ['100', '10', '5', '3', '20', '4'], ['straddle']), 'Most profit: no limit');
  refuses('optstrategy', [['100', '0', '5', '3', '20', '4'], ['100', '95', '5', '3', '20', '4'], ['100', '10', '0', '3', '20', '4'], ['100', '50', '45', '3', '20', '4']], ['condor']);
}
if (TOOLS.indexOf('optrisk') !== -1) {
  for (var q9 = 0; q9 < 1500; q9++) {
    var v9 = [pick(['10,000', '2,500', '1,000,000', '750.50']), pick(['392.35', '100', '5,000', '1.25']), pick(['107.65', '50', '0.75', '2,000']), pick(['1', '2', '5', '10', '33', '99']), pick(['1', '30', '50', '70', '99'])];
    record('optrisk', v9, [], use('optrisk', v9, []), true);
  }
  var rk = use('optrisk', ['10,000', '392.35', '107.65', '5', '70'], []);
  has(rk, 'Budget: £10,000.00 × 5% = £500.00'); has(rk, 'Whole contracts: 1'); has(rk, '= 59.87% left');
  refuses('optrisk', [['0', '1', '1', '5', '70'], ['1', '0', '1', '5', '70'], ['1', '1', '0', '5', '70'], ['1', '1', '1', '0', '70'], ['1', '1', '1', '100', '70'], ['1', '1', '1', '5', '100'], ['1', '1', '1', '5.5', '70']]);
}
if (TOOLS.indexOf('optcase') !== -1) {
  for (var q10 = 0; q10 < 800; q10++) {
    var v10 = [pick(['150', '42', '1,000', '7.5']), pick(['6.50', '1', '0.35']), pick(['6.00', '1.2', '0.4']), pick(['5, 3, 7, 2, 4, 6, 4, 3', '1.5', '12, 0.5, 30', '−4%, 6%'])];
    var s10 = Number(v10[0].replace(/,/g, ''));
    record('optcase', v10, [], use('optcase', v10, []), Number(v10[1]) < s10 && Number(v10[2]) < s10);
  }
  var oc = use('optcase', ['150', '6.50', '6.00', '5, 3, 7, 2, 4, 6, 4, 3'], []);
  has(oc, 'Straddle: £6.50 + £6.00 = £12.50'); has(oc, '= 8.33%'); has(oc, '= 4.25%'); has(oc, '= £156.50'); has(oc, '  and £150.00 + £12.50 = £162.50');
  refuses('optcase', [['0', '1', '1', '5'], ['150', '150', '1', '5'], ['150', '1', '1', ''], ['150', '1', '1', 'a'], ['150', '1', '1', '100']]);
}
// The options profit calculator page mounts the optpayoff tool, and its worked examples, from Module 1, are
// written by hand: every figure must be what the engine gives.
(function () {
  var page = require('./free-tool-page.js').freeToolPageProblems;
  function gbp(x) { return '£' + x; }
  var K = 100, prem = 4;
  var cPay = O7.payoff('call', 115, K), cProf = O7.profit('call', 'buy', 115, K, prem), cBe = O7.breakEven('call', K, prem);
  var pPay = O7.payoff('put', 82, K), pProf = O7.profit('put', 'buy', 82, K, prem), pBe = O7.breakEven('put', K, prem);
  var below = O7.profit('call', 'buy', 95, K, prem);
  failures.push.apply(failures, page('options-profit-calculator', 'optpayoff', [
    'Call pays: £115 − £100 = ' + gbp(cPay),
    'Profit: ' + gbp(cPay) + ' − £4 = ' + gbp(cProf),
    'Return: ' + gbp(cProf) + ' ÷ £4 = ' + (cProf / prem * 100) + '%',
    '  ' + gbp(115 - 100) + ' ÷ £100 = ' + ((115 - 100) / 100 * 100) + '%',
    'Call break-even:\n  £100 + £4 = ' + gbp(cBe),
    'turns £4 into ' + gbp(cProf) + ' profit, ' + (cProf / prem * 100) + '%',
    'ahead only above ' + gbp(cBe) + '. Had the share ended at £95, the call would not be used and the buyer would lose the ' + gbp(-below),
    'Put pays: £100 − £82 = ' + gbp(pPay),
    'Profit: ' + gbp(pPay) + ' − £4 = ' + gbp(pProf),
    'Break-even:\n  £100 − £4 = ' + gbp(pBe),
    'The put pays ' + gbp(pPay) + ' and makes ' + gbp(pProf) + ' after the premium. The buyer is ahead only below ' + gbp(pBe),
    // The FAQ
    'pays £115 − £100 = ' + gbp(cPay) + ', a profit of ' + gbp(cProf),
    'The strike plus the premium: £100 + £4 = ' + gbp(cBe),
    'The strike less the premium: £100 − £4 = ' + gbp(pBe)
  ]));
  if (O7.payoff('call', 95, K) !== 0 || below !== -prem) failures.push('options-profit-calculator: a call below its strike pays nothing and the buyer loses the premium');
  has(use('optpayoff', ['100', '4', '115'], ['call', 'buy']), 'Profit: £15.00 − £4.00 = £' + cProf.toFixed(2));
})();

// The Black-Scholes calculator page mounts the bsprice tool, and its worked example, from Module 4, is
// written by hand: every figure must be what the engine gives.
(function () {
  var N = require('../assets/tool-numbers.js'), page = require('./free-tool-page.js').freeToolPageProblems;
  function gbp(x) { return '£' + N.decimals(x, 2); }
  function f4(x) { return N.decimals(x, 4); }
  var c = O7.blackScholes('call', 100, 100, 0.04, 0.2, 0.25), p = O7.blackScholes('put', 100, 100, 0.04, 0.2, 0.25);
  var disc = 100 * Math.exp(-0.04 * 0.25), c40 = O7.blackScholes('call', 100, 100, 0.04, 0.4, 0.25);
  failures.push.apply(failures, page('black-scholes-calculator', 'bsprice', [
    'd₁: (0 + (0.04 + 0.02) × 0.25) ÷ 0.1\n  = ' + f4(c.d1) + '\nd₂: ' + f4(c.d1) + ' − 0.1 = ' + f4(c.d2),
    'N(d₁) = ' + f4(c.n1) + ', N(d₂) = ' + f4(c.n2) + '\nStrike today: £100 × e^(−0.01)\n  = £' + f4(disc),
    '  − £' + f4(disc) + ' × N(d₂)\n  = £' + f4(100 * c.n1) + ' − £' + f4(disc * c.n2) + '\n  = ' + gbp(c.price) + '\nPut: £' + f4(c.price) + ' − £100 + £' + f4(disc) + '\n  = ' + gbp(p.price),
    'takes the call to ' + gbp(c40.price) + ': close to twice ' + gbp(c.price),
    // The FAQ
    'the model gives ' + gbp(c.price) + ' for the call and ' + gbp(p.price) + ' for the put',
    'goes from ' + gbp(c.price) + ' at 20% to ' + gbp(c40.price) + ' at 40%'
  ]));
  // The working is to four places so that the subtraction gives the price to the penny.
  if (N.decimals(Number(f4(100 * c.n1)) - Number(f4(disc * c.n2)), 2) !== N.decimals(c.price, 2) || N.decimals(Number(f4(c.price)) - 100 + Number(f4(disc)), 2) !== N.decimals(p.price, 2)) failures.push('black-scholes-calculator: the working shown should give the prices shown');
})();

TOOLS.forEach(function (name) { if (!ran[name]) failures.push(name + ': no inputs are run for this tool in scripts/test-options-tools.js'); });
if (failures.length) {
  console.error('Options tools: working that does not give the result shown, or valid input refused:\n  ' + failures.slice(0, 25).join('\n  ') + (failures.length > 25 ? '\n  …and ' + (failures.length - 25) + ' more' : ''));
  process.exit(1);
}
console.log('options tools: ' + TOOLS.join(', ') + ' run on ' + runs + ' inputs; ' + checked + ' line(s) of working give the result shown');
