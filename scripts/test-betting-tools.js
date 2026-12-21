#!/usr/bin/env node
/* Runs every Sports Betting tool (/assets/betting-tools.js) in Node on many
 * inputs and checks that each line of working it shows gives the result it
 * shows, with the same check the lesson pages use (scripts/working-check.js).
 * Valid inputs must give working, not an error; the inputs mix fractional and
 * decimal prices, short and very long prices, and awkward stakes.
 *
 * The tools run unchanged, with tool-numbers.js, lesson-tools.js and
 * betting-engine.js, in the shared stand-in for the page
 * (scripts/tool-harness.js). No network, no browser.
 *
 *   node scripts/test-betting-tools.js
 */
'use strict';
var fs = require('fs');
var path = require('path');
var workingProblems = require('./working-check.js').workingProblems, readShown = require('./working-check.js').readShown;
// Shown figures are read through working-check.js's one reader, which understands the bounds
// percent() shows ("less than 0.1%"). The figure after `label` on its line, or null.
function shownAfter(lines, label) {
  var line = lines.filter(function (l) { return label.test(l); })[0];
  return line ? readShown(line.replace(label, '').replace(/(,\s|\s\().*$/, '')) : null;
}
// Chances shown for results that cover every case can add up to 100%: the low ends of
// their ranges add up to no more than 100% and the high ends to no less.
function addsToWhole(ranges) {
  if (ranges.some(function (r) { return !r; })) return false;
  var low = ranges.reduce(function (t, r) { return t + r.low; }, 0), high = ranges.reduce(function (t, r) { return t + r.high; }, 0);
  return low <= 1 + 1e-9 && high >= 1 - 1e-9;
}
function describe(ranges) { return JSON.stringify(ranges.map(function (r) { return r && [Number((r.low * 100).toPrecision(6)), Number((r.high * 100).toPrecision(6))]; })); }

var ROOT = path.join(__dirname, '..');
var TOOLS = Object.keys(require('./build-lessons.js').TOOLS).filter(function (name) {
  return require('./build-lessons.js').TOOLS[name].scripts.indexOf('/assets/betting-tools.js') !== -1;
});

// The tools, run in Node by the shared harness (scripts/tool-harness.js).
var harness = require('./tool-harness.js').load(['assets/tool-numbers.js', 'assets/lesson-tools.js', 'assets/betting-engine.js', 'assets/betting-tools.js'], TOOLS);
var use = harness.use, context = harness.context;

// --- Inputs ------------------------------------------------------------------
var seed = 2026;
function rnd(n) { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % n; }
function aPrice() {
  if (rnd(2)) return (1 + rnd(40)) + '/' + (1 + rnd(20));
  var choices = [1.01, 1.05, 1.1, 1.25, 1.5, 1.67, 1.8, 1.91, 2, 2.1, 2.38, 3.4, 3.6, 3.75, 4.33, 6, 9.5, 11, 15, 26, 41, 51, 101, 251, 1001];
  return String(choices[rnd(choices.length)]);
}
var STAKES = ['10', '2.50', '1', '0.01', '33.33', '999999.99', '1000000'];

var failures = [], checked = 0, runs = 0;
var ran = {};
function record(tool, values, r, mustWork) {
  runs++; ran[tool] = true;
  if (r.error && mustWork) { failures.push(tool + ' ' + JSON.stringify(values) + ': refused valid input: ' + r.error); return; }
  var w = workingProblems(r.lines);
  checked += w.checked;
  w.problems.forEach(function (p) { failures.push(tool + ' ' + JSON.stringify(values) + ': ' + p); });
}

if (TOOLS.indexOf('odds') !== -1) {
  for (var a = 1; a <= 30; a++) for (var b = 1; b <= 30; b++) STAKES.forEach(function (st) { record('odds', [a + '/' + b, st], use('odds', [a + '/' + b, st]), true); });
  for (var c = 101; c <= 2000; c += 7) ['10', '2.50', '999999.99'].forEach(function (st) { var d = (c / 100).toFixed(2); record('odds', [d, st], use('odds', [d, st]), true); });
  record('odds', ['evens', '10'], use('odds', ['evens', '10']), true);
}
['book', 'fair'].forEach(function (tool) {
  if (TOOLS.indexOf(tool) === -1) return;
  for (var t = 0; t < 1500; t++) {
    var size = 2 + rnd(5), prices = [];
    for (var k = 0; k < size; k++) prices.push(aPrice());
    var values = tool === 'book' ? [prices.join(', '), STAKES[rnd(STAKES.length)]] : [prices.join(', ')];
    var r = use(tool, values);
    // A set of prices adding up to less than 100% is refused or explained, not worked.
    var book = prices.reduce(function (s, p) { var f = p.split('/'); return s + (f.length === 2 ? Number(f[1]) / (Number(f[0]) + Number(f[1])) : 1 / Number(p)); }, 0);
    record(tool, values, r, book >= 1);
  }
});

if (TOOLS.indexOf('acca') !== -1) {
  for (var t2 = 0; t2 < 1500; t2++) {
    var legs = [], nLegs = 1 + rnd(10);
    for (var j = 0; j < nLegs; j++) legs.push(aPrice());
    var bookPct = (100 + rnd(3001) / 100).toFixed(2);
    var vals = [legs.join(', '), STAKES[rnd(STAKES.length)], bookPct];
    // Only accumulators the tool works with (a combined price up to 100,000) must give working.
    var combined = legs.reduce(function (pr, q) { var f = q.split('/'); return pr * (f.length === 2 ? (Number(f[0]) + Number(f[1])) / Number(f[1]) : Number(q)); }, 1);
    record('acca', vals, use('acca', vals), combined <= 100000);
  }
}
if (TOOLS.indexOf('goals') !== -1) {
  for (var x = 1; x <= 60; x += 3) for (var y = 1; y <= 60; y += 3) {
    var gv = [(x / 10).toFixed(1), (y / 10).toFixed(1)], gr = use('goals', gv);
    record('goals', gv, gr, true);
    // Home win, draw and away win, as shown, add up to 100% (to within the rounding of three figures).
    var hda = ['Home win', 'Draw', 'Away win'].map(function (lab) { return shownAfter(gr.lines, new RegExp('^' + lab + ': ')); });
    if (!addsToWhole(hda)) failures.push('goals ' + JSON.stringify(gv) + ': home, draw and away, as shown, cannot add up to 100%: ' + describe(hda));
  }
  // The averages Module 6 and 7 show (to three places) are accepted and shown as typed; a fourth place, nought and above 6 are refused.
  [['1.620', '0.968'], ['1.62', '0.968'], ['6', '0.001']].forEach(function (gv) {
    var gr = use('goals', gv);
    record('goals', gv, gr, true);
    if (gr.lines.join('\n').indexOf('(average ' + gv[1] + ')') === -1 && gv[1] === '0.968') failures.push('goals ' + JSON.stringify(gv) + ': the away average is not shown as typed');
  });
  [['1.6201', '1'], ['0', '1'], ['6.001', '1'], ['1.5', 'two']].forEach(function (gv) {
    if (!use('goals', gv).error) failures.push('goals ' + JSON.stringify(gv) + ': accepted an average it should refuse');
  });
}
// Half-time/full-time: the nine results, as shown, add up to 100% (to within the rounding of nine figures),
// and the half-time result as shown matches the rows.
if (TOOLS.indexOf('htft') !== -1) {
  [['1.62', '0.968', '45'], ['1.5', '1.1', '50'], ['0.3', '2.4', '40'], ['3.1', '0.6', '55.5'], ['6', '6', '99.9'], ['0.001', '0.001', '0.1']].forEach(function (hv) {
    var hr = use('htft', hv);
    record('htft', hv, hr, true);
    var nine = hr.lines.filter(function (l) { return /^ {2}\w+\/\w+: /.test(l); }).map(function (l) { return shownAfter([l], /^ {2}\w+\/\w+: /); });
    if (nine.length !== 9 || !addsToWhole(nine)) failures.push('htft ' + JSON.stringify(hv) + ': ' + nine.length + ' results, as shown, that cannot add up to 100%: ' + describe(nine));
  });
  [['1.62', '0.968', '0'], ['1.62', '0.968', '100'], ['1.62', '0.968', '45.55'], ['7', '1', '45'], ['1.5', '', '45']].forEach(function (hv) {
    if (!use('htft', hv).error) failures.push('htft ' + JSON.stringify(hv) + ': accepted an input it should refuse');
  });
}
// Asian handicaps: every quarter line from −3 to +3 at random prices and stakes; working must give the amount shown.
if (TOOLS.indexOf('asian') !== -1) {
  var aSeed = 11;
  function aRand() { aSeed = (aSeed * 16807) % 2147483647; return aSeed / 2147483647; }
  for (var aq = -12; aq <= 12; aq++) for (var ai = 0; ai < 40; ai++) {
    var aLine = (aq > 0 ? '+' : '') + String(aq / 4), aPrice = (1.01 + Math.floor(aRand() * 400) / 100).toFixed(2), aStake = (Math.floor(aRand() * 100000) / 100 + 0.01).toFixed(2);
    var av = [aLine, aPrice, aStake, ai % 2 ? '' : '1.62', ai % 2 ? '' : '0.968'], ar = use('asian', av);
    record('asian', av, ar, true);
  }
  var fracCase = ['-0.25', '11/10', '10', '', ''];
  record('asian', fracCase, use('asian', fracCase), true);
  [['-0.6', '2', '10', '', ''], ['-5.25', '2', '10', '', ''], ['-0.75', '1', '10', '', ''], ['-0.75', '2', '0', '', ''], ['-0.75', '2', '10', '1.5', '']].forEach(function (av) {
    if (!use('asian', av).error) failures.push('asian ' + JSON.stringify(av) + ': accepted an input it should refuse');
  });
  // A one-goal win at −0.75 for £10 at 2.10 is £15.50, as Module 9 says for its own price.
  var nine = use('asian', ['-0.75', '2.10', '10', '', '']).lines.join('\n');
  if (nine.indexOf('Wins by 1: £10.00 ÷ 2 × 2.10 + £10.00 ÷ 2 = £15.50') === -1) failures.push('asian: a one-goal win at −0.75 is not settled as half won, half pushed');
}
// Staking: random chances, prices and bankrolls; working must give the stake shown.
if (TOOLS.indexOf('stake') !== -1) {
  var sSeed = 5;
  function sRand() { sSeed = (sSeed * 16807) % 2147483647; return sSeed / 2147483647; }
  for (var si = 0; si < 1500; si++) {
    var sv = [(Math.floor(sRand() * 989) / 10 + 1).toFixed(1).replace(/\.0$/, si % 3 ? '.0' : ''), (1.01 + Math.floor(sRand() * 900) / 100).toFixed(2), (Math.floor(sRand() * 1e6) / 100 + 0.01).toFixed(2), String(1 + Math.floor(sRand() * 2000)), String(1 + Math.floor(sRand() * 30))];
    var sr = use('stake', sv);
    record('stake', sv, sr, true);
  }
  var tenRun = use('stake', ['55', '2.00', '1000', '1000', '10']).lines.join('\n');
  if (tenRun.indexOf('Kelly stake: £1,000.00 × 0.10 ÷ 1.00 = £100.00') === -1 || tenRun.indexOf('10 or more losses in a row in 1000 bets: 16.98%') === -1) failures.push('stake: Module 10\'s figures are not given (Kelly £100.00; run of 10 in 1000 bets 16.98%)');
  record('stake', ['55', '1000', '1000', '100', '5'], use('stake', ['55', '1000', '1000', '100', '5']), true);
  if (!use('stake', ['55', '1000.01', '1000', '100', '5']).error) failures.push('stake: accepted a price above 1000');
  [['0', '2', '1000', '100', '5'], ['100', '2', '1000', '100', '5'], ['55', '1', '1000', '100', '5'], ['55', '2', '1000', '0', '5'], ['55', '2', '1000', '100', '0'], ['55.55', '2', '1000', '100', '5']].forEach(function (sv) {
    if (!use('stake', sv).error) failures.push('stake ' + JSON.stringify(sv) + ': accepted an input it should refuse');
  });
}
// Record: Module 11's figures, and refusals.
if (TOOLS.indexOf('record') !== -1) {
  [['1000', '2.00', '3'], ['400', '5.50', '-2.5'], ['10', '1.01', '0'], ['1000000', '1000', '1000'], ['250', '3', '12.5']].forEach(function (rv) { record('record', rv, use('record', rv), true); });
  var rec = use('record', ['1000', '2.00', '3']).lines.join('\n');
  if (rec.indexOf('±3.16%') === -1 || rec.indexOf('0.95 spreads') === -1 || rec.indexOf('17.1% of the time') === -1 || rec.indexOf('about 4,444.') === -1) failures.push('record: Module 11\'s figures are not given (±3.16%, 0.95 spreads, 17.1%, about 4,444 bets)');
  [['9', '2', '3'], ['1000', '1', '3'], ['1000', '2', '-100'], ['1000', '2', '3.25'], ['ten', '2', '3']].forEach(function (rv) {
    if (!use('record', rv).error) failures.push('record ' + JSON.stringify(rv) + ': accepted an input it should refuse');
  });
}
// Several-bet Kelly: one bet gives its own Kelly; two even-money bets at 55% give 9.9% each; refusals.
if (TOOLS.indexOf('kellymulti') !== -1) {
  [['55', '2.00', '100'], ['55, 55', '2.00, 2.00', '100'], ['30, 55, 60', '4, 2, 1.8', '50'], ['50', '1.91', '100'], ['90, 85, 95, 80, 70, 60, 55, 52', '1.3, 1.35, 1.2, 1.4, 1.6, 1.9, 2, 2.1', '25']].forEach(function (kv) { record('kellymulti', kv, use('kellymulti', kv), true); });
  var two = use('kellymulti', ['55, 55', '2.00, 2.00', '100']).lines.join('\n');
  if (two.indexOf('Kelly alone 10.0%; stake 9.9%') === -1 || two.indexOf('Staked in all: 19.8%') === -1) failures.push('kellymulti: two even-money bets at 55% are not 9.9% each, 19.8% in all');
  [['55, 40', '2.00', '100'], ['100', '2', '100'], ['55', '1', '100'], ['55', '2', '0'], ['55', '2', '101'], ['1,1,1,1,1,1,1,1,1', '2,2,2,2,2,2,2,2,2', '100']].forEach(function (kv) {
    if (!use('kellymulti', kv).error) failures.push('kellymulti ' + JSON.stringify(kv) + ': accepted an input it should refuse');
  });
}
// Exchange: random prices, stakes and commission rates; working must give the amounts shown.
if (TOOLS.indexOf('exchange') !== -1) {
  var xSeed = 9;
  function xRand() { xSeed = (xSeed * 16807) % 2147483647; return xSeed / 2147483647; }
  for (var xi = 0; xi < 1500; xi++) {
    var xv = [(1.01 + Math.floor(xRand() * 2000) / 100).toFixed(2), (Math.floor(xRand() * 100000) / 100 + 0.01).toFixed(2), String(Math.floor(xRand() * 100) / 10)];
    record('exchange', xv, use('exchange', xv), true);
  }
  var ex = use('exchange', ['3.00', '10', '5']).lines.join('\n');
  if (ex.indexOf('Wins: £10.00 × (3.00 − 1) × (1 − 5%) = £19.00 profit') === -1 || ex.indexOf('= £20.00 lost (the liability)') === -1) failures.push('exchange: Module 13\'s figures are not given (£19.00 back profit, £20.00 liability)');
  [['1', '10', '5'], ['3', '0', '5'], ['3', '10', '50'], ['3', '10', '5.55']].forEach(function (xv) {
    if (!use('exchange', xv).error) failures.push('exchange ' + JSON.stringify(xv) + ': accepted an input it should refuse');
  });
}
// Free bets, hedges and in-play: random cases through the working check, the modules' own figures, and refusals.
var zSeed = 13;
function zRand() { zSeed = (zSeed * 16807) % 2147483647; return zSeed / 2147483647; }
function zPrice() { return (1.01 + Math.floor(zRand() * 1500) / 100).toFixed(2); }
if (TOOLS.indexOf('freebet') !== -1) {
  // Fields: free stake, back price, book %, lay price, commission %, qualifying stake, back and lay; the drop-down is the type.
  for (var fi = 0; fi < 1500; fi++) {
    var fb = zPrice(), qb = zPrice();
    var fv = [(Math.floor(zRand() * 20000) / 100 + 0.01).toFixed(2), fb, String(100 + Math.floor(zRand() * 300) / 10), fi % 4 === 0 ? '' : (Number(fb) + Math.floor(zRand() * 50) / 100).toFixed(2), String(Math.floor(zRand() * 100) / 10),
      fi % 3 === 0 ? '' : (Math.floor(zRand() * 5000) / 100 + 0.01).toFixed(2), qb, (Number(qb) + Math.floor(zRand() * 20) / 100).toFixed(2)];
    record('freebet', fv, use('freebet', fv, [fi % 2 ? 'sr' : 'snr']), true);
  }
  // Module 14's figures, and the free-bet page's examples, must be what the tool gives.
  var fm = use('freebet', ['10', '6.00', '105', '6.20', '5', '10', '2.10', '2.16'], ['snr']).lines.join('\n');
  ['Fair chance: 1 ÷ (6.00 × 105%) = 15.87%', '= £7.94', 'Lay stake: £10.00 × (6.00 − 1) ÷ (6.20 − 5%) = £8.13', '= £7.72', 'Qualifying lay: £10.00 × 2.10 ÷ (2.16 − 5%) = £9.95', '= −£0.55', 'Whole offer, laid off: about £7.18'].forEach(function (want) {
    if (fm.indexOf(want) === -1) failures.push('freebet: Module 14\'s figures are not given: missing "' + want + '"');
  });
  var sr = use('freebet', ['10', '6.00', '105', '', '5', '', '', ''], ['sr']).lines.join('\n');
  if (sr.indexOf('Value: £10.00 × 6.00 ÷ (6.00 × 105%) = £9.52') === -1) failures.push('freebet: a stake-returned free bet at 6.00 on a 105% book is not worth £9.52');
  var short = use('freebet', ['10', '2.00', '105', '', '5', '', '', ''], ['snr']).lines.join('\n');
  if (short.indexOf('= £4.76') === -1) failures.push('freebet: a stake-not-returned free bet at 2.00 on a 105% book is not worth £4.76');
  [['0', '6', '105', '', '5', '', '', ''], ['10', '1', '105', '', '5', '', '', ''], ['10', '6', '99', '', '5', '', '', ''], ['10', '6', '105', '6.2', '50', '', '', ''], ['10', '6', '105', '6.2', '5', '10', '2.1', '']].forEach(function (v) {
    if (!use('freebet', v, ['snr']).error) failures.push('freebet ' + JSON.stringify(v) + ': accepted an input it should refuse');
  });
}
if (TOOLS.indexOf('hedge') !== -1) {
  for (var hi = 0; hi < 1500; hi++) {
    var hv = [(Math.floor(zRand() * 100000) / 100 + 0.01).toFixed(2), zPrice(), zPrice(), String(Math.floor(zRand() * 100) / 10), hi % 3 ? (Math.floor(zRand() * 10000) / 100).toFixed(2) : ''];
    record('hedge', hv, use('hedge', hv), true);
  }
  var hm = use('hedge', ['10', '5.00', '2.52', '5', '18']).lines.join('\n');
  if (hm.indexOf('= £20.24') === -1 || hm.indexOf('= £9.23') === -1 || hm.indexOf('= £19.84') === -1) failures.push('hedge: Module 15\'s figures are not given (lay £20.24, £9.23 either way, fair £19.84)');
  [['0', '5', '2.5', '5', ''], ['10', '5', '1', '5', ''], ['10', '5', '2.5', '5', 'lots']].forEach(function (v) { if (!use('hedge', v).error) failures.push('hedge ' + JSON.stringify(v) + ': accepted an input it should refuse'); });
}
if (TOOLS.indexOf('inplay') !== -1) {
  for (var ii = 0; ii < 400; ii++) {
    var iv = [(0.1 + Math.floor(zRand() * 50) / 10).toFixed(1), (0.1 + Math.floor(zRand() * 50) / 10).toFixed(1), String(Math.floor(zRand() * 91)), String(Math.floor(zRand() * 5)), String(Math.floor(zRand() * 5)), String(20 + Math.floor(zRand() * 60))];
    var ir = use('inplay', iv);
    record('inplay', iv, ir, true);
    var hda2 = ['Home win', 'Draw', 'Away win'].map(function (lab) { return shownAfter(ir.lines, new RegExp(lab + ': ')); });
    if (!addsToWhole(hda2)) failures.push('inplay ' + JSON.stringify(iv) + ': results, as shown, cannot add up to 100%: ' + describe(hda2));
  }
  [['1.62', '0.968', '91', '0', '0', '45'], ['1.62', '0.968', '35', '21', '0', '45'], ['1.62', '0.968', '35', '1', '0', '100']].forEach(function (v) { if (!use('inplay', v).error) failures.push('inplay ' + JSON.stringify(v) + ': accepted an input it should refuse'); });
}
// The free-bet calculator page uses the same freebet tool, and its worked examples are written by hand:
// every figure in them must be what the engine gives.
(function () {
  var page = fs.readFileSync(path.join(ROOT, 'tools/free-bet-calculator/index.html'), 'utf8'), E = context.mwBetting, N2 = context.mwNumbers;
  function gbp(x) { return '£' + N2.decimals(x, 2); }
  var want = [
    '<section class="tool" data-tool="freebet">',
    '<script src="/assets/betting-tools.js"></script>',
    '= ' + gbp(E.freeBetValue(10, 2, E.fairInProportion(2, 1.05))),
    '= ' + gbp(E.freeBetValue(10, 6, E.fairInProportion(6, 1.05))),
    'At any price: £10 ÷ 105% = ' + gbp(E.freeBetValueReturned(10, 6, E.fairInProportion(6, 1.05))),
    '= ' + gbp(E.freeLayStake(10, 6, 6.2, 0.05)),
    '× (1 − 5%) = ' + gbp(E.freeLayKept(10, 6, 6.2, 0.05)),
    // What the lay-off keeps against the value: commission's cost, the fair price, and what laying below it gains.
    'commission costs about ' + gbp(E.freeLayStake(10, 6, 6.2, 0) - E.freeLayKept(10, 6, 6.2, 0.05)),
    'below the fair price of ' + N2.decimals(1 / E.fairInProportion(6, 1.05), 2) + ', gains about ' + gbp(E.freeLayStake(10, 6, 6.2, 0) - E.freeBetValue(10, 6, E.fairInProportion(6, 1.05)))
  ];
  want.forEach(function (w) { if (page.indexOf(w) === -1) failures.push('tools/free-bet-calculator: missing "' + w + '" (its examples must match the engine and it must use the freebet tool)'); });
  ['removes all gambling', 'guaranteed', 'optimal', 'less commission and the gap'].forEach(function (w) { if (page.toLowerCase().indexOf(w) !== -1) failures.push('tools/free-bet-calculator: says "' + w + '"'); });
})();
// The overround and accumulator calculator pages use the book and acca tools, and their worked examples are
// written by hand: every figure in them must be what the engine gives.
(function () {
  var E = context.mwBetting, N2 = context.mwNumbers;
  function d(x, n) { return N2.decimals(x, n); }
  function pc(x) { return d(x * 100, 2) + '%'; }
  function pence(x) { return d(x * 100, 2) + 'p'; }
  function check(file, want) {
    var page = fs.readFileSync(path.join(ROOT, file), 'utf8');
    want.forEach(function (w) { if (page.indexOf(w) === -1) failures.push(file + ': missing "' + w + '" (its examples must match the engine and it must use its course tool)'); });
    ['guaranteed', 'optimal', 'removes all'].forEach(function (w) { if (page.toLowerCase().indexOf(w) !== -1) failures.push(file + ': says "' + w + '"'); });
    [/data-tool="/g, /<script src="\/assets\/betting-tools\.js"><\/script>/g].forEach(function (re) {
      var n = (page.match(re) || []).length;
      if (n !== 1) failures.push(file + ': ' + n + ' of ' + re + '; expected one');
    });
  }
  var coin = [1.91, 1.91], liv = [2.10, 3.40, 3.50], five = Math.pow(1.05, 5), ten = Math.pow(1.05, 10);
  check('tools/overround/index.html', [
    '<section class="tool" data-tool="book">',
    'Now each implied probability is ' + pc(1 / 1.91) + ', totalling ' + pc(E.book(coin)) + '. That extra ' + pc(E.overround(coin)) + ' is the overround',
    'Home 2.10 &rarr; 1/2.10 = ' + pc(E.implied(2.10)),
    'Draw 3.40 &rarr; 1/3.40 = ' + pc(E.implied(3.40)),
    'Away 3.50 &rarr; 1/3.50 = ' + pc(E.implied(3.50)),
    'Total implied probability = ' + pc(E.book(liv)),
    'Overround = ' + pc(E.book(liv)) + ' &minus; 100% = ' + pc(E.overround(liv)),
    'keep &pound;' + d(100 * E.margin(liv), 2) + ' and pay out &pound;' + d(100 / E.book(liv), 2),
    'At 5% overround:  100/105 = &pound;' + d(E.accumulatorReturn(1.05, 1), 3),
    'At 10% overround: 100/110 = &pound;' + d(E.accumulatorReturn(1.10, 1), 3),
    'At 20% overround: 100/120 = &pound;' + d(E.accumulatorReturn(1.20, 1), 3),
    'keeps ' + pence(1 - E.accumulatorReturn(1.05, 1)) + ' of every &pound;1, nearly twice',
    '= ' + d(five, 4) + ' &times; 100 &minus; 100',
    '= ' + d((five - 1) * 100, 2) + '%',
    'Back per &pound;1 = 1 &divide; ' + d(five, 4) + ' = ' + pence(E.accumulatorReturn(1.05, 5)),
    'Kept per &pound;1 = 100p &minus; ' + pence(E.accumulatorReturn(1.05, 5)) + ' = ' + pence(1 - E.accumulatorReturn(1.05, 5)),
    'has a combined overround of ' + d((ten - 1) * 100, 2) + '%. You are expected to lose ' + pence(1 - E.accumulatorReturn(1.05, 10)),
    'a 5-leg accumulator has a combined overround of ' + d((five - 1) * 100, 2) + '%, not 25%, and the bookmaker keeps ' + pence(1 - E.accumulatorReturn(1.05, 5)),
    'A 10-leg acca at the same overround keeps ' + pence(1 - E.accumulatorReturn(1.05, 10))
  ]);
  var legs = [2.00, 2.50, 1.80], three = E.accumulatorReturn(1.05, 3);
  check('tools/accumulator-calculator/index.html', [
    '<section class="tool" data-tool="acca">',
    'Price = 2.00 × 2.50 × 1.80\n  = ' + d(E.accumulator(legs), 2),
    'Pays: £10 × ' + d(E.accumulator(legs), 2) + ' = £' + d(E.returns(10, E.accumulator(legs)), 2),
    '100 ÷ 105% = ' + pence(E.accumulatorReturn(1.05, 1)) + ' per £1',
    '1 ÷ 1.05³ = ' + pence(three) + ' per £1',
    'Lost on £10, on average: £' + d(10 * (1 - three), 2),
    'gives back ' + pence(E.accumulatorReturn(1.05, 1)) + ' of every £1 on average. Three legs together give back ' + pence(three) + ', so the bookmaker keeps ' + pence(1 - three) + ' of every £1 instead of ' + pence(1 - E.accumulatorReturn(1.05, 1)),
    '5 legs: 1 ÷ 1.05⁵ = ' + pence(E.accumulatorReturn(1.05, 5)),
    '10 legs: 1 ÷ 1.05¹⁰ = ' + pence(E.accumulatorReturn(1.05, 10)),
    'a 5-fold keeps ' + pence(1 - E.accumulatorReturn(1.05, 5)) + ' of every £1 staked on it and a 10-fold ' + pence(1 - E.accumulatorReturn(1.05, 10)),
    'give combined odds of ' + d(E.accumulator([2, 1.5, 3]), 2),
    'becomes a ' + pc(1 - E.accumulatorReturn(1 / 0.95, 5)) + ' margin on a 5-fold: 0.95⁵ gives back ' + pence(E.accumulatorReturn(1 / 0.95, 5))
  ]);
  // The page's example, run through the tool, gives the page's figures.
  var ex = use('acca', ['2.00, 2.50, 1.80', '10', '105']).lines.join('\n');
  ['= £' + d(E.returns(10, E.accumulator(legs)), 2), 'All 3 together: ' + pence(three) + ' per £1', 'Lost on £10.00, on average: £' + d(10 * (1 - three), 2)].forEach(function (w) {
    if (ex.indexOf(w) === -1) failures.push('acca: the accumulator page\'s example is not what the tool gives: missing "' + w + '"');
  });
})();
// Every betting tool must be run here; a new tool without cases fails.
// The odds converter and Kelly criterion calculator pages mount the odds and stake tools, and their
// worked examples, from Modules 1 and 10, are written by hand: every figure must be what the engine gives.
(function () {
  var E = context.mwBetting, N2 = context.mwNumbers, page = require('./free-tool-page.js').freeToolPageProblems;
  function gbp(x) { return '£' + N2.decimals(x, 2); }
  function pc(x, n) { return N2.decimals(x * 100, n) + '%'; }
  var f = E.price('11/4').decimal, r = 3.70, five = E.price('5/1').decimal, match = [2.10, 3.40, 3.60];
  var frac = E.simplestFraction(r);
  failures.push.apply(failures, page('odds-converter', 'odds', [
    'Profit:  £10 × 11 ÷ 4 = ' + gbp(E.profit(10, f)),
    'Returns: £10 + ' + gbp(E.profit(10, f)) + ' = ' + gbp(E.returns(10, f)),
    'Decimal: 11 ÷ 4 + 1 = ' + N2.decimals(f, 2),
    'Returns: £10 × ' + N2.decimals(f, 2) + ' = ' + gbp(E.returns(10, f)),
    N2.decimals(f, 2) + ': 1 ÷ ' + N2.decimals(f, 2) + ' = ' + pc(E.implied(f), 1),
    '11/4: 4 ÷ (11 + 4) = ' + pc(E.implied(f), 1),
    '5/1:  1 ÷ (5 + 1) = ' + pc(E.implied(five), 1) + '\n  not 1 ÷ 5 = ' + pc(1 / 5, 1),
    N2.decimals(f, 2) + ' &gt; ' + N2.decimals(r, 2),
    '  £10 × ' + N2.decimals(f, 2) + ' = ' + gbp(E.returns(10, f)) + '\n  £10 × ' + N2.decimals(r, 2) + ' = ' + gbp(E.returns(10, r)),
    'Difference: ' + gbp(E.returns(10, f) - E.returns(10, r)),
    'Implied: ' + pc(E.implied(f), 1) + ' against ' + pc(E.implied(r), 1),
    'returns ' + gbp(E.returns(10, f) - E.returns(10, r)) + ' more on a £10 winner',
    'Home 2.10: 1 ÷ 2.10 = ' + pc(E.implied(2.10), 1),
    'Draw 3.40: 1 ÷ 3.40 = ' + pc(E.implied(3.40), 1),
    'Away 3.60: 1 ÷ 3.60 = ' + pc(E.implied(3.60), 1),
    'Total: ' + pc(E.implied(2.10), 1) + ' + ' + pc(E.implied(3.40), 1) + ' + ' + pc(E.implied(3.60), 1) + '\n  = ' + pc(E.book(match), 1),
    'These prices add up to ' + pc(E.book(match), 1),
    // The FAQ
    'is ' + N2.decimals(r - 1, 2) + ', which is ' + frac.num + '/' + frac.den,
    'implies 4 ÷ 15, or ' + pc(E.implied(f), 1),
    'implies one in six: 1 ÷ 6, or ' + pc(E.implied(five), 1),
    'imply more, ' + pc(E.book(match), 1) + ' for home 2.10'
  ]));
  if (!frac.exact) failures.push('odds-converter: 3.70 should be exactly 27/10');

  // Kelly: 55% at 2.00 on £1,000; the true chance 52%; runs of 10 losses in 1,000 bets.
  var p = 0.55, d = 2.00, k = E.kelly(p, d), tk = E.kelly(0.52, d);
  function grow(share, chance) { return N2.decimals(Math.exp(100 * E.growth(share, chance, d)), 2); }
  failures.push.apply(failures, page('kelly-criterion-calculator', 'stake', [
    'Edge:  55% × 2.00 − 1 = ' + N2.decimals(E.edge(p, d), 2),
    'Kelly: ' + N2.decimals(E.edge(p, d), 2) + ' ÷ (2.00 − 1)\n  = ' + pc(k, 0),
    'Stake: £1,000 × ' + pc(k, 0) + ' = £' + N2.decimals(1000 * k, 0),
    'Half Kelly is £' + N2.decimals(500 * k, 0),
    'Half Kelly, ' + pc(k / 2, 0) + ':   × ' + grow(k / 2, p),
    'Kelly, ' + pc(k, 0) + ':       × ' + grow(k, p),
    'Twice Kelly, ' + pc(2 * k, 0) + ': × ' + grow(2 * k, p),
    'True edge:  52% × 2.00 − 1 = ' + N2.decimals(E.edge(0.52, d), 2),
    'True Kelly: ' + N2.decimals(E.edge(0.52, d), 2) + ' ÷ (2.00 − 1)\n  = ' + pc(tk, 0),
    'Staking ' + pc(k, 0) + ': × ' + grow(k, 0.52),
    'Staking ' + pc(k / 2, 0) + ':  × ' + grow(k / 2, 0.52),
    'to ' + grow(k, 0.52) + ' of itself every 100 bets',
    'a run of 10 or more losses in a row happens in about ' + pc(E.losingRun(1000, 1 - p, 10), 0) + ' of seasons',
    'At 55% and a price of 2.00 it is ' + pc(k, 0)
  ]));
  if (!(E.growth(k / 2, 0.52, d) > 0 && E.growth(k, 0.52, d) < 0 && E.growth(2 * k, p, d) < 0)) failures.push('kelly-criterion-calculator: the page says full Kelly shrinks and half Kelly grows at a true 52%, and twice Kelly shrinks at 55%');
  if (E.kelly(0.5, d) > 0) failures.push('kelly-criterion-calculator: the page says no edge means no Kelly stake');

  // The tools give the pages' figures.
  [['odds', ['11/4', '10'], '= £' + N2.decimals(E.returns(10, f), 2)], ['stake', ['55', '2.00', '1000', '1000', '10'], '= £' + N2.decimals(1000 * k, 2)]].forEach(function (c) {
    if (use(c[0], c[1]).lines.join('\n').indexOf(c[2]) === -1) failures.push(c[0] + ': with the page\'s example it should show "' + c[2] + '"');
  });
})();

// The Asian handicap, lay bet and hedge bet calculator pages mount the asian, exchange and hedge tools, and their
// worked examples, from Modules 9, 13 and 15, are written by hand: every figure must be what the engine gives.
(function () {
  var E = context.mwBetting, N2 = context.mwNumbers, page = require('./free-tool-page.js').freeToolPageProblems;
  function gbp(x) { return '£' + N2.decimals(x, 2); }
  function pc(x, n) { return N2.decimals(x * 100, n) + '%'; }
  function d(x, n) { return N2.decimals(x, n); }

  var h = 1.620, a = 0.968, lb = E.asianSplit(0, h, a), half = E.asianSplit(-0.5, h, a), one = E.asianSplit(-1, h, a), q = E.asianSplit(-0.75, h, a);
  failures.push.apply(failures, page('asian-handicap-calculator', 'asian', [
    'Wins by 2+: both halves win\n  £10 × 2.05 = ' + gbp(10 * E.asianReturn(-0.75, 2, 2.05)),
    '  £10 ÷ 2 × 2.05 + £10 ÷ 2\n  = ' + gbp(10 * E.asianReturn(-0.75, 1, 2.05)),
    '  win ' + pc(lb.won, 2) + ', push ' + pc(lb.pushed, 2) + '\n  (1 − ' + pc(lb.pushed, 2) + ') ÷ ' + pc(lb.won, 2) + '\n  = ' + d(E.asianFair(0, h, a), 2),
    '  (' + pc(half.won, 2) + ' + ' + pc(one.won, 2) + ') ÷ 2\n  = ' + pc(q.won, 2) + ' won\n  ' + pc(one.pushed, 2) + ' ÷ 2 = ' + pc(q.pushed, 2) + ' pushed\n  (1 − ' + pc(q.pushed, 2) + ') ÷ ' + pc(q.won, 2) + '\n  = ' + d(E.asianFair(-0.75, h, a), 2),
    'falls from ' + d(E.asianFair(-0.5, h, a), 2) + ' for the plain win to ' + d(E.asianFair(0, h, a), 2) + ' at level ball',
    'each £1 at 2.05 returns ' + gbp(q.won * 2.05 + q.pushed) + ' on average',
    // The FAQ
    '£10 at 2.05 returns ' + gbp(10 * E.asianReturn(-0.75, 1, 2.05)),
    'wins ' + pc(lb.won, 2) + ' and pushes ' + pc(lb.pushed, 2) + ': a fair price of ' + d(E.asianFair(0, h, a), 2)
  ]));
  if (E.asianReturn(-1, 1, 2.05) !== 1 || E.asianSplit(-0.5, h, a).pushed !== 0) failures.push('asian-handicap-calculator: the page says a one-goal win at −1 pushes and a half-goal line never pushes');

  var c = 0.05, after = E.afterCommission(3.06, c), layBe = (1 - c) / (3.10 - c);
  failures.push.apply(failures, page('lay-bet-calculator', 'exchange', [
    '  £10 × (3.06 − 1) × (1 − 5%)\n  = ' + gbp(10 * (after - 1)) + '\nAs a bookmaker\'s price:\n  1 + (3.06 − 1) × (1 − 5%)\n  = ' + d(after, 3),
    '  £10 × (1 − 5%) = ' + gbp(10 * (1 - c)) + '\nResult happens: lose the liability\n  £10 × (3.10 − 1) = ' + gbp(E.liability(10, 3.10)),
    '  1 ÷ ' + d(after, 3) + ' = ' + pc(E.breakEven(3.06, c), 1),
    '  (1 − 5%) ÷ (3.10 − 5%)\n  = ' + pc(layBe, 1),
    'imply ' + pc(E.book([2.26, 3.10, 4.20]), 1),
    // The FAQ
    'has a liability of ' + gbp(E.liability(10, 3.10)),
    'At 5% commission, 3.06 is worth ' + d(after, 3)
  ]));
  // The lay breaks even where the result happens (1 − c) ÷ (price − c) of the time.
  if (Math.abs(layBe * (-E.liability(1, 3.10)) + (1 - layBe) * (1 - c)) > 1e-12) failures.push('lay-bet-calculator: the lay\'s break-even chance should leave it even on average');

  var ls = E.equalLay(10, 5, 2.52, c), locked = E.equalLayResult(10, 5, 2.52, c), fair = E.fairCashOut(10, 5, 1 / 2.52);
  var ls2 = E.equalLay(10, 5, 7, c), locked2 = E.equalLayResult(10, 5, 7, c);
  failures.push.apply(failures, page('hedge-bet-calculator', 'hedge', [
    '  £10 × 5.00 ÷ (2.52 − 5%)\n  = ' + gbp(ls) + '\nEither way:\n  ' + gbp(ls) + ' × (1 − 5%) − £10\n  = ' + gbp(locked),
    'Chance now: 1 ÷ 2.52 = ' + pc(1 / 2.52, 1) + '\nWorth on average:\n  £10 × 5.00 ÷ 2.52 − £10\n  = ' + gbp(fair - 10) + '\nHedged: ' + gbp(locked) + ' either way\nGiven up: ' + gbp(fair - 10 - locked),
    'gives a lay of ' + gbp(ls2) + ' and fixes a loss of ' + gbp(-locked2),
    '  £10 × 5.00 ÷ 2.52 = ' + gbp(fair) + '\nOffered: £18, ' + pc(18 / fair, 0) + ' of fair\nHedging yourself: £10 + ' + gbp(locked) + '\n  = ' + gbp(10 + locked) + ' back either way',
    'An offer of £18 is ' + gbp(fair - 18) + ' short of that',
    // The FAQ
    'that is ' + gbp(ls) + ', which leaves ' + gbp(locked) + ' either way',
    'fixes a loss of ' + gbp(-locked2) + ' either way'
  ]));
  // The lay stake makes both outcomes the same.
  if (Math.abs((10 * 4 - ls * 1.52) - locked) > 1e-9) failures.push('hedge-bet-calculator: the hedge should leave the same result if the team wins');
  if (use('hedge', ['10', '5.00', '2.52', '5', '18']).lines.join('\n').indexOf(gbp(ls)) === -1) failures.push('hedge: with the page\'s example it should show ' + gbp(ls));
})();

TOOLS.forEach(function (name) { if (!ran[name]) failures.push(name + ': no inputs are run for this tool in scripts/test-betting-tools.js'); });

if (failures.length) {
  console.error('Betting tools: working that does not give the result shown, or valid input refused:\n  ' + failures.slice(0, 25).join('\n  ') + (failures.length > 25 ? '\n  …and ' + (failures.length - 25) + ' more' : ''));
  process.exit(1);
}
console.log('betting tools: ' + TOOLS.join(', ') + ' run on ' + runs + ' inputs; ' + checked + ' line(s) of working give the result shown');
