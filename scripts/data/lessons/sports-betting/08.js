/* Sports Betting Maths, Module 8: Half-time bets.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/sports-betting/module-8/index.html; the format and the teaching
 * standard are in .claude/rules/lesson-standard.md. Numbers work as in
 * Module 1.
 *
 * The match is Module 6's: the same expected goals. Each half is treated as
 * its own Poisson match, the first at a share of each side's average and the
 * second at the rest, independent of the first. Goal differences are added up
 * to 10 goals a side in each half; the chance left beyond that is below one in
 * a billion at these averages. The bookmaker's price is an example chosen for
 * the arithmetic.
 */
'use strict';

var MOST = 10;
// The chance of exactly k goals at average rate `rate` (a bracketed formula), e^(−rate) × rate^k ÷ k!
function goals(k, rate) {
  var f = 'exp(0 - ' + rate + ')', fact = 1;
  for (var i = 1; i <= k; i++) { f += ' * ' + rate; fact *= i; }
  return '(' + f + (fact > 1 ? ' / ' + fact : '') + ')';
}
// The name of the result holding the chance of goal difference d in a half: f0, fP1, fM2 …
function name(half, d) { return half + (d === 0 ? '0' : (d > 0 ? 'P' : 'M') + Math.abs(d)); }
// The chance that a half ends with home goals minus away goals equal to d.
function diff(d, home, away) {
  var terms = [];
  for (var a = 0; a <= MOST; a++) if (a + d >= 0 && a + d <= MOST) terms.push(goals(a + d, home) + ' * ' + goals(a, away));
  return terms.join(' + ');
}
function sum(half, keep) {
  var t = [];
  for (var d = -MOST; d <= MOST; d++) if (keep(d)) t.push(name(half, d));
  return t.join(' + ');
}
// The chance of a half-time result and a full-time result together: every pair of
// first-half and second-half goal differences that gives both.
function both(ht, ft) {
  var sign = function (d) { return d > 0 ? 1 : d === 0 ? 0 : -1; }, t = [];
  for (var d1 = -MOST; d1 <= MOST; d1++) {
    if (sign(d1) !== ht) continue;
    var inner = [];
    for (var d2 = -MOST; d2 <= MOST; d2++) if (sign(d1 + d2) === ft) inner.push(name('s', d2));
    if (inner.length) t.push(name('f', d1) + ' * (' + inner.join(' + ') + ')');
  }
  return t.join(' + ');
}

var inputs = {
  // Module 6's expected goals
  lh: 1.620, la: 0.968,
  // The first half's share of the goals
  share: 0.45,
  // A bookmaker's price for draw at half-time, home win at full time
  dhPrice: 5.00,
  // Your turn: an even split
  even: 0.50,
  whole: 1
};

var results = {
  h1: { is: 'share * lh', as: 'dec3' },
  a1: { is: 'share * la', as: 'dec3' },
  later: { is: 'whole - share', as: 'pct0' },
  h2: { is: '(whole - share) * lh', as: 'dec3' },
  a2: { is: '(whole - share) * la', as: 'dec3' }
};
for (var d = -MOST; d <= MOST; d++) {
  results[name('f', d)] = { is: diff(d, '(share * lh)', '(share * la)'), as: 'pct2' };
  results[name('s', d)] = { is: diff(d, '((whole - share) * lh)', '((whole - share) * la)'), as: 'pct2' };
}
Object.assign(results, {
  // Half-time result
  htHome: { is: sum('f', function (d) { return d > 0; }), as: 'pct1' },
  htDraw: { is: name('f', 0), as: 'pct1' },
  htAway: { is: sum('f', function (d) { return d < 0; }), as: 'pct1' },
  // The second half on its own
  shHome: { is: sum('s', function (d) { return d > 0; }), as: 'pct1' },
  shDraw: { is: name('s', 0), as: 'pct1' },
  shAway: { is: sum('s', function (d) { return d < 0; }), as: 'pct1' },
  // The nine half-time/full-time results
  hh: { is: both(1, 1), as: 'pct1' }, hd: { is: both(1, 0), as: 'pct1' }, ha: { is: both(1, -1), as: 'pct1' },
  dh: { is: both(0, 1), as: 'pct1' }, dd: { is: both(0, 0), as: 'pct1' }, da: { is: both(0, -1), as: 'pct1' },
  ah: { is: both(-1, 1), as: 'pct1' }, ad: { is: both(-1, 0), as: 'pct1' }, aa: { is: both(-1, -1), as: 'pct1' },
  // Full time, added over half-time
  ftHome: { is: 'hh + dh + ah', as: 'pct1' },
  // Fair prices and value
  dhFair: { is: 'whole / dh', as: 'dec2' },
  hhFair: { is: 'whole / hh', as: 'dec2' },
  dhEv: { is: 'dh * dhPrice - whole', as: 'gbpSigned', sign: 'negative' },
  // Home leads at half-time but doesn't win: the lead is lost
  lost: { is: 'hd + ha', as: 'pct1' },
  // Your turn: an even split
  hEven: { is: 'even * lh', as: 'dec3' },
  aEven: { is: 'even * la', as: 'dec3' }
});

module.exports = {
  course: 'sports-betting',
  module: 8,
  title: 'Half-time bets',
  sub: 'Half-time/full-time bets and conditional probability: splitting a match into two halves, and pricing the nine combined results.',
  description: 'Half-time/full-time betting maths: splitting expected goals between the halves, conditional probability, and fair prices for all nine results.',
  next: 'Next: Module 9, where the goal difference prices Asian handicaps: lines that take the draw away, and quarter lines that split a stake in two.',

  inputs: inputs,
  results: results,

  problem: [
    'Module 6\'s match again: the home side is expected to score {{lh|dec3}} goals, the away side {{la|dec3}}.',
    'A bookmaker offers <strong>draw/home</strong>, level at half-time and a home win at full time, at <strong>{{dhPrice|dec2}}</strong>. What chance does the model give it, and what is each £1 staked worth on average?',
    'It needs a second figure: how the goals are shared between the halves. (The answer is in section 4.)'
  ],
  one: 'If each half is its own Poisson match and the second doesn\'t depend on the first, a half-time/full-time chance is the half-time chance times the chance the second half does the rest.',
  outcomes: [
    'Split each side\'s expected goals between the two halves.',
    'Work out the chance of each half-time result.',
    'Use conditional probability to find a full-time result given the half-time one.',
    'Price all nine half-time/full-time results and check they add up to the full-time result.'
  ],
  why: 'Half-time/full-time markets have nine results and long prices, which makes a mispriced one hard to spot by eye. It\'s also the clearest place in betting to see conditional probability at work.',

  sections: [
    {
      title: 'Two halves',
      body: [
        { term: '<dfn>Half-time/full-time</dfn> (HT/FT): a bet on the result at half-time and the result at full time together, such as draw/home: level at the break, home win at the end. There are nine combinations.' },
        'Goals aren\'t shared evenly between the halves. If each side scores a fixed share of its goals in the first half, each half is a Poisson match of its own.',
        { box: 'rule', tag: 'What the figures show', body: [
          'In the Premier League, more goals usually come after half-time. By late January 2024, 60.1% of that season\'s goals had come in the second half, more than in any of the five seasons before, where the highest share was 55.6%, in 2018/19 (Premier League, <em>The stats that show Liverpool are by far the strongest finishers</em>, 30 January 2024). The share moves from season to season, so treat it as an input you can change.'
        ] },
        { box: 'example', tag: 'Worked example: each half\'s expected goals', body: [
          { mb: [
            'First-half share: {{share|pct0}}',
            'Home:  {{share|pct0}} × {{lh|dec3}} = {{h1}}',
            'Away:  {{share|pct0}} × {{la|dec3}} = {{a1}}',
            '',
            'Second half: the other {{later}}',
            'Home:  {{later}} × {{lh|dec3}} = {{h2}}',
            'Away:  {{later}} × {{la|dec3}} = {{a2}}'
          ] },
          { pln: 'With {{share|pct0}} of the goals before the break, the home side is expected to score {{h1}} in the first half and {{h2}} in the second. The two halves add back up to {{lh|dec3}}.' }
        ] },
        'Each half\'s chances then come from Module 6\'s grid, built at that half\'s averages.',
        { mb: [
          'At half-time:',
          'Home ahead:  {{htHome}}',
          'Level:       <span class="hl">{{htDraw}}</span>',
          'Away ahead:  {{htAway}}'
        ] },
        { pln: 'With fewer goals before the break, a level half-time score is common: {{htDraw}} here, against Module 6\'s full-time draw of under a quarter.' },
        { recap: [
          'Each half is a Poisson match at its share of each side\'s average.',
          'The share is an input; recent seasons put a little under half the goals in the first half.'
        ] }
      ]
    },
    {
      title: 'Given the half-time score',
      body: [
        { term: '<dfn>Conditional probability</dfn>: the chance of one thing given that another has happened, written P(A | B), "A given B". It\'s the chance of both, divided by the chance of B.' },
        { mb: [
          'P(A | B) = P(A and B) ÷ P(B)'
        ] },
        { pln: 'Of all the matches level at half-time, what share go on to a home win? Count the ones that do both, and divide by all the ones level at half-time.' },
        'Here the model makes that easy. The second half doesn\'t depend on the first, so from level at half-time, the home side wins if, and only if, it wins the second half.',
        { mb: [
          'Second half on its own:',
          'Home wins it:  {{shHome}}',
          'Level:         {{shDraw}}',
          'Away wins it:  {{shAway}}',
          '',
          'Draw/home = P(level at HT)',
          '  × P(home wins second half)',
          '  = {{htDraw|pct2}} × {{shHome|pct2}}',
          '  = <span class="hl">{{dh}}</span>'
        ] },
        { pln: 'Level at half-time {{htDraw}} of the time, and from there a home win {{shHome}} of the time: draw/home happens in {{dh}} of matches.' },
        { box: 'trap', tag: 'Trap question', body: [
          'Draw/home needs the match to be 0–0 at half-time. Right?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> Any level score counts: 0–0, 1–1 and 2–2 at half-time are all draws. That\'s why the working uses the chance of level at half-time, {{htDraw}}, and not just the chance of 0–0. Leaving out the scoring draws undercounts draw/home badly.'
          ] } }
        ] },
        { wonder: {
          title: 'Do the halves really not affect each other?',
          body: [
            'Not exactly. A side that goes behind may attack harder, and a side ahead may sit back, so the second half partly depends on the first. The model leaves that out, as Module 6\'s left out any link between the two sides\' goals. It\'s a first approximation; Module 16 comes back to how a match changes as it goes on.'
          ]
        } },
        { recap: [
          'P(A | B) = P(A and B) ÷ P(B).',
          'From level at half-time, the full-time result is just the second half\'s result.'
        ] }
      ]
    },
    {
      title: 'All nine results',
      body: [
        'From a lead at half-time, the second half has to do less, or can undo more. Home ahead by one at the break wins unless the second half goes the away side\'s way by one or more. Every combination comes from adding up the first half\'s differences and the second half\'s.',
        { mb: [
          'Half-time down, full time across:',
          'Home:   H {{hh}}  D {{hd}}  A {{ha}}',
          'Level:  H {{dh}}  D {{dd}}  A {{da}}',
          'Away:   H {{ah}}  D {{ad}}  A {{aa}}'
        ] },
        { pln: 'Each row is a half-time result and each column a full-time one. Home/home is the likeliest of the nine at {{hh}}, a fair price of {{hhFair}}. A home lead is lost, to a draw or an away win, {{lost}} of the time.' },
        'The nine come to 100%, and each column adds up to Module 6\'s full-time chance:',
        { mb: [
          'Home win at full time:',
          '  {{hh|pct2}} + {{dh|pct2}} + {{ah|pct2}}',
          '  = {{ftHome}}'
        ] },
        { pln: 'Home/home, draw/home and away/home together are every home win, so they add up to Module 6\'s home win. That\'s a check on the whole grid: splitting a Poisson match into two Poisson halves loses nothing.' },
        { box: 'one', body: ['A half-time/full-time chance adds up every way the two halves can produce that pair of results; from level at half-time, it\'s the half-time chance times the second half\'s.'] },
        { recap: [
          'Nine combined results, adding up to 100%.',
          'Each full-time column adds up to the full-time result.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Draw/home:',
            '  {{htDraw|pct2}} × {{shHome|pct2}} = {{dh}}',
            'Fair price:  {{dhFair}}',
            '',
            'Per £1 at {{dhPrice|dec2}}:',
            '  {{dh|pct2}} × {{dhPrice|dec2}} − £{{whole}}',
            '  = <span class="hl">{{dhEv}}</span>'
          ] },
          { pln: 'The model gives draw/home {{dh}}, a fair price of {{dhFair}}. At {{dhPrice|dec2}}, each £1 loses about {{dhEv|gbpAbs}} on average on the model\'s chance. That rests on the model and on the {{share|pct0}} split: Module 11 is about whether to trust either.' }
        ] },
        { box: 'think', body: [
          '"Level at half-time: about two in five. The home side wins a second half a bit over two in five. Two-fifths of two-fifths: about one in six. Five is shorter than six, so the price is short of fair."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'With an even split, {{even|pct0}} of the goals in each half, what is the home side\'s expected first-half goals?',
              verdict: '{{hEven}}.',
              a: '{{even|pct0}} × {{lh|dec3}} = {{hEven}}.',
              think: '"Half of one-six-two."'
            },
            {
              q: 'At a {{share|pct0}} split, what is the chance the home side wins given it was level at half-time?',
              verdict: '{{shHome}}.',
              a: 'Draw/home ÷ level at half-time: it\'s the chance the home side wins the second half, {{shHome}}.',
              think: '"Level at the break, so the second half decides it on its own."'
            },
            {
              q: 'What is the chance a home lead at half-time is lost?',
              verdict: '{{lost}}.',
              a: 'Home/draw + home/away: {{hd|pct2}} + {{ha|pct2}} = {{lost}}.',
              think: '"The first row, less home/home."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'splitting goals evenly between the halves.', right: 'more usually come after half-time; the share is an input to set from the figures.' },
            { wrong: 'treating draw/home as needing 0–0 at half-time.', right: 'any level score counts: here level at half-time is {{htDraw}}.' },
            { wrong: 'multiplying the half-time and full-time chances.', right: 'they aren\'t independent; use the half-time chance times the second half\'s chance of doing the rest.' },
            { wrong: 'trusting a long price because the nine results look complicated.', right: 'check the nine add up to 100% and each column to the full-time result.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'First half: share × λ',
            'Second half: the rest × λ',
            '',
            'P(A | B) = P(A and B) ÷ P(B)',
            '',
            'Draw/home = P(level at HT)',
            '  × P(home wins second half)',
            'Columns add up to the',
            '  full-time result'
          ] }
        ] },
        { recap: [
          'Split λ between the halves; each half is a Poisson match.',
          'Conditional probability: from level at half-time, the second half decides.',
          'The opening problem: draw/home {{dh}}, fair price {{dhFair}}; {{dhEv}} per £1 at {{dhPrice|dec2}}.'
        ] }
      ]
    }
  ],

  tool: { name: 'htft', intro: 'Type each side\'s expected goals and the first half\'s share of the goals; it gives the half-time result and all nine half-time/full-time results with fair prices.' },

  practice: [
    { q: 'With {{share|pct0}} of the goals before half-time, what is the away side\'s expected first-half goals?', answer: 'a1', explain: '{{share|pct0}} × {{la|dec3}} = {{a1}}.' },
    { q: 'What is the chance the match is level at half-time?', answer: 'htDraw', explain: 'Every level first-half score added up: {{htDraw}}.' },
    { q: 'What is the chance the home side wins the second half on its own?', answer: 'shHome', explain: 'Every second-half score with more home goals, at {{h2}} and {{a2}}: {{shHome}}.' },
    { q: 'What is the chance of draw/home?', answer: 'dh', explain: '{{htDraw|pct2}} × {{shHome|pct2}} = {{dh}}.' },
    { q: 'What fair price does the model give draw/home?', answer: 'dhFair', explain: '{{whole}} ÷ {{dh|pct2}} = {{dhFair}}.' },
    { q: 'What is the chance of home/home?', answer: 'hh', explain: 'Every home lead at half-time that the second half doesn\'t undo: {{hh}}.' },
    { q: 'Home/home, draw/home and away/home add up to what?', options: ['The full-time home win', 'The half-time home lead', '100%'], answer: 'The full-time home win', explain: 'They are every way the home side can win: {{ftHome}}, Module 6\'s home win.' }
  ]
};
