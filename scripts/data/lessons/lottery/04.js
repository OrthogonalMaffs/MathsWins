/* Lottery Maths, Module 4: syndicates, rollovers and rolldowns.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/lottery/module-4/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * Sources, cited in the page: The National Lottery, Lotto Online Game
 * Procedures, Edition 22 (effective 7 June 2026): prizes, 8.88% of sales to the
 * jackpot, five rollovers then a Must Be Won draw, the £5 Match 2 rolldown
 * prize with the rest to Match 3. Lotto results, 10 October and 21 November
 * 2026 (lottery.co.uk): £12,000,000 Must Be Won jackpots, not won, Match 3
 * rolldown prizes £35 and £31. The line counts are Module 1's and the line's
 * value Module 2's.
 */
'use strict';

var inputs = {
  lines: 45057474, w5b: 6, w5: 312, w4: 20670, w3: 468520, w2: 4392375,
  p5b: 1000000, p5: 1000, p4: 50, p3: 10, p2: 1,
  share: 0.0888, price: 2, two: 2, whole: 1,
  // A syndicate
  members: 10, synLines: 10,
  // Jackpots: a Wednesday starting jackpot, and the Must Be Won jackpots of 10 October and 21 November 2026
  wedStart: 2000000, mbw: 12000000,
  // The rolldown: Match 2's prize, and the Match 3 prizes paid on 10 October and 21 November 2026
  roll2: 5, roll3Oct: 35, roll3Nov: 31,
  // Module 1: the share of lines that win nothing in either round
  nothing: 0.795
};

var results = {
  // A line's value (Module 2)
  v5b: { is: 'p5b * w5b / lines', as: 'gbp4' },
  v5:  { is: 'p5 * w5 / lines', as: 'gbp4' },
  v4:  { is: 'p4 * w4 / lines', as: 'gbp4' },
  perLine: { is: '(v5b + v5 + v4 + p3 * w3 / lines + p2 * w2 / lines) * two', as: 'gbp4' },
  fund:  { is: 'share * price', as: 'gbp4' },
  value: { is: 'perLine + fund', as: 'gbp4' },
  // A syndicate
  synOdds:  { is: 'lines / (synLines * two)', as: 'countRound' },
  soloOdds: { is: 'lines / two', as: 'countRound' },
  synCost:  { is: 'synLines * price / members', as: 'gbpAbs', sign: 'positive' },
  each:     { is: 'synLines / members', as: 'int' },
  synValue: { is: 'synLines * value / members', as: 'gbp4' },
  // One draw: the jackpot's part, before any sharing
  jackWed:  { is: 'wedStart * two / lines', as: 'gbp4' },
  drawWed:  { is: 'perLine + jackWed', as: 'gbpAbs', sign: 'positive' },
  jackMbw:  { is: 'mbw * two / lines', as: 'gbp4' },
  drawMbw:  { is: 'perLine + jackMbw', as: 'gbpAbs', sign: 'positive' },
  breakEvenM: { is: '(price - perLine) * lines / two / 1000000', as: 'dec1' },
  // A rolldown, per line over two rounds
  topLine:  { is: '(v5b + v5 + v4) * two', as: 'gbp4' },
  r2Line:   { is: 'roll2 * w2 * two / lines', as: 'gbp4' },
  r3Oct:    { is: 'roll3Oct * w3 * two / lines', as: 'gbp4' },
  rollOct:  { is: 'topLine + r2Line + r3Oct', as: 'gbpAbs', sign: 'positive' },
  r3Nov:    { is: 'roll3Nov * w3 * two / lines', as: 'gbp4' },
  rollNov:  { is: 'topLine + r2Line + r3Nov', as: 'gbpAbs', sign: 'positive' },
  breakEvenR: { is: '(price - topLine - r2Line) * lines / (w3 * two)', as: 'gbpAbs', sign: 'positive' }
};

module.exports = {
  course: 'lottery',
  module: 4,
  title: 'Syndicates, rolldowns',
  sub: 'What a syndicate changes and what it doesn\'t, when a big rollover is worth chasing, and the Must Be Won draws where a line can be worth its price.',
  description: 'What a Lotto syndicate changes, the jackpot a line would need to be worth £2, and the Must Be Won rolldowns where a line can be worth its price.',
  next: 'Next: Module 5, where £2 a week meets fifty years, and what that money could have become instead.',

  inputs: inputs,
  results: results,

  problem: [
    'Three questions people ask about Lotto. Ten friends put in {{price|gbp}} each for {{synLines}} lines: are they better off than ten people playing alone? The jackpot has rolled over to {{mbw|gbp}}: is a line now worth its {{price|gbp}}? And on a Must Be Won draw, when the jackpot rolls down to the smaller prizes, can a line ever be worth more than it costs?',
    'By the end of this module you\'ll answer all three with Module 2\'s method. (The answers are in section 4.)'
  ],
  one: 'A syndicate changes how often you win and how much you keep, never what a pound is worth; a rollover alone almost never makes a line worth its price; a rolldown can, but only in hindsight.',
  outcomes: [
    'Work out a syndicate\'s chance of a jackpot and what each member\'s share is worth.',
    'Work out what a line is worth in one draw from the advertised jackpot, and the jackpot it would need to be worth its price.',
    'Work out what a line was worth in a Must Be Won rolldown, and the Match 3 prize at which it breaks even.',
    'Say why none of these is a way to win in the long run.'
  ],
  why: 'Syndicates, big rollovers and rolldowns are when people play more, or play for the first time. Each changes something real, and it pays to know exactly what.',

  sections: [
    {
      title: 'Syndicates',
      body: [
        { term: '<dfn>A syndicate</dfn>: a group that buys lines together and shares whatever they win in agreed shares, here equally.' },
        { box: 'example', tag: 'Worked example: ten people, ten lines', body: [
          { mb: [
            'Jackpot, one line, about:',
            '  {{whole}} in {{soloOdds}}',
            'Jackpot, {{synLines}} lines, about:',
            '  {{lines|count}} ÷ ({{synLines}} × {{two}})',
            '= {{whole}} in {{synOdds}}',
            'Cost each: {{synLines}} × {{price|gbp}} ÷ {{members}} = {{synCost}}',
            'Lines each: {{synLines}} ÷ {{members}} = {{each}}',
            'Value each: one line\'s, <span class="hl">{{synValue}}</span>'
          ] },
          { pln: 'The syndicate is ten times as likely to win the jackpot, and each member would get a tenth of it. Each still pays {{synCost}} for {{synValue}} of value: exactly what one line alone is worth.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'A syndicate improves your odds, so isn\'t it a better deal?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> It improves the odds of the syndicate winning, and cuts your share of any win by the same factor. What each pound is worth doesn\'t change: {{value}} per {{price|gbp}} line, alone or together. A syndicate makes winning something more likely and winning a lot less likely.'
          ] } }
        ] },
        { recap: [
          'A syndicate of n people with n lines: n times the chance, a 1/n share.',
          'Value per pound is unchanged: {{value}} per {{price|gbp}} line.'
        ] }
      ]
    },
    {
      title: 'Rollovers',
      body: [
        { term: '<dfn>A rollover</dfn>: when nobody wins the jackpot, it is added to the next draw\'s. Lotto\'s jackpot can roll over five times; the sixth draw is a Must Be Won draw.' },
        'Module 2 valued the jackpot by its share of sales, which is right over many draws. For one draw you can use the advertised jackpot instead: it is won by a line with the chance of a jackpot, about {{two}} in {{lines|count}} over two rounds.',
        { box: 'example', tag: 'Worked example: two jackpots', body: [
          { mb: [
            'Fixed prizes per line: {{perLine}}',
            'Jackpot part, {{wedStart|gbp}}:',
            '  {{wedStart|gbp}} × {{two}} ÷ {{lines|count}}',
            '= {{jackWed}}',
            'Line: {{perLine}} + {{jackWed}}',
            '= {{drawWed}}',
            'Jackpot part, {{mbw|gbp}}:',
            '  {{mbw|gbp}} × {{two}} ÷ {{lines|count}}',
            '= {{jackMbw}}',
            'Line: {{perLine}} + {{jackMbw}}',
            '= <span class="hl">{{drawMbw}}</span>'
          ] },
          { pln: 'With the {{wedStart|gbp}} starting jackpot a line is worth {{drawWed}}; with a {{mbw|gbp}} jackpot, {{drawMbw}}. Still less than {{price|gbp}}, and that is before any sharing.' }
        ] },
        'How big would the jackpot have to be? Set the line\'s value equal to its price and solve for the jackpot:',
        { mb: [
          'Jackpot = (price − fixed per line)',
          '  × lines ÷ rounds',
          '= about £{{breakEvenM}} million'
        ] },
        { pln: 'Only an advertised jackpot of about £{{breakEvenM}} million makes a line worth {{price|gbp}}, before sharing. With five rollovers at most, the jackpot rarely gets near that, and a big jackpot sells more lines, so it is more likely to be shared.' },
        { recap: [
          'One draw: fixed prizes + jackpot × {{two}} ÷ {{lines|count}}.',
          'Break-even jackpot: about £{{breakEvenM}} million, before sharing.'
        ] }
      ]
    },
    {
      title: 'Must Be Won rolldowns',
      body: [
        { term: '<dfn>A rolldown</dfn>: in a Must Be Won draw where no line matches six in either round, the jackpot is paid to the smaller prizes. Each Match 2 line gets {{roll2|gbp}} instead of {{p2|gbp}}, and the rest is shared equally by the Match 3 lines. The higher prizes stay as they are.' },
        'The Match 3 prize in a rolldown depends on the jackpot and on how many lines match three, so it isn\'t known until after the draw. Here are the two rolldowns of autumn 2026, both from {{mbw|gbp}} jackpots.',
        { box: 'example', tag: 'Worked example: 10 October 2026, Match 3 paid £35', body: [
          { mb: [
            'Per line, two rounds:',
            'Match 4 and up: {{topLine}}',
            'Match 2:',
            '  {{roll2|gbp}} × {{w2|count}} × {{two}} ÷ {{lines|count}}',
            '= {{r2Line}}',
            'Match 3:',
            '  {{roll3Oct|gbp}} × {{w3|count}} × {{two}} ÷ {{lines|count}}',
            '= {{r3Oct}}',
            'Line: {{topLine}} + {{r2Line}} + {{r3Oct}}',
            '= <span class="hl">{{rollOct}}</span>'
          ] },
          { pln: 'In that draw a {{price|gbp}} line was worth {{rollOct}}: a little more than its price. On 21 November 2026 Match 3 paid {{roll3Nov|gbp}}, and a line was worth {{rollNov}}.' }
        ] },
        { box: 'think', body: [
          '"Five pounds for one line in ten is about fifty pence a round, a pound over two. Thirty-five pounds for one in ninety-six is about thirty-six pence a round. Add the top prizes and it just tops two pounds."'
        ] },
        { mb: [
          'Break-even Match 3 prize:',
          '  (price − top prizes − Match two)',
          '  ÷ (Match three chance × rounds)',
          '= <span class="hl">{{breakEvenR}}</span>'
        ] },
        { pln: 'A line in a rolldown is worth its price only when Match 3 pays more than {{breakEvenR}}.' },
        { box: 'trap', tag: 'Trap question', body: [
          'So should you play every Must Be Won draw?',
          { details: { summary: 'Show the answer', body: [
            '<strong>The maths doesn\'t say so.</strong> You only know the Match 3 prize after the draw: more players means more Match 3 lines sharing it. If anyone matches six, there is no rolldown and the line is worth its usual amount. And even in a rolldown about {{nothing|pct0}} of lines still win nothing. In the long run every line is still worth {{value}}, as Module 2 showed: rolldowns are where the jackpot fund is paid out, not extra money.'
          ] } }
        ] },
        { recap: [
          'Rolldown: Match 2 pays {{roll2|gbp}}, Match 3 shares the rest.',
          'Break-even Match 3 prize: {{breakEvenR}}. 10 October 2026 paid {{roll3Oct|gbp}}; 21 November, {{roll3Nov|gbp}}.',
          'You only know the prize afterwards.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Syndicate, value each: {{synValue}}',
            '{{mbw|gbp}} jackpot: {{drawMbw}}',
            'Rolldown, Match 3 at {{roll3Oct|gbp}}: {{rollOct}}'
          ] },
          { pln: 'The ten friends get the same {{synValue}} of value each as ten people playing alone. A {{mbw|gbp}} jackpot makes a line worth {{drawMbw}}, still under {{price|gbp}}. Only a rolldown with a big enough Match 3 prize pushes a line past {{price|gbp}}, and nobody knows the prize until the draw is over.' }
        ] },
        'Sources: The National Lottery, Lotto Online Game Procedures, Edition 22 (effective 7 June 2026); Lotto results for 10 October and 21 November 2026.',
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'A syndicate of {{members}} buys {{synLines}} lines. What is each member\'s share worth, if a line is worth {{value}}?',
              verdict: '{{synValue}}.',
              a: '{{synLines}} ÷ {{members}} = {{each}} line each, so one line\'s value: {{synValue}}.',
              think: '"Ten lines, ten people: one line\'s worth each."'
            },
            {
              q: 'What is a line worth in one draw with a {{wedStart|gbp}} jackpot, before sharing?',
              verdict: '{{drawWed}}.',
              a: 'Jackpot part: {{wedStart|gbp}} × {{two}} ÷ {{lines|count}} = {{jackWed}}. Line: {{perLine}} + {{jackWed}} = {{drawWed}}.',
              think: '"Two million, two chances in forty-five million: about nine pence on top of seventy-three."'
            },
            {
              q: 'In the 21 November 2026 rolldown, Match 3 paid {{roll3Nov|gbp}}. Was a line worth its {{price|gbp}}?',
              verdict: 'No: {{rollNov}}.',
              a: 'Match 3: {{roll3Nov|gbp}} × {{w3|count}} × {{two}} ÷ {{lines|count}} = {{r3Nov}}. Line: {{topLine}} + {{r2Line}} + {{r3Nov}} = {{rollNov}}, under the {{breakEvenR}} Match 3 needed.',
              think: '"Thirty-one is below the break-even thirty-three sixty-two, so just under two pounds."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'a syndicate gives better value.', right: 'it gives better odds and a smaller share; value per pound is the same.' },
            { wrong: 'a big rollover makes a line worth its price.', right: 'it would take about £{{breakEvenM}} million before sharing; {{mbw|gbp}} makes it {{drawMbw}}.' },
            { wrong: 'every Must Be Won draw is worth playing.', right: 'the Match 3 prize is only known afterwards, and a jackpot winner means no rolldown at all.' },
            { wrong: 'rolldowns are free money on top.', right: 'they are where the jackpot fund is paid out; over time a line is still worth {{value}}.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Syndicate, n lines, m people:',
            '  chance ≈ n × rounds ÷ lines',
            '  value each = n × value ÷ m',
            'One draw, jackpot J:',
            '  fixed + J × rounds ÷ lines',
            'Rolldown, per line:',
            '  the top prizes, as usual',
            'Match 2 part: {{roll2|gbp}} × chance × rounds',
            'Match 3 part: R × chance × rounds'
          ] }
        ] },
        { recap: [
          'Syndicates change the odds and the share, not the value: {{synValue}} each.',
          'A rollover alone almost never makes a line worth {{price|gbp}}: it would take about £{{breakEvenM}} million.',
          'A rolldown can, when Match 3 pays more than {{breakEvenR}}, but you only find out afterwards.'
        ] }
      ]
    }
  ],

  tool: { name: 'rolldown', intro: 'Type an advertised jackpot, a Match 3 rolldown prize and a syndicate, and see what a line is worth in that draw, in a rolldown, and to each member.' },

  practice: [
    { q: 'A syndicate of {{members}} people buys {{synLines}} lines at {{price|gbp}}. What does each person pay?', answer: 'synCost', explain: '{{synLines}} × {{price|gbp}} ÷ {{members}} = {{synCost}}.' },
    { q: 'Does a syndicate change what each pound is worth?', options: ['Yes, it is worth more', 'No, it is worth the same', 'Yes, it is worth less'], answer: 'No, it is worth the same', explain: 'Each member pays {{synCost}} for {{synValue}}, exactly one line\'s value.' },
    { q: 'What is the jackpot part of a line\'s value with a {{mbw|gbp}} jackpot, before sharing? Answer in pounds to four places.', answer: 'jackMbw', explain: '{{mbw|gbp}} × {{two}} ÷ {{lines|count}} = {{jackMbw}}.' },
    { q: 'About how big, in millions of pounds, must the advertised jackpot be for a line to be worth {{price|gbp}}?', answer: 'breakEvenM', explain: '(price − fixed per line) × lines ÷ rounds: ({{price|gbp}} − {{perLine}}) × {{lines|count}} ÷ {{two}}, about £{{breakEvenM}} million.' },
    { q: 'In a rolldown, what is the Match 2 prize worth per line over two rounds? Answer in pounds to four places.', answer: 'r2Line', explain: '{{roll2|gbp}} × {{w2|count}} × {{two}} ÷ {{lines|count}} = {{r2Line}}.' },
    { q: 'Above what Match 3 rolldown prize is a line worth more than {{price|gbp}}?', answer: 'breakEvenR', explain: 'Take the top prizes and the Match two prize off the price, then divide by the Match three chance over two rounds: {{breakEvenR}}.' },
    { q: 'Can you know before a Must Be Won draw whether a line is worth its price?', options: ['Yes, from the jackpot', 'No, the Match 3 prize is only known afterwards', 'Yes, every rolldown is worth it'], answer: 'No, the Match 3 prize is only known afterwards', explain: 'The prize depends on how many lines match three, and if anyone matches six there is no rolldown.' }
  ]
};
