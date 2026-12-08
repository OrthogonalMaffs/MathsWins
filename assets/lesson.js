/* MathsWins lesson pages: show the lesson, or its locked view.
 *
 * A lesson page is <main class="lesson" data-course="<slug>" data-module="<N>">.
 * This script asks mwAuth.canOpen(slug, N), the one place access is decided,
 * and sets or removes the class "locked" on <main>; /assets/lesson.css does the
 * rest. Load it after /assets/pricing.js and /auth/mw-auth.js. It reads no
 * purchase flag itself.
 */
(function () {
  'use strict';
  var main = document.querySelector('main.lesson[data-course][data-module]');
  if (!main) return;
  var course = main.getAttribute('data-course');
  var moduleNumber = Number(main.getAttribute('data-module'));

  function apply() {
    var open = !!(window.mwAuth && window.mwAuth.canOpen(course, moduleNumber));
    if (open) main.classList.remove('locked');
    else main.classList.add('locked');
  }

  // mw-auth restores a stored sign-in when the page has loaded, and tells its
  // listeners whenever the session or the purchases change after that.
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply);
  else apply();
  if (window.mwAuth && typeof window.mwAuth.onAuthChange === 'function') window.mwAuth.onAuthChange(apply);
})();
