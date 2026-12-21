/* Article: the Kelly criterion, how much of a bankroll to stake.
 *
 * Content only. scripts/build-articles.js turns this into
 * learn/kelly-criterion-explained/index.html; the standard is
 * .claude/rules/article-standard.md.
 *
 * Every figure is Sports Betting Maths Module 10's
 * (scripts/data/lessons/sports-betting/10.js): a bet at 2.00 that wins 55% of
 * the time, a £1,000 bankroll, and a true chance of 52%. The growth figures are
 * the module's (e to the 100 bets' average log growth), and the betting
 * engine's kelly() and growth() give the same at these figures. The chances are
 * examples: nothing here says any bettor has an edge. Written 21 Dec 2026 (Q70).
 */
'use strict';

// Typical growth of the bankroll over 100 bets at stake share f, if the bet wins with chance q,
// as Module 10 works it: e^(100 × (q × ln(1 + f × (price − 1)) + (1 − q) × ln(1 − f))).
function grow(f, q) { return 'exp(hundred * (' + q + ' * ln(whole + ' + f + ' * (price - whole)) + (whole - ' + q + ') * ln(whole - ' + f + ')))'; }

module.exports = {
  slug: 'kelly-criterion-explained',
  title: 'Kelly criterion explained: how much to stake',
  description: 'The Kelly criterion worked through: edge and odds, the share of a bankroll it stakes, why staking more grows slower, and half Kelly.',
  checked: '21 December 2026',
  hub: { topic: 'betting', eyebrow: 'Sports betting', order: 8 },
  sub: 'What the Kelly stake is a share of, how it comes from the edge and the odds, what staking more or less does to a bankroll, and what a chance set too high does to it.',
  one: 'The Kelly stake is the edge divided by the odds, as a share of the bankroll; it grows a bankroll fastest only if the chance behind it is right, and with no edge it is nothing.',

  inputs: {
    p: 0.55, price: 2.00, bank: 1000,
    trueP: 0.52,
    hundred: 100, two: 2, whole: 1
  },
  results: {
    net: { is: 'price - whole', as: 'dec2' },
    edge: { is: 'p * price - whole', as: 'dec2' },
    kelly: { is: 'edge / (price - whole)', as: 'pct0' },
    kStake: { is: 'bank * kelly', as: 'gbp' },
    halfK: { is: 'kelly / two', as: 'pct0' },
    halfStake: { is: 'kStake / two', as: 'gbp' },
    twiceK: { is: 'kelly * two', as: 'pct0' },
    gHalf: { is: grow('halfK', 'p'), as: 'dec2' },
    gKelly: { is: grow('kelly', 'p'), as: 'dec2' },
    gTwice: { is: grow('twiceK', 'p'), as: 'dec2' },
    trueEdge: { is: 'trueP * price - whole', as: 'dec2' },
    trueKelly: { is: 'trueEdge / (price - whole)', as: 'pct0' },
    gWrong: { is: grow('kelly', 'trueP'), as: 'dec2' },
    gWrongHalf: { is: grow('halfK', 'trueP'), as: 'dec2' },
    breakEven: { is: 'whole / price', as: 'pct0' }
  },

  sections: [
    {
      title: 'The question Kelly answers',
      body: [
        { term: 'A <dfn>bankroll</dfn> is the money set aside for betting, and nothing else.' },
        'The Kelly criterion answers one question: if a bet\'s chance of winning is known, what share of the bankroll should go on it for the bankroll to grow fastest over many bets? Its answer is a share, not an amount in pounds. As the bankroll rises and falls, the same share is a bigger or smaller stake.',
        'Because each stake is a share of what is left, the stakes fall after losses and rise after wins, and the bankroll never quite reaches nothing.'
      ]
    },
    {
      title: 'Edge, odds and the formula',
      body: [
        { term: 'The <dfn>edge</dfn> of a bet is its average profit per pound staked: chance × price − 1, with the price in decimal odds. The <dfn>odds</dfn>, here, are the profit per pound if it wins: price − 1.' },
        { term: 'The <dfn>Kelly stake</dfn> is the edge divided by the odds: (chance × price − 1) ÷ (price − 1), as a share of the bankroll.' },
        'Suppose a bet at {{price|dec2}} wins {{p|pct0}} of the time, and the bankroll is {{bank|gbp}}. The chance is an example; whether a real chance is ever known this well is a different question.',
        { box: 'example', tag: 'Worked example: {{p|pct0}} at {{price|dec2}}', body: [
          { mb: [
            'Edge: {{p|pct0}} × {{price|dec2}} − {{whole}} = {{edge}}',
            'Odds: {{price|dec2}} − {{whole}} = {{net}}',
            'Kelly:',
            '  ({{p|pct0}} × {{price|dec2}} − {{whole}}) ÷ {{net}}',
            '  = {{kelly}}',
            'Stake: {{bank|gbp}} × {{kelly}} = {{kStake}}'
          ] },
          { pln: 'Each pound staked makes {{edge}} on average; divided by the odds of {{net}}, that is {{kelly}} of the bankroll, {{kStake}} of {{bank|gbp}}.' }
        ] }
      ]
    },
    {
      title: 'Staking more than Kelly',
      body: [
        'A bankroll grows by multiplying: a win at a stake share f multiplies it by 1 + f × (price − 1), and a loss by 1 − f. Where it typically ends up after many bets depends on the average of those multipliers taken as a product, and Kelly\'s share makes that biggest.',
        { mb: [
          'Typical bankroll after {{hundred}} bets,',
          'as a multiple of where it started,',
          'if the chance is right:',
          'Half Kelly ({{halfK}}):  × {{gHalf}}',
          'Kelly ({{kelly}}):       × {{gKelly}}',
          'Twice Kelly ({{twiceK}}): × {{gTwice}}'
        ] },
        { pln: 'Over a typical {{hundred}} bets, Kelly multiplies the bankroll by about {{gKelly}} and half Kelly by {{gHalf}}. Twice Kelly, on the same bets, leaves it about where it started: the bigger losses cancel the bigger wins.' },
        { box: 'trap', tag: 'Trap question', body: [
          'If a bet has an edge, does staking more always make more money?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> Above Kelly, the losses do more damage than the wins repair. At twice Kelly a typical bankroll barely changes, here × {{gTwice}} after {{hundred}} bets, and beyond twice Kelly it shrinks, with the edge unchanged.'
          ] } }
        ] }
      ]
    },
    {
      title: 'Half Kelly, and a chance set too high',
      body: [
        'Kelly assumes the chance is right. If the chance used is too high, the stake is too big. Say the bet above truly wins {{trueP|pct0}} of the time, not {{p|pct0}}.',
        { box: 'example', tag: 'Worked example: the true chance is {{trueP|pct0}}', body: [
          { mb: [
            'True edge:',
            '  {{trueP|pct0}} × {{price|dec2}} − {{whole}} = {{trueEdge}}',
            'True Kelly:',
            '  ({{trueP|pct0}} × {{price|dec2}} − {{whole}}) ÷ {{net}}',
            '  = {{trueKelly}}',
            '',
            'Per {{hundred}} bets, at {{trueP|pct0}}:',
            'Staking {{kelly}}: × {{gWrong}}',
            'Staking {{halfK}}:  × {{gWrongHalf}}'
          ] },
          { pln: 'The {{p|pct0}} says stake {{kelly}}; the true {{trueP|pct0}} says {{trueKelly}}. At {{kelly}}, more than twice the true Kelly, the bankroll shrinks to {{gWrong}} of itself every {{hundred}} bets, on a bet that still has an edge. Half Kelly, {{halfK}}, still grows it.' }
        ] },
        { term: '<dfn>Half Kelly</dfn> stakes half the Kelly share: here {{halfK}}, or {{halfStake}} of {{bank|gbp}}.' },
        'That is the case for a fraction of Kelly. If the chance is right, half Kelly gives up some growth, {{gHalf}} against {{gKelly}} over {{hundred}} bets. If the chance is too high, as above, it can be the difference between a bankroll that grows and one that shrinks.'
      ]
    },
    {
      title: 'With no edge, stake nothing',
      body: [
        'The top of the formula is the edge. At a price of {{price|dec2}}, any chance at or below {{breakEven}}, the price\'s implied probability, gives an edge of nothing or less, so the Kelly stake is nothing. A negative Kelly share means the formula would stake on the other side of the bet, if there were one at the same price.',
        { box: 'trap', tag: 'Trap question', body: [
          'Does a small Kelly stake on a bet with no edge do little harm?',
          { details: { summary: 'Show the answer', body: [
            '<strong>The formula never gives one.</strong> With no edge, Kelly is nothing; any stake at all is more than Kelly, and the more than Kelly, the faster a typical bankroll falls.'
          ] } }
        ] }
      ]
    },
    {
      title: 'Where the rule comes from',
      body: [
        'The rule comes from J. L. Kelly Jr.\'s paper "A New Interpretation of Information Rate", in the Bell System Technical Journal of July 1956. It showed that a gambler betting on information received over a channel can make their money grow exponentially, and that the largest rate of growth possible equals the rate at which the channel carries information.^[kelly]'
      ]
    }
  ],

  faq: [
    { q: 'What is the Kelly criterion?', a: 'A rule for the share of a bankroll to stake on a bet, so that the bankroll grows fastest over many bets if the bet\'s chance of winning is right. It gives a share, not an amount in pounds.' },
    { q: 'What is the Kelly formula?', a: 'The edge divided by the odds: (chance × price − 1) ÷ (price − 1), with the price in decimal odds. At {{p|pct0}} and {{price|dec2}} it is {{kelly}}.' },
    { q: 'What happens if you stake more than Kelly?', a: 'The bankroll grows more slowly. At twice Kelly a typical bankroll barely changes, × {{gTwice}} after {{hundred}} bets here, and beyond that it shrinks.' },
    { q: 'What is half Kelly?', a: 'Staking half the Kelly share. It grows a bankroll a little more slowly if the chance is right, {{gHalf}} against {{gKelly}} over {{hundred}} bets here, and protects it if the chance is too high: at a true {{trueP|pct0}}, full Kelly shrinks it to {{gWrong}} while half Kelly grows it to {{gWrongHalf}}.' },
    { q: 'What does Kelly say about a bet with no edge?', a: 'Stake nothing. The formula\'s top line is the edge, so with no edge the Kelly share is nothing.' }
  ],

  sources: {
    kelly: { publisher: 'Bell System Technical Journal', title: 'J. L. Kelly Jr., "A New Interpretation of Information Rate", vol. 35, no. 4, July 1956, pp. 917–926', url: 'https://doi.org/10.1002/j.1538-7305.1956.tb03809.x', checked: '21 December 2026' }
  },
  related: { courses: ['sports-betting'], tools: ['kelly-criterion-calculator'], lessons: ['sports-betting/10', 'sports-betting/12'] },
  closing: 'This is a mathematical education article, not betting advice. Every chance and price on this page is an example.'
};
