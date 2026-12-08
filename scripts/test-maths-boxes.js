#!/usr/bin/env node
/* Maths boxes (.mb) keep their line breaks from one shared rule:
 *   /assets/maths-box.css   .mb{white-space:pre-wrap}
 * and are written one way: plain newlines, no indentation of the whole box.
 * This test fails if
 *   - a page that renders an .mb box (in its own HTML, or in a script file it
 *     loads) lacks the maths-box.css link directly after the fonts block;
 *   - any rule whose selector includes .mb sets white-space, in a page's
 *     <style> block or in any stylesheet under /assets/ other than
 *     maths-box.css (a linked stylesheet would override the shared rule just
 *     as an inline one would);
 *   - any .mb element has a <br> at the end of a source line (the newline
 *     already breaks the line, so the <br> would double it);
 *   - every non-empty line of an .mb element starts with the same whitespace
 *     (source indentation, which would show as a shifted box).
 * Run from the repo root:  node scripts/test-maths-boxes.js
 */
'use strict';
var fs = require('fs');
var path = require('path');
var assert = require('assert');

var root = path.join(__dirname, '..');
var LINK = '<link rel="stylesheet" href="/assets/maths-box.css">';
var SKIP_DIRS = { '.git': 1, 'node_modules': 1, 'scripts': 1, 'cloudflare-worker': 1 };

function walk(dir, out) {
  fs.readdirSync(dir, { withFileTypes: true }).forEach(function (d) {
    if (d.isDirectory()) { if (!SKIP_DIRS[d.name]) walk(path.join(dir, d.name), out); }
    else if (/\.html$/.test(d.name)) out.push(path.join(dir, d.name));
  });
  return out;
}

// Every element whose class attribute is exactly "mb": [{ line, content }].
function boxes(src) {
  var out = [], open = /<(\w+)\b([^<>]*)>/g, m;
  while ((m = open.exec(src))) {
    if (!/(^|\s)class="mb"(\s|$)/.test(m[2])) continue;
    var tag = m[1], start = open.lastIndex, depth = 1, t;
    var inner = new RegExp('<' + tag + '\\b|</' + tag + '>', 'g');
    inner.lastIndex = start;
    var end = -1;
    while ((t = inner.exec(src))) {
      depth += t[0].charAt(1) === '/' ? -1 : 1;
      if (depth === 0) { end = t.index; break; }
    }
    assert.ok(end !== -1, 'unclosed .mb element');
    out.push({ line: src.slice(0, m.index).split('\n').length, content: src.slice(start, end) });
  }
  return out;
}

function boxProblems(content) {
  var found = [];
  if (/<br\s*\/?>[ \t]*\n/.test(content)) found.push('a <br> at the end of a source line');
  var lines = content.split('\n').filter(function (l) { return l.trim() !== ''; });
  if (lines.length && lines.every(function (l) { return /^[ \t]/.test(l); })) found.push('every line is indented');
  return found;
}

// Selectors in a block of CSS that include .mb (the class itself, not .mbin
// or .mb-x) and set white-space. Rules inside @media are found too.
function cssProblems(css) {
  var found = [], rule = /([^{}]*)\{([^{}]*)\}/g, r;
  css = css.replace(/\/\*[\s\S]*?\*\//g, '');
  while ((r = rule.exec(css))) {
    if (/\.mb(?![\w-])/.test(r[1]) && /white-space\s*:/.test(r[2])) found.push('rule "' + r[1].trim().replace(/\s+/g, ' ') + '" sets white-space');
  }
  return found;
}

function styleProblems(html) {
  var found = [];
  (html.match(/<style[^>]*>[\s\S]*?<\/style>/g) || []).forEach(function (block) {
    cssProblems(block.replace(/^<style[^>]*>|<\/style>$/g, '')).forEach(function (p) { found.push('inline ' + p); });
  });
  return found;
}

// Every stylesheet under /assets/ except the shared rule's own file.
function assetStylesheets(dir, out) {
  fs.readdirSync(dir, { withFileTypes: true }).forEach(function (d) {
    var f = path.join(dir, d.name);
    if (d.isDirectory()) assetStylesheets(f, out);
    else if (/\.css$/.test(d.name) && path.relative(root, f) !== path.join('assets', 'maths-box.css')) out.push(f);
  });
  return out;
}

// Script files a page loads from this site.
function loadedScripts(html, pageFile) {
  var out = [], re = /<script\b[^>]*\bsrc="([^"]+)"/g, m;
  while ((m = re.exec(html))) {
    var src = m[1].split(/[?#]/)[0];
    if (/^(https?:)?\/\//.test(src)) continue;
    var file = src.charAt(0) === '/' ? path.join(root, src) : path.join(path.dirname(pageFile), src);
    if (fs.existsSync(file)) out.push(file);
  }
  return out;
}

// The checks must catch what they are for, and leave good boxes alone.
assert.deepStrictEqual(boxProblems('First line<br>\nSecond line'), ['a <br> at the end of a source line']);
assert.deepStrictEqual(boxProblems('First line<br/>  \nSecond line'), ['a <br> at the end of a source line']);
assert.deepStrictEqual(boxProblems('\n      First line\n      Second line\n    '), ['every line is indented']);
assert.deepStrictEqual(boxProblems('Heading:\n  detail one\n  detail two'), []);
assert.deepStrictEqual(boxProblems('one<br>two on the same source line'), []);
assert.deepStrictEqual(boxProblems('Line\n\nAfter a blank line'), []);
assert.strictEqual(styleProblems('<style>.tut .mb{padding:1rem;white-space:pre-wrap}</style>').length, 1);
assert.strictEqual(styleProblems('<style>.mb {\n  white-space: pre-wrap;\n}</style>').length, 1);
assert.strictEqual(styleProblems('<style>.mb{padding:1rem}.other{white-space:nowrap}</style>').length, 0);
assert.deepStrictEqual(cssProblems('/* note */\n.lesson .mb{font-size:1rem;white-space:pre}'), ['rule ".lesson .mb" sets white-space']);
assert.strictEqual(cssProblems('@media (max-width:400px){.mb{white-space:nowrap}}').length, 1);
assert.strictEqual(cssProblems('.mb .hl{white-space:nowrap}').length, 1);
assert.strictEqual(cssProblems('.mbin{white-space:nowrap}.mb-x{white-space:pre}.mb{padding:0}').length, 0);
assert.strictEqual(boxes('<div class="mb" style="x">a<div>b</div>c</div><div class="mbx">no</div><p class="mb">p</p>').length, 2);

assert.strictEqual(fs.readFileSync(path.join(root, 'assets', 'maths-box.css'), 'utf8').trim(), '.mb{white-space:pre-wrap}', 'assets/maths-box.css holds the one rule');

var problems = [], pagesWithBoxes = 0, boxCount = 0;
var sheets = assetStylesheets(path.join(root, 'assets'), []).sort();
assert.ok(sheets.length > 0, 'no stylesheets found under assets/: the scan is broken');
sheets.forEach(function (f) {
  cssProblems(fs.readFileSync(f, 'utf8')).forEach(function (p) { problems.push(path.relative(root, f) + ': ' + p); });
});
walk(root, []).sort().forEach(function (pageFile) {
  var rel = path.relative(root, pageFile);
  var html = fs.readFileSync(pageFile, 'utf8');
  var sources = [{ rel: rel, text: html }].concat(loadedScripts(html, pageFile).map(function (f) {
    return { rel: path.relative(root, f), text: fs.readFileSync(f, 'utf8') };
  }));
  var renders = false;
  sources.forEach(function (s) {
    boxes(s.text).forEach(function (b) {
      renders = true; boxCount++;
      boxProblems(b.content).forEach(function (p) { problems.push(s.rel + ':' + b.line + ': ' + p); });
    });
  });
  styleProblems(html).forEach(function (p) { problems.push(rel + ': ' + p); });
  if (renders) {
    pagesWithBoxes++;
    if (html.indexOf('<!-- /gen:fonts -->\n' + LINK) === -1) problems.push(rel + ': renders a maths box but has no maths-box.css link directly after <!-- /gen:fonts -->');
  }
});

assert.ok(pagesWithBoxes > 0 && boxCount > 0, 'no maths boxes found: the scan is broken');
if (problems.length) {
  console.error('Maths boxes: one shared rule (/assets/maths-box.css), plain newlines, no box-wide indentation.\n  ' + problems.join('\n  '));
  process.exit(1);
}
console.log('maths boxes: ' + boxCount + ' boxes on ' + pagesWithBoxes + ' pages use the shared rule and the one convention; ' + sheets.length + ' stylesheets under assets/ leave white-space on .mb alone');
