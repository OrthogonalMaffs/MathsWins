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

// Poker hands: hero, the opponent's cards (or none for random hands), how many
// opponents, and the board. Full boards are ranked exactly; the rest are
// simulated with Math.random seeded, so a run repeats.
var HANDS = [
  { name: 'royal flush', hero: 'As Ks', opp: 'Qh Qd', board: 'Qs Js Ts 2c 3d' },
  { name: 'wheel beats a pair', hero: 'Ah 2d', opp: 'Kc Kh', board: '3c 4s 5h 9d Jc' },
  { name: 'seven-high straight beats the wheel', hero: 'Ah 2d', opp: '6c 7d', board: '3c 4s 5h Kd Jc' },
  { name: 'split pot, same hand', hero: 'Ah Kd', opp: 'Ac Kc', board: '2s 5h 9d Jc Qs' },
  { name: 'split pot, the board plays', hero: '2c 3d', opp: '4h 5c', board: 'As Ks Qs Js Ts' },
  { name: 'two pair, ace kicker', hero: 'Ah 9c', opp: 'Kd 9d', board: '9h 5s 5c 2d 3h' },
  { name: 'two pair on the board, kicker decides', hero: '4c 4d', opp: 'Ah 2c', board: 'Kh Kc Qd Qs 3d' },
  { name: 'two pair, eight kicker', hero: '7c 8d', opp: '7h 6c', board: '7s 6s Kd Kh 2c' },
  { name: 'flush beats a straight', hero: 'Ah 3h', opp: 'Tc Jd', board: '9h 8h Qc 2h 7s' },
  { name: 'quads beat a full house', hero: '9c 9d', opp: '5c 5d', board: '9h 5h 5s Kc Kd' },
  { name: 'quads on the board, kicker decides', hero: 'Ac 2d', opp: 'Kc Qd', board: '7c 7d 7h 7s 3c' },
  { name: 'straight flush beats quads', hero: '6h 7h', opp: 'Ac Ad', board: '8h 9h Th As Ah' },
  { name: 'high card, jack kicker', hero: 'Ah Jc', opp: 'Ad Tc', board: 'Ks 8d 6c 4h 2s' },
  { name: 'one pair, split', hero: 'Ah 2c', opp: 'Ad 3c', board: 'Kh Ks 9d 7c 5s' },
  { name: 'flush draw on the flop', hero: 'Ah Kh', opp: '7c 7d', board: 'Qh Jh 2c' },
  { name: 'turn, set against a straight draw', hero: 'As Kd', opp: 'Qh Qc', board: 'Qs Js Th 2d' },
  { name: 'aces against kings', hero: 'Ac Ad', opp: 'Kh Ks', board: '' },
  { name: 'ace-king suited against a random hand', hero: 'Ah Kh', opps: 1, board: '' },
  { name: 'seven-two against three random hands', hero: '7c 2d', opps: 3, board: '' },
  { name: 'top pair on the flop against two random hands', hero: 'Ac Kd', opps: 2, board: 'Ah 8c 3s' }
];

function pokerDeal(h) {
  return function (page) {
    function cards(t) { return t ? t.split(' ') : []; }
    cards(h.hero).forEach(function (c) { page.click({ card: c, target: 'hero' }); });
    page.run('goStep(2)');
    if (h.opps > 1) page.click({ text: String(h.opps) });
    if (h.opp) { page.run('setKnowOpp(true)'); cards(h.opp).forEach(function (c) { page.click({ card: c, target: 'villain' }); }); }
    page.run('goStep(3)');
    if (h.board) { page.run('setFlop(true)'); cards(h.board).forEach(function (c) { page.click({ card: c, target: 'board' }); }); }
    page.run('calculate()');
  };
}

var TOOLS = {
  'poker-odds': function (each) {
    HANDS.forEach(function (h) { each(h, {}, pokerDeal(h), { seed: 47, timers: 'now' }); });
  },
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
    tools[tool](function (point, values, code, opts) {
      var page = harness.load('tools/' + tool + '/index.html', opts);
      page.set(values);
      var shown;
      try { if (typeof code === 'function') code(page); else page.run(code); shown = page.all(); } catch (e) { shown = { error: String(e && e.message || e) }; }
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

module.exports = { HANDS: HANDS, pokerDeal: pokerDeal, TOOLS: TOOLS, grid: grid, compare: compare, moved: moved, numbers: numbers };
