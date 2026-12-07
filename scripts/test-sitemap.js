#!/usr/bin/env node
/* Checks the committed sitemap.xml against the pages: no page in it carries
 * noindex, and no indexable index.html is missing from it. Finds the pages
 * itself instead of calling build-sitemap.js, so a fault in the generator
 * cannot hide here.
 *
 *   node scripts/test-sitemap.js
 */
'use strict';
var fs = require('fs');
var path = require('path');

var ROOT = path.join(__dirname, '..');
var SITE = 'https://mathswins.co.uk/';

var listed = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8').split('<loc>').slice(1)
  .map(function (s) { return s.split('</loc>')[0].trim(); });

var indexable = [], noindex = [];
fs.readdirSync(ROOT, { recursive: true }).forEach(function (f) {
  var parts = String(f).split(path.sep);
  if (parts[parts.length - 1] !== 'index.html') return;
  if (parts.some(function (d) { return d[0] === '.' || d === 'node_modules'; })) return;
  var html = fs.readFileSync(path.join(ROOT, f), 'utf8');
  var robots = /<meta\s[^>]*name=["']?robots\b[^>]*>/i.exec(html);
  var url = SITE + parts.slice(0, -1).map(function (d) { return d + '/'; }).join('');
  (robots && /noindex/i.test(robots[0]) ? noindex : indexable).push(url);
});

var failures = [];
noindex.forEach(function (u) { if (listed.indexOf(u) !== -1) failures.push('noindex page is in sitemap.xml: ' + u); });
indexable.forEach(function (u) { if (listed.indexOf(u) === -1) failures.push('indexable page is missing from sitemap.xml: ' + u); });
if (!indexable.length) failures.push('no pages found');

failures.forEach(function (f) { console.error('FAIL ' + f); });
if (failures.length) process.exit(1);
console.log('sitemap.xml: ' + indexable.length + ' indexable pages listed, ' + noindex.length + ' noindex pages left out.');
