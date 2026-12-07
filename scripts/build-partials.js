#!/usr/bin/env node
/* Shared page partials: one copy of the font links, the analytics snippet and
 * the cookie banner, written into every page.
 *
 * Each file scripts/partials/<name>.html is copied into every page between
 *
 *   <!-- gen:<name> -->  ...  <!-- /gen:<name> -->
 *
 * Never edit between the markers: change the partial and run
 *
 *   node scripts/build-partials.js           rewrite the pages
 *   node scripts/build-partials.js --check   exit 1 if a page is out of date or breaks a rule
 *
 * Rules checked on every page (see lint()):
 *   - it carries each REQUIRED partial exactly once;
 *   - it has no analytics or cookie-banner code outside the markers;
 *   - it loads no fonts or KaTeX from a third-party host.
 * A page sends an analytics event only through mwTrack(name, params), which
 * is defined in the analytics partial; gtag may not be called from a page.
 */
'use strict';
var fs = require('fs');
var path = require('path');

var ROOT = path.join(__dirname, '..');
var PARTIAL_DIR = path.join(__dirname, 'partials');

// Every page must carry these.
var REQUIRED = ['fonts', 'analytics', 'cookie-banner'];

// Pages that deliberately carry no partials. Keep this list short and say why.
var EXEMPT = {
  'qf-dapp/index.html': 'closure notice for the withdrawn QF dApp: no scripts, no analytics, noindex'
};

// Directories that hold no site pages.
var SKIP_DIRS = { '.git': 1, '.github': 1, '.claude': 1, 'node_modules': 1, 'scripts': 1, 'docs': 1, 'cloudflare-worker': 1 };

// Code that may exist only inside a generated block.
var FORBIDDEN = [
  [/googletagmanager\.com/i, 'Google tag loader'],
  [/google-analytics\.com/i, 'Google Analytics host'],
  [/function\s+gtag\b/, 'gtag() definition'],
  [/\bdataLayer\b/, 'dataLayer'],
  [/\bgtag\b/, 'direct gtag use (send events with mwTrack)'],
  [/storage\s*:\s*['"]none['"]/, "storage:'none' analytics setting"],
  [/\bcookieConsent\b|\bcookieBanner\b/, 'cookie banner element'],
  [/function\s+(?:accept|decline)Cookies\b/, 'cookie banner handlers'],
  [/\bmw_cookies\b/, 'cookie choice storage'],
  [/js\.stripe\.com\/v3\/buy-button\.js/, 'unused Stripe buy-button script'],
  [/fonts\.(?:googleapis|gstatic)\.com/i, 'Google Fonts host (fonts are served from /assets/fonts/)'],
  [/cdn\.jsdelivr\.net/i, 'jsDelivr host (KaTeX is served from /assets/katex/)']
];

function open(name) { return '<!-- gen:' + name + ' -->'; }
function close(name) { return '<!-- /gen:' + name + ' -->'; }

function loadPartials(dir) {
  var out = {};
  fs.readdirSync(dir || PARTIAL_DIR).sort().forEach(function (f) {
    if (!/\.html$/.test(f)) return;
    out[f.replace(/\.html$/, '')] = fs.readFileSync(path.join(dir || PARTIAL_DIR, f), 'utf8').trim();
  });
  return out;
}

function listPages(root) {
  var out = [];
  (function walk(dir, rel) {
    fs.readdirSync(dir, { withFileTypes: true }).forEach(function (e) {
      var r = rel ? rel + '/' + e.name : e.name;
      if (e.isDirectory()) { if (!SKIP_DIRS[e.name]) walk(path.join(dir, e.name), r); }
      else if (/\.html$/.test(e.name) && !EXEMPT[r]) out.push(r);
    });
  })(root || ROOT, '');
  return out.sort();
}

function count(haystack, needle) { return haystack.split(needle).length - 1; }

// Returns `html` with every marked block refilled from `partials`.
function applyToHtml(html, partials, file) {
  Object.keys(partials).forEach(function (name) {
    var a = open(name), b = close(name), from = 0, out = '';
    for (;;) {
      var i = html.indexOf(a, from);
      if (i === -1) break;
      var j = html.indexOf(b, i);
      if (j === -1) throw new Error(file + ': ' + a + ' has no ' + b);
      out += html.slice(from, i) + a + '\n' + partials[name] + '\n';
      from = j;
    }
    html = out + html.slice(from);
  });
  return html;
}

// The page with every generated block removed, for checking what is hand-written.
function outsideBlocks(html, partials) {
  Object.keys(partials).forEach(function (name) {
    var a = open(name), b = close(name), i;
    while ((i = html.indexOf(a)) !== -1) {
      var j = html.indexOf(b, i);
      if (j === -1) break;
      html = html.slice(0, i) + html.slice(j + b.length);
    }
  });
  return html;
}

// Returns a list of rule breaks for one page (empty when clean).
function lint(html, partials, file) {
  var problems = [];
  REQUIRED.forEach(function (name) {
    var n = count(html, open(name)), m = count(html, close(name));
    if (n !== 1 || m !== 1) problems.push(file + ': needs exactly one ' + open(name) + ' block (found ' + n + ' open, ' + m + ' close)');
  });
  var rest = outsideBlocks(html, partials);
  var lines = rest.split('\n');
  FORBIDDEN.forEach(function (rule) {
    for (var i = 0; i < lines.length; i++) {
      if (rule[0].test(lines[i])) {
        problems.push(file + ': ' + rule[1] + ' outside the generated blocks: ' + lines[i].trim().slice(0, 100));
        break;
      }
    }
  });
  return problems;
}

function main(argv) {
  var check = argv.indexOf('--check') !== -1;
  var partials = loadPartials();
  var stale = [], problems = [];
  REQUIRED.forEach(function (name) { if (!(name in partials)) problems.push('missing partial: scripts/partials/' + name + '.html'); });
  listPages().forEach(function (file) {
    var full = path.join(ROOT, file);
    var before = fs.readFileSync(full, 'utf8');
    var after = applyToHtml(before, partials, file);
    if (after !== before) { stale.push(file); if (!check) fs.writeFileSync(full, after); }
    problems = problems.concat(lint(after, partials, file));
  });
  if (check && stale.length) {
    console.error('Partials are out of date in: ' + stale.join(', '));
    console.error('Run: node scripts/build.js   and commit the result.');
  }
  problems.forEach(function (p) { console.error(p); });
  if ((check && stale.length) || problems.length) return 1;
  console.log(check ? 'Partials match on ' + listPages().length + ' pages; no analytics or banner code outside them.' : (stale.length ? 'Updated ' + stale.length + ' page(s).' : 'Already up to date.'));
  return 0;
}

module.exports = { REQUIRED: REQUIRED, EXEMPT: EXEMPT, FORBIDDEN: FORBIDDEN, open: open, close: close, loadPartials: loadPartials, listPages: listPages, applyToHtml: applyToHtml, outsideBlocks: outsideBlocks, lint: lint };

if (require.main === module) process.exit(main(process.argv.slice(2)));
