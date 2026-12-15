/* MathsWins lesson pages: show the lesson, or its locked view; run its practice set.
 *
 * A lesson page is <main class="lesson" data-course="<slug>" data-module="<N>">.
 * This script asks mwAuth.canOpen(slug, N), the one place access is decided,
 * and sets or removes the class "locked" on <main>; /assets/lesson.css does the
 * rest. Load it after /assets/pricing.js and /auth/mw-auth.js. It reads no
 * purchase flag itself.
 *
 * A lesson of a free series (Everyday Maths) carries data-series="free" on
 * <main>: every module is open to everyone, so this never locks it and does not
 * ask mwAuth, and the page loads no pricing.js.
 *
 * Practice: each question (.pq) is built with its answer in a "Show the answer"
 * block, so it works without this script. This adds the input or the option
 * buttons, and Check. Marking is /assets/practice-check.js, which a page with a
 * practice set loads before this file. No answer or score is stored.
 *
 * Carry on where you left off: when a module of a paid course is open this
 * tells mwAuth.noteModule(), which keeps the note for a signed-in visitor. A
 * free lesson leaves no note. This file touches no storage itself.
 */
(function () {
  'use strict';
  var main = document.querySelector('main.lesson[data-course][data-module]');
  if (!main) return;
  var course = main.getAttribute('data-course');
  var moduleNumber = Number(main.getAttribute('data-module'));
  var free = main.getAttribute('data-series') === 'free';

  function apply() {
    var open = !!(window.mwAuth && window.mwAuth.canOpen(course, moduleNumber));
    if (open) main.classList.remove('locked');
    else main.classList.add('locked');
    if (open && typeof window.mwAuth.noteModule === 'function') {
      var h1 = main.querySelector('h1');
      window.mwAuth.noteModule(course, moduleNumber, h1 ? h1.textContent.trim() : '');
    }
  }

  // mw-auth restores a stored sign-in when the page has loaded, and tells its
  // listeners whenever the session or the purchases change after that.
  // A free lesson is never locked, whoever is signed in.
  if (!free) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply);
    else apply();
    if (window.mwAuth && typeof window.mwAuth.onAuthChange === 'function') window.mwAuth.onAuthChange(apply);
  }

  // --- Practice -----------------------------------------------------------
  var check = window.mwPracticeCheck;
  if (!check) return;

  function make(tag, cls, text) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text) el.textContent = text;
    return el;
  }

  Array.prototype.forEach.call(main.querySelectorAll('.practice'), function (set) {
    var tally = set.querySelector('.tally');
    var questions = set.querySelectorAll('.pq');
    tally.setAttribute('aria-live', 'polite');

    Array.prototype.forEach.call(questions, function (pq, i) {
      var details = pq.querySelector('details');
      var given = pq.getAttribute('data-answer');
      var options = JSON.parse(pq.getAttribute('data-options') || 'null');
      var answer = options ? { option: given } : { value: Number(given), format: pq.getAttribute('data-format') };
      var chosen = '', input;

      var form = make('form', 'pq-form');
      var result = make('p', 'pq-result');
      result.setAttribute('role', 'status');

      if (options) {
        var group = make('div', 'pq-options');
        group.setAttribute('role', 'group');
        group.setAttribute('aria-label', 'Your answer to question ' + (i + 1));
        options.forEach(function (option) {
          var b = make('button', 'pq-option', option);
          b.type = 'button';
          b.setAttribute('aria-pressed', 'false');
          b.addEventListener('click', function () {
            chosen = option;
            Array.prototype.forEach.call(group.children, function (other) { other.setAttribute('aria-pressed', String(other === b)); });
          });
          group.appendChild(b);
        });
        form.appendChild(group);
      } else {
        // A plain text keyboard: a phone's number pad may have no minus key.
        input = make('input', 'pq-input');
        input.type = 'text';
        input.autocomplete = 'off';
        input.setAttribute('aria-label', 'Your answer to question ' + (i + 1));
        form.appendChild(input);
      }
      var button = make('button', 'pq-check', 'Check');
      button.type = 'submit';
      form.appendChild(button);

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var reply = options ? chosen : input.value;
        if (!String(reply).trim()) { result.textContent = options ? 'Choose an answer first.' : 'Type an answer first.'; return; }
        var right = check(reply, answer);
        pq.classList.toggle('right', right);
        pq.classList.toggle('wrong', !right);
        result.textContent = right ? 'Right.' : 'Not right.';
        details.open = true;
        tally.textContent = set.querySelectorAll('.pq.right').length + ' of ' + questions.length + ' correct';
      });

      pq.insertBefore(form, details);
      pq.insertBefore(result, details);
    });
  });
})();
