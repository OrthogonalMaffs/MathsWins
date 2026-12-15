/* Pension maths, Module 1: tax relief.
 *
 * Content only. scripts/build-lessons.js turns this into
 * everyday/pensions/module-1/index.html (a free series: .claude/rules/lesson-standard.md,
 * "Free series"). Every tax figure is named by path into /assets/tax-rates.js;
 * the contributions and salaries are the examples' own.
 *
 * Rebuilt 15 Dec 2026 from the hand-written page. Jon's decision (15 Dec): pension
 * tax relief moves here from UK tax maths. The old page's £80 / £60 / £55 costs
 * reproduce and are kept. Corrected: its "£100k–£125k band: £62 relief" row sat
 * under relief at source, which never returns National Insurance; relief at source
 * in that band is worth 60% (worked in section 3), and the 2% NI only comes with
 * salary sacrifice. Dropped as unsourced or marketing: "the single biggest
 * incentive in the UK tax system", "millions of people either don't understand it
 * or don't claim all of it", "no other savings vehicle in the UK with returns like
 * these", "refusing free money", "max out the match first" (advice). Sources for
 * the rules: GOV.UK, Tax on your private pension contributions: tax relief
 * (gov.uk/tax-on-your-private-pension/pension-tax-relief); HMRC Pensions Tax Manual
 * PTM044220 (relief at source). The salary sacrifice NI cap from 6 April 2029 is
 * as PROJECT.md and the salary sacrifice article state it.
 */
'use strict';

var inputs = {
  gross: 100, salary: 110000, big: 10000, half: 0.5, sacCap: 2000
};

var results = {
  topUp: { is: 'gross * basic', as: 'gbp' },
  netBasic: { is: 'gross - topUp', as: 'gbp' },
  topUpShare: { is: 'topUp / netBasic', as: 'pct0' },
  extraHigher: { is: 'gross * (higher - basic)', as: 'gbp' },
  costHigher: { is: 'netBasic - extraHigher', as: 'gbp' },
  extraAdd: { is: 'gross * (additional - basic)', as: 'gbp' },
  costAdd: { is: 'netBasic - extraAdd', as: 'gbp' },
  sacBasicSave: { is: 'gross * (basic + niMain)', as: 'gbp', sign: 'positive' },
  sacBasic: { is: 'gross - sacBasicSave', as: 'gbp' },
  sacHigherSave: { is: 'gross * (higher + niUpper)', as: 'gbp' },
  sacHigher: { is: 'gross - sacHigherSave', as: 'gbp' },
  niBasic: { is: 'gross * niMain', as: 'gbp', sign: 'positive' },
  adjusted: { is: 'salary - big', as: 'gbp' },
  paLost: { is: '(salary - taperFrom) * half', as: 'gbp' },
  atSource: { is: 'big * basic', as: 'gbp' },
  bandExtra: { is: 'big * (higher - basic)', as: 'gbp' },
  paRelief: { is: 'paLost * higher', as: 'gbp' },
  totalRelief: { is: 'atSource + bandExtra + paRelief', as: 'gbp' },
  reliefShare: { is: 'totalRelief / big', as: 'pct0' },
  taperCost: { is: 'big - totalRelief', as: 'gbp' }
};

module.exports = {
  course: 'pensions',
  module: 1,
  title: 'Tax relief',
  sub: 'How the government adds to what you pay into a pension, what £100 in your pot costs you at each rate of tax, how salary sacrifice differs, and why relief is worth 60% just above £100,000.',
  description: 'Pension tax relief worked: relief at source, net pay, salary sacrifice, what £100 in the pot costs at each tax rate, and 60% relief above £100,000.',
  next: 'Module 2 adds your employer\'s contributions and the years of growth, and works out what ten years earlier does to the pot.',
  taxYear: '2026/27',
  tax: {
    basic: 'incomeTax.basic', higher: 'incomeTax.higher', additional: 'incomeTax.additional',
    taperFrom: 'incomeTax.taperFrom', niMain: 'employeeNI.main', niUpper: 'employeeNI.upper'
  },

  inputs: inputs,
  results: results,

  problem: [
    'You earn {{salary|gbp}} and pay into a personal pension. You put {{big|gbp}} into it this year, counting the tax relief your provider adds.',
    'How much of that {{big|gbp}} does it really cost you, once all the relief you can claim is in?',
    'By the end of this module you\'ll be able to work it out. (The answer is in section 3.)'
  ],
  one: 'Money paid into a pension comes out of your pay before income tax, one way or another, so each pound in the pot costs you a pound less the tax rate that pound would have paid.',
  outcomes: [
    'Work out what a pension contribution costs you at each rate of income tax.',
    'Tell relief at source, net pay and salary sacrifice apart.',
    'Work out the National Insurance a salary sacrifice saves.',
    'Work out the relief on a contribution that brings income back under {{taperFrom|gbp}}.'
  ],
  why: 'Relief is part of what you are paid. Someone who pays into a relief-at-source pension at the higher rate and never claims the rest of the relief pays more for the same pension than they need to.',

  sections: [
    {
      title: 'Relief at source',
      body: [
        'In this module we take someone in England, Wales or Northern Ireland in the {tax year} tax year, paying in less than their earnings for the year and less than the annual allowance (Module 3). Scotland\'s rates differ, so the figures do too.',
        { term: '<dfn>Tax relief</dfn> on a pension contribution gives back the income tax on the pay that went into the pension. With <dfn>relief at source</dfn>, you pay in from your pay after tax, and your pension provider claims basic-rate tax from HMRC and adds it to your pot.' },
        { box: 'example', tag: 'Worked example: £100 in the pot at the basic rate', body: [
          { mb: [
            'Added by HMRC:',
            '  {{gross|gbp}} × {{basic|pct0}} = {{topUp}}',
            'You pay: {{gross|gbp}} − {{topUp}}',
            '  = <span class="hl">{{netBasic}}</span>'
          ] },
          { pln: 'For {{gross|gbp}} to reach your pot, you pay {{netBasic}} and the provider claims the other {{topUp}} from HMRC. That {{topUp}} is the basic-rate tax on {{gross|gbp}} of pay.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'The provider adds basic-rate relief of {{basic|pct0}}. Is that {{basic|pct0}} of what you pay?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: it is {{topUpShare}} of what you pay.</strong> The {{basic|pct0}} is of the {{gross|gbp}} that reaches the pot. You pay {{netBasic}}, and {{topUp}} ÷ {{netBasic}} = {{topUpShare}}.'
          ] } }
        ] },
        'At the higher and additional rates, the provider still adds only basic-rate relief. You claim the rest yourself, through your Self Assessment tax return or by asking HMRC, and it comes back as a smaller tax bill, not as money in the pot.',
        { box: 'example', tag: 'Worked example: £100 in the pot at higher rates', body: [
          { mb: [
            'Higher rate claim:',
            '  {{gross|gbp}} × ({{higher|pct0}} − {{basic|pct0}}) = {{extraHigher}}',
            'Cost: {{netBasic}} − {{extraHigher}} = {{costHigher}}',
            'Additional rate claim:',
            '  {{gross|gbp}} × ({{additional|pct0}} − {{basic|pct0}})',
            '  = {{extraAdd}}',
            'Cost: {{netBasic}} − {{extraAdd}} = {{costAdd}}'
          ] },
          { pln: 'A higher-rate taxpayer claims back another {{extraHigher}}, so {{gross|gbp}} in the pot costs {{costHigher}}. At the additional rate the claim is {{extraAdd}} and the cost {{costAdd}}. The extra relief is only on pay that was taxed at that rate.' }
        ] },
        { recap: [
          'Relief at source: you pay {{netBasic}}, the provider adds {{topUp}}.',
          'Relief above the basic rate is claimed by you, not added to the pot.'
        ] }
      ]
    },
    {
      title: 'Through your pay',
      body: [
        { term: 'In a <dfn>net pay arrangement</dfn>, your employer takes the contribution from your pay before income tax is worked out. With <dfn>salary sacrifice</dfn>, you agree to a lower salary and your employer pays the difference into your pension, so neither income tax nor National Insurance is charged on it.' },
        'A net pay arrangement gives a taxpayer the same cost as relief at source, with nothing to claim: the tax is never taken. Salary sacrifice also saves the National Insurance.',
        { box: 'example', tag: 'Worked example: £100 by salary sacrifice', body: [
          { mb: [
            'Basic rate saves:',
            '  {{gross|gbp}} × ({{basic|pct0}} + {{niMain|pct0}}) = {{sacBasicSave}}',
            'Cost: {{gross|gbp}} − {{sacBasicSave}}',
            '  = <span class="hl">{{sacBasic}}</span>',
            'Higher rate saves:',
            '  {{gross|gbp}} × ({{higher|pct0}} + {{niUpper|pct0}})',
            '  = {{sacHigherSave}}',
            'Cost: {{gross|gbp}} − {{sacHigherSave}}',
            '  = <span class="hl">{{sacHigher}}</span>'
          ] },
          { pln: 'A basic-rate taxpayer gives up {{gross|gbp}} of salary and takes home {{sacBasicSave}} less, so the {{gross|gbp}} in the pot costs {{sacBasic}}. A higher-rate taxpayer pays {{sacHigher}}.' }
        ] },
        { table: {
          head: ['{{gross|gbp}} in the pot costs', 'Relief at source', 'Salary sacrifice'],
          numeric: [1, 2],
          rows: [
            ['Basic rate', '{{netBasic}}', '{{sacBasic}}'],
            ['Higher rate', '{{costHigher}}', '{{sacHigher}}']
          ]
        } },
        { box: 'met', body: [
          'Think of a shop that takes off the VAT before you pay, against one that charges it and sends you a refund later. You end up paying the same; only the timing and the paperwork differ. Net pay and relief at source are like that. Salary sacrifice is like a shop that also takes off a second charge.'
        ] },
        { wonder: {
          title: 'Will salary sacrifice always save National Insurance?',
          body: [
            'Not in full. From 6 April 2029 only the first {{sacCap|gbp}} sacrificed into a pension each year will be free of National Insurance. The income tax saving is not capped this way. Salary sacrifice can also lower other things worked out from your salary; <a href="/learn/salary-sacrifice-explained/">Salary sacrifice explained</a> works through them.'
          ]
        } },
        { recap: [
          'Net pay: tax never taken. Salary sacrifice: tax and NI never taken.',
          'At the basic rate, salary sacrifice saves {{niBasic}} more on each {{gross|gbp}}.'
        ] }
      ]
    },
    {
      title: 'Above {{taperFrom|gbp}}',
      body: [
        'Above {{taperFrom|gbp}} the personal allowance shrinks by £1 for every £2 of adjusted net income (<a href="/everyday/tax/module-2/">UK tax maths, Module 2</a>). A pension contribution with tax relief lowers adjusted net income, so it can give the allowance back.',
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Adjusted: {{salary|gbp}} − {{big|gbp}}',
            '  = {{adjusted}}',
            'Allowance back:',
            '  ({{salary|gbp}} − {{taperFrom|gbp}}) × {{half|pct0}}',
            '  = {{paLost}}',
            'At source: {{big|gbp}} × {{basic|pct0}} = {{atSource}}',
            'Band: {{big|gbp}} × ({{higher|pct0}} − {{basic|pct0}})',
            '  = {{bandExtra}}',
            'Allowance: {{paLost}} × {{higher|pct0}} = {{paRelief}}',
            'Relief:',
            '  {{atSource}} + {{bandExtra}} + {{paRelief}}',
            '  = <span class="hl">{{totalRelief}}</span>',
            'Cost: {{big|gbp}} − {{totalRelief}} = {{taperCost}}'
          ] },
          { pln: 'The contribution brings adjusted net income down to {{adjusted}}, so the {{paLost}} of allowance that had been lost comes back, and that pay is no longer taxed at {{higher|pct0}}. With the provider\'s {{atSource}} and the higher-rate claim of {{bandExtra}}, the relief is {{totalRelief}}: {{reliefShare}} of the {{big|gbp}}. It costs you {{taperCost}}.' }
        ] },
        { box: 'think', body: [
          '"Where does each pound of relief come from? The provider adds the basic rate. My claim covers the rest of the higher rate on the pounds I paid in. And because my income has come down, some allowance comes back, which is pay that stops being taxed at all."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'With relief at source, what do you pay for {{gross|gbp}} to reach the pot?',
              verdict: '{{netBasic}}.',
              a: '{{gross|gbp}} − {{topUp}} = {{netBasic}}.',
              think: '"The provider adds the basic rate of the whole amount."'
            },
            {
              q: 'What does {{gross|gbp}} in the pot cost a higher-rate taxpayer by salary sacrifice?',
              verdict: '{{sacHigher}}.',
              a: '{{gross|gbp}} − {{sacHigherSave}} = {{sacHigher}}.',
              think: '"Income tax and NI both come off."'
            },
            {
              q: 'On {{salary|gbp}}, what share of a {{big|gbp}} contribution comes back as relief?',
              verdict: '{{reliefShare}}.',
              a: '{{totalRelief}} ÷ {{big|gbp}} = {{reliefShare}}.',
              think: '"Count the allowance that comes back, not just the rates."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'thinking a higher-rate taxpayer\'s pot gets {{higher|pct0}} added.', right: 'the pot gets {{basic|pct0}}; the rest is claimed and comes off your tax bill.' },
            { wrong: 'counting NI in the relief on a relief-at-source pension.', right: 'only salary sacrifice saves NI: {{costHigher}} against {{sacHigher}} at the higher rate.' },
            { wrong: 'taking relief above {{taperFrom|gbp}} as {{higher|pct0}}.', right: 'when allowance comes back it is {{reliefShare}} here: {{totalRelief}} on {{big|gbp}}.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Relief at source: basic rate × pot',
            'Your claim: (your rate − basic) × pot',
            'Cost: pot − all the relief',
            'Sacrifice saves: (tax + NI rate) × pot',
            'Allowance back: half of pay over limit'
          ] }
        ] },
        { recap: [
          'Above {{taperFrom|gbp}}, relief can include allowance that comes back.',
          'Here {{big|gbp}} in the pot costs {{taperCost}}.'
        ] }
      ]
    }
  ],

  practice: [
    { q: 'With relief at source, how much does the provider add to a {{gross|gbp}} contribution?', answer: 'topUp', explain: '{{gross|gbp}} × {{basic|pct0}} = {{topUp}}.' },
    { q: 'What does {{gross|gbp}} in the pot cost an additional-rate taxpayer who claims all their relief?', answer: 'costAdd', explain: '{{netBasic}} − {{extraAdd}} = {{costAdd}}.' },
    { q: 'What does {{gross|gbp}} in the pot cost a basic-rate taxpayer by salary sacrifice?', answer: 'sacBasic', explain: '{{gross|gbp}} − {{sacBasicSave}} = {{sacBasic}}.' },
    { q: 'On {{salary|gbp}}, how much personal allowance comes back when {{big|gbp}} goes into the pension?', answer: 'paLost', explain: '({{salary|gbp}} − {{taperFrom|gbp}}) × {{half|pct0}} = {{paLost}}.' },
    { q: 'On {{salary|gbp}}, what does the {{big|gbp}} contribution cost after all its relief?', answer: 'taperCost', explain: '{{big|gbp}} − {{totalRelief}} = {{taperCost}}.' },
    { q: 'Which way of paying in saves National Insurance as well as income tax?', options: ['Salary sacrifice', 'Relief at source', 'A net pay arrangement'], answer: 'Salary sacrifice', explain: 'With salary sacrifice the money never becomes salary, so neither income tax nor NI is charged on it.' }
  ]
};
