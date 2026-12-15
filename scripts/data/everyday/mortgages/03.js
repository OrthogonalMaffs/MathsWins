/* Mortgage maths, Module 3: longer terms.
 *
 * Content only. scripts/build-lessons.js turns this into
 * everyday/mortgages/module-3/index.html (a free series). £200,000 at a supposed
 * 5%, over 25, 30, 35 and 40 years.
 *
 * Rebuilt 15 Dec 2026 from the hand-written page. Corrected: at 4.5% its 35-year
 * payment (£949) and interest (£198,577) and its 40-year payment (£906) and
 * interest (£234,784) were wrong (£946.51, £197,536; £899.13, £231,580). Dropped
 * as advice: "Pick the shortest term you can comfortably afford", and the
 * unsourced "increasingly common for first-time buyers"; "each extra year costs
 * roughly £6,300" is replaced by the worked figures, which show each five years
 * costing more than the last.
 */
'use strict';

var inputs = {
  loan: 200000, a: 0.05, twelve: 12, whole: 1, y25: 25, y30: 30, y35: 35, y40: 40
};

function term(y) {
  return {
    F: 'exp(' + y + ' * twelve * ln(whole + a / twelve))'
  };
}

var results = {
  interest1: { is: 'loan * a / twelve', as: 'gbpAbs', sign: 'positive' },
  n25: { is: 'y25 * twelve', as: 'count' },
  F25: { is: term('y25').F, as: 'dec6' },
  M25: { is: 'pence(interest1 * F25 / (F25 - whole))', as: 'gbpAbs', sign: 'positive' },
  int25: { is: 'n25 * M25 - loan', as: 'gbpAbs', sign: 'positive' },
  n30: { is: 'y30 * twelve', as: 'count' },
  F30: { is: term('y30').F, as: 'dec6' },
  G30: { is: 'F30 - whole', as: 'dec6' },
  M30: { is: 'pence(interest1 * F30 / G30)', as: 'gbpAbs', sign: 'positive' },
  paid30: { is: 'n30 * M30', as: 'gbpAbs', sign: 'positive' },
  int30: { is: 'paid30 - loan', as: 'gbpAbs', sign: 'positive' },
  F35: { is: term('y35').F, as: 'dec6' },
  M35: { is: 'pence(interest1 * F35 / (F35 - whole))', as: 'gbpAbs', sign: 'positive' },
  int35: { is: 'y35 * twelve * M35 - loan', as: 'gbpAbs', sign: 'positive' },
  F40: { is: term('y40').F, as: 'dec6' },
  M40: { is: 'pence(interest1 * F40 / (F40 - whole))', as: 'gbpAbs', sign: 'positive' },
  int40: { is: 'y40 * twelve * M40 - loan', as: 'gbpAbs', sign: 'positive' },
  save30: { is: 'M25 - M30', as: 'gbpAbs', sign: 'positive' },
  extra30: { is: 'int30 - int25', as: 'gbpAbs', sign: 'positive' },
  save40: { is: 'M25 - M40', as: 'gbpAbs', sign: 'positive' },
  extra40: { is: 'int40 - int25', as: 'gbpAbs', sign: 'positive' },
  step35: { is: 'int35 - int30', as: 'gbpAbs', sign: 'positive' },
  step40: { is: 'int40 - int35', as: 'gbpAbs', sign: 'positive' }
};

module.exports = {
  course: 'mortgages',
  module: 3,
  title: 'Longer terms',
  sub: 'What stretching a mortgage over 30, 35 or 40 years does to the monthly payment, and to the interest paid in all.',
  description: '£200,000 at a supposed 5% over 25, 30, 35 and 40 years: what a longer term takes off the monthly payment and adds to the total interest.',
  next: 'Module 4 goes the other way: paying more than the payment each month, and what that saves.',

  inputs: inputs,
  results: results,

  problem: [
    'The {{loan|gbp}} mortgage from Module 1 costs {{M25}} a month over {{y25}} years. A lender offers {{y30}} years instead.',
    'How much lower is the payment, and how much more interest is paid in all?',
    'By the end of this module you\'ll be able to work it out. (The answer is in section 1.)'
  ],
  one: 'A longer term lowers the payment a little and raises the total interest a lot, because the loan is paid off more slowly and so interest is charged on more of it for longer.',
  outcomes: [
    'Work out the payment and the total interest for any term.',
    'Compare what a longer term saves each month with what it adds in all.',
    'Explain why each extra five years adds more interest than the last.'
  ],
  why: 'The term is often the easiest thing to change to make a payment affordable, and its cost is not shown on the monthly figure.',

  sections: [
    {
      title: 'Thirty years instead of twenty-five',
      body: [
        'In this module the loan is {{loan|gbp}} at a supposed {{a|pct0}} a year, fixed, as in Modules 1 and 2; only the term changes.',
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Factor:',
            '  {{whole}} + {{a|pct0}} ÷ {{twelve}}, to the power {{n30|count}}',
            'Factor: {{F30}}',
            'Payment:',
            '  {{interest1|gbp4}} × {{F30}} ÷ {{G30}}',
            '  = <span class="hl">{{M30}}</span>',
            'Lower by: {{M25}} − {{M30}}',
            '  = {{save30}}',
            'Paid: {{n30|count}} × {{M30}} = {{paid30}}',
            'Interest: {{paid30}} − {{loan|gbp}}',
            '  = {{int30}}',
            'More by: {{int30}} − {{int25}}',
            '  = <span class="hl">{{extra30}}</span>'
          ] },
          { pln: 'Over {{y30}} years the payment is {{M30}}, {{save30}} lower each month. The interest comes to {{int30}}, {{extra30}} more than over {{y25}} years.' }
        ] },
        { box: 'think', body: [
          '"A lower payment means less of the loan is paid off each month. What I still owe stays higher for longer, and I pay interest on it all that time."'
        ] },
        { recap: [
          'The longer the term, the lower the payment.',
          'And the more interest in all: {{extra30}} more for five more years here.'
        ] }
      ]
    },
    {
      title: 'Thirty-five and forty years',
      body: [
        { table: {
          head: ['Term', 'Payment', 'Interest in all'],
          numeric: [1, 2],
          rows: [
            ['{{y25}} years', '{{M25}}', '{{int25}}'],
            ['{{y30}} years', '{{M30}}', '{{int30}}'],
            ['{{y35}} years', '{{M35}}', '{{int35}}'],
            ['{{y40}} years', '{{M40}}', '{{int40}}']
          ]
        } },
        'Over {{y40}} years the payment is {{save40}} lower than over {{y25}}, and the interest {{extra40}} higher: more than the amount borrowed.',
        { box: 'trap', tag: 'Trap question', body: [
          'Going from {{y35}} to {{y40}} years cuts the payment by less than going from {{y25}} to {{y30}}. Does it also add less interest?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: it adds more.</strong> {{int40}} − {{int35}} = {{step40}}, against {{extra30}} for the first five extra years. Each five years is added to a loan that is being paid off more slowly still.'
          ] } }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'How much lower is the {{y30}}-year payment than the {{y25}}-year one?',
              verdict: '{{save30}}.',
              a: '{{M25}} − {{M30}} = {{save30}}.',
              think: '"Same loan, same rate, more months."'
            },
            {
              q: 'How much more interest does {{y30}} years cost than {{y25}}?',
              verdict: '{{extra30}}.',
              a: '{{int30}} − {{int25}} = {{extra30}}.',
              think: '"Total interest against total interest."'
            },
            {
              q: 'How much more interest does going from {{y30}} to {{y35}} years add?',
              verdict: '{{step35}}.',
              a: '{{int35}} − {{int30}} = {{step35}}.',
              think: '"More than the step before."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'judging a term by its monthly payment alone.', right: '{{save30}} a month lower costs {{extra30}} more in all here.' },
            { wrong: 'thinking each extra year costs the same.', right: 'each five years adds more: {{extra30}}, then {{step35}}, then {{step40}}.' },
            { wrong: 'thinking interest can\'t exceed the loan.', right: 'over {{y40}} years it is {{int40}} on {{loan|gbp}}.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Payment = interest × factor',
            '  ÷ (factor − one)',
            'Total interest = months × payment',
            '  − loan',
            'Cost of a longer term =',
            '  its interest − the shorter\'s'
          ] }
        ] },
        { recap: [
          'Longer terms trade a lower payment for more interest.',
          'The trade gets worse with each extra five years.'
        ] }
      ]
    }
  ],

  practice: [
    { q: 'What is the monthly payment over {{y30}} years?', answer: 'M30', explain: '{{interest1|gbp4}} × {{F30}} ÷ {{G30}} = {{M30}}.' },
    { q: 'What is the total interest over {{y30}} years?', answer: 'int30', explain: '{{paid30}} − {{loan|gbp}} = {{int30}}.' },
    { q: 'How much lower is the {{y40}}-year payment than the {{y25}}-year one?', answer: 'save40', explain: '{{M25}} − {{M40}} = {{save40}}.' },
    { q: 'How much more interest does {{y40}} years cost than {{y25}}?', answer: 'extra40', explain: '{{int40}} − {{int25}} = {{extra40}}.' },
    { q: 'What happens to the extra interest for each further five years?', options: ['It grows', 'It shrinks', 'It stays the same'], answer: 'It grows', explain: '{{extra30}}, then {{step35}}, then {{step40}}: each five years is added to a loan being paid off more slowly.' }
  ]
};
