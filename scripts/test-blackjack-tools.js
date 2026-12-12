#!/usr/bin/env node
/* Runs every blackjack tool (/assets/blackjack-tools.js) in Node on many inputs
 * and checks that each line of working it shows gives the result it shows,
 * with the same check the lesson pages use (scripts/working-check.js). Valid
 * inputs must give working, not an error. Known figures are checked, and each
 * tool's best play is checked against the engine.
 *
 * The tools run unchanged, with tool-numbers.js, lesson-tools.js and
 * blackjack-engine.js, in the shared stand-in for the page
 * (scripts/tool-harness.js). No network, no browser.
 *
 *   node scripts/test-blackjack-tools.js
 */
'use strict';
var workingProblems = require('./working-check.js').workingProblems;
var BUILD_TOOLS = require('./build-lessons.js').TOOLS;
var B = require('../assets/blackjack-engine.js');
var TOOLS = Object.keys(BUILD_TOOLS).filter(function (name) { return BUILD_TOOLS[name].scripts.indexOf('/assets/blackjack-tools.js') !== -1; });
var use = require('./tool-harness.js').load(['assets/tool-numbers.js', 'assets/lesson-tools.js', 'assets/blackjack-engine.js', 'assets/blackjack-tools.js'], TOOLS).use;

var failures = [], checked = 0, runs = 0, ran = {};
function record(tool, values, choices, r, mustWork) {
  runs++; ran[tool] = true;
  if (r.error && mustWork) { failures.push(tool + ' ' + JSON.stringify(values) + ' ' + JSON.stringify(choices) + ': refused valid input: ' + r.error); return; }
  var w = workingProblems(r.lines);
  checked += w.checked;
  w.problems.forEach(function (p) { failures.push(tool + ' ' + JSON.stringify(values) + ' ' + JSON.stringify(choices) + ': ' + p); });
}
var seed = 23;
function rnd(m) { seed = (seed * 16807) % 2147483647; return Math.floor(seed / 2147483647 * m); }
function has(r, want) { if (r.lines.join('\n').indexOf(want) === -1) failures.push('missing "' + want + '"'); }
var STAKES = ['0.01', '1', '2.5', '5', '7.77', '10', '25', '99.99', '1,000', '100000'];
var RULES = [['no', 'stand', '6'], ['yes', 'stand', '6'], ['no', 'hit', '8'], ['yes', 'hit', '4']];
var NAMES = { stand: 'Stand', hit: 'Hit', double: 'Double', split: 'Split' };

if (TOOLS.indexOf('bjplay') !== -1) {
  // Every starting hand against every upcard, on the reference rules, and a
  // random sample on the others; the first play listed must be the engine's best.
  for (var a = 0; a < 10; a++) for (var b = a; b < 10; b++) B.UPCARDS.forEach(function (u) {
    var stk = STAKES[rnd(STAKES.length)], ch = [String(a), String(b), String(u), 'no', 'stand', '6'];
    var r = use('bjplay', [stk], ch);
    record('bjplay', [stk], ch, r, true);
    var h = B.hand(B.rules(), a, b, u);
    if (!h.natural && r.lines[1] && r.lines[1].indexOf(NAMES[h.best] + ':') !== 0) failures.push('bjplay ' + JSON.stringify(ch) + ': lists ' + r.lines[1] + ' first, engine best ' + h.best);
  });
  for (var i = 0; i < 200; i++) {
    var rr = RULES[rnd(RULES.length)], ch2 = [String(rnd(10)), String(rnd(10)), String(rnd(10))].concat(rr), st = STAKES[rnd(STAKES.length)];
    record('bjplay', [st], ch2, use('bjplay', [st], ch2), true);
  }
  var p16 = use('bjplay', ['10'], ['9', '5', '9', 'no', 'stand', '6']);
  has(p16, 'Your hand: hard 16 against a dealer 10'); has(p16, 'Hit: £10.00 × −57.06% = −£5.71'); has(p16, 'Stand: £10.00 × −57.66% = −£5.77');
  [['0'], ['-5'], ['100001'], ['1.234'], ['ten']].forEach(function (v) { runs++; if (!use('bjplay', v, ['9', '5', '9', 'no', 'stand', '6']).error) failures.push('bjplay ' + JSON.stringify(v) + ': accepted an input it should refuse'); });
}
if (TOOLS.indexOf('bjsoft') !== -1) {
  for (var x = 1; x < 10; x++) B.UPCARDS.forEach(function (u) { RULES.forEach(function (rr) { var stk = STAKES[rnd(STAKES.length)], ch = ['0', String(x), String(u)].concat(rr); record('bjsoft', [stk], ch, use('bjsoft', [stk], ch), true); }); });
  var s17 = use('bjsoft', ['10'], ['0', '5', '7', 'no', 'stand', '6']);
  has(s17, 'Your hand: soft 17 against a dealer 8'); has(s17, 'Hit: £10.00 × −7.22% = −£0.72');
}
if (TOOLS.indexOf('bjsplit') !== -1) {
  for (var p = 0; p < 10; p++) B.UPCARDS.forEach(function (u) {
    RULES.forEach(function (rr) { var stk = STAKES[rnd(STAKES.length)], ch = [String(p), String(u)].concat(rr); record('bjsplit', [stk], ch, use('bjsplit', [stk], ch), true); });
  });
  var s8 = use('bjsplit', ['10'], ['7', '9', 'no', 'stand', '6']);
  has(s8, 'Split, both hands: £10.00 × −61.02% = −£6.10'); has(s8, 'Difference: −£6.10 − (−£5.71) = −£0.39');
  [['0'], ['100001'], ['1.234']].forEach(function (v) { runs++; if (!use('bjsplit', v, ['7', '9', 'no', 'stand', '6']).error) failures.push('bjsplit ' + JSON.stringify(v) + ': accepted an input it should refuse'); });
}

if (TOOLS.indexOf('bjside') !== -1) {
  ['insurance', 'evenMoney', 'pp25', 'pp30', 'plus9', 'plus100'].forEach(function (bet) { ['4', '6', '8'].forEach(function (d) { STAKES.forEach(function (stk) { record('bjside', [stk], [bet, d], use('bjside', [stk], [bet, d]), true); }); }); });
  has(use('bjside', ['10'], ['insurance', '6']), 'On the stake: £10.00 × −7.40% = −£0.74');
  has(use('bjside', ['10'], ['evenMoney', '6']), 'On the stake: £10.00 × 103.88% = £10.39');
  has(use('bjside', ['10'], ['pp25', '8']), '  = −4.10%');
  has(use('bjside', ['10'], ['plus9', '6']), '  ÷ 5,013,320 = −3.24%');
  [['0'], ['100001'], ['1.234']].forEach(function (v) { runs++; if (!use('bjside', v, ['insurance', '6']).error) failures.push('bjside ' + JSON.stringify(v) + ': accepted an input it should refuse'); });
}
if (TOOLS.indexOf('bjmyth') !== -1) {
  var my = use('bjmyth', ['5,000'], []);
  record('bjmyth', ['5,000'], [], my, true);
  has(my, 'Worked out exactly: −0.57 stakes');
  [['999'], ['50001'], ['2,000.5']].forEach(function (v) { runs++; if (!use('bjmyth', v, []).error) failures.push('bjmyth ' + JSON.stringify(v) + ': accepted an input it should refuse'); });
}
if (TOOLS.indexOf('bjruin') !== -1) {
  for (var ru = 0; ru < 40; ru++) { var rv = [STAKES[rnd(STAKES.length)], String(1 + rnd(200)), String(1 + rnd(3000))]; record('bjruin', rv, [], use('bjruin', rv, []), true); }
  var rn = use('bjruin', ['10', '20', '1,000'], []);
  has(rn, '  = −£56.58'); has(rn, 'Chance of losing £200.00: 61.63%');
  [['10', '0', '100'], ['10', '501', '100'], ['10', '20', '0'], ['10', '20', '5001'], ['10', '2.5', '100']].forEach(function (v) { runs++; if (!use('bjruin', v, []).error) failures.push('bjruin ' + JSON.stringify(v) + ': accepted an input it should refuse'); });
}
if (TOOLS.indexOf('bjrules') !== -1) {
  var DS = ['4', '6', '8'], SO = ['stand', 'hit'], HO = ['no', 'yes'], DB = ['any', '9-11', '10-11'], DA = ['yes', 'no'], BJ = ['1.5', '1.2'];
  for (var k = 0; k < 12; k++) {
    var hole = HO[rnd(2)], ch = [DS[rnd(3)], SO[rnd(2)], hole, DB[rnd(3)], DA[rnd(2)], hole === 'yes' && rnd(2) ? 'yes' : 'no', BJ[rnd(2)]], st = STAKES[rnd(STAKES.length)];
    record('bjrules', [st], ch, use('bjrules', [st], ch), true);
  }
  has(use('bjrules', ['10'], ['6', 'stand', 'no', 'any', 'yes', 'no', '1.5']), 'House edge: 0.57%');
  has(use('bjrules', ['10'], ['6', 'stand', 'no', 'any', 'yes', 'no', '1.2']), 'Difference: 1.93 − 0.57 = 1.36 points');
  runs++; if (!use('bjrules', ['10'], ['6', 'stand', 'no', 'any', 'yes', 'yes', '1.5']).error) failures.push('bjrules: accepted surrender with no hole card');
}

// Every blackjack tool must be run here; a new tool without cases fails.
TOOLS.forEach(function (name) { if (!ran[name]) failures.push(name + ': no inputs are run for this tool in scripts/test-blackjack-tools.js'); });

if (failures.length) {
  console.error('Blackjack tools: working that does not give the result shown, or valid input refused:\n  ' + failures.slice(0, 25).join('\n  ') + (failures.length > 25 ? '\n  …and ' + (failures.length - 25) + ' more' : ''));
  process.exit(1);
}
console.log('blackjack tools: ' + TOOLS.join(', ') + ' run on ' + runs + ' inputs; ' + checked + ' line(s) of working give the result shown');
