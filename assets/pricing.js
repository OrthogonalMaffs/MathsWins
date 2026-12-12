/* MathsWins prices and courses: the single source of truth (GBP).
 *
 * - Any element with data-price="<key>" gets its text filled from this table.
 *   Keys: annual, lifetime, course-min, <slug> (card label: "From £x" or "£x"),
 *   or <slug>.<tier> (one tier's price, e.g. "poker.pro").
 * - The course cards on index.html and academy/index.html are generated from
 *   `courses` by scripts/build-course-cards.js. After changing a course here,
 *   run `node scripts/build.js` and commit the pages (a GitHub Action checks they match).
 * - auth/mw-auth.js reads annual/lifetime from window.MW_PRICES.
 * - `unlocks` is the access ladder for a tiered course: tier -> the highest
 *   module that tier opens (it opens every module from 1 up to that number).
 *   Module 1 is always free. The keys are the tier names the Worker stores in
 *   mw_access_<slug>. A single-tier course has no `unlocks`: its stored value
 *   'true' opens every module (see P.unlocks). auth/mw-auth.js (mwAuth.canOpen)
 *   is the only code that decides access, and it reads this table.
 * - Any element with data-tier-range="<slug>.<tier>" gets "Modules 1–N", or
 *   "All N modules" for the top tier, from the same table.
 * Load this before auth/mw-auth.js, so prices are filled in before mw-auth
 * saves a copy of a gated buy section.
 *
 * Every price here must match its Stripe payment link (checked 5 Dec 2026).
 * The JSON-LD "offers" blocks in the course pages' <head> still carry the
 * entry price for crawlers and must be kept in step by hand. */
(function () {
  var P = {
    annual: 99.99,
    lifetime: 149.99,
    courses: [
    {
      slug: 'blackjack', name: "BLACKJACK ACADEMY", accent: 'var(--gold)', modules: 11,
      tiers: { basic: 6.99, advanced: 12.99, master: 17.99 },
      unlocks: { basic: 4, advanced: 7, master: 11 },
      desc: "Basic strategy, splitting, insurance maths, card counting theory, 10,000-hand simulations, session replay with EV analysis. Every decision has a mathematically correct answer — learn them all.",
      stats: [{ num: "78+", label: "Scenarios" }, { num: "−0.5%", label: "Optimal edge", color: "var(--gold)" }, { num: "5", label: "Interactive tools" }]
    },
    {
      slug: 'poker', name: "POKER SCHOOL", accent: 'var(--green)', modules: 21,
      tiers: { basic: 6.99, advanced: 12.99, master: 17.99, pro: 24.99 },
      unlocks: { basic: 7, advanced: 14, master: 17, pro: 21 },
      desc: "Pot odds, equity vs range, GTO, ICM, Nash push/fold, bankroll and Kelly. 21 modules. The house doesn't play against you: it takes a fee, and your edge comes from your opponents' mistakes.",
      stats: [{ num: "21", label: "Modules" }, { num: "Free", label: "Module 1", color: "var(--green)" }, { num: "4", label: "Tiers" }]
    },
    {
      slug: 'sports-betting', name: "SPORTS BETTING MATHS", accent: 'var(--blue)', modules: 16,
      tiers: { basic: 6.99, advanced: 12.99, master: 17.99 },
      unlocks: { basic: 5, advanced: 11, master: 16 },
      desc: "Odds and implied probability, the bookmaker's margin, value, accumulators, Poisson goal models, Asian handicaps, Kelly staking, exchanges, free bets, hedging and in-play prices. 16 modules.",
      stats: [{ num: "16", label: "Modules" }, { num: "Free", label: "Module 1", color: "var(--blue)" }, { num: "3", label: "Tiers" }]
    },
    {
      slug: 'roulette', name: "ROULETTE REALITY CHECK", accent: 'var(--red)', modules: 5,
      tiers: { full: 3.99 },
      desc: "Every bet's 2.70% edge, the Martingale and other systems worked out exactly, how often streaks happen, and what a session costs on average.",
      stats: [{ num: "2.70%", label: "House edge", color: "var(--red)" }, { num: "0", label: "Systems that work" }, { num: "100k", label: "Simulated spins" }]
    },
    {
      slug: 'craps', name: "CRAPS DECODED", accent: 'var(--gold)', modules: 5,
      tiers: { full: 3.99 },
      desc: "Two-dice chances, the pass line worked out exactly, why odds bets have no edge, the edge on every bet from 1.36% to 16.67%, and what an hour of play costs.",
      stats: [{ num: "0%", label: "Odds bet edge", color: "var(--green)" }, { num: "16.67%", label: "\"Any 7\" edge", color: "var(--red)" }, { num: "36", label: "Dice outcomes" }]
    },
    {
      slug: 'slots', name: "SLOTS: THE UGLY TRUTH", accent: '#e040fb', modules: 7,
      tiers: { full: 1.99 },
      desc: "RTP doesn't mean what you think. Near misses are programmed. Bonus features are priced in. We run 1,000 spins live and watch the maths do its thing.",
      stats: [{ num: "2-15%", label: "House edge", color: "#e040fb" }, { num: "0", label: "Strategies" }, { num: "1k", label: "Live sim spins" }]
    },
    {
      slug: 'lottery', name: "LOTTERY MATHS", accent: '#facc15', modules: 6,
      tiers: { full: 1.99 },
      desc: "Two rounds, 6 from 59: counting the lines, what a £2 line is worth, lucky and hot numbers, syndicates and Must Be Won rolldowns, the lifetime cost, and Powerball's 30-year jackpot.",
      stats: [{ num: "1 in 22.5m", label: "Jackpot odds per line", color: "#facc15" }, { num: "−55%", label: "Expected return", color: "var(--red)" }, { num: "£5,200", label: "50-year cost" }]
    },
    {
      slug: 'baccarat', name: "BACCARAT BREAKDOWN", accent: '#b8860b', modules: 4,
      tiers: { full: 1.99 },
      desc: "How the cards are dealt, the Banker drawing table, Banker, Player and Tie worked out exactly, what commission does, and how often scorecard runs turn up.",
      stats: [{ num: "1.06%", label: "Banker edge", color: "#b8860b" }, { num: "14.36%", label: "Tie edge", color: "var(--red)" }, { num: "0", label: "Decisions" }]
    },
    {
      slug: 'trading', name: "TRADING MATHS", accent: '#10b981', modules: 6,
      tiers: { basic: 6.99, advanced: 12.99 },
      unlocks: { basic: 3, advanced: 6 },
      desc: "Why most traders lose, risk/reward ratios, position sizing, Kelly criterion, survivorship bias, and the variance that kills accounts. The maths behind the charts.",
      stats: [{ num: "80%", label: "Of traders lose", color: "var(--red)" }, { num: "1-2%", label: "Risk per trade", color: "#10b981" }, { num: "6", label: "Core concepts" }]
    },
    {
      slug: 'crypto-trading', name: "CRYPTO TRADING MATHS", accent: '#f97316', modules: 10,
      tiers: { basic: 9.99, advanced: 14.99, master: 24.99 },
      unlocks: { basic: 4, advanced: 7, master: 10 },
      desc: "Volatility, leverage, AMMs, impermanent loss, funding rates, MEV, and risk management — the mathematics behind every crypto trade.",
      stats: [{ num: "129", label: "Scenarios" }, { num: "10", label: "Interactive tools" }, { num: "$2T+", label: "Market", color: "#f97316" }]
    },
    {
      slug: 'options', name: "OPTIONS MATHS", accent: '#06b6d4', modules: 10,
      tiers: { basic: 9.99, advanced: 17.99, master: 29.99 },
      unlocks: { basic: 4, advanced: 7, master: 10 },
      desc: "Black-Scholes, the Greeks, implied volatility, and multi-leg strategies — explained from first principles.",
      stats: [{ num: "120", label: "Scenarios" }, { num: "10", label: "Interactive tools" }, { num: "Free", label: "Module 1", color: "#06b6d4" }]
    }
    ]
  };

  var bySlug = {};
  P.courses.forEach(function (c) { bySlug[c.slug] = c; });

  function fmt(n) { return '\u00a3' + n.toFixed(2); }

  function tierPrices(c) { return Object.keys(c.tiers).map(function (k) { return c.tiers[k]; }); }

  function fromPrice(c) { return Math.min.apply(null, tierPrices(c)); }

  function tierCount(c) { return Object.keys(c.tiers).length; }

  function label(key) {
    if (key === 'annual' || key === 'lifetime') return fmt(P[key]);
    if (key === 'course-min') {
      return fmt(Math.min.apply(null, P.courses.map(fromPrice)));
    }
    var dot = key.indexOf('.');
    if (dot !== -1) {
      var c1 = bySlug[key.slice(0, dot)];
      var t = c1 && c1.tiers[key.slice(dot + 1)];
      return t ? fmt(t) : '';
    }
    var c = bySlug[key];
    if (!c) return '';
    return (tierCount(c) > 1 ? 'From ' : '') + fmt(fromPrice(c));
  }

  function eyebrow(c) {
    var n = tierCount(c);
    return c.modules + ' modules \u00b7 ' + (n > 1 ? n + ' tiers' : 'Single tier');
  }

  // Stored flag value -> highest module it opens, for one course.
  function unlocks(slug) {
    var c = bySlug[slug];
    if (!c) return null;
    return c.unlocks || { 'true': c.modules };
  }

  // "<slug>.<tier>" -> "Modules 1–N", or "All N modules" for the top tier.
  function tierRange(key) {
    var dot = key.indexOf('.');
    var c = bySlug[key.slice(0, dot)];
    var n = c && c.unlocks && c.unlocks[key.slice(dot + 1)];
    if (!n) return '';
    return n >= c.modules ? 'All ' + c.modules + ' modules' : 'Modules 1\u2013' + n;
  }

  function fill(root, attr, fn) {
    var els = (root || document).querySelectorAll('[' + attr + ']');
    for (var i = 0; i < els.length; i++) {
      var t = fn(els[i].getAttribute(attr));
      if (t) els[i].textContent = t;
    }
  }

  function render(root) {
    fill(root, 'data-price', label);
    fill(root, 'data-tier-range', tierRange);
  }

  P.fmt = fmt;
  P.label = label;
  P.eyebrow = eyebrow;
  P.render = render;
  P.unlocks = unlocks;
  P.tierRange = tierRange;
  P.course = function (slug) { return bySlug[slug]; };
  P.courseCount = P.courses.length;
  window.MW_PRICES = P;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { render(); });
  } else {
    render();
  }
})();
