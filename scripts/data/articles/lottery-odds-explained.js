/* Article: lottery odds, how every chance comes from counting lines.
 *
 * Content only. scripts/build-articles.js turns this into
 * learn/lottery-odds-explained/index.html; the standard is
 * .claude/rules/article-standard.md.
 *
 * Every figure is Lottery Maths Module 1's
 * (scripts/data/lessons/lottery/01.js), read from that content file: UK Lotto
 * from 7 June 2026, 6 numbers from 59, a bonus ball, two rounds per line.
 * Module 3's point that every line has the same chance is made in words. The
 * National Lottery's game procedures (Edition 22, checked 22 Dec 2026) give
 * the odds for a whole draw, both rounds: each is the exact chance of winning
 * that tier in at least one round, rounded up (Match 4: 1 in 1,090.17 exactly,
 * published 1,091; the jackpot 1 in 22,528,737.25, published 22,528,738). The
 * article works the per-round table and the two per-line figures the module
 * works, and says the published table rounds up. Written 22 Dec 2026 (Q80).
 */
'use strict';

var m1 = require('../lessons/lottery/01.js');

module.exports = {
  slug: 'lottery-odds-explained',
  title: 'Lottery odds explained: how they are worked out',
  description: 'How lottery odds are worked out: counting the lines, the odds of each Lotto prize tier, why every line is equally likely, and what two rounds change.',
  checked: '22 December 2026',
  hub: { topic: 'betting', eyebrow: 'Lottery', order: 13 },
  sub: 'Every lottery chance is one count divided by another: how many lines there are, how many win each prize, and what playing two rounds a draw does to the odds.',
  one: 'Count every line once, count the lines that win a prize, and divide: every lottery chance is one count over another.',

  inputs: m1.inputs,
  results: m1.results,

  sections: [
    {
      title: 'Counting the lines',
      body: [
        { term: '<dfn>A line</dfn> is one set of {{pick}} different numbers from 1 to {{balls}}: the numbers chosen for one Lotto entry^[procedures].' },
        { term: '<dfn>A combination</dfn> is a choice of some things from a set where the order doesn\'t matter. The number of combinations of k things from n is written C(n, k), said "n choose k".' },
        'Count the ways {{pick}} balls can come out in order, then divide by the orders any one set of {{pick}} could come out in, because a line wins whichever ball came first.',
        { box: 'example', tag: 'Worked example: 6 from 59', body: [
          { mb: [
            'In order:',
            '  {{balls}} × {{b1}} × {{b2}} × {{b3}} × {{b4}} × {{b5}}',
            '  = {{ordered}}',
            'Orders of one set of six:',
            '  {{pick}} × {{p1}} × {{p2}} × {{p3}} × {{p4}} × {{p5}} = {{orders}}',
            'Lines: {{ordered}} ÷ {{orders}}',
            '  = <span class="hl">{{lines}}</span>'
          ] },
          { pln: 'There are {{lines}} different Lotto lines, and in one round exactly one of them matches all six numbers.' }
        ] }
      ]
    },
    {
      title: 'Each prize tier\'s odds',
      body: [
        { term: '<dfn>Odds of 1 in N</dfn> describe a chance that happens once in every N tries on average: N is every line divided by the lines that win.' },
        'A line that matches exactly three has three of its numbers among the {{pick}} drawn and three among the {{rest}} that weren\'t. Count each part as a combination and multiply.',
        { box: 'example', tag: 'Worked example: matching three', body: [
          { mb: [
            'Three of the six drawn: {{mine3}}',
            'Three of the {{rest}} not drawn: {{rest3}}',
            'Lines: {{mine3}} × {{rest3}} = {{m3Lines}}',
            'Odds, 1 in: {{lines}} ÷ {{m3Lines}}',
            '  = <span class="hl">{{m3Odds}}</span>'
          ] },
          { pln: 'About 1 line in {{m3Odds}} matches exactly three numbers in a round.' }
        ] },
        { term: '<dfn>The bonus ball</dfn> is a seventh ball drawn after the main six. It matters only to a line that matches five: if its sixth number is the bonus ball, it wins Match 5 + Bonus instead of Match 5^[procedures].' },
        'The same counting gives every tier. One round of Lotto:',
        { table: {
          head: ['Tier', 'Lines', '1 in'],
          numeric: [1, 2],
          rows: [
            ['Match 6', '{{whole|count}}', '{{lines}}'],
            ['Match 5 + Bonus', '{{m5bLines}}', '{{m5bOdds}}'],
            ['Match 5', '{{m5Lines}}', '{{m5Odds}}'],
            ['Match 4', '{{m4Lines}}', '{{m4Odds}}'],
            ['Match 3', '{{m3Lines}}', '{{m3Odds}}'],
            ['Match 2', '{{m2Lines}}', '{{m2Odds}}'],
            ['Any prize', '{{winLines}}', '{{anyOdds}}']
          ]
        } },
        { pln: 'In one round {{anyRound}} of lines win something, about 1 in {{anyOdds}}. The commonest result is matching nothing: {{m0Share}} of lines.' }
      ]
    },
    {
      title: 'Why every line has the same chance',
      body: [
        'The machine doesn\'t know which numbers are on a line. Each set of {{pick}} balls is one of {{lines}} equally likely results, so 1, 2, 3, 4, 5, 6 has exactly the same chance in a round as any mixed-up line: 1 in {{lines}}.',
        { term: '<dfn>The gambler\'s fallacy</dfn> is believing a result is more likely because it hasn\'t happened for a while, or less likely because it just has. Draws are independent, so neither is true.' },
        { box: 'trap', tag: 'Trap question', body: [
          'A number that hasn\'t come up for months is "due". Is a line with it more likely to win?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> The balls have no memory. Every line is 1 in {{lines}} in every round, whatever happened before.'
          ] } }
        ] },
        { wonder: {
          title: 'Does the choice of numbers change anything?',
          body: [
            'Not the chance of winning. It can change how many people share a jackpot: a line many people play, such as one made of birthdays, would split the same prize more ways. Lottery Maths Module 3 works that through.'
          ]
        } }
      ]
    },
    {
      title: 'The chance over several draws',
      body: [
        { term: 'Two events are <dfn>independent</dfn> when the result of one doesn\'t change the chance of the other. The chance that both happen is then the product of their chances.' },
        'Since 7 June 2026 every Lotto line plays two rounds a draw, Round 1 and Round 2, which are independent^[procedures]. For the jackpot that is very close to twice the chance:',
        { mb: [
          'Jackpot per line, about:',
          '  {{lines}} ÷ {{two}} = <span class="hl">{{lineOdds}}</span>'
        ] },
        { pln: 'A line has about a 1 in {{lineOdds}} chance of the jackpot in a draw.' },
        'For a common prize, doubling overcounts the lines that win in both rounds. Go through the chance of winning nothing instead:',
        { box: 'example', tag: 'Worked example: any prize in two rounds', body: [
          { mb: [
            'Nothing, one round:',
            '  {{whole|pct0}} − {{anyRound}} = {{noneRound}}',
            'Nothing, both rounds:',
            '  {{noneRound}} × {{noneRound}} = {{noneLine}}',
            'Something: {{whole|pct0}} − {{noneLine}} = <span class="hl">{{anyLine}}</span>'
          ] },
          { pln: 'A line wins something in a draw {{anyLine}} of the time, about 1 in {{anyLineOdds}}: more than in one round, but not twice as often (doubling would say 1 in {{naiveOdds}}).' }
        ] },
        'A one-in-millions chance is easier to picture in time. Play one line every week:',
        { mb: [
          'Years for one jackpot, on average:',
          '  {{lineOdds}} ÷ {{weeks}} = {{years}}'
        ] },
        { pln: 'One line a week would expect a jackpot about once in {{years}} years. That is an average: it could come in any week, and on these odds it almost certainly never comes in a lifetime.' }
      ]
    },
    {
      title: 'The published odds',
      body: [
        'The National Lottery publishes each tier\'s odds for a whole draw, both rounds together^[procedures]. Each is the exact chance of winning that tier in at least one of the two rounds, rounded up, which is why its jackpot figure is one more than the {{lineOdds}} worked here: the exact figure is just above {{lineOdds}}, and rounding up takes it to the next whole number. Its any-prize figure is the 1 in {{anyLineOdds}} worked above.'
      ]
    }
  ],

  faq: [
    { q: 'How many possible Lotto lines are there?', a: '{{lines}}: the number of ways to choose {{pick}} numbers from {{balls}} when the order doesn\'t matter.' },
    { q: 'What are the odds of winning the Lotto jackpot?', a: '1 in {{lines}} in one round. With two rounds a draw, about 1 in {{lineOdds}} per line.' },
    { q: 'Is 1, 2, 3, 4, 5, 6 less likely to come up?', a: 'No. Every set of six numbers has the same chance in every round: 1 in {{lines}}.' },
    { q: 'Do two rounds double the chance of a prize?', a: 'Almost, for the jackpot. Not for a common prize: some lines win in both rounds, so any prize goes from 1 in {{anyOdds}} in a round to about 1 in {{anyLineOdds}} per draw, not 1 in {{naiveOdds}}.' },
    { q: 'How are lottery odds worked out?', a: 'Count every possible line, count the lines that win a prize, and divide the first by the second. For matching three: {{lines}} ÷ {{m3Lines}}, about 1 in {{m3Odds}} in a round.' }
  ],

  sources: {
    procedures: { publisher: 'The National Lottery', title: 'Lotto online game procedures, Edition 22 (effective 7 June 2026)', url: 'https://www.national-lottery.co.uk/games/lotto/game-procedures', checked: '22 December 2026' }
  },
  related: { courses: ['lottery'], tools: ['lottery-odds-calculator'], lessons: ['lottery/1', 'lottery/3'] },
  closing: 'This is a mathematical education article, not gambling advice. Every chance on this page is worked from the game\'s rules; none says what a line is worth.'
};
