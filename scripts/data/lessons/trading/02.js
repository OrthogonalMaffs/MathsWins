/* Trading, Module 2: reward and risk.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/trading/module-2/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * The chance of a run of ten losses in 500 trades is worked out exactly by the
 * trading engine (lossRun) and typed here with this note;
 * scripts/test-trading-engine.js checks it. The two strategies and the 10%
 * cost are stated in the text as suppositions.
 */
'use strict';

var inputs = {
  trades: 100, winA: 0.70, aWin: 1, aLoss: 3, winB: 0.35, bWin: 3, bLoss: 1,
  cost: 0.10, whole: 1, two: 2,
  longTrades: 500, runLength: 10,
  // lossRun(500, 10, 0.65), trading engine
  runChance: 0.9133
};

var results = {
  aWins: { is: 'trades * winA', as: 'int' },
  aLosses: { is: 'trades - aWins', as: 'int' },
  aResult: { is: 'aWins * aWin - aLosses * aLoss', as: 'gbpSigned' },
  bWins: { is: 'trades * winB', as: 'int' },
  bLosses: { is: 'trades - bWins', as: 'int' },
  bResult: { is: 'bWins * bWin - bLosses * bLoss', as: 'gbpSigned' },
  ratioA: { is: 'aWin / aLoss', as: 'dec2' },
  ratioB: { is: 'bWin / bLoss', as: 'int' },
  beA: { is: 'whole / (whole + aWin / aLoss)', as: 'pct0' },
  beB: { is: 'whole / (whole + ratioB)', as: 'pct0' },
  beTwo: { is: 'whole / (whole + two)', as: 'pct1' },
  lossB: { is: 'whole - winB', as: 'pct0' },
  expB: { is: 'winB * ratioB - (whole - winB)', as: 'dec2' },
  expBCost: { is: 'expB - cost', as: 'dec2' },
  beBCost: { is: '(whole + cost) / (whole + ratioB)', as: 'pct1' },
  runAt: { is: 'exp(runLength * ln(whole - winB))', as: 'pct2' }
};

module.exports = {
  course: 'trading',
  module: 2,
  title: 'Reward and risk',
  sub: 'Why a win rate alone says nothing, how the size of wins and losses sets the win rate needed to break even, what costs do to it, and how long losing runs get.',
  description: 'Why a trading win rate means nothing without the size of wins and losses, the break-even win rate, what costs do, and how long losing runs get.',
  next: 'Module 3 asks how much of an account to risk on each trade: fixed amounts and fixed shares, the Kelly fraction, and the chance of a deep fall.',

  inputs: inputs,
  results: results,

  problem: [
    'Suppose two trading plans. Plan A wins {{winA|pct0}} of the time, making {{aWin|gbp}} on a win and losing {{aLoss|gbp}} on a loss. Plan B wins only {{winB|pct0}} of the time, making {{bWin|gbp}} on a win and losing {{bLoss|gbp}} on a loss.',
    'Which makes money over {{trades}} trades? What win rate does each need to break even? And how likely is Plan B to meet ten losses in a row in {{longTrades}} trades?',
    'By the end of this module you\'ll be able to work it out. (The answers are in section 4.)'
  ],
  one: 'A plan makes money only if its win rate times what it wins beats its loss rate times what it loses; the win rate it needs falls as its wins grow against its losses.',
  outcomes: [
    'Work out a plan\'s result over many trades from its win rate and the size of its wins and losses.',
    'Work out the win rate needed to break even for any reward-to-risk ratio.',
    'Work out what costs do to the average result and to the break-even win rate.',
    'Explain how often long runs of losses happen in a plan that makes money.'
  ],
  why: 'A high win rate feels like success, and a run of losses feels like failure. Neither says whether a plan makes money; this arithmetic does.',

  sections: [
    {
      title: 'Win rate is not enough',
      body: [
        { term: '<dfn>Win rate</dfn>: the share of trades that make money. <dfn>Reward-to-risk ratio</dfn>: what a winning trade makes for each £1 a losing trade loses; "3 to 1" means wins of £3 for losses of £1.' },
        { box: 'example', tag: 'Worked example: 100 trades of each plan', body: [
          { mb: [
            'A: {{aWins}} × {{aWin|gbp}} − {{aLosses}} × {{aLoss|gbp}}',
            '= <span class="hl">{{aResult}}</span>',
            'B: {{bWins}} × {{bWin|gbp}} − {{bLosses}} × {{bLoss|gbp}}',
            '= <span class="hl">{{bResult}}</span>',
            'A\'s ratio: {{aWin|gbp}} ÷ {{aLoss|gbp}} = {{ratioA}}',
            'B\'s ratio: {{bWin|gbp}} ÷ {{bLoss|gbp}} = {{ratioB}}'
          ] },
          { pln: 'Over {{trades}} trades, Plan A wins {{aWins}} times and ends {{aResult}}; Plan B wins only {{bWins}} times and ends {{bResult}}. A\'s reward-to-risk ratio is {{ratioA}} to 1: its wins are a third the size of its losses. B\'s is {{ratioB}} to 1.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'Plan A wins {{winA|pct0}} of its trades. Must it be making money?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: it ends {{aResult}} over {{trades}} trades.</strong> Its {{aLosses}} losses of {{aLoss|gbp}} outweigh its {{aWins}} wins of {{aWin|gbp}}. A plan that takes small wins quickly and lets losses grow can win most of the time and still lose money.'
          ] } }
        ] },
        { recap: [
          'Result = wins × win size − losses × loss size.',
          'A high win rate can still lose money.'
        ] }
      ]
    },
    {
      title: 'The break-even win rate',
      body: [
        'Risk £1 a trade at a ratio of R to 1. On average a trade makes win rate × R and loses (1 − win rate) × £1. Setting those equal gives the win rate at which the plan neither makes nor loses money: 1 ÷ (1 + R).',
        { box: 'example', tag: 'Worked example: three ratios', body: [
          { mb: [
            'At {{two}} to 1: {{whole}} ÷ ({{whole}} + {{two}}) = {{beTwo}}',
            'B, at {{ratioB}} to 1:',
            '  {{whole}} ÷ ({{whole}} + {{ratioB}}) = <span class="hl">{{beB}}</span>',
            'A, at {{ratioA}} to 1:',
            '  {{whole}} ÷ ({{whole}} + {{aWin}} ÷ {{aLoss}}) = {{beA}}'
          ] },
          { pln: 'At {{two}} to 1 a plan breaks even winning {{beTwo}} of the time. Plan B needs {{beB}} and wins {{winB|pct0}}; Plan A needs {{beA}} and wins only {{winA|pct0}}.' }
        ] },
        { box: 'think', body: [
          '"How big are the wins against the losses? Three to one: I need to win one in four. One to three: three in four."'
        ] },
        { recap: [
          'Break-even win rate = 1 ÷ (1 + ratio).',
          'Bigger wins against losses need fewer of them.'
        ] }
      ]
    },
    {
      title: 'Costs and losing runs',
      body: [
        { term: '<dfn>Expectancy</dfn>: a plan\'s average result per trade, here per £1 risked.' },
        'Every trade also pays its costs (Module 1). Suppose costs come to {{cost|pct0}} of the amount risked on each trade.',
        { box: 'example', tag: 'Worked example: Plan B, per £1 risked', body: [
          { mb: [
            'Before costs:',
            '  {{winB|pct0}} × {{ratioB}} − {{lossB}} = {{expB}}',
            'After costs: {{expB}} − {{cost|dec2}} = {{expBCost}}',
            'Break-even with costs:',
            '  ({{whole}} + {{cost|pct0}}) ÷ ({{whole}} + {{ratioB}}) = {{beBCost}}'
          ] },
          { pln: 'Plan B makes {{expB}} per £1 risked before costs and {{expBCost}} after them. Costs raise the win rate it needs from {{beB}} to {{beBCost}}.' }
        ] },
        'A plan that makes money on average still loses most of its trades if its win rate is low, and losses come in runs. For Plan B, ten losses in a row from any given trade has a chance of {{lossB}} multiplied by itself ten times: {{runAt}}. Somewhere in {{longTrades}} trades, worked out exactly by the course\'s engine, the chance of at least one such run is {{runChance|pct1}}.',
        { wonder: {
          title: 'Doesn\'t a run of ten losses mean the plan has stopped working?',
          body: [
            'Not by itself. For Plan B, a run of ten somewhere in {{longTrades}} trades is expected: {{runChance|pct1}}. A run says only that losses come in runs; whether the plan still makes money is a question about many trades, which Module 4 takes up.'
          ]
        } },
        { recap: [
          'Expectancy = win rate × ratio − loss rate − costs.',
          'Costs raise the break-even win rate.',
          'Long losing runs are normal at a low win rate.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'A over {{trades}}: {{aResult}}; needs {{beA}}',
            'B over {{trades}}: {{bResult}}; needs {{beB}}',
            'B, ten losses in {{longTrades}}: {{runChance|pct1}}'
          ] },
          { pln: 'Plan A loses money winning {{winA|pct0}} of the time, because it needs {{beA}}. Plan B makes money winning {{winB|pct0}}, because it needs {{beB}}, and over {{longTrades}} trades it will very likely meet a run of ten losses.' }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What win rate does a plan with a reward-to-risk ratio of {{two}} to 1 need to break even?',
              verdict: '{{beTwo}}.',
              a: '{{whole}} ÷ ({{whole}} + {{two}}) = {{beTwo}}.',
              think: '"One in three."'
            },
            {
              q: 'What is Plan B\'s expectancy per £1 risked, before costs?',
              verdict: '{{expB}}.',
              a: '{{winB|pct0}} × {{ratioB}} − {{lossB}} = {{expB}}.',
              think: '"A hundred and five pence back, sixty-five out."'
            },
            {
              q: 'Plan B meets ten losses in a row. Is that a surprise over {{longTrades}} trades?',
              verdict: 'No.',
              a: 'At a {{winB|pct0}} win rate, at least one such run in {{longTrades}} trades has a chance of {{runChance|pct1}}.',
              think: '"Losses come in runs."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'a high win rate means a plan makes money.', right: 'Plan A wins {{winA|pct0}} and ends {{aResult}}.' },
            { wrong: 'a low win rate means a plan loses money.', right: 'Plan B wins {{winB|pct0}} and ends {{bResult}}.' },
            { wrong: 'costs are small enough to ignore.', right: 'here they take the break-even win rate from {{beB}} to {{beBCost}}.' },
            { wrong: 'ten losses in a row means a plan is broken.', right: 'at {{winB|pct0}}, a run of ten in {{longTrades}} trades is likely: {{runChance|pct1}}.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Ratio = win size ÷ loss size',
            'Break-even = {{whole}} ÷ ({{whole}} + ratio)',
            'Expectancy = win × ratio − loss',
            '  − costs, per pound risked',
            'With costs: ({{whole}} + cost) ÷ ({{whole}} + ratio)'
          ] }
        ] },
        { recap: [
          'Judge a plan by its expectancy, not its win rate.',
          'Losing runs come with a low win rate, even in a plan that makes money.'
        ] }
      ]
    }
  ],

  tool: { name: 'rr', intro: 'Type a win rate, a reward-to-risk ratio, a cost, the amount risked and a number of trades. It works out the average result, the break-even win rate and the chance of a run of losses.' },

  practice: [
    { q: 'What does Plan A end with over {{trades}} trades?', answer: 'aResult', explain: '{{aWins}} × {{aWin|gbp}} − {{aLosses}} × {{aLoss|gbp}} = {{aResult}}.' },
    { q: 'What does Plan B end with over {{trades}} trades?', answer: 'bResult', explain: '{{bWins}} × {{bWin|gbp}} − {{bLosses}} × {{bLoss|gbp}} = {{bResult}}.' },
    { q: 'What win rate does Plan B need to break even?', answer: 'beB', explain: '{{whole}} ÷ ({{whole}} + {{ratioB}}) = {{beB}}.' },
    { q: 'What is Plan B\'s expectancy per £1 risked after {{cost|pct0}} costs?', answer: 'expBCost', explain: '{{expB}} − {{cost|dec2}} = {{expBCost}}.' },
    { q: 'What win rate does Plan B need to break even with {{cost|pct0}} costs?', answer: 'beBCost', explain: '({{whole}} + {{cost|pct0}}) ÷ ({{whole}} + {{ratioB}}) = {{beBCost}}.' },
    { q: 'Which matters for whether a plan makes money?', options: ['The win rate alone', 'The win rate and the size of wins against losses', 'The longest losing run'], answer: 'The win rate and the size of wins against losses', explain: 'Plan A wins {{winA|pct0}} and loses money; Plan B wins {{winB|pct0}} and makes money.' }
  ]
};
