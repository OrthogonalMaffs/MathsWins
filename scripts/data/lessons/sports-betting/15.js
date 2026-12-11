/* Sports Betting Maths, Module 15: Hedging.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/sports-betting/module-15/index.html; the format and the teaching
 * standard are in .claude/rules/lesson-standard.md. Numbers work as in
 * Module 1.
 *
 * Prices, the commission rate and the cash-out offer are examples chosen for
 * the arithmetic.
 */
'use strict';

var inputs = {
  // A £10 back bet at 5.00, now 2.52 to lay on an exchange
  stake: 10, back: 5.00, lay: 2.52,
  comm: 0.05,
  // A bookmaker's cash-out offer: the amount paid back now
  cash: 18,
  // Your turn: the price drifts instead
  drift: 7.00,
  whole: 1
};

var results = {
  hedge: { is: 'stake * back / (lay - comm)', as: 'gbpAbs', sign: 'positive' },
  locked: { is: 'hedge * (whole - comm) - stake', as: 'gbpAbs', sign: 'positive' },
  liab: { is: 'hedge * (lay - whole)', as: 'gbpAbs', sign: 'positive' },
  backWins: { is: 'stake * (back - whole) - liab', as: 'gbpAbs', sign: 'positive' },
  // Worth on average now, on the lay price's own chance
  pNow: { is: 'whole / lay', as: 'pct1' },
  evNow: { is: 'stake * back / lay - stake', as: 'gbpAbs', sign: 'positive' },
  cost: { is: 'evNow - locked', as: 'gbpAbs', sign: 'positive' },
  // Cash-out
  fairCash: { is: 'stake * back / lay', as: 'gbpAbs', sign: 'positive' },
  hedgeBack: { is: 'stake + locked', as: 'gbpAbs', sign: 'positive' },
  cashShare: { is: 'cash / fairCash', as: 'pct0' },
  cashGap: { is: 'fairCash - cash', as: 'gbpAbs', sign: 'positive' },
  // Your turn: hedging after the price drifts to 7.00
  driftHedge: { is: 'stake * back / (drift - comm)', as: 'gbpAbs', sign: 'positive' },
  driftResult: { is: 'stake - driftHedge * (whole - comm)', as: 'gbpAbs', sign: 'positive' }
};

module.exports = {
  course: 'sports-betting',
  module: 15,
  title: 'Hedging',
  sub: 'Hedging and cash-out: laying off a bet whose price has moved, what that costs, and how to value a bookmaker\'s cash-out offer.',
  description: 'Hedging and cash-out maths: the lay that locks in a result, why hedging doesn\'t add value, and comparing a cash-out offer with its fair value.',
  next: 'Next: Module 16, on in-play prices: how the chances change as the clock runs and goals go in.',

  inputs: inputs,
  results: results,

  problem: [
    'You backed a team at <strong>{{back|dec2}}</strong> for {{stake|gbp}}. Its price has shortened: you can now lay it at <strong>{{lay|dec2}}</strong> on an exchange with {{comm|pct0}} commission. The bookmaker offers to cash out for <strong>{{cash|gbp}}</strong>.',
    'What lay locks in a profit whichever way the match goes? How does that compare with the cash-out? And is either better than keeping the bet?',
    '(The answers are in section 4.)'
  ],
  one: 'A hedge lays stake × back price ÷ (lay price − commission) to fix the result; it swaps an average for a certainty, and costs the commission, the price gap and any margin in a cash-out.',
  outcomes: [
    'Work out the lay stake that hedges a back bet so it comes out the same either way.',
    'Explain why hedging at fair prices doesn\'t change what a bet is worth on average.',
    'Work out a fair cash-out value and compare an offer with it.',
    'Explain why backing early and laying later isn\'t arbitrage.'
  ],
  why: 'Cash-out buttons are offered on most bets now, and hedging is how exchange users do the same thing themselves. Both are easier to judge once you can put a number on what the bet is worth now.',

  sections: [
    {
      title: 'Locking in',
      body: [
        { term: '<dfn>Hedging</dfn>: placing a second bet against your first so that the result is the same, or closer to the same, whichever way the event goes.' },
        'If your team\'s price has shortened since you backed it, a lay at the new price can lock in a profit:',
        { mb: [
          'Lay stake:',
          '  {{stake|gbp}} × {{back|dec2}} ÷ ({{lay|dec2}} − {{comm|pct0}})',
          '  = {{hedge}}',
          'If the team loses: the lay wins',
          '  {{stake|gbp}} × {{back|dec2}} ÷ ({{lay|dec2}} − {{comm|pct0}})',
          '  × ({{whole}} − {{comm|pct0}}) − {{stake|gbp}}',
          '  = <span class="hl">{{locked}}</span>',
          'If it wins: the same, {{backWins}}'
        ] },
        { pln: 'Laying {{hedge}} at {{lay|dec2}} leaves about {{locked}} profit whichever way it goes. The lay stake is chosen so the two results match: stake × back price ÷ (lay price − commission).' },
        { recap: [
          'Lay stake = stake × back ÷ (lay − commission).',
          'It locks in the same result either way.'
        ] }
      ]
    },
    {
      title: 'What hedging costs',
      body: [
        'Before hedging, what is the bet worth on average? At the lay price\'s own chance:',
        { mb: [
          'Chance now: {{whole}} ÷ {{lay|dec2}} = {{pNow}}',
          'Worth on average:',
          '  {{stake|gbp}} × {{back|dec2}} ÷ {{lay|dec2}} − {{stake|gbp}}',
          '  = {{evNow}}',
          'Hedged: {{locked}} for certain',
          'Given up: about <span class="hl">{{cost}}</span>'
        ] },
        { pln: 'Unhedged, the bet is worth about {{evNow}} on average at today\'s price; hedged, it\'s {{locked}} for certain. The {{cost}} difference is what the certainty costs, and here it\'s all commission: the bet is valued at the lay price\'s own chance, so with no commission the two would match. Measured against a fairer chance, the gap between back and lay prices would add to it. Hedging doesn\'t create value; it converts it.' },
        { box: 'trap', tag: 'Trap question', body: [
          'Backing at a long price before the match and laying at a short one later is arbitrage: a sure profit. Right?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> It\'s a sure profit only after the price has moved your way, and nothing guaranteed that. If the price had drifted instead, the same hedge would lock in a loss. The first bet was a bet.'
          ] } }
        ] },
        { recap: [
          'At fair prices, hedging doesn\'t change the average; it removes the uncertainty.',
          'What it costs is commission and the gap between prices.'
        ] }
      ]
    },
    {
      title: 'Cash-out',
      body: [
        { term: '<dfn>Cash-out</dfn>: a bookmaker\'s offer to settle your bet early for an amount it names. It\'s a hedge done by the bookmaker, at a price the bookmaker sets.' },
        { mb: [
          'Fair cash-out (paid back now):',
          '  {{stake|gbp}} × {{back|dec2}} ÷ {{lay|dec2}} = {{fairCash}}',
          'Offered: {{cash|gbp}}, {{cashShare}} of fair',
          'Hedging yourself: {{stake|gbp}} + {{locked}}',
          '  = {{hedgeBack}} back either way'
        ] },
        { pln: 'A fair cash-out would pay back {{fairCash}}: the bet\'s return times its chance now. The offer is {{cash|gbp}}, about {{cashGap}} short; hedging on the exchange gets {{hedgeBack}} back. The gap is the margin in the cash-out price.' },
        { wonder: {
          title: 'Is cash-out ever the better choice?',
          body: [
            'On the maths alone, a cash-out offer below its fair value is worth less than keeping the bet. Reasons to take it anyway are about the bettor, not the bet: not wanting the swing, or needing the money now. Module 10\'s staking applies: if one bet\'s result matters that much, it was too big a stake.'
          ]
        } },
        { box: 'one', body: ['Lay stake × back ÷ (lay − commission) to lock in a result; it swaps an average for a certainty, and a cash-out offer is worth comparing with the return times the chance now.'] },
        { recap: [
          'Fair cash-out = stake × back price × chance now.',
          'An offer below that carries a margin; hedging on an exchange is often closer to fair.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Lay {{hedge}} at {{lay|dec2}}:',
            '  {{locked}} profit either way',
            'Cash-out: {{cash|gbp}} back',
            'Fair cash-out: {{fairCash}} back',
            'Keeping the bet: worth {{evNow}}',
            '  on average, uncertain'
          ] },
          { pln: 'The hedge locks in {{locked}}, which is {{hedgeBack}} back. The cash-out pays {{cash|gbp}}, less than the hedge and about {{cashGap}} below fair. Keeping the bet is worth {{evNow}} on average at today\'s price, with the swing that comes with it. Which to choose is about the swing, not the maths: none of them adds value.' }
        ] },
        { box: 'think', body: [
          '"Fifty pounds of return over two and a half: about twenty fair. The offer\'s eighteen, the exchange gives about nineteen and a quarter. The bet itself is worth about nine eighty-four profit on average."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'The price drifted to {{drift|dec2}} instead. What lay stake makes the result the same either way?',
              verdict: '{{driftHedge}}.',
              a: '{{stake|gbp}} × {{back|dec2}} ÷ ({{drift|dec2}} − {{comm|pct0}}) = {{driftHedge}}.',
              think: '"Fifty over a bit under seven."'
            },
            {
              q: 'And what does that hedge lock in?',
              verdict: 'A loss of {{driftResult}} either way.',
              a: '{{stake|gbp}} − {{stake|gbp}} × {{back|dec2}} ÷ ({{drift|dec2}} − {{comm|pct0}}) × ({{whole}} − {{comm|pct0}}) = {{driftResult}} lost.',
              think: '"The price went the wrong way, so the hedge fixes a loss: the first bet was a bet."'
            },
            {
              q: 'Why is a fair cash-out the return times the chance now?',
              verdict: 'That\'s what the bet is worth on average now.',
              a: 'The bet pays {{stake|gbp}} × {{back|dec2}} if it wins and nothing if it loses, so it\'s worth the return times the chance it wins from here: {{fairCash}} at {{lay|dec2}}.',
              think: '"Same as any bet: pay-out times chance."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'thinking a hedge adds value.', right: 'it turns {{evNow}} on average into {{locked}} for certain; the difference is its cost.' },
            { wrong: 'calling back early, lay later arbitrage.', right: 'it\'s only a profit if the price moved your way, which wasn\'t certain.' },
            { wrong: 'taking a cash-out without a fair value to compare it with.', right: 'fair is return × chance now: {{fairCash}} here, against an offer of {{cash|gbp}}.' },
            { wrong: 'laying the original stake to hedge.', right: 'the lay stake is stake × back ÷ (lay − commission): {{hedge}} here.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Hedge lay stake =',
            '  stake × back ÷ (lay − commission)',
            'Locked in = lay stake',
            '  × ({{whole}} − commission) − stake',
            '',
            'Fair cash-out (paid back) =',
            '  stake × back × chance now',
            '  = stake × back ÷ lay price'
          ] }
        ] },
        { recap: [
          'A hedge fixes the result; it doesn\'t add value.',
          'Compare a cash-out with the return times the chance now.',
          'The opening problem: lay {{hedge}} for {{locked}} either way; the {{cash|gbp}} cash-out is below fair ({{fairCash}}).'
        ] }
      ]
    }
  ],

  tool: { name: 'hedge', intro: 'Type your stake and price, the lay price now and the commission, and a cash-out offer if you have one; it gives the hedge, what it locks in, and the cash-out\'s fair value.' },

  practice: [
    { q: 'You backed {{stake|gbp}} at {{back|dec2}}. What lay stake at {{lay|dec2}}, {{comm|pct0}} commission, makes the result the same either way?', answer: 'hedge', explain: '{{stake|gbp}} × {{back|dec2}} ÷ ({{lay|dec2}} − {{comm|pct0}}) = {{hedge}}.' },
    { q: 'What does that hedge lock in?', answer: 'locked', explain: '{{stake|gbp}} × {{back|dec2}} ÷ ({{lay|dec2}} − {{comm|pct0}}) × ({{whole}} − {{comm|pct0}}) − {{stake|gbp}} = {{locked}}.' },
    { q: 'What is the lay\'s liability?', answer: 'liab', explain: '{{stake|gbp}} × {{back|dec2}} ÷ ({{lay|dec2}} − {{comm|pct0}}) × ({{lay|dec2}} − {{whole}}) = {{liab}}.' },
    { q: 'On the lay price\'s chance, what is the bet worth on average before hedging?', answer: 'evNow', explain: '{{stake|gbp}} × {{back|dec2}} ÷ {{lay|dec2}} − {{stake|gbp}} = {{evNow}}.' },
    { q: 'What would a fair cash-out pay back?', answer: 'fairCash', explain: '{{stake|gbp}} × {{back|dec2}} ÷ {{lay|dec2}} = {{fairCash}}.' },
    { q: 'The cash-out offer is {{cash|gbp}}. What share of fair is that?', answer: 'cashShare', explain: '{{cash|gbp}} ÷ {{fairCash}} = {{cashShare}}.' },
    { q: 'At fair prices, what does hedging do to a bet\'s value on average?', options: ['Nothing: it removes the uncertainty', 'It adds value', 'It doubles the expected profit'], answer: 'Nothing: it removes the uncertainty', explain: 'It swaps an average for a certainty. Here the only cost is the commission, {{cost}}, because the bet is valued at the lay price\'s own chance.' }
  ]
};
