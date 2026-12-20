/* Horse Racing Maths, Module 2: The book on a race.
 *
 * Content only; built by scripts/build-lessons.js into
 * academy/horse-racing/module-2/index.html. Started from Sports Betting
 * Modules 2 and 3 (scripts/data/lessons/sports-betting/02.js, 03.js).
 *
 * The example race is invented (docs/specs/horse-racing.md): eight runners, not
 * a handicap, at 5/2, 7/2, 4/1, 6/1, 8/1, 10/1, 14/1 and 20/1. Source, cited in
 * the page: Snowberg and Wolfers, Journal of Political Economy 118(4), 2010
 * (the abstract only).
 */
'use strict';

var inputs = {
  n1: 5, d1: 2, n2: 7, d2: 2, n3: 4, d3: 1, n4: 6, d4: 1,
  n5: 8, d5: 1, n6: 10, d6: 1, n7: 14, d7: 1, n8: 20, d8: 1,
  pay: 1000,
  // Section 4: a price rounded to the ladder
  fairNum: 21, fairDen: 2, ladNum: 10, ladDen: 1,
  small: 6, big: 12,
  whole: 1
};

var results = {
  i1: { is: 'd1 / (n1 + d1)', as: 'pct2' },
  i2: { is: 'd2 / (n2 + d2)', as: 'pct2' },
  i3: { is: 'd3 / (n3 + d3)', as: 'pct2' },
  i4: { is: 'd4 / (n4 + d4)', as: 'pct2' },
  i5: { is: 'd5 / (n5 + d5)', as: 'pct2' },
  i6: { is: 'd6 / (n6 + d6)', as: 'pct2' },
  i7: { is: 'd7 / (n7 + d7)', as: 'pct2' },
  i8: { is: 'd8 / (n8 + d8)', as: 'pct2' },
  book: { is: 'i1 + i2 + i3 + i4 + i5 + i6 + i7 + i8', as: 'pct2' },
  over: { is: 'book - whole', as: 'pct2', sign: 'positive' },
  // The stakes that pay `pay` whichever runner wins, each to the penny
  s1: { is: 'pence(pay * d1 / (n1 + d1))', as: 'gbpAbs', sign: 'positive' },
  s2: { is: 'pence(pay * d2 / (n2 + d2))', as: 'gbpAbs', sign: 'positive' },
  s3: { is: 'pence(pay * d3 / (n3 + d3))', as: 'gbpAbs', sign: 'positive' },
  s4: { is: 'pence(pay * d4 / (n4 + d4))', as: 'gbpAbs', sign: 'positive' },
  s5: { is: 'pence(pay * d5 / (n5 + d5))', as: 'gbpAbs', sign: 'positive' },
  s6: { is: 'pence(pay * d6 / (n6 + d6))', as: 'gbpAbs', sign: 'positive' },
  s7: { is: 'pence(pay * d7 / (n7 + d7))', as: 'gbpAbs', sign: 'positive' },
  s8: { is: 'pence(pay * d8 / (n8 + d8))', as: 'gbpAbs', sign: 'positive' },
  t12: { is: 's1 + s2', as: 'gbpAbs', sign: 'positive' },
  t34: { is: 's3 + s4', as: 'gbpAbs', sign: 'positive' },
  t56: { is: 's5 + s6', as: 'gbpAbs', sign: 'positive' },
  t78: { is: 's7 + s8', as: 'gbpAbs', sign: 'positive' },
  h1: { is: 't12 + t34', as: 'gbpAbs', sign: 'positive' },
  h2: { is: 't56 + t78', as: 'gbpAbs', sign: 'positive' },
  cost: { is: 'h1 + h2', as: 'gbpAbs', sign: 'positive' },
  kept: { is: 'cost - pay', as: 'gbpAbs', sign: 'positive' },
  margin: { is: 'kept / cost', as: 'pct2' },
  // Each runner's share of the money staked: its fair chance in proportion
  f1: { is: 's1 / cost', as: 'pct2' },
  f2: { is: 's2 / cost', as: 'pct2' },
  f3: { is: 's3 / cost', as: 'pct2' },
  f4: { is: 's4 / cost', as: 'pct2' },
  f5: { is: 's5 / cost', as: 'pct2' },
  f6: { is: 's6 / cost', as: 'pct2' },
  f7: { is: 's7 / cost', as: 'pct2' },
  f8: { is: 's8 / cost', as: 'pct2' },
  // Section 4: one price rounded to the ladder, as the stake that pays `pay`
  fairS: { is: 'pence(pay * fairDen / (fairNum + fairDen))', as: 'gbpAbs', sign: 'positive' },
  ladS: { is: 'pence(pay * ladDen / (ladNum + ladDen))', as: 'gbpAbs', sign: 'positive' },
  extra: { is: 'ladS - fairS', as: 'gbpAbs', sign: 'positive' },
  smallAdd: { is: 'small * extra', as: 'gbpAbs', sign: 'positive' },
  bigAdd: { is: 'big * extra', as: 'gbpAbs', sign: 'positive' }
};

module.exports = {
  course: 'horse-racing',
  module: 2,
  title: 'The book on a race',
  sub: 'Every runner\'s implied chance added up: the book, the overround and the margin, and each runner\'s chance with the margin taken out.',
  description: 'The book on a horse race: implied chances added up, the overround and margin on an eight-runner example, and fair chances in proportion.',
  next: 'Next: Module 3, where one bet becomes two: the each-way bet, and the place terms that settle it.',

  inputs: inputs,
  results: results,

  problem: [
    'An invented race has eight runners, priced at {{n1}}/{{d1}}, {{n2}}/{{d2}}, {{n3}}/{{d3}}, {{n4}}/{{d4}}, {{n5}}/{{d5}}, {{n6}}/{{d6}}, {{n7}}/{{d7}} and {{n8}}/{{d8}}. Exactly one of them will win.',
    'Add up the chance each price implies and you might expect 100%. You won\'t get it. How far over is it, what does the extra cost you, and what chance does the {{n8}}/{{d8}} shot really have, going by these prices alone?',
    'Section 3 answers the last question; sections 1 and 2 answer the others.'
  ],
  one: 'The implied chances of every runner add up to more than 100%; the extra is how the bookmaker is paid, and dividing it out gives each runner\'s chance in proportion.',
  outcomes: [
    'Add up a race\'s implied chances to find its book and overround.',
    'Work out the margin: the share of the money staked that the bookmaker keeps.',
    'Take the margin out in proportion to find each runner\'s fair chance.',
    'Explain, as arithmetic, why a race with more runners tends to carry a bigger total.'
  ],
  why: 'A price is only a good bet if the horse\'s chance is bigger than the price implies. The book tells you how far every price starts in the bookmaker\'s favour.',

  sections: [
    {
      title: 'Every runner\'s chance, added up',
      body: [
        'Module 1 turned one price into the chance it implies: b ÷ (a + b) for a fraction a/b. Here it is for each runner in the invented race.',
        { mb: [
          '{{n1}}/{{d1}}:  {{d1}} ÷ ({{n1}} + {{d1}}) = {{i1}}',
          '{{n2}}/{{d2}}:  {{d2}} ÷ ({{n2}} + {{d2}}) = {{i2}}',
          '{{n3}}/{{d3}}:  {{d3}} ÷ ({{n3}} + {{d3}}) = {{i3}}',
          '{{n4}}/{{d4}}:  {{d4}} ÷ ({{n4}} + {{d4}}) = {{i4}}',
          '{{n5}}/{{d5}}:  {{d5}} ÷ ({{n5}} + {{d5}}) = {{i5}}',
          '{{n6}}/{{d6}}:  {{d6}} ÷ ({{n6}} + {{d6}}) = {{i6}}',
          '{{n7}}/{{d7}}:  {{d7}} ÷ ({{n7}} + {{d7}}) = {{i7}}',
          '{{n8}}/{{d8}}:  {{d8}} ÷ ({{n8}} + {{d8}}) = {{i8}}'
        ] },
        { pln: 'One horse must win, so the true chances add up to exactly 100%. The implied chances don\'t.' },
        { term: '<dfn>The book</dfn> on a race: the implied chances of all its runners, added up. <strong>The overround</strong> is how far the book is above 100%.' },
        { box: 'example', tag: 'Worked example: the book on the invented race', body: [
          { table: { head: ['Price', 'Implied chance'], numeric: [1], rows: [
            ['{{n1}}/{{d1}}', '{{i1}}'], ['{{n2}}/{{d2}}', '{{i2}}'], ['{{n3}}/{{d3}}', '{{i3}}'], ['{{n4}}/{{d4}}', '{{i4}}'],
            ['{{n5}}/{{d5}}', '{{i5}}'], ['{{n6}}/{{d6}}', '{{i6}}'], ['{{n7}}/{{d7}}', '{{i7}}'], ['{{n8}}/{{d8}}', '{{i8}}'],
            ['Book (all eight added)', '<strong>{{book}}</strong>']
          ] } },
          { mb: [
            'Overround:  {{book}} − {{whole|pct0}} = {{over}}'
          ] },
          { pln: 'Each chance is worked out exactly and then shown to two places, so the shown figures can add to a hundredth either side of the book. The book is {{book}}: {{over}} more than a race can really hold.' }
        ] },
        { box: 'think', body: [
          '"Eight chances, and the first three alone are over seventy per cent. Add the rest and it comes out well over a hundred: that\'s the book."'
        ] },
        { recap: [
          'The book is every runner\'s implied chance added up.',
          'The true chances add up to 100%; the book on this race is {{book}}, an overround of {{over}}.'
        ] }
      ]
    },
    {
      title: 'What the overround costs',
      body: [
        'Suppose you staked on every runner, each stake chosen so that whichever horse wins you get {{pay|gbp}} back. A runner at a/b needs a stake of {{pay|gbp}} × b ÷ (a + b), to the penny.',
        { box: 'example', tag: 'Worked example: paid {{pay|gbp}} whichever wins', body: [
          { mb: [
            '{{n1}}/{{d1}}:  {{pay|gbp}} × {{d1}} ÷ ({{n1}} + {{d1}}) = {{s1}}',
            '{{n2}}/{{d2}}:  {{pay|gbp}} × {{d2}} ÷ ({{n2}} + {{d2}}) = {{s2}}',
            '{{n3}}/{{d3}}:  {{pay|gbp}} × {{d3}} ÷ ({{n3}} + {{d3}}) = {{s3}}',
            '{{n4}}/{{d4}}:  {{pay|gbp}} × {{d4}} ÷ ({{n4}} + {{d4}}) = {{s4}}',
            '{{n5}}/{{d5}}:  {{pay|gbp}} × {{d5}} ÷ ({{n5}} + {{d5}}) = {{s5}}',
            '{{n6}}/{{d6}}:  {{pay|gbp}} × {{d6}} ÷ ({{n6}} + {{d6}}) = {{s6}}',
            '{{n7}}/{{d7}}:  {{pay|gbp}} × {{d7}} ÷ ({{n7}} + {{d7}}) = {{s7}}',
            '{{n8}}/{{d8}}:  {{pay|gbp}} × {{d8}} ÷ ({{n8}} + {{d8}}) = {{s8}}',
            '',
            '1 and 2:  {{s1}} + {{s2}} = {{t12}}',
            '3 and 4:  {{s3}} + {{s4}} = {{t34}}',
            '5 and 6:  {{s5}} + {{s6}} = {{t56}}',
            '7 and 8:  {{s7}} + {{s8}} = {{t78}}',
            '1 to 4:  {{t12}} + {{t34}} = {{h1}}',
            '5 to 8:  {{t56}} + {{t78}} = {{h2}}',
            'Staked:  {{h1}} + {{h2}}',
            '  = <span class="hl">{{cost}}</span>',
            'Kept:  {{cost}} − {{pay|gbp}} = {{kept}}'
          ] },
          { pln: 'You stake {{cost}} to be sure of {{pay|gbp}}: {{pay|gbp}} times the book, to the penny. The {{kept}} is what the bookmaker keeps, whichever horse wins.' }
        ] },
        { box: 'think', body: [
          '"Each stake is the payout times that runner\'s implied chance, so all of them together are the payout times the book."'
        ] },
        { term: '<dfn>The margin</dfn>: the share of all the money staked that the bookmaker keeps when the stakes are spread this way.' },
        { mb: [
          'Margin:  {{kept}} ÷ {{cost}} = {{margin}}'
        ] },
        { pln: 'The overround, {{over}}, is measured against the payout; the margin, {{margin}}, against what is actually staked. They measure the same extra in two ways, and the margin is the overround divided by the book.' },
        { box: 'trap', tag: 'Trap question', body: [
          'The overround is {{over}}, so the bookmaker keeps {{over}} of every pound staked. Right?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: {{margin}}.</strong> The overround is measured against the {{pay|gbp}} paid out; the money staked is {{cost}}, and the bookmaker keeps {{kept}} of it.'
          ] } }
        ] },
        { recap: [
          'To be paid {{pay|gbp}} whichever runner wins costs {{cost}} here: the payout times the book.',
          'The margin, {{margin}}, is the share of the stakes the bookmaker keeps.'
        ] }
      ]
    },
    {
      title: 'Fair chances in proportion',
      body: [
        { term: '<dfn>A fair chance</dfn>: a runner\'s chance with the margin taken out, so that the chances of all the runners add up to 100%. Here it is taken out in proportion: each implied chance is divided by the book, which is the same as each runner\'s share of the stakes above.' },
        { mb: [
          '{{n1}}/{{d1}}:  {{s1}} ÷ {{cost}} = {{f1}}',
          '{{n2}}/{{d2}}:  {{s2}} ÷ {{cost}} = {{f2}}',
          '{{n3}}/{{d3}}:  {{s3}} ÷ {{cost}} = {{f3}}',
          '{{n4}}/{{d4}}:  {{s4}} ÷ {{cost}} = {{f4}}',
          '{{n5}}/{{d5}}:  {{s5}} ÷ {{cost}} = {{f5}}',
          '{{n6}}/{{d6}}:  {{s6}} ÷ {{cost}} = {{f6}}',
          '{{n7}}/{{d7}}:  {{s7}} ÷ {{cost}} = {{f7}}',
          '{{n8}}/{{d8}}:  {{s8}} ÷ {{cost}} = <span class="hl">{{f8}}</span>'
        ] },
        { pln: 'Every chance shrinks by the same proportion. The {{n8}}/{{d8}} shot\'s implied {{i8}} becomes {{f8}}: that answers the opening problem, going by these prices alone.' },
        { box: 'trap', tag: 'Trap question: what chance does {{n8}}/{{d8}} have?', body: [
          'The {{n8}}/{{d8}} price implies {{i8}}, so that is the horse\'s chance. Right?',
          { details: { summary: 'Show the answer', body: [
            '<strong>Only if the book were 100%.</strong> In this race the book is {{book}}, so in proportion the {{n8}}/{{d8}} shot\'s chance is {{f8}}, not {{i8}}.'
          ] } }
        ] },
        { wonder: {
          title: 'Is the margin really shared out in proportion?',
          body: [
            'Not always. Studies of racing markets have found a pattern called the favourite–longshot bias: in the betting one well-known study examined, longshots were overbet and favourites underbet, so the prices made longshots look likelier to win, and favourites less likely, than they turned out to be. That study concluded the pattern comes from bettors misjudging chances rather than from a love of risk. (Source: E. Snowberg and J. Wolfers, "Explaining the Favorite–Long Shot Bias: Is it Risk-Love or Misperceptions?", <em>Journal of Political Economy</em> 118(4), 2010, its abstract.)',
            'Taking the margin out in proportion ignores that. It is the simplest assumption, and this course uses it because the prices are the only information it has; it is not a claim about any real race.'
          ]
        } },
        { recap: [
          'A fair chance in proportion is the implied chance ÷ the book: each runner\'s share of the stakes that pay the same whichever wins.',
          'In the invented race the {{n8}}/{{d8}} shot\'s fair chance is {{f8}}; the favourite\'s is {{f1}}.',
          'Real markets can share the margin unevenly; proportion is an assumption.'
        ] }
      ]
    },
    {
      title: 'Bigger fields, bigger books',
      body: [
        'Prices come from a fixed ladder of fractions (…, 8/1, 9/1, 10/1, 11/1, …), so a price can\'t be any number. Suppose a runner\'s chance works out at a price of {{fairNum}}/{{fairDen}}, but the nearest ladder price is the shorter {{ladNum}}/{{ladDen}}. Measure what that does to the cost of being paid {{pay|gbp}}.',
        { box: 'example', tag: 'Worked example: one runner rounded to the ladder', body: [
          { mb: [
            '{{fairNum}}/{{fairDen}}:  {{pay|gbp}} × {{fairDen}} ÷ ({{fairNum}} + {{fairDen}})',
            '  = {{fairS}}',
            '{{ladNum}}/{{ladDen}}:  {{pay|gbp}} × {{ladDen}} ÷ ({{ladNum}} + {{ladDen}})',
            '  = {{ladS}}',
            'Added:  {{ladS}} − {{fairS}} = {{extra|gbpSigned}}',
            '',
            '{{small}} runners:  {{small}} × {{extra}} = {{smallAdd}}',
            '{{big}} runners:  {{big}} × {{extra}} = {{bigAdd}}'
          ] },
          { pln: 'Each runner shortened to the ladder adds about the same amount to the cost, so the same rounding on twice as many runners adds twice as much. That is arithmetic only: it says nothing about how any bookmaker sets prices.' }
        ] },
        { box: 'think', body: [
          '"Every runner rounded down to the ladder adds a little. More runners, more little bits."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'In the invented race, what is the overround?',
              verdict: '{{over}}.',
              a: 'The book is {{book}}. Overround: {{book}} − {{whole|pct0}} = {{over}}.',
              think: '"Add the eight chances, then take off a hundred."'
            },
            {
              q: 'What is the favourite\'s fair chance, in proportion?',
              assumes: ['pricesOnly'],
              verdict: '{{f1}}.',
              a: 'Its stake is {{s1}} of the {{cost}} staked: {{s1}} ÷ {{cost}} = {{f1}}.',
              think: '"Its share of the stakes that pay the same whichever wins."'
            },
            {
              q: 'To be paid {{pay|gbp}} whichever runner wins, how much does the bookmaker keep?',
              verdict: '{{kept}}.',
              a: 'Staked: {{cost}}. Kept: {{cost}} − {{pay|gbp}} = {{kept}}.',
              think: '"Everything staked, less what comes back."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'reading a runner\'s implied chance as its chance.', right: 'divide by the book first: {{i8}} becomes {{f8}}.' },
            { wrong: 'calling the overround, {{over}}, the bookmaker\'s share of the stakes.', right: 'the margin is the share kept: {{margin}}.' },
            { wrong: 'thinking a bigger field is a better deal because there are more horses to choose from.', right: 'more runners rounded to the ladder add more to the book.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Implied chance of a/b = b ÷ (a + b)',
            'Book = all implied chances, added',
            'Overround = book − {{whole|pct0}}',
            'Margin = overround ÷ book',
            'Fair chance = implied ÷ book',
            'To be paid P on any runner:',
            '  stake P × b ÷ (a + b) on each',
            '  P × book in all'
          ] }
        ] },
        { recap: [
          'Each runner rounded to the ladder adds to the book.',
          'Twice the runners, twice the rounding: {{bigAdd}} against {{smallAdd}} here.'
        ] }
      ]
    }
  ],

  tool: { name: 'rbook', intro: 'Type every runner\'s price; it gives the book, the overround, the margin and each runner\'s fair chance in proportion.' },

  practice: [
    { q: 'What chance does {{n2}}/{{d2}} imply?', answer: 'i2', explain: '{{d2}} ÷ ({{n2}} + {{d2}}) = {{i2}}.' },
    { q: 'The book on the invented race is {{book}}. What is the overround?', answer: 'over', explain: '{{book}} − {{whole|pct0}} = {{over}}.' },
    { q: 'To be paid {{pay|gbp}} whichever runner wins, you stake {{cost}} in all. What is the margin?', answer: 'margin', explain: 'Kept: {{cost}} − {{pay|gbp}} = {{kept}}. Margin: {{kept}} ÷ {{cost}} = {{margin}}.' },
    { q: 'What is the {{n8}}/{{d8}} shot\'s fair chance, in proportion?', assumes: ['pricesOnly'], answer: 'f8', explain: 'Its stake to be paid {{pay|gbp}} is {{s8}}, of {{cost}} in all: {{s8}} ÷ {{cost}} = {{f8}}.' },
    { q: 'What is the {{n3}}/{{d3}} runner\'s fair chance, in proportion?', assumes: ['pricesOnly'], answer: 'f3', explain: '{{s3}} ÷ {{cost}} = {{f3}}.' },
    { q: 'What stake on the {{n4}}/{{d4}} runner returns {{pay|gbp}} if it wins?', answer: 's4', explain: '{{pay|gbp}} × {{d4}} ÷ ({{n4}} + {{d4}}) = {{s4}}.' },
    { q: 'Do the fair chances in proportion add up to more than, exactly, or less than 100%?', options: ['More than 100%', 'Exactly 100%', 'Less than 100%'], answer: 'Exactly 100%', explain: 'Each is a runner\'s share of the same total stake, so together they come to the whole of it.' }
  ]
};
