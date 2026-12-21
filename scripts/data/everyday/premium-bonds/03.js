/* Premium Bonds maths, Module 3: mean and median.
 *
 * Content only. scripts/build-lessons.js turns this into
 * everyday/premium-bonds/module-3/index.html (a free series). Every NS&I
 * figure is named by path into /assets/tax-rates.js (premiumBonds), and its
 * draw is the table's text (taxText: premiumBonds.draw). The holdings are the example's own.
 *
 * The medians and the chances of at least the average are typed from the money
 * engine's exact spread of a year's prizes (bondPrizeDistribution in
 * /assets/money-engine.js, on the table's prize table) with this note;
 * scripts/test-money-engine.js works each out again from engineChecks below
 * and fails if the engine or the table no longer gives it.
 *
 * Written 20 Dec 2026 from docs/specs/premium-bonds.md (Q61). The spec's rough
 * median for £50,000, about £1,760, left out the £500 and £1,000 prizes; the
 * exact spread gives £1,900.
 */
'use strict';

var inputs = {
  whole: 1, months: 12, small: 1000, ten: 10000,
  // From bondPrizeDistribution (see the note above).
  medSmall: 0, medTen: 350, medMax: 1900,
  upSmall: 0.3504, upTen: 0.3244, upMax: 0.3103
};

var results = {
  s100: { is: 'v100 * c100', as: 'gbp' },
  s50: { is: 'v50 * c50', as: 'gbp' },
  s25: { is: 'v25 * c25', as: 'gbp' },
  smallSum: { is: 's100 + s50 + s25', as: 'gbp' },
  smallShare: { is: 'smallSum / fund', as: 'pct2' },
  smallRate: { is: 'rate * smallShare', as: 'pct2' },
  meanSmall: { is: 'small * rate', as: 'gbpAbs', sign: 'positive' },
  meanTen: { is: 'ten * rate', as: 'gbp' },
  meanMax: { is: 'maximum * rate', as: 'gbp' },
  medRateTen: { is: 'medTen / ten', as: 'pct2' },
  medRateMax: { is: 'medMax / maximum', as: 'pct2' },
  gapMax: { is: 'meanMax - medMax', as: 'gbp', sign: 'positive' },
  belowMax: { is: 'whole - upMax', as: 'pct2' }
};

module.exports = {
  course: 'premium-bonds',
  module: 3,
  title: 'Mean and median',
  sub: 'Why most Premium Bond holdings get less than the prize fund rate: where the prize money goes, the median against the mean, and the chance of at least the average.',
  description: 'Premium Bonds prizes in NS&I\'s {{draw}} draw: most of the money in small prizes, the median year against the mean, and the chance of the mean.',
  next: 'Module 4 compares prizes with interest on savings after tax, and with prices.',

  taxText: { draw: 'premiumBonds.draw' },
  tax: {
    rate: 'premiumBonds.prizeFundRate', fund: 'premiumBonds.prizeTotal', maximum: 'premiumBonds.maximum',
    v100: 'premiumBonds.prizes.8.value', c100: 'premiumBonds.prizes.8.count',
    v50: 'premiumBonds.prizes.9.value', c50: 'premiumBonds.prizes.9.count',
    v25: 'premiumBonds.prizes.10.value', c25: 'premiumBonds.prizes.10.count',
    v1m: 'premiumBonds.prizes.0.value', c1m: 'premiumBonds.prizes.0.count',
    v100k: 'premiumBonds.prizes.1.value', c100k: 'premiumBonds.prizes.1.count',
    v50k: 'premiumBonds.prizes.2.value', c50k: 'premiumBonds.prizes.2.count',
    v25k: 'premiumBonds.prizes.3.value', c25k: 'premiumBonds.prizes.3.count',
    v10k: 'premiumBonds.prizes.4.value', c10k: 'premiumBonds.prizes.4.count',
    v5k: 'premiumBonds.prizes.5.value', c5k: 'premiumBonds.prizes.5.count',
    v1k: 'premiumBonds.prizes.6.value', c1k: 'premiumBonds.prizes.6.count',
    v500: 'premiumBonds.prizes.7.value', c500: 'premiumBonds.prizes.7.count'
  },

  // The typed engine figures, checked by scripts/test-money-engine.js:
  // `figure` of bondPrizeDistribution(holding, premiumBonds, 12) at `places`
  // decimal places (a chance at four, a median in pounds).
  engineChecks: [
    { name: 'medSmall', holding: 1000, figure: 'median', places: 0 },
    { name: 'medTen', holding: 10000, figure: 'median', places: 0 },
    { name: 'medMax', holding: 50000, figure: 'median', places: 0 },
    { name: 'upSmall', holding: 1000, figure: 'atLeastMean', places: 4 },
    { name: 'upTen', holding: 10000, figure: 'atLeastMean', places: 4 },
    { name: 'upMax', holding: 50000, figure: 'atLeastMean', places: 4 }
  ],

  inputs: inputs,
  results: results,

  problem: [
    'NS&I\'s {{draw}} draw gave a prize fund rate of {{rate|pct2}}. On the largest holding, {{maximum|gbp}}, the average prize money is {{meanMax}} a year.',
    'What does a typical year bring, and how likely is a year of at least {{meanMax}}?',
    'By the end of this module you\'ll be able to work it out. (The answers are in sections 2 and 3.)'
  ],
  one: 'Most prize money is paid in small prizes and a little in rare large ones, so the typical year is below the average and most years fall short of it.',
  outcomes: [
    'Work out the share of the prize money paid as the smallest prizes.',
    'Tell the mean of a year\'s prizes from the median, and say why they differ.',
    'Read the chance that a year brings at least the average.'
  ],
  why: 'The prize fund rate is an average, and averages can mislead when a few large prizes pull them up. The median says what a typical holding gets.',

  sections: [
    {
      title: 'Where the prize money goes',
      body: [
        'Every figure in this module is from NS&I\'s {{draw}} draw.',
        { table: {
          head: ['Prize', 'Number of prizes'],
          numeric: [true, true],
          rows: [
            ['{{v1m|gbp}}', '{{c1m|count}}'], ['{{v100k|gbp}}', '{{c100k|count}}'], ['{{v50k|gbp}}', '{{c50k|count}}'],
            ['{{v25k|gbp}}', '{{c25k|count}}'], ['{{v10k|gbp}}', '{{c10k|count}}'], ['{{v5k|gbp}}', '{{c5k|count}}'],
            ['{{v1k|gbp}}', '{{c1k|count}}'], ['{{v500|gbp}}', '{{c500|count}}'], ['{{v100|gbp}}', '{{c100|count}}'],
            ['{{v50|gbp}}', '{{c50|count}}'], ['{{v25|gbp}}', '{{c25|count}}']
          ]
        } },
        { box: 'example', tag: 'Worked example: the three smallest prizes', body: [
          { mb: [
            'Hundreds: {{v100|gbp}} × {{c100|count}}',
            '  = {{s100}}',
            'Fifties: {{v50|gbp}} × {{c50|count}}',
            '  = {{s50}}',
            'Smallest: {{v25|gbp}} × {{c25|count}}',
            '  = {{s25}}',
            'Together: {{s100}} + {{s50}}',
            '  + {{s25}} = {{smallSum}}',
            'Share: {{smallSum}} ÷ {{fund|gbp}}',
            '  = <span class="hl">{{smallShare}}</span>',
            'As a rate: {{rate|pct2}} × {{smallShare}}',
            '  = {{smallRate}}'
          ] },
          { pln: '{{smallShare}} of the prize money is paid as {{v25|gbp}}, {{v50|gbp}} and {{v100|gbp}} prizes: {{smallRate}} a year of the {{rate|pct2}}. The rest is spread over a few thousand larger prizes, most holdings never get one, and the two of {{v1m|gbp}} alone are a share of the average that almost no one receives.' }
        ] },
        { recap: [
          'Small prizes carry {{smallShare}} of the money: {{smallRate}} of the {{rate|pct2}}.',
          'The rest is in rare large prizes.'
        ] }
      ]
    },
    {
      title: 'The median year',
      body: [
        'The figures in this section come from working out the chance of every possible year\'s prize total, from the prize table, with each chance taken to be separate from the others (Module 2). That sum is too long for a maths box; the tool below does it.',
        { term: 'The <dfn>mean</dfn> of a year\'s prizes is the average over many years: the holding times the rate. The <dfn>median</dfn> is the middle year: half of years bring less, half bring as much or more.' },
        { box: 'met', tag: 'You\'ve already met this', body: [
          'Average pay in a company with one very highly paid boss is above what most staff earn. The boss pulls the mean up; the median, the middle earner, does not move.'
        ] },
        { box: 'example', tag: 'Worked example: three holdings', body: [
          { mb: [
            'Largest: mean {{meanMax}}',
            '  median {{medMax|gbp}}',
            'As a rate: {{medMax|gbp}} ÷ {{maximum|gbp}}',
            '  = <span class="hl">{{medRateMax}}</span>',
            'Ten thousand: mean {{meanTen}}',
            '  median {{medTen|gbp}}',
            'As a rate: {{medTen|gbp}} ÷ {{ten|gbp}}',
            '  = {{medRateTen}}',
            'Pound holding: mean {{meanSmall}}',
            '  median {{medSmall|gbp}}'
          ] },
          { pln: 'On {{maximum|gbp}} the middle year brings {{medMax|gbp}}, a rate of {{medRateMax}}, {{gapMax}} less than the mean of {{meanMax}}. On {{ten|gbp}} the middle year brings {{medTen|gbp}}, {{medRateTen}}. On {{small|gbp}} it brings nothing, because more than half of years bring no prize.' }
        ] },
        { box: 'think', body: [
          '"The mean counts the rare big prizes; the median doesn\'t. With few chances the median is far below the mean; with more chances, it creeps closer, but it stays below."'
        ] },
        { recap: [
          'Mean = holding × rate; median = the middle year.',
          'On {{maximum|gbp}}: median {{medMax|gbp}} ({{medRateMax}}) against a mean of {{meanMax}}.'
        ] }
      ]
    },
    {
      title: 'At least the average',
      body: [
        { box: 'example', tag: 'Worked example: how often a year reaches the mean', body: [
          { mb: [
            'Largest, at least {{meanMax}}:',
            '  {{upMax|pct2}}',
            'Fewer: {{whole|pct0}} − {{upMax|pct2}}',
            '  = <span class="hl">{{belowMax}}</span>',
            'Ten thousand, at least {{meanTen}}:',
            '  {{upTen|pct2}}',
            'Pound holding, at least {{meanSmall}}:',
            '  {{upSmall|pct2}}'
          ] },
          { pln: 'Even on the largest holding, {{belowMax}} of years bring less than the mean. On every holding, most years fall short of the prize fund rate.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'With {{maximum|gbp}} in Premium Bonds there are so many prizes that it all evens out. Does nearly everyone get about {{rate|pct2}}?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> The small prizes do even out, but they carry only {{smallShare}} of the money, {{smallRate}} of the rate. The rest comes in prizes that most holdings never get, so only {{upMax|pct2}} of years reach the mean of {{meanMax}}, and the median is {{medMax|gbp}}.'
          ] } }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What share of the prize money is paid as the three smallest prizes?',
              verdict: '{{smallShare}}.',
              a: '{{smallSum}} ÷ {{fund|gbp}} = {{smallShare}}.',
              think: '"Prize times count, added up, over the whole fund."'
            },
            {
              q: 'The median year on {{maximum|gbp}} brings {{medMax|gbp}}. What rate is that?',
              verdict: '{{medRateMax}}.',
              a: '{{medMax|gbp}} ÷ {{maximum|gbp}} = {{medRateMax}}.',
              think: '"The middle year, as a share of the holding."'
            },
            {
              q: '{{upMax|pct2}} of years on {{maximum|gbp}} bring at least the mean. What share bring less?',
              verdict: '{{belowMax}}.',
              a: '{{whole|pct0}} − {{upMax|pct2}} = {{belowMax}}.',
              think: '"Everything else falls short."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'treating the prize fund rate as a typical return.', right: 'it is the mean; the median on {{maximum|gbp}} is {{medRateMax}}.' },
            { wrong: 'expecting a large holding to even out to the rate.', right: 'only {{upMax|pct2}} of years on {{maximum|gbp}} reach the mean.' },
            { wrong: 'forgetting the large prizes in the average.', right: 'the small prizes alone give {{smallRate}}, not {{rate|pct2}}.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Mean: holding × rate',
            'Median: the middle year',
            'Share in small prizes:',
            '  their money ÷ all the money',
            'Fewer than the mean:',
            '  one − at least the mean'
          ] }
        ] },
        { recap: [
          'Most years bring less than the mean, at every holding.',
          'The median is the better guide to a typical year.'
        ] }
      ]
    }
  ],

  practice: [
    { q: 'What share of the {{draw}} prize money was paid as {{v25|gbp}}, {{v50|gbp}} and {{v100|gbp}} prizes?', answer: 'smallShare', explain: '{{smallSum}} ÷ {{fund|gbp}} = {{smallShare}}.' },
    { q: 'At a rate of {{rate|pct2}}, what yearly rate do those small prizes give on average?', answer: 'smallRate', explain: '{{rate|pct2}} × {{smallShare}} = {{smallRate}}.' },
    { q: 'What is the mean prize money a year on {{ten|gbp}}?', answer: 'meanTen', explain: '{{ten|gbp}} × {{rate|pct2}} = {{meanTen}}.' },
    { q: 'The median year on {{ten|gbp}} brings {{medTen|gbp}}. What rate is that?', answer: 'medRateTen', explain: '{{medTen|gbp}} ÷ {{ten|gbp}} = {{medRateTen}}.' },
    { q: 'Why is the median year below the mean?', options: ['Rare large prizes pull the mean up', 'NS&I pays the median, not the mean', 'The small prizes are paid less often'], answer: 'Rare large prizes pull the mean up', explain: 'The mean counts the large prizes that most holdings never get; the middle year does not.' }
  ],

  tool: { name: 'bondspread', intro: 'Type a holding to see the exact spread of a year\'s prizes: the mean, the median, the middle half of years, and the chance of at least the mean.' }
};
