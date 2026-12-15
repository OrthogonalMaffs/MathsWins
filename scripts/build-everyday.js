#!/usr/bin/env node
/* Writes the topic page of each free-series topic, everyday/<topic>/index.html:
 * the topic's name and description from scripts/data/everyday.js, then one card
 * per module, each a crawlable link to its lesson page (built by
 * scripts/build-lessons.js from scripts/data/everyday/<topic>/<NN>.js).
 *
 * A topic is never published half-rebuilt. For each topic in everyday.js:
 *   - no content files: nothing is written, and the topic's hand-written page
 *     stays as it is;
 *   - content files for exactly modules 1..N, N being the topic's `modules`:
 *     the topic page is written, replacing the hand-written one;
 *   - anything else (a module missing, or numbered beyond N): the build fails.
 * A content folder for a topic everyday.js does not declare also fails.
 *
 *   node scripts/build-everyday.js           write the pages
 *   node scripts/build-everyday.js --check   exit 1 if a page is out of date or a topic is incomplete
 *
 * Never edit a generated topic page by hand. scripts/build.js runs this after
 * build-lessons.js and before the partials and sitemap generators.
 */
'use strict';
var fs = require('fs');
var path = require('path');
var index = require('./lessons-index.js');
var lessons = require('./build-lessons.js');
var articles = require('./build-articles.js');
var partialsGen = require('./build-partials.js');
var taxFigures = require('./tax-figures.js');
var TOPICS = require('./data/everyday.js');

var ROOT = index.ROOT;
var SITE = 'https://mathswins.co.uk';
var esc = lessons.esc;
var GENERATED = '<!-- Built by scripts/build-everyday.js';

// Problems with a topic's set of content files: empty when it is exactly
// modules 1..topic.modules.
function setProblems(topic, entries) {
  var have = entries.map(function (e) { return e.module; });
  var out = [];
  for (var n = 1; n <= topic.modules; n++) {
    if (have.indexOf(n) === -1) out.push('module ' + n + ' of ' + topic.modules + ' has no content file');
  }
  have.forEach(function (n) {
    if (!(n >= 1 && n <= topic.modules)) out.push('module ' + n + ' is beyond the ' + topic.modules + ' modules declared in scripts/data/everyday.js');
  });
  return out;
}

function render(topic, entries, ctx) {
  var page = 'everyday/' + topic.slug + '/index.html';
  var url = SITE + '/everyday/' + topic.slug + '/';
  var title = topic.title + ' | MathsWins';
  if (title.length >= 60) throw new Error(page + ': title is ' + title.length + ' characters; it must be under 60');
  if (!topic.description || topic.description.length >= 155) throw new Error(page + ': description must be present and under 155 characters');

  var cards = entries.map(function (e) {
    var l = taxFigures.withTax(lessons.load(e), ctx.tax);
    var r = lessons.renderer(l, lessons.compute(l));
    return '<a class="mc" data-module="' + e.module + '" href="' + e.url + '"><span class="mc-n" aria-hidden="true">' + e.module + '</span>' +
      '<span class="mn">' + r.fill(l.title) + '</span><span class="md">' + esc(l.description) + '</span><span class="mq">Module ' + e.module + '</span></a>';
  });

  var ld = {
    '@context': 'https://schema.org', '@type': 'Course',
    name: topic.title, description: topic.description, url: url, inLanguage: 'en-GB', isAccessibleForFree: true,
    provider: { '@type': 'Organization', name: 'MathsWins', url: SITE }
  };
  var marker = function (n) { return partialsGen.open(n) + '\n' + partialsGen.close(n) + '\n'; };

  var html = '<!DOCTYPE html>\n<html lang="en-GB">\n<head>\n<meta charset="UTF-8">\n' +
    '<meta name="viewport" content="width=device-width, initial-scale=1.0">\n' +
    '<title>' + esc(title) + '</title>\n' +
    '<meta name="description" content="' + esc(topic.description) + '">\n' +
    '<link rel="canonical" href="' + url + '">\n' +
    '<meta property="og:title" content="' + esc(topic.title) + '">\n' +
    '<meta property="og:description" content="' + esc(topic.description) + '">\n' +
    '<meta property="og:type" content="website">\n' +
    '<meta property="og:url" content="' + url + '">\n' +
    '<meta property="og:image" content="' + SITE + '/assets/og-image.png">\n' +
    '<meta name="twitter:card" content="summary_large_image">\n' +
    '<script type="application/ld+json">\n' + JSON.stringify(ld).replace(/</g, '\\u003c') + '\n</script>\n' +
    marker('fonts').trimEnd() + '\n' +
    '<link rel="stylesheet" href="/assets/content.css">\n' +
    marker('analytics') +
    '</head>\n' +
    '<body class="fs fs-page fs-course">\n' +
    GENERATED + ' from scripts/data/everyday.js and scripts/data/everyday/' + topic.slug + '/. Do not edit by hand. -->\n' +
    '<a class="fs-skip" href="#main">Skip to content</a>\n' +
    '<div class="fs-site">\n<main id="main">\n' +
    '<div class="fs-head t-lime">\n' +
    '<p class="fs-crumbs"><a href="/everyday/">Everyday Maths</a><span aria-hidden="true">/</span><span>' + esc(topic.title) + '</span></p>\n' +
    '<h1>' + esc(topic.title) + '</h1>\n' +
    '<p>' + esc(topic.description) + '</p>\n' +
    '<p>Every module is free. Each ends with questions that are marked as you go.</p>\n' +
    '<p class="fs-start"><a class="fs-btn" href="' + entries[0].url + '">Start module 1</a></p>\n' +
    '</div>\n\n' +
    '<h2 class="fs-band">Modules</h2>\n<div class="fs-lessons">\n' + cards.join('\n') + '\n</div>\n' +
    '</main>\n' +
    articles.relatedTiles({ related: topic.related || {} }, ctx.pricing) +
    (topic.notices || []).map(marker).join('') +
    marker('site-footer') +
    '</div>\n' +
    marker('cookie-banner') +
    // The top bar and sign-in, as on every page (auth-flow.md). A free topic needs no pricing.js.
    '<script src="/auth/mw-auth.js"></script>\n' +
    '</body>\n</html>\n';
  return partialsGen.applyToHtml(html, ctx.partials, page);
}

// Writes (or, with `check`, compares) every complete topic's page under `root`.
// Options default to the repo's own topics, lessons and root; scripts/test-everyday.js
// passes a temporary folder.
function run(opts) {
  var check = !!opts.check, root = opts.root || ROOT;
  var topics = opts.topics || TOPICS;
  var entries = (opts.entries || index.list()).filter(function (e) { return e.series === 'everyday'; });
  var ctx = opts.ctx || lessons.context();
  var problems = [], stale = [], written = 0;

  var declared = {};
  topics.forEach(function (t) { declared[t.slug] = t; });
  entries.forEach(function (e) {
    if (!Object.prototype.hasOwnProperty.call(declared, e.course)) problems.push(e.page + ': topic "' + e.course + '" is not in scripts/data/everyday.js');
  });

  topics.forEach(function (topic) {
    var mine = entries.filter(function (e) { return e.course === topic.slug; });
    var page = 'everyday/' + topic.slug + '/index.html';
    var file = path.join(root, page);
    var before = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
    if (!mine.length) {
      // Not rebuilt yet: the hand-written page stays. A generated page with no content behind it is stale.
      if (before !== null && before.indexOf(GENERATED) !== -1) problems.push(page + ': written by build-everyday.js, but the topic has no content files');
      return;
    }
    var bad = setProblems(topic, mine);
    if (bad.length) { bad.forEach(function (p) { problems.push(page + ': ' + p + '; a topic is published only with all its modules'); }); return; }
    var html;
    try { html = render(topic, mine, ctx); } catch (e) { problems.push(e.message); return; }
    written++;
    if (before === html) return;
    stale.push(page);
    if (!check) { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, html); }
  });

  problems.forEach(function (p) { console.error(p); });
  if (problems.length) return 1;
  if (check && stale.length) {
    console.error('Everyday topic pages are out of date: ' + stale.join(', '));
    console.error('Run: node scripts/build.js   and commit the result.');
    return 1;
  }
  if (!opts.quiet) console.log(check ? 'Everyday topic pages match (' + written + ' built from content, ' + (topics.length - written) + ' still hand-written).' : (stale.length ? 'Updated: ' + stale.join(', ') : 'Already up to date.'));
  return 0;
}

function main(argv) {
  return run({ check: argv.indexOf('--check') !== -1 });
}

module.exports = { run: run, render: render, setProblems: setProblems, GENERATED: GENERATED };

if (require.main === module) process.exit(main(process.argv.slice(2)));
