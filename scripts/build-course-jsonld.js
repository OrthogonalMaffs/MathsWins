#!/usr/bin/env node
/* Generates each course page's Course JSON-LD block from assets/pricing.js.
 *
 * Crawlers cannot read prices filled in by script, so each course page carries
 * its name, description and entry price in a <script type="application/ld+json">
 * in its <head>. This script writes that block into academy/<slug>/index.html
 * between the COURSE-JSONLD markers, from the course's name, desc and lowest
 * tier price. Never edit the generated block by hand: change pricing.js and run
 *
 *   node scripts/build-course-jsonld.js           rewrite the pages
 *   node scripts/build-course-jsonld.js --check   exit 1 if a page is out of date
 *
 * scripts/build.js runs this with the other generators.
 */
'use strict';
var fs = require('fs');
var path = require('path');
var cards = require('./build-course-cards.js');
var titleCase = cards.titleCase;

var ROOT = path.join(__dirname, '..');
var START = '<!-- COURSE-JSONLD:START generated from assets/pricing.js by scripts/build-course-jsonld.js; do not edit by hand -->';
var END = '<!-- COURSE-JSONLD:END -->';

function pageFile(slug) { return 'academy/' + slug + '/index.html'; }

// The course's entry price: its lowest tier, with two decimals.
function lowestPrice(c) {
  return Math.min.apply(null, Object.keys(c.tiers).map(function (t) { return c.tiers[t]; })).toFixed(2);
}

// The Course object for one course.
function courseData(c) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: titleCase(c.name),
    description: c.desc,
    provider: { '@type': 'Organization', name: 'MathsWins', url: 'https://mathswins.co.uk' },
    offers: { '@type': 'Offer', price: lowestPrice(c), priceCurrency: 'GBP' },
    educationalLevel: 'Adult Education',
    hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online', courseWorkload: 'Self-paced' }
  };
}

// The <script> block. JSON.stringify always gives valid JSON; "<" is escaped so
// no text in pricing.js can close the script element.
function renderBlock(c) {
  return '<script type="application/ld+json">\n' + JSON.stringify(courseData(c)).replace(/</g, '\\u003c') + '\n</script>';
}

// Returns `html` with the block between the markers replaced.
function applyToHtml(html, c) {
  var a = html.indexOf(START);
  var b = html.indexOf(END);
  if (a === -1 || b === -1 || b < a || html.indexOf(START, a + 1) !== -1 || html.indexOf(END, b + 1) !== -1) {
    throw new Error(pageFile(c.slug) + ': expected exactly one COURSE-JSONLD:START / COURSE-JSONLD:END pair');
  }
  return html.slice(0, a) + START + '\n' + renderBlock(c) + '\n' + html.slice(b);
}

function main(argv) {
  var check = argv.indexOf('--check') !== -1;
  var P = cards.loadPrices();
  var stale = [];
  P.courses.forEach(function (c) {
    var file = path.join(ROOT, pageFile(c.slug));
    var before = fs.readFileSync(file, 'utf8');
    var after = applyToHtml(before, c);
    if (after === before) return;
    stale.push(pageFile(c.slug));
    if (!check) fs.writeFileSync(file, after);
  });
  if (check && stale.length) {
    console.error('Course JSON-LD is out of date in: ' + stale.join(', '));
    console.error('Run: node scripts/build-course-jsonld.js   and commit the result.');
    return 1;
  }
  console.log(check ? 'Course JSON-LD matches assets/pricing.js.' : (stale.length ? 'Updated: ' + stale.join(', ') : 'Course JSON-LD already up to date.'));
  return 0;
}

module.exports = { START: START, END: END, pageFile: pageFile, lowestPrice: lowestPrice, courseData: courseData, renderBlock: renderBlock, applyToHtml: applyToHtml };

if (require.main === module) process.exit(main(process.argv.slice(2)));
