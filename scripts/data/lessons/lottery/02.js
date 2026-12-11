/* Lottery Maths, Module 2: the value of a ticket.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/lottery/module-2/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * Sources, cited in the page: The National Lottery, Lotto Online Game
 * Procedures, Edition 22 (effective 7 June 2026: prizes, 8.88% of sales to the
 * jackpot) and Edition 20 (effective 1 February 2024: the one-round game, 9.79%
 * to the jackpot); Gambling Commission, pence-per-pound breakdown of National
 * Lottery sales, 1 April 2024 to 31 March 2025. The line counts are Module 1's.
 */
'use strict';

var inputs = {
  // A raffle, for the idea of expected value
  tickets: 100, rafflePrize: 50, ticketPrice: 1,
  // Module 1's counts: every line, and the lines that win each tier in a round
  lines: 45057474, w5b: 6, w5: 312, w4: 20670, w3: 468520, w2: 4392375,
  // Prizes from 7 June 2026, the same in each round
  p5b: 1000000, p5: 1000, p4: 50, p3: 10, p2: 1,
  // Before 7 June 2026: one round, Match 2 a free Lucky Dip worth a £2 line
  o5: 1750, o4: 140, o3: 30, o2: 2,
  price: 2, two: 2, whole: 1,
  // Share of sales to the jackpot: Edition 22, and Edition 20 before it
  share: 0.0888, oldShare: 0.0979,
  // European roulette: one zero, 37 pockets
  pockets: 37,
  // Pence per pound, all National Lottery games, 2024–25
  gcPrizes: 55, gcDuty: 12, gcRetail: 3, gcCosts: 7, hundred: 100
};

var results = {
  raffleValue: { is: 'rafflePrize / tickets', as: 'gbpAbs', sign: 'positive' },
  raffleLoss:  { is: 'ticketPrice - raffleValue', as: 'gbpAbs', sign: 'positive' },
  // One round, from 7 June 2026
  v5b: { is: 'p5b * w5b / lines', as: 'gbp4' },
  v5:  { is: 'p5 * w5 / lines', as: 'gbp4' },
  v4:  { is: 'p4 * w4 / lines', as: 'gbp4' },
  v3:  { is: 'p3 * w3 / lines', as: 'gbp4' },
  v2:  { is: 'p2 * w2 / lines', as: 'gbp4' },
  big:      { is: 'v5b + v5 + v4', as: 'gbp4' },
  small:    { is: 'v3 + v2', as: 'gbp4' },
  perRound: { is: 'big + small', as: 'gbp4' },
  perLine:  { is: 'perRound * two', as: 'gbp4' },
  fund:     { is: 'share * price', as: 'gbp4' },
  value:    { is: 'perLine + fund', as: 'gbp4' },
  loss:     { is: 'price - value', as: 'gbp4', sign: 'positive' },
  edge:     { is: 'loss / price', as: 'pct1' },
  back:     { is: 'value / price', as: 'pct1' },
  backPence: { is: 'back * hundred', as: 'countRound' },
  // Before 7 June 2026
  ov5:  { is: 'o5 * w5 / lines', as: 'gbp4' },
  ov4:  { is: 'o4 * w4 / lines', as: 'gbp4' },
  ov3:  { is: 'o3 * w3 / lines', as: 'gbp4' },
  ov2:  { is: 'o2 * w2 / lines', as: 'gbp4' },
  oldFixed: { is: 'v5b + ov5 + ov4 + ov3 + ov2', as: 'gbp4' },
  oldFund:  { is: 'oldShare * price', as: 'gbp4' },
  oldValue: { is: 'oldFixed + oldFund', as: 'gbp4' },
  oldGap:   { is: 'oldValue - value', as: 'gbp4', sign: 'positive' },
  // Roulette
  rouletteEdge: { is: 'whole / pockets', as: 'pct1' },
  // Where a pound goes
  gcCauses: { is: 'hundred - gcPrizes - gcDuty - gcRetail - gcCosts', as: 'int' }
};

module.exports = {
  course: 'lottery',
  module: 2,
  title: 'Value of a ticket',
  sub: 'What a £2 Lotto line is worth on average: the fixed prizes, the jackpot, and what two rounds did to the value.',
  description: 'What a £2 Lotto line is worth on average: expected value from the prize table and the jackpot\'s share of sales, and the edge against you.',
  next: 'Next: Module 3, where we look at why "lucky" and "due" numbers don\'t change any of this, and the one choice that does matter.',

  inputs: inputs,
  results: results,

  problem: [
    'A Lotto line costs {{price|gbp}}. It can win anything from {{p2|gbp}} to millions, but most lines win nothing at all.',
    'So what is a line actually worth? If you could play it millions of times, how much of each {{price|gbp}} would come back to you on average? And did the change to two rounds in June 2026 make a line worth more?',
    'By the end of this module you\'ll work it out to the penny. (The answer is in section 3.)'
  ],
  one: 'A line\'s value is the average it pays back: each prize times its chance, added up, plus the jackpot\'s share of the price, and for Lotto that comes to well under half of what the line costs.',
  outcomes: [
    'Work out the expected value of a bet from its prizes and their chances.',
    'Work out what a Lotto line is worth from the prize table and the jackpot\'s share of sales.',
    'Say why the value of two rounds is exactly double, when the chance of winning something isn\'t.',
    'Compare the old one-round game with the new one, and Lotto\'s edge with a casino game\'s.'
  ],
  why: 'Every gamble can be measured this way. Once you know what a line is worth on average, you know what playing costs you in the long run, whatever happens on any one night.',

  sections: [
    {
      title: 'Expected value',
      body: [
        { term: '<dfn>Expected value</dfn>: what a bet pays back on average, per play, over a very large number of plays. Work it out by multiplying each prize by its chance and adding the results.' },
        { box: 'met', body: [
          'A school raffle sells {{tickets}} tickets at {{ticketPrice|gbp}} each, with one prize of {{rafflePrize|gbp}}. Between them the {{tickets}} tickets win {{rafflePrize|gbp}}, so each ticket is worth {{raffleValue}} on average. Where the comparison stops: a raffle has a fixed number of tickets and always has a winner; Lotto doesn\'t, which is why the jackpot needs its own treatment in section 3.'
        ] },
        { box: 'example', tag: 'Worked example: the raffle ticket', body: [
          { mb: [
            'Value: {{rafflePrize|gbp}} ÷ {{tickets}} = {{raffleValue}}',
            'Loss: {{ticketPrice|gbp}} − {{raffleValue}} = <span class="hl">{{raffleLoss}}</span>'
          ] },
          { pln: 'Each {{ticketPrice|gbp}} ticket is worth {{raffleValue}}, so the buyers lose {{raffleLoss}} a ticket on average, which is what the school raises.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'If a ticket\'s expected value is {{raffleValue}}, will you get {{raffleValue}} back?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> You get {{rafflePrize|gbp}} or nothing. The expected value is the average over many tickets, not what any one ticket pays. It tells you what playing costs over time, not what happens tonight.'
          ] } }
        ] },
        { recap: [
          'Expected value = each prize × its chance, added up.',
          'It is an average over many plays, not what one play pays.'
        ] }
      ]
    },
    {
      title: 'The fixed prizes',
      body: [
        'Every Lotto prize except the jackpot is a fixed amount, the same in each round. Module 1 counted the lines that win each one, out of {{lines|count}}, so each prize times its chance is the prize times its lines, divided by every line.',
        { box: 'example', tag: 'Worked example: one round', body: [
          { mb: [
            'Match 5 + Bonus:',
            '  {{p5b|gbp}} × {{w5b}} ÷ {{lines|count}}',
            '= {{v5b}}',
            'Match 5: {{p5|gbp}} × {{w5|count}} ÷ {{lines|count}}',
            '= {{v5}}',
            'Match 4: {{p4|gbp}} × {{w4|count}} ÷ {{lines|count}}',
            '= {{v4}}',
            'Match 3: {{p3|gbp}} × {{w3|count}} ÷ {{lines|count}}',
            '= {{v3}}',
            'Match 2: {{p2|gbp}} × {{w2|count}} ÷ {{lines|count}}',
            '= {{v2}}',
            'Top three: {{v5b}} + {{v5}} + {{v4}}',
            '= {{big}}',
            'Last two: {{v3}} + {{v2}} = {{small}}',
            'Per round: {{big}} + {{small}}',
            '= <span class="hl">{{perRound}}</span>'
          ] },
          { pln: 'In one round the fixed prizes pay back {{perRound}} per line on average. The biggest share comes from the £1 million Match 5 + Bonus, rare as it is, and the next from the small prizes that come up most often.' }
        ] },
        { box: 'think', body: [
          '"A million pounds, six lines in forty-five million: about thirteen pence. Ten pounds, one line in a hundred: about ten pence. A pound, one line in ten: ten pence again. The middle prizes hardly count."'
        ] },
        'A line plays two rounds, so it collects the fixed prizes twice.',
        { mb: [
          'Per line: twice {{perRound}}',
          '= <span class="hl">{{perLine}}</span>'
        ] },
        { pln: 'Over two rounds the fixed prizes are worth {{perLine}} per {{price|gbp}} line.' },
        { wonder: {
          title: 'Module 1 said two rounds don\'t double the chance of a prize. Why does the value double?',
          body: [
            'Averages add, whatever else is true. The value of a line is the average it wins in Round 1 plus the average it wins in Round 2, and each is {{perRound}}. A line that wins in both rounds collects both prizes, so nothing is counted twice. The chance of winning <em>something</em> is different: a line that wins in both rounds still only counts once as "won something", which is why that chance falls short of double.'
          ]
        } },
        { recap: [
          'Each fixed prize\'s value per round: prize × winning lines ÷ {{lines|count}}.',
          'Per round they add up to {{perRound}}; a line plays two rounds, so {{perLine}}.',
          'Values add across rounds even though chances of "anything" don\'t.'
        ] }
      ]
    },
    {
      title: 'The jackpot, and the whole line',
      body: [
        'The jackpot is different: its size changes every draw, and it is shared by everyone who wins it. But the rules fix how much of every line goes into it.',
        { term: '<dfn>The jackpot fund</dfn>: the share of sales set aside for the jackpot, {{share|pct2}} of every line sold under the rules from 7 June 2026. A jackpot that isn\'t won rolls over to the next draw; after five rollovers the money must be paid out, so in the long run every penny reaches players.' },
        { term: '<dfn>The edge</dfn>: the share of every pound staked that a game keeps on average, its loss divided by the stake.' },
        { box: 'example', tag: 'Worked example: what a line is worth', body: [
          { mb: [
            'Jackpot fund: {{share|pct2}} × {{price|gbp}} = {{fund}}',
            'Value: {{perLine}} + {{fund}}',
            '= <span class="hl">{{value}}</span>',
            'Loss: {{price|gbp}} − {{value}}',
            '= <span class="hl">{{loss}}</span>',
            'Edge: {{loss}} ÷ {{price|gbp}} = {{edge}}'
          ] },
          { pln: 'A {{price|gbp}} line is worth {{value}} in the long run. On average every line loses {{loss}}, {{edge}} of what it costs: about {{backPence}}p comes back for every £1.' }
        ] },
        'For comparison, European roulette has one zero among {{pockets}} pockets, and every bet on it loses {{whole}} ÷ {{pockets}} = {{rouletteEdge}} of its stake on average.',
        { box: 'trap', tag: 'Trap question', body: [
          'Two rounds for the same {{price|gbp}}: surely a line is worth more than it was?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: slightly less.</strong> Before 7 June 2026 a line played one round, with bigger prizes ({{o5|gbp}}, {{o4|gbp}} and {{o3|gbp}} for Match 5, 4 and 3, and a free Lucky Dip worth {{o2|gbp}} for Match 2), and {{oldShare|pct2}} of sales went to the jackpot. Worked out as in section 2, the old fixed prizes come to {{oldFixed}} a line.',
            { mb: [
              'Old fixed prizes, one round:',
              '  {{oldFixed}}',
              'Old fund: {{oldShare|pct2}} × {{price|gbp}} = {{oldFund}}',
              'Old value: {{oldFixed}} + {{oldFund}}',
              '= {{oldValue}}',
              'New value: {{value}}'
            ] },
            { pln: 'The old line was worth {{oldValue}}; the new one is worth {{value}}, {{oldGap}} less. The second round was paid for by smaller prizes and a smaller jackpot share: twice the chances, very slightly less value.' }
          ] } }
        ] },
        { recap: [
          'Jackpot fund: {{share|pct2}} × {{price|gbp}} = {{fund}} per line.',
          'A line is worth {{value}}; it loses {{loss}} on average, an edge of {{edge}}.',
          'The old one-round line was worth {{oldValue}}.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Fixed prizes: twice {{perRound}}',
            '= {{perLine}}',
            'Value: {{perLine}} + {{fund}} = {{value}}',
            'Paid back: {{value}} ÷ {{price|gbp}} = {{back}}'
          ] },
          { pln: 'A {{price|gbp}} line is worth {{value}}: about {{backPence}}p of every pound comes back as prizes. Two rounds didn\'t make it worth more; it is worth {{oldGap}} less than the old one-round line.' }
        ] },
        'Where does the rest go? The Gambling Commission publishes how each pound of National Lottery sales is shared out, across every game:',
        { table: {
          head: ['Where each £1 went, April 2024 to March 2025', 'Pence'],
          numeric: [1],
          rows: [
            ['Prizes', '{{gcPrizes}}p'],
            ['Good causes (the rest)', '{{gcCauses}}p'],
            ['Lottery duty, paid to the government', '{{gcDuty}}p'],
            ['Costs and the operator\'s profit', '{{gcCosts}}p'],
            ['Retailers\' commission', '{{gcRetail}}p']
          ]
        } },
        { pln: 'Prizes take {{gcPrizes}}p of every pound across all National Lottery games. Lotto pays back about {{backPence}}p, less than that average, so the other games taken together pay back more.' },
        'Sources: The National Lottery, Lotto Online Game Procedures, Edition 22 (effective 7 June 2026: prizes, {{share|pct2}} to the jackpot) and Edition 20 (effective 1 February 2024: the one-round game, {{oldShare|pct2}} to the jackpot); Gambling Commission, pence-per-pound breakdown of National Lottery sales, 1 April 2024 to 31 March 2025.',
        { box: 'think', body: [
          '"Seventy-three pence from the fixed prizes, eighteen from the jackpot fund: ninety-one pence for a two-pound line. More than a pound gone, every line, on average."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What is Match 3 worth per round, with its prize of {{p3|gbp}} and {{w3|count}} winning lines out of {{lines|count}}?',
              verdict: '{{v3}}.',
              a: '{{p3|gbp}} × {{w3|count}} ÷ {{lines|count}} = {{v3}}.',
              think: '"Ten pounds, about one line in ninety-six: just over ten pence."'
            },
            {
              q: 'Before June 2026 Match 3 paid {{o3|gbp}}, in one round. What was it worth per line then, and what is it worth per line now, over two rounds?',
              verdict: '{{ov3}} then; twice {{v3}} now.',
              a: 'Then: {{o3|gbp}} × {{w3|count}} ÷ {{lines|count}} = {{ov3}}. Now it is worth {{v3}} in each of two rounds.',
              think: '"Thirty pounds once, or ten pounds twice: the old Match 3 was worth more than half as much again."'
            },
            {
              q: 'A line is worth {{value}}. What share of its {{price|gbp}} price comes back on average?',
              verdict: '{{back}}.',
              a: '{{value}} ÷ {{price|gbp}} = {{back}}.',
              think: '"Ninety-one pence out of two pounds: a bit under half."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'valuing the jackpot at its advertised size times its chance, every draw.', right: 'in the long run the jackpot pays out exactly its share of sales: {{share|pct2}} × {{price|gbp}} = {{fund}} a line.' },
            { wrong: 'two rounds for the same price makes a line worth more.', right: 'the prizes were cut to pay for it: {{value}} now against {{oldValue}} before.' },
            { wrong: 'expected value is what you\'ll get back.', right: 'it is the average over many lines; most lines get nothing.' },
            { wrong: 'the {{gcPrizes}}p in every pound paid as prizes is what Lotto pays.', right: 'that is all the games together; Lotto pays about {{backPence}}p.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Expected value:',
            '  Σ prize × chance',
            'A tier, one round:',
            '  prize × winning lines ÷ lines',
            'A line: fixed per round × rounds',
            '  + jackpot share × price',
            'Lotto: {{perLine}} + {{fund}} = {{value}}',
            'Edge: (price − value) ÷ price',
            '  Lotto {{edge}}'
          ] }
        ] },
        { recap: [
          'A {{price|gbp}} Lotto line is worth {{value}}: {{perLine}} of fixed prizes and {{fund}} of jackpot fund.',
          'It loses {{loss}} on average, an edge of {{edge}}; European roulette\'s is {{rouletteEdge}}.',
          'The two-round game is worth {{oldGap}} less per line than the one-round game it replaced.'
        ] }
      ]
    }
  ],

  tool: { name: 'value', intro: 'Change Lotto\'s prizes, the jackpot\'s share of sales, the price or the rounds, and see what a line is worth and what it loses on average.' },

  practice: [
    { q: 'A raffle sells {{tickets}} tickets at {{ticketPrice|gbp}} for one {{rafflePrize|gbp}} prize. What is a ticket worth on average?', answer: 'raffleValue', explain: '{{rafflePrize|gbp}} ÷ {{tickets}} = {{raffleValue}}.' },
    { q: 'What is Match 2 worth per round ({{p2|gbp}}, {{w2|count}} winning lines out of {{lines|count}})? Answer in pounds to four places.', answer: 'v2', explain: '{{p2|gbp}} × {{w2|count}} ÷ {{lines|count}} = {{v2}}.' },
    { q: 'The fixed prizes are worth {{perRound}} per round. What are they worth per two-round line?', answer: 'perLine', explain: 'Values add across rounds, so it is twice {{perRound}}: {{perLine}}.' },
    { q: 'How much of a {{price|gbp}} line goes to the jackpot fund, at {{share|pct2}} of sales?', answer: 'fund', explain: '{{share|pct2}} × {{price|gbp}} = {{fund}}.' },
    { q: 'A line is worth {{value}}. How much does it lose on average?', answer: 'loss', explain: '{{price|gbp}} − {{value}} = {{loss}}.' },
    { q: 'What is Lotto\'s edge: the share of each pound it keeps on average?', answer: 'edge', explain: '{{loss}} ÷ {{price|gbp}} = {{edge}}.' },
    { q: 'Is a two-round line worth more than the old one-round line was?', options: ['Yes, two rounds are worth double', 'No, it is worth slightly less', 'They are worth exactly the same'], answer: 'No, it is worth slightly less', explain: 'Old: {{oldFixed}} + {{oldFund}} = {{oldValue}}. New: {{perLine}} + {{fund}} = {{value}}. Smaller prizes and a smaller jackpot share paid for the second round.' }
  ]
};
