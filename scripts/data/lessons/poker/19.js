/* Poker School, Module 19: Variance and Downswings.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/poker/module-19/index.html; the format and the teaching standard are
 * in .claude/rules/lesson-standard.md.
 *
 * Results over n hands: average = win rate x n / 100; swing (standard
 * deviation) = SD x sqrt(n / 100). The chance of a loss is the share of a
 * normal curve below zero, phi(-average / swing). A 95% range is 1.96 swings
 * either side. The chance of ever falling D below where you are now is
 * e^(-2 x win rate x D / SD squared), the same formula as Module 18's risk of
 * ruin. The win rate (5) and standard deviation (80) per 100 hands are
 * assumptions, and the lesson says so; it also says the normal curve fits
 * cash-game results over many hands, not tournaments.
 */
'use strict';

var inputs = {
  wr: 5, sd: 80, per: 100, z95: 1.96, two: 2, whole: 1,
  n1: 1000, n2: 10000, n3: 50000, n4: 100000,
  // A friend's results
  seen: 15, margin: 2,
  // Downswings, in buy-ins of 100 big blinds
  d5: 5, d10: 10, d20: 20,
  // Your turn
  qN: 40000, qSeen: 8
};

function blocks(n) { return n + ' / per'; }
function avg(n) { return 'wr * ' + n + ' / per'; }
function swing(n) { return 'sd * sqrt(' + n + ' / per)'; }
function lose(n) { return 'phi(0 - (' + avg(n) + ') / (' + swing(n) + '))'; }
function marginOf(n) { return 'z95 * sd / sqrt(' + n + ' / per)'; }
function drop(d) { return 'exp(0 - two * wr * ' + d + ' * per / (sd * sd))'; }

var results = {
  // Section 1: the size of the edge and the swing
  blocks2: { is: blocks('n2'), as: 'count' },
  root2: { is: 'sqrt(n2 / per)', as: 'count' },
  avg1: { is: avg('n1'), as: 'count' }, swing1: { is: swing('n1'), as: 'countRound' },
  avg2: { is: avg('n2'), as: 'count' }, swing2: { is: swing('n2'), as: 'countRound' },
  avg3: { is: avg('n3'), as: 'count' }, swing3: { is: swing('n3'), as: 'countRound' },
  avg4: { is: avg('n4'), as: 'count' }, swing4: { is: swing('n4'), as: 'countRound' },
  avgPer: { is: 'wr', as: 'count' },
  cross: { is: '(sd / wr) * (sd / wr) * per', as: 'count' },
  // Section 2: the chance of a loss
  ratio2: { is: '(' + avg('n2') + ') / (' + swing('n2') + ')', as: 'dec3' },
  lose1: { is: lose('n1'), as: 'pct1' },
  lose2: { is: lose('n2'), as: 'pct1' },
  lose3: { is: lose('n3'), as: 'pct1' },
  lose4: { is: lose('n4'), as: 'pct1' },
  low2: { is: avg('n2') + ' - z95 * ' + swing('n2'), as: 'countRound' },
  high2: { is: avg('n2') + ' + z95 * ' + swing('n2'), as: 'countRound' },
  spread2: { is: 'z95 * ' + swing('n2'), as: 'countRound' },
  // Section 3: how well a win rate is known
  perBlock2: { is: 'sd / sqrt(n2 / per)', as: 'dec1' },
  margin2: { is: marginOf('n2'), as: 'dec2' },
  seenLow: { is: 'seen - ' + marginOf('n2'), as: 'signed1' },
  seenHigh: { is: 'seen + ' + marginOf('n2'), as: 'signed1' },
  margin1: { is: marginOf('n1'), as: 'dec1' },
  margin3: { is: marginOf('n3'), as: 'dec1' },
  margin4: { is: marginOf('n4'), as: 'dec1' },
  margin2a: { is: marginOf('n2'), as: 'dec1' },
  needHands: { is: '(z95 * sd / margin) * (z95 * sd / margin) * per', as: 'countRound' },
  // Section 4: downswings
  variance: { is: 'sd * sd', as: 'count' },
  drop5: { is: drop('d5'), as: 'pct1' },
  drop10: { is: drop('d10'), as: 'pct1' },
  drop20: { is: drop('d20'), as: 'pct1' },
  bb10: { is: 'd10 * per', as: 'count' },
  power10: { is: 'two * wr * d10 * per / (sd * sd)', as: 'dec2' },
  // Your turn and practice
  qBlocks: { is: 'qN / per', as: 'count' },
  qRoot: { is: 'sqrt(qN / per)', as: 'count' },
  qAvg: { is: avg('qN'), as: 'count' },
  qSwing: { is: swing('qN'), as: 'count' },
  qMargin: { is: marginOf('qN'), as: 'dec2' },
  qPerBlock: { is: 'sd / sqrt(qN / per)', as: 'dec1' },
  qLow: { is: 'qSeen - ' + marginOf('qN'), as: 'signed1' },
  qHigh: { is: 'qSeen + ' + marginOf('qN'), as: 'signed1' },
  qLose: { is: lose('qN'), as: 'pct1' }
};

module.exports = {
  course: 'poker',
  module: 19,
  title: 'Variance and downswings',
  sub: 'How long luck can hide a real edge, and how far a winning player\'s results can fall.',
  description: 'Poker variance worked out: the chance a winning player is behind after any number of hands, how well results show a win rate, and how deep downswings go.',
  next: 'Next: Module 20, tilt and discipline: what losing does to decisions, and what it costs.',

  inputs: inputs,
  results: results,

  hands: {},

  problem: [
    'You are a winning cash-game player. Assume your true win rate is {{wr}} big blinds per {{per}} hands, with a standard deviation of {{sd}} (both as in Module 18).',
    'You play {{n2|count}} hands, which is several months for most people who play in their spare time.',
    'What is the chance that after those {{n2|count}} hands you have lost money? You\'re a winner over a decent stretch, so most people say "very small". (It\'s worked out in section 2.)'
  ],
  one: 'Your edge grows with the number of hands, but luck grows with its square root, so it takes a very long time for skill to show through.',
  outcomes: [
    'Work out the average result and the typical swing over any number of hands.',
    'Work out the chance a winning player is behind.',
    'Work out how well a set of results pins down a win rate.',
    'Work out the chance of a downswing of a given size.'
  ],
  why: 'Players quit, move up or change their game on the strength of results that are mostly luck. Knowing how much is luck stops you doing the same.',

  sections: [
    {
      title: 'Edge against luck',
      body: [
        { term: '<dfn>Variance</dfn>: the luck in your results; how far they spread around their average. The standard deviation of Module 18 measures it.' },
        'Over more hands, the average result grows in step with the number of hands. The typical swing grows too, but only with the square root of it:',
        { mb: [
          'Average = win rate × hundreds of hands',
          'Swing = standard deviation',
          '  × square root of hundreds of hands',
          'Over {{per}} hands:  +{{avgPer}}, give or take {{sd}}'
        ] },
        { pln: 'Play four times as many hands and you expect four times the profit, but the swing only doubles. That is how skill eventually beats luck, and why it takes so long.' },
        { box: 'example', tag: 'Worked example: {{n2|count}} hands', body: [
          { mb: [
            'Hundreds of hands:  {{n2|count}} ÷ {{per}} = {{blocks2}}',
            'Average:  {{wr}} × {{blocks2}} = {{avg2}}',
            'Square root of {{blocks2}}:  {{root2}}',
            'Swing:  {{sd}} × {{root2}} = {{swing2}}'
          ] },
          { pln: 'After {{n2|count}} hands you expect to be {{avg2}} big blinds up, give or take {{swing2}}. The swing is still bigger than the profit.' }
        ] },
        { table: {
          head: ['Hands', 'Average result', 'Typical swing'],
          numeric: [0, 1, 2],
          rows: [
            ['{{n1|count}}', '+{{avg1}}', '{{swing1}}'],
            ['{{n2|count}}', '+{{avg2}}', '{{swing2}}'],
            ['{{n3|count}}', '+{{avg3}}', '{{swing3}}'],
            ['{{n4|count}}', '+{{avg4}}', '{{swing4}}']
          ]
        } },
        { pln: 'In big blinds. The average result only becomes bigger than the swing after about {{cross}} hands.' },
        { recap: [
          'Average result = win rate × hundreds of hands.',
          'Swing = standard deviation × the square root of hundreds of hands.',
          'At {{n2|count}} hands: +{{avg2}}, give or take {{swing2}}.'
        ] }
      ]
    },
    {
      title: 'The chance of being behind',
      body: [
        { term: '<dfn>The normal curve</dfn>: the bell-shaped pattern that totals of many small, separate results follow. Once you know the average and the swing, it gives the chance of landing above or below any figure.' },
        'In this module we assume your results over thousands of hands follow the normal curve. That is a good fit for cash games. It is a poor one for tournaments, where a few large prizes carry the profit.',
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          'Divide the average by the swing to see how many swings above zero you expect to be. The normal curve turns that into a chance:',
          { mb: [
            'Average ÷ swing:  {{avg2}} ÷ {{swing2}} = {{ratio2}}',
            'Chance of finishing below zero',
            '  (normal curve) = <span class="hl">{{lose2}}</span>'
          ] },
          { pln: 'You expect to be only {{ratio2}} of a swing above zero, so a loss is not rare: it happens {{lose2}} of the time. More than one winning player in four is behind after {{n2|count}} hands.' }
        ] },
        { box: 'think', body: [
          '"How many big blinds should I be up? How big is the swing over this many hands? If the profit is less than one swing, losing is an ordinary result."'
        ] },
        { table: {
          head: ['Hands', 'Chance a {{wr}}-per-{{per}} winner is behind'],
          numeric: [0, 1],
          rows: [
            ['{{n1|count}}', '{{lose1}}'],
            ['{{n2|count}}', '{{lose2}}'],
            ['{{n3|count}}', '{{lose3}}'],
            ['{{n4|count}}', '{{lose4}}']
          ]
        } },
        { pln: 'After {{n1|count}} hands a real winner is behind nearly as often as ahead. It takes {{n4|count}} hands for a loss to become unusual.' },
        { box: 'trap', tag: 'Trap question: a losing month', body: [
          'You\'ve lost over your last {{n2|count}} hands. Does that show you\'re a losing player?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> A player who truly wins {{wr}} per {{per}} loses over {{n2|count}} hands {{lose2}} of the time. A losing stretch that long is what a winner should expect about once in four tries. It is weak evidence either way.'
          ] } }
        ] },
        { wonder: {
          title: 'How does the normal curve give {{lose2}}?',
          body: [
            'It is a fixed table: {{ratio2}} swings below the average always cuts off the same share of the curve, {{lose2}}. There is no neat formula for it, so people look it up. The tool at the end of this module does that step.'
          ]
        } },
        { recap: [
          'Average ÷ swing says how far above zero you expect to be.',
          'The normal curve turns that into the chance of a loss.',
          '{{n2|count}} hands: {{lose2}}. {{n4|count}} hands: {{lose4}}.'
        ] }
      ]
    },
    {
      title: 'How well do you know your win rate?',
      body: [
        { term: '<dfn>A 95% range</dfn>: a range worked out from your results so that, 95 times in 100, it contains your true win rate.' },
        'Turn the question round. You don\'t know your true win rate; you only have results. The range is what you saw, give or take {{z95|dec2}} swings of the win rate:',
        { mb: [
          'Margin = {{z95|dec2}} × standard deviation',
          '  ÷ square root of hundreds of hands'
        ] },
        { pln: 'The more hands, the bigger the square root and the tighter the range.' },
        { box: 'example', tag: 'Worked example: a friend\'s {{n2|count}} hands', body: [
          'A friend has won {{seen}} big blinds per {{per}} hands over {{n2|count}} hands and says they\'re crushing the game. Assume the same standard deviation, {{sd}}.',
          { mb: [
            'Square root of {{blocks2}}:  {{root2}}',
            'Margin:  {{z95|dec2}} × {{sd}} ÷ {{root2}} = {{margin2}}',
            'Low:   {{seen}} − {{margin2}} = {{seenLow}}',
            'High:  {{seen}} + {{margin2}} = {{seenHigh}}'
          ] },
          { pln: 'Their true win rate could be anywhere from {{seenLow}} to {{seenHigh}}. They may be a big winner. On this evidence they may also be breaking even.' }
        ] },
        { table: {
          head: ['Hands', 'Margin either side'],
          numeric: [0, 1],
          rows: [
            ['{{n1|count}}', '±{{margin1}}'],
            ['{{n2|count}}', '±{{margin2a}}'],
            ['{{n3|count}}', '±{{margin3}}'],
            ['{{n4|count}}', '±{{margin4}}']
          ]
        } },
        { pln: 'In big blinds per {{per}} hands. To know a win rate to within {{margin}} either side takes about {{needHands}} hands.' },
        { recap: [
          'Margin = {{z95|dec2}} × standard deviation ÷ the square root of hundreds of hands.',
          '{{n2|count}} hands pins a win rate down only to ±{{margin2a}}.',
          'Within ±{{margin}} takes about {{needHands}} hands.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { term: '<dfn>A downswing</dfn>: a fall from a high point in your results to a later low.' },
        'How deep can one go? Module 18\'s risk-of-ruin formula answers it, with the size of the fall in place of the bankroll: it gives the chance that, from where you are now, you will at some point be that far below.',
        { box: 'example', tag: 'Worked example: ten buy-ins down', body: [
          'A fall of {{d10}} buy-ins of {{per}} big blinds is {{bb10}} big blinds.',
          { mb: [
            'Swing squared:  {{sd}} × {{sd}} = {{variance}}',
            'Power:  {{two}} × {{wr}} × {{bb10}} ÷ {{variance}} = {{power10}}',
            'e to the power −{{power10}}:',
            '  = {{drop10}}'
          ] },
          { pln: 'From any point, a {{wr}}-per-{{per}} winner has a {{drop10}} chance of later being {{d10}} buy-ins below it. Play long enough and it will happen to you more than once.' }
        ] },
        { table: {
          head: ['Fall', 'Chance of it, from any point'],
          numeric: [1],
          rows: [
            ['{{d5}} buy-ins', '{{drop5}}'],
            ['{{d10}} buy-ins', '{{drop10}}'],
            ['{{d20}} buy-ins', '{{drop20}}']
          ]
        } },
        { pln: 'A five buy-in fall is close to an even chance. Even a twenty buy-in fall, which feels like proof that something is wrong, comes to a real winner about one time in twenty-three.' },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'Same win rate and standard deviation. Over {{qN|count}} hands, what is the average result and the typical swing, in big blinds?',
              verdict: '+{{qAvg}}, give or take {{qSwing}}.',
              a: '{{qBlocks}} hundreds of hands: {{wr}} × {{qBlocks}} = {{qAvg}}. Square root of {{qBlocks}} is {{qRoot}}: {{sd}} × {{qRoot}} = {{qSwing}}.',
              think: '"Four hundred hundreds; the root is twenty."'
            },
            {
              q: 'You have won {{qSeen}} big blinds per {{per}} over those {{qN|count}} hands. What is the 95% range for your true win rate?',
              verdict: '{{qLow}} to {{qHigh}}.',
              a: 'Margin: {{z95|dec2}} × {{sd}} ÷ {{qRoot}} = {{qMargin}}. {{qSeen}} − {{qMargin}} and {{qSeen}} + {{qMargin}}.',
              think: '"The margin is nearly as big as what I saw."'
            },
            {
              q: 'From today, what is the chance a {{wr}}-per-{{per}} winner will at some point be {{d20}} buy-ins below where they are now?',
              verdict: '{{drop20}}.',
              a: 'Twice the power for {{d10}} buy-ins; e to that negative power is {{drop20}}.',
              think: '"Twice the fall squares the chance: a fifth of a fifth."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: '"I lost this month, so I\'m playing badly."', right: 'a winner loses over {{n2|count}} hands {{lose2}} of the time.' },
            { wrong: '"I\'m up {{seen}} per {{per}} over {{n2|count}} hands, so that\'s my win rate."', right: 'the range is {{seenLow}} to {{seenHigh}}.' },
            { wrong: 'using these sums for tournaments.', right: 'tournament results don\'t follow the normal curve; they swing far more.' },
            { wrong: 'treating a ten buy-in fall as a sign something has changed.', right: 'from any point, a winner faces a {{drop10}} chance of one.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'H = hands ÷ {{per}}',
            'Average = win rate × H',
            'Swing = SD × square root of H',
            'Loss chance: normal curve at',
            '  average ÷ swing below zero',
            'Margin = {{z95|dec2}} × SD ÷ root of H',
            'Fall of D big blinds: e to the',
            '  −({{two}} × win rate × D ÷ SD squared)'
          ] }
        ] },
        { recap: [
          'The edge grows with the hands; luck with their square root.',
          'The opening problem: a {{lose2}} chance of a loss over {{n2|count}} hands.',
          'Judge your play by your decisions; results need tens of thousands of hands to mean much.'
        ] }
      ]
    }
  ],

  tool: { name: 'swings', intro: 'Type a win rate, a standard deviation and a number of hands; it works out the average result, the swing, the chance of a loss and the 95% range, as in sections 1 to 3.' },

  practice: [
    { q: 'Win rate {{wr}} big blinds per {{per}} hands. What is the average result over {{n2|count}} hands, in big blinds?', answer: 'avg2', explain: '{{wr}} × {{blocks2}} = {{avg2}}.' },
    { q: 'Standard deviation {{sd}} per {{per}} hands. What is the typical swing over {{n2|count}} hands, in big blinds?', answer: 'swing2', explain: 'Square root of {{blocks2}} is {{root2}}: {{sd}} × {{root2}} = {{swing2}}.' },
    { q: 'What is the typical swing over {{n4|count}} hands, to the nearest big blind?', answer: 'swing4', explain: '{{sd}} × the square root of 1,000 = {{swing4}}.' },
    { q: 'Over {{n2|count}} hands, what is the average result divided by the swing?', answer: 'ratio2', explain: '{{avg2}} ÷ {{swing2}} = {{ratio2}}.' },
    { q: 'What is the chance a {{wr}}-per-{{per}} winner has lost money after {{n2|count}} hands?', options: ['About 3%', 'About 27%', 'About 50%'], answer: 'About 27%', explain: '{{ratio2}} of a swing above zero: the normal curve gives {{lose2}}.' },
    { q: 'And after {{n4|count}} hands?', options: ['About 2%', 'About 12%', 'About 27%'], answer: 'About 2%', explain: 'The average is now nearly two swings above zero: {{lose4}}.' },
    { q: 'You play four times as many hands. What happens to the typical swing?', options: ['It stays the same', 'It doubles', 'It goes up four times'], answer: 'It doubles', explain: 'The swing grows with the square root of the hands, and the root of four is two.' },
    { q: 'Standard deviation {{sd}}, {{n2|count}} hands. What is the 95% margin on the win rate, to two decimal places?', answer: 'margin2', explain: '{{z95|dec2}} × {{sd}} ÷ {{root2}} = {{margin2}}.' },
    { q: 'A player has won {{seen}} per {{per}} over {{n2|count}} hands. What is the bottom of the 95% range for their true win rate?', answer: 'seenLow', explain: '{{seen}} − {{margin2}} = {{seenLow}}.' },
    { q: 'Could that player be a break-even player who has run well?', options: ['Yes', 'No'], answer: 'Yes', explain: 'The range runs from {{seenLow}} to {{seenHigh}}, which includes nought.' },
    { q: 'About how many hands does it take to know a win rate to within {{margin}} either side?', options: ['About 60,000', 'About 600,000', 'About 6,000'], answer: 'About 600,000', explain: '({{z95|dec2}} × {{sd}} ÷ {{margin}}) squared, times {{per}}: {{needHands}}.' },
    { q: 'From any point, what is the chance a {{wr}}-per-{{per}} winner later falls {{d10}} buy-ins below it?', answer: 'drop10', explain: 'Power {{power10}}; e to the power −{{power10}} = {{drop10}}.' },
    { q: 'And the chance of a {{d5}} buy-in fall?', answer: 'drop5', explain: 'Half the power: e to the power −(half of {{power10}}) = {{drop5}}.' },
    { q: 'Do these sums apply to tournament results?', options: ['Yes', 'No'], answer: 'No', explain: 'Tournament results are a few large prizes and many losses; they don\'t follow the normal curve.' },
    { q: 'Over {{qN|count}} hands, what is the average result for a {{wr}}-per-{{per}} winner, in big blinds?', answer: 'qAvg', explain: '{{wr}} × {{qBlocks}} = {{qAvg}}.' }
  ]
};
