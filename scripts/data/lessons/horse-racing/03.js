/* Horse Racing Maths, Module 3: Each-way bets.
 *
 * Content only; built by scripts/build-lessons.js into
 * academy/horse-racing/module-3/index.html. Started from Sports Betting
 * Module 5 (scripts/data/lessons/sports-betting/05.js) for its layout.
 *
 * Sources, cited in the page: Tattersalls Committee, Rules on Betting and
 * Racecourse Each Way Terms, Rule 3 (issued 1 January 2015, published by The
 * Jockey Club); Starting Price Regulatory Commission, Rules for Returning the
 * SP (from 1 May 2022), its table of customary each-way terms. Every race and
 * price is invented.
 */
'use strict';

var inputs = {
  unit: 5,
  // 10/1, a fifth the odds, three places
  n: 10, d: 1, fracNum: 1, fracDen: 5, places: 3,
  // A shorter horse at 4/1, same terms
  sn: 4, sd: 1,
  // A quarter the odds
  qNum: 1, qDen: 4,
  two: 2, whole: 1
};

var results = {
  staked:     { is: 'two * unit', as: 'gbpAbs', sign: 'positive' },
  // 10/1 at a fifth
  pNum:       { is: 'n * fracNum', as: 'int' },
  pDen:       { is: 'd * fracDen', as: 'int' },
  winProfit:  { is: 'unit * n / d', as: 'gbpAbs', sign: 'positive' },
  winRet:     { is: 'unit + winProfit', as: 'gbpAbs', sign: 'positive' },
  placeProfit: { is: 'unit * pNum / pDen', as: 'gbpAbs', sign: 'positive' },
  placeRet:   { is: 'unit + placeProfit', as: 'gbpAbs', sign: 'positive' },
  wonRet:     { is: 'winRet + placeRet', as: 'gbpAbs', sign: 'positive' },
  wonUp:      { is: 'wonRet - staked', as: 'gbpAbs', sign: 'positive' },
  placedUp:   { is: 'placeRet - staked', as: 'gbpAbs', sign: 'positive' },
  // 4/1 at a fifth
  spNum:      { is: 'sn * fracNum', as: 'int' },
  spDen:      { is: 'sd * fracDen', as: 'int' },
  sPlaceProfit: { is: 'unit * spNum / spDen', as: 'gbpAbs', sign: 'positive' },
  sPlaceRet:  { is: 'unit + sPlaceProfit', as: 'gbpAbs', sign: 'positive' },
  sLoss:      { is: 'staked - sPlaceRet', as: 'gbpAbs', sign: 'positive' },
  sNet:       { is: 'sPlaceRet - staked', as: 'gbpSigned' },
  // Break-even when placed: place odds of evens
  beFifth:    { is: 'fracDen / fracNum', as: 'int' },
  beQuarter:  { is: 'qDen / qNum', as: 'int' },
  bePlaceF:   { is: 'beFifth * fracNum / fracDen', as: 'int' },
  bePlaceQ:   { is: 'beQuarter * qNum / qDen', as: 'int' },
  beRetF:     { is: 'unit + unit * bePlaceF', as: 'gbpAbs', sign: 'positive' }
};

module.exports = {
  course: 'horse-racing',
  module: 3,
  title: 'Each-way bets',
  sub: 'One bet that is really two: the win part and the place part, the place terms that settle it, and when a placed horse loses you money.',
  description: 'Each-way bets on horse racing: the win and place parts, Tattersalls and off-course place terms, settling a bet, and the price where a place breaks even.',
  next: 'Next: Module 4, where we work out how likely a horse is to finish in the places, not just to win.',

  inputs: inputs,
  results: results,

  problem: [
    'You ask for <strong>{{unit|gbp}} each-way</strong> on a horse at <strong>{{n}}/{{d}}</strong> in an invented eight-runner race. The bookmaker takes {{staked}}, not {{unit|gbp}}.',
    'What do you get back if it wins? If it finishes third? And a friend says each-way "can\'t lose if it places": what happens if the same bet is on a {{sn}}/{{sd}} shot that finishes second?',
    'Section 2 settles the {{n}}/{{d}} bet; section 3 answers your friend.'
  ],
  one: 'An each-way bet is two equal bets, one to win and one to be placed, and the place part is paid at a fraction of the win price, so a placed horse can still lose you money.',
  outcomes: [
    'Say what an each-way bet costs and what its two parts are.',
    'Read the place terms for a race from its number of runners and whether it is a handicap.',
    'Settle an each-way bet when the horse wins, is placed or loses.',
    'Find the price at which a placed horse breaks even.'
  ],
  why: 'Each-way is the most common racing bet after a plain win bet, and it is easy to think it is safer than it is. The sums take a minute.',

  sections: [
    {
      title: 'Two bets in one',
      body: [
        { term: '<dfn>An each-way bet</dfn>: two bets of the same stake on one horse. The <strong>win part</strong> pays if it wins. The <strong>place part</strong> pays if it finishes in the places, first included.' },
        { mb: [
          'Staked:  {{two}} × {{unit|gbp}} = {{staked}}'
        ] },
        { pln: '"{{unit|gbp}} each-way" means {{unit|gbp}} on each part, so {{staked}} in all.' },
        { term: '<dfn>Place terms</dfn>: how many finishing places the place part pays on, and what fraction of the win odds it pays at, such as a fifth the odds, three places.' },
        'The place part\'s price is the win price\'s odds times that fraction. At a fifth the odds, {{n}}/{{d}} becomes:',
        { mb: [
          'Place odds:  {{n}}/{{d}} × {{fracNum}}/{{fracDen}}',
          '  = {{pNum}}/{{pDen}}'
        ] },
        { pln: 'The place part pays {{pNum}}/{{pDen}}: a fifth of the profit a winner pays, for a horse that finishes anywhere in the places.' },
        { recap: [
          'Each-way is two bets: {{unit|gbp}} each-way costs {{staked}}.',
          'The place part pays at a fraction of the win odds, over a set number of places.'
        ] }
      ]
    },
    {
      title: 'Place terms and settling a bet',
      body: [
        'Which terms apply depends on the number of runners and whether the race is a handicap. On the racecourse, Tattersalls\' rules set them; off the course, the terms most bookmakers use, which the Starting Price Regulatory Commission calls the customary terms, are the same except in handicaps of 16 to 21 runners.',
        { table: { head: ['Runners', 'On course (Tattersalls)', 'Off course (customary)'], rows: [
          ['Fewer than 5', 'Win only', 'Win only'],
          ['5 to 7', 'A quarter, 2 places', 'A quarter, 2 places'],
          ['8 or more', 'A fifth, 3 places', 'A fifth, 3 places'],
          ['Handicap, 12 to 15', 'A quarter, 3 places', 'A quarter, 3 places'],
          ['Handicap, 16 to 21', 'A fifth, 4 places', 'A quarter, 4 places'],
          ['Handicap, 22 or more', 'A quarter, 4 places', 'A quarter, 4 places']
        ] } },
        'On course, a bookmaker may offer a fifth the odds, two places, with 3 or 4 runners. A bookmaker can offer better terms, and must show any terms that differ from the rules. (Sources: Tattersalls Committee, <em>Rules on Betting and Racecourse Each Way Terms</em>, Rule 3, issued 1 January 2015, published by The Jockey Club; Starting Price Regulatory Commission, <em>Rules for Returning the SP</em>, table of customary each-way terms, from 1 May 2022.) Check the terms shown before you bet: these are the defaults, not a promise.',
        { box: 'example', tag: 'Worked example: {{unit|gbp}} each-way at {{n}}/{{d}}, a fifth, {{places}} places', body: [
          { mb: [
            'If it wins, both parts pay:',
            'Win:    {{unit|gbp}} × {{n}} ÷ {{d}} = {{winProfit}}',
            '  returns {{unit|gbp}} + {{winProfit}} = {{winRet}}',
            'Place:  {{unit|gbp}} × {{pNum}} ÷ {{pDen}} = {{placeProfit}}',
            '  returns {{unit|gbp}} + {{placeProfit}} = {{placeRet}}',
            'Total:  {{winRet}} + {{placeRet}} = <span class="hl">{{wonRet}}</span>',
            '',
            'If it is placed but does not win:',
            'Place part only:  <span class="hl">{{placeRet}}</span>'
          ] },
          { pln: 'A winner returns {{wonRet}} for {{staked}} staked, {{wonUp}} up. A horse placed second or third returns {{placeRet}}: {{placedUp}} up, because the win part is lost.' }
        ] },
        { box: 'think', body: [
          '"Ten to one, a fifth: the place part is two to one. Win: fifty plus five, and fifteen from the place. Placed: just the fifteen."'
        ] },
        { recap: [
          'The terms come from the field size and whether it is a handicap; on and off course differ only in handicaps of 16 to 21 runners.',
          'A winner collects both parts: {{wonRet}} here. A placed horse collects only the place part: {{placeRet}}.'
        ] }
      ]
    },
    {
      title: 'When a placed horse loses money',
      body: [
        { box: 'trap', tag: 'Trap question: can each-way lose if the horse places?', body: [
          'The same {{unit|gbp}} each-way, a fifth the odds, but on a {{sn}}/{{sd}} shot that finishes second. Your friend says each-way can\'t lose if it places. Is that right?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: you lose {{sLoss}}.</strong> The win part is lost, and the place part pays only a fifth of {{sn}}/{{sd}}.',
            { mb: [
              'Place odds:  {{sn}}/{{sd}} × {{fracNum}}/{{fracDen}}',
              '  = {{spNum}}/{{spDen}}',
              'Place:  {{unit|gbp}} × {{spNum}} ÷ {{spDen}} = {{sPlaceProfit}}',
              'Returns:  {{unit|gbp}} + {{sPlaceProfit}} = {{sPlaceRet}}',
              'Result:  {{sPlaceRet}} − {{staked}} = {{sNet}}'
            ] },
            { pln: 'You staked {{staked}} and got {{sPlaceRet}} back.' }
          ] } }
        ] },
        'A placed horse gets back the place stake plus the place winnings. That covers the whole {{staked}} only if the place winnings equal the stake lost on the win part: place odds of evens.',
        { box: 'example', tag: 'Worked example: the break-even price when placed', body: [
          { mb: [
            'Place odds of evens need:',
            'A fifth:    {{beFifth}}/{{whole}} × {{fracNum}}/{{fracDen}} = {{bePlaceF}}/{{whole}}',
            'A quarter:  {{beQuarter}}/{{whole}} × {{qNum}}/{{qDen}} = {{bePlaceQ}}/{{whole}}',
            '',
            'Placed at {{beFifth}}/{{whole}}, a fifth:',
            '  {{unit|gbp}} + {{unit|gbp}} × {{bePlaceF}} = {{beRetF}}'
          ] },
          { pln: 'Placed, the bet breaks even at {{beFifth}}/{{whole}} with a fifth the odds and at {{beQuarter}}/{{whole}} with a quarter. Shorter than that, a placed horse loses you money; longer, it makes some.' }
        ] },
        { box: 'think', body: [
          '"A fifth the odds: the place part pays evens at five to one. A quarter: at four to one. Below that, placing still costs me."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: '{{unit|gbp}} each-way at {{n}}/{{d}}, a fifth the odds, {{places}} places. The horse wins. What comes back?',
              verdict: '{{wonRet}}.',
              a: 'Win part: {{unit|gbp}} + {{winProfit}} = {{winRet}}. Place part: {{unit|gbp}} + {{placeProfit}} = {{placeRet}}. Total: {{winRet}} + {{placeRet}} = {{wonRet}}.',
              think: '"Both parts pay when it wins."'
            },
            {
              q: 'The same bet, but the horse finishes third. What comes back?',
              verdict: '{{placeRet}}.',
              a: 'Only the place part: {{unit|gbp}} + {{placeProfit}} = {{placeRet}}.',
              think: '"The win part is gone; the place part pays two to one."'
            },
            {
              q: 'With a quarter the odds, at what win price does a placed horse break even?',
              verdict: '{{beQuarter}}/{{whole}}.',
              a: 'The place part must pay evens: {{beQuarter}}/{{whole}} × {{qNum}}/{{qDen}} = {{bePlaceQ}}/{{whole}}.',
              think: '"A quarter of four to one is evens."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: '"{{unit|gbp}} each-way" costs {{unit|gbp}}.', right: 'it costs {{staked}}: {{unit|gbp}} on each part.' },
            { wrong: 'a placed horse always returns a profit.', right: 'at {{sn}}/{{sd}}, a fifth the odds, it returns {{sPlaceRet}} of {{staked}}.' },
            { wrong: 'assuming the terms are the same in every race.', right: 'they depend on the runners and the race type, and on course and off course can differ.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Each-way S: staked {{two}} × S',
            'Place odds = win odds × fraction',
            'Won:    both parts pay',
            'Placed: S + S × place odds',
            'Lost:   nothing back',
            '',
            'Placed breaks even at:',
            '  a fifth: {{beFifth}}/{{whole}}; a quarter: {{beQuarter}}/{{whole}}'
          ] }
        ] },
        { recap: [
          'A placed horse breaks even only when its place odds are evens.',
          'At a fifth the odds that is {{beFifth}}/{{whole}}; at a quarter, {{beQuarter}}/{{whole}}.'
        ] }
      ]
    }
  ],

  tool: { name: 'eachway', intro: 'Type a price, a stake each way, the number of runners and whether it is a handicap; choose the terms and where the horse finished, and it settles the bet.' },

  practice: [
    { q: 'What does {{unit|gbp}} each-way cost?', answer: 'staked', explain: '{{two}} × {{unit|gbp}} = {{staked}}.' },
    { q: '{{unit|gbp}} each-way at {{n}}/{{d}}, a fifth the odds. The horse wins. What comes back?', answer: 'wonRet', explain: 'Win part: {{unit|gbp}} + {{winProfit}} = {{winRet}}. Place part: {{unit|gbp}} + {{placeProfit}} = {{placeRet}}. Total: {{winRet}} + {{placeRet}} = {{wonRet}}.' },
    { q: 'The same bet. The horse finishes second. What comes back?', answer: 'placeRet', explain: 'Only the place part pays: {{unit|gbp}} + {{placeProfit}} = {{placeRet}}.' },
    { q: '{{unit|gbp}} each-way at {{sn}}/{{sd}}, a fifth the odds. The horse is placed. What comes back?', answer: 'sPlaceRet', explain: 'Place part: {{unit|gbp}} + {{sPlaceProfit}} = {{sPlaceRet}}, of {{staked}} staked.' },
    { q: 'An eight-runner race that is not a handicap. What are the usual place terms?', options: ['A quarter, 2 places', 'A fifth, 3 places', 'A quarter, 3 places', 'A quarter, 4 places'], answer: 'A fifth, 3 places', explain: 'Eight or more runners, not a handicap: a fifth the odds, three places, on and off the course.' },
    { q: 'An 18-runner handicap, betting off course. What are the customary place terms?', options: ['A fifth, 3 places', 'A fifth, 4 places', 'A quarter, 4 places'], answer: 'A quarter, 4 places', explain: 'Off course, handicaps of 16 or more runners are a quarter the odds, four places. On course, Tattersalls\' rules give a fifth, four places, for 16 to 21 runners.' },
    { q: 'With a fifth the odds, at what win price does a placed horse break even?', options: ['3/1', '4/1', '5/1', '6/1'], answer: '5/1', explain: 'The place part must pay evens: {{beFifth}}/{{whole}} × {{fracNum}}/{{fracDen}} = {{bePlaceF}}/{{whole}}.' }
  ]
};
