/* Inflation & real returns, Module 2: real returns.
 *
 * Content only. scripts/build-lessons.js turns this into
 * everyday/inflation/module-2/index.html (a free series). Every rate is a
 * supposition, stated as such.
 *
 * Rebuilt 15 Dec 2026 from the hand-written page. Its 4% against 3% example
 * (0.97% real) reproduces and is kept. Corrected: its "2022: savings ~1.5%, CPI
 * ~9%" example gave a real return of "−7.5%" (the subtraction shortcut); the
 * exact figure is −6.9%, now worked, and both rates are stated as suppositions,
 * not as 2022's. Its £10,000 over 20 years at "real 1%" was worked at 1%, not at
 * the 0.97% it had just derived. Dropped: "the invisible tax", "treading water
 * and building wealth", and the "What to do" box (advice).
 */
'use strict';

var inputs = {
  nom: 0.04, inf: 0.03, low: 0.015, high: 0.09, sum: 10000, years: 20, whole: 1
};

var results = {
  approx: { is: 'nom - inf', as: 'pct2' },
  ratio: { is: '(whole + nom) / (whole + inf)', as: 'dec6' },
  real: { is: 'ratio - whole', as: 'pct2' },
  lowRatio: { is: '(whole + low) / (whole + high)', as: 'dec6' },
  lowReal: { is: 'lowRatio - whole', as: 'pct1' },
  lowApprox: { is: 'low - high', as: 'pct1' },
  grownLow: { is: 'sum * (whole + low)', as: 'gbpAbs', sign: 'positive' },
  buysLow: { is: 'grownLow / (whole + high)', as: 'gbpAbs', sign: 'positive' },
  lossLow: { is: 'sum - buysLow', as: 'gbpAbs', sign: 'positive' },
  F: { is: 'exp(years * ln(ratio))', as: 'dec6' },
  realLong: { is: 'sum * F', as: 'gbpAbs', sign: 'positive' },
  nomLong: { is: 'sum * exp(years * ln(whole + nom))', as: 'gbpRound', sign: 'positive' }
};

module.exports = {
  course: 'inflation',
  module: 2,
  title: 'Real returns',
  sub: 'What savings really gain once prices are counted: the exact real return, the shortcut people use, and what a return below inflation does over a year and over twenty.',
  description: 'Real returns worked: 4% savings against a supposed 3% inflation, a return below inflation over a year, and £10,000 over 20 years in today\'s prices.',
  next: 'Module 3 finds the price rises that don\'t show on the shelf: smaller packs at the same price.',

  inputs: inputs,
  results: results,

  problem: [
    'Savings pay {{nom|pct0}} a year, and suppose prices rise {{inf|pct0}} a year.',
    'By how much does what your savings can buy really grow each year?',
    'By the end of this module you\'ll be able to work it out. (The answer is in section 1.)'
  ],
  one: 'The real return is how much more your money buys: one plus the return, divided by one plus inflation, less one.',
  outcomes: [
    'Work out a real return exactly, and by the shortcut.',
    'Work out what savings buy after a year when inflation beats the return.',
    'Work out what a sum is worth in today\'s prices after many years.'
  ],
  why: 'A rate that looks like a gain can be a loss in what the money buys; the real return is the figure that says which.',

  sections: [
    {
      title: 'Nominal and real',
      body: [
        'In this module every rate is a supposition, steady each year, and the return is left in.',
        { term: 'A <dfn>nominal return</dfn> is the rate paid in pounds. A <dfn>real return</dfn> is how much more those pounds will buy once prices have risen.' },
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Ratio: ({{whole}} + {{nom|pct0}}) ÷ ({{whole}} + {{inf|pct0}})',
            '  = {{ratio}}',
            'Real: {{ratio}} − {{whole}} = <span class="hl">{{real}}</span>',
            'Shortcut: {{nom|pct0}} − {{inf|pct0}} = {{approx}}'
          ] },
          { pln: 'What the savings buy grows by {{real}} a year. Subtracting the rates gives {{approx}}, close when both are small.' }
        ] },
        { recap: [
          'Real = (one + return) ÷ (one + inflation) − one.',
          'The shortcut, return − inflation, is close only for small rates.'
        ] }
      ]
    },
    {
      title: 'When inflation is higher',
      body: [
        { box: 'example', tag: 'Worked example: savings below inflation', body: [
          { mb: [
            'Real: ({{whole}} + {{low|pct1}}) ÷ ({{whole}} + {{high|pct0}}) − {{whole}}',
            '  = {{lowReal}}',
            'After a year: {{sum|gbp}} × ({{whole}} + {{low|pct1}})',
            '  = {{grownLow}}',
            'Buys: {{grownLow}} ÷ ({{whole}} + {{high|pct0}})',
            '  = {{buysLow}}',
            'Lost: {{sum|gbp}} − {{buysLow}} = <span class="hl">{{lossLow}}</span>'
          ] },
          { pln: 'Suppose savings pay {{low|pct1}} while prices rise {{high|pct0}}. {{sum|gbp}} becomes {{grownLow}}, but that buys only what {{buysLow}} bought a year before: {{lossLow}} less, a real return of {{lowReal}}.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'Savings pay {{low|pct1}} and prices rise {{high|pct0}}. Is the real return {{lowApprox}}?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: {{lowReal}}.</strong> Subtracting is only an approximation; with rates this far apart the exact figure, {{lowRatio}} − {{whole}}, differs noticeably.'
          ] } }
        ] },
        { recap: [
          'A return below inflation is a real loss.',
          'Here {{sum|gbp}} loses {{lossLow}} of buying power in a year.'
        ] }
      ]
    },
    {
      title: 'Over twenty years',
      body: [
        { box: 'example', tag: 'Worked example: £10,000 for 20 years', body: [
          { mb: [
            'Real factor:',
            '  {{ratio}}, to the power {{years}}',
            'Real factor: {{F}}',
            'In today\'s prices: {{sum|gbp}} × {{F}}',
            '  = <span class="hl">{{realLong}}</span>'
          ] },
          { pln: 'At {{nom|pct0}} for {{years}} years, {{sum|gbp}} grows to about {{nomLong}} in pounds, but with prices rising {{inf|pct0}} a year it buys what {{realLong}} buys today.' }
        ] },
        { box: 'think', body: [
          '"Two growth rates at once: my money\'s and prices\'. Dividing one by the other each year gives the growth that matters, and that compounds too."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What is the real return on {{nom|pct0}} with {{inf|pct0}} inflation?',
              verdict: '{{real}}.',
              a: '{{ratio}} − {{whole}} = {{real}}.',
              think: '"Divide, don\'t subtract."'
            },
            {
              q: 'At {{low|pct1}} with {{high|pct0}} inflation, what does {{sum|gbp}} buy after a year?',
              verdict: '{{buysLow}}.',
              a: '{{grownLow}} ÷ ({{whole}} + {{high|pct0}}) = {{buysLow}}.',
              think: '"Grow it, then deflate it."'
            },
            {
              q: 'What is {{sum|gbp}} after {{years}} years worth in today\'s prices?',
              verdict: '{{realLong}}.',
              a: '{{sum|gbp}} × {{F}} = {{realLong}}.',
              think: '"Compound the real rate."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'subtracting inflation from the return.', right: 'divide: {{lowReal}}, not {{lowApprox}}, at {{low|pct1}} and {{high|pct0}}.' },
            { wrong: 'counting a nominal gain as a gain.', right: '{{grownLow}} buys {{lossLow}} less than {{sum|gbp}} did.' },
            { wrong: 'quoting long-run growth in pounds of the future.', right: 'in today\'s prices {{sum|gbp}} becomes {{realLong}}, not {{nomLong}}.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Real = (one + return)',
            '  ÷ (one + inflation) − one',
            'Today\'s prices = sum × real factor',
            'Shortcut: return − inflation'
          ] }
        ] },
        { recap: [
          'Real growth compounds like any other.',
          'Quote long-run sums in today\'s prices.'
        ] }
      ]
    }
  ],

  practice: [
    { q: 'What is the real return on {{nom|pct0}} with {{inf|pct0}} inflation?', answer: 'real', explain: '{{ratio}} − {{whole}} = {{real}}.' },
    { q: 'At {{low|pct1}} and {{high|pct0}} inflation, what is the real return?', answer: 'lowReal', explain: '{{lowRatio}} − {{whole}} = {{lowReal}}.' },
    { q: 'How much buying power does {{sum|gbp}} lose in that year?', answer: 'lossLow', explain: '{{sum|gbp}} − {{buysLow}} = {{lossLow}}.' },
    { q: 'What is {{sum|gbp}} after {{years}} years at {{nom|pct0}} worth in today\'s prices?', answer: 'realLong', explain: '{{sum|gbp}} × {{F}} = {{realLong}}.' },
    { q: 'When is the shortcut "return minus inflation" closest?', options: ['When both rates are small', 'When inflation is high', 'Always exactly'], answer: 'When both rates are small', explain: 'Dividing and subtracting give nearly the same answer only when the rates are small.' }
  ]
};
