/* Horse Racing Maths, Module 7: The Starting Price.
 *
 * Content only; built by scripts/build-lessons.js into
 * academy/horse-racing/module-7/index.html.
 *
 * Source, cited in the page: Starting Price Regulatory Commission, Rules for
 * Returning the SP (in force from 1 May 2022), from the Commission's own
 * website. No bookmaker is named; every price is invented. The module makes
 * no claim about whether early prices or the SP pay more on average.
 */
'use strict';

var inputs = {
  stake: 10,
  // An early price against the SP
  en: 5, ed: 1, sn: 4, sd: 1,
  whole: 1
};

var results = {
  earlyProfit: { is: 'stake * en / ed', as: 'gbpAbs', sign: 'positive' },
  spProfit:    { is: 'stake * sn / sd', as: 'gbpAbs', sign: 'positive' },
  gap:         { is: 'earlyProfit - spProfit', as: 'gbpAbs', sign: 'positive' },
  earlyImpl:   { is: 'ed / (en + ed)', as: 'pct2' },
  spImpl:      { is: 'sd / (sn + sd)', as: 'pct2' },
  implGap:     { is: 'spImpl - earlyImpl', as: 'pp1', sign: 'positive' }
};

module.exports = {
  course: 'horse-racing',
  module: 7,
  title: 'Starting Price',
  sub: 'What the Starting Price is, how it is returned from a sample of bookmakers\' prices at the off, and comparing it with a price taken earlier.',
  description: 'The Starting Price in horse racing: how it is returned from a sample of bookmakers\' prices, and comparing an early price with the SP.',
  next: 'Next: Module 8, where you back more than one horse in a race and spread the stakes so each pays the same.',

  inputs: inputs,
  results: results,

  problem: [
    'In the morning you take {{stake|gbp}} at <strong>{{en}}/{{ed}}</strong> on a horse in an invented race. By the off its price has shortened, and it wins at a Starting Price of <strong>{{sn}}/{{sd}}</strong>.',
    'Are you paid at {{en}}/{{ed}} or {{sn}}/{{sd}}? What difference does it make, and where does the {{sn}}/{{sd}} come from?',
    'Section 2 answers the first two questions; section 1 the last.'
  ],
  one: 'The Starting Price is the price at the off, returned from a sample of bookmakers\' prices by a set method; a bet struck at a fixed price earlier is paid at that price, whatever the Starting Price.',
  outcomes: [
    'Say what the Starting Price is and who is responsible for it.',
    'Find a Starting Price from a sample of prices by the published method.',
    'Compare the profit of an early price with the profit at the Starting Price.',
    'Compare the chances the two prices imply.'
  ],
  why: 'Many bets are settled at the Starting Price, and every early price is in effect a bet that the price will not shorten. The comparison is one subtraction.',

  sections: [
    {
      title: 'How the Starting Price is returned',
      body: [
        { term: '<dfn>The Starting Price</dfn> (<dfn>SP</dfn>): the price of each horse at the off. A bet struck "at SP" is settled at it.' },
        'The Starting Price Regulatory Commission is responsible for the SP. Since 1 May 2022 it has been based on the prices of a sample of betting operators in Great Britain who meet the Commission\'s criteria. For each horse, the prices in the sample at the off are listed from longest to shortest; the list is split into two equal halves, and the SP is the shortest price in the half holding the longest prices. So at least half the bookmakers in the sample offered the SP or longer. No SP is returned unless prices from at least three bookmakers can be sampled. (Source: Starting Price Regulatory Commission, <em>Rules for Returning the SP</em>, in force from 1 May 2022.)',
        { box: 'example', tag: 'Worked example: an SP from six prices', body: [
          'Six bookmakers in the sample show a horse at 4/1, 5/1, 9/2, 6/1, 5/1 and 11/2 at the off.',
          { ol: [
            'Longest to shortest: 6/1, 11/2, 5/1, 5/1, 9/2, 4/1.',
            'Two equal halves: 6/1, 11/2, 5/1 and 5/1, 9/2, 4/1.',
            'The shortest price in the longer half: <strong>5/1</strong>. That is the SP.'
          ] },
          'Three of the six offered 5/1 or longer, so at least half did, as the method promises.'
        ] },
        { box: 'think', body: [
          '"Line them up, longest first, cut the line in half, and take the last price in the top half."'
        ] },
        { recap: [
          'The SP is the price at the off, returned from a sample of bookmakers\' prices.',
          'It is the shortest price in the longer half of the sample, so at least half offered it or longer.'
        ] }
      ]
    },
    {
      title: 'An early price against the SP',
      body: [
        { term: '<dfn>An early price</dfn>: a fixed price taken before the off. The bet is settled at the price you took, whatever the SP turns out to be.' },
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'At {{en}}/{{ed}}:  {{stake|gbp}} × {{en}} ÷ {{ed}} = {{earlyProfit}}',
            'At SP {{sn}}/{{sd}}:  {{stake|gbp}} × {{sn}} ÷ {{sd}} = {{spProfit}}',
            'Difference:  {{earlyProfit}} − {{spProfit}}',
            '  = <span class="hl">{{gap|gbpSigned}}</span>'
          ] },
          { pln: 'You took {{en}}/{{ed}}, so you are paid {{earlyProfit}} profit: {{gap}} more than a bet at SP.' }
        ] },
        { mb: [
          'Implied at {{en}}/{{ed}}:  {{ed}} ÷ ({{en}} + {{ed}}) = {{earlyImpl}}',
          'Implied at {{sn}}/{{sd}}:  {{sd}} ÷ ({{sn}} + {{sd}}) = {{spImpl}}'
        ] },
        { pln: 'The market at the off implied a {{spImpl}} chance, {{implGap}} more than the price you took. Had the price drifted instead, to 6/1 say, the SP would have paid more than your early price.' },
        { box: 'think', body: [
          '"Two prices, same stake: work out the profit at each and subtract. The longer price pays more."'
        ] },
        { box: 'trap', tag: 'Trap question: paid at the SP?', body: [
          'Your horse was {{en}}/{{ed}} when you bet and went off at {{sn}}/{{sd}}. A friend says winners are always paid at the SP. Right?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> A bet struck at a fixed price is paid at that price: {{earlyProfit}} profit here. Only bets struck at SP are paid at the SP. Some bookmakers offer to pay the SP when it is the longer of the two; that is an offer, not the rule.'
          ] } }
        ] },
        'This module makes no claim about which pays more on average, early prices or the SP: that depends on the race and the bookmaker, and on whether prices shorten or drift.',
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: '{{stake|gbp}} at {{en}}/{{ed}} early; the horse wins at an SP of {{sn}}/{{sd}}. How much more profit than a bet at SP?',
              verdict: '{{gap}}.',
              a: 'Early: {{stake|gbp}} × {{en}} ÷ {{ed}} = {{earlyProfit}}. SP: {{stake|gbp}} × {{sn}} ÷ {{sd}} = {{spProfit}}. Difference: {{earlyProfit}} − {{spProfit}} = {{gap|gbpSigned}}.',
              think: '"Profit at each price, then subtract."'
            },
            {
              q: 'What chance does an SP of {{sn}}/{{sd}} imply?',
              verdict: '{{spImpl}}.',
              a: '{{sd}} ÷ ({{sn}} + {{sd}}) = {{spImpl}}.',
              think: '"One in five."'
            },
            {
              q: 'Eight bookmakers show a horse at 7/1, 6/1, 6/1, 11/2, 5/1, 5/1, 9/2 and 4/1, longest first. What is the SP?',
              verdict: '11/2.',
              a: 'The longer half is 7/1, 6/1, 6/1 and 11/2; its shortest price is 11/2.',
              think: '"Cut the list after the fourth price; take the fourth."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'thinking every winner is paid at the SP.', right: 'a fixed price taken earlier is paid at that price.' },
            { wrong: 'thinking the SP is the average of the bookmakers\' prices.', right: 'it is the shortest price in the longer half of the sample.' },
            { wrong: 'assuming early prices always beat the SP.', right: 'they do when the price shortens, and lose out when it drifts.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'SP: sample prices at the off,',
            '  longest first; split in half;',
            '  shortest price in the longer half',
            'Early price: paid at the price taken',
            'Profit difference:',
            '  stake × (early odds − SP odds)'
          ] }
        ] },
        { recap: [
          'A fixed price is paid at the price taken; a bet at SP at the SP.',
          'Here the early {{en}}/{{ed}} paid {{gap}} more than the SP of {{sn}}/{{sd}}.'
        ] }
      ]
    }
  ],

  tool: { name: 'sp', intro: 'Type the price you took, the Starting Price and your stake; it gives the profit at each, the difference and the chance each implies.' },

  practice: [
    { q: '{{stake|gbp}} at {{en}}/{{ed}}; the horse wins at an SP of {{sn}}/{{sd}}. What is your profit?', answer: 'earlyProfit', explain: 'You are paid at the price you took: {{stake|gbp}} × {{en}} ÷ {{ed}} = {{earlyProfit}}.' },
    { q: 'What would the profit have been at the SP?', answer: 'spProfit', explain: '{{stake|gbp}} × {{sn}} ÷ {{sd}} = {{spProfit}}.' },
    { q: 'What chance does {{en}}/{{ed}} imply?', answer: 'earlyImpl', explain: '{{ed}} ÷ ({{en}} + {{ed}}) = {{earlyImpl}}.' },
    { q: 'Four bookmakers show 10/1, 9/1, 8/1 and 8/1, longest first. What is the SP?', options: ['10/1', '9/1', '8/1'], answer: '9/1', explain: 'The longer half is 10/1 and 9/1; its shortest price is 9/1.' },
    { q: 'Who is responsible for the Starting Price?', options: ['Each bookmaker', 'The Starting Price Regulatory Commission', 'The racecourse'], answer: 'The Starting Price Regulatory Commission', explain: 'The Commission returns it from a sample of bookmakers\' prices at the off.' }
  ]
};
