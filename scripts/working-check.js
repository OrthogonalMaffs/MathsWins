/* The one check that shown working gives the shown result, shared by every
 * test that reads working: scripts/test-lessons.js (lesson pages) and
 * the tool tests (scripts/test-betting-tools.js, scripts/test-lottery-tools.js). Moved out
 * of test-lessons.js unchanged so they can't drift apart.
 */
'use strict';
var N = require('../assets/tool-numbers.js');

// Displayed working must reproduce the displayed answer. A maths box is read
// as shown, tags removed. A line is split at its "=" signs, after its label
// (the words before the first colon); a line that starts with "=" carries on
// the sum of the line above. A part made only of shown numbers, + − × ÷ / and
// brackets is working: it is worked out from those shown numbers and must
// round to the next single number shown, at that number's own precision
// ("19.6%" to a tenth of a percent, "−£10.87" or "$10.87" to the cent or
// penny: a sum in dollars is read as one in pounds). A unit word may
// follow a number ("4 calls × £50", "9 outs"). A shown comparison ("19.6% <
// 25.0%") must be true of the numbers shown. Parts with other words in them
// ("eq × (pot + bet)") are formulas, not working, and are left alone.
var NUM = /^[£$]?\d[\d,]*(?:\.\d+)?%?/;
var SUPERSCRIPT = /^[\u2070\u00b9\u00b2\u00b3\u2074-\u2079]+/;
function superscriptValue(t) { return Number(t.replace(/./g, function (c) { return '\u2070\u00b9\u00b2\u00b3\u2074\u2075\u2076\u2077\u2078\u2079'.indexOf(c); })); }
function readNumber(tok) {
  var pct = /%$/.test(tok), digits = tok.replace(/[£$,%]/g, '');
  var dp = (digits.split('.')[1] || '').length;
  return { value: Number(digits) / (pct ? 100 : 1), unit: Math.pow(10, -dp) / (pct ? 100 : 1), places: dp, scale: pct ? 100 : 1 };
}
// The one reader of a figure as shown, for every test that reads shown figures.
// Returns the range the true value lies in, as { low, high, lowOpen, highOpen }
// (a percentage as a fraction), or null if the text is not one figure. A plain
// figure gives its value ± half a unit in its last place; the bounds that
// tool-numbers.js's percent() shows give theirs: "less than X%" is [0, X),
// "more than X%" is (X, 100%], "between A% and B%" is (A, B).
var FIG = '[\u2212-]?[£$]?\\d[\\d,]*(?:\\.\\d+)?%?';
var BOUND = new RegExp('^(?:(less than|more than) (' + FIG + ')|between (' + FIG + ') and (' + FIG + '))$');
function readSigned(text) {
  var neg = /^[\u2212-]/.test(text), n = readNumber(text.replace(/^[\u2212-]/, ''));
  return { value: neg ? -n.value : n.value, unit: n.unit, pct: /%$/.test(text) };
}
function readShown(text) {
  var t = String(text).trim(), m = BOUND.exec(t);
  if (m && m[1] === 'less than') return { low: 0, high: readSigned(m[2]).value, lowOpen: false, highOpen: true, bound: true };
  if (m && m[1] === 'more than') { var x = readSigned(m[2]); return { low: x.value, high: x.pct ? 1 : Infinity, lowOpen: true, highOpen: false, bound: true }; }
  if (m) return { low: readSigned(m[3]).value, high: readSigned(m[4]).value, lowOpen: true, highOpen: true, bound: true };
  if (!new RegExp('^' + FIG + '$').test(t)) return null;
  var n = readSigned(t);
  return { low: n.value - n.unit / 2, high: n.value + n.unit / 2, lowOpen: false, highOpen: false, value: n.value, unit: n.unit, bound: false };
}
// Whether a value lies in a range readShown gave (to within binary error).
function inShown(range, value) {
  var e = 1e-12 * Math.max(1, Math.abs(value));
  return (range.lowOpen ? value > range.low - e : value >= range.low - e) && (range.highOpen ? value < range.high + e : value <= range.high + e);
}
var BOUND_ANY = new RegExp('(?:less than|more than) ' + FIG + '|between ' + FIG + ' and ' + FIG, 'g');

// -> { kind: 'number' | 'sum' | 'words' | 'bound' | 'bound operand', value, unit, range }
function readPart(part) {
  var shown = readShown(part);
  if (shown && shown.bound) return { kind: 'bound', range: shown };
  // A bound inside a sum: read with each bound as a plain figure, it would be working.
  if (part.search(BOUND_ANY) !== -1) return readPart(part.replace(BOUND_ANY, '1')).kind === 'sum' ? { kind: 'bound operand' } : { kind: 'words' };
  var s = part.trim(), js = '', nums = [], ops = 0, prev = '';
  while (s) {
    var m;
    if ((m = NUM.exec(s))) {
      var n = readNumber(m[0]); nums.push(n); js += '(' + n.value + ')'; prev = 'num';
      // Superscript digits straight after a figure are a power: "50%⁵" is 0.5 to the 5th.
      var sup = SUPERSCRIPT.exec(s.slice(m[0].length));
      if (sup) { js += '**' + superscriptValue(sup[0]); ops++; m = [m[0] + sup[0]]; }
    }
    else if ((m = /^[a-z]+/.exec(s)) && prev === 'num') { prev = 'unit'; }
    else if ((m = /^[+\u2212\-×÷\/]/.exec(s))) {
      js += { '+': '+', '\u2212': '-', '-': '-', '×': '*', '÷': '/', '/': '/' }[m[0]];
      if (prev === 'num' || prev === 'unit' || prev === ')') ops++;
      prev = 'op';
    }
    else if ((m = /^[()]/.exec(s))) { js += m[0]; prev = m[0]; }
    else return { kind: 'words' };
    s = s.slice(m[0].length).trim();
  }
  if (!nums.length) return { kind: 'words' };
  var value;
  try { value = Function('"use strict"; return (' + js + ');')(); } catch (e) { return { kind: 'words' }; }
  if (typeof value !== 'number' || !isFinite(value)) return { kind: 'words' };
  if (nums.length === 1 && ops === 0) return { kind: 'number', value: value, unit: nums[0].unit, places: nums[0].places, scale: nums[0].scale };
  return { kind: 'sum', value: value };
}
// Whether working that comes to `value` gives the figure shown, by the rule the
// figure is shown with: tool-numbers.js's decimals() (halves away from zero, with
// its allowance for binary error) at the figure's own places. So a true half at
// any size passes ("£960,770,611.31 × 50%" is £480,385,305.66) and a unit out in
// the last place fails.
function givesShown(value, shown) {
  return N.decimals(value * shown.scale, shown.places) === N.decimals(shown.value * shown.scale, shown.places);
}
// lines: one maths box as shown. Returns { problems, checked }.
function workingProblems(lines) {
  var out = [], checked = 0, pending = [];
  lines.forEach(function (raw) {
    var line = raw.replace(/<[^>]+>/g, '').replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;/g, '&').split('→')[0];
    if (!/^\s*=/.test(line)) { pending = []; var colon = line.indexOf(':'); if (colon !== -1) line = line.slice(colon + 1); }
    var cmp = /^([^<>=]+)([<>])([^<>=]+)$/.exec(line);
    if (cmp) {
      var l = readPart(cmp[1]), r = readPart(cmp[3]);
      if (l.kind !== 'words' && r.kind !== 'words') {
        checked++;
        if (!(cmp[2] === '<' ? l.value < r.value : l.value > r.value)) out.push('the comparison shown is not true of the numbers shown: ' + line.trim());
      }
      return;
    }
    line.split('=').forEach(function (part) {
      var p = readPart(part);
      if (p.kind === 'sum') pending.push({ text: part.trim(), value: p.value });
      if (p.kind === 'bound operand') { out.push('a bound is used as an operand; operands in working must be plain numbers: ' + part.trim()); pending = []; return; }
      if (p.kind === 'bound') {
        pending.forEach(function (w) {
          checked++;
          if (!inShown(p.range, w.value)) out.push('the working shown does not give the result shown: "' + w.text + '" comes to ' + Number(w.value.toPrecision(8)) + ', but the box shows ' + part.trim());
        });
        pending = [];
        return;
      }
      if (p.kind !== 'number') return;
      pending.forEach(function (w) {
        checked++;
        if (!givesShown(w.value, p)) out.push('the working shown does not give the result shown: "' + w.text + '" comes to ' + Number(w.value.toPrecision(8)) + ', but the box shows ' + part.trim());
      });
      pending = [];
    });
  });
  return { problems: out, checked: checked };
}

module.exports = { workingProblems: workingProblems, readPart: readPart, readShown: readShown, inShown: inShown };
