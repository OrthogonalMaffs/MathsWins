/* Inflation & real returns, Module 3: unit prices.
 *
 * Content only. scripts/build-lessons.js turns this into
 * everyday/inflation/module-3/index.html (a free series). The packs and prices
 * are the examples' own, stated as such; no real product is named.
 *
 * Rebuilt 15 Dec 2026 from the hand-written page. Its crisps (150g to 130g at
 * £1.50: 15.4%) and chocolate (200g to 180g at £2.00: 11.1%) examples reproduce
 * and are kept. Dropped: "the psychological trick… the manufacturer knows you
 * won't process a quantity change" (a claim about intent, unsourced) and "so
 * most people don't notice". Kept as fact: shops must generally show unit
 * prices (The Price Marking Order 2004; small shops are exempt).
 */
'use strict';

var inputs = {
  price: 1.5, before: 150, after: 130, choc: 2, cBefore: 200, cAfter: 180, kilo: 1000, whole: 1
};

var results = {
  perKgBefore: { is: 'price / before * kilo', as: 'gbpAbs', sign: 'positive' },
  perKgAfter: { is: 'price / after * kilo', as: 'gbpAbs', sign: 'positive' },
  rise: { is: 'before / after - whole', as: 'pct1' },
  cut: { is: 'whole - after / before', as: 'pct1' },
  cRise: { is: 'cBefore / cAfter - whole', as: 'pct1', sign: 'positive' },
  cCut: { is: 'whole - cAfter / cBefore', as: 'pct1' },
  cSamePrice: { is: 'choc * cBefore / cAfter', as: 'gbpAbs', sign: 'positive' },
  cOldPrice: { is: 'choc * cAfter / cBefore', as: 'gbpAbs', sign: 'positive' }
};

module.exports = {
  course: 'inflation',
  module: 3,
  title: 'Unit prices',
  sub: 'How a smaller pack at the same price is a price rise, how big a rise it is, and why it is bigger than the share the pack shrank by.',
  description: 'Shrinkflation worked: a 150g pack cut to 130g at the same £1.50, and 200g to 180g at £2.00, as price rises per kilogram.',
  next: 'That is the end of Inflation and real returns. Compound interest and debt works through how interest compounds on borrowing.',

  inputs: inputs,
  results: results,

  problem: [
    'A {{before}}g pack costs {{price|gbpAbs}}. Next month the pack is {{after}}g, still at {{price|gbpAbs}}.',
    'By what share has the price gone up?',
    'By the end of this module you\'ll be able to work it out. (The answer is in section 1.)'
  ],
  one: 'A smaller pack at the same price is a rise in the price per gram of old size ÷ new size, less one, which is more than the share the pack shrank by.',
  outcomes: [
    'Work out a unit price.',
    'Work out the price rise when a pack shrinks at the same price.',
    'Explain why the rise is bigger than the shrink.'
  ],
  why: 'Price indices count smaller packs as price rises, and so should a shopper comparing this month\'s bill with last month\'s; the unit price is how.',

  sections: [
    {
      title: 'Price per kilogram',
      body: [
        'In this module the packs and prices are examples, not real products.',
        { term: 'A <dfn>unit price</dfn> is the price for a fixed amount, such as per kilogram or per litre. Shops must generally show it next to the selling price (The Price Marking Order 2004; small shops are exempt).' },
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Before: {{price|gbpAbs}} ÷ {{before}} × {{kilo}}',
            '  = {{perKgBefore}} a kg',
            'After: {{price|gbpAbs}} ÷ {{after}} × {{kilo}}',
            '  = {{perKgAfter}} a kg',
            'Rise: {{before}} ÷ {{after}} − {{whole}}',
            '  = <span class="hl">{{rise}}</span>'
          ] },
          { pln: 'The price per kilogram goes from {{perKgBefore}} to {{perKgAfter}}: a rise of {{rise}}, with the shelf price unchanged.' }
        ] },
        { recap: [
          'Unit price = price ÷ amount.',
          'Same price, smaller pack: the rise is old size ÷ new size − one.'
        ] }
      ]
    },
    {
      title: 'Why the rise beats the shrink',
      body: [
        { box: 'example', tag: 'Worked example: 200g to 180g', body: [
          { mb: [
            'Shrink: {{whole}} − {{cAfter}} ÷ {{cBefore}} = {{cCut}}',
            'Rise: {{cBefore}} ÷ {{cAfter}} − {{whole}} = {{cRise}}',
            'Same deal at {{cBefore}}g:',
            '  {{choc|gbpAbs}} × {{cBefore}} ÷ {{cAfter}} = {{cSamePrice}}'
          ] },
          { pln: 'The pack is {{cCut}} smaller, but the price per gram is {{cRise}} higher: buying {{cBefore}}g at the new unit price would cost {{cSamePrice}}.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'A pack shrinks by {{cCut}} at the same price. Is that a {{cCut}} price rise?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: {{cRise}}.</strong> The shrink is measured against the old size, the rise against the new, smaller one.'
          ] } }
        ] },
        { box: 'think', body: [
          '"Same money, less stuff. Per gram I\'m paying old over new times as much."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What is the unit price of {{after}}g at {{price|gbpAbs}}, per kilogram?',
              verdict: '{{perKgAfter}}.',
              a: '{{price|gbpAbs}} ÷ {{after}} × {{kilo}} = {{perKgAfter}}.',
              think: '"Price over grams, times a thousand."'
            },
            {
              q: 'By what share does the price rise when {{cBefore}}g becomes {{cAfter}}g at {{choc|gbpAbs}}?',
              verdict: '{{cRise}}.',
              a: '{{cBefore}} ÷ {{cAfter}} − {{whole}} = {{cRise}}.',
              think: '"Old over new, less one."'
            },
            {
              q: 'What would {{cAfter}}g have cost at the old unit price?',
              verdict: '{{cOldPrice}}.',
              a: '{{choc|gbpAbs}} × {{cAfter}} ÷ {{cBefore}} = {{cOldPrice}}.',
              think: '"Fewer grams at the old price per gram."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'comparing shelf prices only.', right: 'compare unit prices: {{perKgBefore}} against {{perKgAfter}} a kg.' },
            { wrong: 'taking the shrink as the price rise.', right: '{{cCut}} smaller is {{cRise}} dearer.' },
            { wrong: 'working the rise as new ÷ old.', right: 'it is old ÷ new − one.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Unit price = price ÷ amount',
            'Rise = old size ÷ new size − one',
            'Shrink = one − new size ÷ old size'
          ] }
        ] },
        { recap: [
          'A smaller pack at the same price is a price rise.',
          'The rise is always bigger than the shrink.'
        ] }
      ]
    }
  ],

  practice: [
    { q: 'What is {{price|gbpAbs}} for {{before}}g per kilogram?', answer: 'perKgBefore', explain: '{{price|gbpAbs}} ÷ {{before}} × {{kilo}} = {{perKgBefore}}.' },
    { q: 'By what share does the price rise when {{before}}g becomes {{after}}g at the same price?', answer: 'rise', explain: '{{before}} ÷ {{after}} − {{whole}} = {{rise}}.' },
    { q: 'By what share did the {{cBefore}}g pack shrink?', answer: 'cCut', explain: '{{whole}} − {{cAfter}} ÷ {{cBefore}} = {{cCut}}.' },
    { q: 'A pack shrinks by a tenth at the same price. The price rise is…', options: ['More than a tenth', 'Exactly a tenth', 'Less than a tenth'], answer: 'More than a tenth', explain: 'The rise is old ÷ new − one, measured against the smaller new size, so it is always more than the shrink.' }
  ]
};
