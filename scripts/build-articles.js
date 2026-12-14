#!/usr/bin/env node
/* Builds one page per article: scripts/data/articles/<slug>.js becomes
 * learn/<slug>/index.html.
 *
 * Articles are built the way lessons are (scripts/build-lessons.js), and with
 * its code: the same {{name|format}} placeholders, the same formats, the same
 * blocks and maths boxes. The content file holds the words, the inputs of each
 * example and the sources; this script supplies the head (title, meta,
 * canonical, Open Graph, Article and FAQPage JSON-LD), the shared stylesheets,
 * the page partials (the notices an article carries are listed in
 * build-partials.js PAGE_PARTIALS, as for every page), the sources list, the
 * related links (course lines from assets/pricing.js, tool lines from
 * scripts/data/tools.js) and every number that is the result of a sum.
 * Tax figures are never typed: an article names them under `tax`, as paths
 * into /assets/tax-rates.js, and they arrive as inputs.
 * The standard and the content format: .claude/rules/article-standard.md.
 *
 *   node scripts/build-articles.js           write the pages
 *   node scripts/build-articles.js --check   exit 1 if a page is out of date
 *
 * Never edit a built article page by hand. scripts/build.js runs this before
 * the partials and sitemap generators.
 */
'use strict';
var fs = require('fs');
var path = require('path');
var vm = require('vm');
var lessons = require('./build-lessons.js');
var partialsGen = require('./build-partials.js');
var toolsData = require('./data/tools.js');

var ROOT = path.join(__dirname, '..');
var SITE = 'https://mathswins.co.uk';
var DIR = path.join(ROOT, 'scripts', 'data', 'articles');
var esc = lessons.esc;

// ---------------------------------------------------------------------------
// The articles, and the data they draw on
// ---------------------------------------------------------------------------

function list() {
  if (!fs.existsSync(DIR)) return [];
  return fs.readdirSync(DIR).filter(function (f) { return /^[a-z0-9-]+\.js$/.test(f); }).sort().map(function (f) {
    var slug = f.replace(/\.js$/, '');
    return { slug: slug, source: path.join(DIR, f), page: 'learn/' + slug + '/index.html', url: '/learn/' + slug + '/' };
  });
}

function load(entry) {
  delete require.cache[require.resolve(entry.source)];
  return require(entry.source);
}

// /assets/tax-rates.js, run as the browser runs it, for window.MW_TAX.
function loadTax() {
  var sandbox = { window: {}, document: undefined };
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'assets', 'tax-rates.js'), 'utf8'), sandbox);
  if (!sandbox.window.MW_TAX) throw new Error('assets/tax-rates.js did not set window.MW_TAX');
  return sandbox.window.MW_TAX;
}

function taxValue(T, p) {
  var v = p.split('.').reduce(function (o, k) { return o == null ? undefined : o[k]; }, T);
  if (typeof v !== 'number') throw new Error('tax figure "' + p + '" is not a number in assets/tax-rates.js');
  return v;
}

// The inputs an article's sums use: its own, plus each tax figure it names.
// A name may not be both typed and taken from the tax table.
function withTax(article, T) {
  // An article whose other figures belong to one tax year (pay scales, prices)
  // says so; when the tax table moves to a new year the build stops, so the
  // article is brought up to date instead of mixing two years.
  if (article.taxYear && article.taxYear !== T.year) throw new Error('the tax table is for ' + T.year + ' but this article\'s other figures are for ' + article.taxYear + ': update its figures and taxYear');
  var inputs = Object.assign({}, article.inputs || {});
  Object.keys(article.tax || {}).forEach(function (name) {
    if (Object.prototype.hasOwnProperty.call(inputs, name)) throw new Error('"' + name + '" is both typed in inputs and named under tax: take it from the tax table only');
    inputs[name] = taxValue(T, article.tax[name]);
  });
  return Object.assign({}, article, { inputs: inputs, results: article.results || {} });
}

// ---------------------------------------------------------------------------
// Citations: ^[key] in any text becomes a numbered link to the source list
// ---------------------------------------------------------------------------

var CITE = /\^\[([a-z0-9-]+)\]/g;

// The order sources are first cited in; every source must be cited, and every
// citation must name a source.
function citationOrder(article) {
  var order = [];
  JSON.stringify(article, function (k, v) {
    if (typeof v === 'string') v.replace(CITE, function (m, key) { if (order.indexOf(key) === -1) order.push(key); return m; });
    return v;
  });
  var sources = article.sources || {};
  order.forEach(function (key) { if (!sources[key]) throw new Error('^[' + key + '] cites a source that is not in sources'); });
  Object.keys(sources).forEach(function (key) {
    if (order.indexOf(key) === -1) throw new Error('source "' + key + '" is never cited');
    var s = sources[key];
    if (!s.title || !s.publisher || !/^https:\/\//.test(s.url || '') || !/^\d{1,2} [A-Z][a-z]+ \d{4}$/.test(s.checked || '')) {
      throw new Error('source "' + key + '" needs a title, a publisher, an https url and the date it was checked ("14 December 2026")');
    }
  });
  return order;
}

function citer(order) {
  return function (text) {
    return text.replace(CITE, function (m, key) {
      var n = order.indexOf(key) + 1;
      return '<sup><a href="#src-' + key + '">' + n + '</a></sup>';
    });
  };
}

// ---------------------------------------------------------------------------
// The page
// ---------------------------------------------------------------------------

function relatedTiles(article, pricing) {
  var rel = article.related || {};
  var tiles = (rel.courses || []).map(function (slug) {
    var c = pricing.course(slug);
    if (!c || !c.tile) throw new Error('related course "' + slug + '" is not in assets/pricing.js with a tile');
    return '<a class="fs-tile" href="/academy/' + esc(slug) + '/"><span class="fs-tile-title">' + esc(lessons.titleCase(c.name)) +
      '</span><span class="fs-tile-desc">' + esc(c.tile) + '</span><span class="fs-tile-foot">Open the course</span></a>';
  }).concat((rel.tools || []).map(function (slug) {
    var t = toolsData.TOOLS.filter(function (x) { return x.slug === slug; })[0];
    if (!t) throw new Error('related tool "' + slug + '" is not in scripts/data/tools.js');
    return '<a class="fs-tile" href="/tools/' + esc(slug) + '/"><span class="fs-tile-title">' + esc(t.title) +
      '</span><span class="fs-tile-desc">' + esc(t.desc) + '</span><span class="fs-tile-foot">Open the tool</span></a>';
  }));
  if (!tiles.length) return '';
  if (tiles.length > 3) throw new Error('at most three related links');
  return '<h2 class="fs-band">More on MathsWins</h2>\n<div class="fs-tiles">\n' + tiles.join('\n') + '\n</div>\n';
}

function render(raw, entry, ctx) {
  if (raw.slug !== entry.slug) throw new Error('slug in the file does not match its name');
  var article = withTax(raw, ctx.tax);
  var nums = lessons.compute(article);
  var order = citationOrder(raw);
  var cite = function (t) { return citer(order)(t).split('{tax year}').join(ctx.tax.year); };
  var r = lessons.renderer(article, nums);
  var f = function (t) { return cite(r.fill(t)); };
  var blocks = function (b) { return cite(r.blocks(b)); };

  var url = SITE + entry.url;
  var title = article.title + ' | MathsWins';
  if (title.length >= 60) throw new Error('title is ' + title.length + ' characters; it must be under 60: ' + title);
  if (!article.description || article.description.length >= 155) throw new Error('description must be present and under 155 characters');
  if (!article.sections || !article.sections.length) throw new Error('an article needs sections');
  if (!/^\d{1,2} [A-Z][a-z]+ \d{4}$/.test(article.checked || '')) throw new Error('checked: the date the article\'s facts were last checked ("14 December 2026")');
  var checkedIso = new Date(article.checked + ' UTC').toISOString().slice(0, 10);

  var plain = function (t) { return f(t).replace(/<sup>[\s\S]*?<\/sup>/g, '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim(); };
  var ld = [{
    '@context': 'https://schema.org', '@type': 'Article',
    headline: article.title, description: article.description, url: url, inLanguage: 'en-GB',
    dateModified: checkedIso, isAccessibleForFree: true,
    author: { '@type': 'Organization', name: 'MathsWins', url: SITE },
    publisher: { '@type': 'Organization', name: 'MathsWins', url: SITE }
  }];
  if (article.faq && article.faq.length) {
    ld.push({
      '@context': 'https://schema.org', '@type': 'FAQPage',
      mainEntity: article.faq.map(function (q) {
        return { '@type': 'Question', name: plain(q.q), acceptedAnswer: { '@type': 'Answer', text: plain(q.a) } };
      })
    });
  }

  var notices = Object.keys(partialsGen.PAGE_PARTIALS).filter(function (n) { return partialsGen.PAGE_PARTIALS[n].indexOf(entry.page) !== -1; });
  var marker = function (n) { return partialsGen.open(n) + '\n' + partialsGen.close(n) + '\n'; };

  var head = '<!DOCTYPE html>\n<html lang="en-GB">\n<head>\n<meta charset="UTF-8">\n' +
    '<meta name="viewport" content="width=device-width, initial-scale=1.0">\n' +
    '<title>' + esc(title) + '</title>\n' +
    '<meta name="description" content="' + esc(article.description) + '">\n' +
    '<link rel="canonical" href="' + url + '">\n' +
    '<meta property="og:title" content="' + esc(article.title) + '">\n' +
    '<meta property="og:description" content="' + esc(article.description) + '">\n' +
    '<meta property="og:type" content="article">\n' +
    '<meta property="og:url" content="' + url + '">\n' +
    '<meta property="og:image" content="' + SITE + '/assets/og-image.png">\n' +
    '<meta name="twitter:card" content="summary_large_image">\n' +
    ld.map(function (d) { return '<script type="application/ld+json">\n' + JSON.stringify(d).replace(/</g, '\\u003c') + '\n</script>\n'; }).join('') +
    marker('fonts').trimEnd() + '\n' +
    '<link rel="stylesheet" href="/assets/maths-box.css">\n' +
    '<link rel="stylesheet" href="/assets/lesson.css">\n' +
    marker('analytics') +
    '</head>\n';

  var sections = article.sections.map(function (s) {
    return '<h2>' + f(s.title) + '</h2>\n' + blocks(s.body);
  }).join('\n\n');

  var faq = article.faq && article.faq.length ? '<h2>Questions people ask</h2>\n' + article.faq.map(function (q) {
    if (!q.q || !q.a) throw new Error('each question needs q and a');
    return '<h3>' + f(q.q) + '</h3>\n<p>' + f(q.a) + '</p>';
  }).join('\n') + '\n\n' : '';

  var sources = order.length ? '<h2>Sources</h2>\n<ol class="sources">\n' + order.map(function (key) {
    var s = raw.sources[key];
    return '<li id="src-' + key + '">' + esc(s.publisher) + ', <a href="' + esc(s.url) + '">' + esc(s.title) + '</a>. Checked ' + esc(s.checked) + '.</li>';
  }).join('\n') + '\n</ol>\n\n' : '';

  var body = '<body class="lesson-page fs">\n' +
    '<!-- Built by scripts/build-articles.js from ' + path.relative(ROOT, entry.source).split(path.sep).join('/') + '. Do not edit by hand. -->\n' +
    '<main class="lesson article">\n\n' +
    '<div class="kicker"><a href="/learn/">Learn</a> · Checked ' + esc(article.checked) + '</div>\n' +
    '<h1>' + f(article.title) + '</h1>\n' +
    '<p class="sub">' + f(article.sub) + '</p>\n\n' +
    (article.one ? r.box('one', lessons.TAGS.one, '<p>' + f(article.one) + '</p>') + '\n\n' : '') +
    sections + '\n\n' +
    faq +
    sources +
    (article.closing ? '<p class="next">' + f(article.closing) + '</p>\n' : '') +
    '</main>\n' +
    relatedTiles(article, ctx.pricing) +
    notices.map(marker).join('') +
    marker('site-footer') +
    marker('cookie-banner') +
    // The top bar and sign-in, as on every page (auth-flow.md); pricing.js first.
    '<script src="/assets/pricing.js"></script>\n' +
    '<script src="/auth/mw-auth.js"></script>\n' +
    '</body>\n</html>\n';

  return partialsGen.applyToHtml(head + body, ctx.partials, entry.page);
}

// ---------------------------------------------------------------------------
// The Learn index: one card per article, between each group's LEARN-CARDS
// markers in learn/index.html, from the article's title, description and hub
// field ({ topic, eyebrow, order }). Never edit a card by hand.
// ---------------------------------------------------------------------------

var HUB = 'learn/index.html';
var TOPICS = ['betting', 'finance', 'crypto'];
function hubStart(t) { return '<!-- LEARN-CARDS:START ' + t + ' generated from scripts/data/articles/ by scripts/build-articles.js; do not edit by hand -->'; }
function hubEnd(t) { return '<!-- LEARN-CARDS:END ' + t + ' -->'; }

function hubCards(articles) {
  var byTopic = {};
  TOPICS.forEach(function (t) { byTopic[t] = []; });
  articles.forEach(function (a) {
    if (!a.hub || TOPICS.indexOf(a.hub.topic) === -1 || !a.hub.eyebrow || typeof a.hub.order !== 'number') throw new Error(a.slug + ': hub needs a topic (' + TOPICS.join(', ') + '), an eyebrow and an order');
    byTopic[a.hub.topic].push(a);
  });
  var out = {};
  TOPICS.forEach(function (t) {
    var list = byTopic[t].sort(function (x, y) { return x.hub.order - y.hub.order; });
    list.forEach(function (a, i) { if (i && list[i - 1].hub.order === a.hub.order) throw new Error(a.slug + ': two articles share hub order ' + a.hub.order + ' in ' + t); });
    out[t] = list.map(function (a) {
      return '<a href="/learn/' + a.slug + '/" class="article-card">\n  <div class="card-eyebrow">' + esc(a.hub.eyebrow) + '</div>\n  <h3>' + esc(a.title) + '</h3>\n  <p>' + esc(a.description) + '</p>\n  <span class="read-more">Read article &rarr;</span>\n</a>';
    }).join('\n\n');
  });
  return out;
}

function hubHtml(html, articles) {
  var cards = hubCards(articles);
  TOPICS.forEach(function (t) {
    var a = html.indexOf(hubStart(t)), b = html.indexOf(hubEnd(t));
    if (a === -1 || b < a || html.indexOf(hubStart(t), a + 1) !== -1) throw new Error(HUB + ': expected exactly one LEARN-CARDS pair for ' + t);
    html = html.slice(0, a) + hubStart(t) + '\n' + cards[t] + '\n' + html.slice(b);
  });
  return html;
}

function context() {
  return { pricing: lessons.context().pricing, partials: partialsGen.loadPartials(), tax: loadTax() };
}

function main(argv) {
  var check = argv.indexOf('--check') !== -1;
  var ctx = context(), stale = [], failed = false;
  var articles = list();
  articles.forEach(function (entry) {
    var html;
    try { html = render(load(entry), entry, ctx); }
    catch (e) { console.error(entry.page + ': ' + e.message); failed = true; return; }
    var file = path.join(ROOT, entry.page);
    var before = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
    if (before === html) return;
    stale.push(entry.page);
    if (!check) { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, html); }
  });
  if (failed) return 1;
  var hubFile = path.join(ROOT, HUB), hubBefore = fs.readFileSync(hubFile, 'utf8'), hubAfter;
  try { hubAfter = hubHtml(hubBefore, articles.map(load)); }
  catch (e) { console.error(e.message); return 1; }
  if (hubAfter !== hubBefore) { stale.push(HUB); if (!check) fs.writeFileSync(hubFile, hubAfter); }
  if (check && stale.length) {
    console.error('Article pages are out of date: ' + stale.join(', '));
    console.error('Run: node scripts/build.js   and commit the result.');
    return 1;
  }
  console.log(check ? 'Article pages match their content files (' + articles.length + ').' : (stale.length ? 'Updated: ' + stale.join(', ') : 'Articles already up to date.'));
  return 0;
}

module.exports = { hubHtml: hubHtml, hubCards: hubCards, HUB: HUB, TOPICS: TOPICS, prepare: function (order, T) { var c = citer(order); return function (t) { return c(t).split('{tax year}').join(T.year); }; }, list: list, load: load, render: render, context: context, withTax: withTax, citationOrder: citationOrder, citer: citer, loadTax: loadTax, CITE: CITE };

if (require.main === module) process.exit(main(process.argv.slice(2)));
