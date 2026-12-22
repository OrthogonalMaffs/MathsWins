/* Car finance maths, Module 3: PCP and the balloon.
 *
 * Content only. scripts/build-lessons.js turns this into
 * everyday/car-finance/module-3/index.html (a free series).
 *
 * Written 21 Dec 2026 (Q73), with the example car of Module 1 (invented) and a
 * final payment of £7,500. Jon decided (21 Dec 2026) that the final payment
 * falls one month after the 48th monthly payment, a 49-month term, and that
 * the module says in one sentence that many quotes show 47 payments with the
 * final payment in month 48. The PCP payment is the engine's
 * paymentWithBalloon(loan, rate, 48, balloon, 1) (scripts/test-money-engine.js).
 * The 47-payment sentence (Q75) is cited to Lloyds Bank's PCP page, whose
 * monthly payment example shows 47 payments over a 48-month agreement (read
 * 22 Dec 2026); the bank is named only as the source of that example.
 * The two end values are invented. Source, read 21 Dec 2026: MoneyHelper,
 * Personal Contract Purchase (deposit, monthly payments, a final balloon
 * payment set at the start as the guaranteed minimum future value, and the
 * three choices at the end).
 */
'use strict';

var inputs = {
  price: 18000, deposit: 2000, apr: 0.099, years: 4, twelve: 12, whole: 1, fee: 10,
  balloon: 7500, endHigh: 9000, endLow: 6200
};

var results = {
  loan: { is: 'price - deposit', as: 'gbp' },
  n: { is: 'years * twelve', as: 'count' },
  n1: { is: 'n + whole', as: 'count' },
  nLess: { is: 'n - whole', as: 'count' },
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
  lower: { is: 'M - P', as: 'gbpAbs', sign: 'positive' },
  pcpRepaid: { is: 'P * n', as: 'gbpAbs', sign: 'positive' },
  hpRepaid: { is: 'M * n', as: 'gbpAbs', sign: 'positive' },
  hpInterest: { is: 'hpRepaid - loan', as: 'gbpAbs', sign: 'positive' },
  pcpInterest: { is: 'pcpRepaid + balloon - loan', as: 'gbpAbs', sign: 'positive' },
  more: { is: 'pcpInterest - hpInterest', as: 'gbpAbs', sign: 'positive' },
  balloonInt: { is: 'balloon - pvb', as: 'gbpAbs', sign: 'positive' },
  pcpTotal: { is: 'deposit + pcpRepaid + balloon + fee', as: 'gbpAbs', sign: 'positive' },
  equityHigh: { is: 'endHigh - balloon', as: 'gbpAbs', sign: 'positive' },
  shortLow: { is: 'balloon - endLow', as: 'gbpAbs', sign: 'positive' }
};

module.exports = {
  course: 'car-finance',
  module: 3,
  title: 'PCP and the balloon',
  sub: 'How a personal contract purchase\'s monthly payment is worked out, why it is lower than hire purchase\'s, and why it costs more interest.',
  description: 'PCP worked: a £7,500 balloon makes the monthly payment lower than HP\'s and the interest higher, and the three choices at the end, with equity worked.',
  next: 'Module 4 works out what it costs to end an HP or a PCP early, and what going over the agreed miles adds when the car goes back.',

  inputs: inputs,
  results: results,

  problem: [
    'The same {{price|gbp}} car, the same {{deposit|gbp}} deposit and the same APR of {{apr|pct1}}, but now on a personal contract purchase with a final payment of {{balloon|gbp}}.',
    'The monthly payment is lower than hire purchase\'s {{M}}. By how much, and does the PCP cost less?',
    'By the end of this module you\'ll be able to work it out. (The answers are in sections 1 and 2.)'
  ],
  one: 'A PCP\'s monthly payments clear only the part of the loan the final payment doesn\'t, so they are lower; but the final payment is owed, and charged interest, for the whole term, so the interest is higher.',
  outcomes: [
    'Work out the present value of a final payment due in the future.',
    'Work out a PCP\'s monthly payment from the loan, the APR and the final payment.',
    'Explain why a PCP\'s interest is higher than an HP\'s at the same APR.',
    'Work out the equity at the end for a given value of the car.'
  ],
  why: 'MoneyHelper notes that most dealers are more likely to offer a PCP than hire purchase (<a href="https://www.moneyhelper.org.uk/en/everyday-money/buying-and-running-a-car/buying-a-car-through-hire-purchase">MoneyHelper, Buying a car with Hire Purchase</a>). Its lower monthly payment is easy to compare; the arithmetic shows what that payment leaves out.',

  sections: [
    {
      title: 'The PCP payment',
      body: [
        { term: 'A <dfn>personal contract purchase</dfn> (PCP) is car finance with a deposit, monthly payments and a large final payment, the <dfn>balloon</dfn>. The balloon is set at the start as the <dfn>guaranteed minimum future value</dfn>: what the lender says the car will be worth at the end, at the least.' },
        'In this module the final payment falls one month after the {{n|count}}th monthly payment, so the agreement runs {{n1|count}} months. Many quotes instead show {{nLess|count}} monthly payments with the final payment in month {{n|count}}, as a bank\'s published PCP example does (<a href="https://www.lloydsbank.com/car-finance/landing/pcp.html">Lloyds Bank, Car finance: PCP</a>, checked 22 December 2026); the arithmetic is the same with one payment fewer.',
        'The balloon is paid in month {{n1|count}}. Today it is worth less: the amount that would grow, at the APR, to the balloon by then. The monthly payments clear the rest of the loan, as in Module 1.',
        { box: 'example', tag: 'Worked example: the PCP payment', body: [
          { mb: [
            'Balloon\'s factor:',
            '  ({{whole}} + {{apr|pct1}}) to the power',
            '  {{n1|count}} ÷ {{twelve}}',
            'Factor: {{Fb}}',
            'Worth today:',
            '  {{balloon|gbp}} ÷ balloon\'s factor',
            '  = {{pvb}}',
            'Rest: {{loan}} − {{pvb}}',
            '  = {{rest}}',
            'First month\'s interest on it:',
            '  {{rest}} × monthly rate',
            '  = {{restInt|gbp4}}',
            'Payment:',
            '  {{restInt|gbp4}} × {{F}} ÷ {{G}}',
            '  = <span class="hl">{{P}}</span>'
          ] },
          { pln: 'The {{balloon|gbp}} due in month {{n1|count}} is worth {{pvb}} today. The monthly payments clear the other {{rest}} of the loan, with the factor of Module 1, at {{P}} a month: {{lower}} less than the HP\'s {{M}}.' }
        ] },
        { box: 'think', body: [
          '"Part of the loan is paid with the balloon at the very end. The monthly payments only have to clear what\'s left of it today, so they\'re smaller."'
        ] },
        { recap: [
          'Payments clear the loan less what the balloon is worth today.',
          'Here that is {{P}} a month, {{lower}} below HP.'
        ] }
      ]
    },
    {
      title: 'Why the interest is higher',
      body: [
        { box: 'example', tag: 'Worked example: interest, HP and PCP', body: [
          { mb: [
            'HP: {{M}} × {{n|count}} = {{hpRepaid}}',
            'HP interest:',
            '  {{hpRepaid}} − {{loan}} = {{hpInterest}}',
            'PCP: {{P}} × {{n|count}} = {{pcpRepaid}}',
            'PCP interest:',
            '  {{pcpRepaid}} + {{balloon|gbp}} − {{loan}}',
            '  = <span class="hl">{{pcpInterest}}</span>',
            'More: {{pcpInterest}} − {{hpInterest}}',
            '  = {{more}}'
          ] },
          { pln: 'At the same APR, the PCP charges {{pcpInterest}} of interest against the HP\'s {{hpInterest}}: {{more}} more. Of the PCP\'s interest, {{balloonInt}} is the interest on the balloon: {{balloon|gbp}} owed in month {{n1|count}}, against {{pvb}} of the loan today.' }
        ] },
        'The rate is the same. The difference is how much is owed, and for how long: under HP the whole loan falls month by month, but under a PCP the balloon\'s share is owed in full until the end, and charged interest all that time.',
        { box: 'trap', tag: 'Trap question', body: [
          'The PCP\'s payment is {{P}} and the HP\'s {{M}}, at the same APR. Is the PCP cheaper?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: it costs {{more}} more in interest.</strong> The lower payment is lower because {{balloon|gbp}} is left to pay at the end, and that sum is charged interest for the whole term.'
          ] } }
        ] },
        { recap: [
          'Same APR, but more owed for longer: more interest.',
          'Here the PCP costs {{more}} more in interest than the HP.'
        ] }
      ]
    },
    {
      title: 'The end of the agreement',
      body: [
        'At the end of a PCP there are three choices: pay the balloon (and the option fee) and keep the car; hand the car back and pay nothing more, if it is within the agreed miles and in fair condition; or part-exchange it for another car (<a href="https://www.moneyhelper.org.uk/en/everyday-money/buying-and-running-a-car/financing-buying-car-personal-contract-purchase-pcp">MoneyHelper, Personal Contract Purchase</a>).',
        { term: 'The <dfn>equity</dfn> in the car at the end is what it is worth, less the balloon still to pay. When the car is worth less than the balloon, the gap is <dfn>negative equity</dfn>.' },
        'The two values below are invented, to show both cases; no one knows at the start what a car will be worth in four years.',
        { box: 'example', tag: 'Worked example: two end values', body: [
          { mb: [
            'Worth {{endHigh|gbp}}:',
            '  {{endHigh|gbp}} − {{balloon|gbp}}',
            '  = <span class="hl">{{equityHigh}}</span> equity',
            'Worth {{endLow|gbp}}:',
            '  {{balloon|gbp}} − {{endLow|gbp}}',
            '  = <span class="hl">{{shortLow}}</span> short'
          ] },
          { pln: 'Worth {{endHigh|gbp}}, the car has {{equityHigh}} of equity: sell it, or part-exchange it, and that sum is yours after the balloon is paid. Worth {{endLow|gbp}}, it is {{shortLow}} short of the balloon: handing it back costs nothing more, which is the point of the guarantee.' }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What is the {{balloon|gbp}} balloon worth today?',
              verdict: '{{pvb}}.',
              a: '{{balloon|gbp}}, discounted over {{n1|count}} months at the APR (its factor is {{Fb}}), is {{pvb}}.',
              think: '"Undo {{n1|count}} months of growth at the APR."'
            },
            {
              q: 'How much more interest does the PCP charge than the HP?',
              verdict: '{{more}}.',
              a: '{{pcpInterest}} − {{hpInterest}} = {{more}}.',
              think: '"PCP interest counts the balloon as paid back too."'
            },
            {
              q: 'The car ends up worth {{endHigh|gbp}}. What is the equity?',
              verdict: '{{equityHigh}}.',
              a: '{{endHigh|gbp}} − {{balloon|gbp}} = {{equityHigh}}.',
              think: '"Value less what I still owe."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'reading the lower PCP payment as a cheaper deal.', right: 'at the same APR the PCP charges {{more}} more interest here.' },
            { wrong: 'leaving the balloon out of what the PCP costs.', right: 'the total amount payable counts it: {{pcpTotal}} here.' },
            { wrong: 'treating the guaranteed minimum future value as what the car will be worth.', right: 'it is a floor set at the start; the real value may be higher or lower.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Balloon today = balloon',
            '  ÷ (one + APR) to (months ÷ twelve)',
            'Rest = loan − balloon today',
            'PCP payment = HP payment on rest',
            'PCP interest = payments',
            '  + balloon − loan',
            'Equity = value − balloon'
          ] }
        ] },
        { recap: [
          'Equity is the car\'s value less the balloon.',
          'If it is negative, handing the car back caps the loss.'
        ] }
      ]
    }
  ],

  tool: { name: 'carfinance', intro: 'Works out the HP or PCP payment, the total amount payable, the interest and the payment that reaches half the total, for any price, deposit, term, APR and final payment.' },

  practice: [
    { q: 'What is the {{balloon|gbp}} balloon, due in month {{n1|count}}, worth today?', answer: 'pvb', explain: '{{balloon|gbp}}, discounted over {{n1|count}} months at the APR (its factor is {{Fb}}), is {{pvb}}.' },
    { q: 'What is the PCP\'s monthly payment?', answer: 'P', explain: '{{restInt|gbp4}} × {{F}} ÷ {{G}} = {{P}}, where {{rest}} is the loan less the balloon\'s worth today.' },
    { q: 'How much lower is the PCP\'s payment than the HP\'s?', answer: 'lower', explain: '{{M}} − {{P}} = {{lower}}.' },
    { q: 'What interest does the PCP charge in all?', answer: 'pcpInterest', explain: '{{pcpRepaid}} + {{balloon|gbp}} − {{loan}} = {{pcpInterest}}.' },
    { q: 'The car ends up worth {{endLow|gbp}}. How far short of the balloon is it?', answer: 'shortLow', explain: '{{balloon|gbp}} − {{endLow|gbp}} = {{shortLow}}.' },
    { q: 'At the same APR, why does a PCP charge more interest than HP?', options: ['The balloon is owed, and charged interest, for the whole term', 'PCP rates are always higher', 'The option fee is larger'], answer: 'The balloon is owed, and charged interest, for the whole term', explain: 'The rate is the same; more is owed for longer, so more interest builds up.' }
  ]
};
