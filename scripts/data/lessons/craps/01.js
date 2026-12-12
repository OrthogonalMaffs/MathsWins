/* Craps, Module 1: two dice.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/craps/module-1/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * Everything here follows from two fair six-sided dice: 36 equally likely
 * pairs. scripts/test-casino-engine.js checks the casino engine's count of the
 * ways to make each total against those 36 pairs.
 */
'use strict';

var inputs = {
  faces: 6, three: 3,
  whole: 1, two: 2
};

var results = {
  outcomes: { is: 'faces * faces', as: 'int' },
  // A total of 7 can be made once with each face of the first die
  ways7: { is: 'faces', as: 'int' },
  ways6: { is: 'faces - whole', as: 'int' },
  // 4 is 1 + 3, 2 + 2 or 3 + 1
  ways4: { is: 'three', as: 'int' },
  p7: { is: 'ways7 / outcomes', as: 'pct2' },
  p6: { is: 'ways6 / outcomes', as: 'pct2' },
  p2: { is: 'whole / outcomes', as: 'pct2' },
  every7: { is: 'outcomes / ways7', as: 'dec1' },
  every2: { is: 'outcomes / whole', as: 'int' },
  stops6: { is: 'ways6 + ways7', as: 'int' },
  before6: { is: 'ways6 / stops6', as: 'pct2' },
  stops4: { is: 'ways4 + ways7', as: 'int' },
  before4: { is: 'ways4 / stops4', as: 'pct2' },
  sevenFirst6: { is: 'ways7 / stops6', as: 'pct2' }
};

module.exports = {
  course: 'craps',
  module: 1,
  title: 'Two dice',
  sub: 'The 36 ways two dice can land, the chance of every total, and the chance one total comes before another.',
  description: 'Two-dice probability for craps: the 36 outcomes, the chance of every total from 2 to 12, and the chance a 6 or a 4 comes before a 7.',
  next: 'Next: Module 2, the pass line: the main bet at the table, its exact chance of winning, and what it costs.',

  inputs: inputs,
  results: results,

  problem: [
    'A shooter needs a 6 before a 7. A 6 and a 7 are neighbours, and both are common totals, so it feels close to an even chance.',
    'How likely is the 6 to come first? And how much worse is it for a shooter who needs a 4?',
    'By the end of this module you\'ll be able to work out both. (The answers are in section 4.)'
  ],
  one: 'Two dice land in 36 equally likely ways; a total\'s chance is its number of ways out of 36, and the chance it comes before a 7 is its ways out of its ways plus the 7\'s six.',
  outcomes: [
    'Count the ways two dice make each total, and turn the count into a chance.',
    'Explain why 7 is the most common total.',
    'Work out the chance one total comes before another when the dice are rolled until one of them appears.',
    'Explain why past rolls don\'t change the next roll.'
  ],
  why: 'Every bet at a craps table is a bet on totals of two dice. Once you can count the ways, every chance in the game follows, and the rest of the course rests on it.',

  sections: [
    {
      title: 'The 36 outcomes',
      body: [
        'Each die shows one of {{faces}} faces, each equally likely. Think of the dice as two different colours: every face of the first can go with every face of the second, so there are {{outcomes}} equally likely pairs.',
        { term: '<dfn>Total</dfn>: the sum of the two faces. Most totals can be made by more than one pair: a 4 is 1 and 3, 2 and 2, or 3 and 1.' },
        { box: 'example', tag: 'Worked example: the chance of a 7', body: [
          { mb: [
            'Pairs: {{faces}} × {{faces}} = {{outcomes}}',
            'Ways to make 7: {{ways7}}',
            'Chance: {{ways7}} ÷ {{outcomes}} = <span class="hl">{{p7}}</span>'
          ] },
          { pln: 'Whatever the first die shows, exactly one face of the second makes 7, so a 7 has {{ways7}} ways out of {{outcomes}}: {{p7}} of rolls, one roll in {{every7}} on average.' }
        ] },
        { table: {
          head: ['Total', 'Ways', 'Chance'],
          numeric: [1, 2],
          rows: [
            ['2 or 12', '1 each', '2.78% each'],
            ['3 or 11', '2 each', '5.56% each'],
            ['4 or 10', '3 each', '8.33% each'],
            ['5 or 9', '4 each', '11.11% each'],
            ['6 or 8', '5 each', '13.89% each'],
            ['7', '6', '16.67%']
          ]
        } },
        { recap: [
          'Two dice: {{outcomes}} equally likely pairs.',
          'Chance of a total = its ways ÷ {{outcomes}}.',
          '7 is the most common total: {{ways7}} ways, {{p7}}.'
        ] }
      ]
    },
    {
      title: 'Which comes first?',
      body: [
        'Many craps bets are a race: the dice are rolled until either one total or a 7 appears, and every other roll is ignored. Only the rolls that end the race matter, so the chance the total wins is its ways out of the ways that end the race.',
        { box: 'example', tag: 'Worked example: a 6 before a 7', body: [
          { mb: [
            'Ways that end the race:',
            '  {{ways6}} + {{ways7}} = {{stops6}}',
            '6 first: {{ways6}} ÷ {{stops6}} = <span class="hl">{{before6}}</span>',
            '7 first: {{ways7}} ÷ {{stops6}} = {{sevenFirst6}}'
          ] },
          { pln: 'Of the {{stops6}} ways a roll can end the race, {{ways6}} are a 6, so the 6 comes first {{before6}} of the time. The 7 is a little more likely, because it has one more way.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'The shooter needs a 6 and has rolled ten times without a 6 or a 7. Is the 6 now more likely to come first?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: still {{before6}}.</strong> The dice have no memory. Each roll has the same {{outcomes}} equally likely pairs, so the race is exactly where it started, however long it has run.'
          ] } }
        ] },
        { recap: [
          'Total before a 7 = its ways ÷ (its ways + {{ways7}}).',
          '6 before 7: {{before6}}. Past rolls don\'t change it.'
        ] }
      ]
    },
    {
      title: 'How often a total turns up',
      body: [
        'A total with few ways turns up rarely. On average a total turns up once every {{outcomes}} ÷ (its ways) rolls.',
        { mb: [
          'A 7: {{outcomes}} ÷ {{ways7}} = one roll in {{every7}}',
          'A 2: {{outcomes}} ÷ {{whole}} = one roll in {{every2}}'
        ] },
        { pln: 'A 7 turns up every {{every7}} rolls on average; a 2 (or a 12) only once in {{every2}}. "On average" matters: a 2 can turn up twice running, or not for a hundred rolls.' },
        { recap: [
          'On average, a total turns up once every {{outcomes}} ÷ (its ways) rolls.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            '6 before 7: {{ways6}} ÷ {{stops6}} = {{before6}}',
            '4 before 7: {{ways4}} ÷ {{stops4}} = <span class="hl">{{before4}}</span>'
          ] },
          { pln: 'A shooter who needs a 6 makes it first {{before6}} of the time, a little under even. One who needs a 4 makes it first only {{before4}} of the time: a 4 has {{ways4}} ways against the 7\'s {{ways7}}.' }
        ] },
        { box: 'think', body: [
          '"Count the ways. Its ways against the seven\'s six."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What is the chance of rolling a 6 with two dice?',
              verdict: '{{p6}}.',
              a: '{{ways6}} ways (1 and 5, 2 and 4, 3 and 3, 4 and 2, 5 and 1) out of {{outcomes}}: {{ways6}} ÷ {{outcomes}} = {{p6}}.',
              think: '"Five ways in thirty-six."'
            },
            {
              q: 'What is the chance a 4 comes before a 7?',
              verdict: '{{before4}}.',
              a: '{{ways4}} ways against {{ways7}}: {{ways4}} ÷ {{stops4}} = {{before4}}.',
              think: '"Three against six: one in three."'
            },
            {
              q: 'Seven rolls in a row have not been a 7. Is a 7 due?',
              verdict: 'No.',
              a: 'Every roll has the same {{outcomes}} pairs, so the next roll is a 7 with chance {{p7}}, as always.',
              think: '"Dice don\'t remember."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'there are 11 totals, so each has a chance of 1 in 11.', right: 'the totals are not equally likely; count the ways out of {{outcomes}}.' },
            { wrong: '2 and 2 counts once, so 1 and 3 should too.', right: 'with two dice of different colours, 1 and 3 and 3 and 1 are different pairs; 2 and 2 is only one.' },
            { wrong: 'a 6 and a 7 are equally likely to come first.', right: 'a 7 has {{ways7}} ways to the 6\'s {{ways6}}: the 6 comes first {{before6}} of the time.' },
            { wrong: 'a total that hasn\'t come up for a while is due.', right: 'every roll has the same chances, whatever came before.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Chance of a total = ways ÷ {{outcomes}}',
            'Total before a 7:',
            '  ways ÷ (ways + {{ways7}})',
            'Rolls per total, on average:',
            '  {{outcomes}} ÷ ways'
          ] }
        ] },
        { recap: [
          'Two dice: {{outcomes}} pairs; 7 is the most common total.',
          'A total before a 7: its ways against the 7\'s {{ways7}}.',
          'The dice have no memory.'
        ] }
      ]
    }
  ],

  tool: { name: 'dice', intro: 'Choose a total. It counts the ways, works out the chance on one roll, and the chance the total comes before a 7.' },

  practice: [
    { q: 'How many equally likely pairs can two dice show?', answer: 'outcomes', explain: '{{faces}} × {{faces}} = {{outcomes}}.' },
    { q: 'What is the chance of rolling a 7?', answer: 'p7', explain: '{{ways7}} ÷ {{outcomes}} = {{p7}}.' },
    { q: 'What is the chance of rolling a 2?', answer: 'p2', explain: '{{whole}} ÷ {{outcomes}} = {{p2}}: only 1 and 1 makes it.' },
    { q: 'What is the chance a 6 comes before a 7?', answer: 'before6', explain: '{{ways6}} ÷ ({{ways6}} + {{ways7}}) = {{before6}}.' },
    { q: 'What is the chance a 4 comes before a 7?', answer: 'before4', explain: '{{ways4}} ÷ ({{ways4}} + {{ways7}}) = {{before4}}.' },
    { q: 'After ten rolls without a 7, the chance the next roll is a 7 is:', options: ['Higher than usual', 'Lower than usual', 'The same as always'], answer: 'The same as always', explain: 'Each roll has the same {{outcomes}} pairs: {{p7}}.' }
  ]
};
