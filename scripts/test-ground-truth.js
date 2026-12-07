#!/usr/bin/env node
/* CLAUDE.md and .claude/rules/ hold implementation guidance, not facts.
 * Facts (catalogue, prices, counts) live in PROJECT.md and assets/pricing.js.
 * This test fails if one of those files states:
 *   - a price (a pound amount, or any price value in pricing.js);
 *   - a course module count or module range ("Module 1" alone is allowed:
 *     the free first module is a rule, not a count);
 *   - a count of Stripe Payment Links, prices or products.
 * Run from the repo root:  node scripts/test-ground-truth.js
 */
'use strict';
var fs = require('fs');
var path = require('path');
var vm = require('vm');
var assert = require('assert');

var root = path.join(__dirname, '..');

// Price values come from pricing.js, so a new price is covered without editing this file.
var sandbox = { document: { readyState: 'complete', querySelectorAll: function () { return []; }, addEventListener: function () {} } };
sandbox.window = sandbox;
vm.runInNewContext(fs.readFileSync(path.join(root, 'assets', 'pricing.js'), 'utf8'), sandbox);
var P = sandbox.MW_PRICES;
assert.ok(P && P.courses.length > 0, 'pricing.js did not load');
var amounts = {};
[P.annual, P.lifetime].forEach(function (n) { amounts[n.toFixed(2)] = true; });
P.courses.forEach(function (c) { Object.keys(c.tiers).forEach(function (t) { amounts[c.tiers[t].toFixed(2)] = true; }); });
var amountPattern = new RegExp('(^|[^0-9.])(' + Object.keys(amounts).map(function (a) { return a.replace('.', '\\.'); }).join('|') + ')(?![0-9])');

var RULES = [
  { what: 'a price', re: /£\s?\d/ },
  { what: 'a price from pricing.js', re: amountPattern },
  { what: 'a module count', re: /\b\d+\s+(modules?|tutorials?)\b/i },
  { what: 'a module count', re: /\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|sixteen|twenty)\s+modules\b/i },
  { what: 'a module range', re: /\bmodules?\s+\d+\s*(–|-|—|to|through)\s*\d+/i },
  { what: 'a module range', re: /\bM\d+\s*(–|-|—|to)\s*M?\d+\b/ },
  { what: 'a count of Stripe links, prices or products', re: /\b\d+\s+(Stripe\s+)?(payment\s+links?|tier\s+links?|prices?|price\s+IDs?|products?)\b/i }
];

function violations(text) {
  var found = [];
  text.split('\n').forEach(function (line, i) {
    RULES.forEach(function (r) {
      if (r.re.test(line)) found.push({ line: i + 1, what: r.what, text: line.trim().slice(0, 100) });
    });
  });
  return found;
}

// The patterns must catch the lines that used to be in these files...
[
  'Poker School: Basic £6.99 (M1-7), Advanced £12.99 (M1-14)',
  '| Blackjack Academy | `blackjack` | 11 | 3 (Basic/Advanced/Master) | 11 modules |',
  'lottery/index.html                # 6 modules, single tier',
  '- 10 products, 19 prices, 18 Payment Links created',
  'Stripe redirect URLs (need to set on all 18 Payment Links in Stripe dashboard)',
  'Basic unlocks Modules 1–7',
  'all 23 tier links checked',
  'annual free (spend >= 99.99)',
  'Options Maths has ten modules',
  '27 price IDs map as contracted'
].forEach(function (bad) {
  assert.ok(violations(bad).length > 0, 'pattern check: should be caught: ' + bad);
});
// ...and must leave ordinary guidance alone.
[
  'Module 1 is always free.',
  'may the user open module `n`? Module 1 is always free.',
  'sessions last thirty days; a magic link lasts one hour',
  'KaTeX is served from `/assets/katex/0.16.9/`',
  'Limited to three requests per address per hour',
  'One card per module, in order: `data-module="1"`',
  'accepted as a session until 14 Jan 2027',
  'the upgrade-credit result is kept for 24 hours',
  'See PROJECT.md §Pricing for prices, module counts and Payment Links.'
].forEach(function (ok) {
  assert.deepStrictEqual(violations(ok), [], 'pattern check: should be allowed: ' + ok);
});

var rulesDir = path.join(root, '.claude', 'rules');
var files = ['CLAUDE.md'].concat(fs.readdirSync(rulesDir).filter(function (f) { return /\.md$/.test(f); }).sort().map(function (f) { return path.join('.claude', 'rules', f); }));
assert.ok(files.length > 1, 'no rules files found');

var problems = [];
files.forEach(function (rel) {
  var text = fs.readFileSync(path.join(root, rel), 'utf8');
  assert.ok(text.trim().length > 0, rel + ' is empty');
  violations(text).forEach(function (v) { problems.push(rel + ':' + v.line + ': ' + v.what + ': ' + v.text); });
});

if (problems.length) {
  console.error('Facts belong in PROJECT.md (or assets/pricing.js), not in CLAUDE.md or .claude/rules/.\nReplace each with "See PROJECT.md §...":\n  ' + problems.join('\n  '));
  process.exit(1);
}
console.log('ground truth: ' + files.length + ' files hold no prices, module counts or Payment Link counts');
