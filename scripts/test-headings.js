#!/usr/bin/env node
/*
 * Every piece of text a visitor can read is in sentence case (decided 9 Dec
 * 2026). The old dark pages typed many headings and labels in capitals or
 * Title Case and let CSS hide it; the Four Signs design shows text as typed.
 *
 * Coverage is everything, not a list of element types: on every page, all
 * text between tags (inline tags such as <strong> do not split it), the
 * attributes a visitor reads (placeholder, aria-label, title, alt), and every
 * string in every script, read as HTML when it holds tags and as text when it
 * holds words. Comments and JSON-LD are skipped; code inside a string
 * (${...}) splits it.
 *
 * A piece of text fails if:
 *   - it has a word of four letters or more in capitals that is not in
 *     ABBREVIATIONS; or
 *   - it is short (eight words or fewer: a heading, label, button, table
 *     header or option) and has a capitalised word of three letters or more
 *     after its first word that is not in NAMES and does not start a sentence
 *     or follow a label ("Module 4: The Rule of 72", "Tool: Bluff calculator").
 * Exceptions are named in EXCEPTIONS, by page and text, each with its reason.
 *
 * Usage: node scripts/test-headings.js
 */
'use strict';
var fs = require('fs');
var path = require('path');
var assert = require('assert');
var partials = require('./build-partials.js');

var ROOT = path.resolve(__dirname, '..');

// Ordinary words of two or three letters that are only ever in capitals when shouted.
var SHOUTED = ['AND', 'NOT', 'ANY', 'ALL', 'OR', 'IF', 'NO', 'BUT', 'THE', 'CAN', 'ARE', 'IS', 'YOU', 'YES', 'ONE', 'TWO', 'NOW', 'BIG', 'WAS', 'HAS', 'DO', 'TO', 'AT', 'ON', 'IN', 'OF', 'BE', 'WE', 'OUR', 'OUT', 'OFF', 'TOO', 'NEW', 'WIN', 'WON', 'LOW', 'HOW', 'WHY', 'BET', 'PAY', 'GET', 'SO', 'UP', 'MY', 'HE', 'SHE', 'ITS', 'FOR', 'BY', 'AS', 'AN'];
var ABBREVIATIONS = ['COBS', 'UKSC', 'SIFMA', 'VPIP', 'PFR', 'AF', 'MPAA', 'HODL', 'COVID', 'PECR', 'GDPR', 'MDF', 'ONS', 'BTTS', 'LEAPS', 'HMRC', 'SDLT', 'LBTT', 'IR35', 'LISA', 'SIPP', 'PAYE', 'HICBC', 'VWAP', 'TWAP',
  'MACD', 'EBITDA', 'ISAs', 'NICs', 'NFTs', 'ETFs', 'CFDs', 'RSUs', 'LDWs', 'FAQs', 'GCSE', 'UK', 'US', 'EU', 'VAT', 'ISA', 'APR', 'AER', 'LTV', 'CGT', 'IHT', 'ROI', 'RTP', 'RNG', 'ICM',
  'GTO', 'SPR', 'AMM', 'DeFi', 'ETF', 'BTC', 'ETH', 'USD', 'GBP', 'MEV', 'FAQ', 'NFT', 'DCA', 'ATR', 'RSI', 'VIX', 'OTM', 'ITM',
  'ATM', 'CFD', 'KS3', 'DEX', 'CEX', 'VaR', 'DTE', 'CPI', 'CPIH', 'RPI', 'UFPLS', 'STPCD', 'NHS', 'DWP', 'FCA', 'CONC', 'GDP', 'USDT',
  'USDC', 'SNR', 'MathsWins', 'PDF', 'HTML', 'JSON', 'STAKE'];

// Names keep their capitals wherever they appear.
var NAMES = ['NHS Employers', 'Three Card Brag', 'VaR', 'Ltd', 'Scottish', 'PhD', 'Sept', 'Aug', 'Apr', 'Mar', 'Trading Allowance', 'Flat Rate Scheme', 'Flat Rate', 'Stamp Duty Land Tax', 'Land Transaction Tax', 'Land & Buildings Transaction Tax', 'Man City', 'GOV.UK', 'Check your Income Tax estimate', 'Buying a home', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December', 'Monday', 'Saturday', 'Sunday', 'Arsenal', 'Chelsea', 'Liverpool', 'Crystal Palace', 'Man Utd', 'Manchester United', 'Premier League', 'National Lottery', 'Gambling Commission', 'National Gambling Helpline', 'MoneyHelper', 'Cloudflare Worker', 'Cloudflare', 'Google Analytics', 'Betfair', 'Fisher', 'Brag', 'Lifetime', 'Annual', 'Lump Sum Allowance', 'Money Purchase Annual Allowance', 'Agenda for Change', 'Higher Rate', 'Basic', 'Advanced', 'Master', 'Pro', 'Space Mono', 'Instrument Sans', 'Unbounded', 'High Income Child Benefit Charge', 'Child Benefit', 'Tax-Free Childcare', 'Personal Allowance', 'State Pension',
  'National Insurance', 'Self Assessment', 'Universal Credit', 'MathsWins Premium', 'Premium',
  'Kelly', 'Half-Kelly', 'Black-Scholes', 'Poisson', 'Dixon-Coles', 'Hi-Lo', 'Illustrious 18', 'Martingale', 'Fibonacci', "D'Alembert",
  'Labouchère', 'Paroli', 'Monte Carlo', 'Monty Hall', 'Bayes', 'Asian', 'European', 'American', 'French', 'Greeks', 'Greek',
  'Banker', 'Player', 'Tie', 'Pass Line', "Don't Pass", 'Must Be Won', 'Lucky Dip', 'EuroMillions', 'Lotto', 'Thunderball',
  'Powerball', 'Match 2', 'Match 3', 'Match 4', 'Match 5', 'Match 6', 'Match two', 'Match three', 'Bitcoin', 'Ethereum', 'Uniswap', 'England', 'Wales', 'Scotland', 'Northern Ireland', 'January', 'March',
  'April', 'Rule of 72', 'Rule of 2 and 4', 'Three Card Brag', 'Independent Chip Model', 'Plan 1', 'Plan 2', 'Plan 4', 'Plan 5',
  'Countdown Numbers', 'Sudoku Duel', 'Towers of Hanoi', 'Cryptarithmetic Club', 'Memory Matrix', "Don't Press It",
  'RPS vs Machine', 'Hall of Resistance', 'Poker School', 'Blackjack Academy', 'Sports Betting Maths', 'Trading Maths',
  'Options Maths', 'Crypto Trading Maths', 'Lottery Maths', 'Everyday Maths', 'Roulette Reality Check', 'Craps Decoded',
  'Baccarat Breakdown', 'Plan A', 'Plan B', 'Policy Statement', 'Slots Maths', 'Maths Always Wins', 'MathsWins', 'Academy', 'Alice', 'Bob', 'Google', 'Stripe', 'GamCare',
  'Premium Bonds', 'Bonds', 'Bond', 'NS&I', 'Personal Savings Allowance', 'Tattersalls', 'Harville', 'Starting Price Regulatory Commission', 'Starting Price', 'Trixie', 'Patent', 'Yankee', 'Lucky 15', 'Canadian',
  'Lucky 31', 'Heinz', 'Lucky 63', 'Super Heinz', 'Goliath'];

// The name of every course and Everyday Maths topic, as the lesson build writes it
// ("Back to Pension maths"), is a name too: taken from the data the build uses, so a
// new course or topic needs no entry here.
(function () {
  var lessons = require('./build-lessons.js');
  var ctx = lessons.context();
  Object.keys(ctx.everyday).forEach(function (k) { NAMES.push(ctx.everyday[k].title); });
  ctx.pricing.courses.forEach(function (c) { NAMES.push(lessons.titleCase(c.name)); });
})();

// Text allowed as it is: { page: { text: reason } }. A text matches if it
// contains the listed text. Use '*' for every page.
var EXCEPTIONS = {
  'privacy/index.html': { 'choose Accept': 'Accept is the name of the banner button' },
  'games/dont-press-it/index.html': { '*': 'the button shouts: it is the game' },
  'games/rps-vs-machine/index.html': { 'YOU WIN': 'the round result is shouted: it is the game', 'MACHINE WINS': 'as above', 'DRAW': 'as above' },
  'everyday/mortgages/index.html': { 'YOUR HOME MAY BE REPOSSESSED IF YOU DO NOT KEEP UP REPAYMENTS ON YOUR MORTGAGE': 'the statutory warning, printed in capitals by convention' },
  '*': { 'SEND + MORE = MONEY': 'the best-known cryptarithm: the puzzle is written in capitals', 'AA KK QQ JJ': 'a list of poker hands', 'AK AJ KQ': 'a list of poker hands', 'A · Source': 'the pegs of Towers of Hanoi are named', 'B · Spare': 'as above', 'C · Target': 'as above' }
};

// The statutory mortgage warning is printed in capitals on every page that
// carries the mortgage notice partial, wherever build-partials.js puts it.
(partials.PAGE_PARTIALS['mortgage-notice'] || []).forEach(function (page) {
  EXCEPTIONS[page] = Object.assign({}, EXCEPTIONS[page], { 'YOUR HOME MAY BE REPOSSESSED IF YOU DO NOT KEEP UP REPAYMENTS ON YOUR MORTGAGE': 'the statutory warning, printed in capitals by convention' });
});

// Every piece of visible text on a page, and every string a script writes.
var fs=require('fs'),path=require('path');
var partials=require('./build-partials.js');
function decode(s){return s.replace(/&amp;/g,'&').replace(/&#39;|&#x27;|&rsquo;/g,"'").replace(/&mdash;/g,'—').replace(/&ndash;/g,'–').replace(/&pound;/g,'£').replace(/&middot;/g,'·').replace(/&nbsp;/g,' ').replace(/&[a-z]+;/g,' ');}
function textsOfHtml(h,out,where){
  h=h.replace(/<!--[\s\S]*?-->/g,' ').replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,' ');
  // attributes a visitor reads
  var a=/\s(?:placeholder|aria-label|title|alt)="([^"]{3,})"/g,m;
  while((m=a.exec(h))) out.push({t:decode(m[1]),where:where+' attr'});
  // a script string can end part-way through a tag: its attributes are read above, the rest is not text
  h=h.replace(/<[a-z][^>]*$/i,' ');
  // text between tags; inline tags (b, strong, em, span, a, i) do not split a run
  // a data-tax span is a figure inside a sentence, not a break in it
  h=h.replace(/<span data-tax="[^"]*">([^<]*)<\/span>/g,'$1');
  var flat=h.replace(/<\/?(?:b|strong|em|i|a|sup|sub|abbr|dfn|kbd|mark|small|u)\b[^>]*>/gi,'').replace(/<[^>]+>/g,'\n');
  flat.split('\n').forEach(function(t){t=decode(t).replace(/\s+/g,' ').trim(); if(/[A-Za-z]/.test(t)) out.push({t:t,where:where});});
}
function stringsOfScript(js){
  js=js.replace(/\/\*[\s\S]*?\*\//g,' ').replace(/(^|[^:"'\\\/])\/\/[^\n]*/g,'$1');
  var out=[],re=/'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`/g,m;
  while((m=re.exec(js))){
    var s=(m[1]!==undefined?m[1]:m[2]!==undefined?m[2]:m[3]).replace(/\\u2014/g,'—').replace(/\\u00A3/gi,'£').replace(/\\'/g,"'").replace(/\\"/g,'"').replace(/\\n/g,' ');
    s.split(/\$\{[^}]*\}/).forEach(function(p){out.push(p)});
    // the code inside ${...} can hold strings of its own ('All salary' passed to a function)
    if(m[3]!==undefined){var c,cre=/\$\{([^}]*)\}/g; while((c=cre.exec(m[3]))) stringsOfScript(c[1]).forEach(function(p){out.push(p)});}
  }
  return out;
}
function visible(html){
  var out=[];
  var at=html.indexOf('<body'); var body=at===-1?html:html.slice(at);
  textsOfHtml(body,out,'page');
  var sre=/<script(?![^>]*(?:src=|application\/ld\+json))[^>]*>([\s\S]*?)<\/script>/gi,m;
  while((m=sre.exec(html))){
    stringsOfScript(m[1]).forEach(function(s){
      // A string can start part-way through a tag, after a ${} split or a closing quote: read
      // the attributes in that tail, then the markup after it, so the tail is not read as text.
      var tail=s.match(/^[^<>]*="[^<>]*>/);
      if(tail){
        var am, are=/\b(?:title|placeholder|aria-label|alt)="([^"]*)"/g;
        while((am=are.exec(tail[0]))) if(/[A-Za-z]/.test(am[1])) out.push({t:decode(am[1]).trim(),where:'script html attr'});
        s=s.slice(tail[0].length);
      }
      if(/<[a-z\/!]/i.test(s)) textsOfHtml(s,out,'script html');
      else if(/[a-z]{2,}\s+[A-Za-z]|[A-Z]{2,}\s+[A-Z]{2,}/.test(s) && /\s/.test(s.trim())) out.push({t:decode(s).replace(/\s+/g,' ').trim(),where:'script text'});
    });
  }
  return out;
}

var LABEL = /(?:^|[.?!·:|→=÷+]\s+|(?:Module|Rule|Case study|Mistake|Step|Phase|Bet|Tool|Worked example)(?: \d+)?:\s+)["“‘(]?$/;
var NUMBERED = /^(?:Module|Rule|Step|Phase|Mistake|Bet|Plan|Band|Level|Tier|Year|Horse|Game|Round|Hand|Question) \d/;

function excepted(file, t) {
  return [EXCEPTIONS[file] || {}, EXCEPTIONS['*']].some(function (list) {
    return Object.keys(list).some(function (k) { return k === '*' || t.indexOf(k) !== -1; });
  });
}

function problem(t) {
  var caps = (t.replace(/(['’])s\b/g, '').match(/\b[A-Z][A-Z0-9'’]{3,}\b/g) || []).filter(function (w) { return ABBREVIATIONS.indexOf(w) === -1 && !/\d/.test(w); });
  // Short words shouted for emphasis: too short for the rule above, and not abbreviations.
  var shouted = (t.match(/\b[A-Z]{2,3}\b/g) || []).filter(function (w) { return SHOUTED.indexOf(w) !== -1; });
  caps = caps.concat(shouted);
  if (caps.length) return 'has capitals (' + caps.join(' ') + ')';
  var words = t.match(/[A-Za-z][A-Za-z'’-]*/g) || [];
  if (words.length < 2 || words.length > 8) return null;
  var s = t;
  // Longest first, so a name inside another ('Trading Maths' in 'Crypto Trading Maths') can't split it.
  NAMES.slice().sort(function (a, b) { return b.length - a.length; }).forEach(function (n) { s = s.split(n).join(' · '); });
  var re = /[A-Za-z][A-Za-z'’-]*/g, m, first = true, bad = [];
  while ((m = re.exec(s))) {
    var w = m[0];
    if (first) { first = false; continue; }
    if (w.length < 3 || !/^[A-Z][a-z]/.test(w)) continue;
    if (LABEL.test(s.slice(0, m.index)) || NUMBERED.test(s.slice(m.index)) || s.charAt(m.index + w.length) === ':') continue; // a label before its colon ("Term: 25 years")
    bad.push(w);
  }
  return bad.length ? 'is in Title Case (' + bad.join(' ') + ')' : null;
}

function problems(html, file) {
  var out = [];
  visible(html).forEach(function (v) {
    if (excepted(file || '', v.t)) return;
    var p = problem(v.t);
    if (p) out.push('"' + v.t.slice(0, 90) + '" (' + v.where + ') ' + p + ': write it in sentence case');
  });
  return out;
}

var failures = 0, checked = 0;
partials.listPages().forEach(function (file) {
  var html = fs.readFileSync(path.join(ROOT, file), 'utf8');
  checked++;
  problems(html, file).forEach(function (p) { failures++; console.error('FAIL ' + file + ': ' + p); });
});

// Self-checks. Each reader is checked, and each allowance has a twin that
// fails without it.
function one(h, f) { return problems(h, f).length; }
assert.equal(one('<h2>WHAT YOU NOW KNOW</h2>'), 1, 'a heading in capitals is caught');
assert.equal(one('<p>You <strong>KEEP</strong> it all.</p>'), 1, 'capitals inside bold text are caught');
assert.equal(one('<p>You save tax AND National Insurance.</p>'), 1, 'a short word shouted for emphasis is caught');
assert.equal(one('<table><tr><th>Income Tax</th><th>Stamp Duty</th></tr></table>'), 2, 'a tax is a kind of thing, not a name: lower case');
assert.equal(one('<table><tr><th>National Insurance</th><th>Stamp Duty Land Tax</th></tr></table>'), 0, 'a named scheme or statutory title keeps its capitals');
assert.equal(one("<script>h += '<input type=\"text\" placeholder=\"Selection Name\" value=\"' + v + '\">';</script>"), 1, 'a placeholder in a tag cut off by a script string is caught');
assert.equal(one("<script>h += '<input type=\"text\" placeholder=\"Selection name\" value=\"' + v + '\">';</script>"), 0, 'a tag cut off by a script string is not read as text');
assert.equal(one('<p>You save tax <strong>and</strong> National Insurance in the UK.</p>'), 0, 'bold emphasis and a short abbreviation pass');
assert.equal(one('<label>Days to Expiry</label>'), 1, 'a form label in Title Case is caught');
assert.equal(one('<table><tr><th>Total Tax</th></tr></table>'), 1, 'a table header in Title Case, short words, is caught');
assert.equal(one('<select><option value="x">Iron Condor</option></select>'), 1, 'an option is caught');
assert.equal(one('<input placeholder="Enter Your Salary">'), 1, 'a placeholder is caught');
assert.equal(one("<script>el.innerHTML = '<div class=\"x\">TAXABLE PROFIT</div>';</script>"), 1, 'HTML written by a script is caught');
assert.equal(one('<script>el.innerHTML = `<button onclick="go(${id})" title="Remove This Debt">x</button>`;</script>'), 1, 'a title in the tail of a tag split by ${} is caught');
assert.equal(one('<script>el.innerHTML = `<button onclick="go(${id})" title="Remove this debt">x</button>`;</script>'), 0, 'the tail of a tag split by ${} is not read as text');
assert.equal(one("<script>el.textContent = 'Effective Tax Rate';</script>"), 1, 'text written by a script is caught');
assert.equal(one("<script>var s = { name: 'Bull Call Spread' };</script>"), 1, 'a name in a script is caught');
assert.equal(one("<script>el.textContent = `You keep ${x} of it`;</script>"), 0, 'code inside a string splits it');
assert.equal(one("<script>el.textContent = `You KEEP ${x} of it`;</script>"), 1, '...and the rest is still read');
assert.equal(one("<script>el.innerHTML = `${card('ALL SALARY', x)}`;</script>"), 1, 'a string inside ${} code is read');
assert.equal(one("<script>el.innerHTML = `${card('All salary', x)}`;</script>"), 0, '...and passes in sentence case');
assert.equal(one('<script>/* PUZZLE BANK HERE */ // GAME STATE HERE\n</script>'), 0, 'comments are not read');
assert.equal(one('<h3>LEAPS and BTTS explained</h3>'), 0, 'listed abbreviations are allowed');
assert.equal(one('<h3>LEAPZ and BTTX explained</h3>'), 1, '...unlisted ones are not');
assert.equal(one('<h3>The High Income Child Benefit Charge</h3>'), 0, 'listed names are allowed');
assert.equal(one('<h3>The High Income Child Support Charge</h3>'), 1, '...unlisted ones are not');
assert.equal(one('<h2>Module 4: Doubling time</h2>'), 0, 'a capital after a label is allowed');
assert.equal(one('<h2>Doubling Time</h2>'), 1, '...elsewhere it is not');
assert.equal(one('<p>This sentence is long enough to be prose, so Names Here are not checked for title case.</p>'), 0, 'prose is not checked for Title Case');
assert.equal(one('<p>YOUR HOME MAY BE REPOSSESSED IF YOU DO NOT KEEP UP REPAYMENTS ON YOUR MORTGAGE.</p>', 'everyday/mortgages/index.html'), 0, 'a named exception is allowed on its page');
assert.equal(one('<p>YOUR HOME MAY BE REPOSSESSED IF YOU DO NOT KEEP UP REPAYMENTS ON YOUR MORTGAGE.</p>', 'everyday/tax/index.html'), 1, '...and only there');
assert.equal(one('<p>THE BUTTON SHOUTS</p>', 'everyday/mortgages/index.html'), 1, 'a page with one exception is still checked for everything else');

if (failures) { console.error(failures + ' piece(s) of text not in sentence case.'); process.exit(1); }
console.log('test-headings: ' + checked + ' pages, all visible text and script strings in sentence case');
