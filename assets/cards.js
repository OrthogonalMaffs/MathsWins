/* MathsWins playing cards for scripts. Builds the same markup as cards.css documents,
 * so a card drawn by a script looks exactly like one written in the page.
 *
 *   MWCards.html('Ah')          -> inline A♥
 *   MWCards.html('Td', true)    -> large 10♦
 *   MWCards.html('back', true)  -> large face-down card
 */
(function () {
  'use strict';
  var SUIT = { s: '♠', h: '♥', d: '♦', c: '♣' };
  var RANK = { T: '10' };
  function html(code, large) {
    var cls = 'pc' + (large ? ' pc-lg' : '');
    if (code === 'back') return '<span class="' + cls + ' pc-back" aria-label="face-down card"></span>';
    var r = code.slice(0, -1), s = code.slice(-1).toLowerCase();
    if (!SUIT[s]) throw new Error('MWCards: unknown suit in ' + code);
    r = RANK[r] || r;
    return '<span class="' + cls + ' pc-' + s + '">' + r + (large ? '<i>' + SUIT[s] + '</i>' : SUIT[s]) + '</span>';
  }
  window.MWCards = { html: html };
})();
