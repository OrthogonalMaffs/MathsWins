/* Sports Betting Maths, Module 11: Real or lucky?
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/sports-betting/module-11/index.html; the format and the teaching
 * standard are in .claude/rules/lesson-standard.md. Numbers work as in
 * Module 1.
 *
 * The record, prices and closing market are examples chosen for the
 * arithmetic. Chances of a record by luck use the normal approximation, which
 * scripts/test-betting-engine.js checks against simulated records.
 */
'use strict';

var inputs = {
  // A record: bets, average price, profit per £1 staked
  bets: 1000, price: 2.00, roi: 0.03,
  // A record at longer prices
  longPrice: 5.00,
  // Your turn: a bigger edge
  bigRoi: 0.06,
  // A closing market (home, draw, away) and the price you took on the home win
  cHome: 2.00, cDraw: 3.50, cAway: 4.00, taken: 2.20,
  two: 2,
  whole: 1
};

var results = {
  // How far luck moves profit per £1
  spread: { is: 'sqrt((price - whole) / bets)', as: 'pct1' },
  spreads: { is: 'roi / spread', as: 'dec2' },
  luck: { is: 'whole - phi(spreads)', as: 'pct0' },
  longSpread: { is: 'sqrt((longPrice - whole) / bets)', as: 'pct1' },
  // Bets needed for the edge to be two spreads above nothing
  need: { is: 'two * two * (price - whole) / (roi * roi)', as: 'countRound' },
  longNeed: { is: 'two * two * (longPrice - whole) / (roi * roi)', as: 'countRound' },
  bigNeed: { is: 'two * two * (price - whole) / (bigRoi * bigRoi)', as: 'countRound' },
  // Closing-line value
  cBook: { is: 'whole / cHome + whole / cDraw + whole / cAway', as: 'pct2' },
  cFair: { is: '(whole / cHome) / cBook', as: 'pct2' },
  clv: { is: 'taken * cFair - whole', as: 'pct1', sign: 'positive' },
  // Your turn: a record at the bigger edge after the same bets
  bigSpreads: { is: 'bigRoi / spread', as: 'dec2' },
  bigLuck: { is: 'whole - phi(bigSpreads)', as: 'pct1' }
};

module.exports = {
  course: 'sports-betting',
  module: 11,
  title: 'Real or lucky?',
  sub: 'Is the edge real? How far luck moves a betting record, how many bets a record needs before it means anything, and closing-line value.',
  description: 'How much luck moves a betting record, how many bets it takes to show an edge, the gambler\'s fallacy, and closing-line value.',
  next: 'Next: Module 12, on staking a fraction of Kelly, and staking several bets at once.',

  inputs: inputs,
  results: results,

  problem: [
    'After <strong>{{bets}}</strong> bets at an average price of <strong>{{price|dec2}}</strong>, you\'re {{roi|pct0}} up: each £1 staked has come back as £1 plus {{roi|pct0}}.',
    'Is that skill, or could bets with no edge at all have done it? And how many bets would it take to tell?',
    '(The answers are in section 4.)'
  ],
  one: 'Luck moves a record\'s profit per £1 by about the square root of (price − 1) ÷ bets, so a small edge needs thousands of bets to show; closing-line value gives evidence sooner, if the closing price is right.',
  outcomes: [
    'Work out how far luck alone moves the profit per £1 over a number of bets.',
    'Work out roughly how likely a record is from bets with no edge.',
    'Work out how many bets an edge needs before it stands out from luck.',
    'Work out closing-line value, and say what it assumes.'
  ],
  why: 'Every value bet rests on a chance you estimated (Module 4), and staking rests on it too (Module 10). A record is the only evidence of whether the estimates are any good, so it matters how much of a record is luck.',

  sections: [
    {
      title: 'How far luck moves a record',
      body: [
        { term: '<dfn>Profit per £1</dfn> (also called yield, or return on stake): total profit divided by total staked. {{roi|pct0}} means each £1 staked came back as £1 plus {{roi|pct0}}.' },
        { term: '<dfn>The spread</dfn> (a standard error): how far luck typically moves an average. About two records in three land within one spread of the true value, and about 95 in 100 within two.' },
        'Each £1 at price 2.00 comes back as £2 or nothing, so single bets swing a long way. Over many bets the swings partly cancel, and the spread of the average shrinks with the square root of the number of bets.',
        { mb: [
          'Spread of profit per £1, no edge:',
          '  square root of',
          '  (price − {{whole}}) ÷ bets',
          '',
          'At {{price|dec2}} over {{bets}} bets: {{spread}}',
          'At {{longPrice|dec2}} over {{bets}} bets: {{longSpread}}'
        ] },
        { pln: 'With no edge at all, {{bets}} bets at {{price|dec2}} typically land within about {{spread}} of breaking even, up or down. At {{longPrice|dec2}} the swings are bigger, {{longSpread}}, because each winner is a bigger, rarer pay-out.' },
        { box: 'met', body: [
          'Polls work the same way. A poll of 1,000 people is quoted as accurate to about 3 points either way, and four times as many people only halves that. Precision grows with the square root of the sample, not the sample.'
        ] },
        { recap: [
          'Spread of profit per £1 ≈ the square root of (price − 1) ÷ bets.',
          'Longer prices, bigger spread; four times the bets, half the spread.'
        ] }
      ]
    },
    {
      title: 'How many bets to tell',
      body: [
        'A record is evidence of an edge when it sits well above what luck alone does. Measured in spreads:',
        { mb: [
          'Spreads above nothing: {{spreads}}',
          '  (profit per pound ÷ spread)',
          'By luck alone, this or better:',
          '  about <span class="hl">{{luck}}</span>'
        ] },
        { pln: 'Bets with no edge would do this well about {{luck}} of the time. Being {{roi|pct0}} up after {{bets}} bets is real money, and still weak evidence.' },
        'To be about two spreads clear, which luck manages only about 2 times in 100, needs:',
        { mb: [
          'Bets needed:',
          '  {{two}} × {{two}} × ({{price|dec2}} − {{whole}})',
          '  ÷ ({{roi|pct0}} × {{roi|pct0}})',
          '  = <span class="hl">{{need}}</span>',
          'At {{longPrice|dec2}}: {{longNeed}}'
        ] },
        { pln: 'A {{roi|pct0}} edge at {{price|dec2}} needs about {{need}} bets to stand out; at {{longPrice|dec2}}, about {{longNeed}}. Halving the edge quadruples the bets.' },
        { term: '<dfn>The gambler\'s fallacy</dfn>: the belief that after a run of losses a win is due. Each bet\'s chance is the same whatever came before; a record doesn\'t "even out" by correcting itself, only by being diluted by more bets.' },
        { box: 'trap', tag: 'Trap question', body: [
          'After 8 losses in a row on bets that each win 50% of the time, the next one is more likely to win. Right?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> The next bet still wins 50% of the time. Eight losses in a row is rare looking forward from the start, about 1 in 256, but once they\'ve happened they don\'t change the next bet. Module 10\'s losing runs are why runs like this turn up in long seasons.'
          ] } }
        ] },
        { recap: [
          'Spreads above nothing = profit per £1 ÷ spread.',
          'Bets needed for two spreads ≈ 4 × (price − 1) ÷ edge².',
          'Past results don\'t change the next bet\'s chance.'
        ] }
      ]
    },
    {
      title: 'Closing-line value',
      body: [
        { term: '<dfn>The closing price</dfn>: the last price before a match starts. By then the market has had every piece of news, and every bettor\'s money, to move it.' },
        { term: '<dfn>Closing-line value</dfn>: what your bet is worth on the closing market\'s fair chance (its prices with the margin taken out, Module 3). Taking 2.20 on a side that closes at a fair price of 2.07 is value on that measure, whatever the result.' },
        { box: 'example', tag: 'Worked example: the price you took against the close', body: [
          { mb: [
            'Closing prices: {{cHome|dec2}}, {{cDraw|dec2}}, {{cAway|dec2}}',
            'Book: {{cBook}}',
            'Fair home chance:',
            '  ({{whole}} ÷ {{cHome|dec2}}) ÷ {{cBook|pct2}} = {{cFair}}',
            'You took {{taken|dec2}}:',
            '  {{taken|dec2}} × {{cFair|pct2}} − {{whole}} = <span class="hl">{{clv}}</span>'
          ] },
          { pln: 'On the closing market\'s chance, each £1 at {{taken|dec2}} was worth {{clv}} more than it cost. It doesn\'t wait for the result, so the luck of the results doesn\'t move it, and a few hundred bets say more than a few hundred results would.' }
        ] },
        { box: 'rule', tag: 'What the research found', body: [
          'Market prices are good forecasts, but not perfect ones. Across 5,478 matches in the top five European leagues, prices on a betting exchange forecast results better than bookmakers\' prices (Franck, Verbeek and Nüesch, <em>International Journal of Forecasting</em>, 2010). In 3,681 baseball games, prices were mostly reliable but didn\'t always improve as the start got closer, and tended to overreact to news (Simon, <em>Management Science</em>, 2024).'
        ] },
        { wonder: {
          title: 'So is beating the closing price proof of an edge?',
          body: [
            'Not proof. It assumes the closing price is the best estimate there is, and the research says that\'s usually close but not always true. It\'s quicker evidence than results, not a replacement for them: a record that beats the close and makes money is stronger than either alone.'
          ]
        } },
        { box: 'one', body: ['Luck moves profit per £1 by about the square root of (price − 1) ÷ bets; a small edge needs thousands of bets to show, and beating the closing price is quicker evidence, as good as the closing price itself.'] },
        { recap: [
          'Closing-line value = your price × the closing fair chance − 1.',
          'It\'s evidence without waiting for results, if the close is a good estimate.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Spread at {{price|dec2}} over {{bets}} bets: {{spread}}',
            'Spreads above nothing: {{spreads}}',
            'Chance by luck: about <span class="hl">{{luck}}</span>',
            '',
            'Bets to be two spreads clear:',
            '  about <span class="hl">{{need}}</span>'
          ] },
          { pln: 'Bets with no edge would show a record this good about {{luck}} of the time, so {{bets}} bets can\'t tell skill from luck here. A real {{roi|pct0}} edge at these prices needs about {{need}} bets to stand clear. Closing-line value is a quicker check, as far as the closing price can be trusted.' }
        ] },
        { box: 'think', body: [
          '"Evens, a thousand bets: the square root of one over a thousand, about three per cent. Three up is one spread. One spread happens by luck about one time in six."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'You\'re {{bigRoi|pct0}} up after {{bets}} bets at {{price|dec2}}. Roughly how likely is that by luck alone?',
              verdict: 'About {{bigLuck}}.',
              a: '{{bigRoi|pct0}} divided by the spread of {{spread}} is {{bigSpreads}} spreads; luck does that well about {{bigLuck}} of the time.',
              think: '"Twice the edge, twice as many spreads: nearly two. That\'s about one in thirty-five."'
            },
            {
              q: 'How many bets does a {{bigRoi|pct0}} edge at {{price|dec2}} need to be two spreads clear?',
              verdict: 'About {{bigNeed}}.',
              a: '{{two}} × {{two}} × ({{price|dec2}} − {{whole}}) ÷ ({{bigRoi|pct0}} × {{bigRoi|pct0}}) = {{bigNeed}}.',
              think: '"Double the edge, a quarter of the bets."'
            },
            {
              q: 'You backed the home side at {{taken|dec2}}; the closing prices were {{cHome|dec2}}, {{cDraw|dec2}} and {{cAway|dec2}}, and the home side lost. Was the bet worse than you thought?',
              verdict: 'No: on the closing market it was worth {{clv}} per £1.',
              a: 'Closing-line value doesn\'t depend on the result: {{taken|dec2}} × {{cFair|pct2}} − {{whole}} = {{clv}}. One loss says almost nothing.',
              think: '"Above the closing fair price is above it, win or lose."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'treating a profitable few hundred bets as proof of an edge.', right: 'here {{bets}} bets {{roi|pct0}} up happens by luck about {{luck}} of the time.' },
            { wrong: 'expecting a win after a losing run.', right: 'each bet\'s chance is the same whatever came before.' },
            { wrong: 'judging long-price bets on as few bets as short-price ones.', right: 'the spread grows with the price: {{longSpread}} at {{longPrice|dec2}} against {{spread}} at {{price|dec2}}.' },
            { wrong: 'treating closing-line value as proof.', right: 'it\'s only as good as the closing price, which is good but not perfect.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Spread of profit per £1:',
            '  square root of',
            '  (price − {{whole}}) ÷ bets',
            'Spreads = profit per pound ÷ spread',
            'Bets for two spreads:',
            '  {{two}} × {{two}} × (price − {{whole}}) ÷ edge²',
            '',
            'Closing-line value =',
            '  your price × closing fair − {{whole}}'
          ] }
        ] },
        { recap: [
          'Luck\'s spread shrinks with the square root of the bets and grows with the price.',
          'Small edges need thousands of bets to show.',
          'The opening problem: one spread up, about {{luck}} by luck; about {{need}} bets to tell.'
        ] }
      ]
    }
  ],

  tool: { name: 'record', intro: 'Type how many bets, their average price and the profit per £1; it gives the spread luck alone produces, how likely the record is with no edge, and how many bets this edge needs to stand out.' },

  practice: [
    { q: 'What is the spread of profit per £1 over {{bets}} bets at {{price|dec2}} with no edge?', answer: 'spread', explain: 'The square root of ({{price|dec2}} − {{whole}}) ÷ {{bets}}: {{spread}}.' },
    { q: 'And at {{longPrice|dec2}}?', answer: 'longSpread', explain: 'The square root of ({{longPrice|dec2}} − {{whole}}) ÷ {{bets}}: {{longSpread}}.' },
    { q: 'A record is {{roi|pct0}} up after {{bets}} bets at {{price|dec2}}. How many spreads is that above nothing?', answer: 'spreads', explain: '{{roi|pct0}} divided by the spread of {{spread}}: {{spreads}} spreads.' },
    { q: 'How many bets does a {{roi|pct0}} edge at {{longPrice|dec2}} need to be two spreads clear?', answer: 'longNeed', explain: '{{two}} × {{two}} × ({{longPrice|dec2}} − {{whole}}) ÷ ({{roi|pct0}} × {{roi|pct0}}) = {{longNeed}}.' },
    { q: 'What is the closing market\'s fair chance of a home win, with closing prices {{cHome|dec2}}, {{cDraw|dec2}} and {{cAway|dec2}}?', answer: 'cFair', explain: '({{whole}} ÷ {{cHome|dec2}}) ÷ {{cBook|pct2}} = {{cFair}}.' },
    { q: 'You took {{taken|dec2}} on the home win. What is the closing-line value per £1?', answer: 'clv', explain: '{{taken|dec2}} × {{cFair|pct2}} − {{whole}} = {{clv}}.' },
    { q: 'A bet that wins half the time has lost six times in a row. What is the chance it wins next time?', options: ['50%', 'More than 50%', 'Less than 50%'], answer: '50%', explain: 'Each bet\'s chance is the same whatever came before: the gambler\'s fallacy is expecting the record to correct itself.' }
  ]
};
