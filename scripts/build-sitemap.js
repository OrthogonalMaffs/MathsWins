#!/usr/bin/env node
/* Generates sitemap.xml from the site's pages.
 *
 * Every index.html is listed unless its <meta name="robots"> contains
 * noindex. Never edit sitemap.xml by hand: add or remove the page and run
 *
 *   node scripts/build-sitemap.js           rewrite sitemap.xml
 *   node scripts/build-sitemap.js --check   exit 1 if sitemap.xml is out of date
 *
 * Only <loc> is written. Google ignores priority and changefreq, and a wrong
 * lastmod does more harm than none.
 *
 * scripts/build.js runs this with the other generators; its --check form
 * runs in .github/workflows/generated-html.yml on every PR.
 */
'use strict';
var fs = require('fs');
var path = require('path');

var ROOT = path.join(__dirname, '..');
var SITE = 'https://mathswins.co.uk/';

// Folders holding an index.html, as 'tools/vat-threshold/' ('' for the root).
function findPages(root) {
  var out = [];
  (function walk(rel) {
    fs.readdirSync(path.join(root, rel), { withFileTypes: true }).forEach(function (e) {
      if (e.isDirectory()) {
        if (e.name[0] !== '.' && e.name !== 'node_modules') walk(rel + e.name + '/');
      } else if (e.name === 'index.html') out.push(rel);
    });
  })('');
  return out;
}

function isNoindex(html) {
  return (html.replace(/<!--[\s\S]*?-->/g, '').match(/<meta\b[^>]*>/gi) || []).some(function (tag) {
    return /\sname\s*=\s*["']?robots["'\s>]/i.test(tag) && /\bnoindex\b/i.test(tag);
  });
}

function render(root) {
  // A plain sort puts the root first, because its URL is a prefix of the rest.
  var urls = findPages(root).filter(function (p) {
    return !isNoindex(fs.readFileSync(path.join(root, p, 'index.html'), 'utf8'));
  }).map(function (p) { return SITE + p; }).sort();
  return '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map(function (u) { return '  <url><loc>' + u + '</loc></url>\n'; }).join('') +
    '</urlset>\n';
}

function main(argv) {
  var check = argv.indexOf('--check') !== -1;
  var file = path.join(ROOT, 'sitemap.xml');
  var before = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  var after = render(ROOT);
  if (after === before) {
    console.log(check ? 'sitemap.xml matches the pages.' : 'Already up to date.');
    return 0;
  }
  if (check) {
    console.error('sitemap.xml is out of date.');
    console.error('Run: node scripts/build-sitemap.js   and commit the result.');
    return 1;
  }
  fs.writeFileSync(file, after);
  console.log('Updated: sitemap.xml');
  return 0;
}

module.exports = { render: render, isNoindex: isNoindex };

if (require.main === module) process.exit(main(process.argv.slice(2)));
