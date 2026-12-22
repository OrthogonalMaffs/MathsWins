#!/usr/bin/env node
/* Shared page partials: one copy of the font links, the analytics snippet and
 * the cookie banner, written into every page, and one copy of each compliance
 * notice, written into the pages listed for it in PAGE_PARTIALS.
 *
 * Each file scripts/partials/<name>.html is copied into every page between
 *
 *   <!-- gen:<name> -->  ...  <!-- /gen:<name> -->
 *
 * Never edit between the markers: change the partial and run
 *
 *   node scripts/build-partials.js           rewrite the pages
 *   node scripts/build-partials.js --check   exit 1 if a page is out of date or breaks a rule
 *
 * Rules checked on every page (see lint()):
 *   - it carries each REQUIRED partial exactly once;
 *   - it has no analytics or cookie-banner code outside the markers;
 *   - it loads no fonts or KaTeX from a third-party host;
 *   - it carries each notice that PAGE_PARTIALS lists it for exactly once, and
 *     no other notice;
 *   - neither it nor a script it loads has the gambling helpline number outside
 *     the gambling-notice block, or names GambleAware, which has closed.
 * To give a page a notice, add it to PAGE_PARTIALS and put the empty markers
 * directly before its cookie-banner block. Lesson pages are the exception: an
 * academy lesson takes the notices of its course page, and an everyday lesson
 * (and its topic page) those its topic lists in scripts/data/everyday.js, with
 * no entry of its own.
 * A page sends an analytics event only through mwTrack(name, params), which
 * is defined in the analytics partial; gtag may not be called from a page.
 */
'use strict';
var fs = require('fs');
var path = require('path');

var ROOT = path.join(__dirname, '..');
var PARTIAL_DIR = path.join(__dirname, 'partials');

// Every page must carry these.
var REQUIRED = ['fonts', 'analytics', 'cookie-banner'];

// Pages that deliberately carry no partials. Keep this list short and say why.
var EXEMPT = {
  'qf-dapp/index.html': 'closure notice for the withdrawn QF dApp: no scripts, no analytics, noindex'
};

// Which pages carry which compliance notice. This is the only such list: the
// lint below and scripts/audit-seo.js both read it.
var PAGE_PARTIALS = {
  'gambling-notice': [
    'academy/index.html',
    'academy/blackjack/index.html',
    'academy/poker/index.html',
    'academy/sports-betting/index.html',
    'academy/horse-racing/index.html',
    'academy/roulette/index.html',
    'academy/craps/index.html',
    'academy/slots/index.html',
    'academy/lottery/index.html',
    'academy/baccarat/index.html',
    'tools/poker-odds/index.html',
    'tools/overround/index.html',
    'tools/accumulator-calculator/index.html',
    'tools/free-bet-calculator/index.html',
    'tools/each-way-calculator/index.html',
    'tools/rule-4-calculator/index.html',
    'tools/lucky-15-calculator/index.html',
    'tools/dutching-calculator/index.html',
    'tools/odds-converter/index.html',
    'tools/kelly-criterion-calculator/index.html',
    'tools/lottery-odds-calculator/index.html',
    'tools/roulette-odds-calculator/index.html',
    'tools/blackjack-strategy-calculator/index.html',
    'tools/martingale-calculator/index.html',
    'tools/asian-handicap-calculator/index.html',
    'tools/lay-bet-calculator/index.html',
    'tools/hedge-bet-calculator/index.html',
    'learn/how-to-calculate-poker-odds/index.html',
    'learn/how-to-calculate-pot-odds/index.html',
    'learn/is-card-counting-illegal-uk/index.html',
    'learn/overround-explained/index.html',
    'learn/each-way-bets-explained/index.html',
    'learn/rule-4-deductions-explained/index.html',
    'learn/how-to-convert-odds/index.html',
    'learn/kelly-criterion-explained/index.html',
    'learn/martingale-system-explained/index.html',
    'learn/asian-handicap-explained/index.html',
    'learn/lay-betting-explained/index.html',
    'learn/hedging-bets-explained/index.html',
    'learn/lottery-odds-explained/index.html'
  ],
  'crypto-notice': [
    'academy/crypto-trading/index.html',
    'tools/crypto-liquidation/index.html',
    'tools/impermanent-loss/index.html',
    'learn/what-is-impermanent-loss/index.html',
    'tools/apy-calculator/index.html'
  ],
  'nfa-notice': [
    'academy/trading/index.html',
    'academy/options/index.html',
    'academy/crypto-trading/index.html',
    'tools/options-profit-calculator/index.html',
    'tools/risk-per-trade-calculator/index.html',
    'tools/position-size-calculator/index.html',
    'tools/black-scholes-calculator/index.html',
    'tools/apy-calculator/index.html'
  ],
  // Trading and Options teach leveraged products (Jon, 13 Dec 2026); Crypto
  // Trading's own notice already says "Capital at risk."
  // The statutory mortgage warning, on the Mortgage maths topic and its lessons
  // (they take it from the topic's notices in scripts/data/everyday.js).
  'mortgage-notice': [],
  // Where to get free debt help, on the Compound interest & debt topic and its lessons.
  'debt-notice': [
    'tools/car-finance-calculator/index.html',
    'learn/pcp-vs-hp-explained/index.html'
  ],
  'risk-notice': [
    'academy/trading/index.html',
    'academy/options/index.html',
    'tools/options-profit-calculator/index.html',
    'tools/risk-per-trade-calculator/index.html',
    'tools/position-size-calculator/index.html',
    'tools/black-scholes-calculator/index.html'
  ]
};

// A lesson page (built by scripts/build-lessons.js) of an academy course
// carries the notices of its course page. Lessons are found from their content
// files, never listed here.
var lessonEntries = require('./lessons-index.js').list();
lessonEntries.forEach(function (lesson) {
  if (lesson.series !== 'academy') return;
  Object.keys(PAGE_PARTIALS).forEach(function (name) {
    if (PAGE_PARTIALS[name].indexOf('academy/' + lesson.course + '/index.html') !== -1) PAGE_PARTIALS[name].push(lesson.page);
  });
});
// A free-series topic (scripts/data/everyday.js) has no course page: its topic
// page and every one of its lesson pages carry the notices the topic lists.
require('./data/everyday.js').forEach(function (topic) {
  (topic.notices || []).forEach(function (name) {
    if (!Object.prototype.hasOwnProperty.call(PAGE_PARTIALS, name)) throw new Error('scripts/data/everyday.js: topic "' + topic.slug + '" names an unknown notice "' + name + '"');
    PAGE_PARTIALS[name].push('everyday/' + topic.slug + '/index.html');
    lessonEntries.forEach(function (lesson) {
      if (lesson.series === 'everyday' && lesson.course === topic.slug) PAGE_PARTIALS[name].push(lesson.page);
    });
  });
});

// Directories that hold no site pages.
var SKIP_DIRS = { '.git': 1, '.github': 1, '.claude': 1, 'node_modules': 1, 'scripts': 1, 'docs': 1, 'cloudflare-worker': 1 };

// Code that may exist only inside a generated block: [pattern, description,
// options]. With scripts: true the rule also covers the site scripts a page
// loads. `exempt` names the pages a rule skips, and why.
var FORBIDDEN = [
  [/googletagmanager\.com/i, 'Google tag loader'],
  [/google-analytics\.com/i, 'Google Analytics host'],
  [/function\s+gtag\b/, 'gtag() definition'],
  [/\bdataLayer\b/, 'dataLayer'],
  [/\bgtag\b/, 'direct gtag use (send events with mwTrack)'],
  [/storage\s*:\s*['"]none['"]/, "storage:'none' analytics setting"],
  [/\bcookieConsent\b|\bcookieBanner\b/, 'cookie banner element'],
  [/function\s+(?:accept|decline)Cookies\b/, 'cookie banner handlers'],
  [/\bmw_cookies\b/, 'cookie choice storage'],
  [/js\.stripe\.com\/v3\/buy-button\.js/, 'unused Stripe buy-button script'],
  [/fonts\.(?:googleapis|gstatic)\.com/i, 'Google Fonts host (fonts are served from /assets/fonts/)'],
  [/cdn\.jsdelivr\.net/i, 'jsDelivr host (KaTeX is served from /assets/katex/)'],
  [/0808\s*8020\s*133/, 'gambling helpline outside the gambling-notice partial', { scripts: true, exempt: { 'terms/index.html': 'the Terms support list' } }],
  [/begambleaware|gambleaware\.org/i, 'GambleAware closed 31 March 2026', { scripts: true }]
];

function open(name) { return '<!-- gen:' + name + ' -->'; }
function close(name) { return '<!-- /gen:' + name + ' -->'; }

function loadPartials(dir) {
  var out = {};
  fs.readdirSync(dir || PARTIAL_DIR).sort().forEach(function (f) {
    if (!/\.html$/.test(f)) return;
    out[f.replace(/\.html$/, '')] = fs.readFileSync(path.join(dir || PARTIAL_DIR, f), 'utf8').trim();
  });
  return out;
}

function listPages(root) {
  var out = [];
  (function walk(dir, rel) {
    fs.readdirSync(dir, { withFileTypes: true }).forEach(function (e) {
      var r = rel ? rel + '/' + e.name : e.name;
      if (e.isDirectory()) { if (!SKIP_DIRS[e.name]) walk(path.join(dir, e.name), r); }
      else if (/\.html$/.test(e.name) && !EXEMPT[r]) out.push(r);
    });
  })(root || ROOT, '');
  return out.sort();
}

function count(haystack, needle) { return haystack.split(needle).length - 1; }

// Returns `html` with every marked block refilled from `partials`.
function applyToHtml(html, partials, file) {
  Object.keys(partials).forEach(function (name) {
    var a = open(name), b = close(name), from = 0, out = '';
    for (;;) {
      var i = html.indexOf(a, from);
      if (i === -1) break;
      var j = html.indexOf(b, i);
      if (j === -1) throw new Error(file + ': ' + a + ' has no ' + b);
      out += html.slice(from, i) + a + '\n' + partials[name] + '\n';
      from = j;
    }
    html = out + html.slice(from);
  });
  return html;
}

// The page with every generated block removed, for checking what is hand-written.
function outsideBlocks(html, partials) {
  Object.keys(partials).forEach(function (name) {
    var a = open(name), b = close(name), i;
    while ((i = html.indexOf(a)) !== -1) {
      var j = html.indexOf(b, i);
      if (j === -1) break;
      html = html.slice(0, i) + html.slice(j + b.length);
    }
  });
  return html;
}

// The site's own scripts that a page loads, as repo paths.
function loadedScripts(html, file) {
  var out = [], m, re = /<script\b[^>]*\ssrc\s*=\s*["']([^"']+)["']/gi;
  while ((m = re.exec(html))) {
    var src = m[1].replace(/[?#].*$/, '');
    if (/^(?:[a-z]+:)?\/\//i.test(src)) continue;
    var rel = src[0] === '/' ? src.slice(1) : path.posix.join(path.posix.dirname(file), src);
    if (fs.existsSync(path.join(ROOT, rel))) out.push(rel);
  }
  return out;
}

// Returns a list of rule breaks for one page (empty when clean).
function lint(html, partials, file) {
  var problems = [];
  REQUIRED.forEach(function (name) {
    var n = count(html, open(name)), m = count(html, close(name));
    if (n !== 1 || m !== 1) problems.push(file + ': needs exactly one ' + open(name) + ' block (found ' + n + ' open, ' + m + ' close)');
  });
  Object.keys(PAGE_PARTIALS).forEach(function (name) {
    var want = PAGE_PARTIALS[name].indexOf(file) === -1 ? 0 : 1;
    var n = count(html, open(name)), m = count(html, close(name));
    if (n !== want || m !== want) problems.push(file + ': needs ' + (want ? 'exactly one ' : 'no ') + open(name) + ' block, by PAGE_PARTIALS (found ' + n + ' open, ' + m + ' close)');
  });
  function scan(text, where, rules) {
    var lines = text.split('\n');
    rules.forEach(function (rule) {
      if (rule[2] && rule[2].exempt && rule[2].exempt[file]) return;
      for (var i = 0; i < lines.length; i++) {
        if (rule[0].test(lines[i])) {
          problems.push(where + ': ' + rule[1] + ' outside the generated blocks: ' + lines[i].trim().slice(0, 100));
          break;
        }
      }
    });
  }
  scan(outsideBlocks(html, partials), file, FORBIDDEN);
  var scriptRules = FORBIDDEN.filter(function (rule) { return rule[2] && rule[2].scripts; });
  loadedScripts(html, file).forEach(function (s) {
    scan(fs.readFileSync(path.join(ROOT, s), 'utf8'), file + ' loads ' + s, scriptRules);
  });
  return problems;
}

function main(argv) {
  var check = argv.indexOf('--check') !== -1;
  var partials = loadPartials();
  var stale = [], problems = [];
  REQUIRED.concat(Object.keys(PAGE_PARTIALS)).forEach(function (name) { if (!(name in partials)) problems.push('missing partial: scripts/partials/' + name + '.html'); });
  Object.keys(PAGE_PARTIALS).forEach(function (name) {
    PAGE_PARTIALS[name].forEach(function (file) { if (!fs.existsSync(path.join(ROOT, file))) problems.push('PAGE_PARTIALS lists a page that does not exist: ' + file); });
  });
  listPages().forEach(function (file) {
    var full = path.join(ROOT, file);
    var before = fs.readFileSync(full, 'utf8');
    var after = applyToHtml(before, partials, file);
    if (after !== before) { stale.push(file); if (!check) fs.writeFileSync(full, after); }
    problems = problems.concat(lint(after, partials, file));
  });
  if (check && stale.length) {
    console.error('Partials are out of date in: ' + stale.join(', '));
    console.error('Run: node scripts/build.js   and commit the result.');
  }
  problems.forEach(function (p) { console.error(p); });
  if ((check && stale.length) || problems.length) return 1;
  console.log(check ? 'Partials match on ' + listPages().length + ' pages; no analytics or banner code outside them.' : (stale.length ? 'Updated ' + stale.length + ' page(s).' : 'Already up to date.'));
  return 0;
}

module.exports = { REQUIRED: REQUIRED, EXEMPT: EXEMPT, PAGE_PARTIALS: PAGE_PARTIALS, FORBIDDEN: FORBIDDEN, open: open, close: close, loadPartials: loadPartials, listPages: listPages, applyToHtml: applyToHtml, outsideBlocks: outsideBlocks, loadedScripts: loadedScripts, lint: lint };

if (require.main === module) process.exit(main(process.argv.slice(2)));
