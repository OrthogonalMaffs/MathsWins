#!/usr/bin/env node
/*
 * Headings and labels are in sentence case (decided 9 Dec 2026). The old dark
 * pages typed many in capitals or Title Case and let CSS hide it; the Four
 * Signs design shows text as typed.
 *
 * Checked, on every page and in the HTML its scripts write: h1-h6, and any
 * element whose class names it as a title, heading, label or name (for
 * example class="stat-label", "panel-title", "mn"), <option> text, and the
 * title:, name:, label: and heading: strings in scripts. Code inside the text
 * (${...}, ' + x + ') is ignored. A text fails if it has:
 *   - a word of four letters or more in capitals, other than an abbreviation
 *     in ABBREVIATIONS; or
 *   - a capitalised word of four letters or more after the first word, other
 *     than one in NAMES, or one that starts a sentence or follows a label
 *     ("Module 4: The Rule of 72", "Tool: Bluff calculator").
 * To allow a new name or abbreviation, add it to the list below.
 *
 * Usage: node scripts/test-headings.js
 */
'use strict';
var fs = require('fs');
var path = require('path');
var assert = require('assert');
var partials = require('./build-partials.js');

var ROOT = path.resolve(__dirname, '..');

var ABBREVIATIONS = ['BTTS', 'LEAPS', 'HMRC', 'SDLT', 'LBTT', 'IR35', 'LISA', 'SIPP', 'PAYE', 'HICBC', 'VWAP', 'TWAP',
  'MACD', 'EBITDA', 'ISAs', 'NICs', 'NFTs', 'ETFs', 'CFDs', 'RSUs', 'LDWs', 'FAQs', 'GCSE'];

// Names keep their capitals wherever they appear. Longest first is not needed:
// each is removed from the text before the words are counted.
var NAMES = ['High Income Child Benefit Charge', 'Child Benefit', 'Tax-Free Childcare', 'Personal Allowance', 'State Pension',
  'National Insurance', 'Self Assessment', 'Stamp Duty', 'Universal Credit', 'MathsWins Premium', 'Premium',
  'Kelly', 'Half-Kelly', 'Black-Scholes', 'Poisson', 'Dixon-Coles', 'Hi-Lo', 'Martingale', 'Fibonacci', "D'Alembert",
  'Labouchère', 'Paroli', 'Monte Carlo', 'Monty Hall', 'Bayes', 'Asian', 'European', 'American', 'French', 'Greeks', 'Greek',
  'Banker', 'Player', 'Tie', 'Pass Line', "Don't Pass", 'Must Be Won', 'Lucky Dip', 'EuroMillions', 'Lotto', 'Thunderball',
  'Powerball', 'Bitcoin', 'Ethereum', 'Uniswap', 'England', 'Wales', 'Scotland', 'Northern Ireland', 'January', 'March',
  'April', 'Rule of 72', 'Rule of 2 and 4', 'Three Card Brag', 'Independent Chip Model', 'Plan 1', 'Plan 2', 'Plan 4', 'Plan 5',
  'Countdown Numbers', 'Sudoku Duel', 'Towers of Hanoi', 'Cryptarithmetic Club', 'Memory Matrix', "Don't Press It",
  'RPS vs Machine', 'Hall of Resistance', 'Poker School', 'Blackjack Academy', 'Sports Betting Maths', 'Trading Maths',
  'Options Maths', 'Crypto Trading Maths', 'Lottery Maths', 'Everyday Maths', 'Roulette Reality Check', 'Craps Decoded',
  'Baccarat Breakdown', 'Slots: The Ugly Truth', 'Maths Always Wins', 'MathsWins', 'Academy', 'Alice', 'Bob', 'Google', 'Stripe', 'GamCare'];

// Whole texts allowed as they are, each with its reason.
var EXACT = {
  'A · Source': 'the three pegs of Towers of Hanoi are named',
  'B · Spare': 'the three pegs of Towers of Hanoi are named',
  'C · Target': 'the three pegs of Towers of Hanoi are named'
};

var TAG = /<(h[1-6])\b[^>]*>([\s\S]*?)<\/\1>|<option\b[^>]*>([^<]{3,})<\/option>|\b(?:title|name|label|heading)\s*:\s*'((?:[^'\\]|\\.){3,})'|<(?:div|span|p|td|th|button|a|strong|summary)\s+class="[^"]*\b[\w-]*(?:title|head|heading|hdr|label|name|lbl|ttl)[\w-]*\b[^"]*"[^>]*>([^<]{3,})</g;
var LABEL = /(?:^|[.?!·]\s+|(?:Module|Rule|Case study|Mistake|Step|Phase|Bet|Tool|Worked example)(?: \d+)?:\s+)$/;
// A label word itself, where it names a numbered part ("— Module 4: ...").
var NUMBERED = /^(?:Module|Rule|Step|Phase|Mistake|Bet) \d/;

function decode(s) {
  return s.replace(/&amp;/g, '&').replace(/&#39;|&#x27;|&rsquo;/g, "'").replace(/&mdash;/g, '—').replace(/&pound;/g, '£').replace(/&middot;/g, '·').replace(/&nbsp;/g, ' ');
}

function problem(text) {
  var t = decode(text.replace(/\$\{[^}]*\}|'\s*\+[^']*?\+\s*'|"\s*\+[^"]*?\+\s*"/g, ' ')).replace(/\s+/g, ' ').trim();
  if (!/[A-Za-z]/.test(t) || EXACT[t]) return null;
  var caps = (t.match(/\b[A-Z][A-Z0-9'’]{3,}\b/g) || []).filter(function (w) { return ABBREVIATIONS.indexOf(w) === -1; });
  if (caps.length) return 'has capitals (' + caps.join(' ') + ')';
  var s = t;
  NAMES.forEach(function (n) { s = s.split(n).join(' · '); });
  var re = /[A-Za-z][A-Za-z'’-]*/g, m, first = true, bad = [];
  while ((m = re.exec(s))) {
    var w = m[0];
    if (first) { first = false; continue; }
    if (w.length < 4 || !/^[A-Z][a-z]/.test(w)) continue;
    if (LABEL.test(s.slice(0, m.index)) || NUMBERED.test(s.slice(m.index))) continue;
    bad.push(w);
  }
  return bad.length ? 'is in Title Case (' + bad.join(' ') + ')' : null;
}

function problems(html) {
  var out = [], m;
  TAG.lastIndex = 0;
  while ((m = TAG.exec(html))) {
    var raw = m[2] !== undefined ? m[2] : m[3] !== undefined ? m[3] : m[4] !== undefined ? m[4].replace(/\\'/g, "'") : m[5];
    var text = raw.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (!text || text.length > 120 || /^'\s*\+|\+\s*'$/.test(text)) continue; // a string built by code
    var p = problem(text);
    if (p) out.push('"' + text.slice(0, 90) + '" ' + p + ': write it in sentence case');
  }
  return out;
}

// Runs of three or more words in capitals anywhere a visitor can see them
// (page text and strings in scripts; comments and JSON-LD are skipped).
// Allowed where listed, each with its reason.
var SHOUTING_ALLOWED = {
  'games/dont-press-it/index.html': 'the button shouts: it is the game',
  'games/rps-vs-machine/index.html': 'the round result is shouted: it is the game',
  'everyday/mortgages/index.html': 'the statutory warning "YOUR HOME MAY BE REPOSSESSED..." is printed in capitals by convention'
};
var EMPHASIS_ALLOWED = [
  // Emphasis inside running text, left for a content decision (bold, or plain).
  "YOU DON'T DECIDE", 'DO NOT PLAY AT THIS TABLE', 'THIS IS WHY MOST OPTION BUYERS LOSE MONEY',
  'LONG GAMMA, SHORT THETA', 'SHORT GAMMA, LONG THETA', 'EVEN CALLS GAINED VALUE',
  // Lists of poker hands
  'AA KK QQ JJ', 'AK AJ KQ'
];
var SHORT_CAPS = ['UK', 'VAT', 'NI', 'ISA', 'HMRC', 'IR35', 'PAYE', 'CGT', 'EV', 'RTP', 'LP', 'AMM', 'TV', 'BTC', 'ETH', 'GTO', 'ICM',
  'SNR', 'SR', 'AH', 'HT', 'FT', 'BTTS', 'CPI', 'LTV', 'SDLT', 'APR', 'AER', 'UFPLS', 'SIPP', 'LISA', 'NFT', 'IL', 'IV', 'VIX', 'ETF', 'SD', 'FAQ', 'US', 'EU', 'STPCD'];
function shouting(html) {
  var text = html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>|\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/g, '').replace(/(^|[^:"'\\])\/\/[^\n]*/g, '$1');
  var out = [], re = /\b[A-Z][A-Z'’]+(?:[ \t]+(?:[—–-][ \t]+)?[A-Z][A-Z'’£0-9,]*){2,}\b/g, m;
  while ((m = re.exec(text))) {
    var words = m[0].match(/[A-Z][A-Z'’]+/g) || [];
    if (words.filter(function (w) { return SHORT_CAPS.indexOf(w) === -1; }).length < 2) continue;
    if (EMPHASIS_ALLOWED.some(function (e) { return m[0].indexOf(e) !== -1 || e.indexOf(m[0]) !== -1; })) continue;
    out.push('"' + m[0].slice(0, 80) + '" is in capitals: write it in sentence case');
  }
  return out;
}

var failures = 0, checked = 0;
partials.listPages().forEach(function (file) {
  var html = fs.readFileSync(path.join(ROOT, file), 'utf8');
  checked++;
  problems(html).forEach(function (p) { failures++; console.error('FAIL ' + file + ': ' + p); });
  if (!SHOUTING_ALLOWED[file]) shouting(html).forEach(function (p) { failures++; console.error('FAIL ' + file + ': ' + p); });
});

// Self-checks. Each pair: the first passes only because of the rule it names;
// the second is the same text with that rule's protection removed, and fails.
function one(h) { return problems(h).length; }
assert.equal(one('<h2>WHAT YOU NOW KNOW</h2>'), 1, 'a heading in capitals is caught');
assert.equal(one('<div class="stat-label">TAXABLE</div>'), 1, 'a single capitalised word in a label is caught');
assert.equal(one('<h3>Session Expectations</h3>'), 1, 'Title Case is caught');
assert.equal(one('<span class="stat-label">Effective Tax Rate</span>'), 1, 'Title Case in a label is caught');
assert.equal(one('<h3>LEAPS and BTTS explained</h3>'), 0, 'listed abbreviations are allowed');
assert.equal(one('<h3>LEAPZ and BTTX explained</h3>'), 1, '...unlisted ones are not');
assert.equal(one('<h3>The High Income Child Benefit Charge</h3>'), 0, 'listed names are allowed');
assert.equal(one('<h3>The High Income Child Support Charge</h3>'), 1, '...unlisted ones are not');
assert.equal(one('<h2>Module 4: Doubling time</h2>'), 0, 'a capital after a label is allowed');
assert.equal(one('<h2>Chapter 4: Doubling time</h2>'), 1, '...after any other colon it is not');
assert.equal(one('<h4>${MAXIMUM + HANDS} hands</h4>'), 0, 'code inside a heading is ignored');
assert.equal(one('<h4>MAXIMUM + HANDS hands</h4>'), 1, '...the same words outside code are not');

assert.equal(shouting('<div class="pt">WHAT THE CALCULATOR SHOWS YOU</div>').length, 1, 'a run of capitals in page text is caught');
assert.equal(shouting("<script>el.textContent = 'OVER THRESHOLD NOW';</script>").length, 1, '...and in a script string');
assert.equal(shouting('<p>Registered with HMRC UK VAT</p>').length, 0, 'runs of short abbreviations are not');
assert.equal(shouting('<script>/* PUZZLE BANK HERE */ // GAME STATE HERE\n</script>').length, 0, 'comments are not');

if (failures) { console.error(failures + ' heading(s) or label(s) not in sentence case.'); process.exit(1); }
console.log('test-headings: ' + checked + ' pages, every heading and label in sentence case');
