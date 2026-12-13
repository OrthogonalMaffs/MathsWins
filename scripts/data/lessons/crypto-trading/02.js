/* Crypto Trading, Module 2: volatility.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/crypto-trading/module-2/index.html; the format and the teaching
 * standard are in .claude/rules/lesson-standard.md.
 *
 * Rebuilt from the old in-page Module 2 ("Volatility mathematics"). Kept:
 * simple against log returns, scaling by the square root of 365, the share of
 * a normal curve beyond 2, 3, 4 and 5 standard deviations, and volatility
 * drag. Dropped: counts of extreme days, typical volatilities, historical
 * falls and autocorrelation figures given as "actual data" with no source,
 * and advice ("tighten risk management"). The daily swing of 3.5% is a
 * supposition, stated as one. The normal-curve figures are what the curve
 * predicts, not a record of any market. The crypto engine
 * (/assets/crypto-engine.js) does the same sums for the tool, and
 * scripts/test-crypto-engine.js checks the lesson's figures against it.
 */
'use strict';

var inputs = {
  p0: 30000, p1: 60000, two: 2, whole: 1,
  sdDay: 0.035, days: 365, shareDays: 252,
  k2: 2, k3: 3, k4: 4, k5: 5,
  move: 0.1, lev: 3, pairs: 15
};

var results = {
  up: { is: 'p1 / p0 - whole', as: 'pct0', sign: 'positive' },
  down: { is: 'whole - p0 / p1', as: 'pct0' },
  logUp: { is: 'ln(p1 / p0)', as: 'pct1', sign: 'positive' },
  rootDays: { is: 'sqrt(days)', as: 'dec3' },
  yearVol: { is: 'sdDay * sqrt(days)', as: 'pct1' },
  rootShare: { is: 'sqrt(shareDays)', as: 'dec3' },
  shareVol: { is: 'sdDay * sqrt(shareDays)', as: 'pct1' },
  b2: { is: 'two * (whole - phi(k2))', as: 'pct2' },
  d2: { is: 'days * two * (whole - phi(k2))', as: 'dec1' },
  b3: { is: 'two * (whole - phi(k3))', as: 'pct2' },
  d3: { is: 'days * two * (whole - phi(k3))', as: 'dec1' },
  y4: { is: 'whole / (days * two * (whole - phi(k4)))', as: 'dec1' },
  y5: { is: 'whole / (days * two * (whole - phi(k5)))', as: 'countRound' },
  upDay: { is: 'whole + move', as: 'pct0' },
  downDay: { is: 'whole - move', as: 'pct0' },
  pair: { is: '(whole + move) * (whole - move)', as: 'pct0' },
  pairsDays: { is: 'two * pairs', as: 'int' },
  pairsLeft: { is: 'exp(pairs * ln((whole + move) * (whole - move)))', as: 'pct1' },
  levUp: { is: 'whole + lev * move', as: 'pct0' },
  levDown: { is: 'whole - lev * move', as: 'pct0' },
  levPair: { is: '(whole + lev * move) * (whole - lev * move)', as: 'pct0' },
  levLeft: { is: 'exp(pairs * ln((whole + lev * move) * (whole - lev * move)))', as: 'pct1' }
};

module.exports = {
  course: 'crypto-trading',
  module: 2,
  title: 'Volatility',
  sub: 'How to measure a swing in price: simple and log returns, scaling a day to a year, what a normal curve says about extreme days, and the drag that swings put on growth.',
  description: 'Simple and log returns, scaling a daily swing in a crypto price to a year, what a normal curve says about extreme days, and volatility drag.',
  next: 'Module 3 turns to leverage: the UK rules, the price at which a leveraged position is liquidated, how fast the chance of reaching it builds, and funding costs.',

  inputs: inputs,
  results: results,

  problem: [
    'A coin goes from ${{p0|count}} to ${{p1|count}} and back. Its price moves by {{sdDay|pct1}} on a typical day, and one day it moves by {{k3}} times that. Separately, a holding rises {{move|pct0}} one day and falls {{move|pct0}} the next, {{pairs}} times over.',
    'What were the two moves, as simple and as log returns? How big is the typical swing over a year, and how often would a normal curve give a day of {{k3}} typical swings? How much of the holding is left?',
    'By the end of this module you\'ll be able to work it out. (The answers are in section 5.)'
  ],
  one: 'Swings are measured in log returns, grow with the square root of time, come larger and more often than a normal curve predicts, and drag down growth even when the ups and downs are equal.',
  outcomes: [
    'Work out a simple and a log return, and say why log returns add up.',
    'Scale a daily standard deviation to a year.',
    'Work out how often a normal curve gives a day beyond a number of standard deviations.',
    'Work out what equal rises and falls do to a holding, with and without leverage.'
  ],
  why: 'Every later sum about risk, from a position\'s size to the chance of liquidation, starts from how far the price swings. Measuring it wrongly gets everything after it wrong.',

  sections: [
    {
      title: 'Simple and log returns',
      body: [
        { term: '<dfn>Return</dfn>: the change in a price as a share of where it started. <dfn>Log return</dfn>: the natural logarithm of the end price divided by the start price; for small moves it is close to the simple return.' },
        { box: 'example', tag: 'Worked example: up and back', body: [
          { mb: [
            'Up: ${{p1|count}} ÷ ${{p0|count}} − {{whole}} = {{up}}',
            'Back: {{whole}} − ${{p0|count}} ÷ ${{p1|count}}',
            '= {{down}}, a fall',
            'Log return up:',
            '  ln(${{p1|count}} ÷ ${{p0|count}})',
            '= {{logUp}}',
            'Log return back: the same, negative'
          ] },
          { pln: 'As simple returns the move was a rise of {{up}} then a fall of {{down}}, which don\'t cancel on paper though the price ends where it began. As log returns it was {{logUp}} up and {{logUp}} down, which add up to nothing, as they should.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'A coin rises {{up}} and then falls {{up}}. Is it back where it started?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: it is worth nothing.</strong> A rise of {{up}} doubles it; a fall of {{up}} takes all of it. Simple returns do not add; log returns do.'
          ] } }
        ] },
        { recap: [
          'Simple return = end ÷ start − 1.',
          'Log return = ln(end ÷ start); log returns over days add up.'
        ] }
      ]
    },
    {
      title: 'From a day to a year',
      body: [
        { term: '<dfn>Standard deviation</dfn>: a measure of how far results usually land from their average. <dfn>Volatility</dfn>: the standard deviation of a price\'s returns over a period, here a day or a year.' },
        'If each day\'s log return is independent of the others, the spreads add as squares, so the standard deviation over a number of days is the daily one times the square root of the days. Crypto trades every day of the year; most share markets open on about {{shareDays}} days. Suppose a daily standard deviation of {{sdDay|pct1}}.',
        { box: 'example', tag: 'Worked example: {{sdDay|pct1}} a day', body: [
          { mb: [
            'Square root of {{days}}: {{rootDays}}',
            'A year of crypto:',
            '  {{sdDay|pct1}} × {{rootDays}} = <span class="hl">{{yearVol}}</span>',
            'Square root of {{shareDays}}: {{rootShare}}',
            'Over share-market days:',
            '  {{sdDay|pct1}} × {{rootShare}} = {{shareVol}}'
          ] },
          { pln: 'A swing of {{sdDay|pct1}} a day comes to {{yearVol}} over a year of {{days}} trading days. Counting only {{shareDays}} days, as for shares, would give {{shareVol}}, too low for a market that never closes.' }
        ] },
        { box: 'think', body: [
          '"Four times the days is only twice the swing. So I scale by the square root of the days, and I count the days the market actually trades."'
        ] },
        { recap: [
          'Volatility over n days = daily volatility × √n, if days are independent.',
          'Crypto trades every day: use {{days}}.'
        ] }
      ]
    },
    {
      title: 'Extreme days and the normal curve',
      body: [
        { term: '<dfn>Normal curve</dfn>: the bell-shaped spread of results that many sums assume. <dfn>Fat tails</dfn>: more very large moves than a normal curve predicts.' },
        'Under a normal curve, a fixed share of days lands more than a given number of standard deviations from the average, in either direction. The shares below are what the curve predicts, not counts from any market.',
        { box: 'example', tag: 'Worked example: beyond {{k2}} and {{k3}} standard deviations', body: [
          { mb: [
            'Beyond {{k2}} sd: {{b2}} of days',
            'A year: {{days}} × {{b2}} = {{d2}}',
            'Beyond {{k3}} sd: {{b3}} of days',
            'A year: {{days}} × {{b3}} = {{d3}}'
          ] },
          { pln: 'If the days followed a normal curve, a move beyond {{k2}} typical swings would come about {{d2}} times a year, and one beyond {{k3}} about {{d3}} time a year.' }
        ] },
        { table: {
          head: ['Beyond', 'Share of days', 'Under the curve, about'],
          rows: [
            ['{{k2}} sd', '{{b2}}', '{{d2}} days a year'],
            ['{{k3}} sd', '{{b3}}', '{{d3}} day a year'],
            ['{{k4}} sd', 'tiny', 'once in {{y4}} years'],
            ['{{k5}} sd', 'tinier', 'once in {{y5}} years']
          ]
        } },
        { pln: 'Under the curve, a {{k5}}-standard-deviation day should come once in about {{y5}} years of daily trading.' },
        { wonder: {
          title: 'Do real prices follow the normal curve?',
          body: [
            'Not well. Studies of share, currency and crypto prices have long found more very large days than the curve predicts: fat tails. So treat the curve\'s figures as a floor for how often extreme days come, not a forecast, and never take a {{k5}}-sd day to be a once-in-{{y5}}-years event.'
          ]
        } },
        { recap: [
          'Normal curve: {{b2}} of days beyond {{k2}} sd, {{b3}} beyond {{k3}} sd.',
          'Real markets have fatter tails: extreme days come more often.'
        ] }
      ]
    },
    {
      title: 'Volatility drag',
      body: [
        { term: '<dfn>Volatility drag</dfn>: the loss in growth that comes from swings alone, because a fall takes a share of a bigger sum than the rise added to.' },
        'Suppose a holding rises {{move|pct0}} one day and falls {{move|pct0}} the next, and so on for {{pairsDays}} days. With leverage of {{lev}} times, kept the same each day, every move is {{lev}} times bigger.',
        { box: 'example', tag: 'Worked example: equal ups and downs', body: [
          { mb: [
            'A pair: {{upDay}} × {{downDay}} = {{pair}}',
            'Fifteen pairs: {{pair}}, {{pairs}} times over',
            '= <span class="hl">{{pairsLeft}}</span>',
            'At {{lev}} times: {{levUp}} × {{levDown}} = {{levPair}}',
            'Fifteen pairs: {{levPair}}, {{pairs}} times',
            '= {{levLeft}}'
          ] },
          { pln: 'Each pair of equal moves leaves {{pair}} of the money, so after {{pairsDays}} days {{pairsLeft}} is left though the price is back where it began. At {{lev}} times leverage, reset each day, each pair leaves {{levPair}} and only {{levLeft}} survives.' }
        ] },
        { box: 'think', body: [
          '"Up ten, down ten is not nothing: it is one per cent gone. The bigger the swings, the bigger the drag, and leverage makes the swings bigger."'
        ] },
        { recap: [
          'A rise then an equal fall leaves (1 + x)(1 − x), less than 1.',
          'Leverage multiplies the drag.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Simple: up {{up}}, back {{down}}',
            'Log: up {{logUp}}, back {{logUp}}',
            'A year: {{yearVol}}',
            'Beyond {{k3}} sd, a year: {{d3}}',
            'After {{pairsDays}} days: {{pairsLeft}}'
          ] },
          { pln: 'The moves were {{up}} up and {{down}} back as simple returns, {{logUp}} each way as log returns. A {{sdDay|pct1}} daily swing is {{yearVol}} a year; a normal curve gives a {{k3}}-sd day about {{d3}} time a year, and real markets more. The holding keeps {{pairsLeft}}.' }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What is a daily swing of {{sdDay|pct1}} over a year of {{days}} trading days?',
              verdict: '{{yearVol}}.',
              a: '{{sdDay|pct1}} × {{rootDays}} = {{yearVol}}.',
              think: '"Times the square root of the days, not the days."'
            },
            {
              q: 'Under a normal curve, on how many days a year is a move beyond {{k2}} sd?',
              verdict: 'About {{d2}}.',
              a: '{{days}} × {{b2}} = {{d2}}.',
              think: '"About one day in twenty-two, every day of the year."'
            },
            {
              q: 'What does a rise of {{move|pct0}} and a fall of {{move|pct0}} leave?',
              verdict: '{{pair}}.',
              a: '{{upDay}} × {{downDay}} = {{pair}}.',
              think: '"A tenth up, then a tenth of the bigger sum down."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'adding simple returns over days.', right: 'add log returns, or multiply growth factors.' },
            { wrong: 'scaling a daily swing by the number of days.', right: 'scale by its square root: × {{rootDays}} for a year.' },
            { wrong: 'trusting the normal curve for extreme days.', right: 'real prices have fatter tails: such days come more often.' },
            { wrong: 'thinking equal ups and downs cancel.', right: 'each pair leaves {{pair}}; leverage makes it worse.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Simple = end ÷ start − {{whole}}',
            'Log = ln(end ÷ start)',
            'Over n days: daily sd × √n',
            'Beyond {{k2}} sd: {{b2}}; {{k3}} sd: {{b3}}',
            'Up then down: ({{whole}} + x) × ({{whole}} − x)'
          ] }
        ] },
        { recap: [
          'Measure moves in log returns; scale by the square root of time.',
          'The normal curve understates extreme days.',
          'Swings drag on growth, and leverage magnifies the drag.'
        ] }
      ]
    }
  ],

  tool: { name: 'cryptovol', intro: 'Type a daily standard deviation, the trading days a year, a number of standard deviations, and a daily move and leverage. It scales the swing to a year, gives how often a normal curve puts a day beyond that many standard deviations, and shows the drag.' },

  practice: [
    { q: 'A coin goes from ${{p0|count}} to ${{p1|count}}. What is the log return?', answer: 'logUp', explain: 'ln(${{p1|count}} ÷ ${{p0|count}}) = {{logUp}}.' },
    { q: 'It then falls back to ${{p0|count}}. What is the fall, as a simple return?', answer: 'down', explain: '{{whole}} − ${{p0|count}} ÷ ${{p1|count}} = {{down}}.' },
    { q: 'A daily swing is {{sdDay|pct1}}. What is it over a year of {{days}} trading days?', answer: 'yearVol', explain: '{{sdDay|pct1}} × {{rootDays}} = {{yearVol}}.' },
    { q: 'Under a normal curve, about how many days a year move beyond {{k3}} sd, in a market open {{days}} days a year?', answer: 'd3', explain: '{{days}} × {{b3}} = {{d3}}.' },
    { q: 'A holding rises {{move|pct0}} then falls {{move|pct0}}, {{pairs}} times. What share is left?', answer: 'pairsLeft', explain: 'Each pair leaves {{pair}}; {{pairs}} pairs leave {{pairsLeft}}.' },
    { q: 'Compared with a normal curve, how often do real market prices have very large days?', options: ['Less often', 'About as often', 'More often'], answer: 'More often', explain: 'Fat tails: studies of share, currency and crypto prices find more extreme days than the curve predicts.' }
  ]
};
