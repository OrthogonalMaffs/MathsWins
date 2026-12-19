/* Runs a tool page's own scripts in Node, against a stand-in page, for the
 * tests that check a hand-built tool page's figures (scripts/test-tax-tools.js)
 * and the baseline of those figures (scripts/tax-tools-baseline.js).
 *
 * The page runs unchanged: /assets/tax-rates.js (and any other /assets/ script
 * the page loads before its own), then each inline <script> in order, except
 * JSON-LD and the generated analytics and cookie-banner blocks. The stand-in
 * gives every element the page asks for by id (a <select> starting at its
 * selected or first option, as in a browser); a test sets the inputs, calls the
 * page's function (calculate(), say) and reads back the text the page wrote.
 * No network, no browser, nothing stored.
 *
 *   var page = require('./page-harness.js').load('tools/take-home-pay/index.html');
 *   page.set({ grossSalary: '55000' }, { 'input[name="pensionType"]:checked': 'sacrifice' });
 *   page.run('calculate()');
 *   page.text('results')   ->  the text the page wrote into #results, tags removed
 *   page.all()             ->  { id: text } for every element the page wrote into
 */
'use strict';
var fs = require('fs');
var path = require('path');
var vm = require('vm');

var ROOT = path.join(__dirname, '..');

function decode(s) {
  return s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&times;/g, '×').replace(/&minus;/g, '−').replace(/&pound;/g, '£');
}
function strip(html) { return decode(String(html).replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim(); }

function El(id, page) {
  this.id = id || '';
  this._page = page;
  this._html = '';
  this.value = '';
  this.checked = false;
  this.disabled = false;
  this.style = {};
  this.dataset = {};
  this.children = [];
  this.attrs = {};
  var cls = {};
  this.classList = {
    add: function () { Array.prototype.forEach.call(arguments, function (c) { cls[c] = 1; }); },
    remove: function () { Array.prototype.forEach.call(arguments, function (c) { delete cls[c]; }); },
    toggle: function (c, on) { var v = on === undefined ? !cls[c] : !!on; if (v) cls[c] = 1; else delete cls[c]; return v; },
    contains: function (c) { return !!cls[c]; }
  };
}
Object.defineProperty(El.prototype, 'innerHTML', {
  get: function () { return this._html; },
  set: function (v) { this._html = String(v); this._page.written[this.id] = true; }
});
Object.defineProperty(El.prototype, 'textContent', {
  get: function () { return strip(this._html); },
  set: function (v) { this._html = String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;'); this._page.written[this.id] = true; }
});
Object.defineProperty(El.prototype, 'innerText', {
  get: function () { return this.textContent; },
  set: function (v) { this.textContent = v; }
});
Object.defineProperty(El.prototype, 'parentElement', { get: function () { return new El('', this._page); } });
// Listeners are kept, so a test can press a button the page drew (page.click).
El.prototype.addEventListener = function (type, fn) { (this._on = this._on || {})[type] = (this._on[type] || []).concat([fn]); };
El.prototype.removeEventListener = function () {};
El.prototype.scrollIntoView = function () {};
El.prototype.focus = function () {};
El.prototype.appendChild = function (c) { this.children.push(c); return c; };
El.prototype.insertAdjacentHTML = function (where, html) { this.innerHTML = this._html + html; };
El.prototype.setAttribute = function (k, v) { this.attrs[k] = String(v); };
El.prototype.getAttribute = function (k) { return k in this.attrs ? this.attrs[k] : null; };
El.prototype.removeAttribute = function (k) { delete this.attrs[k]; };
El.prototype.querySelector = function () { return new El('', this._page); };
El.prototype.querySelectorAll = function () { return []; };
El.prototype.closest = function () { return new El('', this._page); };
// A canvas's 2D context that draws nothing: charts run, figures are read from text.
El.prototype.getContext = function () {
  return new Proxy({}, {
    get: function (t, k) { return k in t ? t[k] : k === 'measureText' ? function (x) { return { width: String(x).length * 6 }; } : function () {}; },
    set: function (t, k, v) { t[k] = v; return true; }
  });
};
El.prototype.getBoundingClientRect = function () { return { top: 0, left: 0, width: 0, height: 0 }; };

// The page's inline scripts, in order, less JSON-LD and the generated analytics
// and cookie-banner blocks; and the /assets/ scripts it loads by src.
function scriptsOf(html) {
  var body = html.replace(/<!-- gen:analytics -->[\s\S]*?<!-- \/gen:analytics -->/, '').replace(/<!-- gen:cookie-banner -->[\s\S]*?<!-- \/gen:cookie-banner -->/, '');
  var out = [], re = /<script\b([^>]*)>([\s\S]*?)<\/script>/g, m;
  while ((m = re.exec(body))) {
    var src = /\bsrc="([^"]*)"/.exec(m[1]);
    if (src) { if (/^\/assets\/[\w.-]+\.js$/.test(src[1])) out.push({ file: src[1].slice(1) }); continue; }
    if (/type="application\/(ld\+)?json"/.test(m[1])) continue;
    out.push({ code: m[2] });
  }
  return out;
}

// A small seeded generator (mulberry32), for pages that draw random numbers.
function seeded(seed) {
  var a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// opts: seed (Math.random repeats from it), timers: 'now' (setTimeout runs its
// function at once, for pages that defer a calculation), after: { file: code }
// (code run in the page straight after that script file loads, so a test can
// change what a shared engine returns and see whether the page follows it),
// now: a time in milliseconds that `new Date()` and Date.now() return, so dates
// a page works out from today repeat.
function load(file, opts) {
  var o = opts || {};
  var html = fs.readFileSync(path.join(ROOT, file), 'utf8');
  var page = { written: {}, els: {}, selectors: {}, created: [] };
  function byId(id) { if (!page.els[id]) page.els[id] = new El(id, page); return page.els[id]; }
  var document = {
    readyState: 'complete',
    getElementById: byId,
    querySelector: function (sel) {
      if (sel in page.selectors) { var e = new El('', page); e.value = page.selectors[sel]; e.checked = true; return e; }
      var id = /^#([\w-]+)$/.exec(sel);
      return id ? byId(id[1]) : new El('', page);
    },
    querySelectorAll: function () { return []; },
    createElement: function () { var e = new El('', page); page.created.push(e); return e; },
    addEventListener: function () {},
    body: new El('body', page),
    documentElement: new El('html', page),
    cookie: ''
  };
  var store = {};
  var context = {
    document: document,
    localStorage: { getItem: function (k) { return k in store ? store[k] : null; }, setItem: function (k, v) { store[k] = String(v); }, removeItem: function (k) { delete store[k]; } },
    location: { hostname: 'mathswins.co.uk', href: 'https://mathswins.co.uk/' + file.replace(/index\.html$/, ''), search: '', hash: '' },
    navigator: { userAgent: 'node' },
    console: console,
    alert: function (m) { page.alert = String(m); },
    setTimeout: function (fn) { if (o.timers === 'now') fn(); return 0; },
    clearTimeout: function () {},
    requestAnimationFrame: function () { return 0; },
    mwTrack: function () {},
    mwBand: new Proxy({}, { get: function () { return function () { return ''; }; } }),
    Intl: Intl, Math: o.seed == null ? Math : Object.assign(Object.create(Math), { random: seeded(o.seed) }), Number: Number, String: String, Array: Array, Object: Object, JSON: JSON, Date: Date, parseFloat: parseFloat, parseInt: parseInt, isNaN: isNaN, isFinite: isFinite
  };
  if (o.now != null) {
    var Fixed = function () { var a = Array.prototype.slice.call(arguments); return new (Function.prototype.bind.apply(Date, [null].concat(a.length ? a : [o.now])))(); };
    Fixed.prototype = Date.prototype; Fixed.now = function () { return o.now; }; Fixed.UTC = Date.UTC; Fixed.parse = Date.parse;
    context.Date = Fixed;
  }
  context.addEventListener = function () {};
  context.scrollTo = function () {};
  context.removeEventListener = function () {};
  context.devicePixelRatio = 1;
  context.innerWidth = 390;
  context.window = context;
  context.self = context;
  vm.createContext(context);
  // A <select> holds its selected option's value, or its first option's, before
  // any script runs, as in a browser (a page that calculates on load reads it).
  var selectRe = /<select\b[^>]*\bid="([\w-]+)"[^>]*>([\s\S]*?)<\/select>/g, sm;
  while ((sm = selectRe.exec(html))) {
    var options = [], om, optionRe = /<option\b([^>]*)>([^<]*)/g;
    while ((om = optionRe.exec(sm[2]))) options.push(om);
    var pick = options.filter(function (x) { return /\bselected\b/.test(x[1]); })[0] || options[0];
    if (pick) { var val = /\bvalue="([^"]*)"/.exec(pick[1]); byId(sm[1]).value = val ? val[1] : decode(pick[2]).trim(); }
  }
  scriptsOf(html).forEach(function (s) {
    if (s.file) {
      vm.runInContext(fs.readFileSync(path.join(ROOT, s.file), 'utf8'), context, { filename: s.file });
      if (o.after && o.after[s.file]) vm.runInContext(o.after[s.file], context, { filename: s.file + ' (after)' });
    }
    else vm.runInContext(s.code, context, { filename: file });
  });
  return {
    context: context,
    // values: { id: value } for inputs (a boolean sets .checked); selectors:
    // { 'css selector': value } for a querySelector the page asks for, such as
    // the checked radio button.
    set: function (values, selectors) {
      Object.keys(values || {}).forEach(function (id) {
        var v = values[id];
        if (typeof v === 'boolean') byId(id).checked = v; else byId(id).value = String(v);
      });
      Object.keys(selectors || {}).forEach(function (k) { page.selectors[k] = selectors[k]; });
    },
    run: function (code) { page.written = {}; page.alert = null; return vm.runInContext(code, context); },
    // Press the element the page created last whose dataset holds these values
    // ({ text: '3' } matches its text instead)
    // (a page that redraws a control leaves the old one behind in this list).
    click: function (dataset) {
      var hits = page.created.filter(function (e) {
        return Object.keys(dataset).every(function (k) { return k === 'text' ? e.textContent === dataset[k] : e.dataset[k] === dataset[k]; });
      });
      if (!hits.length) throw new Error('nothing to press with ' + JSON.stringify(dataset));
      var e = hits[hits.length - 1];
      ((e._on || {}).click || []).forEach(function (fn) { fn({ target: e }); });
    },
    text: function (id) { return page.els[id] ? page.els[id].textContent : ''; },
    all: function () {
      var out = {};
      Object.keys(page.written).sort().forEach(function (id) { if (id) out[id] = page.els[id].textContent; });
      if (page.alert) out.alert = page.alert;
      return out;
    }
  };
}

module.exports = { load: load, strip: strip, scriptsOf: scriptsOf, seeded: seeded };
