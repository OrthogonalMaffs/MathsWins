/* Options, Module 3: the binomial model.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/options/module-3/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * Rewritten from the old in-page Module 3 (13 Dec 2026). Kept: the one-step
 * model with a share at £100 moving to £120 or £80, the call with a strike of
 * £100, the hedge and the risk-neutral chance, and the two-step tree to £144,
 * £96 and £64. Changed: interest is stated as growth of 0.5% over each step, a
 * supposition, so that every figure is worked exactly (the old page used 5% a
 * year taken continuously and rounded the growth and the chance in the
 * working); and the unsourced "rates are currently around 4 to 5% in the UK"
 * is gone.
 *
 * The tree prices for Hull's example (S 42, K 40, r 10% a year taken
 * continuously, volatility 20%, half a year) are worked by the options engine
 * (crr) and typed here as treeN; scripts/test-options-engine.js checks each,
 * and the Black-Scholes price, 4.76, which is Hull's own figure (J. C. Hull,
 * Options, Futures, and Other Derivatives, the Black-Scholes-Merton chapter).
 */
'use strict';

var inputs = {
  price: 100, strike: 100, up: 1.2, down: 0.8, growth: 1.005, none: 0, whole: 1,
  // Hull's example, worked by the options engine (crr and blackScholes)
  hullPrice: 42, hullStrike: 40, hullRate: 0.10, hullVol: 0.20, hullYears: 0.5,
  tree1: 5.14, tree2: 4.80, tree5: 4.75, tree50: 4.76, tree500: 4.76, hullCall: 4.76
};

var results = {
  upPrice: { is: 'price * up', as: 'gbp' },
  downPrice: { is: 'price * down', as: 'gbp' },
  callUp: { is: 'upPrice - strike', as: 'gbp' },
  delta: { is: 'callUp / (upPrice - downPrice)', as: 'dec4' },
  sharesCost: { is: 'delta * price', as: 'gbpAbs', sign: 'positive' },
  loanBack: { is: 'delta * downPrice', as: 'gbpAbs', sign: 'positive' },
  borrow: { is: 'loanBack / growth', as: 'gbpAbs', sign: 'positive' },
  hedgePrice: { is: 'sharesCost - borrow', as: 'gbpAbs', sign: 'positive' },
  sharesUp: { is: 'delta * upPrice', as: 'gbpAbs', sign: 'positive' },
  hedgeUp: { is: 'sharesUp - loanBack', as: 'gbpAbs', sign: 'positive' },
  q: { is: '(growth - down) / (up - down)', as: 'dec4' },
  qDown: { is: 'whole - q', as: 'dec4' },
  rnPrice: { is: 'q * callUp / growth', as: 'gbpAbs', sign: 'positive' },
  avgShare: { is: 'q * upPrice + qDown * downPrice', as: 'gbpAbs', sign: 'positive' },
  shareCheck: { is: 'avgShare / growth', as: 'gbpAbs', sign: 'positive' },
  upUp: { is: 'price * up * up', as: 'gbp' },
  upDown: { is: 'price * up * down', as: 'gbp' },
  downDown: { is: 'price * down * down', as: 'gbp' },
  callUU: { is: 'upUp - strike', as: 'gbp' },
  nodeUp: { is: 'q * callUU / growth', as: 'gbp4' },
  twoStep: { is: 'q * nodeUp / growth', as: 'gbpAbs', sign: 'positive' },
  strikeToday: { is: 'strike / growth', as: 'gbpAbs', sign: 'positive' }
};

module.exports = {
  course: 'options',
  module: 3,
  title: 'The binomial model',
  sub: 'Pricing an option by copying it with shares and borrowing, the risk-neutral chance that gives the same price, trees of several steps, and how they close in on Black-Scholes.',
  description: 'Price an option by copying it with shares and borrowing, find the risk-neutral chance, work back through a tree, and watch it close in on Black-Scholes.',
  next: 'Module 4 takes the tree to its limit: the Black-Scholes formula, what each part of it means, and how to work it out.',

  inputs: inputs,
  results: results,

  problem: [
    'A share at {{price|gbp}} will be at {{upPrice}} or {{downPrice}} in a month, and money in the bank grows by a factor of {{growth|dec3}} over the month. A call on the share has a strike of {{strike|gbp}} and expires in a month.',
    'What is the call worth today? Would it be worth more if the share were very likely to rise? And what is a call with the same strike worth if the share moves the same way for two months?',
    'By the end of this module you\'ll be able to work it out. (The answers are in section 4.)'
  ],
  one: 'An option that can be copied exactly with shares and borrowing must cost what the copy costs, and that price is the average payoff at the chance that makes the share grow only as fast as money in the bank, discounted; the real chances never come in.',
  outcomes: [
    'Copy a one-step option with shares and borrowing, and work out its price.',
    'Work out the risk-neutral chance, and the same price from it.',
    'Work back through a tree of two steps.',
    'Explain why trees of more steps close in on the Black-Scholes price.'
  ],
  why: 'Module 2 showed that an expected payoff can\'t be a price, because the chances differ from person to person. This module finds the price that doesn\'t depend on them.',

  sections: [
    {
      title: 'Copying the option',
      body: [
        { term: '<dfn>Binomial model</dfn>: a model in which, over each step, the share price can move to just two values, one up and one down. <dfn>Hedge</dfn>: a holding of shares and borrowing that pays exactly what the option pays, whichever way the share moves.' },
        'Suppose a share at {{price|gbp}} will be at {{upPrice}} or {{downPrice}} in a month, and money borrowed or lent grows by a factor of {{growth|dec3}} over the month. These are suppositions, chosen so that every figure comes out exactly. A call with a strike of {{strike|gbp}} pays {{callUp}} if the share rises and nothing if it falls.',
        'Hold a number of shares, and borrow enough to make the holding worth nothing when the share falls. The number of shares is the gap in the option\'s payoffs over the gap in the share\'s prices.',
        { box: 'example', tag: 'Worked example: the hedge', body: [
          { mb: [
            'Shares to hold:',
            '  ({{callUp}} − {{none|gbp}}) ÷ ({{upPrice}} − {{downPrice}})',
            '= {{delta}}',
            'Cost: {{delta}} × {{price|gbp}} = {{sharesCost}}',
            'Repay: {{delta}} × {{downPrice}} = {{loanBack}}',
            'Borrow: {{loanBack}} ÷ {{growth|dec3}} = {{borrow}}',
            'Price: {{sharesCost}} − {{borrow}} = <span class="hl">{{hedgePrice}}</span>'
          ] },
          { pln: 'Hold {{delta}} of a share, costing {{sharesCost}}, and borrow {{borrow}}, which grows to {{loanBack}}. If the share falls, the shares are worth {{loanBack}} and repay the loan exactly, like the call, which pays nothing. If it rises, the shares are worth {{sharesUp}}, which leaves {{hedgeUp}} after the loan, just what the call pays. So the call costs what the hedge costs: {{hedgePrice}}.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'Suppose the share is nine times in ten likely to rise. Is the call then worth more than {{hedgePrice}}?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> The hedge pays what the call pays whichever way the share goes, and costs {{hedgePrice}}. If the call sold for more, anyone could sell the call, buy the hedge and pocket the difference with no risk; if for less, the reverse. The chance of a rise never entered the sum. It is already in the share\'s price of {{price|gbp}}.'
          ] } }
        ] },
        { recap: [
          'Shares to hold = gap in payoffs ÷ gap in share prices.',
          'Price = cost of the shares − the amount borrowed.',
          'The real chances of up and down are not needed.'
        ] }
      ]
    },
    {
      title: 'The risk-neutral chance',
      body: [
        { term: '<dfn>Risk-neutral chance</dfn> (q): the chance of a rise that would make the share grow on average only as fast as money in the bank. It is a device for working out prices, not anyone\'s forecast.' },
        'The hedge price can be found another way. Find q from the moves and the growth, average the payoff at that chance, and discount it: divide by the growth, because a pound at the end of the step is worth one pound divided by the growth today.',
        { box: 'example', tag: 'Worked example: the same price', body: [
          { mb: [
            'q: ({{growth|dec3}} − {{down|dec1}}) ÷ ({{up|dec1}} − {{down|dec1}})',
            '= {{q}}',
            'Price: {{q}} × {{callUp}} ÷ {{growth|dec3}}',
            '= <span class="hl">{{rnPrice}}</span>',
            'Check, the share:',
            '  {{q}} × {{upPrice}} + {{qDown}} × {{downPrice}}',
            '= {{avgShare}}',
            'Today: {{avgShare}} ÷ {{growth|dec3}} = {{shareCheck}}'
          ] },
          { pln: 'At q = {{q}} the call\'s average payoff, discounted, is {{rnPrice}}: the hedge price. At the same chance the share averages {{avgShare}} at the end, which is worth {{shareCheck}} today, its own price: that is how q is chosen.' }
        ] },
        { box: 'think', body: [
          '"What chance makes the share no better than the bank? Use that, average the payoff, divide by the growth."'
        ] },
        { wonder: {
          title: 'Is q the real chance that the share rises?',
          body: [
            'No. It is the chance at which the share, averaged, earns no more than the bank. Real investors want more than the bank for holding a share that can fall, so the real chance of a rise is usually higher than q. Both ways of pricing give the same answer, and neither uses the real chance.'
          ]
        } },
        { recap: [
          'q = (growth − down) ÷ (up − down).',
          'Price = q × up payoff + (1 − q) × down payoff, divided by the growth.',
          'Today\'s value of a pound at the end = 1 ÷ growth.'
        ] }
      ]
    },
    {
      title: 'Two steps',
      body: [
        'Let the share move the same way for a second month. After two steps it can be at three prices, and the call, still with a strike of {{strike|gbp}}, pays only at the top one. Work back one step at a time: each point\'s value is the risk-neutral average of the two after it, divided by the growth.',
        { box: 'example', tag: 'Worked example: two months', body: [
          { mb: [
            'Ends: {{upUp}}, {{upDown}} or {{downDown}}',
            'Call pays at the top:',
            '  {{upUp}} − {{strike|gbp}} = {{callUU}}',
            'After a rise:',
            '  {{q}} × {{callUU}} ÷ {{growth|dec3}}',
            '= {{nodeUp}}',
            'After a fall: nothing',
            'Today: {{q}} × {{nodeUp}} ÷ {{growth|dec3}}',
            '= <span class="hl">{{twoStep}}</span>'
          ] },
          { pln: 'The call pays {{callUU}} only if the share rises twice. After one rise it is worth {{nodeUp}}, worked to four places so the next step adds up; after a fall it can pay nothing. Today it is worth {{twoStep}}, more than the one-month call\'s {{rnPrice}}, because the share has longer to move.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'After two steps, the middle price, {{upDown}}, comes from a rise then a fall or a fall then a rise. Does the call need a value at each of these paths?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> Both paths end at {{upDown}}, and the call\'s payoff depends only on where the share ends. A tree of n steps has n + 1 end prices, not two to the power n, which is what makes trees of hundreds of steps quick to work.'
          ] } }
        ] },
        { recap: [
          'Work back from expiry, one step at a time.',
          'Each value = risk-neutral average of the next two ÷ growth.',
          'Paths that meet share a point; only the end price matters.'
        ] }
      ]
    },
    {
      title: 'Many steps and Black-Scholes',
      body: [
        { term: '<dfn>Black-Scholes formula</dfn>: a formula for the price of a European option on a share with no dividends, in a model where the log of the price moves smoothly with a fixed volatility.' },
        'Cut the time to expiry into more and more steps, with up and down moves set from the volatility (up = e to the power of volatility × the square root of a step\'s length, down = one divided by up, the Cox, Ross and Rubinstein tree). The tree\'s price closes in on the Black-Scholes price.',
        'J. C. Hull\'s textbook example (Options, Futures, and Other Derivatives, the Black-Scholes-Merton chapter) is a call with a strike of {{hullStrike|gbp}} on a share at {{hullPrice|gbp}}, with half a year to run, a volatility of {{hullVol|pct0}} a year and interest of {{hullRate|pct0}} a year taken continuously. Its Black-Scholes price is {{hullCall|gbpAbs}}. The tree prices below were worked by the course\'s engine.',
        { table: {
          head: ['Steps', 'Tree price'],
          numeric: [0, 1],
          rows: [
            ['1', '{{tree1|gbpAbs}}'],
            ['2', '{{tree2|gbpAbs}}'],
            ['5', '{{tree5|gbpAbs}}'],
            ['50', '{{tree50|gbpAbs}}'],
            ['500', '{{tree500|gbpAbs}}'],
            ['Black-Scholes', '{{hullCall|gbpAbs}}']
          ]
        } },
        'Module 1 promised where today\'s value of the strike comes from: it is the strike divided by the growth to expiry, the same discounting as here. Over one step that is {{strike|gbp}} ÷ {{growth|dec3}} = {{strikeToday}}, and put-call parity says call − put = share price − {{strikeToday}}.',
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'One month: {{sharesCost}} − {{borrow}}',
            '= {{hedgePrice}}',
            'Risk-neutral: {{q}} × {{callUp}} ÷ {{growth|dec3}}',
            '= {{rnPrice}}',
            'Two months: {{q}} × {{nodeUp}} ÷ {{growth|dec3}}',
            '= {{twoStep}}'
          ] },
          { pln: 'The one-month call is worth {{hedgePrice}}, by the hedge or by the risk-neutral chance; how likely the share is to rise makes no difference. The two-month call is worth {{twoStep}}.' }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'With the share at {{price|gbp}} moving to {{upPrice}} or {{downPrice}}, how many shares copy the call with a strike of {{strike|gbp}}?',
              verdict: '{{delta}}.',
              a: '({{callUp}} − {{none|gbp}}) ÷ ({{upPrice}} − {{downPrice}}) = {{delta}}.',
              think: '"Gap in payoffs over gap in prices."'
            },
            {
              q: 'What is the risk-neutral chance of a rise, with growth of {{growth|dec3}} over the step?',
              verdict: '{{q}}.',
              a: '({{growth|dec3}} − {{down|dec1}}) ÷ ({{up|dec1}} − {{down|dec1}}) = {{q}}.',
              think: '"Where the bank sits between the two moves."'
            },
            {
              q: 'A trader is sure the share will rise. Should they pay more than {{hedgePrice}} for the one-month call?',
              verdict: 'No.',
              a: 'The hedge copies the call for {{hedgePrice}} whatever happens; paying more means paying more than the copy costs.',
              think: '"The price is the cost of the copy, not my forecast."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'price an option at its average payoff under the real chances.', right: 'use the risk-neutral chance, {{q}} here, and discount.' },
            { wrong: 'a likely rise makes a call worth more.', right: 'the hedge costs {{hedgePrice}} whatever the chance of a rise.' },
            { wrong: 'forget to discount.', right: 'divide by the growth: without it the call here would be {{q}} × {{callUp}}, too much.' },
            { wrong: 'a tree needs a value for every path.', right: 'only the end prices matter: n + 1 of them after n steps.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Shares = (payoff up − payoff down)',
            '  ÷ (price up − price down)',
            'Borrow = (shares × price down',
            '  − payoff down) ÷ growth',
            'Price = shares × price − borrow',
            'q = (growth − down) ÷ (up − down)',
            'Price = (q × payoff up',
            '  + ({{whole}} − q) × payoff down) ÷ growth'
          ] }
        ] },
        { recap: [
          'Copy the option; its price is the copy\'s cost.',
          'The risk-neutral chance gives the same price.',
          'More steps close in on Black-Scholes.'
        ] }
      ]
    }
  ],

  tool: { name: 'optbinom', intro: 'Choose a call or a put, and type the share price, the strike, the up and down moves, the interest over a step and the number of steps. It works out the hedge and the risk-neutral price.' },

  practice: [
    { q: 'How many shares copy the one-month call?', answer: 'delta', explain: '({{callUp}} − {{none|gbp}}) ÷ ({{upPrice}} − {{downPrice}}) = {{delta}}.' },
    { q: 'How much does the hedge borrow today?', answer: 'borrow', explain: '{{delta}} × {{downPrice}} = {{loanBack}}; {{loanBack}} ÷ {{growth|dec3}} = {{borrow}}.' },
    { q: 'What is the one-month call worth?', answer: 'hedgePrice', explain: '{{sharesCost}} − {{borrow}} = {{hedgePrice}}.' },
    { q: 'What is the risk-neutral chance of a rise?', answer: 'q', explain: '({{growth|dec3}} − {{down|dec1}}) ÷ ({{up|dec1}} − {{down|dec1}}) = {{q}}.' },
    { q: 'What is the two-month call worth?', answer: 'twoStep', explain: [{ mb: ['After a rise: {{q}} × {{callUU}} ÷ {{growth|dec3}}', '= {{nodeUp}}', 'Today: {{q}} × {{nodeUp}} ÷ {{growth|dec3}}', '= {{twoStep}}'] }, { pln: 'Work back a step at a time: after a fall the call can pay nothing.' }] },
    { q: 'What does the risk-neutral chance stand for?', options: ['The real chance that the share rises', 'The chance that makes the share grow only as fast as money in the bank', 'The market\'s forecast'], answer: 'The chance that makes the share grow only as fast as money in the bank', explain: 'q = ({{growth|dec3}} − {{down|dec1}}) ÷ ({{up|dec1}} − {{down|dec1}}) = {{q}}, from the moves and the growth only.' }
  ]
};
