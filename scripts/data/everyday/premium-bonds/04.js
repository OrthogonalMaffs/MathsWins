/* Premium Bonds maths, Module 4: taxed interest.
 *
 * Content only. scripts/build-lessons.js turns this into
 * everyday/premium-bonds/module-4/index.html (a free series). NS&I figures
 * (premiumBonds, and the draw as text: taxText) and tax figures (the Personal Savings
 * Allowance and income tax rates, 2026/27) are named by path into
 * /assets/tax-rates.js. The savings rate, salaries and inflation are
 * suppositions, stated as such.
 *
 * The tax on interest is worked here with the band the example states; the
 * shared sum is T.savingsTax in /assets/tax-rates.js, and
 * scripts/test-money-engine.js checks each tax figure below against it
 * (engineChecks). The medians are typed from the money engine's exact spread
 * (bondPrizeDistribution), checked the same way.
 *
 * Written 20 Dec 2026 from docs/specs/premium-bonds.md (Q61). Source for the
 * allowance: GOV.UK, Tax on savings interest (gov.uk/apply-tax-free-interest-on-savings).
 */
'use strict';

var inputs = {
  whole: 1, sRate: 0.045, salaryHigh: 60000, salaryBasic: 30000, ten: 10000, inf: 0.03,
  // From bondPrizeDistribution (see the note above).
  medMax: 1900, medTen: 350
};

var results = {
  intMax: { is: 'maximum * sRate', as: 'gbp' },
  overHigh: { is: 'intMax - psaHigher', as: 'gbp' },
  taxHigh: { is: 'overHigh * higher', as: 'gbp' },
  afterHigh: { is: 'intMax - taxHigh', as: 'gbp' },
  afterHighRate: { is: 'afterHigh / maximum', as: 'pct2' },
  overBasic: { is: 'intMax - psaBasic', as: 'gbp' },
  taxBasic: { is: 'overBasic * basic', as: 'gbp' },
  afterBasic: { is: 'intMax - taxBasic', as: 'gbp' },
  afterBasicRate: { is: 'afterBasic / maximum', as: 'pct2' },
  taxAdd: { is: 'intMax * additional', as: 'gbpAbs', sign: 'positive' },
  afterAdd: { is: 'intMax - taxAdd', as: 'gbpAbs', sign: 'positive' },
  meanMax: { is: 'maximum * rate', as: 'gbp' },
  medRateMax: { is: 'medMax / maximum', as: 'pct2' },
  intTen: { is: 'ten * sRate', as: 'gbp' },
  meanTen: { is: 'ten * rate', as: 'gbp' },
  realMed: { is: '(whole + medRateMax) / (whole + inf) - whole', as: 'pct2', sign: 'positive' },
  realAfterHigh: { is: '(whole + afterHighRate) / (whole + inf) - whole', as: 'pct2', sign: 'positive' }
};

module.exports = {
  course: 'premium-bonds',
  module: 4,
  title: 'Taxed interest',
  sub: 'Premium Bond prizes are free of tax; savings interest above the Personal Savings Allowance is not. How the two compare at each tax band, and after prices rise.',
  description: 'Premium Bond prizes against savings interest after tax: the Personal Savings Allowance, £50,000 at each tax band, and real returns after inflation.',
  next: 'That is the end of this topic. Its formula cards together are a summary of the arithmetic of Premium Bonds.',
  taxYear: '2026/27',

  taxText: { draw: 'premiumBonds.draw' },
  tax: {
    rate: 'premiumBonds.prizeFundRate', maximum: 'premiumBonds.maximum',
    psaBasic: 'personalSavingsAllowance.basic', psaHigher: 'personalSavingsAllowance.higher', psaAdd: 'personalSavingsAllowance.additional',
    basic: 'incomeTax.basic', higher: 'incomeTax.higher', additional: 'incomeTax.additional'
  },

  // Checked by scripts/test-money-engine.js: a `savingsTax` figure is
  // T.savingsTax(interest, otherIncome).tax; a `median` figure is
  // bondPrizeDistribution(holding, premiumBonds, 12).median.
  engineChecks: [
    { name: 'taxHigh', figure: 'savingsTax', interest: 'intMax', otherIncome: 'salaryHigh' },
    { name: 'taxBasic', figure: 'savingsTax', interest: 'intMax', otherIncome: 'salaryBasic' },
    { name: 'medMax', holding: 50000, figure: 'median', places: 0 },
    { name: 'medTen', holding: 10000, figure: 'median', places: 0 }
  ],

  inputs: inputs,
  results: results,

  problem: [
    'Suppose a savings account pays {{sRate|pct1}} a year, and you earn a salary of {{salaryHigh|gbp}}. You have {{maximum|gbp}} to put either there or in Premium Bonds, whose prize fund rate in NS&I\'s {{draw}} draw was {{rate|pct2}}.',
    'What does each give in a year once tax is counted?',
    'By the end of this module you\'ll be able to work it out. (The answer is in section 2.)'
  ],
  one: 'Prizes are free of tax but uncertain; interest is certain but taxed above an allowance that depends on your band, so how they compare depends on the band, the holding and the rates.',
  outcomes: [
    'Work out the tax on a year\'s savings interest from the Personal Savings Allowance and the band.',
    'Compare interest after tax with the mean and median prizes on a holding.',
    'Work out a real return after inflation.',
    'Explain why being free of tax does not settle the comparison.'
  ],
  why: 'Prizes are often described as better because they are free of tax. Whether that matters depends on how much interest is taxed at all, and on comparing the right Premium Bond figure.',

  sections: [
    {
      title: 'Tax on savings interest',
      body: [
        'In this module the prize figures are from NS&I\'s {{draw}} draw and the tax figures are for {tax year}, from GOV.UK\'s guide to tax on savings interest. The savings rate, the salaries and inflation are suppositions, and the rate is taken to stay the same for the year.',
        { term: 'The <dfn>Personal Savings Allowance</dfn> is the interest a year taxed at nothing: {{psaBasic|gbp}} if your income puts you in the basic-rate band, {{psaHigher|gbp}} in the higher-rate band, and {{psaAdd|gbp}} in the additional-rate band. Interest above it is taxed at your band\'s rate.' },
        { box: 'met', tag: 'You\'ve already met this', body: [
          'A shop gives the first few items free and charges for the rest. The allowance is the free part: only interest past it is charged, at the rate of the band you are in.'
        ] },
        { box: 'example', tag: 'Worked example: £50,000 at a higher-rate salary', body: [
          'With a salary of {{salaryHigh|gbp}} you pay higher-rate tax, and the interest stays below the additional-rate band. The salary uses up the starting rate for savings, which applies only on low incomes.',
          { mb: [
            'Interest: {{maximum|gbp}} × {{sRate|pct1}}',
            '  = {{intMax}}',
            'Above allowance: {{intMax}} − {{psaHigher|gbp}}',
            '  = {{overHigh}}',
            'Tax: {{overHigh}} × {{higher|pct0}}',
            '  = {{taxHigh}}',
            'After tax: {{intMax}} − {{taxHigh}}',
            '  = <span class="hl">{{afterHigh}}</span>',
            'As a rate: {{afterHigh}} ÷ {{maximum|gbp}}',
            '  = {{afterHighRate}}'
          ] },
          { pln: '{{intMax}} of interest loses {{taxHigh}} in tax, leaving {{afterHigh}}: {{afterHighRate}} of the {{maximum|gbp}}.' }
        ] },
        { recap: [
          'Tax = (interest − allowance) × your band\'s rate.',
          'The allowance is {{psaBasic|gbp}}, {{psaHigher|gbp}} or {{psaAdd|gbp}} by band.'
        ] }
      ]
    },
    {
      title: 'Prizes against interest',
      body: [
        { box: 'example', tag: 'Worked example: £50,000, two bands', body: [
          { mb: [
            'Higher rate, after tax: {{afterHigh}}',
            'Basic rate: {{intMax}} − {{psaBasic|gbp}}',
            '  = {{overBasic}}',
            'Tax: {{overBasic}} × {{basic|pct0}}',
            '  = {{taxBasic}}',
            'After tax: {{intMax}} − {{taxBasic}}',
            '  = {{afterBasic}}',
            'Bonds, mean: {{maximum|gbp}} × {{rate|pct2}}',
            '  = {{meanMax}}',
            'Bonds, median: {{medMax|gbp}}'
          ] },
          { pln: 'On a supposed {{sRate|pct1}}, the higher-rate saver keeps {{afterHigh}} and the basic-rate saver on {{salaryBasic|gbp}} keeps {{afterBasic}}. Premium Bonds give a mean of {{meanMax}} and a median year of {{medMax|gbp}} (Module 3), free of tax.' }
        ] },
        { box: 'think', body: [
          '"Put the after-tax interest next to two Bond figures, not one: the mean, which counts the rare large prizes, and the median, the typical year. Here the higher-rate saver\'s interest is below both; the basic-rate saver\'s is between them."'
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'A higher-rate taxpayer has {{ten|gbp}}. Prizes are free of tax, so do Premium Bonds always come out ahead of {{sRate|pct1}} interest for them?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> {{ten|gbp}} at {{sRate|pct1}} is {{intTen}} of interest, inside the {{psaHigher|gbp}} allowance, so none of it is taxed. Premium Bonds give a mean of {{meanTen}} and a median year of {{medTen|gbp}}, both below the {{intTen}}. Being free of tax matters only for interest above the allowance.'
          ] } }
        ] },
        { recap: [
          'Compare after-tax interest with both the mean and the median prize.',
          'Interest inside the allowance is free of tax too.'
        ] }
      ]
    },
    {
      title: 'After prices rise',
      body: [
        { box: 'example', tag: 'Worked example: real returns at a supposed 3% inflation', body: [
          { mb: [
            'Bonds, median year:',
            '  ({{whole}} + {{medRateMax|pct3}}) ÷ ({{whole}} + {{inf|pct0}})',
            '  − {{whole}} = <span class="hl">{{realMed}}</span>',
            'Higher rate, interest:',
            '  ({{whole}} + {{afterHighRate|pct3}}) ÷ ({{whole}} + {{inf|pct0}})',
            '  − {{whole}} = {{realAfterHigh}}'
          ] },
          { pln: 'If prices rise {{inf|pct0}} in the year, the median year on {{maximum|gbp}} of Bonds ({{medRateMax}}) buys {{realMed}} more than the money did a year before, and the higher-rate saver\'s interest after tax ({{afterHighRate}}) {{realAfterHigh}} more. <a href="/everyday/inflation/module-2/">Inflation &amp; real returns, Module 2</a>, works real returns in full.' }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'A basic-rate saver earns {{intMax}} of interest. How much is taxed, and what is the tax?',
              verdict: '{{overBasic}} is taxed; the tax is {{taxBasic}}.',
              a: '{{intMax}} − {{psaBasic|gbp}} = {{overBasic}}; {{overBasic}} × {{basic|pct0}} = {{taxBasic}}.',
              think: '"Take off the allowance, then the band\'s rate."'
            },
            {
              q: 'An additional-rate saver earns {{intMax}} of interest. What is left after tax?',
              verdict: '{{afterAdd}}.',
              a: 'No allowance: {{intMax}} × {{additional|pct0}} = {{taxAdd}}; {{intMax}} − {{taxAdd}} = {{afterAdd}}.',
              think: '"No allowance at this band: all of it is taxed."'
            },
            {
              q: 'What is the real return on the higher-rate saver\'s {{afterHighRate}} after tax, with {{inf|pct0}} inflation?',
              verdict: '{{realAfterHigh}}.',
              a: '({{whole}} + {{afterHighRate|pct3}}) ÷ ({{whole}} + {{inf|pct0}}) − {{whole}} = {{realAfterHigh}}.',
              think: '"Divide, don\'t subtract."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'taxing all of the interest.', right: 'only interest above the allowance is taxed: {{overHigh}} of {{intMax}} at the higher rate.' },
            { wrong: 'comparing interest with the prize fund rate alone.', right: 'compare with the median year too: {{medMax|gbp}} against a mean of {{meanMax}} on {{maximum|gbp}}.' },
            { wrong: 'assuming free of tax always means more.', right: 'on {{ten|gbp}} the higher-rate saver\'s {{intTen}} is untaxed and above both Bond figures.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Interest: holding × savings rate',
            'Tax: (interest − allowance)',
            '  × your band\'s rate',
            'After tax: interest − tax',
            'Real: (one + rate)',
            '  ÷ (one + inflation) − one'
          ] }
        ] },
        { recap: [
          'Real returns divide by one plus inflation.',
          'Tax, the holding, the rates and luck all decide the comparison.'
        ] }
      ]
    }
  ],

  practice: [
    { q: 'What is the Personal Savings Allowance for a higher-rate taxpayer in {tax year}?', answer: 'psaHigher', explain: 'GOV.UK gives {{psaBasic|gbp}} for the basic rate, {{psaHigher|gbp}} for the higher rate and {{psaAdd|gbp}} for the additional rate.' },
    { q: 'How much tax does a higher-rate taxpayer pay on {{intMax}} of interest?', answer: 'taxHigh', explain: '({{intMax}} − {{psaHigher|gbp}}) × {{higher|pct0}}: {{overHigh}} × {{higher|pct0}} = {{taxHigh}}.' },
    { q: 'What yearly rate is {{afterBasic}} on {{maximum|gbp}}?', answer: 'afterBasicRate', explain: '{{afterBasic}} ÷ {{maximum|gbp}} = {{afterBasicRate}}.' },
    { q: 'How much interest does {{ten|gbp}} at {{sRate|pct1}} earn in a year?', answer: 'intTen', explain: '{{ten|gbp}} × {{sRate|pct1}} = {{intTen}}, inside the higher-rate allowance of {{psaHigher|gbp}}.' },
    { q: 'When does being free of tax help Premium Bonds against interest?', options: ['Only when the interest would be above the allowance', 'Always', 'Never'], answer: 'Only when the interest would be above the allowance', explain: 'Interest inside the Personal Savings Allowance is taxed at nothing too, so prizes being free of tax makes a difference only to interest above it.' }
  ],

  tool: { name: 'bondcompare', intro: 'Type a holding, a supposed savings rate and your other income to compare a year\'s interest after tax with the mean and median prizes.' }
};
