/* The list of lessons: one per content file scripts/data/lessons/<course>/<NN>.js.
 *
 * Nothing else lists lessons. scripts/build-lessons.js builds a page for each,
 * scripts/build-partials.js gives each the notices of its course page, and
 * scripts/build-sitemap.js finds the built pages on disk. To add a lesson, add
 * its content file and run  node scripts/build.js.
 */
'use strict';
var fs = require('fs');
var path = require('path');

var ROOT = path.join(__dirname, '..');
var DIR = path.join(__dirname, 'data', 'lessons');

// [{ course, module, source, page, url }], in course then module order.
function list(dir) {
  var out = [];
  dir = dir || DIR;
  if (!fs.existsSync(dir)) return out;
  fs.readdirSync(dir, { withFileTypes: true }).sort(function (a, b) { return a.name < b.name ? -1 : 1; }).forEach(function (d) {
    if (!d.isDirectory()) return;
    fs.readdirSync(path.join(dir, d.name)).sort().forEach(function (f) {
      var m = /^(\d\d)\.js$/.exec(f);
      if (!m) return;
      var n = Number(m[1]);
      out.push({
        course: d.name,
        module: n,
        source: path.join(dir, d.name, f),
        page: 'academy/' + d.name + '/module-' + n + '/index.html',
        url: '/academy/' + d.name + '/module-' + n + '/'
      });
    });
  });
  return out;
}

module.exports = { list: list, DIR: DIR, ROOT: ROOT };
