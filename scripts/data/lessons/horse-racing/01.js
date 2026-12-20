/* Horse Racing Maths, Module 1: Reading the prices.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/horse-racing/module-1/index.html; the format and the teaching
 * standard are in .claude/rules/lesson-standard.md. Started from Sports
 * Betting Module 1 (scripts/data/lessons/sports-betting/01.js).
 *
 * Every race and price here is invented for the arithmetic; no real horse,
 * race or bookmaker is named.
 */
'use strict';

var inputs = {
  stake: 10,
  // The opening problem: two horses in an invented race
  aNum: 5, aDen: 2,
  bNum: 11, bDen: 4,
  // Odds-on
  onNum: 4, onDen: 6,
  // A longshot
  longNum: 20, longDen: 1,
  // Evens
  evNum: 1, evDen: 1,
  whole: 1
};

var results = {
  // 5/2
  aProfit:   { is: 'stake * aNum / aDen', as: 'gbpAbs', sign: 'positive' },
  aReturns:  { is: 'stake + aProfit', as: 'gbpAbs', sign: 'positive' },
  aDec:      { is: 'aNum / aDen + whole', as: 'dec2' },
  aImpl:     { is: 'aDen / (aNum + aDen)', as: 'pct2' },
  // 11/4
  bProfit:   { is: 'stake * bNum / bDen', as: 'gbpAbs', sign: 'positive' },
  bReturns:  { is: 'stake + bProfit', as: 'gbpAbs', sign: 'positive' },
  bDec:      { is: 'bNum / bDen + whole', as: 'dec2', sign: 'positive' },
  bDecProfit: { is: 'bDec - whole', as: 'gbpAbs', sign: 'positive' },
  bImpl:     { is: 'bDen / (bNum + bDen)', as: 'pct2' },
  bImplDec:  { is: 'whole / bDec', as: 'pct2' },
  bLonger:   { is: 'bDec > aDec', as: 'cmp' },
  gap:       { is: 'bReturns - aReturns', as: 'gbpAbs', sign: 'positive' },
  // 4/6
  onProfit:  { is: 'stake * onNum / onDen', as: 'gbpAbs', sign: 'positive' },
  onReturns: { is: 'stake + onProfit', as: 'gbpAbs', sign: 'positive' },
  onDec:     { is: 'onNum / onDen + whole', as: 'dec2' },
  onImpl:    { is: 'onDen / (onNum + onDen)', as: 'pct2' },
  // 20/1
  longDec:   { is: 'longNum / longDen + whole', as: 'dec2' },
  longReturns: { is: 'stake * longDec', as: 'gbpAbs', sign: 'positive' },
  longImpl:  { is: 'longDen / (longNum + longDen)', as: 'pct2' },
  longWrong: { is: 'longDen / longNum', as: 'pct2' },
  // Evens
  evDec:     { is: 'evNum / evDen + whole', as: 'dec2' },
  evImpl:    { is: 'evDen / (evNum + evDen)', as: 'pct0' }
};

module.exports = {
  course: 'horse-racing',
  module: 1,
  title: 'Reading the prices',
  sub: 'Fractional and decimal prices, what a winning bet returns, odds-on and odds-against, and the chance every price implies.',
  description: 'Fractional and decimal racing prices, the stake returned, odds-on and odds-against, and the chance of winning that every price implies.',
  next: 'Next: Module 2, where the prices of every runner in a race add up to more than 100%, and what that extra is.',

  inputs: inputs,
  results: results,

  problem: [
    'In an invented race, one horse is priced at <strong>{{aNum}}/{{aDen}}</strong> and another at <strong>{{bNum}}/{{bDen}}</strong>.',
    'A friend says the first pays more, because five is a smaller number than eleven and a smaller fraction must be the better deal. You have {{stake|gbp}} to bet. Which horse pays more if it wins, by how much, and what chance of winning does each price imply?',
    'By the end of this module you can answer that in a few seconds. (The answer is in section 4.)'
  ],
  one: 'A racing price tells you what a winner pays and the chance the price assumes; turn every price into the same form and you can compare any two.',
  outcomes: [
    'Work out the profit and the returns on a winning bet from a fractional or decimal price.',
    'Convert a fractional price to a decimal one and back.',
    'Say whether a price is odds-on or odds-against, and what that means for a winner.',
    'Turn any price into the chance of winning it implies.'
  ],
  why: 'Every module after this one starts from these conversions: the book on a race, each-way terms, Rule 4 and dead heats are all sums on prices.',

  sections: [
    {
      title: 'Prices, stakes and returns',
      body: [
        'Racing has its own words. This module needs only a few, and each is defined before it\'s used.',
        { term: '<dfn>A stake</dfn>: the money you bet. If the horse loses, the bookmaker keeps it.' },
        { term: '<dfn>A price</dfn>, also called <strong>odds</strong>: how much a bookmaker pays if your horse wins, for the amount you stake. British and Irish racing quotes prices as fractions, and many websites also show them as decimals.' },
        { term: '<dfn>Returns</dfn>: everything you get back when a bet wins, your stake included. <strong>Profit</strong> is the returns minus the stake.' },
        { box: 'met', body: [
          'Lend a friend £10 and get £12 back: £12 came back, but you\'re only £2 better off. Returns are the £12; profit is the £2. Where the comparison stops: a friend pays you back whatever happens, but a losing bet returns nothing.'
        ] },
        { recap: [
          'The stake is what you risk; the price says what a winner pays.',
          'Returns include your stake; profit doesn\'t.'
        ] }
      ]
    },
    {
      title: 'Fractional and decimal prices',
      body: [
        { term: '<dfn>A fractional price</dfn>, written like {{bNum}}/{{bDen}}: the profit for a stake. {{bNum}}/{{bDen}} means {{bNum|gbp}} profit for every {{bDen|gbp}} staked, and the stake comes back as well.' },
        { box: 'example', tag: 'Worked example: £10 at a fractional price', body: [
          { mb: [
            'Profit:  {{stake|gbp}} × {{bNum}} ÷ {{bDen}} = {{bProfit}}',
            'Returns: {{stake|gbp}} + {{bProfit}} = <span class="hl">{{bReturns}}</span>'
          ] },
          { pln: 'Multiply the stake by the fraction to get the profit, then add the stake back to get what you collect.' }
        ] },
        { term: '<dfn>A decimal price</dfn>, written like {{bDec}}: what comes back for each £1 staked, the £1 included. Multiply the stake by it and you have the returns.' },
        { mb: [
          'Decimal = fraction + {{whole}}',
          '',
          '{{bNum}}/{{bDen}}:  {{bNum}} ÷ {{bDen}} + {{whole}} = <span class="hl">{{bDec}}</span>',
          'Returns: {{stake|gbp}} × {{bDec}} = {{bReturns}}'
        ] },
        { pln: 'Both forms describe the same bet. The "+ 1" is the stake coming back: a fractional price leaves it out, a decimal price puts it in.' },
        { box: 'trap', tag: 'Trap question', body: [
          'A price of {{bDec}} means a £1 bet makes {{bDec|gbpAbs}} profit. Right?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> {{bDec|gbpAbs}} is what comes back for each £1, and £1 of it was yours already. The profit is {{bDecProfit}} per £1.'
          ] } }
        ] },
        { term: '<dfn>Evens</dfn>: a price that doubles your money, {{evNum}}/{{evDen}} or {{evDec}}. A price above evens is <strong>odds-against</strong>: a winner pays more than the stake. A price below evens is <strong>odds-on</strong>: a winner pays less than the stake.' },
        { box: 'example', tag: 'Worked example: an odds-on favourite', body: [
          { mb: [
            'Profit:  {{stake|gbp}} × {{onNum}} ÷ {{onDen}} = {{onProfit}}',
            'Returns: {{stake|gbp}} + {{onProfit}} = {{onReturns}}',
            'Decimal: {{onNum}} ÷ {{onDen}} + {{whole}} = <span class="hl">{{onDec}}</span>'
          ] },
          { pln: 'At {{onNum}}/{{onDen}} you risk {{stake|gbp}} to make {{onProfit}}. An odds-on price pays less than the stake because it assumes the horse is more likely to win than not.' }
        ] },
        { box: 'one', body: ['A fractional price gives the profit; a decimal price gives the returns. Decimal = fraction + 1.'] },
        { recap: [
          'Fractional {{bNum}}/{{bDen}}: {{bNum|gbp}} profit per {{bDen|gbp}} staked, plus the stake back.',
          'Decimal {{bDec}}: {{bDec|gbpAbs}} back per £1, the £1 included.',
          'Evens is {{evNum}}/{{evDen}} or {{evDec}}. Below evens is odds-on; above is odds-against.'
        ] }
      ]
    },
    {
      title: 'The chance inside a price',
      body: [
        { term: '<dfn>The implied chance</dfn> of a price: the chance of winning at which the price would exactly break even, so that over many bets you\'d get back what you staked, no more and no less.' },
        { mb: [
          'From a decimal price:',
          '  implied = {{whole}} ÷ decimal',
          '{{bDec}}: {{whole}} ÷ {{bDec}} = <span class="hl">{{bImplDec}}</span>',
          '',
          'From a fractional price a/b:',
          '  implied = b ÷ (a + b)',
          '{{bNum}}/{{bDen}}: {{bDen}} ÷ ({{bNum}} + {{bDen}})',
          '  = <span class="hl">{{bImpl}}</span>'
        ] },
        { pln: 'Both routes give the same answer. {{bNum}}/{{bDen}} breaks even if the horse wins {{bDen}} races in every {{bNum}} plus {{bDen}}.' },
        { box: 'think', body: [
          '"{{bNum}}/{{bDen}}: {{bNum}} losing for every {{bDen}} winning, so {{bDen}} out of fifteen. A bit over a quarter."'
        ] },
        { box: 'trap', tag: 'Trap question: what does {{longNum}}/{{longDen}} mean?', body: [
          'A friend says a {{longNum}}/{{longDen}} shot has a one-in-twenty chance. Is that what the price implies?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: one in twenty-one.</strong> {{longNum}}/{{longDen}} means {{longNum}} losses for every win, which is twenty-one races in all.',
            { mb: [
              '{{longDen}} ÷ ({{longNum}} + {{longDen}}) = <span class="hl">{{longImpl}}</span>',
              'Not {{longDen}} ÷ {{longNum}} = {{longWrong}}'
            ] },
            { pln: 'The fraction compares losses with wins. Add the two numbers to get the total.' }
          ] } }
        ] },
        { box: 'rule', tag: 'The rule: a price is the bookmaker\'s figure, not the truth', body: [
          'The implied chance tells you what a price assumes, not how likely the horse really is to win. Add up the implied chances of every runner in a race and they come to more than 100%: that is Module 2.'
        ] },
        { recap: [
          'Implied chance = 1 ÷ decimal price, or b ÷ (a + b) for a fraction a/b.',
          '{{longNum}}/{{longDen}} implies one in twenty-one, not one in twenty.',
          'An implied chance is the price\'s assumption, not the horse\'s true chance.'
        ] }
      ]
    },
    {
      title: 'Comparing two prices',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          'Put both prices into decimals, then compare.',
          { mb: [
            '{{aNum}}/{{aDen}}:  {{aNum}} ÷ {{aDen}} + {{whole}} = {{aDec}}',
            '{{bNum}}/{{bDen}}:  {{bNum}} ÷ {{bDen}} + {{whole}} = {{bDec}}',
            '{{bDec}} {{bLonger}} {{aDec}}',
            '',
            'Profit and returns on {{stake|gbp}}:',
            '  {{stake|gbp}} × {{aNum}} ÷ {{aDen}} = {{aProfit}}',
            '  {{stake|gbp}} × {{bNum}} ÷ {{bDen}} = {{bProfit}}',
            '  {{stake|gbp}} + {{aProfit}} = {{aReturns}}',
            '  {{stake|gbp}} + {{bProfit}} = {{bReturns}}',
            'Difference: <span class="hl">{{gap}}</span>',
            '',
            'Implied:  {{aImpl}} against {{bImpl}}'
          ] },
          { pln: '{{bNum}}/{{bDen}} is the longer price: it returns {{gap}} more on a {{stake|gbp}} winner. The longer price implies the smaller chance, {{bImpl}} against {{aImpl}}.' }
        ] },
        { box: 'think', body: [
          '"Five halves is two and a half; eleven quarters is two and three quarters. The second is bigger, so it pays more, by a quarter of the stake."'
        ] },
        'Which horse to back, and whether to bet at all, are different questions. This module only teaches how to read the price.',
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'Convert {{onNum}}/{{onDen}} to a decimal price, and give its implied chance.',
              verdict: '{{onDec}}, and {{onImpl}}.',
              a: '{{onNum}} ÷ {{onDen}} + {{whole}} = {{onDec}}. Implied: {{onDen}} ÷ ({{onNum}} + {{onDen}}) = {{onImpl}}.',
              think: '"Four sixths is two thirds; add one. Six out of ten for the chance. Odds-on, so more than half: that fits."'
            },
            {
              q: 'You stake {{stake|gbp}} on a {{longNum}}/{{longDen}} shot and it wins. What are your returns, and what chance did the price imply?',
              verdict: '{{longReturns}} back; {{longImpl}}.',
              a: 'Decimal: {{longNum}} ÷ {{longDen}} + {{whole}} = {{longDec}}. Returns: {{stake|gbp}} × {{longDec}} = {{longReturns}}. Implied: {{longDen}} ÷ ({{longNum}} + {{longDen}}) = {{longImpl}}.',
              think: '"Twenty to one: two hundred profit plus my tenner back. One win in twenty-one races."'
            },
            {
              q: 'Which is the longer price: {{aNum}}/{{aDen}} or {{bNum}}/{{bDen}}?',
              verdict: '{{bNum}}/{{bDen}}.',
              a: '{{bNum}} ÷ {{bDen}} + {{whole}} = {{bDec}}. {{aNum}} ÷ {{aDen}} + {{whole}} = {{aDec}}. So {{bDec}} {{bLonger}} {{aDec}}.',
              think: '"Turn both into decimals; the bigger decimal is the longer price."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'a decimal price is the profit per £1.', right: 'it\'s the returns per £1, the stake included. Profit is the price minus 1.' },
            { wrong: '{{longNum}}/{{longDen}} is a one-in-twenty chance ({{longWrong}}).', right: 'it implies one in twenty-one: {{longDen}} ÷ ({{longNum}} + {{longDen}}) = {{longImpl}}.' },
            { wrong: 'comparing {{aNum}}/{{aDen}} with {{bNum}}/{{bDen}} by the size of the numbers.', right: 'turn both into decimals first: {{aDec}} against {{bDec}}.' },
            { wrong: 'the implied chance is the horse\'s real chance.', right: 'it\'s what the price assumes; across a race they add up to more than 100%.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Fractional a/b: profit = stake × a ÷ b',
            'Returns = stake + profit',
            'Decimal = a ÷ b + {{whole}}',
            'Returns = stake × decimal',
            '',
            'Implied chance:',
            '  {{whole}} ÷ decimal, or b ÷ (a + b)',
            '',
            'Evens: {{evNum}}/{{evDen}}, decimal {{evDec}}',
            '  implied {{evImpl}}',
            'Above {{evDec}}: odds-against',
            'Below {{evDec}}: odds-on'
          ] }
        ] },
        { recap: [
          'A fractional price gives the profit; a decimal price gives the returns.',
          'Implied chance = 1 ÷ decimal price.',
          'The opening problem: {{bNum}}/{{bDen}} is {{bDec}}, longer than {{aDec}}, and pays {{gap}} more on {{stake|gbp}}.'
        ] }
      ]
    }
  ],

  tool: { name: 'rprice', intro: 'Type a price, fractional or decimal, and a stake; it gives the other form, the implied chance, and the profit and returns on a winner.' },

  practice: [
    { q: 'Convert {{bNum}}/{{bDen}} to a decimal price.', answer: 'bDec', explain: '{{bNum}} ÷ {{bDen}} + {{whole}} = {{bDec}}.' },
    { q: 'What chance does {{bNum}}/{{bDen}} imply?', answer: 'bImpl', explain: '{{bDen}} ÷ ({{bNum}} + {{bDen}}) = {{bImpl}}.' },
    { q: 'Convert {{onNum}}/{{onDen}} to a decimal price.', answer: 'onDec', explain: '{{onNum}} ÷ {{onDen}} + {{whole}} = {{onDec}}.' },
    { q: 'What chance does {{onNum}}/{{onDen}} imply?', answer: 'onImpl', explain: '{{onDen}} ÷ ({{onNum}} + {{onDen}}) = {{onImpl}}.' },
    { q: 'You stake {{stake|gbp}} at {{aNum}}/{{aDen}} and the horse wins. What is your profit?', answer: 'aProfit', explain: '{{stake|gbp}} × {{aNum}} ÷ {{aDen}} = {{aProfit}}.' },
    { q: 'What chance does {{longNum}}/{{longDen}} imply?', answer: 'longImpl', explain: '{{longDen}} ÷ ({{longNum}} + {{longDen}}) = {{longImpl}}: one win for every {{longNum}} losses.' },
    { q: 'Which pays more on a winner: {{aNum}}/{{aDen}} or {{bNum}}/{{bDen}}?', options: ['5/2', '11/4', 'They pay the same'], answer: '11/4', explain: '{{bNum}} ÷ {{bDen}} + {{whole}} = {{bDec}}, and {{bDec}} {{bLonger}} {{aDec}}.' },
    { q: 'Is {{onNum}}/{{onDen}} odds-on or odds-against?', options: ['Odds-on', 'Odds-against', 'Evens'], answer: 'Odds-on', explain: '{{onNum}} ÷ {{onDen}} + {{whole}} = {{onDec}}, below evens ({{evDec}}): a winner pays less than the stake.' }
  ]
};
