/* Options, Module 7: implied volatility.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/options/module-7/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * Rewritten from the old in-page Module 7 (13 Dec 2026), on Module 4's
 * example (S £100, K £100, three months, 4%). Kept: implied volatility as the
 * volatility that makes the formula give a traded price; the straddle as the
 * move the price pays for; prices at different strikes implying different
 * volatilities; IV rank as arithmetic. Corrected:
 *  - "C = £6.50 → σ ≈ 28.5%" at 5%: the volatility that gives £6.50 at 5% is
 *    29.58% (30.21% at this course's 4%), worked by the engine's solver;
 *  - the straddle as "≈ implied move" is shown, not asserted: at the money it
 *    is close to √(2 ÷ π) σ√T of the share price.
 * Dropped as advice, forecasts or unsourced: "that's where the edge lives",
 * "consider selling / consider buying", "a trader ... would SELL options at
 * 35% IV and profit from the gap", the typed skew table, "After 1987's Black
 * Monday ... OTM puts have been permanently expensive", the IV-crush figures,
 * "When IV Percentile > 70%: consider selling premium", the VIX levels table
 * and "buying protection when VIX is low has been a smart long-term
 * strategy".
 * Implied volatilities can't be written in the builder's formulas (they come
 * from a solver), so they are typed with this note; scripts/test-options-
 * engine.js works each one in engineChecks out again with impliedVol.
 */
'use strict';

function d1Of(S, K, r, v, T) { return '((ln(' + S + ' / ' + K + ') + (' + r + ' + ' + v + ' * ' + v + ' / two) * ' + T + ') / (' + v + ' * sqrt(' + T + ')))'; }
function callOf(S, K, r, v, T) {
  var d1 = d1Of(S, K, r, v, T);
  return S + ' * phi(' + d1 + ') - ' + K + ' * exp(none - ' + r + ' * ' + T + ') * phi(' + d1 + ' - ' + v + ' * sqrt(' + T + '))';
}
function putOf(S, K, r, v, T) { return '(' + callOf(S, K, r, v, T) + ') - ' + S + ' + ' + K + ' * exp(none - ' + r + ' * ' + T + ')'; }

var inputs = {
  price: 100, strike: 100, years: 0.25, rate: 0.04, vol: 0.20, traded: 6.50,
  v25: 0.25, v30: 0.30, v35: 0.35, two: 2, none: 0, whole: 1,
  // Implied volatilities, worked by the options engine's solver (see the note above).
  iv: 0.302052,
  lowStrike: 90, highStrike: 110, putLow: 0.85, callHigh: 0.95, ivPutLow: 0.225728, ivCallHigh: 0.186473,
  ivNow: 0.42, ivLowYear: 0.18, ivHighYear: 0.55
};

var results = {
  call20: { is: callOf('price', 'strike', 'rate', 'vol', 'years'), as: 'gbpAbs', sign: 'positive' },
  c25: { is: callOf('price', 'strike', 'rate', 'v25', 'years'), as: 'gbpAbs', sign: 'positive' },
  c30: { is: callOf('price', 'strike', 'rate', 'v30', 'years'), as: 'gbpAbs', sign: 'positive' },
  c35: { is: callOf('price', 'strike', 'rate', 'v35', 'years'), as: 'gbpAbs', sign: 'positive' },
  callIv: { is: callOf('price', 'strike', 'rate', 'iv', 'years'), as: 'gbpAbs', sign: 'positive' },
  // The straddle
  callS: { is: callOf('price', 'strike', 'rate', 'vol', 'years'), as: 'gbp4' },
  putS: { is: putOf('price', 'strike', 'rate', 'vol', 'years'), as: 'gbp4' },
  straddle: { is: 'callS + putS', as: 'gbpAbs', sign: 'positive' },
  moveShare: { is: 'straddle / price', as: 'pct2' },
  rootT: { is: 'sqrt(years)', as: 'dec4' },
  rootTwoOverPi: { is: 'sqrt(two / 3.141592653589793)', as: 'dec6' },
  shortcut: { is: 'rootTwoOverPi * vol * rootT', as: 'pct2' },
  beLow: { is: 'strike - straddle', as: 'gbpAbs', sign: 'positive' },
  beHigh: { is: 'strike + straddle', as: 'gbpAbs', sign: 'positive' },
  // Prices at other strikes, at the money's 20%
  putLow20: { is: putOf('price', 'lowStrike', 'rate', 'vol', 'years'), as: 'gbpAbs', sign: 'positive' },
  callHigh20: { is: callOf('price', 'highStrike', 'rate', 'vol', 'years'), as: 'gbpAbs', sign: 'positive' },
  // IV rank
  rankNow: { is: '(ivNow - ivLowYear) / (ivHighYear - ivLowYear)', as: 'pct1' },
  ivGap: { is: 'iv - vol', as: 'pct2', sign: 'positive' },
  ivShown: { is: 'iv', as: 'pct2' }
};

module.exports = {
  course: 'options',
  module: 7,
  title: 'Implied volatility',
  sub: 'The volatility that makes the formula give a traded price, the move a straddle\'s price pays for, and what different volatilities at different strikes say about the model.',
  description: 'Implied volatility: the volatility at which Black-Scholes gives a traded price, the straddle as an implied move, and the skew across strikes.',
  next: 'Module 8 builds strategies from calls, puts and shares: spreads, straddles, condors and covered calls, with their payoffs, break-evens and risk-neutral averages.',

  inputs: inputs,
  results: results,

  engineChecks: [
    { name: 'iv', fn: 'impliedVol', places: 6, args: ['call', 'price', 'strike', 'rate', 'years', 'traded'] },
    { name: 'ivPutLow', fn: 'impliedVol', places: 6, args: ['put', 'price', 'lowStrike', 'rate', 'years', 'putLow'] },
    { name: 'ivCallHigh', fn: 'impliedVol', places: 6, args: ['call', 'price', 'highStrike', 'rate', 'years', 'callHigh'] },
    { name: 'call20', greek: 'price', args: ['call', 'price', 'strike', 'rate', 'vol', 'years'] }
  ],

  problem: [
    'Module 4\'s call: share {{price|gbp}}, strike {{strike|gbp}}, three months, interest {{rate|pct0}}. At a volatility of {{vol|pct0}} the formula gives {{call20}}. Suppose it trades at {{traded|gbpAbs}}.',
    'What volatility makes the formula give {{traded|gbpAbs}}? And at {{vol|pct0}}, what move in the share does a straddle (the call and the put together) cost?',
    'By the end of this module you\'ll be able to work it out. (The answers are in section 3.)'
  ],
  one: 'Implied volatility is the volatility a traded price implies through the model: an input read backwards from the price, not a forecast, and different strikes imply different ones.',
  outcomes: [
    'Explain implied volatility, and find it between two volatilities that bracket the price.',
    'Work out a straddle\'s price as a share of the share price, and its break-evens.',
    'Explain why puts below the share price usually imply more volatility than calls above it.',
    'Work out where a volatility sits in its year\'s range.'
  ],
  why: 'Four of the formula\'s five inputs can be read off a screen; volatility can\'t. Traders quote options by the volatility their price implies, so reading it is how prices are compared.',

  sections: [
    {
      title: 'The formula worked backwards',
      body: [
        { term: '<dfn>Implied volatility</dfn>: the volatility at which the Black-Scholes formula gives an option\'s traded price, with the other four inputs as they are.' },
        'Module 4 put a volatility in and got a price out. Here the price is known and the volatility isn\'t. The price rises with the volatility (vega is positive, Module 6), so there is only one volatility that gives a price, and it can be found by trying volatilities until the price matches.',
        { table: {
          head: ['Volatility', 'Call price'],
          numeric: [0, 1],
          rows: [
            ['{{vol|pct0}}', '{{call20}}'], ['{{v25|pct0}}', '{{c25}}'], ['{{v30|pct0}}', '{{c30}}'], ['{{v35|pct0}}', '{{c35}}']
          ]
        } },
        { box: 'example', tag: 'Worked example: the implied volatility', body: [
          { mb: [
            'At {{v30|pct0}}: {{c30}}; at {{v35|pct0}}: {{c35}}',
            'Traded: {{traded|gbpAbs}}, between them',
            'Halving the gap until they meet:',
            '  <span class="hl">{{iv|pct2}}</span>',
            'Check: the formula at {{iv|pct2}} = {{callIv}}'
          ] },
          { pln: 'The traded price, {{traded|gbpAbs}}, lies between the prices at {{v30|pct0}} and {{v35|pct0}}, and halving the gap between the volatilities until the price matches gives {{iv|pct2}}. The call\'s implied volatility is {{iv|pct2}}, {{ivGap}} above the {{vol|pct0}} Module 4 supposed.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'The implied volatility is {{iv|pct2}}. Does that mean the share will move with a volatility of {{iv|pct2}} over the three months?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> It is the volatility at which the formula matches the price people are paying today, in a model whose assumptions never hold exactly. How much the share then moves is a different number, known only afterwards.'
          ] } }
        ] },
        { recap: [
          'Implied volatility: the input that makes the formula give the traded price.',
          'One price, one volatility, because the price rises with volatility.',
          'It reads a price; it isn\'t a forecast.'
        ] }
      ]
    },
    {
      title: 'The straddle and the implied move',
      body: [
        { term: '<dfn>Straddle</dfn>: a call and a put with the same strike and expiry, bought together. At expiry it pays how far the share ends from the strike, either way.' },
        { box: 'example', tag: 'Worked example: a straddle at {{vol|pct0}}', body: [
          { mb: [
            'Straddle: {{callS}} + {{putS}}',
            '= <span class="hl">{{straddle}}</span>',
            'Of the share: {{straddle|gbp4}} ÷ {{price|gbp}}',
            '= {{moveShare}}',
            'Shortcut: {{rootTwoOverPi}} × {{vol|dec2}} × {{rootT}}',
            '= {{shortcut}}',
            'Lower: {{strike|gbp}} − {{straddle|gbp4}}',
            '= {{beLow}}',
            'Upper: {{strike|gbp}} + {{straddle|gbp4}}',
            '= {{beHigh}}'
          ] },
          { pln: 'The straddle costs {{straddle}}, {{moveShare}} of the share price, so it pays its cost back only if the share ends below {{beLow}} or above {{beHigh}}. At the money, the share of the price is close to √(2 ÷ π) σ√T, here {{shortcut}}: this is the "implied move", the size of move, either way, that the price pays for.' }
        ] },
        { box: 'think', body: [
          '"The straddle pays the distance from the strike, either way. So its price is what the market pays for a move of that size, and the break-evens are that far from the strike."'
        ] },
        { wonder: {
          title: 'Why √(2 ÷ π)?',
          body: [
            'If a quantity spreads like the normal curve with standard deviation s, its average distance from the middle is √(2 ÷ π) × s, about 0.8 s. A straddle at the money pays the distance the share ends from the strike, and σ√T is that distance\'s spread as a share of the price, so the straddle is worth about 0.8 σ√T of the share price when interest is small.'
          ]
        } },
        { recap: [
          'Straddle = call + put, same strike.',
          'At the money, it costs about √(2 ÷ π) σ√T of the share.',
          'Break-evens: strike ± the straddle\'s price.'
        ] }
      ]
    },
    {
      title: 'Different strikes, different volatilities',
      body: [
        'If the Black-Scholes model held exactly, every option on a share with the same expiry would imply the same volatility. Traded prices don\'t. Hull (Options, Futures, and Other Derivatives, the chapter on volatility smiles) describes the usual pattern for options on shares and share indices: implied volatility falls as the strike rises, so puts well below the share price imply more volatility than options at the money. The usual explanation is that large falls are more likely than the model\'s smooth lognormal prices allow.',
        { term: '<dfn>Volatility skew</dfn>: implied volatility that differs by strike, falling as the strike rises.' },
        { box: 'example', tag: 'Worked example: a skew (supposed prices)', body: [
          { mb: [
            'Put at {{lowStrike|gbp}}: at {{vol|pct0}}, {{putLow20}}',
            '  traded {{putLow|gbpAbs}}: implies {{ivPutLow|pct2}}',
            'Call at {{highStrike|gbp}}: at {{vol|pct0}}, {{callHigh20}}',
            '  traded {{callHigh|gbpAbs}}: implies {{ivCallHigh|pct2}}'
          ] },
          { pln: 'Suppose these traded prices. At the money\'s {{vol|pct0}}, the {{lowStrike|gbp}} put would cost {{putLow20}}; at {{putLow|gbpAbs}} it implies {{ivPutLow|pct2}}. The {{highStrike|gbp}} call implies {{ivCallHigh|pct2}}. One share, one expiry, three volatilities: the model\'s single volatility doesn\'t describe the prices.' }
        ] },
        { term: '<dfn>IV rank</dfn>: where today\'s implied volatility sits between its lowest and highest over the past year, as a share of that range.' },
        { box: 'example', tag: 'Worked example: IV rank', body: [
          { mb: [
            'Rank: ({{ivNow|pct0}} − {{ivLowYear|pct0}})',
            '  ÷ ({{ivHighYear|pct0}} − {{ivLowYear|pct0}})',
            '= <span class="hl">{{rankNow}}</span>'
          ] },
          { pln: 'Suppose a year\'s implied volatility ran from {{ivLowYear|pct0}} to {{ivHighYear|pct0}} and is {{ivNow|pct0}} now: it is {{rankNow}} of the way up its range. That says where the price is against its own past, not where it will go.' }
        ] },
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Implied volatility at {{traded|gbpAbs}}: {{iv|pct2}}',
            'Straddle: {{callS}} + {{putS}}',
            '= {{straddle}}',
            'Implied move: {{straddle|gbp4}} ÷ {{price|gbp}}',
            '= {{moveShare}}'
          ] },
          { pln: 'A traded price of {{traded|gbpAbs}} implies a volatility of {{iv|pct2}}. At {{vol|pct0}}, the straddle costs {{straddle}}, a move of {{moveShare}} either way.' }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'At {{v30|pct0}} the call costs {{c30}} and at {{v35|pct0}} {{c35}}. It trades at {{traded|gbpAbs}}. Is its implied volatility above or below {{v30|pct0}}?',
              verdict: 'Above.',
              a: '{{traded|gbpAbs}} is more than {{c30}}, and the price rises with volatility; the solver gives {{iv|pct2}}.',
              think: '"Dearer price, more volatility."'
            },
            {
              q: 'A straddle costs {{straddle}} on a share at {{price|gbp}} with the strike {{strike|gbp}}. Where are its break-evens?',
              verdict: '{{beLow}} and {{beHigh}}.',
              a: '{{strike|gbp}} − {{straddle|gbp4}} = {{beLow}}; {{strike|gbp}} + {{straddle|gbp4}} = {{beHigh}}.',
              think: '"The strike, plus or minus what it cost."'
            },
            {
              q: 'A year\'s implied volatility ran from {{ivLowYear|pct0}} to {{ivHighYear|pct0}}; it is {{ivNow|pct0}} now. What is its IV rank?',
              verdict: '{{rankNow}}.',
              a: '({{ivNow|pct0}} − {{ivLowYear|pct0}}) ÷ ({{ivHighYear|pct0}} − {{ivLowYear|pct0}}) = {{rankNow}}.',
              think: '"How far up its own range."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'implied volatility is a forecast.', right: 'it is the input that matches today\'s price.' },
            { wrong: 'every strike implies the same volatility.', right: '{{ivPutLow|pct2}} at {{lowStrike|gbp}}, {{ivCallHigh|pct2}} at {{highStrike|gbp}} here.' },
            { wrong: 'a straddle profits from any move.', right: 'only beyond {{beLow}} or {{beHigh}}.' },
            { wrong: 'a high IV rank means volatility will fall.', right: 'it places today against the past year, nothing more.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Implied vol: the σ at which',
            '  Black-Scholes = traded price',
            'Straddle = call + put, same strike',
            'At the money: straddle ÷ S',
            '  ≈ √({{two}} ÷ π) σ√T',
            'Break-evens: K ± straddle',
            'IV rank = (now − low) ÷ (high − low)'
          ] }
        ] },
        { recap: [
          'Implied volatility reads a price backwards.',
          'A straddle prices a move either way.',
          'Strikes differ: the skew.'
        ] }
      ]
    }
  ],

  tool: { name: 'impliedvol', intro: 'Choose a call or a put, type the share price, strike, months and interest, and a traded price. It finds the implied volatility, the straddle at that volatility, and its break-evens.' },

  practice: [
    { q: 'What volatility makes the formula give {{traded|gbpAbs}} for the call?', answer: 'ivShown', explain: 'It lies between {{v30|pct0}} ({{c30}}) and {{v35|pct0}} ({{c35}}); the solver gives {{iv|pct2}}.' },
    { q: 'What does the straddle at {{vol|pct0}} cost?', answer: 'straddle', explain: '{{callS}} + {{putS}} = {{straddle}}.' },
    { q: 'What is the straddle\'s price as a share of the share price?', answer: 'moveShare', explain: '{{straddle|gbp4}} ÷ {{price|gbp}} = {{moveShare}}.' },
    { q: 'Where is the straddle\'s upper break-even?', answer: 'beHigh', explain: '{{strike|gbp}} + {{straddle|gbp4}} = {{beHigh}}.' },
    { q: 'What is the IV rank of {{ivNow|pct0}} in a year\'s range from {{ivLowYear|pct0}} to {{ivHighYear|pct0}}?', answer: 'rankNow', explain: '({{ivNow|pct0}} − {{ivLowYear|pct0}}) ÷ ({{ivHighYear|pct0}} − {{ivLowYear|pct0}}) = {{rankNow}}.' },
    { q: 'For options on shares, implied volatility usually:', options: ['rises as the strike rises', 'falls as the strike rises', 'is the same at every strike'], answer: 'falls as the strike rises', explain: 'The skew: here {{ivPutLow|pct2}} at {{lowStrike|gbp}} and {{ivCallHigh|pct2}} at {{highStrike|gbp}}.' }
  ]
};
