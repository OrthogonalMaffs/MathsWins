#!/usr/bin/env node
/* Runs every casino tool (/assets/casino-tools.js) in Node on many inputs and
 * checks that each line of working it shows gives the result it shows, with
 * the same check the lesson pages use (scripts/working-check.js). Valid inputs
 * must give working, not an error. Known figures are checked line by line.
 *
 * The tools run unchanged, with tool-numbers.js, lesson-tools.js and
 * casino-engine.js, in the shared stand-in for the page
 * (scripts/tool-harness.js). No network, no browser.
 *
 *   node scripts/test-casino-tools.js
 */
'use strict';
var workingProblems = require('./working-check.js').workingProblems;
var BUILD_TOOLS = require('./build-lessons.js').TOOLS;
var C = require('../assets/casino-engine.js');
var TOOLS = Object.keys(BUILD_TOOLS).filter(function (name) { return BUILD_TOOLS[name].scripts.indexOf('/assets/casino-tools.js') !== -1; });
var use = require('./tool-harness.js').load(['assets/tool-numbers.js', 'assets/lesson-tools.js', 'assets/casino-engine.js', 'assets/casino-tools.js'], TOOLS).use;

var failures = [], checked = 0, runs = 0, ran = {};
function record(tool, values, choices, r, mustWork) {
  runs++; ran[tool] = true;
  if (r.error && mustWork) { failures.push(tool + ' ' + JSON.stringify(values) + ' ' + JSON.stringify(choices) + ': refused valid input: ' + r.error); return; }
  var w = workingProblems(r.lines);
  checked += w.checked;
  w.problems.forEach(function (p) { failures.push(tool + ' ' + JSON.stringify(values) + ' ' + JSON.stringify(choices) + ': ' + p); });
}
var seed = 17;
function rnd(m) { seed = (seed * 16807) % 2147483647; return Math.floor(seed / 2147483647 * m); }
function has(r, want, where) { if ((where === 'text' ? r.text : r.lines.join('\n')).indexOf(want) === -1) failures.push('missing "' + want + '"'); }

if (TOOLS.indexOf('wheel') !== -1) {
  var stakes = ['0.01', '0.5', '1', '2.5', '3', '7.77', '10', '25', '99.99', '100', '1,000', '100000'];
  ['european', 'american'].forEach(function (w) {
    C.BETS.forEach(function (b) {
      stakes.forEach(function (st) {
        var r = use('wheel', [st], [w, b.id]);
        if (b.only && b.only !== w) { runs++; if (!r.error) failures.push('wheel: the five-number bet should be refused on the European wheel'); return; }
        record('wheel', [st], [w, b.id], r, true);
      });
    });
  });
  var r1 = use('wheel', ['10'], ['european', 'straight']);
  has(r1, 'Back on average:'); has(r1, '£10.00 × 1 × 36 ÷ 37'); has(r1, 'Edge: 1 ÷ 37 = 2.70%');
  has(use('wheel', ['10'], ['american', 'five']), 'Edge: 3 ÷ 38 = 7.89%');
  [['0'], ['-1'], ['100001'], ['1.234'], ['ten']].forEach(function (v) { runs++; if (!use('wheel', v, ['european', 'even']).error) failures.push('wheel ' + JSON.stringify(v) + ': accepted an input it should refuse'); });
}
if (TOOLS.indexOf('martingale') !== -1) {
  for (var t = 0; t < 40; t++) {
    var base = [1, 2, 5, 10, 25][rnd(5)], units = 1 + rnd(C.MOST_UNITS), max = base * [1, 2, 16, 50, 500, 100000][rnd(6)];
    var v = [String(base), String(base * units), String(Math.min(max, 1000000)), String(t < 3 ? C.MOST_MARTINGALE_SPINS : 1 + rnd(150))];
    record('martingale', v, [['european', 'american'][rnd(2)]], use('martingale', v, [['european', 'american'][rnd(2)]]), true);
  }
  var m = use('martingale', ['10', '1,000', '5,000', '100'], ['european']);
  has(m, 'ahead: 61.75%'); has(m, 'Down to less than the base bet: 32.66%'); has(m, '£2,940.19 × 1 ÷ 37 = £79.46');
  [['0', '100', '100', '10'], ['10', '5', '100', '10'], ['10', '2010', '100', '10'], ['10', '100', '5', '10'], ['10', '100', '100', '501'], ['10.5', '100', '100', '10']].forEach(function (v) { runs++; if (!use('martingale', v, ['european']).error) failures.push('martingale ' + JSON.stringify(v) + ': accepted an input it should refuse'); });
}

if (TOOLS.indexOf('systems') !== -1) {
  C.SYSTEMS.forEach(function (sy, i) {
    [['10', '1,000', '5,000', '100'], ['1', '50', '20', '' + (20 + 37 * i)], ['25', '25', '25', '3']].forEach(function (v) { record('systems', v, [sy, i % 2 ? 'american' : 'european'], use('systems', v, [sy, i % 2 ? 'american' : 'european']), true); });
  });
  var sy = use('systems', ['10', '1,000', '5,000', '100'], ['flat', 'european']);
  has(sy, 'staked on average: £1,000.00'); has(sy, '£1,000.00 × 1 ÷ 37 = £27.03');
  [['0', '100', '100', '10'], ['10', '5', '100', '10'], ['10', '100', '5', '10'], ['10', '100', '100', '501']].forEach(function (v) { runs++; if (!use('systems', v, ['flat', 'european']).error) failures.push('systems ' + JSON.stringify(v) + ': accepted an input it should refuse'); });
}
if (TOOLS.indexOf('streak') !== -1) {
  for (var st = 0; st < 300; st++) {
    var sv = [String(1 + rnd(C.MOST_SESSION_SPINS)), String(1 + rnd(50))];
    record('streak', sv, [['european', 'american'][rnd(2)], ['black', 'notred', 'zero'][rnd(3)]], use('streak', sv, [['european', 'american'][rnd(2)], ['black', 'notred', 'zero'][rnd(3)]]), true);
  }
  var sk = use('streak', ['1,000', '8'], ['european', 'black']);
  has(sk, '= 1 in 319'); has(sk, 'At least one run in 1,000 spins: 80.28%');
  [['0', '8'], ['10001', '8'], ['1000', '0'], ['1000', '51']].forEach(function (v) { runs++; if (!use('streak', v, ['european', 'black']).error) failures.push('streak ' + JSON.stringify(v) + ': accepted an input it should refuse'); });
}
if (TOOLS.indexOf('session') !== -1) {
  ['european', 'american'].forEach(function (w) {
    C.BETS.forEach(function (b) {
      ['0.01', '1', '5', '7.77', '25', '10000'].forEach(function (stk) {
        var v = [stk, String([1, 2, 37, 50, 1000, 10000][rnd(6)])];
        var r = use('session', v, [w, b.id]);
        if (b.only && b.only !== w) { runs++; if (!r.error) failures.push('session: the five-number bet should be refused on the European wheel'); return; }
        record('session', v, [w, b.id], r, true);
      });
    });
  });
  var se = use('session', ['5', '50'], ['european', 'even']);
  has(se, '£250.00 × 1 ÷ 37 = £6.76'); has(se, 'Finish ahead: 36.95%');
  [['0', '50'], ['5', '0'], ['5', '10001'], ['5.555', '50']].forEach(function (v) { runs++; if (!use('session', v, ['european', 'even']).error) failures.push('session ' + JSON.stringify(v) + ': accepted an input it should refuse'); });
}

if (TOOLS.indexOf('dice') !== -1) {
  [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].forEach(function (t) { record('dice', [], [String(t)], use('dice', [], [String(t)]), true); });
  var dc = use('dice', [], ['6']);
  has(dc, 'Ways to roll 6: 5 of 36'); has(dc, 'Before a 7: 5 ÷ (5 + 6) = 45.45%');
}
var crapsStakes = ['0.01', '1', '2.5', '5', '7.77', '10', '12', '99.99', '1,000', '100000'];
if (TOOLS.indexOf('passline') !== -1) {
  ['pass', 'dont'].forEach(function (l) { crapsStakes.forEach(function (stk) { record('passline', [stk], [l], use('passline', [stk], [l]), true); }); });
  var ps = use('passline', ['10'], ['pass']);
  has(ps, 'Wins: 440 + 55 + 88 + 125 + 125 + 88 + 55 = 976'); has(ps, 'Win chance: 976 ÷ 1,980 = 49.29%'); has(ps, '£10.00 × 7 ÷ 495 = £0.14');
  has(use('passline', ['10'], ['dont']), 'Push (come-out 12): 55 ÷ 1,980 = 2.78%');
  [['0'], ['-1'], ['100001'], ['1.234'], ['ten']].forEach(function (v) { runs++; if (!use('passline', v, ['pass']).error) failures.push('passline ' + JSON.stringify(v) + ': accepted an input it should refuse'); });
}
if (TOOLS.indexOf('oddsbet') !== -1) {
  crapsStakes.forEach(function (stk) { [0, 1, 2, 3, 5, 10, 100].forEach(function (k) { record('oddsbet', [stk, String(k)], [], use('oddsbet', [stk, String(k)], []), true); }); });
  var od = use('oddsbet', ['10', '3'], []);
  has(od, '£10.00 + 3 × £10.00 × 24 ÷ 36 = £30.00'); has(od, '7 ÷ 495 ÷ (1 + 3 × 24 ÷ 36) = 0.471%');
  [['0', '3'], ['10', '-1'], ['10', '1.5'], ['10', '101']].forEach(function (v) { runs++; if (!use('oddsbet', v, []).error) failures.push('oddsbet ' + JSON.stringify(v) + ': accepted an input it should refuse'); });
}
if (TOOLS.indexOf('crapsbet') !== -1) {
  C.CRAPS_BETS.forEach(function (b) { crapsStakes.forEach(function (stk) { record('crapsbet', [stk], [b.id], use('crapsbet', [stk], [b.id]), true); }); });
  var bt = use('crapsbet', ['12'], ['place6']);
  has(bt, 'Pays: 7 to 6'); has(bt, 'Edge: 1.52% of each stake'); has(bt, 'On £12.00, average loss: £0.18');
  has(use('crapsbet', ['10'], ['any7']), 'Edge: 16.67% of each stake');
  [['0'], ['100001'], ['1.234']].forEach(function (v) { runs++; if (!use('crapsbet', v, ['field']).error) failures.push('crapsbet ' + JSON.stringify(v) + ': accepted an input it should refuse'); });
}
if (TOOLS.indexOf('crapshour') !== -1) {
  for (var h = 0; h < 120; h++) {
    var hv = [String(1 + rnd(1000)), crapsStakes[rnd(crapsStakes.length)], String([0, 1, 2, 3, 5, 10, 100][rnd(7)])];
    record('crapshour', hv, [], use('crapshour', hv, []), true);
  }
  var hr = use('crapshour', ['60', '5', '3'], []);
  has(hr, '60 × 165 ÷ 557 = 17.77'); has(hr, 'Average loss an hour: £1.26'); has(hr, 'Edge per pound wagered: 0.471%');
  [['0', '5', '3'], ['1001', '5', '3'], ['60.5', '5', '3'], ['60', '0', '3'], ['60', '5', '101']].forEach(function (v) { runs++; if (!use('crapshour', v, []).error) failures.push('crapshour ' + JSON.stringify(v) + ': accepted an input it should refuse'); });
}

var CARD_VALUES = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
if (TOOLS.indexOf('coup') !== -1) {
  // Every two-card total for each hand, with varied next cards, and every Banker total against every third card.
  for (var cp = 0; cp < 300; cp++) {
    var cc = [0, 1, 2, 3, 4, 5].map(function () { return CARD_VALUES[rnd(10)]; });
    record('coup', [], cc, use('coup', [], cc), true);
  }
  for (var bt0 = 0; bt0 <= 9; bt0++) for (var c3 = 0; c3 <= 9; c3++) { var cv = ['2', '3', String(bt0), '0', String(c3), '5']; record('coup', [], cv, use('coup', [], cv), true); }
  var cu = use('coup', [], ['2', '3', '4', '0', '6', '5']);
  has(cu, 'Player: 2 + 3 + 6 = 11, counts as 1'); has(cu, 'Banker on 4, Player drew 6: draws 5'); has(cu, 'Player 1, Banker 9: Banker wins');
  has(use('coup', [], ['2', '3', '3', '0', '8', '5']), 'Banker on 3, Player drew 8: stands');
  has(use('coup', [], ['4', '4', '0', '0', '6', '5']), 'A natural (8 or 9): no more cards');
}
if (TOOLS.indexOf('shoe') !== -1) {
  ['1', '2', '4', '6', '8'].forEach(function (d) { crapsStakes.forEach(function (stk) { record('shoe', [stk], [d], use('shoe', [stk], [d]), true); }); });
  var sh8 = use('shoe', ['10'], ['8']);
  has(sh8, '45.8597% × 0.95 − 44.6247% = −1.06%'); has(sh8, '9.5156% × 8 − 90.4844% = −14.36%');
  has(use('shoe', ['10'], ['1']), '44.6760% − 45.9624% = −1.29%');
  [['0'], ['100001'], ['1.234']].forEach(function (v) { runs++; if (!use('shoe', v, ['8']).error) failures.push('shoe ' + JSON.stringify(v) + ': accepted an input it should refuse'); });
}
if (TOOLS.indexOf('commission') !== -1) {
  ['0', '1', '2.5', '4', '5', '5.25', '10', '100'].forEach(function (c) { crapsStakes.forEach(function (stk) { record('commission', [c, stk], ['commission'], use('commission', [c, stk], ['commission']), true); }); });
  crapsStakes.forEach(function (stk) { record('commission', ['5', stk], ['half6'], use('commission', ['5', stk], ['half6']), true); });
  has(use('commission', ['5', '100'], ['commission']), '45.85974% × (100% − 5%) = 43.5668%');
  has(use('commission', ['0', '100'], ['commission']), 'Banker gains £1.24');
  has(use('commission', ['5', '100'], ['half6']), '43.1666% − 44.6247% = −1.46%');
  [['-1', '100'], ['101', '100'], ['5.123', '100'], ['5', '0']].forEach(function (v) { runs++; if (!use('commission', v, ['commission']).error) failures.push('commission ' + JSON.stringify(v) + ': accepted an input it should refuse'); });
}
if (TOOLS.indexOf('scorecard') !== -1) {
  for (var sc = 0; sc < 120; sc++) { var sv = [String(1 + rnd(500)), String(1 + rnd(20))], side = rnd(2) ? 'banker' : 'player'; record('scorecard', sv, [side], use('scorecard', sv, [side]), true); }
  var sk = use('scorecard', ['70', '6'], ['banker']);
  has(sk, '45.8597% ÷ (45.8597% + 44.6247%)'); has(sk, '= 50.68%'); has(sk, 'At least one run in 70 hands: 44.18%');
  [['0', '6'], ['70', '0'], ['70.5', '6'], ['70', '51']].forEach(function (v) { runs++; if (!use('scorecard', v, ['banker']).error) failures.push('scorecard ' + JSON.stringify(v) + ': accepted an input it should refuse'); });
}

// Every casino tool must be run here; a new tool without cases fails.
if (TOOLS.indexOf('slotcost') !== -1) {
  var rtps = ['96', '94.5', '88.12', '99.99', '50', '1'], stakesS = ['0.01', '0.1', '0.5', '1', '2', '2.5', '5'], rates = ['1', '60', '600', '720', '1,440'], hoursS = ['0.5', '1', '2.5', '4', '24'];
  for (var q = 0; q < 300; q++) {
    var vs = [rtps[rnd(rtps.length)], stakesS[rnd(stakesS.length)], rates[rnd(rates.length)], hoursS[rnd(hoursS.length)]];
    var rs = use('slotcost', vs, []);
    if (rs.error && /whole number of spins/.test(rs.error)) { runs++; ran.slotcost = true; continue; }
    record('slotcost', vs, [], rs, true);
  }
  var s1 = use('slotcost', ['96', '0.50', '600', '1'], []);
  has(s1, 'Staked: £0.50 × 600 = £300.00'); has(s1, 'Edge: 100% − 96% = 4%'); has(s1, '£300.00 × 4% = £12.00');
  has(use('slotcost', ['96', '5', '1,440', '1'], []), '£7,200.00 × 4% = £288.00');
  [['0', '1', '600', '1'], ['100', '1', '600', '1'], ['96.123', '1', '600', '1'], ['96', '5.01', '600', '1'], ['96', '0', '600', '1'], ['96', '1', '1441', '1'], ['96', '1', '600.5', '1'], ['96', '1', '600', '0'], ['96', '1', '600', '25'], ['96', '1', '600', '1.234']].forEach(function (v) { runs++; if (!use('slotcost', v, []).error) failures.push('slotcost ' + JSON.stringify(v) + ': accepted an input it should refuse'); });
}
if (TOOLS.indexOf('paytable') !== -1) {
  var ex = use('paytable', ['1', '3', '5', '7', '16', '1000', '125', '25', '10', '2', '1'], []);
  record('paytable', ['example'], [], ex, true);
  has(ex, 'Outcomes: 32 × 32 × 32 = 32,768'); has(ex, 'Two cherries, ways: 3 × 7 × 7 × 25 = 3,675'); has(ex, 'RTP: 31,405 ÷ 32,768 = 95.84%');
  has(ex, 'Edge: 100% − 95.84% = 4.16%'); has(ex, 'Hit rate: 17,296 ÷ 32,768 = 52.78%');
  for (var pq = 0; pq < 150; pq++) {
    var pv = [String(rnd(4)), String(rnd(8)), String(rnd(10)), String(rnd(12)), String(1 + rnd(40)), String(rnd(5000)), String(rnd(500)), String(rnd(100)), String(rnd(30)), String(rnd(6)), String(rnd(3))];
    record('paytable', pv, [], use('paytable', pv, []), true);
  }
  [['0', '0', '0', '0', '0', '1', '1', '1', '1', '1', '1'], ['1', '3', '5', '7', '1.5', '1', '1', '1', '1', '1', '1'], ['1', '3', '5', '7', '101', '1', '1', '1', '1', '1', '1'], ['1', '3', '5', '7', '16', '1', '1', '1', '1', '1', '0.5'], ['1', '3', '5', '7', '16', '100001', '1', '1', '1', '1', '1']].forEach(function (v) { runs++; if (!use('paytable', v, []).error) failures.push('paytable ' + JSON.stringify(v) + ': accepted an input it should refuse'); });
}
if (TOOLS.indexOf('nearmiss') !== -1) {
  for (var nk = 1; nk <= 20; nk += 3) for (var nn = 3 * nk; nn <= 200; nn += 7 + nk) { var nv = [String(nk), String(nn)]; record('nearmiss', nv, [], use('nearmiss', nv, []), true); }
  var nm = use('nearmiss', ['1', '32'], []);
  has(nm, 'Jackpots: 1 × 1 × 1 = 1'); has(nm, '3 × 1 × 1 × 2 = 6'); has(nm, 'Near misses per jackpot: 6 ÷ 1 = 6'); has(nm, 'A jackpot every: 32,768 ÷ 1 = 32,768 spins');
  [['0', '32'], ['1.5', '32'], ['2', '5'], ['1', '2'], ['21', '200'], ['1', '201']].forEach(function (v) { runs++; if (!use('nearmiss', v, []).error) failures.push('nearmiss ' + JSON.stringify(v) + ': accepted an input it should refuse'); });
}

if (TOOLS.indexOf('volatility') !== -1) {
  [['1', '200', '50'], ['0.5', '100', '25'], ['5', '1', '5'], ['2', '2000', '200'], ['0.1', '500', '10'], ['1', '1000', '2000'], ['3', '37', '9']].forEach(function (v) { record('volatility', v, [], use('volatility', v, []), true); });
  var vt = use('volatility', ['1', '200', '50'], []);
  has(vt, 'Staked: £1.00 × 200 = £200.00'); has(vt, '£200.00 × 1,363 ÷ 32,768 = £8.32'); has(vt, 'Steady, hit rate: 52.78%'); has(vt, 'Swingy, hit rate: 12.73%');
  [['5.01', '10', '50'], ['1', '0', '50'], ['1', '2001', '50'], ['1', '10', '0'], ['2', '10', '5'], ['1', '10', '2001']].forEach(function (v) { runs++; if (!use('volatility', v, []).error) failures.push('volatility ' + JSON.stringify(v) + ': accepted an input it should refuse'); });
}
if (TOOLS.indexOf('feature') !== -1) {
  C.PAY_LINES.forEach(function (l) { [1, 3, 10, 26, 100, 1000].forEach(function (n) { record('feature', [String(n)], [l.id], use('feature', [String(n)], [l.id]), true); }); });
  var ft = use('feature', ['10'], ['bell']);
  has(ft, 'Free spins worth: 10 × 31,405 ÷ 32,768 = 9.58 stakes'); has(ft, 'Spins between features: 32,768 ÷ 125 = 262.1'); has(ft, 'Cash RTP: 28,280 ÷ 32,768 = 86.30%'); has(ft, 'Total RTP: 86.30% + 3.66% = 89.96%'); has(ft, '25 × 32,768 ÷ 31,405 = 26.1');
  [['0'], ['1.5'], ['1001']].forEach(function (v) { runs++; if (!use('feature', v, ['bell']).error) failures.push('feature ' + JSON.stringify(v) + ': accepted an input it should refuse'); });
}
if (TOOLS.indexOf('jackpot') !== -1) {
  [['0', '1'], ['1,000', '10,000'], ['2,363', '1'], ['5,000', '32,768'], ['100,000,000', '10,000,000'], ['12', '77']].forEach(function (v) { record('jackpot', v, [], use('jackpot', v, []), true); });
  var jt = use('jackpot', ['1,000', '10,000'], []);
  has(jt, 'RTP without the jackpot: 30,405 ÷ 32,768 = 92.79%'); has(jt, 'Break-even pot: 32,768 − 30,405 = 2,363 stakes'); has(jt, 'At least one in 10,000 spins: 26.30%'); has(jt, 'RTP at this pot: 31,405 ÷ 32,768 = 95.84%');
  [['-1', '10'], ['1.5', '10'], ['1000', '0'], ['1000', '10000001']].forEach(function (v) { runs++; if (!use('jackpot', v, []).error) failures.push('jackpot ' + JSON.stringify(v) + ': accepted an input it should refuse'); });
}
if (TOOLS.indexOf('slotsession') !== -1) {
  ['steady', 'swingy'].forEach(function (g) { [['1', '100'], ['0.01', '1'], ['5', '2000'], ['2.5', '333'], ['0.2', '7']].forEach(function (v) { record('slotsession', v, [g], use('slotsession', v, [g]), true); }); });
  var stt = use('slotsession', ['1', '100'], ['steady']);
  has(stt, '£100.00 × 1,363 ÷ 32,768 = £4.16'); has(stt, 'Ends ahead: 23.40%'); has(stt, 'Spins returning just the stake: 100 × 13,125 ÷ 32,768 = 40.1');
  [['5.01', '10'], ['0', '10'], ['1', '0'], ['1', '2001'], ['1', '10.5']].forEach(function (v) { runs++; if (!use('slotsession', v, ['steady']).error) failures.push('slotsession ' + JSON.stringify(v) + ': accepted an input it should refuse'); });
}

// The roulette odds calculator page mounts the wheel tool, and its worked examples, from Roulette Module 1,
// are written by hand: every figure must be what the engine gives.
(function () {
  var N = require('../assets/tool-numbers.js'), page = require('./free-tool-page.js').freeToolPageProblems;
  function gbp(x) { return '£' + N.decimals(x, 2); }
  function pc(x) { return N.decimals(x * 100, 2) + '%'; }
  var one = C.rouletteBet('european', 'straight'), red = C.rouletteBet('european', 'even');
  var am = C.rouletteBet('american', 'even'), five = C.rouletteBet('american', 'five');
  function back(b) { return 10 * b.covers * (b.payout + 1) / b.pockets; }
  failures.push.apply(failures, page('roulette-odds-calculator', 'wheel', [
    '  £10 × ' + (one.payout + 1) + ' ÷ ' + one.pockets + '\n= ' + gbp(back(one)) + '\nLoss: £10 − ' + gbp(back(one)) + '\n= ' + gbp(10 - back(one)) + '\nEdge: 1 ÷ ' + one.pockets + ' = ' + pc(-one.value),
    '  £10 × ' + red.covers + ' × ' + (red.payout + 1) + ' ÷ ' + red.pockets + '\n= ' + gbp(back(red)) + '\nLoss: £10 − ' + gbp(back(red)) + '\n= ' + gbp(10 - back(red)),
    'American edge: 2 ÷ ' + am.pockets + '\n  = ' + pc(-am.value),
    'Five-number bet: 3 ÷ ' + five.pockets + '\n  = ' + pc(-five.value),
    'pays ' + five.payout + ' to 1, fair for 35 pockets',
    'gives back ' + gbp(back(one)) + ' on average: a loss of ' + gbp(10 - back(one)) + ', or ' + pc(-one.value) + ' of the stake',
    'single number pays ' + one.payout + ' to 1',
    // The FAQ
    'On a European wheel, 1 ÷ 37, or ' + pc(-one.value) + ', on every bet. On an American wheel, 2 ÷ 38, or ' + pc(-am.value) + ', on every bet but the five-number bet, which is 3 ÷ 38, or ' + pc(-five.value),
    'wins most often, ' + red.covers + ' times in ' + red.pockets,
    '£10 × 36 ÷ 37 = ' + gbp(back(one)) + ': a loss of ' + gbp(10 - back(one)) + ', the ' + pc(-one.value) + ' edge'
  ]));
  if (one.covers !== 1 || Math.abs(one.value + 1 / 37) > 1e-12 || Math.abs(red.value + 1 / 37) > 1e-12 || Math.abs(am.value + 2 / 38) > 1e-12 || Math.abs(five.value + 3 / 38) > 1e-12) {
    failures.push('roulette-odds-calculator: the page\'s edges are 1/37 on every European bet, 2/38 on the American wheel and 3/38 on the five-number bet');
  }
  has(use('wheel', ['10'], ['european', 'straight']), 'Edge: 1 ÷ 37 = ' + pc(-one.value));
})();

// The Martingale calculator page mounts the martingale tool, and its worked examples, from Roulette Module 2,
// are written by hand: every figure must be what the engine gives.
(function () {
  var N = require('../assets/tool-numbers.js'), page = require('./free-tool-page.js').freeToolPageProblems;
  function gbp(x) { return '£' + N.decimals(x, 2); }
  function pc(x, n) { return N.decimals(x * 100, n) + '%'; }
  var lose = 1 - C.rouletteBet('european', 'even').covers / 37, ten = Math.pow(lose, 10), in300 = C.runChance(300, 10, lose);
  var s = C.martingale({ bankroll: 1000, base: 10, tableMax: 5000, spins: 100, p: 1 - lose });
  failures.push.apply(failures, page('martingale-calculator', 'martingale', [
    'Lost in six bets: £630\nSeventh bet wins: £640\nResult: £640 − £630\n= £10',
    'Next bet: £10 × 2¹⁰\n= £10,240\nLost so far: £10 × (2¹⁰ − 1)\n= £10,230',
    'Lose one: 19 ÷ 37 = ' + pc(lose, 2) + '\nLose ten in a row:\n  ' + pc(lose, 2) + ', 10 times over\n= ' + pc(ten, 2) + ', about 1 in ' + Math.round(1 / ten),
    'somewhere in 300 spins is ' + pc(in300, 1),
    'Ends ahead: ' + pc(s.ahead, 1) + '\nEnds with under £10 left: ' + pc(s.stopped, 1) + '\nStaked on average: ' + gbp(s.staked) + '\nAverage loss:\n  ' + gbp(s.staked) + ' ÷ 37\n= ' + gbp(-s.average),
    // The FAQ
    'a session loses ' + gbp(-s.average) + ' on average',
    'all lose ' + pc(ten, 2) + ' of the time, about 1 in ' + Math.round(1 / ten) + '. Somewhere in 300 spins, at least one such run comes ' + pc(in300, 1),
    'In the example ' + pc(s.ahead, 1) + ' of sessions end ahead, while ' + pc(s.stopped, 1)
  ]));
  if (Math.abs(-s.average - s.staked / 37) > 1e-6) failures.push('martingale-calculator: the page says a session\'s average loss is what it stakes ÷ 37');
  has(use('martingale', ['10', '1,000', '5,000', '100'], ['european']), gbp(-s.average));
})();

TOOLS.forEach(function (name) { if (!ran[name]) failures.push(name + ': no inputs are run for this tool in scripts/test-casino-tools.js'); });

if (failures.length) {
  console.error('Casino tools: working that does not give the result shown, or valid input refused:\n  ' + failures.slice(0, 25).join('\n  ') + (failures.length > 25 ? '\n  …and ' + (failures.length - 25) + ' more' : ''));
  process.exit(1);
}
console.log('casino tools: ' + TOOLS.join(', ') + ' run on ' + runs + ' inputs; ' + checked + ' line(s) of working give the result shown');
