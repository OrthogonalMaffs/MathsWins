/* Options, Module 8: strategies built from calls, puts and shares.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/options/module-8/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * Rewritten from the old in-page Module 8 (13 Dec 2026). Every premium is now
 * the Black-Scholes price on Module 4's example (S £100, three months, 4%,
 * 20%), so the legs of each strategy agree with one another. Kept: the covered
 * call, the bull call spread and the iron condor, each with its payoff,
 * break-evens and most it can make and lose. Corrected:
 *  - the old premiums were typed with no inputs, and the old straddle used
 *    a £4.62 call and £3.38 put that don't fit put-call parity at any one
 *    rate with those inputs;
 *  - "Probability of profit: roughly 60-70% (depends on IV)" for the iron
 *    condor is replaced by the risk-neutral chance worked from the model
 *    (73.1% here), with the point the old page missed: in the model the
 *    average profit is nought, however high the chance of a small win.
 * Dropped as advice or unsourced: the covered call as "the most popular
 * options strategy" and "low-risk", "That's 0.8% of the portfolio per year
 * — cheap insurance", the strategy-by-view table ("High IV, sell premium",
 * "Low IV, buy premium"), and "you stop memorising strategies and start
 * engineering positions".
 * Every figure is worked by the builder's own formulas; scripts/test-options-
 * engine.js checks those in engineChecks against the options engine, and
 * checks there that each strategy's risk-neutral average profit is nought.
 */
'use strict';

function d1Of(S, K, r, v, T) { return '((ln(' + S + ' / ' + K + ') + (' + r + ' + ' + v + ' * ' + v + ' / two) * ' + T + ') / (' + v + ' * sqrt(' + T + ')))'; }
function callOf(S, K, r, v, T) {
  var d1 = d1Of(S, K, r, v, T);
  return S + ' * phi(' + d1 + ') - ' + K + ' * exp(none - ' + r + ' * ' + T + ') * phi(' + d1 + ' - ' + v + ' * sqrt(' + T + '))';
}
function putOf(S, K, r, v, T) { return '(' + callOf(S, K, r, v, T) + ') - ' + S + ' + ' + K + ' * exp(none - ' + r + ' * ' + T + ')'; }
// The risk-neutral chance that the share ends below x: N(−d₂) at strike x.
function belowOf(x) { return 'phi(none - (ln(price / ' + x + ') + (rate - vol * vol / two) * years) / (vol * sqrt(years)))'; }

var inputs = {
  price: 100, years: 0.25, rate: 0.04, vol: 0.20, two: 2, none: 0,
  k85: 85, k90: 90, k100: 100, k105: 105, k110: 110, k115: 115,
  end95: 95, end108: 108, end120: 120
};

var results = {
  c100: { is: callOf('price', 'k100', 'rate', 'vol', 'years'), as: 'gbp4' },
  c105: { is: callOf('price', 'k105', 'rate', 'vol', 'years'), as: 'gbp4' },
  c110: { is: callOf('price', 'k110', 'rate', 'vol', 'years'), as: 'gbp4' },
  c115: { is: callOf('price', 'k115', 'rate', 'vol', 'years'), as: 'gbp4' },
  p85: { is: putOf('price', 'k85', 'rate', 'vol', 'years'), as: 'gbp4' },
  p90: { is: putOf('price', 'k90', 'rate', 'vol', 'years'), as: 'gbp4' },
  // Covered call: own the share at £100, sell the £105 call.
  ccMost: { is: 'k105 - price + c105', as: 'gbpAbs', sign: 'positive' },
  ccBe: { is: 'price - c105', as: 'gbpAbs', sign: 'positive' },
  ccLoss: { is: 'price - c105', as: 'gbpAbs', sign: 'positive' },
  ccAt120: { is: 'k105 - price + c105', as: 'gbpAbs', sign: 'positive' },
  ccShareAt120: { is: 'end120 - price', as: 'gbpAbs', sign: 'positive' },
  ccGivenUp: { is: 'end120 - k105', as: 'gbpAbs', sign: 'positive' },
  // Bull call spread: buy the £100 call, sell the £110 call.
  bullCost: { is: 'c100 - c110', as: 'gbpAbs', sign: 'positive' },
  bullWidth: { is: 'k110 - k100', as: 'gbpAbs', sign: 'positive' },
  bullMost: { is: 'bullWidth - bullCost', as: 'gbpAbs', sign: 'positive' },
  bullBe: { is: 'k100 + bullCost', as: 'gbpAbs', sign: 'positive' },
  bullAt108: { is: 'end108 - k100 - bullCost', as: 'gbpAbs', sign: 'positive' },
  bullChance: { is: 'phi((ln(price / bullBe) + (rate - vol * vol / two) * years) / (vol * sqrt(years)))', as: 'pct1' },
  // Iron condor: sell the £90 put and £110 call, buy the £85 put and £115 call.
  putSide: { is: 'p90 - p85', as: 'gbp4' },
  callSide: { is: 'c110 - c115', as: 'gbp4' },
  credit: { is: 'putSide + callSide', as: 'gbpAbs', sign: 'positive' },
  wing: { is: 'k90 - k85', as: 'gbpAbs', sign: 'positive' },
  condorLoss: { is: 'wing - credit', as: 'gbpAbs', sign: 'positive' },
  condorBeLow: { is: 'k90 - credit', as: 'gbpAbs', sign: 'positive' },
  condorBeHigh: { is: 'k110 + credit', as: 'gbpAbs', sign: 'positive' },
  keepAll: { is: belowOf('k110') + ' - ' + belowOf('k90'), as: 'pct1' },
  anyProfit: { is: belowOf('condorBeHigh') + ' - ' + belowOf('condorBeLow'), as: 'pct1' },
  anyLoss: { is: '1 - anyProfit', as: 'pct1' },
  condorAt95: { is: 'credit', as: 'gbpAbs', sign: 'positive' }
};

module.exports = {
  course: 'options',
  module: 8,
  title: 'Option strategies',
  sub: 'Covered calls, spreads and iron condors built from calls, puts and shares: their payoffs, break-evens, the most they make and lose, and what their chances are worth.',
  description: 'Option strategies worked from one set of prices: the covered call, the bull call spread and the iron condor, with break-evens, limits and chances.',
  next: 'Module 9 adds up the risk of positions: the most each can lose, what it controls, the Greeks of several together, sizing, and the moves the normal curve says are rare.',

  inputs: inputs,
  results: results,

  engineChecks: [
    { name: 'c105', greek: 'price', args: ['call', 'price', 'k105', 'rate', 'vol', 'years'] },
    { name: 'c110', greek: 'price', args: ['call', 'price', 'k110', 'rate', 'vol', 'years'] },
    { name: 'p85', greek: 'price', args: ['put', 'price', 'k85', 'rate', 'vol', 'years'] },
    { name: 'p90', greek: 'price', args: ['put', 'price', 'k90', 'rate', 'vol', 'years'] }
  ],

  problem: [
    'A share is at {{price|gbp}}. With three months to run, volatility {{vol|pct0}} and interest {{rate|pct0}}, the {{k90|gbp}} put costs {{p90}}, the {{k85|gbp}} put {{p85}}, the {{k110|gbp}} call {{c110}} and the {{k115|gbp}} call {{c115}}.',
    'Sell the {{k90|gbp}} put and the {{k110|gbp}} call, buy the {{k85|gbp}} put and the {{k115|gbp}} call. What do you collect, what is the most you can lose, and how often, in the model that priced them, do you make a profit?',
    'By the end of this module you\'ll be able to work it out. (The answers are in section 3.)'
  ],
  one: 'A strategy is a sum of calls, puts and shares; its payoff is the sum of theirs, and in the model that prices them its average profit is nought, however its chances are shaped.',
  outcomes: [
    'Work out a strategy\'s payoff at expiry by adding up its legs.',
    'Find its break-evens and the most it can make and lose.',
    'Work out the model\'s chance that it makes a profit.',
    'Explain why a high chance of a small profit is not an edge.'
  ],
  why: 'Every strategy has a name and a story told about it. Adding the legs up shows what it actually pays, at every share price, before any money is at risk.',

  sections: [
    {
      title: 'Adding up the legs',
      body: [
        { term: '<dfn>Leg</dfn>: one part of a strategy, a call, a put or the share, bought or sold. A strategy\'s profit at expiry is the sum of its legs\' profits.' },
        'Every premium in this module is the Black-Scholes price on Module 4\'s example: three months, volatility {{vol|pct0}}, interest {{rate|pct0}}, share {{price|gbp}}. Profits are at expiry, per share, with costs and the interest on premiums left out.',
        { term: '<dfn>Covered call</dfn>: owning the share and selling a call on it. The call\'s premium is kept; above the strike, the share is sold at the strike.' },
        { box: 'example', tag: 'Worked example: a covered call', body: [
          { mb: [
            'Own the share at {{price|gbp}}',
            'Sell the {{k105|gbp}} call for {{c105}}',
            'Most: {{k105|gbp}} − {{price|gbp}} + {{c105}}',
            '= <span class="hl">{{ccMost}}</span>',
            'Break-even: {{price|gbp}} − {{c105}}',
            '= {{ccBe}}',
            'Most it can lose: {{price|gbp}} − {{c105}}',
            '= {{ccLoss}}'
          ] },
          { pln: 'The most it makes is {{ccMost}}, at any share price from {{k105|gbp}} up. It breaks even at {{ccBe}}, and loses {{ccLoss}} if the share falls to nothing: the premium cushions a fall by {{c105}}, no more.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'The share ends at {{end120|gbp}}. Did the covered call lose money?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: it made {{ccAt120}}, but gave up {{ccGivenUp}}.</strong> The share alone would have made {{ccShareAt120}}. The call\'s buyer takes everything above {{k105|gbp}}, which is what the premium paid for.'
          ] } }
        ] },
        { recap: [
          'A strategy\'s profit is the sum of its legs.',
          'A covered call trades the rise above the strike for the premium.',
          'Its most loss is the share price less the premium.'
        ] }
      ]
    },
    {
      title: 'Spreads: a limited bet',
      body: [
        { term: '<dfn>Bull call spread</dfn>: buying a call and selling one with a higher strike and the same expiry. It gains if the share rises, up to the gap between the strikes.' },
        { box: 'example', tag: 'Worked example: a bull call spread', body: [
          { mb: [
            'Cost: {{c100}} − {{c110}}',
            '= <span class="hl">{{bullCost}}</span>',
            'Most: {{bullWidth}} − {{bullCost|gbp4}}',
            '= {{bullMost}}',
            'Break-even: {{k100|gbp}} + {{bullCost|gbp4}}',
            '= {{bullBe}}',
            'At {{end108|gbp}}: {{end108|gbp}} − {{k100|gbp}} − {{bullCost|gbp4}}',
            '= {{bullAt108}}'
          ] },
          { pln: 'The spread costs {{bullCost}}, the most it can lose. It makes at most {{bullMost}}, from {{k110|gbp}} up, and breaks even at {{bullBe}}. In the model, the share ends above the break-even {{bullChance}} of the time.' }
        ] },
        { box: 'think', body: [
          '"Selling the higher call pays for part of the lower one. In return, everything above the higher strike belongs to someone else."'
        ] },
        { recap: [
          'Bull call spread: buy the lower call, sell the higher.',
          'Most loss = cost; most profit = width − cost.',
          'Break-even = lower strike + cost.'
        ] }
      ]
    },
    {
      title: 'The iron condor, and what chances are worth',
      body: [
        { term: '<dfn>Iron condor</dfn>: selling a put and a call either side of the share price, and buying a put and a call further out to cap the loss. It keeps its premium if the share ends between the sold strikes.' },
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Put side: £{{p90|dec6}} − £{{p85|dec6}}',
            '= {{putSide}}',
            'Call side: £{{c110|dec6}} − £{{c115|dec6}}',
            '= {{callSide}}',
            'Credit: {{putSide}} + {{callSide}}',
            '= <span class="hl">{{credit}}</span>',
            'Most loss: {{wing}} − {{credit|gbp4}}',
            '= {{condorLoss}}',
            'Lower: {{k90|gbp}} − {{credit|gbp4}}',
            '= {{condorBeLow}}',
            'Upper: {{k110|gbp}} + {{credit|gbp4}}',
            '= {{condorBeHigh}}',
            'Model chance of a profit: {{anyProfit}}'
          ] },
          { pln: 'The condor collects {{credit}} and keeps all of it if the share ends between {{k90|gbp}} and {{k110|gbp}} ({{keepAll}} of the time in the model). It makes some profit between {{condorBeLow}} and {{condorBeHigh}}, {{anyProfit}} of the time, and loses up to {{condorLoss}} beyond them.' }
        ] },
        { term: '<dfn>Risk-neutral chance</dfn>: a chance worked in the model that prices the options (Module 3), where the share grows on average at the interest rate. It is the chance the prices imply, not a forecast.' },
        'A profit {{anyProfit}} of the time sounds like an edge. It isn\'t. In the model that priced these options, every option\'s premium is its average payoff at expiry brought back to today, so every strategy built from them has an average profit of nought, after the premiums grow at interest. A frequent small win of up to {{credit}} is paid for by a rarer loss of up to {{condorLoss}}.',
        { box: 'trap', tag: 'Trap question', body: [
          'The condor makes a profit {{anyProfit}} of the time. Is it a good bet?',
          { details: { summary: 'Show the answer', body: [
            '<strong>The chance alone doesn\'t say.</strong> At these prices its average profit in the model is nought: it wins up to {{credit}} often and loses up to {{condorLoss}} the rest of the time ({{anyLoss}}). Whether real prices give an edge depends on whether real moves differ from the volatility the prices imply, which no chance worked from those prices can show.'
          ] } }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'A bull call spread buys the {{k100|gbp}} call at {{c100}} and sells the {{k110|gbp}} call at {{c110}}. What is the most it can make?',
              verdict: '{{bullMost}}.',
              a: 'Cost {{c100}} − {{c110}} = {{bullCost}}; {{bullWidth}} − {{bullCost|gbp4}} = {{bullMost}}.',
              think: '"Width less cost."'
            },
            {
              q: 'You own the share at {{price|gbp}} and sell the {{k105|gbp}} call for {{c105}}. Where do you break even?',
              verdict: '{{ccBe}}.',
              a: '{{price|gbp}} − {{c105}} = {{ccBe}}.',
              think: '"The premium lowers what the share cost."'
            },
            {
              q: 'The iron condor collects {{credit}} with wings {{wing}} wide. What is the most it can lose?',
              verdict: '{{condorLoss}}.',
              a: '{{wing}} − {{credit|gbp4}} = {{condorLoss}}.',
              think: '"The wing less what came in."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'a covered call is low risk.', right: 'it can lose {{ccLoss}}, nearly all the share.' },
            { wrong: 'a high chance of profit is an edge.', right: 'in the model the average is nought.' },
            { wrong: 'a spread\'s most profit is the gap between the strikes.', right: 'the gap less the cost: {{bullMost}}.' },
            { wrong: 'the condor\'s risk is its credit.', right: 'its risk is the wing less the credit: {{condorLoss}}.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Profit = sum of the legs\' profits',
            'Covered call: most = K − S + C',
            '  break-even = S − C',
            'Bull spread: most = width − cost',
            '  break-even = lower K + cost',
            'Condor: most loss = wing − credit',
            '  break-evens = sold K ∓ credit',
            'Model average profit: nought'
          ] }
        ] },
        { recap: [
          'Strategies are sums of legs.',
          'Find the limits and break-evens first.',
          'In the model, the shape of the chances is not an edge.'
        ] }
      ]
    }
  ],

  tool: { name: 'optstrategy', intro: 'Choose a strategy and type the share price, strikes, months, volatility and interest. It prices each leg, then works out the net premium, break-evens, the most it makes and loses, and the model\'s chance of a profit.' },

  practice: [
    { q: 'What is the covered call\'s most profit?', answer: 'ccMost', explain: '{{k105|gbp}} − {{price|gbp}} + {{c105}} = {{ccMost}}.' },
    { q: 'What does the bull call spread cost?', answer: 'bullCost', explain: '{{c100}} − {{c110}} = {{bullCost}}.' },
    { q: 'Where does the bull call spread break even?', answer: 'bullBe', explain: '{{k100|gbp}} + {{bullCost|gbp4}} = {{bullBe}}.' },
    { q: 'What does the iron condor collect?', answer: 'credit', explain: '{{putSide}} + {{callSide}} = {{credit}}.' },
    { q: 'Where is the condor\'s upper break-even?', answer: 'condorBeHigh', explain: '{{k110|gbp}} + {{credit|gbp4}} = {{condorBeHigh}}.' },
    { q: 'In the model that priced the options, the condor\'s average profit is:', options: ['about its credit', 'nought', 'about its most loss'], answer: 'nought', explain: 'Premiums are average payoffs in the model, so it wins up to {{credit}} {{anyProfit}} of the time and loses up to {{condorLoss}} otherwise, averaging nought.' }
  ]
};
