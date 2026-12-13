/* Options, Module 4: the Black-Scholes price.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/options/module-4/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * Rewritten from the old in-page Module 4 (13 Dec 2026). Kept: the formula
 * and each of its parts, a three-month at-the-money call on a £100 share at
 * 20% volatility worked step by step, the put from put-call parity, what each
 * input does, and the model's assumptions. Changed or corrected:
 *  - the example's interest is 4% a year, not 5%: at 5% the price is
 *    £4.61499…, half a hundredth of a penny from £4.615, so it rounds to
 *    £4.61, where the old page printed £4.62 from rounded pieces; at 4% d₁
 *    and d₂ come out exactly 0.15 and 0.05;
 *  - N(d₂) is the risk-neutral chance of finishing in the money, not the
 *    real one, and the price is the risk-neutral average payoff, discounted
 *    (the old page called it "Module 2's expected value calculation, made
 *    precise", which Module 2 now says is not how a price is set);
 *  - doubling the volatility to 40% gives a price the formula works out
 *    below (the old page's £8.77 at 5% was wrong: it is £8.55);
 *  - the old claim that volatility is "by far" the input the price is most
 *    sensitive to, and that a 5% change in volatility moves the price more
 *    than a 5% change in any other input, is dropped: a £5 move in the share
 *    moves this call far more than five points of volatility (the table);
 *  - dropped as unsourced or wrong: Black Monday "happened on a Tuesday" (it
 *    was a Monday), the "20+" and "25-standard-deviation" figures with their
 *    "10^89 years" and "10^137", and "Module 3 result with 100 steps: £4.62"
 *    (Module 3 now uses Hull's example); the line "That puts you ahead of
 *    most retail traders"; and "Consult a qualified financial adviser".
 * The 1997 prize: the Sveriges Riksbank Prize in Economic Sciences in Memory
 * of Alfred Nobel, to Robert C. Merton and Myron S. Scholes "for a new method
 * to determine the value of derivatives"; Fischer Black had died in 1995
 * (nobelprize.org).
 *
 * Every price here is worked by the builder's own formulas (phi, exp, ln,
 * sqrt); scripts/test-options-engine.js checks those listed in engineChecks
 * against the options engine.
 */
'use strict';

// The Black-Scholes d₁, and the call and put prices, as formulas over named
// figures, so every price in the table follows the inputs.
function d1Of(S, K, r, v, T) { return '((ln(' + S + ' / ' + K + ') + (' + r + ' + ' + v + ' * ' + v + ' / two) * ' + T + ') / (' + v + ' * sqrt(' + T + ')))'; }
function callOf(S, K, r, v, T) {
  var d1 = d1Of(S, K, r, v, T);
  return S + ' * phi(' + d1 + ') - ' + K + ' * exp(none - ' + r + ' * ' + T + ') * phi(' + d1 + ' - ' + v + ' * sqrt(' + T + '))';
}
function putOf(S, K, r, v, T) {
  var d1 = d1Of(S, K, r, v, T);
  return K + ' * exp(none - ' + r + ' * ' + T + ') * phi(none - (' + d1 + ' - ' + v + ' * sqrt(' + T + '))) - ' + S + ' * phi(none - ' + d1 + ')';
}

var inputs = {
  price: 100, strike: 100, years: 0.25, rate: 0.04, vol: 0.20, whole: 1, two: 2, none: 0,
  // One input changed at a time, for the table in section 3.
  priceHigh: 105, strikeHigh: 105, yearsLong: 0.5, volHigh: 0.25, rateHigh: 0.05, volDouble: 0.40
};

var results = {
  rootT: { is: 'sqrt(years)', as: 'dec6' },
  sd: { is: 'vol * rootT', as: 'dec6' },
  logSK: { is: 'ln(price / strike)', as: 'dec6' },
  halfVar: { is: 'vol * vol / two', as: 'dec6' },
  drift: { is: '(rate + halfVar) * years', as: 'dec6' },
  d1: { is: '(logSK + drift) / sd', as: 'dec4' },
  d2: { is: 'd1 - sd', as: 'dec4' },
  n1: { is: 'phi(d1)', as: 'dec4' },
  n2: { is: 'phi(d2)', as: 'dec4' },
  strikePV: { is: 'strike * exp(none - rate * years)', as: 'gbp4' },
  partA: { is: 'price * n1', as: 'gbp4' },
  partB: { is: 'strikePV * n2', as: 'gbp4' },
  call: { is: 'partA - partB', as: 'gbpAbs', sign: 'positive' },
  call4: { is: 'partA - partB', as: 'gbp4' },
  put: { is: 'call4 - price + strikePV', as: 'gbpAbs', sign: 'positive' },
  put4: { is: 'call4 - price + strikePV', as: 'gbp4' },
  timeValue: { is: 'call - (price - strike)', as: 'gbpAbs', sign: 'positive' },
  missN2: { is: 'whole - n2', as: 'pct2' },
  // The table: the call and put with one input changed.
  callPriceHigh: { is: callOf('priceHigh', 'strike', 'rate', 'vol', 'years'), as: 'gbpAbs', sign: 'positive' },
  putPriceHigh: { is: putOf('priceHigh', 'strike', 'rate', 'vol', 'years'), as: 'gbpAbs', sign: 'positive' },
  callStrikeHigh: { is: callOf('price', 'strikeHigh', 'rate', 'vol', 'years'), as: 'gbpAbs', sign: 'positive' },
  putStrikeHigh: { is: putOf('price', 'strikeHigh', 'rate', 'vol', 'years'), as: 'gbpAbs', sign: 'positive' },
  callLong: { is: callOf('price', 'strike', 'rate', 'vol', 'yearsLong'), as: 'gbpAbs', sign: 'positive' },
  putLong: { is: putOf('price', 'strike', 'rate', 'vol', 'yearsLong'), as: 'gbpAbs', sign: 'positive' },
  callVolHigh: { is: callOf('price', 'strike', 'rate', 'volHigh', 'years'), as: 'gbpAbs', sign: 'positive' },
  putVolHigh: { is: putOf('price', 'strike', 'rate', 'volHigh', 'years'), as: 'gbpAbs', sign: 'positive' },
  callRateHigh: { is: callOf('price', 'strike', 'rateHigh', 'vol', 'years'), as: 'gbpAbs', sign: 'positive' },
  putRateHigh: { is: putOf('price', 'strike', 'rateHigh', 'vol', 'years'), as: 'gbpAbs', sign: 'positive' },
  callDouble: { is: callOf('price', 'strike', 'rate', 'volDouble', 'years'), as: 'gbpAbs', sign: 'positive' },
  twiceCall: { is: 'two * call', as: 'gbpAbs', sign: 'positive' },
  shareMove: { is: 'priceHigh - price', as: 'gbp' },
  volMove: { is: 'volHigh - vol', as: 'pct0' }
};

module.exports = {
  course: 'options',
  module: 4,
  title: 'The Black-Scholes price',
  sub: 'The formula that prices a European option in one step: each of its parts, a call worked by hand, the put from put-call parity, what each input does, and where the model is wrong.',
  description: 'The Black-Scholes formula piece by piece: a call priced by hand, the put from parity, what each input does, and the assumptions that break.',
  next: 'Module 5 takes the first of the Greeks, delta: how far the price moves with the share, and how many shares hedge an option.',

  inputs: inputs,
  results: results,

  // Figures checked against the options engine by scripts/test-options-engine.js.
  engineChecks: [
    { name: 'call4', greek: 'price', args: ['call', 'price', 'strike', 'rate', 'vol', 'years'] },
    { name: 'put4', greek: 'price', args: ['put', 'price', 'strike', 'rate', 'vol', 'years'] },
    { name: 'callDouble', greek: 'price', args: ['call', 'price', 'strike', 'rate', 'volDouble', 'years'] },
    { name: 'callPriceHigh', greek: 'price', args: ['call', 'priceHigh', 'strike', 'rate', 'vol', 'years'] },
    { name: 'putStrikeHigh', greek: 'price', args: ['put', 'price', 'strikeHigh', 'rate', 'vol', 'years'] },
    { name: 'callLong', greek: 'price', args: ['call', 'price', 'strike', 'rate', 'vol', 'yearsLong'] },
    { name: 'putRateHigh', greek: 'price', args: ['put', 'price', 'strike', 'rateHigh', 'vol', 'years'] }
  ],

  problem: [
    'A share is at {{price|gbp}}. A European call on it has a strike of {{strike|gbp}} and three months to run. Suppose the share\'s volatility is {{vol|pct0}} a year and money in the bank earns {{rate|pct0}} a year, taken continuously.',
    'What is the call worth today, and what is the put with the same strike worth? If the volatility doubled, would the call\'s price double too?',
    'By the end of this module you\'ll be able to work it out. (The answers are in section 4.)'
  ],
  one: 'The Black-Scholes price of a call is the share price times N(d₁) less the strike\'s value today times N(d₂): the risk-neutral average payoff, discounted, which Module 3\'s trees close in on.',
  outcomes: [
    'Work out d₁ and d₂ from the five inputs.',
    'Price a call with the formula, and the put from put-call parity.',
    'Say what N(d₂) is, and what it is not.',
    'Explain which way each input moves a call and a put, and where the model\'s assumptions fail.'
  ],
  why: 'The prices a broker or exchange shows as "theoretical" come from this formula or ones built on it. Knowing what goes in, and what it leaves out, is how to read them.',

  sections: [
    {
      title: 'The formula',
      body: [
        { term: '<dfn>N(x)</dfn>: the share of a standard normal curve below x standard deviations: N(0) is 50%. <dfn>d₁ and d₂</dfn>: two distances, in standard deviations of the log price at expiry, that the formula feeds to N.' },
        'In 1973 Fischer Black and Myron Scholes, with Robert Merton, published the price of a European option on a share with no dividends, in a model where the log of the share price moves smoothly with a fixed volatility and money earns a fixed rate. Merton and Scholes received the 1997 prize in economic sciences for it; Black had died in 1995.',
        { mb: [
          'Call = S × N(d₁) − K e^(−rT) × N(d₂)',
          'd₁ = (ln(S ÷ K)',
          '  + (r + σ² ÷ {{two}}) × T) ÷ (σ√T)',
          'd₂ = d₁ − σ√T'
        ] },
        { pln: 'S is the share price, K the strike, T the years to expiry, r the yearly rate taken continuously and σ the volatility. K e^(−rT) is the strike\'s value today, as in Module 1\'s put-call parity.' },
        'Work d₁ and d₂ first. Three months is {{years|dec2}} of a year.',
        { box: 'example', tag: 'Worked example: d₁ and d₂', body: [
          { mb: [
            'Square root of the years:',
            '  square root of {{years|dec2}}',
            '= {{rootT}}',
            'σ√T: {{vol|dec2}} × {{rootT}} = {{sd}}',
            'ln(S ÷ K): ln({{price|gbp}} ÷ {{strike|gbp}})',
            '= {{logSK}}',
            'Half σ²: {{vol|dec2}} × {{vol|dec2}} ÷ {{two}} = {{halfVar}}',
            'Drift: ({{rate|dec2}} + {{halfVar}}) × {{years|dec2}}',
            '= {{drift}}',
            'd₁: ({{logSK}} + {{drift}}) ÷ {{sd}}',
            '= <span class="hl">{{d1}}</span>',
            'd₂: {{d1}} − {{sd}} = <span class="hl">{{d2}}</span>'
          ] },
          { pln: 'At the money the log of S ÷ K is nought, so d₁ is just the drift over the spread: {{d1}} standard deviations. d₂ is one spread, {{sd}}, lower: {{d2}}.' }
        ] },
        { box: 'think', body: [
          '"How far up is the share, plus the drift, in units of the spread. Then one spread less for d₂."'
        ] },
        { recap: [
          'd₁ = (ln(S ÷ K) + (r + half σ²)T) ÷ σ√T.',
          'd₂ = d₁ − σ√T.',
          'At the money, ln(S ÷ K) is nought.'
        ] }
      ]
    },
    {
      title: 'Pricing the call',
      body: [
        { term: '<dfn>Discount factor</dfn>: what a pound paid at expiry is worth today, e^(−rT) at a rate r taken continuously.' },
        'Feed d₁ and d₂ to N, take the strike back to today, and subtract.',
        { box: 'example', tag: 'Worked example: the call', body: [
          { mb: [
            'N(d₁): N({{d1}}) = {{n1}}',
            'N(d₂): N({{d2}}) = {{n2}}',
            'Strike today: {{strike|gbp}} × e to the',
            '  power −({{rate|dec2}} × {{years|dec2}})',
            '= {{strikePV}}',
            'S × N(d₁): {{price|gbp}} × N({{d1}})',
            '= {{partA}}',
            'K today × N(d₂): {{strikePV}} × N({{d2}})',
            '= {{partB}}',
            'Call: {{partA}} − {{partB}}',
            '= <span class="hl">{{call}}</span>'
          ] },
          { pln: 'The call is worth {{call}}. It is at the money, so all of that is time value: the price of the chance that the share ends above {{strike|gbp}}. The pieces are worked to four places so that the subtraction gives the price to the penny.' }
        ] },
        'The two pieces have a meaning. In the risk-neutral world of Module 3, N(d₂) is the chance that the call ends in the money, so the strike\'s value today times N(d₂) is what the holder expects to pay, discounted. S × N(d₁) is the discounted average of the share\'s value at expiry over the cases where it ends above the strike. The price is the difference: the risk-neutral average payoff, discounted.',
        { box: 'trap', tag: 'Trap question', body: [
          'N(d₂) here is {{n2}}. So is there a {{n2|pct2}} chance that this call pays out?',
          { details: { summary: 'Show the answer', body: [
            '<strong>Not as a forecast.</strong> {{n2|pct2}} is the chance in the risk-neutral world, where the share grows on average only as fast as money in the bank. Real investors expect more from a share than the bank pays, so the real chance is usually higher, and nobody knows it exactly. The price doesn\'t need it, as Module 3 showed.'
          ] } }
        ] },
        { wonder: {
          title: 'Where do the trees of Module 3 come in?',
          body: [
            'A Cox, Ross and Rubinstein tree with more and more steps gives prices that close in on this one: Module 3\'s table did it for Hull\'s example. The formula is the limit of the trees, worked once.'
          ]
        } },
        { recap: [
          'Call = S × N(d₁) − strike today × N(d₂).',
          'N(d₂) is the risk-neutral chance of ending in the money.',
          'The price is an average in the risk-neutral world, discounted.'
        ] }
      ]
    },
    {
      title: 'The put, and the five inputs',
      body: [
        'Put-call parity (Module 1) gives the put with the same strike and expiry without a second formula: call − put = S − K e^(−rT), so put = call − S + K e^(−rT).',
        { box: 'example', tag: 'Worked example: the put', body: [
          { mb: [
            'Put: {{call4}} − {{price|gbp}} + {{strikePV}}',
            '= <span class="hl">{{put}}</span>'
          ] },
          { pln: 'The put is worth {{put}}, less than the call\'s {{call}} although both are at the money: at a rate above nought the strike\'s value today, {{strikePV}}, is below the share price, and parity puts the gap between the call and the put at exactly that difference.' }
        ] },
        'Each row of the table changes one input from the example and works both prices again with the formula.',
        { table: {
          head: ['Changed', 'Call', 'Put'],
          numeric: [1, 2],
          rows: [
            ['None', '{{call}}', '{{put}}'],
            ['Share {{priceHigh|gbp}}', '{{callPriceHigh}}', '{{putPriceHigh}}'],
            ['Strike {{strikeHigh|gbp}}', '{{callStrikeHigh}}', '{{putStrikeHigh}}'],
            ['Six months', '{{callLong}}', '{{putLong}}'],
            ['Volatility {{volHigh|pct0}}', '{{callVolHigh}}', '{{putVolHigh}}'],
            ['Rate {{rateHigh|pct0}}', '{{callRateHigh}}', '{{putRateHigh}}']
          ]
        } },
        { pln: 'A higher share price lifts the call and lowers the put; a higher strike does the reverse. More time and more volatility lift both, because both widen the spread of outcomes and an option\'s payoff can\'t go below nought. A higher rate lowers the strike\'s value today, which lifts the call and lowers the put a little. Here a {{shareMove}} rise in the share moves the call more than {{volMove}} points of volatility do.' },
        { box: 'trap', tag: 'Trap question', body: [
          'If the volatility doubles from {{vol|pct0}} to {{volDouble|pct0}}, does the call\'s price double from {{call}} to {{twiceCall}}?',
          { details: { summary: 'Show the answer', body: [
            '<strong>Nearly, not exactly.</strong> The formula gives {{callDouble}}. For an at-the-money option the price is close to proportional to the volatility, but the drift term and the curve\'s shape stop it being exact.'
          ] } }
        ] },
        { recap: [
          'Put = call − S + strike today.',
          'Time and volatility lift calls and puts alike.',
          'The share price and the strike push them in opposite directions.'
        ] }
      ]
    },
    {
      title: 'Where the model is wrong',
      body: [
        'Every assumption the formula makes is broken by real markets, which is why its price is a reference, not a fact about the option:',
        { table: {
          head: ['The model assumes', 'Real markets'],
          rows: [
            ['A fixed volatility', 'Volatility changes, and options at different strikes trade at different implied volatilities (Module 7).'],
            ['The log price moves smoothly, like a normal curve', 'Prices jump, and large moves come more often than a normal curve allows.'],
            ['No costs, and trading at any moment', 'Spreads and commissions are paid, and markets close.'],
            ['A fixed interest rate', 'Rates change; for a few months the effect is small.'],
            ['European exercise, no dividends', 'Many traded share options can be exercised early, and many shares pay dividends.']
          ]
        } },
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'd₁: ({{logSK}} + {{drift}}) ÷ {{sd}}',
            '= {{d1}}',
            'd₂: {{d1}} − {{sd}} = {{d2}}',
            'Call: {{partA}} − {{partB}}',
            '= {{call}}',
            'Put: {{call4}} − {{price|gbp}} + {{strikePV}}',
            '= {{put}}'
          ] },
          { pln: 'The call is worth {{call}} and the put {{put}}. Doubling the volatility to {{volDouble|pct0}} takes the call to {{callDouble}}: close to twice {{call}}, which is {{twiceCall}}, but not exactly.' }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'With d₁ = {{d1}} and σ√T = {{sd}}, what is d₂?',
              verdict: '{{d2}}.',
              a: '{{d1}} − {{sd}} = {{d2}}.',
              think: '"One spread below d₁."'
            },
            {
              q: 'The call is worth {{call4}} and the strike today {{strikePV}}. What is the put on a share at {{price|gbp}}?',
              verdict: '{{put}}.',
              a: '{{call4}} − {{price|gbp}} + {{strikePV}} = {{put}}.',
              think: '"Parity: put = call − S + strike today."'
            },
            {
              q: 'Someone says N(d₂) = {{n2}} means the call pays out {{n2|pct2}} of the time. Are they right?',
              verdict: 'No.',
              a: 'It is the chance in the risk-neutral world the price is worked in, not a forecast of what will happen.',
              think: '"Risk-neutral, not real."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'N(d₂) is the real chance of ending in the money.', right: 'it is the risk-neutral chance, {{n2|pct2}} here.' },
            { wrong: 'subtract the strike, not its value today.', right: 'use the strike today, {{strikePV}}.' },
            { wrong: 'work the price from pieces rounded to the penny.', right: 'keep the pieces to four places: {{partA}} − {{partB}} = {{call}}.' },
            { wrong: 'twice the volatility, twice the price.', right: 'nearly: {{callDouble}} against {{twiceCall}}.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'd₁ = (ln(S ÷ K)',
            '  + (r + σ² ÷ {{two}}) × T) ÷ (σ√T)',
            'd₂ = d₁ − σ√T',
            'Call = S × N(d₁) − K e^(−rT) × N(d₂)',
            'Put = K e^(−rT) × N(−d₂)',
            '  − S × N(−d₁)',
            'Put = call − S + K e^(−rT)'
          ] }
        ] },
        { recap: [
          'The price comes from five inputs and two values of N.',
          'Its assumptions never hold exactly.',
          'It is a reference, not a forecast.'
        ] }
      ]
    }
  ],

  tool: { name: 'bsprice', intro: 'Choose a call or a put and type the five inputs. It works out d₁, d₂, the price and the price of the other option from put-call parity.' },

  practice: [
    { q: 'What is σ√T for a volatility of {{vol|pct0}} and three months?', answer: 'sd', explain: '{{vol|dec2}} × {{rootT}} = {{sd}}.' },
    { q: 'What is d₁ in the example?', answer: 'd1', explain: '({{logSK}} + {{drift}}) ÷ {{sd}} = {{d1}}.' },
    { q: 'What is d₂ in the example?', answer: 'd2', explain: '{{d1}} − {{sd}} = {{d2}}.' },
    { q: 'What is the call worth?', answer: 'call', explain: '{{partA}} − {{partB}} = {{call}}.' },
    { q: 'What is the put with the same strike worth?', answer: 'put', explain: '{{call4}} − {{price|gbp}} + {{strikePV}} = {{put}}.' },
    { q: 'What is N(d₂)?', options: ['The real chance the call ends in the money', 'The risk-neutral chance the call ends in the money', 'The call\'s delta'], answer: 'The risk-neutral chance the call ends in the money', explain: 'N({{d2}}) = {{n2}}, in the world where the share grows only as fast as money in the bank.' },
    { q: 'More volatility makes:', options: ['the call dearer and the put cheaper', 'both dearer', 'both cheaper'], answer: 'both dearer', explain: 'At {{volHigh|pct0}}: call {{callVolHigh}}, put {{putVolHigh}}, against {{call}} and {{put}}.' }
  ]
};
