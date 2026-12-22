/* Article: hedging a bet, the lay that fixes the result, and cash-out.
 *
 * Content only. scripts/build-articles.js turns this into
 * learn/hedging-bets-explained/index.html; the standard is
 * .claude/rules/article-standard.md.
 *
 * Every figure is Sports Betting Maths Module 15's
 * (scripts/data/lessons/sports-betting/15.js), read from that content file:
 * £10 backed at 5.00, now 2.52 to lay with 5% commission, a cash-out offer
 * of £18, and a drift to 7.00. The betting engine agrees at every figure shown
 * (equalLay, equalLayResult, fairCashOut; checked 22 Dec 2026). The prices and
 * the offer are examples, put against no real fixture, exchange or bookmaker.
 * Written 22 Dec 2026 (Q80).
 */
'use strict';

var m15 = require('../lessons/sports-betting/15.js');

module.exports = {
  slug: 'hedging-bets-explained',
  title: 'Hedging a bet explained: locking in a result',
  description: 'Hedging a bet worked through: the lay stake that gives the same result either way, what the hedge costs, and a cash-out offer against its fair value.',
  checked: '22 December 2026',
  hub: { topic: 'betting', eyebrow: 'Sports betting', order: 12 },
  sub: 'A second bet against the first so the result is the same whichever way the event goes: the stake that does it, what it costs, and how cash-out compares.',
  one: 'A hedge lays stake × back price ÷ (lay price − commission) to fix the result; it swaps an average for a certainty and costs the commission, the price gap and any margin in a cash-out.',

  inputs: m15.inputs,
  results: m15.results,

  sections: [
    {
      title: 'What a hedge does',
      body: [
        { term: '<dfn>Hedging</dfn> is placing a second bet against your first so that the result is the same, or closer to the same, whichever way the event goes.' },
        { term: '<dfn>Laying</dfn> is betting that a result won\'t happen, on a betting exchange. A lay at a decimal price risks (price − 1) times its stake to win the stake.' },
        'The examples use an invented bet: {{stake|gbp}} backed at {{back|dec2}}. Its price has since shortened, and it can now be laid at {{lay|dec2}} on an exchange charging {{comm|pct0}} commission on winnings.'
      ]
    },
    {
      title: 'The stake that equalises the result',
      body: [
        'The lay stake is chosen so that the two outcomes come out the same: stake × back price ÷ (lay price − commission).',
        { box: 'example', tag: 'Worked example: the lay that fixes the result', body: [
          { mb: [
            'Lay stake:',
            '  {{stake|gbp}} × {{back|dec2}} ÷ ({{lay|dec2}} − {{comm|pct0}})',
            '  = {{hedge}}',
            'If the team loses, the lay wins:',
            '  {{stake|gbp}} × {{back|dec2}} ÷ ({{lay|dec2}} − {{comm|pct0}})',
            '  × ({{whole}} − {{comm|pct0}}) − {{stake|gbp}}',
            '  = <span class="hl">{{locked}}</span>',
            'If it wins: the same, {{backWins}}'
          ] },
          { pln: 'Laying {{hedge}} at {{lay|dec2}} leaves {{locked}} whichever way the match goes. The lay\'s liability, {{liab}}, comes out of the back bet\'s winnings if the team wins.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'Backing at a long price early and laying at a short one later is a sure profit. Right?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> It is a fixed result only after the price has moved your way, and nothing made that happen. Had the price drifted to {{drift|dec2}} instead, the same kind of hedge would lay {{driftHedge}} and fix a loss of {{driftResult}}. The first bet was a bet.'
          ] } }
        ] }
      ]
    },
    {
      title: 'What it costs',
      body: [
        'Before hedging, what is the bet worth on average? Take the lay price\'s own chance:',
        { mb: [
          'Chance now: {{whole}} ÷ {{lay|dec2}} = {{pNow}}',
          'Worth on average:',
          '  {{stake|gbp}} × {{back|dec2}} ÷ {{lay|dec2}} − {{stake|gbp}}',
          '  = {{evNow}}',
          'Hedged: {{locked}} either way',
          'Given up: <span class="hl">{{cost}}</span>'
        ] },
        { pln: 'Unhedged, the bet is worth {{evNow}} on average at today\'s price; hedged, it is {{locked}} either way. The {{cost}} difference is what fixing the result costs. Here it is all commission, because the bet is valued at the lay price\'s own chance; against a fairer chance, the gap between back and lay prices would add to it.' },
        { wonder: {
          title: 'So does hedging add value?',
          body: [
            'No. At fair prices it leaves the average where it was and removes the swing; with commission and a price gap it takes a little off the average. It turns an uncertain result into a fixed one.'
          ]
        } }
      ]
    },
    {
      title: 'Cash-out: a hedge done by the bookmaker',
      body: [
        { term: '<dfn>Cash-out</dfn> is a bookmaker\'s offer to settle your bet early for an amount it names: a hedge done by the bookmaker, at a price the bookmaker sets.' },
        'A fair cash-out pays back what the bet is worth now: its return if it wins, times the chance it now has.',
        { box: 'example', tag: 'Worked example: an offer against its fair value', body: [
          { mb: [
            'Fair cash-out (paid back now):',
            '  {{stake|gbp}} × {{back|dec2}} ÷ {{lay|dec2}} = {{fairCash}}',
            'Offered: {{cash|gbp}}, {{cashShare}} of fair',
            'Hedging yourself: {{stake|gbp}} + {{locked}}',
            '  = {{hedgeBack}} back either way'
          ] },
          { pln: 'A fair cash-out would pay back {{fairCash}}. The offer of {{cash|gbp}} is {{cashGap}} short of that, and hedging on the exchange gets {{hedgeBack}} back. The gap is the margin in the cash-out price.' }
        ] },
        'Taking a cash-out, hedging and keeping the bet differ in how much the result can swing, not in what they are worth on average; the cash-out and the hedge each cost something for removing the swing.'
      ]
    }
  ],

  faq: [
    { q: 'How do you work out a hedge stake?', a: 'Lay stake = stake × back price ÷ (lay price − commission). For {{stake|gbp}} backed at {{back|dec2}} and laid at {{lay|dec2}} with {{comm|pct0}} commission, that is {{hedge}}.' },
    { q: 'Does hedging always lock in a profit?', a: 'No. It fixes the result at whatever the prices now allow. If the price has shortened since you backed, that is a profit; if it has drifted, the same hedge fixes a loss: {{driftResult}} in the example, had the price drifted to {{drift|dec2}}.' },
    { q: 'What is a fair cash-out value?', a: 'The bet\'s return if it wins, times the chance it has now: stake × back price ÷ lay price. In the example, {{fairCash}}, against an offer of {{cash|gbp}}.' },
    { q: 'Is cash-out the same as hedging?', a: 'It does the same job, settling the bet early, but at a price the bookmaker sets, which usually carries a margin. Hedging on an exchange costs commission and the gap between back and lay prices instead.' },
    { q: 'What does hedging cost?', a: 'At fair prices, nothing on average: it removes the swing. In practice it costs the commission and the gap between prices: {{cost}} in the example.' }
  ],

  sources: {},
  related: { courses: ['sports-betting'], tools: ['hedge-bet-calculator'], lessons: ['sports-betting/15'] },
  closing: 'This is a mathematical education article, not betting advice. The prices, stake, commission rate and cash-out offer on this page are examples.'
};
