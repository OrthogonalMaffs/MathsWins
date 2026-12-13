/* Trading, Module 6: drawdowns.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/trading/module-6/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * The chances of a fall are worked out exactly by the trading engine
 * (fallChance) and typed here with this note; scripts/test-trading-engine.js
 * checks them. The trade (45% at 1.5 to 1, no costs) is stated in the text as
 * a supposition.
 */
'use strict';

var inputs = {
  win: 0.45, reward: 1.5, trades: 1000, small: 0.01, big: 0.02, whole: 1,
  f10: 0.10, f20: 0.20, f30: 0.30, f50: 0.50, f70: 0.70,
  // fallChance(0.45, 1.5, risk, 1000, 1 − fall), trading engine
  s10: 0.1824, b10: 0.4335, s20: 0.0291, b20: 0.1850, s30: 0.0036, b30: 0.0698
};

var results = {
  expect: { is: 'win * reward - (whole - win)', as: 'dec3' },
  lossRate: { is: 'whole - win', as: 'pct0' },
  r10: { is: 'whole / (whole - f10) - whole', as: 'pct1' },
  r20: { is: 'whole / (whole - f20) - whole', as: 'pct0' },
  r30: { is: 'whole / (whole - f30) - whole', as: 'pct1' },
  r50: { is: 'whole / (whole - f50) - whole', as: 'pct0' },
  r70: { is: 'whole / (whole - f70) - whole', as: 'pct1' },
  times20: { is: 'b20 / s20', as: 'dec1' },
  fall20small: { is: 's20', as: 'pct1' }
};

module.exports = {
  course: 'trading',
  module: 6,
  title: 'Drawdowns',
  sub: 'The falls every account meets on the way, even with an edge: the gain it takes to recover from one, how often falls of each depth come, and what doubling the size risked does to them.',
  description: 'Drawdowns in trading: the gain needed to recover from a fall, how often falls of each depth happen even with an edge, and what doubling the risk does.',
  next: 'That is the end of the course. Its formula cards together are a summary of everything it has covered.',

  inputs: inputs,
  results: results,

  problem: [
    'Suppose a trade that wins {{win|pct0}} of the time at {{reward|dec1}} to 1, with no costs: it makes money on average. One trader risks {{small|pct0}} of the account on each trade, another {{big|pct0}}.',
    'Over {{trades|count}} trades, how often does each account fall {{f20|pct0}} below where it started at some point? And what gain does a {{f20|pct0}} fall need to recover?',
    'By the end of this module you\'ll be able to work it out. (The answers are in section 4.)'
  ],
  one: 'Falls are part of every record, a fall needs a bigger gain to undo it, and risking twice as much makes deep falls far more than twice as likely.',
  outcomes: [
    'Work out the gain needed to recover from a fall.',
    'Read how often falls of each depth come for a given size risked.',
    'Explain why doubling the size risked more than doubles the chance of a deep fall.',
    'Explain why a fall alone doesn\'t show that a plan has stopped working.'
  ],
  why: 'Plans are given up in drawdowns. Knowing how deep and how often falls come, before they come, is the difference between a fall that was expected and one that looks like failure.',

  sections: [
    {
      title: 'The recovery problem',
      body: [
        { term: '<dfn>Drawdown</dfn>: a fall in an account from a high point, as a share of that high point.' },
        'After a fall, the account is smaller, so the same percentage gain adds back less than the fall took away.',
        { box: 'example', tag: 'Worked example: a 20% fall', body: [
          { mb: [
            'Gain to get back:',
            '  {{whole}} ÷ ({{whole}} − {{f20|pct0}}) − {{whole}} = <span class="hl">{{r20}}</span>'
          ] },
          { pln: 'A fall of {{f20|pct0}} leaves {{whole}} − {{f20|pct0}} of the account, and getting back needs a gain of {{r20}}.' }
        ] },
        { table: {
          head: ['Fall', 'Gain to get back'],
          numeric: [0, 1],
          rows: [
            ['{{f10|pct0}}', '{{r10}}'], ['{{f20|pct0}}', '{{r20}}'], ['{{f30|pct0}}', '{{r30}}'], ['{{f50|pct0}}', '{{r50}}'], ['{{f70|pct0}}', '{{r70}}']
          ]
        } },
        { pln: 'The deeper the fall, the faster the gain needed grows: {{r10}} after {{f10|pct0}}, {{r50}} after {{f50|pct0}}, {{r70}} after {{f70|pct0}}.' },
        { recap: [
          'Gain to get back = 1 ÷ (1 − fall) − 1.',
          'It grows faster than the fall.'
        ] }
      ]
    },
    {
      title: 'How deep, how often',
      body: [
        'This trade makes {{expect}} per £1 risked on average. Worked out exactly over every sequence of wins and losses by the course\'s engine, the chance that the account falls below where it started by each amount at some point in {{trades|count}} trades:',
        { box: 'example', tag: 'Worked example: the expectancy', body: [
          { mb: [
            'Per £1 risked:',
            '  {{win|pct0}} × {{reward|dec1}} − {{lossRate}} = {{expect}}'
          ] },
          { pln: 'Each trade makes {{expect}} for every £1 it risks, on average: a plan with an edge.' }
        ] },
        { table: {
          head: ['Falls at some point', 'Risking 1%', 'Risking 2%'],
          numeric: [1, 2],
          rows: [
            ['{{f10|pct0}} or more', '{{s10|pct1}}', '{{b10|pct1}}'],
            ['{{f20|pct0}} or more', '{{s20|pct1}}', '{{b20|pct1}}'],
            ['{{f30|pct0}} or more', '{{s30|pct1}}', '{{b30|pct1}}']
          ]
        } },
        { pln: 'Risking {{small|pct0}}, a fall of {{f20|pct0}} comes {{s20|pct1}} of the time; risking {{big|pct0}}, {{b20|pct1}}: about {{times20}} times as often, not twice.' },
        { box: 'think', body: [
          '"Twice the size, so each loss is twice as deep, and it takes half as many losses in a row to reach the same fall. Half as many losses in a row is far more likely."'
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'Risking twice as much per trade, are deep falls about twice as likely?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: far more.</strong> A {{f20|pct0}} fall is {{times20}} times as likely risking {{big|pct0}} as risking {{small|pct0}}, and a {{f30|pct0}} fall goes from {{s30|pct1}} to {{b30|pct1}}. Doubling the size halves the run of losses needed to reach a given fall.'
          ] } }
        ] },
        { recap: [
          'Even with an edge, falls of 10% and more are common.',
          'Doubling the size risked more than doubles the chance of a deep fall.'
        ] }
      ]
    },
    {
      title: 'A fall is not a verdict',
      body: [
        'Every plan in this module makes money on average, and still falls {{f10|pct0}} at some point {{s10|pct1}} of the time even at {{small|pct0}} a trade. A fall that the figures say will come is not evidence that the plan has stopped working; Module 4\'s standard error is how a record is judged, over many trades.',
        { wonder: {
          title: 'Then how is a plan that really has stopped working told apart?',
          body: [
            'By the record since the change, judged as Module 4 judges any record: its average against its standard error. A single fall, or a single run of losses (Module 2), is what an edge looks like along the way, as often as the figures above say.'
          ]
        } },
        { recap: [
          'Falls come with an edge, as often as the sums say.',
          'Judge a plan by its record against luck, not by its latest fall.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Falls 20%, at 1%: {{s20|pct1}}',
            'Falls 20%, at 2%: {{b20|pct1}}',
            'Gain to get back:',
            '  {{whole}} ÷ ({{whole}} − {{f20|pct0}}) − {{whole}} = {{r20}}'
          ] },
          { pln: 'Over {{trades|count}} trades, the account falls {{f20|pct0}} at some point {{s20|pct1}} of the time risking {{small|pct0}} and {{b20|pct1}} risking {{big|pct0}}. Getting back from a {{f20|pct0}} fall needs {{r20}}.' }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What gain does a {{f50|pct0}} fall need to recover?',
              verdict: '{{r50}}.',
              a: '{{whole}} ÷ ({{whole}} − {{f50|pct0}}) − {{whole}} = {{r50}}.',
              think: '"Half gone: double what is left."'
            },
            {
              q: 'Risking {{big|pct0}}, how often does the account fall {{f30|pct0}} at some point in {{trades|count}} trades?',
              verdict: '{{b30|pct1}}.',
              a: 'From the engine\'s exact count; at {{small|pct0}}, {{s30|pct1}}.',
              think: '"Small edge, doubled size: deep falls come."'
            },
            {
              q: 'The account falls {{f10|pct0}}. Has the plan stopped working?',
              verdict: 'Not on that alone.',
              a: 'Even at {{small|pct0}} a trade, a {{f10|pct0}} fall comes {{s10|pct1}} of the time with this edge.',
              think: '"Expected falls aren\'t evidence."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'a {{f20|pct0}} fall needs a {{f20|pct0}} gain.', right: 'it needs {{r20}}.' },
            { wrong: 'twice the risk, twice the chance of a deep fall.', right: 'about {{times20}} times, for a {{f20|pct0}} fall here.' },
            { wrong: 'with an edge, falls are rare.', right: 'a {{f10|pct0}} fall comes {{s10|pct1}} of the time even at {{small|pct0}}.' },
            { wrong: 'a fall shows the plan is broken.', right: 'judge the record against its standard error.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Gain to get back = {{whole}} ÷ ({{whole}} − fall) − {{whole}}',
            'Twice the size: half the run of',
            '  losses to reach a fall',
            'Judge by the record, not the fall'
          ] }
        ] },
        { recap: [
          'Falls come with every edge.',
          'Size decides how deep, and how often.'
        ] }
      ]
    }
  ],

  tool: { name: 'drawdown', intro: 'Type a win rate, a ratio, the share risked, the trades and a fall. It works out exactly how often the account falls that far at some point, and the gain needed to get back.' },

  practice: [
    { q: 'What gain does a {{f30|pct0}} fall need to recover?', answer: 'r30', explain: '{{whole}} ÷ ({{whole}} − {{f30|pct0}}) − {{whole}} = {{r30}}.' },
    { q: 'What gain does a {{f70|pct0}} fall need to recover?', answer: 'r70', explain: '{{whole}} ÷ ({{whole}} − {{f70|pct0}}) − {{whole}} = {{r70}}.' },
    { q: 'What is this trade\'s expectancy per £1 risked?', answer: 'expect', explain: '{{win|pct0}} × {{reward|dec1}} − {{lossRate}} = {{expect}}.' },
    { q: 'Risking {{small|pct0}}, how often does the account fall {{f20|pct0}} at some point in {{trades|count}} trades?', answer: 'fall20small', explain: 'From the engine\'s exact count over every sequence: {{fall20small}}.' },
    { q: 'Doubling the share risked makes a deep fall:', options: ['about half as likely', 'about twice as likely', 'more than twice as likely'], answer: 'more than twice as likely', explain: 'A {{f20|pct0}} fall: {{s20|pct1}} at {{small|pct0}}, {{b20|pct1}} at {{big|pct0}}.' },
    { q: 'A plan with an edge falls {{f10|pct0}}. On that alone:', options: ['it has stopped working', 'nothing is shown either way', 'it is about to recover'], answer: 'nothing is shown either way', explain: 'Falls of {{f10|pct0}} come {{s10|pct1}} of the time even with this edge.' }
  ]
};
