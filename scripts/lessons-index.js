/* The list of lessons: one per content file, in two series.
 *
 *   academy   scripts/data/lessons/<course>/<NN>.js  ->  academy/<course>/module-<N>/
 *             a paid course in assets/pricing.js
 *   everyday  scripts/data/everyday/<topic>/<NN>.js  ->  everyday/<topic>/module-<N>/
 *             a free topic in scripts/data/everyday.js
 *
 * Nothing else lists lessons. scripts/build-lessons.js builds a page for each,
 * scripts/build-partials.js gives each its notices (an academy lesson those of
 * its course page, an everyday lesson those its topic lists),
 * scripts/build-everyday.js writes a topic page once all its modules exist,
 * and scripts/build-sitemap.js finds the built pages on disk. To add a lesson,
 * add its content file and run  node scripts/build.js.
 */
'use strict';
var fs = require('fs');
var path = require('path');

var ROOT = path.join(__dirname, '..');
var DIR = path.join(__dirname, 'data', 'lessons');
var EVERYDAY_DIR = path.join(__dirname, 'data', 'everyday');

// The series: where its content files live and where its pages go.
var SERIES = [
  { series: 'academy', key: 'academy', dir: DIR, folder: 'academy' },
  { series: 'everyday', key: 'everyday', dir: EVERYDAY_DIR, folder: 'everyday' }
];

// [{ series, course, module, source, page, url }], academy then everyday, each
// in course then module order. `dirs` ({ academy, everyday }) replaces the
// content folders, for tests that build from a temporary folder.
function list(dirs) {
  var out = [];
  dirs = dirs || {};
  SERIES.forEach(function (s) {
    var dir = Object.prototype.hasOwnProperty.call(dirs, s.key) ? dirs[s.key] : s.dir;
    if (!dir || !fs.existsSync(dir)) return;
    fs.readdirSync(dir, { withFileTypes: true }).sort(function (a, b) { return a.name < b.name ? -1 : 1; }).forEach(function (d) {
      if (!d.isDirectory()) return;
      fs.readdirSync(path.join(dir, d.name)).sort().forEach(function (f) {
        var m = /^(\d\d)\.js$/.exec(f);
        if (!m) return;
        var n = Number(m[1]);
        out.push({
          series: s.series,
          course: d.name,
          module: n,
          source: path.join(dir, d.name, f),
          page: s.folder + '/' + d.name + '/module-' + n + '/index.html',
          url: '/' + s.folder + '/' + d.name + '/module-' + n + '/'
        });
      });
    });
  });
  return out;
}

module.exports = { list: list, DIR: DIR, EVERYDAY_DIR: EVERYDAY_DIR, ROOT: ROOT };
