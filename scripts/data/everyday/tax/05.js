/* UK tax maths, Module 5: frozen thresholds.
 *
 * Content only. scripts/build-lessons.js turns this into
 * everyday/tax/module-5/index.html (free series; .claude/rules/lesson-standard.md).
 * Tax figures are named by path into /assets/tax-rates.js. The personal
 * allowance and the basic-rate band were the same in 2021/22 as now (they
 * have been frozen since April 2021). The CPI index values are the ONS's
 * (D7BT, 2015 = 100), as in the pay-rise article, checked 14 Dec 2026; so
 * the module declares taxYear.
 *
 * Rebuilt 15 Dec 2026. The old page said the freeze ends in 2028 (it is set to
 * last until 5 April 2031), ran its example only to 2025/26 on assumed 3%
 * raises, left the allowance out of its comparison, and called the freeze a
 * tax rise with "no parliamentary vote" and "the largest tax increase... in
 * a generation". Here the comparison uses the prices index and both
 * thresholds, and there are no verdicts.
 */
'use strict';

var inputs = {
  pay21: 45000,
  // ONS CPI index, September (2015 = 100)
  cpiSep21: 112.4, cpiSep25: 139.3,
  whole: 1
};

var results = {
  prices: { is: 'cpiSep25 / cpiSep21 - whole', as: 'pct1' },
  payNow: { is: 'pay21 * cpiSep25 / cpiSep21', as: 'gbpAbs', sign: 'positive' },
  higherFrom: { is: 'pa + basicBand', as: 'gbp' },
  tax21: { is: '(pay21 - pa) * basic', as: 'gbp' },
  aboveHR: { is: 'payNow - higherFrom', as: 'gbpAbs', sign: 'positive' },
  taxHigherNow: { is: 'aboveHR * higher', as: 'gbpAbs', sign: 'positive' },
  taxBasicNow: { is: 'basicBand * basic', as: 'gbp' },
  taxNow: { is: 'taxBasicNow + taxHigherNow', as: 'gbpAbs', sign: 'positive' },
  eff21: { is: 'tax21 / pay21', as: 'pct1' },
  effNow: { is: 'taxNow / payNow', as: 'pct1' },
  paIdx: { is: 'pa * cpiSep25 / cpiSep21', as: 'gbpAbs', sign: 'positive' },
  hrIdx: { is: 'higherFrom * cpiSep25 / cpiSep21', as: 'gbpAbs', sign: 'positive' },
  paGap: { is: 'paIdx - pa', as: 'gbpAbs', sign: 'positive' },
  paCost: { is: 'paGap * basic', as: 'gbpAbs', sign: 'positive' },
  rateGap: { is: 'higher - basic', as: 'pct0' },
  hrCost: { is: 'aboveHR * rateGap', as: 'gbpAbs', sign: 'positive' },
  drag: { is: 'paCost + hrCost', as: 'gbpAbs', sign: 'positive' }
};

module.exports = {
  course: 'tax',
  module: 5,
  title: 'Frozen thresholds',
  sub: 'What happens to a tax bill when pay rises with prices but the thresholds stay where they are, worked from the official prices index.',
  description: 'Fiscal drag worked from the ONS prices index: what frozen income tax thresholds cost a salary that only kept up with prices since 2021.',
  next: 'That is the end of UK tax maths. Pension maths takes up how pension contributions get tax relief, and what that relief is worth at each rate.',
  taxYear: '2026/27',
  tax: {
    pa: 'incomeTax.personalAllowance', basicBand: 'incomeTax.basicBand', basic: 'incomeTax.basic', higher: 'incomeTax.higher',
    niMain: 'employeeNI.main'
  },

  inputs: inputs,
  results: results,

  problem: [
    'Sam earned {{pay21|gbp}} in the 2021/22 tax year. Suppose Sam\'s pay has since risen exactly in line with prices, by {{prices}}, to {{payNow}}. In what it buys, Sam\'s pay is unchanged.',
    'Is Sam\'s income tax unchanged in the same sense? If not, how much more does Sam pay than if the tax thresholds had risen with prices too?',
    'By the end of this module you\'ll be able to work it out. (The answer is in section 2.)'
  ],
  one: 'When thresholds stay still while pay rises with prices, more of the same real pay is taxed, and more of it at the higher rate, so the share taken in tax rises.',
  outcomes: [
    'Work out what a threshold would be had it risen with prices.',
    'Work out the extra tax a frozen allowance costs.',
    'Work out the extra tax from pay crossing a frozen higher-rate threshold.',
    'Explain why the effective rate rises though no rate has changed.'
  ],
  why: 'The thresholds are set to stay frozen for ten tax years. The freeze reaches everyone who pays income tax, and it never appears as a change in any rate.',

  sections: [
    {
      title: 'A freeze and a prices index',
      body: [
        { term: '<dfn>Fiscal drag</dfn> is the rise in the share of income taken in tax when tax thresholds stay fixed while incomes rise. A threshold is <dfn>frozen</dfn> when it is kept at the same cash amount from one year to the next.' },
        'The personal allowance has been {{pa|gbp}}, and the higher rate has started at {{higherFrom}}, since April 2021. The government has set both to stay there until 5 April 2031.',
        { term: 'The <dfn>consumer prices index</dfn> (CPI) is the Office for National Statistics\' measure of prices: an index that rises as a typical basket of goods and services costs more. September\'s figure is the one usually used to raise benefits and allowances each year.' },
        { box: 'example', tag: 'Worked example: what prices have done', body: [
          { mb: [
            'Prices: {{cpiSep25|dec1}} ÷ {{cpiSep21|dec1}} − {{whole}}',
            '  = {{prices}}',
            'Sam\'s pay: {{pay21|gbp}} × {{cpiSep25|dec1}}',
            '  ÷ {{cpiSep21|dec1}} = {{payNow}}',
            'Allowance:',
            '  {{pa|gbp}} × {{cpiSep25|dec1}} ÷ {{cpiSep21|dec1}}',
            '  = {{paIdx}}',
            'Higher rate from:',
            '  {{higherFrom}} × {{cpiSep25|dec1}} ÷ {{cpiSep21|dec1}}',
            '  = {{hrIdx}}'
          ] },
          { pln: 'From September 2021 to September 2025 the index rose {{prices}}. Sam\'s pay, risen the same, is {{payNow}}. Had the allowance and the higher-rate threshold risen the same, they would be {{paIdx}} and {{hrIdx}}.' }
        ] },
        { box: 'met', body: [
          'Think of a height limit on a ride that stays the same while children grow. Nobody changed the limit, but each year more children are over it.'
        ] },
        { recap: [
          'Frozen thresholds stay the same in cash while prices rise.',
          'A threshold risen with prices is threshold × new index ÷ old index.'
        ] }
      ]
    },
    {
      title: 'What the freeze costs',
      body: [
        'Had both thresholds risen with prices, Sam\'s tax would have risen with prices too, and taken the same share of pay. With them frozen, two things cost Sam more: the allowance covers less of the pay, and part of the pay is now above the higher-rate threshold.',
        { box: 'example', tag: 'Worked example: Sam\'s extra tax', body: [
          { mb: [
            'Allowance short:',
            '  {{paIdx}} − {{pa|gbp}} = {{paGap}}',
            'Cost: {{paGap}} × {{basic|pct0}} = {{paCost}}',
            'Above higher rate:',
            '  {{payNow}} − {{higherFrom}}',
            '  = {{aboveHR}}',
            'Cost: {{aboveHR}} × {{rateGap}} = {{hrCost}}',
            'Extra: {{paCost}} + {{hrCost}}',
            '  = <span class="hl">{{drag}}</span>'
          ] },
          { pln: 'The allowance is {{paGap}} short of where prices would have taken it, which costs {{paCost}} at the basic rate. And {{aboveHR}} of Sam\'s pay is taxed at {{higher|pct0}} instead of {{basic|pct0}}, which costs {{hrCost}}. Together Sam pays {{drag}} a year more than with thresholds risen in line with prices.' }
        ] },
        { box: 'example', tag: 'Worked example: the share of pay', body: [
          { mb: [
            'Then: ({{pay21|gbp}} − {{pa|gbp}}) × {{basic|pct0}}',
            '  = {{tax21}}',
            'Share: {{tax21}} ÷ {{pay21|gbp}} = {{eff21}}',
            'Now: {{taxBasicNow}} + {{aboveHR}} × {{higher|pct0}}',
            '  = {{taxNow}}',
            'Share: {{taxNow}} ÷ {{payNow}}',
            '  = <span class="hl">{{effNow}}</span>'
          ] },
          { pln: 'Sam\'s effective rate has risen from {{eff21}} to {{effNow}}, though Sam\'s pay buys the same and no rate of tax has changed.' }
        ] },
        { box: 'think', body: [
          '"What would each threshold be if it had kept up with prices? Every pound of pay between the frozen figure and that one is taxed at a rate it otherwise wouldn\'t be."'
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'Sam\'s pay has only kept up with prices. Has Sam\'s tax only kept up with prices too?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: it has risen faster.</strong> Sam\'s share of pay taken in income tax has gone from {{eff21}} to {{effNow}}, because the thresholds stood still.'
          ] } }
        ] },
        { wonder: {
          title: 'Does the same happen to National Insurance?',
          body: [
            'Its upper threshold is frozen with the higher-rate threshold, but its main rate has fallen from 12% in 2021/22 to {{niMain|pct0}}, and the point where it starts was raised to match the personal allowance in 2022. Taken together, for many employees NI has fallen. <a href="/learn/pay-rises-prices-and-frozen-tax-thresholds/">Pay rises, prices and frozen tax thresholds</a> works both through for a teacher and a nurse.'
          ]
        } },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What would the personal allowance be had it risen with prices?',
              verdict: '{{paIdx}}.',
              a: '{{pa|gbp}} × {{cpiSep25|dec1}} ÷ {{cpiSep21|dec1}} = {{paIdx}}.',
              think: '"Scale it by the index."'
            },
            {
              q: 'What does the frozen allowance cost a basic-rate taxpayer a year?',
              verdict: '{{paCost}}.',
              a: '{{paGap}} × {{basic|pct0}} = {{paCost}}.',
              think: '"The missing allowance, taxed at twenty per cent."'
            },
            {
              q: 'How much more income tax does Sam pay than with thresholds risen in line with prices?',
              verdict: '{{drag}} a year.',
              a: '{{paCost}} + {{hrCost}} = {{drag}}.',
              think: '"Two effects: the allowance, and the higher rate."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'no rate has changed, so tax hasn\'t risen.', right: 'Sam\'s effective rate went from {{eff21}} to {{effNow}}.' },
            { wrong: 'only higher-rate taxpayers are affected.', right: 'the frozen allowance costs every basic-rate taxpayer {{paCost}} a year.' },
            { wrong: 'counting the pay rise as a real rise.', right: 'Sam\'s pay rose only with prices; in what it buys it hasn\'t risen.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Risen with prices:',
            '  old × new index ÷ old index',
            'Allowance cost = gap × basic rate',
            'Higher-rate cost:',
            '  pay above frozen line × rate gap'
          ] }
        ] },
        { recap: [
          'Frozen thresholds raise the share of pay taken in tax.',
          'In the example, the freeze costs {{drag}} a year.'
        ] }
      ]
    }
  ],

  practice: [
    { q: 'By how much did the CPI index rise from September 2021 to September 2025?', answer: 'prices', explain: '{{cpiSep25|dec1}} ÷ {{cpiSep21|dec1}} − {{whole}} = {{prices}}.' },
    { q: 'What would the higher-rate threshold be had it risen with prices?', answer: 'hrIdx', explain: '{{higherFrom}} × {{cpiSep25|dec1}} ÷ {{cpiSep21|dec1}} = {{hrIdx}}.' },
    { q: 'What does the frozen allowance cost a basic-rate taxpayer a year?', answer: 'paCost', explain: '{{paGap}} × {{basic|pct0}} = {{paCost}}.' },
    { q: 'What is the income tax on {{payNow}}?', answer: 'taxNow', explain: '{{taxBasicNow}} + {{taxHigherNow}} = {{taxNow}}.' },
    { q: 'What is the effective rate on {{payNow}}?', answer: 'effNow', explain: '{{taxNow}} ÷ {{payNow}} = {{effNow}}.' },
    { q: 'Sam\'s pay rose exactly with prices. What happened to the share of it taken in income tax?', options: ['It rose', 'It stayed the same', 'It fell'], answer: 'It rose', explain: 'With the thresholds frozen, it went from {{eff21}} to {{effNow}}.' }
  ]
};
