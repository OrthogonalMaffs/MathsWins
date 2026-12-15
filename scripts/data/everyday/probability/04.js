/* Everyday probability, Module 4: shared birthdays.
 *
 * Content only. scripts/build-lessons.js turns this into
 * everyday/probability/module-4/index.html (a free series). Birthdays are
 * assumed equally likely on each of 365 days, with no twins, as stated in the
 * module.
 *
 * Rebuilt 15 Dec 2026 from the hand-written page. Its 23 people, 253 pairs and
 * 50.7% reproduce and are kept. The exact 50.7% is the product of 23 fractions
 * (365/365 × 364/365 × … × 343/365), which the lesson formula language can't
 * write; PC worked it by script and it is typed as an input (exact23), with the
 * module saying so. The module's own worked figures use the pairs
 * approximation, 1 − e^(−pairs ÷ 365), and show how close it comes.
 */
'use strict';

var inputs = {
  n: 23, days: 365, two: 2, whole: 1, exact23: 0.507, n30: 30, n50: 50
};

function approx(k) { return 'whole - exp(0 - ' + k + ' * (' + k + ' - whole) / two / days)'; }

var results = {
  pairs: { is: 'n * (n - whole) / two', as: 'count' },
  perPair: { is: 'whole / days', as: 'pct2' },
  approx23: { is: 'whole - exp(0 - pairs / days)', as: 'pct1' },
  others: { is: 'n - whole', as: 'count' },
  mine: { is: 'whole - exp(others * ln((days - whole) / days))', as: 'pct1' },
  approx30: { is: approx('n30'), as: 'pct1' },
  approx50: { is: approx('n50'), as: 'pct1' }
};

module.exports = {
  course: 'probability',
  module: 4,
  title: 'Shared birthdays',
  sub: 'Why 23 people are enough for an even chance that two share a birthday, worked by counting pairs, and why it is so different from someone sharing yours.',
  description: 'The birthday problem worked: 23 people, 253 pairs and a 50.7% chance of a shared birthday, against 5.9% that someone shares yours.',
  next: 'That is the end of Everyday probability. Base rates, in Module 1, is the idea most worth carrying into everyday decisions.',

  inputs: inputs,
  results: results,

  problem: [
    'There are {{n}} people in a room. Suppose birthdays fall equally on each of {{days}} days, with no twins and no 29 February.',
    'What is the chance that at least two share a birthday?',
    'By the end of this module you\'ll be able to work it out. (The answer is in section 1.)'
  ],
  one: 'A match can come from any pair, and the number of pairs grows much faster than the number of people.',
  outcomes: [
    'Count the pairs in a group.',
    'Estimate the chance of a shared birthday from the pairs.',
    'Tell the chance of any match from the chance of a match with you.'
  ],
  why: 'Coincidences that seem too unlikely to be chance often have many more ways of happening than they first appear to; counting the ways is how to judge them.',

  sections: [
    {
      title: 'Count the pairs',
      body: [
        'In this module birthdays are equally likely on each of {{days}} days, and nobody in the room is a twin.',
        { term: 'A <dfn>pair</dfn> is any two people in the group. Each pair shares a birthday with a chance of one in {{days}}, {{perPair}}.' },
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Pairs: {{n}} × ({{n}} − {{whole}}) ÷ {{two}} = {{pairs}}',
            'No match, roughly:',
            '  e to the power of minus {{pairs}} ÷ {{days}}',
            'A match: <span class="hl">{{approx23}}</span>'
          ] },
          { pln: '{{n}} people make {{pairs}} pairs, each with a {{perPair}} chance of a match, so a match is about as likely as not: roughly {{approx23}}. Multiplying out the exact chances person by person gives {{exact23|pct1}}.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'Half of {{days}} is about 183. Does an even chance need 183 people?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: {{n}}.</strong> 183 is roughly how many it takes for someone to share one particular birthday with fair odds. Any pair will do here, and {{n}} people already make {{pairs}} pairs.'
          ] } }
        ] },
        { recap: [
          'Pairs = people × (people − one) ÷ two.',
          'More pairs, more chances of a match.'
        ] }
      ]
    },
    {
      title: 'Your birthday or anyone\'s',
      body: [
        { box: 'example', tag: 'Worked example: someone shares yours', body: [
          { mb: [
            'Others: {{n}} − {{whole}} = {{others}}',
            'None shares yours:',
            '  (({{days}} − one) ÷ {{days}}) to the power {{others}}',
            'Someone does: <span class="hl">{{mine}}</span>'
          ] },
          { pln: 'With {{others}} others in the room, the chance that one of them shares your birthday is only {{mine}}: there are {{others}} chances, not {{pairs}}.' }
        ] },
        { table: {
          head: ['People', 'A shared birthday (pairs estimate)'],
          numeric: [1],
          rows: [
            ['{{n}}', '{{approx23}}'],
            ['{{n30}}', '{{approx30}}'],
            ['{{n50}}', '{{approx50}}']
          ]
        } },
        { box: 'think', body: [
          '"Am I asking about any two people, or about me? Any two means counting every pair."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'How many pairs do {{n}} people make?',
              verdict: '{{pairs}}.',
              a: '{{n}} × ({{n}} − {{whole}}) ÷ {{two}} = {{pairs}}.',
              think: '"Each person with each other, counted once."'
            },
            {
              q: 'Roughly, what is the chance of a shared birthday among {{n30}} people?',
              verdict: '{{approx30}}.',
              a: 'From the pairs estimate: {{approx30}}.',
              think: '"More people, many more pairs."'
            },
            {
              q: 'Among {{n}} people, what is the chance someone shares your birthday?',
              verdict: '{{mine}}.',
              a: 'One less the chance none of the {{others}} does: {{mine}}.',
              think: '"Only my pairs count."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'counting people instead of pairs.', right: '{{n}} people make {{pairs}} pairs.' },
            { wrong: 'confusing any match with a match with you.', right: '{{exact23|pct1}} against {{mine}} with {{n}} people.' },
            { wrong: 'treating the pairs estimate as exact.', right: 'it gives {{approx23}}; the exact figure is {{exact23|pct1}}.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Pairs = n × (n − one) ÷ two',
            'Match ≈ one − e to the (−pairs ÷ days)',
            'Yours = one − ((days − one) ÷ days)',
            '  to the power (n − one)'
          ] }
        ] },
        { recap: [
          'Coincidences multiply with pairs.',
          'A match with you is much rarer than a match at all.'
        ] }
      ]
    }
  ],

  practice: [
    { q: 'How many pairs do {{n}} people make?', answer: 'pairs', explain: '{{n}} × ({{n}} − {{whole}}) ÷ {{two}} = {{pairs}}.' },
    { q: 'What is the chance a given pair shares a birthday?', answer: 'perPair', explain: 'One in {{days}}: {{perPair}}.' },
    { q: 'Among {{n}} people, what is the chance someone shares your birthday?', answer: 'mine', explain: 'One less (({{days}} − one) ÷ {{days}}) to the power {{others}} gives {{mine}}.' },
    { q: 'Which is more likely among 23 people?', options: ['Some pair shares a birthday', 'Someone shares your birthday', 'They are equally likely'], answer: 'Some pair shares a birthday', explain: 'There are many more pairs than people paired with you.' }
  ]
};
