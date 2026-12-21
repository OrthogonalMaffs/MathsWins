/* Article: what Premium Bonds' odds and prize fund rate mean.
 *
 * Content only. scripts/build-articles.js turns this into
 * learn/premium-bonds-odds-explained/index.html; the standard is
 * .claude/rules/article-standard.md.
 *
 * Every NS&I and tax figure is named by path into /assets/tax-rates.js
 * (premiumBonds, NS&I's December 2026 draw; personalSavingsAllowance and
 * incomeTax for {tax year}). The medians and the chance of at least the average
 * are worked here, at build time, by the money engine's exact spread of a
 * year's prizes on that same table (bondPrizeDistribution in
 * /assets/money-engine.js, tested by scripts/test-money-engine.js), so they
 * follow the table. The title names no figure because the build cannot fill
 * one into a title. The prose names the draw as December 2026: when the table
 * moves to a later draw, update that sentence and the sources.
 * Written 21 Dec 2026 (Q63), from the Premium Bonds maths topic.
 */
'use strict';

var T = require('../../tax-figures.js').loadTax();
var M = require('../../../assets/money-engine.js');

function spread(h) { return M.bondPrizeDistribution(h, T.premiumBonds, 12); }
var small = 1000, ten = 10000, most = T.premiumBonds.maximum;
var dSmall = spread(small), dTen = spread(ten), dMax = spread(most);

module.exports = {
  slug: 'premium-bonds-odds-explained',
  title: 'Premium Bonds odds explained: what they mean',
  description: 'What Premium Bonds\' odds and prize fund rate mean: the chance of no prize in a year, where the prize money goes, and why most holdings get less.',
  checked: '21 December 2026',
  hub: { topic: 'finance', eyebrow: 'Savings', order: 3 },
  sub: 'The odds and the prize fund rate turned into chances for a year: of no prize at all, of getting the average, and what the prizes are worth against taxed interest.',
  one: 'The odds are per {{bond|gbp}} Bond per draw and the prize fund rate is an average over every Bond, so most holdings get less than the rate in a typical year, and some get nothing.',

  tax: {
    odds: 'premiumBonds.odds', rate: 'premiumBonds.prizeFundRate', maximum: 'premiumBonds.maximum',
    eligible: 'premiumBonds.eligible', count: 'premiumBonds.prizeCount', fund: 'premiumBonds.prizeTotal',
    v100: 'premiumBonds.prizes.8.value', c100: 'premiumBonds.prizes.8.count',
    v50: 'premiumBonds.prizes.9.value', c50: 'premiumBonds.prizes.9.count',
    v25: 'premiumBonds.prizes.10.value', c25: 'premiumBonds.prizes.10.count',
    psaBasic: 'personalSavingsAllowance.basic', psaHigher: 'personalSavingsAllowance.higher', psaAdd: 'personalSavingsAllowance.additional',
    basic: 'incomeTax.basic', higher: 'incomeTax.higher'
  },
  inputs: {
    whole: 1, bond: 1, months: 12, small: small, ten: ten,
    // From the money engine's spread of a year's prizes (see the note above).
    medSmall: dSmall.median, medTen: dTen.median, medMax: dMax.median,
    upSmall: dSmall.atLeastMean, upTen: dTen.atLeastMean, upMax: dMax.atLeastMean
  },
  results: {
    perBond: { is: 'count / eligible', as: 'oneIn' },
    meanSmall: { is: 'small * rate', as: 'gbpAbs', sign: 'positive' },
    meanTen: { is: 'ten * rate', as: 'gbp' },
    meanMax: { is: 'maximum * rate', as: 'gbp' },
    cSmall: { is: 'small * months', as: 'count' },
    cTen: { is: 'ten * months', as: 'count' },
    cMax: { is: 'maximum * months', as: 'count' },
    noneSmall: { is: 'exp(cSmall * ln(whole - whole / odds))', as: 'pct2' },
    noneTen: { is: 'exp(cTen * ln(whole - whole / odds))', as: 'pct2' },
    noneMax: { is: 'exp(cMax * ln(whole - whole / odds))', as: 'oneIn' },
    avgSmall: { is: 'cSmall / odds', as: 'dec2' },
    s100: { is: 'v100 * c100', as: 'gbp' },
    s50: { is: 'v50 * c50', as: 'gbp' },
    s25: { is: 'v25 * c25', as: 'gbp' },
    smallSum: { is: 's100 + s50 + s25', as: 'gbp' },
    smallShare: { is: 'smallSum / fund', as: 'pct1' },
    belowSmall: { is: 'whole - upSmall', as: 'pct1' },
    belowTen: { is: 'whole - upTen', as: 'pct1' },
    belowMax: { is: 'whole - upMax', as: 'pct1' },
    grossBasic: { is: 'rate / (whole - basic)', as: 'pct2' },
    grossHigher: { is: 'rate / (whole - higher)', as: 'pct2' }
  },

  sections: [
    {
      title: 'What the odds and the rate are',
      body: [
        'Every figure here is from NS&I\'s December 2026 draw.^[nsi-draw] NS&I quotes two figures: odds of {{odds|count}} to 1 for each {{bond|gbp}} Bond in each monthly draw, and a prize fund rate of {{rate|pct2}} a year.^[nsi-product]',
        { term: 'The <dfn>prize fund rate</dfn> is the prize money paid out in a year as a share of all the Bonds in the draws: an average over every Bond, not a rate any one holding earns.' },
        { box: 'example', tag: 'Worked example: where the odds come from', body: [
          { mb: [
            'Chance per Bond, per draw:',
            '  {{count|count}} ÷ {{eligible|count}}',
            '  = {{perBond}}'
          ] },
          { pln: 'The December 2026 draw had {{count|count}} prizes among {{eligible|count}} eligible Bonds: about one chance in {{odds|count}} for each {{bond|gbp}} Bond.' }
        ] },
        { box: 'example', tag: 'Worked example: the average prize money', body: [
          { mb: [
            'Average a year:',
            '  {{small|gbp}} × {{rate|pct2}} = {{meanSmall}}',
            '  {{ten|gbp}} × {{rate|pct2}} = {{meanTen}}',
            '  {{maximum|gbp}} × {{rate|pct2}} = {{meanMax}}'
          ] },
          { pln: 'These are averages over many years and many holders. Prizes come in whole amounts, so no year pays exactly the average.' }
        ] }
      ]
    },
    {
      title: 'The chance of no prize in a year',
      body: [
        'Each {{bond|gbp}} Bond has its own chance in each of the {{months}} draws of a year. Taking each chance as separate from the others, the chance of no prize at all is the chance of missing once, multiplied once for every chance.',
        { box: 'example', tag: 'Worked example: {{small|gbp}} for a year', body: [
          { mb: [
            'Chances: {{small|gbp}} × {{months}} = {{cSmall}}',
            'No prize in a year:',
            '  (one − one ÷ {{odds|count}}),',
            '  to the power {{cSmall}}',
            '  = {{noneSmall}}'
          ] },
          { pln: 'A {{small|gbp}} holding averages {{avgSmall}} prizes a year, and gets no prize at all in {{noneSmall}} of years.' }
        ] },
        { table: {
          head: ['Holding', 'Chances a year', 'No prize in a year'],
          numeric: [1, 2],
          rows: [
            ['{{small|gbp}}', '{{cSmall}}', '{{noneSmall}}'],
            ['{{ten|gbp}}', '{{cTen}}', '{{noneTen}}'],
            ['{{maximum|gbp}}', '{{cMax}}', '{{noneMax}}']
          ]
        } },
        { box: 'trap', tag: 'Trap question', body: [
          'The odds are {{odds|count}} to 1. Does a {{small|gbp}} holding wait {{odds|count}} months for a prize?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> The odds are for each {{bond|gbp}} Bond. {{small|gbp}} is {{small|count}} Bonds, each with its own chance every month, so it averages {{avgSmall}} prizes a year, with no fixed gap between them.'
          ] } }
        ] }
      ]
    },
    {
      title: 'Where the prize money goes',
      body: [
        'Most prizes are the three smallest, and they take most of the money.^[nsi-draw]',
        { box: 'example', tag: 'Worked example: the three smallest prizes', body: [
          { mb: [
            'Prizes of {{v100|gbp}}: {{c100|count}} × {{v100|gbp}}',
            '  = {{s100}}',
            'Prizes of {{v50|gbp}}: {{c50|count}} × {{v50|gbp}}',
            '  = {{s50}}',
            'Prizes of {{v25|gbp}}: {{c25|count}} × {{v25|gbp}}',
            '  = {{s25}}',
            'Share of the month\'s money:',
            '  {{smallSum}} ÷ {{fund|gbp}}',
            '  = {{smallShare}}'
          ] },
          { pln: 'Prizes of {{v25|gbp}} to {{v100|gbp}} took {{smallShare}} of the {{fund|gbp}} paid out in the December 2026 draw. The large prizes are few, and they lift the average that every holding is quoted.' }
        ] }
      ]
    },
    {
      title: 'Why most holdings get less than the average',
      body: [
        { term: 'The <dfn>median</dfn> year is the middle one: half of years pay less, half pay more. The <dfn>mean</dfn> is the average.' },
        'The rare large prizes pull the mean up without changing what a typical year pays, so the median is below the mean. Working out every possible year from the December 2026 prize table gives:',
        { table: {
          head: ['Holding', 'Mean a year', 'Median a year', 'Years below the mean'],
          numeric: [1, 2, 3],
          rows: [
            ['{{small|gbp}}', '{{meanSmall}}', '{{medSmall|gbp}}', '{{belowSmall}}'],
            ['{{ten|gbp}}', '{{meanTen}}', '{{medTen|gbp}}', '{{belowTen}}'],
            ['{{maximum|gbp}}', '{{meanMax}}', '{{medMax|gbp}}', '{{belowMax}}']
          ]
        } },
        'At every holding, more years pay less than the prize fund rate than pay it or more. The Premium Bonds maths topic works these out in Module 3.'
      ]
    },
    {
      title: 'Tax-free prizes and taxed interest',
      body: [
        'Premium Bond prizes are free of UK income tax.^[nsi-product] Interest on savings is taxed above the Personal Savings Allowance: {{psaBasic|gbp}} a year for a basic-rate taxpayer, {{psaHigher|gbp}} for a higher-rate taxpayer and {{psaAdd|gbp}} for an additional-rate taxpayer, in {tax year}.^[gov-psa]',
        'On interest above the allowance, the rate before tax that leaves the prize fund rate after tax is the prize fund rate divided by what tax leaves:',
        { box: 'example', tag: 'Worked example: the same rate after tax', body: [
          { mb: [
            'Basic rate:',
            '  {{rate|pct2}} ÷ ({{whole|pct0}} − {{basic|pct0}})',
            '  = {{grossBasic}}',
            'Higher rate:',
            '  {{rate|pct2}} ÷ ({{whole|pct0}} − {{higher|pct0}})',
            '  = {{grossHigher}}'
          ] },
          { pln: 'On interest above the allowance, a basic-rate taxpayer keeps {{rate|pct2}} of {{grossBasic}}, and a higher-rate taxpayer {{rate|pct2}} of {{grossHigher}}.' }
        ] },
        'This compares the prize fund rate, an average, with interest, which is paid at its rate. A comparison also depends on the holding, the rates on offer, the allowance used by other savings and the year\'s draws; the arithmetic is set out here, and the choice is the reader\'s.'
      ]
    }
  ],

  faq: [
    { q: 'What are the odds of winning a Premium Bonds prize?', a: '{{odds|count}} to 1 for each {{bond|gbp}} Bond in each monthly draw, from NS&I\'s December 2026 draw. A holding of {{small|gbp}} has {{cSmall}} chances a year.' },
    { q: 'What is the chance of no prize in a year?', a: 'For {{small|gbp}}, {{noneSmall}}; for {{ten|gbp}}, {{noneTen}}. It is the chance of missing once, multiplied once for every Bond in every draw.' },
    { q: 'Does the prize fund rate mean every holding earns {{rate|pct2}}?', a: 'No. It is an average over every Bond. For {{maximum|gbp}}, the mean is {{meanMax}} a year but the median year pays {{medMax|gbp}}.' },
    { q: 'Where does most of the prize money go?', a: 'To the smallest prizes. In the December 2026 draw, prizes of {{v25|gbp}} to {{v100|gbp}} took {{smallShare}} of the money paid out.' },
    { q: 'Are Premium Bond prizes taxed?', a: 'No, they are free of UK income tax. Savings interest is taxed above the Personal Savings Allowance, which depends on your tax band.' }
  ],

  sources: {
    'nsi-draw': { publisher: 'NS&I', title: 'December 2026 Premium Bonds prize draw: press release PR261201', url: 'https://www.nsandi.com/about-us/press-releases/2026/december-premium-bonds-two-millionaires-east-riding-yorkshire-and-wiltshire', checked: '21 December 2026' },
    'nsi-product': { publisher: 'NS&I', title: 'Premium Bonds', url: 'https://www.nsandi.com/products/premium-bonds', checked: '21 December 2026' },
    'gov-psa': { publisher: 'GOV.UK', title: 'Tax on savings interest', url: 'https://www.gov.uk/apply-tax-free-interest-on-savings', checked: '21 December 2026' }
  },
  related: { tools: ['savings-goal'], lessons: ['premium-bonds/1', 'premium-bonds/2', 'premium-bonds/3'] },
  closing: 'This is a mathematical education article, not financial advice. NS&I changes the prize fund rate, the odds and the prize table from time to time; every figure here is from the December 2026 draw.'
};
