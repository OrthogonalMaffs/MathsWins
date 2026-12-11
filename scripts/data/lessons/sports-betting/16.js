/* Sports Betting Maths, Module 16: In-play.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/sports-betting/module-16/index.html; the format and the teaching
 * standard are in .claude/rules/lesson-standard.md. Numbers work as in
 * Module 1.
 *
 * The match is Module 6's, with Module 8's split of the goals between the
 * halves. The goals still to come are Poisson at the share of each average
 * still to be played, spread evenly within each half. Goal differences are
 * added up to 10 goals a side; the chance left beyond that is below one in a
 * million. The bookmaker's in-play price is an example.
 */
'use strict';

var MOST = 10;
function goals(k, rate) {
  var f = 'exp(0 - ' + rate + ')', fact = 1;
  for (var i = 1; i <= k; i++) { f += ' * ' + rate; fact *= i; }
  return '(' + f + (fact > 1 ? ' / ' + fact : '') + ')';
}
// The chance that the goals still to come, at share `left` of each average, end with home minus away = d.
function diff(d, left) {
  var h = '(' + left + ' * lh)', a = '(' + left + ' * la)', terms = [];
  for (var x = 0; x <= MOST; x++) if (x + d >= 0 && x + d <= MOST) terms.push(goals(x + d, h) + ' * ' + goals(x, a));
  return '(' + terms.join(' + ') + ')';
}
// The chance the final result, from `lead` up now, is a home win (sign 1), draw (0) or away win (−1).
function final(left, lead, sign) {
  var t = [];
  for (var d = -MOST; d <= MOST; d++) { var f = lead + d, s = f > 0 ? 1 : f === 0 ? 0 : -1; if (s === sign) t.push(diff(d, left)); }
  return t.join(' + ');
}

var inputs = {
  lh: 1.620, la: 0.968,
  // Module 8's first-half share of the goals
  share: 0.45,
  // Minutes: a half, the match, and two moments
  half: 45, full: 90, early: 35, late: 80,
  // A bookmaker's in-play price on the home win at 1–0 after 35 minutes
  inPrice: 1.25,
  whole: 1
};

var results = {
  // Share of the goals still to come
  leftEarly: { is: '(whole - share) + share * (half - early) / half', as: 'pct1' },
  leftLate: { is: '(whole - share) * (full - late) / half', as: 'pct1' },
  hEarly: { is: 'leftEarly * lh', as: 'dec3' },
  aEarly: { is: 'leftEarly * la', as: 'dec3' },
  // At 1–0 after 35 minutes
  home1: { is: final('leftEarly', 1, 1), as: 'pct1' },
  draw1: { is: final('leftEarly', 1, 0), as: 'pct1' },
  away1: { is: final('leftEarly', 1, -1), as: 'pct1' },
  fair1: { is: 'whole / home1', as: 'dec2' },
  ev1: { is: 'home1 * inPrice - whole', as: 'gbpSigned', sign: 'negative' },
  // At 0–0 after 35 minutes
  home0: { is: final('leftEarly', 0, 1), as: 'pct1' },
  goalEarly: { is: 'home1 - home0', as: 'pp1' },
  // At 1–0 and 0–0 after 80 minutes
  homeLate1: { is: final('leftLate', 1, 1), as: 'pct1' },
  homeLate0: { is: final('leftLate', 0, 1), as: 'pct1' },
  goalLate: { is: 'homeLate1 - homeLate0', as: 'pp1' },
  drawLate0: { is: final('leftLate', 0, 0), as: 'pct1' }
};

module.exports = {
  course: 'sports-betting',
  module: 16,
  title: 'In-play',
  sub: 'In-play betting maths: how the chances change as the clock runs, what a goal is worth at different times, and pricing a match from its current score.',
  description: 'In-play betting maths: the goals still to come, chances from the current score and minute, why a late goal matters more, and in-play value.',
  next: 'That\'s the course. Module 1 is always there for the basics; the tools in each module work on any match you want to price.',

  inputs: inputs,
  results: results,

  problem: [
    'Module 6\'s match: the home side is expected to score {{lh|dec3}} goals, the away side {{la|dec3}}. After {{early}} minutes the home side leads 1–0.',
    'A bookmaker offers the home win at <strong>{{inPrice|dec2}}</strong>. What chance does the model give it now, and is the price value? And how much is a goal worth at {{early}} minutes against at {{late}}?',
    '(The answers are in section 4.)'
  ],
  one: 'In-play, only the goals still to come are uncertain: each side\'s average shrinks with the time left, so the current score counts for more as the clock runs.',
  outcomes: [
    'Work out the share of each side\'s goals still to come at a given minute.',
    'Work out the chance of each final result from the score and the minute.',
    'Explain why the same goal changes the chances more late in a match.',
    'Value an in-play price against the model\'s chance, and say what the model leaves out.'
  ],
  why: 'Prices move fast during a match, and a price that looks long or short is hard to judge by eye. The model from Modules 6 to 8 prices any score at any minute.',

  sections: [
    {
      title: 'The goals still to come',
      body: [
        { term: '<dfn>In-play betting</dfn>: betting while the match is being played, at prices that change with the score and the clock.' },
        'Only the goals still to come are uncertain. With Module 8\'s split, {{share|pct0}} of the goals before half-time and the rest after, each spread evenly through its half:',
        { mb: [
          'After {{early}} minutes:',
          '  still to come: {{leftEarly}}',
          '  home {{leftEarly|pct1}} × {{lh|dec3}} = {{hEarly}}',
          '  away {{leftEarly|pct1}} × {{la|dec3}} = {{aEarly}}',
          'After {{late}} minutes: {{leftLate}} still to come'
        ] },
        { pln: 'After {{early}} minutes, about {{leftEarly}} of each side\'s goals are still to come; after {{late}}, only {{leftLate}}. The rest of the match is a smaller Poisson match.' },
        { recap: [
          'Still to come = the share of each half left, weighted by that half\'s share of the goals.',
          'The rest of the match is Poisson at those smaller averages.'
        ] }
      ]
    },
    {
      title: 'Chances from the score',
      body: [
        'Add the goals still to come to the current score. From 1–0, the home side wins unless the away side outscores it from here:',
        { mb: [
          '1–0 after {{early}} minutes:',
          '  home win {{home1}}',
          '  draw     {{draw1}}',
          '  away win {{away1}}',
          'Fair price, home win: <span class="hl">{{fair1}}</span>'
        ] },
        { pln: 'From 1–0 after {{early}} minutes the home side wins {{home1}} of the time: a fair price of {{fair1}}. It\'s the same grid as Module 6, at the smaller averages, shifted by the goal already scored.' },
        { box: 'met', body: [
          'Module 8\'s draw/home worked the same way: the half-time score plus the second half on its own. In-play just moves the dividing line to any minute.'
        ] },
        { recap: [
          'Final result = the score now plus the goals still to come.',
          'Fair price = 1 ÷ that chance, as always.'
        ] }
      ]
    },
    {
      title: 'What a goal is worth',
      body: [
        'The same 1–0 lead means more as the clock runs, because less can happen after it:',
        { mb: [
          'Home win chance:',
          'After {{early}} minutes:',
          '  level {{home0}}, a goal up {{home1}}',
          '  the goal adds {{goalEarly}}',
          'After {{late}} minutes:',
          '  level {{homeLate0}}, a goal up {{homeLate1}}',
          '  the goal adds <span class="hl">{{goalLate}}</span>'
        ] },
        { pln: 'A home goal at {{early}} minutes adds {{goalEarly}} to the home side\'s chance; at {{late}} minutes it adds {{goalLate}}. Late in a match, a goal almost decides it.' },
        { box: 'trap', tag: 'Trap question', body: [
          'At 0–0 after {{late}} minutes, the draw is likely, so its price must be short. And short prices are safe bets. Right?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> The draw is likely, {{drawLate0}} here, and its price is short, but a short price isn\'t safe: one goal from either side ends it. Every price is still a chance and a pay-out, and value depends on whether the chance beats the price (Module 4).'
          ] } }
        ] },
        { wonder: {
          title: 'What does the model leave out in-play?',
          body: [
            'A lot that a live match shows: red cards, injuries, teams sitting back when ahead or attacking when behind, and goals coming in bursts. Module 6 noted these as limits of the model before kick-off; in-play they matter more, because the time left is short and one event changes it.'
          ]
        } },
        { box: 'one', body: ['In-play, the goals still to come shrink with the clock, so the score decides more and more: the chance of each result is the score now plus a smaller Poisson match.'] },
        { recap: [
          'A goal is worth more late than early.',
          'Short prices aren\'t safe; they\'re chances like any other.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            '1–0 after {{early}} minutes:',
            '  home win {{home1}}, fair {{fair1}}',
            'Per £1 at {{inPrice|dec2}}:',
            '  {{home1|pct2}} × {{inPrice|dec2}} − £{{whole}}',
            '  = <span class="hl">{{ev1}}</span>',
            'A goal is worth {{goalEarly}} at {{early}}',
            '  and {{goalLate}} at {{late}}'
          ] },
          { pln: 'The model gives the home win {{home1}}, a fair price of {{fair1}}. At {{inPrice|dec2}}, each £1 loses about {{ev1|gbpAbs}} on the model\'s chance. A home goal adds {{goalEarly}} to the home side\'s chance at {{early}} minutes and {{goalLate}} at {{late}}.' }
        ] },
        { box: 'think', body: [
          '"Two-thirds of the match to come, one goal up: the home side was the stronger side anyway. A bit under four in five. One-twenty-five needs four in five: just short."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'With {{share|pct0}} of the goals before half-time, what share is still to come after {{late}} minutes?',
              verdict: '{{leftLate}}.',
              a: 'The second half\'s {{whole|pct0}} − {{share|pct0}}, times the part of it left: ({{full}} − {{late}}) ÷ {{half}}. That\'s {{leftLate}}.',
              think: '"Ten minutes of a forty-five-minute half that holds fifty-five per cent."'
            },
            {
              q: 'At 1–0 after {{late}} minutes, what chance does the model give the home win?',
              verdict: '{{homeLate1}}.',
              a: 'The home side wins unless the away side outscores it in the {{leftLate}} still to come: {{homeLate1}}.',
              think: '"Very few goals left, and the away side needs two of them, or one to draw."'
            },
            {
              q: 'Why does a goal at {{late}} minutes change the chances more than one at {{early}}?',
              verdict: 'Fewer goals are still to come to undo it.',
              a: 'At {{early}} minutes {{leftEarly}} of the goals are still to come; at {{late}}, {{leftLate}}. A lead late has less time to be overturned: the goal adds {{goalLate}} against {{goalEarly}}.',
              think: '"Same goal, less time left to answer it."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'spreading the goals still to come evenly over the 90 minutes.', right: 'more come after half-time; use the share of each half left.' },
            { wrong: 'thinking a goal is worth the same whenever it\'s scored.', right: 'it adds {{goalEarly}} at {{early}} minutes and {{goalLate}} at {{late}}.' },
            { wrong: 'treating short in-play prices as safe.', right: 'one goal can end any of them; value still depends on chance against price.' },
            { wrong: 'trusting the model in-play as much as before kick-off.', right: 'red cards and teams changing how they play matter more with little time left.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Still to come, first half:',
            '  ({{whole}} − share) + share',
            '  × (minutes left in half ÷ {{half}})',
            'Second half:',
            '  ({{whole}} − share) × (minutes left ÷ {{half}})',
            '',
            'Final result = score now',
            '  + Poisson goals still to come'
          ] }
        ] },
        { recap: [
          'The goals still to come shrink with the clock.',
          'The score counts for more as the match goes on.',
          'The opening problem: home win {{home1}}, fair {{fair1}}; {{ev1}} per £1 at {{inPrice|dec2}}.'
        ] }
      ]
    }
  ],

  tool: { name: 'inplay', intro: 'Type each side\'s expected goals, the minutes played, the score and the first half\'s share of the goals; it gives the chance of each final result and its fair price.' },

  practice: [
    { q: 'With {{share|pct0}} of the goals before half-time, what share is still to come after {{early}} minutes?', answer: 'leftEarly', explain: '({{whole|pct0}} − {{share|pct0}}) + {{share|pct0}} × ({{half}} − {{early}}) ÷ {{half}} = {{leftEarly}}.' },
    { q: 'What is the home side\'s expected goals still to come after {{early}} minutes?', answer: 'hEarly', explain: '{{leftEarly|pct1}} × {{lh|dec3}} = {{hEarly}}.' },
    { q: 'At 1–0 after {{early}} minutes, what chance does the model give the home win?', answer: 'home1', explain: 'Every result of the goals still to come that leaves the home side ahead: {{home1}}.' },
    { q: 'What fair price is that?', answer: 'fair1', explain: '{{whole}} ÷ {{home1|pct2}} = {{fair1}}.' },
    { q: 'At 0–0 after {{late}} minutes, what chance does the model give the draw?', answer: 'drawLate0', explain: 'Neither side outscoring the other in the {{leftLate}} still to come: {{drawLate0}}.' },
    { q: 'On the model\'s chance, what is each £1 on the home win at {{inPrice|dec2}} worth?', answer: 'ev1', explain: '{{home1|pct2}} × {{inPrice|dec2}} − £{{whole}} = {{ev1}}.' },
    { q: 'A goal late in a match changes the chances…', options: ['more than an early goal', 'less than an early goal', 'by the same amount as an early goal'], answer: 'more than an early goal', explain: 'Less is still to come to undo it: {{goalLate}} at {{late}} minutes against {{goalEarly}} at {{early}}.' }
  ]
};
