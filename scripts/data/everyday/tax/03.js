/* UK tax maths, Module 3: Scotland's bands.
 *
 * Content only. scripts/build-lessons.js turns this into
 * everyday/tax/module-3/index.html (free series; .claude/rules/lesson-standard.md).
 * Scotland's bands are named by path into /assets/tax-rates.js
 * (scottishIncomeTax.bands: each band's top, counted above the personal
 * allowance, and its rate).
 *
 * Rebuilt 15 Dec 2026. The old page's gaps (about £1,650 at £55,000, about
 * £3,300 at £100,000, a crossover near £33,500 and a largest saving of about
 * £40) all reproduce from the table; here they are worked, and the crossover
 * is found exactly.
 */
'use strict';

var inputs = {
  salary: 55000
};

var results = {
  starterTop: { is: 'pa + s1to', as: 'gbp' },
  basicTop: { is: 'pa + s2to', as: 'gbp' },
  interTop: { is: 'pa + s3to', as: 'gbp' },
  higherTop: { is: 'pa + s4to', as: 'gbp' },
  taxable: { is: 'salary - pa', as: 'gbp' },
  sc1: { is: 's1to * s1r', as: 'gbpAbs', sign: 'positive' },
  sc2: { is: '(s2to - s1to) * s2r', as: 'gbpAbs', sign: 'positive' },
  sc3: { is: '(s3to - s2to) * s3r', as: 'gbpAbs', sign: 'positive' },
  sc4: { is: '(taxable - s3to) * s4r', as: 'gbpAbs', sign: 'positive' },
  lowTax: { is: 'sc1 + sc2', as: 'gbpAbs', sign: 'positive' },
  scTax: { is: 'lowTax + sc3 + sc4', as: 'gbpAbs', sign: 'positive' },
  ruTax: { is: 'basicBand * basic + (taxable - basicBand) * higher', as: 'gbp' },
  gap: { is: 'scTax - ruTax', as: 'gbpAbs', sign: 'positive' },
  starterCut: { is: 'basic - s1r', as: 'pct0', sign: 'positive' },
  saving: { is: 's1to * starterCut', as: 'gbpAbs', sign: 'positive' },
  interExtra: { is: 's3r - basic', as: 'pct0', sign: 'positive' },
  cross: { is: 'basicTop + saving / interExtra', as: 'gbpRound' },
  scMarg: { is: 's4r + niMain', as: 'pct0' },
  ruMarg: { is: 'basic + niMain', as: 'pct0' },
  ruHigherFrom: { is: 'pa + basicBand', as: 'gbp' }
};

module.exports = {
  course: 'tax',
  module: 3,
  title: 'Scotland\'s bands',
  sub: 'Scotland sets its own income tax bands and rates: six bands instead of three. How to work tax through them, and where a Scottish taxpayer starts paying more than one elsewhere in the UK.',
  description: 'Scottish income tax worked through its six bands: a £55,000 salary against the rest of the UK, the exact crossover salary, and the 50% marginal rate.',
  next: 'Module 4 takes two more deductions that behave like extra bands: student loan repayments, and the marriage allowance that moves allowance between partners.',
  taxYear: '2026/27',
  tax: {
    pa: 'incomeTax.personalAllowance', basicBand: 'incomeTax.basicBand', basic: 'incomeTax.basic', higher: 'incomeTax.higher',
    additionalFrom: 'incomeTax.additionalFrom', niMain: 'employeeNI.main', uel: 'employeeNI.upperEarningsLimit',
    s1to: 'scottishIncomeTax.bands.0.to', s2to: 'scottishIncomeTax.bands.1.to', s3to: 'scottishIncomeTax.bands.2.to', s4to: 'scottishIncomeTax.bands.3.to',
    s1r: 'scottishIncomeTax.bands.0.rate', s2r: 'scottishIncomeTax.bands.1.rate', s3r: 'scottishIncomeTax.bands.2.rate',
    s4r: 'scottishIncomeTax.bands.3.rate', s5r: 'scottishIncomeTax.bands.4.rate', s6r: 'scottishIncomeTax.bands.5.rate'
  },

  inputs: inputs,
  results: results,

  problem: [
    'Two people each earn {{salary|gbp}}: one lives in Glasgow, the other in Newcastle. Their National Insurance is the same.',
    'How much more income tax does the Scottish taxpayer pay? And at what salary do the two pay exactly the same?',
    'By the end of this module you\'ll be able to work both out. (The answers are in sections 2 and 3.)'
  ],
  one: 'Scottish income tax uses the same personal allowance and the same method as the rest of the UK, but six bands and different rates, so the bill is lower at low incomes and higher from a little above {{cross}}.',
  outcomes: [
    'Work out Scottish income tax band by band.',
    'Compare a Scottish taxpayer\'s bill with the rest of the UK\'s at the same salary.',
    'Find the salary where the two bills are equal.',
    'Work out the combined marginal rate where Scottish bands and National Insurance overlap.'
  ],
  why: 'Anyone moving to or from Scotland, or comparing job offers across the border, needs to work out both bills.',

  sections: [
    {
      title: 'Six bands',
      body: [
        { term: 'A <dfn>Scottish taxpayer</dfn> is someone whose main home is in Scotland. Their income tax on wages and pensions follows the bands and rates the Scottish Parliament sets; their personal allowance, its taper (Module 2) and their National Insurance are the same as everyone else\'s in the UK.' },
        'The bands for the {tax year} tax year, for someone with the full personal allowance:',
        { table: {
          head: ['Band', 'Income', 'Rate'],
          numeric: [2],
          rows: [
            ['Personal allowance', 'up to {{pa|gbp}}', '0%'],
            ['Starter', 'to {{starterTop}}', '{{s1r|pct0}}'],
            ['Basic', 'to {{basicTop}}', '{{s2r|pct0}}'],
            ['Intermediate', 'to {{interTop}}', '{{s3r|pct0}}'],
            ['Higher', 'to {{higherTop}}', '{{s4r|pct0}}'],
            ['Advanced', 'to {{additionalFrom|gbp}}', '{{s5r|pct0}}'],
            ['Top', 'above {{additionalFrom|gbp}}', '{{s6r|pct0}}']
          ]
        } },
        'The bands are set as widths above the personal allowance: the starter band is the first {{s1to|gbp}} of taxable income, the basic band runs to {{s2to|gbp}} of taxable income, and so on. That is why the tops in the table are the allowance plus those figures.',
        { recap: [
          'Same allowance, same method, different bands.',
          'National Insurance is the same across the UK.'
        ] }
      ]
    },
    {
      title: 'A salary worked both ways',
      body: [
        { box: 'example', tag: 'Worked example: £55,000 in Scotland', body: [
          { mb: [
            'Taxable: {{salary|gbp}} − {{pa|gbp}} = {{taxable}}',
            'Starter: {{s1to|gbp}} × {{s1r|pct0}} = {{sc1}}',
            'Basic: ({{s2to|gbp}} − {{s1to|gbp}}) × {{s2r|pct0}}',
            '  = {{sc2}}',
            'Inter: ({{s3to|gbp}} − {{s2to|gbp}}) × {{s3r|pct0}}',
            '  = {{sc3}}',
            'Higher: ({{taxable}} − {{s3to|gbp}}) × {{s4r|pct0}}',
            '  = {{sc4}}',
            'Lower: {{sc1}} + {{sc2}} = {{lowTax}}',
            'Tax: {{lowTax}} + {{sc3}} + {{sc4}}',
            '  = <span class="hl">{{scTax}}</span>'
          ] },
          { pln: 'Of the {{taxable}} of taxable income, each slice is taxed at its band\'s rate. The Scottish income tax on {{salary|gbp}} is {{scTax}}.' }
        ] },
        { box: 'example', tag: 'Worked example: the same salary elsewhere', body: [
          { mb: [
            'Rest of UK (Module 1): {{ruTax}}',
            'Gap: {{scTax}} − {{ruTax}}',
            '  = <span class="hl">{{gap}}</span>'
          ] },
          { pln: 'At {{salary|gbp}} the Scottish taxpayer pays {{gap}} more income tax a year.' }
        ] },
        { box: 'think', body: [
          '"Same allowance, so start from the same taxable income. Then fill Scotland\'s bands in order, rate by rate, exactly as for the rest of the UK."'
        ] },
        { recap: [
          'Work Scottish tax band by band on taxable income.',
          'At {{salary|gbp}}, Scotland\'s bill is {{gap}} higher.'
        ] }
      ]
    },
    {
      title: 'Where the bills cross',
      body: [
        'Low down, the starter band charges {{starterCut}} less than the basic rate of {{basic|pct0}} elsewhere, on its {{s1to|gbp}}. From {{basicTop}}, the intermediate band charges {{interExtra}} more. The bills are equal where the extra has won back the saving.',
        { box: 'example', tag: 'Worked example: the crossover', body: [
          { mb: [
            'Saving: {{s1to|gbp}} × {{starterCut}} = {{saving}}',
            'Equal at: top of basic band',
            '  + saving ÷ extra rate',
            '  = <span class="hl">{{cross}}</span>'
          ] },
          { pln: 'The most a Scottish taxpayer saves is {{saving}} a year, on any salary from {{starterTop}} to {{basicTop}}. Above {{basicTop}}, each pound costs {{interExtra}} more, so the saving is gone at {{cross}}; above that, the Scottish bill is the larger.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'In the rest of the UK, pay between {{pa|gbp}} and {{ruHigherFrom}} loses {{ruMarg}} of each pound to income tax and NI. Is it about the same for a Scottish taxpayer earning between {{interTop}} and {{uel|gbp}}?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: it is {{scMarg}}.</strong> Scotland\'s higher rate of {{s4r|pct0}} starts at {{interTop}}, but NI stays at {{niMain|pct0}} until {{uel|gbp}}, because NI follows the UK thresholds.'
          ] } }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What is the most a Scottish taxpayer can save against the rest of the UK?',
              verdict: '{{saving}} a year.',
              a: '{{s1to|gbp}} × {{starterCut}} = {{saving}}.',
              think: '"One per cent on the starter band, and nowhere else."'
            },
            {
              q: 'At what salary are the two bills equal?',
              verdict: '{{cross}}.',
              a: 'The {{saving}} saved is won back at {{interExtra}} of each pound above {{basicTop}}, which takes until {{cross}}.',
              think: '"Win back the saving at one per cent."'
            },
            {
              q: 'What is the Scottish taxpayer\'s marginal rate, with NI, at {{salary|gbp}}?',
              verdict: '{{scMarg}}.',
              a: '{{s4r|pct0}} + {{niMain|pct0}} = {{scMarg}}.',
              think: '"Scotland\'s higher rate, England\'s NI band."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'Scotland has its own personal allowance.', right: 'the allowance, and its taper, are the UK\'s.' },
            { wrong: 'Scottish National Insurance is different.', right: 'NI is the same across the UK.' },
            { wrong: 'Scottish taxpayers always pay more.', right: 'below {{cross}} they pay a little less, at most {{saving}} a year.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Taxable = pay − allowance',
            'Tax = each band\'s slice × its rate',
            'Equal at:',
            '  basic top + saving ÷ extra rate',
            'Next pound = band rate + NI rate'
          ] }
        ] },
        { recap: [
          'Below {{cross}}, a Scottish taxpayer pays a little less; above it, more.',
          'Scottish bands and UK NI overlap to give a {{scMarg}} band.'
        ] }
      ]
    }
  ],

  practice: [
    { q: 'What is the Scottish starter band\'s tax?', answer: 'sc1', explain: '{{s1to|gbp}} × {{s1r|pct0}} = {{sc1}}.' },
    { q: 'What is the Scottish income tax on {{salary|gbp}}?', answer: 'scTax', explain: '{{sc1}} + {{sc2}} + {{sc3}} + {{sc4}} = {{scTax}}.' },
    { q: 'How much more does a Scottish taxpayer on {{salary|gbp}} pay?', answer: 'gap', explain: '{{scTax}} − {{ruTax}} = {{gap}}.' },
    { q: 'At what salary does Scotland\'s higher rate start?', answer: 'interTop', explain: '{{pa|gbp}} + {{s3to|gbp}} = {{interTop}}.' },
    { q: 'At what salary are the two income tax bills equal?', answer: 'cross', explain: 'The {{saving}} saved on the starter band is won back at {{interExtra}} of each pound above {{basicTop}}, which takes until {{cross}}.' },
    { q: 'Which of these is set by the Scottish Parliament?', options: ['Income tax bands and rates', 'The personal allowance', 'National Insurance'], answer: 'Income tax bands and rates', explain: 'The allowance and National Insurance are the UK\'s; the bands and rates above the allowance are Scotland\'s.' }
  ]
};
