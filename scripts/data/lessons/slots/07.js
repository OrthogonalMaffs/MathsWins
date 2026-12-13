/* Slots, Module 7: a session.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/slots/module-7/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * Figures that need a sum over every possible session are worked out exactly
 * by the casino engine (slotSession on the example game) and typed here with
 * this note: the spread and the chances of finishing ahead, level and behind.
 * scripts/test-casino-engine.js checks each against the engine, and the
 * module's tool works them out for any stake and spins. The rules quoted are
 * the Gambling Commission's Remote gambling and software technical standards
 * (requirements 2E, 13C and 14, in force from 31 October 2021).
 */
'use strict';

var inputs = {
  outcomes: 32768, kept: 1363, wOne: 13125, stake: 1, spins: 100, midSpins: 500, longSpins: 2000,
  // slotSession(example game, …), casino engine
  sd100: 68.38, ahead100: 0.2340, level100: 0.0098, behind100: 0.7562, ahead500: 0.3130, ahead2000: 0.24951
};

var results = {
  staked: { is: 'stake * spins', as: 'gbpAbs', sign: 'positive' },
  cost: { is: 'staked * kept / outcomes', as: 'gbpAbs', sign: 'positive' },
  stakedMid: { is: 'stake * midSpins', as: 'gbpAbs', sign: 'positive' },
  costMid: { is: 'stakedMid * kept / outcomes', as: 'gbpAbs', sign: 'positive' },
  stakedLong: { is: 'stake * longSpins', as: 'gbpAbs', sign: 'positive' },
  costLong: { is: 'stakedLong * kept / outcomes', as: 'gbpAbs', sign: 'positive' },
  oneShare: { is: 'wOne / outcomes', as: 'pct2' },
  oneSpins: { is: 'spins * wOne / outcomes', as: 'dec1' }
};

module.exports = {
  course: 'slots',
  module: 7,
  title: 'A session',
  sub: 'A whole session on the example game: what it costs, how far results spread, how often it ends ahead, and the spins that look like wins but aren\'t.',
  description: 'A slot session worked out exactly: its average cost, the spread of results, how often it ends ahead, and the GB rules on how results are shown.',
  next: 'That is the end of the course. Its formula cards together are a summary of everything it has covered.',

  inputs: inputs,
  results: results,

  problem: [
    'A player plays {{spins}} spins at {{stake|gbp}} on the course\'s example game.',
    'What does the session cost on average? How often does it end ahead? On how many spins does the game pay something that is really no win at all?',
    'By the end of this module you\'ll be able to work it out. (The answers are in section 4.)'
  ],
  one: 'A session costs the edge on everything staked on average; any one session lands somewhere in a wide spread around that, and many spins that pay something only hand the stake back.',
  outcomes: [
    'Work out the average cost of a session.',
    'Read the spread and the chances of ending ahead, level or behind.',
    'Explain why the chance of ending ahead depends on the big prizes.',
    'Count the spins that only return the stake, and state the GB rules on how results are shown.'
  ],
  why: 'A session is what a player actually experiences. Putting the course\'s sums together shows why sessions feel so varied while the average never changes.',

  sections: [
    {
      title: 'The average and the spread',
      body: [
        { term: '<dfn>Session</dfn>: one sitting of play, here a fixed number of spins at the same stake.' },
        'The example game keeps {{kept|count}} of every {{outcomes|count}} staked on average (Module 2). Worked out exactly over every possible session by the course\'s engine:',
        { box: 'example', tag: 'Worked example: 100 spins at £1', body: [
          { mb: [
            'Staked: {{stake|gbp}} × {{spins}} = {{staked}}',
            'Average cost:',
            '  {{staked}} × {{kept|count}} ÷ {{outcomes|count}} = <span class="hl">{{cost}}</span>',
            'Spread: {{sd100|gbpAbs}}',
            'Ends ahead: {{ahead100|pct1}}',
            'Ends level: {{level100|pct1}}',
            'Ends behind: {{behind100|pct1}}'
          ] },
          { pln: '{{spins}} spins at {{stake|gbp}} cost {{cost}} on average, but results usually land within about {{sd100|gbpAbs}} of that, either way. {{ahead100|pct1}} of sessions end ahead and {{behind100|pct1}} behind.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'A player ends a {{spins}}-spin session £30 up. Did the session cost nothing?',
          { details: { summary: 'Show the answer', body: [
            '<strong>It cost {{cost}} on average; this one landed above it.</strong> The average is what sessions like it cost over many of them. Any one session lands somewhere in the spread, and {{ahead100|pct1}} of them land ahead.'
          ] } }
        ] },
        { recap: [
          'Average cost = staked × edge.',
          'A session lands somewhere in a wide spread around it.'
        ] }
      ]
    },
    {
      title: 'Longer sessions',
      body: [
        { table: {
          head: ['£1 a spin, example game', 'Average cost', 'Ends ahead'],
          numeric: [1, 2],
          rows: [
            ['{{spins}} spins', '{{cost}}', '{{ahead100|pct1}}'],
            ['{{midSpins}} spins', '{{costMid}}', '{{ahead500|pct1}}'],
            ['{{longSpins|count}} spins', '{{costLong}}', '{{ahead2000|pct1}}']
          ]
        } },
        { pln: 'The average cost grows in step with the spins: {{costLong}} over {{longSpins|count}}. The chance of ending ahead rises from {{ahead100|pct1}} at {{spins}} spins to {{ahead500|pct1}} at {{midSpins}}, then falls to {{ahead2000|pct1}} at {{longSpins|count}}.' },
        { wonder: {
          title: 'Why does the chance of ending ahead rise before it falls?',
          body: [
            'Most of a session\'s chance of ending ahead comes from meeting a big prize: the {{outcomes|count}}-outcome jackpot, or a few BARs. A longer session gets more chances at them, so at first the chance of ending ahead rises. But every extra spin also adds its average cost, and as the spins add up the cost outgrows what the big prizes can make up, so the chance falls again, and keeps falling the longer play goes on.'
          ]
        } },
        { recap: [
          'Cost grows with the spins; the chance of ending ahead does not grow with it.',
          'Big, rare prizes decide most sessions that end ahead.'
        ] }
      ]
    },
    {
      title: 'Wins that aren\'t wins',
      body: [
        'On the example game a single cherry returns exactly the stake. The game shows a winning line, but the money is where it was before the spin.',
        { box: 'example', tag: 'Worked example: stake back, 100 spins', body: [
          { mb: [
            'Just the stake back:',
            '  {{wOne|count}} ÷ {{outcomes|count}} = {{oneShare}}',
            'In {{spins}} spins:',
            '  {{spins}} × {{wOne|count}} ÷ {{outcomes|count}} = <span class="hl">{{oneSpins}}</span>'
          ] },
          { pln: 'About {{oneSpins}} of {{spins}} spins pay a single cherry: {{oneShare}} of spins. Each one leaves the money exactly where it was.' }
        ] },
        'Since 31 October 2021, online slots in Great Britain must not use sounds or images that present a return equal to or below the stake as a win. They must show the player\'s net position and the time spent during a session, and every spin must be started by the player: no autoplay. (Gambling Commission, Remote gambling and software technical standards, requirements 14, 13C and 2E.)',
        { box: 'think', body: [
          '"Did that spin give me back more than I put in? A single cherry: no. Then it wasn\'t a win."'
        ] },
        { recap: [
          'A spin that returns the stake, or less, is not a win.',
          'GB rules: no celebrating it, net position and time on screen, no autoplay.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Average cost:',
            '  {{staked}} × {{kept|count}} ÷ {{outcomes|count}} = {{cost}}',
            'Ends ahead: {{ahead100|pct1}}',
            'Stake-back spins:',
            '  {{spins}} × {{wOne|count}} ÷ {{outcomes|count}} = {{oneSpins}}'
          ] },
          { pln: 'The session costs {{cost}} on average and ends ahead {{ahead100|pct1}} of the time. About {{oneSpins}} of its spins show a winning line that only returns the stake.' }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What do {{midSpins}} spins at {{stake|gbp}} cost on average on the example game?',
              verdict: '{{costMid}}.',
              a: '{{stakedMid}} × {{kept|count}} ÷ {{outcomes|count}} = {{costMid}}.',
              think: '"Five hundred staked; keep one thousand three hundred and sixty-three in thirty-two thousand."'
            },
            {
              q: 'Over {{spins}} spins, which is more likely: ending ahead or ending behind?',
              verdict: 'Ending behind.',
              a: 'Behind {{behind100|pct1}}, ahead {{ahead100|pct1}}.',
              think: '"Three in four end behind."'
            },
            {
              q: 'Is a single cherry a win?',
              verdict: 'No.',
              a: 'It returns exactly the stake: the money is where it was.',
              think: '"Nothing gained."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'a session that ended ahead cost nothing.', right: 'it cost {{cost}} on average; this one landed above.' },
            { wrong: 'playing longer gives the luck time to turn.', right: 'the cost grows with every spin; over {{longSpins|count}} spins it is {{costLong}}.' },
            { wrong: 'any winning line is a win.', right: 'a single cherry only returns the stake: {{oneShare}} of spins.' },
            { wrong: 'the screen\'s lights and sounds say how the session is going.', right: 'GB games must show the net position: that is the figure to read.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Average cost = staked × edge',
            'Spread grows with √spins',
            'Stake back ≠ a win',
            'Read the net position'
          ] }
        ] },
        { recap: [
          'A session\'s average cost is fixed by what it stakes.',
          'Its result is spread widely, and the big prizes decide most that end ahead.',
          'A spin is a win only if it returns more than the stake.'
        ] }
      ]
    }
  ],

  tool: { name: 'slotsession', intro: 'Choose a game and type a stake and the spins. It works out exactly the average cost, the spread and the chances of ending ahead, level or behind, and plays one session at random.' },

  practice: [
    { q: 'How much do {{spins}} spins at {{stake|gbp}} stake?', answer: 'staked', explain: '{{stake|gbp}} × {{spins}} = {{staked}}.' },
    { q: 'What do they cost on average on the example game?', answer: 'cost', explain: '{{staked}} × {{kept|count}} ÷ {{outcomes|count}} = {{cost}}.' },
    { q: 'What do {{longSpins|count}} spins at {{stake|gbp}} cost on average?', answer: 'costLong', explain: '{{stakedLong}} × {{kept|count}} ÷ {{outcomes|count}} = {{costLong}}.' },
    { q: 'On what share of spins does the example game return just the stake?', answer: 'oneShare', explain: '{{wOne|count}} ÷ {{outcomes|count}} = {{oneShare}}.' },
    { q: 'Over {{spins}} spins, how often does a session end ahead?', options: ['About one in four', 'About half the time', 'About three in four'], answer: 'About one in four', explain: '{{ahead100|pct1}}, worked out exactly by the course\'s engine.' },
    { q: 'Under the GB rules, what must an online slot show during a session?', options: ['The jackpot size', 'The net position and the time spent', 'The hit rate'], answer: 'The net position and the time spent', explain: 'Requirement 13C and the October 2021 changes: net position and time spent are shown throughout.' }
  ]
};
