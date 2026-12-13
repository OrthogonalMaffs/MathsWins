/* Trading, Module 5: survivorship.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/trading/module-5/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * The 1,000 traders, the 50% chance of a profitable year and the 45% chance
 * with costs are stated in the text as suppositions. The arithmetic is the
 * trading engine's survivors, which scripts/test-trading-engine.js checks.
 */
'use strict';

var inputs = {
  traders: 1000, years: 5, half: 0.5, withCost: 0.45, whole: 1, two: 2
};

var results = {
  each: { is: 'exp(years * ln(half))', as: 'oneIn' },
  expected: { is: 'traders * exp(years * ln(half))', as: 'dec2' },
  notEvery: { is: 'traders - expected', as: 'dec2' },
  aheadOverall: { is: 'traders * half', as: 'count' },
  expectedCost: { is: 'traders * exp(years * ln(withCost))', as: 'dec2' }
};

module.exports = {
  course: 'trading',
  module: 5,
  title: 'Survivorship',
  sub: 'Why the trading records people see look better than trading does: how many traders with no edge end up with long winning records by luck, and what that says about any one record.',
  description: 'Survivorship in trading: how many traders with no edge end up with long winning records by luck alone, and what that says about any record you see.',
  next: 'Module 6 looks at the falls every account meets on the way, even with an edge: drawdowns, and the gain it takes to recover from one.',

  inputs: inputs,
  results: results,

  problem: [
    'Suppose {{traders|count}} people start trading with no edge at all. Each has a profitable year or a losing year with equal chance, every year independent of the last.',
    'After {{years}} years, how many have a profitable year every year? What about the rest: did they all lose? And what changes once costs make a profitable year less likely?',
    'By the end of this module you\'ll be able to work it out. (The answers are in section 4.)'
  ],
  one: 'Among many traders with no edge, some will have long winning records by luck alone, and those are the records that get seen.',
  outcomes: [
    'Work out how many traders with no edge are expected to have a winning year every year for several years.',
    'Explain what happened to the traders who didn\'t.',
    'Work out what costs do to the number of such records.',
    'Explain why a long winning record, seen alone, says little about skill.'
  ],
  why: 'The records that are shown, sold or written about are the winning ones. Knowing how many winning records luck alone produces is the only way to judge one.',

  sections: [
    {
      title: 'Luck at scale',
      body: [
        { term: '<dfn>Survivorship bias</dfn>: judging by the cases that are still visible, the survivors, while the rest drop out of sight.' },
        { box: 'example', tag: 'Worked example: 1,000 traders, 5 years', body: [
          { mb: [
            'One trader, every year profitable:',
            '  {{half|pct0}}, {{years}} times over = {{each}}',
            'Expected among {{traders|count}}:',
            '  {{traders|count}} × {{half|pct0}}, {{years}} times = {{expected}}'
          ] },
          { pln: 'Each trader has a profitable year every year for {{years}} years with a chance of {{each}}, so about {{expected}} of {{traders|count}} are expected to, with no edge at all.' }
        ] },
        { box: 'think', body: [
          '"Halve a thousand five times: about thirty-one. Thirty-one people with five winning years, and not one of them has an edge."'
        ] },
        { recap: [
          'Expected long records = traders × (chance of a good year)^years.',
          'Many traders with no edge produce some long winning records.'
        ] }
      ]
    },
    {
      title: 'What the rest did',
      body: [
        'The other {{notEvery}} didn\'t have a profitable year every year. That doesn\'t mean they all lost money. If each year\'s gain or loss is as likely as the same amount the other way, a trader\'s total after {{years}} years is as likely to be ahead as behind.',
        { box: 'example', tag: 'Worked example: ahead overall', body: [
          { mb: [
            'Ahead after {{years}} years:',
            '  {{traders|count}} × {{half|pct0}} = <span class="hl">{{aheadOverall}}</span>',
            'Every year profitable: {{expected}}'
          ] },
          { pln: 'With no edge, about {{aheadOverall}} of {{traders|count}} are ahead overall after {{years}} years; only about {{expected}} have a profitable year every year. Being ahead is common; a spotless record is rare, and still luck.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'Of the {{traders|count}}, about {{expected}} had five profitable years. So the other {{notEvery}} lost money?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: about {{aheadOverall}} are ahead overall.</strong> Missing one profitable year is not the same as losing money over five. The point stands the other way too: a record of being ahead overall says even less than five profitable years in a row.'
          ] } }
        ] },
        { recap: [
          'With no edge, about half are ahead overall after any number of years.',
          'A spotless record is rarer, but still expected among many.'
        ] }
      ]
    },
    {
      title: 'Costs, and what a record can show',
      body: [
        'Costs make a profitable year less likely for a trader with no edge. Suppose they lower the chance from {{half|pct0}} to {{withCost|pct0}}:',
        { box: 'example', tag: 'Worked example: with costs', body: [
          { mb: [
            'Expected among {{traders|count}}:',
            '  {{traders|count}} × {{withCost|pct0}}, {{years}} times = {{expectedCost}}'
          ] },
          { pln: 'With costs, about {{expectedCost}} of {{traders|count}} still have a profitable year every year for {{years}} years, by luck alone.' }
        ] },
        { wonder: {
          title: 'So how can a record show skill at all?',
          body: [
            'By its size against luck, not by being a winning record. Module 4\'s standard error says how far luck moves an average; a record whose average stands well clear of that, over many trades, is hard to put down to luck. Knowing how many traders started, and how many dropped out, matters as much as the winner\'s numbers.'
          ]
        } },
        { recap: [
          'Costs make long lucky records rarer, but not rare.',
          'Judge a record by its size against the standard error, and by how many others there were.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Every year profitable: {{expected}}',
            'Ahead overall: {{aheadOverall}}',
            'With costs, every year: {{expectedCost}}'
          ] },
          { pln: 'Of {{traders|count}} traders with no edge, about {{expected}} have five profitable years in a row and about {{aheadOverall}} are ahead overall. With costs, about {{expectedCost}} still have five profitable years.' }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'With no edge, what is one trader\'s chance of {{years}} profitable years in a row?',
              verdict: '{{each}}.',
              a: '{{half|pct0}}, {{years}} times over.',
              think: '"A half, five times."'
            },
            {
              q: 'About how many of {{traders|count}} are ahead overall after {{years}} years?',
              verdict: '{{aheadOverall}}.',
              a: '{{traders|count}} × {{half|pct0}} = {{aheadOverall}}.',
              think: '"As likely ahead as behind."'
            },
            {
              q: 'A trader shows five profitable years. Does that prove an edge?',
              verdict: 'No.',
              a: 'About {{expected}} of {{traders|count}} traders with no edge would show the same.',
              think: '"How many tried?"'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'a long winning record proves skill.', right: 'about {{expected}} of {{traders|count}} with no edge have one.' },
            { wrong: 'everyone without a spotless record lost money.', right: 'about {{aheadOverall}} are ahead overall.' },
            { wrong: 'costs make lucky records impossible.', right: 'about {{expectedCost}} remain with costs.' },
            { wrong: 'the winners\' numbers are all you need.', right: 'you need how many started, too.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Lucky long records = traders',
            '  × (chance a year)^years',
            'No edge: half ahead overall',
            'Judge by size against luck'
          ] }
        ] },
        { recap: [
          'Among many, luck alone makes some long winning records.',
          'The rest are out of sight, and not all of them lost.'
        ] }
      ]
    }
  ],

  tool: { name: 'survivors', intro: 'Type how many traders, the years and the chance of a profitable year. It works out how many are expected to have a profitable year every year by luck alone.' },

  practice: [
    { q: 'About how many of {{traders|count}} traders with no edge are expected to have {{years}} profitable years in a row?', answer: 'expected', explain: '{{traders|count}} × {{half|pct0}}, {{years}} times over = {{expected}}.' },
    { q: 'With no edge, what is one trader\'s chance of {{years}} profitable years in a row?', options: ['1 in 5', '1 in 10', '1 in 32'], answer: '1 in 32', explain: '{{half|pct0}}, {{years}} times over: {{each}}.' },
    { q: 'About how many are ahead overall after {{years}} years?', answer: 'aheadOverall', explain: '{{traders|count}} × {{half|pct0}} = {{aheadOverall}}.' },
    { q: 'With costs making a profitable year {{withCost|pct0}} likely, how many are expected to have {{years}} in a row?', answer: 'expectedCost', explain: '{{traders|count}} × {{withCost|pct0}}, {{years}} times over = {{expectedCost}}.' },
    { q: 'What does survivorship bias mean?', options: ['Judging by the cases still visible', 'Trading only with money you can lose', 'Holding on through losses'], answer: 'Judging by the cases still visible', explain: 'The winning records are seen; the rest drop out of sight.' },
    { q: 'What helps show a record is skill rather than luck?', options: ['A long run of winning months', 'An average that stands well clear of the standard error, and knowing how many others tried', 'A high win rate'], answer: 'An average that stands well clear of the standard error, and knowing how many others tried', explain: 'Module 4: an average must stand clear of luck; and among many traders, lucky records are expected.' }
  ]
};
