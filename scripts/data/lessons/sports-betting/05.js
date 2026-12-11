/* Sports Betting Maths, Module 5: Accumulators.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/sports-betting/module-5/index.html; the format and the teaching
 * standard are in .claude/rules/lesson-standard.md. Numbers work as in
 * Module 1.
 *
 * Every leg here is a two-way market priced the same on both sides, so each
 * side's fair chance is exactly a half and the arithmetic stays exact. The
 * prices are examples, not quotes from any bookmaker.
 */
'use strict';

var inputs = {
  stake: 10,
  leg: 1.91,
  half: 0.5,
  two: 2, three: 3, four: 4, six: 6, ten: 10,
  whole: 1
};

var results = {
  legBook: { is: 'whole / leg + whole / leg', as: 'pct1' },
  single: { is: 'half * leg', as: 'dec3' },
  singleEV: { is: 'stake * (single - whole)', as: 'gbpSigned', sign: 'negative' },
  price4: { is: 'leg * leg * leg * leg', as: 'dec2' },
  pays4: { is: 'stake * leg * leg * leg * leg', as: 'gbpAbs', sign: 'positive' },
  chance4: { is: 'half * half * half * half', as: 'pct2' },
  oneIn4: { is: 'chance4', as: 'oneIn' },
  back2: { is: 'single * single', as: 'dec3' },
  back3: { is: 'single * single * single', as: 'dec3' },
  back4: { is: 'single * single * single * single', as: 'dec3' },
  back6: { is: 'single * single * single * single * single * single', as: 'dec3' },
  back10: { is: 'single * single * single * single * single * single * single * single * single * single', as: 'dec3' },
  ev4: { is: 'stake * (back4 - whole)', as: 'gbpSigned', sign: 'negative' },
  lose4: { is: 'whole - back4', as: 'pct1' },
  lose1: { is: 'whole - single', as: 'pct1' },
  lose10: { is: 'whole - back10', as: 'pct1' },
  ev10: { is: 'stake * (back10 - whole)', as: 'gbpSigned' },
  // Boost: what the four-fold's profit must rise to for the bet to break even
  fairPrice4: { is: 'whole / chance4', as: 'dec2' },
  profit4: { is: 'price4 - whole', as: 'dec2' },
  fairProfit4: { is: 'fairPrice4 - whole', as: 'dec2' },
  boostNeed: { is: 'fairProfit4 / profit4 - whole', as: 'pct1' },
  // Your turn: a three-fold
  price3: { is: 'leg * leg * leg', as: 'dec2' },
  chance3: { is: 'half * half * half', as: 'pct1' },
  ev3: { is: 'stake * (back3 - whole)', as: 'gbpSigned', sign: 'negative' }
};

module.exports = {
  course: 'sports-betting',
  module: 5,
  title: 'Accumulators',
  sub: 'Accumulators: how the prices multiply, how the chances multiply, and why the bookmaker\'s margin is charged again on every leg.',
  description: 'Accumulators: multiplying prices and chances, how the bookmaker\'s margin compounds leg by leg, and what a boost must be worth to break even.',
  next: 'Next: Module 6, where you stop borrowing the market\'s chances and build your own from goals, with the Poisson distribution.',

  inputs: inputs,
  results: results,

  problem: [
    'Four matches, each a two-way market priced <strong>{{leg|dec2}}</strong> on both sides. Each side\'s fair chance is exactly {{half|pct0}}.',
    'A {{stake|gbp}} single on any one of them loses {{singleEV|gbpAbs}} on average. A {{stake|gbp}} four-fold on all four pays {{pays4}} if they all win.',
    'What does the four-fold lose on average? By the end of this module you\'ll be able to work it out for any number of legs. (The answer is in section 4.)'
  ],
  one: 'An accumulator multiplies the prices and the chances of its legs, so it multiplies the bookmaker\'s margin too: each leg takes its share again.',
  outcomes: [
    'Work out an accumulator\'s price, pay-out and chance of winning from its legs.',
    'Show how the average return falls with every leg added.',
    'Work out what an accumulator loses on average from its legs\' books.',
    'Work out how big a boost must be for an accumulator to break even.'
  ],
  why: 'Accumulators turn small stakes into big pay-outs, which is exactly why they\'re worth understanding: the maths that makes the pay-out big makes the average loss big too.',

  sections: [
    {
      title: 'Multiplying the prices',
      body: [
        { term: '<dfn>An accumulator</dfn> (or acca): one bet on several results, called <strong>legs</strong>, that wins only if every leg wins. A two-leg accumulator is a double, three a treble, four a four-fold.' },
        'The winnings of each leg are staked on the next, so the prices multiply.',
        { box: 'example', tag: 'Worked example: a four-fold', body: [
          { mb: [
            'Price:',
            '  {{leg|dec2}} × {{leg|dec2}} × {{leg|dec2}} × {{leg|dec2}} = {{price4}}',
            'Pays:',
            '  {{stake|gbp}} × {{leg|dec2}} × {{leg|dec2}} × {{leg|dec2}} × {{leg|dec2}}',
            '  = <span class="hl">{{pays4}}</span>'
          ] },
          { pln: 'Every leg multiplies what\'s riding on the next one. Four legs at {{leg|dec2}} turn {{stake|gbp}} into {{pays4}} if all four win.' }
        ] },
        'The chances multiply too, because every leg has to win. With legs that don\'t affect each other:',
        { mb: [
          'All four win:',
          '  {{half|pct0}} × {{half|pct0}} × {{half|pct0}} × {{half|pct0}} = <span class="hl">{{chance4}}</span>'
        ] },
        { pln: 'Four coin-flips all landing your way: one time in sixteen.' },
        { box: 'trap', tag: 'Trap question', body: [
          'Each leg is a fifty-fifty, so a four-fold is a one-in-four shot. Right?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: one in sixteen.</strong> The chances multiply, they don\'t add: {{chance4}}. Each extra leg halves what\'s left.'
          ] } }
        ] },
        { wonder: {
          title: 'What if the legs are linked?',
          body: [
            'Multiplying chances assumes the legs are independent: one result tells you nothing about another. Legs from the same match, such as a team to win and its striker to score, are linked, and their combined chance isn\'t the product. Bookmakers price those combinations separately. This module only uses legs from different matches.'
          ]
        } },
        { recap: [
          'An accumulator\'s price is its legs\' prices multiplied.',
          'Its chance of winning is its legs\' chances multiplied, if the legs are independent.'
        ] }
      ]
    },
    {
      title: 'How the margin compounds',
      body: [
        'Each leg here is a market with a book of {{legBook}}: its two prices add up to more than 100%, as in Module 2. On one leg, chance × price says what £1 comes back as on average (Module 4):',
        { mb: [
          'One leg:  {{half|pct0}} × {{leg|dec2}} = {{single}}'
        ] },
        { pln: 'A single at {{leg|dec2}} returns {{single}} of each £1 staked on average: it loses {{lose1}}.' },
        'An accumulator\'s chance × price is the legs\' chances multiplied times their prices multiplied, which is the same as each leg\'s chance × price, multiplied together.',
        { term: '<dfn>Compounding</dfn>: a share being taken again from what\'s left after the last share was taken. Each leg of an accumulator takes its margin from whatever the legs before it left.' },
        { mb: [
          'Back per £1, on average:',
          '  1 leg:   {{single}}',
          '  2 legs:  {{single}} × {{single}} = {{back2}}',
          '  3 legs:  {{single}} × {{single}} × {{single}}',
          '          = {{back3}}',
          '  4 legs:',
          '  {{single}} × {{single}} × {{single}} × {{single}}',
          '  = <span class="hl">{{back4}}</span>'
        ] },
        { pln: 'One leg keeps {{single}} of every £1; four legs keep {{single}} four times over, {{back4}}. The four-fold loses {{lose4}} of its stake on average, against {{lose1}} for a single.' },
        { mb: [
          '6 legs:  {{single}}, six times over',
          '  = {{back6}}',
          '10 legs:  {{single}}, ten times over',
          '  = <span class="hl">{{back10}}</span>'
        ] },
        { pln: 'Ten legs at {{leg|dec2}} keep {{back10}} of every £1 on average: a loss of {{lose10}}, from legs that each lose {{lose1}}.' },
        { box: 'rule', tag: 'The rule: legs multiply the margin', body: [
          'If each leg\'s fair chance is its price with the overround taken out in proportion, an accumulator returns (1 ÷ book) per leg, multiplied once for every leg. Where the favourite–longshot bias holds (Module 3), long-priced legs lose more than that and short-priced legs less, but every leg still takes its share.'
        ] },
        { recap: [
          'Each leg\'s average return multiplies into the accumulator\'s.',
          'At {{leg|dec2}} a leg: {{single}} per £1 for one leg, {{back4}} for four, {{back10}} for ten.'
        ] }
      ]
    },
    {
      title: 'Boosts',
      body: [
        { term: '<dfn>A boost</dfn> (on an accumulator): an offer that raises the winnings by a percentage if the bet wins. Boosts are usually on the profit, not the stake; a bookmaker\'s own terms say which.' },
        'A boost changes the price, not the chance. So the question is how big it must be to bring the average return up to £1 per £1. The four-fold would break even at the fair price, 1 ÷ its chance:',
        { box: 'example', tag: 'Worked example: the boost a four-fold needs', body: [
          { mb: [
            'Fair price:  {{whole}} ÷ {{chance4}} = {{fairPrice4}}',
            'Fair profit per £1:  {{fairPrice4}} − {{whole}} = {{fairProfit4}}',
            'Offered profit per £1:',
            '  {{price4}} − {{whole}} = {{profit4}}',
            'Boost needed:',
            '  {{fairProfit4}} ÷ {{profit4}} − {{whole}} = <span class="hl">{{boostNeed}}</span>'
          ] },
          { pln: 'A boost of {{boostNeed}} on the profit would make this four-fold break even, if the legs\' fair chances really are {{half|pct0}}. A smaller boost still leaves it losing on average; a bigger one makes it worth more than its stake, on those chances.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'A boost makes an accumulator a good bet. Right?',
          { details: { summary: 'Show the answer', body: [
            '<strong>Not on its own.</strong> It depends on the size of the boost and on the legs. Here a boost below {{boostNeed}} leaves the bet losing on average. With more legs, or longer prices where the favourite–longshot bias holds, the boost needed grows.'
          ] } }
        ] },
        { box: 'one', body: ['An accumulator multiplies the legs\' prices, their chances and their margins; a boost has to outgrow the compounded margin before it does more than shrink the loss.'] },
        { recap: [
          'A boost raises the price, not the chance.',
          'To break even, the boosted profit must reach the fair profit: (fair price − 1) ÷ (price − 1) − 1.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Back per £1:',
            '  {{single}} × {{single}} × {{single}} × {{single}}',
            '  = {{back4}}',
            'On {{stake|gbp}}:',
            '  {{stake|gbp}} × ({{back4}} − {{whole}}) = <span class="hl">{{ev4}}</span>'
          ] },
          { pln: 'The four-fold loses {{ev4|gbpAbs}} on {{stake|gbp}} on average, nearly four times the {{singleEV|gbpAbs}} a single loses. It wins {{chance4}} of the time and pays {{pays4}} when it does; the rest of the time the {{stake|gbp}} is gone.' }
        ] },
        { box: 'think', body: [
          '"Each leg gives back about ninety-five and a half pence in the pound. Four of them: about eighty-three pence. So a tenner four-fold costs about one pound seventy on average."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'A treble: three legs at {{leg|dec2}}, each with a {{half|pct0}} fair chance. What is its price, and its chance of winning?',
              verdict: '{{price3}}; {{chance3}}.',
              a: 'Price: {{leg|dec2}} × {{leg|dec2}} × {{leg|dec2}} = {{price3}}. Chance: {{half|pct0}} × {{half|pct0}} × {{half|pct0}} = {{chance3}}.',
              think: '"About two cubed for the price, a bit under seven. One in eight for the chance."'
            },
            {
              q: 'What does a {{stake|gbp}} treble at {{leg|dec2}} a leg lose on average?',
              verdict: '{{ev3|gbpAbs}}.',
              a: 'Back per £1: {{single}} × {{single}} × {{single}} = {{back3}}. On {{stake|gbp}}: {{stake|gbp}} × ({{back3}} − {{whole}}) = {{ev3}}.',
              think: '"Ninety-five and a half pence, three times over: about eighty-seven. Thirteen per cent of a tenner."'
            },
            {
              q: 'A ten-leg accumulator at {{leg|dec2}} a leg: what does each £1 staked come back as, on average?',
              verdict: '{{back10}} of each £1.',
              a: '{{single}} for each leg, multiplied ten times over: {{back10}}.',
              think: '"Four legs is eighty-three pence. Eight is that squared, about sixty-nine. Two more: about sixty-three."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'adding the legs\' chances.', right: 'multiply them: four fifty-fifties is {{chance4}}, not one in four.' },
            { wrong: 'an accumulator costs the same margin as a single.', right: 'the margin is taken on every leg: {{lose4}} on a four-fold against {{lose1}} on a single.' },
            { wrong: 'a big pay-out means good value.', right: 'the pay-out is big because the chance is small; the average return is {{back4}} per £1 here.' },
            { wrong: 'any boost turns an accumulator into a good bet.', right: 'it must outgrow the compounded margin: {{boostNeed}} here, on these chances.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Price = leg prices multiplied',
            'Chance = leg chances multiplied',
            '  (independent legs)',
            '',
            'Back per pound = each leg\'s',
            '  chance × price, multiplied',
            'In proportion: ({{whole}} ÷ book) per leg',
            '',
            'Boost to break even:',
            '  (fair price − {{whole}}) ÷ (price − {{whole}}) − {{whole}}'
          ] }
        ] },
        { recap: [
          'Prices multiply, chances multiply, and so do the legs\' margins.',
          'The opening problem: the four-fold returns {{back4}} per £1 on average, {{ev4}} on {{stake|gbp}}.'
        ] }
      ]
    }
  ],

  tool: { name: 'acca', intro: 'Type each leg\'s price and the book of each leg\'s market; it gives the accumulator\'s price and pay-out, and what each £1 comes back as on average.' },

  practice: [
    { q: 'What is the price of a four-fold with every leg at {{leg|dec2}}?', answer: 'price4', explain: '{{leg|dec2}} × {{leg|dec2}} × {{leg|dec2}} × {{leg|dec2}} = {{price4}}.' },
    { q: 'Four independent legs, each with a {{half|pct0}} chance. What is the chance all four win?', answer: 'chance4', explain: '{{half|pct0}} × {{half|pct0}} × {{half|pct0}} × {{half|pct0}} = {{chance4}}.' },
    { q: 'A single at {{leg|dec2}} with a {{half|pct0}} chance: what does £1 come back as, on average?', answer: 'single', explain: '{{half|pct0}} × {{leg|dec2}} = {{single}}.' },
    { q: 'Two legs like that: what does £1 come back as, on average?', answer: 'back2', explain: '{{single}} × {{single}} = {{back2}}.' },
    { q: 'What does a {{stake|gbp}} four-fold at {{leg|dec2}} a leg lose on average?', answer: 'ev4', explain: 'Back per £1: {{back4}}. {{stake|gbp}} × ({{back4}} − {{whole}}) = {{ev4}}.' },
    { q: 'What boost on the profit would make the four-fold break even?', answer: 'boostNeed', explain: 'Fair profit {{fairProfit4}}, offered profit {{profit4}}: {{fairProfit4}} ÷ {{profit4}} − {{whole}} = {{boostNeed}}.' },
    { q: 'Which loses a bigger share of its stake on average: a single or a ten-leg accumulator, every leg at {{leg|dec2}}?', options: ['The ten-leg accumulator', 'The single', 'They lose the same share'], answer: 'The ten-leg accumulator', explain: 'A single loses {{lose1}}; ten legs lose {{lose10}}.' }
  ]
};
