/* Blackjack, Module 11: session review.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/blackjack/module-11/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * The house edge of each playing style comes from the blackjack engine
 * (styleEdge(rules(), style)) and the values of single decisions from
 * hand(rules(), …); they are typed below with this note.
 * scripts/test-blackjack-engine.js checks each against the engine, checks no
 * style beats the strategy table on any hand, and checks playing like the
 * dealer against the published figure.
 */
'use strict';

var inputs = {
  stake: 10, hands: 100,
  // styleEdge(rules(), style) (blackjack engine)
  tableEdge: 0.0057, noDoublesEdge: 0.0234, neverBustEdge: 0.0602, mimicEdge: 0.0567,
  // hand(rules(), …).options (blackjack engine): 16 v 10, as losses; 11 v 6, as gains; 13 v 7, as losses
  stand16: 0.5766, hit16: 0.5706, double11: 0.6803, hit11: 0.3402, stand13: 0.4746, hit13: 0.2695
};

var results = {
  cost16: { is: 'stake * (stand16 - hit16)', as: 'gbpAbs', sign: 'positive' },
  cost11: { is: 'stake * (double11 - hit11)', as: 'gbpAbs', sign: 'positive' },
  cost13: { is: 'stake * (stand13 - hit13)', as: 'gbpAbs', sign: 'positive' },
  tableCost: { is: 'hands * stake * tableEdge', as: 'gbpAbs', sign: 'positive' },
  noDoublesCost: { is: 'hands * stake * noDoublesEdge', as: 'gbpAbs', sign: 'positive' },
  mimicCost: { is: 'hands * stake * mimicEdge', as: 'gbpAbs', sign: 'positive' },
  mimicExtra: { is: 'hands * stake * (mimicEdge - tableEdge)', as: 'gbpAbs', sign: 'positive' },
  ratio: { is: 'mimicEdge / tableEdge', as: 'countRound' }
};

module.exports = {
  course: 'blackjack',
  module: 11,
  title: 'Session review',
  sub: 'What each kind of mistake costs, which mistakes matter, and what common playing styles cost over a session.',
  description: 'Blackjack session review: what each mistake costs, and the house edge of common styles, from 0.57% (strategy table) to 5.67% (like the dealer).',
  next: 'That is the end of the course. Its formula cards together are a summary of everything it has covered.',

  inputs: inputs,
  results: results,

  problem: [
    'A friend plays like the dealer: hit to 16, stand on 17, never double or split. "If it\'s good enough for the house, it\'s good enough for me."',
    'What does that cost over {{hands}} hands at {{stake|gbp}}, compared with the strategy table? And which single mistakes cost the most?',
    'By the end of this module you\'ll be able to answer both. (The answers are in section 4.)'
  ],
  one: 'A mistake costs the difference between the average results of the best play and the play made; some cost a fraction of a penny per pound, others a third of the stake, and a whole style of play adds them up into its own house edge.',
  outcomes: [
    'Work out what a single decision costs.',
    'Tell costly mistakes from cheap ones.',
    'Read the house edge of a playing style.',
    'Work out what a style costs over a session.'
  ],
  why: 'Most of the cost of playing blackjack badly comes from a few kinds of hands. Knowing which ones turns the strategy table from a list to memorise into a short list of what matters.',

  sections: [
    {
      title: 'What a decision costs',
      body: [
        { term: '<dfn>Cost of a decision</dfn>: the average result of the best play minus that of the play made, for the same hand. It is an average: on the hand itself the cards may well reward the mistake.' },
        { mb: [
          'Stand on 16 v 10, not hit:',
          '  {{stake|gbp}} × ({{stand16|pct2}} − {{hit16|pct2}}) = {{cost16}}',
          'Hit 11 v 6, not double:',
          '  {{stake|gbp}} × ({{double11|pct2}} − {{hit11|pct2}}) = {{cost11}}',
          'Stand on 13 v 7, not hit:',
          '  {{stake|gbp}} × ({{stand13|pct2}} − {{hit13|pct2}}) = {{cost13}}'
        ] },
        { pln: 'Standing on 16 against a 10 is the mistake people worry about most, and it costs {{cost16}} per {{stake|gbp}}: the two plays are almost equally bad. Not doubling 11 against a 6 costs {{cost11}}, and standing on 13 against a 7 costs {{cost13}}.' },
        { recap: [
          'A decision costs the difference in average results.',
          'Some close calls cost pennies; missed doubles and stiff stands cost pounds.'
        ] }
      ]
    },
    {
      title: 'Playing styles',
      body: [
        { term: '<dfn>Playing style</dfn>: a simple rule some players follow instead of the strategy table.' },
        'Each style\'s house edge, over every starting hand in the course\'s game:',
        { table: {
          head: ['Style', 'House edge'],
          numeric: [1],
          rows: [
            ['The strategy table', '{{tableEdge|pct2}}'],
            ['Never doubles or splits', '{{noDoublesEdge|pct2}}'],
            ['Plays like the dealer', '{{mimicEdge|pct2}}'],
            ['Never takes a card that could bust', '{{neverBustEdge|pct2}}']
          ]
        } },
        { pln: 'Never doubling or splitting, while playing every hit and stand correctly, quadruples the edge. Playing like the dealer multiplies it nearly ten times: the player busts first, and a hand that busts loses even if the dealer then busts too. Never risking a bust is worse still: it stands on stiff hands the dealer will usually beat.' },
        { recap: [
          'Strategy table {{tableEdge|pct2}}; like the dealer {{mimicEdge|pct2}}.'
        ] }
      ]
    },
    {
      title: 'Where the cost comes from',
      body: [
        'Copying the dealer gives the casino one advantage it can\'t give up: the player acts first. When both would bust, the player\'s bust has already lost. The dealer gives a little back by paying blackjack 3 to 2, but the player gives up doubling and splitting, which are where most of the player\'s gains come from.',
        { pln: 'So the most valuable things in the strategy table are the doubles and the splits, and standing on stiff hands against weak upcards: the plays a cautious or copying player leaves out.' },
        { box: 'trap', tag: 'Trap question', body: [
          'The dealer\'s rule is fixed by the casino, so it must be the best way to play?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: the casino\'s edge comes from acting second, not from the rule.</strong> Played by the player, the same rule costs {{mimicEdge|pct2}} of each stake, about {{ratio}} times the strategy table\'s {{tableEdge|pct2}}.'
          ] } }
        ] },
        { recap: [
          'The dealer\'s edge comes from acting last.',
          'Doubles and splits are most of the player\'s gains.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Like the dealer:',
            '  {{hands}} × {{stake|gbp}} × {{mimicEdge|pct2}} = {{mimicCost}}',
            'Strategy table:',
            '  {{hands}} × {{stake|gbp}} × {{tableEdge|pct2}} = {{tableCost}}',
            'Extra: <span class="hl">{{mimicExtra}}</span> per {{hands}} hands'
          ] },
          { pln: 'Playing like the dealer costs {{mimicCost}} per {{hands}} hands at {{stake|gbp}} on average, against {{tableCost}} with the strategy table: {{mimicExtra}} more. The single costliest mistakes are missed doubles and splits, and standing on stiff hands against strong upcards; 16 against a 10 hardly matters.' }
        ] },
        { box: 'think', body: [
          '"Price the mistake: best average minus mine. Doubles, splits and stiff hands first."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What does standing on 16 against a 10 cost, on {{stake|gbp}}?',
              verdict: '{{cost16}}.',
              a: '{{stake|gbp}} × ({{stand16|pct2}} − {{hit16|pct2}}) = {{cost16}}.',
              think: '"Almost a coin toss."'
            },
            {
              q: 'What does hitting 11 against a 6, instead of doubling, cost on {{stake|gbp}}?',
              verdict: '{{cost11}}.',
              a: '{{stake|gbp}} × ({{double11|pct2}} − {{hit11|pct2}}) = {{cost11}}.',
              think: '"Half the gain thrown away."'
            },
            {
              q: 'Never doubling or splitting: what house edge?',
              verdict: '{{noDoublesEdge|pct2}}.',
              a: 'Over every starting hand, playing hits and stands well but never doubling or splitting: {{noDoublesEdge|pct2}}.',
              think: '"Four times the strategy table."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'worrying most about 16 against a 10.', right: 'it costs {{cost16}} per {{stake|gbp}}; missed doubles cost far more.' },
            { wrong: 'copying the dealer.', right: 'it costs {{mimicEdge|pct2}} of each stake.' },
            { wrong: 'never risking a bust.', right: 'it costs {{neverBustEdge|pct2}}.' },
            { wrong: 'judging a decision by how the hand came out.', right: 'judge it by its average result.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Cost = best average − average of play',
            'Session cost = hands × stake × edge',
            'Biggest gains: doubles and splits'
          ] }
        ] },
        { recap: [
          'Each mistake has a price: the difference in average results.',
          'Styles add their mistakes into their own house edge.',
          'Doubles, splits and stiff hands matter most.'
        ] }
      ]
    }
  ],

  tool: { name: 'bjsession', intro: 'Choose a playing style and deal a session. It lists the hands the style plays differently from the strategy table and what each costs on average.' },

  practice: [
    { q: 'What does standing on 13 against a 7 cost, on {{stake|gbp}}?', answer: 'cost13', explain: '{{stake|gbp}} × ({{stand13|pct2}} − {{hit13|pct2}}) = {{cost13}}.' },
    { q: 'What does playing like the dealer cost per {{hands}} hands at {{stake|gbp}}?', answer: 'mimicCost', explain: '{{hands}} × {{stake|gbp}} × {{mimicEdge|pct2}} = {{mimicCost}}.' },
    { q: 'How much more is that than the strategy table?', answer: 'mimicExtra', explain: '{{hands}} × {{stake|gbp}} × ({{mimicEdge|pct2}} − {{tableEdge|pct2}}) = {{mimicExtra}}.' },
    { q: 'Which of these costs the most, on average?', options: ['Standing on 16 against a 10', 'Hitting 11 against a 6 instead of doubling', 'Standing on 13 against a 7'], answer: 'Hitting 11 against a 6 instead of doubling', explain: '{{cost11}}, against {{cost16}} and {{cost13}}.' }
  ]
};
