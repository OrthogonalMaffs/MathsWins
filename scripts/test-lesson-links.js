#!/usr/bin/env node
/* The links between tools, articles and lessons (scripts/lesson-links.js):
 *
 *   - every lesson a tool or article names resolves to a built page;
 *   - every tool page carries one LESSON-LINKS marker pair, and its block is
 *     exactly the generator's output;
 *   - each declaring page links to each of its lessons, and each of those
 *     lessons links back, on the built page and in what build-lessons.js
 *     renders now, outside the part a locked visitor cannot see;
 *   - no page names more than three lessons.
 *
 * Self-tests: an unknown lesson name, a fourth lesson and a lesson page
 * missing its back-link must each fail.
 */
'use strict';
var fs = require('fs');
var path = require('path');
var assert = require('assert');
var links = require('./lesson-links.js');
var toolLinks = require('./build-lesson-links.js');
var index = require('./lessons-index.js');
var builder = require('./build-lessons.js');
var toolsData = require('./data/tools.js');

var ROOT = links.ROOT;
var failures = 0;
function check(name, fn) {
  try { fn(); console.log('ok   ' + name); }
  catch (e) { failures++; console.log('FAIL ' + name + '\n     ' + e.message); }
}
function read(rel) { return fs.readFileSync(path.join(ROOT, rel), 'utf8'); }
function pageOf(url) { return url.replace(/^\//, '') + 'index.html'; }
function href(url) { return 'href="' + url + '"'; }

// The problems with the back-links of the lessons `decls` name, reading each
// lesson's page with `html(entry)`. Empty when every lesson links back.
function backLinkProblems(decls, html) {
  var problems = [];
  var named = {};
  decls.forEach(function (d) { d.lessons.forEach(function (e) { named[e.url] = e; }); });
  Object.keys(named).forEach(function (url) {
    var entry = named[url], page = html(entry);
    var block = links.backBlock(entry, decls);
    var at = page.indexOf(block);
    if (!block || at === -1) { problems.push(url + ': no back-link block'); return; }
    if (at < page.indexOf('</main>')) problems.push(url + ': the back-link block is inside <main>, where a locked visitor may not see it');
    decls.filter(function (d) { return d.lessons.indexOf(entry) !== -1; }).forEach(function (d) {
      if (page.indexOf(href(d.url)) === -1) problems.push(url + ': no link back to ' + d.url);
    });
  });
  return problems;
}

var decls = links.declarations();
var entries = index.list();

check('every declared lesson resolves to a built page; none names more than three', function () {
  decls.forEach(function (d) {
    assert.ok(d.lessons.length <= links.MOST, d.slug + ' names ' + d.lessons.length);
    d.lessons.forEach(function (e) { assert.ok(fs.existsSync(path.join(ROOT, e.page)), d.slug + ': ' + e.page + ' is not built'); });
  });
  assert.ok(decls.some(function (d) { return d.kind === 'tool' && d.lessons.length; }), 'some tool names lessons');
  assert.ok(decls.some(function (d) { return d.kind === 'article' && d.lessons.length; }), 'some article names lessons');
});

check('every tool page carries one marker pair, and its block is the generator\'s output', function () {
  toolsData.TOOLS.forEach(function (t) {
    var rel = toolLinks.pageFile(t.slug), html = read(rel);
    assert.strictEqual(html.split(toolLinks.START).length - 1, 1, rel + ': one ' + toolLinks.START);
    assert.strictEqual(html.split(toolLinks.END).length - 1, 1, rel + ': one ' + toolLinks.END);
    var main = html.indexOf('</main>');
    assert.ok(html.indexOf(toolLinks.END) < main && html.lastIndexOf('<main', html.indexOf(toolLinks.START)) !== -1, rel + ': the markers are inside <main>');
    var d = decls.filter(function (x) { return x.kind === 'tool' && x.slug === t.slug; })[0];
    assert.strictEqual(toolLinks.apply(html, d), html, rel + ': the block is not the generator\'s output; run node scripts/build.js');
  });
});

check('each declaring page links to each of its lessons', function () {
  decls.forEach(function (d) {
    var html = read(pageOf(d.url));
    d.lessons.forEach(function (e) { assert.ok(html.indexOf(href(e.url)) !== -1, d.url + ' does not link to ' + e.url); });
    if (d.lessons.length) assert.ok(html.indexOf(links.forwardBlock(d)) !== -1, d.url + ': its block is not the shared renderer\'s');
  });
});

check('each named lesson links back, on the built page', function () {
  assert.deepStrictEqual(backLinkProblems(decls, function (e) { return read(e.page); }), []);
});

check('each named lesson links back, in what build-lessons.js renders', function () {
  var ctx = builder.context();
  assert.deepStrictEqual(backLinkProblems(decls, function (e) { return builder.render(builder.load(e), e, ctx); }), []);
});

check('a lesson no page names gets no block', function () {
  var namedUrls = {};
  decls.forEach(function (d) { d.lessons.forEach(function (e) { namedUrls[e.url] = true; }); });
  var other = entries.filter(function (e) { return !namedUrls[e.url]; })[0];
  assert.ok(other, 'some lesson is named by nothing');
  assert.strictEqual(links.backBlock(other, decls), '');
  assert.strictEqual(read(other.page).indexOf(links.BACK_HEADING), -1, other.page + ' has a back-link block');
});

// Self-tests: the checks catch what they are for.
check('self-test: an unknown lesson name is refused', function () {
  assert.throws(function () { links.declarations({ tools: [{ slug: 'x', title: 'X', desc: 'x', lessons: ['sports-betting/99'] }], articles: [] }); }, /not a lesson/);
  assert.throws(function () { links.declarations({ tools: [{ slug: 'x', title: 'X', desc: 'x', lessons: ['sports-betting'] }], articles: [] }); }, /not named as/);
});

check('self-test: a fourth lesson is refused', function () {
  assert.throws(function () { links.declarations({ tools: [{ slug: 'x', title: 'X', desc: 'x', lessons: ['poker/1', 'poker/2', 'poker/3', 'poker/4'] }], articles: [] }); }, /at most 3/);
});

check('self-test: a lesson page missing its back-link fails', function () {
  var victim = decls.filter(function (d) { return d.lessons.length; })[0].lessons[0];
  var problems = backLinkProblems(decls, function (e) {
    var html = read(e.page);
    return e === victim ? html.replace(links.backBlock(e, decls), '') : html;
  });
  assert.deepStrictEqual(problems, [victim.url + ': no back-link block']);
});

check('self-test: a tool page whose block was removed fails the generator check', function () {
  var d = decls.filter(function (x) { return x.kind === 'tool' && x.lessons.length; })[0];
  var html = read(toolLinks.pageFile(d.slug));
  var emptied = html.replace(links.forwardBlock(d), '');
  assert.notStrictEqual(toolLinks.apply(emptied, d), emptied);
});

if (failures) { console.log(failures + ' failed'); process.exit(1); }
console.log('All lesson-link checks passed.');
