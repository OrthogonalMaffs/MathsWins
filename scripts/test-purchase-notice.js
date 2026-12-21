#!/usr/bin/env node
/* One purchase notice wherever something is bought.
 *
 * The notice is scripts/partials/purchase-notice.html, written between
 * <!-- gen:purchase-notice --> markers by scripts/build-partials.js (and by
 * scripts/build-lessons.js for a lesson's buy panel). This test fails if
 *   1. the partial is not the agreed wording (Jon, 21 Dec 2026);
 *   2. any page has a #mw-buy-section or #mw-premium-section that does not
 *      hold the notice;
 *   3. any page with a Payment Link (an <a data-link>) carries no notice;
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

var pages = partialsGen.listPages(), sections = 0, buyPages = 0;
pages.forEach(function (page) {
  var html = read(page);
  ['mw-buy-section', 'mw-premium-section'].forEach(function (id) {
    if (html.split('id="' + id + '"').length > 2) failures.push(page + ': more than one #' + id);
    var el = element(html, id);
    if (el === null) return;
    sections++;
    if (el.indexOf(block) === -1) failures.push(page + ': #' + id + ' has no purchase notice');
  });
  if (/<a\b[^>]*\bdata-link="/.test(html)) {
    buyPages++;
    if (html.indexOf(block) === -1) failures.push(page + ': has a Payment Link but no purchase notice');
  }
});

// The account page draws its upgrade banner in script: it takes the notice from
// a template filled from the partial, never from typed text.
var account = read('account/index.html'), tpl = element(account, 'mw-purchase-notice');
if (!tpl || !/^<template\b/.test(tpl) || tpl.indexOf(block) === -1) failures.push('account/index.html: needs <template id="mw-purchase-notice"> holding the purchase notice');
var render = account.slice(account.indexOf('function renderUpgradeBanner'), account.indexOf('function renderAndLoad'));
if (render.indexOf("getElementById('mw-purchase-notice')") === -1) failures.push('account/index.html: the upgrade banner does not add the notice from its template');
if (account.split('14-day right to cancel').length - 1 !== 1) failures.push('account/index.html: the notice\'s words should appear once, in the template');

if (sections < 13) failures.push('expected the buy sections of every course page and lesson and the Academy hub; found ' + sections);

if (failures.length) {
  console.error('Purchase notice:\n  ' + failures.join('\n  '));
  process.exit(1);
}
console.log('purchase notice: in all ' + sections + ' buy sections, on all ' + buyPages + ' pages with a Payment Link, and in the account page\'s upgrade banner');
