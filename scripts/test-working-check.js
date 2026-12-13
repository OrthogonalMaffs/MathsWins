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

// A correct rounding passes at any size of figure, a tie either way; a unit out in the last place fails.
passes(['x: 960,770,611.31 × 50% = 480,385,305.66'], 'a tie on a large figure, rounded up');
passes(['x: 960,770,611.31 × 50% = 480,385,305.65'], 'the same tie rounded down');
fails(['x: 960,770,611.31 × 50% = 480,385,305.64'], 'a cent below the tie');
fails(['x: 960,770,611.31 × 50% = 480,385,305.67'], 'a cent above the tie');
passes(['x: 2.10 × 3 = 6.30'], '2.10 × 3 is 6.30');
fails(['x: 2.10 × 3 = 6.31'], '2.10 × 3 is not 6.31');

// Bounds: a result may be one, an operand may not.
passes(['At least one: 1 ÷ 100,000 = less than 0.01%'], 'a result inside "less than 0.01%"');
fails(['At least one: 1 ÷ 2 = less than 0.01%'], 'a result outside its bound');
fails(['Any prize: 100% − less than 0.1% = 99.9%'], 'a bound used as an operand');
var r = W.readShown('more than 99.99%');
if (!(r && r.bound && W.inShown(r, 1) && W.inShown(r, 0.99995) && !W.inShown(r, 0.9998))) failures.push('readShown: "more than 99.99%" is (99.99%, 100%]');
r = W.readShown('33.3%');
if (!(r && !r.bound && W.inShown(r, 0.3334) && !W.inShown(r, 0.3336))) failures.push('readShown: a plain figure is its value ± half a unit');

if (failures.length) { console.error('Working check:\n  ' + failures.join('\n  ')); process.exit(1); }
console.log('working check: correct roundings at any size, superscript powers, bounds as results and refused as operands, and the shared reader of shown figures');
