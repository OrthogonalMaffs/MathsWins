#!/usr/bin/env node
/* Runs every generator. Use this after editing assets/pricing.js or anything
 * in scripts/partials/:
 *
 *   node scripts/build.js           rewrite the pages
 *   node scripts/build.js --check   exit 1 if any page is out of date or breaks a rule
 */
'use strict';
var spawnSync = require('child_process').spawnSync;
var path = require('path');
var args = process.argv.slice(2);
var failed = false;
['build-course-cards.js', 'build-tool-cards.js', 'build-partials.js', 'build-sitemap.js'].forEach(function (script) {
  var r = spawnSync(process.execPath, [path.join(__dirname, script)].concat(args), { stdio: 'inherit' });
  if (r.status !== 0) failed = true;
});
process.exit(failed ? 1 : 0);
