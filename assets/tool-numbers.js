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

  // The fewest places, from `least` (at most 9), at which every sum in `sums`
  // gives its answer when worked from the figures as shown. Each sum is
  // { of: [...], op, by, is }: op '+' adds the figures in `of`, '-' takes the
  // second from the first, '*' and '/' multiply or divide the first by `by`;
  // `is` is the exact answer. Shared by the tools of every course, so working
  // made of several rounded figures always adds up.
  function placesForSums(sums, least) {
    for (var dp = least; dp < 10; dp++) {
      var ok = sums.every(function (s) {
        var shown = function (x) { return Number(decimals(x, dp)); };
        var got = s.op === '+' ? s.of.reduce(function (a, x) { return a + shown(x); }, 0)
          : s.op === '-' ? shown(s.of[0]) - shown(s.of[1])
          : s.op === '*' ? shown(s.of[0]) * s.by : shown(s.of[0]) / s.by;
        return decimals(got, dp) === decimals(s.is, dp);
      });
      if (ok) return dp;
    }
    return 10;
  }

  // A fraction as a percentage to `places` decimals, thousands grouped, with "−"
  // for a negative: percent(0.5, 2) is "50.00%". Every tool shows a percentage
  // through this, so a value strictly between nothing and a whole never shows as
  // 0% or 100%: it reads "less than 0.01%", "more than 99.99%" or "between −0.01%
  // and 0%" (the step is the smallest at `places`). Exactly 0 and exactly 1 show
  // as 0% and 100%, unless `options.uncertain` says the value is a chance
  // strictly between nought and one even where the sums give exactly 0 or 1: in
  // floating point 1 − 0.95^100,000 is exactly 1, though the chance is not.
  function percent(fraction, places, options) {
    var uncertain = !!(options && options.uncertain);
    var step = places ? '0.' + new Array(places).join('0') + '1' : '1';
    var text = decimals(fraction * 100, places), shown = Number(text);
    var inside = (fraction > 0 && fraction < 1) || (uncertain && fraction >= 0 && fraction <= 1);
    if (inside && shown === 0) return 'less than ' + step + '%';
    if (inside && shown === 100) return 'more than ' + (100 - Number(step)).toFixed(places) + '%';
    if (fraction < 0 && fraction > -1 && shown === 0) return 'between \u2212' + step + '% and 0%';
    var p = text.replace('-', '').split('.');
    return (shown < 0 ? '\u2212' : '') + p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (p[1] ? '.' + p[1] : '') + '%';
  }
  // The same with "+" before a figure shown above nought: "+0.55%", "−1.20%", "0.00%".
  function signedPercent(fraction, places, options) {
    var t = percent(fraction, places, options);
    return Number(decimals(fraction * 100, places)) > 0 && /^\d/.test(t) ? '+' + t : t;
  }

  // The chance of something with chance p each time happening at least once in
  // n independent tries, and of it never happening. Worked in logarithms, never
  // as 1 − (1 − p)^n: subtracting from 1 wipes out a small answer (1 − (1 − 1e-20)^1,000
  // comes out as exactly 0), and 1 − p rounds a tiny p away. Every engine works
  // these two chances here.
  function atLeastOnce(p, n) {
    if (p <= 0 || n <= 0) return 0;
    if (p >= 1) return 1;
    return -Math.expm1(n * Math.log1p(-p));
  }
  function never(p, n) {
    if (p <= 0 || n <= 0) return 1;
    if (p >= 1) return 0;
    return Math.exp(n * Math.log1p(-p));
  }

  var api = { nearest: nearest, decimals: decimals, shownSoThat: shownSoThat, placesForSums: placesForSums, percent: percent, signedPercent: signedPercent, atLeastOnce: atLeastOnce, never: never };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.mwNumbers = api;
})(this);
