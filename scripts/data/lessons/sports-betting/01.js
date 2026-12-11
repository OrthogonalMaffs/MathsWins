/* Sports Betting Maths, Module 1: Odds and the probability inside them.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/sports-betting/module-1/index.html; the format and the teaching
 * standard are in .claude/rules/lesson-standard.md.
 *
 * Numbers: `inputs` are the facts of the examples. `results` are worked out by
 * the builder from the formula in `is` and shown in the format in `as`. In the
 * text, {{name}} prints a value and {{name|format}} prints it in another
 * format. No number is typed inside a maths box (`mb`): change an input here
 * and every box that uses it follows.
 *
 * The prices are examples chosen for the arithmetic, not quotes from any
 * bookmaker.
 */
'use strict';

var inputs = {
  stake: 10,
  // The opening problem: the same team at 11/4 with one bookmaker, 3.70 with another
  fNum: 11, fDen: 4, rival: 3.70,
  // Odds-on, a longshot, and a price that rounds
  onNum: 4, onDen: 6,
  fiveNum: 5, fiveDen: 1,
  tenNum: 10, tenDen: 11, nearly: 1.90,
  // Evens
  evNum: 1, evDen: 1,
  // One match, three prices
  home: 2.10, draw: 3.40, away: 3.60,
  whole: 1
};

var results = {
  // 11/4 on £10
  fProfit:   { is: 'stake * fNum / fDen', as: 'gbpAbs', sign: 'positive' },
  fReturns:  { is: 'stake + fProfit', as: 'gbpAbs', sign: 'positive' },
  fDec:      { is: 'fNum / fDen + whole', as: 'dec2', sign: 'positive' },
  fDecProfit: { is: 'fDec - whole', as: 'gbpAbs', sign: 'positive' },
  fImpl:     { is: 'fDen / (fNum + fDen)', as: 'pct1' },
  fImplDec:  { is: 'whole / fDec', as: 'pct1' },
  // 3.70 on £10
  rReturns:  { is: 'stake * rival', as: 'gbpAbs', sign: 'positive' },
  rProfit:   { is: 'rReturns - stake', as: 'gbpAbs', sign: 'positive' },
  rImpl:     { is: 'whole / rival', as: 'pct1' },
  better:    { is: 'fDec > rival', as: 'cmp' },
  gap:       { is: 'fReturns - rReturns', as: 'gbpAbs', sign: 'positive' },
  // Evens
  evDec:     { is: 'evNum / evDen + whole', as: 'dec2' },
  evImpl:    { is: 'evDen / (evNum + evDen)', as: 'pct1' },
  // 4/6
  onProfit:  { is: 'stake * onNum / onDen', as: 'gbpAbs', sign: 'positive' },
  onDec:     { is: 'onNum / onDen + whole', as: 'dec2' },
  onImpl:    { is: 'onDen / (onNum + onDen)', as: 'pct1' },
  // 5/1
  fiveDec:   { is: 'fiveNum / fiveDen + whole', as: 'dec2' },
  fiveReturns: { is: 'stake * fiveDec', as: 'gbpAbs', sign: 'positive' },
  fiveImpl:  { is: 'fiveDen / (fiveNum + fiveDen)', as: 'pct1' },
  fiveWrong: { is: 'fiveDen / fiveNum', as: 'pct1' },
  // 10/11
  tenDec:    { is: 'tenNum / tenDen + whole', as: 'dec3' },
  tenImpl:   { is: 'tenDen / (tenNum + tenDen)', as: 'pct1' },
  tenBigger: { is: 'tenDec > nearly', as: 'cmp' },
  // One match
  hImp:      { is: 'whole / home', as: 'pct1' },
  dImp:      { is: 'whole / draw', as: 'pct1' },
  aImp:      { is: 'whole / away', as: 'pct1' },
  book:      { is: 'hImp + dImp + aImp', as: 'pct1' },
  over:      { is: 'book - whole', as: 'pp1' }
};

module.exports = {
  course: 'sports-betting',
  module: 1,
  title: 'Reading the odds',
  sub: 'Odds and the probability inside them: what a price pays, how to switch between formats, and the chance every price contains.',
  description: 'Fractional and decimal odds, stakes, returns and profit, converting between formats, and the implied probability inside every betting price.',
  next: 'Next: Module 2, where the prices on one match add up to more than 100%, and that extra is how the bookmaker is paid.',

  inputs: inputs,
  results: results,

  problem: [
    'Two bookmakers price the same team to win the same match. One shows <strong>{{fNum}}/{{fDen}}</strong>. The other shows <strong>{{rival|dec2}}</strong>.',
    'You have {{stake|gbp}} to bet. Which price pays more if the team wins, and by how much? And what chance of winning does each price say the team has?',
    'They\'re written in two different languages, so you can\'t compare them by eye. By the end of this module you will, in a few seconds. (The answer is in section 4.)'
  ],
  one: 'Every price is a promise about what you\'re paid and a statement about how likely the bookmaker thinks the result is; turn both kinds of price into the same form and you can compare them.',
  outcomes: [
    'Work out the profit and the returns on a winning bet from fractional or decimal odds.',
    'Convert fractional odds to decimal odds and back, and say why the two sometimes disagree.',
    'Turn any price into the probability it implies.',
    'Compare prices quoted in different formats and say which pays more.'
  ],
  why: 'Every module after this one starts from these conversions. A price you can\'t read is a price you can\'t judge.',

  sections: [
    {
      title: 'Prices, stakes and returns',
      body: [
        'Betting has its own words. This module needs only a few, and each is defined before it\'s used.',
        { term: '<dfn>A stake</dfn>: the money you bet. If the bet loses, the bookmaker keeps it.' },
        { term: '<dfn>A price</dfn>, also called <strong>odds</strong>: how much a bookmaker will pay if your bet wins, for the amount you stake. UK bookmakers show prices in two formats, fractional and decimal, and many websites let you switch between them.' },
        { term: '<dfn>Returns</dfn>: everything you get back when a bet wins, your stake included. <strong>Profit</strong> is the returns minus the stake: what you\'re actually up.' },
        { box: 'met', body: [
          'You lend a friend £10 and they pay you back £12. You got £12 back, but you\'re only £2 better off. Returns are the £12; profit is the £2. Where the comparison stops: a friend pays you back whatever happens, but a losing bet returns nothing and the stake is gone.'
        ] },
        { recap: [
          'The stake is what you risk; the price says what a win pays.',
          'Returns include your stake; profit doesn\'t.'
        ] }
      ]
    },
    {
      title: 'Fractional and decimal odds',
      body: [
        { term: '<dfn>Fractional odds</dfn>, written like {{fNum}}/{{fDen}}: the profit you win for a stake. {{fNum}}/{{fDen}} means {{fNum|gbp}} profit for every {{fDen|gbp}} you stake, and your stake comes back as well.' },
        { box: 'example', tag: 'Worked example: £10 at fractional odds', body: [
          { mb: [
            'Profit:  {{stake|gbp}} × {{fNum}} ÷ {{fDen}} = {{fProfit}}',
            'Returns: {{stake|gbp}} + {{fProfit}} = <span class="hl">{{fReturns}}</span>'
          ] },
          { pln: 'Multiply the stake by the fraction to get the profit, then add the stake back to get what you collect.' }
        ] },
        { term: '<dfn>Decimal odds</dfn>, written like {{fDec}}: what you get back for each £1 staked, <em>including</em> the £1. Multiply your stake by the decimal price and you have your returns.' },
        { mb: [
          'Decimal = fraction + {{whole}}',
          '',
          '{{fNum}}/{{fDen}}:  {{fNum}} ÷ {{fDen}} + {{whole}} = <span class="hl">{{fDec}}</span>',
          'Returns: {{stake|gbp}} × {{fDec}} = {{fReturns}}'
        ] },
        { pln: 'The two formats describe the same bet. The "+ 1" is your stake coming back: fractional odds leave it out, decimal odds put it in.' },
        { box: 'trap', tag: 'Trap question', body: [
          'A price of {{fDec}} means you win {{fDec|gbpAbs}} for every £1 you bet. Right?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> {{fDec|gbpAbs}} is what comes back for each £1, and £1 of it was yours already. The profit is {{fDecProfit}} per £1. Reading a decimal price as profit makes every bet look one stake better than it is.'
          ] } }
        ] },
        { term: '<dfn>Evens</dfn>: a price that doubles your money, {{evNum}}/{{evDen}} or {{evDec}}. A price above evens (above {{evDec}} in decimal) is <strong>odds-against</strong>: a win pays more than you staked. A price below evens is <strong>odds-on</strong>: a win pays less than you staked.' },
        { box: 'example', tag: 'Worked example: an odds-on price', body: [
          { mb: [
            'Profit:  {{stake|gbp}} × {{onNum}} ÷ {{onDen}} = {{onProfit}}',
            'Decimal: {{onNum}} ÷ {{onDen}} + {{whole}} = <span class="hl">{{onDec}}</span>'
          ] },
          { pln: 'At {{onNum}}/{{onDen}} you risk {{stake|gbp}} to win {{onProfit}}. Odds-on bets pay less than the stake because the bookmaker thinks the result is more likely than not.' }
        ] },
        { wonder: {
          title: 'Why does {{tenNum}}/{{tenDen}} show as {{tenDec|dec2}} in decimal?',
          body: [
            { mb: [
              '{{tenNum}} ÷ {{tenDen}} + {{whole}} = {{tenDec}}'
            ] },
            { pln: 'Decimal prices are shown to two decimal places, so {{tenDec}} is written {{tenDec|dec2}}. Fractional prices are kept to familiar fractions, so a decimal price doesn\'t always have an exact fractional twin.' },
            'The two formats are rounded separately, so a price converted from one format to the other can differ in the last decimal place. The difference is rounding, not a different bet.'
          ]
        } },
        { box: 'one', body: ['Fractional odds give the profit; decimal odds give the returns. Decimal = fraction + 1.'] },
        { recap: [
          'Fractional {{fNum}}/{{fDen}}: {{fNum|gbp}} profit per {{fDen|gbp}} staked, plus the stake back.',
          'Decimal {{fDec}}: {{fDec|gbpAbs}} back per £1 staked, the £1 included.',
          'Evens is {{evNum}}/{{evDen}} or {{evDec}}. Below evens is odds-on; above is odds-against.'
        ] }
      ]
    },
    {
      title: 'The probability inside a price',
      body: [
        { term: '<dfn>Implied probability</dfn>: the chance of winning at which a price would exactly break even, so that over many bets you\'d get back what you staked, no more and no less.' },
        { box: 'met', body: [
          'Toss a fair coin with a friend: you each put in £1, and the winner takes £2. Your chance is one in two and you get back double your stake, so over many tosses you break even. That\'s a price of evens, and its implied probability is {{evImpl}}.'
        ] },
        { mb: [
          'From decimal odds:',
          '  implied = {{whole}} ÷ decimal',
          '{{fDec}}: {{whole}} ÷ {{fDec}} = <span class="hl">{{fImplDec}}</span>',
          '',
          'From fractional odds a/b:',
          '  implied = b ÷ (a + b)',
          '{{fNum}}/{{fDen}}: {{fDen}} ÷ ({{fNum}} + {{fDen}}) = <span class="hl">{{fImpl}}</span>'
        ] },
        { pln: 'Both routes give the same answer. A price of {{fNum}}/{{fDen}} breaks even if the bet wins about one time in four: {{fDen}} wins for every {{fNum}} losses.' },
        { box: 'think', body: [
          '"{{fNum}}/{{fDen}}. That\'s {{fNum}} losing for every {{fDen}} winning, so {{fDen}} out of {{fNum}} plus {{fDen}}: {{fDen}} out of fifteen. A bit over a quarter."'
        ] },
        { box: 'trap', tag: 'Trap question: what does {{fiveNum}}/{{fiveDen}} mean?', body: [
          'A friend says {{fiveNum}}/{{fiveDen}} means a one-in-five chance. Is that right?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: one in six.</strong> {{fiveNum}}/{{fiveDen}} means {{fiveNum}} losses for every {{fiveDen}} win, which is six bets in all.',
            { mb: [
              '{{fiveDen}} ÷ ({{fiveNum}} + {{fiveDen}}) = <span class="hl">{{fiveImpl}}</span>',
              'Not {{fiveDen}} ÷ {{fiveNum}} = {{fiveWrong}}'
            ] },
            { pln: 'The fraction compares losses with wins, not wins with all the bets. Add the two numbers to get the total.' }
          ] } }
        ] },
        { box: 'rule', tag: 'The rule: a price is the bookmaker\'s number, not the truth', body: [
          'Implied probability tells you what a price assumes. It isn\'t the true chance of the result, and on its own it doesn\'t tell you whether a bet is a good one. Here\'s one sign. Take the three prices on one football match, home win, draw and away win, and add up what they imply:'
        ] },
        { mb: [
          'Home {{home|dec2}}:  {{whole}} ÷ {{home|dec2}} = {{hImp}}',
          'Draw {{draw|dec2}}:  {{whole}} ÷ {{draw|dec2}} = {{dImp}}',
          'Away {{away|dec2}}:  {{whole}} ÷ {{away|dec2}} = {{aImp}}',
          'Total:  {{hImp}} + {{dImp}} + {{aImp}}',
          '      = <span class="hl">{{book}}</span>'
        ] },
        { pln: 'One of the three must happen, so the true chances add up to exactly 100%. These add up to {{book}}: taken together, the prices pay less than the true chances would justify. That extra {{over}} is how a bookmaker is paid, and it\'s the subject of Module 2.' },
        { recap: [
          'Implied probability = 1 ÷ decimal odds, or b ÷ (a + b) for fractional a/b.',
          '{{fiveNum}}/{{fiveDen}} is one in six, not one in five.',
          'A price\'s implied probability is the bookmaker\'s figure. On one match they add up to more than 100%.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          'Put both prices into decimal odds, then compare.',
          { mb: [
            '{{fNum}}/{{fDen}}:  {{fNum}} ÷ {{fDen}} + {{whole}} = {{fDec}}',
            '{{fDec}} {{better}} {{rival|dec2}}',
            '',
            'Returns on {{stake|gbp}}:',
            '  {{stake|gbp}} × {{fDec}} = {{fReturns}}',
            '  {{stake|gbp}} × {{rival|dec2}} = {{rReturns}}',
            'Difference: <span class="hl">{{gap}}</span>',
            '',
            'Implied:  {{fImplDec}} against {{rImpl}}'
          ] },
          { pln: '{{fNum}}/{{fDen}} is the bigger price: it returns {{gap}} more on a {{stake|gbp}} winner. The bigger price implies the smaller chance, {{fImplDec}} against {{rImpl}}, because a price that pays more is one that assumes the result is less likely.' }
        ] },
        { box: 'think', body: [
          '"{{fNum}} over {{fDen}} is two and three quarters, add one for the stake: {{fDec}}. That beats {{rival|dec2}}. On a tenner it\'s fifty pence more."'
        ] },
        'Which bookmaker to use, and whether to bet at all, are different questions. This module only tells you how to read the price. Whether a price is worth taking is Module 4.',
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'Convert {{onNum}}/{{onDen}} to decimal odds, and give its implied probability.',
              verdict: '{{onDec}}, and {{onImpl}}.',
              a: '{{onNum}} ÷ {{onDen}} + {{whole}} = {{onDec}}. Implied: {{onDen}} ÷ ({{onNum}} + {{onDen}}) = {{onImpl}}.',
              think: '"Four sixths is two thirds; add one. Six out of ten for the chance. Odds-on, so more than half: that fits."'
            },
            {
              q: 'You stake {{stake|gbp}} at {{fiveNum}}/{{fiveDen}} and the bet wins. What are your returns, and what chance did the price imply?',
              verdict: '{{fiveReturns}} back; {{fiveImpl}}.',
              a: 'Decimal: {{fiveNum}} ÷ {{fiveDen}} + {{whole}} = {{fiveDec}}. Returns: {{stake|gbp}} × {{fiveDec}} = {{fiveReturns}}. Implied: {{fiveDen}} ÷ ({{fiveNum}} + {{fiveDen}}) = {{fiveImpl}}.',
              think: '"Five to one: fifty profit plus my tenner back. One win in six bets."'
            },
            {
              q: 'Which is the bigger price: {{tenNum}}/{{tenDen}} or {{nearly|dec2}}?',
              verdict: '{{tenNum}}/{{tenDen}}, just.',
              a: '{{tenNum}} ÷ {{tenDen}} + {{whole}} = {{tenDec}}, and {{tenDec}} {{tenBigger}} {{nearly|dec2}}.',
              think: '"Ten elevenths is a shade under one, so a shade under two in decimal. Is it above {{nearly|dec2}}? Work it out to three places: yes."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'a decimal price is the profit per £1.', right: 'it\'s the returns per £1, the stake included. Profit is the price minus 1.' },
            { wrong: '{{fiveNum}}/{{fiveDen}} is a one-in-five chance ({{fiveWrong}}).', right: 'it\'s one in six: {{fiveDen}} ÷ ({{fiveNum}} + {{fiveDen}}) = {{fiveImpl}}.' },
            { wrong: 'comparing {{fNum}}/{{fDen}} with {{rival|dec2}} by eye.', right: 'convert to one format first: {{fDec}} against {{rival|dec2}}.' },
            { wrong: 'the implied probability is the real chance.', right: 'it\'s the bookmaker\'s figure; on one match they add up to more than 100%.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Fractional a/b: profit = stake × a ÷ b',
            'Returns = stake + profit',
            'Decimal = a ÷ b + {{whole}}',
            'Returns = stake × decimal',
            'Fraction = decimal − {{whole}}',
            '',
            'Implied probability:',
            '  {{whole}} ÷ decimal, or b ÷ (a + b)',
            '',
            'Evens: {{evNum}}/{{evDen}}, decimal {{evDec}}',
            '  implied {{evImpl|pct0}}',
            'Above {{evDec}}: odds-against',
            'Below {{evDec}}: odds-on'
          ] }
        ] },
        { recap: [
          'Fractional odds give the profit; decimal odds give the returns. Decimal = fraction + 1.',
          'Implied probability = 1 ÷ decimal odds.',
          'The opening problem: {{fNum}}/{{fDen}} is {{fDec}}, bigger than {{rival|dec2}}, and pays {{gap}} more on {{stake|gbp}}.'
        ] }
      ]
    }
  ],

  tool: { name: 'odds', intro: 'Type any price, fractional or decimal, and a stake; it gives the other format, the implied probability, and the profit and returns on a winning bet.' },

  practice: [
    { q: 'Convert {{fNum}}/{{fDen}} to decimal odds.', answer: 'fDec', explain: '{{fNum}} ÷ {{fDen}} + {{whole}} = {{fDec}}.' },
    { q: 'You stake {{stake|gbp}} at {{rival|dec2}} and win. What is your profit?', answer: 'rProfit', explain: 'Returns: {{stake|gbp}} × {{rival|dec2}} = {{rReturns}}. Profit: {{rReturns}} − {{stake|gbp}} = {{rProfit}}.' },
    { q: 'What probability does {{fNum}}/{{fDen}} imply?', answer: 'fImpl', explain: '{{fDen}} ÷ ({{fNum}} + {{fDen}}) = {{fImpl}}.' },
    { q: 'What probability does {{fiveNum}}/{{fiveDen}} imply?', answer: 'fiveImpl', explain: '{{fiveDen}} ÷ ({{fiveNum}} + {{fiveDen}}) = {{fiveImpl}}: one win for every {{fiveNum}} losses.' },
    { q: 'Convert {{onNum}}/{{onDen}} to decimal odds.', answer: 'onDec', explain: '{{onNum}} ÷ {{onDen}} + {{whole}} = {{onDec}}.' },
    { q: 'Which price pays more: {{fNum}}/{{fDen}} or {{rival|dec2}}?', options: ['11/4', '3.70', 'They pay the same'], answer: '11/4', explain: '{{fNum}} ÷ {{fDen}} + {{whole}} = {{fDec}}, and {{fDec}} {{better}} {{rival|dec2}}.' },
    { q: 'Home {{home|dec2}}, draw {{draw|dec2}}, away {{away|dec2}}. What do the three implied probabilities add up to?', answer: 'book', explain: '{{whole}} ÷ {{home|dec2}} + {{whole}} ÷ {{draw|dec2}} + {{whole}} ÷ {{away|dec2}} = {{hImp}} + {{dImp}} + {{aImp}} = {{book}}.' }
  ]
};
