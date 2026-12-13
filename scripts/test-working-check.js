#!/usr/bin/env node
/* Checks scripts/working-check.js, the one check that shown working gives the
 * shown result and the one reader of shown figures: bounds, powers written in
 * superscript, and working that does or does not give its result.
 *
 *   node scripts/test-working-check.js
 */
'use strict';
var W = require('./working-check.js');
var failures = [];
function passes(lines, why) { var p = W.workingProblems(lines).problems; if (p.length) failures.push(why + ': ' + p.join('; ')); }
function fails(lines, why) { if (!W.workingProblems(lines).problems.length) failures.push(why + ': the check let it through'); }

// Superscript digits after a figure are a power.
passes(['Expected: 1,000 × 50%⁵ = 31.25'], '1,000 × 50%⁵ is 31.25');
fails(['Expected: 1,000 × 50%⁵ = 31.0'], '1,000 × 50%⁵ is not 31.0');
passes(['Expected: 1,000 × 1%¹⁰ = 0.0'], 'a two-digit power');

// Bounds: a result may be one, an operand may not.
passes(['At least one: 1 ÷ 100,000 = less than 0.01%'], 'a result inside "less than 0.01%"');
fails(['At least one: 1 ÷ 2 = less than 0.01%'], 'a result outside its bound');
fails(['Any prize: 100% − less than 0.1% = 99.9%'], 'a bound used as an operand');
var r = W.readShown('more than 99.99%');
if (!(r && r.bound && W.inShown(r, 1) && W.inShown(r, 0.99995) && !W.inShown(r, 0.9998))) failures.push('readShown: "more than 99.99%" is (99.99%, 100%]');
r = W.readShown('33.3%');
if (!(r && !r.bound && W.inShown(r, 0.3334) && !W.inShown(r, 0.3336))) failures.push('readShown: a plain figure is its value ± half a unit');

if (failures.length) { console.error('Working check:\n  ' + failures.join('\n  ')); process.exit(1); }
console.log('working check: superscript powers, bounds as results and refused as operands, and the shared reader of shown figures');
