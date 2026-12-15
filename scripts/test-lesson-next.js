#!/usr/bin/env node
/* The link at the end of every lesson page (nextLink() in scripts/build-lessons.js):
 *
 *   - module N, short of the last, links to module N+1 of the same course or
 *     topic, with that module's title;
 *   - the last module links back to its course or topic page;
 *   - the link is one <p class="next-link">, inside .paid, after the module's
 *     closing <p class="next">.
 *
 * Every built lesson page, in both series, is read from disk.
 *
 * Self-tests: a page missing the link, a link to the wrong module and a last
 * module without its link back must each fail.
 */
'use strict';
var fs = require('fs');
var path = require('path');
var assert = require('assert');
var index = require('./lessons-index.js');
var builder = require('./build-lessons.js');

var ROOT = index.ROOT;
var failures = 0;
function check(name, fn) {
  try { fn(); console.log('ok   ' + name); }
  catch (e) { failures++; console.log('FAIL ' + name + '\n     ' + e.message); }
}

// Where the page's end link must point, and the words it must carry.
function expected(entry, series, lessons) {
  if (entry.module === series.modules) return { href: series.home, text: 'Back to ' + builder.esc(series.name) };
  var next = lessons.filter(function (e) { return e.series === entry.series && e.course === entry.course && e.module === entry.module + 1; })[0];
  if (!next) return { href: null, text: null };
  return { href: next.url, text: 'Module ' + next.module + ': ' + builder.esc(builder.load(next).title) };
}

// The problems with one page's end link. Empty when it is right.
function nextProblems(html, want) {
  var problems = [];
  if (!want.href) return ['the next module has no content file'];
  var re = /<p class="next-link"><a class="fs-btn" href="([^"]*)">([^<]*)<\/a><\/p>/g, found = [], m;
  while ((m = re.exec(html))) found.push({ at: m.index, end: m.index + m[0].length, href: m[1], text: m[2] });
  if (found.length !== 1) return ['expected one end link, found ' + found.length];
  var link = found[0];
  if (link.href !== want.href) problems.push('links to ' + link.href + ', not ' + want.href);
  if (link.text !== want.text) problems.push('says "' + link.text + '", not "' + want.text + '"');
  // The last .paid block ends the page's <main>: the link sits after its closing
  // paragraph and is the last thing in it.
  var next = html.lastIndexOf('<p class="next">'), paid = html.lastIndexOf('<div class="paid">'), end = link.end;
  if (!(paid !== -1 && paid < next && next < link.at && html.slice(end, html.indexOf('</main>')) === '\n</div>\n')) problems.push('is not inside .paid after the closing <p class="next">');
  return problems;
}

var ctx = builder.context();
var lessons = index.list();

check('every lesson page links to the next module, or the last back to its course or topic', function () {
  var problems = [];
  lessons.forEach(function (entry) {
    var html = fs.readFileSync(path.join(ROOT, entry.page), 'utf8');
    nextProblems(html, expected(entry, builder.seriesOf(entry, ctx), lessons)).forEach(function (p) { problems.push(entry.page + ': ' + p); });
  });
  assert.deepStrictEqual(problems, []);
  console.log('     ' + lessons.length + ' lesson pages');
});

check('both series are covered', function () {
  var series = {};
  lessons.forEach(function (e) { series[e.series] = true; });
  assert.deepStrictEqual(Object.keys(series).sort(), ['academy', 'everyday']);
});

// --- Self-tests ---------------------------------------------------------------
var first = lessons.filter(function (e) { return e.module === 1; })[0];
var firstHtml = fs.readFileSync(path.join(ROOT, first.page), 'utf8');
var firstWant = expected(first, builder.seriesOf(first, ctx), lessons);
var last = lessons.filter(function (e) { return e.module === builder.seriesOf(e, ctx).modules; })[0];
var lastHtml = fs.readFileSync(path.join(ROOT, last.page), 'utf8');
var lastWant = expected(last, builder.seriesOf(last, ctx), lessons);
var dropLink = function (html) { return html.replace(/<p class="next-link">[^\n]*\n/, ''); };

check('self-test: the real pages pass', function () {
  assert.deepStrictEqual(nextProblems(firstHtml, firstWant), []);
  assert.deepStrictEqual(nextProblems(lastHtml, lastWant), []);
});
check('self-test: a page missing the link fails', function () {
  assert.ok(nextProblems(dropLink(firstHtml), firstWant).length >= 1);
});
check('self-test: a link to the wrong module fails', function () {
  var wrong = firstHtml.replace('href="' + firstWant.href + '"', 'href="' + firstWant.href.replace(/module-\d+\/$/, 'module-' + (first.module + 2) + '/') + '"');
  assert.notStrictEqual(wrong, firstHtml);
  assert.ok(nextProblems(wrong, firstWant).length >= 1);
});
check('self-test: a last module without its link back fails, though the kicker still links there', function () {
  var html = dropLink(lastHtml);
  assert.ok(html.indexOf('href="' + lastWant.href + '"') !== -1);
  assert.ok(nextProblems(html, lastWant).length >= 1);
});
check('self-test: a link outside .paid fails', function () {
  var link = /<p class="next-link">[^\n]*\n/.exec(firstHtml)[0];
  var moved = dropLink(firstHtml).replace('</main>', '</main>\n' + link);
  assert.ok(nextProblems(moved, firstWant).length >= 1);
});
check('self-test: the builder refuses a module whose next content file is missing', function () {
  var series = builder.seriesOf(first, ctx);
  var without = lessons.filter(function (e) { return !(e.series === first.series && e.course === first.course && e.module === first.module + 1); });
  assert.throws(function () { builder.nextLink(first, series, without); }, /has no content file/);
});

if (failures) { console.log('\n' + failures + ' check(s) failed'); process.exit(1); }
console.log('\nAll lesson end-link checks passed.');
