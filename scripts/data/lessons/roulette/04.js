/* Roulette, Module 4: streaks.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/roulette/module-4/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * Two figures need more than a formula and are worked out by the casino
 * engine: the chance of at least one run of eight blacks in 1,000 spins
 * (runChance(1000, 8, 18/37) = 80.28%) and the average number of such runs
 * (runsExpected(1000, 8, 18/37) = 1.60). scripts/test-casino-engine.js checks
 * both, and the module's tool works them out for any inputs.
 */
'use strict';

var inputs = {
  pockets: 37, runLen: 8, spins: 1000,
  // From the casino engine (see the note above)
  runAtLeastOnce: 0.8028, runsOnAverage: 1.60,
  whole: 1, two: 2
};

var results = {
  black: { is: '(pockets - whole) / two', as: 'int' },
  pBlack: { is: 'black / pockets', as: 'pct2' },
  eightBlacks: { is: 'exp(runLen * ln(pBlack))', as: 'pct2' },
  eightOneIn: { is: 'whole / eightBlacks', as: 'countRound' },
  nextBlacks: { is: 'spins * black / pockets', as: 'dec1' },
  shareAfter8: { is: '(runLen + nextBlacks) / (runLen + spins)', as: 'pct2' }
};

module.exports = {
  course: 'roulette',
  module: 4,
  title: 'Streaks',
  sub: 'Runs of one colour: how rare a particular run is, how common runs are over a night\'s play, and why the next spin is never "due".',
  description: 'Roulette streaks worked out: the chance of eight blacks in a row, how often runs happen over 1,000 spins, and why red is never due.',
  next: 'Next: Module 5, session costs: what a night at the wheel costs on average, how far results spread, and how often a session ends ahead.',

  inputs: inputs,
  results: results,

  problem: [
    'Black has come up {{runLen}} times in a row. The board above the table shows it. Several players start putting large bets on red: "it\'s due".',
    'How unusual is a run of {{runLen}}? And is red now more likely?',
    'By the end of this module you\'ll be able to answer both. (The answers are in section 4.)'
  ],
  one: 'A particular run is rare, but over many spins some run is almost certain, and after any run the next spin is exactly as likely as ever.',
  outcomes: [
    'Work out the chance of a particular run of one outcome.',
    'Explain why runs somewhere in many spins are common even when each run is rare.',
    'Spot the gambler\'s fallacy, and say why the wheel has no memory.',
    'Explain why early results are diluted, not cancelled, over many spins.'
  ],
  why: 'Boards showing recent results are placed above roulette tables, and runs on them feel like information. Knowing exactly what they mean, and don\'t, takes away a common reason for raising bets.',

  sections: [
    {
      title: 'How rare is a run?',
      body: [
        'Black covers {{black}} of the {{pockets}} pockets, so each spin is black with chance {{pBlack}}. Spins don\'t affect each other, so the chance that {{runLen}} particular spins are all black is that chance multiplied {{runLen}} times.',
        { term: '<dfn>Independent</dfn>: two spins are independent when the result of one doesn\'t change the chances of the other. Then the chance of both is the product of their chances.' },
        { box: 'example', tag: 'Worked example: eight blacks in a row', body: [
          { mb: [
            'One black: {{black}} ÷ {{pockets}} = {{pBlack}}',
            '{{runLen}} in a row:',
            '  {{pBlack}}, multiplied {{runLen}} times',
            '= <span class="hl">{{eightBlacks}}</span>',
            'About {{whole}} in {{eightOneIn}}'
          ] },
          { pln: 'Any particular {{runLen}} spins all come up black about 1 time in {{eightOneIn}}.' }
        ] },
        { recap: [
          'A run of k: (chance of one)ᵏ, because spins are independent.',
          '{{runLen}} blacks in a row: {{eightBlacks}}, about 1 in {{eightOneIn}}.'
        ] }
      ]
    },
    {
      title: 'How common are runs?',
      body: [
        'Over a night\'s play there are hundreds of places a run can start, so runs that are rare at any one place turn up often somewhere. Working through every possible run length, spin by spin (the module\'s tool does this):',
        { table: {
          head: ['In {{spins|count}} spins', ''],
          numeric: [1],
          rows: [
            ['At least one run of {{runLen}} or more blacks', '{{runAtLeastOnce|pct1}}'],
            ['Runs of {{runLen}} or more blacks, on average', '{{runsOnAverage|dec2}}']
          ]
        } },
        { pln: 'A run of {{runLen}} blacks somewhere in {{spins|count}} spins is more likely than not: {{runAtLeastOnce|pct1}}. Runs of red are just as common, so a long run of one colour or the other is an ordinary sight.' },
        { box: 'think', body: [
          '"One in three hundred at any one spot, but a thousand spots. Expect to see it."'
        ] },
        { recap: [
          'Rare at any one place; common somewhere in many spins.',
          'In {{spins|count}} spins, a run of {{runLen}} blacks: {{runAtLeastOnce|pct1}}.'
        ] }
      ]
    },
    {
      title: 'Is red due?',
      body: [
        { term: '<dfn>The gambler\'s fallacy</dfn>: believing that a result is more likely because it hasn\'t happened for a while, or less likely because it just has.' },
        'The wheel has no memory: the ball lands in one of {{pockets}} pockets whatever happened before. After {{runLen}} blacks, red is {{black}} in {{pockets}}, {{pBlack}}, exactly as on any other spin.',
        { box: 'trap', tag: 'Trap question', body: [
          'Over many spins, red and black come up about equally. After {{runLen}} blacks, doesn\'t red have to catch up?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> The early run isn\'t cancelled; it is diluted. Over the next {{spins|count}} spins, about {{nextBlacks}} blacks are expected, whatever came before.',
            { mb: [
              'Blacks expected next:',
              '  {{spins|count}} × {{black}} ÷ {{pockets}} = {{nextBlacks}}',
              'Black share, all spins:',
              '  ({{runLen}} + {{nextBlacks}}) ÷ ({{runLen}} + {{spins|count}})',
              '= {{shareAfter8}}'
            ] },
            { pln: 'Add the {{runLen}} blacks to what the next {{spins|count}} spins give on average, and the share of black is {{shareAfter8}}, close to {{pBlack}}. The proportions settle down because the run becomes a small part of a big total, not because red makes up the difference.' }
          ] } }
        ] },
        { term: '<dfn>The law of large numbers</dfn>: over more and more independent tries, the share of each result gets closer to its chance. It works by dilution: it says nothing about the next try.' },
        { recap: [
          'After any run, the next spin is {{pBlack}} black and {{pBlack}} red, as always.',
          'Early runs are diluted by later spins, never paid back.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            '{{runLen}} particular spins all black: {{eightBlacks}}',
            'A run of {{runLen}} in {{spins|count}} spins: {{runAtLeastOnce|pct1}}',
            'Red on the next spin: {{pBlack}}'
          ] },
          { pln: 'A run of {{runLen}} blacks is rare at any one moment but usual over a night\'s play, and it tells you nothing about the next spin: red is {{pBlack}}, as always. Larger bets on red after the run lose {{pBlack}} of the time like any other bet, and the edge on them is the same.' }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What is the chance of black on one spin of a European wheel?',
              verdict: '{{pBlack}}.',
              a: '{{black}} ÷ {{pockets}} = {{pBlack}}.',
              think: '"Eighteen of thirty-seven: just under half."'
            },
            {
              q: 'Black has come up {{runLen}} times in a row. What is the chance of red next?',
              verdict: '{{pBlack}}.',
              a: 'Spins are independent: red is {{black}} in {{pockets}} on every spin, whatever came before.',
              think: '"The ball doesn\'t know."'
            },
            {
              q: 'About how many blacks are expected in the next {{spins|count}} spins?',
              verdict: '{{nextBlacks}}.',
              a: '{{spins|count}} × {{black}} ÷ {{pockets}} = {{nextBlacks}}, whatever has just happened.',
              think: '"A bit under half of a thousand."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'a long run means something is wrong with the wheel.', right: 'in {{spins|count}} spins a run of {{runLen}} blacks happens {{runAtLeastOnce|pct1}} of the time.' },
            { wrong: 'red is due after a run of black.', right: 'every spin is {{pBlack}} red; that belief is the gambler\'s fallacy.' },
            { wrong: 'results even out by catching up.', right: 'they settle by dilution: the run becomes a small part of a big total.' },
            { wrong: 'the board above the table helps you predict.', right: 'it shows the past; the next spin is independent of it.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'A run of k from a given spin:',
            '  (chance of one)ᵏ',
            'Expected count in n spins:',
            '  n × chance',
            'After any run: the next spin',
            '  has its usual chance'
          ] }
        ] },
        { recap: [
          'A particular run of {{runLen}} blacks is about 1 in {{eightOneIn}}.',
          'Over {{spins|count}} spins, such a run is more likely than not.',
          'The wheel has no memory: nothing is ever due.'
        ] }
      ]
    }
  ],

  tool: { name: 'streak', intro: 'Choose a wheel and an outcome, and type the spins and a run length. It works out exactly how likely a run that long is, and how many to expect.' },

  practice: [
    { q: 'What is the chance of black on one spin?', answer: 'pBlack', explain: '{{black}} ÷ {{pockets}} = {{pBlack}}.' },
    { q: 'What is the chance that {{runLen}} particular spins are all black?', answer: 'eightBlacks', explain: '{{pBlack}}, multiplied {{runLen}} times: {{eightBlacks}}.' },
    { q: 'About 1 in how many?', answer: 'eightOneIn', explain: '{{whole}} ÷ {{eightBlacks}}: about 1 in {{eightOneIn}}.' },
    { q: 'After {{runLen}} blacks in a row, what is the chance of red?', answer: 'pBlack', explain: 'Spins are independent: red is {{black}} in {{pockets}}, {{pBlack}}.' },
    { q: 'How many blacks are expected in the next {{spins|count}} spins?', answer: 'nextBlacks', explain: '{{spins|count}} × {{black}} ÷ {{pockets}} = {{nextBlacks}}.' },
    { q: 'Why does the share of black settle towards its chance after a run?', options: ['Red catches up', 'The run is diluted by many later spins', 'The wheel corrects itself'], answer: 'The run is diluted by many later spins', explain: 'Later spins follow the usual chances; the run becomes a small part of a big total.' }
  ]
};
