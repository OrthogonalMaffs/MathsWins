/* Trading, Module 3: position sizing.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/trading/module-3/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * The chances of an account halving at some point are worked out exactly by
 * the trading engine (fallChance) and typed here with this note;
 * scripts/test-trading-engine.js checks them. The trade (55%, 2 to 1, no
 * costs) is stated in the text as a supposition.
 */
'use strict';

var inputs = {
  acc: 10000, bigAmt: 1000, smallAmt: 200, losses: 5, frac: 0.10,
  win: 0.55, reward: 2, trades: 300, half: 0.5, whole: 1, two: 2,
  bigRisk: 0.325, smallRisk: 0.10,
  // fallChance(0.55, 2, risk, 300, 0.5), trading engine
  fallBig: 0.4238, fallSmall: 0.0178
};

var results = {
  afterBig: { is: 'acc - losses * bigAmt', as: 'gbpAbs', sign: 'positive' },
  afterSmall: { is: 'acc - losses * smallAmt', as: 'gbpAbs', sign: 'positive' },
  recoverBig: { is: 'acc / afterBig - whole', as: 'pct0' },
  recoverSmall: { is: 'acc / afterSmall - whole', as: 'pct1' },
  afterFrac: { is: 'acc * exp(losses * ln(whole - frac))', as: 'gbpAbs', sign: 'positive' },
  lossRate: { is: 'whole - win', as: 'pct0' },
  kelly: { is: 'win - (whole - win) / reward', as: 'pct1' },
  halfKelly: { is: 'kelly / two', as: 'pct2' },
  doubleKelly: { is: 'kelly * two', as: 'pct0' },
  gKelly: { is: 'exp(win * ln(whole + reward * kelly) + (whole - win) * ln(whole - kelly))', as: 'dec4' },
  gTen: { is: 'exp(win * ln(whole + reward * frac) + (whole - win) * ln(whole - frac))', as: 'dec4' },
  gDouble: { is: 'exp(win * ln(whole + reward * doubleKelly) + (whole - win) * ln(whole - doubleKelly))', as: 'dec4' }
};

module.exports = {
  course: 'trading',
  module: 3,
  title: 'Position sizing',
  sub: 'How much of an account to risk on each trade, worked out: fixed amounts and fixed shares, the gain needed to recover, the Kelly fraction, and the chance of a deep fall.',
  description: 'Position sizing for traders: fixed amounts and fixed shares, the gain needed to recover from a fall, the Kelly fraction, and the chance of halving.',
  next: 'Module 4 asks how many trades it takes to know whether a plan has an edge at all.',

  inputs: inputs,
  results: results,

  problem: [
    'Suppose a trade that wins {{win|pct0}} of the time and makes {{reward}} for every 1 it risks, with no costs: a plan that makes money on average. A trader with {{acc|gbp}} can risk a little or a lot on each trade.',
    'What do {{losses}} losses in a row leave at different sizes? What share of the account makes it grow fastest? And how likely is the account to halve at some point in {{trades}} trades?',
    'By the end of this module you\'ll be able to work it out. (The answers are in section 4.)'
  ],
  one: 'Even with an edge, how much is risked on each trade decides how deep the falls go and how fast the account grows, and risking more than the Kelly fraction gives slower growth and deeper falls.',
  outcomes: [
    'Work out what a run of losses leaves, risking a fixed amount or a fixed share.',
    'Work out the gain needed to recover from a fall.',
    'Work out the Kelly fraction for a trade, and the typical growth at different sizes.',
    'Compare the chance of a deep fall at different sizes.'
  ],
  why: 'Two traders with the same plan can end in very different places. The only difference is how much each risks per trade, and that is a choice made before the first trade.',

  sections: [
    {
      title: 'Losses, and getting back',
      body: [
        { term: '<dfn>Fixed amount</dfn>: risking the same number of pounds on every trade. <dfn>Fixed fraction</dfn>: risking the same share of whatever the account holds at the time.' },
        { box: 'example', tag: 'Worked example: five losses from £10,000', body: [
          { mb: [
            'At {{bigAmt|gbp}} a trade:',
            '  {{acc|gbp}} − {{losses}} × {{bigAmt|gbp}} = {{afterBig}}',
            'Gain to get back:',
            '  {{acc|gbp}} ÷ {{afterBig}} − {{whole}} = {{recoverBig}}',
            'At {{smallAmt|gbp}} a trade:',
            '  {{acc|gbp}} − {{losses}} × {{smallAmt|gbp}} = {{afterSmall}}',
            'Gain to get back:',
            '  {{acc|gbp}} ÷ {{afterSmall}} − {{whole}} = <span class="hl">{{recoverSmall}}</span>'
          ] },
          { pln: 'The same five losses leave {{afterBig}} at {{bigAmt|gbp}} a trade, needing a gain of {{recoverBig}} to get back, and {{afterSmall}} at {{smallAmt|gbp}} a trade, needing {{recoverSmall}}.' }
        ] },
        'Risking a fixed fraction, each loss takes a share of what is left, so the account shrinks more slowly as it falls: {{losses}} losses at {{frac|pct0}} of what is left leave {{afterFrac}}.',
        { box: 'trap', tag: 'Trap question', body: [
          'An account falls by half. Does a gain of half get it back?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: it needs a gain of {{recoverBig}}.</strong> Half of {{acc|gbp}} is {{afterBig}}, and getting from {{afterBig}} back to {{acc|gbp}} means doubling it. Falls and the gains that undo them are not the same size.'
          ] } }
        ] },
        { recap: [
          'Losses at a fixed amount: account − losses × amount.',
          'Gain to get back = start ÷ what is left − 1: bigger than the fall.'
        ] }
      ]
    },
    {
      title: 'The Kelly fraction',
      body: [
        { term: '<dfn>Typical growth</dfn>: what the account is multiplied by per trade over many trades, the average taken by multiplying (a geometric average). <dfn>Kelly fraction</dfn>: the share of the account risked on each trade that makes the typical growth as big as it can be.' },
        'For a trade that wins a ratio R for each 1 risked, with win rate W, the Kelly fraction is W − (1 − W) ÷ R. It is worked out once, here, from figures taken as known.',
        { box: 'example', tag: 'Worked example: 55% at 2 to 1', body: [
          { mb: [
            'Kelly: {{win|pct0}} − {{lossRate}} ÷ {{reward}} = <span class="hl">{{kelly}}</span>',
            'Typical growth a trade:',
            '  at {{frac|pct0}}: × {{gTen}}',
            '  at {{kelly}} (Kelly): × {{gKelly}}',
            '  at {{doubleKelly}}: × {{gDouble}}'
          ] },
          { pln: 'Risking {{kelly}} of the account on each trade makes it grow fastest: × {{gKelly}} a trade, typically. At {{frac|pct0}} it grows more slowly, × {{gTen}}; at twice Kelly, {{doubleKelly}}, it shrinks, × {{gDouble}}, though every trade still makes money on average.' }
        ] },
        { wonder: {
          title: 'How can a trade that makes money on average shrink the account?',
          body: [
            'Gains and losses multiply. Risking {{doubleKelly}}, a win multiplies the account by more than two, but a loss leaves about a third of it, and the losses do more damage than the wins repair. The average of one trade is positive; the account that lives through many of them shrinks.'
          ]
        } },
        { recap: [
          'Kelly = W − (1 − W) ÷ R.',
          'Risking more than Kelly grows the account more slowly; twice Kelly can shrink it.'
        ] }
      ]
    },
    {
      title: 'Deep falls',
      body: [
        'Growth is the long run. Along the way the account rises and falls, and the bigger the share risked, the deeper the falls. Worked out exactly over every sequence of wins and losses by the course\'s engine, for the same trade over {{trades}} trades:',
        { table: {
          head: ['Risked on each trade', 'Halves at some point in 300 trades'],
          numeric: [1],
          rows: [
            ['{{bigRisk|pct1}} (Kelly)', '{{fallBig|pct1}}'],
            ['{{smallRisk|pct0}}', '{{fallSmall|pct1}}']
          ]
        } },
        { pln: 'Risking the Kelly fraction, {{bigRisk|pct1}}, the account halves at some point in {{trades}} trades {{fallBig|pct1}} of the time; risking {{smallRisk|pct0}}, {{fallSmall|pct1}}. At {{two}}% a trade, the engine puts it below one in a billion.' },
        { box: 'think', body: [
          '"Kelly gives the fastest growth if the figures are right, and a deep fall nearly half the time. A smaller share grows more slowly and falls less."'
        ] },
        'The Kelly fraction depends on the win rate and the ratio being known. In practice both are estimates from past trades, and Module 4 shows how uncertain such estimates are; a fraction worked out from figures that are too hopeful is too big.',
        { recap: [
          'Bigger shares risked mean deeper falls along the way.',
          'The Kelly fraction is only as good as the figures it comes from.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Five losses: {{afterBig}} or {{afterSmall}}',
            'Kelly: {{win|pct0}} − {{lossRate}} ÷ {{reward}} = {{kelly}}',
            'Halves, at Kelly: {{fallBig|pct1}}',
            'Halves, at {{smallRisk|pct0}}: {{fallSmall|pct1}}'
          ] },
          { pln: 'Five losses leave {{afterBig}} at {{bigAmt|gbp}} a trade and {{afterSmall}} at {{smallAmt|gbp}}. The account grows fastest risking {{kelly}}, but then halves at some point in {{trades}} trades {{fallBig|pct1}} of the time, against {{fallSmall|pct1}} at {{smallRisk|pct0}}.' }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What gain does an account need after falling to {{afterSmall}} from {{acc|gbp}}?',
              verdict: '{{recoverSmall}}.',
              a: '{{acc|gbp}} ÷ {{afterSmall}} − {{whole}} = {{recoverSmall}}.',
              think: '"Ten thousand over nine thousand."'
            },
            {
              q: 'What is the Kelly fraction for a trade that wins {{win|pct0}} at {{reward}} to 1?',
              verdict: '{{kelly}}.',
              a: '{{win|pct0}} − {{lossRate}} ÷ {{reward}} = {{kelly}}.',
              think: '"Fifty-five less forty-five over two."'
            },
            {
              q: 'Risking twice the Kelly fraction, does the account grow?',
              verdict: 'No: it shrinks, typically.',
              a: 'At {{doubleKelly}}, × {{gDouble}} a trade, typically.',
              think: '"The losses do more damage than the wins repair."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'a 50% fall needs a 50% gain to recover.', right: 'it needs {{recoverBig}}.' },
            { wrong: 'with an edge, the more risked, the faster the account grows.', right: 'past the Kelly fraction growth slows; at twice it the account shrinks.' },
            { wrong: 'the Kelly fraction is safe.', right: 'here it halves the account at some point {{fallBig|pct1}} of the time in {{trades}} trades.' },
            { wrong: 'the win rate in the Kelly sum is a known fact.', right: 'it is an estimate; too hopeful, and the fraction is too big.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Gain to get back = start ÷ left − {{whole}}',
            'Kelly = W − ({{whole}} − W) ÷ R',
            'Typical growth = ({{whole}} + R f)^W',
            '  × ({{whole}} − f)^({{whole}} − W)'
          ] }
        ] },
        { recap: [
          'Sizing decides how deep the falls go.',
          'Kelly maximises growth, if the figures are right, at the price of deep falls.'
        ] }
      ]
    }
  ],

  tool: { name: 'possize', intro: 'Type an account, a win rate, a reward-to-risk ratio, the share risked on each trade, the trades and a number of losses. It works out the Kelly fraction, what the losses leave, the typical growth and the chance of halving.' },

  practice: [
    { q: 'What do {{losses}} losses at {{bigAmt|gbp}} leave of {{acc|gbp}}?', answer: 'afterBig', explain: '{{acc|gbp}} − {{losses}} × {{bigAmt|gbp}} = {{afterBig}}.' },
    { q: 'What gain does that account need to get back to {{acc|gbp}}?', answer: 'recoverBig', explain: '{{acc|gbp}} ÷ {{afterBig}} − {{whole}} = {{recoverBig}}.' },
    { q: 'What is the Kelly fraction for a trade that wins {{win|pct0}} at {{reward}} to 1?', answer: 'kelly', explain: '{{win|pct0}} − {{lossRate}} ÷ {{reward}} = {{kelly}}.' },
    { q: 'What is half the Kelly fraction?', answer: 'halfKelly', explain: '{{kelly}} ÷ {{two}} = {{halfKelly}}.' },
    { q: 'Risking a fixed {{frac|pct0}} of what is left, what do {{losses}} losses leave of {{acc|gbp}}?', answer: 'afterFrac', explain: 'Each loss leaves {{frac|pct0}} less of what was there; five times over, {{afterFrac}}.' },
    { q: 'At twice the Kelly fraction, the account typically:', options: ['grows fastest', 'grows more slowly than at Kelly but still grows', 'shrinks'], answer: 'shrinks', explain: 'At {{doubleKelly}}, × {{gDouble}} a trade, typically: below 1.' }
  ]
};
