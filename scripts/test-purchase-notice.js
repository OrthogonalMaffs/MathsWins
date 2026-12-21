#!/usr/bin/env node
/* One purchase notice wherever something is bought.
 *
 * The notice is scripts/partials/purchase-notice.html, written between
 * <!-- gen:purchase-notice --> markers by scripts/build-partials.js (and by
 * scripts/build-lessons.js for a lesson's buy panel). The notice goes with
 * every payment link, wherever the link sits, so this test reads the links,
 * not the kinds of section. It fails if
 *   1. the partial is not the agreed wording (Jon, 21 Dec 2026);
 *   2. any Payment Link on any page (an <a> with data-link, or to the
 *      Payment Links' host in assets/pricing.js) is not inside a buy box: the #mw-buy-section or
 *      #mw-premium-section around it, which mw-auth.js keeps behind sign-in;
 *   3. a link's buy box does not hold the notice;
 *   4. the account page's upgrade banner does not take the notice from the
 *      page's template, filled from the same partial.
 *
 *   node scripts/test-purchase-notice.js
 */
'use strict';
var fs = require('fs');
var path = require('path');
var partialsGen = require('./build-partials.js');

var ROOT = path.join(__dirname, '..');
var read = function (rel) { return fs.readFileSync(path.join(ROOT, rel), 'utf8'); };
var failures = [];

var WORDING = 'Access starts straight away. By buying, you agree to the <a href="/terms/">Terms</a> and accept that you lose the 14-day right to cancel once access begins. Faulty content is still put right or refunded.';
var notice = partialsGen.loadPartials()['purchase-notice'];
if (!notice) failures.push('scripts/partials/purchase-notice.html is missing');
else if (notice.indexOf(WORDING) === -1) failures.push('the purchase notice is not the agreed wording');
var block = '<!-- gen:purchase-notice -->\n' + notice + '\n<!-- /gen:purchase-notice -->';

// The element with this id, from its opening tag to its matching close.
function element(html, id) {
  var at = html.indexOf('id="' + id + '"');
  if (at === -1) return null;
  var start = html.lastIndexOf('<', at), tag = /^<([a-z]+)/.exec(html.slice(start))[1];
  var re = new RegExp('<' + tag + '\\b|</' + tag + '>', 'g'), depth = 0, m;
  re.lastIndex = start;
  while ((m = re.exec(html))) {
    depth += m[0].charAt(1) === '/' ? -1 : 1;
    if (depth === 0) return html.slice(start, re.lastIndex);
  }
  return html.slice(start);
}

var BOXES = ['mw-buy-section', 'mw-premium-section'];
var LINK = /<a\b[^>]*>/g;
// A Payment Link: an <a> with data-link, or any <a> whose href is on the host of the links in
// assets/pricing.js (so a typed link without data-link is caught too).
var LINKS = require('./build-course-cards.js').loadPrices().links;
var HOSTS = Object.keys(LINKS).map(function (k) { return new URL(LINKS[k]).origin + '/'; }).filter(function (h, i, a) { return a.indexOf(h) === i; });
var isPaymentLink = function (tag) {
  var href = (/\bhref="([^"]*)"/.exec(tag) || [])[1] || '';
  return /\bdata-link="/.test(tag) || HOSTS.some(function (h) { return href.indexOf(h) === 0; });
};

var pages = partialsGen.listPages(), links = 0, linkPages = 0, boxes = 0;
pages.forEach(function (page) {
  var html = read(page), m;
  // The buy boxes on the page, each as [start, end) of its element.
  var spans = BOXES.map(function (id) {
    if (html.split('id="' + id + '"').length > 2) failures.push(page + ': more than one #' + id);
    var el = element(html, id);
    if (el === null) return null;
    boxes++;
    var start = html.indexOf(el);
    return { id: id, start: start, end: start + el.length, notice: el.indexOf(block) !== -1 };
  }).filter(Boolean);
  var here = 0;
  LINK.lastIndex = 0;
  while ((m = LINK.exec(html))) {
    if (!isPaymentLink(m[0])) continue;
    here++;
    var box = spans.filter(function (s) { return m.index > s.start && m.index < s.end; })[0];
    var what = page + ': the Payment Link ' + (/data-link="([^"]*)"/.exec(m[0]) || [, m[0]])[1];
    if (!box) failures.push(what + ' is outside a buy box (#' + BOXES.join(' or #') + '), so it has no purchase notice and no sign-in gate');
    else if (!box.notice) failures.push(what + ' is in #' + box.id + ', which has no purchase notice');
  }
  links += here;
  if (here) linkPages++;
});

// The account page draws its upgrade banner in script: it takes the notice from
// a template filled from the partial, never from typed text.
var account = read('account/index.html'), tpl = element(account, 'mw-purchase-notice');
if (!tpl || !/^<template\b/.test(tpl) || tpl.indexOf(block) === -1) failures.push('account/index.html: needs <template id="mw-purchase-notice"> holding the purchase notice');
var render = account.slice(account.indexOf('function renderUpgradeBanner'), account.indexOf('function renderAndLoad'));
if (render.indexOf("getElementById('mw-purchase-notice')") === -1) failures.push('account/index.html: the upgrade banner does not add the notice from its template');
if (account.split('14-day right to cancel').length - 1 !== 1) failures.push('account/index.html: the notice\'s words should appear once, in the template');

if (linkPages < 13) failures.push('expected Payment Links on every course page and lesson and the Academy hub; found them on ' + linkPages + ' pages');

if (failures.length) {
  console.error('Purchase notice:\n  ' + failures.join('\n  '));
  process.exit(1);
}
console.log('purchase notice: all ' + links + ' Payment Links on ' + linkPages + ' pages sit in a buy box with the notice (' + boxes + ' boxes), and the account page\'s upgrade banner takes it from its template');
