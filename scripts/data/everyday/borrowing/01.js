/* Borrowing maths, Module 1: what a representative APR promises.
 *
 * Content only. scripts/build-lessons.js turns this into
 * everyday/borrowing/module-1/index.html (a free series:
 * .claude/rules/lesson-standard.md, "Free series").
 *
 * Written 22 Dec 2026 (Q78). The loan and both rates are invented: £7,500 over
 * three years, advertised at a representative APR of 6.9%, and offered to one
 * borrower at 13.9%. An APR is an effective yearly rate, so the month's rate is
 * its twelfth root less one (money-engine.js monthlyRate(apr, 'effective')),
 * and the payment is the engine's payment(), checked in
 * scripts/test-money-engine.js.
 * Sources, read 22 Dec 2026: FCA Handbook, Glossary, "representative APR"
 * (the 51% test); CONC 3.5 (the representative example and what it must
 * show); CONC App 1.2 (what the APR counts).
 */
'use strict';

var inputs = {
  loan: 7500, apr: 0.069, offered: 0.139, years: 3, twelve: 12, whole: 1, share: 0.51
};

var results = {
  n: { is: 'years * twelve', as: 'count' },
  i: { is: 'exp(ln(whole + apr) / twelve) - whole', as: 'pct3' },
  F: { is: 'exp(years * ln(whole + apr))', as: 'dec6' },
  G: { is: 'F - whole', as: 'dec6' },
  interest1: { is: 'loan * i', as: 'gbpAbs', sign: 'positive' },
  M: { is: 'pence(interest1 * F / G)', as: 'gbpAbs', sign: 'positive' },
  total: { is: 'M * n', as: 'gbpAbs', sign: 'positive' },
  interest: { is: 'total - loan', as: 'gbpAbs', sign: 'positive' },
  i2: { is: 'exp(ln(whole + offered) / twelve) - whole', as: 'pct3' },
  F2: { is: 'exp(years * ln(whole + offered))', as: 'dec6' },
  G2: { is: 'F2 - whole', as: 'dec6' },
  interest1b: { is: 'loan * i2', as: 'gbpAbs', sign: 'positive' },
  M2: { is: 'pence(interest1b * F2 / G2)', as: 'gbpAbs', sign: 'positive' },
  total2: { is: 'M2 * n', as: 'gbpAbs', sign: 'positive' },
  interest2: { is: 'total2 - loan', as: 'gbpAbs', sign: 'positive' },
  moreMonth: { is: 'M2 - M', as: 'gbpAbs', sign: 'positive' },
  moreAll: { is: 'total2 - total', as: 'gbpAbs', sign: 'positive' },
  rest: { is: 'whole - share', as: 'pct0' }
};

module.exports = {
  course: 'borrowing',
  module: 1,
  title: 'Representative APR',
  sub: 'What an APR counts, what the word "representative" promises, and what a loan costs at the advertised rate and at a higher one.',
  description: 'What a representative APR promises: the 51% test, and the payment and total payable on an invented £7,500 loan at the advertised rate and a higher one.',
  next: 'Module 2 compares the same loan over a shorter and a longer term, and works out what it costs to pay a loan off early.',

  inputs: inputs,
  results: results,

  problem: [
    'A loan of {{loan|gbp}} over {{n|count}} months is advertised at {{apr|pct1}} APR representative. You apply, and the lender offers you {{offered|pct1}}.',
    'Was the advert wrong, and how much more does the loan cost you at the rate you were offered?',
    'By the end of this module you\'ll be able to answer both. (The answers are in sections 1 and 3.)'
  ],
  one: 'A representative APR is a rate the lender expects at least {{share|pct0}} of the people who take the deal to get, so you may be offered more; the same loan at a higher APR costs more each month and more in all.',
  outcomes: [
    'Say what an APR counts and what it leaves out.',
    'Say what a representative APR promises, and what it does not.',
    'Work out the monthly payment and the total payable on a loan from its APR.',
    'Work out what a higher offered rate adds to the cost.'
  ],
  why: 'The rate in an advert is the one you see first, and the one you compare. Whether you get it depends on you as well as the lender, so you need to know what the advert promises and to price the loan again at the rate you are actually offered.',

  sections: [
    {
      title: 'What the advertised rate promises',
      body: [
        { term: 'An <dfn>APR</dfn> (annual percentage rate) is the total cost of credit written as a yearly rate. It counts the interest and any fee you must pay to get the credit, and it is an effective rate: a year of charges, compounded.' },
        'In this module the loan and both rates are one invented example, not a quote from any lender. We assume the loan has no fee, so its APR is its yearly rate of interest, and that it is paid back in equal monthly payments.',
        'The FCA\'s rules count in the APR every fee the credit requires, and leave out charges for missing a payment (<a href="https://handbook.fca.org.uk/handbook/concapp1/concapp1s2">FCA Handbook, CONC App 1.2</a>).',
        { term: 'A <dfn>representative APR</dfn> is the rate an advert must show when it gives a rate or other figures for the cost of credit. The lender must reasonably expect at least {{share|pct0}} of the agreements made because of the advert to be at that APR or below it.' },
        'That is the "{{share|pct0}} test" in the FCA\'s rules (<a href="https://handbook.fca.org.uk/glossary/G3354">FCA Handbook, Glossary: representative APR</a>). The advert must also give a representative example: the rate of interest, any charges, the amount of credit, the APR, how long the agreement lasts, the total to be paid and each payment (<a href="https://handbook.fca.org.uk/handbook/CONC/3/5.html">FCA Handbook, CONC 3.5</a>).',
        { box: 'trap', tag: 'Trap question', body: [
          'A loan is advertised at {{apr|pct1}} APR representative, and you are offered {{offered|pct1}}. Was the advert misleading?',
          { details: { summary: 'Show the answer', body: [
            '<strong>Not on that alone.</strong> The rule is about the agreements the advert brings in, not about you: up to {{rest}} of them may be at a higher rate. The rate you are offered depends on what the lender makes of you, so price the loan again at that rate.'
          ] } }
        ] },
        { wonder: {
          title: 'Why would a lender offer me a different rate?',
          body: [
            'A lender sets the rate from what it knows of the borrower, such as credit history, income and the amount asked for. The advert describes the deal across the people it expects to take it, so one borrower can be offered more.'
          ]
        } },
        { recap: [
          'An APR counts the interest and the fees the credit requires, as an effective yearly rate.',
          'Representative: at least {{share|pct0}} of the agreements at that APR or below; the rest may be higher.'
        ] }
      ]
    },
    {
      title: 'The loan at the advertised rate',
      body: [
        'The monthly payment comes from the same formula as a car loan\'s (<a href="/everyday/car-finance/module-1/">Car finance maths, Module 1</a>). First the month\'s rate behind the APR, then the growth over the whole loan.',
        { term: 'The <dfn>growth factor</dfn> over a loan is what each pound owed would grow to if nothing were paid: one plus the APR, to the power of the number of years.' },
        { box: 'example', tag: 'Worked example: the payment at {{apr|pct1}}', body: [
          { mb: [
            'Months: {{years}} × {{twelve}} = {{n|count}}',
            'Monthly rate:',
            '  ({{whole}} + {{apr|pct1}}) to the power',
            '  one twelfth, less one',
            'Monthly: {{i}}',
            'First month\'s interest:',
            '  {{loan|gbp}} × monthly rate',
            '  = {{interest1|gbp4}}',
            'Factor:',
            '  ({{whole}} + {{apr|pct1}}) to the power {{years}}',
            'Factor: {{F}}',
            'Less one: {{F}} − {{whole}} = {{G}}',
            'Payment:',
            '  {{interest1|gbp4}} × {{F}} ÷ {{G}}',
            '  = <span class="hl">{{M}}</span>'
          ] },
          { pln: 'At {{apr|pct1}} the payment is {{M}} a month, rounded to the penny as lenders round it.' }
        ] },
        { box: 'think', body: [
          '"The APR is yearly and compounded, so the month\'s rate is a little under a twelfth of it. The payment covers each month\'s interest and pays off some of the loan, so that the last payment clears it."'
        ] },
        { recap: [
          'Payment = first month\'s interest × factor ÷ (factor − one).',
          'At {{apr|pct1}}, {{M}} a month for {{n|count}} months.'
        ] }
      ]
    },
    {
      title: 'The same loan at the rate offered',
      body: [
        { term: 'The <dfn>total amount payable</dfn> is everything you pay under the agreement: with no fee, the monthly payments added up. The interest is the total less the amount borrowed.' },
        { box: 'example', tag: 'Worked example: the totals at both rates', body: [
          { mb: [
            'At {{apr|pct1}}:',
            '  {{M}} × {{n|count}} = {{total}}',
            '  Interest: {{total}} − {{loan|gbp}}',
            '  = {{interest}}',
            'At {{offered|pct1}}, monthly: {{i2}}',
            '  Factor: {{F2}}',
            '  Payment: {{M2}}',
            '  {{M2}} × {{n|count}} = {{total2}}',
            '  Interest: {{total2}} − {{loan|gbp}}',
            '  = {{interest2}}',
            'More each month:',
            '  {{M2}} − {{M}} = {{moreMonth}}',
            'More in all:',
            '  {{total2}} − {{total}}',
            '  = <span class="hl">{{moreAll}}</span>'
          ] },
          { pln: 'The payment at {{offered|pct1}} is worked the same way as at {{apr|pct1}}. It is {{moreMonth}} more each month, and over {{n|count}} months the loan costs {{moreAll}} more than the advert\'s example.' }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What do {{n|count}} payments of {{M}} come to?',
              verdict: '{{total}}.',
              a: '{{M}} × {{n|count}} = {{total}}.',
              think: '"With no fee, the total payable is the payments added up."'
            },
            {
              q: 'How much of that is interest on {{loan|gbp}}?',
              verdict: '{{interest}}.',
              a: '{{total}} − {{loan|gbp}} = {{interest}}.',
              think: '"What I pay back, less what I borrowed."'
            },
            {
              q: 'At {{offered|pct1}} the payment is {{M2}}. How much more is that a month?',
              verdict: '{{moreMonth}}.',
              a: '{{M2}} − {{M}} = {{moreMonth}}.',
              think: '"Same loan, same months: the only change is the rate."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'taking the representative APR as the rate you will get.', right: 'it is the rate at least {{share|pct0}} of the agreements get; price the loan again at the rate you are offered.' },
            { wrong: 'dividing the APR by twelve for the monthly rate.', right: 'take the twelfth root of one plus the APR, less one: {{i}} at {{apr|pct1}}.' },
            { wrong: 'comparing loans by the monthly payment alone.', right: 'compare the total amount payable as well: {{total}} against {{total2}} here.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Monthly rate = (one + APR)',
            '  to one twelfth, less one',
            'Factor = (one + APR) to the years',
            'Payment = first interest × factor',
            '  ÷ (factor − one)',
            'Total = payment × months + fees',
            'Interest = total − borrowed'
          ] }
        ] },
        { recap: [
          'Price a loan at the rate you are offered, not the advert\'s.',
          'Here {{offered|pct1}} instead of {{apr|pct1}} adds {{moreAll}} to the cost.'
        ] }
      ]
    }
  ],

  practice: [
    { q: 'What monthly rate is behind an APR of {{apr|pct1}}?', answer: 'i', explain: 'The twelfth root of ({{whole}} + {{apr|pct1}}), less one, is {{i}}.' },
    { q: 'What is the monthly payment on {{loan|gbp}} over {{n|count}} months at {{apr|pct1}}?', answer: 'M', explain: '{{interest1|gbp4}} × {{F}} ÷ {{G}} = {{M}}.' },
    { q: 'What is the total amount payable at {{apr|pct1}}, with no fee?', answer: 'total', explain: '{{M}} × {{n|count}} = {{total}}.' },
    { q: 'At {{offered|pct1}} the payment is {{M2}}. How much more does the loan cost in all than at {{apr|pct1}}?', answer: 'moreAll', explain: '{{M2}} × {{n|count}} = {{total2}}, and {{total2}} − {{total}} = {{moreAll}}.' },
    { q: 'A loan is advertised at a representative APR. What must the lender reasonably expect?', options: ['Most of the agreements from the advert at that APR or below', 'Every borrower offered that APR', 'Half of all applicants accepted'], answer: 'Most of the agreements from the advert at that APR or below', explain: 'At least {{share|pct0}} of them: the test in the FCA\'s definition of a representative APR. Up to {{rest}} of the agreements may be at a higher rate.' },
    { q: 'Which of these does an APR leave out?', options: ['A charge for a missed payment', 'A fee you must pay to get the loan', 'The interest'], answer: 'A charge for a missed payment', explain: 'The FCA\'s rules count the interest and the fees the credit requires, and leave out charges for not keeping to the agreement.' }
  ]
};
