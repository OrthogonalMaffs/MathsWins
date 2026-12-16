#!/usr/bin/env node
/*
 * The free tools that share a course engine's arithmetic use the engine, never
 * a copy of their own (Q47):
 * 1. poker-odds, crypto-liquidation and impermanent-loss define none of the
 *    functions they used to carry;
 * 2. run in the stand-in page (scripts/page-harness.js) at the baseline grid's
 *    points, each shows the engine's figures; poker-odds ranks every complete
 *    board as it did before the move;
 * 3. with the engine changed to give other answers, each page shows them.
 */
'use strict';
var fs = require('fs');
var path = require('path');
var harness = require('./page-harness.js');
var grid = require('./engine-tools-baseline.js');

var ROOT = path.join(__dirname, '..');
var failures = 0;
function check(ok, msg) { if (!ok) { failures++; console.log('FAIL ' + msg); } }

// 1. The tools' old copies are gone.
var GONE = {
  'poker-odds': ['handRank', 'bestHand', 'combinations', 'compareRanks'],
  'crypto-liquidation': ['pLiq'],
  'impermanent-loss': ['ilCalc']
};
Object.keys(GONE).forEach(function (slug) {
  var html = fs.readFileSync(path.join(ROOT, 'tools', slug, 'index.html'), 'utf8');
  GONE[slug].forEach(function (name) {
    var re = new RegExp('\\bfunction\\s+' + name + '\\s*\\(|\\b' + name + '\\s*=\\s*(function\\b|\\([^)]*\\)\\s*=>|\\w+\\s*=>)');
    check(!re.test(html), 'tools/' + slug + ' defines its own ' + name);
  });
});

// 2. The figures are the engine's.
global.window = global.window || {};
var mwNumbers = require(path.join(ROOT, 'assets', 'tool-numbers.js'));
var mwCrypto = require(path.join(ROOT, 'assets', 'crypto-engine.js'));
var mwPoker = require(path.join(ROOT, 'assets', 'poker-engine.js'));
function money(n) { return '$' + n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }

grid.grid({ 'crypto-liquidation': grid.TOOLS['crypto-liquidation'], 'impermanent-loss': grid.TOOLS['impermanent-loss'] }).forEach(function (g) {
  var text = g.shown.results || '';
  check(!g.shown.error, g.tool + ' ' + JSON.stringify(g.point) + ' runs: ' + g.shown.error);
  if (g.tool === 'crypto-liquidation') {
    var entry = 60000, lev = g.point.leverage, dir = g.point.direction;
    var liq = mwCrypto.liquidationPrice(entry, lev, 0.005, dir);
    var gap = dir === 'long' ? mwCrypto.longGap(entry, liq) : mwCrypto.shortGap(entry, liq);
    var want = [money(liq) + ' Liquidation price'];
    [1, 7, 30].forEach(function (d) { want.push((mwCrypto.touchChance(gap, 0.035, d) * 100).toFixed(1) + '% P(liq) ' + d + ' day'); });
    want.forEach(function (w) { check(text.indexOf(w) !== -1, g.tool + ' ' + JSON.stringify(g.point) + ' should show "' + w + '"'); });
  } else {
    var il = mwCrypto.impermanentLoss(g.point.ratio) * 100;
    var w2 = il.toFixed(2) + '% Impermanent loss';
    check(text.indexOf(w2) !== -1, g.tool + ' ' + JSON.stringify(g.point) + ' should show "' + w2 + '"');
  }
});

// poker-odds: the page draws from Math.random seeded as the grid seeds it, so
// the engine run on the same generator must give the very counts it shows.
// With the board complete the deal is fixed, and the ranking must also be the
// one recorded before the move (docs/audits/engine-tools-baseline.json).
var before = {};
require('../docs/audits/engine-tools-baseline.json').forEach(function (b) { if (b.tool === 'poker-odds') before[b.point.name] = b.shown.results; });
grid.grid({ 'poker-odds': grid.TOOLS['poker-odds'] }).forEach(function (g) {
  var pt = g.point, text = g.shown.results || '';
  function cards(t) { return t ? t.split(' ').map(mwPoker.card) : []; }
  check(!g.shown.error, 'poker-odds ' + pt.name + ' runs: ' + g.shown.error);
  var opps = pt.opp ? [cards(pt.opp)] : Array.apply(null, Array(pt.opps)).map(function () { return null; });
  var r = mwPoker.equityMulti(cards(pt.hero), cards(pt.board), opps, 10000, harness.seeded(47));
  var wins = Math.round(r.win * 10000), ties = Math.round(r.tie * 10000), losses = 10000 - wins - ties;
  var want = ['Win ' + (wins / 100).toFixed(1) + '%', 'Lose ' + (losses / 100).toFixed(1) + '%'];
  if (ties >= 10) want.push('Tie ' + (ties / 100).toFixed(1) + '%');
  want.forEach(function (w) { check(text.indexOf(w) !== -1, 'poker-odds ' + pt.name + ' should show "' + w + '"'); });
  if (cards(pt.board).length === 5) check(text === before[pt.name], 'poker-odds ' + pt.name + ' ranks the hands as before the move');
});

// 3. The figures follow the engine: with the engine changed to give other
// answers, each page must show those answers. A page that works a figure its
// own way, under any name, keeps showing the old one and fails here.
var FOLLOW = {
  'poker-odds': {
    file: 'assets/poker-engine.js',
    code: 'mwPoker.equityMulti = function () { return { win: 0.1234, tie: 0.0321, lose: 0.8445, n: 10000 }; };',
    want: function () { return ['Win 12.3%', 'Tie 3.2%', 'Lose 84.5%']; }
  },
  'crypto-liquidation': {
    file: 'assets/crypto-engine.js',
    code: '(function (f) { mwCrypto.liquidationPrice = function () { return f.apply(null, arguments) * 1.01; }; })(mwCrypto.liquidationPrice);',
    want: function (pt) { return [money(mwCrypto.liquidationPrice(60000, pt.leverage, 0.005, pt.direction) * 1.01) + ' Liquidation price']; }
  },
  'impermanent-loss': {
    file: 'assets/crypto-engine.js',
    code: '(function (f) { mwCrypto.impermanentLoss = function (r) { return f(r) - 0.0123; }; })(mwCrypto.impermanentLoss);',
    want: function (pt) { return [((mwCrypto.impermanentLoss(pt.ratio) - 0.0123) * 100).toFixed(2) + '% Impermanent loss']; }
  }
};
Object.keys(FOLLOW).forEach(function (tool) {
  var f = FOLLOW[tool];
  grid.TOOLS[tool](function (point, values, code, opts) {
    var o = Object.assign({}, opts || {}), after = {};
    after[f.file] = f.code; o.after = after;
    var page = harness.load('tools/' + tool + '/index.html', o), text;
    page.set(values);
    try { if (typeof code === 'function') code(page); else page.run(code); text = page.all().results || ''; } catch (e) { text = 'error: ' + e.message; }
    f.want(point).forEach(function (w) { check(text.indexOf(w) !== -1, tool + ' ' + JSON.stringify(point) + ' should follow the engine and show "' + w + '"'); });
  });
});

if (failures) { console.log(failures + ' failure(s)'); process.exit(1); }
console.log('test-engine-tools: the free tools show their course engines\' figures and carry no copies of their own');
