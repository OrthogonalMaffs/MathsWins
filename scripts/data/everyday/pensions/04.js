/* Pension maths, Module 4: annuity or drawdown.
 *
 * Content only. scripts/build-lessons.js turns this into
 * everyday/pensions/module-4/index.html (a free series: .claude/rules/lesson-standard.md,
 * "Free series"). The pot, the quotes and the growth rate are the examples' own,
 * each stated as a supposition: no real annuity rate is quoted, because they
 * change weekly.
 *
 * Rebuilt 15 Dec 2026 from the hand-written page. Dropped as unsourced or as
 * advice: the "2025/26" annuity rates (~£6,800 to ~£7,500 on £100,000), "industry
 * data consistently shows… 10–20% more", the enhanced-annuity figures (8–20%
 * more) and its list of qualifying conditions, the "4% rule" with "roughly 95%
 * chance", "there is no easier money in personal finance", and the phone number
 * (it can change; the page links to MoneyHelper instead). Kept as fact: you do
 * not have to buy an annuity from the provider that holds your pot (MoneyHelper,
 * Shop around and compare providers; Age UK, Annuities: the open market option),
 * and Pension Wise gives free guidance to people aged 50 or over with a defined
 * contribution pension (moneyhelper.org.uk/en/pensions-and-retirement/pension-wise).
 * Added: how long a pot lasts under drawdown at a steady rate, worked.
 */
'use strict';

var inputs = {
  pot: 100000, income: 7000, low: 6800, span: 20, r: 0.04, whole: 1, start: 65
};

var results = {
  rate: { is: 'income / pot', as: 'pct1' },
  gap: { is: 'income - low', as: 'gbp', sign: 'positive' },
  gapTotal: { is: 'gap * span', as: 'gbp', sign: 'positive' },
  plain: { is: 'pot / income', as: 'dec1' },
  left: { is: 'whole - r * pot / income', as: 'dec6' },
  lasts: { is: 'ln(whole / left) / ln(whole + r)', as: 'dec1' },
  ageOut: { is: 'start + lasts', as: 'dec1' },
  earned: { is: 'pot * r', as: 'gbp' }
};

module.exports = {
  course: 'pensions',
  module: 4,
  title: 'Annuity or drawdown',
  sub: 'Two ways to turn a pot into an income: buy a guaranteed income for life, or keep the pot invested and draw from it. What an annuity rate means, and how long a pot lasts.',
  description: 'Annuity or drawdown, worked: what an annuity rate means, what a £200 gap between quotes adds up to, and how long £100,000 lasts at £7,000 a year.',
  next: 'That is the end of Pension maths. UK tax maths works out the income tax on what comes out.',

  inputs: inputs,
  results: results,

  problem: [
    'At {{start|int}} you have a {{pot|gbp}} pot and want {{income|gbp}} a year from it. Suppose an insurer offers exactly that for life, and suppose instead you kept the pot invested at a steady {{r|pct0}} a year and drew {{income|gbp}} a year yourself.',
    'Drawing it yourself, how many years would the pot last?',
    'By the end of this module you\'ll be able to work it out. (The answer is in section 2.)'
  ],
  one: 'An annuity pays for as long as you live, whatever happens; drawdown pays for as long as the pot lasts, which depends on what you take and what it earns.',
  outcomes: [
    'Work out an annuity rate from a quote, and what a gap between quotes adds up to.',
    'Work out how long a pot lasts when a fixed amount is drawn each year.',
    'Explain why an annuity rate is not the return on your money.',
    'Compare an annuity and drawdown on what each one guarantees.'
  ],
  why: 'Buying an annuity usually cannot be undone, and drawing too much from a pot cannot be put back. Both decisions are made once, with figures that are easy to misread.',

  sections: [
    {
      title: 'Buying an income',
      body: [
        { term: 'An <dfn>annuity</dfn> is an income bought from an insurer with all or part of a pension pot, usually for the rest of your life. Its <dfn>annuity rate</dfn> is the yearly income as a share of the money paid for it.' },
        'In this module the pots, quotes and growth rates are suppositions, chosen to make the arithmetic plain. Real annuity rates change from week to week, and depend on your age, your health and the kind of annuity.',
        { box: 'example', tag: 'Worked example: a quote', body: [
          { mb: [
            'Rate: {{income|gbp}} ÷ {{pot|gbp}} = <span class="hl">{{rate}}</span>',
            'Gap: {{income|gbp}} − {{low|gbp}} = {{gap}}',
            'Over {{span}} years: {{gap}} × {{span}}',
            '  = {{gapTotal}}'
          ] },
          { pln: 'A quote of {{income|gbp}} a year for {{pot|gbp}} is a rate of {{rate}}. If another provider quoted {{low|gbp}}, taking that one would mean {{gap}} a year less, {{gapTotal}} less over {{span}} years.' }
        ] },
        'You do not have to buy an annuity from the provider that holds your pot: you can compare quotes from others first (MoneyHelper). Annuity income is taxed as income, like a salary.',
        { box: 'trap', tag: 'Trap question', body: [
          'An annuity rate of {{rate}}. Is your money earning {{rate}} a year?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> Each payment is partly your own money coming back. Section 2 shows that a pot earning {{r|pct0}} could pay {{income|gbp}} a year for only {{lasts}} years. An annuity keeps paying for life because the insurer pools many people who live for different lengths of time.'
          ] } }
        ] },
        { recap: [
          'Annuity rate = yearly income ÷ price.',
          'A small gap between quotes is paid every year for life.'
        ] }
      ]
    },
    {
      title: 'Drawing it down',
      body: [
        { term: 'With <dfn>drawdown</dfn>, the pot stays invested and you take money from it when you choose. Nothing is guaranteed: the pot can grow, fall or run out.' },
        'Suppose the pot earns a steady {{r|pct0}} a year after charges, and {{income|gbp}} is taken at the end of each year. The years the pot lasts follow from one formula, with a natural logarithm (ln) in it.',
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Left: {{whole}} − {{r|pct0}} × {{pot|gbp}} ÷ {{income|gbp}}',
            '  = {{left}}',
            'Years: ln({{whole}} ÷ that) ÷ ln({{whole}} + {{r|pct0}})',
            'Lasts: <span class="hl">{{lasts}}</span> years',
            'No growth: {{pot|gbp}} ÷ {{income|gbp}}',
            '  = {{plain}}'
          ] },
          { pln: 'Drawing {{income|gbp}} a year from {{pot|gbp}} growing at {{r|pct0}}, the pot lasts {{lasts}} years, to about age {{ageOut}}. With no growth at all it would last {{plain}} years.' }
        ] },
        { box: 'think', body: [
          '"Is the pot earning more than I take? {{r|pct0}} of {{pot|gbp}} is {{earned}} a year, less than {{income|gbp}}. So each year I eat into the pot, the pot then earns less, and it runs down faster and faster."'
        ] },
        { wonder: {
          title: 'What if I took no more than the pot earns?',
          body: [
            'At a steady {{r|pct0}}, taking {{earned}} a year would leave the pot where it started, for ever. Real returns are not steady: a fall early on, while you are drawing, does more damage than the same fall later, because there is less left to recover.'
          ]
        } },
        { recap: [
          'Drawdown lasts as long as the pot does.',
          'Taking more than the pot earns runs it down faster each year.'
        ] }
      ]
    },
    {
      title: 'Comparing the two',
      body: [
        { table: {
          head: ['', 'Annuity', 'Drawdown'],
          rows: [
            ['Income for life', 'Yes', 'Only if the pot lasts'],
            ['Can be changed later', 'Usually not', 'Yes'],
            ['Pot left when you die', 'Usually none', 'What remains'],
            ['Investment risk', 'The insurer\'s', 'Yours']
          ]
        } },
        'Many people use some of each. Pension Wise, from MoneyHelper, gives free, impartial guidance on these choices to people aged 50 or over with a defined contribution pension.',
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What is the annuity rate on a quote of {{income|gbp}} a year for {{pot|gbp}}?',
              verdict: '{{rate}}.',
              a: '{{income|gbp}} ÷ {{pot|gbp}} = {{rate}}.',
              think: '"Income over price."'
            },
            {
              q: 'With no growth, how many years does {{pot|gbp}} last at {{income|gbp}} a year?',
              verdict: '{{plain}} years.',
              a: '{{pot|gbp}} ÷ {{income|gbp}} = {{plain}}.',
              think: '"Just divide."'
            },
            {
              q: 'At {{r|pct0}} growth, how much can be taken each year without the pot shrinking?',
              verdict: '{{earned}}.',
              a: '{{pot|gbp}} × {{r|pct0}} = {{earned}}.',
              think: '"Take only what it earns."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'reading an annuity rate as the return on your money.', right: 'it includes your own money coming back; at {{r|pct0}} growth, {{income|gbp}} a year lasts {{lasts}} years.' },
            { wrong: 'taking the first quote as the only one.', right: 'you can buy from any provider; {{gap}} a year is {{gapTotal}} over {{span}} years.' },
            { wrong: 'treating a supposed steady return as what will happen.', right: 'returns vary, and early falls matter most while you are drawing.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Annuity rate = income ÷ price',
            'Left = one − rate × pot ÷ income',
            'Years = ln(one/left) ÷ ln(one + rate)',
            'No growth: years = pot ÷ income',
            'Keeps its size: income = pot × rate'
          ] }
        ] },
        { recap: [
          'An annuity guarantees the income; drawdown keeps the choice.',
          'Pension Wise guidance is free for over-50s with a pot.'
        ] }
      ]
    }
  ],

  practice: [
    { q: 'What is the annuity rate on a quote of {{income|gbp}} a year for {{pot|gbp}}?', answer: 'rate', explain: '{{income|gbp}} ÷ {{pot|gbp}} = {{rate}}.' },
    { q: 'Quotes of {{income|gbp}} and {{low|gbp}}: what is the gap over {{span}} years?', answer: 'gapTotal', explain: '({{income|gbp}} − {{low|gbp}}) × {{span}} = {{gapTotal}}.' },
    { q: 'At {{r|pct0}} growth, how many years does {{pot|gbp}} last at {{income|gbp}} a year?', answer: 'lasts', explain: 'Left: {{whole}} − {{r|pct0}} × {{pot|gbp}} ÷ {{income|gbp}} = {{left}}; ln({{whole}} ÷ {{left}}) ÷ ln({{whole}} + {{r|pct0}}) = {{lasts}}.' },
    { q: 'How many years does {{pot|gbp}} last at {{income|gbp}} a year with no growth?', answer: 'plain', explain: '{{pot|gbp}} ÷ {{income|gbp}} = {{plain}}.' },
    { q: 'Which pays an income for life, however long you live?', options: ['An annuity', 'Drawdown', 'Both'], answer: 'An annuity', explain: 'An annuity is bought to pay for life; drawdown pays only while the pot lasts.' }
  ]
};
