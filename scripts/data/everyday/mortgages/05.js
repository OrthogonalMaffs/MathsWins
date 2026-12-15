/* Mortgage maths, Module 5: rates that change.
 *
 * Content only. scripts/build-lessons.js turns this into
 * everyday/mortgages/module-5/index.html (a free series). Every rate here is a
 * supposition, stated as such: no real Bank Rate, tracker margin or lender's
 * standard variable rate is quoted, because they change.
 *
 * Rebuilt 15 Dec 2026 from the hand-written page (its Modules 4 and 5; the old
 * Module 5 was an in-page calculator, and the mortgage overpayment tool covers
 * it). Dropped: "Never sit on the SVR", "the single most impactful financial
 * decision most homeowners can make" (advice), the unsourced "1–2% higher", and
 * "fixed rates are almost always higher than the current variable rate". Its
 * 20-year £200,000 example at 4.5% and 6.5% (£1,265 against £1,491) reproduced;
 * here it is at the topic's 5% and a supposed 7%.
 */
'use strict';

var inputs = {
  loan: 200000, years: 25, owed: 200000, left: 20, deal: 0.05, svr: 0.07, base: 0.04, margin: 0.01,
  down: 0.005, up: 0.01, twelve: 12, whole: 1
};

function pay(rate, yrs, amount) {
  return 'pence(' + amount + ' * ' + rate + ' / twelve * exp(' + yrs + ' * twelve * ln(whole + ' + rate + ' / twelve)) / (exp(' + yrs + ' * twelve * ln(whole + ' + rate + ' / twelve)) - whole))';
}

var results = {
  nLeft: { is: 'left * twelve', as: 'count' },
  iDeal: { is: 'owed * deal / twelve', as: 'gbp4' },
  FDeal: { is: 'exp(nLeft * ln(whole + deal / twelve))', as: 'dec6' },
  GDeal: { is: 'FDeal - whole', as: 'dec6' },
  MDeal: { is: 'pence(iDeal * FDeal / GDeal)', as: 'gbpAbs', sign: 'positive' },
  iSvr: { is: 'owed * svr / twelve', as: 'gbp4' },
  FSvr: { is: 'exp(nLeft * ln(whole + svr / twelve))', as: 'dec6' },
  GSvr: { is: 'FSvr - whole', as: 'dec6' },
  MSvr: { is: 'pence(iSvr * FSvr / GSvr)', as: 'gbpAbs', sign: 'positive' },
  gapMonth: { is: 'MSvr - MDeal', as: 'gbpAbs', sign: 'positive' },
  gapYear: { is: 'gapMonth * twelve', as: 'gbpAbs', sign: 'positive' },
  tracker: { is: 'base + margin', as: 'pct1' },
  MTrack: { is: pay('(base + margin)', 'years', 'loan'), as: 'gbpAbs', sign: 'positive' },
  rateDown: { is: 'base - down + margin', as: 'pct1' },
  MDown: { is: pay('(base - down + margin)', 'years', 'loan'), as: 'gbpAbs', sign: 'positive' },
  rateUp: { is: 'base + up + margin', as: 'pct1' },
  MUp: { is: pay('(base + up + margin)', 'years', 'loan'), as: 'gbpAbs', sign: 'positive' },
  riseUp: { is: 'MUp - MTrack', as: 'gbpAbs', sign: 'positive' },
  riseShare: { is: 'riseUp / MTrack', as: 'pct1' }
};

module.exports = {
  course: 'mortgages',
  module: 5,
  title: 'Rates that change',
  sub: 'How a tracker rate follows another rate, what a change in it does to the payment, and what moving to a higher rate when a deal ends costs each month.',
  description: 'Tracker mortgages and reversion rates worked: what a 1-point rise does to a £200,000 payment, and what a supposed 7% rate costs against 5%.',
  next: 'That is the end of Mortgage maths. Compound interest and debt works out how interest grows on other borrowing.',

  inputs: inputs,
  results: results,

  problem: [
    'You owe {{owed|gbp}} with {{left}} years to go. Your deal at {{deal|pct0}} is ending, and suppose the rate it moves to is {{svr|pct0}}.',
    'How much more would you pay each month, and each year, at {{svr|pct0}}?',
    'By the end of this module you\'ll be able to work it out. (The answer is in section 2.)'
  ],
  one: 'A new rate gives a new payment, worked out by the same formula on what is still owed and the months left; a rise of a point or two can add a tenth or more to the payment.',
  outcomes: [
    'Work out a tracker rate from the rate it follows and its margin.',
    'Work out a new payment when the rate changes.',
    'Compare the monthly and yearly cost of two rates on the same balance.'
  ],
  why: 'Most mortgage rates last only a few years, so the rate, and with it the payment, changes several times over a mortgage. Knowing what a change does to the payment lets you check a lender\'s figures.',

  sections: [
    {
      title: 'Trackers',
      body: [
        'In this module every rate is a supposition, chosen to make the arithmetic plain. Real rates, margins and the rates deals end on vary by lender and over time.',
        { term: 'A <dfn>fixed rate</dfn> stays the same for a set number of years. A <dfn>tracker rate</dfn> follows another rate, usually the Bank of England\'s Bank Rate, plus a fixed <dfn>margin</dfn>, so the payment changes when that rate does.' },
        { box: 'example', tag: 'Worked example: a tracker', body: [
          { mb: [
            'Tracker: {{base|pct1}} + {{margin|pct1}} = <span class="hl">{{tracker}}</span>'
          ] },
          { pln: 'Suppose the rate it follows is {{base|pct1}} and the margin {{margin|pct1}}: the tracker rate is {{tracker}}. On the {{loan|gbp}}, {{years}}-year loan from Module 1, that is a payment of {{MTrack}}.' }
        ] },
        { table: {
          head: ['The followed rate', 'Tracker rate', 'Payment'],
          numeric: [1, 2],
          rows: [
            ['down {{down|pct1}}', '{{rateDown}}', '{{MDown}}'],
            ['as it is', '{{tracker}}', '{{MTrack}}'],
            ['up {{up|pct1}}', '{{rateUp}}', '{{MUp}}']
          ]
        } },
        { box: 'trap', tag: 'Trap question', body: [
          'The followed rate rises by {{up|pct1}}. Does the payment rise by {{up|pct1}}?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: by {{riseShare}}.</strong> {{MUp}} − {{MTrack}} = {{riseUp}}, and {{riseUp}} ÷ {{MTrack}} = {{riseShare}}. A rise of {{up|pct1}} on a {{tracker}} rate raises the interest part by far more than {{up|pct1}}, and early on most of the payment is interest.'
          ] } }
        ] },
        { recap: [
          'Tracker rate = the followed rate + the margin.',
          'A point on the rate here adds {{riseUp}} a month.'
        ] }
      ]
    },
    {
      title: 'When a deal ends',
      body: [
        { term: 'When a fixed or tracker deal ends, the loan usually moves to the lender\'s <dfn>standard variable rate</dfn>, which the lender sets and can change, unless a new deal is taken.' },
        'A rate change gives a new payment, worked by Module 1\'s formula on what is still owed and the months left.',
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Months left: {{left}} × {{twelve}} = {{nLeft|count}}',
            'At {{deal|pct0}}, factor:',
            '  {{whole}} + {{deal|pct0}} ÷ {{twelve}}, to the power {{nLeft|count}}',
            'Factor: {{FDeal}}',
            'Payment:',
            '  {{iDeal}} × {{FDeal}} ÷ {{GDeal}}',
            '  = {{MDeal}}',
            'At {{svr|pct0}}, factor:',
            '  {{whole}} + {{svr|pct0}} ÷ {{twelve}}, to the power {{nLeft|count}}',
            'Factor: {{FSvr}}',
            'Payment:',
            '  {{iSvr}} × {{FSvr}} ÷ {{GSvr}}',
            '  = {{MSvr}}',
            'More a month: {{MSvr}} − {{MDeal}}',
            '  = <span class="hl">{{gapMonth}}</span>',
            'A year: {{gapMonth}} × {{twelve}} = {{gapYear}}'
          ] },
          { pln: 'With {{owed|gbp}} owed over {{nLeft|count}} months, the payment is {{MDeal}} at {{deal|pct0}} and {{MSvr}} at {{svr|pct0}}: {{gapMonth}} more a month, {{gapYear}} more a year.' }
        ] },
        { box: 'think', body: [
          '"Same balance, same months left, two rates. Work each payment with the formula, then take one from the other."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What is the tracker rate if the followed rate is {{base|pct1}} and the margin {{margin|pct1}}?',
              verdict: '{{tracker}}.',
              a: '{{base|pct1}} + {{margin|pct1}} = {{tracker}}.',
              think: '"The margin is added on top."'
            },
            {
              q: 'How much more is the {{svr|pct0}} payment each month?',
              verdict: '{{gapMonth}}.',
              a: '{{MSvr}} − {{MDeal}} = {{gapMonth}}.',
              think: '"Two payments, same balance."'
            },
            {
              q: 'And each year?',
              verdict: '{{gapYear}}.',
              a: '{{gapMonth}} × {{twelve}} = {{gapYear}}.',
              think: '"Twelve months of it."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'thinking a point on the rate adds a point to the payment.', right: 'here it adds {{riseShare}}: {{riseUp}} a month.' },
            { wrong: 'working a new payment on the original loan and term.', right: 'use what is still owed and the months left.' },
            { wrong: 'treating a deal\'s rate as the rate for the whole term.', right: 'when the deal ends the rate, and the payment, change.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Tracker = followed rate + margin',
            'New payment: the payment formula',
            '  on what is owed, months left',
            'Cost of a rate = its payment',
            '  − the other payment'
          ] }
        ] },
        { recap: [
          'A new rate means a new payment on what is still owed.',
          'Here {{svr|pct0}} against {{deal|pct0}} costs {{gapYear}} a year.'
        ] }
      ]
    }
  ],

  practice: [
    { q: 'What is the payment on {{owed|gbp}} over {{left}} years at {{deal|pct0}}?', answer: 'MDeal', explain: '{{iDeal}} × {{FDeal}} ÷ {{GDeal}} = {{MDeal}}.' },
    { q: 'And at {{svr|pct0}}?', answer: 'MSvr', explain: '{{iSvr}} × {{FSvr}} ÷ {{GSvr}} = {{MSvr}}.' },
    { q: 'How much more is that each year?', answer: 'gapYear', explain: '({{MSvr}} − {{MDeal}}) × {{twelve}} = {{gapYear}}.' },
    { q: 'With the followed rate up {{up|pct1}}, what is the tracker payment on the {{loan|gbp}}, {{years}}-year loan?', answer: 'MUp', explain: 'At {{rateUp}} the formula gives {{MUp}}.' },
    { q: 'Which rate changes when the rate it follows changes?', options: ['A tracker rate', 'A fixed rate', 'Neither'], answer: 'A tracker rate', explain: 'A tracker is the followed rate plus a fixed margin; a fixed rate stays the same for its set years.' }
  ]
};
