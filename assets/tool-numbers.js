/* MathsWins tool numbers: the one rounding rule for every figure a lesson tool shows.
 *
 * Used in the browser (window.mwNumbers) by the course-neutral tool runner
 * /assets/lesson-tools.js, by each course's engine and tools, and in Node by
 * scripts/test-tool-numbers.js, which checks it, and by the engines' own tests.
 * Load it before any of them. No DOM, no storage, no network.
 */
(function (root) {
  'use strict';

  // Rounding for display, done one way everywhere: halves go away from zero, as
  // a person rounds, and the tiny extra undoes binary error (31.65 is stored as
  // 31.649999...). toFixed alone would give 31.6 where the working gives 31.7.
  function nearest(x) { return (x < 0 ? -1 : 1) * Math.round(Math.abs(x) + 1e-6); }
  // x to `places` decimal places, as text: decimals(31.65, 1) is "31.7".
  function decimals(x, places) {
    // Past a thousand million million million, toFixed turns to "1e+21": write the digits out instead.
    if (!isFinite(x)) return String(x);   // nothing to round; callers never show it
    if (Math.abs(x) >= 1e21) return (x < 0 ? '-' : '') + BigInt(Math.abs(x)).toString() + (places ? '.' + new Array(places + 1).join('0') : '');
    var scale = Math.pow(10, places), n = nearest(x * scale) / scale;
    return (n === 0 ? 0 : n).toFixed(places);
  }

  // A figure shown with enough decimal places (at least `least`) that working
  // done from the figure as shown still gives the answer shown: `same` is given
  // the shown figure as a number and says whether it does.
  function shownSoThat(value, least, same) {
    var places = least;
    while (places < 12 && !same(Number(decimals(value, places)))) places++;
    return decimals(value, places);
  }

  var api = { nearest: nearest, decimals: decimals, shownSoThat: shownSoThat };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.mwNumbers = api;
})(this);
