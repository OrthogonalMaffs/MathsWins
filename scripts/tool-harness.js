/* Runs lesson tools in Node, for the tests that check them
 * (scripts/test-betting-tools.js, scripts/test-lottery-tools.js).
 *
 * The tools run unchanged, with their scripts, against a small stand-in for
 * the page: only what the tool layer uses (createElement, appendChild,
 * textContent, querySelector, attributes and events). No network, no browser.
 * Moved out of test-betting-tools.js unchanged, so every course's tool test
 * drives its tools the same way.
 *
 *   var h = require('./tool-harness.js').load(['assets/...js', ...], ['odds', ...]);
 *   h.use('odds', ['11/4', '10'])  ->  { error, lines, text }
 *   h.context                      ->  the window the scripts ran in
 */
'use strict';
var fs = require('fs');
var path = require('path');
var vm = require('vm');

var ROOT = path.join(__dirname, '..');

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

// files: the scripts a tool page loads, in order, relative to the repository.
// names: the tools to draw, one lesson section each.
function load(files, names) {
  var sections = names.map(function (name) {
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
    // The tool sections for the runner's selector; nothing else on the stand-in
    // page matches (no data-tax element, say, for /assets/tax-rates.js to fill).
    querySelectorAll: function (sel) { return sel === 'section.tool[data-tool]' ? sections.map(function (s) { return s.section; }) : []; }
  };
  var context = { document: document };
  context.window = context;
  vm.createContext(context);
  files.forEach(function (f) {
    vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), context, { filename: f });
  });
  document.readyState = 'interactive';
  loaded.forEach(function (fn) { fn(); });

  // Runs one tool with the given field values; returns { lines, error, text }.
  function use(name, values, choices) {
    var ui = sections.filter(function (s) { return s.name === name; })[0].ui;
    var form = ui.all(function (c) { return c.tagName === 'FORM'; })[0];
    var inputs = ui.all(function (c) { return c.tagName === 'INPUT'; });
    values.forEach(function (v, i) { inputs[i].value = v; });
    // Drop-down choices, in order, when a tool has any.
    var selects = ui.all(function (c) { return c.tagName === 'SELECT'; });
    (choices || []).forEach(function (v, i) { selects[i].value = v; });
    form.listeners.submit({ preventDefault: function () {} });
    var out = ui.querySelector('.tool-out');
    // Every maths box the tool shows, not just the first: each one's working is checked.
    var err = out.querySelector('.tool-error'), boxes = out.all(function (c) { return (' ' + c.className + ' ').indexOf(' mb ') !== -1; });
    var lines = [];
    boxes.forEach(function (mb) { lines = lines.concat(mb.textContent.split('\n')); });
    return { error: err ? err.textContent : null, lines: lines, text: out.textContent };
  }
  return { use: use, context: context };
}

module.exports = { load: load };
