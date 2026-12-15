/* Compound interest & debt, Module 1: how compounding works.
 *
 * Content only. scripts/build-lessons.js turns this into
 * everyday/compound-interest/module-1/index.html (a free series). The amount,
 * rate and years are the example's own, stated as a supposition.
 *
 * Rebuilt 15 Dec 2026 from the hand-written page. Its £1,000 at 5% figures
 * (£1,500 simple, £1,628.89 compound over 10 years; £1,629 to £11,467 over 10 to
 * 50 years) reproduce and are kept, now worked from one formula. Dropped: "free
 * money", "the most powerful force in finance", "a patience machine".
 */
'use strict';

var inputs = {
  p: 1000, g: 0.05, t: 10, whole: 1, d2: 20, d3: 30, d4: 40, d5: 50
};

function grown(y) { return 'p * exp(' + y + ' * ln(whole + g))'; }

var results = {
  simpleInt: { is: 'p * g * t', as: 'gbpAbs', sign: 'positive' },
  simple: { is: 'p + simpleInt', as: 'gbpAbs', sign: 'positive' },
  F: { is: 'exp(t * ln(whole + g))', as: 'dec6' },
  comp: { is: 'p * F', as: 'gbpAbs', sign: 'positive' },
  extra: { is: 'comp - simple', as: 'gbpAbs', sign: 'positive' },
  yearOne: { is: 'p * g', as: 'gbpAbs', sign: 'positive' },
  yearTwo: { is: '(p + yearOne) * g', as: 'gbpAbs', sign: 'positive' },
  v10: { is: grown('t'), as: 'gbpRound' },
  v20: { is: grown('d2'), as: 'gbpRound' },
  v30: { is: grown('d3'), as: 'gbpRound' },
  v40: { is: grown('d4'), as: 'gbpRound' },
  v50: { is: grown('d5'), as: 'gbpRound' },
  first30: { is: grown('d3') + ' - p', as: 'gbpRound', sign: 'positive' },
  last10: { is: grown('d5') + ' - ' + grown('d4'), as: 'gbpRound', sign: 'positive' }
};

module.exports = {
  course: 'compound-interest',
  module: 1,
  title: 'Compounding',
  sub: 'Simple and compound interest side by side, and why the same rate adds more each year the longer money is left.',
  description: 'Simple against compound interest on £1,000 at a supposed 5% a year, and what 10 to 50 years of compounding do, worked from one formula.',
  next: 'Module 2 turns compounding round: interest charged on a credit card balance, and what paying only the minimum does.',

  inputs: inputs,
  results: results,

  problem: [
    'You leave {{p|gbp}} in an account paying {{g|pct0}} a year for {{t}} years, and never take the interest out. A friend says you\'ll have {{simple}}: {{p|gbp}} plus ten lots of {{yearOne}}.',
    'How much will you really have?',
    'By the end of this module you\'ll be able to work it out. (The answer is in section 1.)'
  ],
  one: 'Compound interest is paid on the interest already added as well as on the original amount, so each year\'s interest is bigger than the last.',
  outcomes: [
    'Work out simple interest and compound interest on the same amount.',
    'Work out what an amount grows to with a growth factor.',
    'Explain why compound growth speeds up over time.'
  ],
  why: 'Savings, pensions, loans and card balances all compound. Thinking of them as growing in a straight line underestimates both what savings become and what debts cost.',

  sections: [
    {
      title: 'Simple and compound',
      body: [
        'In this module the rate is a supposition, steady every year, and the interest is added once a year and left in.',
        { term: '<dfn>Simple interest</dfn> is paid on the original amount only. <dfn>Compound interest</dfn> is paid on the original amount and on the interest already added to it.' },
        { box: 'example', tag: 'Worked example: the first two years', body: [
          { mb: [
            'Year 1: {{p|gbp}} × {{g|pct0}} = {{yearOne}}',
            'Year 2: ({{p|gbp}} + {{yearOne}}) × {{g|pct0}}',
            '  = {{yearTwo}}'
          ] },
          { pln: 'In the first year the interest is {{yearOne}}. In the second it is paid on {{p|gbp}} plus that {{yearOne}}, so it is {{yearTwo}}.' }
        ] },
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Simple: {{p|gbp}} × {{g|pct0}} × {{t}} = {{simpleInt}}',
            'With it: {{p|gbp}} + {{simpleInt}} = {{simple}}',
            'Factor:',
            '  {{whole}} + {{g|pct0}}, to the power {{t}}',
            'Factor: {{F}}',
            'Compound: {{p|gbp}} × {{F}}',
            '  = <span class="hl">{{comp}}</span>',
            'More: {{comp}} − {{simple}} = {{extra}}'
          ] },
          { pln: 'Simple interest would give {{simple}}. Compounded, {{p|gbp}} becomes {{comp}}: {{extra}} more, which is interest earned on interest.' }
        ] },
        { recap: [
          'Compound = amount × (one + rate) to the power of the years.',
          'The difference from simple interest is interest on interest.'
        ] }
      ]
    },
    {
      title: 'Time does most of the work',
      body: [
        { table: {
          head: ['After', 'Worth'],
          numeric: [1],
          rows: [
            ['{{t}} years', '{{v10}}'],
            ['{{d2}} years', '{{v20}}'],
            ['{{d3}} years', '{{v30}}'],
            ['{{d4}} years', '{{v40}}'],
            ['{{d5}} years', '{{v50}}']
          ]
        } },
        'The growth in each ten years is bigger than in the ten before, because each year\'s interest is paid on a bigger amount.',
        { box: 'think', body: [
          '"The rate never changes, but what it is a percentage of keeps growing. So the pounds of interest grow too, and faster the longer I leave it."'
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'Over {{d5}} years, do the first {{d3}} years add more than the last ten?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: the last ten add more.</strong> The first {{d3}} years add {{first30}}; the last ten, from {{v40}} to {{v50}}, add {{last10}}.'
          ] } }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What is the simple interest on {{p|gbp}} at {{g|pct0}} over {{t}} years?',
              verdict: '{{simpleInt}}.',
              a: '{{p|gbp}} × {{g|pct0}} × {{t}} = {{simpleInt}}.',
              think: '"The same interest every year."'
            },
            {
              q: 'What does {{p|gbp}} grow to at {{g|pct0}} compounded over {{t}} years?',
              verdict: '{{comp}}.',
              a: '{{p|gbp}} × {{F}} = {{comp}}.',
              think: '"Factor first."'
            },
            {
              q: 'How much more is that than simple interest gives?',
              verdict: '{{extra}}.',
              a: '{{comp}} − {{simple}} = {{extra}}.',
              think: '"The interest on the interest."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'multiplying a year\'s interest by the number of years.', right: 'that is simple interest; compounded, {{p|gbp}} makes {{comp}}, not {{simple}}.' },
            { wrong: 'expecting the same growth every decade.', right: 'here the fifth decade adds {{last10}}.' },
            { wrong: 'thinking compounding only helps savers.', right: 'a debt left alone compounds the same way (Module 2).' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Simple = amount × rate × years',
            'Factor = (one + rate) to the years',
            'Compound = amount × factor'
          ] }
        ] },
        { recap: [
          'Compound growth speeds up the longer it runs.',
          'The same rate adds more pounds every year.'
        ] }
      ]
    }
  ],

  practice: [
    { q: 'What is the first year\'s interest on {{p|gbp}} at {{g|pct0}}?', answer: 'yearOne', explain: '{{p|gbp}} × {{g|pct0}} = {{yearOne}}.' },
    { q: 'And the second year\'s, compounded?', answer: 'yearTwo', explain: '({{p|gbp}} + {{yearOne}}) × {{g|pct0}} = {{yearTwo}}.' },
    { q: 'What does {{p|gbp}} grow to over {{t}} years at {{g|pct0}}, compounded?', answer: 'comp', explain: '{{p|gbp}} × {{F}} = {{comp}}.' },
    { q: 'How much more than simple interest is that?', answer: 'extra', explain: '{{comp}} − {{simple}} = {{extra}}.' },
    { q: 'Over fifty years at a steady rate, which ten years add most?', options: ['The last ten', 'The first ten', 'They all add the same'], answer: 'The last ten', explain: 'Each year\'s interest is a share of a bigger amount than the year before.' }
  ]
};
