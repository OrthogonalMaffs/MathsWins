/* Premium Bonds maths, Module 2: chances of a prize.
 *
 * Content only. scripts/build-lessons.js turns this into
 * everyday/premium-bonds/module-2/index.html (a free series). Every NS&I
 * figure is named by path into /assets/tax-rates.js (premiumBonds), and its
 * draw is the table's text (taxText: premiumBonds.draw). The holdings are the example's own. The chances are
 * worked as the money engine works them (bondChances in /assets/money-engine.js,
 * through never() in /assets/tool-numbers.js), here as formulas the builder and
 * the test work out separately.
 *
 * Written 20 Dec 2026 from docs/specs/premium-bonds.md (Q61).
 */
'use strict';

var inputs = {
  whole: 1, months: 12, small: 1000, ten: 10000
};

var results = {
  cSmall: { is: 'small * months', as: 'count' },
  noneSmall: { is: 'exp(cSmall * ln(whole - whole / odds))', as: 'pct2' },
  someSmall: { is: 'whole - noneSmall', as: 'pct2' },
  avgSmall: { is: 'cSmall / odds', as: 'dec3' },
  gapSmall: { is: 'odds / small', as: 'dec1' },
  cTen: { is: 'ten * months', as: 'count' },
  noneTen: { is: 'exp(cTen * ln(whole - whole / odds))', as: 'pct2' },
  someTen: { is: 'whole - noneTen', as: 'pct2' },
  avgTen: { is: 'cTen / odds', as: 'dec2' },
  cMax: { is: 'maximum * months', as: 'count' },
  avgMax: { is: 'cMax / odds', as: 'dec1' },
  noneMax: { is: 'exp(cMax * ln(whole - whole / odds))', as: 'oneIn' },
  jackYears: { is: 'eligible / (cMax * top)', as: 'countRound' }
};

module.exports = {
  course: 'premium-bonds',
  module: 2,
  title: 'Chance of a prize',
  sub: 'The chance that a holding gets no prize in a year, the average number of prizes, and how rare the largest prize is, from NS&I\'s {{draw}} draw.',
  description: 'Premium Bonds chances from NS&I\'s {{draw}} draw: no prize in a year on £1,000 and £10,000, average prizes, and the chance of a £1 million prize.',
  next: 'Module 3 looks at the prize money itself: why most holdings get less than the average, and by how much.',

  taxText: { draw: 'premiumBonds.draw' },
  tax: {
    odds: 'premiumBonds.odds', eligible: 'premiumBonds.eligible', maximum: 'premiumBonds.maximum',
    top: 'premiumBonds.prizes.0.count', topValue: 'premiumBonds.prizes.0.value'
  },

  inputs: inputs,
  results: results,

  problem: [
    'You hold {{small|gbp}} of Premium Bonds. With NS&I\'s odds from the {{draw}} draw, one chance in {{odds|count}} for each £1 Bond each month, you have {{cSmall}} chances a year.',
    'What is the chance you get no prize at all this year?',
    'By the end of this module you\'ll be able to work it out. (The answer is in section 1.)'
  ],
  one: 'The chance of no prize is the chance of missing on one Bond in one draw, multiplied once for every Bond in every draw.',
  outcomes: [
    'Work out the chance of no prize in a year, and of at least one.',
    'Work out the average number of prizes a year.',
    'Work out how rare the largest prize is for a holding.',
    'Explain what NS&I\'s odds do and don\'t say about how often a prize comes.'
  ],
  why: 'An average of half a prize a year sounds like a prize every other year. The chance of a year with none says how often that is really so.',

  sections: [
    {
      title: 'No prize in a year',
      body: [
        'Every figure in this module is from NS&I\'s {{draw}} draw. In this module each chance is taken to be separate from all the others: whether one Bond gets a prize says nothing about another, or about the same Bond next month.',
        { term: '<dfn>Independent</dfn> chances are ones where the result of one does not change the chance of another. The chance that independent things all happen is their chances multiplied.' },
        { box: 'met', tag: 'You\'ve already met this', body: [
          'Roll a die twice: the chance of no six is five sixths times five sixths. A year of Premium Bonds is the same sum with thousands of rolls, each very unlikely to hit.'
        ] },
        { box: 'example', tag: 'Worked example: £1,000 for a year', body: [
          { mb: [
            'Chances: {{small|gbp}} × {{months}} = {{cSmall}}',
            'No prize in a year:',
            '  (one − one ÷ {{odds|count}}),',
            '  to the power {{cSmall}}',
            'No prize: <span class="hl">{{noneSmall}}</span>',
            'At least one: {{whole|pct0}} − {{noneSmall}}',
            '  = {{someSmall}}'
          ] },
          { pln: 'Each chance misses with chance one less one in {{odds|count}}. Missing all {{cSmall}} times happens in {{noneSmall}} of years, so a {{small|gbp}} holding gets at least one prize in {{someSmall}} of years.' }
        ] },
        { box: 'example', tag: 'Worked example: £10,000 for a year', body: [
          { mb: [
            'Chances: {{ten|gbp}} × {{months}} = {{cTen}}',
            'No prize in a year:',
            '  (one − one ÷ {{odds|count}}),',
            '  to the power {{cTen}}',
            'No prize: <span class="hl">{{noneTen}}</span>',
            'At least one: {{whole|pct0}} − {{noneTen}}',
            '  = {{someTen}}'
          ] },
          { pln: 'Ten times the holding gives ten times the chances, and a year with no prize becomes rare: {{noneTen}}.' }
        ] },
        { recap: [
          'No prize = (one − one ÷ odds) to the power of the chances.',
          'At least one = one − no prize.'
        ] }
      ]
    },
    {
      title: 'Average prizes',
      body: [
        { term: 'The <dfn>average number of prizes</dfn> is the chances divided by the odds: what a year gives on average over many years, not what any one year gives.' },
        { box: 'example', tag: 'Worked example: three holdings', body: [
          { mb: [
            'Pound holding: {{cSmall}} ÷ {{odds|count}}',
            '  = {{avgSmall}}',
            'Ten thousand: {{cTen}} ÷ {{odds|count}}',
            '  = {{avgTen}}',
            'Largest: {{cMax}} ÷ {{odds|count}}',
            '  = {{avgMax}}'
          ] },
          { pln: '{{small|gbp}} averages {{avgSmall}} prizes a year, {{ten|gbp}} averages {{avgTen}}, and the largest holding, {{maximum|gbp}}, averages {{avgMax}}. With that many chances, a year with no prize at all is {{noneMax}}.' }
        ] },
        { box: 'think', body: [
          '"Average prizes grow in step with the holding. The chance of none shrinks much faster, because every extra pound is one more miss that has to happen."'
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'NS&I\'s odds are {{odds|count}} to 1. Does a {{small|gbp}} holding get a prize once every {{odds|count}} months?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> The odds are for each £1 Bond. {{small|gbp}} is {{small|count}} Bonds, each with its own chance every month, so a prize comes about once every {{odds|count}} ÷ {{small|count}} = {{gapSmall}} months on average, and with no fixed gap between them.'
          ] } }
        ] },
        { recap: [
          'Average prizes a year = holding × twelve ÷ odds.',
          'The odds are per £1 Bond per draw, not per holding.'
        ] }
      ]
    },
    {
      title: 'The largest prize',
      body: [
        'The {{draw}} draw had {{top}} prizes of {{topValue|gbp}} among {{eligible|count}} eligible Bonds, so each Bond\'s chance of one in a month was {{top}} in {{eligible|count}}.',
        { box: 'example', tag: 'Worked example: the largest holding for a year', body: [
          { mb: [
            'Chances: {{maximum|gbp}} × {{months}} = {{cMax}}',
            'Average such prizes a year:',
            '  {{cMax}} × {{top}} ÷ {{eligible|count}}',
            'Years for each: {{eligible|count}}',
            '  ÷ ({{cMax}} × {{top}})',
            '  = <span class="hl">{{jackYears}}</span>'
          ] },
          { pln: 'Even the largest holding, at these odds, would get a {{topValue|gbp}} prize about once in {{jackYears}} years on average.' }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What is the chance of no prize in a year on {{ten|gbp}}?',
              verdict: '{{noneTen}}.',
              a: '(one − one ÷ {{odds|count}}) to the power {{cTen}}: {{noneTen}}.',
              think: '"Miss on every chance."'
            },
            {
              q: 'How many prizes does {{ten|gbp}} average in a year?',
              verdict: '{{avgTen}}.',
              a: '{{cTen}} ÷ {{odds|count}} = {{avgTen}}.',
              think: '"Chances over odds."'
            },
            {
              q: 'On {{small|gbp}}, how many months apart are prizes on average?',
              verdict: '{{gapSmall}}.',
              a: '{{odds|count}} ÷ {{small|count}} = {{gapSmall}}.',
              think: '"The odds are per Bond: divide by the Bonds I hold."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'reading the odds as per holding.', right: 'they are per £1 Bond per draw; {{small|gbp}} has {{small|count}} chances a month.' },
            { wrong: 'taking an average of {{avgSmall}} prizes to mean a prize every other year.', right: 'there is no prize at all in {{noneSmall}} of years.' },
            { wrong: 'working at least one prize as chances ÷ odds.', right: 'that is the average number; at least one is one − (one − one ÷ odds) to the power of the chances.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Chances: holding × twelve',
            'No prize: (one − one ÷ odds),',
            '  to the power of the chances',
            'At least one: one − no prize',
            'Average prizes: chances ÷ odds'
          ] }
        ] },
        { recap: [
          'The largest prize is rare even for the largest holding.',
          'At least one prize and the average number of prizes are different sums.'
        ] }
      ]
    }
  ],

  practice: [
    { q: 'How many chances a year does {{ten|gbp}} of Bonds have?', answer: 'cTen', explain: '{{ten|gbp}} × {{months}} = {{cTen}}.' },
    { q: 'What is the chance of no prize in a year on {{small|gbp}}?', answer: 'noneSmall', explain: '(one − one ÷ {{odds|count}}) to the power {{cSmall}} = {{noneSmall}}.' },
    { q: 'What is the chance of at least one prize in a year on {{small|gbp}}?', answer: 'someSmall', explain: '{{whole|pct0}} − {{noneSmall}} = {{someSmall}}.' },
    { q: 'How many prizes a year does {{maximum|gbp}} of Bonds average?', answer: 'avgMax', explain: '{{cMax}} ÷ {{odds|count}} = {{avgMax}}.' },
    { q: 'NS&I\'s odds are {{odds|count}} to 1. What are they for?', options: ['Each £1 Bond in each monthly draw', 'Each holding in each monthly draw', 'Each holding over a year'], answer: 'Each £1 Bond in each monthly draw', explain: 'The odds are the eligible Bonds for each prize, so they are the chance for one £1 Bond in one draw; a holding has one chance for each pound.' }
  ],

  tool: { name: 'bondodds', intro: 'Type a holding and a number of months to see its chances: no prize, at least one, the average number of prizes and the chance of the largest prize.' }
};
