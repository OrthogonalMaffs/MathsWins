/* Sports Betting Maths, Module 2: The overround.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/sports-betting/module-2/index.html; the format and the teaching
 * standard are in .claude/rules/lesson-standard.md. Numbers work as in
 * Module 1: inputs are the facts, results are worked out by the builder, and
 * no number is typed inside a maths box.
 *
 * The prices are examples chosen for the arithmetic, not quotes from any
 * bookmaker. The duty figures are from GOV.UK, cited where they are used.
 */
'use strict';

var inputs = {
  // One match at one bookmaker (the match from Module 1)
  home: 2.10, draw: 3.40, away: 3.60,
  // Paid this much whichever result happens
  pay: 100,
  // A two-way market: both sides at the same price
  coin: 1.91,
  // The same match at two more bookmakers
  bHome: 2.05, bDraw: 3.30, bAway: 3.50,
  cHome: 2.00, cDraw: 3.20, cAway: 3.80,
  // A second two-way market, for Your turn
  qOne: 1.80, qTwo: 2.00,
  whole: 1,
  // General Betting Duty on remote betting (GOV.UK)
  dutyNow: 0.15, dutyNew: 0.25
};

var results = {
  hImp: { is: 'whole / home', as: 'pct1' },
  dImp: { is: 'whole / draw', as: 'pct1' },
  aImp: { is: 'whole / away', as: 'pct1' },
  book: { is: 'hImp + dImp + aImp', as: 'pct1' },
  over: { is: 'book - whole', as: 'pct1' },
  // Stakes that pay £100 whichever result happens
  hSt: { is: 'pay / home', as: 'gbpAbs', sign: 'positive' },
  dSt: { is: 'pay / draw', as: 'gbpAbs', sign: 'positive' },
  aSt: { is: 'pay / away', as: 'gbpAbs', sign: 'positive' },
  staked: { is: 'pay * book', as: 'gbpAbs', sign: 'positive' },
  kept: { is: 'staked - pay', as: 'gbpAbs', sign: 'positive' },
  share: { is: 'kept / staked', as: 'pct1' },
  marginOf: { is: 'over / book', as: 'pct1' },
  perPound: { is: 'whole / book', as: 'gbpAbs', sign: 'positive' },
  // Two-way market at 1.91 each side
  twoImp: { is: 'whole / coin', as: 'pct1' },
  twoBook: { is: 'twoImp + twoImp', as: 'pct1' },
  twoOver: { is: 'twoBook - whole', as: 'pct1' },
  twoMargin: { is: 'twoOver / twoBook', as: 'pct1' },
  // Bookmakers B and C, and the best price on each result
  bBook: { is: 'whole / bHome + whole / bDraw + whole / bAway', as: 'pct1' },
  cBook: { is: 'whole / cHome + whole / cDraw + whole / cAway', as: 'pct1' },
  cAImp: { is: 'whole / cAway', as: 'pct1' },
  bestBook: { is: 'whole / home + whole / draw + whole / cAway', as: 'pct1' },
  // Your turn: 1.80 and 2.00
  qImpOne: { is: 'whole / qOne', as: 'pct1' },
  qImpTwo: { is: 'whole / qTwo', as: 'pct1' },
  qBook: { is: 'qImpOne + qImpTwo', as: 'pct1' },
  qOver: { is: 'qBook - whole', as: 'pct1' },
  qMargin: { is: 'qOver / qBook', as: 'pct1' }
};

module.exports = {
  course: 'sports-betting',
  module: 2,
  title: 'The overround',
  sub: 'The overround and the bookmaker\'s margin: why the prices on one event add up to more than 100%, and what share of the money staked that keeps.',
  description: 'The book, the overround and the bookmaker\'s margin: why a market adds up to more than 100%, what a bookmaker keeps, and comparing bookmakers.',
  next: 'Next: Module 3, which takes the margin out of a set of prices to estimate the chances they really stand for, and asks whether the margin is spread evenly.',

  inputs: inputs,
  results: results,

  problem: [
    'One football match, three results: home win <strong>{{home|dec2}}</strong>, draw <strong>{{draw|dec2}}</strong>, away win <strong>{{away|dec2}}</strong>.',
    'Suppose you back all three, with stakes chosen so that you\'re paid {{pay|gbp}} whichever result happens. How much do you have to stake in all? And what share of it does the bookmaker keep?',
    'You can\'t lose the match, but you can still lose money. By the end of this module you\'ll know exactly how much, and why. (The answer is in section 4.)'
  ],
  one: 'The prices on every result of one event add up to more than 100%; that extra is the overround, and it\'s how a bookmaker is paid whichever result happens.',
  outcomes: [
    'Add up a market\'s implied probabilities to find its book and its overround.',
    'Work out the stakes that pay the same whichever result happens.',
    'Tell the overround from the margin, and work out the margin from the book.',
    'Compare the same market at different bookmakers.'
  ],
  why: 'Every price you\'ll ever see has this extra built in. Until you can measure it, you can\'t tell a price that charges you a little from one that charges you a lot.',

  sections: [
    {
      title: 'The book',
      body: [
        'In Module 1, the three prices on this match added up to more than 100%. This module starts there.',
        { term: '<dfn>A market</dfn>: all the results of one event a bookmaker offers prices on, such as home win, draw and away win. Exactly one of them happens.' },
        { term: '<dfn>The book</dfn> (or book percentage): the implied probabilities of every result in a market, added up.' },
        { mb: [
          'Home:  {{whole}} ÷ {{home|dec2}} = {{hImp}}',
          'Draw:  {{whole}} ÷ {{draw|dec2}} = {{dImp}}',
          'Away:  {{whole}} ÷ {{away|dec2}} = {{aImp}}',
          'Book:  {{hImp}} + {{dImp}} + {{aImp}}',
          '     = <span class="hl">{{book}}</span>'
        ] },
        { pln: 'One of the three results must happen, so their true chances add up to exactly 100%. The prices add up to {{book}}.' },
        { term: '<dfn>The overround</dfn>: how far the book goes over 100%.' },
        { mb: [
          'Overround = book − {{whole|pct0}}',
          '  {{book}} − {{whole|pct0}} = <span class="hl">{{over}}</span>'
        ] },
        { pln: 'Taken together, the prices pay less than the true chances would justify: added up, the shortfall is {{over}}. How it\'s shared out between the results is the question Module 3 takes up.' },
        { box: 'met', body: [
          'Toss a coin with a friend at evens: each side pays double. The two implied probabilities are 50% and 50%, a book of exactly 100%, so neither of you has the edge. A bookmaker offering the same coin wouldn\'t pay evens on both sides. Where the comparison stops: a coin\'s chances are known exactly; a football match\'s aren\'t.'
        ] },
        { box: 'example', tag: 'Worked example: a two-way market', body: [
          'A market with two results, each priced {{coin|dec2}}.',
          { mb: [
            'Book:  {{whole}} ÷ {{coin|dec2}} + {{whole}} ÷ {{coin|dec2}}',
            '     = {{twoBook}}',
            'Overround: <span class="hl">{{twoOver}}</span>'
          ] },
          { pln: 'At evens the book would be 100%. Shaving each side from 2.00 to {{coin|dec2}} adds {{twoOver}}.' }
        ] },
        { recap: [
          'The book is the implied probabilities of every result added up.',
          'A fair book is exactly 100%. The overround is how far over 100% it is.'
        ] }
      ]
    },
    {
      title: 'What the bookmaker keeps',
      body: [
        'To see what the overround costs, back every result so that you\'re paid the same whichever happens. To be paid {{pay|gbp}} on a result, you stake {{pay|gbp}} divided by its price.',
        { box: 'example', tag: 'Worked example: paid £100 whatever happens', body: [
          { mb: [
            'Home:  {{pay|gbp}} ÷ {{home|dec2}} = {{hSt}}',
            'Draw:  {{pay|gbp}} ÷ {{draw|dec2}} = {{dSt}}',
            'Away:  {{pay|gbp}} ÷ {{away|dec2}} = {{aSt}}',
            'Staked:  {{pay|gbp}} × {{book|pct2}}',
            '       = {{staked}}',
            '',
            'Kept:  {{staked}} − {{pay|gbp}} = <span class="hl">{{kept}}</span>'
          ] },
          { pln: 'Each stake is {{pay|gbp}} times that result\'s implied probability, so together they come to {{pay|gbp}} times the book. Whichever result happens, one of the three bets wins and pays {{pay|gbp}}. You staked {{staked}}, so the bookmaker keeps {{kept}}.' }
        ] },
        'The {{kept}} can be measured two ways. Against the {{pay|gbp}} paid out it\'s the overround, {{over}}. Against the {{staked}} staked, which is what you actually hand over, it\'s smaller:',
        { term: '<dfn>The margin</dfn>: the share of all the money staked that the bookmaker keeps, when the stakes are spread so that it pays out the same whichever result happens.' },
        { mb: [
          'Margin:  {{kept}} ÷ {{staked}} = <span class="hl">{{share}}</span>',
          '',
          'Straight from the book:',
          '  margin = overround ÷ book',
          '  {{over|pct2}} ÷ {{book|pct2}} = {{marginOf}}'
        ] },
        { pln: 'The overround is measured against what\'s paid out; the margin against what\'s staked. You stake more than is paid out, so the margin is always the smaller of the two.' },
        { box: 'trap', tag: 'Trap question', body: [
          'The book is {{book}}, so the bookmaker keeps {{over}} of every £1 staked. Right?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: {{share}}.</strong> The {{over}} is measured against the {{pay|gbp}} paid out. Of the {{staked}} staked, the bookmaker keeps {{kept}}, which is {{share}}. Mixing up the two is an easy slip, and it overstates what the bookmaker keeps.'
          ] } }
        ] },
        { wonder: {
          title: 'Does a bookmaker really keep {{share}} of everything?',
          body: [
            'Only on a market where the money comes in the way it did above: in proportion to the implied probabilities, so it pays out the same whichever result happens. That\'s called a balanced book.',
            'Real money doesn\'t arrive that neatly. If more is staked on the home win than the balance needs, the bookmaker does better than {{share}} if the away team wins and worse, possibly a loss, if the home team wins. The margin is what the prices are built to keep on a balanced book, not what any one match pays the bookmaker.'
          ]
        } },
        { box: 'one', body: ['Overround: the extra measured against the pay-out. Margin: the same extra measured against the stakes. Margin = overround ÷ book.'] },
        { recap: [
          'To be paid the same whatever happens, stake the pay-out divided by each price.',
          'The margin is what the bookmaker keeps of the stakes: {{kept}} of {{staked}}, or {{share}}.',
          'Margin = overround ÷ book, so it\'s always smaller than the overround.'
        ] }
      ]
    },
    {
      title: 'Comparing bookmakers',
      body: [
        'The same match is priced by many bookmakers, and they don\'t all charge the same. The book tells you which charges least.',
        { mb: [
          'A:  {{home|dec2}}, {{draw|dec2}}, {{away|dec2}}:  {{book}}',
          'B:  {{bHome|dec2}}, {{bDraw|dec2}}, {{bAway|dec2}}:  {{bBook}}',
          'C:  {{cHome|dec2}}, {{cDraw|dec2}}, {{cAway|dec2}}:  {{cBook}}'
        ] },
        { pln: 'Each book is worked out as in section 1. Bookmaker A\'s is the lowest: its prices, taken together, keep the least.' },
        'You don\'t have to take all three prices from one bookmaker. The best price on each result can come from a different one: here the home win and draw from A, the away win from C.',
        { mb: [
          'Best prices: {{home|dec2}}, {{draw|dec2}}, {{cAway|dec2}}',
          '{{whole}} ÷ {{home|dec2}} + {{whole}} ÷ {{draw|dec2}} + {{whole}} ÷ {{cAway|dec2}}',
          '  = <span class="hl">{{bestBook}}</span>'
        ] },
        { pln: 'Taking the best price on each result gives a book of {{bestBook}}, lower than any one bookmaker\'s. That\'s the arithmetic behind comparing prices: a bigger price on the same result always means less of the overround on that bet.' },
        { box: 'rule', tag: 'The rule: the overround is a cost, not a chance', body: [
          'A lower book doesn\'t make any result more likely. It only means that, at those prices, less is taken from whatever you stake. Whether a bet is worth making at all is the subject of Module 4.'
        ] },
        'Where the margin goes. Out of what it keeps, a UK bookmaker pays General Betting Duty, a tax on its profits from bets. From 1 April 2027 the rate on remote betting (online and by phone) rises from {{dutyNow|pct0}} to {{dutyNew|pct0}}, except for remote bets on UK horse racing; pool bets and spread bets are taxed separately and don\'t change. (Source: GOV.UK, <em>Gambling duty changes</em>, published 26 November 2025.) This course doesn\'t predict how prices will respond; the duty is a cost the bookmaker pays, not a number in any price.',
        { recap: [
          'The book compares bookmakers: the lower it is, the less is taken.',
          'The best price on each result, from wherever it is, gives the lowest book of all.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          'To be paid {{pay|gbp}} whichever result happens, stake {{pay|gbp}} divided by each price.',
          { mb: [
            'Staked:  {{pay|gbp}} × {{book|pct2}}',
            '       = {{staked}}',
            'Kept:  {{staked}} − {{pay|gbp}} = {{kept}}',
            'Margin:  {{kept}} ÷ {{staked}} = <span class="hl">{{share}}</span>'
          ] },
          { pln: 'You stake {{staked}} and get {{pay|gbp}} back whatever happens. The bookmaker keeps {{kept}}: {{share}} of what you staked, the margin. Against the pay-out it\'s {{over}}, the overround.' }
        ] },
        'The same margin shows up on single bets. If every price in a market were the true chance with the overround shared out in proportion, each £1 staked on any result would come back, on average over many bets, as {{whole}} ÷ {{book}} = {{perPound}}. Whether the overround really is shared out in proportion is the question Module 3 asks.',
        { box: 'think', body: [
          '"Add the three chances: a shade over a hundred and four. So the overround\'s about four point eight, and the margin\'s a bit less, about four and a half."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'A two-way market is priced {{qOne|dec2}} and {{qTwo|dec2}}. What are its book, overround and margin?',
              verdict: 'Book {{qBook}}, overround {{qOver}}, margin {{qMargin}}.',
              a: 'Book: {{whole}} ÷ {{qOne|dec2}} + {{whole}} ÷ {{qTwo|dec2}} = {{qBook}}. Overround: {{qBook}} − {{whole|pct0}} = {{qOver}}. Margin: {{qOver|pct2}} ÷ {{qBook|pct2}} = {{qMargin}}.',
              think: '"Two pays fifty per cent, one-eighty pays about fifty-six. A hundred and five and a half, so the margin\'s a bit over five."'
            },
            {
              q: 'Both sides of a market are priced {{coin|dec2}}. What share of the stakes does the bookmaker keep on a balanced book?',
              verdict: '{{twoMargin}}.',
              a: 'Book: {{whole}} ÷ {{coin|dec2}} + {{whole}} ÷ {{coin|dec2}} = {{twoBook}}. Margin: {{twoOver|pct2}} ÷ {{twoBook|pct2}} = {{twoMargin}}.',
              think: '"Each side is a bit over fifty-two. Book a hundred and four point seven, margin a touch under that four point seven."'
            },
            {
              q: 'Bookmaker C prices the match {{cHome|dec2}}, {{cDraw|dec2}}, {{cAway|dec2}}. Is its book higher or lower than bookmaker A\'s {{book}}?',
              verdict: 'Higher: {{cBook}}.',
              a: '{{whole}} ÷ {{cHome|dec2}} + {{whole}} ÷ {{cDraw|dec2}} + {{whole}} ÷ {{cAway|dec2}} = {{cBook}}, which is more than {{book}}.',
              think: '"Its away price is better, but the home win and draw are both shorter. Add them up rather than guess."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'the overround is what the bookmaker keeps of every £1 staked.', right: 'that\'s the margin, overround ÷ book: {{share}} here, not {{over}}.' },
            { wrong: 'backing every result guarantees a profit, or at least breaking even.', right: 'at one bookmaker it guarantees a loss of the margin: {{kept}} on {{staked}} here.' },
            { wrong: 'comparing bookmakers by one price.', right: 'compare the whole book; one better price can sit beside two worse ones.' },
            { wrong: 'a lower book makes a result more likely.', right: 'it only takes less from your stake. The chance of the result is the same.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Book = sum of {{whole}} ÷ decimal price',
            '       over every result',
            'Overround = book − {{whole|pct0}}',
            'Margin = overround ÷ book',
            '',
            'Paid P whatever happens:',
            '  stake on each = P ÷ its price',
            '  total staked = P × book',
            '',
            'Lower book: less taken.'
          ] }
        ] },
        { recap: [
          'The book adds up the implied probabilities; the overround is its excess over 100%.',
          'The margin is the share of the stakes kept on a balanced book: overround ÷ book.',
          'The opening problem: stake {{staked}} to be paid {{pay|gbp}}; the bookmaker keeps {{kept}}, {{share}}.'
        ] }
      ]
    }
  ],

  tool: { name: 'book', intro: 'Type the price of every result in one market, fractional or decimal; it gives the book, the overround, the margin, and the stakes that pay the same whichever result happens.' },

  practice: [
    { q: 'Home {{home|dec2}}, draw {{draw|dec2}}, away {{away|dec2}}. What is the book?', answer: 'book', explain: '{{hImp}} + {{dImp}} + {{aImp}} = {{book}}.' },
    { q: 'For the same match, what is the overround?', answer: 'over', explain: '{{book}} − {{whole|pct0}} = {{over}}.' },
    { q: 'For the same match, what is the margin?', answer: 'share', explain: '{{over|pct2}} ÷ {{book|pct2}} = {{marginOf}}, the same as {{kept}} ÷ {{staked}}.' },
    { q: 'How much must you stake on the draw at {{draw|dec2}} to be paid {{pay|gbp}} if it wins?', answer: 'dSt', explain: '{{pay|gbp}} ÷ {{draw|dec2}} = {{dSt}}.' },
    { q: 'Both sides of a market are priced {{coin|dec2}}. What is the book?', answer: 'twoBook', explain: '{{whole}} ÷ {{coin|dec2}} + {{whole}} ÷ {{coin|dec2}} = {{twoBook}}.' },
    { q: 'Which bookmaker has the lowest book: A ({{home|dec2}}, {{draw|dec2}}, {{away|dec2}}), B ({{bHome|dec2}}, {{bDraw|dec2}}, {{bAway|dec2}}) or C ({{cHome|dec2}}, {{cDraw|dec2}}, {{cAway|dec2}})?', options: ['A', 'B', 'C'], answer: 'A', explain: 'A: {{book}}; B: {{bBook}}; C: {{cBook}}.' },
    { q: 'Taking the best price on each result from A and C ({{home|dec2}}, {{draw|dec2}}, {{cAway|dec2}}), what is the book?', answer: 'bestBook', explain: '{{whole}} ÷ {{home|dec2}} + {{whole}} ÷ {{draw|dec2}} + {{whole}} ÷ {{cAway|dec2}} = {{bestBook}}.' }
  ]
};
