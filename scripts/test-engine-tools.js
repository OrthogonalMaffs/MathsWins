#!/usr/bin/env node
/*
 * The free tools that share a course engine's arithmetic use the engine, never
 * a copy of their own (Q47):
 * 1. poker-odds, crypto-liquidation and impermanent-loss define none of the
 *    functions they used to carry;
 * 2. run in the stand-in page (scripts/page-harness.js) at the baseline grid's
 *    points, each shows the engine's figures.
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

if (failures) { console.log(failures + ' failure(s)'); process.exit(1); }
console.log('test-engine-tools: the free tools show their course engines\' figures and carry no copies of their own');
