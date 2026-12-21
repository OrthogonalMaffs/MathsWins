#!/usr/bin/env node
/* Runs every Horse Racing Maths tool (/assets/racing-tools.js) in Node on many
 * inputs and checks that each line of working it shows gives the result it
 * shows, with the same check the lesson pages use (scripts/working-check.js).
 * Valid inputs must give working, not an error; the inputs mix fractional and
 * decimal prices, short and very long prices, and awkward stakes. It also
 * checks that each tool shows the engines' figures, that the Modules'
 * examples come out of the tools as the lessons show them, and that the
 * Rule 4 tool offers the table's bands rather than a typed price.
 *
 * The tools run unchanged, with tool-numbers.js, lesson-tools.js,
 * betting-engine.js and racing-engine.js, in the shared stand-in for the page
 * (scripts/tool-harness.js). No network, no browser.
 *
 *   node scripts/test-racing-tools.js
 */
'use strict';
var workingProblems = require('./working-check.js').workingProblems;
var B = require('../assets/betting-engine.js');
var R = require('../assets/racing-engine.js');

var LESSON_TOOLS = require('./build-lessons.js').TOOLS;
var TOOLS = Object.keys(LESSON_TOOLS).filter(function (name) { return LESSON_TOOLS[name].scripts.indexOf('/assets/racing-tools.js') !== -1; });
var harness = require('./tool-harness.js').load(['assets/tool-numbers.js', 'assets/lesson-tools.js', 'assets/betting-engine.js', 'assets/racing-engine.js', 'assets/racing-tools.js'], TOOLS);
var use = harness.use;

var seed = 1973;
function rnd(n) { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % n; }
function aFraction() { return (1 + rnd(50)) + '/' + (1 + rnd(12)); }
function aPrice() {
  if (rnd(3)) return aFraction();
  var choices = ['1.01', '1.2', '1.5', '1.91', '2', '2.38', '3.75', '4.33', '6', '9.5', '11', '15', '26', '51', '101', '251', '1001'];
  return choices[rnd(choices.length)];
}
function prices(n) { var out = []; for (var i = 0; i < n; i++) out.push(aPrice()); return out.join(', '); }
var STAKES = ['10', '2.50', '1', '0.01', '33.33', '999999.99'];
function aStake() { return STAKES[rnd(STAKES.length)]; }
function decimal(text) { return B.price(text).decimal; }

var failures = [], checked = 0, runs = 0, ran = {};
function record(tool, values, choices, mustWork) {
  var r = use(tool, values, choices);
  runs++; ran[tool] = true;
  var where = tool + ' ' + JSON.stringify(values) + (choices ? ' ' + JSON.stringify(choices) : '');
  if (r.error && mustWork) { failures.push(where + ': refused valid input: ' + r.error); return r; }
  var w = workingProblems(r.lines);
  checked += w.checked;
  w.problems.forEach(function (p) { failures.push(where + ': ' + p); });
  return r;
}
function has(tool, r, texts) {
  var all = r.lines.join('\n') + '\n' + r.text;
  texts.forEach(function (t) { if (all.indexOf(t) === -1) failures.push(tool + ': expected "' + t + '" in its output'); });
}
function money(x) { return '£' + Number(x).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

// --- Module 1: rprice ----------------------------------------------------------------
for (var a = 1; a <= 30; a++) for (var b = 1; b <= 20; b++) record('rprice', [a + '/' + b, aStake()], null, true);
for (var c = 101; c <= 3000; c += 13) record('rprice', [(c / 100).toFixed(2), aStake()], null, true);
has('rprice', record('rprice', ['11/4', '10'], null, true), ['= 3.75', '= 26.67%', '= £27.50', '= £37.50']);

// --- Module 2: rbook; Module 4: rplace ---------------------------------------------------
var RACE = '5/2, 7/2, 4/1, 6/1, 8/1, 10/1, 14/1, 20/1';
for (var t = 0; t < 600; t++) {
  var ps = prices(2 + rnd(14));
  var bk = B.book(ps.split(', ').map(decimal));
  record('rbook', [ps], null, true);
  if (bk >= 1 && t % 3 === 0) record('rplace', [ps], [String(2 + rnd(3))], ps.split(', ').length > 4);
}
has('rbook', record('rbook', [RACE], null, true), ['Book (added up): 116.71%', '= 14.32%', '= 24.48%', '= 19.04%', '= 17.14%', '= 12.24%', '= 9.52%', '= 7.79%', '= 5.71%', '= 4.08%']);
has('rplace', record('rplace', [RACE], ['3'], true), ['24.48%, 63.94%', '19.04%, 54.57%', '17.14%, 50.66%', '12.24%, 38.95%', '9.52%, 31.43%', '7.79%, 26.29%', '5.71%, 19.77%', '4.08%, 14.39%']);

// --- Module 3: eachway ----------------------------------------------------------------
for (var t3 = 0; t3 < 2000; t3++) {
  var runners = 5 + rnd(30), hc = rnd(2) ? 'yes' : 'no', which = rnd(2) ? 'tattersalls' : 'off', pos = String(rnd(5));
  var vals = [aFraction(), aStake(), String(runners)], r3 = record('eachway', vals, [hc, which, pos], true);
  // The tool's total is the engine's.
  var fr = B.price(vals[0]), terms = R.eachWayTerms(runners, hc === 'yes', which), want = R.eachWay(Number(vals[1]), fr.num, fr.den, terms, Number(pos), 0);
  if (!r3.error && r3.text.indexOf(Number(pos) === 0 || Number(pos) > terms.places ? money(want.staked) + ' lost' : 'Back in all: ' + money(want.total)) === -1) failures.push('eachway ' + JSON.stringify(vals) + ': not the engine\'s total ' + money(want.total));
}
has('eachway', record('eachway', ['10/1', '5', '10'], ['no', 'tattersalls', '1'], true), ['Back in all: £70.00']);
has('eachway', record('eachway', ['10/1', '5', '10'], ['no', 'tattersalls', '3'], true), ['back:  £10.00 + £5.00 = £15.00']);
has('eachway', record('eachway', ['4/1', '5', '10'], ['no', 'tattersalls', '2'], true), ['= £9.00']);
has('eachway', record('eachway', ['10/1', '5', '18'], ['yes', 'off', '4'], true), ['Terms: 1/4 the odds, 4 places']);
if (!use('eachway', ['10/1', '5', '4'], ['no', 'tattersalls', '1']).error) failures.push('eachway: four runners should be win only');

// --- Module 5: rule4 --------------------------------------------------------------------
var BAND_OPTIONS = R.RULE4.map(function (x, i) { return String(i); }).concat(['off']);
BAND_OPTIONS.forEach(function (one) {
  ['none'].concat(BAND_OPTIONS).forEach(function (two) {
    for (var k = 0; k < 4; k++) record('rule4', [aPrice(), aStake()], [one, two], true);
  });
});
has('rule4', record('rule4', ['4/1', '10'], ['12', 'none'], true), ['Deduction: 30p', '= £28.00', '= £38.00']);
has('rule4', record('rule4', ['4/1', '10'], ['0', '9'], true), ['At most 90p in the pound', '= £4.00']);
// The Rule 4 tool offers the table's bands: a select listing every band, and no typed withdrawn price.
(function () {
  var ctx = harness.context, sec = ctx.document.querySelectorAll('section.tool[data-tool]')[TOOLS.indexOf('rule4')];
  var selects = sec.all(function (n) { return n.tagName === 'SELECT'; });
  var inputs = sec.all(function (n) { return n.tagName === 'INPUT'; });
  if (selects.length !== 2 || selects[0].children.length !== R.RULE4.length + 1) failures.push('rule4: the withdrawn horses should be chosen from the ' + R.RULE4.length + ' bands of the table (and none beyond 14/1)');
  if (inputs.length !== 2) failures.push('rule4: only the winner\'s price and the stake are typed');
})();

// --- Module 6: deadheat ---------------------------------------------------------------------
for (var t6 = 0; t6 < 1500; t6++) {
  var tied = 2 + rnd(6), paid = 1 + rnd(tied - 1);
  record('deadheat', [aPrice(), aStake(), String(tied), String(paid)], null, true);
}
has('deadheat', record('deadheat', ['6/1', '10', '2', '1'], null, true), ['= £35.00']);
has('deadheat', record('deadheat', ['2/1', '6', '3', '2'], null, true), ['= £4.00', '= £12.00']);

// --- Module 7: sp --------------------------------------------------------------------------
for (var t7 = 0; t7 < 1500; t7++) record('sp', [aPrice(), aPrice(), aStake()], null, true);
has('sp', record('sp', ['5/1', '4/1', '10'], null, true), ['= £50.00', '= £40.00', '= £10.00', '= 16.67%', '= 20.00%']);

// --- Module 8: dutch -------------------------------------------------------------------------
for (var t8 = 0; t8 < 1500; t8++) record('dutch', [prices(2 + rnd(6)), ['100', '1', '33.33', '1000000'][rnd(4)]], null, true);
has('dutch', record('dutch', ['3/1, 4/1, 6/1', '100'], null, true), ['= £42.17', '= £33.73', '= £24.10', 'Together: 59.29%']);

// --- Module 9: tricast ---------------------------------------------------------------------
for (var t9 = 0; t9 < 800; t9++) {
  var nRun = 3 + rnd(12), order = [], pool9 = [];
  for (var i9 = 1; i9 <= nRun; i9++) pool9.push(i9);
  for (var j9 = 0; j9 < 3; j9++) order.push(String(pool9.splice(rnd(pool9.length), 1)[0]));
  record('tricast', [prices(nRun)].concat(order).concat([String(3 + rnd(nRun - 2))]), null, true);
}
has('tricast', record('tricast', [RACE, '1', '2', '3', '5'], null, true), ['= 60', 'about 1.87%', '= 53.40']);
has('tricast', record('tricast', [RACE, '1', '2', '3', '8'], null, true), ['= 56', '= 336']);

// --- Module 10: multiples --------------------------------------------------------------------
var NAMED_BETS = { 3: [4, 7], 4: [11, 15], 5: [26, 31], 6: [57, 63], 7: [120], 8: [247] };
for (var t10 = 0; t10 < 1200; t10++) {
  var legs = 2 + rnd(7), won = [];
  for (var w10 = 1; w10 <= legs; w10++) if (rnd(3)) won.push(w10);
  var singles = rnd(2) ? 'yes' : 'no', r10 = record('multiples', [prices(legs), won.join(', '), aStake(), (100 + rnd(3000) / 100).toFixed(2)], [singles], true);
  var lines10 = R.fullCover(legs, singles === 'yes');
  if (!r10.error && r10.text.indexOf(' is ' + lines10 + ' bets') === -1) failures.push('multiples: ' + legs + ' selections ' + (singles === 'yes' ? 'with' : 'without') + ' singles should be ' + lines10 + ' bets');
  if (NAMED_BETS[legs] && NAMED_BETS[legs][singles === 'yes' ? 1 : 0] !== undefined && NAMED_BETS[legs][singles === 'yes' ? 1 : 0] !== lines10) failures.push('multiples: named bet count');
}
has('multiples', record('multiples', ['2/1, 3/1, 5/2, evens', '1, 2, 4', '1', '110'], ['no'], true), ['Yankee:  2⁴ − 1 − 4 = 11', '= £50.00', 'the 4-fold: 68.30%', 'a single: 90.91%']);
has('multiples', record('multiples', ['2/1, 3/1, 5/2, evens', '1', '1', '110'], ['yes'], true), ['Lucky 15', '= £3.00']);

// --- Module 11: pool ---------------------------------------------------------------------------
for (var t11 = 0; t11 < 1500; t11++) {
  var pl = 1 + rnd(1000000), winS = 1 + rnd(pl);
  record('pool', [String(pl), String(rnd(10000) / 100), String(winS)], null, true);
}
has('pool', record('pool', ['10000', '20', '2000'], null, true), ['= £4.00', '= 125.00%']);
has('pool', record('pool', ['10000', '20', '2500'], null, true), ['= £3.20']);

// --- Module 12: rseason ---------------------------------------------------------------------------
for (var t12 = 0; t12 < 400; t12++) {
  var nb = 1 + rnd(2000);
  record('rseason', [aPrice(), String(nb), String(1 + rnd(Math.min(nb, 40))), String(rnd(10000) / 100)], null, true);
}
has('rseason', record('rseason', ['8/1', '200', '20', '20'], null, true), ['Run of 20+ losers: 92.66%', 'Spread of profit per £1: 20.0%', 'this or better: 15.9%']);
var runEngine = B.losingRun(200, 8 / 9, 20);
if (Math.abs(runEngine - 0.9266469431) > 1e-9) failures.push('rseason: the betting engine\'s losingRun(200, 8/9, 20) should be 92.66%');

// --- The free calculator pages -------------------------------------------------------------
// Each mounts its course tool and keeps no arithmetic of its own, and its worked examples are written
// by hand: every figure in them must be what the engines give.
(function () {
  var fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
  var N = harness.context.mwNumbers;
  function gbp(x) { return '£' + N.decimals(x, 2); }
  function pc(x) { return N.decimals(x * 100, 2) + '%'; }
  function check(slug, tool, want) {
    var file = 'tools/' + slug + '/index.html', page = fs.readFileSync(path.join(ROOT, file), 'utf8');
    want = ['<section class="tool" data-tool="' + tool + '">'].concat(want);
    want.forEach(function (w) { if (page.indexOf(w) === -1) failures.push(file + ': missing "' + w + '" (its examples must match the engines and it must mount its course tool)'); });
    ['/assets/tool-numbers.js', '/assets/lesson-tools.js', '/assets/betting-engine.js', '/assets/racing-engine.js', '/assets/racing-tools.js'].forEach(function (s) {
      if (page.split('<script src="' + s + '"></script>').length !== 2) failures.push(file + ': should load ' + s + ' once');
    });
    if ((page.match(/data-tool="/g) || []).length !== 1) failures.push(file + ': should mount exactly one tool');
    if (/<script>/.test(page.replace(/<!-- gen:[a-z-]+ -->[\s\S]*?<!-- \/gen:[a-z-]+ -->/g, ''))) failures.push(file + ': has a script of its own; the arithmetic belongs to the engines');
    ['guaranteed profit', 'value bet', 'sure thing', 'beat the bookies'].forEach(function (w) { if (page.toLowerCase().indexOf(w) !== -1) failures.push(file + ': says "' + w + '"'); });
  }
  // Each-way: £5 each-way at 10/1, a fifth the odds, three places; break-even placed at 5/1 (a fifth) and 4/1 (a quarter).
  var fifth = R.eachWayTerms(10, false, 'tattersalls'), won = R.eachWay(5, 10, 1, fifth, 1, 0), placed = R.eachWay(5, 10, 1, fifth, 2, 0);
  check('each-way-calculator', 'eachway', [
    'Staked: £5 × 2 = ' + gbp(won.staked),
    'Win:   £5 × 10 ÷ 1 = ' + gbp(B.profit(5, 11)),
    '  back ' + gbp(B.profit(5, 11)) + ' + £5 = ' + gbp(won.win),
    'Place: £5 × 2 ÷ 1 = ' + gbp(B.profit(5, 3)),
    '  back ' + gbp(B.profit(5, 3)) + ' + £5 = ' + gbp(won.place),
    'Total: ' + gbp(won.win) + ' + ' + gbp(won.place) + ' = ' + gbp(won.total),
    'Place part only: ' + gbp(placed.total),
    'A winner returns ' + gbp(won.total) + ' for ' + gbp(won.staked) + ' staked',
    '5/1 at a fifth: 5/1 × 1/5 = 1/1\n  Place part: £5 + £5 = ' + gbp(R.eachWay(5, 5, 1, fifth, 2, 0).total),
    '4/1 at a quarter: 4/1 × 1/4 = 1/1\n  Place part: £5 + £5 = ' + gbp(R.eachWay(5, 4, 1, { places: 3, fraction: [1, 4] }, 2, 0).total)
  ]);
  // Rule 4: £10 at 4/1, a 2/1 non-runner; the whole Tattersalls table; the cap.
  var d = R.rule4(2, 1).pence, kept = R.afterRule4(B.profit(10, 5), d);
  check('rule-4-calculator', 'rule4', [
    'Winnings: £10 × 4 ÷ 1 = ' + gbp(B.profit(10, 5)),
    'Deduction: ' + d + 'p',
    'Kept: ' + gbp(B.profit(10, 5)) + ' × (100 − ' + d + ') ÷ 100\n  = ' + gbp(kept),
    'Returns: ' + gbp(kept) + ' + £10 = ' + gbp(kept + 10),
    'up to a most of ' + R.RULE4_MOST + 'p in the pound'
  ].concat(R.RULE4.map(function (b) {
    var to = b.to[0] + '/' + b.to[1];
    return '<tr><td>' + (b.from ? b.from[0] + '/' + b.from[1] + ' to ' + to : to + ' or shorter') + '</td><td>' + b.pence + 'p</td></tr>';
  })));
  // Lucky 15: the line counts, and the £1 Yankee at 2/1, 3/1, 5/2 and evens with the 5/2 losing.
  var yk = R.fullCoverReturn(1, [3, 4, 3.5, 2], [true, true, false, true], false);
  check('lucky-15-calculator', 'multiples', [
    'Trixie: ' + R.namedBets('trixie'), 'Patent: ' + R.namedBets('patent'), 'Yankee: ' + R.namedBets('yankee'), 'Lucky 15: ' + R.namedBets('lucky15'),
    'Canadian: ' + R.namedBets('canadian'), 'Lucky 31: ' + R.namedBets('lucky31'), 'Heinz: ' + R.namedBets('heinz'), 'Lucky 63: ' + R.namedBets('lucky63'),
    'Super Heinz: ' + R.namedBets('superHeinz'), 'Goliath: ' + R.namedBets('goliath'),
    'Yankee: 2⁴ − 1 − 4 = ' + yk.lines + ' bets',
    'Staked: £1 × ' + yk.lines + ' = £' + yk.staked,
    '2/1, 3/1:   £1 × 3 × 4 = £' + 1 * 3 * 4,
    '2/1, evens: £1 × 3 × 2 = £' + 1 * 3 * 2,
    '3/1, evens: £1 × 4 × 2 = £' + 1 * 4 * 2,
    'All three:  £1 × 3 × 4 × 2 = £' + 1 * 3 * 4 * 2,
    'Back: £12 + £6 + £8 + £24 = £' + yk.returns,
    'a single pays on average ' + pc(B.accumulatorReturn(1.1, 1)) + ' of its fair return, and a four-fold ' + pc(B.accumulatorReturn(1.1, 4))
  ]);
  if (yk.winning.length !== 4) failures.push('lucky-15-calculator: the Yankee example should have four winning bets');
  // Dutching: £100 across 3/1, 4/1 and 6/1.
  var ds = [4, 5, 7], sp = B.spread(100, ds), st = sp.stakes.map(function (x) { return Number(N.decimals(x, 2)); });
  check('dutching-calculator', 'dutch', [
    '3/1: 1 ÷ 4 = ' + pc(1 / 4), '4/1: 1 ÷ 5 = ' + pc(1 / 5), '6/1: 1 ÷ 7 = ' + pc(1 / 7), 'Together: ' + pc(B.book(ds)),
    'Stake 1: £100 × ' + pc(1 / 4) + ' ÷ ' + pc(B.book(ds)) + '\n  = ' + gbp(sp.stakes[0]),
    'Stake 2: £100 × ' + pc(1 / 5) + ' ÷ ' + pc(B.book(ds)) + '\n  = ' + gbp(sp.stakes[1]),
    'Stake 3: £100 × ' + pc(1 / 7) + ' ÷ ' + pc(B.book(ds)) + '\n  = ' + gbp(sp.stakes[2]),
    'The stakes add up to ' + gbp(st[0] + st[1] + st[2]),
    'each winner would return ' + gbp(sp.returns),
    'If 3/1 wins: ' + gbp(st[0]) + ' × 4 = ' + gbp(st[0] * 4),
    'If 4/1 wins: ' + gbp(st[1]) + ' × 5 = ' + gbp(st[1] * 5),
    'If 6/1 wins: ' + gbp(st[2]) + ' × 7 = ' + gbp(st[2] * 7),
    'rounded to the penny they return ' + gbp(st[0] * 4) + ', ' + gbp(st[1] * 5) + ' or ' + gbp(st[2] * 7),
    'a decimal price of about ' + N.decimals(1 / B.book(ds), 2),
    'a chance of ' + pc(B.book(ds)) + ' here',
    'Dutching guarantees nothing'
  ]);
  // The tools give the pages' figures.
  has('eachway', use('eachway', ['10/1', '5', '10'], ['no', 'tattersalls', '1']), ['Back in all: ' + gbp(won.total)]);
  has('rule4', use('rule4', ['4/1', '10'], [String(R.RULE4.findIndex(function (b) { return b.pence === d; })), 'none']), ['= ' + gbp(kept + 10)]);
  has('multiples', use('multiples', ['2/1, 3/1, 5/2, evens', '1, 2, 4', '1', '110'], ['no']), ['= £' + N.decimals(yk.returns, 2)]);
  has('dutch', use('dutch', ['3/1, 4/1, 6/1', '100'], null), [gbp(sp.stakes[0]), gbp(sp.stakes[1]), gbp(sp.stakes[2])]);
})();

// --- Claims about the Rule 4 table ---------------------------------------------------------
// Which prices are on the Tattersalls table is the engine's to say (R.rule4), never a page's. Every
// sentence that calls a price off the table ("such as 4/15 ... isn't on the table", "3/7 is on
// neither") is read from the racing lessons, the articles, the tool pages and their built pages, and
// the price it names must be off the table in the engine. Prices it gives as the rows either side
// ("longer than 1/4 and shorter than 2/7") must be on the table, and on either side of it.
(function () {
  var fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
  var OFF = /\b(?:not|isn(?:\\'|'|’)t) on the table\b|\bis on neither\b|\bbetween two rows\b/;
  var files = [];
  function walk(dir, keep) {
    fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).forEach(function (d) {
      var rel = dir + '/' + d.name;
      if (d.isDirectory()) walk(rel, keep); else if (keep.test(d.name)) files.push(rel);
    });
  }
  walk('scripts/data/lessons/horse-racing', /\.js$/);
  walk('scripts/data/articles', /\.js$/);
  walk('academy/horse-racing', /^index\.html$/);
  walk('learn', /^index\.html$/);
  walk('tools', /^index\.html$/);
  var decimal = function (f) { return f[0] / f[1]; }, claims = 0;
  files.forEach(function (file) {
    var text = fs.readFileSync(path.join(ROOT, file), 'utf8').replace(/<[^>]+>/g, ' ');
    text.split(/(?<=[.!?])\s+|\n/).forEach(function (sentence) {
      if (!OFF.test(sentence)) return;
      var sides = {}, named = [], m, re = /\b(longer than |shorter than )?(\d+)\/(\d+)\b/g;
      while ((m = re.exec(sentence))) {
        var f = [Number(m[2]), Number(m[3])];
        if (m[1]) sides[m[1].trim()] = f; else named.push(f);
      }
      named.forEach(function (f) {
        claims++;
        var said = file + ': calls ' + f.join('/') + ' off the Rule 4 table';
        if (!R.rule4(f[0], f[1]).offTable) failures.push(said + ', but the engine gives it ' + R.rule4(f[0], f[1]).pence + 'p');
        ['longer than', 'shorter than'].forEach(function (k) {
          var g = sides[k];
          if (!g) return;
          if (R.rule4(g[0], g[1]).offTable) failures.push(said + ' and names ' + g.join('/') + ' as a row beside it, but ' + g.join('/') + ' is off the table too');
          if (k === 'longer than' ? !(decimal(f) > decimal(g)) : !(decimal(f) < decimal(g))) failures.push(said + ', but it is not ' + k + ' ' + g.join('/'));
        });
      });
    });
  });
  // Module 5 and the article each make one such claim, in source and built page, and the calculator one.
  if (claims < 5) failures.push('Rule 4 table claims: found ' + claims + ' prices called off the table; expected the Module 5, calculator and article claims in source and built pages');
})();

// Every racing tool must be run here; a new tool without cases fails.
TOOLS.forEach(function (name) { if (!ran[name]) failures.push(name + ': no inputs are run for this tool in scripts/test-racing-tools.js'); });

if (failures.length) {
  console.error('Racing tools: working that does not give the result shown, valid input refused, or a figure not the engine\'s:\n  ' + failures.slice(0, 25).join('\n  ') + (failures.length > 25 ? '\n  …and ' + (failures.length - 25) + ' more' : ''));
  process.exit(1);
}
console.log('racing tools: ' + TOOLS.join(', ') + ' run on ' + runs + ' inputs; ' + checked + ' line(s) of working give the result shown');
