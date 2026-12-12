/* Roulette, Module 3: other systems.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/roulette/module-3/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * The systems are the commonly described versions (Fibonacci, D'Alembert,
 * Labouchère with the list 1, 2, 3, 4, Paroli to three wins); the module's
 * tool plays each one at random, and scripts/test-casino-engine.js checks that
 * each loses the edge on what it stakes.
 */
'use strict';

var inputs = {
  base: 10, pockets: 37, three: 3,
  // Fibonacci units for a run of losses
  f1: 1, f2: 1,
  // Labouchère's list
  l1: 1, l2: 2, l3: 3, l4: 4,
  whole: 1, two: 2
};

var results = {
  red: { is: '(pockets - whole) / two', as: 'int' },
  pWin: { is: 'red / pockets', as: 'pct2' },
  // Fibonacci: each unit is the two before added
  f3: { is: 'f1 + f2', as: 'int' }, f4: { is: 'f2 + f3', as: 'int' }, f5: { is: 'f3 + f4', as: 'int' }, f6: { is: 'f4 + f5', as: 'int' },
  fibLost: { is: '(f1 + f2 + f3 + f4) * base', as: 'gbpRound' },
  fibWin: { is: 'f5 * base', as: 'gbpRound' },
  fibResult: { is: 'fibLost - fibWin', as: 'gbpRound', sign: 'positive' },
  // Labouchère
  listSum: { is: 'l1 + l2 + l3 + l4', as: 'int' },
  lFirst: { is: 'l1 + l4', as: 'int' },
  lSecond: { is: 'l2 + l3', as: 'int' },
  listWin: { is: 'listSum * base', as: 'gbpRound', sign: 'positive' },
  // Paroli: one unit, then two, then four
  pr2: { is: 'two * whole', as: 'int' }, pr4: { is: 'two * pr2', as: 'int' },
  paroliUnits: { is: 'whole + pr2 + pr4', as: 'int' },
  paroliWin: { is: 'paroliUnits * base', as: 'gbpRound', sign: 'positive' },
  threeWins: { is: 'exp(three * ln(pWin))', as: 'pct1' },
  notThree: { is: 'whole - threeWins', as: 'pct1' },
  edge: { is: '(pockets - two * red) / pockets', as: 'pct2' }
};

module.exports = {
  course: 'roulette',
  module: 3,
  title: 'Other systems',
  sub: 'Fibonacci, D\'Alembert, Labouchère and Paroli: how each changes its bets, and the one rule that settles them all.',
  description: 'Fibonacci, D\'Alembert, Labouchère and Paroli roulette systems: how each sizes its bets, and why every one loses the edge on what it stakes.',
  next: 'Next: Module 4, streaks: how often runs of one colour really happen, and why the next spin doesn\'t care.',

  inputs: inputs,
  results: results,

  problem: [
    'The Martingale doubles after a loss. Other systems are gentler: the Fibonacci climbs a famous sequence, the D\'Alembert adds one unit at a time, the Labouchère crosses numbers off a list, and the Paroli does the opposite, raising after wins.',
    'Does any of them do better than the Martingale, or better than betting the same amount every spin?',
    'By the end of this module you\'ll be able to judge any system by one rule. (The answer is in section 4.)'
  ],
  one: 'A system only decides how much to bet; every bet still loses the edge on average, so every system loses the edge on whatever it stakes.',
  outcomes: [
    'Describe how the Fibonacci, D\'Alembert, Labouchère and Paroli systems size their bets.',
    'Work out what a short run of bets does under each system.',
    'Apply the rule that no staking plan changes the edge.',
    'Say what a system can change: how often you win, and how big the losses are.'
  ],
  why: 'New systems are sold all the time, and many look convincing over a few sessions. One rule decides them all, without testing any.',

  sections: [
    {
      title: 'Systems that raise after losses',
      body: [
        { term: '<dfn>A unit</dfn>: the base bet a system counts in. With a {{base|gbp}} unit, a bet of 3 units is £30.' },
        { term: '<dfn>The Fibonacci system</dfn>: bet in units from the sequence 1, 1, 2, 3, 5, 8, 13…, where each number is the two before added. After a loss, move one step on; after a win, move two steps back.' },
        { box: 'example', tag: 'Worked example: four losses, then a win', body: [
          { mb: [
            'Units: {{f1}}, {{f2}}, {{f3}}, {{f4}}, then {{f5}}',
            'Lost: ({{f1}} + {{f2}} + {{f3}} + {{f4}}) × {{base|gbp}}',
            '= {{fibLost}}',
            'Won: {{f5}} × {{base|gbp}} = {{fibWin}}',
            'Still down: {{fibLost}} − {{fibWin}}',
            '= <span class="hl">{{fibResult}}</span>'
          ] },
          { pln: 'Unlike the Martingale, one win doesn\'t recover a losing run: the Fibonacci needs more wins to climb back. Its bets grow more slowly than doubling, but they still grow fast: the 13th unit in the sequence is 233.' }
        ] },
        { term: '<dfn>The D\'Alembert system</dfn>: add one unit after a loss, take one off after a win, never going below one unit. It rests on the idea that wins and losses even out.' },
        { term: '<dfn>The Labouchère system</dfn>: write a list, such as 1, 2, 3, 4. Bet the first and last numbers added together. A win crosses both off; a loss adds the amount just bet to the end. When the list is empty, you are up by its total.' },
        { box: 'example', tag: 'Worked example: the list 1, 2, 3, 4', body: [
          { mb: [
            'First bet: {{l1}} + {{l4}} = {{lFirst}} units',
            'It wins: cross off {{l1}} and {{l4}}',
            'Next bet: {{l2}} + {{l3}} = {{lSecond}} units',
            'It wins: the list is empty',
            'Up: ({{l1}} + {{l2}} + {{l3}} + {{l4}}) × {{base|gbp}}',
            '= <span class="hl">{{listWin}}</span>'
          ] },
          { pln: 'Two wins clear the list for {{listWin}}. A loss makes the list longer and the next bets bigger, so a losing run makes the bets climb.' }
        ] },
        { recap: [
          'Fibonacci: units 1, 1, 2, 3, 5…; on after a loss, two back after a win.',
          'D\'Alembert: one unit more after a loss, one less after a win.',
          'Labouchère: bet the ends of a list; win to cross off, lose to add on.'
        ] }
      ]
    },
    {
      title: 'A system that raises after wins',
      body: [
        { term: '<dfn>The Paroli system</dfn>: bet one unit; after a win, double the bet; after three wins in a row, or any loss, go back to one unit. It tries to ride winning runs instead of chasing losses.' },
        { box: 'example', tag: 'Worked example: three wins in a row', body: [
          { mb: [
            'Bets: {{whole}}, {{pr2}}, {{pr4}} units',
            'Won: {{whole}} + {{pr2}} + {{pr4}} = {{paroliUnits}} units',
            '= <span class="hl">{{paroliWin}}</span>',
            'Chance of three wins:',
            '  {{pWin}}, multiplied {{three}} times',
            '= {{threeWins}}'
          ] },
          { pln: 'Three wins in a row comes up {{threeWins}} of the time and pays {{paroliWin}}. The other {{notThree}} of the time a loss comes first, and the Paroli loses its one-unit stake, or gives back what it had won.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'The Paroli only risks one unit at a time of your own money. Surely that makes it safe?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> It is less volatile than the Martingale, not better. Its bigger bets are made with winnings, but winnings are your money too once won. Every bet it makes still loses {{edge}} on average.'
          ] } }
        ] },
        { recap: [
          'Paroli: one unit, doubled after each win, back to one after three wins or a loss.',
          'Three wins in a row: {{threeWins}}, for {{paroliWin}}.'
        ] }
      ]
    },
    {
      title: 'The one rule',
      body: [
        'Module 2\'s rule settles every system at once. Each bet loses the edge on average whatever came before it, so a session\'s average loss is the edge times everything it stakes.',
        { box: 'rule', tag: 'The rule: a system changes the shape, not the average', body: [
          'A system decides how much to bet, so it changes how much is staked in a session and how the results are spread: frequent small wins with rare big losses, or the opposite. It can\'t change the edge, {{edge}} of every pound staked on a European wheel.'
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'The D\'Alembert assumes wins and losses even out. If they did, would it win?',
          { details: { summary: 'Show the answer', body: [
            '<strong>They don\'t even out.</strong> An even-money bet wins {{pWin}} of the time, not half: the zero tips every spin. And even with a fair wheel, wins and losses don\'t balance over a session in a way a system can use; Module 4 shows why.'
          ] } }
        ] },
        { wonder: {
          title: 'So why do systems look as if they work?',
          body: [
            'Because most of them win more often than they lose over a session. Raising after losses turns many small losses into one recovered loss, so most sessions end slightly ahead, and the rare bad run is remembered as bad luck rather than the system\'s cost. The tool below shows it: try a few systems and compare the share of sessions ahead with the average result.'
          ]
        } },
        { recap: [
          'Average loss = edge × total staked, for every system.',
          'Systems change how often you win and how big the losses are, not the average.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Fibonacci, four losses then a win:',
            '  still {{fibResult}} down',
            'Labouchère, list cleared: {{listWin}} up',
            'Paroli, three wins: {{paroliWin}} up',
            'Every system: {{edge}} of what it stakes'
          ] },
          { pln: 'None of them does better than betting the same amount every spin. Each loses {{edge}} of everything it stakes, on average; the systems that raise their bets stake more, so they lose more on average, in exchange for winning more often.' }
        ] },
        { box: 'think', body: [
          '"Ask what it stakes, not how often it wins. Then take one part in thirty-seven of that."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What is the next Fibonacci unit after {{f1}}, {{f2}}, {{f3}}, {{f4}}, {{f5}}?',
              verdict: '{{f6}}.',
              a: 'Each is the two before added: {{f4}} + {{f5}} = {{f6}}.',
              think: '"Three and five make eight."'
            },
            {
              q: 'A Labouchère list is {{l1}}, {{l2}}, {{l3}}, {{l4}} with a {{base|gbp}} unit. What is the first bet?',
              verdict: '{{lFirst}} units, £50.',
              a: 'The first and last numbers added: {{l1}} + {{l4}} = {{lFirst}} units.',
              think: '"One and four: five units."'
            },
            {
              q: 'What is the chance of three even-money wins in a row on a European wheel?',
              verdict: '{{threeWins}}.',
              a: '{{pWin}}, multiplied {{three}} times: {{threeWins}}.',
              think: '"Just under a half, three times: about one in nine."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'a gentler system is a safer way to win.', right: 'it loses the edge on what it stakes, like every system.' },
            { wrong: 'wins and losses even out.', right: 'an even-money bet wins {{pWin}} of the time, and the edge is on every bet.' },
            { wrong: 'raising after wins only risks winnings.', right: 'winnings are your money once won; the edge applies to them too.' },
            { wrong: 'winning most sessions means the system works.', right: 'judge it by the average result, which is the edge times what it stakes.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Fibonacci: next = the two before added',
            'Labouchère: bet = first + last',
            'Paroli: three wins in a row',
            '  = (chance of a win)³',
            'Any system: average loss',
            '  = edge × total staked'
          ] }
        ] },
        { recap: [
          'Every system only decides how much to bet.',
          'Every bet loses the edge on average, so every system loses {{edge}} of what it stakes.',
          'Systems trade how often you win against how big the losses are.'
        ] }
      ]
    }
  ],

  tool: { name: 'systems', intro: 'Choose a system and play ten thousand sessions at random. Compare how often it ends ahead with what it stakes and loses on average.' },

  practice: [
    { q: 'What is the Fibonacci unit after {{f4}} and {{f5}}?', answer: 'f6', explain: '{{f4}} + {{f5}} = {{f6}}.' },
    { q: 'Fibonacci units {{f1}}, {{f2}}, {{f3}}, {{f4}} all lose, then {{f5}} wins, with a {{base|gbp}} unit. How much are you down?', answer: 'fibResult', explain: 'Lost ({{f1}} + {{f2}} + {{f3}} + {{f4}}) × {{base|gbp}} = {{fibLost}}; won {{f5}} × {{base|gbp}} = {{fibWin}}; {{fibLost}} − {{fibWin}} = {{fibResult}}.' },
    { q: 'A Labouchère list {{l1}}, {{l2}}, {{l3}}, {{l4}} is cleared with a {{base|gbp}} unit. How much are you up?', answer: 'listWin', explain: 'The list\'s total times the unit: ({{l1}} + {{l2}} + {{l3}} + {{l4}}) × {{base|gbp}} = {{listWin}}.' },
    { q: 'A Paroli wins three in a row with a {{base|gbp}} unit. How much is won?', answer: 'paroliWin', explain: '{{whole}} + {{pr2}} + {{pr4}} = {{paroliUnits}} units: {{paroliWin}}.' },
    { q: 'What is the chance of three even-money wins in a row?', answer: 'threeWins', explain: '{{pWin}}, multiplied {{three}} times: {{threeWins}}.' },
    { q: 'Which system loses the smallest share of what it stakes, on average?', options: ['Fibonacci', 'Labouchère', 'They all lose the same share'], answer: 'They all lose the same share', explain: 'Every bet loses the edge, {{edge}}, whatever the system.' }
  ]
};
