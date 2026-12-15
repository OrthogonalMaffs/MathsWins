/* Article: how bookmaker odds work, and the overround.
 *
 * Content only. scripts/build-articles.js turns this into
 * learn/overround-explained/index.html; the standard is
 * .claude/rules/article-standard.md.
 *
 * The page this replaces called a 10-leg accumulator's book (1.05 to the
 * tenth, 162.9%) a "62.9% edge" and said the bettor loses 63p in every £1; the
 * return is 1 ÷ 1.05^10 = 61.4p, a loss of 38.6p. Here every accumulator figure
 * is the return per £1, worked from the book of one leg as a power, so the
 * working is exact. The prices are examples; no real fixture or bookmaker is
 * named.
 */
'use strict';

module.exports = {
  slug: 'overround-explained',
  title: 'Overround explained: what it means in betting',
  description: 'What a bookmaker\'s prices add up to, what that margin costs per pound staked, and how it multiplies through an accumulator, worked through.',
  checked: '14 December 2026',
  // The Learn index: which group the card sits in, its label, and its place in the group.
  hub: { topic: 'betting', eyebrow: 'Sports betting', order: 2 },
  sub: 'Turning prices into chances, adding them up, and what the excess over a whole costs: on a single bet, a match, a race and an accumulator.',
  one: 'A bookmaker\'s prices, turned into chances, add up to more than a whole; the excess is the margin, and on an accumulator it is taken again on every leg.',

  inputs: {
    whole: 1, coin: 2, two: 1.91,
    home: 1.95, draw: 3.6, away: 4,
    h1: 3.5, h2: 5, h3: 6, h4: 7, h5: 9, h6: 11, h7: 13, h8: 17, h9: 21, h10: 34,
    legBook: 1.05, wheel: 37
  },
  results: {
    coinChance: { is: 'whole / coin', as: 'pct0' },
    twoChance: { is: 'whole / two', as: 'pct2' },
    twoBook: { is: 'twoChance + twoChance', as: 'pct2' },
    twoOver: { is: 'twoBook - whole', as: 'pct2', sign: 'positive' },
    twoBack: { is: 'whole / twoBook', as: 'pct2' },
    twoMargin: { is: 'whole - twoBack', as: 'pct2', sign: 'positive' },
    pHome: { is: 'whole / home', as: 'pct2' },
    pDraw: { is: 'whole / draw', as: 'pct2' },
    pAway: { is: 'whole / away', as: 'pct2' },
    matchBook: { is: 'pHome + pDraw + pAway', as: 'pct2' },
    matchBack: { is: 'whole / matchBook', as: 'pct2' },
    q1: { is: 'whole / h1', as: 'pct2' }, q2: { is: 'whole / h2', as: 'pct2' }, q3: { is: 'whole / h3', as: 'pct2' },
    q4: { is: 'whole / h4', as: 'pct2' }, q5: { is: 'whole / h5', as: 'pct2' }, q6: { is: 'whole / h6', as: 'pct2' },
    q7: { is: 'whole / h7', as: 'pct2' }, q8: { is: 'whole / h8', as: 'pct2' }, q9: { is: 'whole / h9', as: 'pct2' },
    q10: { is: 'whole / h10', as: 'pct2' },
    raceBook: { is: 'q1 + q2 + q3 + q4 + q5 + q6 + q7 + q8 + q9 + q10', as: 'pct2' },
    raceBack: { is: 'whole / raceBook', as: 'pct2' },
    r1: { is: 'whole / legBook', as: 'pct2' },
    r2: { is: 'r1 * r1', as: 'pct2' },
    r3: { is: 'r2 * r1', as: 'pct2' },
    r4: { is: 'r2 * r2', as: 'pct2' },
    r5: { is: 'r4 * r1', as: 'pct2' },
    r10: { is: 'r5 * r5', as: 'pct2' },
    book10: { is: 'whole / r10', as: 'pct1' },
    excess10: { is: 'book10 - whole', as: 'pct1' },
    lose10: { is: 'whole - r10', as: 'pct2', sign: 'positive' },
    lose3: { is: 'whole - r3', as: 'pct2', sign: 'positive' },
    k1: { is: 'whole - r1', as: 'pct2' }, k2: { is: 'whole - r2', as: 'pct2' }, k4: { is: 'whole - r4', as: 'pct2' }, k5: { is: 'whole - r5', as: 'pct2' },
    edgeWheel: { is: 'whole / wheel', as: 'pct2' }
  },

  sections: [
    {
      title: 'From a price to a chance',
      body: [
        { term: 'A <dfn>decimal price</dfn> is what a winning bet of {{whole|int}} pound returns, the stake included. A price of {{coin|dec2}} returns two pounds for one.' },
        'A price says what chance the bet would need for it to break even on average: one divided by the price. This is its <dfn>implied probability</dfn>.',
        { box: 'example', tag: 'Worked example: a coin toss', body: [
          { mb: [ 'Implied by {{coin|dec2}}:', '  {{whole|int}} ÷ {{coin|dec2}} = {{coinChance}}' ] },
          { pln: 'A price of {{coin|dec2}} on each side of a fair coin implies {{coinChance}} each: the two add up to exactly a whole, and nobody has a margin.' }
        ] }
      ]
    },
    {
      title: 'The overround',
      body: [
        { term: 'The <dfn>book</dfn> is the implied probabilities of every outcome in a market added together. The <dfn>overround</dfn> is how far the book is above a whole.' },
        'Offer {{two|dec2}} on each side of the same coin instead.',
        { box: 'example', tag: 'Worked example: two sides at {{two|dec2}}', body: [
          { mb: [
            'Each side:',
            '  {{whole|int}} ÷ {{two|dec2}} = {{twoChance}}',
            'Book:',
            '  {{whole|int}} ÷ {{two|dec2}} + {{whole|int}} ÷ {{two|dec2}}',
            '  = {{twoBook}}',
            'Overround:',
            '  {{twoBook}} − {{whole|pct0}} = {{twoOver}}'
          ] },
          { pln: 'The two chances add up to {{twoBook}}, {{twoOver}} more than the whole a fair coin has.' }
        ] },
        'What that costs a bettor is a different figure. Staked across both sides in proportion to their chances, so that the same amount comes back whichever wins, every pound staked returns one divided by the book.',
        { box: 'example', tag: 'Worked example: what comes back', body: [
          { mb: [
            'Back per £{{whole|int}}:',
            '  {{whole|int}} ÷ {{twoBook}} = {{twoBack}}',
            'Kept:',
            '  {{whole|pct0}} − {{twoBack}} = {{twoMargin}}'
          ] },
          { pln: 'Of every pound staked across the market, {{twoBack}} comes back and {{twoMargin}} is kept: the bookmaker\'s <dfn>margin</dfn>. It is smaller than the overround of {{twoOver}}, because it is a share of the stakes, not of a whole.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'If the book is above a whole, is every price in it worse than the true chance of its outcome?',
          { details: { summary: 'Show the answer', body: [
            '<strong>Not necessarily.</strong> The margin is in the set of prices as a whole. A single price can still be longer than the true chance of its outcome deserves, if the bookmaker\'s view of that outcome is wrong. Whether it is depends on the true chance, which the prices themselves don\'t show.'
          ] } }
        ] }
      ]
    },
    {
      title: 'A match and a race',
      body: [
        'A football match result has three outcomes. Take prices of {{home|dec2}} for a home win, {{draw|dec2}} for a draw and {{away|dec2}} for an away win.',
        { box: 'example', tag: 'Worked example: home, draw, away', body: [
          { mb: [
            'Home:  {{whole|int}} ÷ {{home|dec2}} = {{pHome}}',
            'Draw:  {{whole|int}} ÷ {{draw|dec2}} = {{pDraw}}',
            'Away:  {{whole|int}} ÷ {{away|dec2}} = {{pAway}}',
            'Book: the three added',
            '  = {{matchBook}}'
          ] },
          { pln: 'These three prices add up to {{matchBook}}; staked across all three in proportion, {{matchBack}} of each pound comes back.' }
        ] },
        'Markets with more outcomes can carry more margin in total. In this ten-runner race, each price is turned into a chance the same way:',
        { table: {
          head: ['Runner', 'Price', 'Implied'],
          numeric: [1, 2],
          rows: [
            ['A', '{{h1|dec2}}', '{{q1}}'], ['B', '{{h2|dec2}}', '{{q2}}'], ['C', '{{h3|dec2}}', '{{q3}}'], ['D', '{{h4|dec2}}', '{{q4}}'], ['E', '{{h5|dec2}}', '{{q5}}'],
            ['F', '{{h6|dec2}}', '{{q6}}'], ['G', '{{h7|dec2}}', '{{q7}}'], ['H', '{{h8|dec2}}', '{{q8}}'], ['I', '{{h9|dec2}}', '{{q9}}'], ['J', '{{h10|dec2}}', '{{q10}}']
          ]
        } },
        { box: 'example', tag: 'Worked example: the race', body: [
          { mb: [ 'Book: the ten chances added', '  = {{raceBook}}' ] },
          { pln: 'The ten chances add up to {{raceBook}}; staked across the race in proportion, {{raceBack}} of each pound comes back.' }
        ] },
        'The book says how much margin a market carries in total, not which prices carry it. Taking the margin out of a set of prices to estimate fair chances is the subject of Sports Betting Maths Module 3.'
      ]
    },
    {
      title: 'Accumulators: the margin on every leg',
      body: [
        'An accumulator pays only if every leg wins, at the prices of the legs multiplied together. So what comes back per pound is multiplied too: each leg\'s share is taken from what the last leg left.',
        { box: 'example', tag: 'Worked example: legs each with a book of {{legBook|pct0}}', body: [
          { mb: [
            'One leg:',
            '  {{whole|int}} ÷ {{legBook|pct0}} = {{r1}}',
            'Three legs:',
            '  {{whole|int}} ÷ {{legBook|pct0}}³ = {{r3}}',
            'Ten legs:',
            '  {{whole|int}} ÷ {{legBook|pct0}}¹⁰ = {{r10}}',
            'Kept on ten:',
            '  {{whole|pct0}} − {{r10}} = {{lose10}}'
          ] },
          { pln: 'With every leg\'s book at {{legBook|pct0}}, a pound on a single gets {{r1}} back on average, a three-leg accumulator {{r3}}, and a ten-leg one {{r10}}: {{lose10}} of each pound staked is kept.' }
        ] },
        { table: {
          head: ['Legs', 'Back per pound', 'Kept per pound'],
          numeric: [1, 2],
          rows: [
            ['1', '{{r1}}', '{{k1}}'],
            ['2', '{{r2}}', '{{k2}}'],
            ['3', '{{r3}}', '{{lose3}}'],
            ['4', '{{r4}}', '{{k4}}'],
            ['5', '{{r5}}', '{{k5}}'],
            ['10', '{{r10}}', '{{lose10}}']
          ]
        } },
        { box: 'trap', tag: 'Trap question', body: [
          'Ten legs each with a book of {{legBook|pct0}} multiply to a book of {{book10}}. Does a bettor lose {{excess10}} of every pound?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> The book\'s excess over a whole is not the bettor\'s loss. What comes back is one divided by the book, {{r10}} of each pound, so {{lose10}} is kept. The page this article replaces made this mistake, and put the loss at nearly two thirds of each pound.'
          ] } }
        ] },
        'For scale: a single-zero roulette wheel keeps one pocket in {{wheel|int}} of every bet, {{edgeWheel}}.'
      ]
    }
  ],

  faq: [
    { q: 'What is overround in betting?', a: 'The amount by which a market\'s implied probabilities, one divided by each decimal price, add up to more than a whole. Two sides at {{two|dec2}} add up to {{twoBook}}: an overround of {{twoOver}}.' },
    { q: 'Is the overround what a bettor loses?', a: 'No. Staked across a market in proportion, a pound gets back one divided by the book. At a book of {{twoBook}} that is {{twoBack}}, so {{twoMargin}} is kept, slightly less than the overround.' },
    { q: 'How does the margin affect an accumulator?', a: 'It is taken on every leg, so what comes back multiplies. With every leg\'s book at {{legBook|pct0}}, a ten-leg accumulator returns {{r10}} of each pound on average.' }
  ],

  sources: {},
  related: { courses: ['sports-betting'], tools: ['overround', 'accumulator-calculator'], lessons: ['sports-betting/2', 'sports-betting/5'] },
  closing: 'This is a mathematical education article, not betting advice. Every price on this page is an example.'
};
