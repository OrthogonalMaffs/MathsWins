/* Compound interest & debt, Module 4: the Rule of 72.
 *
 * Content only. scripts/build-lessons.js turns this into
 * everyday/compound-interest/module-4/index.html (a free series). The rates are
 * the examples' own, stated as suppositions.
 *
 * Rebuilt 15 Dec 2026 from the hand-written page. Its doubling times (72 ÷ 6 =
 * 12 against the exact 11.90) reproduce and are kept, now worked from one
 * formula. Dropped: "catastrophically expensive", the pension example's
 * "£400,000 at 65" from an assumed 7% (a forecast in the reader's voice), and
 * the inflation example's "by 2046" (a dated forecast).
 */
'use strict';

var inputs = {
  rule: 72, two: 2, whole: 1, hundred: 100, p4: 4, p6: 6, p8: 8, p10: 10, p24: 24, debt: 2000
};

function exact(p) { return 'ln(two) / ln(whole + ' + p + ' / hundred)'; }

var results = {
  r6: { is: 'p6 / hundred', as: 'pct0' },
  exact6: { is: exact('p6'), as: 'dec2' },
  rule6: { is: 'rule / p6', as: 'dec1' },
  exact4: { is: exact('p4'), as: 'dec1' }, rule4: { is: 'rule / p4', as: 'dec1' },
  exact8: { is: exact('p8'), as: 'dec1' }, rule8: { is: 'rule / p8', as: 'dec1' },
  exact10: { is: exact('p10'), as: 'dec1' }, rule10: { is: 'rule / p10', as: 'dec1' },
  exact24: { is: exact('p24'), as: 'dec2' }, rule24: { is: 'rule / p24', as: 'dec1' },
  r24: { is: 'p24 / hundred', as: 'pct0' },
  doubled: { is: 'debt * two', as: 'gbp' },
  ln2: { is: 'ln(two)', as: 'dec4' },
  ln106: { is: 'ln(whole + r6)', as: 'dec4' }
};

module.exports = {
  course: 'compound-interest',
  module: 4,
  title: 'Rule of 72',
  sub: 'A quick way to see how long compound growth takes to double an amount, how close it comes to the exact answer, and where it stops being close.',
  description: 'The Rule of 72 for doubling times, checked against the exact formula at 4% to 24%: when the shortcut is close, and when it is not.',
  next: 'That is the end of Compound interest and debt. Inflation and real returns uses the same growth to work out what money buys over time.',

  inputs: inputs,
  results: results,

  problem: [
    'Money grows at a steady {{r6}} a year. Someone works out in their head that it doubles in about {{rule6}} years.',
    'How long does it really take, and how did they work it out so fast?',
    'By the end of this module you\'ll be able to work it out. (The answers are in sections 1 and 2.)'
  ],
  one: 'Dividing 72 by the yearly percentage gives the years to double, close to the exact answer for rates of a few per cent and further off for high ones.',
  outcomes: [
    'Estimate a doubling time with the Rule of 72.',
    'Work out the exact doubling time with logarithms.',
    'Say for which rates the rule is close.'
  ],
  why: 'Doubling times turn a percentage into something you can picture, for savings, for prices and for a debt left unpaid, and the rule lets you do it in your head.',

  sections: [
    {
      title: 'The rule',
      body: [
        'In this module the rates are suppositions, steady every year, compounded once a year.',
        { term: 'The <dfn>Rule of 72</dfn>: the years an amount takes to double are about 72 divided by the yearly rate written as a whole number.' },
        { box: 'example', tag: 'Worked example: at 6%', body: [
          { mb: [
            'Rule: {{rule}} ÷ {{p6}} = <span class="hl">{{rule6}}</span> years'
          ] },
          { pln: 'At {{r6}} a year, the rule says money doubles in about {{rule6}} years.' }
        ] },
        { recap: [
          'Years to double ≈ 72 ÷ the rate.',
          'At {{r6}} that is about {{rule6}} years.'
        ] }
      ]
    },
    {
      title: 'The exact answer',
      body: [
        'An amount doubles when (one + rate) to the power of the years reaches two, so the years are ln(two) ÷ ln(one + rate), where ln is the natural logarithm.',
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'ln of two: {{ln2}}',
            'ln of one plus the rate: {{ln106}}',
            'Years: ln(two) ÷ ln({{whole}} + {{r6}})',
            'Years: <span class="hl">{{exact6}}</span>'
          ] },
          { pln: 'At {{r6}} money doubles in {{exact6}} years. The rule\'s {{rule6}} is close: 72 is near 69.3 (a hundred times ln of two), and divides easily by many rates.' }
        ] },
        { table: {
          head: ['Rate', 'Rule of 72', 'Exact'],
          numeric: [1, 2],
          rows: [
            ['{{p4}}%', '{{rule4}}', '{{exact4}}'],
            ['{{p6}}%', '{{rule6}}', '{{exact6}}'],
            ['{{p8}}%', '{{rule8}}', '{{exact8}}'],
            ['{{p10}}%', '{{rule10}}', '{{exact10}}'],
            ['{{p24}}%', '{{rule24}}', '{{exact24}}']
          ]
        } },
        { box: 'think', body: [
          '"For everyday rates the rule is within a few months. At a card\'s rate it is a few months out too, but those months are a bigger share of the answer."'
        ] },
        { recap: [
          'Exact years = ln(two) ÷ ln(one + rate).',
          'The rule is close for rates of a few per cent.'
        ] }
      ]
    },
    {
      title: 'Debts double too',
      body: [
        'A debt left unpaid compounds the same way. At {{r24}} a year, compounded yearly, it doubles in about {{rule24}} years by the rule and {{exact24}} by the formula.',
        { box: 'trap', tag: 'Trap question', body: [
          '{{debt|gbp}} owed at {{r24}} a year, nothing paid. Does it take {{p24}} years to double, because {{p24}} is a big number?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: about {{exact24}} years.</strong> A high rate means a short doubling time: in about {{exact24}} years {{debt|gbp}} becomes {{doubled}}.'
          ] } }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'By the Rule of 72, how long does money take to double at {{p8}}%?',
              verdict: '{{rule8}} years.',
              a: '{{rule}} ÷ {{p8}} = {{rule8}}.',
              think: '"Seventy-two over the rate."'
            },
            {
              q: 'Exactly, how long at {{r6}}?',
              verdict: '{{exact6}} years.',
              a: 'ln(two) ÷ ln(one + {{r6}}) gives {{exact6}}.',
              think: '"Logs turn a power into a division."'
            },
            {
              q: 'By the rule, how long does a debt take to double at {{r24}}?',
              verdict: '{{rule24}} years.',
              a: '{{rule}} ÷ {{p24}} = {{rule24}}.',
              think: '"The same rule, the other way round for me."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'using the rule\'s answer as exact.', right: 'at {{r6}} it says {{rule6}}; the exact answer is {{exact6}}.' },
            { wrong: 'dividing 72 by the rate as a decimal.', right: 'use the percentage: {{rule}} ÷ {{p6}}, not {{rule}} ÷ {{r6}}.' },
            { wrong: 'forgetting that debts double too.', right: 'at {{r24}}, unpaid, in about {{exact24}} years.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Rule: years ≈ seventy-two ÷ rate',
            'Exact: ln(two) ÷ ln(one + rate)'
          ] }
        ] },
        { recap: [
          'High rates double debts quickly.',
          'The rule is a check, not a calculator.'
        ] }
      ]
    }
  ],

  practice: [
    { q: 'By the Rule of 72, how many years to double at {{p4}}%?', answer: 'rule4', explain: '{{rule}} ÷ {{p4}} = {{rule4}}.' },
    { q: 'By the rule, how many years at {{p10}}%?', answer: 'rule10', explain: '{{rule}} ÷ {{p10}} = {{rule10}}.' },
    { q: 'Exactly, how many years to double at {{r6}}?', answer: 'exact6', explain: 'ln(two) ÷ ln(one + {{r6}}) gives {{exact6}}.' },
    { q: 'For which rates is the Rule of 72 closest?', options: ['Rates of a few per cent', 'Rates above 20%', 'All rates equally'], answer: 'Rates of a few per cent', explain: 'It rests on ln(one + rate) being close to the rate, which holds best when the rate is small.' }
  ]
};
