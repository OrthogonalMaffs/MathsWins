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
  // The input that stopped Q18's second run: a prize all but certain over four rounds. The no-prize chance is too small to
  // show as a plain figure, so it is a bound, and "Any prize" stands on its own, never as 100%.
  var sure = use('lines', ['20', '10', '1'], ['no', '4']), sureText = sure.lines.join('\n');
  record('lines', ['20', '10', '1'], ['no', '4'], sure, true);
  ['  0.001% × 0.001% × 0.001% × 0.001% = less than 0.1%', 'Any prize per line: more than 99.9%'].forEach(function (want) {
    if (sureText.indexOf(want) === -1) failures.push('lines (20 balls, 10 drawn, 4 rounds): missing "' + want + '"');
  });
  if (/100\.0%|= 0\.0%/.test(sureText)) failures.push('lines (20 balls, 10 drawn, 4 rounds): a chance shown as certain or impossible');
  // A small no-prize chance that can still be shown: the working stays, with the places it needs.
  var close = use('lines', ['12', '6', '1'], ['no', '2']).lines.join('\n');
  if (close.indexOf('Any prize per line: 100% − 0.0001% = 99.9999%') === -1) failures.push('lines (12 balls, 6 drawn, 2 rounds): the any-prize working should keep its places');
  // Refused.
  [[['1', '1', '1'], ['no', '1']], [['100', '6', '2'], ['yes', '2']], [['59', '0', '1'], ['no', '1']], [['59', '11', '2'], ['no', '1']],
    [['6', '6', '2'], ['no', '1']], [['59', '6', '0'], ['yes', '2']], [['59', '6', '7'], ['yes', '2']], [['59.5', '6', '2'], ['yes', '2']],
    [['59', 'six', '2'], ['yes', '2']], [['10', '1', '1'], ['yes', '1']]].forEach(function (c) {
    runs++;
    if (!use('lines', c[0], c[1]).error) failures.push('lines ' + JSON.stringify(c) + ': accepted an input it should refuse');
  });
}

var seed2 = 23;
function rnd2(m) { seed2 = (seed2 * 16807) % 2147483647; return Math.floor(seed2 / 2147483647 * m); }
function money2() { var c = [0, 1, 2, 5, 10, 25, 30, 50, 140, 1000, 1750, 25000, 1000000, 0.5, 2.5, 12.34]; return String(c[rnd2(c.length)]); }
if (TOOLS.indexOf('value') !== -1) {
  for (var vt = 0; vt < 1500; vt++) {
    var vv = [money2(), money2(), money2(), money2(), money2(), String([0, 5, 8.88, 9.79, 12.5, 50, 99.99][rnd2(7)]), String([2, 1, 0.5, 2.5, 4, 1000][rnd2(6)])];
    var vc = [String(1 + rnd2(4))];
    record('value', vv, vc, use('value', vv, vc), true);
  }
  var lv = use('value', ['1000000', '1000', '50', '10', '1', '8.88', '2'], ['2']).lines.join('\n');
  ['£1,000,000 × 6 ÷ 45,057,474 = £0.1332', '£10 × 468,520 ÷ 45,057,474 = £0.1040', '= £0.3645', '£0.3645 × 2 = £0.7290', 'Jackpot fund: 8.88% × £2.00 = £0.1776', 'Value: £0.7290 + £0.1776 = £0.9066', 'Loss: £2.00 − £0.9066 = £1.0934'].forEach(function (want) {
    if (lv.indexOf(want) === -1) failures.push('value (UK Lotto): missing "' + want + '"');
  });
  [[['-1', '1000', '50', '10', '1', '8.88', '2'], ['2']], [['1000000', '1000', '50', '10', '1', '100', '2'], ['2']], [['1000000', '1000', '50', '10', '1', '8.888', '2'], ['2']], [['1000000', '1000', '50', '10', '1', '8.88', '0'], ['2']], [['1000000', '1000', '50', '10', 'one', '8.88', '2'], ['2']]].forEach(function (c) {
    runs++;
    if (!use('value', c[0], c[1]).error) failures.push('value ' + JSON.stringify(c) + ': accepted an input it should refuse');
  });
}
if (TOOLS.indexOf('hot') !== -1) {
  for (var ht = 0; ht < 600; ht++) {
    var hn = 2 + rnd2(98), hk = 1 + rnd2(Math.min(10, hn - 1)), hd = [1, 2, 10, 52, 100, 104, 1000, 2500, 10000][rnd2(9)];
    var hv = [String(hn), String(hk), String(hd)];
    record('hot', hv, [], use('hot', hv), true);
  }
  var ho = use('hot', ['59', '6', '100']).lines.join('\n');
  ['Average count: 100 × 6 ÷ 59 = 10.2', '= 3.0', 'counts from 5 to 16'].forEach(function (want) { if (ho.indexOf(want) === -1) failures.push('hot (100 Lotto draws): missing "' + want + '"'); });
  [['59', '6', '0'], ['59', '6', '10001'], ['59', '6', '2.5'], ['59', '60', '100']].forEach(function (hv) { runs++; if (!use('hot', hv).error) failures.push('hot ' + JSON.stringify(hv) + ': accepted an input it should refuse'); });
}
if (TOOLS.indexOf('rolldown') !== -1) {
  for (var rt = 0; rt < 1500; rt++) {
    var rv = [String([0, 2000000, 3800000, 12000000, 28634399, 50000000, 1e9][rnd2(7)]), String([0, 10, 31, 33.62, 35, 99.99, 250][rnd2(7)]), String(1 + rnd2(1000)), String(1 + rnd2(60))];
    record('rolldown', rv, [], use('rolldown', rv), true);
  }
  var ro = use('rolldown', ['12,000,000', '35', '10', '10']);
  ['£12,000,000 × 2 ÷ 45,057,474 = £0.53', 'This draw: £0.73 + £0.53 = £1.26', '= £2.03', 'Cost each: 10 × £2.00 ÷ 10 = £2.00'].forEach(function (want) { if (ro.lines.join('\n').indexOf(want) === -1) failures.push('rolldown (default): missing "' + want + '"'); });
  ['about £28.6 million', 'the break-even Match 3 prize is £33.62'].forEach(function (want) { if (ro.text.indexOf(want) === -1) failures.push('rolldown (default): the summary should say "' + want + '"'); });
  if (use('rolldown', ['12,000,000', '31', '10', '10']).text.indexOf('a line is worth £1.95') === -1) failures.push('rolldown: a £31 Match 3 rolldown should make a line worth £1.95');
  [['-1', '35', '10', '10'], ['12000000', '35.555', '10', '10'], ['12000000', '35', '0', '10'], ['12000000', '35', '10', '1.5']].forEach(function (rv) { runs++; if (!use('rolldown', rv).error) failures.push('rolldown ' + JSON.stringify(rv) + ': accepted an input it should refuse'); });
}

if (TOOLS.indexOf('cost') !== -1) {
  for (var ct = 0; ct < 1500; ct++) {
    var cv = [String([0.5, 1, 2, 2.5, 4, 10, 25, 1000][rnd2(8)]), String(1 + rnd2(80)), String([0, 41.2, 45.33, 50, 55, 99.99, 100][rnd2(7)]), String([0, 1, 2.5, 4, 7, 12.25, 20][rnd2(7)])];
    record('cost', cv, [], use('cost', cv), true);
  }
  var co = use('cost', ['2', '50', '45.33', '4']);
  ['A year: £2.00 × 52 = £104.00', 'Spent: £104.00 × 50 = £5,200.00', 'Back: £5,200.00 × 45.33% = £2,357.16', 'Lost: £5,200.00 − £2,357.16 = £2,842.84', 'Pot after 50 years: £15,877.38'].forEach(function (want) { if (co.lines.join('\n').indexOf(want) === -1) failures.push('cost (default): missing "' + want + '"'); });
  [['0', '50', '45', '4'], ['2', '0', '45', '4'], ['2', '81', '45', '4'], ['2', '50', '101', '4'], ['2', '50', '45', '21'], ['2', '50.5', '45', '4']].forEach(function (cv) { runs++; if (!use('cost', cv).error) failures.push('cost ' + JSON.stringify(cv) + ': accepted an input it should refuse'); });
}
if (TOOLS.indexOf('annuity') !== -1) {
  for (var at = 0; at < 1500; at++) {
    var av = [String([1000, 1e6, 3.8e6, 1e8, 1.5e9, 1e10][rnd2(6)]), String(1 + rnd2(50)), String([0, 2, 5, 7.5, 20][rnd2(5)]), String([0, 1, 4, 6.25, 20][rnd2(5)])];
    record('annuity', av, [], use('annuity', av), true);
  }
  var an = use('annuity', ['100,000,000', '30', '5', '4']).text, an0 = use('annuity', ['100,000,000', '30', '0', '4']).text;
  if (an.indexOf('starts at £1,505,144 and ends at £6,195,375') === -1 || an.indexOf('about £52,053,422 today: 52.1%') === -1) failures.push('annuity (rising 5%): ' + an);
  if (an0.indexOf('about £59,945,715 today: 59.9%') === -1) failures.push('annuity (level): ' + an0);
  [['0', '30', '5', '4'], ['1e11', '30', '5', '4'], ['100000000', '0', '5', '4'], ['100000000', '51', '5', '4'], ['100000000', '30', '21', '4'], ['100000000', '30', '5', 'x']].forEach(function (av) { runs++; if (!use('annuity', av).error) failures.push('annuity ' + JSON.stringify(av) + ': accepted an input it should refuse'); });
}

// Every lottery tool must be run here; a new tool without cases fails.
// The lottery odds calculator page mounts the lines tool, and its worked examples, from Module 1, are
// written by hand: every figure must be what the engine gives.
(function () {
  var L = require('../assets/lottery-engine.js'), N = require('../assets/tool-numbers.js');
  var page = require('./free-tool-page.js').freeToolPageProblems;
  function grouped(x) { return String(N.nearest(x)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function pc(x, n) { return N.decimals(x * 100, n) + '%'; }
  var t = L.tiers(59, 6, true), lines = t.lines, ways = {};
  t.tiers.forEach(function (x) { ways[x.match + (x.bonus === true ? 'b' : '')] = x.ways; });
  var ordered = 59 * 58 * 57 * 56 * 55 * 54, orders = 6 * 5 * 4 * 3 * 2 * 1;
  var win = ways['6'] + ways['5b'] + ways['5'] + ways['4'] + ways['3'] + ways['2'], q = win / lines;
  var qShown = Number(N.decimals(q * 100, 2)), noneShown = N.decimals(100 - qShown, 2), bothShown = N.decimals(Math.pow(Number(noneShown) / 100, 2) * 100, 1);
  if (ordered / orders !== lines || L.choose(59, 6) !== lines) failures.push('lottery-odds-calculator: the lines should be C(59, 6)');
  if (L.choose(6, 3) * L.choose(53, 3) !== ways['3']) failures.push('lottery-odds-calculator: Match 3 should be C(6, 3) × C(53, 3)');
  failures.push.apply(failures, page('lottery-odds-calculator', 'lines', [
    '= ' + grouped(ordered) + '\nOrders of one set of six:\n  6 × 5 × 4 × 3 × 2 × 1 = ' + orders + '\nLines: ' + grouped(ordered) + ' ÷ ' + orders + '\n= ' + grouped(lines),
    '= ' + L.choose(6, 3) + '\nThree of the 53 not drawn:',
    '= ' + grouped(L.choose(53, 3)) + '\nLines: ' + L.choose(6, 3) + ' × ' + grouped(L.choose(53, 3)) + ' = ' + grouped(ways['3']),
    'Odds, 1 in: ' + grouped(lines) + ' ÷ ' + grouped(ways['3']) + '\n= ' + N.decimals(lines / ways['3'], 1),
    '<tr><td>Match 6</td><td>' + ways['6'] + '</td><td>' + grouped(lines) + '</td></tr>',
    '<tr><td>Match 5 + Bonus</td><td>' + ways['5b'] + '</td><td>' + grouped(lines / ways['5b']) + '</td></tr>',
    '<tr><td>Match 5</td><td>' + ways['5'] + '</td><td>' + grouped(lines / ways['5']) + '</td></tr>',
    '<tr><td>Match 4</td><td>' + grouped(ways['4']) + '</td><td>' + grouped(lines / ways['4']) + '</td></tr>',
    '<tr><td>Match 3</td><td>' + grouped(ways['3']) + '</td><td>' + N.decimals(lines / ways['3'], 1) + '</td></tr>',
    '<tr><td>Match 2</td><td>' + grouped(ways['2']) + '</td><td>' + N.decimals(lines / ways['2'], 1) + '</td></tr>',
    '<tr><td>Any prize</td><td>' + grouped(win) + '</td><td>' + N.decimals(lines / win, 1) + '</td></tr>',
    '  100% − ' + qShown.toFixed(2) + '% = ' + noneShown + '%',
    '  ' + noneShown + '% × ' + noneShown + '% = ' + bothShown + '%',
    'Something: 100% − ' + bothShown + '% = ' + N.decimals(100 - Number(bothShown), 1) + '%',
    'A line wins something ' + pc(N.atLeastOnce(q, 2), 1) + ' of the time',
    '1 in ' + grouped(lines) + ' of matching all six',
    // The FAQ
    'In one round, 1 in ' + grouped(lines),
    'in one round ' + pc(q, 2) + ' of the time, and in at least one of two rounds ' + pc(N.atLeastOnce(q, 2), 1) + ' of the time: not twice as often',
    ways['5b'] + ' of the ' + (ways['5b'] + ways['5']) + ' lines that match five'
  ]));
  var r = use('lines', ['59', '6', '2'], ['yes', '2']);
  if (r.lines.join('\n').indexOf('Lines: C(59, 6) = ' + grouped(lines)) === -1) failures.push('lines: with the page\'s game it should show "Lines: C(59, 6) = ' + grouped(lines) + '"');
})();

TOOLS.forEach(function (name) { if (!ran[name]) failures.push(name + ': no inputs are run for this tool in scripts/test-lottery-tools.js'); });

if (failures.length) {
  console.error('Lottery tools: working that does not give the result shown, or valid input refused:\n  ' + failures.slice(0, 25).join('\n  ') + (failures.length > 25 ? '\n  …and ' + (failures.length - 25) + ' more' : ''));
  process.exit(1);
}
console.log('lottery tools: ' + TOOLS.join(', ') + ' run on ' + runs + ' inputs; ' + checked + ' line(s) of working give the result shown');
