/* Pension maths, Module 2: the workplace minimum and starting early.
 *
 * Content only. scripts/build-lessons.js turns this into
 * everyday/pensions/module-2/index.html (a free series: .claude/rules/lesson-standard.md,
 * "Free series"). The automatic enrolment figures are named by path into
 * /assets/tax-rates.js; the salary, contributions and growth rates are the
 * examples' own, and the growth rates are stated as suppositions.
 *
 * Rebuilt 15 Dec 2026 from the hand-written page. Its Alice and Bob example
 * (£200 a month from 25 or 35, 5% a year, to 65) is kept, worked yearly so every
 * figure shows its working. Corrected: the old employer-match example treated a
 * 5% match on the whole salary as the norm and called the result a "200%
 * return"; the legal minimum is on qualifying earnings, and the module works
 * that instead. Dropped: "free money", "turbocharge", the unsourced 9.5x and
 * "nearly half a million pounds" figures (they assumed a 5% match), and the
 * old in-page calculator (the pension gap tool covers it). Source for the
 * minimums: GOV.UK, Workplace pensions: what you, your employer and the
 * government pay (gov.uk/workplace-pensions/what-you-your-employer-and-the-government-pay).
 */
'use strict';

var inputs = {
  salary: 35000, yearly: 2400, g: 0.05, years: 40, later: 30, low: 0.03, high: 0.07, whole: 1
};

var results = {
  qualifying: { is: 'salary - aeLower', as: 'gbp' },
  employer: { is: 'qualifying * aeEmployer', as: 'gbpAbs', sign: 'positive' },
  youShare: { is: 'aeTotal - aeEmployer', as: 'pct0' },
  yourGross: { is: 'qualifying * youShare', as: 'gbpAbs', sign: 'positive' },
  relief: { is: 'yourGross * basic', as: 'gbpAbs', sign: 'positive' },
  yourCost: { is: 'yourGross - relief', as: 'gbpAbs', sign: 'positive' },
  total: { is: 'employer + yourGross', as: 'gbpAbs', sign: 'positive' },
  perPound: { is: 'total / yourCost', as: 'dec1' },
  shareOfSalary: { is: 'total / salary', as: 'pct1' },
  fA: { is: 'exp(years * ln(whole + g))', as: 'dec6' },
  potA: { is: 'yearly * (fA - whole) / g', as: 'gbpRound' },
  fB: { is: 'exp(later * ln(whole + g))', as: 'dec6' },
  potB: { is: 'yearly * (fB - whole) / g', as: 'gbpRound' },
  paidA: { is: 'yearly * years', as: 'gbp' },
  paidB: { is: 'yearly * later', as: 'gbp' },
  extraPaid: { is: 'paidA - paidB', as: 'gbp', sign: 'positive' },
  extraPot: { is: 'potA - potB', as: 'gbpRound', sign: 'positive' },
  shareB: { is: 'potB / potA', as: 'pct0' },
  ratio: { is: 'potA / potB', as: 'dec2' },
  fLow: { is: 'exp(years * ln(whole + low))', as: 'dec6' },
  potLow: { is: 'yearly * (fLow - whole) / low', as: 'gbpRound' },
  fHigh: { is: 'exp(years * ln(whole + high))', as: 'dec6' },
  potHigh: { is: 'yearly * (fHigh - whole) / high', as: 'gbpRound' }
};

module.exports = {
  course: 'pensions',
  module: 2,
  title: 'Starting early',
  sub: 'What the law makes an employer put into a workplace pension, what the minimum costs you, and what ten years more of growth does to a pot.',
  description: 'The workplace pension minimum worked on a £35,000 salary, and £200 a month from 25 against from 35 at a supposed 5% a year, with 3% and 7% for comparison.',
  next: 'Module 3 turns to taking the money out: the tax-free quarter, its limit, and what taking it does to the money you can pay in afterwards.',
  taxYear: '2026/27',
  tax: {
    aeLower: 'autoEnrolment.lower', aeUpper: 'autoEnrolment.upper', aeTrigger: 'autoEnrolment.trigger',
    aeTotal: 'autoEnrolment.minimumTotal', aeEmployer: 'autoEnrolment.minimumEmployer', basic: 'incomeTax.basic'
  },

  inputs: inputs,
  results: results,

  problem: [
    'Two people each pay {{yearly|gbp}} a year into a pension until they are 65. One starts at 25, the other at 35. Suppose both pots grow {{g|pct0}} a year.',
    'The first pays in {{extraPaid}} more, a third as much again. How many times bigger is her pot at 65?',
    'By the end of this module you\'ll be able to work it out. (The answer is in section 2.)'
  ],
  one: 'Growth is earned on the growth already made, so the earliest pounds paid in, which grow for longest, end up making most of a pot.',
  outcomes: [
    'Work out qualifying earnings and the legal minimum paid on them.',
    'Work out what the minimum costs you after tax relief.',
    'Work out the pot that steady yearly payments grow to.',
    'Compare pots that start ten years apart, and at different rates of growth.'
  ],
  why: 'The two choices people make earliest, whether to stay in a workplace pension and when to start, are the ones the arithmetic rewards most, and they are hard to make up for later.',

  sections: [
    {
      title: 'The workplace minimum',
      body: [
        'In this module we take an employee in the {tax year} tax year whose employer pays the legal minimum, worked on qualifying earnings, into a scheme that uses relief at source (Module 1).',
        { term: 'Under <dfn>automatic enrolment</dfn>, an employer must put a worker earning over {{aeTrigger|gbp}} a year into a workplace pension. The minimum paid in is a share of their <dfn>qualifying earnings</dfn>: their pay between {{aeLower|gbp}} and {{aeUpper|gbp}} a year.' },
        'At least {{aeTotal|pct0}} of qualifying earnings must go in, and at least {{aeEmployer|pct0}} of it must come from the employer. The rest is yours, with tax relief counted in it.',
        { box: 'example', tag: 'Worked example: the minimum on £35,000', body: [
          { mb: [
            'Qualifying: {{salary|gbp}} − {{aeLower|gbp}}',
            '  = {{qualifying}}',
            'Employer: {{qualifying}} × {{aeEmployer|pct0}}',
            '  = {{employer}}',
            'Yours: {{qualifying}} × {{youShare}}',
            '  = {{yourGross}}',
            'Relief: {{yourGross}} × {{basic|pct0}} = {{relief}}',
            'You pay: {{yourGross}} − {{relief}}',
            '  = {{yourCost}}',
            'In all: {{employer}} + {{yourGross}}',
            '  = <span class="hl">{{total}}</span>'
          ] },
          { pln: 'Of the {{total}} that goes in, the employer pays {{employer}}, the provider adds {{relief}} of tax relief, and {{yourCost}} comes from your take-home pay. Each pound you pay puts {{perPound}} pounds in the pot.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'The minimum is {{aeTotal|pct0}}. Does {{aeTotal|pct0}} of a {{salary|gbp}} salary go into the pension?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: {{total}}, which is {{shareOfSalary}} of the salary.</strong> The {{aeTotal|pct0}} is of qualifying earnings, {{qualifying}}, not of the whole salary. Many employers pay more, or work it on the whole salary; the law sets only the floor.'
          ] } }
        ] },
        { recap: [
          'The minimum is {{aeTotal|pct0}} of qualifying earnings, at least {{aeEmployer|pct0}} from the employer.',
          'On {{salary|gbp}} that is {{total}}, for {{yourCost}} of your pay.'
        ] }
      ]
    },
    {
      title: 'Ten years earlier',
      body: [
        'Now suppose a pot grows a steady {{g|pct0}} a year after charges, with each year\'s {{yearly|gbp}} paid in at the end of the year. Real investments rise and fall; section 3 shows how much the rate matters.',
        { term: 'A pot\'s <dfn>growth factor</dfn> over some years is what each pound becomes: one plus the yearly rate, multiplied by itself once for each year.' },
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Factor from 25:',
            '  {{whole}} + {{g|pct0}}, to the power {{years}}',
            'Factor: {{fA|dec6}}',
            'Pot: {{yearly|gbp}} × ({{fA|dec6}} − {{whole}}) ÷ {{g|pct0}}',
            '  = <span class="hl">{{potA}}</span>',
            'Factor from 35:',
            '  {{whole}} + {{g|pct0}}, to the power {{later}}',
            'Factor: {{fB|dec6}}',
            'Pot: {{yearly|gbp}} × ({{fB|dec6}} − {{whole}}) ÷ {{g|pct0}}',
            '  = <span class="hl">{{potB}}</span>',
            'Times bigger: {{potA}} ÷ {{potB}}',
            '  = {{ratio}}'
          ] },
          { pln: 'Starting at 25, {{paidA}} paid in grows to {{potA}}. Starting at 35, {{paidB}} grows to {{potB}}. Her pot is {{ratio}} times his, {{extraPot}} more, from {{extraPaid}} more paid in, because those extra pounds grow for the longest.' }
        ] },
        { box: 'think', body: [
          '"How long does each pound grow? The first pound from 25 grows for {{years}} years; the first from 35 for {{later}}. The ten extra years come at the start, so they get the most growth on top."'
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'The later starter pays in three quarters as much. Does he end with three quarters of the pot?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: about {{shareB}}.</strong> {{potB}} ÷ {{potA}} = {{shareB}}. The pounds he misses are the ones that would have grown longest.'
          ] } }
        ] },
        { recap: [
          'Pot = yearly payment × (factor − one) ÷ rate.',
          'Ten years earlier: {{extraPaid}} more in, {{extraPot}} more at the end.'
        ] }
      ]
    },
    {
      title: 'Growth is a supposition',
      body: [
        'Nobody knows what a pot will grow by. The same {{yearly|gbp}} a year for {{years}} years, at three steady rates:',
        { table: {
          head: ['Growth a year', 'Factor', 'Pot at 65'],
          numeric: [1, 2],
          rows: [
            ['{{low|pct0}}', '{{fLow|dec6}}', '{{potLow}}'],
            ['{{g|pct0}}', '{{fA|dec6}}', '{{potA}}'],
            ['{{high|pct0}}', '{{fHigh|dec6}}', '{{potHigh}}']
          ]
        } },
        'These are pounds of the future. Prices will rise over forty years, so each will buy less than a pound buys now; <a href="/everyday/inflation/">Inflation and real returns</a> works out by how much.',
        { wonder: {
          title: 'Does starting early still win if growth is low?',
          body: [
            'Yes, on any steady positive rate: each year added at the start adds a payment and growth on it. The lower the rate, the less the extra years add, and the closer the pot comes to the total paid in.'
          ]
        } },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'On a {{salary|gbp}} salary, what are the qualifying earnings?',
              verdict: '{{qualifying}}.',
              a: '{{salary|gbp}} − {{aeLower|gbp}} = {{qualifying}}.',
              think: '"Only the pay inside the band counts."'
            },
            {
              q: 'At the minimum, how much does each pound you pay put in the pot?',
              verdict: '{{perPound}} pounds.',
              a: '{{total}} ÷ {{yourCost}} = {{perPound}}.',
              think: '"Mine, the relief, and the employer\'s."'
            },
            {
              q: 'At {{g|pct0}}, what does {{yearly|gbp}} a year for {{later}} years grow to?',
              verdict: '{{potB}}.',
              a: '{{yearly|gbp}} × ({{fB|dec6}} − {{whole}}) ÷ {{g|pct0}} = {{potB}}.',
              think: '"Factor first, then the formula."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'taking the minimum as a share of the whole salary.', right: 'it is of qualifying earnings: {{total}} on {{salary|gbp}}, {{shareOfSalary}} of it.' },
            { wrong: 'thinking a pot grows in step with what is paid in.', right: 'three quarters of the payments made {{shareB}} of the pot here.' },
            { wrong: 'treating a supposed growth rate as a forecast.', right: 'at {{low|pct0}} the same payments make {{potLow}}; at {{high|pct0}}, {{potHigh}}.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Qualifying = pay − lower limit',
            'Minimum in = total rate × qualifying',
            'Factor = (one + rate) to the years',
            'Pot = yearly × (factor − one) ÷ rate'
          ] }
        ] },
        { recap: [
          'A supposed rate gives a figure, not a promise.',
          'The earlier pounds matter most at every rate.'
        ] }
      ]
    }
  ],

  practice: [
    { q: 'What does the employer pay at the minimum on a {{salary|gbp}} salary?', answer: 'employer', explain: '{{qualifying}} × {{aeEmployer|pct0}} = {{employer}}.' },
    { q: 'What does the employee\'s minimum cost them from take-home pay, at the basic rate?', answer: 'yourCost', explain: '{{yourGross}} − {{relief}} = {{yourCost}}.' },
    { q: 'At {{g|pct0}}, what does {{yearly|gbp}} a year for {{years}} years grow to?', answer: 'potA', explain: '{{yearly|gbp}} × ({{fA|dec6}} − {{whole}}) ÷ {{g|pct0}} = {{potA}}.' },
    { q: 'How many times bigger is the pot started ten years earlier?', answer: 'ratio', explain: '{{potA}} ÷ {{potB}} = {{ratio}}.' },
    { q: 'What share of a {{salary|gbp}} salary goes in at the minimum?', answer: 'shareOfSalary', explain: '{{total}} ÷ {{salary|gbp}} = {{shareOfSalary}}.' },
    { q: 'Which pounds add most to a pot at 65?', options: ['The ones paid in earliest', 'The ones paid in latest', 'All pounds add the same'], answer: 'The ones paid in earliest', explain: 'They grow for the most years, and each year\'s growth is earned on the growth before it.' }
  ]
};
