/* Mortgage maths, Module 1: the monthly payment.
 *
 * Content only. scripts/build-lessons.js turns this into
 * everyday/mortgages/module-1/index.html (a free series: .claude/rules/lesson-standard.md,
 * "Free series"). The loan, rate and term are the example's own, stated as such.
 *
 * Rebuilt 15 Dec 2026 from the hand-written page. Its example was £200,000 at
 * 4.5% over 25 years; its payment, £1,111.05, was wrong (the formula gives
 * £1,111.66), and so were the totals built on it. The module uses 5%, at which
 * every line of working reproduces to the penny. Dropped: "most people don't
 * understand the first payment" and "glacially slow" (unsourced and marketing).
 */
'use strict';

var inputs = {
  loan: 200000, a: 0.05, years: 25, twelve: 12, whole: 1
};

var results = {
  n: { is: 'years * twelve', as: 'count' },
  interest1: { is: 'loan * a / twelve', as: 'gbpAbs', sign: 'positive' },
  F: { is: 'exp(n * ln(whole + a / twelve))', as: 'dec6' },
  G: { is: 'F - whole', as: 'dec6' },
  M: { is: 'pence(interest1 * F / G)', as: 'gbpAbs', sign: 'positive' },
  principal1: { is: 'M - interest1', as: 'gbpAbs', sign: 'positive' },
  share1: { is: 'interest1 / M', as: 'pct1' },
  balance1: { is: 'loan - principal1', as: 'gbpAbs', sign: 'positive' },
  interest2: { is: 'balance1 * a / twelve', as: 'gbpAbs', sign: 'positive' }
};

module.exports = {
  course: 'mortgages',
  module: 1,
  title: 'The monthly payment',
  sub: 'How a repayment mortgage\'s monthly payment is worked out, and how the first payment splits between interest and paying off the loan.',
  description: 'How a repayment mortgage payment is worked out: £200,000 at a supposed 5% over 25 years, the payment formula, and how the first payment splits.',
  next: 'Module 2 follows the payments through the whole term: what is still owed after five, ten and fifteen years, and what the loan costs in all.',

  inputs: inputs,
  results: results,

  problem: [
    'You borrow {{loan|gbp}} on a repayment mortgage over {{years}} years. Suppose the interest rate is {{a|pct0}} a year, fixed for the whole term.',
    'What is the monthly payment, and how much of the first one actually pays off the loan?',
    'By the end of this module you\'ll be able to work it out. (The answers are in sections 2 and 3.)'
  ],
  one: 'The payment is set so that the same amount each month pays the interest due and clears the loan by the last month; early on, most of it is interest.',
  outcomes: [
    'Work out a month\'s interest from a yearly rate.',
    'Work out a repayment mortgage\'s monthly payment from the formula.',
    'Split a payment into interest and capital.',
    'Explain why the split moves towards capital over the term.'
  ],
  why: 'A mortgage is usually the largest debt a household takes on, and the split in each payment decides how fast it falls: the same payment can leave most of the loan still owed after years of paying.',

  sections: [
    {
      title: 'Interest by the month',
      body: [
        'In this module the loan, the rate and the term are an example, not a quote: real rates vary by lender, deal and deposit, and most deals fix the rate for a few years, not the whole term (Module 5).',
        { term: 'With a <dfn>repayment mortgage</dfn>, each monthly payment covers that month\'s interest and pays off some of the loan. The part that pays off the loan is the <dfn>capital</dfn> repaid.' },
        'Lenders charge interest monthly on what is still owed, at a twelfth of the yearly rate.',
        { box: 'example', tag: 'Worked example: the first month\'s interest', body: [
          { mb: [
            'Interest:',
            '  {{loan|gbp}} × {{a|pct0}} ÷ {{twelve}} = <span class="hl">{{interest1}}</span>'
          ] },
          { pln: 'On {{loan|gbp}} at {{a|pct0}} a year, the first month\'s interest is {{interest1}}. Whatever the payment is, that much of it goes on interest.' }
        ] },
        { recap: [
          'A month\'s interest is what is owed × yearly rate ÷ {{twelve}}.',
          'The first month\'s interest here is {{interest1}}.'
        ] }
      ]
    },
    {
      title: 'The payment formula',
      body: [
        { term: 'The <dfn>growth factor</dfn> over the term is what each pound owed would grow to if nothing were paid: one plus the monthly rate, multiplied by itself once for each month.' },
        'The level payment that clears the loan in exactly {{n|count}} months is the first month\'s interest × factor ÷ (factor − one).',
        { box: 'example', tag: 'Worked example: the monthly payment', body: [
          { mb: [
            'Months: {{years}} × {{twelve}} = {{n|count}}',
            'Factor:',
            '  {{whole}} + {{a|pct0}} ÷ {{twelve}}, to the power {{n|count}}',
            'Factor: {{F}}',
            'Less one: {{F}} − {{whole}} = {{G}}',
            'Payment:',
            '  {{interest1|gbp4}} × {{F}} ÷ {{G}}',
            '  = <span class="hl">{{M}}</span>'
          ] },
          { pln: 'Over {{n|count}} months the factor is {{F}}. The first month\'s interest, {{interest1}}, times {{F}} ÷ {{G}} gives a payment of {{M}} a month, rounded to the penny as lenders round it. (With a rounded payment, the last one is adjusted by a few pence; these modules leave that out.)' }
        ] },
        { box: 'think', body: [
          '"The payment has to be more than the interest, or the loan never shrinks. How much more depends on how long I have: the factor does that bit."'
        ] },
        { wonder: {
          title: 'Why not just divide the loan by the number of months?',
          body: [
            'That would repay the loan with no interest at all: {{loan|gbp}} ÷ {{n|count}}. Each month\'s interest has to be paid as well, and it is charged on what is still owed, which falls slowly at first. The formula balances the two.'
          ]
        } },
        { recap: [
          'Payment = first month\'s interest × factor ÷ (factor − one).',
          'Here that is {{M}} a month.'
        ] }
      ]
    },
    {
      title: 'The first payment split',
      body: [
        { box: 'example', tag: 'Worked example: where the first payment goes', body: [
          { mb: [
            'Capital: {{M}} − {{interest1}} = {{principal1}}',
            'Interest share:',
            '  {{interest1}} ÷ {{M}} = <span class="hl">{{share1}}</span>',
            'Owed: {{loan|gbp}} − {{principal1}}',
            '  = {{balance1}}',
            'Next interest:',
            '  {{balance1}} × {{a|pct0}} ÷ {{twelve}} = {{interest2}}'
          ] },
          { pln: 'Of the first {{M}}, {{interest1}} is interest and only {{principal1}} pays off the loan: {{share1}} of the payment is interest. Next month\'s interest is charged on {{balance1}}, so it is a little lower, {{interest2}}, and a little more of the same payment repays the loan.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'The rate is {{a|pct0}} a year. Is {{a|pct0}} of each payment interest?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: in the first month it is {{share1}}.</strong> The {{a|pct0}} is charged on the whole {{loan|gbp}} owed, not on the payment: {{interest1}} of a {{M}} payment.'
          ] } }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What is the first month\'s interest on {{loan|gbp}} at {{a|pct0}} a year?',
              verdict: '{{interest1}}.',
              a: '{{loan|gbp}} × {{a|pct0}} ÷ {{twelve}} = {{interest1}}.',
              think: '"A twelfth of a year\'s interest."'
            },
            {
              q: 'How much of the first {{M}} payment repays the loan?',
              verdict: '{{principal1}}.',
              a: '{{M}} − {{interest1}} = {{principal1}}.',
              think: '"Payment less interest."'
            },
            {
              q: 'Is the second month\'s interest higher or lower than the first?',
              verdict: 'Lower: {{interest2}}.',
              a: '{{balance1}} × {{a|pct0}} ÷ {{twelve}} = {{interest2}}.',
              think: '"Less is owed, so less interest."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'reading the yearly rate as the share of each payment that is interest.', right: 'in month one it is {{share1}} here.' },
            { wrong: 'dividing the loan by the number of months to get the payment.', right: 'interest must be paid too: the payment is {{M}}.' },
            { wrong: 'charging a month\'s interest at the yearly rate.', right: 'a month is a twelfth: {{interest1}} on {{loan|gbp}}.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Interest = owed × rate ÷ twelve',
            'Factor = (one + rate ÷ twelve) to n',
            'Payment = interest × factor',
            '  ÷ (factor − one)',
            'Capital repaid = payment − interest'
          ] }
        ] },
        { recap: [
          'Early payments are mostly interest.',
          'Each month a little more goes on the loan.'
        ] }
      ]
    }
  ],

  practice: [
    { q: 'What is the first month\'s interest?', answer: 'interest1', explain: '{{loan|gbp}} × {{a|pct0}} ÷ {{twelve}} = {{interest1}}.' },
    { q: 'What is the monthly payment on {{loan|gbp}} at {{a|pct0}} over {{years}} years?', answer: 'M', explain: '{{interest1|gbp4}} × {{F}} ÷ {{G}} = {{M}}.' },
    { q: 'How much of the first payment repays the loan?', answer: 'principal1', explain: '{{M}} − {{interest1}} = {{principal1}}.' },
    { q: 'What share of the first payment is interest?', answer: 'share1', explain: '{{interest1}} ÷ {{M}} = {{share1}}.' },
    { q: 'What is still owed after the first payment?', answer: 'balance1', explain: '{{loan|gbp}} − {{principal1}} = {{balance1}}.' },
    { q: 'Over the term, how does the split of each payment change?', options: ['More of it repays the loan each month', 'More of it is interest each month', 'It stays the same'], answer: 'More of it repays the loan each month', explain: 'Interest is charged on what is still owed, which falls every month, so the interest part falls and the capital part rises.' }
  ]
};
