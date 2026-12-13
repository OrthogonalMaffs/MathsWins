/* Slots, Module 5: bonus features.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/slots/module-5/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * The game is the casino engine's example game with three bells awarding free
 * spins instead of cash (freeSpinsGame); scripts/test-casino-engine.js checks
 * the engine against a count of cash lines and free-spin rounds, and checks
 * that this file types the example game. The rule quoted is the Gambling
 * Commission's: its January 2020 warning to operators about "feature buy-in"
 * facilities (Remote gambling and software technical standards 3A and 14A).
 * The 45% gamble chance is stated in the text as a supposition.
 */
'use strict';

var inputs = {
  outcomes: 32768, back: 31405, wBell: 125, pBell: 25, free: 10,
  gWin: 2, half: 0.5, lowChance: 0.45, two: 2
};

var results = {
  value: { is: 'free * back / outcomes', as: 'dec2' },
  chance: { is: 'wBell / outcomes', as: 'pct2' },
  between: { is: 'outcomes / wBell', as: 'dec1' },
  cashLost: { is: 'wBell * pBell', as: 'count' },
  cashBack: { is: 'back - cashLost', as: 'count' },
  cashRtp: { is: 'cashBack / outcomes', as: 'pct2' },
  featBack: { is: 'wBell * free * back / outcomes', as: 'dec2' },
  featRtp: { is: 'featBack / outcomes', as: 'pct2' },
  allBack: { is: 'cashBack + featBack', as: 'dec2' },
  rtp: { is: 'allBack / outcomes', as: 'pct2' },
  oldRtp: { is: 'back / outcomes', as: 'pct2' },
  share: { is: 'featBack / allBack', as: 'pct1' },
  match: { is: 'pBell * outcomes / back', as: 'dec1' },
  fairBack: { is: 'half * two * gWin', as: 'gbpAbs', sign: 'positive' },
  lowBack: { is: 'lowChance * two * gWin', as: 'gbpAbs', sign: 'positive' },
  lowCost: { is: 'gWin - lowBack', as: 'gbpAbs', sign: 'positive' }
};

module.exports = {
  course: 'slots',
  module: 5,
  title: 'Bonus features',
  sub: 'What free spins are worth, where their value comes from in a game\'s return to player, and the sums behind buying a feature or gambling a win.',
  description: 'What a slot\'s free spins are worth, why they are paid for out of the same return to player, and the maths of buying a bonus or gambling a win.',
  next: 'Module 6 takes the biggest feature of all: a progressive jackpot, and the size of pot at which a game would give back all it takes.',

  inputs: inputs,
  results: results,

  problem: [
    'On the course\'s example game, three bells pay {{pBell}} times the stake. Suppose the game is changed so that three bells award {{free}} free spins instead.',
    'What are the free spins worth? What is the game\'s return to player now? How many free spins would match the cash prize?',
    'By the end of this module you\'ll be able to work it out. (The answers are in section 4.)'
  ],
  one: 'A free spin is worth what a paid spin returns on average, and a feature\'s value is part of the game\'s return to player, paid for by the spins in between.',
  outcomes: [
    'Work out what a number of free spins is worth, in stakes.',
    'Split a game\'s return to player into cash lines and a feature.',
    'Work out how often a feature comes, on average.',
    'Explain why buying a feature or gambling a win can\'t beat the game.'
  ],
  why: 'Features are the most advertised part of a slot. Working out their value shows that nothing in them is extra: it is the same return to player, delivered in a different way.',

  sections: [
    {
      title: 'What free spins are worth',
      body: [
        { term: '<dfn>Feature</dfn>: a part of a game that a line sets off instead of, or as well as, a cash prize. <dfn>Free spins</dfn>: spins played at the stake that set them off, without paying for them.' },
        'A free spin is played on the same reels and pay table as a paid one, so it returns what a paid spin returns on average. In this module free spins can\'t win more free spins, and in a free spin three bells pay their cash prize of {{pBell}}.',
        { box: 'example', tag: 'Worked example: ten free spins', body: [
          { mb: [
            'One free spin:',
            '  {{back|count}} ÷ {{outcomes|count}} of a stake',
            'Ten: {{free}} × {{back|count}} ÷ {{outcomes|count}}',
            '= <span class="hl">{{value}}</span> stakes',
            'Feature chance: {{wBell}} ÷ {{outcomes|count}} = {{chance}}',
            'Spins between features:',
            '  {{outcomes|count}} ÷ {{wBell}} = {{between}}'
          ] },
          { pln: '{{free}} free spins are worth {{value}} stakes on average, less than the {{pBell}} stakes of cash they replace. The feature comes on {{chance}} of spins: once in {{between}} spins on average.' }
        ] },
        { recap: [
          'A free spin is worth the return to player of one paid spin.',
          'Free spins value = free spins × RTP, in stakes.'
        ] }
      ]
    },
    {
      title: 'Where the value comes from',
      body: [
        'Take away the bells\' cash prize, and add back what the feature returns, counting over every {{outcomes|count}} outcomes as in Module 2:',
        { box: 'example', tag: 'Worked example: the new return to player', body: [
          { mb: [
            'Bells\' cash: {{wBell}} × {{pBell}} = {{cashLost}}',
            'Cash lines: {{back|count}} − {{cashLost}} = {{cashBack}}',
            'Cash RTP: {{cashBack}} ÷ {{outcomes|count}} = {{cashRtp}}',
            'Feature returns:',
            '  {{wBell}} × {{free}} × {{back|count}} ÷ {{outcomes|count}}',
            '= {{featBack}}',
            'Feature RTP: {{featBack}} ÷ {{outcomes|count}} = {{featRtp}}',
            'All: {{cashBack}} + {{featBack}} = {{allBack}}',
            'RTP: {{allBack}} ÷ {{outcomes|count}} = <span class="hl">{{rtp}}</span>'
          ] },
          { pln: 'With the feature the game returns {{rtp}}, down from {{oldRtp}}: {{cashRtp}} from cash lines and {{featRtp}} from free spins. The feature is {{share}} of what the game gives back.' }
        ] },
        { box: 'think', body: [
          '"Free spins are worth spins times the return. The feature\'s share is how often it comes times that. Add it to what the cash lines return."'
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'Free spins cost nothing. So doesn\'t the feature add value on top of the game\'s return to player?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: it is inside the return to player.</strong> The feature returns {{featRtp}} of everything staked; the {{rtp}} figure already counts it. The spins in between pay for it: they return only {{cashRtp}}.'
          ] } }
        ] },
        { recap: [
          'RTP = cash lines + the feature\'s share.',
          'The feature is paid for by the spins between features.'
        ] }
      ]
    },
    {
      title: 'Buying a feature, and gambling a win',
      body: [
        'Some games outside Great Britain let a player pay to start a feature at once. Its price is set above what the feature returns on average, as with every stake. In January 2020 the Gambling Commission told the operators it found offering these "feature buy-ins" to remove them, under its technical standards 3A and 14A (rules shown before play; products must not encourage players to raise their stake or chase losses). They are not offered on GB online slots.',
        { term: '<dfn>Gamble feature</dfn>: an option, after a win, to risk the win on a guess, such as the colour of a card, to double it or lose it.' },
        { box: 'example', tag: 'Worked example: gambling a £2 win', body: [
          { mb: [
            'A fair guess: {{half|pct0}} × {{two}} × {{gWin|gbp}}',
            '= {{fairBack}} on average',
            'Suppose {{lowChance|pct0}}:',
            '  {{lowChance|pct0}} × {{two}} × {{gWin|gbp}} = {{lowBack}}',
            'Lost on average:',
            '  {{gWin|gbp}} − {{lowBack}} = <span class="hl">{{lowCost}}</span>'
          ] },
          { pln: 'At an even chance, gambling a {{gWin|gbp}} win keeps its average at {{fairBack}} and only widens the spread. At any lower chance it costs: at {{lowChance|pct0}}, {{lowCost}} of the {{gWin|gbp}} on average. The game\'s rules give the chance.' }
        ] },
        { recap: [
          'A bought feature is priced like any stake: above its average return.',
          'Gambling a win never raises its average; below an even chance it lowers it.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Ten free spins: {{value}} stakes',
            'RTP: {{allBack}} ÷ {{outcomes|count}} = {{rtp}}',
            'To match the cash prize:',
            '  {{pBell}} × {{outcomes|count}} ÷ {{back|count}} = {{match}}'
          ] },
          { pln: 'The {{free}} free spins are worth {{value}} stakes, so swapping them for the {{pBell}}-stake prize lowers the return to player to {{rtp}}. It would take {{match}} free spins to match the cash.' }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What are {{free}} free spins worth on the example game?',
              verdict: '{{value}} stakes.',
              a: '{{free}} × {{back|count}} ÷ {{outcomes|count}} = {{value}}.',
              think: '"Ten spins at ninety-six per cent."'
            },
            {
              q: 'How often does the feature come, on average?',
              verdict: 'Once in {{between}} spins.',
              a: '{{outcomes|count}} ÷ {{wBell}} = {{between}}.',
              think: '"A hundred and twenty-five ways in thirty-two thousand."'
            },
            {
              q: 'A player gambles a {{gWin|gbp}} win at an even chance. What is it worth on average?',
              verdict: '{{fairBack}}.',
              a: '{{half|pct0}} × {{two}} × {{gWin|gbp}} = {{fairBack}}: the average doesn\'t change.',
              think: '"Half of four."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'free spins are extra value on top of the return to player.', right: 'they are part of it: {{featRtp}} of the {{rtp}} here.' },
            { wrong: 'a free spin is worth a full stake.', right: 'it is worth the return to player of a stake: {{oldRtp}}.' },
            { wrong: 'buying a feature skips the boring spins for free.', right: 'it is priced above its average return, and isn\'t offered on GB online slots.' },
            { wrong: 'gambling a win is a way to beat the game.', right: 'at best it leaves the average unchanged.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Free spins value = spins × RTP',
            'Feature RTP = chance × value',
            'RTP = cash lines + feature',
            'Gamble: average = chance × {{two}} × win'
          ] }
        ] },
        { recap: [
          'A feature is part of the return to player, not extra.',
          'Value it as spins × RTP, and see what it replaces.'
        ] }
      ]
    }
  ],

  tool: { name: 'feature', intro: 'Choose a line of the example game and the free spins it awards instead of cash. It works out what the free spins are worth, how often the feature comes and the game\'s return to player with it.' },

  practice: [
    { q: 'What are {{free}} free spins worth on the example game, in stakes?', answer: 'value', explain: '{{free}} × {{back|count}} ÷ {{outcomes|count}} = {{value}}.' },
    { q: 'How many spins come between features, on average?', answer: 'between', explain: '{{outcomes|count}} ÷ {{wBell}} = {{between}}.' },
    { q: 'What does the game return from its cash lines, once the bells award free spins?', answer: 'cashRtp', explain: '{{back|count}} − {{cashLost}} = {{cashBack}}; {{cashBack}} ÷ {{outcomes|count}} = {{cashRtp}}.' },
    { q: 'What is its return to player with the feature?', answer: 'rtp', explain: '{{cashBack}} + {{featBack}} = {{allBack}}; {{allBack}} ÷ {{outcomes|count}} = {{rtp}}.' },
    { q: 'How many free spins would match the bells\' cash prize?', answer: 'match', explain: '{{pBell}} × {{outcomes|count}} ÷ {{back|count}} = {{match}}.' },
    { q: 'Gambling a win at less than an even chance:', options: ['raises its average', 'leaves its average unchanged', 'lowers its average'], answer: 'lowers its average', explain: 'At {{lowChance|pct0}}, a {{gWin|gbp}} win is worth {{lowBack}} on average.' }
  ]
};
