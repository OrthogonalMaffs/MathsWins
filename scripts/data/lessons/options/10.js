/* Options, Module 10: three cases.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/options/module-10/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * Rewritten from the old in-page Module 10 (13 Dec 2026). Kept: an earnings
 * announcement read through the straddle, early exercise before a dividend,
 * and March 2020. Corrected:
 *  - the old earnings case said the call needs the share "above £162.50 just
 *    to break even". £162.50 is the straddle's upper break-even; the call
 *    alone breaks even at £150 + £6.50 = £156.50;
 *  - the early-exercise example used an at-the-money call; early exercise
 *    needs the call in the money, so the case uses a share at £42 and a £40
 *    strike;
 *  - "Feb 28: S&P −4.4% in one day" and the other daily figures are dropped;
 *    only figures from a named source are quoted.
 * Dropped as advice or unsourced: "Buying a naked call before earnings is a
 * bad mathematical bet", "Better alternatives: (1) Sell a put spread...",
 * "Put sellers were destroyed", the winners and losers lists, "tail risk
 * protection ... is the cheapest thing you'll ever buy", "Protection: sell
 * calls with strike ABOVE current price + dividend", and the covered call's
 * "24.5% yield" (it counts premiums as income without the shares given up).
 * Quoted, with sources: the S&P 500 closed at 3,386.15 on 19 February 2020
 * and 2,237.40 on 23 March 2020 (SIFMA, "COVID-19 Related Market Turmoil
 * Recap: Part I", and AP, 18 August 2020); the VIX closed at 14.38 on
 * 19 February and 82.69 on 16 March 2020, its highest close (SIFMA, "The
 * VIX's Wild Ride", 2020).
 * The implied volatility of the two-day call is typed from the options
 * engine's solver with this note; scripts/test-options-engine.js works it out
 * again in engineChecks.
 */
'use strict';

function d1Of(S, K, r, v, T) { return '((ln(' + S + ' / ' + K + ') + (' + r + ' + ' + v + ' * ' + v + ' / two) * ' + T + ') / (' + v + ' * sqrt(' + T + ')))'; }
function callOf(S, K, r, v, T) {
  var d1 = d1Of(S, K, r, v, T);
  return S + ' * phi(' + d1 + ') - ' + K + ' * exp(none - ' + r + ' * ' + T + ') * phi(' + d1 + ' - ' + v + ' * sqrt(' + T + '))';
}
function putOf(S, K, r, v, T) { return '(' + callOf(S, K, r, v, T) + ') - ' + S + ' + ' + K + ' * exp(none - ' + r + ' * ' + T + ')'; }

var inputs = {
  two: 2, none: 0, whole: 1, eight: 8,
  // Case 1: an earnings announcement (supposed figures).
  eShare: 150, eCall: 6.50, ePut: 6.00, eDays: 2, daysYear: 365, eRate: 0.04,
  m1: 0.05, m2: 0.03, m3: 0.07, m4: 0.02, m5: 0.04, m6: 0.06, m7: 0.04, m8: 0.03,
  rise5: 0.05, rise3: 0.03,
  // The call's implied volatility, from the options engine's solver (see the note above).
  eIv: 1.464547,
  // Case 2: early exercise before a dividend (supposed figures).
  dShare: 42, dStrike: 40, dTimeTyped: 0.30, dividend: 0.50,
  // Case 3: March 2020 (quoted, with sources above), and Module 4's example repriced.
  spxHigh: 3386.15, spxLow: 2237.40, vixLow: 14.38, vixHigh: 82.69,
  price: 100, strike: 100, years: 0.25, rate: 0.04, vol: 0.20, fallShare: 90, volCrisis: 0.60
};

var results = {
  // Case 1
  eStraddle: { is: 'eCall + ePut', as: 'gbpAbs', sign: 'positive' },
  eMove: { is: 'eStraddle / eShare', as: 'pct2' },
  sumMoves: { is: 'm1 + m2 + m3 + m4 + m5 + m6 + m7 + m8', as: 'pct0' },
  avgMove: { is: 'sumMoves / eight', as: 'pct2' },
  callBe: { is: 'eShare + eCall', as: 'gbpAbs', sign: 'positive' },
  callBeRise: { is: 'eCall / eShare', as: 'pct2' },
  stradBeHigh: { is: 'eShare + eStraddle', as: 'gbpAbs', sign: 'positive' },
  stradBeLow: { is: 'eShare - eStraddle', as: 'gbpAbs', sign: 'positive' },
  end5: { is: 'eShare * (whole + rise5)', as: 'gbpAbs', sign: 'positive' },
  profit5: { is: 'end5 - eShare - eCall', as: 'gbpSigned' },
  end3: { is: 'eShare * (whole + rise3)', as: 'gbpAbs', sign: 'positive' },
  profit3: { is: 'end3 - eShare - eCall', as: 'gbpSigned' },
  eYears: { is: 'eDays / daysYear', as: 'dec6' },
  eCallAtIv: { is: callOf('eShare', 'eShare', 'eRate', 'eIv', 'eYears'), as: 'gbpAbs', sign: 'positive' },
  // Case 2
  dIntrinsic: { is: 'dShare - dStrike', as: 'gbpAbs', sign: 'positive' },
  dCall: { is: 'dIntrinsic + dTimeTyped', as: 'gbpAbs', sign: 'positive' },
  dTime: { is: 'dCall - dIntrinsic', as: 'gbpAbs', sign: 'positive' },
  dGain: { is: 'dividend - dTime', as: 'gbpSigned' },
  // Case 3
  spxFall: { is: '(spxHigh - spxLow) / spxHigh', as: 'pct1' },
  vixTimes: { is: 'vixHigh / vixLow', as: 'dec1' },
  callBefore: { is: callOf('price', 'strike', 'rate', 'vol', 'years'), as: 'gbpAbs', sign: 'positive' },
  callFallSameVol: { is: callOf('fallShare', 'strike', 'rate', 'vol', 'years'), as: 'gbpAbs', sign: 'positive' },
  callFallCrisis: { is: callOf('fallShare', 'strike', 'rate', 'volCrisis', 'years'), as: 'gbpAbs', sign: 'positive' },
  putBefore: { is: putOf('price', 'strike', 'rate', 'vol', 'years'), as: 'gbpAbs', sign: 'positive' },
  putFallSameVol: { is: putOf('fallShare', 'strike', 'rate', 'vol', 'years'), as: 'gbpAbs', sign: 'positive' },
  putFallCrisis: { is: putOf('fallShare', 'strike', 'rate', 'volCrisis', 'years'), as: 'gbpAbs', sign: 'positive' },
  callChange: { is: 'callFallCrisis - callBefore', as: 'gbpSigned' }
};

module.exports = {
  course: 'options',
  module: 10,
  title: 'Three cases',
  sub: 'An earnings announcement read through the straddle, an early exercise before a dividend, and the options market in March 2020, each worked with the course\'s maths.',
  description: 'Options case studies: an earnings announcement and its implied move, early exercise before a dividend, and March 2020 worked through the model.',
  next: 'That is the end of the course. Its formula cards together are a summary of everything it has covered.',

  inputs: inputs,
  results: results,

  engineChecks: [
    { name: 'eIv', fn: 'impliedVol', places: 6, args: ['call', 'eShare', 'eShare', 'eRate', 'eYears', 'eCall'] },
    { name: 'callFallCrisis', greek: 'price', args: ['call', 'fallShare', 'strike', 'rate', 'volCrisis', 'years'] },
    { name: 'putFallCrisis', greek: 'price', args: ['put', 'fallShare', 'strike', 'rate', 'volCrisis', 'years'] }
  ],

  problem: [
    'A company reports its results tomorrow. Its share is at {{eShare|gbp}}; the call and put at {{eShare|gbp}}, two days to expiry, cost {{eCall|gbpAbs}} and {{ePut|gbpAbs}}. On its last eight results days the share moved {{m1|pct0}}, {{m2|pct0}}, {{m3|pct0}}, {{m4|pct0}}, {{m5|pct0}}, {{m6|pct0}}, {{m7|pct0}} and {{m8|pct0}}, one way or the other.',
    'What move do the prices imply, and how does it compare with those eight? Where does the call alone break even?',
    'By the end of this module you\'ll be able to work it out. (The answers are in section 1.)'
  ],
  one: 'Each case is the same few sums: the straddle for the move priced in, intrinsic and time value for early exercise, and the formula repriced for a crisis.',
  outcomes: [
    'Work out an implied move from a straddle and compare it with past moves.',
    'Find a call\'s break-even, and separate it from the straddle\'s.',
    'Decide whether early exercise before a dividend gains, from the dividend and the time value.',
    'Reprice options for a fall in the share and a rise in volatility.'
  ],
  why: 'Every module so far worked one idea at a time. Real decisions mix them; these cases show which sum answers which question.',

  sections: [
    {
      title: 'An earnings announcement',
      body: [
        'All the figures in this case are supposed. A straddle at the money, Module 7 showed, prices the size of move either way.',
        { box: 'example', tag: 'Worked example: the implied move', body: [
          { mb: [
            'Straddle: {{eCall|gbpAbs}} + {{ePut|gbpAbs}} = {{eStraddle}}',
            'Implied move: {{eStraddle}} ÷ {{eShare|gbp}}',
            '= <span class="hl">{{eMove}}</span>',
            'Past eight: {{sumMoves}} ÷ {{eight}}',
            '= {{avgMove}}'
          ] },
          { pln: 'The prices pay for a move of {{eMove}} either way; the last eight results days averaged {{avgMove}}. In two days, a call at {{eCall|gbpAbs}} implies a volatility of {{eIv|pct0}} a year (the formula gives {{eCallAtIv}} at it): the whole year\'s worth of spread is squeezed into the announcement.' }
        ] },
        { box: 'example', tag: 'Worked example: the call\'s break-even', body: [
          { mb: [
            'Call: {{eShare|gbp}} + {{eCall|gbpAbs}} = {{callBe}}',
            'A rise of {{eCall|gbpAbs}} ÷ {{eShare|gbp}} = {{callBeRise}}',
            'Up {{rise5|pct0}}: {{end5}} − {{eShare|gbp}} − {{eCall|gbpAbs}}',
            '= {{profit5}}',
            'Up {{rise3|pct0}}: {{end3}} − {{eShare|gbp}} − {{eCall|gbpAbs}}',
            '= {{profit3}}'
          ] },
          { pln: 'Bought alone, the call breaks even at {{callBe}}, a rise of {{callBeRise}}. A rise of {{rise5|pct0}} makes {{profit5}}; a rise of {{rise3|pct0}} loses {{profit3}}, though the share went the way the buyer wanted.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'The old version of this case said the call needs the share above {{stradBeHigh}} to break even. Is that right?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> {{stradBeHigh}} is the straddle\'s upper break-even, {{eShare|gbp}} + {{eStraddle}}. The call alone breaks even at {{callBe}}.'
          ] } }
        ] },
        'Eight past moves say little about the next one, and prices that imply more than the past average don\'t show that the options are dear: the past eight may not include the kind of news this one brings.',
        { recap: [
          'Implied move = straddle ÷ share price.',
          'Call break-even = strike + premium; straddle = strike ± both.',
          'A short history is a weak guide.'
        ] }
      ]
    },
    {
      title: 'Early exercise before a dividend',
      body: [
        { term: '<dfn>American option</dfn>: one that can be exercised on any day up to expiry, not only at expiry. <dfn>Ex-dividend date</dfn>: the first day a buyer of the share no longer gets the next dividend; the share price usually falls by about the dividend that day.' },
        'Exercising a call early gives up its time value (Module 1): it is worth the price less the intrinsic value. The night before the ex-dividend date, exercising gets the share, and so the dividend. With interest on the strike left out, early exercise gains when the dividend is more than the time value given up.',
        { box: 'example', tag: 'Worked example: exercise or hold? (supposed figures)', body: [
          { mb: [
            'Intrinsic: {{dShare|gbp}} − {{dStrike|gbp}} = {{dIntrinsic}}',
            'Time value: {{dCall}} − {{dIntrinsic}}',
            '= {{dTime}}',
            'Gain: {{dividend|gbpAbs}} − {{dTime}}',
            '= <span class="hl">{{dGain}}</span>'
          ] },
          { pln: 'The call costs {{dCall}}, of which {{dTime}} is time value. Exercising before the {{dividend|gbpAbs}} dividend gains {{dGain}} over holding. Whoever sold that call, covered by shares, then delivers the shares the night before and doesn\'t get the dividend.' }
        ] },
        { wonder: {
          title: 'Is selling calls each month extra income?',
          body: [
            'The premiums come in, but each one pays for the rise above the strike that month, which goes to the buyer. At prices the model gives, Module 8 showed, the average profit from selling a call is nought; adding twelve premiums to the dividend counts what comes in and not what is given up.'
          ]
        } },
        { recap: [
          'Exercising early gives up the time value.',
          'Before a dividend, it gains when dividend > time value.',
          'Interest on the strike is left out here.'
        ] }
      ]
    },
    {
      title: 'March 2020',
      body: [
        'The S&P 500 closed at {{spxHigh|dec2}} on 19 February 2020 and {{spxLow|dec2}} on 23 March (SIFMA). The VIX, a measure of the volatility implied by options on the index, closed at {{vixLow|dec2}} on 19 February and {{vixHigh|dec2}} on 16 March, its highest close (SIFMA).',
        { box: 'example', tag: 'Worked example: the fall and the VIX', body: [
          { mb: [
            'Fall: ({{spxHigh|dec2}} − {{spxLow|dec2}}) ÷ {{spxHigh|dec2}}',
            '= {{spxFall}}',
            'VIX: {{vixHigh|dec2}} ÷ {{vixLow|dec2}} = {{vixTimes}} times'
          ] },
          { pln: 'The index fell {{spxFall}} in just over a month, and the volatility its options implied rose {{vixTimes}} times.' }
        ] },
        'To see what that does to options, reprice Module 4\'s three-month options (strike {{strike|gbp}}, interest {{rate|pct0}}) after the share falls from {{price|gbp}} to {{fallShare|gbp}}, first at the same {{vol|pct0}}, then at {{volCrisis|pct0}}. This puts different volatilities into a model that assumes one, which is how traders use it: as a way of quoting prices.',
        { table: {
          head: ['', 'Before', 'Share {{fallShare|gbp}}', 'And {{volCrisis|pct0}}'],
          numeric: [1, 2, 3],
          rows: [
            ['Call', '{{callBefore}}', '{{callFallSameVol}}', '{{callFallCrisis}}'],
            ['Put', '{{putBefore}}', '{{putFallSameVol}}', '{{putFallCrisis}}']
          ]
        } },
        { box: 'example', tag: 'Worked example: the call in the fall', body: [
          { mb: [
            'At {{vol|pct0}}: {{callBefore}} → {{callFallSameVol}}',
            'At {{volCrisis|pct0}}: {{callBefore}} → {{callFallCrisis}}',
            'Change: {{callFallCrisis|gbp4}} − {{callBefore|gbp4}}',
            '= {{callChange}}'
          ] },
          { pln: 'With the volatility unchanged, the fall takes the call from {{callBefore}} to {{callFallSameVol}}. With it at {{volCrisis|pct0}}, the call is worth {{callFallCrisis}}: it gained {{callChange}} though the share fell, because the rise in volatility (vega, Module 6) outweighed the fall (delta, Module 5).' }
        ] },
        { box: 'think', body: [
          '"Two inputs moved at once. Delta says what the fall alone does; vega says what the volatility alone does; repricing does both."'
        ] },
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Implied move: {{eStraddle}} ÷ {{eShare|gbp}}',
            '= {{eMove}}',
            'Past average: {{sumMoves}} ÷ {{eight}} = {{avgMove}}',
            'Call break-even: {{eShare|gbp}} + {{eCall|gbpAbs}}',
            '= {{callBe}}'
          ] },
          { pln: 'The prices imply {{eMove}}, against an average of {{avgMove}} on the last eight; the call alone breaks even at {{callBe}}.' }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'A straddle costs {{eStraddle}} on a share at {{eShare|gbp}}. What move does it imply?',
              verdict: '{{eMove}}.',
              a: '{{eStraddle}} ÷ {{eShare|gbp}} = {{eMove}}.',
              think: '"The straddle over the share."'
            },
            {
              q: 'A call at {{dCall}} has a strike of {{dStrike|gbp}} on a share at {{dShare|gbp}}; the dividend is {{dividend|gbpAbs}}. Does exercising before it gain, and by how much?',
              verdict: 'Yes: {{dGain}}.',
              a: 'Time value {{dCall}} − {{dIntrinsic}} = {{dTime}}; {{dividend|gbpAbs}} − {{dTime}} = {{dGain}}.',
              think: '"Dividend against time value."'
            },
            {
              q: 'How far did the S&P 500 fall from 19 February to 23 March 2020?',
              verdict: '{{spxFall}}.',
              a: '({{spxHigh|dec2}} − {{spxLow|dec2}}) ÷ {{spxHigh|dec2}} = {{spxFall}}.',
              think: '"The fall over where it started."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'the call breaks even at the straddle\'s break-even.', right: '{{callBe}}, not {{stradBeHigh}}.' },
            { wrong: 'right on direction means a profit.', right: 'up {{rise3|pct0}}, the call loses {{profit3}}.' },
            { wrong: 'exercise early whenever the call is in the money.', right: 'only if the dividend beats the time value.' },
            { wrong: 'a call always loses when the share falls.', right: 'here it gained {{callChange}} as volatility rose.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Implied move = (C + P) ÷ S',
            'Call break-even = K + C',
            'Straddle break-evens = K ± (C + P)',
            'Time value = price − intrinsic',
            'Exercise before a dividend',
            '  if dividend > time value',
            'Reprice: change every input that moved'
          ] }
        ] },
        { recap: [
          'Straddle for the move priced in.',
          'Time value for early exercise.',
          'Reprice for a crisis.'
        ] }
      ]
    }
  ],

  tool: { name: 'optcase', intro: 'Type a share price, a call and put at the money, and a list of past moves. It works out the implied move, the average past move, and the call\'s and the straddle\'s break-evens.' },

  practice: [
    { q: 'What move does the straddle imply?', answer: 'eMove', explain: '({{eCall|gbpAbs}} + {{ePut|gbpAbs}}) ÷ {{eShare|gbp}} = {{eMove}}.' },
    { q: 'What was the average of the eight past moves?', answer: 'avgMove', explain: '{{sumMoves}} ÷ {{eight}} = {{avgMove}}.' },
    { q: 'Where does the call alone break even?', answer: 'callBe', explain: '{{eShare|gbp}} + {{eCall|gbpAbs}} = {{callBe}}.' },
    { q: 'What is the call\'s time value in the dividend case?', answer: 'dTime', explain: '{{dCall}} − ({{dShare|gbp}} − {{dStrike|gbp}}) = {{dTime}}.' },
    { q: 'By how much does early exercise gain before the dividend?', answer: 'dGain', explain: '{{dividend|gbpAbs}} − {{dTime}} = {{dGain}}.' },
    { q: 'In the repricing, the call gained although the share fell because:', options: ['delta is negative for a call', 'the rise in volatility outweighed the fall', 'interest rates rose'], answer: 'the rise in volatility outweighed the fall', explain: 'At {{vol|pct0}} the fall takes it to {{callFallSameVol}}; at {{volCrisis|pct0}} it is {{callFallCrisis}}.' }
  ]
};
