/* MathsWins prices: the single source of truth (GBP).
 * Any element with data-price="<key>" gets its text filled from this table.
 * Keys: annual, lifetime, course-min, or a course key from `courses`.
 * auth/mw-auth.js reads annual/lifetime from window.MW_PRICES.
 * Load this before auth/mw-auth.js. */
(function () {
  var P = {
    annual: 99.99,
    lifetime: 149.99,
    courses: {
      'blackjack':      { gbp: 6.99, from: true },
      'poker':          { gbp: 6.99, from: true },
      'sports-betting': { gbp: 6.99, from: true },
      'trading':        { gbp: 6.99, from: true },
      'roulette':       { gbp: 3.99 },
      'craps':          { gbp: 3.99 },
      'slots':          { gbp: 1.99 },
      'lottery':        { gbp: 1.99 },
      'baccarat':       { gbp: 1.99 },
      'crypto-trading': { gbp: 9.99, from: true },
      'options':        { gbp: 9.99, from: true }
    }
  };

  function fmt(n) { return '£' + n.toFixed(2); }

  function courseMin() {
    var min = Infinity;
    for (var k in P.courses) { if (P.courses[k].gbp < min) min = P.courses[k].gbp; }
    return min;
  }

  function label(key) {
    if (key === 'annual' || key === 'lifetime') return fmt(P[key]);
    if (key === 'course-min') return fmt(courseMin());
    var c = P.courses[key];
    if (!c) return '';
    return (c.from ? 'From ' : '') + fmt(c.gbp);
  }

  function render(root) {
    var els = (root || document).querySelectorAll('[data-price]');
    for (var i = 0; i < els.length; i++) {
      var t = label(els[i].getAttribute('data-price'));
      if (t) els[i].textContent = t;
    }
  }

  P.fmt = fmt;
  P.label = label;
  P.render = render;
  P.courseCount = Object.keys(P.courses).length;
  window.MW_PRICES = P;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { render(); });
  } else {
    render();
  }
})();
