#!/usr/bin/env node
/* Refuses marketing phrases in the course copy in assets/pricing.js: the name,
 * desc, tile and meta of every course, which feed the cards, tiles, JSON-LD and
 * description tags of every course page.
 * Run: node scripts/test-course-copy.js
 */
'use strict';
var assert = require('assert');
var cards = require('./build-course-cards.js');

// The standing rules forbid marketing language; each of these has had to be removed by hand before.
var BANNED = ['!', 'secret', 'guarantee', "they don't want", 'truth', 'kills', 'exposing', 'evaporate', 'demolish', 'brutal', 'taught by', 'scenarios', 'of traders lose', "Here's what"];
var FIELDS = ['name', 'desc', 'tile', 'meta'];

// One line per banned phrase found: course, field and phrase. Case-insensitive.
function problems(courses) {
  var out = [];
  courses.forEach(function (c) {
    FIELDS.forEach(function (f) {
      var text = String(c[f] == null ? '' : c[f]).toLowerCase();
      BANNED.forEach(function (phrase) {
        if (text.indexOf(phrase.toLowerCase()) !== -1) out.push(c.slug + ' ' + f + ': "' + phrase + '"');
      });
    });
  });
  return out;
}

// Self-checks.
assert.deepStrictEqual(problems([{ slug: 'stand-in', name: 'X', desc: 'The ugly truth!', tile: 'A tile.', meta: 'A meta.' }]),
  ['stand-in desc: "!"', 'stand-in desc: "truth"'], 'a stand-in course with "The ugly truth!" fails twice');
assert.deepStrictEqual(problems([{ slug: 'stand-in', name: 'X', desc: 'd', tile: 't', meta: "HERE'S WHAT they don't want you to see" }]),
  ['stand-in meta: "they don\'t want"', 'stand-in meta: "Here\'s what"'], 'matching ignores case');

// The real copy.
var P = cards.loadPrices();
var found = problems(P.courses);
if (found.length) {
  found.forEach(function (f) { console.error('FAIL ' + f); });
  console.error(found.length + ' marketing phrase(s) in assets/pricing.js.');
  process.exit(1);
}
console.log('course copy: ' + P.courses.length + ' courses, ' + FIELDS.length + ' fields each, free of ' + BANNED.length + ' marketing phrases');
