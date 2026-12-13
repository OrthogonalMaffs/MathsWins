/* Slots, Module 1: what RTP means.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/slots/module-1/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * The rules quoted are the Gambling Commission's: the stake limits for online
 * slots (Online slots stake limit guidance, 2025) and the 2.5-second minimum
 * game cycle (Remote gambling and software technical standards, RTS 14D, from
 * 31 October 2021). The casino engine holds the same limits and its test
 * checks them. The blackjack edge is the Blackjack course's game (blackjack
 * engine, houseEdge, 0.57%), which scripts/test-blackjack-engine.js checks.
 * The spins, spins and hands an hour are stated as assumptions in the text.
 */
'use strict';

var inputs = {
  rtp: 0.96, whole: 1, stake: 1, deposit: 100, spins: 500,
  slotStake: 0.5, rate: 600, mostStake: 5, youngStake: 2, leastSeconds: 2.5, secondsHour: 3600,
  pockets: 37, rouletteRate: 30, bjRate: 80,
  // houseEdge(reference game), blackjack engine
  bjEdge: 0.0057
};

var results = {
  edge: { is: 'whole - rtp', as: 'pct0' },
  back: { is: 'stake * rtp', as: 'gbpAbs', sign: 'positive' },
  keep: { is: 'stake * edge', as: 'gbpAbs', sign: 'positive' },
  staked: { is: 'stake * spins', as: 'gbpAbs', sign: 'positive' },
  cost: { is: 'staked * edge', as: 'gbpAbs', sign: 'positive' },
  left: { is: 'deposit - cost', as: 'gbpAbs', sign: 'positive' },
  turns: { is: 'staked / deposit', as: 'int' },
  hourStaked: { is: 'slotStake * rate', as: 'gbpAbs', sign: 'positive' },
  hourCost: { is: 'hourStaked * edge', as: 'gbpAbs', sign: 'positive' },
  mostSpins: { is: 'secondsHour / leastSeconds', as: 'count' },
  mostStaked: { is: 'mostStake * mostSpins', as: 'gbpAbs', sign: 'positive' },
  mostCost: { is: 'mostStaked * edge', as: 'gbpAbs', sign: 'positive' },
  slotsHour: { is: 'stake * rate * edge', as: 'gbpAbs', sign: 'positive' },
  rouletteHour: { is: 'stake * rouletteRate / pockets', as: 'gbpAbs', sign: 'positive' },
  bjHour: { is: 'stake * bjRate * bjEdge', as: 'gbpAbs', sign: 'positive' }
};

module.exports = {
  course: 'slots',
  module: 1,
  title: 'What RTP means',
  sub: 'What a slot\'s return to player says, what it costs on everything you stake, and how the speed of play and the stake limits set the cost of an hour.',
  description: 'What a slot\'s return to player means, why the cost is a share of everything staked, and what an hour costs at the GB speed and stake limits.',
  next: 'Module 2 opens up a game: its reels, its pay table, and how its return to player is counted from them.',

  inputs: inputs,
  results: results,

  problem: [
    'A player pays in {{deposit|gbp}} and plays {{stake|gbp}} spins on a slot with a return to player of {{rtp|pct0}}, {{spins}} times, staking winnings again as they come.',
    'Another plays {{slotStake|gbpAbs}} spins, {{rate}} an hour.',
    'What does each cost on average? By the end of this module you\'ll be able to work it out. (The answers are in section 4.)'
  ],
  one: 'A slot keeps its edge, one minus its return to player, of every pound staked on average, so the cost is set by how much is staked, and speed is what makes that a lot.',
  outcomes: [
    'Explain what a return to player of {{rtp|pct0}} does and doesn\'t say.',
    'Work out the average cost of a run of spins from the stake, the spins and the return to player.',
    'Explain why money won and staked again is charged again.',
    'Work out what an hour of play stakes and costs, and the most the GB rules allow.'
  ],
  why: 'The return to player is the one figure every slot publishes. Read as a share of what is paid in, it looks harmless; read as a share of what is staked, it is the cost of play.',

  sections: [
    {
      title: 'What the figure says',
      body: [
        { term: '<dfn>Return to player (RTP)</dfn>: the share of everything staked on a game that it pays back on average, over a very large number of spins. <dfn>Edge</dfn>: the rest, the share it keeps on average.' },
        'A game\'s return to player is set by its design: the symbols on its reels and what each winning line pays. Module 2 counts one. Here it is taken as given.',
        { box: 'example', tag: 'Worked example: one spin of £1', body: [
          { mb: [
            'Edge: {{whole|pct0}} − {{rtp|pct0}} = {{edge}}',
            'Back on average:',
            '  {{stake|gbp}} × {{rtp|pct0}} = <span class="hl">{{back}}</span>',
            'Kept on average:',
            '  {{stake|gbp}} × {{edge}} = {{keep}}'
          ] },
          { pln: 'Each {{stake|gbp}} spin pays back {{back}} on average and keeps {{keep}}. No single spin pays {{back}}: most pay nothing, some pay a few pounds, a few pay a lot. {{back}} is the average over all of them.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'A player pays in {{deposit|gbp}} on a game with a return to player of {{rtp|pct0}}. Will they leave with about £96?',
          { details: { summary: 'Show the answer', body: [
            '<strong>Only if every pound is staked once and then they stop.</strong> The return to player is a share of what is staked, not of what is paid in. Most players stake their money many times over, and each time the game keeps its edge. The next section shows how much that adds up to.'
          ] } }
        ] },
        { recap: [
          'Return to player: the share of every stake paid back on average.',
          'Edge = {{whole|pct0}} − RTP: the share kept on average.'
        ] }
      ]
    },
    {
      title: 'Staked, not paid in',
      body: [
        'Winnings staked again are staked again: the game keeps its edge on them too. So the average cost is the edge times everything staked, however many times the same money goes round.',
        { box: 'example', tag: 'Worked example: £100 paid in, 500 spins at £1', body: [
          { mb: [
            'Staked: {{stake|gbp}} × {{spins}} = {{staked}}',
            'Average cost:',
            '  {{staked}} × {{edge}} = <span class="hl">{{cost}}</span>',
            'Left on average:',
            '  {{deposit|gbp}} − {{cost}} = {{left}}'
          ] },
          { pln: '{{spins}} spins at {{stake|gbp}} stake {{staked}}: the {{deposit|gbp}} paid in goes round {{turns}} times on average. The game keeps {{edge}} of the {{staked}}, {{cost}}, so the player is left with {{left}} on average, not £96.' }
        ] },
        { wonder: {
          title: 'Why doesn\'t winning money back reduce the cost?',
          body: [
            'Each spin is a new bet with the same edge, whatever the money staked was before. A pound won and staked again costs {{keep}} on average, exactly like a pound paid in. The game doesn\'t know which is which, and the average doesn\'t care.'
          ]
        } },
        { recap: [
          'Average cost = everything staked × edge.',
          'Money won and staked again is charged again.'
        ] }
      ]
    },
    {
      title: 'Speed and the limits',
      body: [
        'What is staked depends on the stake and on how many spins are played, and online slots are fast. In Great Britain the rules for online slots set two limits:',
        { ul: [
          'At least {{leastSeconds|dec1}} seconds from the start of one spin to the start of the next, and no autoplay: each spin must be started by the player. (Gambling Commission, Remote gambling and software technical standards, requirements 2E and 14D, in force from 31 October 2021.)',
          'At most {{mostStake|gbp}} a spin, and {{youngStake|gbp}} for players aged 18 to 24. (Gambling Commission, Online slots stake limit guidance: the {{mostStake|gbp}} limit from 9 April 2025, the {{youngStake|gbp}} limit from 21 May 2025.)'
        ] },
        { box: 'example', tag: 'Worked example: an hour of play', body: [
          { mb: [
            'Staked: {{slotStake|gbpAbs}} × {{rate}} = {{hourStaked}}',
            'Average cost:',
            '  {{hourStaked}} × {{edge}} = <span class="hl">{{hourCost}}</span>',
            'Most spins an hour:',
            '  {{secondsHour|count}} ÷ {{leastSeconds|dec1}} = {{mostSpins}}',
            'Most staked: {{mostStake|gbp}} × {{mostSpins}}',
            '= {{mostStaked}}',
            'Its average cost:',
            '  {{mostStaked}} × {{edge}} = {{mostCost}}'
          ] },
          { pln: '{{rate}} spins of {{slotStake|gbpAbs}} stake {{hourStaked}} in an hour and cost {{hourCost}} on average. The rules allow at most {{mostSpins}} spins an hour at {{mostStake|gbp}}: {{mostStaked}} staked, {{mostCost}} on average at this return to player.' }
        ] },
        'The edge alone doesn\'t compare games. Suppose {{stake|gbp}} a bet on each, with these rates: a slot at {{rate}} spins an hour; European roulette at {{rouletteRate}} spins an hour, edge one in {{pockets}}; and blackjack played by the strategy table at {{bjRate}} hands an hour, edge {{bjEdge|pct2}} (the Blackjack course\'s game).',
        { table: {
          head: ['£1 a bet', 'Bets an hour', 'Edge', 'Average cost an hour'],
          numeric: [1, 2, 3],
          rows: [
            ['Slot', '{{rate}}', '{{edge}}', '{{slotsHour}}'],
            ['Roulette', '{{rouletteRate}}', '1 in {{pockets}}', '{{rouletteHour}}'],
            ['Blackjack', '{{bjRate}}', '{{bjEdge|pct2}}', '{{bjHour}}']
          ]
        } },
        { pln: 'At the same stake, an hour of the slot costs {{slotsHour}} on average, against {{rouletteHour}} at roulette and {{bjHour}} at blackjack. The slot\'s edge is higher, but most of the difference is speed: it settles far more bets an hour.' },
        { recap: [
          'Cost an hour = stake × spins an hour × edge.',
          'GB online slots: a spin every {{leastSeconds|dec1}} seconds at most, {{mostStake|gbp}} a spin at most ({{youngStake|gbp}} for 18 to 24).',
          'Speed, more than the edge, sets the cost of an hour.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            '{{spins}} spins at {{stake|gbp}}:',
            '  {{staked}} × {{edge}} = {{cost}}',
            'An hour at {{slotStake|gbpAbs}}, {{rate}} spins:',
            '  {{hourStaked}} × {{edge}} = {{hourCost}}'
          ] },
          { pln: 'The first player stakes {{staked}} from {{deposit|gbp}} paid in and loses {{cost}} on average, leaving {{left}}. The second stakes {{hourStaked}} an hour and loses {{hourCost}} an hour on average.' }
        ] },
        { box: 'think', body: [
          '"Four per cent, but of what? Of everything staked. How much is that? Stake times spins."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'A game returns {{rtp|pct0}}. What does it keep of {{staked}} staked, on average?',
              verdict: '{{cost}}.',
              a: 'The edge is {{whole|pct0}} − {{rtp|pct0}} = {{edge}}; {{staked}} × {{edge}} = {{cost}}.',
              think: '"Four per cent of five hundred."'
            },
            {
              q: 'Does a pound won and staked again cost less than a pound paid in?',
              verdict: 'No.',
              a: 'Every pound staked loses the edge on average, wherever it came from: {{keep}} a pound here.',
              think: '"The game can\'t tell them apart."'
            },
            {
              q: 'What is the most a player aged 30 can stake in an hour of online slots in Great Britain?',
              verdict: '{{mostStaked}}.',
              a: 'A spin at most every {{leastSeconds|dec1}} seconds is {{mostSpins}} spins an hour; at {{mostStake|gbp}} each, {{mostStaked}}.',
              think: '"Fourteen hundred and forty fives."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'a return to player of {{rtp|pct0}} means getting {{rtp|pct0}} of the money paid in back.', right: 'it is {{rtp|pct0}} of everything staked, and money goes round many times.' },
            { wrong: 'winnings are free money to play with.', right: 'staked again, they cost the edge again: {{keep}} a pound on average.' },
            { wrong: 'a higher return to player always means a cheaper hour.', right: 'the cost an hour is stake × spins × edge; speed matters as much as the edge.' },
            { wrong: 'a {{rtp|pct0}} return means most spins pay back {{back}}.', right: '{{back}} is an average over spins that mostly pay nothing.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Edge = {{whole|pct0}} − RTP',
            'Average cost = staked × edge',
            'Staked = stake × spins',
            'GB: a spin every {{leastSeconds|dec1}} s or more,',
            '  {{mostStake|gbp}} a spin at most;',
            '  under 25: {{youngStake|gbp}}'
          ] }
        ] },
        { recap: [
          'The return to player is a share of what is staked.',
          'The cost is the edge times everything staked, winnings included.',
          'Speed and stake set what an hour costs.'
        ] }
      ]
    }
  ],

  tool: { name: 'slotcost', intro: 'Type a return to player, a stake, the spins an hour and the hours. It works out what is staked and what that costs on average, and holds to the GB limits.' },

  practice: [
    { q: 'What is the edge on a game with a return to player of {{rtp|pct0}}?', answer: 'edge', explain: '{{whole|pct0}} − {{rtp|pct0}} = {{edge}}.' },
    { q: 'How much do {{spins}} spins at {{stake|gbp}} stake?', answer: 'staked', explain: '{{stake|gbp}} × {{spins}} = {{staked}}.' },
    { q: 'What do they cost on average at a return to player of {{rtp|pct0}}?', answer: 'cost', explain: '{{staked}} × {{edge}} = {{cost}}.' },
    { q: 'What do {{rate}} spins of {{slotStake|gbpAbs}} cost on average at that return to player?', answer: 'hourCost', explain: '{{slotStake|gbpAbs}} × {{rate}} = {{hourStaked}}; {{hourStaked}} × {{edge}} = {{hourCost}}.' },
    { q: 'At least how many seconds must pass between the starts of two spins of an online slot in Great Britain?', options: ['1', '2.5', '5'], answer: '2.5', explain: 'The Gambling Commission\'s technical standards set a minimum game cycle of {{leastSeconds|dec1}} seconds: at most {{mostSpins}} spins an hour.' },
    { q: 'What is the most a player aged 21 may stake on one spin of an online slot in Great Britain?', options: ['£2', '£5', '£10'], answer: '£2', explain: 'The limit is {{youngStake|gbp}} for players aged 18 to 24, and {{mostStake|gbp}} from 25.' }
  ]
};
