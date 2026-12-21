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

if (TOOLS.indexOf('bjcount') !== -1) {
  [['−7', '2.5'], ['-1', '0.5'], ['0', '6'], ['+5', '1'], ['13', '4'], ['8', '1.5']].forEach(function (v) { record('bjcount', v, [], use('bjcount', v, []), true); });
  runs++; if (!use('bjcount', ['30', '0.5'], []).error) failures.push('bjcount: accepted a true count of +60');
  var cn = use('bjcount', ['8', '4'], []);
  has(cn, 'True count: +8 ÷ 4 = +2.00'); has(cn, 'House edge at that count: −0.48%');
  [['1.5', '4'], ['ten', '4'], ['201', '4'], ['8', '0'], ['8', '2.3'], ['8', '9']].forEach(function (v) { runs++; if (!use('bjcount', v, []).error) failures.push('bjcount ' + JSON.stringify(v) + ': accepted an input it should refuse'); });
}
if (TOOLS.indexOf('bjdrill') !== -1) {
  var LETTERS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  for (var dr = 0; dr < 80; dr++) {
    var n = 1 + rnd(40), list = [];
    for (var j = 0; j < n; j++) list.push(LETTERS[rnd(13)]);
    var dv = ['0.5', '1', '1.5', '3', '6'][rnd(5)];
    record('bjdrill', [list.join(rnd(2) ? ' ' : ', '), dv], [], use('bjdrill', [list.join(' '), dv], []), true);
  }
  var dl = use('bjdrill', ['5 K 2 9 A 6 3 10', '3'], []);
  has(dl, 'Cards 1 to 8: 1 − 1 + 1 + 0 − 1 + 1 + 1 − 1 = 1'); has(dl, 'True count: 1 ÷ 3 = +0.33');
  [['5 X 2', '3'], ['', '3'], ['5 K', '0']].forEach(function (v) { runs++; if (!use('bjdrill', v, []).error) failures.push('bjdrill ' + JSON.stringify(v) + ': accepted an input it should refuse'); });
}
if (TOOLS.indexOf('bjindex') !== -1) {
  ['16v10', '15v10', '1010v5', '1010v6', '10v10', '12v3', '12v2', '11vA', '9v2', '10vA', '9v7', '16v9', '13v2', '12v4', '12v5', '12v6', '13v3'].forEach(function (pl) {
    ['yes', 'no'].forEach(function (g) { record('bjindex', [], [pl, g], use('bjindex', [], [pl, g]), true); });
  });
  has(use('bjindex', [], ['16v10', 'yes']), 'Published index: 0');
}

if (TOOLS.indexOf('bjsession') !== -1) {
  ['noDoubles', 'neverBust', 'mimic'].forEach(function (st) { [['50', '10'], ['200', '2.5'], ['1', '100000']].forEach(function (v) { record('bjsession', v, [st], use('bjsession', v, [st]), true); }); });
  has(use('bjsession', ['100', '10'], ['mimic']), 'This style\'s house edge: 5.67%');
  has(use('bjsession', ['100', '10'], ['noDoubles']), 'The strategy table\'s: 0.57%');
  // The cost is a positive amount, and when every differing hand is listed it is their sum, to within the pennies of rounding.
  for (var k2 = 0; k2 < 20; k2++) (function (lines) {
    runs++;
    var costLine = lines.filter(function (l) { return l.indexOf('Cost of the decisions: ') === 0; })[0] || '';
    if (!/^Cost of the decisions: £\d+\.\d\d$/.test(costLine)) { failures.push('bjsession cost not a positive amount: ' + costLine); return; }
    if (lines.some(function (l) { return l.indexOf('…and') === 0; })) return;
    var sum = 0; lines.forEach(function (l) { var m = / not \w+: £(\d+\.\d\d)$|later cards played differently: £(\d+\.\d\d)$/.exec(l); if (m) sum += Number(m[1] || m[2]); });
    var shown = Number(costLine.split('£')[1]), listed = lines.length - 4;
    if (Math.abs(shown - sum) > 0.005 * listed + 0.0001) failures.push('bjsession cost ' + shown + ' is not the listed hands\' ' + sum.toFixed(2));
  })(use('bjsession', ['10', '10'], ['mimic']).lines);
  // Each listed hand is named as a pair, or as a soft or hard total, against the upcard; a soft 12 can only be a pair of aces.
  for (var k = 0; k < 20; k++) use('bjsession', ['500', '10'], ['neverBust']).lines.forEach(function (l) {
    if (/^(Hands|Cost|This style|The strategy|…and)/.test(l)) return;
    runs++;
    if (!/^(Pair of (ace|[2-9]|10)s|Soft 1[3-9]|Soft 20|Hard ([5-9]|1[0-9]|20)) against a dealer (ace|[2-9]|10): /.test(l)) failures.push('bjsession hand named wrongly: ' + l);
  });
  [['0', '10'], ['501', '10'], ['2.5', '10'], ['100', '0']].forEach(function (v) { runs++; if (!use('bjsession', v, ['mimic']).error) failures.push('bjsession ' + JSON.stringify(v) + ': accepted an input it should refuse'); });
}

// Every blackjack tool must be run here; a new tool without cases fails.
// The blackjack strategy calculator page mounts the bjplay tool, and its worked examples, from Module 1, are
// written by hand: every figure must be what the engine gives, in the course's game (rules()), which the page
// states above the calculator.
(function () {
  var N = require('../assets/tool-numbers.js'), page = require('./free-tool-page.js').freeToolPageProblems;
  function gbp(x) { return '£' + N.decimals(x, 2); }
  function pc(x) { return N.decimals(x * 100, 2) + '%'; }
  var r = B.rules(), v10 = B.hand(r, 9, 5, 9).options, v6 = B.hand(r, 9, 5, 5).options;
  var shoe = 52 * r.decks, perValue = 4 * r.decks, tens = 16 * r.decks;
  var left = shoe - 3, sixToNine = perValue * 4 - 1, tensLeft = tens - 2, bust = sixToNine + tensLeft;
  failures.push.apply(failures, page('blackjack-strategy-calculator', 'bjplay', [
    r.decks + ' decks shuffled together, the dealer stands on soft 17, you may double on any two cards and after a split, blackjack pays 3 to 2, and the dealer takes a second card only after every player has finished (no hole card)',
    'Cards left: ' + shoe + ' − 3 = ' + left,
    '  ' + perValue + ' × 4 − 1 = ' + sixToNine,
    'Ten-value cards left: ' + tens + ' − 2 = ' + tensLeft,
    'Bust cards: ' + sixToNine + ' + ' + tensLeft + ' = ' + bust,
    'Chance: ' + bust + ' ÷ ' + left + ' = ' + pc(bust / left),
    '  Stand: £10 × ' + pc(-v10.stand) + ' = ' + gbp(-10 * v10.stand) + ' lost',
    '  Hit: £10 × ' + pc(-v10.hit) + ' = ' + gbp(-10 * v10.hit) + ' lost',
    '  Hitting saves ' + gbp(10 * (v10.hit - v10.stand)),
    '16 against a 6: standing saves ' + gbp(10 * (v6.stand - v6.hit)),
    'hitting loses ' + gbp(10 * (v10.hit - v10.stand)) + ' less on £10',
    'the house edge against the best play is ' + pc(B.houseEdge(r)),
    // The FAQ
    'Standing loses ' + gbp(-10 * v10.stand) + ' on a £10 stake on average and hitting ' + gbp(-10 * v10.hit) + ': both lose, and hitting loses ' + gbp(10 * (v10.hit - v10.stand)) + ' less',
    'standing saves ' + gbp(10 * (v6.stand - v6.hit)) + ' on a £10 stake',
    'a house edge of ' + pc(B.houseEdge(r)) + ' in this game'
  ]));
  if (!(r.decks === 6 && !r.hitSoft17 && r.double === 'any' && r.doubleAfterSplit && r.blackjackPays === 1.5 && !r.holeCard)) failures.push('blackjack-strategy-calculator: the page states the course\'s game, and rules() has changed');
  if (!(v10.hit > v10.stand && v10.stand < 0 && v6.stand > v6.hit)) failures.push('blackjack-strategy-calculator: the page says hit 16 against a 10 (both losing) and stand against a 6');
  has(use('bjplay', ['10'], ['9', '5', '9', 'no', 'stand', '6']), 'Hit: £10.00 × −' + pc(-v10.hit).replace('%', '') + '% = −' + gbp(-10 * v10.hit));
})();

TOOLS.forEach(function (name) { if (!ran[name]) failures.push(name + ': no inputs are run for this tool in scripts/test-blackjack-tools.js'); });

if (failures.length) {
  console.error('Blackjack tools: working that does not give the result shown, or valid input refused:\n  ' + failures.slice(0, 25).join('\n  ') + (failures.length > 25 ? '\n  …and ' + (failures.length - 25) + ' more' : ''));
  process.exit(1);
}
console.log('blackjack tools: ' + TOOLS.join(', ') + ' run on ' + runs + ' inputs; ' + checked + ' line(s) of working give the result shown');
