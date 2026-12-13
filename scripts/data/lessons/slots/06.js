/* Slots, Module 6: progressive jackpots.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/slots/module-6/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * The game is the casino engine's example game with three sevens paying a
 * pot instead of their fixed prize (progressive); scripts/test-casino-engine.js
 * checks the engine against the count, and checks that this file types the
 * example game. The 2% contribution is stated in the text as a supposition.
 */
'use strict';

var inputs = {
  outcomes: 32768, back: 31405, seven: 1000, potLow: 1000, potHigh: 5000,
  contribution: 0.02, spins: 10000, whole: 1, one: 1
};

var results = {
  base: { is: 'back - seven', as: 'count' },
  baseRtp: { is: 'base / outcomes', as: 'pct2' },
  withLow: { is: 'base + potLow', as: 'count' },
  rtpLow: { is: 'withLow / outcomes', as: 'pct2' },
  withHigh: { is: 'base + potHigh', as: 'count' },
  rtpHigh: { is: 'withHigh / outcomes', as: 'pct2' },
  breakEven: { is: 'outcomes - base', as: 'count' },
  growth: { is: 'contribution * outcomes', as: 'dec2' },
  longRun: { is: 'base / outcomes + contribution', as: 'pct2' },
  missWays: { is: 'outcomes - one', as: 'count' },
  missAll: { is: 'exp(spins * ln(missWays / outcomes))', as: 'pct2' },
  atLeast: { is: 'whole - missAll', as: 'pct2' }
};

module.exports = {
  course: 'slots',
  module: 6,
  title: 'Progressive jackpots',
  sub: 'Where a growing jackpot\'s money comes from, how a game\'s return to player rises with the pot, the pot at which it gives back all it takes, and who gets that return.',
  description: 'How a slot\'s progressive jackpot is funded, how the return to player rises with the pot, the break-even pot, and how few players ever win it.',
  next: 'Module 7 puts the course together over a whole session: what it costs, how results spread, and how a session looks spin by spin.',

  inputs: inputs,
  results: results,

  problem: [
    'On the course\'s example game, suppose three sevens pay a growing jackpot pot instead of {{seven|count}} times the stake, and {{contribution|pct0}} of every stake goes into the pot.',
    'What does the game return when the pot is {{potLow|count}} stakes? At what pot does it give back all it takes? And how likely is one player to win it in {{spins|count}} spins?',
    'By the end of this module you\'ll be able to work it out. (The answers are in section 4.)'
  ],
  one: 'A progressive jackpot\'s return to player rises with the pot, but almost all of it is paid to the few who hit it; everyone else plays the game without it.',
  outcomes: [
    'Explain where a progressive jackpot\'s money comes from.',
    'Work out a game\'s return to player at a given pot.',
    'Work out the pot at which a game returns all it takes.',
    'Work out the chance of hitting a jackpot at least once in a number of spins.'
  ],
  why: 'A large jackpot figure is shown to make the game look generous. The sums show what it adds to the return, and to whom.',

  sections: [
    {
      title: 'Where the pot comes from',
      body: [
        { term: '<dfn>Progressive jackpot</dfn>: a top prize that grows, because a share of every stake is added to it, until someone wins it; then it starts again from a set amount.' },
        'Suppose {{contribution|pct0}} of every stake goes into the pot. Over all players and a very long time, everything added comes back out as jackpots, so the game returns its other lines plus that share:',
        { box: 'example', tag: 'Worked example: the return without the jackpot', body: [
          { mb: [
            'No sevens: {{back|count}} − {{seven|count}} = {{base}}',
            'RTP without the jackpot:',
            '  {{base}} ÷ {{outcomes|count}} = <span class="hl">{{baseRtp}}</span>',
            'All players, long run:',
            '  {{baseRtp}} + {{contribution|pct0}} = {{longRun}}',
            'Pot growth between jackpots:',
            '  {{contribution|pct0}} × {{outcomes|count}} = {{growth}} stakes'
          ] },
          { pln: 'Without the jackpot the game returns {{baseRtp}}. Over all players, the pot adds back the {{contribution|pct0}} it collected, {{longRun}} in all. Between jackpots, a pot grows by {{growth}} stakes on average.' }
        ] },
        { recap: [
          'The pot is made of players\' stakes.',
          'All players together get back the other lines plus what the pot collects.'
        ] }
      ]
    },
    {
      title: 'The return at a given pot',
      body: [
        'For one spin, the pot is a prize like any other: the one outcome in {{outcomes|count}} that hits it returns the pot.',
        { box: 'example', tag: 'Worked example: two pots', body: [
          { mb: [
            'Pot of {{potLow|count}}: {{base}} + {{potLow|count}} = {{withLow}}',
            '  {{withLow}} ÷ {{outcomes|count}} = {{rtpLow}}',
            'Pot of {{potHigh|count}}: {{base}} + {{potHigh|count}} = {{withHigh}}',
            '  {{withHigh}} ÷ {{outcomes|count}} = {{rtpHigh}}',
            'Break-even pot:',
            '  {{outcomes|count}} − {{base}} = <span class="hl">{{breakEven}}</span>'
          ] },
          { pln: 'At a pot of {{potLow|count}} stakes the game returns {{rtpLow}}; at {{potHigh|count}}, {{rtpHigh}}. Above {{breakEven}} stakes it returns more than it takes, on average, for each spin played while the pot is that size.' }
        ] },
        { box: 'think', body: [
          '"Everything else returns thirty thousand four hundred and five. Add the pot. Divide by thirty-two thousand seven hundred and sixty-eight."'
        ] },
        { recap: [
          'RTP at a pot = (other lines + pot) ÷ outcomes.',
          'Break-even pot = outcomes − what the other lines return.'
        ] }
      ]
    },
    {
      title: 'Who gets the return',
      body: [
        'The jackpot\'s share of the return goes only to the players who hit it. The chance of missing on one spin is {{missWays}} in {{outcomes|count}}; to miss on every one of {{spins|count}} spins, that chance happens {{spins|count}} times over.',
        { box: 'example', tag: 'Worked example: 10,000 spins', body: [
          { mb: [
            'Miss on one spin: {{missWays}} ÷ {{outcomes|count}}',
            'Miss all: that, to the power {{spins|count}}',
            'Miss them all: {{missAll}}',
            'At least one: {{whole|pct0}} − {{missAll}} = <span class="hl">{{atLeast}}</span>'
          ] },
          { pln: 'In {{spins|count}} spins, a player hits the jackpot at least once {{atLeast}} of the time. The other {{missAll}} never do, and get back only the {{baseRtp}} the other lines return.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'The pot is {{potHigh|count}} stakes, so the game returns {{rtpHigh}}. Will most players come out ahead?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> The {{rtpHigh}} is an average that includes the jackpot. Even over {{spins|count}} spins, {{missAll}} of players never hit it and play a {{baseRtp}} game. And when someone else wins the pot, it starts again from its set amount: on a game shared by many players, the pot, and so the figure, changes from one spin to the next.'
          ] } }
        ] },
        { recap: [
          'Most players never hit the jackpot.',
          'Without it, they play the game\'s lower base return.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Pot of {{potLow|count}}: {{withLow}} ÷ {{outcomes|count}} = {{rtpLow}}',
            'Break-even: {{outcomes|count}} − {{base}} = {{breakEven}}',
            'Hit in {{spins|count}} spins: {{atLeast}}'
          ] },
          { pln: 'At {{potLow|count}} stakes the game returns {{rtpLow}}, as the example game does. It would take a pot of {{breakEven}} stakes to return all it takes, and one player hits it in {{spins|count}} spins only {{atLeast}} of the time.' }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What does the game return without the jackpot?',
              verdict: '{{baseRtp}}.',
              a: '{{base}} ÷ {{outcomes|count}} = {{baseRtp}}.',
              think: '"Take the sevens out."'
            },
            {
              q: 'What does it return when the pot is {{potHigh|count}} stakes?',
              verdict: '{{rtpHigh}}.',
              a: '{{base}} + {{potHigh|count}} = {{withHigh}}; {{withHigh}} ÷ {{outcomes|count}} = {{rtpHigh}}.',
              think: '"Add the pot back in."'
            },
            {
              q: 'In {{spins|count}} spins, how often does a player never hit the jackpot?',
              verdict: '{{missAll}} of the time.',
              a: 'The chance of missing on every spin; {{whole|pct0}} − {{atLeast}} = {{missAll}}.',
              think: '"Nearly three in four never see it."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'a big pot is free money from the casino.', right: 'it is made of players\' stakes.' },
            { wrong: 'a return above {{whole|pct0}} means most players win.', right: 'most never hit the pot: {{missAll}} over {{spins|count}} spins.' },
            { wrong: 'the advertised return is what every player gets.', right: 'without the jackpot it is {{baseRtp}} here.' },
            { wrong: 'the pot\'s size is fixed while you play.', right: 'on a shared game it resets whenever anyone wins it.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'RTP at a pot = (other lines + pot)',
            '  ÷ outcomes',
            'Break-even pot = outcomes',
            '  − other lines\' return',
            'At least one hit = {{whole|pct0}} − miss chance',
            '  to the power of the spins'
          ] }
        ] },
        { recap: [
          'The pot raises the average return, not the typical one.',
          'Most of a jackpot\'s return goes to very few players.'
        ] }
      ]
    }
  ],

  tool: { name: 'jackpot', intro: 'Type a pot, in stakes, and a number of spins. It works out the return to player at that pot, the break-even pot, and the chance of hitting the jackpot at least once.' },

  practice: [
    { q: 'What does the game return without the jackpot?', answer: 'baseRtp', explain: '{{base}} ÷ {{outcomes|count}} = {{baseRtp}}.' },
    { q: 'What does it return at a pot of {{potHigh|count}} stakes?', answer: 'rtpHigh', explain: '{{withHigh}} ÷ {{outcomes|count}} = {{rtpHigh}}.' },
    { q: 'At what pot, in stakes, does it return all it takes?', answer: 'breakEven', explain: '{{outcomes|count}} − {{base}} = {{breakEven}}.' },
    { q: 'How likely is a player to hit the jackpot at least once in {{spins|count}} spins?', answer: 'atLeast', explain: '{{whole|pct0}} − {{missAll}} = {{atLeast}}.' },
    { q: 'By how many stakes does the pot grow between jackpots, on average, if {{contribution|pct0}} of every stake goes into it?', answer: 'growth', explain: '{{contribution|pct0}} × {{outcomes|count}} = {{growth}}.' },
    { q: 'Where does a progressive jackpot\'s money come from?', options: ['The casino\'s profits', 'A share of players\' stakes', 'A separate prize fund'], answer: 'A share of players\' stakes', explain: 'A share of every stake is added to the pot until someone wins it.' }
  ]
};
