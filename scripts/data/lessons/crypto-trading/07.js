/* Crypto Trading, Module 7: forced selling.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/crypto-trading/module-7/index.html; the format and the teaching
 * standard are in .claude/rules/lesson-standard.md.
 *
 * Rebuilt from the old in-page Module 7 ("Predatory market mechanics"). Kept,
 * as Jon decided on 13 Dec 2026: the maths of a liquidation cascade, as what
 * forced selling does to leveraged positions; and, from a buyer's side only,
 * the cost of a swap on a pool and what a trade placed ahead of it adds.
 * Dropped: the attacker's costed plan for pushing a price through a cluster
 * (its figures didn't match its own 5% drop), every how-to for stop hunting,
 * oracle attacks, flash loans and sandwiching, the named data sites, tools
 * and protocols, the dated crash and loss figures (no sources), "95% of new
 * tokens go to zero", the rug-pull checklist and every "you WILL be
 * targeted" line. The cascade is a stated model (linear price impact, no
 * buyers arriving) with every size a supposition. The crypto engine
 * (/assets/crypto-engine.js) does the same sums for the tool, and
 * scripts/test-crypto-engine.js checks the lesson's figures against it.
 */
'use strict';

var inputs = {
  coins: 1000, cash: 3000000, buy: 10, ahead: 8, limit: 0.01,
  start: 0.02, impact: 0.001, s1: 20, s2: 30, s3: 40, s4: 50,
  b1: 0.02, b2: 0.04, b3: 0.07, b4: 0.12, shy: 0.019,
  whole: 1, two: 2
};

var results = {
  p0: { is: 'cash / coins', as: 'gbp' },
  kk: { is: 'coins * cash', as: 'count' },
  left: { is: 'coins - buy', as: 'count' },
  after: { is: 'coins * cash / (coins - buy)', as: 'gbpAbs', sign: 'positive' },
  pay: { is: 'coins * cash / (coins - buy) - cash', as: 'gbpAbs', sign: 'positive' },
  avg: { is: '(coins * cash / (coins - buy) - cash) / buy', as: 'gbpAbs', sign: 'positive' },
  above: { is: 'buy / (coins - buy)', as: 'pct2', sign: 'positive' },
  left2: { is: 'coins - ahead', as: 'count' },
  left3: { is: 'coins - ahead - buy', as: 'count' },
  prodA: { is: 'coins * (coins - buy)', as: 'count' },
  den: { is: '(coins - ahead) * (coins - ahead - buy)', as: 'count' },
  gap: { is: 'coins * (coins - buy) - (coins - ahead) * (coins - ahead - buy)', as: 'count' },
  pay2: { is: '(coins * cash / (coins - buy) - cash) * coins * (coins - buy) / ((coins - ahead) * (coins - ahead - buy))', as: 'gbpAbs', sign: 'positive' },
  extra: { is: '(coins * cash / (coins - buy) - cash) * (coins * (coins - buy) - (coins - ahead) * (coins - ahead - buy)) / ((coins - ahead) * (coins - ahead - buy))', as: 'gbpAbs', sign: 'positive' },
  extraPct: { is: '(coins * (coins - buy) - (coins - ahead) * (coins - ahead - buy)) / ((coins - ahead) * (coins - ahead - buy))', as: 'pct2', sign: 'positive' },
  cap: { is: '(coins * cash / (coins - buy) - cash) * limit', as: 'gbpAbs', sign: 'positive' },
  f1: { is: 'start + impact * s1', as: 'pct1' },
  t2: { is: 's1 + s2', as: 'count' },
  f2: { is: 'start + impact * (s1 + s2)', as: 'pct1' },
  t3: { is: 's1 + s2 + s3', as: 'count' },
  f3: { is: 'start + impact * (s1 + s2 + s3)', as: 'pct1' },
  grew: { is: '(start + impact * (s1 + s2 + s3)) / start', as: 'dec1' },
  b1far: { is: 'b1 * two', as: 'pct0' },
  b2far: { is: 'b2 * two', as: 'pct0' }
};

module.exports = {
  course: 'crypto-trading',
  module: 7,
  title: 'Forced selling',
  sub: 'What a swap on a pool costs a buyer, what a trade placed ahead of it adds and how a price limit bounds that, and how liquidations that sell into a falling price can turn a small fall into a large one.',
  description: 'What a pool swap costs a buyer, what a trade placed ahead adds and how a limit bounds it, and how forced selling turns a small fall into a large one.',
  next: 'Module 8 turns to holding several coins: the spread of a portfolio, correlation, and what rebalancing does.',

  inputs: inputs,
  results: results,

  problem: [
    'A pool holds {{coins|count}} coins and {{cash|gbp}}, so its price is {{p0}} a coin. A buyer swaps for {{buy}} coins. What do they pay, and how much more if someone else buys {{ahead}} coins from the pool just before them?',
    'Separately: suppose a price falls {{start|pct0}}, and leveraged longs that are liquidated sell into it. How far can the fall go?',
    'By the end of this module you\'ll be able to work it out. (The answers are in section 4.)'
  ],
  one: 'Selling or buying against a pool or a market moves its price, so a trade placed ahead of yours costs you more, a price limit bounds how much, and forced sellers whose own selling reaches the next band of forced sellers can turn a small fall into a large one.',
  outcomes: [
    'Work out what a swap on a constant-product pool costs, and its average price.',
    'Work out what a trade placed ahead of a swap adds, and the most a price limit lets it add.',
    'Work through a liquidation cascade round by round in a stated model.',
    'Explain why a cascade can stop short or run on from a small change in the opening fall.'
  ],
  why: 'A buyer sees one price and pays another, and a crash can be far deeper than the news that started it. Both come from the same arithmetic: trades move prices, and forced trades move them further.',

  sections: [
    {
      title: 'What a swap costs',
      body: [
        { term: '<dfn>Swap</dfn>: a trade against a pool, which sets its own price by a sum (Module 4\'s constant-product pool: coins × pounds stays the same, fees aside). <dfn>Slippage</dfn>: the gap between the pool\'s price before a trade and the average price the trade gets.' },
        'Suppose a pool holds {{coins|count}} coins and {{cash|gbp}}, with no fee. Buying {{buy}} coins leaves {{left}}, so the pool must then hold enough pounds to keep the product the same.',
        { box: 'example', tag: 'Worked example: buying {{buy}} coins', body: [
          { mb: [
            'Coins × pounds: {{coins|count}} × {{cash|gbp}}',
            '= {{kk}}',
            'Pounds after: {{kk}} ÷ {{left}}',
            '= {{after}}',
            'You pay: {{after}} − {{cash|gbp}}',
            '= {{pay}}',
            'Average: {{pay}} ÷ {{buy}} = {{avg}}',
            'Above the pool price:',
            '  {{buy}} ÷ {{left}} = <span class="hl">{{above}}</span>'
          ] },
          { pln: 'The pool shows {{p0}} a coin, but each coin bought moves the price, so {{buy}} coins cost {{pay}}, an average of {{avg}}: {{above}} above the price shown. With no fee, that share is always the coins bought ÷ the coins left, {{buy}} ÷ {{left}}.' }
        ] },
        { box: 'think', body: [
          '"The product stays the same. Fewer coins left means more pounds in: that\'s what I pay."'
        ] },
        { recap: [
          'Pounds after = coins × pounds ÷ coins left.',
          'Average above the pool price = coins bought ÷ coins left.',
          'The bigger the trade against the pool, the further its average price from the price shown.'
        ] }
      ]
    },
    {
      title: 'A trade placed ahead',
      body: [
        'A swap is not filled the moment it is sent. On a public blockchain it waits, visible, until it is put in a block, and another trade can be put in the block ahead of it. Seen from the buyer\'s side, the sum is the same pool sum, from where the other trade leaves the pool.',
        { term: '<dfn>Price limit</dfn>: the worst average price, as a share above the price expected, that a swap will accept; if the pool would give worse, the swap fails and nothing is bought. (Often called slippage tolerance.)' },
        'With no fee, a buy of some coins costs the pool\'s pounds × the coins bought ÷ the coins left. A trade ahead leaves the pool with fewer coins and more pounds, so the same buy costs more. Worked through, the cost scales by the product of the coins before and after the buy, alone against with the other trade first.',
        { box: 'example', tag: 'Worked example: {{ahead}} coins bought first', body: [
          { mb: [
            'Coins before × after, alone:',
            '  {{coins|count}} × {{left}} = {{prodA}}',
            'With theirs first:',
            '  {{left2}} × {{left3}} = {{den}}',
            'You pay with theirs first:',
            '  {{pay}} × {{prodA}} ÷ {{den}}',
            '= {{pay2}}',
            'Extra: {{pay}} × {{gap}} ÷ {{den}}',
            '= <span class="hl">{{extra}}</span>',
            'As a share: {{gap}} ÷ {{den}}',
            '= {{extraPct}}'
          ] },
          { pln: 'With {{ahead}} coins bought just before, the same {{buy}} coins cost {{pay2}}: {{extra}} more, {{extraPct}} above what they would have cost alone.' }
        ] },
        { box: 'example', tag: 'Worked example: a price limit of {{limit|pct0}}', body: [
          { mb: [
            'Most it can add:',
            '  {{pay}} × {{limit|pct0}} = {{cap}}'
          ] },
          { pln: 'With a limit of {{limit|pct0}}, the swap accepts at most {{cap}} more than expected. The trade ahead would add {{extraPct}}, more than the limit, so the swap fails and the buyer pays nothing but the network fee.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'Does a price limit stop a trade placed ahead from costing the buyer anything?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> It bounds the extra: anything up to the limit, here {{cap}}, can still be added, and a swap that fails still pays its network fee. A tighter limit bounds the extra more but fails more often.'
          ] } }
        ] },
        { recap: [
          'A trade ahead is worked out from where it leaves the pool.',
          'A price limit caps the extra at expected cost × limit, at the price of more failed swaps.'
        ] }
      ]
    },
    {
      title: 'A liquidation cascade',
      body: [
        { term: '<dfn>Liquidation cascade</dfn>: a fall that liquidates leveraged longs (Module 3), whose forced selling deepens the fall, which reaches the next longs\' liquidation prices, and so on.' },
        'A model, with every figure a supposition: a fall of {{start|pct0}} to begin with; every £1m of forced selling deepens the fall by {{impact|pct1}} of the price; and four bands of longs, liquidated at falls of {{b1|pct0}}, {{b2|pct0}}, {{b3|pct0}} and {{b4|pct0}}, selling £{{s1}}m, £{{s2}}m, £{{s3}}m and £{{s4}}m. Real impact isn\'t this simple, and buyers arrive; the model shows only how forced selling feeds itself.',
        { box: 'example', tag: 'Worked example: round by round', body: [
          { mb: [
            'Round 1, band 1 sells:',
            '  {{start|pct0}} + {{impact|pct1}} × {{s1}} = {{f1}}',
            'Round 2, band 2 sells too:',
            '  {{start|pct0}} + {{impact|pct1}} × {{t2}} = {{f2}}',
            'Round 3, band 3 sells too:',
            '  {{start|pct0}} + {{impact|pct1}} × {{t3}}',
            '= <span class="hl">{{f3}}</span>',
            'Band 4 at {{b4|pct0}}: not reached'
          ] },
          { pln: 'The {{start|pct0}} fall liquidates the first band; its selling takes the fall to {{f1}}, the second band\'s level; and so on until the fall, {{f3}}, stops short of the last band. A {{start|pct0}} fall became {{f3}}, {{grew}} times as deep, with £{{t3}}m sold by force.' }
        ] },
        { box: 'think', body: [
          '"Each round: does the fall reach the next band? If it does, add its selling and work the fall again. If not, it stops."'
        ] },
        { wonder: {
          title: 'Then does a bigger opening fall always mean a bigger crash?',
          body: [
            'Not in proportion. In the same model, a fall of {{shy|pct1}} reaches no band at all, so nothing is sold and it stays {{shy|pct1}}; a fall of {{start|pct0}} becomes {{f3}}. And if every band sat twice as far away, as with lower leverage (the first at {{b1far}}, the second at {{b2far}}), the same {{start|pct0}} fall would liquidate nothing. Where the leverage sits matters more than how big the first move is.'
          ]
        } },
        { recap: [
          'Fall = opening fall + impact × all sold so far.',
          'A cascade runs while each round\'s fall reaches the next band, and stops when it doesn\'t.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Alone: {{pay}}',
            'With a trade ahead: {{pay2}}',
            'Extra: {{extra}}',
            'The fall: {{start|pct0}} became {{f3}}'
          ] },
          { pln: 'The {{buy}} coins cost {{pay}} alone and {{pay2}} with {{ahead}} bought just before: {{extra}} more, unless a price limit makes the swap fail. In the model, the {{start|pct0}} fall liquidates three bands of longs, selling £{{t3}}m, and ends at {{f3}}.' }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What is the average price of the {{buy}} coins bought alone?',
              verdict: '{{avg}}.',
              a: '{{pay}} ÷ {{buy}} = {{avg}}, {{above}} above the pool\'s {{p0}}.',
              think: '"What I pay, divided by the coins."'
            },
            {
              q: 'With a price limit of {{limit|pct0}}, what is the most a trade ahead can add to the {{buy}}-coin swap?',
              verdict: '{{cap}}.',
              a: '{{pay}} × {{limit|pct0}} = {{cap}}; anything more and the swap fails.',
              think: '"Expected cost times the limit."'
            },
            {
              q: 'In the model, how far does a {{shy|pct1}} opening fall go?',
              verdict: 'Nowhere: it stays {{shy|pct1}}.',
              a: 'It doesn\'t reach the first band at {{b1|pct0}}, so nothing is liquidated and nothing more is sold.',
              think: '"No band reached, no forced selling."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'expecting a swap to fill at the price the pool shows.', right: 'each coin bought moves it: {{above}} above here.' },
            { wrong: 'thinking a price limit makes a swap safe.', right: 'it bounds the extra, here at {{cap}}, and failed swaps still pay fees.' },
            { wrong: 'scaling a crash with its first move.', right: 'a {{shy|pct1}} fall stays put while {{start|pct0}} becomes {{f3}} here.' },
            { wrong: 'reading a model\'s figures as a forecast.', right: 'it shows how forced selling feeds itself, not how far any real fall will go.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Pounds after = product ÷ coins left',
            'Cost = pounds after − pounds before',
            'Most a trade ahead adds:',
            '  expected cost × limit',
            'Cascade: fall = start',
            '  + impact × all sold so far'
          ] }
        ] },
        { recap: [
          'Trades move prices; forced trades move them further.',
          'Where the leverage sits decides how far a fall runs.'
        ] }
      ]
    }
  ],

  tool: { name: 'forcedsell', intro: 'Part one: a pool, a swap, a trade placed ahead and a price limit. Part two: an opening fall, the impact of each £1m sold, and up to four bands of longs. It works out the swap\'s cost and the cascade round by round.' },

  practice: [
    { q: 'How much does the pool hold in pounds after the {{buy}} coins are bought alone?', answer: 'after', explain: '{{kk}} ÷ {{left}} = {{after}}.' },
    { q: 'What do the {{buy}} coins cost alone?', answer: 'pay', explain: '{{after}} − {{cash|gbp}} = {{pay}}.' },
    { q: 'How much more do they cost with {{ahead}} coins bought just before?', answer: 'extra', explain: '{{pay}} × {{gap}} ÷ {{den}} = {{extra}}.' },
    { q: 'After round 1 of the cascade, how far has the price fallen?', answer: 'f1', explain: '{{start|pct0}} + {{impact|pct1}} × {{s1}} = {{f1}}.' },
    { q: 'Where does the cascade end?', answer: 'f3', explain: '{{start|pct0}} + {{impact|pct1}} × {{t3}} = {{f3}}; the last band, at {{b4|pct0}}, is not reached.' },
    { q: 'A swap\'s price limit is reached by a trade placed ahead. The swap:', options: ['fills at the worse price', 'fails, paying only the network fee', 'waits for the price to come back'], answer: 'fails, paying only the network fee', explain: 'A price limit is the worst it accepts; beyond it, nothing is bought.' }
  ]
};
