#!/usr/bin/env node
/*
 * Course pages switch between "screens" (landing, lesson, results): elements
 * with class "screen", of which only the active one is displayed. A screen
 * nested inside another screen disappears when its parent is hidden, so the
 * screens must be siblings. This test fails if, on any academy/<course>/index.html:
 *   - an element with class "screen" sits inside another such element;
 *   - the page's <div> opening and closing tags do not balance;
 *   - a module card opens in the page (a <div class="mc">) but the page has no
 *     screen, or a screen is not a <div>.
 * It reads the HTML outside <script>, <style> and comments. No dependencies.
 *
 * Run from the repo root: node scripts/test-course-screens.js
 * To check one file instead (used to prove the test): node scripts/test-course-screens.js <file>
 */
'use strict';
var fs = require('fs');
var path = require('path');

var ROOT = path.join(__dirname, '..');

// Replace a block with blank space, keeping its newlines so line numbers hold.
function blank(html, re) {
  return html.replace(re, function (m) { return m.replace(/[^\n]/g, ' '); });
}

function lineOf(html, index) {
  return html.slice(0, index).split('\n').length;
}

function isScreen(tag) {
  var m = /\bclass\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(tag);
  if (!m) return false;
  return (m[1] || m[2] || '').split(/\s+/).indexOf('screen') !== -1;
}

function label(tag) {
  var m = /\bid\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(tag);
  return m ? '#' + (m[1] || m[2]) : tag.slice(0, 60);
}

// Returns a list of problems, each { line, message }.
function check(source) {
  var html = source;
  html = blank(html, /<!--[\s\S]*?-->/g);
  html = blank(html, /<script\b[\s\S]*?<\/script\s*>/gi);
  html = blank(html, /<style\b[\s\S]*?<\/style\s*>/gi);

  var problems = [];
  var stack = [];      // open <div>s: { line, screen, name }
  var screens = 0;
  var re = /<\/div\s*>|<([a-zA-Z][a-zA-Z0-9]*)\b(?:"[^"]*"|'[^']*'|[^'">])*>/g;
  var m;
  while ((m = re.exec(html)) !== null) {
    var line = lineOf(html, m.index);
    if (!m[1]) {                                   // </div>
      if (stack.length === 0) problems.push({ line: line, message: '</div> with no <div> open' });
      else stack.pop();
      continue;
    }
    var name = m[1].toLowerCase();
    var screen = isScreen(m[0]);
    if (screen) {
      screens++;
      if (name !== 'div') {
        problems.push({ line: line, message: 'screen ' + label(m[0]) + ' is a <' + name + '>, not a <div>' });
      }
      for (var i = stack.length - 1; i >= 0; i--) {
        if (stack[i].screen) {
          problems.push({
            line: line,
            message: 'screen ' + label(m[0]) + ' is inside screen ' + stack[i].name +
              ' (opened on line ' + stack[i].line + ', not closed before this line)'
          });
          break;
        }
      }
    }
    if (name === 'div') stack.push({ line: line, screen: screen, name: label(m[0]) });
  }
  if (stack.length > 0) {
    var last = stack[stack.length - 1];
    problems.push({
      line: last.line,
      message: stack.length + ' <div> never closed; the innermost opens here (' + last.name + ')'
    });
  }
  // A course whose modules are all lesson pages opens nothing in the page, so it
  // has no screens. A page with a module card that opens in the page must have one.
  if (screens === 0 && /<div class="mc\b/.test(html)) problems.push({ line: 1, message: 'no element with class "screen" found' });
  return problems;
}

function coursePages() {
  var dir = path.join(ROOT, 'academy');
  return fs.readdirSync(dir, { withFileTypes: true })
    .filter(function (d) { return d.isDirectory() && fs.existsSync(path.join(dir, d.name, 'index.html')); })
    .map(function (d) { return path.join('academy', d.name, 'index.html'); })
    .sort();
}

// Self-check: the checker must catch the faults it exists for, and pass a sound page.
(function selfCheck() {
  var good = '<div class="outer"><div id="landing" class="screen active"><div>x</div></div>' +
    '<div id="lesson" class="screen"></div></div><script>var s = "<div>";</script>';
  var nested = '<div id="landing" class="screen active"><div>x</div>\n<div id="lesson" class="screen"></div></div></div>';
  var unbalanced = '<div id="landing" class="screen"></div><div id="lesson" class="screen"><div></div>';
  var extraClose = '<div id="landing" class="screen"></div></div>';
  if (check(good).length !== 0) throw new Error('self-check: a sound page was reported: ' + JSON.stringify(check(good)));
  if (!check(nested).some(function (p) { return /is inside screen #landing/.test(p.message) && p.line === 2; })) {
    throw new Error('self-check: a nested screen was not reported');
  }
  if (!check(unbalanced).some(function (p) { return /never closed/.test(p.message); })) {
    throw new Error('self-check: an unclosed <div> was not reported');
  }
  if (!check(extraClose).some(function (p) { return /no <div> open/.test(p.message); })) {
    throw new Error('self-check: a stray </div> was not reported');
  }
  if (check('<a class="mc" data-module="1" href="/academy/x/module-1/"></a>').length) {
    throw new Error('self-check: a course page whose cards are all links was reported');
  }
  if (!check('<div class="mc" data-module="1"></div>').some(function (p) { return /no element with class "screen"/.test(p.message); })) {
    throw new Error('self-check: a page with no screen was not reported');
  }
})();

var files = process.argv[2] ? [process.argv[2]] : coursePages();
if (files.length === 0) {
  console.error('FAIL: no course pages found under academy/');
  process.exit(1);
}

var failed = 0;
files.forEach(function (file) {
  var full = path.isAbsolute(file) ? file : path.join(process.argv[2] ? process.cwd() : ROOT, file);
  var problems = check(fs.readFileSync(full, 'utf8'));
  if (problems.length === 0) return;
  failed++;
  problems.forEach(function (p) { console.error('FAIL ' + file + ':' + p.line + ': ' + p.message); });
});

if (failed > 0) {
  console.error(failed + ' of ' + files.length + ' course pages failed.');
  process.exit(1);
}
console.log('Course screens: ' + files.length + ' course pages checked; screens are siblings and <div> tags balance.');
