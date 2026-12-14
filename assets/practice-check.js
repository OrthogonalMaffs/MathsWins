/* MathsWins practice questions: the one place an answer is marked.
 *
 *   check(input, answer) -> true or false
 *
 * input   what the learner typed, or the option they chose.
 * answer  { option: 'Fold' }                 a choice: the exact option
 *         { value: 0.19565, format: 'pct1' } a number: the true value, unrounded,
 *                                            and the format it is shown in
 *
 * A number is right when the true value, rounded to the number of decimal
 * places the learner typed, is what they typed: 33.3% accepts 33.3, 33 and
 * 33.3%, but not 30 or 3. The sign must match. There is no free-text answer.
 *
 * Pure, with no DOM, so it runs in the browser (window.mwPracticeCheck; used by
 * /assets/lesson.js) and in Node (scripts/build-lessons.js and test-lessons.js).
 * The format: .claude/rules/lesson-standard.md, Practice.
 */
(function (root) {
  'use strict';

  function same(v) { return v; }
  function percent(v) { return v * 100; }

  // Each number format a practice answer may have (FORMATS in
  // scripts/build-lessons.js), and the number it shows for a value.
  var SHOWN = {
    int: same, count: same, countRound: same, dec1: same, dec2: same, dec3: same, dec4: same, dec6: same, signed1: same, signed2: same,
    pct0: percent, pct1: percent, pct2: percent, pct3: percent, pp1: percent,
    gbp: same, gbpSigned: same, chipsSigned: same,
    gbpRound: Math.abs, gbpAbs: Math.abs, gbp4: Math.abs
  };

  // '-£1,350.50' -> { negative: true, digits: 135050, places: 2 }; null if not a number.
  function read(input) {
    var s = String(input).replace(/[\s,£%]/g, '').replace(/^\+/, '').replace(/^−/, '-');
    var m = /^(-?)(?:(\d+)\.?(\d*)|\.(\d+))$/.exec(s);
    if (!m) return null;
    var places = m[3] || m[4] || '';
    return { negative: m[1] === '-', digits: Number((m[2] || '') + places), places: places.length };
  }

  function check(input, answer) {
    if (Object.prototype.hasOwnProperty.call(answer, 'option')) return input === answer.option;
    var typed = read(input);
    if (!typed) return false;
    var value = SHOWN[answer.format](answer.value);
    // Halves round away from zero; the tiny extra undoes binary error (0.285 * 100).
    var digits = Math.round(Math.abs(value) * Math.pow(10, typed.places) + 1e-9);
    // Nought is right only when the answer is nought: 0.2% does not accept "0".
    if (typed.digits === 0) return Math.abs(value) < 1e-9;
    return digits === typed.digits && typed.negative === (value < 0);
  }

  check.FORMATS = Object.keys(SHOWN);
  if (typeof module === 'object' && module.exports) module.exports = check;
  else root.mwPracticeCheck = check;
})(this);
