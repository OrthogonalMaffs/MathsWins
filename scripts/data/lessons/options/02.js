/* Options, Module 2: prices and probability.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/options/module-2/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * Rewritten from the old in-page Module 2 (13 Dec 2026). Kept: expected value,
 * volatility as a standard deviation, scaling by the square root of time, the
 * difference between historical and implied volatility. Corrected: ranges are
 * worked on the log scale (the old page treated the price as normal, giving
 * £70 to £130 for one standard deviation at 30%; the lognormal answer is £74.08
 * to £134.99); implied volatility is a standard deviation the market's price
 * implies, not "the market expects the price within ±25%"; and an option is
 * not priced at the real-world average payoff (the old page called that "the
 * entire logic behind Black-Scholes"). The chances of the toy share and the
 * volatility are suppositions, stated in the text, as is the model of the log
 * price as a normal curve with no drift.
 */
'use strict';

var inputs = {
  price: 100, strike: 100, upEnd: 120, flatEnd: 100, downEnd: 80,
  pUp: 0.25, pFlat: 0.50, pDown: 0.25, pUpB: 0.40, pFlatB: 0.40, pDownB: 0.20,
  vol: 0.30, quarter: 0.25, whole: 1, two: 2, none: 0
};

var results = {
  callUp: { is: 'upEnd - strike', as: 'gbp' },
  evA: { is: 'pUp * callUp', as: 'gbpAbs', sign: 'positive' },
  evB: { is: 'pUpB * callUp', as: 'gbpAbs', sign: 'positive' },
  shareA: { is: 'pUp * upEnd + pFlat * flatEnd + pDown * downEnd', as: 'gbpAbs', sign: 'positive' },
  shareB: { is: 'pUpB * upEnd + pFlatB * flatEnd + pDownB * downEnd', as: 'gbpAbs', sign: 'positive' },
  upFactor: { is: 'exp(vol)', as: 'dec4' },
  downFactor: { is: 'exp(none - vol)', as: 'dec4' },
  high: { is: 'price * upFactor', as: 'gbpAbs', sign: 'positive' },
  low: { is: 'price * downFactor', as: 'gbpAbs', sign: 'positive' },
  twoVol: { is: 'two * vol', as: 'dec2' },
  upFactor2: { is: 'exp(twoVol)', as: 'dec4' },
  downFactor2: { is: 'exp(none - twoVol)', as: 'dec4' },
  high2: { is: 'price * upFactor2', as: 'gbpAbs', sign: 'positive' },
  low2: { is: 'price * downFactor2', as: 'gbpAbs', sign: 'positive' },
  within1: { is: 'two * phi(whole) - whole', as: 'pct1' },
  within2: { is: 'two * phi(two) - whole', as: 'pct1' },
  naiveLow: { is: 'price * (whole - vol)', as: 'gbp' },
  naiveHigh: { is: 'price * (whole + vol)', as: 'gbp' },
  rootQuarter: { is: 'sqrt(quarter)', as: 'dec1' },
  volQ: { is: 'vol * rootQuarter', as: 'pct0' },
  upFactorQ: { is: 'exp(volQ)', as: 'dec4' },
  downFactorQ: { is: 'exp(none - volQ)', as: 'dec4' },
  highQ: { is: 'price * upFactorQ', as: 'gbpAbs', sign: 'positive' },
  lowQ: { is: 'price * downFactorQ', as: 'gbpAbs', sign: 'positive' }
};

module.exports = {
  course: 'options',
  module: 2,
  title: 'Prices and probability',
  sub: 'Expected values, how far a share price spreads over time, what volatility measures, why a range is lopsided, and why an option\'s price is not the average of its payoffs.',
  description: 'Expected value, volatility and the square root of time, lopsided price ranges, implied volatility, and why an average payoff is not a price.',
  next: 'Module 3 builds the binomial model: copying an option with shares and borrowing, the risk-neutral chance, and a tree of prices that closes in on Black-Scholes.',

  inputs: inputs,
  results: results,

  problem: [
    'A share trades at {{price|gbp}}. One forecaster thinks that in a year it will be at {{upEnd|gbp}}, {{flatEnd|gbp}} or {{downEnd|gbp}} with chances of {{pUp|pct0}}, {{pFlat|pct0}} and {{pDown|pct0}}; another gives the same prices chances of {{pUpB|pct0}}, {{pFlatB|pct0}} and {{pDownB|pct0}}. The share\'s volatility is {{vol|pct0}} a year.',
    'What does each forecaster expect a call with a strike of {{strike|gbp}} to pay? Can either figure be its price? And within what range does the share end two times in three, over a year and over three months? Is it {{naiveLow|gbp}} to {{naiveHigh|gbp}}?',
    'By the end of this module you\'ll be able to work it out. (The answers are in section 4.)'
  ],
  one: 'Volatility sets how far a price spreads, growing with the square root of time and lopsided because moves compound; and two people with different chances can still agree on one option price, so the price is not anyone\'s average payoff.',
  outcomes: [
    'Work out the expected payoff of an option from a set of prices and chances.',
    'Scale a yearly volatility to a shorter time with the square root of time.',
    'Work out the range of prices one or two standard deviations either side of today\'s, on the log scale.',
    'Explain what implied volatility is, and why an average payoff is not a price.'
  ],
  why: 'Volatility is the one input to an option\'s price that cannot be read off a screen, and the commonest way to misread it is to treat a price range as even on both sides.',

  sections: [
    {
      title: 'Expected value',
      body: [
        { term: '<dfn>Expected value</dfn>: the average result over many repeats, each outcome weighted by its chance.' },
        'Suppose a share at {{price|gbp}} can end a year at three prices, and a forecaster gives them chances. A call with a strike of {{strike|gbp}} pays only at the top price.',
        { box: 'example', tag: 'Worked example: two forecasters', body: [
          { mb: [
            'Call pays at {{upEnd|gbp}}:',
            '  {{upEnd|gbp}} − {{strike|gbp}} = {{callUp}}',
            'Forecaster A: {{pUp|pct0}} × {{callUp}} = <span class="hl">{{evA}}</span>',
            'Forecaster B: {{pUpB|pct0}} × {{callUp}} = <span class="hl">{{evB}}</span>',
            'A\'s average share price:',
            '  {{pUp|pct0}} × {{upEnd|gbp}} + {{pFlat|pct0}} × {{flatEnd|gbp}} + {{pDown|pct0}} × {{downEnd|gbp}}',
            '= {{shareA}}'
          ] },
          { pln: 'The call pays {{callUp}} at {{upEnd|gbp}} and nothing at the other two prices, so its expected payoff is the chance of the top price times {{callUp}}: {{evA}} for A and {{evB}} for B. A expects the share to end where it started, at {{shareA}}; B expects {{shareB}}.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'Forecaster A expects the call to pay {{evA}}. Is {{evA}} the call\'s fair price?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> Forecaster B, with other chances, expects {{evB}}, and the call has one price. Nobody can see the true chances, and money paid in a year is worth less than money today. Section 4 shows why the price comes from somewhere else.'
          ] } }
        ] },
        { recap: [
          'Expected value = each outcome × its chance, added up.',
          'Different chances give different expected values.'
        ] }
      ]
    },
    {
      title: 'Volatility and the square root of time',
      body: [
        { term: '<dfn>Standard deviation</dfn>: a measure of how far results spread around their average. <dfn>Volatility</dfn>: the standard deviation of a share\'s return over a year, measured on the log scale, where a rise and a fall of the same size cancel out.' },
        'In this module we suppose that the log of the share price at the end spreads like a normal curve around the log of today\'s price, with no drift: the standard model behind Black-Scholes. On a normal curve, {{within1}} of results land within one standard deviation of the average and {{within2}} within two.',
        'Spreads add up over time as their squares do, so the standard deviation grows with the square root of time: over a quarter of a year it is the volatility times the square root of a quarter.',
        { box: 'example', tag: 'Worked example: {{vol|pct0}} a year, over a quarter', body: [
          { mb: [
            'Root of a quarter:',
            '  square root of {{quarter|dec2}}',
            '= {{rootQuarter}}',
            'Spread: {{vol|pct0}} × {{rootQuarter}} = <span class="hl">{{volQ}}</span>'
          ] },
          { pln: 'A quarter of a year is a quarter of the time, but the spread is the volatility times {{rootQuarter}}, not a quarter of it: {{volQ}}, half the yearly figure.' }
        ] },
        { box: 'think', body: [
          '"Four times the time, twice the spread. A quarter of the time, half the spread."'
        ] },
        { recap: [
          'Volatility is a yearly standard deviation of returns, on the log scale.',
          'Spread over T years = volatility × square root of T.'
        ] }
      ]
    },
    {
      title: 'Lopsided ranges',
      body: [
        'One standard deviation up multiplies the price by e to the power of the spread; one down divides by the same amount. A rise of a given size takes the price further in pounds than a fall of the same size, so the range is lopsided.',
        { box: 'example', tag: 'Worked example: a year at {{vol|pct0}}', body: [
          { mb: [
            'Up: e to the power {{vol|dec2}}',
            '= {{upFactor}}',
            'High: {{price|gbp}} × {{upFactor}} = <span class="hl">{{high}}</span>',
            'Down: e to the power −{{vol|dec2}}',
            '= {{downFactor}}',
            'Low: {{price|gbp}} × {{downFactor}} = <span class="hl">{{low}}</span>'
          ] },
          { pln: 'One standard deviation either side of {{price|gbp}} runs from {{low}} to {{high}}: about {{within1}} of outcomes land there on this model, roughly two in three. The top is further above {{price|gbp}} than the bottom is below it.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'Volatility is {{vol|pct0}} a year. So two times in three the share ends between {{naiveLow|gbp}} and {{naiveHigh|gbp}}?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: {{low}} to {{high}}.</strong> Volatility is measured on the log scale, so the range is {{price|gbp}} times and divided by {{upFactor}}, not {{price|gbp}} plus and minus {{vol|pct0}}. Two standard deviations make the gap plainer still: {{low2}} to {{high2}}, against a straight {{vol|pct0}} twice over.'
          ] } }
        ] },
        { box: 'example', tag: 'Worked example: two standard deviations', body: [
          { mb: [
            'Up: e to the power {{twoVol}}',
            '= {{upFactor2}}',
            'High: {{price|gbp}} × {{upFactor2}} = {{high2}}',
            'Down: e to the power −{{twoVol}}',
            '= {{downFactor2}}',
            'Low: {{price|gbp}} × {{downFactor2}} = {{low2}}'
          ] },
          { pln: 'Two standard deviations either side run from {{low2}} to {{high2}}: about {{within2}} of outcomes on this model, about nineteen in twenty.' }
        ] },
        { wonder: {
          title: 'Do real share prices follow this curve?',
          body: [
            'Not exactly. Real returns have more very large moves than a normal curve allows, and volatility itself changes over time. The curve is the model\'s supposition, and a range worked out from it is a statement about the model, not a forecast.'
          ]
        } },
        { recap: [
          'High = price × e to the power of the spread; low = price × e to the power of minus it.',
          'Ranges are lopsided: further up than down in pounds.',
          'One standard deviation: about two in three; two: about nineteen in twenty.'
        ] }
      ]
    },
    {
      title: 'What sets the price',
      body: [
        { term: '<dfn>Implied volatility</dfn>: the volatility which, put into a pricing model such as Black-Scholes, gives an option\'s price in the market. <dfn>Historical volatility</dfn>: the standard deviation of the share\'s past returns.' },
        'If the price of an option were each buyer\'s expected payoff, Forecaster A would pay {{evA}} and Forecaster B {{evB}}, and there would be no single price. In fact an option can be copied, step by step, with the share and borrowing, as Module 3 shows; the copy costs the same whatever anyone thinks the chances are, and so the option must cost the same. The chances that matter are the ones that make the share itself grow only as fast as money in the bank.',
        'Volatility is the one input that cannot be read off a screen. Run the pricing model backwards from the market price and out comes the implied volatility: the spread the price is consistent with. It is not a promise; a share with an implied volatility of {{vol|pct0}} can move more or less than that.',
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'A expects: {{evA}}; B expects: {{evB}}',
            'A year, one standard deviation:',
            '  {{low}} to {{high}}',
            'A quarter, spread {{volQ}}:',
            '  {{lowQ}} to {{highQ}}',
            'Not {{naiveLow|gbp}} to {{naiveHigh|gbp}}'
          ] },
          { pln: 'The two forecasters expect the call to pay {{evA}} and {{evB}}; neither is its price. Over a year the share ends between {{low}} and {{high}} about two times in three on this model; over a quarter, with a spread of {{volQ}}, between {{lowQ}} and {{highQ}}.' }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'A volatility of {{vol|pct0}} a year: what is the spread over a quarter of a year?',
              verdict: '{{volQ}}.',
              a: '{{vol|pct0}} × {{rootQuarter}} = {{volQ}}: the square root of a quarter is a half.',
              think: '"Square root of the time, not the time."'
            },
            {
              q: 'With a spread of {{volQ}}, what is the bottom of the one-standard-deviation range from {{price|gbp}}?',
              verdict: '{{lowQ}}.',
              a: 'e to the power −{{volQ|dec2}} is {{downFactorQ}}; {{price|gbp}} × {{downFactorQ}} = {{lowQ}}.',
              think: '"Down: times e to the power of minus the spread, not minus the spread itself."'
            },
            {
              q: 'Forecaster B expects the call to pay {{evB}}. Should the call cost {{evB}}?',
              verdict: 'No.',
              a: 'A expects {{evA}}; the call has one price, set by what it costs to copy it, which Module 3 works out.',
              think: '"Whose chances? The price can\'t depend on that."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'volatility over a quarter is a quarter of the yearly figure.', right: 'it is the yearly figure times the square root of a quarter: {{volQ}}.' },
            { wrong: 'a {{vol|pct0}} volatility means {{naiveLow|gbp}} to {{naiveHigh|gbp}} two times in three.', right: 'on the log scale it is {{low}} to {{high}}.' },
            { wrong: 'implied volatility is the market\'s forecast of the price range.', right: 'it is the volatility the price implies in a model; the share can move more or less.' },
            { wrong: 'an option is worth its expected payoff.', right: 'different chances give {{evA}} and {{evB}}; the price comes from copying the option.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Expected value = sum of',
            '  outcome × chance',
            'Spread over T = volatility',
            '  × square root of T',
            'High = price × e to the spread',
            'Low = price × e to minus the spread',
            'Within one: {{within1}}; two: {{within2}}'
          ] }
        ] },
        { recap: [
          'Ranges come from the log scale and are lopsided.',
          'Implied volatility is what a price implies, not a forecast.',
          'An option\'s price is not anyone\'s expected payoff.'
        ] }
      ]
    }
  ],

  tool: { name: 'optrange', intro: 'Type a share price, a volatility, the months ahead and a number of standard deviations. It works out the range of prices on the log scale and the share of outcomes inside it on the model.' },

  practice: [
    { q: 'Forecaster A gives the top price, {{upEnd|gbp}}, a chance of {{pUp|pct0}}. What does A expect a call with a strike of {{strike|gbp}} to pay?', answer: 'evA', explain: '{{upEnd|gbp}} − {{strike|gbp}} = {{callUp}}; {{pUp|pct0}} × {{callUp}} = {{evA}}.' },
    { q: 'What is the spread over a quarter of a year at a volatility of {{vol|pct0}} a year?', answer: 'volQ', explain: '{{vol|pct0}} × {{rootQuarter}} = {{volQ}}.' },
    { q: 'What is the top of the one-standard-deviation range over a year from {{price|gbp}} at {{vol|pct0}}?', answer: 'high', explain: 'e to the power {{vol|dec2}} is {{upFactor}}; {{price|gbp}} × {{upFactor}} = {{high}}.' },
    { q: 'And the bottom?', answer: 'low', explain: 'e to the power −{{vol|dec2}} is {{downFactor}}; {{price|gbp}} × {{downFactor}} = {{low}}.' },
    { q: 'What is implied volatility?', options: ['The volatility a pricing model needs to give the market price', 'The standard deviation of past returns', 'A forecast of the range the price will stay within'], answer: 'The volatility a pricing model needs to give the market price', explain: 'Run the model backwards from the price; past returns give historical volatility instead.' },
    { q: 'Why is an option\'s price not its expected payoff?', options: ['Because nobody knows the payoff', 'Because the option can be copied with shares and borrowing, whatever the chances', 'Because the seller adds a profit'], answer: 'Because the option can be copied with shares and borrowing, whatever the chances', explain: 'Forecasters with different chances expect {{evA}} and {{evB}}; the copy costs the same for both.' }
  ]
};
