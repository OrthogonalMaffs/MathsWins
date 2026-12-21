/* Horse Racing Maths, Module 5: Rule 4 deductions (non-runners).
 *
 * Content only; built by scripts/build-lessons.js into
 * academy/horse-racing/module-5/index.html.
 *
 * Source, cited in the page: Tattersalls Committee, Rules on Betting and
 * Racecourse Each Way Terms, Rule 4(C) and its scale of deductions (issued
 * 1 January 2015, published by The Jockey Club). The same table is RULE4 in
 * /assets/racing-engine.js. Every race and price is invented.
 */
'use strict';

var inputs = {
  stake: 10,
  // Your horse at 4/1; a 2/1 shot is withdrawn (30p in the pound)
  n: 4, d: 1,
  wn: 2, wd: 1, pen: 30,
  // A second withdrawal at 6/1 (10p)
  pen2: 10,
  // Three short-priced withdrawals: 1/3 (70p) and 5/4 (40p)
  penA: 70, penB: 40, most: 90,
  hundred: 100, whole: 1
};

var results = {
  profit:   { is: 'stake * n / d', as: 'gbpAbs', sign: 'positive' },
  ded:      { is: 'profit * pen / hundred', as: 'gbpAbs', sign: 'positive' },
  after:    { is: 'profit - ded', as: 'gbpAbs', sign: 'positive' },
  ret:      { is: 'stake + after', as: 'gbpAbs', sign: 'positive' },
  wImpl:    { is: 'wd / (wn + wd)', as: 'pct1' },
  left:     { is: 'whole - wImpl', as: 'pct1' },
  // Two withdrawals
  both:     { is: 'pen + pen2', as: 'int' },
  ded2:     { is: 'profit * both / hundred', as: 'gbpAbs', sign: 'positive' },
  after2:   { is: 'profit - ded2', as: 'gbpAbs', sign: 'positive' },
  // Over the limit
  over:     { is: 'penA + penB', as: 'int' },
  afterMost: { is: 'profit * (hundred - most) / hundred', as: 'gbpAbs', sign: 'positive' },
  keepShare: { is: 'hundred - most', as: 'int' },
  // The trap: off the stake instead
  wrongRet: { is: 'stake * (hundred - pen) / hundred + profit', as: 'gbpAbs', sign: 'positive' }
};

module.exports = {
  course: 'horse-racing',
  module: 5,
  title: 'Rule 4 deductions',
  sub: 'Why a horse withdrawn before the off shortens the rest, the Tattersalls table of deductions, and what it takes off your winnings.',
  description: 'Rule 4 in horse racing: why a non-runner changes the other prices, the Tattersalls scale of deductions, several withdrawals, and settling a bet.',
  next: 'Next: Module 6, where two horses cross the line together and the bet is settled as a dead heat.',

  inputs: inputs,
  results: results,

  problem: [
    'In the morning you take {{stake|gbp}} at <strong>{{n}}/{{d}}</strong> on a horse in an invented race. At lunchtime the {{wn}}/{{wd}} second favourite is withdrawn. Your horse wins.',
    'The bookmaker pays you less than {{stake|gbp}} at {{n}}/{{d}} would. How much less, and why is that allowed?',
    'Section 2 settles the bet.'
  ],
  one: 'When a horse is withdrawn, every other runner becomes more likely to win, so prices already taken lose a deduction from their winnings, set by the withdrawn horse\'s price in a fixed table.',
  outcomes: [
    'Explain why a withdrawal makes every other runner\'s price too generous.',
    'Find the deduction for a withdrawn horse from the Tattersalls table.',
    'Settle a winning bet after one or several withdrawals.',
    'Say when the deduction does not apply.'
  ],
  why: 'Withdrawals are common, and the deduction can take a large share of a winning bet. Knowing the table tells you what you will be paid before the race is run.',

  sections: [
    {
      title: 'Why a withdrawal shortens the rest',
      body: [
        'Module 2 showed that the chances of all the runners add up to 100% once the margin is out. Take a runner out and its chance has to go somewhere: every other horse becomes more likely to win.',
        { mb: [
          'Withdrawn {{wn}}/{{wd}}:',
          '  {{wd}} ÷ ({{wn}} + {{wd}}) = {{wImpl}}',
          'Left for the others:',
          '  {{whole|pct0}} − {{wImpl}} = {{left}}'
        ] },
        { pln: 'A horse priced at {{wn}}/{{wd}} carried about a third of the chances. The same race without it shares the whole of 100% among the rest, so a price taken before the withdrawal is now longer than the horse deserves.' },
        { term: '<dfn>A non-runner</dfn>: a horse declared to run that is withdrawn before the race, or that the starter declares did not start. Bets on the non-runner itself are void, and the stake is returned.' },
        { recap: [
          'A non-runner\'s chance is shared among the rest, so each of them becomes more likely to win.',
          'A price taken before the withdrawal is therefore too generous.'
        ] }
      ]
    },
    {
      title: 'The Tattersalls table',
      body: [
        { term: '<dfn>Rule 4</dfn>: the rule that reduces the winnings on bets struck at a price before a horse was withdrawn, by a number of pence in each pound of winnings set by the withdrawn horse\'s price when it was withdrawn.' },
        { table: { head: ['Withdrawn horse\'s price', 'Deduction per £1 of winnings'], rows: [
          ['1/9 or shorter', '90p'], ['2/11 to 2/17', '85p'], ['1/4 to 1/5', '80p'], ['3/10 to 2/7', '75p'], ['2/5 to 1/3', '70p'],
          ['8/15 to 4/9', '65p'], ['8/13 to 4/7', '60p'], ['4/5 to 4/6', '55p'], ['20/21 to 5/6', '50p'], ['Evens to 6/5', '45p'],
          ['5/4 to 6/4', '40p'], ['8/5 to 7/4', '35p'], ['9/5 to 9/4', '30p'], ['12/5 to 3/1', '25p'], ['16/5 to 4/1', '20p'],
          ['9/2 to 11/2', '15p'], ['6/1 to 9/1', '10p'], ['10/1 to 14/1', '5p'], ['Over 14/1', 'No deduction']
        ] } },
        '(Source: Tattersalls Committee, <em>Rules on Betting and Racecourse Each Way Terms</em>, Rule 4(C) and its scale of deductions, issued 1 January 2015, published by The Jockey Club.) The deduction comes off winnings only; the stake is returned in full. A price that falls between two rows, such as 4/15, which is longer than 1/4 and shorter than 2/7, isn\'t on the table: ask the bookmaker how they settle it.',
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          'The {{wn}}/{{wd}} shot is in the row 9/5 to 9/4: {{pen}}p in the pound.',
          { mb: [
            'Winnings:  {{stake|gbp}} × {{n}} ÷ {{d}} = {{profit}}',
            'Deduction:  {{profit}} × {{pen}} ÷ {{hundred}} = {{ded}}',
            'Paid:  {{profit}} − {{ded}} = {{after}}',
            'Returns:  {{stake|gbp}} + {{after}} = <span class="hl">{{ret}}</span>'
          ] },
          { pln: 'Your winnings fall from {{profit}} to {{after}}, and you get {{ret}} back in all, your {{stake|gbp}} stake included.' }
        ] },
        { box: 'think', body: [
          '"Two to one withdrawn: that\'s thirty pence. Forty pounds of winnings less twelve is twenty-eight; add my tenner."'
        ] },
        { box: 'trap', tag: 'Trap question: does Rule 4 come off the stake?', body: [
          'A friend takes the {{pen}}p off the whole {{stake|gbp}} stake as well as the winnings. Is that how it works?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> Rule 4 reduces the winnings only. The stake comes back in full: {{ret}}, not {{wrongRet}} or less.'
          ] } }
        ] },
        { recap: [
          'The deduction is set by the withdrawn horse\'s price: {{pen}}p in the pound for {{wn}}/{{wd}}.',
          'It comes off winnings only: {{profit}} becomes {{after}}, and the stake comes back too.'
        ] }
      ]
    },
    {
      title: 'Several withdrawals, and when it doesn\'t apply',
      body: [
        'When more than one horse is withdrawn, the deductions add up, but the total is never more than {{most}}p in the pound.',
        { box: 'example', tag: 'Worked example: two withdrawals', body: [
          'The {{wn}}/{{wd}} shot ({{pen}}p) and a 6/1 shot ({{pen2}}p) are both withdrawn.',
          { mb: [
            'Deduction:  {{pen}} + {{pen2}} = {{both}} pence',
            'Paid:  {{profit}} × ({{hundred}} − {{both}}) ÷ {{hundred}}',
            '  = {{after2}}'
          ] },
          { pln: 'Your {{profit}} of winnings becomes {{after2}}.' }
        ] },
        { mb: [
          '1/3 and 5/4 withdrawn:',
          '  {{penA}} + {{penB}} = {{over}} pence',
          'Most allowed: {{most}} pence',
          'Paid:  {{profit}} × ({{hundred}} − {{most}}) ÷ {{hundred}}',
          '  = {{afterMost}}'
        ] },
        { pln: 'The two deductions add up to {{over}}p, more than the limit, so only {{most}}p is taken: you keep {{keepShare}}p of each pound of winnings.' },
        'A bet struck at the Starting Price is not affected, because the Starting Price is formed after the withdrawal, except when there is not time to form a new market, when the same scale applies. (Source: as above, Rule 4(C).)',
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: '{{stake|gbp}} at {{n}}/{{d}}; a {{wn}}/{{wd}} shot is withdrawn ({{pen}}p). Your horse wins. What are your returns?',
              verdict: '{{ret}}.',
              a: 'Winnings: {{stake|gbp}} × {{n}} ÷ {{d}} = {{profit}}. Less {{pen}}p in the pound: {{profit}} − {{ded}} = {{after}}. Returns: {{stake|gbp}} + {{after}} = {{ret}}.',
              think: '"Take the pence off the winnings, then add the stake back."'
            },
            {
              q: 'Two horses are withdrawn, at {{pen}}p and {{pen2}}p. What are your winnings from {{profit}}?',
              verdict: '{{after2}}.',
              a: 'Deduction: {{pen}} + {{pen2}} = {{both}} pence. Winnings: {{profit}} × ({{hundred}} − {{both}}) ÷ {{hundred}} = {{after2}}.',
              think: '"Add the pence, then take them off each pound of winnings."'
            },
            {
              q: 'Withdrawals add up to {{over}}p. How much comes off each pound of winnings?',
              verdict: '{{most}}p.',
              a: 'The total is never more than {{most}}p in the pound, so {{most}}p comes off and {{keepShare}}p of each pound is kept.',
              think: '"Ninety pence is the most it can ever be."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'taking the deduction off the stake too.', right: 'it comes off winnings only: {{ret}} back, not less.' },
            { wrong: 'using your own horse\'s price to find the deduction.', right: 'use the withdrawn horse\'s price: {{wn}}/{{wd}} is {{pen}}p.' },
            { wrong: 'adding deductions without limit.', right: 'the total is never more than {{most}}p in the pound.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Deduction: from the table, by the',
            '  withdrawn horse\'s price',
            'Several withdrawn: add them,',
            '  never more than {{most}} pence',
            'Paid = winnings × ({{hundred}} − pence)',
            '  ÷ {{hundred}}',
            'Returns = stake + paid'
          ] }
        ] },
        { recap: [
          'Several deductions add up, to {{most}}p in the pound at most.',
          'A Starting Price bet is not affected, unless there was no time for a new market.'
        ] }
      ]
    }
  ],

  tool: { name: 'rule4', intro: 'Choose the band of each withdrawn horse\'s price from the table and type your price and stake; it gives the deduction, your winnings and your returns.' },

  practice: [
    { q: '{{stake|gbp}} at {{n}}/{{d}}; a {{wn}}/{{wd}} shot is withdrawn ({{pen}}p). Your horse wins. What are your winnings?', answer: 'after', explain: 'Winnings: {{stake|gbp}} × {{n}} ÷ {{d}} = {{profit}}. Deduction: {{profit}} × {{pen}} ÷ {{hundred}} = {{ded}}. Paid: {{profit}} − {{ded}} = {{after}}.' },
    { q: 'And your returns?', answer: 'ret', explain: '{{stake|gbp}} + {{after}} = {{ret}}.' },
    { q: 'A 6/1 shot is withdrawn. What is the deduction per pound of winnings?', options: ['5p', '10p', '15p', '20p'], answer: '10p', explain: '6/1 is in the row 6/1 to 9/1: {{pen2}}p.' },
    { q: 'A 16/1 shot is withdrawn. What is the deduction?', options: ['No deduction', '5p', '10p'], answer: 'No deduction', explain: 'Over 14/1 there is no deduction.' },
    { q: 'Two horses are withdrawn, at {{pen}}p and {{pen2}}p. Your winnings before the deduction are {{profit}}. What are they after it?', answer: 'after2', explain: '{{pen}} + {{pen2}} = {{both}} pence. Paid: {{profit}} × ({{hundred}} − {{both}}) ÷ {{hundred}} = {{after2}}.' },
    { q: 'Your bet was struck at the Starting Price, and there was time for a new market after the withdrawal. Is Rule 4 applied?', options: ['Yes', 'No'], answer: 'No', explain: 'The Starting Price is formed after the withdrawal, so it already reflects the smaller field.' }
  ]
};
