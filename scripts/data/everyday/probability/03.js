/* Everyday probability, Module 3: Monty Hall.
 *
 * Content only. scripts/build-lessons.js turns this into
 * everyday/probability/module-3/index.html (a free series).
 *
 * Rebuilt 15 Dec 2026 from the hand-written page. Its 1/3 and 2/3 reproduce and
 * are kept, now with the host's rules stated where the answer depends on them
 * (he always opens a door you didn't pick, always shows a goat, and always
 * offers the switch). Dropped: "Always switch" as an instruction (the module
 * gives the chances), and the in-page game (the counting table does its job).
 */
'use strict';

var inputs = {
  doors: 3, whole: 1, many: 100
};

var results = {
  stay: { is: 'whole / doors', as: 'pct1' },
  sw: { is: '(doors - whole) / doors', as: 'pct1' },
  manyStay: { is: 'whole / many', as: 'pct0' },
  manySw: { is: '(many - whole) / many', as: 'pct0' },
  opened: { is: 'many - doors + whole', as: 'count' }
};

module.exports = {
  course: 'probability',
  module: 3,
  title: 'Monty Hall',
  sub: 'Three doors, one car: why switching after the host opens a door wins twice as often as staying, worked by listing every case.',
  description: 'The Monty Hall problem worked: why switching wins 66.7% of the time and staying 33.3%, by listing every case, and the same with 100 doors.',
  next: 'Module 4 counts something else that surprises people: how few people it takes for two to share a birthday.',

  inputs: inputs,
  results: results,

  problem: [
    'A car is behind one of {{doors}} doors and goats are behind the others. You pick a door. The host, who knows where the car is, opens another door to show a goat, and offers you the one door left.',
    'Should staying and switching each win half the time?',
    'By the end of this module you\'ll be able to work it out. (The answer is in section 1.)'
  ],
  one: 'Your first pick is right one time in three; the host\'s door never changes that, so switching wins whenever your first pick was wrong: two times in three.',
  outcomes: [
    'List the equally likely cases of a problem.',
    'Work out the chance of winning by staying and by switching.',
    'Say which of the host\'s rules the answer depends on.'
  ],
  why: 'The puzzle is a clean case of how information, and the rules behind it, change a chance, which is the idea behind every test, alarm and clue.',

  sections: [
    {
      title: 'Every case',
      body: [
        'In this module the host always opens a door you didn\'t pick, always shows a goat, and always offers the switch. The answer depends on all three rules.',
        { term: 'A <dfn>conditional chance</dfn> is a chance worked out once something is known; here, once the host has opened his door.' },
        'Say you pick door 1. There are three equally likely places for the car:',
        { table: {
          head: ['Car behind', 'Host opens', 'Stay wins?', 'Switch wins?'],
          rows: [
            ['Door 1', 'Door 2 or 3', 'Yes', 'No'],
            ['Door 2', 'Door 3', 'No', 'Yes'],
            ['Door 3', 'Door 2', 'No', 'Yes']
          ]
        } },
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Stay: {{whole}} ÷ {{doors}} = {{stay}}',
            'Switch: ({{doors}} − {{whole}}) ÷ {{doors}}',
            '  = <span class="hl">{{sw}}</span>'
          ] },
          { pln: 'Staying wins in one of the three cases, {{stay}} of the time; switching wins in the other two, {{sw}}.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'Two doors are left closed, one with the car. Is it now fifty-fifty?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> The two doors are not alike: you picked yours at random, but the host chose which door to leave closed, knowing where the car is. Your door keeps its {{stay}}; the other has {{sw}}.'
          ] } }
        ] },
        { recap: [
          'List every equally likely case, then count.',
          'Switching wins whenever the first pick was wrong.'
        ] }
      ]
    },
    {
      title: 'A hundred doors',
      body: [
        { box: 'example', tag: 'Worked example: 100 doors', body: [
          { mb: [
            'Host opens: {{many}} − {{doors}} + {{whole}} = {{opened}}',
            'Stay: {{whole}} ÷ {{many}} = {{manyStay}}',
            'Switch: ({{many}} − {{whole}}) ÷ {{many}} = {{manySw}}'
          ] },
          { pln: 'With {{many}} doors, you pick one and the host opens {{opened}} goat doors, leaving one. Your pick is right {{manyStay}} of the time; the door he left, {{manySw}}.' }
        ] },
        { box: 'think', body: [
          '"How likely was my first pick? That doesn\'t change when the host shows me a goat he was always going to show me."'
        ] },
        { wonder: {
          title: 'What if the host opened a door at random?',
          body: [
            'Then it matters. If he might have shown the car and happened not to, staying and switching each win half the time. The answer above rests on his knowing where the car is and always avoiding it.'
          ]
        } },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'With {{doors}} doors, how often does staying win?',
              verdict: '{{stay}}.',
              a: '{{whole}} ÷ {{doors}} = {{stay}}.',
              think: '"My first pick, unchanged."'
            },
            {
              q: 'How often does switching win?',
              verdict: '{{sw}}.',
              a: '({{doors}} − {{whole}}) ÷ {{doors}} = {{sw}}.',
              think: '"Whenever my first pick was wrong."'
            },
            {
              q: 'With {{many}} doors, how often does switching win?',
              verdict: '{{manySw}}.',
              a: '({{many}} − {{whole}}) ÷ {{many}} = {{manySw}}.',
              think: '"Same reasoning, more doors."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'treating the two closed doors as alike.', right: 'one was picked at random, the other left by a host who knows.' },
            { wrong: 'forgetting the host\'s rules.', right: 'if he opens a door at random, it is fifty-fifty.' },
            { wrong: 'counting outcomes that aren\'t equally likely.', right: 'count the equally likely places for the car.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Stay = one ÷ doors',
            'Switch = (doors − one) ÷ doors',
            'Only if the host knows and avoids'
          ] }
        ] },
        { recap: [
          'The host\'s knowledge is what makes switching better.',
          'With more doors the gap grows.'
        ] }
      ]
    }
  ],

  practice: [
    { q: 'With {{doors}} doors, how often does switching win?', answer: 'sw', explain: '({{doors}} − {{whole}}) ÷ {{doors}} = {{sw}}.' },
    { q: 'With {{many}} doors, how often does staying win?', answer: 'manyStay', explain: '{{whole}} ÷ {{many}} = {{manyStay}}.' },
    { q: 'If the host opens one of the other doors at random and it happens to show a goat, switching wins…', options: ['Half the time', 'Two times in three', 'One time in three'], answer: 'Half the time', explain: 'A random door that happens to show a goat is evidence about your pick too; the cases left are equally likely.' }
  ]
};
