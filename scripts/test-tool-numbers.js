#!/usr/bin/env node
/* Checks /assets/tool-numbers.js, the one rounding rule for every figure a
 * lesson tool shows (nearest, decimals, shownSoThat, placesForSums): halves go away from zero,
 * as a person rounds; huge figures are written out in digits; and a figure is
 * shown with enough decimal places for the working done from it.
 *
 *   node scripts/test-tool-numbers.js
 */
'use strict';
var N = require('../assets/tool-numbers.js');
var failures = [];
function check(ok, msg) { if (!ok) failures.push(msg); }

check(N.nearest(-2.5) === -3 && N.nearest(2.5) === 3 && N.nearest(0.1 * 3 * 10) === 3, 'nearest: halves away from zero, and binary error undone');
check(N.decimals(31.65, 1) === '31.7' && N.decimals(194.95, 1) === '195.0' && N.decimals(1.25, 1) === '1.3' && N.decimals(0.125, 2) === '0.13', 'halves round up, as a person rounds');
check(N.decimals(-0.04, 1) === '0.0' && N.decimals(-2.25, 1) === '-2.3' && N.decimals(2.449999, 1) === '2.4' && N.decimals(1234.5, 0) === '1235', 'rounding: signs, near-halves and whole numbers');
check(N.decimals(1e22, 1) === '10000000000000000000000.0' && N.decimals(-4e21, 0) === '-4000000000000000000000' && N.decimals(1e20, 2) === '100000000000000000000.00', 'huge figures are written out in digits, never as 1e+22');
check(N.shownSoThat(1e22, 1, function () { return true; }) === '10000000000000000000000.0', 'a huge figure can still be shown');
check(N.decimals(Infinity, 2) === 'Infinity' && N.decimals(NaN, 1) === 'NaN' && N.shownSoThat(0.001, 1, function (x) { return N.decimals(1000 / x, 0) === '1000000'; }) === '0.001', 'a figure with no value does not stop the search for enough decimal places');
check(N.shownSoThat(1.63299316, 4, function (g) { return N.decimals((g - 1) / 2 * 100, 1) === '31.6'; }) === '1.63299', 'a figure is shown with enough places for its working');
// placesForSums: £0.7290 + £0.5327 = £1.2617 fails at 4 places (the exact sum is £1.26164); 2 places work.
var parts = [0.728985, 0.532655];
check(N.placesForSums([{ of: parts, op: '+', is: parts[0] + parts[1] }], 4) === 6, 'placesForSums raises the places until a sum of rounded figures gives its answer');
check(N.placesForSums([{ of: parts, op: '+', is: parts[0] + parts[1] }], 2) === 2, 'placesForSums keeps the fewest places that work');
check(N.placesForSums([{ of: [0.36449], op: '*', by: 2, is: 0.72898 }, { of: [2, 0.90658], op: '-', is: 1.09342 }], 4) === 4, 'placesForSums checks every sum it is given');
check(N.placesForSums([{ of: [1], op: '/', by: 3, is: 0.4 }], 1) === 10, 'placesForSums gives up at 10 places when no number of places works');

if (failures.length) { console.error('Tool numbers:\n  ' + failures.join('\n  ')); process.exit(1); }
console.log('tool numbers: halves round away from zero, huge figures are written in digits, and figures are shown with enough places for their working, alone or in sums');
