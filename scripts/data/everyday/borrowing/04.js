/* Borrowing maths, Module 4: overdrafts.
 *
 * Content only. scripts/build-lessons.js turns this into
 * everyday/borrowing/module-4/index.html (a free series:
 * .claude/rules/lesson-standard.md, "Free series").
 *
 * Written 22 Dec 2026 (Q78). Every figure is invented: £500 overdrawn for 20
 * days at an overdraft rate of 39.9% EAR, against the same £500 on a card at
 * 22.9% APR. The day's rate is the EAR compounded daily over a 365-day year,
 * (1 + EAR)^(1/365) − 1: Jon's decision of 22 Dec 2026, as the FCA's rules fix
 * a single yearly rate but not how a bank turns it into a day's. The figures
 * are the engine's dailyRate() and interestForDays(), checked in
 * scripts/test-money-engine.js.
 * Source: FCA PS19/16, "High-cost credit review: overdrafts" (June 2019):
 * from 6 April 2020 overdrafts are priced by a single annual interest rate,
 * with no fixed daily or monthly charges for borrowing, and an unarranged
 * overdraft may cost no more than an arranged one. Read 22 Dec 2026.
 */
'use strict';

var inputs = {
  bal: 500, ear: 0.399, days: 20, year: 365, whole: 1, card: 0.229
};

var results = {
  d: { is: 'exp(ln(whole + ear) / year) - whole', as: 'pct3' },
  g: { is: 'exp(days / year * ln(whole + ear))', as: 'dec6' },
  gm: { is: 'g - whole', as: 'dec6' },
  cost: { is: 'pence(bal * gm)', as: 'gbpAbs', sign: 'positive' },
  simple: { is: 'pence(bal * ear * days / year)', as: 'gbpAbs', sign: 'positive' },
  simpleMore: { is: 'simple - cost', as: 'gbpAbs', sign: 'positive' },
  gc: { is: 'exp(days / year * ln(whole + card))', as: 'dec6' },
  gcm: { is: 'gc - whole', as: 'dec6' },
  costCard: { is: 'pence(bal * gcm)', as: 'gbpAbs', sign: 'positive' },
  diff: { is: 'cost - costCard', as: 'gbpAbs', sign: 'positive' },
  yearCost: { is: 'bal * ear', as: 'gbpAbs', sign: 'positive' }
};

module.exports = {
  course: 'borrowing',
  module: 4,
  title: 'Overdrafts',
  sub: 'How an overdraft\'s yearly rate becomes a day\'s interest, what a few weeks overdrawn costs, and how it compares with a card.',
  description: 'Overdraft maths: the day\'s rate behind an invented 39.9% EAR, what £500 overdrawn for 20 days costs, the same on a card, and the rules since April 2020.',
  next: 'That is the last module of Borrowing maths. The topic page lists all four modules and the free calculators that go with them.',

  inputs: inputs,
  results: results,

  problem: [
    'You are {{bal|gbp}} overdrawn for {{days}} days. The overdraft rate is {{ear|pct1}} a year.',
    'How much interest does that cost, and how much less would the same {{bal|gbp}} cost on a card at {{card|pct1}} APR?',
    'By the end of this module you\'ll be able to work out both. (The answers are in sections 2 and 3.)'
  ],
  one: 'An overdraft\'s rate is yearly and its interest is charged by the day, so a day\'s rate is the yearly rate spread over the days of a year, compounded; what it costs is the balance times the growth over the days overdrawn.',
  outcomes: [
    'Say how overdrafts have been priced since April 2020.',
    'Turn an overdraft\'s yearly rate into a day\'s rate.',
    'Work out the interest on an overdraft for a number of days.',
    'Compare it with the same sum on a card.'
  ],
  why: 'An overdraft is easy to slip into and is charged by the day, so its cost is easy to miss. A yearly rate is hard to feel; the interest on the days you are actually overdrawn is a sum you can do.',

  sections: [
    {
      title: 'How overdrafts are priced',
      body: [
        { term: 'An <dfn>arranged overdraft</dfn> is borrowing on a current account that you agreed with the bank in advance, up to a limit. Going below zero without that agreement, or past the limit, is an unarranged overdraft.' },
        'Since 6 April 2020 the FCA\'s rules say a bank must price overdrafts with a single yearly rate of interest, with no fixed daily or monthly fees for borrowing, and an unarranged overdraft may cost less than an arranged one but not more (<a href="https://www.fca.org.uk/publication/policy/ps19-16.pdf">FCA PS19/16</a>). Fees for a refused payment are a separate matter.',
        { term: 'An <dfn>EAR</dfn> (effective annual rate) is a yearly rate with the compounding counted: what a year at that rate actually adds. Overdraft rates are usually given this way.' },
        { wonder: {
          title: 'Is an EAR the same as an APR?',
          body: [
            'Both are effective yearly rates. An APR also counts any fees the credit requires; with no fees, as overdrafts have had since 2020, the two describe the same cost of borrowing.'
          ]
        } },
        { recap: [
          'Overdrafts: one yearly rate, no fixed borrowing fees, unarranged no dearer than arranged.',
          'The rate is an EAR: effective, with the compounding counted.'
        ] }
      ]
    },
    {
      title: 'Interest by the day',
      body: [
        'In this module every rate and balance is invented. We assume the balance stays at {{bal|gbp}} for the whole time, a year of {{year}} days, and interest charged every day at the rate that, compounded over a year, gives the EAR. Banks state their own method in their terms; this is the one these modules use.',
        { box: 'example', tag: 'Worked example: {{days}} days at {{ear|pct1}}', body: [
          { mb: [
            'Day\'s rate:',
            '  ({{whole}} + {{ear|pct1}}) to the power',
            '  one {{year}}th, less one',
            'Daily: {{d}}',
            'Growth over {{days}} days:',
            '  ({{whole}} + {{ear|pct1}}) to the power',
            '  {{days}} ÷ {{year}}',
            'Growth: {{g}}',
            'Less one: {{g}} − {{whole}} = {{gm}}',
            'Interest: {{bal|gbp}} × {{gm}}',
            '  = <span class="hl">{{cost}}</span>'
          ] },
          { pln: 'At {{d}} a day, compounded, {{bal|gbp}} overdrawn for {{days}} days costs {{cost}}.' }
        ] },
        { box: 'think', body: [
          '"The rate is for a year, but I am only overdrawn for {{days}} days. So I take the share of a year I borrowed for, and let the rate compound over just those days."'
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'Is a day\'s interest the yearly rate divided by {{year}}, so {{days}} days cost {{bal|gbp}} × {{ear|pct1}} × {{days}} ÷ {{year}} = {{simple}}?',
          { details: { summary: 'Show the answer', body: [
            '<strong>Not for an effective rate.</strong> An EAR already counts the interest on interest, so dividing it by {{year}} charges that twice. Compounded, the {{days}} days cost {{cost}}, {{simpleMore}} less.'
          ] } }
        ] },
        { recap: [
          'Day\'s rate: the {{year}}th root of one plus the EAR, less one.',
          'Interest for some days: balance × (growth over those days − one).'
        ] }
      ]
    },
    {
      title: 'Against a card',
      body: [
        'The same {{bal|gbp}} on a credit card at {{card|pct1}} APR, for the same {{days}} days, works the same way at the card\'s rate. We assume the card charges interest from the day you borrow, with no interest-free period.',
        { box: 'example', tag: 'Worked example: the card for {{days}} days', body: [
          { mb: [
            'Growth over {{days}} days:',
            '  ({{whole}} + {{card|pct1}}) to the power',
            '  {{days}} ÷ {{year}}',
            'Growth: {{gc}}',
            'Less one: {{gc}} − {{whole}} = {{gcm}}',
            'Interest: {{bal|gbp}} × {{gcm}}',
            '  = {{costCard}}',
            'Overdraft costs more by:',
            '  {{cost}} − {{costCard}}',
            '  = <span class="hl">{{diff}}</span>'
          ] },
          { pln: 'On the card the {{days}} days cost {{costCard}}, so the overdraft costs {{diff}} more for the same borrowing.' }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'The growth over {{days}} days at {{ear|pct1}} is {{g}}. What is the interest on {{bal|gbp}}?',
              verdict: '{{cost}}.',
              a: '{{g}} − {{whole}} = {{gm}}, and {{bal|gbp}} × {{gm}} = {{cost}}.',
              think: '"Growth less one is the share added; times the balance."'
            },
            {
              q: 'The same days on the card cost {{costCard}}. How much more does the overdraft cost?',
              verdict: '{{diff}}.',
              a: '{{cost}} − {{costCard}} = {{diff}}.',
              think: '"Same balance and days; only the rate differs."'
            },
            {
              q: 'What would {{bal|gbp}} overdrawn for a whole year cost at {{ear|pct1}}?',
              verdict: '{{yearCost}}.',
              a: '{{bal|gbp}} × {{ear|pct1}} = {{yearCost}}.',
              think: '"Over a full year the effective rate is exactly what is added."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'dividing the yearly rate by {{year}} for the day\'s rate.', right: 'take the {{year}}th root of one plus the EAR, less one: {{d}}.' },
            { wrong: 'thinking a few days overdrawn costs nothing because the rate is yearly.', right: 'it is charged by the day: {{cost}} for {{days}} days here.' },
            { wrong: 'assuming an unarranged overdraft costs more than an arranged one.', right: 'since April 2020 it may not cost more.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Day\'s rate = (one + EAR)',
            '  to one {{year}}th, less one',
            'Growth over some days =',
            '  (one + EAR) to (days ÷ {{year}})',
            'Interest = balance × (growth − one)',
            'A whole year: balance × EAR'
          ] }
        ] },
        { recap: [
          'An overdraft is charged by the day at a yearly rate.',
          'Here {{days}} days cost {{cost}}, {{diff}} more than a card.'
        ] }
      ]
    }
  ],

  practice: [
    { q: 'What is the day\'s rate behind an EAR of {{ear|pct1}}?', answer: 'd', explain: 'The {{year}}th root of ({{whole}} + {{ear|pct1}}), less one, is {{d}}.' },
    { q: 'What does {{bal|gbp}} overdrawn for {{days}} days cost at {{ear|pct1}}?', answer: 'cost', explain: 'The growth over {{days}} days is {{g}}; {{g}} − {{whole}} = {{gm}}, and {{bal|gbp}} × {{gm}} = {{cost}}.' },
    { q: 'What do the same {{days}} days cost on a card at {{card|pct1}} APR?', answer: 'costCard', explain: 'The growth is {{gc}}; {{gc}} − {{whole}} = {{gcm}}, and {{bal|gbp}} × {{gcm}} = {{costCard}}.' },
    { q: 'How much more does the overdraft cost than the card?', answer: 'diff', explain: '{{cost}} − {{costCard}} = {{diff}}.' },
    { q: 'Since 6 April 2020, how may an unarranged overdraft be priced against an arranged one?', options: ['No higher', 'Higher, by a daily fee', 'Higher, by a monthly fee'], answer: 'No higher', explain: 'The FCA\'s rules (PS19/16) say it may be lower but not higher, and overdrafts carry no fixed daily or monthly fees for borrowing.' }
  ]
};
