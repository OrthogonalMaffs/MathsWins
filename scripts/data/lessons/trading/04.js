/* Trading, Module 4: is the edge real?
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/trading/module-4/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * The chance that a record of 50 even-money trades with no edge ends ahead is
 * worked out exactly by the trading engine (aheadByLuck) and typed here with
 * this note; scripts/test-trading-engine.js checks it. The record (45% wins,
 * £200 average win, £100 average loss, £10 costs) is stated in the text as a
 * supposition.
 */
'use strict';

var inputs = {
  rate: 0.45, win: 200, loss: 100, cost: 10, trades: 100, z: 2, whole: 1, coinTrades: 50,
  // aheadByLuck(50), trading engine
  coinAhead: 0.4439
};

var results = {
  lossRate: { is: 'whole - rate', as: 'pct0' },
  gross: { is: 'rate * win - (whole - rate) * loss', as: 'gbpAbs', sign: 'positive' },
  mean: { is: 'gross - cost', as: 'gbpAbs', sign: 'positive' },
  total: { is: 'trades * mean', as: 'gbpAbs', sign: 'positive' },
  sd: { is: '(win + loss) * sqrt(rate * (whole - rate))', as: 'gbpAbs', sign: 'positive' },
  se: { is: 'sd / sqrt(trades)', as: 'gbpAbs', sign: 'positive' },
  errors: { is: 'mean / se', as: 'dec2' },
  needed: { is: '(z * sd / mean) * (z * sd / mean)', as: 'countRound' }
};

module.exports = {
  course: 'trading',
  module: 4,
  title: 'Is the edge real?',
  sub: 'What a record of trades can and can\'t show: the average result after costs, how far luck alone moves that average, and how many trades it takes to tell an edge from chance.',
  description: 'What a trading record can show: the average after costs, how far luck moves it, and how many trades it takes to tell an edge from chance.',
  next: 'Module 5 looks at the records that get seen: survivorship, and how many traders with no edge end up with impressive records by luck.',

  inputs: inputs,
  results: results,

  problem: [
    'Suppose a trader\'s record of {{trades}} trades: {{rate|pct0}} won, the average win was {{win|gbp}}, the average loss {{loss|gbp}}, and each trade cost {{cost|gbp}}.',
    'What does a trade make on average? Could a record like this come from luck? How many trades would it take to tell?',
    'By the end of this module you\'ll be able to work it out. (The answers are in section 4.)'
  ],
  one: 'A record\'s average is only an estimate: luck moves it by about the spread of one trade divided by the square root of the number of trades, and an edge needs enough trades to stand clear of that.',
  outcomes: [
    'Work out a record\'s average result per trade after costs.',
    'Work out how far luck alone can move that average.',
    'Work out how many trades it takes for an edge to stand clear of luck.',
    'Explain why a short winning record says little.'
  ],
  why: 'Every plan in Modules 2 and 3 assumed a win rate and a ratio. In practice they come from a record, and a record of a few dozen trades is mostly luck.',

  sections: [
    {
      title: 'The average after costs',
      body: [
        { box: 'example', tag: 'Worked example: the record', body: [
          { mb: [
            'Before costs:',
            '  {{rate|pct0}} × {{win|gbp}} − {{lossRate}} × {{loss|gbp}}',
            '= {{gross}}',
            'After costs: {{gross}} − {{cost|gbp}} = <span class="hl">{{mean}}</span>',
            'Over {{trades}}: {{trades}} × {{mean}} = {{total}}'
          ] },
          { pln: 'The record makes {{gross}} a trade before costs and {{mean}} after them: {{total}} over {{trades}} trades, if the record reflects what the trader will do from now on.' }
        ] },
        { recap: [
          'Average = win rate × average win − loss rate × average loss − costs.'
        ] }
      ]
    },
    {
      title: 'How far luck moves it',
      body: [
        { term: '<dfn>Standard deviation</dfn>: how far a single result usually lands from the average (below, W is the win rate and L the loss rate). <dfn>Standard error</dfn>: how far the average of a record usually lands from the trader\'s true average, by luck alone: the standard deviation divided by the square root of the number of trades.' },
        { box: 'example', tag: 'Worked example: the spread and the error', body: [
          { mb: [
            'Spread of one trade:',
            '  (win + loss) × √(W × L)',
            '= {{sd}}',
            'Standard error after {{trades}}:',
            '  spread ÷ √trades',
            '= <span class="hl">{{se}}</span>',
            'Standard errors from nought: {{errors}}'
          ] },
          { pln: 'One trade lands about {{sd}} from the average; the average of {{trades}} trades lands about {{se}} from the true one by luck alone. The record\'s {{mean}} is only {{errors}} standard errors above nought.' }
        ] },
        { box: 'think', body: [
          '"Twenty-five a trade sounds good. But luck moves the average of a hundred trades by about fifteen. Twenty-five is less than two of those."'
        ] },
        { recap: [
          'Standard error = spread of one trade ÷ √trades.',
          'An average within two standard errors of nought could be luck.'
        ] }
      ]
    },
    {
      title: 'How many trades it takes',
      body: [
        'For the average to sit two standard errors above nought, the standard error must be no more than half the average. Working back from the spread of one trade gives the number of trades needed.',
        { box: 'example', tag: 'Worked example: trades needed', body: [
          { mb: [
            'Trades needed:',
            '  (two × spread ÷ average) squared',
            '= <span class="hl">{{needed}}</span>'
          ] },
          { pln: 'An edge of {{mean}} a trade, with single trades spreading {{sd}}, needs about {{needed}} trades before it stands two standard errors clear of nought.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'A trader is ahead after {{coinTrades}} trades. Doesn\'t that show they have an edge?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> With no edge at all, winning and losing the same amount half the time each, a record of {{coinTrades}} trades ends ahead {{coinAhead|pct1}} of the time, worked out exactly by the course\'s engine. Being ahead is common; it is the size of the lead against the standard error that matters.'
          ] } }
        ] },
        { recap: [
          'Trades needed ≈ (two × spread ÷ average)².',
          'A small edge with a big spread takes many trades to show.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Average: {{mean}}; error: {{se}}',
            'Standard errors from nought: {{errors}}',
            'Trades needed: {{needed}}'
          ] },
          { pln: 'The record averages {{mean}} a trade after costs, but after {{trades}} trades luck alone moves that by about {{se}}, so it could be luck. It takes about {{needed}} trades for an edge this size to show clearly.' }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What does the record make a trade before costs?',
              verdict: '{{gross}}.',
              a: '{{rate|pct0}} × {{win|gbp}} − {{lossRate}} × {{loss|gbp}} = {{gross}}.',
              think: '"Ninety in, fifty-five out."'
            },
            {
              q: 'If the record were four times as long, what would happen to the standard error?',
              verdict: 'It halves.',
              a: 'It is the spread ÷ √trades; four times the trades, twice the square root.',
              think: '"Square root: four times the data, half the error."'
            },
            {
              q: 'How often does a {{coinTrades}}-trade record with no edge end ahead?',
              verdict: '{{coinAhead|pct1}} of the time.',
              a: 'Worked out exactly over every sequence of wins and losses.',
              think: '"Nearly half: being ahead proves little."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'a positive average proves an edge.', right: 'it must stand clear of the standard error: {{errors}} errors here.' },
            { wrong: 'twice the trades halves the error.', right: 'it takes four times the trades.' },
            { wrong: 'being ahead after {{coinTrades}} trades shows skill.', right: 'no edge at all ends ahead {{coinAhead|pct1}} of the time.' },
            { wrong: 'costs are small next to the average.', right: 'here they take {{cost|gbp}} of the {{gross}} a trade.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Average = W × win − L × loss − costs',
            'Spread = (win + loss) × √(W × L)',
            'Error = spread ÷ √trades',
            'Trades needed ≈ (two × spread',
            '  ÷ average) squared'
          ] }
        ] },
        { recap: [
          'A record\'s average is an estimate with an error.',
          'Short records say little; edges need many trades to show.'
        ] }
      ]
    }
  ],

  tool: { name: 'tradeedge', intro: 'Type a record\'s win rate, average win and loss, costs and number of trades. It works out the average, the spread, the standard error and the trades needed.' },

  practice: [
    { q: 'What does the record make a trade after costs?', answer: 'mean', explain: '{{gross}} − {{cost|gbp}} = {{mean}}.' },
    { q: 'What is the spread of one trade?', answer: 'sd', explain: '({{win|gbp}} + {{loss|gbp}}) × √({{rate|pct0}} × {{lossRate}}) = {{sd}}.' },
    { q: 'What is the standard error of the average after {{trades}} trades?', answer: 'se', explain: '{{sd}} ÷ √{{trades}} = {{se}}.' },
    { q: 'About how many trades does it take for this edge to stand two standard errors clear?', answer: 'needed', explain: '({{z}} × {{sd}} ÷ {{mean}}) squared ≈ {{needed}}.' },
    { q: 'To halve a record\'s standard error, the trades must be:', options: ['doubled', 'multiplied by four', 'multiplied by ten'], answer: 'multiplied by four', explain: 'The error is the spread ÷ √trades.' },
    { q: 'A record with no edge, {{coinTrades}} trades long, ends ahead about:', options: ['5% of the time', '25% of the time', '44% of the time'], answer: '44% of the time', explain: '{{coinAhead|pct1}}, worked out exactly by the course\'s engine.' }
  ]
};
