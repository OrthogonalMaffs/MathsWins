/* Horse Racing Maths, Module 9: Finishing orders (forecasts and tricasts).
 *
 * Content only; built by scripts/build-lessons.js into
 * academy/horse-racing/module-9/index.html.
 *
 * The invented race of Module 2 again. The chance of an exact order is the
 * Harville model of Module 4 (orderChance in /assets/racing-engine.js).
 * Counting is ordered() in the same engine.
 */
'use strict';

var N = [5, 7, 4, 6, 8, 10, 14, 20], D = [2, 2, 1, 1, 1, 1, 1, 1];
var inputs = { whole: 1, two: 2, five: 5, eight: 8, one: 1 };
N.forEach(function (n, i) { inputs['n' + (i + 1)] = n; inputs['d' + (i + 1)] = D[i]; });

var results = {};
for (var i = 1; i <= 8; i++) results['i' + i] = { is: 'd' + i + ' / (n' + i + ' + d' + i + ')', as: 'pct2' };
results.book = { is: 'i1 + i2 + i3 + i4 + i5 + i6 + i7 + i8', as: 'pct2' };
for (i = 1; i <= 3; i++) results['p' + i] = { is: 'i' + i + ' / book', as: 'pct2' };
Object.assign(results, {
  // Counting
  fc5: { is: 'five * (five - one)', as: 'int' },
  tc5: { is: 'five * (five - one) * (five - two)', as: 'int' },
  fc8: { is: 'eight * (eight - one)', as: 'int' },
  tc8: { is: 'eight * (eight - one) * (eight - two)', as: 'int' },
  five1: { is: 'five - one', as: 'int' },
  five2: { is: 'five - two', as: 'int' },
  eight1: { is: 'eight - one', as: 'int' },
  eight2: { is: 'eight - two', as: 'int' },
  // The first three in the betting, in that order
  rest1: { is: 'whole - p1', as: 'pct2' },
  rest2: { is: 'whole - p1 - p2', as: 'pct2' },
  c2: { is: 'p2 / rest1', as: 'pct2' },
  c3: { is: 'p3 / rest2', as: 'pct2' },
  tri: { is: 'p1 * c2 * c3', as: 'pct2' },
  fair: { is: 'whole / tri', as: 'countRound' },
  fair2: { is: 'whole / tri', as: 'dec2' },
  fcOrder: { is: 'p1 * c2', as: 'pct2' }
});

module.exports = {
  course: 'horse-racing',
  module: 9,
  title: 'Finishing orders',
  sub: 'Betting on the order horses finish in: straight, reverse and combination forecasts and tricasts, how many bets each one is, and a fair price for an exact order.',
  description: 'Forecasts and tricasts in horse racing: counting the bets in reverse and combination bets, and a fair tricast price on an invented race.',
  next: 'Next: Module 10, where bets on different races are joined together: doubles, trebles and the full-cover bets with names.',

  inputs: inputs,
  results: results,

  problem: [
    'You like five horses in an invented race and ask for a <strong>combination tricast</strong> on them at £1 a bet. The bookmaker asks for {{tc5}} pounds.',
    'Why so many? And in Module 2\'s invented race, what chance is there that the first three in the betting finish first, second and third, in that order?',
    'Section 1 counts the bets; section 2 prices the order.'
  ],
  one: 'A forecast or tricast names an exact order, so covering several runners means one bet for every order, and a fair price for one order comes from multiplying the chances of each place in turn.',
  outcomes: [
    'Say what straight, reverse and combination forecasts and tricasts are.',
    'Count the bets in a combination forecast or tricast.',
    'Work out the chance of an exact finishing order with the Harville model.',
    'Turn that chance into a fair price.'
  ],
  why: 'A combination bet multiplies the stake quickly, and the cost is easy to underestimate. The chance of an exact order is small, and seeing how small sets the price in context.',

  sections: [
    {
      title: 'Counting the orders',
      body: [
        { term: '<dfn>A forecast</dfn>: a bet on which two horses finish first and second, in order. <dfn>A tricast</dfn>: the same for the first three.' },
        'A <strong>straight</strong> forecast names one order: one bet. A <strong>reverse</strong> forecast covers two horses in either order: two bets. A <strong>combination</strong> covers every order of the horses you choose.',
        { box: 'example', tag: 'Worked example: counting combinations', body: [
          { mb: [
            'Forecast, {{five}} horses:',
            '  {{five}} × {{five1}} = {{fc5}} bets',
            'Tricast, {{five}} horses:',
            '  {{five}} × {{five1}} × {{five2}} = <span class="hl">{{tc5}}</span> bets',
            'Forecast, {{eight}} horses:',
            '  {{eight}} × {{eight1}} = {{fc8}} bets',
            'Tricast, {{eight}} horses:',
            '  {{eight}} × {{eight1}} × {{eight2}} = {{tc8}} bets'
          ] },
          { pln: 'Any of the chosen horses can be first; any of the rest second; any of the rest third. Five horses make {{tc5}} tricasts, so £1 a bet costs {{tc5}} pounds.' }
        ] },
        { box: 'think', body: [
          '"Five for first, four left for second, three left for third: five fours are twenty, times three is sixty."'
        ] },
        { box: 'trap', tag: 'Trap question: one bet?', body: [
          'A friend asks for a £5 reverse forecast and hands over £5. Is that the price?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: £10.</strong> A reverse forecast is two bets, one for each order, so £5 a bet is £10. Only one of the two can win.'
          ] } }
        ] },
        { recap: [
          'Straight: one order. Reverse: two. Combination: every order of the horses chosen.',
          'Combination tricast on {{five}}: {{tc5}} bets; forecast on {{eight}}: {{fc8}}; tricast on {{eight}}: {{tc8}}.'
        ] }
      ]
    },
    {
      title: 'A fair price for an exact order',
      body: [
        'Module 4\'s Harville model gives the chance of any order: the first place at its win chance, then each next place in proportion among the horses left. In the invented race the first three in the betting have fair chances of {{p1}}, {{p2}} and {{p3}}.',
        { box: 'example', tag: 'Worked example: the first three in the betting, in order', body: [
          { mb: [
            'Left after the favourite:',
            '  {{whole|pct0}} − {{p1}} = {{rest1}}',
            'Left after the first two:',
            '  {{rest1|pct3}} − {{p2|pct3}} = {{rest2}}',
            'Second, given the first:',
            '  {{p2|pct3}} ÷ {{rest1|pct3}} = {{c2}}',
            'Third, given the first two:',
            '  {{p3|pct3}} ÷ {{rest2|pct3}} = {{c3}}',
            'First two in order:',
            '  {{p1|pct3}} × {{c2|pct3}} = {{fcOrder}}',
            'All three in order:',
            '  {{fcOrder|pct3}} × {{c3|pct3}}',
            '  = <span class="hl">{{tri}}</span>',
            'Fair price:',
            '  {{whole}} ÷ {{tri|pct3}} = {{fair}}'
          ] },
          { pln: 'Even the three most likely horses finish in exactly that order only about {{tri}} of the time. A fair price for that tricast, with no margin, is about {{fair2}} in decimal.' }
        ] },
        { box: 'think', body: [
          '"A quarter for the favourite to win, a quarter of what\'s left for the second, a bit under a third of what\'s left for the third. Multiply."'
        ] },
        'Bookmakers settle tricasts by their own published method, not by this model, so the price you are paid can differ from a fair price either way. The model gives a yardstick, not the payout.',
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'How many bets is a combination tricast on {{five}} horses?',
              verdict: '{{tc5}}.',
              a: '{{five}} × {{five1}} × {{five2}} = {{tc5}}.',
              think: '"Five, then four, then three."'
            },
            {
              q: 'How many bets is a combination forecast on {{eight}} horses?',
              verdict: '{{fc8}}.',
              a: '{{eight}} × {{eight1}} = {{fc8}}.',
              think: '"Eight for first, seven for second."'
            },
            {
              q: 'In the invented race, what is the chance the favourite wins and the second favourite is second?',
              assumes: ['pricesOnly', 'harville'],
              verdict: '{{fcOrder}}.',
              a: 'Second, given the favourite won: {{p2|pct3}} ÷ {{rest1|pct3}} = {{c2}}. The order: {{p1|pct3}} × {{c2|pct3}} = {{fcOrder}}.',
              think: '"The favourite\'s chance, times the second favourite\'s share of what is left."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'a reverse forecast is one bet.', right: 'it is two: one for each order.' },
            { wrong: 'a combination tricast on five horses is fifteen bets.', right: 'it is {{five}} × {{five1}} × {{five2}} = {{tc5}}.' },
            { wrong: 'the chance of an order is the three win chances multiplied.', right: 'each later place is a share of the chances left: {{tri}} here.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Combination forecast on n:',
            '  n × (n − {{one}}) bets',
            'Combination tricast on n:',
            '  n × (n − {{one}}) × (n − {{two}})',
            'Reverse forecast: two bets',
            'Exact order (Harville):',
            '  first × (second ÷ left)',
            '  × (third ÷ left)',
            'Fair price = {{whole}} ÷ chance'
          ] }
        ] },
        { recap: [
          'An exact order\'s chance: each place\'s chance as a share of what is left, multiplied.',
          'The first three in the betting, in order: about {{tri}}, a fair price of about {{fair2}}.'
        ] }
      ]
    }
  ],

  tool: { name: 'tricast', intro: 'Type the runners\' prices and choose an order; it counts the bets in combination forecasts and tricasts, and gives the order\'s chance and fair price by the Harville model.' },

  practice: [
    { q: 'How many bets is a combination tricast on {{five}} horses?', answer: 'tc5', explain: '{{five}} × {{five1}} × {{five2}} = {{tc5}}.' },
    { q: 'How many bets is a combination tricast on {{eight}} horses?', answer: 'tc8', explain: '{{eight}} × {{eight1}} × {{eight2}} = {{tc8}}.' },
    { q: 'How many bets is a reverse forecast?', options: ['1', '2', '6'], answer: '2', explain: 'One for each order of the two horses.' },
    { q: 'If the favourite wins the invented race, what is the chance the second favourite is second?', assumes: ['pricesOnly', 'harville'], answer: 'c2', explain: '{{p2|pct3}} ÷ {{rest1|pct3}} = {{c2}}.' },
    { q: 'What is the chance the first three in the betting finish in that order?', assumes: ['pricesOnly', 'harville'], answer: 'tri', explain: 'First two in order: {{p1|pct3}} × {{c2|pct3}} = {{fcOrder}}. All three: {{fcOrder|pct3}} × {{c3|pct3}} = {{tri}}.' }
  ]
};
