/* ISAs and savings tax, Module 1: how savings interest is taxed.
 *
 * Content only. scripts/build-lessons.js turns this into
 * everyday/isas/module-1/index.html (a free series:
 * .claude/rules/lesson-standard.md, "Free series").
 *
 * Written 22 Dec 2026 (Q81). Every tax figure (the personal allowance, the
 * Personal Savings Allowance, the starting rate for savings, the income tax
 * rates) is named by path into /assets/tax-rates.js. The salaries and the
 * interest are invented. Each saver's tax is worked here with the band the
 * example states; scripts/test-money-engine.js checks every one against the
 * table's shared sum, T.savingsTax (engineChecks), and that each saver is in
 * the band the text says. Source: GOV.UK, Tax on savings interest
 * (gov.uk/apply-tax-free-interest-on-savings).
 */
'use strict';

var inputs = {
  salaryA: 30000, salaryB: 60000, salaryC: 150000, salaryD: 15000,
  interest: 1500, intD: 4000, whole: 1
};

var results = {
  overA: { is: 'interest - psaBasic', as: 'gbp' },
  taxA: { is: 'overA * basicRate', as: 'gbp' },
  overB: { is: 'interest - psaHigher', as: 'gbp' },
  taxB: { is: 'overB * higherRate', as: 'gbp' },
  taxC: { is: 'interest * addRate', as: 'gbp' },
  usedD: { is: 'salaryD - pa', as: 'gbp' },
  startD: { is: 'startLimit - usedD', as: 'gbp' },
  overD: { is: 'intD - startD - psaBasic', as: 'gbp' },
  taxD: { is: 'overD * basicRate', as: 'gbp' }
};

module.exports = {
  course: 'isas',
  module: 1,
  title: 'Savings tax',
  sub: 'How savings interest is taxed: the Personal Savings Allowance by tax band, the starting rate for savings, and the tax on the same interest for four savers.',
  description: 'How savings interest is taxed in {tax year}: the Personal Savings Allowance at each band and the starting rate for savings, worked for four savers.',
  next: 'Module 2 asks when an ISA, whose interest is never taxed, makes a difference: the balance at which tax starts, and the rate a taxed account must pay to match.',
  taxYear: '2026/27',

  tax: {
    pa: 'incomeTax.personalAllowance',
    basicRate: 'incomeTax.basic', higherRate: 'incomeTax.higher', addRate: 'incomeTax.additional',
    psaBasic: 'personalSavingsAllowance.basic', psaHigher: 'personalSavingsAllowance.higher', psaAdd: 'personalSavingsAllowance.additional',
    startLimit: 'savingsStartingRate.limit', startRate: 'savingsStartingRate.rate'
  },

  // Checked by scripts/test-money-engine.js: each is T.savingsTax(interest, otherIncome).tax.
  engineChecks: [
    { name: 'taxA', figure: 'savingsTax', interest: 'interest', otherIncome: 'salaryA' },
    { name: 'taxB', figure: 'savingsTax', interest: 'interest', otherIncome: 'salaryB' },
    { name: 'taxC', figure: 'savingsTax', interest: 'interest', otherIncome: 'salaryC' },
    { name: 'taxD', figure: 'savingsTax', interest: 'intD', otherIncome: 'salaryD' }
  ],

  inputs: inputs,
  results: results,

  problem: [
    'Three people each earn {{interest|gbp}} of interest on their savings in a year. One earns a salary of {{salaryA|gbp}}, one {{salaryB|gbp}} and one {{salaryC|gbp}}.',
    'How much tax does each pay on the same interest? And what does a fourth person, on {{salaryD|gbp}}, pay on {{intD|gbp}} of interest?',
    'By the end of this module you\'ll be able to work out all four. (The answers are in sections 1 to 3.)'
  ],
  one: 'Savings interest is taxed at your band\'s rate, but only after an allowance that shrinks as the band rises, and on a low income after a starting rate band of tax-free interest too.',
  outcomes: [
    'Say how much interest is free of tax at each band.',
    'Work out the tax on a year\'s interest for a basic, higher and additional rate taxpayer.',
    'Work out how much of the starting rate for savings is left after other income.',
    'Explain why a higher earner can pay tax on less interest than a lower earner.'
  ],
  why: 'Whether tax on interest matters at all depends on your income and how much interest you earn. It decides whether an account free of tax would change anything, which is the next module\'s question.',

  sections: [
    {
      title: 'The allowance by band',
      body: [
        'In this module every salary and amount of interest is invented, and the tax figures are those for {tax year}. We assume the salary is each saver\'s only other income, and that the saver lives anywhere in the UK: savings interest is taxed at the same rates in every part of it.',
        { term: 'The <dfn>Personal Savings Allowance</dfn> is the interest a year taxed at nothing: {{psaBasic|gbp}} if your income puts you in the basic-rate band, {{psaHigher|gbp}} in the higher-rate band, and {{psaAdd|gbp}} in the additional-rate band. Interest above it is taxed at your band\'s rate.' },
        { box: 'met', tag: 'You\'ve already met this', body: [
          'A shop gives the first few items free and charges for the rest. The allowance is the free part. Where the comparison stops: here the free part gets smaller as you earn more.'
        ] },
        { box: 'example', tag: 'Worked example: basic and higher rate', body: [
          { mb: [
            'Salary {{salaryA|gbp}}, basic rate:',
            '  {{interest|gbp}} − {{psaBasic|gbp}} = {{overA}}',
            '  {{overA}} × {{basicRate|pct0}} = <span class="hl">{{taxA}}</span>',
            'Salary {{salaryB|gbp}}, higher rate:',
            '  {{interest|gbp}} − {{psaHigher|gbp}} = {{overB}}',
            '  {{overB}} × {{higherRate|pct0}} = <span class="hl">{{taxB}}</span>'
          ] },
          { pln: 'On the same {{interest|gbp}} of interest, the basic-rate saver pays {{taxA}} and the higher-rate saver {{taxB}}: a smaller allowance and a higher rate.' }
        ] },
        { box: 'think', body: [
          '"Which band am I in, with the interest added to my salary? That tells me the allowance. Take it off the interest, and tax what is left at the band\'s rate."'
        ] },
        { recap: [
          'Allowance: {{psaBasic|gbp}} basic rate, {{psaHigher|gbp}} higher rate, {{psaAdd|gbp}} additional rate.',
          'Tax = (interest − allowance) × the band\'s rate.'
        ] }
      ]
    },
    {
      title: 'The additional rate',
      body: [
        'With a salary of {{salaryC|gbp}}, income is in the additional-rate band, where the allowance is {{psaAdd|gbp}}: every pound of interest is taxed.',
        { box: 'example', tag: 'Worked example: additional rate', body: [
          { mb: [
            'Salary {{salaryC|gbp}}, additional rate:',
            '  {{interest|gbp}} × {{addRate|pct0}} = <span class="hl">{{taxC}}</span>'
          ] },
          { pln: 'The additional-rate saver pays {{taxC}} on the same {{interest|gbp}}: no allowance, and the highest rate.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'A higher earner pays more tax, so do they get a bigger Personal Savings Allowance to make up for it?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: a smaller one.</strong> It is {{psaBasic|gbp}} at the basic rate, {{psaHigher|gbp}} at the higher rate and {{psaAdd|gbp}} at the additional rate.'
          ] } }
        ] },
        { recap: [
          'At the additional rate there is no allowance.',
          'Here that is {{taxC}} on {{interest|gbp}} of interest.'
        ] }
      ]
    },
    {
      title: 'The starting rate for savings',
      body: [
        { term: 'The <dfn>personal allowance</dfn> is the income a year taxed at nothing, {{pa|gbp}} in {tax year}. Other income such as a salary uses it first.' },
        { term: 'The <dfn>starting rate for savings</dfn> taxes up to {{startLimit|gbp}} of interest at {{startRate|pct0}}. Every pound of other income above the personal allowance takes a pound off that {{startLimit|gbp}}, so it helps only on a low income.' },
        { box: 'example', tag: 'Worked example: a salary of {{salaryD|gbp}}', body: [
          { mb: [
            'Salary above the allowance:',
            '  {{salaryD|gbp}} − {{pa|gbp}} = {{usedD}}',
            'Starting rate left:',
            '  {{startLimit|gbp}} − {{usedD}} = {{startD}}',
            'Interest taxed:',
            '  {{intD|gbp}} − {{startD}} − {{psaBasic|gbp}}',
            '  = {{overD}}',
            'Tax: {{overD}} × {{basicRate|pct0}}',
            '  = <span class="hl">{{taxD}}</span>'
          ] },
          { pln: 'The salary uses {{usedD}} of the starting rate, leaving {{startD}} of interest at {{startRate|pct0}}. The next {{psaBasic|gbp}} is the Personal Savings Allowance, and only {{overD}} is taxed: {{taxD}}.' }
        ] },
        { wonder: {
          title: 'What if the salary is below the personal allowance?',
          body: [
            'Then the unused personal allowance covers interest first, then the whole starting rate band, then the Personal Savings Allowance. Someone with little other income can earn a good deal of interest before any is taxed.'
          ]
        } },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'A basic-rate saver earns {{interest|gbp}} of interest. How much is taxed, and what is the tax?',
              verdict: '{{overA}} taxed; {{taxA}} of tax.',
              a: '{{interest|gbp}} − {{psaBasic|gbp}} = {{overA}}, and {{overA}} × {{basicRate|pct0}} = {{taxA}}.',
              think: '"Take off the basic-rate allowance, then a fifth of the rest."'
            },
            {
              q: 'On a salary of {{salaryD|gbp}}, how much of the starting rate for savings is left?',
              verdict: '{{startD}}.',
              a: '{{salaryD|gbp}} − {{pa|gbp}} = {{usedD}} uses it up; {{startLimit|gbp}} − {{usedD}} = {{startD}}.',
              think: '"Every pound of salary above the allowance takes a pound off the band."'
            },
            {
              q: 'An additional-rate saver earns {{interest|gbp}} of interest. What is the tax?',
              verdict: '{{taxC}}.',
              a: 'There is no allowance: {{interest|gbp}} × {{addRate|pct0}} = {{taxC}}.',
              think: '"No allowance at all: the rate on every pound."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'taking the {{psaBasic|gbp}} allowance whatever your band.', right: 'it is {{psaHigher|gbp}} at the higher rate and {{psaAdd|gbp}} at the additional rate.' },
            { wrong: 'taxing all the interest once it passes the allowance.', right: 'only the part above the allowance is taxed: {{overA}} of {{interest|gbp}} here.' },
            { wrong: 'thinking the starting rate for savings helps everyone.', right: 'other income above the personal allowance uses it up; on {{salaryA|gbp}} none is left.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Starting rate left =',
            '  limit − (other income − allowance)',
            'Then the Personal Savings Allowance:',
            '  basic {{psaBasic|gbp}}, higher {{psaHigher|gbp}}',
            '  additional {{psaAdd|gbp}}',
            'Tax = the interest above both',
            '  × the band\'s rate'
          ] }
        ] },
        { recap: [
          'A low income leaves some of the starting rate for savings.',
          'Here {{intD|gbp}} of interest on {{salaryD|gbp}} pays {{taxD}}.'
        ] }
      ]
    }
  ],

  practice: [
    { q: 'A saver on {{salaryA|gbp}} earns {{interest|gbp}} of interest. What is the tax on it?', answer: 'taxA', explain: '{{interest|gbp}} − {{psaBasic|gbp}} = {{overA}}, and {{overA}} × {{basicRate|pct0}} = {{taxA}}.' },
    { q: 'A saver on {{salaryB|gbp}} earns the same {{interest|gbp}}. What is the tax?', answer: 'taxB', explain: '{{interest|gbp}} − {{psaHigher|gbp}} = {{overB}}, and {{overB}} × {{higherRate|pct0}} = {{taxB}}.' },
    { q: 'A saver on {{salaryC|gbp}} earns the same {{interest|gbp}}. What is the tax?', answer: 'taxC', explain: 'At the additional rate the allowance is {{psaAdd|gbp}}: {{interest|gbp}} × {{addRate|pct0}} = {{taxC}}.' },
    { q: 'On a salary of {{salaryD|gbp}}, how much of the starting rate for savings is left?', answer: 'startD', explain: '{{salaryD|gbp}} − {{pa|gbp}} = {{usedD}}; {{startLimit|gbp}} − {{usedD}} = {{startD}}.' },
    { q: 'That saver earns {{intD|gbp}} of interest. What is the tax on it?', answer: 'taxD', explain: '{{intD|gbp}} − {{startD}} − {{psaBasic|gbp}} = {{overD}} is taxed, and {{overD}} × {{basicRate|pct0}} = {{taxD}}.' },
    { q: 'How does the Personal Savings Allowance change as income rises?', options: ['It gets smaller', 'It gets bigger', 'It stays the same'], answer: 'It gets smaller', explain: 'It is {{psaBasic|gbp}} at the basic rate, {{psaHigher|gbp}} at the higher rate and {{psaAdd|gbp}} at the additional rate.' }
  ]
};
