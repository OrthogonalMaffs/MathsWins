#!/usr/bin/env node
/* Runs every generator. Use this after editing assets/pricing.js, a lesson in
 * scripts/data/lessons/ or scripts/data/everyday/, or anything in scripts/partials/:
 *
 *   node scripts/build.js           rewrite the pages
 *   node scripts/build.js --check   exit 1 if any page is out of date or breaks a rule
 */
'use strict';
var spawnSync = require('child_process').spawnSync;
var path = require('path');
var args = process.argv.slice(2);
var failed = false;
// build-lessons.js runs first, then build-everyday.js (the free topics' pages, which list their lessons), then build-everyday-hub.js (the Everyday Maths hub's cards, from the same topic list), then build-articles.js, then build-redirects.js (which checks those pages exist before forwarding to them), then build-pay-links.js (which sets every payment link's href, on those pages too); build-lesson-links.js writes the tool pages' links to lessons; build-page-jsonld.js writes the JSON-LD of pages marked for it from their own head: they write pages that the partials and sitemap generators then read.
['build-lessons.js', 'build-everyday.js', 'build-everyday-hub.js', 'build-articles.js', 'build-redirects.js', 'build-pay-links.js', 'build-course-cards.js', 'build-related-tiles.js', 'build-course-jsonld.js', 'build-course-meta.js', 'build-tool-cards.js', 'build-lesson-links.js', 'build-page-jsonld.js', 'build-partials.js', 'build-sitemap.js'].forEach(function (script) {
  var r = spawnSync(process.execPath, [path.join(__dirname, script)].concat(args), { stdio: 'inherit' });
  if (r.status !== 0) failed = true;
});
process.exit(failed ? 1 : 0);
