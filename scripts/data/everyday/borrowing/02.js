/* Borrowing maths, Module 2: personal loans, and paying one off early.
 *
 * Content only. scripts/build-lessons.js turns this into
 * everyday/borrowing/module-2/index.html (a free series:
 * .claude/rules/lesson-standard.md, "Free series").
 *
 * Written 22 Dec 2026 (Q78). The loan is invented: £20,000 at an APR of 6.9%
 * (effective, taken as the fixed rate charged, no fee), over three years or
 * five. The payments are the engine's payment() and what is still owed after
 * 24 payments is the engine's balanceAfter(), both checked in
 * scripts/test-money-engine.js.
 * Sources, read 22 Dec 2026 on legislation.gov.uk (up to date to
 * 19 Dec 2026): Consumer Credit Act 1974 s94 (the right to repay early),
 * s95 (a rebate of charges on early settlement), s95A (the most a lender may
 * claim: only where the rate is fixed and more than £8,000 is repaid early in
 * twelve months; at most 1% of the amount repaid early if more than a year of
 * the agreement is left, 0.5% if a year or less, and never more than the
 * interest that would have been paid).
 */
'use strict';

var inputs = {
  loan: 20000, apr: 0.069, short: 3, long: 5, twelve: 12, whole: 1,
  two: 2, limit: 8000, cap1: 0.01, cap2: 0.005, other: 9000
};

var results = {
  i: { is: 'exp(ln(whole + apr) / twelve) - whole', as: 'pct3' },
  nS: { is: 'short * twelve', as: 'count' },
  nL: { is: 'long * twelve', as: 'count' },
  interest1: { is: 'loan * i', as: 'gbpAbs', sign: 'positive' },
  FS: { is: 'exp(short * ln(whole + apr))', as: 'dec6' },
  GS: { is: 'FS - whole', as: 'dec6' },
  MS: { is: 'pence(interest1 * FS / GS)', as: 'gbpAbs', sign: 'positive' },
  FL: { is: 'exp(long * ln(whole + apr))', as: 'dec6' },
  GL: { is: 'FL - whole', as: 'dec6' },
  ML: { is: 'pence(interest1 * FL / GL)', as: 'gbpAbs', sign: 'positive' },
  totalS: { is: 'MS * nS', as: 'gbpAbs', sign: 'positive' },
  totalL: { is: 'ML * nL', as: 'gbpAbs', sign: 'positive' },
  intS: { is: 'totalS - loan', as: 'gbpAbs', sign: 'positive' },
  intL: { is: 'totalL - loan', as: 'gbpAbs', sign: 'positive' },
  lessMonth: { is: 'MS - ML', as: 'gbpAbs', sign: 'positive' },
  moreInt: { is: 'intL - intS', as: 'gbpAbs', sign: 'positive' },
  k: { is: 'two * twelve', as: 'count' },
  left: { is: 'nL - k', as: 'count' },
  Gk: { is: 'exp(two * ln(whole + apr))', as: 'dec6' },
  S: { is: '(Gk - whole) / i', as: 'dec6' },
  loanG: { is: 'pence(loan * Gk)', as: 'gbpAbs', sign: 'positive' },
  payG: { is: 'pence(ML * S)', as: 'gbpAbs', sign: 'positive' },
  owed: { is: 'loanG - payG', as: 'gbpAbs', sign: 'positive' },
  still: { is: 'ML * left', as: 'gbpAbs', sign: 'positive' },
  intLeft: { is: 'still - owed', as: 'gbpAbs', sign: 'positive' },
  charge: { is: 'pence(owed * cap1)', as: 'gbpAbs', sign: 'positive' },
  saved: { is: 'intLeft - charge', as: 'gbpAbs', sign: 'positive' },
  charge2: { is: 'other * cap2', as: 'gbpAbs', sign: 'positive' }
};

module.exports = {
  course: 'borrowing',
  module: 2,
  title: 'Personal loans',
  sub: 'The same loan over a shorter and a longer time, what is still owed part of the way through, and the most a lender may charge when you pay it off early.',
  description: 'Personal loan maths: £20,000 over three years or five, what is still owed after two, and the most a lender may charge to settle early.',
  next: 'Module 3 moves to credit cards: what a balance transfer\'s fee buys, and what is left when a 0% offer ends.',

  inputs: inputs,
  results: results,

  problem: [
    'You borrow {{loan|gbp}} at {{apr|pct1}} APR. Over {{short}} years the payment is higher; over {{long}} years it is lower. Which costs more in all, and by how much?',
    'And if you take the longer loan and pay it off after {{two}} years, how much do you owe, and what may the lender charge you for ending early?',
    'By the end of this module you\'ll be able to work out both. (The answers are in sections 1 and 3.)'
  ],
  one: 'A longer loan has a lower payment but more interest, because the balance is paid down more slowly; paying off early saves the interest still to come, less a charge the law caps.',
  outcomes: [
    'Work out the payment and the total interest on a loan over two different lengths of time.',
    'Work out what is still owed on a loan after some payments.',
    'Say when a lender may charge for paying off early, and work out the most it may charge.',
    'Work out what paying off early saves.'
  ],
  why: 'A lower payment is easy to see and easy to want. The cost of it is in the interest, which only shows when you add up every payment, and the choice to pay off early later depends on what is still owed and what the lender may charge.',

  sections: [
    {
      title: 'Shorter or longer',
      body: [
        'In this module the loan is one invented example, not a quote. We assume the rate is fixed for the whole loan, there is no fee, and the loan is paid back in equal monthly payments.',
        'The payment is worked as in <a href="/everyday/borrowing/module-1/">Module 1</a>: the first month\'s interest, times the growth factor, divided by the factor less one. Only the factor changes with the length of the loan.',
        { box: 'example', tag: 'Worked example: {{short}} years or {{long}}', body: [
          { mb: [
            'Monthly rate: {{i}}',
            'First month\'s interest:',
            '  {{loan|gbp}} × monthly rate',
            '  = {{interest1|gbp4}}',
            '{{short}} years, factor: {{FS}}',
            '  {{interest1|gbp4}} × {{FS}} ÷ {{GS}}',
            '  = {{MS}}',
            '{{long}} years, factor: {{FL}}',
            '  {{interest1|gbp4}} × {{FL}} ÷ {{GL}}',
            '  = {{ML}}',
            'Payment less by:',
            '  {{MS}} − {{ML}} = {{lessMonth}}'
          ] },
          { pln: 'Over {{long}} years the payment is {{ML}}, {{lessMonth}} a month less than over {{short}} years.' }
        ] },
        { box: 'example', tag: 'Worked example: what each costs', body: [
          { mb: [
            '{{short}} years: {{MS}} × {{nS|count}}',
            '  = {{totalS}}',
            '  Interest: {{totalS}} − {{loan|gbp}}',
            '  = {{intS}}',
            '{{long}} years: {{ML}} × {{nL|count}}',
            '  = {{totalL}}',
            '  Interest: {{totalL}} − {{loan|gbp}}',
            '  = {{intL}}',
            'Extra interest:',
            '  {{intL}} − {{intS}}',
            '  = <span class="hl">{{moreInt}}</span>'
          ] },
          { pln: 'The lower payment costs {{moreInt}} more interest over the life of the loan.' }
        ] },
        { box: 'think', body: [
          '"Each month\'s interest is charged on what I still owe. Over {{long}} years I pay the loan down more slowly, so more is owed for longer, and that is where the extra interest comes from."'
        ] },
        { recap: [
          'Longer loan: lower payment, more interest.',
          'Here {{lessMonth}} less a month costs {{moreInt}} more in all.'
        ] }
      ]
    },
    {
      title: 'What is still owed',
      body: [
        { term: 'The <dfn>balance</dfn> of a loan is what is still owed on it: the loan grown at its rate, less every payment grown at the same rate from the month it was paid.' },
        'After {{k|count}} of the {{nL|count}} payments on the {{long}}-year loan, the loan has grown for {{two}} years and each payment for the months since it was made.',
        { box: 'example', tag: 'Worked example: owed after {{k|count}} payments', body: [
          { mb: [
            'Growth over {{two}} years:',
            '  ({{whole}} + {{apr|pct1}}) to the power {{two}}',
            'Growth: {{Gk}}',
            'Each £1 a month, grown:',
            '  ({{Gk}} − {{whole}}) ÷ monthly rate',
            'Per £1: {{S}}',
            'Loan grown: {{loan|gbp}} × {{Gk}}',
            '  = {{loanG}}',
            'Payments grown: {{ML}} × {{S}}',
            '  = {{payG}}',
            'Owed: {{loanG}} − {{payG}}',
            '  = <span class="hl">{{owed}}</span>'
          ] },
          { pln: 'After {{k|count}} payments, {{owed}} is still owed: more than half the loan, because the early payments are mostly interest.' }
        ] },
        { wonder: {
          title: 'Why is so much still owed after {{two}} of the {{long}} years?',
          body: [
            'Each payment covers that month\'s interest first, and the interest is largest while the balance is largest. So the balance falls slowly at first and faster near the end.'
          ]
        } },
        { recap: [
          'Owed = loan grown − payments grown.',
          'Here {{owed}} after {{k|count}} payments.'
        ] }
      ]
    },
    {
      title: 'Paying off early',
      body: [
        'The Consumer Credit Act 1974 gives you the right to pay off a regulated loan early, in full or in part, by telling the lender and paying (<a href="https://www.legislation.gov.uk/ukpga/1974/39/section/94">section 94</a>). When you do, you get a rebate of the charges for the time you no longer borrow (<a href="https://www.legislation.gov.uk/ukpga/1974/39/section/95">section 95</a>).',
        { term: 'A <dfn>compensatory amount</dfn> is what a lender may claim for the cost of a loan being paid off early. It may claim one only if the rate is fixed and more than {{limit|gbp}} is paid off early in any twelve months.' },
        'It must be fair and objectively justified, and never more than the lower of two figures: {{cap1|pct0}} of the amount paid off early if more than a year of the loan is left ({{cap2|pct1}} if a year or less), and the interest you would have paid to the end (<a href="https://www.legislation.gov.uk/ukpga/1974/39/section/95A">section 95A</a>). Below {{limit|gbp}}, section 95A allows no claim at all.',
        { box: 'example', tag: 'Worked example: settling after {{k|count}} payments', body: [
          { mb: [
            'Payments left: {{nL|count}} − {{k|count}}',
            '  = {{left|count}}',
            'Still to pay: {{ML}} × {{left|count}}',
            '  = {{still}}',
            'Interest still to come:',
            '  {{still}} − {{owed}}',
            '  = {{intLeft}}',
            'Most the lender may claim:',
            '  {{owed}} × {{cap1|pct0}} = {{charge}}',
            'Saved by settling:',
            '  {{intLeft}} − {{charge}}',
            '  = <span class="hl">{{saved}}</span>'
          ] },
          { pln: 'Paying off {{owed}}, more than {{limit|gbp}}, with {{left|count}} months left, the lender may claim at most {{charge}}, well under the {{intLeft}} of interest you no longer pay. Settling saves at least {{saved}}.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'Paying off early always costs {{cap1|pct0}} of what you owe. True?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> {{cap1|pct0}} is the most, and only when more than a year is left. With a year or less it is at most {{cap2|pct1}}; with a variable rate, or {{limit|gbp}} or less paid off early in twelve months, section 95A allows no claim.'
          ] } }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'How much less a month is the {{long}}-year payment than the {{short}}-year one?',
              verdict: '{{lessMonth}}.',
              a: '{{MS}} − {{ML}} = {{lessMonth}}.',
              think: '"Same loan and rate; the longer loan spreads it thinner."'
            },
            {
              q: 'How much more interest does the {{long}}-year loan cost?',
              verdict: '{{moreInt}}.',
              a: '{{intL}} − {{intS}} = {{moreInt}}.',
              think: '"Compare the interest, not the payment."'
            },
            {
              q: 'You pay off {{other|gbp}} early, with less than a year of the loan left. What is the most the lender may claim?',
              verdict: '{{charge2}}.',
              a: '{{other|gbp}} × {{cap2|pct1}} = {{charge2}}.',
              think: '"More than {{limit|gbp}}, so a claim is allowed; a year or less left, so the cap is {{cap2|pct1}}."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'choosing the longer loan for its lower payment without adding up the interest.', right: 'compare totals: {{moreInt}} more interest here.' },
            { wrong: 'thinking the balance falls by the same amount each month.', right: 'it falls slowly at first: {{owed}} is still owed after {{k|count}} of {{nL|count}} payments.' },
            { wrong: 'assuming a fixed charge for paying off early.', right: 'the law caps it at {{cap1|pct0}} or {{cap2|pct1}} of what is paid off, and only above {{limit|gbp}} in twelve months.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Payment = first interest × factor',
            '  ÷ (factor − one)',
            'Owed = loan grown − payments grown',
            'Interest to come =',
            '  payments left − owed',
            'Most claim (fixed rate, over limit):',
            '  more than a year left: {{cap1|pct0}}',
            '  a year or less left: {{cap2|pct1}}',
            '  never above interest to come'
          ] }
        ] },
        { recap: [
          'Paying off early saves the interest still to come.',
          'A lender\'s claim is capped by law, and often there is none.'
        ] }
      ]
    }
  ],

  practice: [
    { q: 'What is the monthly payment on {{loan|gbp}} over {{long}} years at {{apr|pct1}}?', answer: 'ML', explain: '{{interest1|gbp4}} × {{FL}} ÷ {{GL}} = {{ML}}.' },
    { q: 'How much interest does the {{short}}-year loan cost in all?', answer: 'intS', explain: '{{MS}} × {{nS|count}} = {{totalS}}, and {{totalS}} − {{loan|gbp}} = {{intS}}.' },
    { q: 'How much is still owed on the {{long}}-year loan after {{k|count}} payments?', answer: 'owed', explain: '{{loan|gbp}} × {{Gk}} = {{loanG}}; {{ML}} × {{S}} = {{payG}}; {{loanG}} − {{payG}} = {{owed}}.' },
    { q: 'You pay that off with {{left|count}} months left. What is the most the lender may claim?', answer: 'charge', explain: 'More than {{limit|gbp}}, and more than a year left: {{owed}} × {{cap1|pct0}} = {{charge}}.' },
    { q: 'You pay off {{other|gbp}} early, with less than a year of the loan left. What is the most the lender may claim?', answer: 'charge2', explain: 'More than {{limit|gbp}}, and a year or less left: {{other|gbp}} × {{cap2|pct1}} = {{charge2}}.' },
    { q: 'A fixed-rate loan has less than {{limit|gbp}} left, and nothing else has been paid off early this year. What may the lender claim under section 95A for settling it?', options: ['Nothing', 'Half a per cent of the amount', 'One per cent of the amount'], answer: 'Nothing', explain: 'Section 95A allows a claim only when more than {{limit|gbp}} is paid off early in twelve months.' }
  ]
};
