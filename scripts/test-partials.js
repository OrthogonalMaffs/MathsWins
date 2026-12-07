#!/usr/bin/env node
/* Checks the shared partials and the rules around them.
 * Run: node scripts/test-partials.js
 */
'use strict';
var assert = require('assert');
var fs = require('fs');
var path = require('path');
var gen = require('./build-partials.js');

var ROOT = path.join(__dirname, '..');
var partials = gen.loadPartials();
var pages = gen.listPages();

// 1. Every page is up to date, carries each required partial once, and has no
//    analytics or banner code of its own.
assert.ok(pages.length > 60, 'expected the whole site, found ' + pages.length + ' pages');
pages.forEach(function (file) {
  var html = fs.readFileSync(path.join(ROOT, file), 'utf8');
  assert.strictEqual(gen.applyToHtml(html, partials, file), html, file + ' is out of date');
  assert.deepStrictEqual(gen.lint(html, partials, file), [], file + ' breaks a rule');
});

// 2. The analytics partial is consent-first: default denied before config, no storage:'none'.
var a = partials.analytics;
var iDefault = a.indexOf("gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'})");
var iConfig = a.indexOf("gtag('config','G-7GTLYCZMXN'");
assert.ok(iDefault !== -1, 'consent default must deny all four storage types');
assert.ok(iConfig > iDefault, 'consent default must come before config');
assert.ok(!/storage\s*:\s*['"]none['"]/.test(a), "no storage:'none'");
assert.strictEqual((a.match(/G-[A-Z0-9]{6,}/g) || []).filter(function (id) { return id !== 'G-7GTLYCZMXN'; }).length, 0, 'only the live measurement ID');

// 3. The banner grants only on Accept and links to the privacy page.
var b = partials['cookie-banner'];
assert.ok(b.indexOf('href="/privacy/"') !== -1, 'banner links to /privacy/');
assert.strictEqual(b.split("analytics_storage:'granted'").length - 1, 2, 'granted only in acceptCookies and for a stored accept');

// 4. A change to a partial reaches every page, and nothing else on the page moves.
var edited = { analytics: partials.analytics + '\n<!-- TEST-EDIT -->', 'cookie-banner': partials['cookie-banner'] };
pages.forEach(function (file) {
  var html = fs.readFileSync(path.join(ROOT, file), 'utf8');
  var next = gen.applyToHtml(html, edited, file);
  assert.strictEqual(next.split('<!-- TEST-EDIT -->').length - 1, 1, file + ': edit reaches the page once');
  assert.strictEqual(gen.outsideBlocks(next, edited), gen.outsideBlocks(html, partials), file + ': nothing outside the blocks changed');
});

// 5. The lint catches hand-written analytics, a second banner, and a missing partial.
var sample = fs.readFileSync(path.join(ROOT, 'about/index.html'), 'utf8');
function breaks(html) { return gen.lint(html, partials, 'sample').length > 0; }
assert.ok(!breaks(sample), 'clean sample passes');
assert.ok(breaks(sample.replace('</body>', "<script>gtag('config','G-7GTLYCZMXN',{storage:'none'});</script></body>")), 'hand-written config is caught');
assert.ok(breaks(sample.replace('</body>', '<script async src="https://www.googletagmanager.com/gtag/js?id=G-X"></script></body>')), 'hand-written loader is caught');
assert.ok(breaks(sample.replace('</body>', '<div id="cookieBanner"></div></body>')), 'hand-written banner is caught');
assert.ok(breaks(sample.replace(gen.open('analytics'), '').replace(gen.close('analytics'), '')), 'missing partial is caught');
assert.ok(breaks(sample.replace('</head>', '<script async src="https://js.stripe.com/v3/buy-button.js"></script></head>')), 'Stripe buy-button script is caught');
assert.ok(!breaks(sample.replace('</body>', "<script>gtag('event','calculate',{});</script></body>")), 'event calls are allowed');

console.log('partials: all checks passed on ' + pages.length + ' pages');
