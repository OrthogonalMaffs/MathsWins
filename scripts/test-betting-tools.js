#!/usr/bin/env node
/* Runs every Sports Betting tool (/assets/betting-tools.js) in Node on many
 * inputs and checks that each line of working it shows gives the result it
 * shows, with the same check the lesson pages use (scripts/working-check.js).
 * Valid inputs must give working, not an error; the inputs mix fractional and
 * decimal prices, short and very long prices, and awkward stakes.
 *
 * The tools run unchanged, with tool-numbers.js, lesson-tools.js and
 * betting-engine.js, against a small stand-in for the page (only what the
 * tool layer uses: createElement, appendChild, textContent, querySelector,
 * attributes and events). No network, no browser.
 *
 *   node scripts/test-betting-tools.js
 */
'use strict';
var fs = require('fs');
var path = require('path');
var vm = require('vm');
var workingProblems = require('./working-check.js').workingProblems;

var ROOT = path.join(__dirname, '..');
var TOOLS = Object.keys(require('./build-lessons.js').TOOLS).filter(function (name) {
  return require('./build-lessons.js').TOOLS[name].scripts.indexOf('/assets/betting-tools.js') !== -1;
});

// --- A small stand-in for the page ---------------------------------------------
function Node(tag) { this.tagName = String(tag).toUpperCase(); this.className = ''; this.children = []; this.attrs = {}; this.listeners = {}; this.text = ''; this.value = ''; }
Node.prototype.appendChild = function (c) { this.children.push(c); return c; };
Node.prototype.setAttribute = function (k, v) { this.attrs[k] = String(v); };
Node.prototype.getAttribute = function (k) { return k in this.attrs ? this.attrs[k] : null; };
Node.prototype.addEventListener = function (type, fn) { this.listeners[type] = fn; };
Object.defineProperty(Node.prototype, 'textContent', {
  get: function () { return this.text + this.children.map(function (c) { return c.textContent; }).join(''); },
  set: function (v) { this.text = String(v); this.children = []; }
});
Node.prototype.all = function (test, out) {
  out = out || [];
  this.children.forEach(function (c) { if (test(c)) out.push(c); c.all(test, out); });
  return out;
};
Node.prototype.querySelector = function (sel) {
  var cls = sel.replace(/^\./, '');
  return this.all(function (c) { return (' ' + c.className + ' ').indexOf(' ' + cls + ' ') !== -1; })[0] || null;
};

var sections = TOOLS.map(function (name) {
  var s = new Node('section'); s.className = 'tool'; s.setAttribute('data-tool', name);
  var ui = new Node('div'); ui.className = 'tool-ui'; s.appendChild(ui);
  return { name: name, section: s, ui: ui };
});
// As in a browser: scripts at the end of the page run while it is still
// loading, and the runner draws the tools when the page has loaded.
var loaded = [];
var document = {
  readyState: 'loading',
  createElement: function (tag) { return new Node(tag); },
  addEventListener: function (type, fn) { if (type === 'DOMContentLoaded') loaded.push(fn); },
  querySelectorAll: function () { return sections.map(function (s) { return s.section; }); }
};
var context = { document: document };
context.window = context;
vm.createContext(context);
['assets/tool-numbers.js', 'assets/lesson-tools.js', 'assets/betting-engine.js', 'assets/betting-tools.js'].forEach(function (f) {
  vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), context, { filename: f });
});
document.readyState = 'interactive';
loaded.forEach(function (fn) { fn(); });

// Runs one tool with the given field values; returns { lines, error }.
function use(name, values) {
  var ui = sections.filter(function (s) { return s.name === name; })[0].ui;
  var form = ui.all(function (c) { return c.tagName === 'FORM'; })[0];
  var inputs = ui.all(function (c) { return c.tagName === 'INPUT'; });
  values.forEach(function (v, i) { inputs[i].value = v; });
  form.listeners.submit({ preventDefault: function () {} });
  var out = ui.querySelector('.tool-out');
  var err = out.querySelector('.tool-error'), mb = out.querySelector('.mb');
  return { error: err ? err.textContent : null, lines: mb ? mb.textContent.split('\n') : [], text: out.textContent };
}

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
    var hda = ['Home win', 'Draw', 'Away win'].map(function (lab) { var mm = new RegExp('^' + lab + ': ([\\d.]+)%', 'm').exec(gr.lines.join('\n')); return mm ? Number(mm[1]) : NaN; });
    if (!(Math.abs(hda[0] + hda[1] + hda[2] - 100) <= 0.15)) failures.push('goals ' + JSON.stringify(gv) + ': home, draw and away add up to ' + (hda[0] + hda[1] + hda[2]) + '%');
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
// Every betting tool must be run here; a new tool without cases fails.
TOOLS.forEach(function (name) { if (!ran[name]) failures.push(name + ': no inputs are run for this tool in scripts/test-betting-tools.js'); });

if (failures.length) {
  console.error('Betting tools: working that does not give the result shown, or valid input refused:\n  ' + failures.slice(0, 25).join('\n  ') + (failures.length > 25 ? '\n  …and ' + (failures.length - 25) + ' more' : ''));
  process.exit(1);
}
console.log('betting tools: ' + TOOLS.join(', ') + ' run on ' + runs + ' inputs; ' + checked + ' line(s) of working give the result shown');
