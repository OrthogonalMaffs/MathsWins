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
TOOLS.forEach(function (name) { if (!ran[name]) failures.push(name + ': no inputs are run for this tool in scripts/test-casino-tools.js'); });

if (failures.length) {
  console.error('Casino tools: working that does not give the result shown, or valid input refused:\n  ' + failures.slice(0, 25).join('\n  ') + (failures.length > 25 ? '\n  …and ' + (failures.length - 25) + ' more' : ''));
  process.exit(1);
}
console.log('casino tools: ' + TOOLS.join(', ') + ' run on ' + runs + ' inputs; ' + checked + ' line(s) of working give the result shown');
