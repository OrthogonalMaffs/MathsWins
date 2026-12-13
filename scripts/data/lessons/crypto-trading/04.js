/* Crypto Trading, Module 4: liquidity pools and impermanent loss.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/crypto-trading/module-4/index.html; the format and the teaching
 * standard are in .claude/rules/lesson-standard.md.
 *
 * Rebuilt from the old in-page Module 4 ("AMM & impermanent loss"). Kept: the
 * constant-product rule, the derivation of impermanent loss, 2√r ÷ (1 + r) − 1,
 * and its table. Corrected: the old table gave −42.54% at ten times the
 * price; it is −42.50%. Dropped: "Memorise it", the claim that stable pairs
 * are "the safest LP strategies", the "typical amplification: 5-50×" for
 * concentrated liquidity (no source), and named protocols. The pool's size,
 * its fee, its daily volume and the depositor's share are suppositions,
 * stated as such. Every figure is in pounds, with the pool's stablecoin
 * supposed to be worth £1. The crypto engine (/assets/crypto-engine.js) does
 * the same sums for the tool, and scripts/test-crypto-engine.js checks the
 * lesson's figures against it and against a pool traded swap by swap.
 */
'use strict';

var inputs = {
  coins: 10, p0: 2000, buy: 1,
  deposit: 10000, rUp: 2, rDown: 0.5, r15: 1.5, r3: 3, r5: 5, r10: 10,
  fee: 0.003, volume: 2000000, share: 0.01, month: 30,
  whole: 1, two: 2
};

function lossAt(r) { return 'whole - two * sqrt(' + r + ') / (whole + ' + r + ')'; }

var results = {
  stable: { is: 'coins * p0', as: 'gbp' },
  kk: { is: 'coins * coins * p0', as: 'count' },
  left: { is: 'coins - buy', as: 'int' },
  after: { is: 'coins * coins * p0 / (coins - buy)', as: 'gbpAbs', sign: 'positive' },
  pay: { is: 'coins * coins * p0 / (coins - buy) - coins * p0', as: 'gbpAbs', sign: 'positive' },
  over: { is: '(coins * coins * p0 / (coins - buy) - coins * p0) / (buy * p0) - whole', as: 'pct1', sign: 'positive' },
  halfDep: { is: 'deposit / two', as: 'gbp' },
  hold2: { is: 'deposit / two * (whole + rUp)', as: 'gbpAbs', sign: 'positive' },
  pool2: { is: 'deposit * sqrt(rUp)', as: 'gbpAbs', sign: 'positive' },
  lossGbp: { is: 'deposit / two * (whole + rUp) - deposit * sqrt(rUp)', as: 'gbpAbs', sign: 'positive' },
  loss2: { is: lossAt('rUp'), as: 'pct2', sign: 'positive' },
  holdHalf: { is: 'deposit / two * (whole + rDown)', as: 'gbpAbs', sign: 'positive' },
  poolHalf: { is: 'deposit * sqrt(rDown)', as: 'gbpAbs', sign: 'positive' },
  lossHalf: { is: lossAt('rDown'), as: 'pct2', sign: 'positive' },
  loss15: { is: lossAt('r15'), as: 'pct2', sign: 'positive' },
  loss3: { is: lossAt('r3'), as: 'pct2', sign: 'positive' },
  loss5: { is: lossAt('r5'), as: 'pct2', sign: 'positive' },
  loss10: { is: lossAt('r10'), as: 'pct2', sign: 'positive' },
  daily: { is: 'volume * fee * share', as: 'gbpAbs', sign: 'positive' },
  monthFees: { is: 'volume * fee * share * month', as: 'gbpAbs', sign: 'positive' },
  daysCover: { is: '(deposit / two * (whole + rUp) - deposit * sqrt(rUp)) / (volume * fee * share)', as: 'dec1' },
  ahead: { is: 'volume * fee * share * month - (deposit / two * (whole + rUp) - deposit * sqrt(rUp))', as: 'gbpAbs', sign: 'positive' }
};

module.exports = {
  course: 'crypto-trading',
  module: 4,
  title: 'Liquidity pools',
  sub: 'How an automated market maker sets its price, what a trade costs in a pool, impermanent loss worked from first principles, and how many days of fees make up for it.',
  description: 'How a constant-product pool sets prices, the cost of a trade in it, impermanent loss from first principles, and the days of fees needed to cover it.',
  next: 'Module 5 turns to perpetual futures: funding over weeks and a year, what it does to a margin, and the cash-and-carry.',

  inputs: inputs,
  results: results,

  problem: [
    'Someone deposits {{deposit|gbp}} in a pool, half in a coin and half in a stablecoin worth £1. The coin\'s price then doubles. The pool charges {{fee|pct1}} on each trade, {{volume|gbp}} a day trades through it, and the deposit is {{share|pct0}} of the pool.',
    'How much less is the deposit worth than if it had been held? How many days of fees make up the difference?',
    'By the end of this module you\'ll be able to work it out. (The answers are in section 4.)'
  ],
  one: 'A constant-product pool sells the coin as it rises and buys it as it falls, so a deposit in it ends worth less than the same coins held, by an amount that depends only on how far the price has moved.',
  outcomes: [
    'Work out what a trade costs in a constant-product pool.',
    'Work out the value of a deposit in a pool and held, after a price move.',
    'Work out impermanent loss for any price ratio, and see why a rise and a fall by the same ratio lose the same.',
    'Work out the days of fees that make up for it, under stated suppositions.'
  ],
  why: 'A pool\'s fee income is easy to see and its loss against holding is not. Working out both is the only way to compare them.',

  sections: [
    {
      title: 'The constant product',
      body: [
        { term: '<dfn>Liquidity pool</dfn>: a stock of two tokens held by a program on a blockchain, which anyone can trade against. <dfn>Automated market maker</dfn>: the rule that sets the pool\'s price. <dfn>Constant product</dfn>: the commonest rule: the pool keeps the number of one token times the number of the other the same through every trade, fees aside.' },
        'Suppose a pool holds {{coins}} coins and {{stable|gbp}} in a stablecoin worth £1, so its price is {{p0|gbp}} a coin. The product of the two is {{kk}}, and every trade must keep it.',
        { box: 'example', tag: 'Worked example: buying {{buy}} coin', body: [
          { mb: [
            'Coins left: {{coins}} − {{buy}} = {{left}}',
            'Stablecoin needed:',
            '  {{kk}} ÷ {{left}} = {{after}}',
            'Paid: {{after}} − {{stable}} = {{pay}}',
            'Above the price:',
            '  {{pay}} ÷ ({{buy}} × {{p0|gbp}}) − {{whole}}',
            '= <span class="hl">{{over}}</span>'
          ] },
          { pln: 'Taking {{buy}} of the {{coins}} coins leaves {{left}}, so the pool must hold {{after}} of stablecoin to keep the product at {{kk}}. The buyer pays {{pay}}, {{over}} above the price before the trade.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'Does the buyer pay {{p0|gbp}} for the coin, the pool\'s price before the trade?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> Each part of the trade moves the price, so the buyer pays {{pay}}, {{over}} more. The bigger the trade against the pool, the bigger the gap.'
          ] } }
        ] },
        { recap: [
          'A constant-product pool keeps one token × the other the same.',
          'A trade moves the price as it goes, so a large one pays more than the starting price.'
        ] }
      ]
    },
    {
      title: 'Impermanent loss',
      body: [
        { term: '<dfn>Liquidity provider</dfn>: someone who deposits both tokens in a pool, for a share of its fees. <dfn>Arbitrage</dfn>: buying where a price is low and selling where it is high; traders do it until the pool\'s price matches the market\'s. <dfn>Impermanent loss</dfn>: how much less a deposit in a pool is worth than the same tokens held, after a price move.' },
        'Deposit {{deposit|gbp}}, {{halfDep}} in each token, and let the coin\'s price change by a ratio r: r = {{rUp}} means it doubles. Held, the coins are worth r times as much and the stablecoin the same. In the pool, arbitrage keeps the product fixed while the price moves, which works out to the deposit times the square root of r.',
        { box: 'example', tag: 'Worked example: the price doubles', body: [
          { mb: [
            'Held:',
            '  {{halfDep}} × ({{whole}} + {{rUp}}) = {{hold2}}',
            'In the pool:',
            '  {{deposit|gbp}} × √{{rUp}} = {{pool2}}',
            'Less than held:',
            '  {{hold2}} − {{pool2}} = {{lossGbp}}',
            'Loss: {{lossGbp}} ÷ {{hold2}} = <span class="hl">{{loss2}}</span>'
          ] },
          { pln: 'Held, the deposit would be worth {{hold2}}; in the pool it is worth {{pool2}}. The pool has sold coins as they rose, so it ends {{lossGbp}}, or {{loss2}}, behind holding.' }
        ] },
        { box: 'example', tag: 'Worked example: the price halves', body: [
          { mb: [
            'Held:',
            '  {{halfDep}} × ({{whole}} + {{rDown|dec1}}) = {{holdHalf}}',
            'In the pool:',
            '  {{deposit|gbp}} × √{{rDown|dec1}} = {{poolHalf}}',
            'Loss: {{whole}} − {{poolHalf}} ÷ {{holdHalf}}',
            '= {{lossHalf}}'
          ] },
          { pln: 'When the price halves the pool has bought coins as they fell, and it ends {{lossHalf}} behind holding: the same loss as a doubling.' }
        ] },
        { box: 'think', body: [
          '"Pool against held is 2√r ÷ (1 + r). Put 1 ÷ r in place of r and it comes to the same, so halving loses what doubling loses."'
        ] },
        { table: {
          head: ['Price ratio', 'Loss against holding'],
          numeric: [0, 1],
          rows: [
            ['{{rDown|dec1}}', '{{lossHalf}}'],
            ['{{r15|dec1}}', '{{loss15}}'],
            ['{{rUp|dec1}}', '{{loss2}}'],
            ['{{r3|dec1}}', '{{loss3}}'],
            ['{{r5|dec1}}', '{{loss5}}'],
            ['{{r10|dec1}}', '{{loss10}}']
          ]
        } },
        { pln: 'The loss grows with the size of the move: {{loss15}} at half as much again, {{loss3}} at three times, {{loss10}} at ten times. It is called impermanent because it vanishes if the price returns to where it was; if the deposit is taken out first, it is a loss.' },
        { recap: [
          'Impermanent loss = 1 − 2√r ÷ (1 + r), at a price ratio r.',
          'It depends only on the ratio, and r and 1 ÷ r give the same loss.'
        ] }
      ]
    },
    {
      title: 'Fees against the loss',
      body: [
        { term: '<dfn>Pool fee</dfn>: a share of each trade the pool keeps for its liquidity providers, split by their shares of the pool.' },
        'Suppose a pool fee of {{fee|pct1}}, {{volume|gbp}} of trades a day, and a deposit that is {{share|pct0}} of the pool, with all three staying the same. Real volume and shares change from day to day.',
        { box: 'example', tag: 'Worked example: days to cover the loss', body: [
          { mb: [
            'Fees a day:',
            '  {{volume|gbp}} × {{fee|pct1}} × {{share|pct0}}',
            '= {{daily}}',
            'Days: {{lossGbp}} ÷ {{daily}} = <span class="hl">{{daysCover}}</span>',
            'In {{month}} days: {{daily}} × {{month}}',
            '= {{monthFees}}'
          ] },
          { pln: 'The deposit earns {{daily}} a day, so {{daysCover}} days of fees cover the {{lossGbp}} lost to a doubling. Over {{month}} days, at these suppositions, the fees come to {{monthFees}}, and the deposit ends {{ahead}} ahead of holding.' }
        ] },
        { wonder: {
          title: 'Then is a pool better than holding?',
          body: [
            'It depends on how far the price moves against how much trading comes through, and neither is known in advance. A bigger move needs more fees: at ten times the price, the loss is {{loss10}} of what holding would be worth. And fees don\'t cover what the coin itself does: if its price falls, both holding and the pool lose.'
          ]
        } },
        { recap: [
          'Fees = volume × fee × share × days.',
          'They make up the loss only if enough trading comes through before the price moves far.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Held: {{hold2}}',
            'In the pool: {{pool2}}',
            'Less: {{lossGbp}}, or {{loss2}}',
            'Days of fees: {{daysCover}}'
          ] },
          { pln: 'After a doubling, the deposit is worth {{pool2}} in the pool against {{hold2}} held: {{lossGbp}} less. At the supposed fee, volume and share, {{daysCover}} days of fees make that up.' }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What is the loss against holding if the price triples?',
              verdict: '{{loss3}}.',
              a: '{{whole}} − {{two}} × √{{r3}} ÷ ({{whole}} + {{r3}}) = {{loss3}}.',
              think: '"Only the ratio matters."'
            },
            {
              q: 'The price halves. Is the loss bigger or smaller than for a doubling?',
              verdict: 'The same: {{lossHalf}}.',
              a: 'A ratio and its reciprocal give the same loss.',
              think: '"One half is one over two."'
            },
            {
              q: 'In the pool of {{coins}} coins at {{p0|gbp}}, what does buying {{buy}} coin cost?',
              verdict: '{{pay}}.',
              a: '{{kk}} ÷ {{left}} − {{stable}} = {{pay}}, {{over}} above the price.',
              think: '"Keep the product, find the new stock."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'thinking a trade in a pool fills at the starting price.', right: 'it moves the price as it goes: {{over}} more here.' },
            { wrong: 'thinking a fall in price causes no impermanent loss.', right: 'a halving loses {{lossHalf}}, as a doubling does.' },
            { wrong: 'counting fees without the loss.', right: 'set them against it: {{daysCover}} days of fees for a doubling here.' },
            { wrong: 'thinking the loss is never real.', right: 'it is real unless the price returns before the deposit comes out.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Pool: x × y kept the same',
            'Held: half × ({{whole}} + r)',
            'Pool: deposit × √r',
            'Loss: {{whole}} − {{two}}√r ÷ ({{whole}} + r)',
            'Fees: volume × fee × share × days'
          ] }
        ] },
        { recap: [
          'A pool sells as the price rises and buys as it falls.',
          'The loss depends only on the price ratio; fees must make it up.'
        ] }
      ]
    }
  ],

  tool: { name: 'poolloss', intro: 'Type a deposit, the price ratio, and the pool\'s fee, daily volume, your share and the days. It works out the deposit held and in the pool, the loss, and the fees against it.' },

  practice: [
    { q: 'In the pool of {{coins}} coins and {{stable|gbp}}, what does buying {{buy}} coin cost?', answer: 'pay', explain: '{{kk}} ÷ {{left}} − {{stable}} = {{pay}}.' },
    { q: 'After a doubling, what is a {{deposit|gbp}} deposit worth in the pool?', answer: 'pool2', explain: '{{deposit|gbp}} × √{{rUp}} = {{pool2}}.' },
    { q: 'What is the loss against holding at five times the price?', answer: 'loss5', explain: '{{whole}} − {{two}} × √{{r5}} ÷ ({{whole}} + {{r5}}) = {{loss5}}.' },
    { q: 'What is the loss against holding at ten times the price?', answer: 'loss10', explain: '{{whole}} − {{two}} × √{{r10}} ÷ ({{whole}} + {{r10}}) = {{loss10}}.' },
    { q: 'At {{fee|pct1}}, {{volume|gbp}} a day and a {{share|pct0}} share, what are the fees a day?', answer: 'daily', explain: '{{volume|gbp}} × {{fee|pct1}} × {{share|pct0}} = {{daily}}.' },
    { q: 'The price falls to half. Compared with a doubling, the loss against holding is:', options: ['smaller', 'the same', 'bigger'], answer: 'the same', explain: 'A ratio and its reciprocal give the same loss: {{lossHalf}}.' }
  ]
};
