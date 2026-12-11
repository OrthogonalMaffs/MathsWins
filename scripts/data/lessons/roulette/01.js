/* Roulette, Module 1: the wheel.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/roulette/module-1/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * The bets and payouts are the standard ones on European (single-zero) and
 * American (double-zero) wheels.
 */
'use strict';

var inputs = {
  pockets: 37, americanPockets: 38,
  stake: 10, hundred: 100,
  straightPay: 35, evenPay: 1, dozen: 12, dozenPay: 2, cover35: 35,
  whole: 1, two: 2, three: 3, five: 5, fivePay: 6
};

var results = {
  straightBack: { is: 'straightPay + whole', as: 'int' },
  // Half of the numbers 1 to 36 are red
  red: { is: '(pockets - whole) / two', as: 'int' },
  pStraight: { is: 'whole / pockets', as: 'pct2' },
  pRed:      { is: 'red / pockets', as: 'pct2' },
  pDozen:    { is: 'dozen / pockets', as: 'pct2' },
  backStraight: { is: 'stake * straightBack / pockets', as: 'gbpAbs', sign: 'positive' },
  lossStraight: { is: 'stake - backStraight', as: 'gbpAbs', sign: 'positive' },
  backRed:   { is: 'stake * red * two / pockets', as: 'gbpAbs', sign: 'positive' },
  lossRed:   { is: 'stake - backRed', as: 'gbpAbs', sign: 'positive' },
  zeroPlus:  { is: 'pockets - straightBack', as: 'int' },
  edge:      { is: 'zeroPlus / pockets', as: 'pct2' },
  per100:    { is: 'hundred * edge', as: 'gbpAbs', sign: 'positive' },
  americanKept: { is: 'americanPockets - straightBack', as: 'int' },
  americanEdge: { is: 'americanKept / americanPockets', as: 'pct2' },
  fiveKept:  { is: 'americanPockets - (fivePay + whole) * five', as: 'int' },
  fiveEdge:  { is: 'fiveKept / americanPockets', as: 'pct2' },
  p35:       { is: 'cover35 / pockets', as: 'pct1' }
};

module.exports = {
  course: 'roulette',
  module: 1,
  title: 'The wheel',
  sub: 'Every bet on the wheel, its chance, what it pays, and the edge: the same on every bet, and why.',
  description: 'Every roulette bet\'s chance and payout, what each gives back on average, and why every bet on a European wheel has the same 2.70% edge.',
  next: 'Next: Module 2, the Martingale: doubling after every loss, and what it really does to your chances and your losses.',

  inputs: inputs,
  results: results,

  problem: [
    'A single number pays 35 to 1. Red pays 1 to 1. A dozen pays 2 to 1. Some bets win often and pay little; some win rarely and pay a lot.',
    'Is any bet on the wheel better value than the others? And does covering lots of numbers at once help?',
    'By the end of this module you\'ll be able to work out what any bet gives back on average. (The answers are in section 4.)'
  ],
  one: 'Every bet on a European wheel is paid as if the zero weren\'t there, so every bet, and every mix of bets, gives back 36 parts in 37 on average.',
  outcomes: [
    'Work out the chance of any roulette bet winning.',
    'Work out what a bet gives back on average, and its edge.',
    'Explain why every European bet has the same edge, and why combining bets doesn\'t change it.',
    'Compare the European and American wheels.'
  ],
  why: 'Every system, every session and every strategy in this course rests on one number: the share of each stake the wheel keeps on average. Once you can work it out for any bet, no claim about roulette can hide from you.',

  sections: [
    {
      title: 'The wheel and its bets',
      body: [
        'A European wheel has {{pockets}} pockets: the numbers 1 to 36, half red and half black, and a green zero. Each spin the ball lands in one pocket, each equally likely.',
        { term: '<dfn>Pays 35 to 1</dfn>: a winning bet gets 35 times the stake as winnings, and the stake back. A £1 bet that wins at 35 to 1 returns £36.' },
        { table: {
          head: ['Bet', 'Numbers', 'Pays', 'Chance'],
          numeric: [1, 2, 3],
          rows: [
            ['Straight up', '1', '35 to 1', '{{pStraight}}'],
            ['Split', '2', '17 to 1', ''],
            ['Street', '3', '11 to 1', ''],
            ['Corner', '4', '8 to 1', ''],
            ['Six line', '6', '5 to 1', ''],
            ['Dozen or column', '{{dozen}}', '{{dozenPay}} to 1', '{{pDozen}}'],
            ['Red, black, odd, even, high, low', '{{red}}', '{{evenPay}} to 1', '{{pRed}}']
          ]
        } },
        { pln: 'A bet\'s chance is the numbers it covers out of {{pockets}}. Red covers {{red}}: {{red}} ÷ {{pockets}} = {{pRed}}, a little under half, because the zero is neither red nor black.' },
        { recap: [
          '{{pockets}} pockets: 1 to 36 and a zero.',
          'A bet\'s chance: the numbers it covers ÷ {{pockets}}.'
        ] }
      ]
    },
    {
      title: 'What a bet gives back',
      body: [
        { term: '<dfn>The edge</dfn>: the share of every stake a game keeps on average. If £10 bets give back £9.73 on average, the edge is the £0.27 kept, as a share of the £10.' },
        'Over many spins, a bet gives back its return when it wins, times how often it wins. Work it out for a straight-up bet: it wins 1 spin in {{pockets}} and returns {{straightBack}} times the stake.',
        { box: 'example', tag: 'Worked example: £10 on one number', body: [
          { mb: [
            'Back on average:',
            '  {{stake|gbp}} × {{straightBack}} ÷ {{pockets}}',
            '= {{backStraight}}',
            'Loss: {{stake|gbp}} − {{backStraight}}',
            '= <span class="hl">{{lossStraight}}</span>',
            'Edge: {{zeroPlus}} ÷ {{pockets}} = {{edge}}'
          ] },
          { pln: 'A £10 bet on one number gives back {{backStraight}} on average and loses {{lossStraight}}: an edge of {{edge}}, or {{per100}} for every £100 staked.' }
        ] },
        { box: 'example', tag: 'Worked example: £10 on red', body: [
          { mb: [
            'Back on average:',
            '  {{stake|gbp}} × {{red}} × {{two}} ÷ {{pockets}}',
            '= {{backRed}}',
            'Loss: {{stake|gbp}} − {{backRed}}',
            '= <span class="hl">{{lossRed}}</span>'
          ] },
          { pln: 'Red wins far more often and pays far less, and gives back exactly the same on average: {{backRed}} for every £10.' }
        ] },
        { box: 'think', body: [
          '"One number: thirty-six back, one time in thirty-seven. Red: two back, eighteen times in thirty-seven, which is thirty-six in thirty-seven again. Same."'
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'A single number pays 35 to 1. That\'s a huge payout: isn\'t it better value than red?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> It pays a lot because it wins rarely. On average it gives back {{backStraight}} for every £10, exactly as red does. It is only riskier: most spins lose, and a few win big.'
          ] } }
        ] },
        { recap: [
          'Back on average: stake × return × chance.',
          'A £10 bet on one number or on red gives back {{backStraight}}; the edge is {{edge}}.'
        ] }
      ]
    },
    {
      title: 'Why every bet has the same edge',
      body: [
        'Look at what each bet returns. A straight-up bet returns {{straightBack}} times the stake: the fair return if there were only {{straightBack}} pockets. Red returns {{two}} times the stake: fair if 18 of 36 pockets were red. Every bet is paid as if the zero weren\'t there.',
        { mb: [
          'Pockets paid for: {{straightBack}}',
          'Pockets on the wheel: {{pockets}}',
          'Kept: {{pockets}} − {{straightBack}} = {{zeroPlus}}',
          'Edge: {{zeroPlus}} ÷ {{pockets}} = {{edge}}'
        ] },
        { pln: 'Every bet gives back {{straightBack}} parts in {{pockets}} on average. The one part kept, the zero, is the edge, {{edge}}, whichever bet you make.' },
        { box: 'trap', tag: 'Trap question', body: [
          'If you cover {{cover35}} numbers with single-number bets, you win {{p35}} of spins. Surely that beats the wheel?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> Each of those bets gives back {{straightBack}} parts in {{pockets}} on average, so all {{cover35}} together do too. You win most spins, by a little, and the spins you lose cost {{cover35}} stakes at once. Averages add: a mix of bets has the same edge as each bet in it.'
          ] } }
        ] },
        { term: '<dfn>The American wheel</dfn>: a wheel with two zeros, 0 and 00, and {{americanPockets}} pockets, paying the same odds as a European wheel.' },
        'On an American wheel each bet is still paid for 36 pockets, so it keeps {{americanKept}} parts in {{americanPockets}}: an edge of {{americanEdge}}. One bet is worse still: the five-number bet on 0, 00, 1, 2 and 3 pays 6 to 1, which is fair for 35 pockets, so it keeps {{fiveKept}} in {{americanPockets}}, {{fiveEdge}}.',
        { recap: [
          'Every bet is paid as if there were 36 pockets; the zero is the edge.',
          'European: {{edge}} on every bet. American: {{americanEdge}}, and {{fiveEdge}} on the five-number bet.',
          'Combining bets never changes the edge: averages add.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'One number: {{stake|gbp}} gives back {{backStraight}}',
            'Red: {{stake|gbp}} gives back {{backRed}}',
            'Edge on every bet: {{edge}}'
          ] },
          { pln: 'No bet on a European wheel is better value than another: each gives back the same on average, and so does any mix of them. Bets differ only in how often they win and how much they pay. On an American wheel the edge is {{americanEdge}}, nearly twice as much.' }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What is the chance of a dozen bet winning on a European wheel?',
              verdict: '{{pDozen}}.',
              a: '{{dozen}} ÷ {{pockets}} = {{pDozen}}.',
              think: '"Twelve numbers out of thirty-seven: about a third."'
            },
            {
              q: 'You bet {{stake|gbp}} on red. What does it give back on average?',
              verdict: '{{backRed}}.',
              a: 'It returns {{two}} times the stake {{red}} times in {{pockets}}: {{stake|gbp}} × {{red}} × {{two}} ÷ {{pockets}} = {{backRed}}.',
              think: '"Thirty-six in thirty-seven of ten pounds."'
            },
            {
              q: 'What is the edge on an American wheel?',
              verdict: '{{americanEdge}}.',
              a: 'Each bet is paid for {{straightBack}} pockets of {{americanPockets}}, so {{americanKept}} are kept: {{americanKept}} ÷ {{americanPockets}} = {{americanEdge}}.',
              think: '"Two zeros, two pockets kept."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'a big payout means better value.', right: 'a single number gives back the same on average as red: {{backStraight}} per £10.' },
            { wrong: 'covering more numbers beats the wheel.', right: 'averages add; any mix of bets has the same {{edge}} edge.' },
            { wrong: 'red is an even chance.', right: 'the zero makes it {{pRed}}.' },
            { wrong: 'the two wheels are the same game.', right: 'the American wheel\'s second zero takes the edge to {{americanEdge}}.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Chance: numbers covered ÷ pockets',
            'Back on average:',
            '  stake × return × chance',
            'European edge: {{zeroPlus}} ÷ {{pockets}} = {{edge}}',
            'American edge: {{americanKept}} ÷ {{americanPockets}}',
            '  = {{americanEdge}}',
            '  five-number bet: {{fiveKept}} ÷ {{americanPockets}}'
          ] }
        ] },
        { recap: [
          'Every European bet gives back 36 parts in 37 on average: an edge of {{edge}}.',
          'Bets differ in how often they win and how much they pay, not in what they give back.',
          'No mix of bets changes the edge.'
        ] }
      ]
    }
  ],

  tool: { name: 'wheel', intro: 'Choose a wheel, a bet and a stake, and see the chance of winning, what the bet gives back on average and its edge.' },

  practice: [
    { q: 'What is the chance of red winning on a European wheel?', answer: 'pRed', explain: '{{red}} ÷ {{pockets}} = {{pRed}}.' },
    { q: 'What does a £1 bet at 35 to 1 return when it wins, stake included?', answer: 'straightBack', explain: '35 times the stake as winnings, plus the stake: {{straightBack}}.' },
    { q: 'You bet {{stake|gbp}} on one number. What does it give back on average?', answer: 'backStraight', explain: '{{stake|gbp}} × {{straightBack}} ÷ {{pockets}} = {{backStraight}}.' },
    { q: 'What is the edge on every European bet?', answer: 'edge', explain: '{{zeroPlus}} ÷ {{pockets}} = {{edge}}: every bet is paid for {{straightBack}} pockets of {{pockets}}.' },
    { q: 'You put £1 on each of {{cover35}} numbers. Does that change the edge?', options: ['Yes, it lowers it', 'No, it stays the same', 'Yes, it raises it'], answer: 'No, it stays the same', explain: 'Averages add: each bet has the same edge, so all of them together do.' },
    { q: 'What is the edge on an American wheel (except the five-number bet)?', answer: 'americanEdge', explain: '{{americanKept}} ÷ {{americanPockets}} = {{americanEdge}}.' },
    { q: 'How much is lost on average for every {{hundred|gbp}} staked on a European wheel?', answer: 'per100', explain: 'The edge is {{edge}} of every stake, so {{per100}} of every {{hundred|gbp}} on average.' }
  ]
};
