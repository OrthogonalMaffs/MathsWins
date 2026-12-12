/* Baccarat, Module 2: the three bets.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/baccarat/module-2/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * The results per ten million coups come from the casino engine's shoe(8) and
 * shoe(1), which go through every order the shoe can deal the cards in; they
 * are typed below with this note. scripts/test-casino-engine.js checks the
 * engine against a second count, a simulation and the published edges.
 */
'use strict';

var inputs = {
  stake: 10, million: 10000000,
  // shoe(8), per ten million coups (casino engine)
  bankerN: 4585974, playerN: 4462466,
  // shoe(1), per ten million coups (casino engine)
  bankerOne: 4596242, playerOne: 4467604,
  keep: 0.95, tiePays: 8, tieBetter: 9,
  whole: 1
};

var results = {
  tieN: { is: 'million - bankerN - playerN', as: 'count' },
  pBanker: { is: 'bankerN / million', as: 'pct2' },
  pPlayer: { is: 'playerN / million', as: 'pct2' },
  pTie: { is: 'tieN / million', as: 'pct2' },
  paid: { is: 'bankerN * keep', as: 'countRound' },
  bankerEdge: { is: '(playerN - bankerN * keep) / million', as: 'pct2' },
  playerEdge: { is: '(bankerN - playerN) / million', as: 'pct2' },
  tieLose: { is: 'million - tieN', as: 'count' },
  tieWon: { is: 'tieN * tiePays', as: 'count' },
  tieEdge: { is: '(tieLose - tieWon) / million', as: 'pct2' },
  tieWon9: { is: 'tieN * tieBetter', as: 'count' },
  fairTie: { is: 'tieLose / tieN', as: 'dec1' },
  tieEdge9: { is: '(tieLose - tieWon9) / million', as: 'pct2' },
  bankerLoss: { is: 'stake * bankerEdge', as: 'gbpAbs', sign: 'positive' },
  playerLoss: { is: 'stake * playerEdge', as: 'gbpAbs', sign: 'positive' },
  tieLoss: { is: 'stake * tieEdge', as: 'gbpAbs', sign: 'positive' },
  bankerEdgeOne: { is: '(playerOne - bankerOne * keep) / million', as: 'pct2' }
};

module.exports = {
  course: 'baccarat',
  module: 2,
  title: 'The three bets',
  sub: 'Banker, Player and Tie: how often each wins, what each pays, and what each costs on average.',
  description: 'The three baccarat bets worked out from an 8-deck shoe: Banker costs 1.06% of each stake, Player 1.24%, and Tie, paid 8 to 1, 14.36%.',
  next: 'Next: Module 3, commission: why Banker is paid less, and what "no commission" tables really charge.',

  inputs: inputs,
  results: results,

  problem: [
    'Three bets are on the layout. Banker pays 19 to 20 (even money less a 5% commission). Player pays even money. Tie pays 8 to 1.',
    'Tie pays eight times as much as the others. What does a {{stake|gbp}} bet on each cost on average?',
    'By the end of this module you\'ll be able to work out all three. (The answers are in section 4.)'
  ],
  one: 'Out of every ten million coups from an 8-deck shoe Banker wins 4,585,974, Player 4,462,466 and 951,560 tie; paid as they are, Banker costs {{bankerEdge}} of each stake, Player {{playerEdge}} and Tie {{tieEdge}}.',
  outcomes: [
    'Explain how each bet is paid, and what happens to Banker and Player bets on a tie.',
    'Work out the edge on Banker and Player from how often each wins.',
    'Work out the edge on Tie, at 8 to 1 and at 9 to 1.',
    'Explain why the number of decks makes little difference.'
  ],
  why: 'The three bets look alike on the layout but cost very different amounts. Working them out from how often each result happens shows where the money goes.',

  sections: [
    {
      title: 'Banker and Player',
      body: [
        { term: '<dfn>Push</dfn>: a result where the stake is returned, neither won nor lost. Banker and Player bets push on a tie. <dfn>Commission</dfn>: a share the casino takes from a winning bet; on Banker, usually 5% of the win.' },
        'These figures count out of every {{million|count}} coups from an 8-deck shoe, worked out by going through every order the shoe can deal the cards in (Module 1).',
        { box: 'example', tag: 'Worked example: the Banker bet', body: [
          { mb: [
            'Banker wins: {{bankerN|count}}, paid {{keep|pct0}}',
            '  {{bankerN|count}} × {{keep|pct0}} = {{paid}} won',
            'Player wins: {{playerN|count}} lost',
            'Edge: ({{playerN|count}} − {{bankerN|count}} × {{keep|dec2}})',
            '  ÷ {{million|count}} = <span class="hl">{{bankerEdge}}</span>'
          ] },
          { pln: 'In ten million coups a pound on Banker wins {{paid}} pounds in all, after commission, and loses {{playerN|count}}; the {{tieN}} ties push. That costs {{bankerEdge}} of each stake on average.' }
        ] },
        { mb: [
          'Player edge:',
          '  ({{bankerN|count}} − {{playerN|count}})',
          '  ÷ {{million|count}} = {{playerEdge}}'
        ] },
        { pln: 'Player is paid even money and wins less often than Banker, so it costs {{playerEdge}} of each stake.' },
        { recap: [
          'Banker: {{pBanker}} of coups, paid less 5%: edge {{bankerEdge}}.',
          'Player: {{pPlayer}}, even money: edge {{playerEdge}}.'
        ] }
      ]
    },
    {
      title: 'The Tie bet',
      body: [
        'Tie wins on {{tieN}} coups in ten million, {{pTie}}, and loses on all the others: a Tie bet doesn\'t push.',
        { box: 'example', tag: 'Worked example: Tie at 8 to 1', body: [
          { mb: [
            'Won: {{tieN}} × {{tiePays}} = {{tieWon}}',
            'Lost: {{million|count}} − {{tieN}} = {{tieLose}}',
            'Edge: ({{tieLose}} − {{tieWon}})',
            '  ÷ {{million|count}}',
            '= <span class="hl">{{tieEdge}}</span>'
          ] },
          { pln: 'At 8 to 1 the Tie bet wins {{tieWon}} pounds and loses {{tieLose}} in ten million coups at a pound a coup: {{tieEdge}} of each stake. Some tables pay 9 to 1, which makes it {{tieEdge9}}.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'Ties happen nearly one coup in ten and Tie pays 8 to 1. Isn\'t that close to fair?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> A tie is {{pTie}}, a little under one in ten, so a fair payout would be {{tieLose}} ÷ {{tieN}}, about {{fairTie}} to 1. At 8 to 1 the bet loses {{tieEdge}} of each stake on average, more than ten times Banker\'s {{bankerEdge}}.'
          ] } }
        ] },
        { recap: [
          'Tie: {{pTie}}; at 8 to 1, edge {{tieEdge}}; at 9 to 1, {{tieEdge9}}.'
        ] }
      ]
    },
    {
      title: 'Does the number of decks matter?',
      body: [
        'Cards are dealt without being replaced, so the chances depend a little on how many decks are in the shoe. Worked out the same way for a single deck:',
        { mb: [
          'One deck, Banker edge:',
          '  ({{playerOne|count}} − {{bankerOne|count}} × {{keep|dec2}})',
          '  ÷ {{million|count}} = {{bankerEdgeOne}}'
        ] },
        { pln: 'From eight decks down to one, Banker\'s edge moves only from {{bankerEdge}} to {{bankerEdgeOne}}. The tool below works out any shoe from 1 to 8 decks.' },
        { recap: [
          'The decks change the edges by a few hundredths of a per cent.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Banker: {{stake|gbp}} × {{bankerEdge}} = {{bankerLoss}}',
            'Player: {{stake|gbp}} × {{playerEdge}} = {{playerLoss}}',
            'Tie: {{stake|gbp}} × {{tieEdge}} = <span class="hl">{{tieLoss}}</span>'
          ] },
          { pln: 'On {{stake|gbp}}, Banker costs {{bankerLoss}} on average, Player {{playerLoss}}, and Tie {{tieLoss}}. Tie\'s bigger payout doesn\'t make up for how rarely it wins. Banker has the lowest edge per pound.' }
        ] },
        { box: 'think', body: [
          '"Banker about a penny in the pound, Player a bit more, Tie fourteen pence."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What happens to a Player bet on a tie?',
              verdict: 'It is returned.',
              a: 'Banker and Player bets push on a tie; only the Tie bet wins.',
              think: '"No winner, no loser."'
            },
            {
              q: 'What is the edge on Player?',
              verdict: '{{playerEdge}}.',
              a: '({{bankerN|count}} − {{playerN|count}}) ÷ {{million|count}} = {{playerEdge}}.',
              think: '"Banker\'s wins are Player\'s losses."'
            },
            {
              q: 'What does {{stake|gbp}} on Tie cost on average?',
              verdict: '{{tieLoss}}.',
              a: '{{stake|gbp}} × {{tieEdge}} = {{tieLoss}}.',
              think: '"Fourteen per cent of ten pounds."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'a Banker or Player bet loses on a tie.', right: 'it is returned.' },
            { wrong: 'the commission makes Banker the dearer bet.', right: 'Banker wins often enough to cost {{bankerEdge}}, against Player\'s {{playerEdge}}.' },
            { wrong: 'Tie pays 8 to 1, so it must be close to fair.', right: 'fair would be about {{fairTie}} to 1; at 8 to 1 it costs {{tieEdge}}.' },
            { wrong: 'fewer decks make baccarat much cheaper.', right: 'one deck to eight moves Banker\'s edge from {{bankerEdgeOne}} to {{bankerEdge}}.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Per ten million coups, eight decks:',
            '  Banker {{bankerN|count}}, Player {{playerN|count}}',
            'Banker edge: {{bankerEdge}}',
            'Player edge: {{playerEdge}}',
            'Tie edge, paying eight to one: {{tieEdge}}'
          ] }
        ] },
        { recap: [
          'Banker {{bankerEdge}}, Player {{playerEdge}}, Tie {{tieEdge}}.',
          'Banker and Player push on a tie.',
          'The number of decks barely matters.'
        ] }
      ]
    }
  ],

  tool: { name: 'shoe', intro: 'Choose how many decks are in the shoe and type a stake. It works out how often each result happens and what each bet costs on average.' },

  practice: [
    { q: 'How many ties are there in ten million coups from 8 decks?', answer: 'tieN', explain: '{{million|count}} − {{bankerN|count}} − {{playerN|count}} = {{tieN}}.' },
    { q: 'What is the edge on Banker, paid less 5%?', answer: 'bankerEdge', explain: '({{playerN|count}} − {{bankerN|count}} × {{keep|dec2}}) ÷ {{million|count}} = {{bankerEdge}}.' },
    { q: 'What is the edge on Player?', answer: 'playerEdge', explain: '({{bankerN|count}} − {{playerN|count}}) ÷ {{million|count}} = {{playerEdge}}.' },
    { q: 'What is the edge on Tie at 8 to 1?', answer: 'tieEdge', explain: '({{tieLose}} − {{tieWon}}) ÷ {{million|count}} = {{tieEdge}}.' },
    { q: 'What is the edge on Tie at 9 to 1?', answer: 'tieEdge9', explain: '({{tieLose}} − {{tieWon9}}) ÷ {{million|count}} = {{tieEdge9}}.' },
    { q: 'Which bet has the lowest edge per pound?', options: ['Banker', 'Player', 'Tie'], answer: 'Banker', explain: 'Banker {{bankerEdge}}, Player {{playerEdge}}, Tie {{tieEdge}}.' }
  ]
};
