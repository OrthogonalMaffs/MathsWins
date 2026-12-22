/* Article: lay betting, the liability and commission on an exchange.
 *
 * Content only. scripts/build-articles.js turns this into
 * learn/lay-betting-explained/index.html; the standard is
 * .claude/rules/article-standard.md.
 *
 * Every figure is Sports Betting Maths Module 13's
 * (scripts/data/lessons/sports-betting/13.js), read from that content file:
 * the draw at 2.90 with a bookmaker, 3.06 to back and 3.10 to lay on an
 * exchange, 5% commission, a £10 stake, and one market's best back prices.
 * The betting engine agrees at every figure shown (afterCommission, liability,
 * layAsBack, breakEven; checked 22 Dec 2026). The prices are examples, put
 * against no real fixture, exchange or bookmaker. Written 22 Dec 2026 (Q80).
 */
'use strict';

var m13 = require('../lessons/sports-betting/13.js');

module.exports = {
  slug: 'lay-betting-explained',
  title: 'Lay betting explained: liability and commission',
  description: 'Lay betting worked through: what laying means, the liability a lay risks, commission on exchange winnings, and back and lay prices compared.',
  checked: '22 December 2026',
  hub: { topic: 'betting', eyebrow: 'Sports betting', order: 11 },
  sub: 'Betting that something won\'t happen: what a lay wins and what it can lose, how commission changes both, and what the gap between back and lay prices means.',
  one: 'A lay bets against a result: it wins the backer\'s stake, less commission, if the result doesn\'t happen, and loses the liability, (price − 1) × stake, if it does.',

  inputs: m13.inputs,
  results: m13.results,

  sections: [
    {
      title: 'Backing and laying',
      body: [
        { term: '<dfn>A betting exchange</dfn> is a market where bettors bet with each other. One side backs a result; the other side lays it. The exchange matches them and charges a fee.' },
        { term: '<dfn>Laying</dfn> is betting that a result won\'t happen, by taking the other side of someone\'s back bet. If the result doesn\'t happen, you win their stake. If it does, you pay what they win.' },
        'A bookmaker only lets you back. On an exchange you can be the bookmaker for one bet: you lay, and someone else backs.',
        'The examples use an invented match. The draw can be laid at {{lay|dec2}} and backed at {{back|dec2}} on an exchange charging {{comm|pct0}} commission, and a bookmaker offers it at {{bookie|dec2}}.'
      ]
    },
    {
      title: 'The lay stake and the liability',
      body: [
        { term: 'The <dfn>liability</dfn> is what a lay can lose: the backer\'s profit, (price − 1) × stake.' },
        'On a lay the "stake" is the backer\'s stake: what you win if the result doesn\'t happen. The money at risk is the liability.',
        { box: 'example', tag: 'Worked example: laying the draw', body: [
          { mb: [
            'Lay {{stake|gbp}} at {{lay|dec2}}',
            'Draw happens: lose the liability',
            '  {{stake|gbp}} × ({{lay|dec2}} − {{whole}}) = <span class="hl">{{liability}}</span>',
            'No draw: win the stake',
            '  less commission (next section)'
          ] },
          { pln: 'Laying {{stake|gbp}} at {{lay|dec2}} puts {{liability}} at risk. Above a price of two, the liability is bigger than the stake.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'Laying at a long price is safe, because the result probably won\'t happen. Right?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> It is usually a small win with a large loss when the result does happen. At {{lay|dec2}} a {{stake|gbp}} lay already risks {{liability}}, and the longer the price, the larger the liability. Whether a lay is a good bet depends on the chance, as every bet does.'
          ] } }
        ] }
      ]
    },
    {
      title: 'Commission on winnings',
      body: [
        { term: '<dfn>Commission</dfn> is a share of your net winnings on a market, taken when you win. A market where you lose costs no commission. Rates differ by exchange and by market.' },
        { box: 'example', tag: 'Worked example: what each side wins', body: [
          { mb: [
            'The lay wins (no draw):',
            '  {{stake|gbp}} × ({{whole}} − {{comm|pct0}}) = {{layWin}}',
            'A back of {{stake|gbp}} at {{back|dec2}} wins:',
            '  {{stake|gbp}} × ({{back|dec2}} − {{whole}}) × ({{whole}} − {{comm|pct0}})',
            '  = {{backProfit}}'
          ] },
          { pln: 'Commission comes off the winning side only: the lay keeps {{layWin}} of the {{stake|gbp}} it wins, and a back at {{back|dec2}} keeps {{backProfit}} of its profit.' }
        ] },
        'So the lay at {{lay|dec2}} risks {{liability}} to win {{layWin}}.'
      ]
    },
    {
      title: 'Back and lay prices side by side',
      body: [
        'Commission turns an exchange price into the bookmaker\'s price it is worth: one plus the profit per pound after commission.',
        { box: 'example', tag: 'Worked example: the exchange against the bookmaker', body: [
          { mb: [
            'Back at {{back|dec2}}, as a bookmaker\'s price:',
            '  {{whole}} + ({{back|dec2}} − {{whole}}) × ({{whole}} − {{comm|pct0}})',
            '  = {{backAfter}}',
            'Bookmaker: {{bookie|dec2}}'
          ] },
          { pln: 'After commission, {{back|dec2}} on the exchange is worth {{backAfter}}, more than the bookmaker\'s {{bookie|dec2}}: {{extra}} more on a {{stake|gbp}} winner.' }
        ] },
        'Each price has a break-even chance: the chance at which the bet neither wins nor loses on average.',
        { mb: [
          'Back at {{back|dec2}}: {{whole}} ÷ {{backAfter}} = {{backBreak}}',
          'Lay at {{lay|dec2}}: the draw must happen',
          '  less than {{layBreak}} of the time'
        ] },
        { pln: 'A back at {{back|dec2}} needs the draw at least {{backBreak}} of the time; a lay at {{lay|dec2}} needs it less than {{layBreak}} of the time. Between the two, neither side has an edge: that gap, with commission, is what the exchange\'s prices cost.' }
      ]
    },
    {
      title: 'What an exchange\'s prices imply',
      body: [
        'A bookmaker builds a margin into its prices, so the chances its prices imply add up to more than one whole. An exchange\'s best back prices come from other bettors, so their book is close to one whole.',
        { mb: [
          'Exchange: {{eHome|dec2}}, {{eDraw|dec2}}, {{eAway|dec2}}',
          '  book {{eBook}}',
          'Bookmaker: {{bHome|dec2}}, {{bDraw|dec2}}, {{bAway|dec2}}',
          '  book {{bBook}}'
        ] },
        { pln: 'Here the exchange\'s book is {{eBook}} and the bookmaker\'s {{bBook}}. The exchange charges through commission on winnings instead of through its prices.' },
        { wonder: {
          title: 'Does a lay at an exchange price have an edge?',
          body: [
            'Not by itself. A lay at {{lay|dec2}} breaks even if the draw happens {{layBreak}} of the time. Whether the true chance is lower than that is the whole question, and no price on its own answers it.'
          ]
        } }
      ]
    }
  ],

  faq: [
    { q: 'What does it mean to lay a bet?', a: 'To bet that a result won\'t happen, taking the other side of someone\'s back bet on an exchange. If the result doesn\'t happen you win their stake, less commission; if it does you pay what they win.' },
    { q: 'How is lay liability worked out?', a: 'Liability = (price − 1) × stake. Laying {{stake|gbp}} at {{lay|dec2}} risks {{liability}}.' },
    { q: 'What does a {{stake|gbp}} lay at {{lay|dec2}} win?', a: 'The backer\'s {{stake|gbp}}, less {{comm|pct0}} commission: {{layWin}}.' },
    { q: 'Is commission charged on losing bets?', a: 'No. It is a share of net winnings on a market; a market where you lose costs no commission.' },
    { q: 'Why is the lay price higher than the back price?', a: 'They are the best prices other bettors are offering on each side. The gap between them, with commission, is the cost of trading on the exchange: here {{back|dec2}} to back and {{lay|dec2}} to lay.' }
  ],

  sources: {},
  related: { courses: ['sports-betting'], tools: ['lay-bet-calculator', 'hedge-bet-calculator'], lessons: ['sports-betting/13'] },
  closing: 'This is a mathematical education article, not betting advice. The prices, stake and commission rate on this page are examples.'
};
