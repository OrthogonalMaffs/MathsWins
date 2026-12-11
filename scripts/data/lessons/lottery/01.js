/* Lottery Maths, Module 1: counting the lines.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/lottery/module-1/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * Numbers: `inputs` are the facts of the examples. `results` are worked out by
 * the builder from the formula in `is` and shown in the format in `as`. In the
 * text, {{name}} prints a value and {{name|format}} prints it in another
 * format. No number is typed inside a maths box (`mb`).
 *
 * The game is UK Lotto from 7 June 2026: 6 numbers from 59, a bonus ball, two
 * rounds per £2 line, prizes from Match 2 (PROJECT.md, Content Currency). The
 * odds are worked out here and agree with those the National Lottery publishes.
 */
'use strict';

var inputs = {
  balls: 59, pick: 6, three: 3,
  // A smaller game, for Your turn
  smallN: 20, smallK: 5,
  // The prizes from 7 June 2026, the same in each round
  prize5b: 1000000, prize5: 1000, prize4: 50, prize3: 10, prize2: 1,
  weeks: 52,
  whole: 1, two: 2
};

var results = {
  // Counting the lines
  b1: { is: 'balls - 1', as: 'int' }, b2: { is: 'balls - 2', as: 'int' }, b3: { is: 'balls - 3', as: 'int' },
  b4: { is: 'balls - 4', as: 'int' }, b5: { is: 'balls - 5', as: 'int' },
  p1: { is: 'pick - 1', as: 'int' }, p2: { is: 'pick - 2', as: 'int' }, p3: { is: 'pick - 3', as: 'int' },
  p4: { is: 'pick - 4', as: 'int' }, p5: { is: 'pick - 5', as: 'int' },
  ordered: { is: 'balls * b1 * b2 * b3 * b4 * b5', as: 'count' },
  orders:  { is: 'pick * p1 * p2 * p3 * p4 * p5', as: 'count' },
  lines:   { is: 'ordered / orders', as: 'count' },
  // Matching three: three of your six are drawn, three come from the rest
  rest: { is: 'balls - pick', as: 'int' },
  r1: { is: 'rest - 1', as: 'int' }, r2: { is: 'rest - 2', as: 'int' },
  t1: { is: 'three - 1', as: 'int' }, t2: { is: 'three - 2', as: 'int' },
  mine3:   { is: 'pick * p1 * p2 / (three * t1 * t2)', as: 'count' },
  rest3:   { is: 'rest * r1 * r2 / (three * t1 * t2)', as: 'count' },
  m3Lines: { is: 'mine3 * rest3', as: 'count' },
  m3Odds:  { is: 'lines / m3Lines', as: 'dec1' },
  // Five, with and without the bonus ball
  m5All:   { is: 'pick * rest', as: 'count' },
  m5bLines: { is: 'pick', as: 'count' },
  m5Lines: { is: 'm5All - m5bLines', as: 'count' },
  m5bOdds: { is: 'lines / m5bLines', as: 'countRound' },
  m5Odds:  { is: 'lines / m5Lines', as: 'countRound' },
  // The other tiers, for the table
  m4Lines: { is: '(pick * p1 / 2) * (rest * r1 / 2)', as: 'count' },
  m4Odds:  { is: 'lines / m4Lines', as: 'countRound' },
  m2Lines: { is: '(pick * p1 / 2) * (rest * r1 * r2 * (rest - 3) / 24)', as: 'count' },
  m2Odds:  { is: 'lines / m2Lines', as: 'dec1' },
  m0Lines: { is: 'rest * r1 * r2 * (rest - 3) * (rest - 4) * (rest - 5) / 720', as: 'count' },
  m0Share: { is: 'm0Lines / lines', as: 'pct1' },
  winLines: { is: 'whole + m5bLines + m5Lines + m4Lines + m3Lines + m2Lines', as: 'count' },
  anyRound: { is: 'winLines / lines', as: 'pct2' },
  anyOdds:  { is: 'lines / winLines', as: 'dec1' },
  // Two rounds
  lineOdds:   { is: 'lines / two', as: 'countRound' },
  noneRound:  { is: 'whole - anyRound', as: 'pct2' },
  noneLine:   { is: 'noneRound * noneRound', as: 'pct1' },
  anyLine:    { is: 'whole - noneLine', as: 'pct1' },
  anyLineOdds: { is: 'whole / anyLine', as: 'dec1' },
  naiveOdds:  { is: 'anyOdds / two', as: 'dec1' },
  years:      { is: 'lineOdds / weeks', as: 'countRound' },
  // A smaller game: 5 from 20
  s1: { is: 'smallN - 1', as: 'int' }, s2: { is: 'smallN - 2', as: 'int' }, s3: { is: 'smallN - 3', as: 'int' }, s4: { is: 'smallN - 4', as: 'int' },
  k1: { is: 'smallK - 1', as: 'int' }, k2: { is: 'smallK - 2', as: 'int' }, k3: { is: 'smallK - 3', as: 'int' }, k4: { is: 'smallK - 4', as: 'int' },
  smallLines: { is: 'smallN * s1 * s2 * s3 * s4 / (smallK * k1 * k2 * k3 * k4)', as: 'count' }
};

module.exports = {
  course: 'lottery',
  module: 1,
  title: 'Counting the lines',
  sub: '6 from 59, drawn twice: how many lines there are, the chance of each prize, and what two rounds change.',
  description: 'How many Lotto lines there are, the odds of every prize tier worked out from scratch, and what playing two rounds per line does to them.',
  next: 'Next: Module 2, where the odds meet the prizes, and we work out what a £2 line is worth on average.',

  inputs: inputs,
  results: results,

  problem: [
    'A Lotto line is {{pick}} numbers chosen from 1 to {{balls}}. Since 7 June 2026 every £2 line is checked against two separate draws, Round 1 and Round 2.',
    'How many different lines could you have chosen? What is the chance yours wins the jackpot? And with two draws instead of one, are you twice as likely to win something?',
    'By the end of this module you\'ll work all three out from scratch. (The answers are in section 4.)'
  ],
  one: 'Count the lines once, count the lines that win each prize, and divide: every lottery chance is one count over another.',
  outcomes: [
    'Count how many lines a lottery has, and explain why the order of the numbers doesn\'t matter.',
    'Work out the odds of any prize tier, including one that needs the bonus ball.',
    'Work out the chance per line when a line plays two rounds, and say why it is not simply double.',
    'Put a one-in-millions chance into terms you can picture.'
  ],
  why: 'Every other module starts from these counts. What a ticket is worth, whether a syndicate helps, and what Powerball\'s jackpot odds mean all come back to one count divided by another.',

  sections: [
    {
      title: 'How many lines?',
      body: [
        { term: '<dfn>A line</dfn>: one set of {{pick}} different numbers from 1 to {{balls}}, the numbers you choose for one entry. Each line costs £2.' },
        'The machine draws {{pick}} balls one at a time. Count the ways that can go, in order: any of {{balls}} balls first, then any of the {{b1}} left, and so on.',
        { mb: [
          'In order:',
          '  {{balls}} × {{b1}} × {{b2}} × {{b3}} × {{b4}} × {{b5}}',
          '= {{ordered}}'
        ] },
        { pln: 'That counts every order the six balls could come out in. But your line doesn\'t care about order: 3, 17, 22, 40, 51, 58 wins whichever ball came out first.' },
        { term: '<dfn>A combination</dfn>: a choice of some things from a set where the order doesn\'t matter. The number of combinations of k things from n is written C(n, k), said "n choose k".' },
        { box: 'met', body: [
          'Choose two toppings for a pizza from mushroom, olive and pepper. Mushroom-then-olive and olive-then-mushroom are the same pizza, so there are three pizzas, not six. Here the comparison holds all the way: you can\'t choose a topping twice, and the machine can\'t draw a ball twice.'
        ] },
        'Each set of {{pick}} numbers turns up in the ordered count once for every order its balls could be drawn in. Count those orders the same way, then divide them out.',
        { box: 'example', tag: 'Worked example: 6 from 59', body: [
          { mb: [
            'Orders of one set of six:',
            '  {{pick}} × {{p1}} × {{p2}} × {{p3}} × {{p4}} × {{p5}} = {{orders}}',
            'Lines: {{ordered}} ÷ {{orders}}',
            '= <span class="hl">{{lines}}</span>'
          ] },
          { pln: 'There are {{lines}} different Lotto lines. In one draw, exactly one of them matches all six numbers.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'A friend says there are {{ordered}} possible Lotto lines, since that\'s how many ways six balls can come out. Right?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> That counts each line {{orders}} times, once for each order its balls could be drawn in. A line is a set of numbers, not a sequence: divide by {{orders}} to get {{lines}}.'
          ] } }
        ] },
        { recap: [
          'Count the draws in order, then divide by the orders of one set: C(59, 6) = {{lines}}.',
          'Order doesn\'t matter for a line, so each set is counted once.'
        ] }
      ]
    },
    {
      title: 'The odds of each prize',
      body: [
        'To win a prize in a round your line must match some of the {{pick}} numbers drawn. Count the lines that match exactly that many, then divide every line by that count.',
        { term: '<dfn>Odds of 1 in N</dfn>: the chance of something that happens once for every N tries on average. A chance of 1 in N is 1 ÷ N, and N is the number of lines divided by the number of lines that win.' },
        'A line that matches exactly 3 has 3 of its numbers among the {{pick}} drawn and its other 3 among the {{rest}} that weren\'t drawn. Count each part as a combination, then multiply, since any choice of the first part goes with any choice of the second.',
        { box: 'example', tag: 'Worked example: matching three', body: [
          { mb: [
            'Three of the six drawn:',
            '  {{pick}} × {{p1}} × {{p2}} ÷ ({{three}} × {{t1}} × {{t2}})',
            '= {{mine3}}',
            'Three of the {{rest}} not drawn:',
            '  {{rest}} × {{r1}} × {{r2}} ÷ ({{three}} × {{t1}} × {{t2}})',
            '= {{rest3}}',
            'Lines: {{mine3}} × {{rest3}} = {{m3Lines}}',
            'Odds, 1 in: {{lines}} ÷ {{m3Lines}}',
            '= <span class="hl">{{m3Odds}}</span>'
          ] },
          { pln: 'About 1 line in {{m3Odds}} matches exactly three numbers in a round, which wins £{{prize3}}.' }
        ] },
        { box: 'think', body: [
          '"Three of mine come up and three don\'t. Twenty ways to pick which three of mine, about twenty-three thousand ways for the other three. Multiply, then see how many of the forty-five million that is: roughly one in a hundred."'
        ] },
        { term: '<dfn>The bonus ball</dfn>: a seventh ball drawn after the main six. It matters only to a line that matches five: if that line\'s sixth number is the bonus ball, it wins Match 5 + Bonus, £1 million, instead of Match 5.' },
        { box: 'example', tag: 'Worked example: five, with and without the bonus', body: [
          { mb: [
            'Match five: miss one of six',
            '  and have one of {{rest}} others',
            '  {{pick}} × {{rest}} = {{m5All}}',
            'With bonus: the other must be it',
            '  {{pick}} × {{whole}} = {{m5bLines}}',
            'Without: {{m5All}} − {{m5bLines}} = {{m5Lines}}',
            '',
            'Five + bonus: {{lines}} ÷ {{m5bLines}}',
            '= <span class="hl">{{m5bOdds}}</span>',
            'Five: {{lines}} ÷ {{m5Lines}}',
            '= <span class="hl">{{m5Odds}}</span>'
          ] },
          { pln: 'Only {{m5bLines}} lines win Match 5 + Bonus in a round: 1 in {{m5bOdds}}. Plain Match 5 is 1 in {{m5Odds}}.' }
        ] },
        'The same method gives every tier. Here is one round of Lotto, with the prizes from 7 June 2026.',
        { table: {
          head: ['Tier', 'Lines', '1 in', 'Prize'],
          numeric: [1, 2, 3],
          rows: [
            ['Match 6', '{{whole|count}}', '{{lines}}', 'Jackpot'],
            ['Match 5 + Bonus', '{{m5bLines}}', '{{m5bOdds}}', '{{prize5b|gbp}}'],
            ['Match 5', '{{m5Lines}}', '{{m5Odds}}', '{{prize5|gbp}}'],
            ['Match 4', '{{m4Lines}}', '{{m4Odds}}', '{{prize4|gbp}}'],
            ['Match 3', '{{m3Lines}}', '{{m3Odds}}', '{{prize3|gbp}}'],
            ['Match 2', '{{m2Lines}}', '{{m2Odds}}', '{{prize2|gbp}}'],
            ['Any prize', '{{winLines}}', '{{anyOdds}}', '']
          ]
        } },
        { pln: 'Add the winning lines and divide by every line: in one round, {{anyRound}} of lines win something, about 1 in {{anyOdds}}. The commonest result is matching nothing at all: {{m0Lines}} lines, {{m0Share}} of them.' },
        'Source: The National Lottery, Lotto Online Game Procedures, Edition 22 (effective 7 June 2026).',
        { recap: [
          'Lines matching exactly m: (ways to choose m of the six drawn) × (ways to choose the rest from the {{rest}} not drawn).',
          'Odds, 1 in N: every line ÷ the winning lines.',
          'Of the {{m5All}} lines that match five, {{m5bLines}} have the bonus ball.'
        ] }
      ]
    },
    {
      title: 'Two rounds per line',
      body: [
        'Each £2 line now plays Round 1 and Round 2, two separate draws. The draws don\'t affect each other: what happens in one tells you nothing about the other.',
        { term: '<dfn>Independent</dfn>: two events are independent when the result of one doesn\'t change the chance of the other. The chance that both happen is then the product of their chances.' },
        'Two rounds give the jackpot two chances, each 1 in {{lines}}. Winning both is so unlikely that it hardly counts, so the chance per line is very close to twice the chance per round.',
        { mb: [
          'Jackpot per line, about:',
          '  {{lines}} ÷ {{two}} = <span class="hl">{{lineOdds}}</span>'
        ] },
        { pln: 'A £2 line has about a 1 in {{lineOdds}} chance of the jackpot: twice the chance, at the same price.' },
        { wonder: {
          title: 'Why do some websites say 1 in 22,528,738?',
          body: [
            'Exactly, the chance of a jackpot in at least one round is 1 − (1 − p)², where p is 1 in {{lines}}. That comes to 1 in {{lineOdds}} and a quarter. Rounded the usual way that\'s {{lineOdds}}; rounded up it\'s one more. The difference is rounding, not a different chance.'
          ]
        } },
        { box: 'trap', tag: 'Trap question', body: [
          'In one round, 1 line in {{anyOdds}} wins a prize. With two rounds, is it 1 line in {{naiveOdds}}?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: about 1 in {{anyLineOdds}}.</strong> Doubling counts a line that wins in both rounds twice, and with a prize as common as this, plenty do. Work from the chance of winning nothing instead.',
            { mb: [
              'Nothing, one round:',
              '  {{whole|pct0}} − {{anyRound}} = {{noneRound}}',
              'Nothing, both rounds:',
              '  {{noneRound}} × {{noneRound}} = {{noneLine}}',
              'Something: {{whole|pct0}} − {{noneLine}} = {{anyLine}}'
            ] },
            { pln: 'A line wins nothing in either round {{noneLine}} of the time, so it wins something {{anyLine}} of the time: 1 in {{anyLineOdds}}, not 1 in {{naiveOdds}}.' }
          ] } }
        ] },
        { box: 'rule', tag: 'The rule: for "at least once", go through "never"', body: [
          'The chance of something happening at least once in several independent tries is 1 minus the chance that it never happens, and the chance it never happens is the product of the chances it doesn\'t happen in each try. Doubling is only close when the chance is tiny, as with the jackpot.'
        ] },
        { recap: [
          'Two independent rounds: chance of never = (chance of not, one round)².',
          'At least once = 1 − never.',
          'For the jackpot that is almost exactly double; for any prize it is well short of double.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Lines: {{ordered}} ÷ {{orders}}',
            '= {{lines}}',
            'Jackpot per line, about:',
            '  {{lines}} ÷ {{two}} = {{lineOdds}}',
            'Any prize per line:',
            '  {{whole|pct0}} − {{noneLine}} = {{anyLine}}'
          ] },
          { pln: 'There are {{lines}} lines. A £2 line has about a 1 in {{lineOdds}} chance of the jackpot, and wins something {{anyLine}} of the time, about 1 in {{anyLineOdds}}: more than in one round, but not twice as often.' }
        ] },
        'A chance of 1 in {{lineOdds}} is too small to picture, so put it in time. Play one line every week:',
        { mb: [
          'Weeks for one jackpot, on average:',
          '  {{lineOdds}}',
          'Years: {{lineOdds}} ÷ {{weeks}} = <span class="hl">{{years}}</span>'
        ] },
        { pln: 'One line a week would expect a jackpot about once in {{years}} years. That\'s an average: it could come next week, but on these odds it almost certainly never comes in one lifetime.' },
        { box: 'think', body: [
          '"Forty-five million lines, two goes at it, so twenty-two and a half million. Fifty-two weeks a year: over four hundred thousand years."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'A smaller game draws {{smallK}} numbers from {{smallN}}. How many lines does it have?',
              verdict: '{{smallLines}} lines.',
              a: 'In order: {{smallN}} × {{s1}} × {{s2}} × {{s3}} × {{s4}}. Divide by the orders of one set, {{smallK}} × {{k1}} × {{k2}} × {{k3}} × {{k4}}: {{smallLines}}.',
              think: '"Five from twenty: twenty down to sixteen on top, five down to one underneath. Fifteen and a half thousand."'
            },
            {
              q: 'In one round of Lotto, how many lines match five numbers without the bonus ball, and what are the odds?',
              verdict: '{{m5Lines}} lines; 1 in {{m5Odds}}.',
              a: '{{pick}} × {{rest}} = {{m5All}} lines match five; {{m5bLines}} of them have the bonus, so {{m5All}} − {{m5bLines}} = {{m5Lines}} don\'t. {{lines}} ÷ {{m5Lines}} = {{m5Odds}}.',
              think: '"Six ways to miss one, fifty-three ways to have something else instead; take off the six that hit the bonus."'
            },
            {
              q: 'In one round, {{noneRound}} of lines win nothing. What share of lines win nothing in either of the two rounds?',
              verdict: '{{noneLine}}.',
              a: 'The rounds are independent, so multiply: {{noneRound}} × {{noneRound}} = {{noneLine}}.',
              think: '"Nine in ten miss in a round; miss twice is nine tenths of nine tenths, about eight in ten."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'counting the draws in order ({{ordered}}).', right: 'a line is a set, so divide by the {{orders}} orders of one set: {{lines}}.' },
            { wrong: 'multiplying the chances of each number (1 in {{balls}}, six times).', right: 'count the lines that win and divide by every line.' },
            { wrong: 'two rounds make any prize twice as likely, 1 in {{naiveOdds}}.', right: 'go through "never": 1 − {{noneRound}} × {{noneRound}} = {{anyLine}}, about 1 in {{anyLineOdds}}.' },
            { wrong: 'a 1 in {{lineOdds}} chance means it will happen within {{lineOdds}} weeks.', right: 'it\'s an average; any week is as likely as any other, and most lines never win it.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'C(n, k): n × (n − {{whole}}) × … (k terms)',
            '  ÷ (k × (k − {{whole}}) × … × {{whole}})',
            'Lotto: C({{balls}}, {{pick}}) = {{lines}}',
            '',
            'Lines matching exactly m:',
            '  C({{pick}}, m) × C({{rest}}, {{pick}} − m)',
            'Odds, 1 in: lines ÷ winning lines',
            '',
            'r independent rounds:',
            '  never = ({{whole}} − p) × ({{whole}} − p) × …',
            '  at least once = {{whole}} − never'
          ] }
        ] },
        { recap: [
          'There are {{lines}} Lotto lines; the jackpot is 1 in {{lines}} per round.',
          'Two rounds: about 1 in {{lineOdds}} for the jackpot per line.',
          'Any prize per line: {{anyLine}}, about 1 in {{anyLineOdds}}, short of double because some lines win in both rounds.'
        ] }
      ]
    }
  ],

  tool: { name: 'lines', intro: 'Describe any draw: the balls, how many are drawn, a bonus ball and the rounds. It counts the lines, works out the odds of every tier, and the chance per line of the top prize and of any prize.' },

  practice: [
    { q: 'How many different Lotto lines are there (6 numbers from {{balls}})?', answer: 'lines', explain: '{{ordered}} ÷ {{orders}} = {{lines}}: every order of six draws, divided by the orders of one set.' },
    { q: 'In one round, how many lines win Match 5 + Bonus?', answer: 'm5bLines', explain: 'The line misses one of the six drawn ({{pick}} ways), and its other number must be the bonus ball: {{pick}} × {{whole}} = {{m5bLines}}.' },
    { q: 'In one round, the odds of matching exactly three are 1 in what?', answer: 'm3Odds', explain: '{{mine3}} × {{rest3}} = {{m3Lines}} lines match three. {{lines}} ÷ {{m3Lines}} = {{m3Odds}}.' },
    { q: 'In one round, the odds of matching exactly four are 1 in what?', answer: 'm4Odds', explain: '{{m4Lines}} lines match four. {{lines}} ÷ {{m4Lines}} = {{m4Odds}}.' },
    { q: 'A line plays two rounds. Its chance of the jackpot is about 1 in what?', answer: 'lineOdds', explain: 'Two chances of 1 in {{lines}}, and winning both hardly ever happens: {{lines}} ÷ {{two}} = {{lineOdds}}.' },
    { q: 'In one round, {{noneRound}} of lines win nothing. What share of lines win something in at least one of the two rounds?', answer: 'anyLine', explain: [
      'Never: {{noneRound}} × {{noneRound}} = {{noneLine}}. At least once: {{whole|pct0}} − {{noneLine}} = {{anyLine}}.'
    ] },
    { q: 'Any prize is 1 in {{anyOdds}} in one round. With two rounds per line, is it 1 in {{naiveOdds}}?', options: ['Yes, two rounds double the chance', 'No, it is less than double', 'No, it is more than double'], answer: 'No, it is less than double', explain: 'Doubling counts lines that win in both rounds twice. Going through "never" gives {{anyLine}}, about 1 in {{anyLineOdds}}.' },
    { q: 'You play one line a week. About how many years, on average, between jackpots?', answer: 'years', explain: '{{lineOdds}} ÷ {{weeks}} = {{years}}.' }
  ]
};
