/* Car finance maths, Module 1: what a car loan costs.
 *
 * Content only. scripts/build-lessons.js turns this into
 * everyday/car-finance/module-1/index.html (a free series:
 * .claude/rules/lesson-standard.md, "Free series").
 *
 * Written 21 Dec 2026 (Q73). The example car runs through all five modules and
 * is invented: a price of £18,000, a deposit of £2,000, 48 monthly payments, an
 * APR of 9.9% taken as the rate charged, and an option-to-purchase fee of £10.
 * The APR is an effective yearly rate, so the month's rate is its twelfth root
 * less one (money-engine.js monthlyRate(apr, 'effective')); the HP payment is
 * the engine's payment(), checked in scripts/test-money-engine.js.
 * Source: FCA Handbook, CONC App 1.2 (what the total charge for credit
 * includes, and that the APR equates the payments and the credit over years of
 * twelve equal months), read 21 Dec 2026.
 */
'use strict';

var inputs = {
  price: 18000, deposit: 2000, apr: 0.099, years: 4, twelve: 12, whole: 1, fee: 10
};

var results = {
  loan: { is: 'price - deposit', as: 'gbp' },
  n: { is: 'years * twelve', as: 'count' },
  i: { is: 'exp(ln(whole + apr) / twelve) - whole', as: 'pct3' },
  iNom: { is: 'apr / twelve', as: 'pct3' },
  F: { is: 'exp(years * ln(whole + apr))', as: 'dec6' },
  G: { is: 'F - whole', as: 'dec6' },
  interest1: { is: 'loan * i', as: 'gbpAbs', sign: 'positive' },
  M: { is: 'pence(interest1 * F / G)', as: 'gbpAbs', sign: 'positive' },
  repaid: { is: 'M * n', as: 'gbpAbs', sign: 'positive' },
  interest: { is: 'repaid - loan', as: 'gbpAbs', sign: 'positive' },
  total: { is: 'deposit + repaid + fee', as: 'gbpAbs', sign: 'positive' },
  over: { is: 'total - price', as: 'gbpAbs', sign: 'positive' }
};

module.exports = {
  course: 'car-finance',
  module: 1,
  title: 'What a loan costs',
  sub: 'The amount borrowed, the monthly rate behind an APR, the monthly payment, and what the loan costs in all.',
  description: 'What a car loan costs: the monthly rate behind an APR, the payment on £16,000 over four years at 9.9%, the total amount payable and the interest.',
  next: 'Module 2 looks at hire purchase itself: who owns the car while you pay, and whether it costs more than a personal loan at the same APR.',

  inputs: inputs,
  results: results,

  problem: [
    'A car costs {{price|gbp}}. You put down {{deposit|gbp}} and borrow the rest over {{n|count}} months at an APR of {{apr|pct1}}.',
    'What is the monthly payment, and how much more than {{price|gbp}} do you pay in all?',
    'By the end of this module you\'ll be able to work it out. (The answers are in sections 2 and 3.)'
  ],
  one: 'An APR is a yearly rate with the compounding counted, so the month\'s rate is a little under a twelfth of it; the payment is set so that the same amount each month clears the loan and its interest.',
  outcomes: [
    'Work out the amount borrowed from the price and the deposit.',
    'Turn an APR into the monthly rate behind it.',
    'Work out the monthly payment that clears a car loan.',
    'Work out the total amount payable and the interest.'
  ],
  why: 'The monthly payment is the easiest figure in a quote to compare, but it is not the cost. The total amount payable and the interest are what the car costs you; you can only compare two quotes once you can work them out.',

  sections: [
    {
      title: 'The amount borrowed and the monthly rate',
      body: [
        'In these five modules the car, its price and the finance are one invented example, not a quote: real rates depend on the lender, the car and the borrower. In this module we assume the yearly rate quoted is the rate charged on the loan, with no fee in it.',
        { box: 'example', tag: 'Worked example: the amount borrowed', body: [
          { mb: [
            'Borrowed: {{price|gbp}} − {{deposit|gbp}}',
            '  = <span class="hl">{{loan}}</span>'
          ] },
          { pln: 'The deposit is paid at the start, so the loan is the price less the deposit: {{loan}}.' }
        ] },
        { term: 'An <dfn>APR</dfn> (annual percentage rate) is the yearly rate a UK lender must show for a loan. It counts the interest and any fee you must pay to get the credit, and it is an effective rate: a year of monthly charges, compounded.' },
        'The FCA\'s rules work the APR so that the payments, counted over years of twelve equal months, equal the credit taken, and they count in it any fee the loan requires, such as a broker\'s fee the lender knows of. They leave out charges for missing a payment, and costs you would pay whether you bought with cash or on credit (<a href="https://handbook.fca.org.uk/handbook/concapp1/concapp1s2">FCA Handbook, CONC App 1.2</a>).',
        { box: 'example', tag: 'Worked example: the monthly rate', body: [
          { mb: [
            'Monthly rate:',
            '  ({{whole}} + {{apr|pct1}}) to the power',
            '  one twelfth, less one',
            'Monthly: <span class="hl">{{i}}</span>'
          ] },
          { pln: 'Twelve months at {{i}}, compounded, come to {{apr|pct1}} in a year. That is why the monthly rate is a little less than {{apr|pct1}} ÷ {{twelve}}.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'The APR is {{apr|pct1}}. Is the monthly rate {{apr|pct1}} ÷ {{twelve}}, which is {{iNom}}?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: it is {{i}}.</strong> Dividing by twelve leaves out interest on interest. An APR already counts it, so the month\'s rate is the twelfth root of one plus the APR, less one.'
          ] } }
        ] },
        { recap: [
          'Borrowed = price − deposit: {{loan}} here.',
          'An APR is effective, so the monthly rate is {{i}}, not {{iNom}}.'
        ] }
      ]
    },
    {
      title: 'The monthly payment',
      body: [
        { term: 'The <dfn>growth factor</dfn> over the term is what each pound owed would grow to if nothing were paid. For an APR it is one plus the APR, to the power of the number of years.' },
        'The level payment that clears the loan in {{n|count}} months is the first month\'s interest × factor ÷ (factor − one), the same formula as a repayment mortgage\'s (<a href="/everyday/mortgages/module-1/">Mortgage maths, Module 1</a>).',
        { box: 'example', tag: 'Worked example: the HP payment', body: [
          { mb: [
            'Months: {{years}} × {{twelve}} = {{n|count}}',
            'First month\'s interest:',
            '  {{loan}} × monthly rate',
            '  = {{interest1|gbp4}}',
            'Factor:',
            '  ({{whole}} + {{apr|pct1}}) to the power {{years}}',
            'Factor: {{F}}',
            'Less one: {{F}} − {{whole}} = {{G}}',
            'Payment:',
            '  {{interest1|gbp4}} × {{F}} ÷ {{G}}',
            '  = <span class="hl">{{M}}</span>'
          ] },
          { pln: 'The first month\'s interest on {{loan}} is {{interest1}}. Times {{F}} ÷ {{G}}, that gives {{M}} a month, rounded to the penny as lenders round it. (A lender\'s last payment takes up the pence the rounding leaves; these modules leave that out.)' }
        ] },
        { box: 'think', body: [
          '"The payment must cover each month\'s interest and pay some of the loan, or it never ends. The factor says how much more than the interest, for this many years."'
        ] },
        { wonder: {
          title: 'Why not divide the loan by the number of months?',
          body: [
            'That would repay {{loan}} with no interest at all. Each month\'s interest is charged on what is still owed, which falls slowly at first, and the formula pays it as it goes.'
          ]
        } },
        { recap: [
          'Payment = first month\'s interest × factor ÷ (factor − one).',
          'Here that is {{M}} a month for {{n|count}} months.'
        ] }
      ]
    },
    {
      title: 'What it costs in all',
      body: [
        { term: 'The <dfn>total amount payable</dfn> is everything you pay under the agreement: the deposit, every monthly payment and any fee. The interest is what the monthly payments come to, less the amount borrowed.' },
        'Hire purchase, the kind of agreement in this example (Module 2), ends with a small fee to make the car yours. In the example it is {{fee|gbp}}.',
        { box: 'example', tag: 'Worked example: the total and the interest', body: [
          { mb: [
            'Payments: {{M}} × {{n|count}} = {{repaid}}',
            'Interest: {{repaid}} − {{loan}}',
            '  = <span class="hl">{{interest}}</span>',
            'Total amount payable:',
            '  {{deposit|gbp}} + {{repaid}} + {{fee|gbp}}',
            '  = <span class="hl">{{total}}</span>',
            'Above the price:',
            '  {{total}} − {{price|gbp}} = {{over}}'
          ] },
          { pln: 'The {{n|count}} payments come to {{repaid}}, of which {{interest}} is interest. With the deposit and the fee, the car costs {{total}}: {{over}} more than its price.' }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'How much is borrowed on a {{price|gbp}} car with {{deposit|gbp}} down?',
              verdict: '{{loan}}.',
              a: '{{price|gbp}} − {{deposit|gbp}} = {{loan}}.',
              think: '"The deposit is paid now; the rest is the loan."'
            },
            {
              q: 'What do {{n|count}} payments of {{M}} come to?',
              verdict: '{{repaid}}.',
              a: '{{M}} × {{n|count}} = {{repaid}}.',
              think: '"Payment times the number of months."'
            },
            {
              q: 'How much of that is interest?',
              verdict: '{{interest}}.',
              a: '{{repaid}} − {{loan}} = {{interest}}.',
              think: '"What I paid back, less what I borrowed."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'dividing the APR by twelve for the monthly rate.', right: 'take the twelfth root of one plus the APR, less one: {{i}}.' },
            { wrong: 'judging a deal by its monthly payment.', right: 'work out the total amount payable: {{total}} here.' },
            { wrong: 'leaving the deposit and fees out of what the car costs.', right: 'the total counts the deposit, every payment and every fee.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Borrowed = price − deposit',
            'Monthly rate = (one + APR)',
            '  to one twelfth, less one',
            'Factor = (one + APR) to the years',
            'Payment = first interest × factor',
            '  ÷ (factor − one)',
            'Interest = payments − borrowed',
            'Total = deposit + payments + fees'
          ] }
        ] },
        { recap: [
          'The total amount payable is what the car costs on finance.',
          'Here it is {{total}}, of which {{interest}} is interest.'
        ] }
      ]
    }
  ],

  practice: [
    { q: 'How much is borrowed?', answer: 'loan', explain: '{{price|gbp}} − {{deposit|gbp}} = {{loan}}.' },
    { q: 'What monthly rate is behind an APR of {{apr|pct1}}?', answer: 'i', explain: 'The twelfth root of ({{whole}} + {{apr|pct1}}), less one, is {{i}}.' },
    { q: 'What is the monthly payment on {{loan}} over {{n|count}} months at {{apr|pct1}}?', answer: 'M', explain: '{{interest1|gbp4}} × {{F}} ÷ {{G}} = {{M}}.' },
    { q: 'How much interest do the {{n|count}} payments include?', answer: 'interest', explain: '{{M}} × {{n|count}} = {{repaid}}, and {{repaid}} − {{loan}} = {{interest}}.' },
    { q: 'What is the total amount payable, with the deposit and the {{fee|gbp}} fee?', answer: 'total', explain: '{{deposit|gbp}} + {{repaid}} + {{fee|gbp}} = {{total}}.' },
    { q: 'Which of these does an APR leave out?', options: ['A charge for a missed payment', 'A fee you must pay to get the loan', 'The interest'], answer: 'A charge for a missed payment', explain: 'The FCA\'s rules count the interest and the fees the loan requires, and leave out charges for not keeping to the agreement.' }
  ]
};
