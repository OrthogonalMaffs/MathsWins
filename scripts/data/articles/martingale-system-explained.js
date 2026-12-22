/* Article: the Martingale system, and why it loses on average.
 *
 * Content only. scripts/build-articles.js turns this into
 * learn/martingale-system-explained/index.html; the standard is
 * .claude/rules/article-standard.md.
 *
 * Every figure is Roulette Module 2's (scripts/data/lessons/roulette/02.js),
 * read from that content file: a £10 base bet on red on a European wheel, a
 * £5,000 table maximum, £1,000 to play with and 100 spins. The figures the
 * module types from the casino engine (the chance of a run of ten losses in 300
 * spins, and the whole session's results) are worked here by the engine itself
 * (runChance and martingale in /assets/casino-engine.js), and the build stops
 * if the module's typed figures no longer agree with it. The flat-betting
 * comparison is the engine's flatSession; the edge and the rule that no staking
 * plan changes it are Module 3's. The table limits are examples. Written 22 Dec
 * 2026 (Q77).
 */
'use strict';

var C = require('../../../assets/casino-engine.js');
var m2 = require('../lessons/roulette/02.js');

var i = m2.inputs, pRed = ((i.pockets - 1) / 2) / i.pockets;
var run = C.runChance(i.spinsWeek, i.losses, 1 - pRed);
var session = C.martingale({ base: i.base, bankroll: i.bankroll, tableMax: i.tableMax, spins: i.spins, p: pRed });
var flat = C.flatSession({ p: pRed, payout: 1 }, i.base, i.spins);
// The module types these four from the engine; they must still be what it gives.
[['weekRun', run, 4], ['sessionAhead', session.ahead, 4], ['sessionOut', session.stopped, 4], ['sessionStaked', session.staked, 2]].forEach(function (x) {
  if (Number(x[1].toFixed(x[2])) !== i[x[0]]) throw new Error('martingale-system-explained: Roulette Module 2 types ' + x[0] + ' as ' + i[x[0]] + '; the casino engine gives ' + x[1]);
});

var inputs = Object.assign({}, i, {
  weekRun: run, sessionAhead: session.ahead, sessionOut: session.stopped, sessionStaked: session.staked,
  flatAhead: flat.ahead
});
var results = Object.assign({}, m2.results, {
  nineDoubled: { is: 'exp((losses - whole) * ln(two))', as: 'count' },
  tenthBet: { is: 'base * nineDoubled', as: 'gbpRound', sign: 'positive' },
  leftSix: { is: 'bankroll - c6', as: 'gbpRound', sign: 'positive' },
  edge: { is: '(pockets - two * red) / pockets', as: 'pct2' },
  flatStaked: { is: 'base * spins', as: 'gbpRound', sign: 'positive' },
  flatLoss: { is: 'flatStaked / pockets', as: 'gbpAbs', sign: 'positive' },
  stakedTimes: { is: 'sessionStaked / flatStaked', as: 'dec1' }
});

module.exports = {
  slug: 'martingale-system-explained',
  title: 'The Martingale system explained: why it fails',
  description: 'The Martingale roulette system worked out: the doubling ladder, why most sessions end ahead, the losing run that ends it, and why it loses on average.',
  checked: '22 December 2026',
  hub: { topic: 'betting', eyebrow: 'Roulette', order: 9 },
  sub: 'Double after every loss and the first win pays back everything plus one base bet: what that does to the chances, the stakes and the average result.',
  one: 'The Martingale wins a little most of the time and loses a lot now and then, and on average it loses the edge on everything it stakes, which is more than flat betting stakes.',

  inputs: inputs,
  results: results,

  sections: [
    {
      title: 'The system',
      body: [
        { term: '<dfn>The Martingale</dfn> is a rule for how much to bet on even-money bets, such as red: start with a base bet; after every loss, double the bet; after a win, go back to the base bet.' },
        'The examples use a European wheel, with {{pockets}} pockets: {{red}} red, {{red}} black and one zero. A bet on red loses on black and on the zero. The base bet is {{base|gbp}}.',
        { table: {
          head: ['Bet number', 'Bet', 'Lost if it loses'],
          numeric: [0, 1, 2],
          rows: [
            ['1', '{{base|gbpRound}}', '{{base|gbpRound}}'],
            ['2', '{{b2}}', '{{c2}}'],
            ['3', '{{b3}}', '{{c3}}'],
            ['4', '{{b4}}', '{{c4}}'],
            ['5', '{{b5}}', '{{c5}}'],
            ['6', '{{b6}}', '{{c6}}'],
            ['7', '{{b7}}', '']
          ]
        } },
        { box: 'example', tag: 'Worked example: six losses, then a win', body: [
          { mb: [
            'Lost in six bets: {{c6}}',
            'Seventh bet wins: {{b7}}',
            'Result: {{b7}} − {{c6}}',
            '= {{profit7}}'
          ] },
          { pln: 'However many losses come first, the bet that finally wins pays back everything lost, plus one base bet: {{profit7}}.' }
        ] }
      ]
    },
    {
      title: 'Why it usually wins a little',
      body: [
        'Each run of bets ends {{base|gbp}} up as long as a win comes before the doubling has to stop, and on most runs it does. Over a whole session of {{spins}} spins, with {{bankroll|gbp}} to play with and a {{tableMax|gbp}} table maximum, the casino engine follows every possible session exactly, not by simulation:',
        { table: {
          head: ['Sessions that end', 'Share'],
          numeric: [1],
          rows: [
            ['Ahead', '{{sessionAhead|pct1}}'],
            ['With less than {{base|gbp}} left', '{{sessionOut|pct1}}']
          ]
        } },
        'Most sessions end ahead, by a modest amount. About a third end with almost nothing left. That is the system\'s shape: frequent small wins, rare large losses.'
      ]
    },
    {
      title: 'The losing run that ends it',
      body: [
        'The profit stays at {{base|gbp}}, but the bets grow fast: each loss doubles the next one.',
        { box: 'example', tag: 'Worked example: ten losses in a row', body: [
          { mb: [
            'Doublings: {{two}}, {{losses}} times',
            '= {{doubled}}',
            'Next bet: {{base|gbp}} × {{doubled}}',
            '= {{nextBet}}',
            'Lost so far:',
            '  {{base|gbp}} × ({{doubled}} − {{whole}})',
            '= {{lostTen}}'
          ] },
          { pln: 'After ten losses the system needs a bet of {{nextBet}}, having lost {{lostTen}}, to win back {{base|gbp}}.' }
        ] },
        { box: 'example', tag: 'Worked example: the chance of ten losses', body: [
          { mb: [
            'Lose one: {{notRed}} ÷ {{pockets}} = {{qLose}}',
            'Lose ten in a row:',
            '  {{qLose}}, multiplied {{losses}} times',
            '= {{tenLosses}}',
            'About {{whole}} in {{tenOneIn}}'
          ] },
          { pln: 'Any particular ten bets all lose about once in {{tenOneIn}}. That sounds rare, but a player makes a lot of bets.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'Ten losses in a row is 1 in {{tenOneIn}}. Will it hardly ever happen?',
          { details: { summary: 'Show the answer', body: [
            '<strong>It happens more often than that suggests.</strong> In {{spinsWeek}} spins a run of ten can start in hundreds of places. Followed through every run length, the chance of at least one run of ten losses in {{spinsWeek}} spins is {{weekRun|pct1}}: about one week in {{weeksPer}} for someone who plays {{spinsWeek}} spins a week.'
          ] } }
        ] }
      ]
    },
    {
      title: 'Table limits and the money to play with',
      body: [
        'Two things stop the doubling before a long run ends. A table has a maximum bet: at {{tableMax|gbp}}, the tenth bet would be {{tenthBet}}, over the limit, so the ladder stops after nine losses. And the bets have to come from money you have: with {{bankroll|gbp}}, six losses leave {{leftSix}}, not enough for the seventh bet of {{b7}}.',
        'When the doubling stops, the run\'s losses are not won back: the session ends with the large loss, and that is where the sessions with almost nothing left come from.',
        { wonder: {
          title: 'If most sessions end ahead, how can the system lose on average?',
          body: [
            'Because the losing sessions lose far more than the winning ones win. A winning session is typically ahead by a few hundred pounds; a losing one can lose the whole {{bankroll|gbp}}. Weighted by how often each happens, the losses outweigh the wins.'
          ]
        } }
      ]
    },
    {
      title: 'No staking plan changes the edge',
      body: [
        { term: 'The <dfn>edge</dfn> is the share of every pound staked that the casino keeps on average. On an even-money bet on a European wheel it is {{edge}}: one part in {{pockets}}.' },
        'Every bet loses its edge on average, whatever bets came before it. So a session\'s average loss is the edge times everything it stakes, whatever the plan. A plan can change only how much is staked and how the results are spread.',
        { box: 'example', tag: 'Worked example: Martingale against flat betting', body: [
          { mb: [
            'Martingale, staked on average:',
            '  {{sessionStaked|gbpAbs}}',
            'Average loss:',
            '  {{sessionStaked|gbpAbs}} ÷ {{pockets}} = {{sessionLoss}}',
            'Flat {{base|gbp}} a spin, staked:',
            '  {{base|gbp}} × {{spins}} = {{flatStaked}}',
            'Average loss:',
            '  {{flatStaked}} ÷ {{pockets}} = {{flatLoss}}'
          ] },
          { pln: 'The Martingale\'s sessions stake about {{stakedTimes}} times as much as betting {{base|gbp}} on every spin, so they lose about that many times as much on average: {{sessionLoss}} against {{flatLoss}}. Flat betting ends a session ahead less often, {{flatAhead|pct1}} of the time, but never loses everything in it.' }
        ] },
        'The same rule settles the gentler systems, the Fibonacci, D\'Alembert, Labouchère and Paroli: each changes the bet sizes and the spread of results, and each loses the edge on what it stakes.'
      ]
    }
  ],

  faq: [
    { q: 'What is the Martingale system?', a: 'A staking rule for even-money bets: double the bet after every loss and go back to the base bet after a win, so that each win pays back the losses before it plus one base bet.' },
    { q: 'Does the Martingale system work?', a: 'It makes most sessions end a little ahead, {{sessionAhead|pct1}} in the example, but about a third end with almost nothing left, and on average every session loses the edge on what it stakes: {{sessionLoss}} in the example.' },
    { q: 'What is the chance of ten losses in a row on red?', a: 'On a European wheel, {{tenLosses}} for any ten spins, about 1 in {{tenOneIn}}. Somewhere in {{spinsWeek}} spins it is {{weekRun|pct1}}.' },
    { q: 'Why do table limits matter to the Martingale?', a: 'They stop the doubling. With a {{base|gbp}} base bet and a {{tableMax|gbp}} maximum, the tenth bet would be {{tenthBet}}, so the ladder stops after nine losses and the losses so far are not won back.' },
    { q: 'Does any betting system beat roulette?', a: 'No staking plan changes the edge: every bet loses it on average, so a session\'s average loss is the edge times everything staked. A plan only changes how much is staked and how the results are spread.' }
  ],

  sources: {},
  related: { tools: ['martingale-calculator', 'roulette-odds-calculator'], lessons: ['roulette/2', 'roulette/3'] },
  closing: 'This is a mathematical education article, not gambling advice. The base bet, table limit and money to play with on this page are examples.'
};
