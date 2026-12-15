#!/usr/bin/env node
/* Proves that the Worker's address is written once, in auth/mw-auth.js
 * (API_BASE, exposed to pages as mwAuth.apiBase):
 *   1. outside auth/mw-auth.js, cloudflare-worker/ and docs/, no code file
 *      (.html, .js, .mjs) contains the Worker's workers-dot-dev address or the
 *      api subdomain of mathswins (ADDRESSES below);
 *   2. mw-auth.js's API_BASE is exactly the site's api subdomain (pages call
 *      the Worker there, not on its workers-dot-dev address), and it is exposed
 *      as apiBase;
 *   3. self-test: an address planted in a copy of restore/index.html is caught.
 * The .md files are notes, not code, and are not published (_config.yml), so
 * PROJECT.md may name the addresses.
 * Run: node scripts/test-api-base.js
 */
'use strict';
var assert = require('assert');
var fs = require('fs');
var path = require('path');

var ROOT = path.join(__dirname, '..');
// Built from parts, so this file does not hold the addresses it looks for.
var ADDRESSES = ['workers' + '.dev', 'api' + '.mathswins.co.uk'];
var SKIP_DIRS = { '.git': 1, 'node_modules': 1, 'docs': 1, 'cloudflare-worker': 1 };
var ALLOWED = { 'auth/mw-auth.js': 1 };
var CODE = /\.(html|js|mjs)$/;

function hits(text, file) {
  return ADDRESSES.filter(function (a) { return text.indexOf(a) !== -1; })
    .map(function (a) { return file + ': contains ' + a + ' (read mwAuth.apiBase instead)'; });
}

function walk(dir, rel, out) {
  fs.readdirSync(dir, { withFileTypes: true }).forEach(function (e) {
    var r = rel ? rel + '/' + e.name : e.name;
    if (e.isDirectory()) { if (!SKIP_DIRS[e.name]) walk(path.join(dir, e.name), r, out); }
    else if (CODE.test(e.name) && !ALLOWED[r]) out.push(r);
  });
  return out;
}

// 1.
var files = walk(ROOT, '', []), problems = [];
files.forEach(function (f) { problems = problems.concat(hits(fs.readFileSync(path.join(ROOT, f), 'utf8'), f)); });
assert.deepStrictEqual(problems, [], 'the Worker address outside auth/mw-auth.js:\n' + problems.join('\n'));

// 2.
var auth = fs.readFileSync(path.join(ROOT, 'auth/mw-auth.js'), 'utf8');
var base = /var API_BASE = '([^']*)';/.exec(auth);
assert.ok(base, 'mw-auth.js holds API_BASE');
assert.strictEqual(base[1], 'https://' + ADDRESSES[1], 'mw-auth.js API_BASE is the site\'s api subdomain');
assert.ok(/\bapiBase: API_BASE\b/.test(auth), 'mw-auth.js exposes API_BASE as mwAuth.apiBase');

// 3.
var restore = fs.readFileSync(path.join(ROOT, 'restore/index.html'), 'utf8');
assert.deepStrictEqual(hits(restore, 'restore/index.html'), []);
var planted = restore.replace("fetch(window.mwAuth.apiBase + '/request'", "fetch('https://mathswins-restore.jonfox78." + ADDRESSES[0] + "/request'");
assert.notStrictEqual(planted, restore, 'self-test: the plant went in');
assert.strictEqual(hits(planted, 'restore/index.html').length, 1, 'self-test: a planted address is caught');

console.log('OK: the Worker address is only in auth/mw-auth.js (' + files.length + ' code files checked); pages read mwAuth.apiBase; a planted address is caught.');
