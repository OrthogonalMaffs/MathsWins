/* Sports Betting Maths, Module 10: Kelly staking.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/sports-betting/module-10/index.html; the format and the teaching
 * standard are in .claude/rules/lesson-standard.md. Numbers work as in
 * Module 1.
 *
 * The bettor, chances and prices are examples chosen for the arithmetic. The
 * losing-run chances in the text use the usual shortcut (the expected number of
 * runs, then 1 − e^(−expected)); the tool works them out exactly, and
 * scripts/test-betting-engine.js checks the two agree to within 1% at these
 * figures.
 */
'use strict';

var inputs = {
  // Your chance, the price and the bankroll
  p: 0.55, price: 2.00, bank: 1000,
  // The chance if your estimate is too high
  trueP: 0.52,
  // A season of bets and the runs to look at
  bets: 1000, run: 10, longRun: 15,
  hundred: 100,
  // A first stake for chasing losses
  base: 10,
  two: 2,
  whole: 1
};

// Average growth of the bankroll over 100 bets at stake share f, if the bet wins with chance q:
// e^(100 × (q × ln(1 + f × (price − 1)) + (1 − q) × ln(1 − f))).
function grow(f, q) { return 'exp(hundred * (' + q + ' * ln(whole + ' + f + ' * (price - whole)) + (whole - ' + q + ') * ln(whole - ' + f + ')))'; }
// Expected number of runs of `r` or more losses: lose^r × (1 + (bets − r) × win).
function runs(r) { return 'exp(' + r + ' * ln(whole - p)) * (whole + (bets - ' + r + ') * p)'; }

var results = {
  lose: { is: 'whole - p', as: 'pct0' },
  edge: { is: 'p * price - whole', as: 'dec2' },
  kelly: { is: 'edge / (price - whole)', as: 'pct0' },
  kStake: { is: 'bank * kelly', as: 'gbp' },
  halfK: { is: 'kelly / two', as: 'pct0' },
  halfStake: { is: 'kStake / two', as: 'gbp' },
  twiceK: { is: 'kelly * two', as: 'pct0' },
  // Growth over 100 bets, if the chance is right
  gHalf: { is: grow('halfK', 'p'), as: 'dec2' },
  gKelly: { is: grow('kelly', 'p'), as: 'dec2' },
  gTwice: { is: grow('twiceK', 'p'), as: 'dec2' },
  // If the true chance is lower
  trueEdge: { is: 'trueP * price - whole', as: 'dec2' },
  trueKelly: { is: 'trueEdge / (price - whole)', as: 'pct0' },
  gWrong: { is: grow('kelly', 'trueP'), as: 'dec2' },
  gWrongHalf: { is: grow('halfK', 'trueP'), as: 'dec2' },
  // Losing runs in a season of bets
  gap: { is: 'bets - run', as: 'int' },
  expRuns: { is: runs('run'), as: 'dec3' },
  runChance: { is: 'whole - exp(0 - expRuns)', as: 'pct0' },
  expLong: { is: runs('longRun'), as: 'dec3' },
  longChance: { is: 'whole - exp(0 - expLong)', as: 'pct1' },
  // What a run of 10 losses leaves
  leftKelly: { is: 'exp(run * ln(whole - kelly))', as: 'pct0' },
  leftHalf: { is: 'exp(run * ln(whole - halfK))', as: 'pct0' },
  // Doubling after each loss (chasing)
  chaseNext: { is: 'base * exp(run * ln(two))', as: 'gbp', sign: 'positive' },
  chaseLost: { is: 'chaseNext - base', as: 'gbp' }
};

module.exports = {
  course: 'sports-betting',
  module: 10,
  title: 'Kelly staking',
  sub: 'Staking, the Kelly stake and losing runs: how big a share of a bankroll to stake, what happens if you stake more, and how long a run of losses to expect.',
  description: 'Staking maths: the Kelly stake, bankroll growth, why over-staking shrinks a bankroll, half Kelly, and how likely long losing runs are.',
  next: 'Next: Module 11, on whether an edge is real at all: closing prices, and how many bets a record needs before it means anything.',

  inputs: inputs,
  results: results,

  problem: [
    'You think a bet at <strong>{{price|dec2}}</strong> wins {{p|pct0}} of the time, and your bankroll is <strong>{{bank|gbp}}</strong>. Module 4 says that\'s a value bet, if your chance is right.',
    'How much should you stake to make the bankroll grow fastest? And over {{bets}} bets like it, how likely is a run of {{run}} losses in a row?',
    '(The answers are in section 4.)'
  ],
  one: 'The Kelly stake, the edge divided by the odds, makes a bankroll grow fastest if your chance is right; staking more grows it slower, and twice Kelly barely changes it.',
  outcomes: [
    'Work out the Kelly stake from a chance and a price.',
    'Explain why staking more than Kelly grows a bankroll more slowly.',
    'Show what an overestimated chance does to a Kelly stake.',
    'Work out roughly how likely a losing run of a given length is.'
  ],
  why: 'A value bet only pays over many bets, and only if the bankroll survives them. How much you stake each time decides whether it does. Losing runs happen with any edge; staking decides what they cost.',

  sections: [
    {
      title: 'The Kelly stake',
      body: [
        { term: '<dfn>Bankroll</dfn>: the money set aside for betting, and nothing else. Stakes are measured as a share of it.' },
        { term: '<dfn>The Kelly stake</dfn>: the share of the bankroll that makes it grow fastest over the long run, if your chance is right. It\'s the edge divided by the odds: (chance × price − 1) ÷ (price − 1). It comes from Kelly\'s work on information (<em>Bell System Technical Journal</em>, 1956).' },
        { box: 'example', tag: 'Worked example: Kelly at {{p|pct0}} and {{price|dec2}}', body: [
          { mb: [
            'Edge:  {{p|pct0}} × {{price|dec2}} − {{whole}} = {{edge}}',
            'Kelly: {{edge}} ÷ ({{price|dec2}} − {{whole}})',
            '  = {{kelly}}',
            'Stake: {{bank|gbp}} × {{kelly}} = <span class="hl">{{kStake}}</span>'
          ] },
          { pln: 'Each £1 staked returns {{edge}} profit on average (Module 4). Divided by the odds, that says stake {{kelly}} of the bankroll: {{kStake}} of {{bank|gbp}}. As the bankroll changes, so does the stake.' }
        ] },
        { box: 'met', body: [
          'A percentage discount: 10% off £50 is £5, and 10% off £40 is £4. Staking a share works the same way: the same share of a smaller bankroll is a smaller stake, so stakes shrink after losses and grow after wins, and the bankroll can never quite reach zero.'
        ] },
        { recap: [
          'Kelly = edge ÷ odds = (chance × price − 1) ÷ (price − 1).',
          'No edge, no Kelly stake.'
        ] }
      ]
    },
    {
      title: 'Too much and too little',
      body: [
        'A bankroll grows by multiplying: a win at stake share f multiplies it by 1 + f × (price − 1), a loss by 1 − f. Over many bets the bankroll is all those multipliers multiplied together, so where it typically ends up depends on their geometric average, not their ordinary one. Kelly\'s share makes that geometric average biggest.',
        { mb: [
          'Typical bankroll after {{hundred}} bets,',
          'as a multiple of where it started,',
          'if the chance is right:',
          'Half Kelly ({{halfK}}):  × {{gHalf}}',
          'Kelly ({{kelly}}):       × {{gKelly}}',
          'Twice Kelly ({{twiceK}}): × <span class="hl">{{gTwice}}</span>'
        ] },
        { pln: 'In a typical 100 bets, Kelly multiplies the bankroll by about {{gKelly}}. Half Kelly grows it slower, by {{gHalf}}. Twice Kelly, with the same edge, leaves it about where it started: the bigger losses cancel the bigger wins.' },
        { box: 'trap', tag: 'Trap question', body: [
          'If the bet has an edge, staking more always makes more money. Right?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> Above Kelly, the losses do more damage than the wins repair: at twice Kelly a typical bankroll barely changes, here × {{gTwice}} after 100 bets, and beyond that it shrinks.'
          ] } }
        ] },
        { term: '<dfn>Overestimating</dfn>: Kelly assumes your chance is right. If it\'s too high, the stake is too big.' },
        { box: 'example', tag: 'Worked example: the true chance is {{trueP|pct0}}', body: [
          { mb: [
            'True edge:  {{trueP|pct0}} × {{price|dec2}} − {{whole}} = {{trueEdge}}',
            'True Kelly:',
            '  ({{trueP|pct0}} × {{price|dec2}} − {{whole}})',
            '  ÷ ({{price|dec2}} − {{whole}})',
            '  = {{trueKelly}}',
            'Staking {{kelly}}: × {{gWrong}}',
            'Staking {{halfK}}: × {{gWrongHalf}}',
            '  (each per {{hundred}} bets)'
          ] },
          { pln: 'Your {{p|pct0}} says stake {{kelly}}; the true {{trueP|pct0}} says {{trueKelly}}. At {{kelly}} the bankroll shrinks, to {{gWrong}} of itself every 100 bets, on a bet that has an edge. Half Kelly still grows it. A smaller share costs a little growth if you\'re right and protects you if you\'re wrong.' }
        ] },
        { wonder: {
          title: 'Why do so many people stake less than Kelly?',
          body: [
            'Mostly because of the worked example above: nobody knows their true chance, and an estimate that\'s a little high turns Kelly into over-staking. Module 12 comes back to fractional Kelly, and to staking several bets at once.'
          ]
        } },
        { recap: [
          'Kelly grows the bankroll fastest; twice Kelly barely changes it.',
          'An overestimated chance makes a Kelly stake too big; a fraction of Kelly protects against that.'
        ] }
      ]
    },
    {
      title: 'Losing runs',
      body: [
        { term: '<dfn>A losing run</dfn>: losses one after another. In a long series of bets, long runs happen even when every bet has an edge.' },
        'The chance of at least one run of a given length in a season of bets has an exact answer, which the tool works out. There\'s also a shortcut that\'s very close when the chance is small: count how many such runs to expect, then turn that into a chance.',
        { mb: [
          'Runs of {{run}}+ losses in {{bets}} bets',
          'that each lose {{lose}} of the time:',
          'Expected: {{lose}}, {{run}} times over,',
          '  × ({{whole}} + {{gap}} × {{p|pct0}})',
          '  = {{expRuns}}',
          'Chance of at least one:',
          '  {{whole}} − e^(−{{expRuns}})',
          '  = <span class="hl">{{runChance}}</span>'
        ] },
        { pln: 'A run starts at the first bet or straight after a win, and then needs {{run}} losses. Across {{bets}} bets that comes to about {{expRuns}} runs expected, so roughly one season in six has at least one. A run of {{longRun}} is far rarer: about {{longChance}}.' },
        { mb: [
          'After {{run}} losses in a row:',
          'Kelly ({{kelly}}):      {{leftKelly}} left',
          'Half Kelly ({{halfK}}): {{leftHalf}} left'
        ] },
        { pln: 'Ten losses at Kelly leave {{leftKelly}} of the bankroll; at half Kelly, {{leftHalf}}. The bankroll survives either way, because each stake is a share of what\'s left, but the Kelly bettor needs a long run of wins to get back.' },
        { term: '<dfn>Chasing losses</dfn>: raising the stake after a loss to win back what has been lost. Its best-known form doubles the stake after every loss at a price of 2.00, so that one win recovers everything plus the first stake.' },
        { mb: [
          'Start at {{base|gbp}}, double after each loss:',
          'Lost after {{run}} in a row: {{chaseLost}}',
          'Next stake needed:   <span class="hl">{{chaseNext}}</span>',
          'To win back:         {{base|gbp}} profit'
        ] },
        { pln: 'A run of {{run}} losses, which turns up in about {{runChance}} of {{bets}}-bet seasons, has already cost {{chaseLost}} and asks for {{chaseNext}} more to come out {{base|gbp}} ahead. Doubling changes no bet\'s expected value; it only makes the stakes grow fastest exactly when the bankroll is shrinking, the opposite of Kelly.' },
        { box: 'one', body: ['Kelly is the stake that grows a bankroll fastest, and only if your chance is right; long losing runs come with any edge, and the share you stake decides what they cost.'] },
        { recap: [
          'Expected runs: lose chance, run times over, × (1 + (bets − run) × win chance).',
          'Chance of at least one ≈ 1 − e^(−expected), when it\'s small.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Kelly: ({{p|pct0}} × {{price|dec2}} − {{whole}}) ÷ ({{price|dec2}} − {{whole}})',
            '  = {{kelly}}',
            'Stake: {{bank|gbp}} × {{kelly}} = <span class="hl">{{kStake}}</span>',
            '',
            'A run of {{run}}+ in {{bets}} bets:',
            '  about <span class="hl">{{runChance}}</span>'
          ] },
          { pln: 'Kelly says stake {{kStake}}, {{kelly}} of the bankroll; half Kelly, {{halfStake}}. Over {{bets}} bets, a run of {{run}} losses happens about {{runChance}} of the time. All of it assumes the {{p|pct0}} is right, which Module 11 is about testing.' }
        ] },
        { box: 'think', body: [
          '"Fifty-five per cent at evens: a ten-pence edge on each pound, odds of one, so ten per cent. Ten losses in a row at forty-five per cent is rare on any one go, but there are hundreds of goes in a season."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'You think a bet at {{price|dec2}} wins {{trueP|pct0}} of the time. What share of the bankroll does Kelly stake?',
              verdict: '{{trueKelly}}.',
              a: '({{trueP|pct0}} × {{price|dec2}} − {{whole}}) ÷ ({{price|dec2}} − {{whole}}) = {{trueKelly}}.',
              think: '"A four-pence edge, odds of one."'
            },
            {
              q: 'If the true chance is {{trueP|pct0}} and you stake {{kelly}}, what happens to the bankroll in a typical 100 bets?',
              verdict: 'It shrinks, to about {{gWrong}} of itself.',
              a: '{{kelly}} is more than twice the true Kelly of {{trueKelly}}, so the bankroll shrinks: × {{gWrong}} per 100 bets.',
              think: '"Over twice the right stake: past the point where it stops growing."'
            },
            {
              q: 'After {{run}} losses in a row at half Kelly, how much of the bankroll is left?',
              verdict: '{{leftHalf}}.',
              a: 'Each loss leaves {{whole|pct0}} − {{halfK}} of what was there; {{run}} times over: {{leftHalf}}.',
              think: '"Ninety-five per cent, ten times: a bit over half."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'staking more because the bet has an edge.', right: 'above Kelly growth falls, and twice Kelly barely changes the bankroll.' },
            { wrong: 'taking your chance as certain.', right: 'a chance a little too high makes Kelly over-stake; a fraction of Kelly protects against it.' },
            { wrong: 'treating a long losing run as proof the edge has gone.', right: 'here a run of {{run}} turns up in about {{runChance}} of seasons with the edge intact.' },
            { wrong: 'staking a fixed amount from a shrinking bankroll.', right: 'Kelly stakes a share, so stakes fall as the bankroll does.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Edge = chance × price − {{whole}}',
            'Kelly = edge ÷ (price − {{whole}})',
            'Stake = bankroll × Kelly',
            '',
            'Win: × ({{whole}} + share × odds)',
            'Loss: × ({{whole}} − share)',
            '',
            'Expected runs of r losses:',
            '  lose chance, r times over,',
            '  × ({{whole}} + (n − r) × win)'
          ] }
        ] },
        { recap: [
          'Kelly = edge ÷ odds; it grows the bankroll fastest only if the chance is right.',
          'Over-staking shrinks a bankroll even with an edge.',
          'The opening problem: stake {{kStake}}; a run of {{run}} losses in about {{runChance}} of {{bets}}-bet seasons.'
        ] }
      ]
    }
  ],

  tool: { name: 'stake', intro: 'Type your chance, the price and your bankroll; it gives the Kelly stake and half Kelly, how the bankroll grows at each, and the exact chance of a losing run of any length.' },

  practice: [
    { q: 'What is the edge on a bet at {{price|dec2}} that wins {{p|pct0}} of the time?', answer: 'edge', explain: '{{p|pct0}} × {{price|dec2}} − {{whole}} = {{edge}}.' },
    { q: 'What share of the bankroll does Kelly stake on it?', answer: 'kelly', explain: '({{p|pct0}} × {{price|dec2}} − {{whole}}) ÷ ({{price|dec2}} − {{whole}}) = {{kelly}}.' },
    { q: 'With a bankroll of {{bank|gbp}}, what is the half-Kelly stake?', answer: 'halfStake', explain: '{{bank|gbp}} × {{kelly}} = {{kStake}}; half of that is {{halfStake}}.' },
    { q: 'If the true chance is {{trueP|pct0}}, what is the true Kelly share?', answer: 'trueKelly', explain: '({{trueP|pct0}} × {{price|dec2}} − {{whole}}) ÷ ({{price|dec2}} − {{whole}}) = {{trueKelly}}.' },
    { q: 'About how many runs of {{run}} or more losses should {{bets}} bets at {{lose}} to lose contain?', answer: 'expRuns', explain: '{{lose}}, {{run}} times over, × ({{whole}} + {{gap}} × {{p|pct0}}) = {{expRuns}}.' },
    { q: 'After {{run}} losses in a row staking Kelly\'s {{kelly}}, how much of the bankroll is left?', answer: 'leftKelly', explain: 'Each loss leaves {{whole|pct0}} − {{kelly}}; {{run}} times over: {{leftKelly}}.' },
    { q: 'At twice the Kelly stake, with the chance right, what happens to a typical bankroll over many bets?', options: ['It stays about where it started', 'It grows twice as fast as at Kelly', 'It grows a little faster than at Kelly'], answer: 'It stays about where it started', explain: 'The bigger losses cancel the bigger wins: × {{gTwice}} after 100 bets.' }
  ]
};
