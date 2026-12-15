/* UK tax maths, Module 2: where the marginal rate jumps.
 *
 * Content only. scripts/build-lessons.js turns this into
 * everyday/tax/module-2/index.html (free series; .claude/rules/lesson-standard.md).
 * Every tax and benefit figure is named by path into /assets/tax-rates.js.
 * Child Benefit is a year of 52 weekly payments, as /tools/child-benefit/
 * works it.
 *
 * Rebuilt 15 Dec 2026. Jon's decision (15 Dec): the High Income Child Benefit
 * Charge joins the personal allowance taper here. The old page's figures for
 * the taper reproduced; it mixed 60% (income tax) and 62% (with NI) without
 * saying which, and called a pension contribution in the band a "62% return";
 * both are put right, and how pension relief works moves to Pension maths.
 */
'use strict';

var inputs = {
  cbInc: 70000, highInc: 110000, weeks: 52, two: 2, whole: 1, hundred: 100
};

var results = {
  // The Child Benefit charge
  cbYear: { is: '(eldest + other) * weeks', as: 'gbpAbs', sign: 'positive' },
  cbWidth: { is: 'hicbcTo - hicbcFrom', as: 'gbp' },
  cbStep: { is: 'cbWidth / hundred', as: 'gbp', sign: 'positive' },
  cbStepPct: { is: 'whole / hundred', as: 'pct0' },
  cbOver: { is: 'cbInc - hicbcFrom', as: 'gbp', sign: 'positive' },
  cbCharge: { is: 'cbYear * cbOver / cbWidth', as: 'gbpAbs', sign: 'positive' },
  cbTax: { is: 'cbOver * higher', as: 'gbp' },
  cbNI: { is: 'cbOver * niUpper', as: 'gbp' },
  cbCost: { is: 'cbTax + cbNI + cbCharge', as: 'gbpAbs', sign: 'positive' },
  cbRate: { is: 'cbCost / cbOver', as: 'pct1' },
  cbKept: { is: 'cbOver - cbCost', as: 'gbpAbs', sign: 'positive' },
  // The personal allowance taper
  extra: { is: 'highInc - taperFrom', as: 'gbp', sign: 'positive' },
  paLost: { is: 'extra / two', as: 'gbp' },
  paLeft: { is: 'pa - paLost', as: 'gbp' },
  taxOnExtra: { is: 'extra * higher', as: 'gbp' },
  taxOnLost: { is: 'paLost * higher', as: 'gbp' },
  niOnExtra: { is: 'extra * niUpper', as: 'gbp' },
  taperCost: { is: 'taxOnExtra + taxOnLost + niOnExtra', as: 'gbp' },
  taperIT: { is: '(taxOnExtra + taxOnLost) / extra', as: 'pct0' },
  taperRate: { is: 'taperCost / extra', as: 'pct0' },
  taperKept: { is: 'extra - taperCost', as: 'gbp' },
  taperEnd: { is: 'taperFrom + pa * two', as: 'gbp' },
  // The usual higher-rate case, for comparison
  usual: { is: 'higher + niUpper', as: 'pct0' },
  usualKept: { is: 'extra * (whole - usual)', as: 'gbp' }
};

module.exports = {
  course: 'tax',
  module: 2,
  title: 'Where the rate jumps',
  sub: 'The two places where the rate on the next pound jumps far above the usual higher rate: the High Income Child Benefit Charge, and the taper of the personal allowance.',
  description: 'The two jumps in the UK marginal tax rate: the High Income Child Benefit Charge from £60,000 and the personal allowance taper from £100,000, worked.',
  next: 'Module 3 works through Scotland\'s six income tax bands, and finds the salary at which a Scottish taxpayer starts paying more than one elsewhere in the UK.',
  taxYear: '2026/27',
  tax: {
    pa: 'incomeTax.personalAllowance', taperFrom: 'incomeTax.taperFrom', additionalFrom: 'incomeTax.additionalFrom',
    higher: 'incomeTax.higher', additional: 'incomeTax.additional', niUpper: 'employeeNI.upper',
    hicbcFrom: 'childBenefit.hicbcFrom', hicbcTo: 'childBenefit.hicbcTo', eldest: 'childBenefit.eldest', other: 'childBenefit.other'
  },

  inputs: inputs,
  results: results,

  problem: [
    'Two higher-rate taxpayers each get a {{extra}} pay rise. Alex goes from {{hicbcFrom|gbp}} to {{cbInc|gbp}}, and the family claims Child Benefit for two children. Sam goes from {{taperFrom|gbp}} to {{highInc|gbp}}.',
    'Module 1 says a higher-rate taxpayer keeps {{usualKept}} of a {{extra}} rise. How much does each of them actually keep?',
    'By the end of this module you\'ll be able to work it out. (The answers are in section 3.)'
  ],
  one: 'Between {{hicbcFrom|gbp}} and {{hicbcTo|gbp}} the Child Benefit charge, and between {{taperFrom|gbp}} and {{taperEnd}} the loss of the personal allowance, add to the tax on each extra pound, so the marginal rate there is far above the {{usual}} of the higher rate.',
  outcomes: [
    'Work out the High Income Child Benefit Charge at any income.',
    'Work out how much personal allowance is left above {{taperFrom|gbp}}.',
    'Work out the marginal rate inside each of the two bands.',
    'Explain what lowers adjusted net income, and why that matters in these bands.'
  ],
  why: 'These two bands are where a pay rise, a bonus or a pension contribution changes your take-home pay most for each pound, and where people are most often surprised by a tax bill.',

  sections: [
    {
      title: 'The Child Benefit charge',
      body: [
        'In this module we take an employee in England, Wales or Northern Ireland in the {tax year} tax year, as in Module 1.',
        { term: '<dfn>Adjusted net income</dfn> is your taxable income less certain deductions, such as pension contributions that get tax relief and Gift Aid donations. Both bands in this module are measured on it.' },
        { term: 'The <dfn>High Income Child Benefit Charge</dfn> is an extra income tax charge on a Child Benefit claim when the higher earner in the household has adjusted net income above {{hicbcFrom|gbp}}. It takes back {{cbStepPct}} of the year\'s Child Benefit for each full {{cbStep}} above {{hicbcFrom|gbp}}, so all of it by {{hicbcTo|gbp}}.' },
        'Child Benefit is paid weekly: {{eldest|gbpAbs}} for the eldest child and {{other|gbpAbs}} for each other child. Here we take a year as {{weeks}} weeks.',
        { box: 'example', tag: 'Worked example: Alex at £70,000', body: [
          { mb: [
            'Benefit a year:',
            '  ({{eldest|gbpAbs}} + {{other|gbpAbs}}) × {{weeks}}',
            '  = {{cbYear}}',
            'Over: {{cbInc|gbp}} − {{hicbcFrom|gbp}} = {{cbOver}}',
            'Charge:',
            '  {{cbYear}} × {{cbOver}} ÷ {{cbWidth}}',
            '  = <span class="hl">{{cbCharge}}</span>'
          ] },
          { pln: 'Two children bring {{cbYear}} a year. Alex is {{cbOver}} into the {{cbWidth}} band, so the charge takes back that share of the benefit: {{cbCharge}}.' }
        ] },
        { wonder: {
          title: 'Does the charge depend on what the household earns together?',
          body: [
            'No. It depends on the adjusted net income of whichever partner\'s is higher. Two partners on {{hicbcFrom|gbp}} each pay no charge; one on {{cbInc|gbp}} with a partner earning nothing pays {{cbCharge}}.'
          ]
        } },
        { recap: [
          'The charge takes back the benefit in step with income from {{hicbcFrom|gbp}} to {{hicbcTo|gbp}}.',
          'It is measured on the higher earner\'s adjusted net income.'
        ] }
      ]
    },
    {
      title: 'The personal allowance taper',
      body: [
        { term: 'Above {{taperFrom|gbp}} of adjusted net income, the personal allowance is reduced by £1 for every £2 of income over {{taperFrom|gbp}}. This is the <dfn>taper</dfn>. It is all gone at {{taperEnd}}.' },
        { box: 'example', tag: 'Worked example: Sam at £110,000', body: [
          { mb: [
            'Over: {{highInc|gbp}} − {{taperFrom|gbp}} = {{extra}}',
            'Allowance lost: {{extra}} ÷ {{two}} = {{paLost}}',
            'Left: {{pa|gbp}} − {{paLost}} = {{paLeft}}',
            'All gone at:',
            '  {{taperFrom|gbp}} + {{pa|gbp}} × {{two}} = {{taperEnd}}'
          ] },
          { pln: 'At {{highInc|gbp}}, Sam has lost {{paLost}} of the allowance and has {{paLeft}} left. The allowance runs out at {{taperEnd}}, which is where the additional rate begins.' }
        ] },
        { box: 'met', body: [
          'It is like a discount that shrinks as you spend: above a certain bill, each extra £2 you spend takes £1 off the discount. Every extra pound costs its own price and also loses you some discount.'
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'Is {{additional|pct0}}, the additional rate above {{additionalFrom|gbp}}, the highest rate of income tax on the next pound?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: in the taper, it is {{taperIT}}.</strong> Each extra pound is taxed at {{higher|pct0}}, and it also makes 50p of allowance taxable at {{higher|pct0}}.'
          ] } }
        ] },
        { recap: [
          'Above {{taperFrom|gbp}}, every £2 of income removes £1 of allowance.',
          'The allowance is gone at {{taperEnd}}.'
        ] }
      ]
    },
    {
      title: 'The rate on the next pound',
      body: [
        { box: 'example', tag: 'Worked example: Alex\'s rise', body: [
          { mb: [
            'Tax: {{cbOver}} × {{higher|pct0}} = {{cbTax}}',
            'NI: {{cbOver}} × {{niUpper|pct0}} = {{cbNI}}',
            'Lost: {{cbTax}} + {{cbNI}} + {{cbCharge}}',
            '  = {{cbCost}}',
            'Rate: {{cbCost}} ÷ {{cbOver}} = <span class="hl">{{cbRate}}</span>'
          ] },
          { pln: 'Of Alex\'s {{cbOver}} rise, income tax, NI and the charge take {{cbCost}}: a marginal rate of {{cbRate}}. Alex keeps {{cbKept}}. With more children, the benefit is larger and so is the rate.' }
        ] },
        { box: 'example', tag: 'Worked example: Sam\'s rise', body: [
          { mb: [
            'Tax on the rise:',
            '  {{extra}} × {{higher|pct0}} = {{taxOnExtra}}',
            'Tax on lost allowance:',
            '  {{paLost}} × {{higher|pct0}} = {{taxOnLost}}',
            'NI: {{extra}} × {{niUpper|pct0}} = {{niOnExtra}}',
            'Lost: {{taxOnExtra}} + {{taxOnLost}} + {{niOnExtra}}',
            '  = {{taperCost}}',
            'Rate: {{taperCost}} ÷ {{extra}} = <span class="hl">{{taperRate}}</span>'
          ] },
          { pln: 'Sam loses {{taperCost}} of the {{extra}} rise: {{taperIT}} in income tax and {{taperRate}} with NI. Sam keeps {{taperKept}}.' }
        ] },
        { box: 'think', body: [
          '"Is my adjusted net income inside one of the two bands? If so, the next pound costs more than the usual {{usual}}: work out what it adds to the tax and to the charge, or what allowance it takes away."'
        ] },
        'Anything that lowers adjusted net income, such as a pension contribution with tax relief or a Gift Aid donation, lowers the charge or restores allowance by the same rules, so in these bands it saves at the same high rate. How pension tax relief is given is in <a href="/everyday/pensions/module-1/">Pension maths, Module 1</a>; how salary sacrifice works, in <a href="/learn/salary-sacrifice-explained/">Salary sacrifice explained</a>.',
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'How much personal allowance is left at {{highInc|gbp}}?',
              verdict: '{{paLeft}}.',
              a: '{{pa|gbp}} − {{extra}} ÷ {{two}} = {{paLeft}}.',
              think: '"Half the excess comes off."'
            },
            {
              q: 'What is the marginal rate, income tax and NI together, in the taper?',
              verdict: '{{taperRate}}.',
              a: '{{taperCost}} ÷ {{extra}} = {{taperRate}}.',
              think: '"Forty, plus forty on the half, plus two."'
            },
            {
              q: 'Alex has two children. What does the charge take at {{cbInc|gbp}}?',
              verdict: '{{cbCharge}}.',
              a: '{{cbYear}} × {{cbOver}} ÷ {{cbWidth}} = {{cbCharge}}.',
              think: '"Halfway through the band, half the benefit."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'the additional rate is the highest marginal rate.', right: 'the taper gives {{taperIT}} in income tax alone.' },
            { wrong: 'the Child Benefit charge depends on household income.', right: 'it depends on the higher earner\'s adjusted net income.' },
            { wrong: 'quoting {{taperIT}} and {{taperRate}} as if they were the same.', right: '{{taperIT}} is income tax alone; {{taperRate}} includes NI.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Charge = benefit × over ÷ {{cbWidth}}',
            'Allowance = {{pa|gbp}} − over ÷ {{two}}',
            'Allowance gone at {{taperEnd}}',
            'Next-pound rate = all it costs ÷ rise'
          ] }
        ] },
        { recap: [
          'In these two bands, count everything a rise changes.',
          'Lowering adjusted net income works at the same high rate.'
        ] }
      ]
    }
  ],

  practice: [
    { q: 'What is a year\'s Child Benefit for two children?', answer: 'cbYear', explain: '({{eldest|gbpAbs}} + {{other|gbpAbs}}) × {{weeks}} = {{cbYear}}.' },
    { q: 'What is the Child Benefit charge on two children at {{cbInc|gbp}}?', answer: 'cbCharge', explain: '{{cbYear}} × {{cbOver}} ÷ {{cbWidth}} = {{cbCharge}}.' },
    { q: 'With two children, what is the marginal rate between {{hicbcFrom|gbp}} and {{cbInc|gbp}}?', answer: 'cbRate', explain: '{{cbCost}} ÷ {{cbOver}} = {{cbRate}}.' },
    { q: 'How much personal allowance is left at {{highInc|gbp}}?', answer: 'paLeft', explain: '{{pa|gbp}} − {{paLost}} = {{paLeft}}.' },
    { q: 'At what income is the personal allowance all gone?', answer: 'taperEnd', explain: '{{taperFrom|gbp}} + {{pa|gbp}} × {{two}} = {{taperEnd}}.' },
    { q: 'What is the income tax marginal rate in the taper, without NI?', answer: 'taperIT', explain: '({{taxOnExtra}} + {{taxOnLost}}) ÷ {{extra}} = {{taperIT}}.' },
    { q: 'Whose income decides the Child Benefit charge?', options: ['The higher earner\'s adjusted net income', 'The household\'s combined income', 'The income of whoever claims the benefit'], answer: 'The higher earner\'s adjusted net income', explain: 'The charge is measured on the adjusted net income of the partner whose income is higher.' }
  ]
};
