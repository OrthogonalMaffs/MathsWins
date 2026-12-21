/* Links between tools, articles and the lesson modules that teach their maths,
 * from one declaration per tool or article:
 *
 *   a tool      `lessons` on its entry in scripts/data/tools.js
 *   an article  `related.lessons` in scripts/data/articles/<slug>.js
 *
 * A lesson is named '<course-or-topic>/<module number>' ('sports-betting/5',
 * 'tax/1') and found through scripts/lessons-index.js; an unknown name is a
 * build error, and a page may name at most three. Both directions are written
 * from these declarations and nowhere else:
 *
 *   tool page     scripts/build-lesson-links.js, between its LESSON-LINKS markers
 *   article page  scripts/build-articles.js, after its related tiles
 *   lesson page   scripts/build-lessons.js, a tile back to each page naming it
 *
 * scripts/test-lesson-links.js checks both directions. Build-time only.
 */
'use strict';
var fs = require('fs');
var path = require('path');
var index = require('./lessons-index.js');
var toolsData = require('./data/tools.js');
var taxFigures = require('./tax-figures.js');

var ROOT = index.ROOT;
var ARTICLES = path.join(__dirname, 'data', 'articles');
var MOST = 3;
var HEADING = 'Modules that teach this';
var BACK_HEADING = 'Free tools and articles for this module';

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// The one tile: the same markup as the related tiles of an article.
function tile(href, title, desc, foot) {
  return '<a class="fs-tile" href="' + esc(href) + '"><span class="fs-tile-title">' + esc(title) +
    '</span><span class="fs-tile-desc">' + esc(desc) + '</span><span class="fs-tile-foot">' + esc(foot) + '</span></a>';
}

function block(heading, tiles) {
  if (!tiles.length) return '';
  return '<h2 class="fs-band">' + heading + '</h2>\n<div class="fs-tiles">\n' + tiles.join('\n') + '\n</div>\n';
}

// '<course>/<n>' -> the lesson's entry from lessons-index.js. Throws on an unknown name.
function resolve(name, entries) {
  var m = /^([a-z0-9-]+)\/([1-9][0-9]*)$/.exec(String(name));
  if (!m) throw new Error('lesson "' + name + '" is not named as <course-or-topic>/<module number>');
  var hit = (entries || index.list()).filter(function (e) { return e.course === m[1] && e.module === Number(m[2]); });
  if (hit.length !== 1) throw new Error('lesson "' + name + '" is not a lesson in scripts/data/lessons/ or scripts/data/everyday/');
  return hit[0];
}

function articleList(dir) {
  dir = dir || ARTICLES;
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter(function (f) { return /^[a-z0-9-]+\.js$/.test(f); }).sort().map(function (f) {
    var source = path.join(dir, f);
    delete require.cache[require.resolve(source)];
    return articleDecl(require(source));
  });
}

// An article content file's declaration: its related.lessons.
function articleDecl(a) {
  return { kind: 'article', slug: a.slug, url: '/learn/' + a.slug + '/', title: a.title, desc: taxFigures.shownDescription(a, taxFigures.loadTax()), lessons: (a.related && a.related.lessons) || [] };
}

// Every page that names lessons, tools first in the hub's order, then the
// articles by slug: [{ kind, slug, url, title, desc, lessons: [entry] }].
// `opts` ({ tools, articles, entries }) replaces the data, for the test's self-checks.
function declarations(opts) {
  opts = opts || {};
  var entries = opts.entries || index.list();
  var tools = (opts.tools || toolsData.TOOLS).map(function (t) {
    return { kind: 'tool', slug: t.slug, url: '/tools/' + t.slug + '/', title: t.title, desc: t.desc, lessons: t.lessons || [] };
  });
  var articles = opts.articles || articleList();
  return tools.concat(articles).map(function (d) {
    if (!Array.isArray(d.lessons)) throw new Error(d.kind + ' "' + d.slug + '": lessons must be a list');
    if (d.lessons.length > MOST) throw new Error(d.kind + ' "' + d.slug + '": at most ' + MOST + ' lessons, not ' + d.lessons.length);
    var seen = {};
    var out = Object.assign({}, d, { names: d.lessons.slice(), lessons: d.lessons.map(function (name) {
      if (seen[name]) throw new Error(d.kind + ' "' + d.slug + '": lesson "' + name + '" is named twice');
      seen[name] = true;
      try { return resolve(name, entries); }
      catch (e) { throw new Error(d.kind + ' "' + d.slug + '": ' + e.message); }
    }) });
    return out;
  });
}

// What a lesson's tile says: its title and description from its content file,
// and its foot from its course (pricing.js) or topic (everyday.js).
var lessonsBuild = null, lessonsCtx = null;
function lessonTile(entry) {
  // Required here, not at the top: build-lessons.js requires this file.
  if (!lessonsBuild) { lessonsBuild = require('./build-lessons.js'); lessonsCtx = lessonsBuild.context(); }
  var lesson = lessonsBuild.load(entry);
  var series = lessonsBuild.seriesOf(entry, lessonsCtx);
  var foot = series.free || entry.module === 1 ? 'Free module' : series.name + ', module ' + entry.module;
  return tile(entry.url, lesson.title, taxFigures.shownDescription(lesson, lessonsCtx.tax), foot);
}

// The block on a tool or article page: one tile per lesson it names.
function forwardBlock(decl) {
  return block(HEADING, decl.lessons.map(lessonTile));
}

// The block on a lesson page: one tile per tool or article that names it.
function backBlock(entry, decls) {
  var tiles = (decls || declarations()).filter(function (d) {
    return d.lessons.some(function (e) { return e.course === entry.course && e.module === entry.module && e.series === entry.series; });
  }).map(function (d) {
    return tile(d.url, d.title, d.desc, d.kind === 'tool' ? 'Open the tool' : 'Read the article');
  });
  return block(BACK_HEADING, tiles);
}

module.exports = { resolve: resolve, articleDecl: articleDecl, declarations: declarations, forwardBlock: forwardBlock, backBlock: backBlock, tile: tile, MOST: MOST, HEADING: HEADING, BACK_HEADING: BACK_HEADING, ROOT: ROOT };
