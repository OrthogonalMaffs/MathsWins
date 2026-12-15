#!/usr/bin/env node
/*
 * Page sign-in controls are owned by auth/mw-auth.js (decided 15 Dec 2026,
 * after /restore/'s own "Sign in" button did nothing for a signed-in visitor).
 * A page marks its controls and never wires or hides them itself:
 *   data-mw-signin               opens the sign-in pop-up
 *   data-mw-when="signed-out"    shown only when signed out
 *   data-mw-when="signed-in"     shown only when signed in
 *   data-mw-user                 (inside a signed-in block) the email, as text
 *
 * Part 1 runs the real mw-auth.js in a small stand-in page shaped like
 * /restore/ and checks the controls through sign-in changes: signed out,
 * restored from the cache, signed out by a 401, signed in by a response
 * (as the restore link does), and a button added later and passed to
 * mwAuth.wireSignIn().
 * Part 2 reads every published page: a button or link whose text is
 * "Sign in" carries data-mw-signin, and no page calls mwAuth.openSignIn itself.
 *
 * Usage: node scripts/test-signin-controls.js
 */
'use strict';
var fs = require('fs');
var path = require('path');
var vm = require('vm');
var assert = require('assert');

var ROOT = path.join(__dirname, '..');
var AUTH_SRC = fs.readFileSync(path.join(ROOT, 'auth', 'mw-auth.js'), 'utf8');

// ---------------------------------------------------------------------------
// A stand-in DOM: just what mw-auth.js and these checks use.
// Selectors understood: [attr], [attr="v"], .class, #id and their compounds.
// ---------------------------------------------------------------------------

function parseSelector(sel) {
  var parts = [], m, re = /\[([\w-]+)(?:="([^"]*)")?\]|\.([\w-]+)|#([\w-]+)/g;
  var consumed = '';
  while ((m = re.exec(sel))) {
    consumed += m[0];
    if (m[1]) parts.push({ attr: m[1], value: m[2] });
    else if (m[3]) parts.push({ cls: m[3] });
    else parts.push({ id: m[4] });
  }
  if (consumed !== sel) throw new Error('stand-in DOM cannot read selector ' + sel);
  return parts;
}

function Element(tag) {
  this.tagName = tag.toUpperCase();
  this.attrs = {};
  this.children = [];
  this.parentNode = null;
  this.listeners = {};
  this.hidden = false;
  this.textContent = '';
  this.innerHTML = '';
  this.style = {};
  this.dataset = {};
  this.open = false;
  var self = this;
  this.classList = {
    add: function (c) { var l = self.classes(); if (l.indexOf(c) < 0) l.push(c); self.attrs['class'] = l.join(' '); },
    remove: function (c) { self.attrs['class'] = self.classes().filter(function (x) { return x !== c; }).join(' '); },
    contains: function (c) { return self.classes().indexOf(c) >= 0; },
  };
}
Element.prototype.classes = function () { return (this.attrs['class'] || '').split(/\s+/).filter(Boolean); };
Object.defineProperty(Element.prototype, 'id', {
  get: function () { return this.attrs.id || ''; },
  set: function (v) { this.attrs.id = String(v); },
});
Element.prototype.setAttribute = function (k, v) { this.attrs[k] = String(v); if (k === 'hidden') this.hidden = true; };
Element.prototype.getAttribute = function (k) { return k in this.attrs ? this.attrs[k] : null; };
Element.prototype.hasAttribute = function (k) { return k in this.attrs; };
Element.prototype.removeAttribute = function (k) { delete this.attrs[k]; if (k === 'hidden') this.hidden = false; };
Element.prototype.appendChild = function (c) { c.parentNode = this; this.children.push(c); return c; };
Element.prototype.insertBefore = function (c, ref) {
  c.parentNode = this;
  var i = this.children.indexOf(ref);
  this.children.splice(i < 0 ? 0 : i, 0, c);
  return c;
};
Element.prototype.addEventListener = function (type, fn) { (this.listeners[type] = this.listeners[type] || []).push(fn); };
Element.prototype.click = function () {
  var ev = { type: 'click', target: this, preventDefault: function () {} };
  (this.listeners.click || []).forEach(function (fn) { fn(ev); });
};
Element.prototype.matches = function (sel) {
  var el = this;
  return parseSelector(sel).every(function (p) {
    if (p.attr) return el.hasAttribute(p.attr) && (p.value === undefined || el.getAttribute(p.attr) === p.value);
    if (p.cls) return el.classes().indexOf(p.cls) >= 0;
    return el.id === p.id;
  });
};
Element.prototype.descendants = function () {
  var out = [];
  (function walk(e) { e.children.forEach(function (c) { out.push(c); walk(c); }); })(this);
  return out;
};
Element.prototype.querySelectorAll = function (sel) {
  return this.descendants().filter(function (e) { return e.matches(sel); });
};
// Markup written with innerHTML is not parsed. The bar's inner span is
// reported missing, so updateUI() stops after the page controls (the bar and
// the buy gates are tested elsewhere); anything else asked of the pop-up's
// markup gets a blank element.
Element.prototype.querySelector = function (sel) {
  var found = this.querySelectorAll(sel)[0];
  if (found) return found;
  if (sel === '.mw-auth-inner') return null;
  return new Element('div');
};
Element.prototype.showModal = function () { this.open = true; };
Element.prototype.close = function () { this.open = false; };

function shownToVisitor(el) {
  for (var e = el; e; e = e.parentNode) if (e.hidden) return false;
  return true;
}

function el(tag, attrs, children) {
  var e = new Element(tag);
  Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
  (children || []).forEach(function (c) { e.appendChild(c); });
  return e;
}

function fakeLocalStorage(initial) {
  var m = new Map(Object.entries(initial || {}));
  return {
    getItem: function (k) { return m.has(k) ? m.get(k) : null; },
    setItem: function (k, v) { m.set(k, String(v)); },
    removeItem: function (k) { m.delete(k); },
    key: function (i) { return Array.from(m.keys())[i] || null; },
    get length() { return m.size; },
  };
}

// A page shaped like /restore/'s sign-in panel.
// responder(path) → { status, body }.
function restorePage(storage, responder) {
  var body = el('body');
  var head = el('head');
  var button = el('button', { type: 'button', id: 'restore-signin', 'data-mw-signin': '' });
  var signedOut = el('div', { 'data-mw-when': 'signed-out' }, [el('h2'), el('p'), button]);
  var user = el('span', { 'data-mw-user': '' });
  var signedIn = el('div', { 'data-mw-when': 'signed-in', hidden: '' }, [el('h2'), el('p', {}, [user]), el('a', { href: '/account/' })]);
  body.appendChild(el('main', {}, [el('div', { 'class': 't-paper' }, [signedOut, signedIn])]));

  var document = {
    readyState: 'complete', currentScript: null, body: body, head: head,
    createElement: function (tag) { return new Element(tag); },
    getElementById: function (id) {
      if (head.id === id) return head;
      return [body, head].reduce(function (a, r) { return a.concat(r.descendants()); }, []).filter(function (e) { return e.id === id; })[0] || null;
    },
    querySelectorAll: function (sel) { return body.querySelectorAll(sel); },
    addEventListener: function () {},
  };
  var sandbox = {
    document: document, localStorage: fakeLocalStorage(storage),
    fetch: function (url) {
      var r = responder(String(url).replace(/^https?:\/\/[^/]+/, ''));
      return Promise.resolve(new Response(JSON.stringify(r.body || {}), { status: r.status }));
    },
    Response: Response, URLSearchParams: URLSearchParams, JSON: JSON, Promise: Promise, Error: Error,
    Array: Array, String: String, Number: Number, Math: Math, setTimeout: setTimeout, clearTimeout: clearTimeout,
    console: { log: function () {}, error: function () {}, warn: function () {} },
    location: { search: '', pathname: '/restore/', hash: '', reload: function () {} },
    history: { replaceState: function () {} },
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(AUTH_SRC, sandbox);
  return {
    sandbox: sandbox, body: body, button: button, signedOut: signedOut, signedIn: signedIn, user: user,
    dialogOpen: function () { var d = document.getElementById('mw-signin'); return !!(d && d.open); },
  };
}

function settle() {
  var p = Promise.resolve();
  for (var i = 0; i < 10; i++) p = p.then(function () { return new Promise(function (r) { setTimeout(r, 0); }); });
  return p;
}

var EMAIL = 'buyer@example.com';
var SIGNED_IN = { mw_session: 'tok', mw_user: JSON.stringify({ email: EMAIL, name: 'B' }) };
var NEVER = function () { return { status: 500, body: {} }; };
var EXPIRED = function () { return { status: 401, body: { ok: false } }; };

function assertSignedOutView(p, label) {
  assert.ok(shownToVisitor(p.button), label + ': the Sign in button is shown');
  assert.ok(!shownToVisitor(p.signedIn), label + ': the signed-in block is hidden');
}
function assertSignedInView(p, label) {
  assert.ok(!shownToVisitor(p.button), label + ': the Sign in button is hidden');
  assert.ok(shownToVisitor(p.signedIn), label + ': the signed-in block is shown');
  assert.strictEqual(p.user.textContent, EMAIL, label + ': the signed-in block shows the email');
  assert.strictEqual(p.user.innerHTML, '', label + ': the email is written as text, not HTML');
}

async function part1() {
  // Signed out: the button shows and opens the pop-up.
  var out = restorePage({}, NEVER);
  await settle();
  assertSignedOutView(out, 'signed out');
  out.button.click();
  assert.ok(out.dialogOpen(), 'signed out: clicking Sign in opens the pop-up');

  // Wired once: a second sign-in change does not add a second listener.
  var before = out.button.listeners.click.length;
  out.sandbox.mwAuth.wireSignIn();
  assert.strictEqual(out.button.listeners.click.length, before, 'a control is wired once');

  // A button drawn after load and passed to wireSignIn opens the pop-up.
  var later = el('button', { type: 'button', 'data-mw-signin': '' });
  var holder = el('div', {}, [later]);
  out.body.appendChild(holder);
  out.sandbox.document.getElementById('mw-signin').close();
  assert.ok(!out.dialogOpen(), 'the pop-up closed');
  out.sandbox.mwAuth.wireSignIn(holder);
  later.click();
  assert.ok(out.dialogOpen(), 'a button passed to wireSignIn opens the pop-up');

  // Signed in from the cache (the session check is down): the button hides
  // and the page says who is signed in.
  var inn = restorePage(SIGNED_IN, NEVER);
  await settle();
  assertSignedInView(inn, 'signed in');

  // Session expired (401): back to the signed-out view, no reload.
  var expired = restorePage(SIGNED_IN, EXPIRED);
  await settle();
  assert.strictEqual(expired.sandbox.mwAuth.isSignedIn(), false, '401: signed out');
  assertSignedOutView(expired, 'after a 401');

  // Signed in by a response (the restore link's /verify): the view follows.
  var restored = restorePage({}, NEVER);
  await settle();
  assertSignedOutView(restored, 'before restore');
  restored.sandbox.mwAuth.setSessionFromResponse({ ok: true, session: 's', user: { email: EMAIL }, products: [], premium: false });
  assertSignedInView(restored, 'after restore by link');
}

// ---------------------------------------------------------------------------
// Part 2: every published page.
// ---------------------------------------------------------------------------

var EXCLUDED_DIRS = ['.git', '.github', '.claude', 'node_modules', 'docs', 'scripts', 'cloudflare-worker'];
function publishedPages() {
  var out = [];
  (function walk(rel) {
    fs.readdirSync(path.join(ROOT, rel || '.')).forEach(function (n) {
      var r = rel ? rel + '/' + n : n;
      var st = fs.statSync(path.join(ROOT, r));
      if (st.isDirectory()) { if (EXCLUDED_DIRS.indexOf(r) < 0) walk(r); }
      else if (/\.html$/.test(n)) out.push(r);
    });
  })('');
  return out;
}

// A control (button or link) whose own text is "Sign in", in the page's
// markup or in markup its scripts write. The bar and the pop-up are drawn by
// mw-auth.js, which is not a page.
var CONTROL = /<(button|a)\b([^>]*)>\s*Sign in\s*<\/\1>/gi;

function pageProblems(file, html) {
  var problems = [], m;
  CONTROL.lastIndex = 0;
  while ((m = CONTROL.exec(html))) {
    if (!/\sdata-mw-signin(?=[\s=>]|$)/.test(m[2])) problems.push(file + ': a "Sign in" ' + m[1] + ' without data-mw-signin');
  }
  if (/openSignIn/.test(html)) problems.push(file + ': the page calls mwAuth.openSignIn itself; mark the control data-mw-signin');
  return problems;
}

function part2() {
  // The check itself, on made-up markup.
  assert.strictEqual(pageProblems('x', '<button type="button" data-mw-signin>Sign in</button>').length, 0, 'a marked button passes');
  assert.strictEqual(pageProblems('x', '<button type="button" id="b">Sign in</button>').length, 1, 'an unmarked button fails');
  assert.strictEqual(pageProblems('x', "'<a class=\"fs-btn\" href=\"#\">Sign in</a>'").length, 1, 'an unmarked link written by a script fails');
  assert.strictEqual(pageProblems('x', "b.addEventListener('click', mwAuth.openSignIn);").length, 1, 'a page wiring openSignIn fails');
  assert.strictEqual(pageProblems('x', '<h2>Sign in</h2>').length, 0, 'a heading is not a control');

  var pages = publishedPages();
  assert.ok(pages.indexOf('restore/index.html') >= 0 && pages.indexOf('account/index.html') >= 0, 'the page list includes restore and account');
  var problems = [];
  pages.forEach(function (f) { problems = problems.concat(pageProblems(f, fs.readFileSync(path.join(ROOT, f), 'utf8'))); });
  assert.deepStrictEqual(problems, [], problems.join('\n'));
  return pages.length;
}

part1().then(function () {
  var n = part2();
  console.log('Sign-in controls: mw-auth.js shows, hides and wires them through sign-in changes; ' + n + ' published pages checked.');
}).catch(function (e) {
  console.error(e && e.message ? e.message : e);
  process.exit(1);
});
