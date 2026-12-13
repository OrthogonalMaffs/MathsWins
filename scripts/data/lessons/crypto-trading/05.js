/* Crypto Trading, Module 5: funding rates and the cash-and-carry.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/crypto-trading/module-5/index.html; the format and the teaching
 * standard are in .claude/rules/lesson-standard.md.
 *
 * Rebuilt from the old in-page Module 5 ("Funding rates & perpetual swaps").
 * Kept: funding charged on the whole position every eight hours, its sum over
 * a year (0.01% three times a day is 10.95%), what that is against the margin
 * at 10 times, and the cash-and-carry. Dropped: "daily volume exceeds spot by
 * 3-5×", "0.05% … common in bull runs", the claimed 45-55% chance of a
 * correction after high funding and the base rate beside it (no source), "a
 * REAL arbitrage used by professional desks", and the advice to "reduce or
 * close" a position. Added: the FCA's ban on crypto-derivatives for UK retail
 * consumers (PS20/10), since a perpetual future is one. Every rate, size and
 * leverage is a supposition, stated as such, and the rate is supposed to stay
 * the same, which real rates don't. The crypto engine
 * (/assets/crypto-engine.js) does the same sums for the tool, and
 * scripts/test-crypto-engine.js checks the lesson's figures against it.
 */
'use strict';

var inputs = {
  pos: 10000, lev: 10, rate: 0.0001, perDay: 3, year: 365, month: 30,
  midRate: 0.0003, hiRate: 0.0005,
  spot: 50000, carryLev: 5, mm: 0.005,
  whole: 1
};

var results = {
  margin: { is: 'pos / lev', as: 'gbp' },
  perPay: { is: 'pos * rate', as: 'gbpAbs', sign: 'positive' },
  dayCost: { is: 'pos * rate * perDay', as: 'gbpAbs', sign: 'positive' },
  yearShare: { is: 'rate * perDay * year', as: 'pct2' },
  yearCost: { is: 'pos * rate * perDay * year', as: 'gbpAbs', sign: 'positive' },
  ofMargin: { is: 'lev * rate * perDay * year', as: 'pct1' },
  daysToMargin: { is: 'whole / (lev * rate * perDay)', as: 'dec1' },
  monthShare: { is: 'rate * perDay * month', as: 'pct2' },
  monthCost: { is: 'pos * rate * perDay * month', as: 'gbpAbs', sign: 'positive' },
  midYear: { is: 'midRate * perDay * year', as: 'pct2' },
  midMargin: { is: 'lev * midRate * perDay * year', as: 'pct1' },
  hiYear: { is: 'hiRate * perDay * year', as: 'pct2' },
  hiMargin: { is: 'lev * hiRate * perDay * year', as: 'pct1' },
  carryMargin: { is: 'spot / carryLev', as: 'gbp' },
  capital: { is: 'spot + spot / carryLev', as: 'gbp' },
  income: { is: 'spot * rate * perDay * year', as: 'gbpAbs', sign: 'positive' },
  carryYield: { is: 'spot * rate * perDay * year / (spot + spot / carryLev)', as: 'pct1' },
  shortRise: { is: 'whole / carryLev - mm', as: 'pct1' }
};

module.exports = {
  course: 'crypto-trading',
  module: 5,
  title: 'Funding rates',
  sub: 'What funding on a perpetual future costs over a day, a month and a year, what that does to the margin at leverage, the rise needed to cover it, and the arithmetic of the cash-and-carry.',
  description: 'Funding on a perpetual future over a day, a month and a year, what it does to a margin at leverage, and the arithmetic of the cash-and-carry.',
  next: 'Module 6 turns to token supply: market value and fully diluted value, unlocks, Bitcoin\'s issuance, and signals found by chance.',

  inputs: inputs,
  results: results,

  problem: [
    'A trader on a venue outside the UK, where it may lawfully offer this, holds a {{pos|gbp}} long position at {{lev}} times leverage on a perpetual future. Suppose the funding rate stays at {{rate|pct2}}, paid {{perDay}} times a day.',
    'What does a year of funding cost, and what is that against the {{margin}} put up? Separately: what does holding the coin and selling the same amount short on the future earn, as a share of the money it ties up?',
    'By the end of this module you\'ll be able to work it out. (The answers are in section 4.)'
  ],
  one: 'Funding is a small rate charged often on the whole position, so over months it adds up to a large share of a leveraged trader\'s margin; the same payments are what a cash-and-carry earns, for as long as the rate stays positive.',
  outcomes: [
    'Work out funding over a day, a month and a year at a stated rate.',
    'Work out what it is against the margin at a given leverage, and the rise in price that covers it.',
    'Work out the income, capital and yield of a cash-and-carry.',
    'Explain what changes when the rate changes or turns negative.'
  ],
  why: 'A funding rate is shown as a tiny percentage per payment. Working it out over the time a position is held, against the margin actually put up, shows what it really costs.',

  sections: [
    {
      title: 'Perpetual futures and funding',
      body: [
        { term: '<dfn>Perpetual future</dfn>: a crypto-derivative that tracks a coin\'s price and never ends. <dfn>Funding rate</dfn>: a share of the position paid between holders every few hours, often every eight, to keep the future\'s price near the coin\'s. When it is positive, longs pay shorts; when negative, shorts pay longs.' },
        'A perpetual future is a crypto-derivative, so the FCA\'s ban on selling, marketing and distributing them to UK retail consumers, in force since 6 January 2021 (Policy Statement PS20/10), applies to it. This module works out the arithmetic where such products are sold.',
        'Funding is charged on the whole position, not on the margin. Suppose a rate of {{rate|pct2}}, {{perDay}} times a day.',
        { box: 'example', tag: 'Worked example: a payment and a day', body: [
          { mb: [
            'Margin: {{pos|gbp}} ÷ {{lev}} = {{margin}}',
            'A payment: {{pos|gbp}} × {{rate|pct2}} = {{perPay}}',
            'A day: {{perPay}} × {{perDay}} = {{dayCost}}'
          ] },
          { pln: 'At {{lev}} times, {{margin}} holds the {{pos|gbp}} position. Each payment is {{perPay}}, and a day of them is {{dayCost}}, whatever the price does.' }
        ] },
        { recap: [
          'Funding = position × rate, each payment.',
          'A perpetual future is a crypto-derivative: banned for UK retail consumers since 6 January 2021.'
        ] }
      ]
    },
    {
      title: 'A year of funding',
      body: [
        'Over a year the payments add up. They are a simple sum, not compounded, because each is charged on the position, not on the payments before it. Suppose the rate stays the same all year; real rates change at every payment.',
        { box: 'example', tag: 'Worked example: {{rate|pct2}} for a year', body: [
          { mb: [
            'Of the position:',
            '  {{rate|pct2}} × {{perDay}} × {{year}} = {{yearShare}}',
            'In pounds:',
            '  {{pos|gbp}} × {{yearShare}} = {{yearCost}}',
            'Of the margin:',
            '  {{yearShare}} × {{lev}} = <span class="hl">{{ofMargin}}</span>',
            'Days to use the margin:',
            '  {{whole}} ÷ ({{lev}} × {{rate|pct2}} × {{perDay}})',
            '= {{daysToMargin}}'
          ] },
          { pln: 'A year of funding is {{yearShare}} of the position, {{yearCost}}: {{ofMargin}} of the {{margin}} put up. At this rate the funding comes to the whole margin in {{daysToMargin}} days, even if the price never moves.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'Is {{rate|pct2}} a payment too small to matter?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> It is paid {{perDay}} times a day on the whole position, so over a year it is {{yearShare}} of the position and, at {{lev}} times, {{ofMargin}} of the margin.'
          ] } }
        ] },
        { table: {
          head: ['Rate a payment', 'A year, of the position', 'Of the margin at {{lev}} times'],
          numeric: [0, 1, 2],
          rows: [
            ['{{rate|pct2}}', '{{yearShare}}', '{{ofMargin}}'],
            ['{{midRate|pct2}}', '{{midYear}}', '{{midMargin}}'],
            ['{{hiRate|pct2}}', '{{hiYear}}', '{{hiMargin}}']
          ]
        } },
        { box: 'think', body: [
          '"Rate times payments a day times days gives the share of the position. Times the leverage gives the share of my margin."'
        ] },
        { recap: [
          'A year of funding = rate × payments a day × days, of the position.',
          'Against the margin, multiply by the leverage.'
        ] }
      ]
    },
    {
      title: 'The cash-and-carry',
      body: [
        { term: '<dfn>Cash-and-carry</dfn>: holding a coin and selling the same amount short on a perpetual future, so a move in the price gains on one side what it loses on the other. While funding is positive, the short side receives it.' },
        'Suppose {{spot|gbp}} of the coin is bought and {{spot|gbp}} sold short on the future at {{carryLev}} times, with the rate at {{rate|pct2}} all year.',
        { box: 'example', tag: 'Worked example: a year of the carry', body: [
          { mb: [
            'Short margin: {{spot|gbp}} ÷ {{carryLev}} = {{carryMargin}}',
            'Capital:',
            '  {{spot|gbp}} + {{carryMargin}} = {{capital}}',
            'Funding received:',
            '  {{spot|gbp}} × {{yearShare}} = {{income}}',
            'Yield: {{income}} ÷ {{capital}} = <span class="hl">{{carryYield}}</span>'
          ] },
          { pln: 'The carry ties up {{capital}} and, if the rate stays at {{rate|pct2}}, receives {{income}} in a year: {{carryYield}} of the capital, whichever way the price goes.' }
        ] },
        { wonder: {
          title: 'Then is the carry free money?',
          body: [
            'No. Its income is the funding rate, which changes at every payment: if it turns negative, the short side pays instead. The short is liquidated after a rise of {{whole}} ÷ {{carryLev}} less the maintenance margin, {{shortRise}} with a maintenance margin of {{mm|pct1}}, unless more margin is added, and then the two sides no longer cancel. And the coin and the margin are held by venues that can fail.'
          ]
        } },
        { recap: [
          'Carry yield = funding received ÷ (coin held + short margin).',
          'It lasts only while the rate stays positive and the short is not liquidated.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'A year of funding: {{yearCost}}',
            'Of the margin: {{ofMargin}}',
            'Carry yield: {{carryYield}}'
          ] },
          { pln: 'At {{rate|pct2}} three times a day, a year of funding on the {{pos|gbp}} long costs {{yearCost}}, {{ofMargin}} of its {{margin}} margin. The same rate pays a {{spot|gbp}} cash-and-carry {{income}}, {{carryYield}} of the {{capital}} it ties up, while the rate lasts.' }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What does a month of funding at {{rate|pct2}} cost on the {{pos|gbp}} position?',
              verdict: '{{monthCost}}.',
              a: '{{pos|gbp}} × {{rate|pct2}} × {{perDay}} × {{month}} = {{monthCost}}.',
              think: '"Position, rate, payments, days."'
            },
            {
              q: 'By how much must the price rise in that month to cover the funding?',
              verdict: '{{monthShare}}.',
              a: '{{rate|pct2}} × {{perDay}} × {{month}} = {{monthShare}} of the position.',
              think: '"The share of the position the funding takes."'
            },
            {
              q: 'At {{hiRate|pct2}} a payment, what is a year of funding against the margin at {{lev}} times?',
              verdict: '{{hiMargin}}.',
              a: '{{hiRate|pct2}} × {{perDay}} × {{year}} × {{lev}} = {{hiMargin}}.',
              think: '"Times the leverage for the margin."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'working out funding on the margin.', right: 'it is on the whole position: {{ofMargin}} of the margin a year here.' },
            { wrong: 'thinking a rate per payment is a rate per year.', right: 'it is paid {{perDay}} times a day: {{yearShare}} a year here.' },
            { wrong: 'treating the carry\'s yield as fixed.', right: 'it lasts only while the rate stays positive.' },
            { wrong: 'thinking the carry cannot be liquidated.', right: 'the short is closed after a rise of {{shortRise}} here, unless margin is added.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Funding = position × rate × times',
            'Of the margin: × leverage',
            'Rise to cover = rate × times',
            'Carry yield = funding ÷ capital',
            'Capital = coin + coin ÷ leverage'
          ] }
        ] },
        { recap: [
          'Funding is small each time and large over a year.',
          'What a long pays, a carry receives, while the rate stays positive.'
        ] }
      ]
    }
  ],

  tool: { name: 'fundcost', intro: 'Type a position, its leverage, the funding rate, the payments a day and the days held, then a cash-and-carry. It works out the funding against the position and the margin, and the carry\'s yield.' },

  practice: [
    { q: 'What is one funding payment at {{rate|pct2}} on {{pos|gbp}}?', answer: 'perPay', explain: '{{pos|gbp}} × {{rate|pct2}} = {{perPay}}.' },
    { q: 'What share of the position is a year of funding at {{rate|pct2}}, {{perDay}} times a day?', answer: 'yearShare', explain: '{{rate|pct2}} × {{perDay}} × {{year}} = {{yearShare}}.' },
    { q: 'At {{lev}} times, what is that against the margin?', answer: 'ofMargin', explain: '{{yearShare}} × {{lev}} = {{ofMargin}}.' },
    { q: 'At {{midRate|pct2}} a payment, what share of the position is a year of funding?', answer: 'midYear', explain: '{{midRate|pct2}} × {{perDay}} × {{year}} = {{midYear}}.' },
    { q: 'What yield does the {{spot|gbp}} carry at {{carryLev}} times earn in a year at {{rate|pct2}}?', answer: 'carryYield', explain: '{{income}} ÷ ({{spot|gbp}} + {{carryMargin}}) = {{carryYield}}.' },
    { q: 'The funding rate turns negative. A cash-and-carry\'s short side:', options: ['still receives funding', 'pays funding', 'pays nothing'], answer: 'pays funding', explain: 'When the rate is negative, shorts pay longs.' }
  ]
};
