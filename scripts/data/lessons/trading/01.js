/* Trading, Module 1: the costs of trading.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/trading/module-1/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * The rules quoted are the FCA's for CFDs sold to retail clients (COBS 22.5,
 * PS19/18, from 1 August 2019): leverage between 30:1 and 2:1, 30:1 on major
 * currency pairs; close-out when funds fall to half the margin; and the risk
 * warning giving the share of the firm's retail accounts that lose money. The
 * three published shares were read from the firms' UK websites on
 * 13 December 2026. The trading engine holds the FCA figures, and
 * scripts/test-trading-engine.js checks them. The spread, the exchange rate
 * and the trades a month are stated in the text as suppositions.
 */
'use strict';

var inputs = {
  lots: 1, rate: 1.27, spread: 1.2, trades: 100,
  pos: 10000, lev: 30, closeOut: 0.5, onePct: 0.01, whole: 1,
  igPct: 0.70, cmcPct: 0.69, plusPct: 0.76
};

var results = {
  // A standard lot and a pip are definitions, not example figures: results of
  // nothing, so the nudge test never moves them.
  lot: { is: '100000', as: 'count' },
  pip: { is: '0.0001', as: 'dec4' },
  pipQuote: { is: 'lots * lot * pip', as: 'dec2' },
  spreadEach: { is: 'spread * pipQuote / rate', as: 'gbpAbs', sign: 'positive' },
  monthCost: { is: 'trades * spread * pipQuote / rate', as: 'gbpAbs', sign: 'positive' },
  margin: { is: 'pos / lev', as: 'gbpAbs', sign: 'positive' },
  moveLoss: { is: 'pos * onePct', as: 'gbpAbs', sign: 'positive' },
  moveShare: { is: 'onePct * lev', as: 'pct0' },
  wipe: { is: 'whole / lev', as: 'pct2' },
  close: { is: 'closeOut / lev', as: 'pct2' },
  spreadShare: { is: 'spreadEach / margin', as: 'pct1' }
};

module.exports = {
  course: 'trading',
  module: 1,
  title: 'The costs of trading',
  sub: 'What a trade costs before it can make anything, what leverage does to an account, the FCA\'s rules for retail CFD trading, and how many accounts lose money.',
  description: 'The cost of a spread in pips and pounds, what leverage and margin do to an account, the FCA\'s rules for retail CFDs, and how many accounts lose money.',
  next: 'Module 2 puts a price on a trading plan: how much each win and loss is worth, the win rate needed to break even, and runs of losses.',

  inputs: inputs,
  results: results,

  problem: [
    'A trader in the UK trades {{lots}} standard lot of EUR/USD at a time, {{trades}} times a month, with a spread of {{spread|dec1}} pips, when a pound buys ${{rate|dec2}}. They also hold a {{pos|gbp}} position at {{lev}}:1 leverage.',
    'What do the spreads cost in a month? How far must the price move against the position to take all its margin, and when does the firm close it?',
    'By the end of this module you\'ll be able to work it out. (The answers are in section 4.)'
  ],
  one: 'Every trade starts behind by its costs, and leverage multiplies every price move by the leverage when measured against the money put up.',
  outcomes: [
    'Work out what a pip and a spread are worth in pounds.',
    'Work out the cost of a month of trades.',
    'Work out the margin for a leveraged position and the move that takes it.',
    'State the FCA\'s rules for retail CFDs, and what the published losing shares say.'
  ],
  why: 'Costs and leverage are fixed before a single trade is judged right or wrong. They decide how good the trading must be just to stand still.',

  sections: [
    {
      title: 'Spreads and pips',
      body: [
        { term: '<dfn>Spread</dfn>: the gap between the price a market will buy at and the price it will sell at; a trade opened and closed at once loses it. <dfn>Pip</dfn>: one in the fourth decimal place of a currency price (0.0001). <dfn>Standard lot</dfn>: 100,000 units of the first currency in a pair.' },
        'For EUR/USD the price is in dollars, so a pip on a lot is worth dollars, and a trader in pounds pays the spread in pounds at the day\'s exchange rate. Suppose a spread of {{spread|dec1}} pips, a pound buying ${{rate|dec2}}, and {{trades}} trades a month.',
        { box: 'example', tag: 'Worked example: a month of spreads', body: [
          { mb: [
            'Pip value: {{lots}} × {{lot|count}} × {{pip|dec4}}',
            '= ${{pipQuote}}',
            'Spread a trade:',
            '  {{spread|dec1}} × ${{pipQuote}} ÷ {{rate|dec2}} = {{spreadEach}}',
            'A month:',
            '  {{trades}} × {{spread|dec1}} × ${{pipQuote}} ÷ {{rate|dec2}}',
            '= <span class="hl">{{monthCost}}</span>'
          ] },
          { pln: 'A pip on a standard lot is worth ${{pipQuote}}, so a {{spread|dec1}}-pip spread costs {{spreadEach}} a trade. {{trades}} trades a month cost {{monthCost}} in spreads before any trade makes anything.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'Is a pip on EUR/USD always worth £10 on a standard lot?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: it is $10.</strong> The pair is priced in dollars, so a pip is ${{pipQuote}} a lot; in pounds it depends on the exchange rate, {{spreadEach}} for {{spread|dec1}} pips at ${{rate|dec2}}.'
          ] } }
        ] },
        { recap: [
          'Pip value = units × 0.0001, in the second currency of the pair.',
          'Spread cost = pips × pip value; it is paid on every trade.'
        ] }
      ]
    },
    {
      title: 'Leverage and margin',
      body: [
        { term: '<dfn>Leverage</dfn>: holding a position worth more than the money put up; at 30:1, thirty times as much. <dfn>Margin</dfn>: the money put up, the position\'s value divided by the leverage. <dfn>CFD</dfn> (contract for difference): a contract that pays the change in a price without owning the asset.' },
        'The FCA limits the leverage firms may give retail clients on CFDs to between 30:1 and 2:1, depending on how much the underlying price moves: 30:1 on major currency pairs. And a firm must close a client\'s positions when the money in the account falls to half the margin needed to keep them open. (FCA Handbook, COBS 22.5; Policy Statement PS19/18, in force from 1 August 2019.)',
        { box: 'example', tag: 'Worked example: £10,000 at 30:1', body: [
          { mb: [
            'Margin: {{pos|gbp}} ÷ {{lev}} = {{margin}}',
            'A 1% move: {{pos|gbp}} × {{onePct|pct0}} = {{moveLoss}}',
            '  {{onePct|pct0}} × {{lev}} = {{moveShare}} of the margin',
            'Margin all gone:',
            '  {{whole}} ÷ {{lev}} = <span class="hl">{{wipe}}</span>',
            'FCA close-out:',
            '  {{closeOut|pct0}} ÷ {{lev}} = {{close}}'
          ] },
          { pln: 'A {{pos|gbp}} position at {{lev}}:1 needs {{margin}} of margin. Each 1% move is {{moveLoss}}, {{moveShare}} of the margin; a move of {{wipe}} against it would take it all, and the firm closes it after {{close}}.' }
        ] },
        { box: 'think', body: [
          '"Thirty to one: every 1% the price moves is 30% of my money. Three and a third per cent and it\'s gone; half that and the position is closed."'
        ] },
        { wonder: {
          title: 'Doesn\'t leverage make a good trade better?',
          body: [
            'It scales everything by the same amount: wins, losses and costs. Measured against the margin, the {{spreadEach}} spread on this position is {{spreadShare}} of the money put up, before the price has moved at all. Leverage changes the size of the result, not whether the trade is a good one.'
          ]
        } },
        { recap: [
          'Margin = position ÷ leverage.',
          'A move against the position costs move × leverage of the margin.',
          'FCA: retail leverage 30:1 at most; close-out at half the margin.'
        ] }
      ]
    },
    {
      title: 'How many accounts lose',
      body: [
        'The FCA requires every firm that offers CFDs to retail clients to show a standard risk warning that gives the share of its retail client accounts that lost money, kept up to date. (COBS 22.5.) On 13 December 2026, three of the largest UK firms published:',
        { table: {
          head: ['Firm (UK website)', 'Retail accounts that lose money'],
          numeric: [1],
          rows: [
            ['IG', '{{igPct|pct0}}'],
            ['CMC Markets', '{{cmcPct|pct0}}'],
            ['Plus500', '{{plusPct|pct0}}']
          ]
        } },
        { pln: 'Between {{cmcPct|pct0}} and {{plusPct|pct0}} of these firms\' retail accounts lost money, by their own published figures. Each firm works out its figure over its own recent period; the figures change, so the date matters.' },
        'These are shares of accounts over a period, not a forecast for any one trader. But they fit the arithmetic of the first two sections: every trade starts behind by its costs, and leverage makes the swings large against the money put up.',
        { recap: [
          'CFD firms must publish the share of their retail accounts that lose money.',
          'On 13 December 2026, three large UK firms gave {{cmcPct|pct0}}, {{igPct|pct0}} and {{plusPct|pct0}}.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Spreads, a month: {{monthCost}}',
            'Margin: {{pos|gbp}} ÷ {{lev}} = {{margin}}',
            'All gone after: {{whole}} ÷ {{lev}} = {{wipe}}',
            'Closed after: {{closeOut|pct0}} ÷ {{lev}} = {{close}}'
          ] },
          { pln: 'The spreads cost {{monthCost}} a month. The {{pos|gbp}} position needs {{margin}}; a move of {{wipe}} against it would take all of that, and the firm closes it after {{close}}.' }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What does one trade\'s spread cost, in pounds?',
              verdict: '{{spreadEach}}.',
              a: '{{spread|dec1}} × ${{pipQuote}} ÷ {{rate|dec2}} = {{spreadEach}}.',
              think: '"Twelve dollars, turned into pounds."'
            },
            {
              q: 'At {{lev}}:1, what share of the margin does a 1% move take?',
              verdict: '{{moveShare}}.',
              a: '{{onePct|pct0}} × {{lev}} = {{moveShare}}.',
              think: '"One per cent times thirty."'
            },
            {
              q: 'What leverage may a UK firm give a retail client on a major currency pair, at most?',
              verdict: '{{lev}}:1.',
              a: 'The FCA\'s rules allow between 30:1 and 2:1, depending on the underlying; 30:1 on major currency pairs.',
              think: '"Thirty to one, at most."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'a pip on EUR/USD is £10 a lot.', right: 'it is $10; in pounds, divide by the exchange rate.' },
            { wrong: 'the spread is a one-off cost.', right: 'it is paid on every trade: {{monthCost}} a month here.' },
            { wrong: 'leverage raises the chance a trade wins.', right: 'it scales wins, losses and costs alike.' },
            { wrong: 'a position can lose all its margin before the firm acts.', right: 'FCA rules close it at half the margin: after {{close}} here.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Pip value = units × {{pip|dec4}}',
            'Spread cost = pips × pip value',
            'Margin = position ÷ leverage',
            'Margin gone: move = {{whole}} ÷ leverage',
            'FCA close-out: half of that'
          ] }
        ] },
        { recap: [
          'Costs come first, on every trade.',
          'Leverage multiplies every move against the money put up.',
          'Most retail CFD accounts lose money, by the firms\' own figures.'
        ] }
      ]
    }
  ],

  tool: { name: 'tradecost', intro: 'Type the lots, the spread, the exchange rate and the trades a month, then a position and its leverage. It works out the costs, the margin and the moves that take it.' },

  practice: [
    { q: 'What is a pip on one standard lot of EUR/USD worth, in dollars?', answer: 'pipQuote', explain: '{{lots}} × {{lot|count}} × {{pip|dec4}} = {{pipQuote}}.' },
    { q: 'What does a {{spread|dec1}}-pip spread cost on one lot, in pounds, at ${{rate|dec2}} to the pound?', answer: 'spreadEach', explain: '{{spread|dec1}} × ${{pipQuote}} ÷ {{rate|dec2}} = {{spreadEach}}.' },
    { q: 'What margin does a {{pos|gbp}} position at {{lev}}:1 need?', answer: 'margin', explain: '{{pos|gbp}} ÷ {{lev}} = {{margin}}.' },
    { q: 'What move against it takes all of the margin?', answer: 'wipe', explain: '{{whole}} ÷ {{lev}} = {{wipe}}.' },
    { q: 'Under the FCA\'s rules, when must a firm close a retail client\'s CFD positions?', options: ['When the account is empty', 'When the money in the account falls to half the margin needed', 'When the client asks'], answer: 'When the money in the account falls to half the margin needed', explain: 'COBS 22.5: close-out at half the margin; for this position, after a move of {{close}}.' },
    { q: 'What must every UK firm offering CFDs to retail clients publish?', options: ['Its profit', 'The share of its retail accounts that lose money', 'Its best client\'s returns'], answer: 'The share of its retail accounts that lose money', explain: 'It is part of the standard risk warning the FCA requires.' }
  ]
};
