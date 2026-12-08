#!/usr/bin/env node
/* GitHub Pages builds the repo with Jekyll and publishes every tracked file
 * that _config.yml does not exclude. This checks the exclude list both ways:
 *
 *   (a) every tracked .md file, and every tracked file under docs/, scripts/
 *       or cloudflare-worker/, is covered by an exclude entry;
 *   (b) nothing the site needs is excluded: no URL in sitemap.xml, and no
 *       local file a page loads with <script src> or <link href>.
 *
 *   node scripts/test-publish-scope.js
 */
'use strict';
var fs = require('fs');
var path = require('path');
var execFileSync = require('child_process').execFileSync;

var ROOT = path.join(__dirname, '..');
var SITE = 'https://mathswins.co.uk/';
var PRIVATE_DIRS = ['docs/', 'scripts/', 'cloudflare-worker/'];
var failures = [];

/* _config.yml holds one key, written as a flow list on one line. */
var config = fs.readFileSync(path.join(ROOT, '_config.yml'), 'utf8');
var line = /^exclude:\s*\[(.*)\]\s*$/m.exec(config);
if (!line) {
  console.error('FAIL _config.yml has no line of the form  exclude: ["a", "b/"]');
  process.exit(1);
}
var excludes = line[1].split(',').map(function (s) { return s.trim().replace(/^["']|["']$/g, ''); }).filter(Boolean);

/* How Jekyll reads an entry: "name/" excludes that folder at the repo root
 * and everything in it; an entry with * is a glob in which * also crosses
 * folders (so "*.md" covers nested files); anything else is a path prefix. */
function excludedBy(file) {
  for (var i = 0; i < excludes.length; i++) {
    var e = excludes[i];
    if (e.indexOf('*') !== -1) {
      var re = new RegExp('^' + e.split('*').map(function (p) { return p.replace(/[.+?^${}()|[\]\\]/g, '\\$&'); }).join('.*') + '$');
      if (re.test(file)) return e;
    } else if (e.slice(-1) === '/') {
      if (file.indexOf(e) === 0) return e;
    } else if (file === e || file.indexOf(e + '/') === 0) {
      return e;
    }
  }
  return null;
}
/* Jekyll also leaves out anything whose name starts with . or _ */
function hidden(file) {
  return file.split('/').some(function (p) { return p[0] === '.' || p[0] === '_'; });
}

var tracked = execFileSync('git', ['ls-files', '-z'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  .split('\0').filter(Boolean);
if (!tracked.length) failures.push('git ls-files returned no files');
var trackedSet = {};
tracked.forEach(function (f) { trackedSet[f] = 1; });

/* (a) nothing internal is published */
var internal = 0;
tracked.forEach(function (f) {
  if (hidden(f)) return;
  var isInternal = /\.md$/i.test(f) || PRIVATE_DIRS.some(function (d) { return f.indexOf(d) === 0; });
  if (!isInternal) return;
  internal++;
  if (!excludedBy(f)) failures.push('would be published, but is not part of the site: ' + f + '  (no exclude entry in _config.yml covers it)');
});

/* (b) nothing the site needs is excluded */
var needed = {};   // repo path -> where it is needed
function need(file, why) { if (!needed[file]) needed[file] = why; }

fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8').split('<loc>').slice(1).forEach(function (s) {
  var url = s.split('</loc>')[0].trim();
  if (url.indexOf(SITE) !== 0) { failures.push('sitemap.xml lists a URL outside the site: ' + url); return; }
  var p = url.slice(SITE.length);
  need(p === '' || p.slice(-1) === '/' ? p + 'index.html' : p, 'sitemap.xml');
});

var pages = tracked.filter(function (f) { return /\.html$/.test(f) && !hidden(f) && !excludedBy(f); });
pages.forEach(function (page) {
  var html = fs.readFileSync(path.join(ROOT, page), 'utf8');
  var re = /<(?:script\b[^>]*?\ssrc|link\b[^>]*?\shref)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi, m;
  while ((m = re.exec(html))) {
    var ref = (m[1] || m[2] || m[3] || '').trim();
    if (ref.indexOf(SITE) === 0) ref = '/' + ref.slice(SITE.length);
    if (!ref || /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(ref)) continue;       // another site, data:, etc.
    if (/[<>{}+'"\s]/.test(ref)) continue;                                  // markup built inside a script string
    ref = ref.split('#')[0].split('?')[0];
    var file = ref[0] === '/' ? ref.slice(1) : path.posix.join(path.posix.dirname(page), ref);
    if (file === '' || file.slice(-1) === '/') file += 'index.html';
    else if (!trackedSet[file] && trackedSet[file + '/index.html']) file += '/index.html';
    need(file, page);
  }
});

Object.keys(needed).sort().forEach(function (file) {
  var e = excludedBy(file);
  if (e) failures.push('excluded by "' + e + '" in _config.yml, but needed by ' + needed[file] + ': ' + file);
});

failures.forEach(function (f) { console.error('FAIL ' + f); });
if (failures.length) process.exit(1);
console.log('_config.yml: ' + internal + ' internal files are all excluded; none of the ' + Object.keys(needed).length +
  ' files the sitemap lists or the ' + pages.length + ' pages load is excluded.');
