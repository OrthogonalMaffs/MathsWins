/* Craps, Module 2: the pass line.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/craps/module-2/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * The pass line is worked out here in 1,980ths (36 × 55), the smallest share
 * in which every way of winning is a whole number. scripts/test-casino-engine.js
 * checks the casino engine's pass and don't pass lines against these
 * fractions and against a simulation of the rules.
 */
'use strict';

var inputs = {
  stake: 10, share: 1980,
  whole: 1, two: 2, six: 6
};

var results = {
  outcomes: { is: 'six * six', as: 'int' },
  ways7: { is: 'six', as: 'int' },
  // 11 is 5 and 6 or 6 and 5
  eleven: { is: 'two', as: 'int' },
  natural: { is: 'ways7 + eleven', as: 'int' },
  // 2 has one way, 3 has two, 12 has one
  craps: { is: 'whole + two + whole', as: 'int' },
  point: { is: 'outcomes - natural - craps', as: 'int' },
  pNatural: { is: 'natural / outcomes', as: 'pct2' },
  pCraps: { is: 'craps / outcomes', as: 'pct2' },
  pPoint: { is: 'point / outcomes', as: 'pct2' },
  // Ways for each point: 4 and 10 have 3, 5 and 9 have 4, 6 and 8 have 5
  w4: { is: 'two + whole', as: 'int' },
  w5: { is: 'two + two', as: 'int' },
  w6: { is: 'six - whole', as: 'int' },
  // Wins out of every 1,980 bets
  nNatural: { is: 'share * natural / outcomes', as: 'int' },
  n4: { is: 'share * w4 / outcomes * w4 / (w4 + ways7)', as: 'int' },
  n5: { is: 'share * w5 / outcomes * w5 / (w5 + ways7)', as: 'int' },
  n6: { is: 'share * w6 / outcomes * w6 / (w6 + ways7)', as: 'int' },
  nWin: { is: 'nNatural + two * (n4 + n5 + n6)', as: 'int' },
  nLose: { is: 'share - nWin', as: 'int' },
  pWin: { is: 'nWin / share', as: 'pct2' },
  edge: { is: '(nLose - nWin) / share', as: 'pct2' },
  loss: { is: 'stake * (nLose - nWin) / share', as: 'gbpAbs', sign: 'positive' },
  // Don't pass, bar 12: a come-out 12 (1 way in 36) is a push
  nPush: { is: 'share / outcomes', as: 'int' },
  nDontWin: { is: 'nLose - nPush', as: 'int' },
  dontEdge: { is: '(nWin - nDontWin) / share', as: 'pct2' },
  dontLoss: { is: 'stake * (nWin - nDontWin) / share', as: 'gbpAbs', sign: 'positive' }
};

module.exports = {
  course: 'craps',
  module: 2,
  title: 'The pass line',
  sub: 'The main bet at the craps table: how it plays, its exact chance of winning, what it costs, and the bet against it.',
  description: 'The craps pass line worked out exactly: it wins 976 bets in 1,980, a 1.41% edge, and don\'t pass, bar 12, has a 1.36% edge.',
  next: 'Next: Module 3, odds bets: the extra bet behind the pass line that pays true odds, and what it does and doesn\'t change.',

  inputs: inputs,
  results: results,

  problem: [
    'The pass line wins straight away on a 7 or 11, loses on 2, 3 or 12, and otherwise sets a point that must come again before a 7. It pays 1 to 1.',
    'The first roll favours the bet two to one. Does that make the pass line a winning bet? If not, what does a {{stake|gbp}} bet cost?',
    'By the end of this module you\'ll be able to work it out exactly. (The answers are in section 4.)'
  ],
  one: 'The pass line wins 976 bets in every 1,980 and loses 1,004, so it costs {{edge}} of each stake on average; don\'t pass is its mirror, with a 12 made a push so it costs a little less, {{dontEdge}}.',
  outcomes: [
    'Explain how the pass line is played: the come-out roll and the point.',
    'Work out the pass line\'s chance of winning, adding the ways it can win.',
    'Work out the pass line\'s edge and what a bet costs on average.',
    'Explain why don\'t pass needs a push on 12, and what its edge is.'
  ],
  why: 'The pass line is the bet the game is built around and one of the cheapest in the casino. Working it out exactly shows how a bet can look favourable on the first roll and still lose on average.',

  sections: [
    {
      title: 'How the bet plays',
      body: [
        { term: '<dfn>Come-out roll</dfn>: the first roll of a round. <dfn>Point</dfn>: a come-out total of 4, 5, 6, 8, 9 or 10; the round then goes on until the point comes again (the bet wins) or a 7 comes (it loses).' },
        { mb: [
          'Win at once, 7 or 11:',
          '  {{ways7}} + {{eleven}} = {{natural}} ways',
          'Lose at once, 2, 3 or 12: {{craps}} ways',
          'Point: {{outcomes}} − {{natural}} − {{craps}} = {{point}} ways'
        ] },
        { pln: 'On the come-out roll the bet wins {{pNatural}} of the time and loses {{pCraps}}: two to one in its favour. The other {{pPoint}} of the time a point is set, and the 7 is then the enemy: every point has fewer ways than the 7.' },
        { recap: [
          'Come-out: 7 or 11 wins, 2, 3 or 12 loses, anything else sets a point.',
          'Point: it must come again before a 7.'
        ] }
      ]
    },
    {
      title: 'The chance of winning',
      body: [
        'The bet can win on a come-out 7 or 11, or by setting a point and making it. Each point is two steps: the chance of rolling it, times the chance it then comes before a 7 (Module 1). Counting out of every {{share|count}} bets keeps every piece a whole number.',
        { box: 'example', tag: 'Worked example: wins in 1,980 bets', body: [
          { mb: [
            '7 or 11: {{share|count}} × {{natural}} ÷ {{outcomes}} = {{nNatural}}',
            'Point 4, rolled then made:',
            '  {{share|count}} × {{w4}} ÷ {{outcomes}} × {{w4}} ÷ ({{w4}} + {{ways7}})',
            '  = {{n4}}; the same for point ten',
            'Point 5 or 9: {{n5}} each',
            'Point 6 or 8: {{n6}} each',
            'Wins: {{nNatural}} + {{two}} × ({{n4}} + {{n5}} + {{n6}})',
            '= <span class="hl">{{nWin}}</span> in {{share|count}}, {{pWin}}'
          ] },
          { pln: 'Out of every {{share|count}} pass bets, {{nNatural}} win on the come-out and {{nWin}} win in all: {{pWin}}. The bet loses the other {{nLose}}.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'The come-out roll wins twice as often as it loses. So the pass line is in the player\'s favour?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> Most rounds aren\'t settled on the come-out: {{pPoint}} of the time a point is set, and every point is less likely than the 7 to come first. The losses there outweigh the come-out\'s advantage, and the bet wins only {{pWin}} of the time.'
          ] } }
        ] },
        { recap: [
          'Pass line wins {{nWin}} bets in {{share|count}}: {{pWin}}.',
          'The come-out favours the bet; the points don\'t.'
        ] }
      ]
    },
    {
      title: 'What it costs, and the bet against it',
      body: [
        'Paid 1 to 1, the bet gains a stake on each win and loses one on each loss, so its edge is the losses minus the wins, out of all bets.',
        { mb: [
          'Edge: ({{nLose}} − {{nWin}}) ÷ {{share|count}} = {{edge}}',
          'On {{stake|gbp}}: {{stake|gbp}} × {{edge}} = {{loss}}'
        ] },
        { pln: 'In every {{share|count}} bets the pass line loses {{nLose}} and wins {{nWin}}, so it loses {{edge}} of each stake, {{loss}} on a {{stake|gbp}} bet on average.' },
        { term: '<dfn>Don\'t pass</dfn>: the bet against the pass line. <dfn>Push</dfn>: a result where the stake is returned, neither won nor lost.' },
        'Exactly reversed, don\'t pass would win {{nLose}} in {{share|count}}: a bet in the player\'s favour. So casinos make a come-out 12 a push for it ("bar 12"), turning {{nPush}} of its wins into pushes.',
        { mb: [
          'Don\'t pass wins: {{nLose}} − {{nPush}} = {{nDontWin}}',
          'Edge: ({{nWin}} − {{nDontWin}}) ÷ {{share|count}}',
          '= <span class="hl">{{dontEdge}}</span>'
        ] },
        { pln: 'Don\'t pass costs {{dontEdge}} of each stake on average, {{dontLoss}} on {{stake|gbp}}, a little less than the pass line\'s {{edge}}. Both lose on average. (Measured per bet that is won or lost, leaving out pushes, don\'t pass\'s edge is 1.40%.)' },
        { recap: [
          'Pass line edge: {{edge}}. Don\'t pass, bar 12: {{dontEdge}}.',
          'The bar 12 rule is what keeps don\'t pass from favouring the player.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Wins: {{nWin}} in {{share|count}} = {{pWin}}',
            'Edge: ({{nLose}} − {{nWin}}) ÷ {{share|count}} = {{edge}}',
            '{{stake|gbp}} bet: <span class="hl">{{loss}}</span> on average'
          ] },
          { pln: 'The come-out roll favours the pass line, but the points more than undo it. The bet wins {{pWin}} of the time and costs {{loss}} on average for each {{stake|gbp}} bet: {{edge}}.' }
        ] },
        { box: 'think', body: [
          '"Good start, bad middle. Wins a bit under half: one and a half per cent."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What is the chance a point is set on the come-out roll?',
              verdict: '{{pPoint}}.',
              a: '{{outcomes}} − {{natural}} − {{craps}} = {{point}} ways; {{point}} ÷ {{outcomes}} = {{pPoint}}.',
              think: '"Two rolls in three."'
            },
            {
              q: 'What does a {{stake|gbp}} pass line bet cost on average?',
              verdict: '{{loss}}.',
              a: '{{stake|gbp}} × ({{nLose}} − {{nWin}}) ÷ {{share|count}} = {{loss}}.',
              think: '"One and a half per cent of ten pounds."'
            },
            {
              q: 'Why does don\'t pass push on a come-out 12?',
              verdict: 'Without it, don\'t pass would favour the player.',
              a: 'Reversed exactly, it would win {{nLose}} bets in {{share|count}} and lose {{nWin}}. The push on 12 takes away {{nPush}} of those wins.',
              think: '"Take the house\'s side and the house wants its cut back."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'the come-out favours the bet, so the bet is a winner.', right: 'the points cost more than the come-out gains: the bet wins {{pWin}}.' },
            { wrong: 'adding the chances of each total rolled on the come-out.', right: 'each point also has to be made before a 7: multiply the two chances.' },
            { wrong: 'don\'t pass is a winning bet because it is the house\'s side.', right: 'bar 12 makes it lose {{dontEdge}} on average.' },
            { wrong: 'a pass bet at a hot table costs less.', right: 'every round has the same chances: {{edge}} on average.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Pass line wins {{nWin}} in {{share|count}}',
            'Pass edge: {{edge}}',
            'Don\'t pass, bar 12: {{dontEdge}}',
            'Cost = stake × edge'
          ] }
        ] },
        { recap: [
          'The pass line wins {{pWin}} of the time and costs {{edge}} of each stake.',
          'Don\'t pass, bar 12, costs {{dontEdge}}.',
          'Both lose on average; neither changes with how the table is running.'
        ] }
      ]
    }
  ],

  tool: { name: 'passline', intro: 'Choose the pass line or don\'t pass, and type a stake. It shows how often the bet wins, loses and pushes, and what it costs on average.' },

  practice: [
    { q: 'How many ways does the come-out roll win at once?', answer: 'natural', explain: '7 has {{ways7}} ways and 11 has {{eleven}}: {{ways7}} + {{eleven}} = {{natural}}.' },
    { q: 'What is the chance a point is set?', answer: 'pPoint', explain: '{{point}} ÷ {{outcomes}} = {{pPoint}}.' },
    { q: 'What is the chance the pass line wins?', answer: 'pWin', explain: '{{nWin}} ÷ {{share|count}} = {{pWin}}.' },
    { q: 'What is the pass line\'s edge?', answer: 'edge', explain: '({{nLose}} − {{nWin}}) ÷ {{share|count}} = {{edge}}.' },
    { q: 'What does a {{stake|gbp}} pass bet cost on average?', answer: 'loss', explain: '{{stake|gbp}} × {{edge}} = {{loss}}.' },
    { q: 'What is the edge on don\'t pass, bar 12?', answer: 'dontEdge', explain: '({{nWin}} − {{nDontWin}}) ÷ {{share|count}} = {{dontEdge}}.' }
  ]
};
