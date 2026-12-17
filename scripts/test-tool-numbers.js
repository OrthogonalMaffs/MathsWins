#!/usr/bin/env node
/* Checks /assets/tool-numbers.js, the one rounding rule for every figure a
 * lesson tool shows (nearest, decimals, shownSoThat, placesForSums, percent): halves go away from zero,
 * as a person rounds; huge figures are written out in digits; and a figure is
 * shown with enough decimal places for the working done from it. Percentages
 * never round to a certainty they aren't, and no tool file makes one by hand.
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

// percent(): a fraction as a percentage that never rounds a value strictly between nothing and a whole to 0% or 100%.
[[1 - 1.6e-14, 2, null, 'more than 99.99%'], [0.00004, 2, null, 'less than 0.01%'], [0.004, 0, null, 'less than 1%'],
  [-0.00004, 2, null, 'between \u22120.01% and 0%'], [0, 2, null, '0.00%'], [1, 2, null, '100.00%'],
  [1, 2, { uncertain: true }, 'more than 99.99%'], [0, 1, { uncertain: true }, 'less than 0.1%'],
  [0.5, 2, null, '50.00%'], [1.25, 1, null, '125.0%'], [12.345, 1, null, '1,234.5%'], [-0.25, 1, null, '\u221225.0%']].forEach(function (c) {
  var got = N.percent(c[0], c[1], c[2]);
  check(got === c[3], 'percent(' + c[0] + ', ' + c[1] + (c[2] ? ', ' + JSON.stringify(c[2]) : '') + ') is "' + got + '", not "' + c[3] + '"');
});
check(N.signedPercent(0.0055, 2) === '+0.55%' && N.signedPercent(-0.012, 2) === '\u22121.20%' && N.signedPercent(0.000001, 2) === 'less than 0.01%', 'signedPercent: a sign before a figure, none before a bound');

// No tool turns a fraction into a percentage its own way: every one goes through percent().
var fs = require('fs'), path = require('path'), ASSETS = path.join(__dirname, '..', 'assets');
var AD_HOC = /\* 100, [0-9]\) \+ '%'/;
function adHoc(file, text) {
  return text.split('\n').map(function (l, i) { return AD_HOC.test(l) ? file + ':' + (i + 1) + ': ' + l.trim().slice(0, 100) : null; }).filter(Boolean);
}
var toolFiles = fs.readdirSync(ASSETS).filter(function (f) { return /-tools\.js$/.test(f); });
check(toolFiles.indexOf('lesson-tools.js') !== -1 && toolFiles.length > 5, 'the tool files are found');
toolFiles.forEach(function (f) {
  adHoc(f, fs.readFileSync(path.join(ASSETS, f), 'utf8')).forEach(function (hit) { check(false, 'a percentage made by hand, not by percent(): ' + hit); });
});
check(adHoc('stand-in', "lines.push('x: ' + fixed(p * 100, 2) + '%');").length === 1, 'the check finds a percentage made by hand');

// The same on every tool page under tools/: its own inline scripts (not the
// generated analytics or cookie-banner blocks) show no percentage made with
// toFixed, as (x * 100).toFixed(n), x.toFixed(n) + '%' or ${x.toFixed(n)}%.
// A bar's CSS width (style="width:${x}%") is layout, not a shown figure.
var harness = require('./page-harness.js');
var PAGE_AD_HOC = [/\*\s*100\s*\)\s*\.toFixed\(/, /\.toFixed\(\s*\d\s*\)\s*\+\s*['"`]\s*%/, /\.toFixed\(\s*\d\s*\)\s*\}\s*%/];
function pageAdHoc(file, html) {
  var js = harness.scriptsOf(html).filter(function (s) { return s.code; }).map(function (s) { return s.code; }).join('\n');
  return js.split('\n').map(function (l, i) { return PAGE_AD_HOC.some(function (re) { return re.test(l); }) ? file + ': ' + l.trim().slice(0, 100) : null; }).filter(Boolean);
}
var TOOLS = path.join(__dirname, '..', 'tools');
fs.readdirSync(TOOLS).filter(function (d) { return fs.existsSync(path.join(TOOLS, d, 'index.html')); }).forEach(function (d) {
  var html = fs.readFileSync(path.join(TOOLS, d, 'index.html'), 'utf8');
  pageAdHoc('tools/' + d, html).forEach(function (hit) { check(false, 'a percentage made by hand, not by percent(): ' + hit); });
  if (/\bmwNumbers\.(signedP|p)ercent\(/.test(html)) {
    var i = html.indexOf('<script src="/assets/tool-numbers.js"></script>'), use = html.search(/\bmwNumbers\./);
    check(i !== -1 && i < use, 'tools/' + d + ' uses percent() and loads /assets/tool-numbers.js before its own script');
  }
});
(function () {
  var stand = '<script>\nel.textContent = (a / b * 100).toFixed(1) + "% deposit";\nh += `<b>${p30.toFixed(1)}%</b>`;\nreturn n.toFixed(2) + \'%\';\nh += `<div style="width:${pct}%">${mwNumbers.percent(p, 1)}</div>`;\n</script>' +
    '<!-- gen:analytics --><script>var x = (a * 100).toFixed(0) + "%";</script><!-- /gen:analytics -->';
  var hits = pageAdHoc('stand-in', stand);
  check(hits.length === 3, 'the page check finds the three hand-made percentages in a stand-in page, and not a bar width, a percent() call or the analytics block (found ' + hits.length + ')');
})();

// atLeastOnce() and never(): worked in logarithms, so a tiny chance keeps its digits.
function near(a, b) { return Math.abs(a - b) <= 1e-9 * Math.abs(b); }
check(near(N.atLeastOnce(1e-20, 1000), 1e-17), 'atLeastOnce(1e-20, 1000) is 1e-17, not wiped out: ' + N.atLeastOnce(1e-20, 1000));
check(near(N.never(0.5, 1000), Math.pow(0.5, 1000)), 'never(0.5, 1000) is 0.5^1000: ' + N.never(0.5, 1000));
check(N.atLeastOnce(0.5, 2) === 0.75 && N.never(0, 5) === 1 && N.atLeastOnce(1, 5) === 1 && N.never(1, 5) === 0 && N.atLeastOnce(0, 5) === 0, 'atLeastOnce and never at the ends: exactly 0.75, 1, 1, 0 and 0');
// No engine works "at least once" or "never" by subtracting from 1.
var SUBTRACTED = [/1 - Math\.pow\(1 - /, /1 - atLeastOnce\(/];
function subtracted(file, text) {
  return text.split('\n').map(function (l, i) { return SUBTRACTED.some(function (re) { return re.test(l); }) ? file + ':' + (i + 1) + ': ' + l.trim().slice(0, 100) : null; }).filter(Boolean);
}
fs.readdirSync(ASSETS).filter(function (f) { return /-engine\.js$/.test(f); }).forEach(function (f) {
  subtracted(f, fs.readFileSync(path.join(ASSETS, f), 'utf8')).forEach(function (hit) { check(false, 'a chance worked as 1 minus another, not by atLeastOnce() or never(): ' + hit); });
});
check(subtracted('stand-in', 'return 1 - Math.pow(1 - p, n);').length === 1 && subtracted('stand-in', 'return 1 - atLeastOnce(p, r);').length === 1, 'the check finds a chance worked as 1 minus another');

if (failures.length) { console.error('Tool numbers:\n  ' + failures.join('\n  ')); process.exit(1); }
console.log('tool numbers: halves round away from zero, huge figures are written in digits, and figures are shown with enough places for their working, alone or in sums');
