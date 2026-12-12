/* Baccarat, Module 3: commission.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/baccarat/module-3/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * The results per ten million coups come from the casino engine's shoe(8),
 * which goes through every order the shoe can deal the cards in; they are
 * typed below with this note. scripts/test-casino-engine.js checks the engine,
 * including the "no commission" rule (a Banker 6 pays half), against the
 * published figures.
 */
'use strict';

var inputs = {
  stake: 100, million: 10000000,
  // shoe(8), per ten million coups (casino engine): Banker wins, Player wins,
  // and Banker wins with a total of 6
  bankerN: 4585974, playerN: 4462466, banker6N: 538637,
  commission: 0.05, two: 2, whole: 1
};

var results = {
  freeValue: { is: '(bankerN - playerN) / million', as: 'pct2', sign: 'positive' },
  paid: { is: 'bankerN * (whole - commission)', as: 'countRound' },
  bankerEdge: { is: '(playerN - paid) / million', as: 'pct2' },
  playerEdge: { is: '(bankerN - playerN) / million', as: 'pct2' },
  breakEven: { is: '(bankerN - playerN) / bankerN', as: 'pct2' },
  noCommPaid: { is: 'bankerN - banker6N / two', as: 'countRound' },
  noCommEdge: { is: '(playerN - noCommPaid) / million', as: 'pct2' },
  bankerLoss: { is: 'stake * bankerEdge', as: 'gbpAbs', sign: 'positive' },
  playerLoss: { is: 'stake * playerEdge', as: 'gbpAbs', sign: 'positive' },
  noCommLoss: { is: 'stake * noCommEdge', as: 'gbpAbs', sign: 'positive' },
  freeGain: { is: 'stake * freeValue', as: 'gbpAbs', sign: 'positive' }
};

module.exports = {
  course: 'baccarat',
  module: 3,
  title: 'Commission',
  sub: 'Why the Banker bet is paid less than even money, what the 5% commission does to its edge, and what "no commission" tables charge instead.',
  description: 'Baccarat commission: without it Banker would favour the player by 1.24%; 5% makes it cost 1.06%; "no commission", a 6 paying half, 1.46%.',
  next: 'Next: Module 4, scorecards: what the runs on a scorecard mean, how often they happen, and what they say about the next hand.',

  inputs: inputs,
  results: results,

  problem: [
    'One table takes 5% commission on every Banker win. The table next to it advertises "no commission", but pays only half on a Banker win with a total of 6.',
    'Which table\'s Banker bet costs less? And would Banker be worth betting at all without either rule?',
    'By the end of this module you\'ll be able to work out the edge under each rule. (The answers are in section 4.)'
  ],
  one: 'Banker wins more often than Player, so paid at even money it would favour the player by {{freeValue}}; a 5% commission turns that into a {{bankerEdge}} edge, and the "no commission" rule of half pay on a 6 into {{noCommEdge}}.',
  outcomes: [
    'Explain why Banker can\'t be paid even money.',
    'Work out the Banker edge with a commission, and the commission that would make it fair.',
    'Work out the Banker edge under the "no commission" rule.',
    'Compare the three ways of paying Banker with the Player bet.'
  ],
  why: 'Commission is the one place in baccarat where the rules of payment, not the cards, set the price. Tables advertise different rules, and the difference is easy to work out.',

  sections: [
    {
      title: 'Banker at even money',
      body: [
        'Module 2 counted ten million coups from an 8-deck shoe: Banker wins {{bankerN|count}}, Player {{playerN|count}}, and ties push. Suppose Banker were paid even money, like Player.',
        { mb: [
          'Banker, even money:',
          '  ({{bankerN|count}} − {{playerN|count}})',
          '  ÷ {{million|count}} = <span class="hl">{{freeValue}}</span>'
        ] },
        { pln: 'At even money a pound on Banker would gain {{freeValue}} on average: the bet would favour the player. That is why no casino pays it so.' },
        { recap: [
          'Even-money Banker would favour the player by {{freeValue}}.'
        ] }
      ]
    },
    {
      title: 'The 5% commission',
      body: [
        { term: '<dfn>Break-even commission</dfn>: the commission at which a bet neither gains nor loses on average.' },
        { box: 'example', tag: 'Worked example: Banker less 5%', body: [
          { mb: [
            'Paid: {{bankerN|count}} × ({{whole}} − {{commission|pct0}})',
            '  = {{paid}}',
            'Edge: ({{playerN|count}} − {{paid}})',
            '  ÷ {{million|count}} = <span class="hl">{{bankerEdge}}</span>',
            'Break-even commission:',
            '  ({{bankerN|count}} − {{playerN|count}}) ÷ {{bankerN|count}}',
            '  = {{breakEven}}'
          ] },
          { pln: 'With 5% taken from each win, Banker costs {{bankerEdge}} of each stake on average: still less than Player\'s {{playerEdge}}. A commission of {{breakEven}} would make the bet exactly fair; 5% is a little under twice that.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'Player pays even money and Banker loses 5% of every win. So Player is the cheaper bet?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: Banker costs {{bankerEdge}}, Player {{playerEdge}}.</strong> The commission is taken only from wins, and Banker wins often enough that after paying it the bet still costs less per pound than Player.'
          ] } }
        ] },
        { recap: [
          'Banker less 5%: {{bankerEdge}}. Player: {{playerEdge}}.',
          'Break-even commission: {{breakEven}}.'
        ] }
      ]
    },
    {
      title: '"No commission" tables',
      body: [
        'Some tables pay Banker even money with no commission, except that a Banker win with a total of 6 pays half. That happens on {{banker6N|count}} coups in ten million.',
        { mb: [
          'Banker wins on a 6: {{banker6N|count}}',
          'Paid, half on a 6:',
          '  {{bankerN|count}} − {{banker6N|count}} ÷ {{two}} = {{noCommPaid}}',
          'Edge: ({{playerN|count}} − {{noCommPaid}})',
          '  ÷ {{million|count}} = {{noCommEdge}}'
        ] },
        { pln: 'Under the "no commission" rule Banker costs {{noCommEdge}} of each stake: more than with 5% commission ({{bankerEdge}}) and more than Player ({{playerEdge}}). "No commission" means a different charge, not no charge.' },
        { recap: [
          '"No commission", a 6 paying half: {{noCommEdge}}.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'On {{stake|gbp}}, on average:',
            '  Banker less 5%: {{bankerLoss}} lost',
            '  "No commission": <span class="hl">{{noCommLoss}}</span> lost',
            '  Player: {{playerLoss}} lost',
            '  Even-money Banker: {{freeGain}} gained'
          ] },
          { pln: 'The 5% table\'s Banker bet costs {{bankerLoss}} per {{stake|gbp}} on average, and the "no commission" table\'s {{noCommLoss}}. Without either rule Banker would gain {{freeGain}} on average, which is why one of them is always there. The lowest edge per pound is Banker less 5%.' }
        ] },
        { box: 'think', body: [
          '"Banker wins more, so it pays less. Five per cent is the cheaper way to pay for it."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'Why does Banker carry a commission?',
              verdict: 'At even money it would favour the player.',
              a: 'Banker wins more often than Player, so at even money it would gain {{freeValue}} on average.',
              think: '"More wins, smaller pay."'
            },
            {
              q: 'What commission would make Banker exactly fair?',
              verdict: '{{breakEven}}.',
              a: '({{bankerN|count}} − {{playerN|count}}) ÷ {{bankerN|count}} = {{breakEven}}.',
              think: '"The extra wins, as a share of all wins."'
            },
            {
              q: 'What is the edge on Banker at a "no commission" table where a 6 pays half?',
              verdict: '{{noCommEdge}}.',
              a: '({{playerN|count}} − {{noCommPaid}}) ÷ {{million|count}} = {{noCommEdge}}.',
              think: '"Half of the sixes come back to the casino."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'the commission makes Banker dearer than Player.', right: 'Banker less 5% costs {{bankerEdge}}, Player {{playerEdge}}.' },
            { wrong: '"no commission" means Banker is free of charge.', right: 'half pay on a 6 costs {{noCommEdge}}.' },
            { wrong: 'the commission is 5% of the stake.', right: 'it is 5% of the win, taken only when Banker wins.' },
            { wrong: 'without commission Banker would just break even.', right: 'it would favour the player by {{freeValue}}.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Banker less 5%: {{bankerEdge}}',
            'No commission, half on a six: {{noCommEdge}}',
            'Player: {{playerEdge}}',
            'Break-even commission: {{breakEven}}'
          ] }
        ] },
        { recap: [
          'Banker can\'t be paid even money: it would favour the player.',
          '5% commission: {{bankerEdge}}; "no commission": {{noCommEdge}}.',
          'Banker less 5% has the lowest edge per pound.'
        ] }
      ]
    }
  ],

  tool: { name: 'commission', intro: 'Choose how Banker is paid, a commission or the "no commission" rule, and type a stake. It works out the Banker bet\'s edge against Player\'s.' },

  practice: [
    { q: 'What would Banker gain per pound at even money?', answer: 'freeValue', explain: '({{bankerN|count}} − {{playerN|count}}) ÷ {{million|count}} = {{freeValue}}.' },
    { q: 'What is the edge on Banker less 5%?', answer: 'bankerEdge', explain: '({{playerN|count}} − {{paid}}) ÷ {{million|count}} = {{bankerEdge}}.' },
    { q: 'What commission would make Banker fair?', answer: 'breakEven', explain: '({{bankerN|count}} − {{playerN|count}}) ÷ {{bankerN|count}} = {{breakEven}}.' },
    { q: 'What is the edge under "no commission", a 6 paying half?', answer: 'noCommEdge', explain: '({{playerN|count}} − {{noCommPaid}}) ÷ {{million|count}} = {{noCommEdge}}.' },
    { q: 'On {{stake|gbp}}, what does Banker less 5% cost on average?', answer: 'bankerLoss', explain: '{{stake|gbp}} × {{bankerEdge}} = {{bankerLoss}}.' },
    { q: 'Which has the lowest edge per pound?', options: ['Banker less 5%', 'Banker, no commission', 'Player'], answer: 'Banker less 5%', explain: '{{bankerEdge}}, against {{noCommEdge}} and {{playerEdge}}.' }
  ]
};
