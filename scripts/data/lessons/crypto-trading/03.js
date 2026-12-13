/* Crypto Trading, Module 3: leverage and liquidation.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/crypto-trading/module-3/index.html; the format and the teaching
 * standard are in .claude/rules/lesson-standard.md.
 *
 * Rebuilt from the old in-page Module 3 ("Leverage & liquidation"). Kept: the
 * liquidation price, entry × (1 − 1/L + maintenance margin) for a long and
 * entry × (1 + 1/L − maintenance margin) for a short. Corrected: the old
 * module's chances of liquidation were far too low (it gave 5.2% within a
 * week at 10×; a driftless random walk with a 3.5% daily swing touches the
 * price 28.1% of the time). Added: the FCA's ban, from 6 January 2021, on
 * selling, marketing and distributing crypto-derivatives to UK retail
 * consumers (Policy Statement PS20/10). Dropped: claims about exchanges'
 * incentives and figures for past events, which had no source. Leverage above
 * the FCA's limits is described only as offered by some venues outside the
 * UK. The daily swing, maintenance margin and funding rate are suppositions,
 * stated as such. The crypto engine (/assets/crypto-engine.js) does the same
 * sums for the tool, and scripts/test-crypto-engine.js checks the lesson's
 * figures against it and against a simulation.
 */
'use strict';

var inputs = {
  margin: 1000, lev: 10, move: 0.05,
  entry: 60000, mm: 0.005, whole: 1, two: 2,
  sdDay: 0.035, day: 1, week: 7, month: 30,
  lev5: 5, lev20: 20, lev50: 50, lev100: 100,
  rate: 0.0001, perDay: 3
};

// Under a driftless random walk of log prices with daily standard deviation
// sdDay, the chance of touching a level `gap` (in log terms) away within d
// days is twice the share of a normal curve beyond gap ÷ (sdDay × √d).
function gapAt(L) { return 'ln(whole / (whole - whole / ' + L + ' + mm))'; }
function touchAt(L, d) { return 'two * phi(0 - ' + gapAt(L) + ' / (sdDay * sqrt(' + d + ')))'; }

var results = {
  pos: { is: 'margin * lev', as: 'gbp' },
  gain: { is: 'margin * lev * move', as: 'gbpAbs', sign: 'positive' },
  share: { is: 'lev * move', as: 'pct0' },
  liqLong: { is: 'entry * (whole - whole / lev + mm)', as: 'gbpRound' },
  liqShort: { is: 'entry * (whole + whole / lev - mm)', as: 'gbpRound' },
  fallLong: { is: 'whole / lev - mm', as: 'pct1' },
  gap: { is: gapAt('lev'), as: 'dec4' },
  z1: { is: gapAt('lev') + ' / sdDay', as: 'dec2' },
  rootWeek: { is: 'sqrt(week)', as: 'dec3' },
  z7: { is: gapAt('lev') + ' / (sdDay * sqrt(week))', as: 'dec2' },
  tail7: { is: 'phi(0 - ' + gapAt('lev') + ' / (sdDay * sqrt(week)))', as: 'pct2' },
  touch1: { is: touchAt('lev', 'day'), as: 'pct2' },
  touch7: { is: touchAt('lev', 'week'), as: 'pct1' },
  touch30: { is: touchAt('lev', 'month'), as: 'pct1' },
  fall5: { is: 'whole / lev5 - mm', as: 'pct1' },
  fall20: { is: 'whole / lev20 - mm', as: 'pct1' },
  fall50: { is: 'whole / lev50 - mm', as: 'pct1' },
  fall100: { is: 'whole / lev100 - mm', as: 'pct1' },
  t5: { is: touchAt('lev5', 'week'), as: 'pct1' },
  t20: { is: touchAt('lev20', 'week'), as: 'pct1' },
  t50: { is: touchAt('lev50', 'week'), as: 'pct1' },
  t100: { is: touchAt('lev100', 'week'), as: 'pct1' },
  t100day: { is: touchAt('lev100', 'day'), as: 'pct0' },
  funding: { is: 'margin * lev * rate * perDay * month', as: 'gbpAbs', sign: 'positive' },
  fundShare: { is: 'lev * rate * perDay * month', as: 'pct0' }
};

module.exports = {
  course: 'crypto-trading',
  module: 3,
  title: 'Liquidation',
  sub: 'The UK ban on crypto-derivatives for retail consumers, what leverage does to a position, the price at which it is liquidated, how fast the chance of reaching it builds, and funding costs.',
  description: 'The UK ban on crypto-derivatives for retail consumers, leverage, liquidation prices, how fast the chance of liquidation builds, and funding.',
  next: 'Module 4 turns to automated market makers: the constant-product formula, impermanent loss, and when fees make up for it.',

  inputs: inputs,
  results: results,

  problem: [
    'A trader on a venue outside the UK, where it may lawfully offer this, puts up {{margin|gbp}} at {{lev}} times leverage on a coin at {{entry|gbp}}. The venue liquidates the position when the margin left falls to {{mm|pct1}} of the position. The coin\'s price moves by {{sdDay|pct1}} on a typical day.',
    'At what price is the position liquidated? How likely is the price to touch it within a week? What does holding it for {{month}} days cost in funding?',
    'By the end of this module you\'ll be able to work it out. (The answers are in section 5.)'
  ],
  one: 'Leverage moves the liquidation price close to the entry price, and with crypto\'s daily swings the chance of touching it grows fast: within a week it is likely at the leverage some venues offer.',
  outcomes: [
    'State the UK rule on crypto-derivatives for retail consumers, and its source.',
    'Work out what leverage does to a position and its margin.',
    'Work out the liquidation price of a long and a short position.',
    'Work out the chance of touching it under a stated model, and what funding costs.'
  ],
  why: 'The liquidation price is fixed when a position opens. Knowing it, and how quickly a normal-sized swing reaches it, is the difference between choosing a risk and being surprised by one.',

  sections: [
    {
      title: 'Leverage and the UK rules',
      body: [
        { term: '<dfn>Derivative</dfn>: a contract whose value follows a price without owning the asset; futures, options and contracts for difference are derivatives. <dfn>Leverage</dfn>: holding a position worth more than the money put up; at {{lev}} times, {{lev}} times as much. <dfn>Margin</dfn>: the money put up.' },
        'Since 6 January 2021 the FCA has banned firms from selling, marketing or distributing derivatives and exchange-traded notes that reference certain unregulated cryptoassets to retail consumers in the UK (FCA Policy Statement PS20/10). So a UK retail client cannot be sold leveraged crypto-derivatives by a UK-regulated firm. Some venues outside the UK offer leverage of {{lev100}} times or more; this module works out what that arithmetic does, which is part of why the ban exists.',
        { box: 'example', tag: 'Worked example: {{margin|gbp}} at {{lev}} times', body: [
          { mb: [
            'Position: {{margin|gbp}} × {{lev}} = {{pos}}',
            'A {{move|pct0}} move: {{pos}} × {{move|pct0}} = {{gain}}',
            'Of the margin: {{move|pct0}} × {{lev}} = {{share}}'
          ] },
          { pln: 'At {{lev}} times, {{margin|gbp}} holds a {{pos}} position. A {{move|pct0}} move in the price is {{gain}}, {{share}} of the money put up, whichever way it goes.' }
        ] },
        { recap: [
          'Position = margin × leverage; a move costs move × leverage of the margin.',
          'UK retail consumers may not be sold crypto-derivatives (FCA, PS20/10, from 6 January 2021).'
        ] }
      ]
    },
    {
      title: 'The liquidation price',
      body: [
        { term: '<dfn>Long</dfn>: a position that gains when the price rises. <dfn>Short</dfn>: one that gains when it falls. <dfn>Maintenance margin</dfn>: the least margin a venue lets a position keep, as a share of the position. <dfn>Liquidation</dfn>: the venue closing the position when its margin falls to that level.' },
        'A long at {{lev}} times loses all its margin on a fall of one tenth; the venue closes it a little before, when the margin left is the maintenance margin. Suppose a maintenance margin of {{mm|pct1}}, leaving fees and funding aside.',
        { box: 'example', tag: 'Worked example: {{lev}} times at {{entry|gbp}}', body: [
          { mb: [
            'Long liquidated at:',
            '  {{entry|gbp}} × ({{whole}} − {{whole}} ÷ {{lev}} + {{mm|pct1}})',
            '= <span class="hl">{{liqLong}}</span>',
            'A fall of: {{whole}} ÷ {{lev}} − {{mm|pct1}} = {{fallLong}}',
            'Short liquidated at:',
            '  {{entry|gbp}} × ({{whole}} + {{whole}} ÷ {{lev}} − {{mm|pct1}})',
            '= {{liqShort}}'
          ] },
          { pln: 'The long is closed if the price falls {{fallLong}}, to {{liqLong}}; the short if it rises {{fallLong}}, to {{liqShort}}. Either way the margin is lost.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'At {{lev}} times, does a long survive any fall short of a tenth?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> It is closed after {{fallLong}}, when the margin left reaches the maintenance margin, not when it reaches nothing.'
          ] } }
        ] },
        { table: {
          head: ['Leverage', 'Fall that liquidates a long'],
          numeric: [1],
          rows: [
            ['{{lev5}} times', '{{fall5}}'],
            ['{{lev}} times', '{{fallLong}}'],
            ['{{lev20}} times', '{{fall20}}'],
            ['{{lev50}} times', '{{fall50}}'],
            ['{{lev100}} times', '{{fall100}}']
          ]
        } },
        { pln: 'With a maintenance margin of {{mm|pct1}}, a long at {{lev100}} times is closed by a fall of {{fall100}}, a small part of one typical day\'s move.' },
        { recap: [
          'Long: entry × (1 − 1 ÷ leverage + maintenance margin).',
          'Short: entry × (1 + 1 ÷ leverage − maintenance margin).'
        ] }
      ]
    },
    {
      title: 'How likely is it to touch?',
      body: [
        { term: '<dfn>Random walk</dfn>: a price whose daily moves are independent draws, here from a normal curve with no drift either way.' },
        'In this module we assume the log price is a random walk with no drift and a daily standard deviation of {{sdDay|pct1}}. Then the chance that it touches a level within a number of days is twice the share of a normal curve beyond the distance to the level, in log terms, divided by the swing over those days. Real prices jump and have fat tails (Module 2), so the real chance can be higher.',
        { box: 'example', tag: 'Worked example: {{lev}} times, within a week', body: [
          { mb: [
            'Distance, in log terms:',
            '  ln({{whole}} ÷ ({{whole}} − {{fallLong}})) = {{gap}}',
            'Square root of {{week}}: {{rootWeek}}',
            'In sds: {{gap}} ÷ ({{sdDay|pct1}} × {{rootWeek}})',
            '= {{z7}}',
            'Beyond {{z7}} sd, one side: {{tail7}}',
            'Touched: {{two}} × {{tail7}} = <span class="hl">{{touch7}}</span>'
          ] },
          { pln: 'The liquidation price is {{z7}} weekly swings away, and a random walk touches a level that far within a week {{touch7}} of the time: more than one week in four.' }
        ] },
        { table: {
          head: ['At {{lev}} times, touched within', 'Chance (model)'],
          numeric: [1],
          rows: [
            ['A day', '{{touch1}}'],
            ['A week', '{{touch7}}'],
            ['{{month}} days', '{{touch30}}']
          ]
        } },
        { table: {
          head: ['Leverage', 'Touched within a week (model)'],
          numeric: [1],
          rows: [
            ['{{lev5}} times', '{{t5}}'],
            ['{{lev}} times', '{{touch7}}'],
            ['{{lev20}} times', '{{t20}}'],
            ['{{lev50}} times', '{{t50}}'],
            ['{{lev100}} times', '{{t100}}']
          ]
        } },
        { pln: 'Under the model, a long at {{lev}} times is touched within {{month}} days {{touch30}} of the time; at {{lev100}} times it is touched within one day {{t100day}} of the time.' },
        { box: 'think', body: [
          '"The question isn\'t whether the price ends below my liquidation price; it is whether it ever touches it. At high leverage that is close to a coin toss within a day."'
        ] },
        { recap: [
          'Under a random walk, touch chance = 2 × share of the curve beyond distance ÷ swing.',
          'The chance grows with time and with leverage; fat tails push it higher.'
        ] }
      ]
    },
    {
      title: 'Funding costs',
      body: [
        { term: '<dfn>Perpetual future</dfn>: a crypto-derivative with no end date. <dfn>Funding rate</dfn>: a payment between longs and shorts, often every eight hours, that keeps its price near the coin\'s; when it is positive, longs pay shorts.' },
        'Funding is charged on the whole position, not the margin. Suppose a funding rate of {{rate|pct2}} paid {{perDay}} times a day, held for {{month}} days, with the rate staying positive.',
        { box: 'example', tag: 'Worked example: {{month}} days of funding', body: [
          { mb: [
            'Funding:',
            '  {{pos}} × {{rate|pct2}} × {{perDay}} × {{month}}',
            '= <span class="hl">{{funding}}</span>',
            'Of the margin: {{funding}} ÷ {{margin|gbp}} = {{fundShare}}'
          ] },
          { pln: 'At {{rate|pct2}} three times a day, {{month}} days of funding on a {{pos}} position cost {{funding}}, {{fundShare}} of the {{margin|gbp}} put up, whatever the price does.' }
        ] },
        { recap: [
          'Funding = position × rate × payments a day × days.',
          'It is charged on the position, so leverage multiplies it against the margin.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Liquidated at: {{liqLong}}',
            'A fall of: {{fallLong}}',
            'Touched within a week: {{touch7}}',
            'Funding, {{month}} days: {{funding}}'
          ] },
          { pln: 'The position is liquidated at {{liqLong}}, a fall of {{fallLong}}. Under a random walk with a {{sdDay|pct1}} daily swing, the price touches that within a week {{touch7}} of the time. Holding it {{month}} days costs {{funding}} in funding at the supposed rate.' }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What fall liquidates a long at {{lev20}} times, with a maintenance margin of {{mm|pct1}}?',
              verdict: '{{fall20}}.',
              a: '{{whole}} ÷ {{lev20}} − {{mm|pct1}} = {{fall20}}.',
              think: '"A twentieth, less the maintenance margin."'
            },
            {
              q: 'Where is a short at {{lev}} times from {{entry|gbp}} liquidated?',
              verdict: '{{liqShort}}.',
              a: '{{entry|gbp}} × ({{whole}} + {{whole}} ÷ {{lev}} − {{mm|pct1}}) = {{liqShort}}.',
              think: '"A short is closed by a rise."'
            },
            {
              q: 'Can a UK-regulated firm sell a crypto-derivative to a UK retail consumer?',
              verdict: 'No.',
              a: 'The FCA has banned it since 6 January 2021 (PS20/10).',
              think: '"Banned for retail consumers in the UK."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'thinking leverage on crypto is available to UK retail clients.', right: 'the FCA banned crypto-derivatives for them from 6 January 2021.' },
            { wrong: 'thinking the margin lasts until a fall of 1 ÷ leverage.', right: 'the venue closes it earlier, at the maintenance margin: {{fallLong}} at {{lev}} times.' },
            { wrong: 'asking only where the price will end.', right: 'liquidation happens if it ever touches the level: {{touch7}} within a week here.' },
            { wrong: 'working out funding on the margin.', right: 'it is on the whole position: {{fundShare}} of the margin in {{month}} days here.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Position = margin × leverage',
            'Long: entry × ({{whole}} − {{whole}} ÷ L + mm)',
            'Short: entry × ({{whole}} + {{whole}} ÷ L − mm)',
            'Touch: {{two}} × beyond(distance ÷ swing)',
            'Funding = position × rate × times'
          ] }
        ] },
        { recap: [
          'UK retail consumers may not be sold crypto-derivatives.',
          'Leverage puts the liquidation price close, and the chance of touching it builds fast.',
          'Funding is charged on the whole position.'
        ] }
      ]
    }
  ],

  tool: { name: 'liqprice', intro: 'Type an entry price, the leverage, the maintenance margin and the side, then a daily swing and the days held. It works out the liquidation price and, under a random walk, the chance of touching it.' },

  practice: [
    { q: 'What position does {{margin|gbp}} hold at {{lev}} times leverage?', answer: 'pos', explain: '{{margin|gbp}} × {{lev}} = {{pos}}.' },
    { q: 'At what price is a long at {{lev}} times from {{entry|gbp}} liquidated, with a maintenance margin of {{mm|pct1}}?', answer: 'liqLong', explain: '{{entry|gbp}} × ({{whole}} − {{whole}} ÷ {{lev}} + {{mm|pct1}}) = {{liqLong}}.' },
    { q: 'What fall liquidates a long at {{lev50}} times, with that maintenance margin?', answer: 'fall50', explain: '{{whole}} ÷ {{lev50}} − {{mm|pct1}} = {{fall50}}.' },
    { q: 'Under the random walk with a {{sdDay|pct1}} daily swing, how likely is a long at {{lev}} times to be touched within {{month}} days?', answer: 'touch30', explain: 'Twice the share of a normal curve beyond the distance ÷ the swing over {{month}} days: {{touch30}}.' },
    { q: 'What does {{month}} days of funding at {{rate|pct2}}, {{perDay}} times a day, cost on a {{pos}} position?', answer: 'funding', explain: '{{pos}} × {{rate|pct2}} × {{perDay}} × {{month}} = {{funding}}.' },
    { q: 'Since 6 January 2021, what has the FCA done about crypto-derivatives for UK retail consumers?', options: ['Capped their leverage at 2 times', 'Banned their sale, marketing and distribution', 'Required a risk warning only'], answer: 'Banned their sale, marketing and distribution', explain: 'FCA Policy Statement PS20/10.' }
  ]
};
