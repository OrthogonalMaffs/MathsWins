/* Roulette, Module 2: the Martingale.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/roulette/module-2/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * Two kinds of figure are worked out by the casino engine rather than here,
 * because they need more than a formula: the chance of a run of 10 losses in
 * 300 spins (runChance, by following every run length), and the results of a
 * whole Martingale session (martingale, by following every possible session).
 * scripts/test-casino-engine.js and scripts/test-casino-tools.js check both,
 * and the module's tool shows the session figures for any inputs.
 */
'use strict';

var inputs = {
  base: 10, pockets: 37, losses: 10,
  tableMax: 5000, bankroll: 1000, spins: 100, spinsWeek: 300,
  // runChance(300, 10, 19/37), from the casino engine
  weekRun: 0.1667,
  // martingale({ base 10, bankroll 1000, table max 5000, 100 spins, European }), from the casino engine
  sessionAhead: 0.6175, sessionOut: 0.3266, sessionStaked: 2940.19,
  whole: 1, two: 2
};

var results = {
  red: { is: '(pockets - whole) / two', as: 'int' },
  notRed: { is: 'pockets - red', as: 'int' },
  // The ladder: each bet doubles the one before
  b2: { is: 'base * two', as: 'gbpRound' }, b3: { is: 'b2 * two', as: 'gbpRound' }, b4: { is: 'b3 * two', as: 'gbpRound' },
  b5: { is: 'b4 * two', as: 'gbpRound' }, b6: { is: 'b5 * two', as: 'gbpRound' }, b7: { is: 'b6 * two', as: 'gbpRound' },
  c2: { is: 'base + b2', as: 'gbpRound' }, c3: { is: 'c2 + b3', as: 'gbpRound' }, c4: { is: 'c3 + b4', as: 'gbpRound' },
  c5: { is: 'c4 + b5', as: 'gbpRound' }, c6: { is: 'c5 + b6', as: 'gbpRound' },
  profit7: { is: 'b7 - c6', as: 'gbpRound', sign: 'positive' },
  // After ten losses
  doubled: { is: 'exp(losses * ln(two))', as: 'count' },
  nextBet: { is: 'base * doubled', as: 'gbpRound' },
  lostTen: { is: 'base * (doubled - whole)', as: 'gbpRound' },
  // Chances
  qLose:  { is: 'notRed / pockets', as: 'pct2' },
  tenLosses: { is: 'exp(losses * ln(qLose))', as: 'pct2' },
  tenOneIn: { is: 'whole / tenLosses', as: 'countRound' },
  weeksPer: { is: 'whole / weekRun', as: 'countRound' },
  // A session
  sessionLoss: { is: 'sessionStaked / pockets', as: 'gbpAbs', sign: 'positive' }
};

module.exports = {
  course: 'roulette',
  module: 2,
  title: 'The Martingale',
  sub: 'Double after every loss and every win makes a profit: what that really does to your chances, your stakes and your losses.',
  description: 'The Martingale roulette system worked out exactly: the doubling ladder, the chance of a losing run, and what a whole session does on average.',
  next: 'Next: Module 3, the other systems: Fibonacci, D\'Alembert, Labouchère and Paroli, and the one rule that settles them all.',

  inputs: inputs,
  results: results,

  problem: [
    'Bet {{base|gbp}} on red. If it loses, bet {{b2}}; if that loses, {{b3}}; keep doubling. When a bet finally wins, you are {{base|gbp}} up. Red comes up almost half the time, so a win always comes eventually.',
    'Does this beat the wheel? How likely is it to go wrong, and what happens when it does?',
    'By the end of this module you\'ll be able to answer exactly. (The answers are in section 4.)'
  ],
  one: 'The Martingale wins small and often and loses big and rarely, and on average it loses the edge on everything it stakes, which is more than flat betting stakes.',
  outcomes: [
    'Work out the Martingale\'s ladder of bets and losses.',
    'Work out the chance of a losing run of any length.',
    'Explain what a table maximum and a bankroll do to the system.',
    'Work out a session\'s average loss from what it stakes, and say why no staking plan changes the edge.'
  ],
  why: 'The Martingale is the system people most often believe works, because most sessions with it do end ahead. Seeing exactly why it still loses is the key to every other system.',

  sections: [
    {
      title: 'How it works',
      body: [
        { term: '<dfn>The Martingale</dfn>: a rule for how much to bet on even-money bets. Start with a base bet; after every loss, double the bet; after a win, go back to the base bet.' },
        'Each bet is the base bet doubled once for every loss before it, and the losses so far are every bet before it, added up.',
        { table: {
          head: ['Bet number', 'Bet', 'Lost if it loses'],
          numeric: [0, 1, 2],
          rows: [
            ['1', '{{base|gbpRound}}', '{{base|gbpRound}}'],
            ['2', '{{b2}}', '{{c2}}'],
            ['3', '{{b3}}', '{{c3}}'],
            ['4', '{{b4}}', '{{c4}}'],
            ['5', '{{b5}}', '{{c5}}'],
            ['6', '{{b6}}', '{{c6}}'],
            ['7', '{{b7}}', '']
          ]
        } },
        { box: 'example', tag: 'Worked example: six losses, then a win', body: [
          { mb: [
            'Lost in six bets: {{c6}}',
            'Seventh bet wins: {{b7}}',
            'Result: {{b7}} − {{c6}}',
            '= <span class="hl">{{profit7}}</span>'
          ] },
          { pln: 'However many losses come first, the bet that finally wins pays back everything lost, plus the base bet: {{profit7}}.' }
        ] },
        { recap: [
          'Double after every loss; back to the base after a win.',
          'Every completed run of bets ends {{base|gbp}} up.'
        ] }
      ]
    },
    {
      title: 'The catch',
      body: [
        'The profit stays at {{base|gbp}}, but the bets grow fast. Each loss doubles the next bet:',
        { box: 'example', tag: 'Worked example: ten losses in a row', body: [
          { mb: [
            'Doublings: {{two}}, {{losses}} times',
            '= {{doubled}}',
            'Next bet: {{base|gbp}} × {{doubled}}',
            '= <span class="hl">{{nextBet}}</span>',
            'Lost so far: {{base|gbp}} × ({{doubled}} − {{whole}})',
            '= {{lostTen}}'
          ] },
          { pln: 'After ten losses the system needs a bet of {{nextBet}}, having lost {{lostTen}}, to win back {{base|gbp}}.' }
        ] },
        'Two things can stop it. A table has a maximum bet: at {{tableMax|gbp}}, the ladder stops after nine losses, because the tenth bet would be over the limit. And the bets have to come from money you have: with {{bankroll|gbp}}, you can\'t afford the seventh bet in full after six losses.',
        { term: '<dfn>A losing run</dfn>: losses in a row. The chance of a run of a given length in a given number of bets is the chance that, somewhere among them, that many come up one after another.' },
        { box: 'example', tag: 'Worked example: ten losses in a row', body: [
          { mb: [
            'Lose one: {{notRed}} ÷ {{pockets}} = {{qLose}}',
            'Lose ten in a row:',
            '  {{qLose}}, multiplied {{losses}} times',
            '= <span class="hl">{{tenLosses}}</span>',
            'About {{whole}} in {{tenOneIn}}'
          ] },
          { pln: 'Any particular ten bets all lose about 1 time in {{tenOneIn}}. That sounds rare, but a player makes a lot of bets.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'Ten losses in a row is 1 in {{tenOneIn}}. Surely it will hardly ever happen?',
          { details: { summary: 'Show the answer', body: [
            '<strong>It happens more than you would think.</strong> In {{spinsWeek}} spins there are hundreds of places a run of ten can start. Working through every run length (the module\'s tool does this), the chance of at least one run of ten losses in {{spinsWeek}} spins is {{weekRun|pct1}}: about one week in {{weeksPer}} for someone who plays {{spinsWeek}} spins a week.'
          ] } }
        ] },
        { recap: [
          'After ten losses the next bet is {{nextBet}}, to win {{base|gbp}}.',
          'Ten losses in a row: {{tenLosses}} for any ten bets; {{weekRun|pct1}} somewhere in {{spinsWeek}} spins.'
        ] }
      ]
    },
    {
      title: 'What a session really does',
      body: [
        'Put it all together for one session: a {{base|gbp}} base bet, {{bankroll|gbp}} to play with, a {{tableMax|gbp}} table maximum and {{spins}} spins. The tool below follows every possible session exactly, not by simulation.',
        { table: {
          head: ['Sessions that end', 'Share'],
          numeric: [1],
          rows: [
            ['Ahead', '{{sessionAhead|pct1}}'],
            ['With less than {{base|gbp}} left', '{{sessionOut|pct1}}']
          ]
        } },
        { pln: 'Most sessions end ahead, by a modest amount. About a third lose everything, or nearly all of it. That is the Martingale\'s shape: frequent small wins, rare big losses.' },
        { term: '<dfn>A staking plan</dfn>: any rule for choosing how much to bet based on what has happened so far. The Martingale is one.' },
        { box: 'rule', tag: 'The rule: no staking plan changes the edge', body: [
          'Every bet loses its edge on average, whatever bets came before it. So a session\'s average loss is the edge times everything it stakes, whatever the plan. A plan can only change how much is staked and how the results are spread.'
        ] },
        { box: 'example', tag: 'Worked example: the session\'s average loss', body: [
          { mb: [
            'Staked on average: {{sessionStaked|gbpAbs}}',
            'Average loss:',
            '  {{sessionStaked|gbpAbs}} ÷ {{pockets}}',
            '= <span class="hl">{{sessionLoss}}</span>'
          ] },
          { pln: 'The edge is 1 part in {{pockets}} of everything staked, and these sessions stake {{sessionStaked|gbpAbs}} on average, so they lose {{sessionLoss}} on average. Doubling makes sessions stake more, so it loses more on average than betting {{base|gbp}} a spin, not less.' }
        ] },
        { wonder: {
          title: 'If most sessions end ahead, how can it lose on average?',
          body: [
            'Because the losing sessions lose far more than the winning ones win. A winning session is typically ahead by a few hundred pounds; a losing one can lose the whole {{bankroll|gbp}}. Weighted by how often each happens, the losses outweigh the wins by exactly the edge on what was staked.'
          ]
        } },
        { recap: [
          'Most Martingale sessions end ahead; about a third lose nearly everything.',
          'Average loss = edge × total staked, for every staking plan.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'A completed run of bets: {{profit7}} up',
            'Ten losses in a row: {{tenLosses}}',
            '  in {{spinsWeek}} spins: {{weekRun|pct1}}',
            'Session, average loss: {{sessionLoss}}'
          ] },
          { pln: 'The Martingale doesn\'t beat the wheel. It wins {{base|gbp}} at a time most of the time, and when a long losing run comes, as it does about one week in {{weeksPer}} at {{spinsWeek}} spins a week, the table maximum or the bankroll stops the doubling and the loss is large. On average every session loses the edge on all it staked.' }
        ] },
        { box: 'think', body: [
          '"Win ten, win ten, win ten, lose a thousand. Count the wins and it looks great; count the money and it doesn\'t."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'With a {{base|gbp}} base bet, what is the fifth bet after four losses?',
              verdict: '{{b5}}.',
              a: 'Each loss doubles the bet: {{base|gbp}}, {{b2}}, {{b3}}, {{b4}}, {{b5}}.',
              think: '"Ten, twenty, forty, eighty, a hundred and sixty."'
            },
            {
              q: 'What is the chance of losing ten even-money bets in a row on a European wheel?',
              verdict: '{{tenLosses}}, about 1 in {{tenOneIn}}.',
              a: 'Each loses with chance {{qLose}}; ten in a row is {{qLose}} multiplied ten times: {{tenLosses}}.',
              think: '"A bit over a half, ten times: about one in eight hundred."'
            },
            {
              q: 'A set of sessions stakes {{sessionStaked|gbpAbs}} on average. What is their average loss on a European wheel?',
              verdict: '{{sessionLoss}}.',
              a: 'The edge is 1 part in {{pockets}} of everything staked: {{sessionStaked|gbpAbs}} ÷ {{pockets}} = {{sessionLoss}}.',
              think: '"Three thousand staked, one thirty-seventh of it: about eighty pounds."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'a win always comes, so the system always profits.', right: 'the table maximum and your money stop the doubling before a long run ends.' },
            { wrong: 'a 1 in {{tenOneIn}} run won\'t happen to me.', right: 'in {{spinsWeek}} spins it happens {{weekRun|pct1}} of the time.' },
            { wrong: 'most sessions end ahead, so it works.', right: 'the rare losing sessions lose far more; on average every session loses.' },
            { wrong: 'the Martingale lowers the edge.', right: 'no staking plan changes the edge; doubling stakes more, so it loses more on average.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Bet after n losses: base × {{two}}ⁿ',
            'Lost after n losses:',
            '  base × ({{two}}ⁿ − {{whole}})',
            'n losses in a row: (chance of a loss)ⁿ',
            'Average loss of any plan:',
            '  edge × total staked'
          ] }
        ] },
        { recap: [
          'The Martingale turns many small wins into rare large losses.',
          'Ten losses in a row is {{tenLosses}} for any ten bets, but common over a week of play.',
          'Average loss = edge × total staked: no staking plan escapes it.'
        ] }
      ]
    }
  ],

  tool: { name: 'martingale', intro: 'Choose a wheel and type a base bet, your money, the table maximum and the spins. It works out every possible session exactly: how many end ahead, how many run out of money, and the average loss.' },

  practice: [
    { q: 'With a {{base|gbp}} base bet, what is the seventh bet after six losses?', answer: 'b7', explain: 'It doubles six times: {{base|gbp}}, {{b2}}, {{b3}}, {{b4}}, {{b5}}, {{b6}}, {{b7}}.' },
    { q: 'How much has been lost after six losses?', answer: 'c6', explain: '{{base|gbp}} + {{b2}} + {{b3}} + {{b4}} + {{b5}} + {{b6}} = {{c6}}.' },
    { q: 'The seventh bet wins. What is the result of the whole run?', answer: 'profit7', explain: '{{b7}} − {{c6}} = {{profit7}}: one base bet.' },
    { q: 'What is the chance of losing one even-money bet on a European wheel?', answer: 'qLose', explain: '{{notRed}} ÷ {{pockets}} = {{qLose}}: the zero is a loss too.' },
    { q: 'What is the chance of ten losses in a row?', answer: 'tenLosses', explain: '{{qLose}} multiplied {{losses}} times: {{tenLosses}}.' },
    { q: 'Sessions stake {{sessionStaked|gbpAbs}} on average on a European wheel. What is their average loss?', answer: 'sessionLoss', explain: '{{sessionStaked|gbpAbs}} ÷ {{pockets}} = {{sessionLoss}}.' },
    { q: 'Does the Martingale change the edge?', options: ['Yes, it removes it', 'No, it stays the same on every pound staked', 'Yes, it lowers it'], answer: 'No, it stays the same on every pound staked', explain: 'Every bet loses its edge on average whatever came before, so the average loss is the edge times everything staked.' }
  ]
};
