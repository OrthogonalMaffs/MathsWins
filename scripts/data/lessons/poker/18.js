/* Poker School, Module 18: Bankroll and Kelly.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/poker/module-18/index.html; the format and the teaching standard are
 * in .claude/rules/lesson-standard.md.
 *
 * Risk of ruin for a player with a steady win rate: e^(-2 x win rate x
 * bankroll / SD squared), with the win rate and the standard deviation per 100
 * hands and the bankroll in big blinds (the chance a random walk with that
 * drift and spread ever falls by the bankroll). The Kelly bankroll is SD
 * squared / win rate. The win rate (5 big blinds per 100 hands) and standard
 * deviation (80) are assumptions for the examples, and the lesson says so; it
 * also says the figures assume the win rate is true and steady and that the
 * player never moves down or tops up.
 */
'use strict';

var inputs = {
  wr: 5, sd: 80, buyIn: 100, bb: 2, two: 2, whole: 1,
  buyIns: 10, buyIns20: 20, buyIns30: 30, buyIns50: 50,
  // A simple bet for Kelly: win probability and even-money odds
  p: 0.55, odds: 1, roll: 1000,
  halfK: 0.5, quarterK: 0.25,
  // Your turn
  qBuyIns: 40, qP: 0.6
};

function ruin(n) { return 'exp(0 - two * wr * ' + n + ' * buyIn / (sd * sd))'; }
function power(n) { return 'two * wr * ' + n + ' * buyIn / (sd * sd)'; }
var kellyBb = 'sd * sd / wr';

var results = {
  buyInPounds: { is: 'buyIn * bb', as: 'gbp' },
  rollPounds: { is: 'buyIns * buyIn * bb', as: 'gbp' },
  rollBb: { is: 'buyIns * buyIn', as: 'count' },
  variance: { is: 'sd * sd', as: 'count' },
  // Risk of ruin
  power10: { is: power('buyIns'), as: 'dec2' },
  ruin10: { is: ruin('buyIns'), as: 'pct1' },
  ruin20: { is: ruin('buyIns20'), as: 'pct1' },
  ruin30: { is: ruin('buyIns30'), as: 'pct1' },
  ruin50: { is: ruin('buyIns50'), as: 'pct2' },
  bb20: { is: 'buyIns20 * buyIn', as: 'count' },
  bb30: { is: 'buyIns30 * buyIn', as: 'count' },
  bb50: { is: 'buyIns50 * buyIn', as: 'count' },
  pounds30: { is: 'buyIns30 * buyIn * bb', as: 'gbp' },
  survive10: { is: 'whole - ' + ruin('buyIns'), as: 'pct1' },
  // Kelly for a simple bet
  q: { is: 'whole - p', as: 'pct0' },
  kelly: { is: '(odds * p - (whole - p)) / odds', as: 'pct0' },
  kellyStake: { is: 'roll * (odds * p - (whole - p)) / odds', as: 'gbp' },
  edge: { is: 'odds * p - (whole - p)', as: 'pct0' },
  // Kelly for poker
  kellyBb: { is: kellyBb, as: 'count' },
  kellyBuyIns: { is: kellyBb + ' / buyIn', as: 'dec1' },
  kellyPounds: { is: kellyBb + ' * bb', as: 'gbp' },
  halfBuyIns: { is: kellyBb + ' / buyIn / halfK', as: 'dec1' },
  quarterBuyIns: { is: kellyBb + ' / buyIn / quarterK', as: 'dec1' },
  growthHalf: { is: 'two * halfK - halfK * halfK', as: 'pct0' },
  growthQuarter: { is: 'two * quarterK - quarterK * quarterK', as: 'pct0' },
  ruinKelly: { is: 'exp(0 - two)', as: 'pct1' },
  ruinHalf: { is: 'exp(0 - two / halfK)', as: 'pct1' },
  ruinQuarter: { is: 'exp(0 - two / quarterK)', as: 'pct2' },
  // Your turn and practice
  qBb: { is: 'qBuyIns * buyIn', as: 'count' },
  qPower: { is: power('qBuyIns'), as: 'dec2' },
  qRuin: { is: ruin('qBuyIns'), as: 'pct1' },
  qKelly: { is: '(odds * qP - (whole - qP)) / odds', as: 'pct0' },
  qEdge: { is: 'odds * qP - (whole - qP)', as: 'pct0' },
  qQ: { is: 'whole - qP', as: 'pct0' }
};

module.exports = {
  course: 'poker',
  module: 18,
  title: 'Bankroll and Kelly',
  sub: 'How much money a winning player needs behind them, and how to size it.',
  description: 'Poker bankroll maths: risk of ruin for a winning player worked out for any bankroll, the Kelly criterion, and why half Kelly is the usual choice.',
  next: 'Next: Module 19, how long results take to show your real win rate, and how deep a downswing can go.',

  inputs: inputs,
  results: results,

  hands: {},

  problem: [
    'You play a cash game with a {{bb|gbp}} big blind, buying in for {{buyIn}} big blinds: {{buyInPounds}} a time. You are a good player. Assume you really do win {{wr}} big blinds per {{buyIn}} hands on average, and always will.',
    'You have {{rollPounds}} set aside for poker: {{buyIns}} buy-ins. You\'ll keep playing this game, never moving down and never adding money.',
    'What is the chance you lose the whole {{rollPounds}} at some point? You\'re a winning player, so most people say "almost none". (It\'s worked out in section 2.)'
  ],
  one: 'Winning on average is not enough: the swings are so much bigger than the edge that a small bankroll can be wiped out first, and one formula says how likely that is.',
  outcomes: [
    'Explain why a winning player can still go broke.',
    'Work out the risk of ruin for a bankroll.',
    'Work out the Kelly stake for a simple bet.',
    'Work out the Kelly bankroll for a poker game, and say why most players hold more.'
  ],
  why: 'Players who beat their game go broke anyway by playing too high for their bankroll. The sums take a minute and tell you which stakes you can afford.',

  sections: [
    {
      title: 'A winner can still go broke',
      body: [
        { term: '<dfn>Bankroll</dfn>: money set aside only for poker.' },
        { term: '<dfn>Buy-in</dfn>: what you sit down with. In this module, {{buyIn}} big blinds.' },
        { term: '<dfn>Win rate</dfn>: your average result, in big blinds per {{buyIn}} hands.' },
        { term: '<dfn>Standard deviation</dfn>: the typical size of the swing around that average, over the same {{buyIn}} hands. About two results in three land within one standard deviation of the average.' },
        'In this module we assume a win rate of {{wr}} and a standard deviation of {{sd}} big blinds per {{buyIn}} hands. Check the size of each:',
        { mb: [
          'Average per {{buyIn}} hands:  +{{wr}}',
          'Typical swing:  {{sd}}',
          'Swing squared:  {{sd}} × {{sd}} = {{variance}}'
        ] },
        { pln: 'Over {{buyIn}} hands you expect to win {{wr}} big blinds, give or take {{sd}}. The swing is sixteen times the edge. Squared, it is {{variance}}: the number the next two sections use.' },
        { recap: [
          'A bankroll is poker money only; a buy-in here is {{buyIn}} big blinds.',
          'Win rate {{wr}}, standard deviation {{sd}}, per {{buyIn}} hands (assumed).',
          'The swings are far bigger than the edge.'
        ] }
      ]
    },
    {
      title: 'Risk of ruin',
      body: [
        { term: '<dfn>Risk of ruin</dfn>: the chance of ever losing the whole bankroll, if you keep playing the same game and never move down or add money.' },
        'For a player with a steady win rate, the chance is e (about 2.718) to a negative power:',
        { mb: [
          'Power = {{two}} × win rate × bankroll',
          '  ÷ swing squared',
          'Risk of ruin = e to the power −(that)'
        ] },
        { pln: 'A bigger win rate or a bigger bankroll makes the power larger and the risk smaller. Bigger swings do the opposite. The bankroll is in big blinds.' },
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          'Your {{rollPounds}} is {{buyIns}} buy-ins, or {{rollBb}} big blinds.',
          { mb: [
            'Power:  {{two}} × {{wr}} × {{rollBb}} ÷ {{variance}} = {{power10}}',
            'e to the power −{{power10}}:',
            '  = <span class="hl">{{ruin10}}</span>'
          ] },
          { pln: 'About one time in five, a player who wins {{wr}} big blinds per {{buyIn}} hands loses all {{buyIns}} buy-ins before the edge pulls them clear.' }
        ] },
        { box: 'think', body: [
          '"Twice my win rate times my bankroll in big blinds, over the swing squared. Is that power big? At one and a half it isn\'t: about a fifth of the time I go broke."'
        ] },
        'The same sum for bigger bankrolls:',
        { table: {
          head: ['Bankroll', 'Big blinds', 'Risk of ruin'],
          numeric: [1, 2],
          rows: [
            ['{{buyIns}} buy-ins', '{{rollBb}}', '{{ruin10}}'],
            ['{{buyIns20}} buy-ins', '{{bb20}}', '{{ruin20}}'],
            ['{{buyIns30}} buy-ins', '{{bb30}}', '{{ruin30}}'],
            ['{{buyIns50}} buy-ins', '{{bb50}}', '{{ruin50}}']
          ]
        } },
        { pln: 'Each extra {{buyIns}} buy-ins cuts the risk to about a fifth of what it was. At {{buyIns30}} buy-ins ({{pounds30}} in this game) it is under one in a hundred.' },
        { box: 'trap', tag: 'Trap question: does skill make it safe?', body: [
          '"Risk of ruin is for losing players. I win, so I can\'t go broke." True?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> Every figure in the table is for a winning player. With {{buyIns}} buy-ins the risk is {{ruin10}}. A losing player who never stops is certain to go broke; a winning player with a small bankroll still does it one time in five.'
          ] } }
        ] },
        { wonder: {
          title: 'How do I know my win rate and my swings?',
          body: [
            'From your own results, and only roughly: Module 19 shows how many hands it takes. The {{wr}} and {{sd}} here are assumptions. If your true win rate is lower than you think, the real risk is higher than the formula says, which is one more reason to hold a bigger bankroll.'
          ]
        } },
        { recap: [
          'Risk of ruin = e to the power −(2 × win rate × bankroll ÷ swing squared).',
          '{{buyIns}} buy-ins: {{ruin10}}. {{buyIns30}} buy-ins: {{ruin30}}.',
          'It assumes a true, steady win rate and never moving down.'
        ] }
      ]
    },
    {
      title: 'The Kelly criterion',
      body: [
        { term: '<dfn>Kelly criterion</dfn>: the share of your bankroll to risk on a bet in your favour so that the bankroll grows fastest in the long run.' },
        { box: 'example', tag: 'Worked example: a simple bet', body: [
          'A bet pays even money and you win it {{p|pct0}} of the time. Kelly says to stake your edge divided by the odds:',
          { mb: [
            'Edge:  {{odds}} × {{p|pct0}} − {{q}} = {{edge}}',
            'Kelly share:  {{edge}} ÷ {{odds}} = {{kelly}}',
            'Of {{roll|gbp}}:  {{kellyStake}}'
          ] },
          { pln: 'With {{roll|gbp}}, stake {{kellyStake}}. As the bankroll grows or shrinks, the stake moves with it.' }
        ] },
        { box: 'trap', tag: 'Trap question: is more better?', body: [
          'The bet is in your favour. Wouldn\'t staking twice the Kelly share grow the bankroll faster?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> Above the Kelly share the losses hurt more than the wins help, and growth slows. At about twice Kelly the long-run growth falls to nothing; beyond that the bankroll shrinks, even though every bet is in your favour.'
          ] } }
        ] },
        'For a poker game, the same idea gives a bankroll: the one at which your game is exactly the Kelly-sized bet.',
        { mb: [
          'Kelly bankroll',
          '  = swing squared ÷ win rate',
          '  = {{variance}} ÷ {{wr}} = {{kellyBb}} big blinds',
          'In buy-ins:  {{kellyBb}} ÷ {{buyIn}} = {{kellyBuyIns}}',
          'In pounds:  {{kellyBb}} × {{bb|gbp}} = {{kellyPounds}}'
        ] },
        { pln: 'With about {{kellyBuyIns}} buy-ins, this game is a full-Kelly bet. With fewer, you are over-betting your edge.' },
        { table: {
          head: ['Plan', 'Buy-ins', 'Share of fastest growth', 'Risk of ruin'],
          numeric: [1, 2, 3],
          rows: [
            ['Full Kelly', '{{kellyBuyIns}}', '100%', '{{ruinKelly}}'],
            ['Half Kelly', '{{halfBuyIns}}', '{{growthHalf}}', '{{ruinHalf}}'],
            ['Quarter Kelly', '{{quarterBuyIns}}', '{{growthQuarter}}', '{{ruinQuarter}}']
          ]
        } },
        { pln: 'Half Kelly means holding twice the Kelly bankroll. It keeps {{growthHalf}} of the growth and cuts the risk of ruin from {{ruinKelly}} to {{ruinHalf}}. That trade is why most careful players choose it, or go further. The risk column assumes you never move down.' },
        { recap: [
          'Kelly share for a simple bet = edge ÷ odds.',
          'Kelly bankroll for a game = swing squared ÷ win rate: {{kellyBuyIns}} buy-ins here.',
          'Half Kelly ({{halfBuyIns}} buy-ins) gives {{growthHalf}} of the growth for far less risk.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        'The risk-of-ruin figures assume you never move down. In practice you can: if the bankroll falls, play a smaller game, and the same bankroll becomes more buy-ins. That is Kelly\'s own advice, since the stake follows the bankroll.',
        { box: 'example', tag: 'Worked example: moving down', body: [
          'You have {{rollPounds}} and play the {{bb|gbp}} big blind game: {{buyIns}} buy-ins, risk {{ruin10}}. Play a game half the size, with the same win rate and swings in big blinds, and the same money is {{buyIns20}} buy-ins:',
          { mb: [
            'This game:   {{buyIns}} buy-ins  →  {{ruin10}}',
            'Half size:   {{buyIns20}} buy-ins  →  {{ruin20}}'
          ] },
          { pln: 'Halving the stakes cuts the risk from {{ruin10}} to {{ruin20}}. You win half as much per hand, and you are far more likely to still be playing next year.' }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'Same win rate and swings. You have {{qBuyIns}} buy-ins ({{qBb}} big blinds). What is the power in the risk-of-ruin formula?',
              verdict: '{{qPower}}.',
              a: '{{two}} × {{wr}} × {{qBb}} ÷ {{variance}} = {{qPower}}.',
              think: '"Ten times four thousand, over sixty-four hundred."'
            },
            {
              q: 'So what is the risk of ruin with {{qBuyIns}} buy-ins?',
              verdict: '{{qRuin}}.',
              a: 'e to the power −{{qPower}} = {{qRuin}}.',
              think: '"A power above six: well under one percent."'
            },
            {
              q: 'A bet pays even money and you win {{qP|pct0}} of the time. What share of your bankroll does Kelly say to stake?',
              verdict: '{{qKelly}}.',
              a: 'Edge: {{odds}} × {{qP|pct0}} − {{qQ}} = {{qEdge}}; divided by odds of {{odds}}: {{qKelly}}.',
              think: '"Win share minus lose share, over the odds."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: '"I\'m a winning player, so I can\'t go broke."', right: 'with {{buyIns}} buy-ins a winner goes broke {{ruin10}} of the time.' },
            { wrong: 'staking more than Kelly to grow faster.', right: 'above Kelly, growth falls; at about twice Kelly it is nothing.' },
            { wrong: 'using a win rate from a few thousand hands.', right: 'it is a guess (Module 19); hold more than the formula says.' },
            { wrong: 'refusing to move down after losses.', right: 'a smaller game turns the same money into more buy-ins.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Power = {{two}} × win rate × bankroll',
            '  ÷ swing squared',
            'Risk of ruin = e to the −power',
            'Kelly share = edge ÷ odds',
            'Kelly bankroll',
            '  = swing squared ÷ win rate',
            'Win rate, swing: per {{buyIn}} hands',
            'Bankroll: in big blinds'
          ] }
        ] },
        { recap: [
          'A winning player with a small bankroll often goes broke.',
          'The opening problem: {{buyIns}} buy-ins, risk of ruin {{ruin10}}.',
          'Kelly bankroll here is {{kellyBuyIns}} buy-ins; half Kelly, {{halfBuyIns}}, is the usual choice.'
        ] }
      ]
    }
  ],

  tool: { name: 'bankroll', intro: 'Type your win rate, your swings and your bankroll; it works out the risk of ruin and the Kelly bankroll, as in sections 2 and 3.' },

  practice: [
    { q: 'The standard deviation is {{sd}} big blinds per {{buyIn}} hands. What is it squared?', answer: 'variance', explain: '{{sd}} × {{sd}} = {{variance}}.' },
    { q: 'A bankroll of {{buyIns}} buy-ins of {{buyIn}} big blinds is how many big blinds?', answer: 'rollBb', explain: '{{buyIns}} × {{buyIn}} = {{rollBb}}.' },
    { q: 'Win rate {{wr}}, swing squared {{variance}}, bankroll {{rollBb}} big blinds. What is the power in the risk-of-ruin formula, to two decimal places?', answer: 'power10', explain: '{{two}} × {{wr}} × {{rollBb}} ÷ {{variance}} = {{power10}}.' },
    { q: 'What is the risk of ruin with {{buyIns}} buy-ins?', answer: 'ruin10', explain: 'e to the power −{{power10}} = {{ruin10}}.' },
    { q: 'What is the risk of ruin with {{buyIns20}} buy-ins?', answer: 'ruin20', explain: 'The power doubles; e to the power −(twice {{power10}}) = {{ruin20}}.' },
    { q: 'What is the risk of ruin with {{buyIns30}} buy-ins?', answer: 'ruin30', explain: 'e to the power −(three times {{power10}}) = {{ruin30}}.' },
    { q: 'A winning player with {{buyIns}} buy-ins who never moves down: likely, unlikely or impossible to go broke?', options: ['Impossible', 'About one time in five', 'More likely than not'], answer: 'About one time in five', explain: 'The risk of ruin is {{ruin10}}.' },
    { q: 'A bet pays even money and you win {{p|pct0}} of the time. What share of the bankroll does Kelly say to stake?', answer: 'kelly', explain: '({{odds}} × {{p|pct0}} − {{q}}) ÷ {{odds}} = {{kelly}}.' },
    { q: 'With a {{roll|gbp}} bankroll, how many pounds is that stake?', answer: 'kellyStake', explain: '{{kelly}} of {{roll|gbp}} = {{kellyStake}}.' },
    { q: 'What happens to long-run growth if you stake twice the Kelly share?', options: ['It doubles', 'It stays the same', 'It falls to nothing'], answer: 'It falls to nothing', explain: 'Above Kelly, growth falls; at about twice Kelly it reaches zero.' },
    { q: 'Win rate {{wr}}, swing squared {{variance}}. What is the Kelly bankroll, in big blinds?', answer: 'kellyBb', explain: '{{variance}} ÷ {{wr}} = {{kellyBb}}.' },
    { q: 'How many {{buyIn}}-big-blind buy-ins is that, to one decimal place?', answer: 'kellyBuyIns', explain: '{{kellyBb}} ÷ {{buyIn}} = {{kellyBuyIns}}.' },
    { q: 'How many buy-ins is half Kelly, to one decimal place?', answer: 'halfBuyIns', explain: 'Twice the Kelly bankroll: {{halfBuyIns}}.' },
    { q: 'What share of the fastest possible growth does half Kelly keep?', answer: 'growthHalf', explain: '2 × {{halfK|dec1}} − {{halfK|dec1}} × {{halfK|dec1}} = {{growthHalf}}.' },
    { q: 'With {{qBuyIns}} buy-ins, what is the risk of ruin?', answer: 'qRuin', explain: 'Power {{qPower}}; e to the power −{{qPower}} = {{qRuin}}.' }
  ]
};
