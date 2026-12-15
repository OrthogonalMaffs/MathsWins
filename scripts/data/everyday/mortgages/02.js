/* Mortgage maths, Module 2: where the money goes.
 *
 * Content only. scripts/build-lessons.js turns this into
 * everyday/mortgages/module-2/index.html (a free series). Same example as
 * Module 1: £200,000 at a supposed 5% over 25 years.
 *
 * Rebuilt 15 Dec 2026 from the hand-written page. Corrected: its year-by-year
 * table and totals were worked from a wrong payment (£1,111.05 at 4.5%; the
 * formula gives £1,111.66, total interest £133,499, not £133,315); its claim
 * that more than half of each payment is interest "for the first 13 years" was
 * wrong (at 4.5% capital overtakes interest in the tenth year). Every balance
 * here comes from one formula, so the table follows the inputs.
 */
'use strict';

var inputs = {
  loan: 200000, a: 0.05, years: 25, twelve: 12, whole: 1, two: 2,
  y5: 5, y10: 10, y15: 15, y20: 20
};

var results = {
  n: { is: 'years * twelve', as: 'count' },
  interest1: { is: 'loan * a / twelve', as: 'gbpAbs', sign: 'positive' },
  F: { is: 'exp(n * ln(whole + a / twelve))', as: 'dec6' },
  M: { is: 'pence(interest1 * F / (F - whole))', as: 'gbpAbs', sign: 'positive' },
  paid: { is: 'n * M', as: 'gbpAbs', sign: 'positive' },
  totalInterest: { is: 'paid - loan', as: 'gbpAbs', sign: 'positive' },
  interestShare: { is: 'totalInterest / loan', as: 'pct1' },
  F12: { is: 'exp(twelve * ln(whole + a / twelve))', as: 'dec6' },
  owed1: { is: 'loan * F12 - M * (F12 - whole) * twelve / a', as: 'gbpAbs', sign: 'positive' },
  repaid1: { is: 'loan - owed1', as: 'gbpAbs', sign: 'positive' },
  interestY1: { is: 'twelve * M - repaid1', as: 'gbpAbs', sign: 'positive' },
  owed5: { is: 'loan * exp(y5 * twelve * ln(whole + a / twelve)) - M * (exp(y5 * twelve * ln(whole + a / twelve)) - whole) * twelve / a', as: 'gbpRound' },
  owed10: { is: 'loan * exp(y10 * twelve * ln(whole + a / twelve)) - M * (exp(y10 * twelve * ln(whole + a / twelve)) - whole) * twelve / a', as: 'gbpRound' },
  owed15: { is: 'loan * exp(y15 * twelve * ln(whole + a / twelve)) - M * (exp(y15 * twelve * ln(whole + a / twelve)) - whole) * twelve / a', as: 'gbpRound' },
  owed20: { is: 'loan * exp(y20 * twelve * ln(whole + a / twelve)) - M * (exp(y20 * twelve * ln(whole + a / twelve)) - whole) * twelve / a', as: 'gbpRound' },
  share15: { is: 'owed15 / loan', as: 'pct0' },
  crossOwed: { is: 'M * twelve / (two * a)', as: 'gbpRound' },
  crossMonths: { is: 'ln((M * twelve / (two * a)) / (M * twelve / a - loan)) / ln(whole + a / twelve)', as: 'dec1' },
  crossYears: { is: 'crossMonths / twelve', as: 'dec1' }
};

module.exports = {
  course: 'mortgages',
  module: 2,
  title: 'Where the money goes',
  sub: 'What is still owed after each year of a repayment mortgage, what the whole loan costs in interest, and when the capital part of the payment overtakes the interest.',
  description: 'A £200,000 repayment mortgage at a supposed 5% over 25 years: what is still owed year by year, the total interest, and when capital overtakes interest.',
  next: 'Module 3 changes one thing, the term, and works out what a longer mortgage saves each month and costs in all.',

  inputs: inputs,
  results: results,

  problem: [
    'You have paid {{M}} a month for {{y15}} of the {{years}} years on the {{loan|gbp}} mortgage from Module 1: three fifths of the term.',
    'How much do you still owe?',
    'By the end of this module you\'ll be able to work it out. (The answer is in section 2.)'
  ],
  one: 'Because interest is charged on what is still owed, the loan falls slowly at first and quickly at the end; over the term the interest adds up to a large share of what was borrowed.',
  outcomes: [
    'Work out the total paid and the total interest over a mortgage\'s term.',
    'Read what is still owed after a number of years.',
    'Work out the interest paid in the first year.',
    'Work out when the capital part of the payment overtakes the interest.'
  ],
  why: 'What is still owed decides what you need to clear the mortgage if you move or sell, and what you can borrow against the home. Assuming a straight line overstates how much has been paid off.',

  sections: [
    {
      title: 'The whole cost',
      body: [
        'In this module we keep Module 1\'s example: {{loan|gbp}} at a supposed {{a|pct0}} a year, fixed, over {{years}} years, with a payment of {{M}} a month.',
        { box: 'example', tag: 'Worked example: total interest', body: [
          { mb: [
            'Paid: {{n|count}} × {{M}} = {{paid}}',
            'Interest: {{paid}} − {{loan|gbp}}',
            '  = <span class="hl">{{totalInterest}}</span>',
            'Share: {{totalInterest}} ÷ {{loan|gbp}} = {{interestShare}}'
          ] },
          { pln: 'Over {{n|count}} payments you pay {{paid}} in all, so the interest is {{totalInterest}}: {{interestShare}} of the amount borrowed.' }
        ] },
        { recap: [
          'Total interest = payments × payment − loan.',
          'Here it is {{totalInterest}}.'
        ] }
      ]
    },
    {
      title: 'What is still owed',
      body: [
        { term: 'The <dfn>balance</dfn> is what is still owed after a number of payments. It is the loan grown by the factor for those months, less the payments grown the same way.' },
        { box: 'example', tag: 'Worked example: the first year', body: [
          { mb: [
            'Factor for a year: {{F12}}',
            'Repaid:',
            '  {{loan|gbp}} − {{owed1}} = {{repaid1}}',
            'Interest:',
            '  {{twelve}} × {{M}} − {{repaid1}}',
            '  = {{interestY1}}'
          ] },
          { pln: 'After a year about {{owed1}} is still owed. Of the twelve payments, {{repaid1}} repaid the loan and {{interestY1}} was interest.' }
        ] },
        { table: {
          head: ['After', 'Still owed'],
          numeric: [1],
          rows: [
            ['1 year', '{{owed1}}'],
            ['{{y5}} years', '{{owed5}}'],
            ['{{y10}} years', '{{owed10}}'],
            ['{{y15}} years', '{{owed15}}'],
            ['{{y20}} years', '{{owed20}}']
          ]
        } },
        { box: 'trap', tag: 'Trap question', body: [
          'After {{y15}} of {{years}} years, three fifths of the term, is two fifths of the loan still owed?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: {{owed15}}, {{share15}} of it.</strong> The early payments were mostly interest, so the loan fell slowly at first.'
          ] } }
        ] },
        { recap: [
          'The balance falls slowly at first and quickly at the end.',
          'After {{y15}} years, {{share15}} of the loan is still owed.'
        ] }
      ]
    },
    {
      title: 'When capital overtakes interest',
      body: [
        'Capital overtakes interest once the month\'s interest is less than half the payment: once the balance is below the payment × {{twelve}} ÷ ({{two}} × the rate).',
        { box: 'example', tag: 'Worked example: the crossover', body: [
          { mb: [
            'Owed then:',
            '  {{M}} × {{twelve}} ÷ ({{two}} × {{a|pct0}})',
            '  = {{crossOwed}}',
            'Reached after: {{crossMonths}} months',
            'In years: {{crossMonths}} ÷ {{twelve}} = {{crossYears}}'
          ] },
          { pln: 'Once less than {{crossOwed}} is owed, more of each payment repays the loan than goes on interest. That takes {{crossMonths}} months, {{crossYears}} years of the {{years}}.' }
        ] },
        { box: 'think', body: [
          '"Interest depends on what I owe; the payment doesn\'t change. So the question is when what I owe is small enough that its interest is under half the payment."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What is the total interest over {{years}} years?',
              verdict: '{{totalInterest}}.',
              a: '{{paid}} − {{loan|gbp}} = {{totalInterest}}.',
              think: '"Everything paid, less what was borrowed."'
            },
            {
              q: 'How much interest is paid in the first year?',
              verdict: '{{interestY1}}.',
              a: '{{twelve}} × {{M}} − {{repaid1}} = {{interestY1}}.',
              think: '"A year\'s payments, less what they repaid."'
            },
            {
              q: 'What is still owed after {{y10}} years?',
              verdict: '{{owed10}}.',
              a: 'From the table: {{owed10}}.',
              think: '"More than half, even at the term\'s mid-point."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'assuming the loan falls in a straight line.', right: 'after {{y15}} of {{years}} years, {{share15}} is still owed.' },
            { wrong: 'forgetting the interest when thinking of the cost.', right: 'the {{loan|gbp}} loan costs {{totalInterest}} in interest.' },
            { wrong: 'thinking the crossover comes at the halfway point.', right: 'here it comes after {{crossYears}} years.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Total interest = months × payment',
            '  − loan',
            'Year\'s interest = twelve payments',
            '  − capital repaid',
            'Crossover owed = payment × twelve',
            '  ÷ (two × yearly rate)'
          ] }
        ] },
        { recap: [
          'Capital overtakes interest at {{crossOwed}} owed here.',
          'After that the loan falls faster each month.'
        ] }
      ]
    }
  ],

  practice: [
    { q: 'What is paid in all over the {{years}} years?', answer: 'paid', explain: '{{n|count}} × {{M}} = {{paid}}.' },
    { q: 'What is the total interest?', answer: 'totalInterest', explain: '{{paid}} − {{loan|gbp}} = {{totalInterest}}.' },
    { q: 'How much of the loan is repaid in the first year?', answer: 'repaid1', explain: '{{loan|gbp}} − {{owed1}} = {{repaid1}}.' },
    { q: 'What share of the loan is still owed after {{y15}} years?', answer: 'share15', explain: '{{owed15}} ÷ {{loan|gbp}} = {{share15}}.' },
    { q: 'Below what balance does capital overtake interest?', answer: 'crossOwed', explain: '{{M}} × {{twelve}} ÷ ({{two}} × {{a|pct0}}) = {{crossOwed}}.' },
    { q: 'When does a repayment mortgage\'s balance fall fastest?', options: ['Near the end of the term', 'At the start of the term', 'At the same rate throughout'], answer: 'Near the end of the term', explain: 'Less is owed then, so less of each payment goes on interest and more repays the loan.' }
  ]
};
