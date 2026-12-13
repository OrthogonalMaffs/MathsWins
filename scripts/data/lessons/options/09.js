/* Options, Module 9: the risk of positions.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/options/module-9/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * Rewritten from the old in-page Module 9 (13 Dec 2026), on Module 4's
 * example (three months, 4%, 20%). Kept: the most a position can lose, the
 * amount of shares it controls, adding up the Greeks of several positions,
 * sizing by the most loss, losing runs, the Kelly fraction, and the normal
 * curve's tails. Corrected:
 *  - the old Kelly working, "f* = edge / odds = expected profit / max loss
 *    = 0.50 / 3 = 16.7%", divided by the loss and stopped. For a bet that
 *    wins 2 with chance 70% and loses 3 otherwise, the share of the account
 *    to put at risk is 0.70 − 0.30 × 3 ÷ 2 = 25%;
 *  - the old portfolio deltas (0.55 and 0.30) were typed; here they are the
 *    model's, on the course's example.
 * Dropped as advice or unsourced: "never risk more than 2-5% of account per
 * trade", "Total portfolio risk ... should not exceed 20-25%", "Many accounts
 * have been wiped out this way", the "Reality: 3-sigma events every few
 * months, 5-sigma every few years, 10-sigma every decade or two" lines, the
 * correlation "spikes from 0.3 to 0.9+", "VIX calls" as protection, and the
 * old tool's "This trade has no mathematical edge. Don't take it."
 * The one fact quoted: the S&P 500 fell about 12% on 16 March 2020 (Bloomberg,
 * as reported by InvestmentNews, "Stock market volatility tops level seen in
 * financial crisis", 16 March 2020).
 * The chance of a move of 9.5 standard deviations is below what the builder's
 * phi works out (it stops at 8), so it is typed from the options engine with
 * this note; scripts/test-options-engine.js works it out again (beyond).
 */
'use strict';

function d1Of(S, K, r, v, T) { return '((ln(' + S + ' / ' + K + ') + (' + r + ' + ' + v + ' * ' + v + ' / two) * ' + T + ') / (' + v + ' * sqrt(' + T + ')))'; }
function callOf(S, K, r, v, T) {
  var d1 = d1Of(S, K, r, v, T);
  return S + ' * phi(' + d1 + ') - ' + K + ' * exp(none - ' + r + ' * ' + T + ') * phi(' + d1 + ' - ' + v + ' * sqrt(' + T + '))';
}
function putOf(S, K, r, v, T) { return '(' + callOf(S, K, r, v, T) + ') - ' + S + ' + ' + K + ' * exp(none - ' + r + ' * ' + T + ')'; }

var inputs = {
  price: 100, years: 0.25, rate: 0.04, vol: 0.20, two: 2, none: 0, whole: 1, ten: 10,
  k85: 85, k90: 90, k100: 100, k110: 110, k115: 115,
  account: 10000, perContract: 100, contracts: 10, budgetShare: 0.05,
  smallRisk: 0.02, bigRisk: 0.10,
  winChance: 0.70, winAmt: 2, lossAmt: 3,
  longCalls: 5, shortPuts: 3, shortShares: 200,
  days: 252, k3: 3, k5: 5, fall: 0.12,
  // The chance of a move beyond 9.5247 standard deviations either way, from the options engine (see the note above).
  tailFar: 1.65512e-21
};

var results = {
  p85: { is: putOf('price', 'k85', 'rate', 'vol', 'years'), as: 'gbp4' },
  p90: { is: putOf('price', 'k90', 'rate', 'vol', 'years'), as: 'gbp4' },
  c110: { is: callOf('price', 'k110', 'rate', 'vol', 'years'), as: 'gbp4' },
  c115: { is: callOf('price', 'k115', 'rate', 'vol', 'years'), as: 'gbp4' },
  // Selling puts: what they control, and the most they can lose.
  controls: { is: 'contracts * perContract', as: 'count' },
  notional: { is: 'controls * k90', as: 'gbpAbs', sign: 'positive' },
  putMostEach: { is: 'k90 - p90', as: 'gbp4' },
  putMost: { is: 'controls * putMostEach', as: 'gbpAbs', sign: 'positive' },
  collected: { is: 'controls * p90', as: 'gbpAbs', sign: 'positive' },
  // Sizing by the most loss: Module 8's iron condor.
  credit: { is: 'p90 - p85 + c110 - c115', as: 'gbp4' },
  condorLoss: { is: 'k90 - k85 - credit', as: 'gbp4' },
  condorLossContract: { is: 'condorLoss * perContract', as: 'gbpAbs', sign: 'positive' },
  budget: { is: 'account * budgetShare', as: 'gbpAbs', sign: 'positive' },
  condorsFit: { is: 'budget / condorLossContract', as: 'dec2' },
  // Losing runs.
  leftSmall: { is: 'exp(ten * ln(whole - smallRisk))', as: 'pct1' },
  leftBig: { is: 'exp(ten * ln(whole - bigRisk))', as: 'pct1' },
  downSmall: { is: 'whole - leftSmall', as: 'pct1' },
  downBig: { is: 'whole - leftBig', as: 'pct1' },
  // Kelly.
  loseChance: { is: 'whole - winChance', as: 'pct0' },
  kelly: { is: 'winChance - loseChance * lossAmt / winAmt', as: 'pct1' },
  oldKelly: { is: '(winChance * winAmt - loseChance * lossAmt) / lossAmt', as: 'pct1' },
  kellyRisk: { is: 'kelly * account', as: 'gbpAbs', sign: 'positive' },
  // Adding up delta.
  callDelta: { is: 'phi(' + d1Of('price', 'k100', 'rate', 'vol', 'years') + ')', as: 'dec4' },
  putDelta: { is: 'phi(' + d1Of('price', 'k90', 'rate', 'vol', 'years') + ') - whole', as: 'signed2' },
  putDeltaAbs: { is: 'whole - phi(' + d1Of('price', 'k90', 'rate', 'vol', 'years') + ')', as: 'dec4' },
  callsDelta: { is: 'longCalls * perContract * callDelta', as: 'dec2' },
  putsDelta: { is: 'shortPuts * perContract * putDeltaAbs', as: 'dec2' },
  bookDelta: { is: 'callsDelta + putsDelta - shortShares', as: 'dec2' },
  // The normal curve's tails.
  dailySd: { is: 'vol / sqrt(days)', as: 'pct2' },
  beyond3: { is: 'two * phi(none - k3)', as: 'pct2' },
  years3: { is: 'whole / (beyond3 * days)', as: 'dec1' },
  beyond5: { is: 'two * phi(none - k5)', as: 'oneIn' },
  years5: { is: 'whole / (beyond5 * days)', as: 'countRound' },
  fallSds: { is: 'fall / dailySd', as: 'dec2' },
  // In millions of millions of millions of years: the digits past those can't be worked exactly.
  yearsFar: { is: 'whole / (tailFar * days) / 1000000000000000000', as: 'dec1' }
};

module.exports = {
  course: 'options',
  module: 9,
  title: 'The risk of positions',
  sub: 'The most a position can lose, how many shares it controls, sizing by the most loss, losing runs, the Kelly fraction, adding up delta, and the moves the normal curve calls rare.',
  description: 'Option position risk: the most loss and what a position controls, sizing by the most loss, Kelly, adding up delta, and the normal curve\'s tails.',
  next: 'Module 10 works through three cases with everything so far: an earnings announcement, an early exercise before a dividend, and the options market in March 2020.',

  inputs: inputs,
  results: results,

  engineChecks: [
    { name: 'tailFar', fn: 'beyond', places: 26, args: [9.524704719832526] },
    { name: 'kelly', fn: 'kellyRisk', args: ['winChance', 'winAmt', 'lossAmt'] },
    { name: 'callDelta', greek: 'delta', args: ['call', 'price', 'k100', 'rate', 'vol', 'years'] },
    { name: 'p90', greek: 'price', args: ['put', 'price', 'k90', 'rate', 'vol', 'years'] }
  ],

  problem: [
    'You have {{account|gbp}}. You sell {{contracts}} contracts of the {{k90|gbp}} put, each on {{perContract}} shares, at {{p90}} a share, three months out, on a share at {{price|gbp}}.',
    'How many shares do the puts control, what do you collect, and what is the most you can lose? And how much of the account would the Kelly fraction put at risk on a bet that wins {{winAmt}} with chance {{winChance|pct0}} and loses {{lossAmt}} otherwise?',
    'By the end of this module you\'ll be able to work it out. (The answers are in section 3.)'
  ],
  one: 'Know a position\'s most loss and what it controls before anything else; size by the most loss; and treat the normal curve\'s "rare" moves as the model\'s numbers, not the market\'s.',
  outcomes: [
    'Work out the shares a position controls and the most it can lose.',
    'Size a position by its most loss, and work out what losing runs leave.',
    'Work out the Kelly fraction for a bet with two outcomes.',
    'Add up the delta of several positions, and compare a real fall with the normal curve.'
  ],
  why: 'A premium is small; what it is paid for can be large. The figures in this module are the ones that decide whether one bad month is survivable.',

  sections: [
    {
      title: 'What a position controls',
      body: [
        { term: '<dfn>Contract</dfn>: the unit options are traded in, each on a fixed number of shares; here, supposed {{perContract}}. <dfn>Notional</dfn>: the value of the shares a position controls, at the strike or the share price.' },
        { box: 'example', tag: 'Worked example: selling puts', body: [
          { mb: [
            'Shares: {{contracts}} × {{perContract}} = {{controls}}',
            'Notional: {{controls}} × {{k90|gbp}}',
            '= {{notional}}',
            'Collected: {{controls}} × £{{p90|dec6}}',
            '= {{collected}}',
            'Most a share: {{k90|gbp}} − {{p90}}',
            '= {{putMostEach}}',
            'Most loss: {{controls}} × £{{putMostEach|dec6}}',
            '= <span class="hl">{{putMost}}</span>'
          ] },
          { pln: 'The puts bring in {{collected}} and control {{controls}} shares, {{notional}} at the strike. If the share fell to nothing, you would buy them all at {{k90|gbp}}: a loss of {{putMost}}, many times the {{account|gbp}} account.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'The premium is {{collected}}. Is that the size of the bet?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> The premium is what comes in; the bet is on {{controls}} shares, {{notional}} at the strike, with a most loss of {{putMost}}.'
          ] } }
        ] },
        { recap: [
          'Shares controlled = contracts × shares a contract.',
          'A sold put\'s most loss: (strike − premium) a share.',
          'Size the bet by what it controls, not what it collects.'
        ] }
      ]
    },
    {
      title: 'Sizing, runs and Kelly',
      body: [
        { term: '<dfn>Sizing by the most loss</dfn>: choosing how many contracts so that the most the position can lose is a set share of the account.' },
        { box: 'example', tag: 'Worked example: Module 8\'s iron condor', body: [
          { mb: [
            'Most loss a share: {{condorLoss}}',
            'A contract: £{{condorLoss|dec6}} × {{perContract}}',
            '= {{condorLossContract}}',
            'Budget: {{account|gbp}} × {{budgetShare|pct0}}',
            '= {{budget}}',
            'Fits: {{budget}} ÷ {{condorLossContract}}',
            '= {{condorsFit}}'
          ] },
          { pln: 'At a most loss of {{condorLossContract}} a contract, a budget of {{budget}} ({{budgetShare|pct0}} of the account, a supposition) covers {{condorsFit}} contracts: one whole contract.' }
        ] },
        'Losses in a row shrink the account each time. If each loses a fixed share of what is left:',
        { box: 'example', tag: 'Worked example: ten losses in a row', body: [
          { mb: [
            'Left at {{smallRisk|pct0}}: ({{whole}} − {{smallRisk|pct0}}) to the power {{ten}}',
            '= {{leftSmall}}, down {{downSmall}}',
            'Left at {{bigRisk|pct0}}: ({{whole}} − {{bigRisk|pct0}}) to the power {{ten}}',
            '= {{leftBig}}, down {{downBig}}'
          ] },
          { pln: 'Ten losses of {{smallRisk|pct0}} each leave {{leftSmall}} of the account; ten of {{bigRisk|pct0}} leave {{leftBig}}. Five times the size risked is far more than five times the damage.' }
        ] },
        { term: '<dfn>Kelly fraction</dfn>: for a bet that wins W with chance p and loses L otherwise, the share of the account to put at risk that grows it fastest on average: p − (1 − p) × L ÷ W.' },
        { box: 'example', tag: 'Worked example: Kelly (a supposed bet)', body: [
          { mb: [
            'Kelly: {{winChance|pct0}} − {{loseChance}} × {{lossAmt}} ÷ {{winAmt}}',
            '= <span class="hl">{{kelly}}</span>'
          ] },
          { pln: 'Suppose a bet wins {{winAmt}} with chance {{winChance|pct0}} and loses {{lossAmt}} otherwise. Kelly puts {{kelly}} of the account at risk. The old module\'s {{oldKelly}} divided the average profit by the loss and stopped; the formula divides by the win as well.' }
        ] },
        { wonder: {
          title: 'Where does the win chance come from?',
          body: [
            'Here it is supposed. Kelly is only as good as p, and an overstated p overstates the fraction. Module 8 showed that, at the prices the model gives, a condor\'s average profit is nought: for a bet with no edge, Kelly puts nothing at risk.'
          ]
        } },
        { recap: [
          'Size by the most loss, not the premium.',
          'Runs of losses compound: size decides the damage.',
          'Kelly = p − (1 − p) × L ÷ W, and it needs a true p.'
        ] }
      ]
    },
    {
      title: 'Several positions, and rare moves',
      body: [
        'Deltas add: a position\'s delta is the number of shares it moves like. A sold put has the opposite delta to a bought one.',
        { box: 'example', tag: 'Worked example: adding up delta', body: [
          { mb: [
            'Calls: {{longCalls}} × {{perContract}}',
            '  × {{callDelta|dec6}}',
            '= {{callsDelta}}',
            'Sold puts: {{shortPuts}} × {{perContract}}',
            '  × {{putDeltaAbs|dec6}}',
            '= {{putsDelta}}',
            'Total: {{callsDelta|dec4}} + {{putsDelta|dec4}}',
            '  − {{shortShares}}',
            '= <span class="hl">{{bookDelta}}</span>'
          ] },
          { pln: 'Buy {{longCalls}} contracts of the {{k100|gbp}} call (delta {{callDelta}}), sell {{shortPuts}} of the {{k90|gbp}} put (delta {{putDelta}}, so selling it adds), and sell {{shortShares}} shares: the whole moves like {{bookDelta}} shares, for small moves.' }
        ] },
        { box: 'example', tag: 'Worked example: the normal curve\'s rare moves', body: [
          { mb: [
            'A day\'s spread: {{vol|pct0}} ÷ √{{days}} = {{dailySd}}',
            'Beyond {{k3}} each way: {{beyond3}}',
            '  once in {{years3}} years of {{days}} days',
            'Beyond {{k5}}: {{beyond5}}',
            '  once in {{years5}} years',
            'A fall of {{fall|pct0}}: {{fall|dec2}} ÷ {{dailySd|dec6}}',
            '= {{fallSds}} spreads'
          ] },
          { pln: 'At {{vol|pct0}} a year, with {{days}} trading days, a day\'s moves spread about {{dailySd}}. The normal curve puts a move of {{k5}} spreads or more at once in {{years5}} years. On 16 March 2020 the S&P 500 fell about {{fall|pct0}} in a day (Bloomberg): {{fallSds}} spreads at this volatility, a move the curve puts at once in about {{yearsFar}} million million million years.' }
        ] },
        { box: 'think', body: [
          '"The curve\'s numbers are the model\'s. Real markets have moved further, more often, so a position that is safe except in a once-in-thousands-of-years move is safe only as far as the model is."'
        ] },
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Shares: {{contracts}} × {{perContract}} = {{controls}}',
            'Collected: {{controls}} × £{{p90|dec6}}',
            '= {{collected}}',
            'Most loss: {{controls}} × £{{putMostEach|dec6}}',
            '= {{putMost}}',
            'Kelly: {{winChance|pct0}} − {{loseChance}} × {{lossAmt}} ÷ {{winAmt}}',
            '= {{kelly}}'
          ] },
          { pln: 'The puts control {{controls}} shares, collect {{collected}} and can lose {{putMost}}. On the supposed bet, Kelly puts {{kelly}} of the account at risk.' }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'You sell {{contracts}} contracts of a put on {{perContract}} shares each. How many shares do they control?',
              verdict: '{{controls}}.',
              a: '{{contracts}} × {{perContract}} = {{controls}}.',
              think: '"Contracts times shares a contract."'
            },
            {
              q: 'Ten losses in a row of {{bigRisk|pct0}} of what is left each: how much is left?',
              verdict: '{{leftBig}}.',
              a: '({{whole}} − {{bigRisk|pct0}}) to the power {{ten}} = {{leftBig}}.',
              think: '"Each loss is a share of a smaller account."'
            },
            {
              q: 'A bet wins {{winAmt}} with chance {{winChance|pct0}} and loses {{lossAmt}} otherwise. What is the Kelly fraction?',
              verdict: '{{kelly}}.',
              a: '{{winChance|pct0}} − {{loseChance}} × {{lossAmt}} ÷ {{winAmt}} = {{kelly}}.',
              think: '"Chance of winning, less the losing chance scaled by loss over win."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'the premium is the risk.', right: '{{collected}} in, up to {{putMost}} out.' },
            { wrong: 'ten losses at {{bigRisk|pct0}} cost {{bigRisk|pct0}} × {{ten}}.', right: 'they leave {{leftBig}}.' },
            { wrong: 'Kelly is the average profit ÷ the loss.', right: 'p − (1 − p) × L ÷ W: {{kelly}}, not {{oldKelly}}.' },
            { wrong: 'a five-spread move happens once in thousands of years.', right: 'in the model; markets have moved {{fallSds}} spreads in a day.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Shares = contracts × shares a contract',
            'Sold put most loss = (K − P) a share',
            'Left after n losses = ({{whole}} − f)ⁿ',
            'Kelly = p − ({{whole}} − p) × L ÷ W',
            'Total delta = sum of',
            '  contracts × shares × delta',
            'A day\'s spread = σ ÷ √{{days}}'
          ] }
        ] },
        { recap: [
          'Most loss and notional first.',
          'Size, runs and Kelly are arithmetic.',
          'The tails are the model\'s, not the market\'s.'
        ] }
      ]
    }
  ],

  tool: { name: 'optrisk', intro: 'Type an account, a most loss and a premium per contract, a share of the account to risk, and a win chance. It works out the contracts that fit, what ten losses in a row leave, and the Kelly fraction.' },

  practice: [
    { q: 'How many shares do {{contracts}} contracts of {{perContract}} control?', answer: 'controls', explain: '{{contracts}} × {{perContract}} = {{controls}}.' },
    { q: 'What is the most the sold puts can lose?', answer: 'putMost', explain: '{{controls}} × ({{k90|gbp}} − £{{p90|dec6}}) = {{putMost}}.' },
    { q: 'After ten losses of {{smallRisk|pct0}} of what is left, how much of the account is left?', answer: 'leftSmall', explain: '({{whole}} − {{smallRisk|pct0}}) to the power {{ten}} = {{leftSmall}}.' },
    { q: 'What is the Kelly fraction for the supposed bet?', answer: 'kelly', explain: '{{winChance|pct0}} − {{loseChance}} × {{lossAmt}} ÷ {{winAmt}} = {{kelly}}.' },
    { q: 'What is the total delta of the three positions?', answer: 'bookDelta', explain: '{{callsDelta|dec4}} + {{putsDelta|dec4}} − {{shortShares}} = {{bookDelta}}.' },
    { q: 'The normal curve says a five-spread day comes once in thousands of years. Real markets:', options: ['never move that far', 'have moved further, more often', 'move that far once a century, exactly'], answer: 'have moved further, more often', explain: 'On 16 March 2020 the S&P 500 fell about {{fall|pct0}}, {{fallSds}} spreads at {{vol|pct0}} a year.' }
  ]
};
