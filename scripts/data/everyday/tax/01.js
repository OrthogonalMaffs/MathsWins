/* UK tax maths, Module 1: marginal and effective rates.
 *
 * Content only. scripts/build-lessons.js turns this into
 * everyday/tax/module-1/index.html (a free series: .claude/rules/lesson-standard.md,
 * "Free series"). Every tax figure is named by path into /assets/tax-rates.js;
 * the salaries are the examples' own.
 *
 * Rebuilt 15 Dec 2026 from the hand-written page. Its £55,000 example
 * (£9,432 income tax, 17.1%) reproduced and is kept; its "these bands haven't
 * moved since 2021" was wrong (the additional-rate threshold fell from
 * £150,000 to £125,140 in April 2023) and is gone, as are its unsourced claims
 * about people turning down pay rises.
 */
'use strict';

var inputs = {
  salary: 55000, before: 50000
};

var results = {
  higherFrom: { is: 'pa + basicBand', as: 'gbp' },
  inHigher: { is: 'salary - higherFrom', as: 'gbp', sign: 'positive' },
  taxBasic: { is: 'basicBand * basic', as: 'gbp' },
  taxHigher: { is: 'inHigher * higher', as: 'gbp' },
  tax: { is: 'taxBasic + taxHigher', as: 'gbp' },
  effective: { is: 'tax / salary', as: 'pct1' },
  niMainPart: { is: '(uel - pt) * niMain', as: 'gbp' },
  niUpperPart: { is: '(salary - uel) * niUpper', as: 'gbpAbs', sign: 'positive' },
  ni: { is: 'niMainPart + niUpperPart', as: 'gbpAbs', sign: 'positive' },
  takeHome: { is: 'salary - tax - ni', as: 'gbpAbs', sign: 'positive' },
  bothBasic: { is: 'basic + niMain', as: 'pct0' },
  bothHigher: { is: 'higher + niUpper', as: 'pct0' },
  bothTop: { is: 'additional + niUpper', as: 'pct0' },
  rise: { is: 'salary - before', as: 'gbp' },
  riseBelow: { is: 'higherFrom - before', as: 'gbp' },
  riseAbove: { is: 'salary - higherFrom', as: 'gbp' },
  costBelow: { is: 'riseBelow * bothBasic', as: 'gbpAbs', sign: 'positive' },
  costAbove: { is: 'riseAbove * bothHigher', as: 'gbpAbs', sign: 'positive' },
  riseKept: { is: 'rise - costBelow - costAbove', as: 'gbpAbs', sign: 'positive' },
  keptShare: { is: 'riseKept / rise', as: 'pct1' }
};

module.exports = {
  course: 'tax',
  module: 1,
  title: 'Marginal and effective',
  sub: 'How income tax and National Insurance slice your pay into bands, the difference between the rate on your next pound and the share of your whole pay, and what a pay rise across a threshold really leaves you.',
  description: 'How UK income tax bands work: marginal against effective rates, a £55,000 salary worked through, National Insurance, and a pay rise across £50,270.',
  next: 'Module 2 finds the two places where the rate on the next pound jumps far above 40%: the Child Benefit charge and the personal allowance taper.',
  taxYear: '2026/27',
  tax: {
    pa: 'incomeTax.personalAllowance', basicBand: 'incomeTax.basicBand', additionalFrom: 'incomeTax.additionalFrom',
    basic: 'incomeTax.basic', higher: 'incomeTax.higher', additional: 'incomeTax.additional',
    pt: 'employeeNI.primaryThreshold', uel: 'employeeNI.upperEarningsLimit', niMain: 'employeeNI.main', niUpper: 'employeeNI.upper'
  },

  inputs: inputs,
  results: results,

  problem: [
    'You earn {{before|gbp}} a year and are offered {{salary|gbp}}. A colleague warns you that the rise takes you over the higher-rate threshold, "so it all gets taxed at {{higher|pct0}} and it\'s hardly worth it".',
    'How much of the {{rise}} rise would you actually keep, after income tax and National Insurance?',
    'By the end of this module you\'ll be able to work it out. (The answer is in section 4.)'
  ],
  one: 'Each band\'s rate applies only to the slice of pay inside that band, so crossing a threshold changes the rate on the next pound, never the rate on the pounds before it.',
  outcomes: [
    'Work out the income tax on a salary, band by band.',
    'Tell a marginal rate from an effective rate, and work out each.',
    'Add employee National Insurance to find the rate on each extra pound.',
    'Work out how much of a pay rise you keep when it crosses a threshold.'
  ],
  why: 'Getting this wrong costs money: someone who thinks crossing a threshold taxes all their pay at the higher rate may turn down a rise or extra hours that would have left them better off.',

  sections: [
    {
      title: 'Bands, not a single rate',
      body: [
        'In this module we take an employee in England, Wales or Northern Ireland in the {tax year} tax year, with no pension contributions or other deductions. Scotland has its own income tax bands (Module 3).',
        { term: 'Your <dfn>personal allowance</dfn> is the part of your income that is not taxed at all: {{pa|gbp}}. A <dfn>tax band</dfn> is a slice of income taxed at one rate.' },
        { table: {
          head: ['Band', 'Income', 'Rate'],
          numeric: [2],
          rows: [
            ['Personal allowance', 'up to {{pa|gbp}}', '0%'],
            ['Basic rate', 'the next {{basicBand|gbp}}', '{{basic|pct0}}'],
            ['Higher rate', 'from {{higherFrom}} to {{additionalFrom|gbp}}', '{{higher|pct0}}'],
            ['Additional rate', 'above {{additionalFrom|gbp}}', '{{additional|pct0}}']
          ]
        } },
        { box: 'met', body: [
          'Think of filling a stack of buckets with water. The bottom bucket fills first, then the next, and so on. Each bucket has its own rate, and water in a lower bucket never moves up when a higher one starts to fill. Your pay fills the bands the same way.'
        ] },
        { box: 'example', tag: 'Worked example: income tax on £55,000', body: [
          { mb: [
            'Higher rate from:',
            '  {{pa|gbp}} + {{basicBand|gbp}} = {{higherFrom}}',
            'Basic: {{basicBand|gbp}} × {{basic|pct0}} = {{taxBasic}}',
            'Above it: {{salary|gbp}} − {{higherFrom}}',
            '  = {{inHigher}}',
            'Higher: {{inHigher}} × {{higher|pct0}} = {{taxHigher}}',
            'Tax: {{taxBasic}} + {{taxHigher}} = <span class="hl">{{tax}}</span>'
          ] },
          { pln: 'The first {{pa|gbp}} is not taxed. The next {{basicBand|gbp}} is taxed at {{basic|pct0}}: {{taxBasic}}. Only the {{inHigher}} above {{higherFrom}} is taxed at {{higher|pct0}}: {{taxHigher}}. The income tax on {{salary|gbp}} is {{tax}}.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'Someone on {{salary|gbp}} is a higher-rate taxpayer. Do they pay {{higher|pct0}} of their pay in income tax?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: they pay {{tax}}, which is {{effective}} of their pay.</strong> The {{higher|pct0}} rate applies only to the {{inHigher}} above {{higherFrom}}.'
          ] } }
        ] },
        { recap: [
          'Each band\'s rate applies only to the pay inside that band.',
          'The personal allowance is taxed at nothing; the bands start above it.'
        ] }
      ]
    },
    {
      title: 'Marginal and effective',
      body: [
        { term: 'Your <dfn>marginal rate</dfn> is the rate on your next pound of pay. Your <dfn>effective rate</dfn> is your whole tax bill as a share of your whole pay.' },
        { box: 'example', tag: 'Worked example: the two rates on £55,000', body: [
          { mb: [
            'Marginal: {{higher|pct0}}',
            'Effective: {{tax}} ÷ {{salary|gbp}}',
            '  = <span class="hl">{{effective}}</span>'
          ] },
          { pln: 'At {{salary|gbp}} the next pound is taxed at {{higher|pct0}}, but the whole bill is only {{effective}} of the whole pay, because most of the pay sits in the lower bands.' }
        ] },
        { box: 'think', body: [
          '"Which question am I answering? What happens to my next pound: that\'s the marginal rate. What share of all my pay goes in tax: that\'s the effective rate. They are different numbers."'
        ] },
        { wonder: {
          title: 'Can the effective rate ever be higher than the marginal rate?',
          body: [
            'Not with these bands, because the rates only rise as pay rises: every pound below the next one was taxed at the marginal rate or less. Module 2 shows two places where the marginal rate jumps for a while, and the effective rate still trails behind it.'
          ]
        } },
        { recap: [
          'Marginal rate: the rate on the next pound.',
          'Effective rate: total tax ÷ total pay.'
        ] }
      ]
    },
    {
      title: 'National Insurance on top',
      body: [
        { term: '<dfn>National Insurance</dfn> (NI) is a second charge on earnings, worked out separately from income tax, with bands of its own. An employee pays {{niMain|pct0}} on earnings between {{pt|gbp}} and {{uel|gbp}}, and {{niUpper|pct0}} above that.' },
        { box: 'example', tag: 'Worked example: NI and take-home pay on £55,000', body: [
          { mb: [
            'Main: ({{uel|gbp}} − {{pt|gbp}}) × {{niMain|pct0}}',
            '  = {{niMainPart}}',
            'Above: ({{salary|gbp}} − {{uel|gbp}}) × {{niUpper|pct0}}',
            '  = {{niUpperPart}}',
            'NI: {{niMainPart}} + {{niUpperPart}} = {{ni}}',
            'Take-home:',
            '  {{salary|gbp}} − {{tax}} − {{ni}}',
            '  = <span class="hl">{{takeHome}}</span>'
          ] },
          { pln: 'NI on {{salary|gbp}} is {{ni}}. With {{tax}} of income tax, {{takeHome}} is left.' }
        ] },
        'The two charges\' bands line up, so the rate on each extra pound is the two rates added together:',
        { table: {
          head: ['Pay', 'Income tax', 'NI', 'Together'],
          numeric: [1, 2, 3],
          rows: [
            ['up to {{pa|gbp}}', '0%', '0%', '0%'],
            ['{{pa|gbp}} to {{higherFrom}}', '{{basic|pct0}}', '{{niMain|pct0}}', '{{bothBasic}}'],
            ['{{higherFrom}} to {{additionalFrom|gbp}}', '{{higher|pct0}}', '{{niUpper|pct0}}', '{{bothHigher}}'],
            ['above {{additionalFrom|gbp}}', '{{additional|pct0}}', '{{niUpper|pct0}}', '{{bothTop}}']
          ]
        } },
        { box: 'trap', tag: 'Trap question', body: [
          'Crossing {{higherFrom}} takes income tax from {{basic|pct0}} to {{higher|pct0}}. Does the rate on the next pound double?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: it goes from {{bothBasic}} to {{bothHigher}}.</strong> NI falls from {{niMain|pct0}} to {{niUpper|pct0}} at the same point, so the combined rate rises by much less than income tax alone.'
          ] } }
        ] },
        { recap: [
          'NI has bands of its own, which line up with income tax\'s.',
          'The rate on the next pound is income tax plus NI.'
        ] }
      ]
    },
    {
      title: 'A pay rise across a threshold',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Below: {{higherFrom}} − {{before|gbp}} = {{riseBelow}}',
            'Above: {{salary|gbp}} − {{higherFrom}} = {{riseAbove}}',
            'Cost below: {{riseBelow}} × {{bothBasic}}',
            '  = {{costBelow}}',
            'Cost above: {{riseAbove}} × {{bothHigher}}',
            '  = {{costAbove}}',
            'Kept:',
            '  {{rise}} − {{costBelow}} − {{costAbove}}',
            '  = <span class="hl">{{riseKept}}</span>'
          ] },
          { pln: 'Of the {{rise}} rise, {{riseBelow}} falls below the threshold and loses {{bothBasic}}; the other {{riseAbove}} loses {{bothHigher}}. You keep {{riseKept}}, which is {{keptShare}} of the rise. The pay you had before the rise is taxed exactly as it was.' }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What is the effective income tax rate on {{salary|gbp}}?',
              verdict: '{{effective}}.',
              a: '{{tax}} ÷ {{salary|gbp}} = {{effective}}.',
              think: '"Whole bill over whole pay."'
            },
            {
              q: 'What is the combined rate on a pound earned just above {{higherFrom}}?',
              verdict: '{{bothHigher}}.',
              a: '{{higher|pct0}} + {{niUpper|pct0}} = {{bothHigher}}.',
              think: '"Income tax goes up, NI comes down."'
            },
            {
              q: 'Does a rise across {{higherFrom}} ever leave you worse off?',
              verdict: 'No, not from income tax and NI alone.',
              a: 'Each extra pound loses at most {{bothHigher}} here, so at least {{riseKept}} of a {{rise}} rise is kept.',
              think: '"The higher rate only touches the new pounds."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'crossing a threshold taxes all your pay at the higher rate.', right: 'only the pay above the threshold: {{inHigher}} of {{salary|gbp}}.' },
            { wrong: 'quoting the marginal rate as what you pay.', right: 'on {{salary|gbp}} the effective rate is {{effective}}.' },
            { wrong: 'forgetting National Insurance.', right: 'it adds {{ni}} on {{salary|gbp}}, and changes the rate on the next pound.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Tax = each band\'s pay × its rate',
            'Effective rate = tax ÷ pay',
            'Marginal rate = rate on next pound',
            'Next pound loses: tax rate + NI rate',
            'Kept = rise − slices × their rates'
          ] }
        ] },
        { recap: [
          'A rise across a threshold is taxed slice by slice.',
          'The pay you already had is taxed as before.'
        ] }
      ]
    }
  ],

  practice: [
    { q: 'What is the income tax on {{salary|gbp}}?', answer: 'tax', explain: '{{taxBasic}} + {{taxHigher}} = {{tax}}.' },
    { q: 'What is the effective income tax rate on {{salary|gbp}}?', answer: 'effective', explain: '{{tax}} ÷ {{salary|gbp}} = {{effective}}.' },
    { q: 'What is the employee NI on {{salary|gbp}}?', answer: 'ni', explain: '{{niMainPart}} + {{niUpperPart}} = {{ni}}.' },
    { q: 'What is the combined rate on a pound earned between {{pa|gbp}} and {{higherFrom}}?', answer: 'bothBasic', explain: '{{basic|pct0}} + {{niMain|pct0}} = {{bothBasic}}.' },
    { q: 'How much of the {{rise}} rise from {{before|gbp}} to {{salary|gbp}} is kept?', answer: 'riseKept', explain: '{{rise}} − {{costBelow}} − {{costAbove}} = {{riseKept}}.' },
    { q: 'Which rate tells you what happens to your next pound of pay?', options: ['The marginal rate', 'The effective rate', 'The basic rate'], answer: 'The marginal rate', explain: 'The marginal rate is the rate on the next pound; the effective rate is the whole bill over the whole pay.' }
  ]
};
