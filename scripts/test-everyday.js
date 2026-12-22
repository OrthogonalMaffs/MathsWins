#!/usr/bin/env node
/* The free lesson series (Everyday Maths), built from a fixture in a temporary
 * folder, so it runs before any real topic has content:
 *   - scripts/data/everyday.js declares the ten topics, each with a whole
 *     number of modules, known notices and tools that exist;
 *   - a fixture topic's lessons are built at everyday/<topic>/module-N/: open
 *     (no "locked"), data-series="free", no buy panel, no payment link (the
 *     host is read from pricing.js), no pricing.js; a tax figure named by path arrives from /assets/tax-rates.js;
 *   - its topic page is written only once modules 1..N all have content files:
 *     a topic with one missing fails the build, a module numbered beyond N
 *     fails, and a topic with no content files leaves the hand-written page
 *     alone.
 * Academy behaviour is tested by test-lessons.js and test-access-ladder.mjs.
 *
 * Run from the repo root:  node scripts/test-everyday.js
 */
'use strict';
var fs = require('fs');
var os = require('os');
var path = require('path');
var assert = require('assert');
var index = require('./lessons-index.js');
var builder = require('./build-lessons.js');
var everyday = require('./build-everyday.js');
var partialsGen = require('./build-partials.js');
var toolsData = require('./data/tools.js');
var TOPICS = require('./data/everyday.js');

// --- The topics ------------------------------------------------------------
assert.deepStrictEqual(TOPICS.map(function (t) { return t.slug; }).sort(), ['borrowing', 'car-finance', 'compound-interest', 'inflation', 'isas', 'mortgages', 'pensions', 'premium-bonds', 'probability', 'tax'], 'the ten Everyday Maths topics');
TOPICS.forEach(function (t) {
  assert.ok(fs.existsSync(path.join(index.ROOT, 'everyday', t.slug, 'index.html')), t.slug + ': a folder under everyday/');
  // The description is the hand-written page's, as it stands; build-everyday.js holds it to under 155 characters when it writes the topic page.
  assert.ok(t.title && t.description, t.slug + ': a title and a description');
  assert.ok(Number.isInteger(t.modules) && t.modules > 0, t.slug + ': a whole number of modules');
  (t.notices || []).forEach(function (n) { assert.ok(Object.prototype.hasOwnProperty.call(partialsGen.PAGE_PARTIALS, n), t.slug + ': notice ' + n + ' is a notice partial'); });
  var tools = (t.related && t.related.tools) || [];
  assert.ok(tools.length <= 3, t.slug + ': at most three related tools');
  tools.forEach(function (s) { assert.ok(toolsData.TOOLS.some(function (x) { return x.slug === s; }), t.slug + ': related tool ' + s + ' is in scripts/data/tools.js'); });
});

// --- A fixture topic, in a temporary folder ---------------------------------
var tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mw-everyday-'));
var contentDir = path.join(tmp, 'content');
var siteRoot = path.join(tmp, 'site');
var TOPIC = 'fixture';
var topic = { slug: TOPIC, title: 'Fixture maths', description: 'A fixture topic for the test.', modules: 2, notices: [], related: { tools: [] } };

function lessonSource(n, withTax) {
  var c = {
    course: TOPIC, module: n,
    title: 'Fixture ' + n,
    sub: 'A fixture module.',
    description: 'Fixture module ' + n + ' for the free series test.',
    next: 'Next: nothing.',
    inputs: withTax ? { two: 2 } : { a: 3, b: 4 },
    results: withTax ? { doubled: { is: 'allowance * two', as: 'gbp' } } : { sum: { is: 'a + b', as: 'int' } },
    problem: ['A problem. The answer is in section 1.'],
    one: 'One sentence.',
    outcomes: ['Work it out.'],
    why: 'Because.',
    sections: [{ title: 'The sum', body: [
      withTax ? 'The allowance is {{allowance|gbp}}, and twice it is {{doubled}}.' : 'Three and four make {{sum}}.',
      { recap: ['Done.'] }
    ] }]
  };
  if (withTax) c.tax = { allowance: 'incomeTax.personalAllowance' };
  return "'use strict';\nmodule.exports = " + JSON.stringify(c, null, 2) + ';\n';
}
function writeModule(n, withTax) {
  fs.mkdirSync(path.join(contentDir, TOPIC), { recursive: true });
  fs.writeFileSync(path.join(contentDir, TOPIC, (n < 10 ? '0' : '') + n + '.js'), lessonSource(n, withTax));
}
function removeModule(n) { fs.unlinkSync(path.join(contentDir, TOPIC, (n < 10 ? '0' : '') + n + '.js')); }

var empty = path.join(tmp, 'none');
fs.mkdirSync(empty);
var entries = function () { return index.list({ academy: empty, everyday: contentDir }); };
var ctx = builder.context();
ctx.everyday = { fixture: topic };
// The payment-link host, read from pricing.js, so this file types no payment link (test-pay-links.js).
var PAY_HOST = new URL(ctx.pricing.links.annual).hostname;
var quietly = function (fn) {
  var err = console.error; var lines = [];
  console.error = function (m) { lines.push(String(m)); };
  try { return { status: fn(), errors: lines }; } finally { console.error = err; }
};
var buildLessons = function () { return quietly(function () { return builder.run({ root: siteRoot, entries: entries(), ctx: ctx, quiet: true }); }); };
var buildTopics = function (check) { return quietly(function () { return everyday.run({ root: siteRoot, entries: entries(), topics: [topic], ctx: ctx, check: !!check, quiet: true }); }); };
var read = function (rel) { return fs.readFileSync(path.join(siteRoot, rel), 'utf8'); };
var topicPage = 'everyday/' + TOPIC + '/index.html';

try {
  writeModule(1, false);
  writeModule(2, true);

  // The index puts them in the everyday series.
  var list = entries();
  assert.deepStrictEqual(list.map(function (e) { return [e.series, e.course, e.module, e.page, e.url]; }), [
    ['everyday', TOPIC, 1, 'everyday/fixture/module-1/index.html', '/everyday/fixture/module-1/'],
    ['everyday', TOPIC, 2, 'everyday/fixture/module-2/index.html', '/everyday/fixture/module-2/']
  ], 'the index lists everyday content files under everyday/');

  // The lesson pages.
  var built = buildLessons();
  assert.strictEqual(built.status, 0, 'the fixture lessons build: ' + built.errors.join('; '));
  [1, 2].forEach(function (n) {
    var html = read('everyday/fixture/module-' + n + '/index.html');
    ['lesson-buy', PAY_HOST, 'locked', 'pricing.js', 'mw-buy-section', 'data-link='].forEach(function (s) {
      assert.strictEqual(html.indexOf(s), -1, 'module ' + n + ': no "' + s + '"');
    });
    assert.ok(html.indexOf('<main class="lesson" data-series="free" data-course="fixture" data-module="' + n + '">') !== -1, 'module ' + n + ': <main> is open and marked free');
    assert.ok(html.indexOf('<div class="kicker"><a href="/everyday/fixture/">Fixture maths</a> · Module ' + n + '</div>') !== -1, 'module ' + n + ': the kicker links to the topic');
    assert.ok(html.indexOf('<script src="/auth/mw-auth.js"></script>') !== -1 && html.indexOf('<script src="/assets/lesson.js"></script>') !== -1, 'module ' + n + ': the top bar and lesson.js');
    var ld = JSON.parse(/<script type="application\/ld\+json">\n([^\n]*)\n<\/script>/.exec(html)[1]);
    assert.strictEqual(ld.isAccessibleForFree, true, 'module ' + n + ': JSON-LD free');
    assert.ok(!ld.hasPart && !ld.isPartOf.offers && ld.isPartOf.isAccessibleForFree === true && ld.isPartOf.url === 'https://mathswins.co.uk/everyday/fixture/', 'module ' + n + ': part of a free course with no offer');
    assert.deepStrictEqual(partialsGen.lint(html, ctx.partials, 'everyday/fixture/module-' + n + '/index.html'), [], 'module ' + n + ': partials and lint');
  });
  // The tax figure, named by path, comes from the table.
  var T = ctx.tax.incomeTax.personalAllowance;
  var gbp = function (v) { return '£' + String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var m2 = read('everyday/fixture/module-2/index.html');
  assert.ok(m2.indexOf('The allowance is ' + gbp(T) + ', and twice it is ' + gbp(2 * T) + '.') !== -1, 'the tax figure and a sum over it appear');
  // A tax figure also typed as an input is refused, as for an article.
  var both = builder.load(list[1]); both = Object.assign({}, both, { inputs: Object.assign({ allowance: 1 }, both.inputs) });
  assert.throws(function () { builder.render(both, list[1], ctx); }, /both typed in inputs and named under tax/, 'a tax figure typed as an input is refused');
  var stale = Object.assign({}, builder.load(list[1]), { taxYear: '2019/20' });
  assert.throws(function () { builder.render(stale, list[1], ctx); }, /tax table is for/, 'a taxYear the table has moved past is refused');

  // The topic page: written when modules 1..N all exist, and check mode agrees.
  var t1 = buildTopics();
  assert.strictEqual(t1.status, 0, 'the complete topic builds: ' + t1.errors.join('; '));
  var page = read(topicPage);
  assert.ok(page.indexOf(everyday.GENERATED) !== -1, 'the topic page says it is generated');
  [1, 2].forEach(function (n) { assert.ok(page.indexOf('<a class="mc" data-module="' + n + '" href="/everyday/fixture/module-' + n + '/">') !== -1, 'the topic page links module ' + n); });
  ['locked', 'pricing.js', PAY_HOST, 'data-price='].forEach(function (s) { assert.strictEqual(page.indexOf(s), -1, 'topic page: no "' + s + '"'); });
  assert.deepStrictEqual(partialsGen.lint(page, ctx.partials, topicPage), [], 'topic page: partials and lint');
  assert.strictEqual(buildTopics(true).status, 0, 'check mode passes on the written page');
  fs.writeFileSync(path.join(siteRoot, topicPage), page.replace('Fixture maths', 'Edited by hand'));
  assert.strictEqual(buildTopics(true).status, 1, 'check mode fails on a hand-edited topic page');
  assert.strictEqual(buildTopics().status, 0, 'and the build puts it right');

  // A partial topic (module 2 of 3 missing) fails, and writes nothing.
  topic.modules = 3;
  writeModule(3, false);
  removeModule(2);
  fs.writeFileSync(path.join(siteRoot, topicPage), 'hand-written');
  var partial = buildTopics();
  assert.strictEqual(partial.status, 1, 'a topic with module 2 of 3 missing fails the build');
  assert.ok(partial.errors.some(function (e) { return /module 2 of 3 has no content file/.test(e); }), 'and says which module is missing');
  assert.strictEqual(read(topicPage), 'hand-written', 'a partial topic does not overwrite the page');

  // A module numbered beyond N fails, in the topic build and the lesson build.
  writeModule(2, true);
  writeModule(4, false);
  var beyond = buildTopics();
  assert.strictEqual(beyond.status, 1, 'a module beyond the declared count fails the topic build');
  assert.ok(beyond.errors.some(function (e) { return /module 4 is beyond the 3 modules/.test(e); }), 'and says which');
  assert.strictEqual(buildLessons().status, 1, 'and the lesson build');
  removeModule(4);
  removeModule(3);
  removeModule(2);
  topic.modules = 2;

  // A topic with no content files leaves its hand-written page alone.
  removeModule(1);
  fs.writeFileSync(path.join(siteRoot, topicPage), 'hand-written');
  assert.strictEqual(buildTopics().status, 0, 'a topic with no content builds nothing');
  assert.strictEqual(read(topicPage), 'hand-written', 'and leaves its hand-written page');
  // ...but a generated page left with no content behind it fails.
  fs.writeFileSync(path.join(siteRoot, topicPage), everyday.GENERATED + ' -->');
  assert.strictEqual(buildTopics().status, 1, 'a generated topic page with no content files fails');

  // A content folder for an undeclared topic fails.
  fs.mkdirSync(path.join(contentDir, 'nowhere'));
  fs.writeFileSync(path.join(contentDir, 'nowhere', '01.js'), lessonSource(1, false).replace('"course": "fixture"', '"course": "nowhere"'));
  fs.writeFileSync(path.join(siteRoot, topicPage), 'hand-written');
  assert.strictEqual(buildTopics().status, 1, 'content for a topic everyday.js does not declare fails');
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}

// --- The real site -----------------------------------------------------------
// No topic has content yet, so every topic page is still the hand-written one.
assert.strictEqual(everyday.run({ check: true, quiet: true }), 0, 'the real topics pass the check');

console.log('test-everyday: the ten topics are declared; a free topic builds open lesson pages with tax figures by path, and its topic page only when every module exists');
