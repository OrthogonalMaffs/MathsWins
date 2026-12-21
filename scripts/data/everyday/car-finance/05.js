/* Car finance maths, Module 5: comparing deals.
 *
 * Content only. scripts/build-lessons.js turns this into
 * everyday/car-finance/module-5/index.html (a free series).
 *
 * Written 21 Dec 2026 (Q73), with the example car of Modules 1 to 4
 * (invented), the PCP's final payment a month after the 48th payment (Jon,
 * 21 Dec 2026), an invented value of £8,000 after four years, a five-year HP
 * and a PCP with a £10,000 balloon to show what a longer term or a bigger
 * balloon does. The payments are the engine's payment() and
 * paymentWithBalloon() (scripts/test-money-engine.js). The topic teaches the
 * arithmetic and leaves the choice to the reader; no product, lender or
 * dealer is named.
 */
'use strict';

var inputs = {
  price: 18000, deposit: 2000, apr: 0.099, years: 4, twelve: 12, whole: 1, fee: 10,
  balloon: 7500, endValue: 8000, years5: 5, balloon2: 10000
};

var results = {
  loan: { is: 'price - deposit', as: 'gbp' },
  n: { is: 'years * twelve', as: 'count' },
  n1: { is: 'n + whole', as: 'count' },
  n60: { is: 'years5 * twelve', as: 'count' },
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
  hpInterest: { is: 'hpRepaid - loan', as: 'gbpAbs', sign: 'positive' },
  pcpRepaid: { is: 'P * n', as: 'gbpAbs', sign: 'positive' },
  pcpTotal: { is: 'deposit + pcpRepaid + balloon + fee', as: 'gbpAbs', sign: 'positive' },
  pcpInterest: { is: 'pcpRepaid + balloon - loan', as: 'gbpAbs', sign: 'positive' },
  hpNet: { is: 'hpTotal - endValue', as: 'gbpAbs', sign: 'positive' },
  keepNet: { is: 'pcpTotal - endValue', as: 'gbpAbs', sign: 'positive' },
  handBack: { is: 'deposit + pcpRepaid', as: 'gbpAbs', sign: 'positive' },
  cashNet: { is: 'price - endValue', as: 'gbpAbs', sign: 'positive' },
  keepMore: { is: 'keepNet - hpNet', as: 'gbpAbs', sign: 'positive' },
  F5: { is: 'exp(years5 * ln(whole + apr))', as: 'dec6' },
  G5: { is: 'F5 - whole', as: 'dec6' },
  M60: { is: 'pence(interest1 * F5 / G5)', as: 'gbpAbs', sign: 'positive' },
  int60: { is: 'M60 * n60 - loan', as: 'gbpAbs', sign: 'positive' },
  rep60: { is: 'M60 * n60', as: 'gbpAbs', sign: 'positive' },
  lower60: { is: 'M - M60', as: 'gbpAbs', sign: 'positive' },
  more60: { is: 'int60 - hpInterest', as: 'gbpAbs', sign: 'positive' },
  pvb2: { is: 'balloon2 / Fb', as: 'gbpAbs', sign: 'positive' },
  rest2: { is: 'loan - pvb2', as: 'gbpAbs', sign: 'positive' },
  rest2Int: { is: 'rest2 * i', as: 'gbpAbs', sign: 'positive' },
  P2: { is: 'pence(rest2Int * F / G)', as: 'gbpAbs', sign: 'positive' },
  rep2: { is: 'P2 * n', as: 'gbpAbs', sign: 'positive' },
  pcpInterest2: { is: 'rep2 + balloon2 - loan', as: 'gbpAbs', sign: 'positive' },
  lower2: { is: 'P - P2', as: 'gbpAbs', sign: 'positive' },
  more2: { is: 'pcpInterest2 - pcpInterest', as: 'gbpAbs', sign: 'positive' }
};

module.exports = {
  course: 'car-finance',
  module: 5,
  title: 'Comparing deals',
  sub: 'Why the monthly payment is not the cost, the net cost of each way to have the example car for four years, and what a longer term or a bigger balloon does.',
  description: 'Comparing car finance: the net cost of HP, PCP and cash over four years, and how a longer term or a bigger balloon lowers the payment and raises interest.',
  next: 'That is the last module of Car finance maths. The topic page lists all five.',

  inputs: inputs,
  results: results,

  problem: [
    'You can have the example {{price|gbp}} car for four years on HP at {{M}} a month, or on a PCP at {{P}} a month and then pay the balloon, or hand it back.',
    'Which costs least over the four years, once what you own at the end is counted?',
    'By the end of this module you\'ll be able to work it out. (The answer is in section 1.)'
  ],
  one: 'The cost of a deal is what you pay less what you own at the end; a lower monthly payment usually comes from a longer term or a bigger balloon, and both mean more interest.',
  outcomes: [
    'Work out the net cost of a deal over its term.',
    'Compare HP, PCP and cash by net cost.',
    'Show what a longer term or a bigger balloon does to the payment and the interest.'
  ],
  why: 'Car finance is sold by the monthly payment. Two deals with different payments can cost the same, and the deal with the lower payment can cost more.',

  sections: [
    {
      title: 'Net cost over four years',
      body: [
        { term: 'The <dfn>net cost</dfn> of having a car for a time is everything you pay, less what the car is worth to you at the end if you own it.' },
        'In this module we assume the car is worth {{endValue|gbp}} after four years, an invented figure, the same whichever way it was paid for. We also leave aside the month between the last monthly payment and the balloon, and what the money could have earned elsewhere.',
        { box: 'example', tag: 'Worked example: four ways, net', body: [
          { mb: [
            'Cash: {{price|gbp}} − {{endValue|gbp}}',
            '  = {{cashNet}}',
            'HP: {{hpTotal}} − {{endValue|gbp}}',
            '  = <span class="hl">{{hpNet}}</span>',
            'PCP, keep: {{pcpTotal}} − {{endValue|gbp}}',
            '  = <span class="hl">{{keepNet}}</span>',
            'PCP, hand back:',
            '  {{deposit|gbp}} + {{pcpRepaid}}',
            '  = <span class="hl">{{handBack}}</span>'
          ] },
          { pln: 'Paying cash costs {{cashNet}} over four years: what the car loses. HP costs {{hpNet}}, and the PCP {{keepNet}} if you pay the balloon and keep the car, {{keepMore}} more than HP. Handed back, the PCP costs {{handBack}} and leaves you with no car, because a car worth {{endValue|gbp}} is given up to avoid a {{balloon|gbp}} balloon.' }
        ] },
        { box: 'think', body: [
          '"What do I pay, and what do I have at the end? Same car, same value at the end, so the differences are the interest and the fees."'
        ] },
        { recap: [
          'Net cost = what you pay − what you own at the end.',
          'Here: cash {{cashNet}}, HP {{hpNet}}, PCP kept {{keepNet}}.'
        ] }
      ]
    },
    {
      title: 'A longer term',
      body: [
        'Spread the same {{loan}} over {{years5}} years instead of {{years}}, at the same APR, and each payment is smaller; but the loan is owed for longer, so more interest builds up.',
        { box: 'example', tag: 'Worked example: HP over {{years5}} years', body: [
          { mb: [
            'Factor:',
            '  ({{whole}} + {{apr|pct1}}) to the power {{years5}}',
            'Factor: {{F5}}',
            'Less one: {{F5}} − {{whole}} = {{G5}}',
            'Payment:',
            '  {{interest1|gbp4}} × {{F5}} ÷ {{G5}}',
            '  = <span class="hl">{{M60}}</span>',
            'Interest: {{M60}} × {{n60|count}} − {{loan}}',
            '  = {{int60}}',
            'More: {{int60}} − {{hpInterest}}',
            '  = {{more60}}'
          ] },
          { pln: 'Over {{years5}} years the payment falls by {{lower60}} to {{M60}}, and the interest rises by {{more60}} to {{int60}}.' }
        ] },
        { recap: [
          'A longer term: a lower payment, more interest.',
          'Here {{lower60}} a month less costs {{more60}} more.'
        ] }
      ]
    },
    {
      title: 'A bigger balloon',
      body: [
        'Raise the PCP\'s balloon from {{balloon|gbp}} to {{balloon2|gbp}}, at the same APR and term. More of the loan is left to the end, so the payments fall, and more is owed for the whole term, so the interest rises.',
        { box: 'example', tag: 'Worked example: a {{balloon2|gbp}} balloon', body: [
          { mb: [
            'Worth today:',
            '  {{balloon2|gbp}} ÷ balloon\'s factor',
            '  = {{pvb2}}',
            'Rest: {{loan}} − {{pvb2}} = {{rest2}}',
            'First month\'s interest on it:',
            '  {{rest2}} × monthly rate',
            '  = {{rest2Int|gbp4}}',
            'Payment:',
            '  {{rest2Int|gbp4}} × {{F}} ÷ {{G}}',
            '  = <span class="hl">{{P2}}</span>',
            'Interest:',
            '  {{rep2}} + {{balloon2|gbp}} − {{loan}}',
            '  = {{pcpInterest2}}'
          ] },
          { pln: 'With a {{balloon2|gbp}} balloon the payment falls by {{lower2}} to {{P2}}, and the interest rises by {{more2}} to {{pcpInterest2}}.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'Deal A is {{M}} a month; deal B, for the same car, is {{P2}} a month. Is B cheaper?',
          { details: { summary: 'Show the answer', body: [
            '<strong>Not by that alone.</strong> B is the PCP with a {{balloon2|gbp}} balloon: its interest is {{pcpInterest2}} against A\'s {{hpInterest}}. Compare the total amount payable, the APR, the balloon and what you will own at the end.'
          ] } }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What is the net cost of the HP over four years, at an end value of {{endValue|gbp}}?',
              verdict: '{{hpNet}}.',
              a: '{{hpTotal}} − {{endValue|gbp}} = {{hpNet}}.',
              think: '"Everything I paid, less what the car is worth."'
            },
            {
              q: 'How much more interest does the {{years5}}-year HP charge?',
              verdict: '{{more60}}.',
              a: '{{int60}} − {{hpInterest}} = {{more60}}.',
              think: '"Same rate, owed for longer."'
            },
            {
              q: 'By how much does the {{balloon2|gbp}} balloon lower the PCP payment?',
              verdict: '{{lower2}}.',
              a: '{{P}} − {{P2}} = {{lower2}}.',
              think: '"More is left to the end, so less each month."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'choosing the deal with the lowest monthly payment.', right: 'compare net costs: the PCP kept costs {{keepMore}} more than the HP here.' },
            { wrong: 'stretching the term to make a payment affordable without counting the interest.', right: 'one more year adds {{more60}} here.' },
            { wrong: 'forgetting that handing a PCP car back leaves you with no car.', right: 'its net cost is everything paid: {{handBack}} here.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Net cost = total paid',
            '  − value owned at the end',
            'Longer term: lower payment,',
            '  more interest',
            'Bigger balloon: lower payment,',
            '  more interest'
          ] }
        ] },
        { recap: [
          'The payment is not the cost: compare net costs.',
          'Lower payments usually mean more interest.'
        ] }
      ]
    }
  ],

  practice: [
    { q: 'What is the net cost of paying cash, at an end value of {{endValue|gbp}}?', answer: 'cashNet', explain: '{{price|gbp}} − {{endValue|gbp}} = {{cashNet}}.' },
    { q: 'What is the net cost of the PCP if you pay the balloon and keep the car?', answer: 'keepNet', explain: '{{pcpTotal}} − {{endValue|gbp}} = {{keepNet}}.' },
    { q: 'What does the PCP cost if you hand the car back?', answer: 'handBack', explain: '{{deposit|gbp}} + {{pcpRepaid}} = {{handBack}}, with no car at the end.' },
    { q: 'What is the HP payment over {{years5}} years?', answer: 'M60', explain: '{{interest1|gbp4}} × {{F5}} ÷ {{G5}} = {{M60}}.' },
    { q: 'What interest does the PCP with a {{balloon2|gbp}} balloon charge?', answer: 'pcpInterest2', explain: '{{rep2}} + {{balloon2|gbp}} − {{loan}} = {{pcpInterest2}}.' },
    { q: 'Two deals for the same car: which comparison tells you which costs less?', options: ['Total paid less what you own at the end', 'The monthly payment', 'The deposit'], answer: 'Total paid less what you own at the end', explain: 'The monthly payment falls with a longer term or a bigger balloon, both of which add interest; only the net cost counts everything.' }
  ]
};
