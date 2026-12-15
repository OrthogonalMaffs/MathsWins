/* Article: what is impermanent loss?
 *
 * Content only. scripts/build-articles.js turns this into
 * learn/what-is-impermanent-loss/index.html; the standard is
 * .claude/rules/article-standard.md.
 *
 * The pool is the constant-product pool of Crypto Trading Maths Module 4,
 * worked here from its formula. The page this replaces worked the loss from
 * rounded figures (£171.60); exactly it is £171.57. Dropped: the named
 * exchange and its fee tiers, the unsourced "rough framework" of which pairs'
 * fees cover the loss, "what most liquidity providers discover too late", and
 * "use it before every deposit".
 */
'use strict';

module.exports = {
  slug: 'what-is-impermanent-loss',
  title: 'What is impermanent loss? The maths of LP risk',
  description: 'How a constant-product pool rebalances as prices move, what that costs against simply holding the two tokens, and how the cost grows, worked through.',
  checked: '14 December 2026',
  // The Learn index: which group the card sits in, its label, and its place in the group.
  hub: { topic: 'crypto', eyebrow: 'Crypto', order: 1 },
  sub: 'How a pool that keeps x × y constant shifts your holdings as prices move, and what that costs against holding the same two tokens yourself.',
  one: 'A pool sells the token that rises and buys the one that falls, so whenever prices move apart it ends up worth less than holding the two tokens would have been.',

  inputs: {
    tokens: 1, price: 1000, newPrice: 2000, whole: 1, two: 2,
    r125: 1.25, r15: 1.5, r2: 2, r3: 3, r4: 4, r5: 5, r10: 10
  },
  results: {
    coins: { is: 'tokens * price', as: 'count' },
    deposit: { is: 'tokens * price + coins', as: 'gbp' },
    k: { is: 'tokens * coins', as: 'count' },
    coinsAfter: { is: 'sqrt(k * newPrice)', as: 'gbp4' },
    tokensAfter: { is: 'k / coinsAfter', as: 'dec4' },
    poolValue: { is: 'two * coinsAfter', as: 'gbpAbs', sign: 'positive' },
    holdValue: { is: 'tokens * newPrice + coins', as: 'gbpAbs', sign: 'positive' },
    loss: { is: 'holdValue - poolValue', as: 'gbpAbs', sign: 'positive' },
    lossShare: { is: 'loss / holdValue', as: 'pct2', sign: 'positive' },
    ratio: { is: 'newPrice / price', as: 'int' },
    rootRatio: { is: 'sqrt(ratio)', as: 'dec6' },
    il2: { is: 'two * rootRatio / (whole + ratio) - whole', as: 'pct2' },
    i125: { is: 'two * sqrt(r125) / (whole + r125) - whole', as: 'pct1' },
    i15: { is: 'two * sqrt(r15) / (whole + r15) - whole', as: 'pct1' },
    i2: { is: 'two * sqrt(r2) / (whole + r2) - whole', as: 'pct1' },
    i3: { is: 'two * sqrt(r3) / (whole + r3) - whole', as: 'pct1' },
    i4: { is: 'two * sqrt(r4) / (whole + r4) - whole', as: 'pct1' },
    i5: { is: 'two * sqrt(r5) / (whole + r5) - whole', as: 'pct1' },
    i10: { is: 'two * sqrt(r10) / (whole + r10) - whole', as: 'pct1' },
    half: { is: 'whole / two', as: 'dec1' },
    iHalf: { is: 'two * sqrt(half) / (whole + half) - whole', as: 'pct1' }
  },

  sections: [
    {
      title: 'How the pool prices',
      body: [
        { term: 'A <dfn>liquidity pool</dfn> holds two tokens and trades one for the other with anyone, at a price set by a formula instead of by buyers and sellers. A <dfn>constant-product</dfn> pool keeps the quantity of one token times the quantity of the other the same after every trade: x × y = k.' },
        'Its price is the ratio of the two quantities, so when a token gets dearer elsewhere, traders buy it from the pool until the pool\'s price matches: the pool ends up holding less of the token that rose and more of the other.',
        'Suppose a pool pairs a token with a stablecoin worth £{{whole|int}}, and you put in {{tokens|int}} token at {{price|gbp}} and {{coins}} stablecoins: {{deposit}} in all. (Real pools usually use dollar coins; the arithmetic is the same.)'
      ]
    },
    {
      title: 'When the price doubles',
      body: [
        'The token\'s price rises to {{newPrice|gbp}}. The pool keeps the product of its two quantities at {{k}}, and at its new price each side is worth the same.',
        { box: 'example', tag: 'Worked example: your share of the pool', body: [
          { mb: [
            'Stablecoins: √({{k}} × {{newPrice|count}})',
            '  = {{coinsAfter}}',
            'Tokens: {{k}} ÷ {{coinsAfter}}',
            '  = {{tokensAfter}}',
            'Worth in the pool:',
            '  {{two|int}} × {{coinsAfter}} = {{poolValue}}',
            'Worth if held:',
            '  {{tokens|int}} × {{newPrice|gbp}} + {{coins|gbp}} = {{holdValue}}',
            'Less than held:',
            '  {{holdValue}} − {{poolValue}} = <span class="hl">{{loss}}</span>'
          ] },
          { pln: 'After the rise you hold {{tokensAfter}} tokens and {{coinsAfter}} in stablecoins, worth {{poolValue}}. Had you just held what you put in, it would be worth {{holdValue}}: the pool is {{loss}} behind, {{lossShare}} of what holding would be worth.' }
        ] },
        { term: '<dfn>Impermanent loss</dfn>: how far a share of a pool is behind holding the same tokens, as a share of what holding would be worth.' }
      ]
    },
    {
      title: 'How the loss grows',
      body: [
        'For a constant-product pool split evenly in value, the loss depends only on how far the price has moved: if it ends up r times where it started, the loss is 2√r ÷ (1 + r) − 1.',
        { box: 'example', tag: 'Worked example: the formula at double', body: [
          { mb: [
            'r: {{newPrice|gbp}} ÷ {{price|gbp}} = {{ratio}}',
            '√r = {{rootRatio}}',
            'Loss:',
            '  {{two|int}} × {{rootRatio}} ÷ ({{whole|int}} + {{ratio}}) − {{whole|int}}',
            '  = {{il2}}'
          ] },
          { pln: 'At double the starting price the formula gives {{il2}}, the same share as the pounds above.' }
        ] },
        { table: {
          head: ['Price ends at', 'Against holding'],
          numeric: [0, 1],
          rows: [
            ['{{r125|dec2}} ×', '{{i125}}'], ['{{r15|dec2}} ×', '{{i15}}'], ['{{r2|dec2}} ×', '{{i2}}'], ['{{r3|dec2}} ×', '{{i3}}'],
            ['{{r4|dec2}} ×', '{{i4}}'], ['{{r5|dec2}} ×', '{{i5}}'], ['{{r10|dec2}} ×', '{{i10}}']
          ]
        } },
        { box: 'trap', tag: 'Trap question', body: [
          'If the price halves instead of doubling, is the loss smaller, because the token you hold less of is the one that fell?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: it is the same.</strong> At {{half}} times the starting price the formula gives {{iHalf}}, as at double: the loss depends on how far the price moves apart, not which way.'
          ] } }
        ] }
      ]
    },
    {
      title: 'Why "impermanent", and what fees do',
      body: [
        'If the price comes back to where it started, the pool\'s holdings come back too, and the loss goes to nothing: hence "impermanent". If you take your share out while the price is elsewhere, the loss is fixed at whatever it is then.',
        'Pools charge a fee on each trade and pay it to the people whose tokens are in the pool. Whether a share of a pool ends up ahead of holding depends on whether those fees add up to more than the loss: at double the price, more than {{lossShare}} of the value. Crypto Trading Maths Module 4 works out how many days of fees that takes at a given volume.'
      ]
    }
  ],

  faq: [
    { q: 'What is impermanent loss?', a: 'How far a share of a liquidity pool is behind simply holding the same two tokens, after their prices move apart. In a constant-product pool, at double the starting price it is {{il2}}.' },
    { q: 'Is impermanent loss the same whichever way the price moves?', a: 'Yes, in a constant-product pool: at half the starting price the loss is {{iHalf}}, as at double.' },
    { q: 'Do fees make up for it?', a: 'Only if they add up to more than the loss: at double the price, more than {{lossShare}} of the value. That depends on the pool\'s fee and how much is traded through it.' }
  ],

  sources: {},
  related: { courses: ['crypto-trading'], tools: ['impermanent-loss'], lessons: ['crypto-trading/4'] },
  closing: 'This is a mathematical education article, not financial advice. Every price on this page is an example.'
};
