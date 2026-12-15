#!/usr/bin/env node
/* Writes a forwarding page at every old address in scripts/data/redirects.js.
 *
 * For each { from, to } it writes <from>index.html: noindex, a canonical link
 * to the new address, an instant refresh to it and a link a crawler can
 * follow, so an old address never becomes a 404. The real 301 is a Cloudflare
 * redirect rule Jon sets; this page is the fallback. Never edit a forwarding
 * page by hand: change the table and run
 *
 *   node scripts/build-redirects.js           rewrite the pages
 *   node scripts/build-redirects.js --check   exit 1 if a page is out of date
 *
 * Both modes fail if a `to` has no page, if a `from` holds a page this script
 * did not write (it never overwrites a real page), if a `to` is itself a
 * `from` (a chain), or if two entries share a `from`. scripts/build.js runs
 * this after the lesson and article builders, whose pages it checks, and
 * before build-partials.js and build-sitemap.js.
 */
'use strict';
var fs = require('fs');
var path = require('path');
var partialsGen = require('./build-partials.js');

var ROOT = path.join(__dirname, '..');
var SITE = 'https://mathswins.co.uk';
var MARK = '<!-- Built by scripts/build-redirects.js from scripts/data/redirects.js. Do not edit by hand. -->';

function load() {
  var file = require.resolve('./data/redirects.js');
  delete require.cache[file];
  return require(file);
}

function pageFile(sitePath) { return sitePath.replace(/^\//, '') + 'index.html'; }

// Problems with the table against the site at root.
function problems(list, root) {
  var out = [], froms = {};
  list.forEach(function (r, i) {
    var where = 'redirects.js entry ' + (i + 1);
    ['from', 'to'].forEach(function (k) {
      if (typeof r[k] !== 'string' || !/^\/(?:[a-z0-9-]+\/)+$/.test(r[k])) out.push(where + ': ' + k + ' must be a site path that begins and ends with "/"');
    });
    if (!r.date || !r.reason) out.push(where + ': needs a date and a reason');
    if (froms[r.from]) out.push(where + ': two entries share the from ' + r.from);
    froms[r.from] = true;
  });
  if (out.length) return out;
  list.forEach(function (r) {
    if (froms[r.to]) out.push(r.from + ': its to ' + r.to + ' is itself moved (a chain); point it at the final address');
    else if (!fs.existsSync(path.join(root, pageFile(r.to)))) out.push(r.from + ': its to ' + r.to + ' has no page');
    var old = path.join(root, pageFile(r.from));
    if (fs.existsSync(old) && fs.readFileSync(old, 'utf8').indexOf(MARK) === -1) out.push(r.from + ' holds a page this script did not write; it will not overwrite it');
  });
  return out;
}

function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

function render(r, partials) {
  var to = esc(r.to);
  var html = '<!DOCTYPE html>\n' +
    '<html lang="en">\n' +
    '<head>\n' +
    MARK + '\n' +
    '<!-- Moved ' + esc(r.date) + ' from ' + esc(r.from) + ' to ' + to + ': ' + esc(r.reason) + '. -->\n' +
    '<meta charset="UTF-8">\n' +
    '<meta name="viewport" content="width=device-width, initial-scale=1.0">\n' +
    '<meta name="robots" content="noindex">\n' +
    '<title>This page has moved | MathsWins</title>\n' +
    '<link rel="canonical" href="' + SITE + to + '">\n' +
    '<meta http-equiv="refresh" content="0; url=' + to + '">\n' +
    partialsGen.open('fonts') + '\n' + partialsGen.close('fonts') + '\n' +
    '<style>\n' +
    ':root{--bg:#050709;--surface:#0b0f14;--border:#1a2230;--gold:#d4a847;--text:#c9d1d9}\n' +
    '*{box-sizing:border-box;margin:0;padding:0}\n' +
    'html,body{height:100%}\n' +
    'body{background:var(--bg);color:var(--text);font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;display:flex;align-items:center;justify-content:center;padding:1.5rem 1rem}\n' +
    'main{max-width:34rem;width:100%;background:var(--surface);border:1px solid var(--border);border-top:3px solid var(--gold);border-radius:10px;padding:2rem 1.5rem;text-align:center}\n' +
    'h1{font-size:1.25rem;color:#e8eaf0;margin-bottom:1rem}\n' +
    'p{line-height:1.6;margin-bottom:.75rem}\n' +
    'a.home{display:inline-block;margin-top:1rem;padding:.55rem 1.3rem;border:1px solid var(--gold);border-radius:4px;color:var(--gold);text-decoration:none;font-weight:600}\n' +
    'a.home:hover{background:var(--gold);color:var(--bg)}\n' +
    '</style>\n' +
    partialsGen.open('analytics') + '\n' + partialsGen.close('analytics') + '\n' +
    '</head>\n' +
    '<body>\n' +
    '<main>\n' +
    '  <h1>This page has moved</h1>\n' +
    '  <p>It is now at a new address.</p>\n' +
    '  <a class="home" href="' + to + '">Go to the page</a>\n' +
    '</main>\n' +
    partialsGen.open('cookie-banner') + '\n' + partialsGen.close('cookie-banner') + '\n' +
    '</body>\n' +
    '</html>\n';
  return partialsGen.applyToHtml(html, partials, pageFile(r.from));
}

function main(argv) {
  var check = argv.indexOf('--check') !== -1;
  var list = load();
  var bad = problems(list, ROOT);
  if (bad.length) { bad.forEach(function (p) { console.error(p); }); return 1; }
  var partials = partialsGen.loadPartials(), stale = [];
  list.forEach(function (r) {
    var file = path.join(ROOT, pageFile(r.from));
    var html = render(r, partials);
    var before = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
    if (before === html) return;
    stale.push(pageFile(r.from));
    if (!check) { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, html); }
  });
  if (check && stale.length) {
    console.error('Forwarding pages are out of date: ' + stale.join(', '));
    console.error('Run: node scripts/build.js   and commit the result.');
    return 1;
  }
  console.log(check ? 'Forwarding pages match scripts/data/redirects.js (' + list.length + ').' : (stale.length ? 'Updated: ' + stale.join(', ') : 'Already up to date.'));
  return 0;
}

module.exports = { load: load, problems: problems, render: render, pageFile: pageFile, MARK: MARK };

if (require.main === module) process.exit(main(process.argv.slice(2)));
