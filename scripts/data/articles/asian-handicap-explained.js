/* Article: Asian handicaps, how each line settles and what a fair price is.
 *
 * Content only. scripts/build-articles.js turns this into
 * learn/asian-handicap-explained/index.html; the standard is
 * .claude/rules/article-standard.md.
 *
 * Every figure is Sports Betting Maths Module 9's
 * (scripts/data/lessons/sports-betting/09.js), read from that content file:
 * Module 6's match (expected goals 1.62 and 0.968), the home side at −0.75 at a
 * price of 2.05, and a £10 stake. The goal-difference chances are the
 * module's Poisson sums (to ten goals a side); the betting engine's asianSplit()
 * and asianFair() agree with them at every precision shown (checked 22 Dec 2026). The match and the price are
 * examples, put against no real fixture or bookmaker. Written 22 Dec 2026 (Q77).
 */
'use strict';

var m9 = require('../lessons/sports-betting/09.js');

module.exports = {
  slug: 'asian-handicap-explained',
  title: 'Asian handicaps explained: how lines settle',
  description: 'Asian handicap betting worked through: level ball, half, whole and quarter lines, how each settles, why a quarter line is two bets, and fair prices.',
  checked: '22 December 2026',
  hub: { topic: 'betting', eyebrow: 'Sports betting', order: 10 },
  sub: 'Goals added to one side before the bet is settled: which lines can push, how a quarter line splits the stake, and how a fair price comes from the goal difference.',
  one: 'An Asian handicap adds goals to one side before the result is settled; a whole-goal line can push and give the stake back, and a quarter line is two half-stakes on the lines either side.',

  inputs: m9.inputs,
  results: m9.results,

  sections: [
    {
      title: 'What a handicap does',
      body: [
        { term: 'An <dfn>Asian handicap</dfn> is a bet on one side with goals added to or taken from its score before the bet is settled. A handicap of −1 means the side\'s score counts one goal less; +1 means one goal more.' },
        { term: 'A <dfn>push</dfn> is a result where, after the handicap, the two sides are level: the stake comes back, and nothing is won or lost.' },
        'Add the handicap to the score of the side backed. If it is then ahead, the bet wins; level, it pushes; behind, it loses. So every line is settled on one figure: the side\'s winning margin.',
        'The examples use an invented match in which the home side is expected to score {{lh|dec3}} goals and the away side {{la|dec3}}. Counting goals as Sports Betting Maths does, with a Poisson model, the home side\'s margin comes out as:',
        { mb: [
          'Wins by 2 or more:  {{by2}}',
          'Wins by exactly 1:  {{by1}}',
          'Draw:               {{level}}',
          'Loses:              {{behind}}'
        ] },
        { pln: 'The home side wins {{win}} of the time: by two or more {{by2}}, by exactly one {{by1}}.' }
      ]
    },
    {
      title: 'Half-goal and level-ball lines',
      body: [
        'A half-goal line can never leave the sides level, so it never pushes. The home side at −0.5 wins only on a home win: it is the plain home win. At +0.5 it wins on a home win or a draw, {{plusHalf}} of the time.',
        { term: '<dfn>Level ball</dfn> (a handicap of 0, also sold as "draw no bet") wins if the side wins and pushes on a draw.' },
        { term: 'A <dfn>fair price</dfn> is the decimal price at which a stake comes back in full on average, neither won nor lost. The win pays the price and the push returns the stake, so win × price + push = 1, and price = (1 − push) ÷ win, with the chances as shares of the stake.' },
        { box: 'example', tag: 'Worked example: level ball, home', body: [
          { mb: [
            'Win {{win}}, push {{level}}',
            'Fair price:',
            '  ({{whole}} − {{level|pct2}}) ÷ {{win|pct2}}',
            '  = {{lbFair}}'
          ] },
          { pln: 'With the draw returned, the fair price falls from {{winFair}} for the plain home win to {{lbFair}}.' }
        ] }
      ]
    },
    {
      title: 'Whole-goal lines can push',
      body: [
        'At −1, the home side has to win by two to win the bet. Winning by exactly one leaves it level after the handicap: a push, and the stake comes back.',
        { box: 'example', tag: 'Worked example: home −1', body: [
          { mb: [
            'Win {{by2}}, push {{by1}}',
            'Fair price:',
            '  ({{whole}} − {{by1|pct2}}) ÷ {{by2|pct2}}',
            '  = {{m1Fair}}'
          ] },
          { pln: 'Only wins by two or more pay, and a one-goal win gives the stake back, so −1 is priced well above the plain win: {{m1Fair}} against {{winFair}}.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'At −1, does a one-goal home win lose the bet?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> After the handicap the score is level, so it pushes: the stake comes back. Only at −1.5 does a one-goal win lose.'
          ] } }
        ] }
      ]
    },
    {
      title: 'Why a quarter line is two bets',
      body: [
        { term: 'A <dfn>quarter line</dfn> (such as −0.25, −0.75 or +1.25) splits the stake in half: one half on the line a quarter below, the other on the line a quarter above. Each half is settled on its own.' },
        'Home −0.75 is half the stake at −0.5 and half at −1. Take {{stake|gbp}} on it at a price of {{price|dec2}}, an example price.',
        { box: 'example', tag: 'Worked example: settling home −0.75', body: [
          { mb: [
            'Wins by 2+: both halves win',
            '  {{stake|gbp}} × {{price|dec2}} = {{backBy2}}',
            'Wins by 1: half wins, half pushes',
            '  {{stake|gbp}} ÷ {{two}} × {{price|dec2}} + {{stake|gbp}} ÷ {{two}}',
            '  = {{backBy1}}',
            'Draw or loses: both halves lose'
          ] },
          { pln: 'A one-goal win pays {{halfStake}} at {{price|dec2}} on the −0.5 half and gives {{halfStake}} back on the −1 half: {{backBy1}} in all, sometimes called a half win.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'You back the home side at −0.25 and the match is drawn. Is the whole stake lost?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: half is lost and half comes back.</strong> −0.25 is half at 0, which pushes on a draw, and half at −0.5, which loses.'
          ] } }
        ] }
      ]
    },
    {
      title: 'A quarter line\'s fair price',
      body: [
        'A quarter line\'s chances are its two halves\' chances, each counted at half weight.',
        { box: 'example', tag: 'Worked example: home −0.75', body: [
          { mb: [
            'Won:',
            '  ({{win|pct2}} + {{by2|pct2}}) ÷ {{two}} = {{qWon}}',
            'Pushed:  {{by1|pct2}} ÷ {{two}} = {{qPush}}',
            'Lost:    {{qLost}}',
            'Fair price:',
            '  ({{whole}} − {{qPush|pct2}}) ÷ {{qWon|pct2}}',
            '  = {{qFair}}'
          ] },
          { pln: 'On average {{qWon}} of the stake wins and {{qPush}} comes back. The fair price, {{qFair}}, sits between the two neighbouring lines\' fair prices, {{winFair}} and {{m1Fair}}.' }
        ] },
        { box: 'example', tag: 'Worked example: the example price against the model', body: [
          { mb: [
            'Per {{whole|gbp}} staked, on the model\'s chances:',
            '  {{qWon|pct2}} × {{price|dec2}} + {{qPush|pct2}} − £{{whole}}',
            '  = {{ev}}'
          ] },
          { pln: 'At {{price|dec2}}, below the model\'s fair price of {{qFair}}, each {{whole|gbp}} staked loses about {{ev|gbpAbs}} on average on the model\'s chances. That compares the price with one model; it does not show which of the two is right.' }
        ] }
      ]
    }
  ],

  faq: [
    { q: 'What does −0.75 mean in an Asian handicap?', a: 'Half the stake goes on the side at −0.5 and half at −1. A win by two or more wins both halves; a win by exactly one wins the −0.5 half and pushes the −1 half; a draw or a loss loses both.' },
    { q: 'What is a push in Asian handicap betting?', a: 'A result where, after the handicap, the two sides are level. The stake comes back and nothing is won or lost. Only whole-goal lines and level ball can push.' },
    { q: 'How much does {{stake|gbp}} at −0.75 return on a one-goal win?', a: 'At a price of {{price|dec2}}, {{backBy1}}: {{halfStake}} at {{price|dec2}} on the −0.5 half, and {{halfStake}} back on the −1 half.' },
    { q: 'Is level ball the same as draw no bet?', a: 'Yes. A handicap of 0 wins if the side wins and pushes on a draw.' },
    { q: 'How is a fair price worked out for an Asian handicap?', a: 'Fair price = (1 − push) ÷ win, with the chances of winning and pushing as shares of the stake. In the example, home −1 wins {{by2}} and pushes {{by1}}, a fair price of {{m1Fair}}.' }
  ],

  sources: {},
  related: { courses: ['sports-betting'], tools: ['asian-handicap-calculator'], lessons: ['sports-betting/9'] },
  closing: 'This is a mathematical education article, not betting advice. The match, the price and the stake on this page are examples.'
};
