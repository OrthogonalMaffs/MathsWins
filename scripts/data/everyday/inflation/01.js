/* Inflation & real returns, Module 1: buying power.
 *
 * Content only. scripts/build-lessons.js turns this into
 * everyday/inflation/module-1/index.html (a free series). The 3% rate is a
 * supposition; the CPI index values are the ONS's (Consumer price inflation,
 * CPI index 2015 = 100: September 2021 112.4, September 2025 139.3, as in the
 * pay-rise article), and the 11.1% peak in the 12 months to October 2022 is
 * from the ONS bulletin Consumer price inflation, UK: October 2022.
 *
 * Rebuilt 15 Dec 2026 from the hand-written page. Its 3% figures (£134, £181,
 * £243; £74, £55, £41) reproduce and are kept. Dropped: its January 2021 to
 * January 2026 price path (no source given and not reproduced), "CPI January
 * 2026: 3.0%" (a figure that goes stale), and "designed operation of a healthy
 * economy" (a view, not arithmetic).
 */
'use strict';

var inputs = {
  price: 100, i: 0.03, y10: 10, y20: 20, y30: 30, whole: 1, cpi21: 112.4, cpi25: 139.3, peak: 0.111
};

function f(y) { return 'exp(' + y + ' * ln(whole + i))'; }

var results = {
  F10: { is: f('y10'), as: 'dec6' },
  cost10: { is: 'price * F10', as: 'gbpAbs', sign: 'positive' },
  buys10: { is: 'price / F10', as: 'gbpAbs', sign: 'positive' },
  cost20: { is: 'price * ' + f('y20'), as: 'gbpRound' },
  buys20: { is: 'price / ' + f('y20'), as: 'gbpRound' },
  cost30: { is: 'price * ' + f('y30'), as: 'gbpRound' },
  buys30: { is: 'price / ' + f('y30'), as: 'gbpRound' },
  lost10: { is: 'whole - whole / F10', as: 'pct0', sign: 'positive' },
  rise: { is: 'cpi25 / cpi21 - whole', as: 'pct1' },
  basket: { is: 'price * cpi25 / cpi21', as: 'gbpAbs', sign: 'positive' }
};

module.exports = {
  course: 'inflation',
  module: 1,
  title: 'Buying power',
  sub: 'What a steady rate of inflation does to prices and to what a pound buys, and what the ONS\'s price index says happened from 2021 to 2025.',
  description: 'Inflation worked: what £100 buys after 10, 20 and 30 years at a supposed 3%, and UK prices from September 2021 to September 2025 from the ONS index.',
  next: 'Module 2 sets inflation against what savings earn: the real return.',

  inputs: inputs,
  results: results,

  problem: [
    'Something costs {{price|gbp}} today. Suppose prices rise a steady {{i|pct0}} a year.',
    'What will it cost in {{y10}} years, and how much of it will today\'s {{price|gbp}} buy then?',
    'By the end of this module you\'ll be able to work it out. (The answer is in section 1.)'
  ],
  one: 'Inflation compounds like interest, so prices grow by a factor and a fixed sum of money buys less by the same factor.',
  outcomes: [
    'Work out a future price at a steady rate of inflation.',
    'Work out what a sum of money will buy after some years.',
    'Work out how much prices rose between two dates from a price index.'
  ],
  why: 'Cash kept for years, a salary that doesn\'t rise, or a fixed pension all buy less as prices rise; the arithmetic shows how much less.',

  sections: [
    {
      title: 'Prices grow by a factor',
      body: [
        { term: '<dfn>Inflation</dfn> is the rise in prices over a year, as a share of what they were. <dfn>Buying power</dfn> is what a sum of money will buy.' },
        'In this module a steady rate of inflation is a supposition; real inflation changes from month to month.',
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Factor:',
            '  {{whole}} + {{i|pct0}}, to the power {{y10}}',
            'Factor: {{F10}}',
            'Costs then: {{price|gbp}} × {{F10}}',
            '  = <span class="hl">{{cost10}}</span>',
            'Buys then: {{price|gbp}} ÷ {{F10}}',
            '  = <span class="hl">{{buys10}}</span>'
          ] },
          { pln: 'In {{y10}} years the same thing costs {{cost10}}, and today\'s {{price|gbp}} buys what {{buys10}} buys today: {{lost10}} less.' }
        ] },
        { table: {
          head: ['After', 'Costs', 'Today\'s {{price|gbp}} buys'],
          numeric: [1, 2],
          rows: [
            ['{{y10}} years', '{{cost10}}', '{{buys10}}'],
            ['{{y20}} years', '{{cost20}}', '{{buys20}}'],
            ['{{y30}} years', '{{cost30}}', '{{buys30}}']
          ]
        } },
        { recap: [
          'Future price = price × factor.',
          'What money buys = money ÷ factor.'
        ] }
      ]
    },
    {
      title: 'From a price index',
      body: [
        { term: 'A <dfn>price index</dfn> tracks the cost of a fixed basket of goods and services. The ONS\'s Consumer Prices Index (CPI) is set to 100 for 2015; the rise between two dates is the later value ÷ the earlier one, less one.' },
        { box: 'example', tag: 'Worked example: September 2021 to September 2025', body: [
          { mb: [
            'Rise: {{cpi25|dec1}} ÷ {{cpi21|dec1}} − {{whole}}',
            '  = <span class="hl">{{rise}}</span>',
            'A basket: {{price|gbp}} × {{cpi25|dec1}} ÷ {{cpi21|dec1}}',
            '  = {{basket}}'
          ] },
          { pln: 'The CPI was {{cpi21|dec1}} in September 2021 and {{cpi25|dec1}} in September 2025 (ONS), so prices rose {{rise}}: shopping that cost {{price|gbp}} cost {{basket}}. In the twelve months to October 2022 alone, prices rose {{peak|pct1}}, the highest rate in the ONS\'s series, which starts in 1997.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'Inflation falls from {{peak|pct1}} to {{i|pct0}}. Are prices now falling?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: they are still rising, by {{i|pct0}} a year.</strong> A lower rate means prices rise more slowly; they fall only when the rate is below nought.'
          ] } }
        ] },
        { box: 'think', body: [
          '"An index on its own means little. What matters is the ratio of two values: how much more the same basket costs."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'At {{i|pct0}} a year, what does {{price|gbp}} of goods cost in {{y10}} years?',
              verdict: '{{cost10}}.',
              a: '{{price|gbp}} × {{F10}} = {{cost10}}.',
              think: '"Price times the factor."'
            },
            {
              q: 'And what does today\'s {{price|gbp}} buy then?',
              verdict: '{{buys10}}.',
              a: '{{price|gbp}} ÷ {{F10}} = {{buys10}}.',
              think: '"Money divided by the factor."'
            },
            {
              q: 'By how much did UK prices rise from September 2021 to September 2025?',
              verdict: '{{rise}}.',
              a: '{{cpi25|dec1}} ÷ {{cpi21|dec1}} − {{whole}} = {{rise}}.',
              think: '"Later over earlier, less one."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'adding a year\'s inflation once for each year.', right: 'it compounds: {{price|gbp}} becomes {{cost10}} in {{y10}} years at {{i|pct0}}.' },
            { wrong: 'thinking falling inflation means falling prices.', right: 'it means prices rise more slowly.' },
            { wrong: 'subtracting index values to get a rise.', right: 'divide: {{cpi25|dec1}} ÷ {{cpi21|dec1}} − one = {{rise}}.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Factor = (one + inflation) to years',
            'Future price = price × factor',
            'Buys = money ÷ factor',
            'Rise = later index ÷ earlier − one'
          ] }
        ] },
        { recap: [
          'An index gives the rise between any two dates.',
          'Prices rose {{rise}} from September 2021 to September 2025.'
        ] }
      ]
    }
  ],

  practice: [
    { q: 'At {{i|pct0}} a year, what does {{price|gbp}} of goods cost in {{y10}} years?', answer: 'cost10', explain: '{{price|gbp}} × {{F10}} = {{cost10}}.' },
    { q: 'What does today\'s {{price|gbp}} buy in {{y10}} years?', answer: 'buys10', explain: '{{price|gbp}} ÷ {{F10}} = {{buys10}}.' },
    { q: 'By how much did the CPI rise from September 2021 to September 2025?', answer: 'rise', explain: '{{cpi25|dec1}} ÷ {{cpi21|dec1}} − {{whole}} = {{rise}}.' },
    { q: 'Inflation falls from one year to the next but stays above nought. What do prices do?', options: ['Rise, more slowly', 'Fall', 'Stay the same'], answer: 'Rise, more slowly', explain: 'Any positive rate is a rise; a lower rate is a slower rise.' }
  ]
};
