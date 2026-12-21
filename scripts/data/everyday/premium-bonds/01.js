/* Premium Bonds maths, Module 1: the prize fund rate.
 *
 * Content only. scripts/build-lessons.js turns this into
 * everyday/premium-bonds/module-1/index.html (a free series:
 * .claude/rules/lesson-standard.md, "Free series"). Every NS&I figure is named
 * by path into /assets/tax-rates.js (premiumBonds, with its NS&I sources), and
 * the draw they come from is the table's text (taxText: premiumBonds.draw,
 * written as {{draw}}). The £1,000 holding is the example's own.
 * scripts/test-money-engine.js checks that every Premium Bonds module takes its
 * draw from the table, and scripts/test-bonds-draw.js that every page names
 * only the table's draw.
 *
 * Written 20 Dec 2026 from docs/specs/premium-bonds.md (Q61).
 */
'use strict';

var inputs = {
  whole: 1, months: 12, holding: 1000
};

var results = {
  fundRate: { is: 'eligible * rate / months', as: 'gbpRound' },
  fundGap: { is: 'fund - fundRate', as: 'gbpRound', sign: 'positive' },
  oddsTable: { is: 'eligible / prizes', as: 'countRound' },
  rateTable: { is: 'fund * months / eligible', as: 'pct3' },
  chances: { is: 'holding * months', as: 'count' },
  average: { is: 'holding * rate', as: 'gbpAbs', sign: 'positive' },
  perYear: { is: 'chances / odds', as: 'dec3' },
  monthsEach: { is: 'odds / holding', as: 'dec1' },
  none: { is: 'exp(chances * ln(whole - whole / odds))', as: 'pct2' }
};

module.exports = {
  course: 'premium-bonds',
  module: 1,
  title: 'Prize fund rate',
  sub: 'What NS&I\'s prize fund rate means: a pool of prize money shared out each month, not interest paid on each pound, and the odds that come with it.',
  description: 'The Premium Bonds prize fund rate from NS&I\'s {{draw}} draw: the monthly prize pool, the odds per £1 Bond, and what the rate means for £1,000.',
  next: 'Module 2 works out the chance that a holding gets no prize at all in a year, and the chance of the largest prize.',

  taxText: { draw: 'premiumBonds.draw' },
  tax: {
    rate: 'premiumBonds.prizeFundRate', odds: 'premiumBonds.odds', eligible: 'premiumBonds.eligible',
    prizes: 'premiumBonds.prizeCount', fund: 'premiumBonds.prizeTotal',
    minimum: 'premiumBonds.minimum', maximum: 'premiumBonds.maximum'
  },

  inputs: inputs,
  results: results,

  problem: [
    'NS&I\'s {{draw}} draw gave Premium Bonds a prize fund rate of {{rate|pct2}} a year. You hold {{holding|gbp}} of Bonds.',
    'Do you get {{average}} in prizes this year?',
    'By the end of this module you\'ll be able to work it out. (The answer is in section 3.)'
  ],
  one: 'The prize fund rate sets the size of a monthly pool of prizes for all the Bonds together; what one holding gets is decided by the draw.',
  outcomes: [
    'Work out a month\'s prize money from the Bonds in the draw and the rate.',
    'Work out the odds for each £1 Bond from the Bonds and the prizes.',
    'Work out the average prize money and the average number of prizes for a holding.',
    'Explain why the average is not what a holding gets.'
  ],
  why: 'A savings account\'s rate is paid on every pound. The prize fund rate looks like one but works differently, and reading it as interest gives the wrong picture of what a holding will receive.',

  sections: [
    {
      title: 'A pool, not interest',
      body: [
        'Every figure in this module is from NS&I\'s {{draw}} draw. NS&I changes the rate and the prizes from time to time.',
        { term: 'A <dfn>Premium Bond</dfn> is a £1 unit of savings with NS&I, the government\'s savings bank. You can hold from {{minimum|gbp}} to {{maximum|gbp}} of them. Each month every eligible Bond is one entry in a draw for prizes, instead of earning interest, and you can cash your Bonds in for what you paid.' },
        { term: 'The <dfn>prize fund rate</dfn> is the yearly rate NS&I uses to set how much prize money there is: a twelfth of it, times all the eligible Bonds, goes into each month\'s draw.' },
        { box: 'met', tag: 'You\'ve already met this', body: [
          'An office collects for an end-of-year meal and adds a fixed share of the total to a prize pot, shared out by drawing names. The pot depends on everyone\'s money together; whose name comes out decides who gets it. The analogy stops at the stake: with Premium Bonds your own money stays yours, and only the prizes are shared out.'
        ] },
        { box: 'example', tag: 'Worked example: the {{draw}} prize pool', body: [
          { mb: [
            'Eligible Bonds: {{eligible|count}}',
            'Monthly pool: {{eligible|count}}',
            '  × {{rate|pct2}} ÷ {{months}}',
            '  = {{fundRate}}',
            'NS&I\'s table: {{fund|gbp}}'
          ] },
          { pln: '{{eligible|count}} Bonds at {{rate|pct2}} a year give about {{fundRate}} a month. NS&I\'s own prize table adds up to {{fund|gbp}}, {{fundGap}} more, because the rate is quoted rounded to two decimal places.' }
        ] },
        { recap: [
          'Monthly prize money = eligible Bonds × rate ÷ 12.',
          'The rate sizes the pool for everyone; it is not paid on each pound.'
        ] }
      ]
    },
    {
      title: 'The odds for each Bond',
      body: [
        { term: 'NS&I\'s <dfn>odds</dfn> are the number of eligible Bonds for each prize in a draw: each £1 Bond has one chance in that many of a prize each month.' },
        { box: 'example', tag: 'Worked example: the odds from the prize table', body: [
          { mb: [
            'Prizes in the draw: {{prizes|count}}',
            'Odds: {{eligible|count}} ÷ {{prizes|count}}',
            '  = {{oddsTable}}',
            'Rate: {{fund|gbp}} × {{months}}',
            '  ÷ {{eligible|count}} = {{rateTable}}'
          ] },
          { pln: 'There is one prize for every {{oddsTable}} Bonds, NS&I\'s odds of {{odds|count}} to 1, and a year of this prize money is {{rateTable}} of the Bonds, the rate of {{rate|pct2}} before rounding.' }
        ] },
        { wonder: { title: 'Why does NS&I say "{{odds|count}} to 1" when the chance is 1 in {{odds|count}}?', body: [
          'Odds written "to 1" usually count the chances that miss against each one that hits, which would make the chance one in a Bond more than NS&I\'s figure. NS&I uses the words differently: its figure is the Bonds for each prize, so the chance is 1 in {{odds|count}}. With figures this large the two readings barely differ, but this topic uses NS&I\'s meaning throughout.'
        ] } },
        { recap: [
          'Odds = eligible Bonds ÷ prizes: {{oddsTable}} in {{draw}}.',
          'Each £1 Bond has one chance in {{odds|count}} each month.'
        ] }
      ]
    },
    {
      title: 'What the rate means for one holding',
      body: [
        'In this module each Bond\'s chance is taken to be the same in every draw, and the prize table the same each month.',
        { box: 'example', tag: 'Worked example: £1,000 for a year', body: [
          { mb: [
            'Chances: {{holding|gbp}} × {{months}}',
            '  = {{chances}}',
            'Average prizes: {{chances}} ÷ {{odds|count}}',
            '  = {{perYear}}',
            'Average money: {{holding|gbp}} × {{rate|pct2}}',
            '  = <span class="hl">{{average}}</span>'
          ] },
          { pln: '{{holding|gbp}} of Bonds is {{chances}} chances a year. On average that is {{perYear}} prizes, about one every {{monthsEach}} months, and {{average}} of prize money.' }
        ] },
        { box: 'think', body: [
          '"The rate tells me the average, not the amount. Prizes come in whole prizes of at least £25, and on average I get fewer than one a year, so most years I get either nothing or a prize much bigger than {{average}}."'
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'The prize fund rate is {{rate|pct2}}. Does {{holding|gbp}} of Bonds get {{average}} this year?',
          { details: { summary: 'Show the answer', body: [
            '<strong>Almost never.</strong> {{average}} is the average over many holdings. A year\'s prizes are whole prizes, and with {{perYear}} prizes a year on average, a {{holding|gbp}} holding gets none at all in {{none}} of years (Module 2 works this out).'
          ] } }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'How much prize money does the rate give each month, from the eligible Bonds?',
              verdict: '{{fundRate}}.',
              a: '{{eligible|count}} × {{rate|pct2}} ÷ {{months}} = {{fundRate}}.',
              think: '"A twelfth of the yearly rate, on every Bond."'
            },
            {
              q: 'How many prizes does {{holding|gbp}} of Bonds get in a year, on average?',
              verdict: '{{perYear}}.',
              a: '{{chances}} ÷ {{odds|count}} = {{perYear}}.',
              think: '"One chance per pound per month, one in {{odds|count}} each."'
            },
            {
              q: 'What is the average prize money on {{holding|gbp}} in a year?',
              verdict: '{{average}}.',
              a: '{{holding|gbp}} × {{rate|pct2}} = {{average}}.',
              think: '"The rate gives the average, not what I get."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'reading the prize fund rate as interest on each pound.', right: 'it sets the prize money for all the Bonds together; each holding\'s share is decided by the draw.' },
            { wrong: 'expecting {{average}} a year on {{holding|gbp}}.', right: 'that is the average; {{none}} of years bring no prize at all.' },
            { wrong: 'reading "{{odds|count}} to 1" as odds against.', right: 'NS&I means one chance in {{odds|count}} for each Bond each month.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Monthly prize money:',
            '  eligible Bonds × rate ÷ twelve',
            'Odds: eligible Bonds ÷ prizes',
            'Chances a year: holding × twelve',
            'Average prizes: chances ÷ odds',
            'Average money: holding × rate'
          ] }
        ] },
        { recap: [
          'A holding\'s average prize money is the holding times the rate.',
          'The average is not what a holding gets in a year.'
        ] }
      ]
    }
  ],

  practice: [
    { q: 'NS&I\'s {{draw}} draw had {{eligible|count}} eligible Bonds and {{prizes|count}} prizes. What are the odds for each Bond, to the nearest whole number?', answer: 'oddsTable', explain: '{{eligible|count}} ÷ {{prizes|count}} = {{oddsTable}}.' },
    { q: 'How many chances a year does {{holding|gbp}} of Bonds have?', answer: 'chances', explain: 'One chance for each £1 Bond in each of {{months}} draws: {{holding|gbp}} × {{months}} = {{chances}}.' },
    { q: 'How many prizes a year does {{holding|gbp}} of Bonds get on average?', answer: 'perYear', explain: '{{chances}} ÷ {{odds|count}} = {{perYear}}.' },
    { q: 'What is the average prize money a year on {{holding|gbp}} at {{rate|pct2}}?', answer: 'average', explain: '{{holding|gbp}} × {{rate|pct2}} = {{average}}.' },
    { q: 'What does the prize fund rate set?', options: ['The prize money for all the Bonds together', 'The interest paid on each pound', 'The prize each holding gets'], answer: 'The prize money for all the Bonds together', explain: 'A twelfth of the rate, times every eligible Bond, is a month\'s prize money; the draw decides who gets it.' }
  ]
};
