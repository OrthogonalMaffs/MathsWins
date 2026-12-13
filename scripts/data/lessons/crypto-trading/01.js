/* Crypto Trading, Module 1: tokens, stablecoins and costs.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/crypto-trading/module-1/index.html; the format and the teaching
 * standard are in .claude/rules/lesson-standard.md.
 *
 * Rebuilt from the old in-page Module 1 ("The crypto landscape"), which was a
 * vocabulary list carrying many figures with no source (hash rates, token
 * counts, the share of tokens that "reach zero", typical gas costs, the
 * details of a stablecoin's de-peg). Those are dropped. What is kept is the
 * arithmetic behind three things every crypto trader meets: a fixed network
 * fee on a small trade, the band a redeemable stablecoin's price stays in, and
 * when a loan against crypto is liquidated. Every figure is a supposition,
 * stated as one in the text. The crypto engine (/assets/crypto-engine.js)
 * does the same sums for the tool, and scripts/test-crypto-engine.js checks it.
 */
'use strict';

var inputs = {
  size: 200, fee: 5, bigSize: 5000, two: 2, whole: 1,
  cost: 0.003,
  units: 1, price: 3000, debt: 1500, thresh: 1.5
};

var results = {
  feeEach: { is: 'fee / size', as: 'pct2' },
  feeBoth: { is: 'two * fee / size', as: 'pct2' },
  bought: { is: 'size - fee', as: 'int' },
  rise: { is: '(size + fee) / (size - fee) - whole', as: 'pct2' },
  bigBoth: { is: 'two * fee / bigSize', as: 'pct2' },
  bigRise: { is: '(bigSize + fee) / (bigSize - fee) - whole', as: 'pct2' },
  low: { is: 'whole - cost', as: 'dec3' },
  high: { is: 'whole + cost', as: 'dec3' },
  worth: { is: 'units * price', as: 'count' },
  ratio: { is: 'units * price / debt', as: 'pct0' },
  liq: { is: 'debt * thresh / units', as: 'count' },
  fall: { is: 'whole - debt * thresh / (units * price)', as: 'pct0' }
};

module.exports = {
  course: 'crypto-trading',
  module: 1,
  title: 'Tokens and costs',
  sub: 'What a fixed network fee costs a small trade, the band a stablecoin\'s price stays in, and the price at which a loan against crypto is liquidated.',
  description: 'What a fixed network fee costs a small crypto trade, why a stablecoin\'s price stays in a band, and when a loan against crypto is liquidated.',
  next: 'Module 2 measures how far crypto prices swing: simple and log returns, scaling a daily swing to a year, extreme days, and volatility drag.',

  inputs: inputs,
  results: results,

  problem: [
    'Someone buys ${{size}} of a coin on a blockchain where each transaction costs a fixed ${{fee}}, and sells it later. Separately, they hold {{units}} coin worth ${{price|count}} and borrow ${{debt|count}} against it, from a lender that liquidates the loan if the coin\'s value falls below {{thresh|pct0}} of the loan.',
    'What share of the trade do the fees take, and how far must the price rise just to get the ${{size}} back? At what price is the loan liquidated?',
    'By the end of this module you\'ll be able to work it out. (The answers are in section 4.)'
  ],
  one: 'A fixed fee weighs most on a small trade, a stablecoin holds its price only within the cost of swapping it back, and a loan against crypto is liquidated at a price you can work out in advance.',
  outcomes: [
    'Work out a fixed fee as a share of a trade, and the rise needed to break even.',
    'Work out the band a redeemable stablecoin\'s price stays in.',
    'Work out the collateral ratio of a loan against crypto, the price at which it is liquidated, and the fall that takes it there.'
  ],
  why: 'These sums are settled before any view on the price: the fees decide how far a trade starts behind, and the liquidation price decides how much of a fall a loan can stand.',

  sections: [
    {
      title: 'Tokens and fixed fees',
      body: [
        { term: '<dfn>Blockchain</dfn>: a shared record of who holds what, kept by many computers and added to in blocks. <dfn>Token</dfn>: a balance on a blockchain, recorded against an address; a coin is the blockchain\'s own token. <dfn>Network fee</dfn>: what a transaction pays to be added to the record, often a fixed sum whatever the size of the trade.' },
        'A percentage fee costs every trade the same share. A fixed fee does not: the smaller the trade, the bigger the share it takes. Suppose a fee of ${{fee}} on each transaction, paid once to buy and once to sell, on a trade of ${{size}}.',
        { box: 'example', tag: 'Worked example: ${{fee}} each way on ${{size}}', body: [
          { mb: [
            'Each way: ${{fee}} ÷ ${{size}} = {{feeEach}}',
            'Both ways:',
            '  {{two}} × ${{fee}} ÷ ${{size}} = {{feeBoth}}',
            'Coins bought: ${{size}} − ${{fee}} = ${{bought}}',
            'Rise to get ${{size}} back:',
            '  (${{size}} + ${{fee}}) ÷ (${{size}} − ${{fee}}) − {{whole}}',
            '= <span class="hl">{{rise}}</span>'
          ] },
          { pln: 'Only ${{bought}} of coins are bought. To sell for enough to pay the ${{fee}} and still have ${{size}}, they must be worth ${{size}} + ${{fee}}, a rise of {{rise}}: more than the {{feeBoth}} the two fees come to, because the rise is on the smaller sum.' }
        ] },
        { box: 'think', body: [
          '"A fixed fee is a share of the trade. On a small trade it is a big share, so I work it out before the trade, not after."'
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'Is a ${{fee}} fee as costly on a ${{bigSize|count}} trade?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> Both ways it is {{bigBoth}} of ${{bigSize|count}}, and the rise to break even is {{bigRise}}, against {{rise}} on ${{size}}.'
          ] } }
        ] },
        { recap: [
          'A fixed fee as a share = fee ÷ trade.',
          'Rise to break even = (trade + fee) ÷ (trade − fee) − 1.'
        ] }
      ]
    },
    {
      title: 'Stablecoins and the peg',
      body: [
        { term: '<dfn>Stablecoin</dfn>: a token meant to keep a fixed price, usually one US dollar, often because its issuer will swap it for a dollar on request. <dfn>Peg</dfn>: the price it is meant to keep. <dfn>Arbitrage</dfn>: buying in one place and selling in another to take a price gap that costs nothing in risk.' },
        'Suppose a stablecoin can be swapped with its issuer for exactly ${{whole}}, and that buying or selling it and swapping it costs {{cost|pct1}} of the sum in all. If the market price falls below ${{whole}} by more than the cost, a trader can buy it cheap and swap it for ${{whole}}; if it rises above by more than the cost, a trader can get one for ${{whole}} and sell it dear. Each trade pushes the price back.',
        { box: 'example', tag: 'Worked example: the band', body: [
          { mb: [
            'Bottom: ${{whole}} − {{cost|pct1}} = ${{low}}',
            'Top: ${{whole}} + {{cost|pct1}} = ${{high}}'
          ] },
          { pln: 'Between ${{low}} and ${{high}}, a swap gains less than it costs, so nobody gains by trading the price back. Outside that band, they do.' }
        ] },
        { wonder: {
          title: 'Can a stablecoin\'s price leave the band?',
          body: [
            'Yes. The band rests on being able to swap the coin for a dollar. If traders doubt the issuer can pay, or swapping is paused or limited to some customers, the arbitrage stops working and nothing holds the price. A stablecoin is only as stable as the promise to swap it.'
          ]
        } },
        { recap: [
          'Band = $1 ± the cost of the round trip.',
          'It holds only while the coin can be swapped for a dollar.'
        ] }
      ]
    },
    {
      title: 'Loans against crypto',
      body: [
        { term: '<dfn>Collateral</dfn>: what a borrower puts up to secure a loan. <dfn>Collateral ratio</dfn>: the collateral\'s value divided by the loan. <dfn>Liquidation</dfn>: the lender selling the collateral to repay the loan, when the ratio falls below a set threshold.' },
        'Some lenders, including programs that run on a blockchain, lend against crypto only if the collateral is worth more than the loan, and liquidate it when the ratio falls to a threshold. Suppose {{units}} coin worth ${{price|count}}, a loan of ${{debt|count}}, and a threshold of {{thresh|pct0}}, leaving aside interest and fees.',
        { box: 'example', tag: 'Worked example: when the loan is liquidated', body: [
          { mb: [
            'Collateral: {{units}} × ${{price|count}} = ${{worth}}',
            'Ratio: ${{worth}} ÷ ${{debt|count}} = {{ratio}}',
            'Liquidated at:',
            '  ${{debt|count}} × {{thresh|pct0}} ÷ {{units}} = ${{liq}}',
            'Fall to there:',
            '  {{whole}} − ${{liq}} ÷ ${{price|count}}',
            '= <span class="hl">{{fall}}</span>'
          ] },
          { pln: 'The coin is worth {{ratio}} of the loan. The lender sells it if the coin falls to ${{liq}}, a fall of {{fall}}, so the borrower loses the coin on a fall of that size even if the price comes back the next day.' }
        ] },
        { box: 'think', body: [
          '"The liquidation price is fixed the moment I borrow: loan times threshold, divided by the coins. Everything after is how likely the price is to get there."'
        ] },
        { recap: [
          'Collateral ratio = collateral ÷ loan.',
          'Liquidation price = loan × threshold ÷ coins.',
          'Fall to it = 1 − liquidation price ÷ price now.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Fees, both ways: {{feeBoth}}',
            'Rise to break even: {{rise}}',
            'Liquidated at: ${{liq}}',
            'A fall of: {{fall}}'
          ] },
          { pln: 'The fees take {{feeBoth}} of the ${{size}} trade, and the coin must rise {{rise}} just to get the ${{size}} back. The loan is liquidated if the coin falls to ${{liq}}, a fall of {{fall}}.' }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'On a ${{size}} trade, what share do two fees of ${{fee}} take?',
              verdict: '{{feeBoth}}.',
              a: '{{two}} × ${{fee}} ÷ ${{size}} = {{feeBoth}}.',
              think: '"Ten dollars out of two hundred."'
            },
            {
              q: 'If swapping a stablecoin for a dollar costs {{cost|pct1}} in all, where is the top of the band?',
              verdict: '${{high}}.',
              a: '${{whole}} + {{cost|pct1}} = ${{high}}.',
              think: '"A dollar plus the cost of the round trip."'
            },
            {
              q: 'At what price is the ${{debt|count}} loan liquidated?',
              verdict: '${{liq}}.',
              a: '${{debt|count}} × {{thresh|pct0}} ÷ {{units}} = ${{liq}}.',
              think: '"The loan times the threshold."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'treating a fixed fee as small because the sum is small.', right: 'divide it by the trade: {{feeBoth}} of ${{size}} both ways.' },
            { wrong: 'thinking the price need only rise by the fees to break even.', right: 'it must rise {{rise}}, because only ${{bought}} of coins were bought.' },
            { wrong: 'thinking a stablecoin is always worth a dollar.', right: 'it stays near one only while it can be swapped for one.' },
            { wrong: 'thinking a loan is safe until the coin is worth less than the loan.', right: 'it is liquidated at the threshold: after a fall of {{fall}} here.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Fee share = fee ÷ trade',
            'Break even = (trade + fee) ÷',
            '  (trade − fee) − {{whole}}',
            'Peg band = ${{whole}} ± round-trip cost',
            'Liquidation = loan × threshold ÷ coins'
          ] }
        ] },
        { recap: [
          'Fixed fees weigh most on small trades.',
          'A stablecoin\'s band rests on swapping it for a dollar.',
          'A loan\'s liquidation price is known the moment it is taken.'
        ] }
      ]
    }
  ],

  tool: { name: 'chaincost', intro: 'Type a trade and its fixed fee, then a loan against coins and its liquidation threshold. It works out the fees\' share, the rise to break even, and the price at which the loan is liquidated.' },

  practice: [
    { q: 'What share of a ${{size}} trade is one ${{fee}} fee?', answer: 'feeEach', explain: '${{fee}} ÷ ${{size}} = {{feeEach}}.' },
    { q: 'How far must the price rise for a ${{size}} trade, with ${{fee}} to buy and ${{fee}} to sell, to get the ${{size}} back?', answer: 'rise', explain: '(${{size}} + ${{fee}}) ÷ (${{size}} − ${{fee}}) − {{whole}} = {{rise}}.' },
    { q: 'If swapping a stablecoin for a dollar costs {{cost|pct1}} in all, where is the bottom of its band, in dollars?', answer: 'low', explain: '${{whole}} − {{cost|pct1}} = ${{low}}.' },
    { q: 'What is the collateral ratio of a ${{debt|count}} loan against {{units}} coin worth ${{price|count}}?', answer: 'ratio', explain: '${{worth}} ÷ ${{debt|count}} = {{ratio}}.' },
    { q: 'How far must the coin fall for the loan to be liquidated at a threshold of {{thresh|pct0}}?', answer: 'fall', explain: '{{whole}} − ${{liq}} ÷ ${{price|count}} = {{fall}}.' },
    { q: 'What holds a stablecoin\'s price near a dollar?', options: ['A law that fixes its price', 'Traders who can swap it with the issuer for a dollar', 'The blockchain it runs on'], answer: 'Traders who can swap it with the issuer for a dollar', explain: 'Arbitrage against the swap keeps it within the cost of the round trip: ${{low}} to ${{high}} here.' }
  ]
};
