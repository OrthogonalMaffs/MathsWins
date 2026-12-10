#!/usr/bin/env node
/*
 * Headings are in sentence case (decided 9 Dec 2026). The old dark pages typed
 * many headings in capitals and let CSS show them that way; the Four Signs
 * design shows text as typed, so a heading typed in capitals now shows in
 * capitals. This fails any heading (h1-h6) or module tile name (class="mn")
 * with two or more words of four letters or more in capitals, other than the
 * abbreviations listed below. Title Case is not detected (names make it
 * ambiguous); it is checked by eye when a page is written.
 *
 * Usage: node scripts/test-headings.js
 */
'use strict';
var fs = require('fs');
var path = require('path');
var assert = require('assert');
var partials = require('./build-partials.js');

var ROOT = path.resolve(__dirname, '..');
// Abbreviations of four letters or more that are written in capitals.
var ALLOWED = ['BTTS', 'LEAPS', 'HMRC', 'SDLT', 'LBTT', 'IR35', 'LISA', 'SIPP', 'PAYE', 'HICBC', 'VWAP', 'TWAP', 'MACD', 'EBITDA', 'ISAs', 'NICs', 'NFTs', 'ETFs', 'CFDs', 'RSUs', 'LDWs', 'FAQs', 'GCSE'];

function decode(s) { return s.replace(/&amp;/g, '&').replace(/&#39;|&#x27;/g, "'").replace(/&nbsp;/g, ' '); }

function problems(html) {
  var out = [];
  var re = /<(h[1-6])\b[^>]*>([\s\S]*?)<\/\1>|class="mn">([^<]*)</g, m;
  while ((m = re.exec(html))) {
    var text = decode((m[2] !== undefined ? m[2] : m[3]).replace(/<[^>]+>/g, ' ').replace(/\$\{[^}]*\}/g, ' ')).trim();
    var caps = (text.match(/\b[A-Z][A-Z0-9'’]{3,}\b/g) || []).filter(function (w) { return ALLOWED.indexOf(w) === -1; });
    if (caps.length >= 2) out.push('"' + text.slice(0, 80) + '" is typed in capitals: write it in sentence case');
  }
  return out;
}

var failures = 0, checked = 0;
partials.listPages().forEach(function (file) {
  var html = fs.readFileSync(path.join(ROOT, file), 'utf8');
  checked++;
  problems(html).forEach(function (p) { failures++; console.error('FAIL ' + file + ': ' + p); });
});

// Self-checks: capitals are caught; abbreviations, names and code are not.
assert.equal(problems('<h2>WHAT YOU NOW KNOW</h2>').length, 1, 'a heading in capitals is caught');
assert.equal(problems('<div class="mn">PAYOFF DIAGRAM BUILDER</div>').length, 1, 'a tile name in capitals is caught');
// Each of these would fail without the rule it tests: two long capitalised words.
assert.equal(problems('<h3>LEAPS and BTTS explained</h3>').length, 0, 'allowed abbreviations are not counted');
assert.equal(problems('<h3>LEAPZ and BTTX explained</h3>').length, 1, '...and the same heading with unlisted words is caught');
assert.equal(problems('<h2>${MAXIMUM + HANDS} hands</h2>').length, 0, 'code inside a heading is not counted');
assert.equal(problems('<h2>MAXIMUM + HANDS hands</h2>').length, 1, '...and the same words outside code are caught');

if (failures) { console.error(failures + ' heading(s) in capitals.'); process.exit(1); }
console.log('test-headings: ' + checked + ' pages, no heading typed in capitals');
