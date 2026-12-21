/* Car finance maths, Module 2: hire purchase.
 *
 * Content only. scripts/build-lessons.js turns this into
 * everyday/car-finance/module-2/index.html (a free series).
 *
 * Written 21 Dec 2026 (Q73), with the example car of Module 1 (invented). The
 * HP payment is the engine's payment() (scripts/test-money-engine.js).
 * Sources, read 21 Dec 2026: MoneyHelper, Buying a car with Hire Purchase
 * (the three parts of an HP, the lender owns the car until the final payment
 * and the option fee); Consumer Credit Act 1974 section 90 (after one-third of
 * the total price is paid, the goods are protected: the creditor needs a court
 * order to take them back) and section 189 (the total price includes any sum
 * payable on exercising an option to purchase).
 */
'use strict';

var inputs = {
  price: 18000, deposit: 2000, apr: 0.099, years: 4, twelve: 12, whole: 1, fee: 10, three: 3, typicalFee: 100
};

var results = {
  loan: { is: 'price - deposit', as: 'gbp' },
  n: { is: 'years * twelve', as: 'count' },
  i: { is: 'exp(ln(whole + apr) / twelve) - whole', as: 'pct3' },
  F: { is: 'exp(years * ln(whole + apr))', as: 'dec6' },
  G: { is: 'F - whole', as: 'dec6' },
  interest1: { is: 'loan * i', as: 'gbpAbs', sign: 'positive' },
  M: { is: 'pence(interest1 * F / G)', as: 'gbpAbs', sign: 'positive' },
  repaid: { is: 'M * n', as: 'gbpAbs', sign: 'positive' },
  interest: { is: 'repaid - loan', as: 'gbpAbs', sign: 'positive' },
  total: { is: 'deposit + repaid + fee', as: 'gbpAbs', sign: 'positive' },
  loanTotal: { is: 'deposit + repaid', as: 'gbpAbs', sign: 'positive' },
  gap: { is: 'total - loanTotal', as: 'gbpAbs', sign: 'positive' },
  third: { is: 'total / three', as: 'gbpAbs', sign: 'positive' },
  thirdRatio: { is: '(third - deposit) / M', as: 'dec2' },
  thirdK: { is: 'ceil(thirdRatio)', as: 'int' },
  thirdPaid: { is: 'deposit + thirdK * M', as: 'gbpAbs', sign: 'positive' }
};

module.exports = {
  course: 'car-finance',
  module: 2,
  title: 'Hire purchase',
  sub: 'Who owns the car while you pay, how hire purchase compares with a personal loan at the same APR, and when the car is protected.',
  description: 'Hire purchase worked: who owns the car until the last payment, HP against a personal loan at the same APR, and the third paid that protects the car.',
  next: 'Module 3 turns to personal contract purchase, where a large final payment makes the monthly payment smaller and the interest larger.',

  inputs: inputs,
  results: results,

  problem: [
    'A dealer offers hire purchase on the {{price|gbp}} car of Module 1 at an APR of {{apr|pct1}}. Your bank offers a personal loan for the same {{loan}} at the same APR, over the same {{n|count}} months.',
    'Which costs more, and what else is different?',
    'By the end of this module you\'ll be able to answer both. (The answers are in sections 2 and 3.)'
  ],
  one: 'At the same APR, term and amount, hire purchase and a personal loan have the same payment; what differs is who owns the car while you pay, and the rights that come with that.',
  outcomes: [
    'Describe what you pay under hire purchase, and when the car becomes yours.',
    'Show that HP and a personal loan at the same APR cost the same, apart from fees.',
    'Work out when one-third of the total price has been paid.'
  ],
  why: 'Dealers often present hire purchase as its own kind of product. Seeing that its arithmetic is a loan\'s lets you compare it with any other loan, and leaves the real differences, which are legal, plain to see.',

  sections: [
    {
      title: 'Who owns the car',
      body: [
        { term: 'Under <dfn>hire purchase</dfn> (HP) you pay a deposit, then monthly payments, and hire the car from the finance company until the end. A final <dfn>option-to-purchase fee</dfn> makes the car yours.' },
        'Until the final payment and the fee, the finance company owns the car: you can\'t sell it without its permission, and it can take the car back if you don\'t pay. MoneyHelper puts a typical option fee at about {{typicalFee|gbp}} (<a href="https://www.moneyhelper.org.uk/en/everyday-money/buying-and-running-a-car/buying-a-car-through-hire-purchase">MoneyHelper, Buying a car with Hire Purchase</a>); the example\'s is {{fee|gbp}}.',
        { box: 'example', tag: 'Worked example: what the HP is made of', body: [
          { mb: [
            'Deposit: {{deposit|gbp}}',
            'Payments: {{M}} × {{n|count}} = {{repaid}}',
            'Fee: {{fee|gbp}}',
            'Total:',
            '  {{deposit|gbp}} + {{repaid}} + {{fee|gbp}}',
            '  = <span class="hl">{{total}}</span>'
          ] },
          { pln: 'The three parts of the example HP come to {{total}}, the total amount payable from Module 1. The car is yours only once all of it is paid.' }
        ] },
        { recap: [
          'HP is a deposit, monthly payments and an option fee.',
          'The finance company owns the car until the last of them.'
        ] }
      ]
    },
    {
      title: 'HP against a personal loan',
      body: [
        'A personal loan for the same {{loan}} at the same APR over the same {{n|count}} months is worked with the same formula from the same figures, so its payment is the same {{M}}. In this module we assume both charge exactly the APR, and that the loan has no fee of its own.',
        { box: 'example', tag: 'Worked example: the two side by side', body: [
          { mb: [
            'HP total:',
            '  {{deposit|gbp}} + {{repaid}} + {{fee|gbp}}',
            '  = {{total}}',
            'Loan total:',
            '  {{deposit|gbp}} + {{repaid}} = {{loanTotal}}',
            'Gap: {{total}} − {{loanTotal}}',
            '  = <span class="hl">{{gap}}</span>'
          ] },
          { pln: 'The payments are the same, so the totals differ only by the HP\'s option fee, {{gap}}. With a personal loan you own the car from the start; with HP you own it at the end.' }
        ] },
        { box: 'think', body: [
          '"Same amount, same rate, same months: the formula can only give one payment. So any difference is in the fees, or in what I\'m allowed to do with the car."'
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'Is HP at {{apr|pct1}} dearer than a personal loan at {{apr|pct1}}, because the car is secured on it?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: at the same APR the payments are the same.</strong> Security can change the rate a lender offers, but once both rates are {{apr|pct1}}, the arithmetic is identical. Only fees separate them.'
          ] } }
        ] },
        { recap: [
          'Same APR, amount and term: same payment.',
          'The differences are fees and who owns the car.'
        ] }
      ]
    },
    {
      title: 'When a third is paid',
      body: [
        { term: 'The <dfn>total price</dfn> of an HP agreement, in the Consumer Credit Act, is everything you must pay under it, including the option fee: the total amount payable of Module 1.' },
        'Once you have paid a third or more of the total price, the car is protected: if you fall behind, the finance company can take it back only with a court order (<a href="https://www.legislation.gov.uk/ukpga/1974/39/section/90">Consumer Credit Act 1974, section 90</a>; the total price is defined in <a href="https://www.legislation.gov.uk/ukpga/1974/39/section/189">section 189</a>). The deposit counts as paid.',
        { box: 'example', tag: 'Worked example: the third', body: [
          { mb: [
            'A third: {{total}} ÷ {{three}} = {{third}}',
            'Payments needed:',
            '  ({{third}} − {{deposit|gbp}}) ÷ {{M}}',
            '  = {{thirdRatio}}',
            'Paid after payment {{thirdK}}:',
            '  {{deposit|gbp}} + {{thirdK}} × {{M}}',
            '  = <span class="hl">{{thirdPaid}}</span>'
          ] },
          { pln: 'A third of {{total}} is {{third}}. After the deposit, that takes {{thirdRatio}} payments\' worth, so the car is protected from payment {{thirdK}} on, when {{thirdPaid}} has been paid.' }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What is the HP\'s total amount payable?',
              verdict: '{{total}}.',
              a: '{{deposit|gbp}} + {{repaid}} + {{fee|gbp}} = {{total}}.',
              think: '"Deposit, every payment, and the fee."'
            },
            {
              q: 'By how much does the HP\'s total beat the personal loan\'s?',
              verdict: 'By {{gap}}, the option fee.',
              a: '{{total}} − {{loanTotal}} = {{gap}}.',
              think: '"Same payments, so only the fee is left."'
            },
            {
              q: 'What is a third of the total price?',
              verdict: '{{third}}.',
              a: '{{total}} ÷ {{three}} = {{third}}.',
              think: '"The total price includes the deposit and the fee."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'thinking HP is a cheaper or dearer kind of borrowing in itself.', right: 'compare the APR and the fees; the arithmetic is a loan\'s.' },
            { wrong: 'assuming the car is yours while you pay.', right: 'under HP it is the finance company\'s until the fee is paid.' },
            { wrong: 'counting only the monthly payments towards a third.', right: 'the deposit counts as paid: here a third is reached at payment {{thirdK}}.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'HP total = deposit + payments + fee',
            'Same APR, amount, term',
            '  = same payment',
            'A third = total price ÷ three',
            'Payments to a third =',
            '  (third − deposit) ÷ payment,',
            '  rounded up'
          ] }
        ] },
        { recap: [
          'A third of {{total}} is reached with payment {{thirdK}}.',
          'From then on, taking the car back needs a court.'
        ] }
      ]
    }
  ],

  practice: [
    { q: 'What is the monthly payment on a personal loan of {{loan}} at {{apr|pct1}} over {{n|count}} months?', answer: 'M', explain: 'The same as the HP\'s: {{interest1|gbp4}} × {{F}} ÷ {{G}} = {{M}}.' },
    { q: 'What is the total amount payable on the HP, fee included?', answer: 'total', explain: '{{deposit|gbp}} + {{repaid}} + {{fee|gbp}} = {{total}}.' },
    { q: 'How much more does the HP cost than the personal loan?', answer: 'gap', explain: '{{total}} − {{loanTotal}} = {{gap}}, the option fee.' },
    { q: 'What is a third of the HP\'s total price?', answer: 'third', explain: '{{total}} ÷ {{three}} = {{third}}.' },
    { q: 'With which payment has a third of the total price been paid?', answer: 'thirdK', explain: '({{third}} − {{deposit|gbp}}) ÷ {{M}} = {{thirdRatio}}, so payment {{thirdK}}.' },
    { q: 'Under HP, when does the car become yours?', options: ['When the last payment and the option fee are paid', 'When the deposit is paid', 'When a third of the total price is paid'], answer: 'When the last payment and the option fee are paid', explain: 'The finance company owns the car until everything due, the option fee included, is paid.' }
  ]
};
