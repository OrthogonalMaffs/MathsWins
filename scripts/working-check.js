/* The one check that shown working gives the shown result, shared by every
 * test that reads working: scripts/test-lessons.js (lesson pages) and
 * the tool tests (scripts/test-betting-tools.js, scripts/test-lottery-tools.js). Moved out
 * of test-lessons.js unchanged so they can't drift apart.
 */
'use strict';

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
function readNumber(tok) {
  var pct = /%$/.test(tok), digits = tok.replace(/[£$,%]/g, '');
  var dp = (digits.split('.')[1] || '').length;
  return { value: Number(digits) / (pct ? 100 : 1), unit: Math.pow(10, -dp) / (pct ? 100 : 1) };
}
// -> { kind: 'number' | 'sum' | 'words', value, unit }
function readPart(part) {
  var s = part.trim(), js = '', nums = [], ops = 0, prev = '';
  while (s) {
    var m;
    if ((m = NUM.exec(s))) { var n = readNumber(m[0]); nums.push(n); js += '(' + n.value + ')'; prev = 'num'; }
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
  if (nums.length === 1 && ops === 0) return { kind: 'number', value: value, unit: nums[0].unit };
  return { kind: 'sum', value: value };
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
      if (p.kind !== 'number') return;
      pending.forEach(function (w) {
        checked++;
        if (Math.abs(w.value - p.value) > p.unit / 2 + 1e-9) out.push('the working shown does not give the result shown: "' + w.text + '" comes to ' + Number(w.value.toPrecision(8)) + ', but the box shows ' + part.trim());
      });
      pending = [];
    });
  });
  return { problems: out, checked: checked };
}

module.exports = { workingProblems: workingProblems, readPart: readPart };
