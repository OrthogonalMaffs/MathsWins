/* Options, Module 6: gamma, theta, vega and rho.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/options/module-6/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * Rewritten from the old in-page Module 6 (13 Dec 2026), on Module 4's
 * example (S £100, K £100, three months, 4%, 20%). Kept: gamma as the change
 * in delta, theta as the price lost each day as time passes, vega per point
 * of volatility, rho per point of interest, where each is largest, and the
 * trade-off between gamma and theta. Corrected:
 *  - "The last 30 days account for more decay than the first 150 days": for
 *    this call at six months the price falls more between 180 and 30 days
 *    out than over the last 30 (the table in section 2);
 *  - the old theta table's figures were typed with no inputs given; the
 *    table here is worked by the formula;
 *  - the gamma-theta trade-off is shown by the Black-Scholes equation, which
 *    the example's own figures satisfy, rather than stated as a rule.
 * Dropped as advice or unsourced: "THIS IS WHY MOST OPTION BUYERS LOSE
 * MONEY", "If you're buying options, buy with plenty of time", "sell with
 * 30-45 days to expiry", "Many traders who 'got the direction right' on
 * earnings still lost money", the "IV crush" figures, LEAPS as "profitable
 * plays on volatility expansion", and "the difference between profitable
 * options trading and expensive options gambling".
 * Every figure is worked by the builder's own formulas; scripts/test-options-
 * engine.js checks those in engineChecks against the options engine. Theta is
 * given per calendar day (a year's theta divided by 365), and vega and rho
 * per point (a hundredth), as most brokers show them.
 */
'use strict';

function d1Of(S, K, r, v, T) { return '((ln(' + S + ' / ' + K + ') + (' + r + ' + ' + v + ' * ' + v + ' / two) * ' + T + ') / (' + v + ' * sqrt(' + T + ')))'; }
function callOf(S, K, r, v, T) {
  var d1 = d1Of(S, K, r, v, T);
  return S + ' * phi(' + d1 + ') - ' + K + ' * exp(none - ' + r + ' * ' + T + ') * phi(' + d1 + ' - ' + v + ' * sqrt(' + T + '))';
}
function heightOf(S, K, r, v, T) { var d1 = d1Of(S, K, r, v, T); return '(exp(none - ' + d1 + ' * ' + d1 + ' / two) / rootTwoPi)'; }
function gammaOf(S, K, r, v, T) { return heightOf(S, K, r, v, T) + ' / (' + S + ' * ' + v + ' * sqrt(' + T + '))'; }
// The price lost in a calendar day as time passes, nothing else changing (minus theta ÷ 365).
function decayOf(S, K, r, v, T) {
  var d1 = d1Of(S, K, r, v, T);
  return '(' + S + ' * ' + heightOf(S, K, r, v, T) + ' * ' + v + ' / (two * sqrt(' + T + ')) + ' + r + ' * ' + K + ' * exp(none - ' + r + ' * ' + T + ') * phi(' + d1 + ' - ' + v + ' * sqrt(' + T + '))) / daysYear';
}

var inputs = {
  price: 100, strike: 100, years: 0.25, rate: 0.04, vol: 0.20, whole: 1, two: 2, none: 0,
  daysYear: 365, hundred: 100, volPoints: 5, rateHigh: 0.05, volHigh: 0.25,
  t365: 365, t180: 180, t90: 90, t30: 30, t7: 7, t1: 1
};

var results = {
  rootTwoPi: { is: 'sqrt(two * 3.141592653589793)', as: 'dec6' },
  rootT: { is: 'sqrt(years)', as: 'dec6' },
  sdT: { is: 'vol * rootT', as: 'dec6' },
  d1: { is: d1Of('price', 'strike', 'rate', 'vol', 'years'), as: 'dec4' },
  d2: { is: 'd1 - sdT', as: 'dec4' },
  delta: { is: 'phi(d1)', as: 'dec4' },
  height: { is: 'exp(none - d1 * d1 / two) / rootTwoPi', as: 'dec6' },
  // Gamma
  gamma: { is: 'height / (price * sdT)', as: 'dec4' },
  priceUp: { is: 'price + whole', as: 'gbp' },
  deltaEst: { is: 'delta + gamma', as: 'dec4' },
  deltaUp: { is: 'phi(' + d1Of('priceUp', 'strike', 'rate', 'vol', 'years') + ')', as: 'dec4' },
  // Theta
  timePart: { is: 'price * height * vol / (two * rootT)', as: 'dec6' },
  ratePart: { is: 'rate * strike * exp(none - rate * years) * phi(d2)', as: 'dec6' },
  decayYear: { is: 'timePart + ratePart', as: 'dec4' },
  decayDay: { is: 'decayYear / daysYear', as: 'gbp4' },
  call6: { is: callOf('price', 'strike', 'rate', 'vol', 'years'), as: 'dec6' },
  yearsLess: { is: 'years - whole / daysYear', as: 'dec6' },
  callDay6: { is: callOf('price', 'strike', 'rate', 'vol', 'yearsLess'), as: 'dec6' },
  dropDay: { is: 'call6 - callDay6', as: 'gbp4' },
  // Vega and rho
  vegaPt: { is: 'price * rootT * height / hundred', as: 'gbp4' },
  vegaEst: { is: 'vegaPt * volPoints', as: 'gbp4' },
  callVol6: { is: callOf('price', 'strike', 'rate', 'volHigh', 'years'), as: 'dec6' },
  volRise: { is: 'callVol6 - call6', as: 'gbp4' },
  rhoPt: { is: 'strike * years * exp(none - rate * years) * phi(d2) / hundred', as: 'gbp4' },
  callRate6: { is: callOf('price', 'strike', 'rateHigh', 'vol', 'years'), as: 'dec6' },
  rateRise: { is: 'callRate6 - call6', as: 'gbp4' },
  // The Black-Scholes equation
  movesPart: { is: 'vol * vol * price * price * gamma / two', as: 'dec6' },
  driftPart: { is: 'rate * price * delta', as: 'dec6' },
  lhs: { is: 'movesPart + driftPart - decayYear', as: 'dec4' },
  rhs: { is: 'rate * call6', as: 'dec4' },
  // How the at-the-money call's price, daily decay and gamma change as expiry nears.
  p365: { is: callOf('price', 'strike', 'rate', 'vol', 't365 / daysYear'), as: 'gbpAbs', sign: 'positive' },
  p180: { is: callOf('price', 'strike', 'rate', 'vol', 't180 / daysYear'), as: 'gbpAbs', sign: 'positive' },
  p90: { is: callOf('price', 'strike', 'rate', 'vol', 't90 / daysYear'), as: 'gbpAbs', sign: 'positive' },
  p30: { is: callOf('price', 'strike', 'rate', 'vol', 't30 / daysYear'), as: 'gbpAbs', sign: 'positive' },
  p7: { is: callOf('price', 'strike', 'rate', 'vol', 't7 / daysYear'), as: 'gbpAbs', sign: 'positive' },
  p1: { is: callOf('price', 'strike', 'rate', 'vol', 't1 / daysYear'), as: 'gbpAbs', sign: 'positive' },
  x365: { is: decayOf('price', 'strike', 'rate', 'vol', 't365 / daysYear'), as: 'gbp4' },
  x180: { is: decayOf('price', 'strike', 'rate', 'vol', 't180 / daysYear'), as: 'gbp4' },
  x90: { is: decayOf('price', 'strike', 'rate', 'vol', 't90 / daysYear'), as: 'gbp4' },
  x30: { is: decayOf('price', 'strike', 'rate', 'vol', 't30 / daysYear'), as: 'gbp4' },
  x7: { is: decayOf('price', 'strike', 'rate', 'vol', 't7 / daysYear'), as: 'gbp4' },
  x1: { is: decayOf('price', 'strike', 'rate', 'vol', 't1 / daysYear'), as: 'gbp4' },
  g365: { is: gammaOf('price', 'strike', 'rate', 'vol', 't365 / daysYear'), as: 'dec4' },
  g180: { is: gammaOf('price', 'strike', 'rate', 'vol', 't180 / daysYear'), as: 'dec4' },
  g90: { is: gammaOf('price', 'strike', 'rate', 'vol', 't90 / daysYear'), as: 'dec4' },
  g30: { is: gammaOf('price', 'strike', 'rate', 'vol', 't30 / daysYear'), as: 'dec4' },
  g7: { is: gammaOf('price', 'strike', 'rate', 'vol', 't7 / daysYear'), as: 'dec4' },
  g1: { is: gammaOf('price', 'strike', 'rate', 'vol', 't1 / daysYear'), as: 'dec4' },
  earlyLoss: { is: 'p180 - p30', as: 'gbpAbs', sign: 'positive' },
  earlyDays: { is: 't180 - t30', as: 'int' }
};

module.exports = {
  course: 'options',
  module: 6,
  title: 'Gamma, theta, vega, rho',
  sub: 'How fast delta changes, what an option loses as each day passes, how far its price moves with volatility and with interest, and the equation that ties gamma to theta.',
  description: 'The other four Greeks: gamma, theta per day, vega and rho per point, worked on one call, and the Black-Scholes equation that links gamma and theta.',
  next: 'Module 7 turns to implied volatility: the volatility that makes the formula give a traded price, and what the prices at different strikes say about it.',

  inputs: inputs,
  results: results,

  engineChecks: [
    { name: 'gamma', greek: 'gamma', args: ['call', 'price', 'strike', 'rate', 'vol', 'years'] },
    { name: 'decayYear', greek: 'theta', scale: -1, args: ['call', 'price', 'strike', 'rate', 'vol', 'years'] },
    { name: 'vegaPt', greek: 'vega', scale: 0.01, args: ['call', 'price', 'strike', 'rate', 'vol', 'years'] },
    { name: 'rhoPt', greek: 'rho', scale: 0.01, args: ['call', 'price', 'strike', 'rate', 'vol', 'years'] },
    { name: 'deltaUp', greek: 'delta', args: ['call', 'priceUp', 'strike', 'rate', 'vol', 'years'] },
    { name: 'callVol6', greek: 'price', args: ['call', 'price', 'strike', 'rate', 'volHigh', 'years'] },
    { name: 'p30', greek: 'price', args: ['call', 'price', 'strike', 'rate', 'vol', 30 / 365] },
    { name: 'g7', greek: 'gamma', args: ['call', 'price', 'strike', 'rate', 'vol', 7 / 365] },
    { name: 'x1', greek: 'theta', scale: -1 / 365, args: ['call', 'price', 'strike', 'rate', 'vol', 1 / 365] }
  ],

  problem: [
    'Module 4\'s call: share {{price|gbp}}, strike {{strike|gbp}}, three months, volatility {{vol|pct0}}, interest {{rate|pct0}}. Its delta is {{delta}}.',
    'What will its delta be if the share rises {{whole|gbp}}? How much value does it lose in a day if nothing else changes? How much does it gain if the volatility rises {{volPoints}} points, or the interest rate one point?',
    'By the end of this module you\'ll be able to work it out. (The answers are in section 4.)'
  ],
  one: 'Gamma is how fast delta moves with the share, theta what each day costs, vega and rho what a point of volatility or interest is worth; in the model, what a hedged option earns from gamma is what it pays in theta.',
  outcomes: [
    'Work out gamma, and use it to estimate the next delta.',
    'Work out theta for a day, and say how it changes as expiry nears.',
    'Use vega and rho to estimate the effect of a change in volatility or interest.',
    'Check the Black-Scholes equation on an example, and explain the trade-off between gamma and theta.'
  ],
  why: 'Delta tells you about a small move in the share. These four cover everything else that moves an option\'s price: bigger moves, time, volatility and rates.',

  sections: [
    {
      title: 'Gamma',
      body: [
        { term: '<dfn>Gamma</dfn>: how much delta changes for each £1 the share moves. In the Black-Scholes model it is the height of the normal curve at d₁ divided by S σ√T, the same for a call and a put.' },
        { box: 'example', tag: 'Worked example: gamma', body: [
          { mb: [
            'Height at d₁: e to the power',
            '  −({{d1}})² ÷ {{two}}, over √({{two}}π)',
            '= {{height}}',
            'σ√T: {{vol|dec2}} × {{rootT}} = {{sdT}}',
            'Gamma: {{height}} ÷ ({{price|gbp}} × {{sdT}})',
            '= <span class="hl">{{gamma}}</span>',
            'Next delta: {{delta|dec6}} + {{gamma|dec6}}',
            '= {{deltaEst}}'
          ] },
          { pln: 'A {{whole|gbp}} rise should lift delta from {{delta}} to about {{deltaEst}}. Worked again with the share at {{priceUp|gbp}}, delta is {{deltaUp}}.' }
        ] },
        { box: 'think', body: [
          '"Gamma is the curve in the price: delta is the slope, gamma how quickly the slope turns."'
        ] },
        'Gamma is largest for an option at the money near expiry, where a small move can decide whether it ends in or out of the money (the table in section 2). That is when a delta hedge, from Module 5, goes out of date fastest.',
        { recap: [
          'Gamma = curve height at d₁ ÷ (S σ√T).',
          'New delta ≈ delta + gamma × move.',
          'Largest at the money, near expiry.'
        ] }
      ]
    },
    {
      title: 'Theta',
      body: [
        { term: '<dfn>Theta</dfn>: how much the price changes as time passes with nothing else changing, given here as the price lost in one calendar day (a year\'s theta divided by {{daysYear}}).' },
        'For a call, theta has two parts: the fading chance of a move, and the strike\'s value today creeping up as expiry nears.',
        { box: 'example', tag: 'Worked example: a day\'s theta', body: [
          { mb: [
            'Time part: {{price|gbp}} × {{height}} × {{vol|dec2}}',
            '  ÷ ({{two}} × {{rootT}})',
            '= {{timePart}}',
            'Interest part: {{rate|dec2}} × {{strike|gbp}}',
            '  × e to the power −rT × N(d₂)',
            '= {{ratePart}}',
            'A year: {{timePart}} + {{ratePart}}',
            '= {{decayYear}}',
            'A day: {{decayYear|dec6}} ÷ {{daysYear}}',
            '= <span class="hl">{{decayDay}}</span>'
          ] },
          { pln: 'If nothing else changes, the call loses about {{decayDay}} a day. Worked again with a day less to run, it loses {{dropDay}}.' }
        ] },
        'Theta is not the same every day. The table works the call at the money with different times left.',
        { table: {
          head: ['Days left', 'Price', 'Lost a day', 'Gamma'],
          numeric: [0, 1, 2, 3],
          rows: [
            ['{{t365}}', '{{p365}}', '{{x365}}', '{{g365}}'],
            ['{{t180}}', '{{p180}}', '{{x180}}', '{{g180}}'],
            ['{{t90}}', '{{p90}}', '{{x90}}', '{{g90}}'],
            ['{{t30}}', '{{p30}}', '{{x30}}', '{{g30}}'],
            ['{{t7}}', '{{p7}}', '{{x7}}', '{{g7}}'],
            ['{{t1}}', '{{p1}}', '{{x1}}', '{{g1}}']
          ]
        } },
        { pln: 'Each day costs more as expiry nears, and gamma rises with it: an at-the-money option on its last day loses {{x1}} a day against {{x365}} a year out.' },
        { box: 'trap', tag: 'Trap question', body: [
          'Does this call lose more in its last {{t30}} days than in the {{earlyDays}} days before them, from {{t180}} days out to {{t30}}?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> From {{t180}} days to {{t30}} it falls from {{p180}} to {{p30}}, {{earlyLoss}}; in the last {{t30}} days it loses {{p30}}. Each day costs more near the end, but there are far fewer of them.'
          ] } }
        ] },
        { recap: [
          'Theta: the price lost each day, nothing else changing.',
          'It grows as expiry nears, for an option at the money.',
          'More per day near the end is not more in total.'
        ] }
      ]
    },
    {
      title: 'Vega and rho',
      body: [
        { term: '<dfn>Vega</dfn>: how much the price changes for one point (a hundredth) of volatility. <dfn>Rho</dfn>: how much it changes for one point of the interest rate.' },
        { box: 'example', tag: 'Worked example: vega', body: [
          { mb: [
            'Vega: {{price|gbp}} × {{rootT}} × {{height}}',
            '  ÷ {{hundred}}',
            '= <span class="hl">{{vegaPt}}</span>',
            'Up {{volPoints}} points: {{vegaPt|dec6}} × {{volPoints}}',
            '= {{vegaEst}}',
            'Formula at {{volHigh|pct0}}: £{{callVol6}} − £{{call6}}',
            '= {{volRise}}'
          ] },
          { pln: 'Each point of volatility is worth about {{vegaPt}}, so {{volPoints}} points about {{vegaEst}}; the formula at {{volHigh|pct0}} gives {{volRise}}. Vega is the same for a call and a put, and larger the longer the option has to run.' }
        ] },
        { box: 'example', tag: 'Worked example: rho', body: [
          { mb: [
            'Rho: {{strike|gbp}} × {{years|dec2}} × e to the',
            '  power −rT × N(d₂) ÷ {{hundred}}',
            '= <span class="hl">{{rhoPt}}</span>',
            'Formula at {{rateHigh|pct0}}: £{{callRate6}} − £{{call6}}',
            '= {{rateRise}}'
          ] },
          { pln: 'A point more interest is worth about {{rhoPt}} to the call; the formula at {{rateHigh|pct0}} gives {{rateRise}}. A put\'s rho is negative. For a three-month option rho is small; it grows with the time to expiry.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'Vega is {{vegaPt}}. Does the call gain {{vegaPt}} for each 1% rise in volatility, from {{vol|pct0}} to {{vol|pct0}} × 1.01?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: per point.</strong> Vega is per point of volatility, from {{vol|pct0}} to {{volHigh|pct0}} being {{volPoints}} points. A rise of 1% of {{vol|pct0}} is a fifth of a point.'
          ] } }
        ] },
        { recap: [
          'Vega: change per point of volatility; the same for calls and puts.',
          'Rho: change per point of interest; positive for calls, negative for puts.',
          'Both grow with the time to expiry.'
        ] }
      ]
    },
    {
      title: 'How they fit together',
      body: [
        { term: '<dfn>Black-Scholes equation</dfn>: in the model, any option\'s price V satisfies theta + ½σ²S² × gamma + r S × delta = r V, with theta per year.' },
        'The equation says that an option hedged with delta shares, which grows like money in the bank, gains from the share\'s moves through gamma exactly what it loses through theta, when the share moves as much as the model\'s volatility says. Check it on the example, with theta a year as minus the loss.',
        { box: 'example', tag: 'Worked example: the equation', body: [
          { mb: [
            'Moves: {{vol|dec2}}² × {{price|gbp}}² × {{gamma|dec6}}',
            '  ÷ {{two}} = {{movesPart}}',
            'Drift: {{rate|dec2}} × {{price|gbp}} × N({{d1}})',
            '= {{driftPart}}',
            'Left: {{movesPart}} + {{driftPart}}',
            '  − {{decayYear|dec6}} = {{lhs}}',
            'Right: {{rate|dec2}} × {{call6}} = {{rhs}}'
          ] },
          { pln: 'Both sides come to {{rhs}}. Whoever holds the option pays {{decayYear}} a year in theta and gains {{movesPart}} a year from moves through gamma, at the model\'s volatility; whoever sells it has the opposite. Neither side wins on average if the share moves exactly as the volatility in the price says.' }
        ] },
        { wonder: {
          title: 'So is buying or selling options better?',
          body: [
            'Neither, in the model: the equation balances. A holder does better if the share moves more than the volatility in the price implied, and worse if it moves less; a seller the reverse. Which happens isn\'t known in advance, and Module 7 shows how to read the volatility a price implies.'
          ]
        } },
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Next delta: {{delta|dec6}} + {{gamma|dec6}}',
            '= {{deltaEst}}',
            'A day: {{decayYear|dec6}} ÷ {{daysYear}}',
            '= {{decayDay}}',
            'Up {{volPoints}} points: {{vegaPt|dec6}} × {{volPoints}}',
            '= {{vegaEst}}',
            'Up a point of interest: {{rhoPt}}'
          ] },
          { pln: 'After a {{whole|gbp}} rise delta is about {{deltaEst}}; a day costs about {{decayDay}}; {{volPoints}} points of volatility add about {{vegaEst}} and a point of interest about {{rhoPt}}.' }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'Delta is {{delta}} and gamma {{gamma}}. About what is delta after a {{whole|gbp}} rise?',
              verdict: '{{deltaEst}}.',
              a: '{{delta|dec6}} + {{gamma|dec6}} = {{deltaEst}}.',
              think: '"Gamma is delta\'s delta."'
            },
            {
              q: 'Vega is {{vegaPt}}. About how much does a rise of {{volPoints}} points in volatility add?',
              verdict: '{{vegaEst}}.',
              a: '{{vegaPt|dec6}} × {{volPoints}} = {{vegaEst}}.',
              think: '"Per point, times the points."'
            },
            {
              q: 'Does an at-the-money option lose more in its last month than in the five months before?',
              verdict: 'No.',
              a: 'From {{t180}} days to {{t30}} it loses {{earlyLoss}}; in the last {{t30}} days, {{p30}}.',
              think: '"Dearer days, fewer of them."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'theta is the same every day.', right: '{{x365}} a day a year out, {{x1}} on the last day.' },
            { wrong: 'vega is per 1% of the volatility.', right: 'it is per point: {{vegaPt}} per point here.' },
            { wrong: 'the last month costs more than the months before.', right: '{{earlyLoss}} from {{t180}} days to {{t30}}, {{p30}} after.' },
            { wrong: 'gamma and theta are separate risks.', right: 'the equation ties them: {{lhs}} = {{rhs}}.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'n(d₁) = e^(−d₁² ÷ {{two}}) ÷ √({{two}}π)',
            'Gamma = n(d₁) ÷ (S σ√T)',
            'Call theta a year = −S n(d₁) σ',
            '  ÷ ({{two}}√T) − r K e^(−rT) N(d₂)',
            'Vega a point = S √T n(d₁) ÷ {{hundred}}',
            'Call rho a point',
            '  = K T e^(−rT) N(d₂) ÷ {{hundred}}',
            'θ + ½σ²S²Γ + rSΔ = rV'
          ] }
        ] },
        { recap: [
          'Gamma: delta\'s rate of change.',
          'Theta, vega, rho: time, volatility, interest.',
          'Gamma and theta balance in the model.'
        ] }
      ]
    }
  ],

  tool: { name: 'greeks', intro: 'Choose a call or a put and type the five inputs. It works out all five Greeks, with theta per day and vega and rho per point, and checks the Black-Scholes equation.' },

  practice: [
    { q: 'What is the call\'s gamma?', answer: 'gamma', explain: '{{height}} ÷ ({{price|gbp}} × {{sdT}}) = {{gamma}}.' },
    { q: 'About what is delta after a {{whole|gbp}} rise?', answer: 'deltaEst', explain: '{{delta|dec6}} + {{gamma|dec6}} = {{deltaEst}}.' },
    { q: 'How much does the call lose in a day, nothing else changing?', answer: 'decayDay', explain: '{{decayYear|dec6}} ÷ {{daysYear}} = {{decayDay}}.' },
    { q: 'What is the call\'s vega, per point?', answer: 'vegaPt', explain: [{ mb: ['Vega: {{price|gbp}} × {{rootT}}', '  × {{height}} ÷ {{hundred}}', '= {{vegaPt}}'] }, { pln: 'Per point of volatility.' }] },
    { q: 'About how much does a {{volPoints}}-point rise in volatility add?', answer: 'vegaEst', explain: '{{vegaPt|dec6}} × {{volPoints}} = {{vegaEst}}.' },
    { q: 'Gamma is largest for an option:', options: ['deep in the money, a year out', 'at the money, near expiry', 'far out of the money, near expiry'], answer: 'at the money, near expiry', explain: 'At the money: {{g365}} a year out, {{g1}} with a day left.' },
    { q: 'In the model, what a delta-hedged option gains from gamma is:', options: ['always more than its theta', 'balanced by its theta', 'unrelated to theta'], answer: 'balanced by its theta', explain: 'The equation: {{movesPart}} + {{driftPart}} − {{decayYear|dec6}} = {{lhs}}, and {{rate|dec2}} × {{call6}} = {{rhs}}.' }
  ]
};
