/* Pension maths, Module 3: the tax-free quarter.
 *
 * Content only. scripts/build-lessons.js turns this into
 * everyday/pensions/module-3/index.html (a free series: .claude/rules/lesson-standard.md,
 * "Free series"). Every tax and pension figure is named by path into
 * /assets/tax-rates.js; the pots and withdrawals are the examples' own.
 *
 * Rebuilt 15 Dec 2026 from the hand-written page. Its £200,000 pot (£50,000
 * tax-free), the £268,275 lump sum allowance and the £1,073,100 pot at which a
 * quarter reaches it reproduce and are kept. Corrected: the old page labelled
 * the £60,000 annual allowance "2025/26" on a 2026/27 site. Dropped: "completely
 * free of tax… one of the most generous features" and the lump-sum "strategies"
 * (advice). Added: what drawing taxable money in one year against two costs in
 * income tax, and the tapered annual allowance worked. Sources: GOV.UK, Tax on
 * your private pension contributions: lump sum allowance
 * (gov.uk/tax-on-your-private-pension/lump-sum-allowance); Tax when you get a
 * pension: what's tax-free (gov.uk/tax-on-pension/tax-free); GOV.UK, Work out your
 * tapered annual allowance; LITRG, pension contributions tax relief limits (the
 * MPAA follows taking taxable money flexibly).
 */
'use strict';

var inputs = {
  pot: 200000, draw: 60000, two: 2, half: 0.5, whole: 1, adjusted: 280000
};

var results = {
  tf: { is: 'pot * share', as: 'gbp' },
  rest: { is: 'pot - tf', as: 'gbp' },
  capPot: { is: 'lsa / share', as: 'gbp' },
  ufpls: { is: 'pa / (whole - share)', as: 'gbp' },
  ufTaxFree: { is: 'ufpls * share', as: 'gbp' },
  ufTaxable: { is: 'ufpls - ufTaxFree', as: 'gbp' },
  oneTaxable: { is: 'draw - pa', as: 'gbp' },
  oneBasic: { is: 'basicBand * basic', as: 'gbp' },
  oneHigherPart: { is: 'draw - pa - basicBand', as: 'gbp' },
  oneHigher: { is: 'oneHigherPart * higher', as: 'gbp' },
  taxOne: { is: 'oneBasic + oneHigher', as: 'gbp' },
  perYear: { is: 'draw / two', as: 'gbp' },
  taxEach: { is: '(perYear - pa) * basic', as: 'gbp' },
  taxTwo: { is: 'taxEach * two', as: 'gbp' },
  saved: { is: 'taxOne - taxTwo', as: 'gbp', sign: 'positive' },
  reduction: { is: '(adjusted - taperAdj) * half', as: 'gbp' },
  tapered: { is: 'aa - reduction', as: 'gbp' }
};

module.exports = {
  course: 'pensions',
  module: 3,
  title: 'The tax-free quarter',
  sub: 'How much of a pension can come out tax-free, the limit on it, what taking the taxed part in one year or two does to the tax, and the lower limits on paying in afterwards.',
  description: 'The 25% tax-free pension lump sum and its £268,275 limit, taking taxed money in one year against two, and the annual allowance, its taper and the MPAA.',
  next: 'Module 4 turns the rest of the pot into an income: an annuity, or drawing it down, and how long a pot lasts.',
  taxYear: '2026/27',
  tax: {
    share: 'pension.taxFreeShare', lsa: 'pension.lumpSumAllowance', aa: 'pension.annualAllowance', mpaa: 'pension.mpaa',
    taperAdj: 'pension.taperAdjusted', taperThreshold: 'pension.taperThreshold', taperMin: 'pension.taperMinimum',
    minAge: 'pension.minimumAge', minAgeLater: 'pension.minimumAgeFrom2028',
    pa: 'incomeTax.personalAllowance', basicBand: 'incomeTax.basicBand', basic: 'incomeTax.basic', higher: 'incomeTax.higher'
  },

  inputs: inputs,
  results: results,

  problem: [
    'You have taken your tax-free lump sum and want {{draw|gbp}} more from the rest of your pot, with no other income. You could take it all this tax year, or half this year and half next.',
    'How much income tax would taking it over two years save?',
    'By the end of this module you\'ll be able to work it out. (The answer is in section 2.)'
  ],
  one: 'A quarter of a pension can usually come out tax-free, up to a limit; the rest is taxed as income in the year it comes out, so when it comes out changes the tax.',
  outcomes: [
    'Work out the tax-free lump sum from a pot, and the pot at which the limit bites.',
    'Work out a withdrawal that is a quarter tax-free and the rest inside the personal allowance.',
    'Compare the income tax on taxed withdrawals taken in one year and in two.',
    'Work out a tapered annual allowance.'
  ],
  why: 'The tax on a pension depends on when and how the money comes out. The same pot can lose thousands more to income tax if it is taken in one go, and taking money can lower what you are allowed to pay in afterwards.',

  sections: [
    {
      title: 'A quarter tax-free',
      body: [
        'In this module we take a defined contribution pension (a pot of money, not a salary-linked scheme) in the {tax year} tax year, someone in England, Wales or Northern Ireland, and no protection from the old lifetime allowance rules.',
        'Money can usually come out of a pension from age {{minAge|int}}, rising to {{minAgeLater|int}} on 6 April 2028.',
        { term: 'You can usually take a quarter of a pension as a <dfn>tax-free lump sum</dfn>. The <dfn>lump sum allowance</dfn>, {{lsa|gbp}}, is the most you can take tax-free in lump sums across all your pensions.' },
        { box: 'example', tag: 'Worked example: a £200,000 pot', body: [
          { mb: [
            'Tax-free: {{pot|gbp}} × {{share|pct0}} = {{tf}}',
            'Taxed as drawn: {{pot|gbp}} − {{tf}}',
            '  = {{rest}}',
            'Limit reached at:',
            '  {{lsa|gbp}} ÷ {{share|pct0}} = <span class="hl">{{capPot}}</span>'
          ] },
          { pln: 'From {{pot|gbp}}, {{tf}} can come out tax-free; the other {{rest}} is taxed as income when it is taken. A quarter of a pot reaches the {{lsa|gbp}} limit only when the pot is {{capPot}}.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'You take {{tf}} tax-free in a year when your only other income is a small pension. Does the lump sum use up your personal allowance?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> The tax-free lump sum is not income for tax, so it does not count against the {{pa|gbp}} allowance (GOV.UK, Tax when you get a pension).'
          ] } }
        ] },
        { recap: [
          'A quarter is usually tax-free, up to {{lsa|gbp}} in all.',
          'The rest is taxed as income in the year it comes out.'
        ] }
      ]
    },
    {
      title: 'Taking it in pieces',
      body: [
        { term: 'Instead of one lump sum, money can come out as a series of lump sums straight from the pot. Each one is usually a quarter tax-free and three quarters taxed as income. Its formal name is an <dfn>uncrystallised funds pension lump sum</dfn>.' },
        { box: 'example', tag: 'Worked example: a withdrawal with no tax', body: [
          { mb: [
            'Withdrawal: {{pa|gbp}} ÷ ({{whole}} − {{share|pct0}})',
            '  = <span class="hl">{{ufpls}}</span>',
            'Tax-free: {{ufpls}} × {{share|pct0}} = {{ufTaxFree}}',
            'Taxed: {{ufpls}} − {{ufTaxFree}} = {{ufTaxable}}'
          ] },
          { pln: 'With no other income, a lump sum of {{ufpls}} is {{ufTaxFree}} tax-free and {{ufTaxable}} taxable, which the personal allowance covers. No income tax is due.' }
        ] },
        'The taxed part of a pension is income for the year it comes out, so a large amount in one year can reach the higher rate.',
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'One year:',
            '  Basic: {{basicBand|gbp}} × {{basic|pct0}} = {{oneBasic}}',
            '  Above: {{draw|gbp}} − {{pa|gbp}} − {{basicBand|gbp}}',
            '  = {{oneHigherPart}}',
            '  Higher: {{oneHigherPart}} × {{higher|pct0}} = {{oneHigher}}',
            '  Tax: {{oneBasic}} + {{oneHigher}} = {{taxOne}}',
            'Two years, each: {{draw|gbp}} ÷ {{two}} = {{perYear}}',
            '  Tax: ({{perYear}} − {{pa|gbp}}) × {{basic|pct0}}',
            '  = {{taxEach}}',
            '  Both: {{taxEach}} × {{two}} = {{taxTwo}}',
            'Saved: {{taxOne}} − {{taxTwo}} = <span class="hl">{{saved}}</span>'
          ] },
          { pln: 'Taken in one year, {{oneHigherPart}} of the {{draw|gbp}} is taxed at {{higher|pct0}} and the tax is {{taxOne}}. Taken over two years, all of it is inside the basic rate and a personal allowance is used each year: {{taxTwo}} in all, {{saved}} less.' }
        ] },
        { box: 'think', body: [
          '"Which band does each pound land in, and in which year? Splitting the money uses two personal allowances and two basic-rate bands instead of one of each."'
        ] },
        { recap: [
          'Pieces taken straight from the pot are each a quarter tax-free.',
          'Spreading taxed money over years can keep it out of the higher rate.'
        ] }
      ]
    },
    {
      title: 'Paying in afterwards',
      body: [
        { term: 'The <dfn>annual allowance</dfn>, {{aa|gbp}}, is the most that can go into your pensions in a year, from you and your employer, with the tax relief kept. Above it, a tax charge takes the relief back.' },
        { term: 'The <dfn>money purchase annual allowance</dfn> is a lower limit, {{mpaa|gbp}} a year, on what can go into defined contribution pensions with relief kept. It applies from the first time you take taxable money flexibly, including a lump sum of the kind in section 2.' },
        'Taking only the tax-free lump sum leaves the annual allowance as it was.',
        'High earners can have a lower allowance too. When threshold income is over {{taperThreshold|gbp}} and adjusted income (which includes the employer\'s contributions) is over {{taperAdj|gbp}}, the allowance falls by £1 for every £2 above {{taperAdj|gbp}}, to no less than {{taperMin|gbp}}.',
        { box: 'example', tag: 'Worked example: a tapered allowance', body: [
          { mb: [
            'Cut: ({{adjusted|gbp}} − {{taperAdj|gbp}}) × {{half|pct0}}',
            '  = {{reduction}}',
            'Allowance: {{aa|gbp}} − {{reduction}}',
            '  = <span class="hl">{{tapered}}</span>'
          ] },
          { pln: 'With adjusted income of {{adjusted|gbp}}, the allowance loses half of the {{adjusted|gbp}} − {{taperAdj|gbp}} above the limit, and is {{tapered}} for the year.' }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What is the tax-free lump sum from a {{pot|gbp}} pot?',
              verdict: '{{tf}}.',
              a: '{{pot|gbp}} × {{share|pct0}} = {{tf}}.',
              think: '"A quarter, and well under the limit."'
            },
            {
              q: 'With no other income, how big a lump sum straight from the pot is free of income tax?',
              verdict: '{{ufpls}}.',
              a: '{{pa|gbp}} ÷ ({{whole}} − {{share|pct0}}) = {{ufpls}}.',
              think: '"The taxed three quarters must fit inside the allowance."'
            },
            {
              q: 'What is the allowance with adjusted income of {{adjusted|gbp}}?',
              verdict: '{{tapered}}.',
              a: '{{aa|gbp}} − {{reduction}} = {{tapered}}.',
              think: '"Lose one for every two above the limit."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'thinking the whole pot comes out tax-free.', right: 'a quarter does: {{tf}} of {{pot|gbp}}; the other {{rest}} is taxed as it comes out.' },
            { wrong: 'taking taxed money in one year without counting the bands.', right: 'here one year costs {{taxOne}} and two years {{taxTwo}}.' },
            { wrong: 'taking taxable money and carrying on paying in as before.', right: 'from then on, only {{mpaa|gbp}} a year can go into defined contribution pots with relief.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Tax-free = pot × a quarter',
            'Limit reached at = allowance ÷ quarter',
            'Free piece: allowance ÷ three quarters',
            'Taper cut = (income − limit) ÷ two',
            'Allowance = full − taper cut'
          ] }
        ] },
        { recap: [
          'Taking taxable money lowers what you can pay in afterwards.',
          'Very high incomes have a tapered allowance.'
        ] }
      ]
    }
  ],

  practice: [
    { q: 'At what size of pot does a quarter reach the lump sum allowance?', answer: 'capPot', explain: '{{lsa|gbp}} ÷ {{share|pct0}} = {{capPot}}.' },
    { q: 'How much of a {{ufpls}} lump sum straight from the pot is tax-free?', answer: 'ufTaxFree', explain: '{{ufpls}} × {{share|pct0}} = {{ufTaxFree}}.' },
    { q: 'With no other income, what is the income tax on {{draw|gbp}} of taxed pension in one year?', answer: 'taxOne', explain: '{{oneBasic}} + {{oneHigher}} = {{taxOne}}.' },
    { q: 'How much tax does taking it over two years save?', answer: 'saved', explain: '{{taxOne}} − {{taxTwo}} = {{saved}}.' },
    { q: 'What is the annual allowance with adjusted income of {{adjusted|gbp}}?', answer: 'tapered', explain: '{{aa|gbp}} − {{reduction}} = {{tapered}}.' },
    { q: 'Which of these brings in the money purchase annual allowance?', options: ['Taking taxable money from the pot', 'Taking only the tax-free lump sum', 'Paying in more than last year'], answer: 'Taking taxable money from the pot', explain: 'The lower allowance follows taking taxable money flexibly; the tax-free lump sum alone leaves the annual allowance as it was.' }
  ]
};
