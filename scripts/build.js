#!/usr/bin/env node
/* Runs every generator. Use this after editing assets/pricing.js, a lesson in
 * scripts/data/lessons/ or anything in scripts/partials/:
 *
 *   node scripts/build.js           rewrite the pages
 *   node scripts/build.js --check   exit 1 if any page is out of date or breaks a rule
 */
'use strict';
var spawnSync = require('child_process').spawnSync;
var path = require('path');
var args = process.argv.slice(2);
var failed = false;
// build-lessons.js and build-articles.js run first, then build-redirects.js (which checks their pages exist before forwarding to them), then build-pay-links.js (which sets every payment link's href, on those pages too): they write pages that the partials and sitemap generators then read.
['build-lessons.js', 'build-articles.js', 'build-redirects.js', 'build-pay-links.js', 'build-course-cards.js', 'build-related-tiles.js', 'build-course-jsonld.js', 'build-course-meta.js', 'build-tool-cards.js', 'build-partials.js', 'build-sitemap.js'].forEach(function (script) {
  var r = spawnSync(process.execPath, [path.join(__dirname, script)].concat(args), { stdio: 'inherit' });
  if (r.status !== 0) failed = true;
});
process.exit(failed ? 1 : 0);
