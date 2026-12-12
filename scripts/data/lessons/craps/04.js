/* Craps, Module 4: every bet ranked.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/craps/module-4/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * Every edge here is worked out from the 36 pairs of dice and the usual
 * payouts. scripts/test-casino-engine.js checks the casino engine's edge for
 * every bet against a direct count over the dice and the published figures.
 */
'use strict';

var inputs = {
  stake: 10, hardPay: 9, any7Pay: 4, yoPay: 15,
  whole: 1, two: 2, six: 6
};

var results = {
  outcomes: { is: 'six * six', as: 'int' },
  ways7: { is: 'six', as: 'int' },
  w6: { is: 'six - whole', as: 'int' },
  w5: { is: 'two + two', as: 'int' },
  w4: { is: 'two + whole', as: 'int' },
  // Place bets pay 7 for 6 on 6 and 8, 7 for 5 on 5 and 9, 9 for 5 on 4 and 10
  placeWin: { is: 'six + whole', as: 'int' },
  placeFor: { is: 'six', as: 'int' },
  place5For: { is: 'two + two + whole', as: 'int' },
  place4Win: { is: 'six + two + whole', as: 'int' },
  win6: { is: 'w6 / (w6 + ways7)', as: 'pct2' },
  lose6: { is: 'ways7 / (w6 + ways7)', as: 'pct2' },
  place6: { is: '(ways7 - w6 * placeWin / placeFor) / (w6 + ways7)', as: 'pct2' },
  place5: { is: '(ways7 - w5 * placeWin / place5For) / (w5 + ways7)', as: 'pct2' },
  place4: { is: '(ways7 - w4 * place4Win / place5For) / (w4 + ways7)', as: 'pct2' },
  big6: { is: '(ways7 - w6) / (w6 + ways7)', as: 'pct2' },
  place6Loss: { is: 'stake * place6', as: 'gbpAbs', sign: 'positive' },
  big6Loss: { is: 'stake * big6', as: 'gbpAbs', sign: 'positive' },
  // Field: wins on 2, 3, 4, 9, 10, 11, 12 (16 ways), with 2 and 12 paying double
  fieldWins: { is: 'whole + two + w4 + w5 + w4 + two + whole', as: 'int' },
  fieldLoses: { is: 'outcomes - fieldWins', as: 'int' },
  field: { is: '(fieldLoses - fieldWins - two) / outcomes', as: 'pct2' },
  // Hard 6: 3 and 3 (one way) before a 7 or an easy 6 (four ways)
  hard6: { is: '(ways7 + w6 - whole - hardPay) / (ways7 + w6)', as: 'pct2' },
  any7: { is: '(outcomes - ways7 - any7Pay * ways7) / outcomes', as: 'pct2' },
  yo: { is: '(outcomes - two - yoPay * two) / outcomes', as: 'pct2' },
  any7Loss: { is: 'stake * any7', as: 'gbpAbs', sign: 'positive' }
};

module.exports = {
  course: 'craps',
  module: 4,
  title: 'Every bet ranked',
  sub: 'Place bets, the field, hardways and one-roll bets: the edge on every other bet at the table, and how to work each one out.',
  description: 'The edge on every craps bet, worked out from the dice: place 6 at 1.52%, the field at 5.56%, hard 6 at 9.09%, any seven at 16.67%.',
  next: 'Next: Module 5, the cost of play: what an hour at the table costs with each bet, and what the odds bet does and doesn\'t change.',

  inputs: inputs,
  results: results,

  problem: [
    'Beyond the pass line, the layout offers dozens of bets. Place 6 pays 7 to 6. Big 6 is the same bet but pays 1 to 1. Any seven pays 4 to 1 on the next roll.',
    'Which bets cost the least, and which the most? How much does {{stake|gbp}} on each cost on average?',
    'By the end of this module you\'ll be able to work out the edge on any bet at the table. (The answers are in section 4.)'
  ],
  one: 'Every craps bet is either a race against the 7 or a one-roll bet, and each edge comes from counting its ways and comparing the payout with the true odds; they range from about 1.4% to nearly 17%.',
  outcomes: [
    'Work out the edge on a place bet, and compare it with big 6.',
    'Work out the edge on the field, on a hardway and on a one-roll bet.',
    'Rank the bets at the table by edge.',
    'Explain why a bet that is settled every roll costs more over a session.'
  ],
  why: 'The edges at a craps table run from about one and a half per cent to nearly seventeen. Knowing which is which is worth more than any strategy, because the bet chosen is the one thing a player controls.',

  sections: [
    {
      title: 'Place bets and big 6',
      body: [
        { term: '<dfn>Place bet</dfn>: a bet that one number (4, 5, 6, 8, 9 or 10) comes before a 7. It is a race, like a point, but paid less than true odds.' },
        { box: 'example', tag: 'Worked example: place 6', body: [
          { mb: [
            'Wins: {{w6}} ÷ ({{w6}} + {{ways7}}) = {{win6}}',
            'Edge, for each pound staked:',
            '  ({{ways7}} − {{w6}} × {{placeWin}} ÷ {{placeFor}}) ÷ ({{w6}} + {{ways7}})',
            '= <span class="hl">{{place6}}</span>',
            'On {{stake|gbp}}: {{stake|gbp}} × {{place6}} = {{place6Loss}}'
          ] },
          { pln: 'Place 6 wins {{win6}} of the time and pays 7 to 6 against true odds of 6 to 5. That shortfall costs {{place6}} of each stake on average, {{place6Loss}} on {{stake|gbp}}. Place 8 is the same.' }
        ] },
        { term: '<dfn>Big 6</dfn>: a bet that a 6 comes before a 7, paid 1 to 1.' },
        { mb: [
          'Big 6 edge:',
          '  ({{ways7}} − {{w6}}) ÷ ({{w6}} + {{ways7}}) = {{big6}}'
        ] },
        { pln: 'Big 6 wins exactly as often as place 6 but pays 1 to 1 instead of 7 to 6, so it costs {{big6}} of each stake, {{big6Loss}} on {{stake|gbp}}: six times as much.' },
        { box: 'trap', tag: 'Trap question', body: [
          'Big 6 and place 6 both win when a 6 comes before a 7. So it makes no difference which one is bet?',
          { details: { summary: 'Show the answer', body: [
            '<strong>It does: {{big6}} against {{place6}}.</strong> Same chance, different payout. Place 6 pays 7 to 6; big 6 pays 1 to 1. (Place 6 should be bet in multiples of £6 so the 7 to 6 can be paid in full.)'
          ] } }
        ] },
        { recap: [
          'Place 6 or 8: {{place6}}. Place 5 or 9: {{place5}}. Place 4 or 10: {{place4}}.',
          'Big 6 or 8: {{big6}}, for the same bet paid less.'
        ] }
      ]
    },
    {
      title: 'The field and hardways',
      body: [
        { term: '<dfn>Field</dfn>: a one-roll bet that wins on 2, 3, 4, 9, 10, 11 or 12, paying 1 to 1, with 2 and 12 paying 2 to 1. <dfn>Hardway</dfn>: a bet that a total comes as a pair (hard 6 is 3 and 3) before a 7 or the same total made another way.' },
        { mb: [
          'Field wins: {{fieldWins}} ways, loses {{fieldLoses}}',
          'Edge, 2 and 12 paying double:',
          '  ({{fieldLoses}} − {{fieldWins}} − {{two}}) ÷ {{outcomes}} = {{field}}',
          'Hard 6, pays {{hardPay}} to {{whole}}:',
          '  ({{ways7}} + {{w6}} − {{whole}} − {{hardPay}}) ÷ ({{ways7}} + {{w6}})',
          '  = {{hard6}}'
        ] },
        { pln: 'The field covers seven totals but only {{fieldWins}} of the {{outcomes}} ways; the extra pay on 2 and 12 isn\'t enough, and it costs {{field}}. Hard 6 wins on one way against ten that lose it, and paying {{hardPay}} to {{whole}} costs {{hard6}}.' },
        { recap: [
          'Field: {{field}} (2.78% where 12 pays triple).',
          'Hard 6 or 8: {{hard6}}. Hard 4 or 10: 11.11%.'
        ] }
      ]
    },
    {
      title: 'One-roll bets',
      body: [
        'One-roll bets are settled on the next roll: a named total or set of totals wins, anything else loses.',
        { mb: [
          'Any seven, pays {{any7Pay}} to {{whole}}:',
          '  ({{outcomes}} − {{ways7}} − {{any7Pay}} × {{ways7}}) ÷ {{outcomes}} = {{any7}}',
          'Eleven, pays {{yoPay}} to {{whole}}:',
          '  ({{outcomes}} − {{two}} − {{yoPay}} × {{two}}) ÷ {{outcomes}} = {{yo}}'
        ] },
        { pln: 'Any seven wins {{ways7}} times in {{outcomes}} and pays 4 to 1 where true odds are 5 to 1: it costs {{any7}} of each stake, {{any7Loss}} on {{stake|gbp}}. Eleven, and most other one-roll bets, cost about {{yo}}.' },
        { table: {
          head: ['Bet', 'Edge'],
          numeric: [1],
          rows: [
            ['Pass, come (Module 2)', '1.41%'],
            ['Don\'t pass, don\'t come, bar 12', '1.36%'],
            ['Odds behind any of them (Module 3)', '0%'],
            ['Place 6 or 8', '{{place6}}'],
            ['Field, 12 pays triple', '2.78%'],
            ['Place 5 or 9', '{{place5}}'],
            ['Field, 12 pays double', '{{field}}'],
            ['Place 4 or 10', '{{place4}}'],
            ['Big 6 or 8; hard 6 or 8', '{{big6}}'],
            ['Hard 4 or 10; any craps; eleven; 2 or 12 (hi-lo)', '11.11%'],
            ['Horn', '12.50%'],
            ['Aces or twelve, 30 to 1', '13.89%'],
            ['Any seven', '{{any7}}']
          ]
        } },
        { recap: [
          'Any seven: {{any7}}, the worst bet on the table.',
          'Most one-roll bets cost 11% or more.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Place 6: {{stake|gbp}} × {{place6}} = {{place6Loss}}',
            'Big 6: {{stake|gbp}} × {{big6}} = {{big6Loss}}',
            'Any seven: {{stake|gbp}} × {{any7}} = <span class="hl">{{any7Loss}}</span>'
          ] },
          { pln: 'On {{stake|gbp}}, place 6 costs {{place6Loss}} on average, big 6 {{big6Loss}}, and any seven {{any7Loss}}. The cheapest bets are the pass and don\'t pass lines, their odds, and place 6 and 8; the one-roll bets in the middle of the layout are the most expensive.' }
        ] },
        { box: 'think', body: [
          '"Count the ways, check the pay against the true odds. The middle of the table is the expensive end."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What is the edge on place 6?',
              verdict: '{{place6}}.',
              a: '({{ways7}} − {{w6}} × {{placeWin}} ÷ {{placeFor}}) ÷ ({{w6}} + {{ways7}}) = {{place6}}.',
              think: '"Five ways to win at seven to six, six ways to lose."'
            },
            {
              q: 'What is the edge on the field, with 2 and 12 paying double?',
              verdict: '{{field}}.',
              a: '({{fieldLoses}} − {{fieldWins}} − {{two}}) ÷ {{outcomes}} = {{field}}.',
              think: '"Twenty ways to lose, sixteen to win, two extra on the doubles."'
            },
            {
              q: 'Which costs less per pound, big 6 or place 6?',
              verdict: 'Place 6.',
              a: 'Same chance; place 6 pays 7 to 6 and costs {{place6}}, big 6 pays 1 to 1 and costs {{big6}}.',
              think: '"Same bet, better pay."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'the field wins on seven totals out of eleven, so it is a good bet.', right: 'those totals have only {{fieldWins}} of the {{outcomes}} ways; it costs {{field}}.' },
            { wrong: 'big payouts mean good value.', right: 'one-roll bets pay big and cost 11% or more.' },
            { wrong: 'Big 6 and place 6 are the same.', right: 'same chance, but big 6 costs {{big6}} against {{place6}}.' },
            { wrong: 'any bet at the table costs about the same.', right: 'edges run from {{place6}} for place 6 to {{any7}} for any seven.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Race against the seven:',
            '  edge = (lose ways − win ways × pay)',
            '    ÷ (win ways + lose ways)',
            'One-roll: (lose − win × pay) ÷ {{outcomes}}'
          ] }
        ] },
        { recap: [
          'Cheapest: pass, don\'t pass, odds, place 6 and 8.',
          'Dearest: the one-roll bets, up to {{any7}}.'
        ] }
      ]
    }
  ],

  tool: { name: 'crapsbet', intro: 'Choose a bet and type a stake. It shows how often the bet wins and loses, what it pays, and the edge.' },

  practice: [
    { q: 'What is the edge on place 6?', answer: 'place6', explain: '({{ways7}} − {{w6}} × {{placeWin}} ÷ {{placeFor}}) ÷ ({{w6}} + {{ways7}}) = {{place6}}.' },
    { q: 'What is the edge on big 6?', answer: 'big6', explain: '({{ways7}} − {{w6}}) ÷ ({{w6}} + {{ways7}}) = {{big6}}.' },
    { q: 'What is the edge on place 4?', answer: 'place4', explain: '({{ways7}} − {{w4}} × {{place4Win}} ÷ {{place5For}}) ÷ ({{w4}} + {{ways7}}) = {{place4}}.' },
    { q: 'What is the edge on the field, 2 and 12 paying double?', answer: 'field', explain: '({{fieldLoses}} − {{fieldWins}} − {{two}}) ÷ {{outcomes}} = {{field}}.' },
    { q: 'What is the edge on any seven?', answer: 'any7', explain: '({{outcomes}} − {{ways7}} − {{any7Pay}} × {{ways7}}) ÷ {{outcomes}} = {{any7}}.' },
    { q: 'Which of these costs the least per pound?', options: ['Place 6', 'The field', 'Hard 6'], answer: 'Place 6', explain: 'Place 6 costs {{place6}}, the field {{field}}, hard 6 {{hard6}}.' }
  ]
};
