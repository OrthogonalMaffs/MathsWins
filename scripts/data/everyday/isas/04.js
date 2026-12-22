/* ISAs and savings tax, Module 4: tax-free growth over years.
 *
 * Content only. scripts/build-lessons.js turns this into
 * everyday/isas/module-4/index.html (a free series:
 * .claude/rules/lesson-standard.md, "Free series").
 *
 * Written 22 Dec 2026 (Q81). The deposit is a year's ISA allowance and the tax
 * figures are the table's, all named by path into /assets/tax-rates.js; the
 * salary and the rate are invented. Interest is paid once a year and, like the
 * tax on it, rounded to the penny. Each year's figures are results below, one
 * set per year (written by the loop), never typed. scripts/test-money-engine.js
 * runs the same years a second way: the ISA through the money engine's growth(),
 * the taxed account with each year's tax from the table's T.savingsTax, and
 * checks every year's figures, and that the saver stays in the higher-rate band
 * with a full personal allowance.
 */
'use strict';

var YEARS = 10;

var inputs = {
  salary: 60000, rate: 0.045, whole: 1, years: YEARS
};

// Year k: the ISA (iK) grows by its interest; the taxed account (tK) earns
// interest nK, pays tax xK on what is above the higher-rate allowance, and
// keeps the rest.
var results = {
  i0: { is: 'deposit', as: 'gbpAbs', sign: 'positive' },
  t0: { is: 'deposit', as: 'gbpAbs', sign: 'positive' }
};
var taxNames = [];
for (var k = 1; k <= YEARS; k++) {
  results['g' + k] = { is: 'pence(i' + (k - 1) + ' * rate)', as: 'gbpAbs', sign: 'positive' };
  results['i' + k] = { is: 'i' + (k - 1) + ' + g' + k, as: 'gbpAbs', sign: 'positive' };
  results['n' + k] = { is: 'pence(t' + (k - 1) + ' * rate)', as: 'gbpAbs', sign: 'positive' };
  results['o' + k] = { is: 'n' + k + ' - psaHigher', as: 'gbpAbs', sign: 'positive' };
  results['x' + k] = { is: 'pence(o' + k + ' * higherRate)', as: 'gbpAbs', sign: 'positive' };
  results['t' + k] = { is: 't' + (k - 1) + ' + n' + k + ' - x' + k, as: 'gbpAbs', sign: 'positive' };
  taxNames.push('x' + k);
}
results.taxSum = { is: taxNames.join(' + '), as: 'gbpAbs', sign: 'positive' };
results.diff = { is: 'i' + YEARS + ' - t' + YEARS, as: 'gbpAbs', sign: 'positive' };
results.extra = { is: 'diff - taxSum', as: 'gbpAbs', sign: 'positive' };

var rows = [];
for (var y = 1; y <= YEARS; y++) rows.push([String(y), '{{i' + y + '}}', '{{t' + y + '}}', '{{x' + y + '}}']);

module.exports = {
  course: 'isas',
  module: 4,
  title: 'Years of growth',
  sub: 'The same deposit grown for ten years in an ISA and in a taxed account, with the tax worked each year, and why the gap is bigger than the tax paid.',
  description: 'A year\'s ISA allowance grown for ten years in an ISA and in a taxed account at an invented rate, with the tax worked each year for a higher-rate saver.',
  next: 'That is the last module of ISAs and savings tax. The topic page lists all four modules and the free calculators that go with them.',
  taxYear: '2026/27',

  tax: {
    deposit: 'isa.allowance', psaHigher: 'personalSavingsAllowance.higher', higherRate: 'incomeTax.higher'
  },

  inputs: inputs,
  results: results,

  problem: [
    'A higher-rate taxpayer puts {{deposit|gbp}}, a year\'s ISA allowance, into savings paying {{rate|pct1}} a year, and leaves it for {{years}} years.',
    'How much more is there at the end in an ISA than in an account whose interest is taxed? Is the difference just the tax paid?',
    'By the end of this module you\'ll be able to work it out. (The answers are in section 3.)'
  ],
  one: 'Tax taken from interest each year also stops earning interest, so over years an ISA\'s lead grows by more than the tax alone.',
  outcomes: [
    'Work out a year of growth in an ISA and in a taxed account.',
    'Carry the sums on year by year.',
    'Compare the two balances after a run of years.',
    'Explain why the gap is bigger than the tax paid.'
  ],
  why: 'A year\'s tax on interest can look small. Over years it compounds: the money taken in tax would itself have earned interest. Seeing it year by year shows where the gap comes from.',

  sections: [
    {
      title: 'The first year',
      body: [
        { term: 'An <dfn>ISA</dfn> (individual savings account) is an account whose interest and growth are free of income tax, up to {{deposit|gbp}} paid in a tax year.' },
        'In this module the rate and the salary are invented, and the tax figures are those for {tax year}. We assume the rate stays the same, interest is paid once a year and rounded to the penny, the saver stays a higher-rate taxpayer on a salary of {{salary|gbp}} with no other savings income, the tax is rounded to the penny and taken from the account, and the tax rules stay as they are. Module 1 showed how savings interest is taxed; Module 2 how much an ISA can take in a year.',
        { box: 'example', tag: 'Worked example: year one', body: [
          { mb: [
            'ISA interest:',
            '  {{i0}} × {{rate|pct1}} = {{g1}}',
            'ISA: {{i0}} + {{g1}} = {{i1}}',
            'Taxed account interest:',
            '  {{t0}} × {{rate|pct1}} = {{n1}}',
            'Above the allowance:',
            '  {{n1}} − {{psaHigher|gbp}} = {{o1}}',
            'Tax: {{o1}} × {{higherRate|pct0}} = {{x1}}',
            'Kept: {{t0}} + {{n1}} − {{x1}}',
            '  = <span class="hl">{{t1}}</span>'
          ] },
          { pln: 'After one year the ISA holds {{i1}} and the taxed account {{t1}}: the difference is the {{x1}} of tax.' }
        ] },
        { recap: [
          'Each year: interest, less tax on what is above the allowance.',
          'In the ISA nothing is taken.'
        ] }
      ]
    },
    {
      title: 'Year by year',
      body: [
        'The second year starts from each account\'s new balance. The taxed account earns interest on {{t1}}, not on {{i1}}.',
        { box: 'example', tag: 'Worked example: year two', body: [
          { mb: [
            'ISA: {{i1}} × {{rate|pct1}} = {{g2}}',
            '  {{i1}} + {{g2}} = {{i2}}',
            'Taxed: {{t1}} × {{rate|pct1}} = {{n2}}',
            '  {{n2}} − {{psaHigher|gbp}} = {{o2}}',
            '  {{o2}} × {{higherRate|pct0}} = {{x2}}',
            '  {{t1}} + {{n2}} − {{x2}}',
            '  = <span class="hl">{{t2}}</span>'
          ] },
          { pln: 'In year two the ISA earns {{g2}} and the taxed account {{n2}}, less {{x2}} of tax: the taxed account earns less because it started from less.' }
        ] },
        { box: 'think', body: [
          '"Each year I do the same three steps on the taxed account: interest on what is there, tax on the part above the allowance, add what is left."'
        ] },
        'Carrying on the same way for {{years}} years, with each row worked from the one before:',
        { table: {
          head: ['Year', 'ISA', 'Taxed account', 'Tax that year'],
          numeric: [1, 2, 3],
          rows: rows
        } },
        { recap: [
          'Each year starts from the balance the year before left.',
          'The tax rises a little each year, as the taxed account grows.'
        ] }
      ]
    },
    {
      title: 'The gap after {{years}} years',
      body: [
        { box: 'example', tag: 'Worked example: the difference', body: [
          { mb: [
            'After {{years}} years:',
            '  {{i10}} − {{t10}} = <span class="hl">{{diff}}</span>',
            'Tax paid in all: {{taxSum}}',
            'Gap beyond the tax:',
            '  {{diff}} − {{taxSum}} = {{extra}}'
          ] },
          { pln: 'After {{years}} years the ISA holds {{diff}} more than the taxed account. The tax paid comes to {{taxSum}}; the other {{extra}} is the interest that tax would have earned had it stayed in the account.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'Is the ISA\'s lead after {{years}} years just the tax the taxed account paid?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: more.</strong> The tax was {{taxSum}}, but the lead is {{diff}}. Each year\'s tax also stops earning interest in the years after.'
          ] } }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'In year one, the taxed account earns {{n1}}. What is the tax on it?',
              verdict: '{{x1}}.',
              a: '{{n1}} − {{psaHigher|gbp}} = {{o1}}, and {{o1}} × {{higherRate|pct0}} = {{x1}}.',
              think: '"Take off the higher-rate allowance, then two fifths of the rest."'
            },
            {
              q: 'In year two, what does the taxed account earn on {{t1}}?',
              verdict: '{{n2}}.',
              a: '{{t1}} × {{rate|pct1}} = {{n2}}.',
              think: '"The rate on what is in the account now."'
            },
            {
              q: 'After {{years}} years, by how much does the ISA lead?',
              verdict: '{{diff}}.',
              a: '{{i10}} − {{t10}} = {{diff}}.',
              think: '"Compare the two balances at the end."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'working every year\'s interest on the first deposit.', right: 'work it on the balance the year before left: {{t1}} in year two.' },
            { wrong: 'taxing all of the interest.', right: 'tax only what is above the allowance: {{o1}} of {{n1}} in year one.' },
            { wrong: 'taking the tax paid as the whole gap.', right: 'the gap is {{diff}}, {{extra}} more than the {{taxSum}} of tax.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'ISA each year:',
            '  balance + balance × rate',
            'Taxed account each year:',
            '  interest = balance × rate',
            '  tax = (interest − allowance)',
            '    × tax rate',
            '  balance + interest − tax',
            'Gap = ISA − taxed account'
          ] }
        ] },
        { recap: [
          'Over years, an ISA\'s lead is the tax plus the interest the tax would have earned.',
          'Here {{diff}} after {{years}} years, against {{taxSum}} of tax.'
        ] }
      ]
    }
  ],

  practice: [
    { q: 'What does the ISA earn in year one?', answer: 'g1', explain: '{{i0}} × {{rate|pct1}} = {{g1}}.' },
    { q: 'What tax does the taxed account pay in year one?', answer: 'x1', explain: '{{n1}} − {{psaHigher|gbp}} = {{o1}}, and {{o1}} × {{higherRate|pct0}} = {{x1}}.' },
    { q: 'What is in the taxed account after year two?', answer: 't2', explain: '{{t1}} × {{rate|pct1}} = {{n2}}; {{n2}} − {{psaHigher|gbp}} = {{o2}}; {{o2}} × {{higherRate|pct0}} = {{x2}}; {{t1}} + {{n2}} − {{x2}} = {{t2}}.' },
    { q: 'After {{years}} years, by how much does the ISA lead?', answer: 'diff', explain: '{{i10}} − {{t10}} = {{diff}}.' },
    { q: 'How much of that lead is more than the tax paid?', answer: 'extra', explain: '{{diff}} − {{taxSum}} = {{extra}}: the interest the tax would have earned.' },
    { q: 'Why is the ISA\'s lead bigger than the tax paid?', options: ['Tax taken also stops earning interest', 'The ISA pays a higher rate', 'The allowance falls each year'], answer: 'Tax taken also stops earning interest', explain: 'Both accounts pay the same rate; each year\'s tax leaves the taxed account and earns nothing after, so the lead grows by more than the tax: {{diff}} against {{taxSum}}.' }
  ]
};
