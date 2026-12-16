#!/usr/bin/env node
/*
 * The free tools that use a course engine (Q47): their figures over a fixed grid,
 * kept so a change to their arithmetic can be compared with what they showed before.
 *
 *   node scripts/engine-tools-baseline.js <out.json>      write the grid's figures
 *   node scripts/engine-tools-baseline.js --compare <before.json> <after.json> <report.md>
 *
 * Each grid point is a tool, its inputs, and every element the page wrote into, as text.
 */
'use strict';
var fs = require('fs');
var path = require('path');
var harness = require('./page-harness.js');

var LEVERAGES = [2, 5, 10, 25, 100];
var RATIOS = [0.25, 0.5, 0.8, 1, 1.25, 2, 4, 10];

var TOOLS = {
  'crypto-liquidation': function (each) {
    LEVERAGES.forEach(function (lev) { ['long', 'short'].forEach(function (dir) {
      each({ leverage: lev, direction: dir }, { entry: '60000', leverage: String(lev), margin: '1000', direction: dir, vol: '3.5', funding: '0.01' }, 'calculate()');
    }); });
  },
  'impermanent-loss': function (each) {
    RATIOS.forEach(function (r) {
      each({ ratio: r }, { priceA1: '3000', priceA2: String(3000 * r), priceB1: '1', priceB2: '1', deposit: '10000', feeTier: '0.30', volume: '5000000', share: '0.10', days: '30' }, 'calculate()');
    });
  }
};

function grid(tools) {
  var out = [];
  Object.keys(tools).forEach(function (tool) {
    tools[tool](function (point, values, code) {
      var page = harness.load('tools/' + tool + '/index.html');
      page.set(values);
      var shown;
      try { page.run(code); shown = page.all(); } catch (e) { shown = { error: String(e && e.message || e) }; }
      out.push({ tool: tool, point: point, shown: shown });
    });
  });
  return out;
}

// Every number a page shows (money, percentages, plain figures), for comparing.
function numbers(text) {
  return (String(text).match(/-?[\d,]*\.?\d+/g) || []).map(function (s) { return Number(s.replace(/,/g, '')); });
}

function compare(before, after) {
  var rows = [], counts = {};
  before.forEach(function (b, n) {
    var a = after[n];
    if (!a || a.tool !== b.tool || JSON.stringify(a.point) !== JSON.stringify(b.point)) throw new Error('the two grids differ at point ' + n);
    counts[b.tool] = counts[b.tool] || 0;
    var changed = [];
    Object.keys(b.shown).concat(Object.keys(a.shown).filter(function (k) { return !(k in b.shown); })).forEach(function (id) {
      if ((b.shown[id] || '') !== (a.shown[id] || '')) changed.push({ id: id, before: b.shown[id] || '', after: a.shown[id] || '' });
    });
    if (changed.length) { counts[b.tool]++; rows.push({ tool: b.tool, point: b.point, changed: changed }); }
  });
  return { rows: rows, counts: counts };
}

// The words around each figure that differs, paired in order.
function moved(before, after) {
  var re = /-?[\d,]*\.?\d+%?/g, x = [], y = [], m;
  while ((m = re.exec(before))) x.push({ s: m[0], at: m.index });
  re.lastIndex = 0;
  while ((m = re.exec(after))) y.push({ s: m[0], at: m.index });
  var out = [];
  for (var i = 0; i < Math.max(x.length, y.length); i++) {
    if (x[i] && y[i] && x[i].s === y[i].s) continue;
    var ref = y[i] || x[i], src = y[i] ? after : before;
    out.push({ label: src.slice(Math.max(0, ref.at - 30), ref.at).replace(/^\S*\s/, '').trim(), next: src.slice(ref.at + ref.s.length, ref.at + ref.s.length + 25).replace(/\s\S*$/, '').trim(), before: x[i] ? x[i].s : '(none)', after: y[i] ? y[i].s : '(none)' });
  }
  return out;
}

if (require.main === module) {
  var args = process.argv.slice(2);
  if (args[0] === '--compare') {
    var res = compare(JSON.parse(fs.readFileSync(args[1], 'utf8')), JSON.parse(fs.readFileSync(args[2], 'utf8')));
    var md = ['# Free tools on the course engines: figures before and after Q47', '',
      'Every grid point (scripts/engine-tools-baseline.js) where the text a tool shows changed, after the tools were moved onto the course engines.', '',
      '| Tool | Grid points changed |', '|---|---|'];
    Object.keys(res.counts).forEach(function (t) { md.push('| ' + t + ' | ' + res.counts[t] + ' |'); });
    md.push('');
    if (!res.rows.length) md.push('No figure changed.');
    res.rows.forEach(function (r) {
      md.push('## ' + r.tool + ' ' + JSON.stringify(r.point), '');
      r.changed.forEach(function (c) {
        moved(c.before, c.after).forEach(function (f) { md.push('- `' + c.id + '`: …' + f.label + ' **' + f.before + '** → **' + f.after + '** ' + f.next + '…'); });
      });
      md.push('');
    });
    fs.writeFileSync(args[3], md.join('\n') + '\n');
    console.log(JSON.stringify(res.counts));
  } else {
    var file = args[0] || path.join(__dirname, '..', 'docs', 'audits', 'engine-tools-baseline.json');
    var g = grid(TOOLS);
    fs.writeFileSync(file, JSON.stringify(g, null, 1) + '\n');
    console.log(g.length + ' grid points written to ' + file);
  }
}

module.exports = { TOOLS: TOOLS, grid: grid, compare: compare, moved: moved, numbers: numbers };
