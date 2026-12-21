/* Car finance maths, Module 4: ending early and going over the miles.
 *
 * Content only. scripts/build-lessons.js turns this into
 * everyday/car-finance/module-4/index.html (a free series).
 *
 * Written 21 Dec 2026 (Q73), with the example car of Modules 1 to 3 (invented):
 * the HP and the PCP (final payment a month after the 48th payment, Jon's
 * decision of 21 Dec 2026), a mileage allowance of 8,000 a year and an excess
 * charge of 10p a mile; the miles driven are invented. Sources, read 21 Dec
 * 2026: Consumer Credit Act 1974 section 99 (the right to end a regulated HP or
 * conditional sale agreement at any time before the final payment falls due),
 * section 100 (the debtor then pays the amount by which half the total price
 * exceeds the sums paid and due, unless the agreement or a court sets less)
 * and section 189 (the total price includes the option fee); MoneyHelper,
 * Personal Contract Purchase (voluntary termination; the balloon counts in the
 * total, so the half point comes late in a PCP).
 */
'use strict';

var inputs = {
  price: 18000, deposit: 2000, apr: 0.099, years: 4, twelve: 12, whole: 1, fee: 10,
  balloon: 7500, half: 0.5, allowance: 8000, perMile: 0.1, driven: 9500
};

var results = {
  loan: { is: 'price - deposit', as: 'gbp' },
  n: { is: 'years * twelve', as: 'count' },
  n1: { is: 'n + whole', as: 'count' },
  i: { is: 'exp(ln(whole + apr) / twelve) - whole', as: 'pct3' },
  F: { is: 'exp(years * ln(whole + apr))', as: 'dec6' },
  G: { is: 'F - whole', as: 'dec6' },
  interest1: { is: 'loan * i', as: 'gbpAbs', sign: 'positive' },
  M: { is: 'pence(interest1 * F / G)', as: 'gbpAbs', sign: 'positive' },
  Fb: { is: 'exp(n1 / twelve * ln(whole + apr))', as: 'dec6' },
  pvb: { is: 'balloon / Fb', as: 'gbpAbs', sign: 'positive' },
  rest: { is: 'loan - pvb', as: 'gbpAbs', sign: 'positive' },
  restInt: { is: 'rest * i', as: 'gbpAbs', sign: 'positive' },
  P: { is: 'pence(restInt * F / G)', as: 'gbpAbs', sign: 'positive' },
  hpRepaid: { is: 'M * n', as: 'gbpAbs', sign: 'positive' },
  hpTotal: { is: 'deposit + hpRepaid + fee', as: 'gbpAbs', sign: 'positive' },
  hpHalf: { is: 'hpTotal * half', as: 'gbpAbs', sign: 'positive' },
  hpRatio: { is: '(hpHalf - deposit) / M', as: 'dec2' },
  hpK: { is: 'ceil(hpRatio)', as: 'int' },
  hpPaidK: { is: 'deposit + hpK * M', as: 'gbpAbs', sign: 'positive' },
  hpYear: { is: 'deposit + twelve * M', as: 'gbpAbs', sign: 'positive' },
  hpLeave: { is: 'hpHalf - hpYear', as: 'gbpAbs', sign: 'positive' },
  pcpRepaid: { is: 'P * n', as: 'gbpAbs', sign: 'positive' },
  pcpTotal: { is: 'deposit + pcpRepaid + balloon + fee', as: 'gbpAbs', sign: 'positive' },
  pcpHalf: { is: 'pcpTotal * half', as: 'gbpAbs', sign: 'positive' },
  pcpRatio: { is: '(pcpHalf - deposit) / P', as: 'dec2' },
  pcpK: { is: 'ceil(pcpRatio)', as: 'int' },
  pcpPaidK: { is: 'deposit + pcpK * P', as: 'gbpAbs', sign: 'positive' },
  pcpYear: { is: 'deposit + twelve * P', as: 'gbpAbs', sign: 'positive' },
  pcpLeave: { is: 'pcpHalf - pcpYear', as: 'gbpAbs', sign: 'positive' },
  allowed: { is: 'allowance * years', as: 'count' },
  done: { is: 'driven * years', as: 'count' },
  over: { is: 'done - allowed', as: 'count' },
  charge: { is: 'over * perMile', as: 'gbpAbs', sign: 'positive' }
};

module.exports = {
  course: 'car-finance',
  module: 4,
  title: 'Ending early',
  sub: 'The legal right to end an HP or PCP early, the month each example agreement reaches half of what it costs, and the charge for going over the agreed miles.',
  description: 'Ending HP or PCP early: the half-the-total-price rule worked, why a PCP reaches it late, and what going 6,000 miles over the allowance costs.',
  next: 'Module 5 puts every way to have the car side by side: what each costs over four years once what you own at the end is counted.',

  inputs: inputs,
  results: results,

  problem: [
    'A year into the example HP of Modules 1 and 2, your circumstances change and you want to give the car back.',
    'How much more would you have to pay, and how would the answer differ on the PCP of Module 3?',
    'By the end of this module you\'ll be able to work it out. (The answers are in section 2.)'
  ],
  one: 'You may end an HP or a PCP by handing the car back once you have paid half the total price; until then you pay the difference, and a PCP reaches half late because its balloon counts in the total.',
  outcomes: [
    'Work out half the total price of an HP or a PCP.',
    'Work out the payment with which an agreement reaches half.',
    'Work out what ending early costs at a given point.',
    'Work out an excess-mileage charge.'
  ],
  why: 'Plans change over four years. Knowing what it costs to stop, and when stopping costs nothing more, is part of what an agreement costs.',

  sections: [
    {
      title: 'The right to end early',
      body: [
        { term: '<dfn>Voluntary termination</dfn> is your legal right to end a regulated hire purchase agreement, which most PCPs are as well, at any time before the final payment falls due (<a href="https://www.legislation.gov.uk/ukpga/1974/39/section/99">Consumer Credit Act 1974, section 99</a>). You give notice and hand the car back.' },
        'When you end it, you must bring what you have paid, plus anything already due and unpaid, up to half the total price, unless the agreement asks for less (<a href="https://www.legislation.gov.uk/ukpga/1974/39/section/100">section 100</a>). The total price is the total amount payable, deposit and option fee included (<a href="https://www.legislation.gov.uk/ukpga/1974/39/section/189">section 189</a>). In this module we assume every payment has been made on time and the car is in reasonable condition, so nothing else is owed.',
        { box: 'example', tag: 'Worked example: half the HP\'s total price', body: [
          { mb: [
            'HP total:',
            '  {{deposit|gbp}} + {{hpRepaid}} + {{fee|gbp}}',
            '  = {{hpTotal}}',
            'Half: {{hpTotal}} × {{half|pct0}}',
            '  = <span class="hl">{{hpHalf}}</span>',
            'Payments needed:',
            '  ({{hpHalf}} − {{deposit|gbp}}) ÷ {{M}}',
            '  = {{hpRatio}}',
            'Paid after payment {{hpK}}:',
            '  {{deposit|gbp}} + {{hpK}} × {{M}}',
            '  = {{hpPaidK}}'
          ] },
          { pln: 'Half of the HP\'s {{hpTotal}} is {{hpHalf}}. With the deposit counted, that takes {{hpRatio}} payments\' worth, so from payment {{hpK}} of {{n|count}} on, you can hand the car back owing nothing more.' }
        ] },
        { recap: [
          'Ending early costs up to half the total price, less what is paid.',
          'The example HP reaches half with payment {{hpK}}.'
        ] }
      ]
    },
    {
      title: 'Why a PCP reaches half late',
      body: [
        'A PCP\'s total price counts the balloon, which you have not paid until the very end. So half of it is a larger sum, reached with smaller payments (<a href="https://www.moneyhelper.org.uk/en/everyday-money/buying-and-running-a-car/financing-buying-car-personal-contract-purchase-pcp">MoneyHelper, Personal Contract Purchase</a>).',
        { box: 'example', tag: 'Worked example: half the PCP\'s total price', body: [
          { mb: [
            'PCP total:',
            '  {{deposit|gbp}} + {{pcpRepaid}} + {{balloon|gbp}} + {{fee|gbp}}',
            '  = {{pcpTotal}}',
            'Half: {{pcpTotal}} × {{half|pct0}}',
            '  = <span class="hl">{{pcpHalf}}</span>',
            'Payments needed:',
            '  ({{pcpHalf}} − {{deposit|gbp}}) ÷ {{P}}',
            '  = {{pcpRatio}}',
            'Paid after payment {{pcpK}}:',
            '  {{deposit|gbp}} + {{pcpK}} × {{P}}',
            '  = {{pcpPaidK}}'
          ] },
          { pln: 'Half of the PCP\'s {{pcpTotal}} is {{pcpHalf}}. At {{P}} a month that takes until payment {{pcpK}} of {{n|count}}: far later than the HP\'s payment {{hpK}}.' }
        ] },
        { box: 'example', tag: 'Worked example: ending after a year', body: [
          { mb: [
            'HP paid: {{deposit|gbp}} + {{twelve}} × {{M}}',
            '  = {{hpYear}}',
            'HP to pay: {{hpHalf}} − {{hpYear}}',
            '  = <span class="hl">{{hpLeave}}</span>',
            'PCP paid: {{deposit|gbp}} + {{twelve}} × {{P}}',
            '  = {{pcpYear}}',
            'PCP to pay: {{pcpHalf}} − {{pcpYear}}',
            '  = <span class="hl">{{pcpLeave}}</span>'
          ] },
          { pln: 'After {{twelve}} payments, handing the car back costs {{hpLeave}} more on the HP and {{pcpLeave}} more on the PCP, with the car gone either way.' }
        ] },
        { box: 'think', body: [
          '"The rule is half of everything, balloon included. On the PCP, most of what I\'ve paid is small monthly payments, so I\'m a long way from half for most of the term."'
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'The PCP\'s payments are lower, so do you reach the half point sooner?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: later, with payment {{pcpK}} against the HP\'s {{hpK}}.</strong> Half the PCP\'s total price is larger, because it includes the {{balloon|gbp}} balloon, and the payments that reach it are smaller.'
          ] } }
        ] },
        { recap: [
          'A PCP\'s balloon counts in its total price.',
          'So its half point comes late: payment {{pcpK}} here.'
        ] }
      ]
    },
    {
      title: 'Going over the miles',
      body: [
        { term: 'A PCP sets a <dfn>mileage allowance</dfn>, the miles you may drive in the agreement. If you hand the car back having driven more, an <dfn>excess-mileage charge</dfn> is made for each mile over.' },
        'In the example the allowance is {{allowance|count}} miles a year and the charge {{perMile|gbpAbs}} a mile. Suppose, as an invented case, the car is driven {{driven|count}} miles a year.',
        { box: 'example', tag: 'Worked example: the excess-mileage charge', body: [
          { mb: [
            'Allowed: {{allowance|count}} × {{years}} = {{allowed}}',
            'Driven: {{driven|count}} × {{years}} = {{done}}',
            'Over: {{done}} − {{allowed}} = {{over}}',
            'Charge: {{over}} × {{perMile|gbpAbs}}',
            '  = <span class="hl">{{charge}}</span>'
          ] },
          { pln: 'Over {{years}} years the car is driven {{over}} miles beyond the allowance, so handing it back costs {{charge}}. Paying the balloon and keeping the car avoids the charge; a car driven further is usually worth less, too.' }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What is half the HP\'s total price?',
              verdict: '{{hpHalf}}.',
              a: '{{hpTotal}} × {{half|pct0}} = {{hpHalf}}.',
              think: '"Half of everything, deposit and fee included."'
            },
            {
              q: 'After {{twelve}} payments, what does ending the PCP cost?',
              verdict: '{{pcpLeave}}.',
              a: '{{pcpHalf}} − {{pcpYear}} = {{pcpLeave}}.',
              think: '"Half the total, less what I\'ve paid."'
            },
            {
              q: 'What is the charge for {{over}} miles over at {{perMile|gbpAbs}} a mile?',
              verdict: '{{charge}}.',
              a: '{{over}} × {{perMile|gbpAbs}} = {{charge}}.',
              think: '"Miles over times the rate."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'taking half of the amount borrowed.', right: 'it is half the total price: {{hpHalf}} on the HP.' },
            { wrong: 'leaving the balloon out of a PCP\'s total price.', right: 'it counts, so half is {{pcpHalf}} here.' },
            { wrong: 'forgetting the miles when comparing deals.', right: 'going over costs {{perMile|gbpAbs}} a mile in the example.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Half = total price × half',
            'To pay = half − paid so far',
            'Payment that reaches half =',
            '  (half − deposit) ÷ payment,',
            '  rounded up',
            'Excess = (driven − allowed)',
            '  × charge a mile'
          ] }
        ] },
        { recap: [
          'Miles over the allowance are charged when the car goes back.',
          'Here {{over}} miles over cost {{charge}}.'
        ] }
      ]
    }
  ],

  practice: [
    { q: 'What is half the HP\'s total price?', answer: 'hpHalf', explain: '{{hpTotal}} × {{half|pct0}} = {{hpHalf}}.' },
    { q: 'With which payment does the HP reach half its total price?', answer: 'hpK', explain: '({{hpHalf}} − {{deposit|gbp}}) ÷ {{M}} = {{hpRatio}}, so payment {{hpK}}.' },
    { q: 'What is half the PCP\'s total price?', answer: 'pcpHalf', explain: '{{pcpTotal}} × {{half|pct0}} = {{pcpHalf}}.' },
    { q: 'With which payment does the PCP reach half its total price?', answer: 'pcpK', explain: '({{pcpHalf}} − {{deposit|gbp}}) ÷ {{P}} = {{pcpRatio}}, so payment {{pcpK}}.' },
    { q: 'After {{twelve}} payments, how much does ending the HP cost?', answer: 'hpLeave', explain: '{{hpHalf}} − {{hpYear}} = {{hpLeave}}.' },
    { q: 'What is the excess-mileage charge at {{driven|count}} miles a year?', answer: 'charge', explain: '({{done}} − {{allowed}}) × {{perMile|gbpAbs}} = {{charge}}.' }
  ]
};
