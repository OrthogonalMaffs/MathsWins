/* ISAs and savings tax, Module 2: when an ISA makes a difference.
 *
 * Content only. scripts/build-lessons.js turns this into
 * everyday/isas/module-2/index.html (a free series:
 * .claude/rules/lesson-standard.md, "Free series").
 *
 * Written 22 Dec 2026 (Q81). The ISA allowance, the Personal Savings Allowance
 * and the income tax rates are named by path into /assets/tax-rates.js; the
 * savings rate is invented. The higher-rate saver's tax on a year's allowance
 * is checked against T.savingsTax by scripts/test-money-engine.js
 * (engineChecks), with an invented salary. Sources: GOV.UK, Individual Savings
 * Accounts (gov.uk/individual-savings-accounts) and Tax on savings interest
 * (gov.uk/apply-tax-free-interest-on-savings).
 */
'use strict';

var inputs = {
  rate: 0.04, salaryB: 60000, whole: 1
};

var results = {
  balBasic: { is: 'psaBasic / rate', as: 'gbp' },
  balHigher: { is: 'psaHigher / rate', as: 'gbp' },
  eqBasic: { is: 'rate / (whole - basicRate)', as: 'pct2' },
  eqHigher: { is: 'rate / (whole - higherRate)', as: 'pct2' },
  eqAdd: { is: 'rate / (whole - addRate)', as: 'pct2' },
  intIsa: { is: 'isa * rate', as: 'gbp' },
  overHigher: { is: 'intIsa - psaHigher', as: 'gbp' },
  taxHigher: { is: 'overHigher * higherRate', as: 'gbp' }
};

module.exports = {
  course: 'isas',
  module: 2,
  title: 'When ISAs matter',
  sub: 'When an ISA changes the tax on savings: the balance at which interest reaches the allowance, the rate a taxed account must pay to match one free of tax, and a year\'s allowance.',
  description: 'When an ISA makes a difference: the balance at which interest passes the allowance, the taxed rate that matches a tax-free one, and the {tax year} allowance.',
  next: 'Module 3 turns to the Lifetime ISA: the government\'s bonus, and the charges for taking money out.',
  taxYear: '2026/27',

  tax: {
    isa: 'isa.allowance',
    basicRate: 'incomeTax.basic', higherRate: 'incomeTax.higher', addRate: 'incomeTax.additional',
    psaBasic: 'personalSavingsAllowance.basic', psaHigher: 'personalSavingsAllowance.higher', psaAdd: 'personalSavingsAllowance.additional'
  },

  engineChecks: [
    { name: 'taxHigher', figure: 'savingsTax', interest: 'intIsa', otherIncome: 'salaryB' }
  ],

  inputs: inputs,
  results: results,

  problem: [
    'Suppose a savings account and a cash ISA both pay {{rate|pct1}} a year.',
    'How much can you hold in the savings account before any of its interest is taxed? What rate would it have to pay to match the ISA once tax is taken? And does moving a year\'s allowance into the ISA save anything?',
    'By the end of this module you\'ll be able to work out all three, at each tax band. (The answers are in sections 1 to 3.)'
  ],
  one: 'An ISA only changes your tax once your interest passes the Personal Savings Allowance; past that, a taxed account must pay the ISA\'s rate divided by one less the tax rate to match it.',
  outcomes: [
    'Work out the balance at which a year\'s interest reaches the allowance, at each band.',
    'Work out the rate a taxed account must pay to match one free of tax.',
    'Say how much can be paid into ISAs in a tax year.',
    'Work out what a year\'s allowance in an ISA saves at the higher rate.'
  ],
  why: 'An ISA is often described as the obvious home for savings. For many savers the allowance already covers their interest, and the ISA changes nothing; for others it does. The sums say which.',

  sections: [
    {
      title: 'Where tax starts',
      body: [
        { term: 'An <dfn>ISA</dfn> (individual savings account) is an account whose interest and growth are free of income tax. What you can pay in each tax year is limited.' },
        'In this module the tax figures are those for {tax year}; the savings rate and the salary are invented, and we assume the rate stays the same for the year and the interest is the saver\'s only savings income. The Personal Savings Allowance, from Module 1, is {{psaBasic|gbp}} of interest at the basic rate, {{psaHigher|gbp}} at the higher rate and {{psaAdd|gbp}} at the additional rate.',
        { box: 'example', tag: 'Worked example: the balance where tax starts', body: [
          { mb: [
            'Basic rate:',
            '  {{psaBasic|gbp}} ÷ {{rate|pct1}} = <span class="hl">{{balBasic}}</span>',
            'Higher rate:',
            '  {{psaHigher|gbp}} ÷ {{rate|pct1}} = <span class="hl">{{balHigher}}</span>'
          ] },
          { pln: 'At {{rate|pct1}}, a basic-rate saver pays no tax on interest below {{balBasic}} of savings, and a higher-rate saver below {{balHigher}}. An additional-rate saver has no allowance, so tax starts with the first pound.' }
        ] },
        { recap: [
          'Tax starts where interest reaches the allowance: allowance ÷ rate.',
          'Below that, an ISA makes no difference to the tax.'
        ] }
      ]
    },
    {
      title: 'The rate that matches',
      body: [
        'Once interest is above the allowance, each pound of it in a taxed account keeps one less the tax rate. To match an ISA paying {{rate|pct1}}, the taxed account must pay more. We assume all its interest is above the allowance.',
        { box: 'example', tag: 'Worked example: matching {{rate|pct1}} free of tax', body: [
          { mb: [
            'Basic rate:',
            '  {{rate|pct1}} ÷ ({{whole}} − {{basicRate|pct0}}) = {{eqBasic}}',
            'Higher rate:',
            '  {{rate|pct1}} ÷ ({{whole}} − {{higherRate|pct0}}) = {{eqHigher}}',
            'Additional rate:',
            '  {{rate|pct1}} ÷ ({{whole}} − {{addRate|pct0}}) = {{eqAdd}}'
          ] },
          { pln: 'On interest above the allowance, a taxed account must pay {{eqBasic}} to match {{rate|pct1}} free of tax at the basic rate, {{eqHigher}} at the higher rate and {{eqAdd}} at the additional rate.' }
        ] },
        { box: 'think', body: [
          '"Tax takes a fifth, two fifths or a bit under half. What is left must still come to {{rate|pct1}}, so the rate before tax is {{rate|pct1}} divided by what is left."'
        ] },
        { recap: [
          'Matching rate = the ISA\'s rate ÷ (one − the tax rate).',
          'It only matters for interest above the allowance.'
        ] }
      ]
    },
    {
      title: 'A year\'s allowance',
      body: [
        { term: 'The <dfn>ISA allowance</dfn> is the most you can pay into ISAs in a tax year, all kinds together: {{isa|gbp}} in {tax year}. What you do not use in one year is not carried to the next.' },
        { box: 'example', tag: 'Worked example: {{isa|gbp}} at {{rate|pct1}}, higher rate', body: [
          { mb: [
            'A year\'s interest:',
            '  {{isa|gbp}} × {{rate|pct1}} = {{intIsa}}',
            'Above the allowance:',
            '  {{intIsa}} − {{psaHigher|gbp}} = {{overHigher}}',
            'Tax in a taxed account:',
            '  {{overHigher}} × {{higherRate|pct0}} = <span class="hl">{{taxHigher}}</span>'
          ] },
          { pln: 'A higher-rate saver on a salary of {{salaryB|gbp}} who holds {{isa|gbp}} at {{rate|pct1}} in a taxed account pays {{taxHigher}} of tax on its interest in a year; in an ISA, none. That is all this year\'s ISA allowance can hold.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'A basic-rate saver with no other savings moves {{isa|gbp}} into a cash ISA paying {{rate|pct1}}. Does that save them tax this year?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> The interest is {{intIsa}}, inside their {{psaBasic|gbp}} allowance, so it would not have been taxed anyway.'
          ] } }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'At {{rate|pct1}}, how much can a higher-rate saver hold before any interest is taxed?',
              verdict: '{{balHigher}}.',
              a: '{{psaHigher|gbp}} ÷ {{rate|pct1}} = {{balHigher}}.',
              think: '"Which balance earns exactly the allowance in a year?"'
            },
            {
              q: 'What rate must a taxed account pay a basic-rate saver to match {{rate|pct1}} free of tax, on interest above the allowance?',
              verdict: '{{eqBasic}}.',
              a: '{{rate|pct1}} ÷ ({{whole}} − {{basicRate|pct0}}) = {{eqBasic}}.',
              think: '"Four fifths of the rate must come to {{rate|pct1}}."'
            },
            {
              q: 'How much tax does a higher-rate saver pay in a year on {{isa|gbp}} at {{rate|pct1}} in a taxed account?',
              verdict: '{{taxHigher}}.',
              a: '{{isa|gbp}} × {{rate|pct1}} = {{intIsa}}; {{intIsa}} − {{psaHigher|gbp}} = {{overHigher}}; {{overHigher}} × {{higherRate|pct0}} = {{taxHigher}}.',
              think: '"Interest, less the allowance, times the rate."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'assuming an ISA always saves tax.', right: 'below {{balBasic}} at {{rate|pct1}}, a basic-rate saver pays none anyway.' },
            { wrong: 'comparing a taxed account\'s rate with an ISA\'s as they stand.', right: 'divide the ISA\'s rate by one less the tax rate: {{eqHigher}} matches {{rate|pct1}} at the higher rate.' },
            { wrong: 'thinking an unused allowance carries over.', right: 'it is {{isa|gbp}} for {tax year} only.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Balance where tax starts =',
            '  allowance ÷ rate',
            'Taxed rate that matches =',
            '  ISA rate ÷ (one − tax rate)',
            'Tax on a year\'s interest =',
            '  (interest − allowance) × tax rate'
          ] }
        ] },
        { recap: [
          'An ISA holds up to {{isa|gbp}} of new money in {tax year}.',
          'It saves tax only on interest above the allowance: {{taxHigher}} a year here at the higher rate.'
        ] }
      ]
    }
  ],

  practice: [
    { q: 'At {{rate|pct1}}, how much can a basic-rate saver hold before any interest is taxed?', answer: 'balBasic', explain: '{{psaBasic|gbp}} ÷ {{rate|pct1}} = {{balBasic}}.' },
    { q: 'At {{rate|pct1}}, how much can a higher-rate saver hold before any interest is taxed?', answer: 'balHigher', explain: '{{psaHigher|gbp}} ÷ {{rate|pct1}} = {{balHigher}}.' },
    { q: 'What rate must a taxed account pay a higher-rate saver to match {{rate|pct1}} free of tax, on interest above the allowance?', answer: 'eqHigher', explain: '{{rate|pct1}} ÷ ({{whole}} − {{higherRate|pct0}}) = {{eqHigher}}.' },
    { q: 'And an additional-rate saver?', answer: 'eqAdd', explain: '{{rate|pct1}} ÷ ({{whole}} − {{addRate|pct0}}) = {{eqAdd}}.' },
    { q: 'What is the interest on {{isa|gbp}} at {{rate|pct1}} for a year?', answer: 'intIsa', explain: '{{isa|gbp}} × {{rate|pct1}} = {{intIsa}}.' },
    { q: 'A basic-rate saver\'s only interest is {{intIsa}}. Would an ISA save them tax this year?', options: ['No: it is inside the allowance', 'Yes: all interest is taxed', 'Yes: half of it is taxed'], answer: 'No: it is inside the allowance', explain: 'The basic-rate allowance is {{psaBasic|gbp}}, and {{intIsa}} is below it.' }
  ]
};
