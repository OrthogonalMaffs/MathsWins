#!/usr/bin/env node
/* Runs every Lottery tool (/assets/lottery-tools.js) in Node on many inputs and
 * checks that each line of working it shows gives the result it shows, with
 * the same check the lesson pages use (scripts/working-check.js). Valid inputs
 * must give working, not an error; games run from 2 balls to 99, with and
 * without a bonus ball, over 1 to 4 rounds. UK Lotto's figures are checked
 * line by line against the published odds.
 *
 * The tools run unchanged, with tool-numbers.js, lesson-tools.js and
 * lottery-engine.js, in the shared stand-in for the page
 * (scripts/tool-harness.js). No network, no browser.
 *
 *   node scripts/test-lottery-tools.js
 */
'use strict';
var workingProblems = require('./working-check.js').workingProblems;
var BUILD_TOOLS = require('./build-lessons.js').TOOLS;
var TOOLS = Object.keys(BUILD_TOOLS).filter(function (name) { return BUILD_TOOLS[name].scripts.indexOf('/assets/lottery-tools.js') !== -1; });
var use = require('./tool-harness.js').load(['assets/tool-numbers.js', 'assets/lesson-tools.js', 'assets/lottery-engine.js', 'assets/lottery-tools.js'], TOOLS).use;

var failures = [], checked = 0, runs = 0, ran = {};
function record(tool, values, choices, r, mustWork) {
  runs++; ran[tool] = true;
  if (r.error && mustWork) { failures.push(tool + ' ' + JSON.stringify(values) + ' ' + JSON.stringify(choices) + ': refused valid input: ' + r.error); return; }
  var w = workingProblems(r.lines);
  checked += w.checked;
  w.problems.forEach(function (p) { failures.push(tool + ' ' + JSON.stringify(values) + ' ' + JSON.stringify(choices) + ': ' + p); });
}

if (TOOLS.indexOf('lines') !== -1) {
  // Every game up to 30 balls, each way.
  for (var n = 2; n <= 30; n++) for (var k = 1; k < n && k <= 10; k++) {
    ['yes', 'no'].forEach(function (b) {
      if (b === 'yes' && k < 2) return;
      ['1', '2', '3', '4'].forEach(function (r) {
        var least = String(1 + (n * 7 + k * 3) % k), v = [String(n), String(k), least];
        record('lines', v, [b, r], use('lines', v, [b, r]), true);
      });
    });
  }
  // Large games, at random.
  var seed = 11;
  function rnd(m) { seed = (seed * 16807) % 2147483647; return Math.floor(seed / 2147483647 * m); }
  for (var t = 0; t < 1500; t++) {
    var nn = 31 + rnd(69), kk = 1 + rnd(10), bb = kk >= 2 && rnd(2) ? 'yes' : 'no', rr = String(1 + rnd(4)), ll = String(1 + rnd(kk));
    var vv = [String(nn), String(kk), ll];
    record('lines', vv, [bb, rr], use('lines', vv, [bb, rr]), true);
  }
  // UK Lotto, as Module 1 teaches it.
  var lotto = use('lines', ['59', '6', '2'], ['yes', '2']), text = lotto.lines.join('\n');
  ['Lines: C(59, 6) = 45,057,474', 'Match 5 + bonus: C(6, 5) = 6 lines', 'Match 5: 6 × 53 − 6 = 312 lines',
    '= 20 × 23,426 = 468,520 lines', '1 in: 45,057,474 ÷ 6 = 7,509,579', '1 in: 45,057,474 ÷ 312 = 144,415',
    '1 in: 45,057,474 ÷ 20,670 = 2,180', '1 in: 45,057,474 ÷ 468,520 = 96.2', '1 in: 45,057,474 ÷ 4,392,375 = 10.3',
    'Top prize per line: 45,057,474 ÷ 2 ≈ 22,528,737', '4,881,884 ÷ 45,057,474', 'Any prize per line: 100% − 79.5% = 20.5%'].forEach(function (want) {
    if (text.indexOf(want) === -1) failures.push('lines (UK Lotto): missing "' + want + '"');
  });
  if (lotto.text.indexOf('about 1 line in 4.9') === -1) failures.push('lines (UK Lotto): the summary should say about 1 line in 4.9');
  // Refused.
  [[['1', '1', '1'], ['no', '1']], [['100', '6', '2'], ['yes', '2']], [['59', '0', '1'], ['no', '1']], [['59', '11', '2'], ['no', '1']],
    [['6', '6', '2'], ['no', '1']], [['59', '6', '0'], ['yes', '2']], [['59', '6', '7'], ['yes', '2']], [['59.5', '6', '2'], ['yes', '2']],
    [['59', 'six', '2'], ['yes', '2']], [['10', '1', '1'], ['yes', '1']]].forEach(function (c) {
    runs++;
    if (!use('lines', c[0], c[1]).error) failures.push('lines ' + JSON.stringify(c) + ': accepted an input it should refuse');
  });
}

// Every lottery tool must be run here; a new tool without cases fails.
TOOLS.forEach(function (name) { if (!ran[name]) failures.push(name + ': no inputs are run for this tool in scripts/test-lottery-tools.js'); });

if (failures.length) {
  console.error('Lottery tools: working that does not give the result shown, or valid input refused:\n  ' + failures.slice(0, 25).join('\n  ') + (failures.length > 25 ? '\n  …and ' + (failures.length - 25) + ' more' : ''));
  process.exit(1);
}
console.log('lottery tools: ' + TOOLS.join(', ') + ' run on ' + runs + ' inputs; ' + checked + ' line(s) of working give the result shown');
