#!/usr/bin/env node
/* Writes every Stripe Payment Link into the pages from assets/pricing.js.
 *
 * A payment link is an <a> with data-link="<key>", where key is `annual`,
 * `lifetime` or `<slug>.<tier>`. This script sets the href of every such link
 * to the URL pricing.js holds for that key (P.links, or the course's `links`),
 * so a link is written in one place. Never edit such an href by hand: change
 * pricing.js and run
 *
 *   node scripts/build-pay-links.js           rewrite the pages
 *   node scripts/build-pay-links.js --check   exit 1 if a page is out of date
 *
 * Both modes fail on a data-link key pricing.js does not have, and on an <a>
 * whose href is a buy.stripe.com link but which carries no data-link.
 * scripts/build.js runs this with the other generators; the pages walked are
 * the ones build-partials.js walks.
 */
'use strict';
var fs = require('fs');
var path = require('path');
var cards = require('./build-course-cards.js');
var partialsGen = require('./build-partials.js');

var ROOT = path.join(__dirname, '..');

// The URL pricing.js holds for a data-link key, or null for an unknown key.
function resolve(P, key) {
  if (key === 'annual' || key === 'lifetime') return (P.links && P.links[key]) || null;
  var dot = key.indexOf('.');
  if (dot === -1) return null;
  var c = P.course(key.slice(0, dot)), tier = key.slice(dot + 1);
  if (!c || !Object.prototype.hasOwnProperty.call(c.tiers, tier)) return null;
  return (c.links && Object.prototype.hasOwnProperty.call(c.links, tier) && c.links[tier]) || null;
}

// Returns { html, problems }: html with every tagged link's href set from P.
function applyToHtml(html, P, file) {
  var problems = [];
  var out = html.replace(/<a\b[^>]*>/gi, function (tag) {
    var key = /\sdata-link="([^"]*)"/.exec(tag);
    var href = /\shref="([^"]*)"/.exec(tag);
    if (!key) {
      if (href && /buy\.stripe\.com/i.test(href[1])) problems.push(file + ': a payment link with no data-link: ' + tag);
      return tag;
    }
    var url = resolve(P, key[1]);
    if (!url) { problems.push(file + ': data-link="' + key[1] + '" has no link in assets/pricing.js'); return tag; }
    if (!href) { problems.push(file + ': data-link="' + key[1] + '" on an <a> with no href'); return tag; }
    return tag.replace(href[0], ' href="' + url + '"');
  });
  return { html: out, problems: problems };
}

function main(argv) {
  var check = argv.indexOf('--check') !== -1;
  var P = cards.loadPrices();
  var stale = [], problems = [];
  partialsGen.listPages().forEach(function (file) {
    var full = path.join(ROOT, file);
    var before = fs.readFileSync(full, 'utf8');
    var r = applyToHtml(before, P, file);
    problems = problems.concat(r.problems);
    if (r.html !== before) { stale.push(file); if (!check) fs.writeFileSync(full, r.html); }
  });
  problems.forEach(function (p) { console.error(p); });
  if (check && stale.length) {
    console.error('Payment links are out of date in: ' + stale.join(', '));
    console.error('Run: node scripts/build.js   and commit the result.');
  }
  if (problems.length || (check && stale.length)) return 1;
  console.log(check ? 'Payment links match assets/pricing.js.' : (stale.length ? 'Updated payment links in: ' + stale.join(', ') : 'Already up to date.'));
  return 0;
}

module.exports = { resolve: resolve, applyToHtml: applyToHtml };

if (require.main === module) process.exit(main(process.argv.slice(2)));
