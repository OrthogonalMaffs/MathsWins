/* Horse Racing Maths, Module 10: Multiples.
 *
 * Content only; built by scripts/build-lessons.js into
 * academy/horse-racing/module-10/index.html. Started from Sports Betting
 * Module 5's accumulators; the tool uses namedBets() and fullCoverReturn() in
 * /assets/racing-engine.js and accumulatorReturn() in /assets/betting-engine.js.
 * Every race and price is invented.
 */
'use strict';

var inputs = {
  stake: 1,
  nA: 2, dA: 1, nB: 3, dB: 1, nC: 5, dC: 2, nD: 1, dD: 1,
  k: 4,
  s3: 3, s5: 5, s6: 6, s7: 7, s8: 8,
  book: 1.1,
  whole: 1, two: 2, six: 6
};

function power(n) { var t = []; for (var i = 0; i < n; i++) t.push('two'); return t.join(' * '); }

var results = {
  decA: { is: 'nA / dA + whole', as: 'int' },
  decB: { is: 'nB / dB + whole', as: 'int' },
  decD: { is: 'nD / dD + whole', as: 'int' },
  // Counting a Yankee
  k1: { is: 'k - whole', as: 'int' },
  k2: { is: 'k - two', as: 'int' },
  dbl: { is: 'k * (k - whole) / two', as: 'int' },
  tre: { is: 'k * (k - whole) * (k - two) / six', as: 'int' },
  yankee: { is: 'k * (k - whole) / two + k * (k - whole) * (k - two) / six + whole', as: 'int' },
  lucky15: { is: 'k * (k - whole) / two + k * (k - whole) * (k - two) / six + whole + k', as: 'int' },
  // Every selection in or out
  all4: { is: power(4) + ' - whole', as: 'int' },
  full4: { is: power(4) + ' - whole - k', as: 'int' },
  // The Yankee settled, the 5/2 losing
  ab: { is: 'pence(stake * decA * decB)', as: 'gbpAbs', sign: 'positive' },
  ad: { is: 'pence(stake * decA * decD)', as: 'gbpAbs', sign: 'positive' },
  bd: { is: 'pence(stake * decB * decD)', as: 'gbpAbs', sign: 'positive' },
  abd: { is: 'pence(stake * decA * decB * decD)', as: 'gbpAbs', sign: 'positive' },
  yBack: { is: 'ab + ad + bd + abd', as: 'gbpAbs', sign: 'positive' },
  yStaked: { is: 'stake * (k * (k - whole) / two + k * (k - whole) * (k - two) / six + whole)', as: 'gbpAbs', sign: 'positive' },
  l15Staked: { is: 'stake * (k * (k - whole) / two + k * (k - whole) * (k - two) / six + whole + k)', as: 'gbpAbs', sign: 'positive' },
  aSingle: { is: 'stake * decA', as: 'gbpAbs', sign: 'positive' },
  // The margin over several legs
  book2: { is: 'book * book', as: 'pct2' },
  book4: { is: 'book * book * book * book', as: 'pct2' },
  keep1: { is: 'whole / book', as: 'pct2' },
  keep2: { is: 'whole / (book * book)', as: 'pct2' },
  keep4: { is: 'whole / (book * book * book * book)', as: 'pct2' }
};
[3, 5, 6, 7, 8].forEach(function (n) {
  results['all' + n] = { is: power(n) + ' - whole', as: 'int' };
  results['full' + n] = { is: power(n) + ' - whole - s' + n, as: 'int' };
});

module.exports = {
  course: 'horse-racing',
  module: 10,
  title: 'Multiples',
  sub: 'Joining bets on different races together: doubles, trebles and accumulators, the full-cover bets with names, how many bets each one is, and what the margin does over several legs.',
  description: 'Multiple bets in horse racing: doubles to accumulators, counting Yankees, Lucky 15s and Heinz bets, settling one, and the margin over several legs.',
  next: 'Next: Module 11, where the price is not fixed when you bet: pool betting.',

  inputs: inputs,
  results: results,

  problem: [
    'You pick four horses in four invented races, at <strong>{{nA}}/{{dA}}</strong>, <strong>{{nB}}/{{dB}}</strong>, <strong>{{nC}}/{{dC}}</strong> and <strong>evens</strong>, and ask for a {{stake|gbp}} <strong>Yankee</strong>. It costs {{yStaked|gbp}}.',
    'Three win; the {{nC}}/{{dC}} loses. What comes back?',
    'Section 1 counts the bets; section 2 settles this one.'
  ],
  one: 'A full-cover bet is one bet for every way of choosing two or more of your selections (and, in some, each single too), so it is counted by choosing, settled by multiplying each winning combination\'s prices, and pays the margin once for every leg.',
  outcomes: [
    'Say what a double, a treble and an accumulator are.',
    'Count the bets in a Trixie, a Yankee, a Lucky 15 and the rest.',
    'Settle a full-cover bet when some selections lose.',
    'Work out how the margin builds up over several legs.'
  ],
  why: 'A full-cover bet is many bets sold as one, and its cost is the stake times their number. Counting them, and seeing what the margin does to a multiple, puts the price of the bet in plain view.',

  sections: [
    {
      title: 'Counting the bets',
      body: [
        { term: '<dfn>A multiple</dfn>: one bet on several horses in different races, which wins only if every one of them wins. Its returns go on to the next leg. Two horses make a <strong>double</strong>, three a <strong>treble</strong>, four or more an <strong>accumulator</strong>.' },
        { term: '<dfn>A full-cover bet</dfn>: every double, treble and larger multiple that can be made from your selections, each a separate bet at the same stake. Some also add every single: the Patent and the "Lucky" bets.' },
        { box: 'met', body: [
          'Choosing which two of four friends sit together: four for the first seat, three for the second, and halve it, because the same pair counted twice is still one pair.'
        ] },
        { box: 'example', tag: 'Worked example: a Yankee is eleven bets', body: [
          { mb: [
            'Doubles:  {{k}} × {{k1}} ÷ {{two}} = {{dbl}}',
            'Trebles:',
            '  {{k}} × {{k1}} × {{k2}} ÷ {{six}} = {{tre}}',
            'Four-fold:  {{whole}}',
            'Yankee:',
            '  {{dbl}} + {{tre}} + {{whole}} = <span class="hl">{{yankee}}</span>',
            'Lucky 15:  {{yankee}} + {{k}} = {{lucky15}}'
          ] },
          { pln: 'Four selections make {{dbl}} doubles, {{tre}} trebles and one four-fold: {{yankee}} bets. Add the {{k}} singles and it is a Lucky 15.' }
        ] },
        'A quicker count: each selection is either in a bet or out of it. With four selections that is two choices four times over, less the one "bet" with nothing in it, and less the four singles if they are not included.',
        { mb: [
          'With singles:',
          '  {{two}} × {{two}} × {{two}} × {{two}} − {{whole}}',
          '  = {{all4}}',
          'Without:  {{all4}} − {{k}} = {{full4}}'
        ] },
        { pln: 'Four selections: {{all4}} bets with the singles, {{full4}} without. The same count gives every bet with a name.' },
        { table: { head: ['Selections', 'Without singles', 'With singles'], numeric: [1, 2], rows: [
          ['{{s3}}', 'Trixie: {{full3}}', 'Patent: {{all3}}'],
          ['{{k}}', 'Yankee: {{full4}}', 'Lucky 15: {{all4}}'],
          ['{{s5}}', 'Canadian: {{full5}}', 'Lucky 31: {{all5}}'],
          ['{{s6}}', 'Heinz: {{full6}}', 'Lucky 63: {{all6}}'],
          ['{{s7}}', 'Super Heinz: {{full7}}', ''],
          ['{{s8}}', 'Goliath: {{full8}}', '']
        ] } },
        { box: 'think', body: [
          '"Each horse is in or out: two, four, eight, sixteen ways. Take away the empty one, and the singles if they\'re not in."'
        ] },
        { recap: [
          'A full-cover bet is every multiple of two or more of your selections; the "Lucky" bets add the singles.',
          'Four selections: a Yankee is {{yankee}} bets and a Lucky 15 is {{lucky15}}, so the cost is the stake times that.'
        ] }
      ]
    },
    {
      title: 'Settling a full-cover bet',
      body: [
        'Every bet that includes a loser loses. Every bet made only of winners pays its stake times each winner\'s decimal price. Here the {{nC}}/{{dC}} lost, so only the bets made from the other three pay. Their decimal prices are {{decA}}, {{decB}} and {{decD}}.',
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            '{{nA}}/{{dA}} and {{nB}}/{{dB}}:',
            '  {{stake|gbp}} × {{decA}} × {{decB}} = {{ab}}',
            '{{nA}}/{{dA}} and evens:',
            '  {{stake|gbp}} × {{decA}} × {{decD}} = {{ad}}',
            '{{nB}}/{{dB}} and evens:',
            '  {{stake|gbp}} × {{decB}} × {{decD}} = {{bd}}',
            'The treble of the three:',
            '  {{stake|gbp}} × {{decA}} × {{decB}} × {{decD}}',
            '  = {{abd}}',
            'Back:  {{ab}} + {{ad}} + {{bd}} + {{abd}}',
            '  = <span class="hl">{{yBack}}</span>'
          ] },
          { pln: 'Three doubles and one treble pay: {{yBack}} back for {{yStaked}} staked. The other seven bets each held the losing horse.' }
        ] },
        { box: 'think', body: [
          '"Cross out every bet with the loser in it. What\'s left: three doubles and a treble. Multiply the decimal prices in each and add."'
        ] },
        { box: 'trap', tag: 'Trap question: all four to pay?', body: [
          'A friend says a Lucky 15 pays nothing unless all four horses win. Right?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> A Lucky 15 includes the four singles, so one winner pays its single: one winner at {{nA}}/{{dA}} returns {{aSingle}} of the {{l15Staked}} staked. Two winners also pay their double. Only the four-fold needs all four.'
          ] } }
        ] },
        { recap: [
          'Only the bets made entirely of winners pay; each returns the stake times its winners\' decimal prices.',
          'Here {{yBack}} came back for {{yStaked}} staked.'
        ] }
      ]
    },
    {
      title: 'The margin over several legs',
      body: [
        'Module 2 showed a book over 100%: a bookmaker\'s prices pay less than fair. In a multiple that happens once for every leg, because each leg\'s returns go on to the next.',
        'Suppose, as an invented example, every race has a book of {{book|pct0}}, and the prices are cut in the same proportion on every runner. Then a single pays {{keep1}} of its fair return, and a multiple pays that share once per leg.',
        { box: 'example', tag: 'Worked example: a book of {{book|pct0}} on each leg', body: [
          { mb: [
            'Double:  {{book|pct0}} × {{book|pct0}} = {{book2}}',
            'Four-fold:  {{book2}} × {{book2}}',
            '  = {{book4}}',
            'Single pays:',
            '  {{whole|pct0}} ÷ {{book|pct0}} = {{keep1}}',
            'Double pays:',
            '  {{whole|pct0}} ÷ {{book2}} = {{keep2}}',
            'Four-fold pays:',
            '  {{whole|pct0}} ÷ {{book4}} = <span class="hl">{{keep4}}</span>'
          ] },
          { pln: 'With the same margin on each leg, a four-fold pays only {{keep4}} of its fair return, where a single pays {{keep1}}.' }
        ] },
        { wonder: {
          title: 'Is a multiple always worse than singles?',
          body: [
            'Not as arithmetic alone: a multiple is worth having only if the chances you see beat the prices on every leg, and the margin makes that harder with each leg added. This module makes no claim either way about any real bet.'
          ]
        } },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'How many bets is a Trixie, on {{s3}} selections?',
              verdict: '{{full3}}.',
              a: 'Three doubles and one treble. By the quick count: {{all3}} − {{s3}} = {{full3}}.',
              think: '"Two, four, eight ways; take away the empty one and the three singles."'
            },
            {
              q: 'In the opening Yankee, only the {{nA}}/{{dA}} and the {{nB}}/{{dB}} win. What comes back?',
              verdict: '{{ab}}.',
              a: 'Only their double pays: {{stake|gbp}} × {{decA}} × {{decB}} = {{ab}}.',
              think: '"Every bet with a loser in it is gone. One double is left."'
            },
            {
              q: 'With a book of {{book|pct0}} on each leg, what share of its fair return does a double pay?',
              verdict: '{{keep2}}.',
              a: '{{book|pct0}} × {{book|pct0}} = {{book2}}, and {{whole|pct0}} ÷ {{book2}} = {{keep2}}.',
              think: '"The margin once per leg: square the book, then divide."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'thinking a {{stake|gbp}} Yankee costs {{stake|gbp}}.', right: 'it is {{yankee}} bets, so {{yStaked|gbp}}.' },
            { wrong: 'thinking a Lucky 15 needs every horse to win.', right: 'one winner pays its single.' },
            { wrong: 'treating a multiple\'s margin as one race\'s margin.', right: 'it is paid once per leg: a four-fold pays {{keep4}} of fair here.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Bets with singles on n:',
            '  {{two}} × {{two}} × … (n times) − {{whole}}',
            'Without singles: that, less n',
            'A winning multiple returns:',
            '  stake × each decimal price',
            'Share of fair over legs:',
            '  {{whole|pct0}} ÷ (book × book × …)'
          ] }
        ] },
        { recap: [
          'The margin is paid once per leg, so it builds up in a multiple.',
          'With a book of {{book|pct0}} on each leg, a four-fold pays {{keep4}} of its fair return.'
        ] }
      ]
    }
  ],

  tool: { name: 'multiples', intro: 'Type your selections\' prices, choose the bet and say which won; it counts the bets, settles them and shows what the margin does over the legs.' },

  practice: [
    { q: 'How many bets is a Yankee?', answer: 'yankee', explain: '{{dbl}} doubles, {{tre}} trebles and one four-fold: {{dbl}} + {{tre}} + {{whole}} = {{yankee}}.' },
    { q: 'How many bets is a Heinz, on {{s6}} selections?', answer: 'full6', explain: 'Every multiple of two or more of six: {{all6}} − {{s6}} = {{full6}}.' },
    { q: 'What does the opening {{stake|gbp}} Yankee return, with the {{nC}}/{{dC}} losing?', answer: 'yBack', explain: '{{ab}} + {{ad}} + {{bd}} + {{abd}} = {{yBack}}.' },
    { q: 'Does a Lucky 15 pay anything when only one horse wins?', options: ['Yes, its single', 'No, nothing'], answer: 'Yes, its single', explain: 'A Lucky 15 includes the four singles, so one winner returns its single.' },
    { q: 'With a book of {{book|pct0}} on each of four legs, what share of its fair return does the four-fold pay?', answer: 'keep4', explain: '{{book2}} × {{book2}} = {{book4}}, and {{whole|pct0}} ÷ {{book4}} = {{keep4}}.' }
  ]
};
