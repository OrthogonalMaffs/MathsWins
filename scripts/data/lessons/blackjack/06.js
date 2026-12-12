/* Blackjack, Module 6: swings and ruin.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/blackjack/module-6/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * The chances of a round's results, the spread of one round and the chances
 * of ruin need every way a round can go, and every path through a session:
 * they come from the blackjack engine (round(rules()) and ruin(rules(), units,
 * rounds)) and are typed below with this note. scripts/test-blackjack-engine.js
 * checks the spread against rounds dealt from a real shoe, ruin against
 * sampled paths, and each typed figure against the engine.
 */
'use strict';

var inputs = {
  stake: 10, rounds: 100, longRounds: 1000,
  // round(rules()) (blackjack engine): chances a round is won, lost or pushed,
  // the spread of one round in stakes, and the average (as a loss)
  winRound: 0.4318, loseRound: 0.4765, pushRound: 0.0916,
  sd: 1.114, edge: 0.0057,
  // ruin(rules(), stakes, 1000) (blackjack engine)
  ruin20: 0.6163, ruin50: 0.1909, ruin100: 0.0068,
  small: 20, medium: 50, large: 100,
  two: 2
};

var results = {
  avgLoss: { is: 'rounds * edge * stake', as: 'gbpAbs', sign: 'positive' },
  spread: { is: 'sd * sqrt(rounds) * stake', as: 'gbpAbs', sign: 'positive' },
  rootRounds: { is: 'sqrt(rounds)', as: 'int' },
  low: { is: 'rounds * edge * stake + two * sd * sqrt(rounds) * stake', as: 'gbpAbs', sign: 'positive' },
  high: { is: 'two * sd * sqrt(rounds) * stake - rounds * edge * stake', as: 'gbpAbs', sign: 'positive' },
  longLoss: { is: 'longRounds * edge * stake', as: 'gbpAbs', sign: 'positive' },
  longSpread: { is: 'sd * sqrt(longRounds) * stake', as: 'gbpAbs', sign: 'positive' },
  bank20: { is: 'small * stake', as: 'gbp' },
  bank100: { is: 'large * stake', as: 'gbp' },
  ratio: { is: 'sd / edge', as: 'countRound' },
  ruin20Pct: { is: 'ruin20', as: 'pct2' }
};

module.exports = {
  course: 'blackjack',
  module: 6,
  title: 'Swings and ruin',
  sub: 'How far results spread around the average, why a session says little about the edge, and the chance of losing a whole bankroll.',
  description: 'Blackjack swings worked out: the spread of a round, of 100 and 1,000 rounds, and the chance of losing a 20, 50 or 100-stake bankroll in 1,000 rounds.',
  next: 'Next: Module 7, table rules: what each rule does to the house edge, and how to compare two tables.',

  inputs: inputs,
  results: results,

  problem: [
    'You play {{rounds}} rounds at {{stake|gbp}} a round. The house edge says you lose about {{avgLoss}} on average.',
    'How likely is that to be what happens? How far from it do results land? And if you bring {{bank20}}, how likely are you to lose it all over a long session?',
    'By the end of this module you\'ll be able to answer all three. (The answers are in section 4.)'
  ],
  one: 'A round\'s result spreads about {{sd|dec2}} stakes either side of an average of less than one hundredth of a stake, so over a session the swings dwarf the edge, and a bankroll of a few dozen stakes is often lost even though each round loses little on average.',
  outcomes: [
    'Read a round\'s results as chances of winning, losing and pushing.',
    'Work out the average and spread of a session.',
    'Explain why the spread grows more slowly than the average.',
    'Read the chance of ruin for a bankroll and a session length.'
  ],
  why: 'The edge is what blackjack costs on average; the spread is what it feels like. Knowing both is the difference between expecting a small, steady loss and understanding why sessions swing so far.',

  sections: [
    {
      title: 'One round',
      body: [
        { term: '<dfn>Spread</dfn> (standard deviation): how far results typically land from the average; about two results in three land within one spread of it, and about 19 in 20 within two.' },
        'Playing the strategy table in the course\'s game, a round comes out:',
        { table: {
          head: ['Result', 'Chance'],
          numeric: [1],
          rows: [
            ['Won (by any amount)', '{{winRound|pct2}}'],
            ['Lost (by any amount)', '{{loseRound|pct2}}'],
            ['Pushed (stake back)', '{{pushRound|pct2}}']
          ]
        } },
        { pln: 'You lose more rounds than you win, but blackjacks paid 3 to 2 and won doubles make up most of the gap: the average is a loss of {{edge|pct2}} of a stake. Around that average a single round spreads about {{sd|dec2}} stakes, about {{ratio}} times the average itself.' },
        { recap: [
          'A round: won {{winRound|pct2}}, lost {{loseRound|pct2}}, pushed {{pushRound|pct2}}.',
          'Average −{{edge|pct2}} of a stake; spread {{sd|dec2}} stakes.'
        ] }
      ]
    },
    {
      title: 'A session',
      body: [
        'Over many rounds the average loss adds up round by round, but the spread grows only with the square root of the number of rounds, because good and bad rounds partly cancel.',
        { box: 'example', tag: 'Worked example: {{rounds}} rounds at {{stake|gbp}}', body: [
          { mb: [
            'Average loss: {{rounds}} × {{edge|pct2}} × {{stake|gbp}}',
            '  = {{avgLoss}}',
            'Spread: {{sd|dec3}} × √{{rounds}} × {{stake|gbp}}',
            '  = {{sd|dec3}} × {{rootRounds}} × {{stake|gbp}} = {{spread}}'
          ] },
          { pln: 'Over {{rounds}} rounds you lose {{avgLoss}} on average, but results typically land {{spread}} either side of that. About 19 sessions in 20 land between losing {{low}} and winning {{high}}: the average is a small part of what happens.' }
        ] },
        { mb: [
          '{{longRounds|count}} rounds: average {{longLoss}} lost,',
          '  spread {{longSpread}}'
        ] },
        { pln: 'Ten times the rounds: the average loss is ten times bigger, the spread only about three times. The longer you play, the more the result looks like the average, but it takes many thousands of rounds before the edge shows clearly.' },
        { recap: [
          'Average: rounds × edge × stake.',
          'Spread: spread of a round × √rounds × stake.'
        ] }
      ]
    },
    {
      title: 'Ruin',
      body: [
        { term: '<dfn>Ruin</dfn>: losing the whole bankroll you brought. <dfn>Bankroll</dfn>: the money set aside for playing, here counted in stakes.' },
        'Betting one stake a round for {{longRounds|count}} rounds, following every path a session can take:',
        { table: {
          head: ['Bankroll', 'Chance of ruin'],
          numeric: [1],
          rows: [
            ['{{small}} stakes', '{{ruin20|pct2}}'],
            ['{{medium}} stakes', '{{ruin50|pct2}}'],
            ['{{large}} stakes', '{{ruin100|pct2}}']
          ]
        } },
        { pln: 'With {{small}} stakes, a session of {{longRounds|count}} rounds ends in ruin {{ruin20|pct0}} of the time, even though the average loss over those rounds is only {{longLoss}}. The spread, not the edge, empties small bankrolls. With {{large}} stakes it happens {{ruin100|pct2}} of the time.' },
        { box: 'trap', tag: 'Trap question', body: [
          'The average loss over {{longRounds|count}} rounds at {{stake|gbp}} is {{longLoss}}. So a {{bank20}} bankroll should comfortably last?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: it is lost {{ruin20|pct0}} of the time.</strong> The spread over {{longRounds|count}} rounds is {{longSpread}}, well over the bankroll. Most of the risk comes from the swings, not the edge.'
          ] } }
        ] },
        { recap: [
          '{{longRounds|count}} rounds: {{small}} stakes ruined {{ruin20|pct2}}, {{large}} stakes {{ruin100|pct2}}.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Average: {{avgLoss}} lost',
            'Spread: {{spread}}',
            '{{bank20}} over {{longRounds|count}} rounds:',
            '  ruined <span class="hl">{{ruin20|pct2}}</span> of the time'
          ] },
          { pln: 'After {{rounds}} rounds at {{stake|gbp}}, the average loss is {{avgLoss}}, but results typically land {{spread}} either side, so the average is rarely what happens. Over {{longRounds|count}} rounds, a {{bank20}} bankroll is lost {{ruin20|pct2}} of the time.' }
        ] },
        { box: 'think', body: [
          '"The edge is the drift; the spread is the waves. Over a session, the waves win."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What is the average loss over {{rounds}} rounds at {{stake|gbp}}?',
              verdict: '{{avgLoss}}.',
              a: '{{rounds}} × {{edge|pct2}} × {{stake|gbp}} = {{avgLoss}}.',
              think: '"Rounds times edge times stake."'
            },
            {
              q: 'What is the spread over {{rounds}} rounds at {{stake|gbp}}?',
              verdict: '{{spread}}.',
              a: '{{sd|dec3}} × {{rootRounds}} × {{stake|gbp}} = {{spread}}.',
              think: '"Square root of the rounds."'
            },
            {
              q: 'How often is a {{medium}}-stake bankroll lost within {{longRounds|count}} rounds?',
              verdict: '{{ruin50|pct2}} of the time.',
              a: 'Following every path a session can take, the bankroll reaches zero {{ruin50|pct2}} of the time.',
              think: '"Bigger bankroll, much smaller risk."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'expecting to lose about the average each session.', right: 'results spread {{spread}} either side over {{rounds}} rounds.' },
            { wrong: 'judging a strategy by one session.', right: 'the spread swamps the edge until thousands of rounds.' },
            { wrong: 'thinking a small bankroll lasts because the edge is small.', right: '{{small}} stakes are lost {{ruin20|pct2}} of the time in {{longRounds|count}} rounds.' },
            { wrong: 'thinking the spread grows like the average.', right: 'it grows with the square root of the rounds.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Average = rounds × edge × stake',
            'Spread = {{sd|dec2}} × √rounds × stake',
            'Ruin: from the bankroll calculator'
          ] }
        ] },
        { recap: [
          'A round spreads {{sd|dec2}} stakes; the edge is {{edge|pct2}}.',
          'Over a session, the spread dwarfs the average.',
          'Small bankrolls are often lost, even though the edge is small.'
        ] }
      ]
    }
  ],

  tool: { name: 'bjruin', intro: 'Type a stake, a bankroll in stakes and a number of rounds. It works out the average result, the spread and the chance of losing the bankroll.' },

  practice: [
    { q: 'What is the average loss over {{rounds}} rounds at {{stake|gbp}}?', answer: 'avgLoss', explain: '{{rounds}} × {{edge|pct2}} × {{stake|gbp}} = {{avgLoss}}.' },
    { q: 'What is the spread over {{rounds}} rounds at {{stake|gbp}}?', answer: 'spread', explain: '{{sd|dec3}} × √{{rounds}} × {{stake|gbp}} = {{spread}}.' },
    { q: 'What is the spread over {{longRounds|count}} rounds?', answer: 'longSpread', explain: '{{sd|dec3}} × √{{longRounds|count}} × {{stake|gbp}} = {{longSpread}}.' },
    { q: 'How often is a {{small}}-stake bankroll lost within {{longRounds|count}} rounds?', answer: 'ruin20Pct', explain: 'Following every path a session can take: {{ruin20|pct2}}.' }
  ]
};
