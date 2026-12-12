/* Blackjack, Module 7: table rules.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/blackjack/module-7/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * Each house edge comes from the blackjack engine (houseEdge(rules(change)))
 * and is typed below with this note; scripts/test-blackjack-engine.js checks
 * each against the engine, and the engine's rule effects against the
 * published ones. One and two decks are outside the engine's range (4 to 8
 * decks), so their effect is the published figure: Wizard of Odds, "Blackjack
 * rule variations", measured from 8 decks (one deck 0.48 points, two decks
 * 0.19, six decks 0.02).
 */
'use strict';

var inputs = {
  stake: 10, rounds: 100,
  // houseEdge(rules(...)) (blackjack engine): the course's game, then one change each
  course: 0.0057, holeCard: 0.0046, hitSoft17: 0.0078, noDoubleAfterSplit: 0.0068,
  double911: 0.0066, double1011: 0.0075, sixFive: 0.0193, eightDecks: 0.0060, fourDecks: 0.0051,
  // houseEdge(rules({ double: '9-11', doubleAfterSplit: false }))
  restricted: 0.0077,
  // published (Wizard of Odds), from 8 decks, in points
  oneDeck: 0.48, twoDecks: 0.19, sixDecks: 0.02
};

var results = {
  coursePct: { is: 'course', as: 'pct2' },
  sixFiveGap: { is: 'sixFive - course', as: 'pct2', sign: 'positive' },
  h17Gap: { is: 'hitSoft17 - course', as: 'pct2', sign: 'positive' },
  holeGap: { is: 'course - holeCard', as: 'pct2', sign: 'positive' },
  dasGap: { is: 'noDoubleAfterSplit - course', as: 'pct2', sign: 'positive' },
  restrictedGap: { is: 'restricted - course', as: 'pct2', sign: 'positive' },
  oneDeckGap: { is: 'oneDeck - sixDecks', as: 'dec2', sign: 'positive' },
  courseCost: { is: 'rounds * stake * course', as: 'gbpAbs', sign: 'positive' },
  sixFiveCost: { is: 'rounds * stake * sixFive', as: 'gbpAbs', sign: 'positive' },
  costGap: { is: 'rounds * stake * (sixFive - course)', as: 'gbpAbs', sign: 'positive' },
  ratio: { is: 'sixFive / course', as: 'dec1' }
};

module.exports = {
  course: 'blackjack',
  module: 7,
  title: 'Table rules',
  sub: 'What each rule does to the house edge, which rules matter most, and how to compare two tables.',
  description: 'Blackjack rules worked out: 6 to 5 blackjack adds 1.36 points to the house edge, hitting soft 17 0.21, and one deck against six saves 0.46.',
  next: 'Next: Module 8, card counting: how the cards left in the shoe change the edge, and how the Hi-Lo count measures it.',

  inputs: inputs,
  results: results,

  problem: [
    'Two tables, same stakes. One pays blackjack 3 to 2; the other pays 6 to 5 but says nothing else is different. A blackjack comes about once every 21 hands.',
    'How much does the 6 to 5 table cost over {{rounds}} rounds at {{stake|gbp}}, compared with the other? And which other rules matter as much?',
    'By the end of this module you\'ll be able to compare any two tables by their rules. (The answers are in section 4.)'
  ],
  one: 'Each rule moves the house edge by a fixed amount you can work out; 6 to 5 blackjack is by far the costliest change, adding {{sixFiveGap}}, the dealer hitting soft 17 adds {{h17Gap}}, and the number of decks matters less than most rules.',
  outcomes: [
    'Read the house edge of the course\'s game and what each rule changes.',
    'Work out what a rule costs over a session.',
    'Rank rules by how much they change the edge.',
    'Compare two tables from their rules.'
  ],
  why: 'Rules differ from table to table and casino to casino, often in small print. A few of them change what the game costs more than anything a player does at the table.',

  sections: [
    {
      title: 'The course\'s game, and the rules that change it',
      body: [
        { term: '<dfn>House edge</dfn>: what the casino keeps on average, as a share of each first stake, playing the best strategy for the rules. <dfn>Points</dfn>: percentage points, the difference between two percentages.' },
        'The course\'s game, played with the strategy table, has a house edge of {{coursePct}}. Changing one rule at a time, and playing the best strategy for the new rules:',
        { table: {
          head: ['Change from the course\'s game', 'House edge'],
          numeric: [1],
          rows: [
            ['None (the course\'s game)', '{{course|pct2}}'],
            ['Dealer checks for blackjack (hole card)', '{{holeCard|pct2}}'],
            ['4 decks', '{{fourDecks|pct2}}'],
            ['8 decks', '{{eightDecks|pct2}}'],
            ['Double on 9, 10 or 11 only', '{{double911|pct2}}'],
            ['No doubling after a split', '{{noDoubleAfterSplit|pct2}}'],
            ['Double on 10 or 11 only', '{{double1011|pct2}}'],
            ['Dealer hits soft 17', '{{hitSoft17|pct2}}'],
            ['Blackjack pays 6 to 5', '{{sixFive|pct2}}']
          ]
        } },
        { pln: 'Most rules move the edge by a tenth or two of a point. A hole card helps the player, by {{holeGap}}, because doubles and splits no longer lose to a dealer blackjack. Paying blackjack 6 to 5 instead of 3 to 2 is in a class of its own.' },
        { recap: [
          'Course\'s game: {{coursePct}}.',
          'Each rule moves the edge by a fixed amount.'
        ] }
      ]
    },
    {
      title: 'The rules that matter most',
      body: [
        { mb: [
          '6 to 5 blackjack:',
          '  {{sixFive|pct2}} − {{course|pct2}} = {{sixFiveGap}}',
          'Dealer hits soft 17:',
          '  {{hitSoft17|pct2}} − {{course|pct2}} = {{h17Gap}}',
          'No doubling after a split:',
          '  {{noDoubleAfterSplit|pct2}} − {{course|pct2}} = {{dasGap}}'
        ] },
        { pln: 'Paying 6 to 5 takes 0.3 of a stake off every blackjack, and blackjacks come often enough that the edge rises by {{sixFiveGap}}, more than tripling it. A dealer who hits soft 17 adds {{h17Gap}}; losing double after split, {{dasGap}}.' },
        'Some tables restrict doubling to 9, 10 or 11 and allow no doubling after a split:',
        { mb: [
          'Both together: {{restricted|pct2}}',
          '  {{restricted|pct2}} − {{course|pct2}} = {{restrictedGap}}'
        ] },
        { pln: 'Together they add {{restrictedGap}}: a little less than the two separately would suggest, because they overlap (a split hand you can\'t double isn\'t affected by the doubling rule).' },
        { recap: [
          '6 to 5: +{{sixFiveGap}}. Hits soft 17: +{{h17Gap}}.'
        ] }
      ]
    },
    {
      title: 'Decks',
      body: [
        'The engine works for 4 to 8 decks; for fewer, the published effects, measured from 8 decks, are: one deck {{oneDeck|dec2}} points lower, two decks {{twoDecks|dec2}}, six decks {{sixDecks|dec2}}.',
        { mb: [
          'One deck against six:',
          '  {{oneDeck|dec2}} − {{sixDecks|dec2}} = {{oneDeckGap}} points lower'
        ] },
        { pln: 'A single-deck game is about {{oneDeckGap}} points cheaper than a six-deck one with the same rules. A single-deck table that pays 6 to 5 gives that saving back nearly three times over.' },
        { box: 'trap', tag: 'Trap question', body: [
          'A single-deck table pays blackjack 6 to 5. Fewer decks help the player, so is it better than a six-deck table paying 3 to 2?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> One deck saves about {{oneDeckGap}} points; 6 to 5 costs about {{sixFiveGap}}. The 6 to 5 single-deck game costs more.'
          ] } }
        ] },
        { recap: [
          'One deck against six: about {{oneDeckGap}} points.',
          '6 to 5 outweighs it.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            '{{rounds}} rounds at {{stake|gbp}}, 3 to 2:',
            '  {{rounds}} × {{stake|gbp}} × {{course|pct2}} = {{courseCost}}',
            '6 to 5: {{rounds}} × {{stake|gbp}} × {{sixFive|pct2}} = {{sixFiveCost}}',
            'Difference: <span class="hl">{{costGap}}</span>'
          ] },
          { pln: 'Over {{rounds}} rounds at {{stake|gbp}}, the 3 to 2 table costs {{courseCost}} on average and the 6 to 5 table {{sixFiveCost}}: {{costGap}} more, about {{ratio}} times as much. No other single rule comes close.' }
        ] },
        { box: 'think', body: [
          '"Check the blackjack payout first, then soft 17, then doubling."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What does 6 to 5 blackjack add to the course\'s house edge?',
              verdict: '{{sixFiveGap}}.',
              a: '{{sixFive|pct2}} − {{course|pct2}} = {{sixFiveGap}}.',
              think: '"The biggest rule there is."'
            },
            {
              q: 'Does a hole card help or hurt the player?',
              verdict: 'It helps, by {{holeGap}}.',
              a: 'With a hole card the dealer checks for blackjack first, so doubles and splits don\'t lose to it.',
              think: '"Checked first, nothing extra lost."'
            },
            {
              q: 'Over {{rounds}} rounds at {{stake|gbp}}, how much more does the 6 to 5 table cost?',
              verdict: '{{costGap}}.',
              a: '{{rounds}} × {{stake|gbp}} × ({{sixFive|pct2}} − {{course|pct2}}) = {{costGap}}.',
              think: '"Edge difference times what\'s staked."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'choosing a table for its number of decks.', right: 'check the blackjack payout and soft 17 first.' },
            { wrong: 'thinking 6 to 5 is a small change.', right: 'it adds {{sixFiveGap}}, more than tripling the edge.' },
            { wrong: 'adding rule effects without checking.', right: 'some overlap: work out the combination.' },
            { wrong: 'thinking a hole card makes no difference.', right: 'it lowers the edge by {{holeGap}}.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Cost = rounds × stake × house edge',
            'Six to five: +{{sixFiveGap}}',
            'Hits soft seventeen: +{{h17Gap}}',
            'One deck against six: −{{oneDeckGap}} points'
          ] }
        ] },
        { recap: [
          'Each rule moves the house edge by a fixed amount.',
          '6 to 5 blackjack is by far the costliest.',
          'Compare tables by their rules, then by stakes.'
        ] }
      ]
    }
  ],

  tool: { name: 'bjrules', intro: 'Set a table\'s rules and a stake. It works out the house edge, the cost per hand, and the difference from the course\'s game.' },

  practice: [
    { q: 'What is the house edge of the course\'s game?', answer: 'coursePct', explain: 'Worked out over every starting hand: {{coursePct}}.' },
    { q: 'What does 6 to 5 blackjack add to the house edge?', answer: 'sixFiveGap', explain: '{{sixFive|pct2}} − {{course|pct2}} = {{sixFiveGap}}.' },
    { q: 'What does the dealer hitting soft 17 add to the house edge?', answer: 'h17Gap', explain: '{{hitSoft17|pct2}} − {{course|pct2}} = {{h17Gap}}.' },
    { q: 'Over {{rounds}} rounds at {{stake|gbp}}, how much more does 6 to 5 cost?', answer: 'costGap', explain: '{{rounds}} × {{stake|gbp}} × ({{sixFive|pct2}} − {{course|pct2}}) = {{costGap}}.' },
    { q: 'About how many points cheaper is one deck than six?', answer: 'oneDeckGap', explain: '{{oneDeck|dec2}} − {{sixDecks|dec2}} = {{oneDeckGap}}.' }
  ]
};
