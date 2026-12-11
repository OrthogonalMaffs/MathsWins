/* Sports Betting Maths, Module 4: Expected value.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/sports-betting/module-4/index.html; the format and the teaching
 * standard are in .claude/rules/lesson-standard.md. Numbers work as in
 * Module 1.
 *
 * The prices and the estimated chances are examples chosen for the
 * arithmetic. Nothing here says any real bet is worth making.
 */
'use strict';

var inputs = {
  stake: 10,
  // The match from Modules 1 to 3
  home: 2.10, draw: 3.40, away: 3.60,
  // Three estimates of the away win's chance
  myP: 0.30, friendP: 0.25, offP: 0.27,
  // An even-money estimate for Your turn
  halfP: 0.50,
  // Many bets at the market's own chances
  bets: 10,
  whole: 1
};

var results = {
  profitWin: { is: 'stake * (away - whole)', as: 'gbpAbs', sign: 'positive' },
  loseP: { is: 'whole - myP', as: 'pct0' },
  winPart: { is: 'myP * profitWin', as: 'gbpAbs', sign: 'positive' },
  losePart: { is: 'loseP * stake', as: 'gbpAbs', sign: 'positive' },
  myEV: { is: 'winPart - losePart', as: 'gbpSigned' },
  myPrice: { is: 'myP * away', as: 'dec3', sign: 'positive' },
  myEdge: { is: 'myPrice - whole', as: 'pct1' },
  friendEV: { is: 'stake * (friendP * away - whole)', as: 'gbpSigned', sign: 'negative' },
  offEV: { is: 'stake * (offP * away - whole)', as: 'gbpSigned' },
  breakEven: { is: 'whole / away', as: 'pct1' },
  drawBreak: { is: 'whole / draw', as: 'pct1' },
  homeEV: { is: 'stake * (halfP * home - whole)', as: 'gbpSigned' },
  // The market's own chance for the away win (in proportion, Module 3)
  book: { is: 'whole / home + whole / draw + whole / away', as: 'pct1' },
  aFair: { is: 'whole / away / book', as: 'pct1' },
  fairEV: { is: 'stake * (whole / book - whole)', as: 'gbpSigned' },
  fairBack: { is: 'aFair * away', as: 'gbpAbs', sign: 'positive' },
  margin: { is: '(book - whole) / book', as: 'pct1' },
  // Many bets
  staked: { is: 'bets * stake', as: 'gbp' },
  manyLoss: { is: 'staked * margin', as: 'gbpAbs', sign: 'positive' }
};

module.exports = {
  course: 'sports-betting',
  module: 4,
  title: 'Expected value',
  sub: 'Expected value and value betting: what a bet is worth on average, and why that depends on a chance you have to estimate.',
  description: 'Expected value of a bet, value betting, the break-even chance, why a value bet rests on your estimate, and what betting on everything costs.',
  next: 'Next: Module 5, where several bets are joined into one accumulator and the margin is charged again on every leg.',

  inputs: inputs,
  results: results,

  problem: [
    'The away win is priced <strong>{{away|dec2}}</strong>. You think it has a {{myP|pct0}} chance of happening. A friend thinks {{friendP|pct0}}.',
    'If you each stake {{stake|gbp}} on it, what is each bet worth? And what is it worth to someone who simply takes the market\'s own fair chance, from Module 3?',
    'Same price, same stake, three different answers. By the end of this module you\'ll see why, and why it matters so much whose chance is right. (The answer is in section 4.)'
  ],
  one: 'A bet\'s expected value is the chance of winning times what you win, minus the chance of losing times what you lose; it\'s only as good as the chance you put in.',
  outcomes: [
    'Work out the expected value of a bet from a price, a stake and a chance.',
    'Find the break-even chance of a price, and say when a bet is a value bet.',
    'Show that at the market\'s own fair chance, in proportion, every bet is worth minus the margin.',
    'Explain why a value bet rests on an estimate, and what a small error in it does.'
  ],
  why: 'Every bet has a price and a chance. The price is printed; the chance isn\'t. Expected value is how the two combine into one number, and it shows exactly how much rests on the chance.',

  sections: [
    {
      title: 'What a bet is worth on average',
      body: [
        { term: '<dfn>Expected value</dfn> (EV): what a bet makes or loses on average, per bet, if it were placed many times at the same price with the same chance of winning.' },
        { box: 'met', body: [
          'A fair coin pays you £1 for heads and takes £1 for tails. Half the time you\'re up £1, half the time you\'re down £1, so on average, over many tosses, you make nothing: the expected value is £0. Where the comparison stops: you know a coin\'s chance exactly; a match\'s you have to estimate.'
        ] },
        { box: 'example', tag: 'Worked example: your estimate', body: [
          'A {{stake|gbp}} bet on the away win at {{away|dec2}}, which you think has a {{myP|pct0}} chance.',
          { mb: [
            'Profit if it wins:',
            '  {{stake|gbp}} × ({{away|dec2}} − {{whole}}) = {{profitWin}}',
            'Chance it loses:',
            '  {{whole|pct0}} − {{myP|pct0}} = {{loseP}}',
            '',
            'Win:   {{myP|pct0}} × {{profitWin}} = {{winPart}}',
            'Lose:  {{loseP}} × {{stake|gbp}} = {{losePart}}',
            'EV:  {{winPart}} − {{losePart}} = <span class="hl">{{myEV}}</span>'
          ] },
          { pln: 'Three times in ten it wins {{profitWin}}; seven times in ten it loses the {{stake|gbp}}. On average that\'s {{myEV}} a bet.' }
        ] },
        'The same sum in one step: multiply the chance by the price, take away 1, and multiply by the stake.',
        { mb: [
          'EV = stake × (chance × price − {{whole}})',
          '',
          '{{myP|pct0}} × {{away|dec2}} = {{myPrice}}',
          'Per £1 staked:  {{myPrice}} − {{whole}} = {{myEdge}}'
        ] },
        { pln: 'Chance times price is what each £1 staked comes back as on average: {{myPrice|gbpAbs}}. Take away the £1 and what\'s left is the expected profit per £1, {{myEdge}} of the stake.' },
        { term: '<dfn>The edge</dfn>: a bet\'s expected value per £1 staked: chance × price − 1. Positive means the bet makes money on average; negative means it loses.' },
        { recap: [
          'Expected value: the chance of winning times the profit, minus the chance of losing times the stake.',
          'In one step: stake × (chance × price − 1). The part in brackets is the edge.'
        ] }
      ]
    },
    {
      title: 'Value',
      body: [
        'A bet makes money on average exactly when chance × price is more than 1: that is, when the chance is bigger than {{whole}} ÷ price, the price\'s implied probability.',
        { term: '<dfn>The break-even chance</dfn>: the chance at which a bet\'s expected value is exactly zero. It\'s the price\'s implied probability.' },
        { term: '<dfn>A value bet</dfn>: a bet whose expected value is positive, because the chance you put on the result is bigger than the price\'s break-even chance.' },
        { mb: [
          'Break-even at {{away|dec2}}:',
          '  {{whole}} ÷ {{away|dec2}} = <span class="hl">{{breakEven}}</span>',
          '',
          'You:     {{myP|pct0}} &gt; {{breakEven}}: value',
          'Friend:  {{friendP|pct0}} &lt; {{breakEven}}: not value'
        ] },
        { pln: 'At {{away|dec2}} a bet breaks even if it wins {{breakEven}} of the time. Your {{myP|pct0}} is above that, so to you it\'s a value bet; your friend\'s {{friendP|pct0}} is below it.' },
        { mb: [
          'Friend:',
          '  {{stake|gbp}} × ({{friendP|pct0}} × {{away|dec2}} − {{whole}})',
          '  = <span class="hl">{{friendEV}}</span>'
        ] },
        { pln: 'To your friend, the same {{stake|gbp}} bet loses {{friendEV|gbpAbs}} on average. A bet isn\'t value or not value on its own: it depends on the chance you give it.' },
        'Now give the bet the market\'s own chance: the away win\'s fair probability from Module 3, with the overround taken out in proportion.',
        { mb: [
          'Fair chance × price:',
          '  ({{whole}} ÷ price ÷ book) × price',
          '  = {{whole}} ÷ book',
          '',
          'EV:  {{stake|gbp}} × ({{whole}} ÷ {{book|pct2}} − {{whole}})',
          '  = <span class="hl">{{fairEV}}</span>'
        ] },
        { pln: 'The price cancels out. At the market\'s own fair chance ({{aFair}}), each £1 comes back as {{fairBack}} on average whichever result you back, so the bet is worth minus the margin: {{fairEV}} on {{stake|gbp}}, {{margin}} of the stake. That\'s what "in proportion" assumes.' },
        { box: 'rule', tag: 'The rule: value needs a better chance than the market\'s', body: [
          'Take the market\'s own chances, in proportion, and every bet is worth minus the margin. Where the favourite–longshot bias holds, that\'s an average: bets on long prices lose more than the margin and bets on short prices less (Module 3). Either way, a chance of your own only finds value if it\'s closer to the truth than the market\'s; if it isn\'t, a bet that looks like value is just an error in your estimate. Module 11 is about how you\'d know.'
        ] },
        { recap: [
          'The break-even chance is the price\'s implied probability.',
          'A value bet is one where your chance is above the break-even chance.',
          'At the market\'s own fair chance, in proportion, every bet is worth minus the margin.'
        ] }
      ]
    },
    {
      title: 'Estimates and errors',
      body: [
        'The price is exact; the chance is an estimate. Small errors in it matter when the gap between your chance and the break-even chance is only a few points, as it is here.',
        { mb: [
          'Break-even: {{breakEven}}',
          'Your estimate: {{myP|pct0}} → {{myEV}}',
          'If the truth is {{offP|pct0}}:',
          '  {{stake|gbp}} × ({{offP|pct0}} × {{away|dec2}} − {{whole}})',
          '  = <span class="hl">{{offEV}}</span>'
        ] },
        { pln: 'An estimate three points too high turns a bet worth {{myEV}} into one worth {{offEV}}. The same price, the same stake; only the chance moved.' },
        { box: 'trap', tag: 'Trap question', body: [
          'Your away bet won. So it was a value bet. Right?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> Value is about the chance and the price before the match, not the result after it. A bet at {{away|dec2}} that truly had a {{friendP|pct0}} chance was worth {{friendEV}} even on the day it won; a value bet still loses most of the time if its chance is below 50%.'
          ] } }
        ] },
        'The same arithmetic explains the cost of betting on everything. Take {{bets}} bets of {{stake|gbp}} at the market\'s own chances:',
        { mb: [
          'Staked:  {{bets}} × {{stake|gbp}} = {{staked}}',
          'Lost on average:',
          '  {{staked}} × {{margin|pct2}} = <span class="hl">{{manyLoss}}</span>'
        ] },
        { pln: 'At the market\'s own chances, in proportion, each bet adds the margin to the bill. More bets don\'t spread the cost; they multiply it.' },
        { wonder: {
          title: 'If the expected value is negative, why do people win?',
          body: [
            'Because expected value is an average over many bets, and any one bet either wins or loses. A bet worth {{fairEV}} on average still wins {{aFair}} of the time and pays {{profitWin}} when it does. Over a few bets, luck swamps the margin. Over hundreds, the margin shows. Module 11 works out how many bets it takes before a record says anything.'
          ]
        } },
        { box: 'one', body: ['EV = stake × (chance × price − 1). It\'s only as good as the chance, and at the market\'s own chance, in proportion, it\'s minus the margin.'] },
        { recap: [
          'When your chance is only a few points above break-even, a small error in it can flip the bet.',
          'Winning doesn\'t make a bet a value bet, and losing doesn\'t make it a bad one.',
          'At the market\'s own chances, in proportion, each bet costs the margin on average.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'You, {{myP|pct0}}:',
            '  {{stake|gbp}} × ({{myP|pct0}} × {{away|dec2}} − {{whole}}) = {{myEV}}',
            'Friend, {{friendP|pct0}}:',
            '  {{stake|gbp}} × ({{friendP|pct0}} × {{away|dec2}} − {{whole}})',
            '  = {{friendEV}}',
            'Market, {{aFair}}:',
            '  {{stake|gbp}} × ({{whole}} ÷ {{book|pct2}} − {{whole}})',
            '  = <span class="hl">{{fairEV}}</span>'
          ] },
          { pln: 'The same bet is worth {{myEV}}, {{friendEV}} or {{fairEV}} depending on whose chance is right. The market\'s answer, in proportion, is minus the margin. Yours is only right if your estimate is better than the market\'s, and the market is built from many people\'s estimates and a great deal of money.' }
        ] },
        { box: 'think', body: [
          '"Thirty per cent of three-sixty is one-oh-eight: eight per cent up, eighty pence on a tenner. Twenty-five per cent is ninety: ten per cent down. And the market\'s own chance gives the margin back, about minus forty-six pence."'
        ] },
        'None of this says whether to place a bet. It says what a bet is worth if a given chance is right, which is the question every later module builds on.',
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'You stake {{stake|gbp}} at {{home|dec2}} on a result you think has a {{halfP|pct0}} chance. What is the expected value?',
              verdict: '{{homeEV}}.',
              a: '{{stake|gbp}} × ({{halfP|pct0}} × {{home|dec2}} − {{whole}}) = {{homeEV}}.',
              think: '"Half of two-ten is one-oh-five: five per cent up. Fifty pence on a tenner."'
            },
            {
              q: 'What chance must the draw at {{draw|dec2}} have for a bet on it to break even?',
              verdict: '{{drawBreak}}.',
              a: 'The break-even chance is the implied probability: {{whole}} ÷ {{draw|dec2}} = {{drawBreak}}.',
              think: '"One over three point four: a bit under thirty per cent."'
            },
            {
              q: 'Your friend stakes {{stake|gbp}} on the away win at {{away|dec2}}, giving it a {{friendP|pct0}} chance. What is the bet worth to them?',
              verdict: '{{friendEV}}.',
              a: '{{stake|gbp}} × ({{friendP|pct0}} × {{away|dec2}} − {{whole}}) = {{friendEV}}.',
              think: '"A quarter of three-sixty is ninety pence back per pound: ten per cent down."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'a bet that won was a value bet.', right: 'value is the chance and the price before the event; the result says almost nothing on its own.' },
            { wrong: 'a long price is value because it pays a lot.', right: 'it\'s value only if the chance is above {{whole}} ÷ price.' },
            { wrong: 'trusting a value bet a point or two above break-even.', right: 'a small error in the chance can make it a losing bet: {{myEV}} became {{offEV}} here.' },
            { wrong: 'more bets spread the cost.', right: 'at the market\'s own chances, in proportion, each bet costs the margin: {{manyLoss}} on {{staked}} here.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'EV = chance × profit',
            '     − ({{whole}} − chance) × stake',
            '   = stake × (chance × price − {{whole}})',
            'Edge = chance × price − {{whole}}',
            '',
            'Break-even chance = {{whole}} ÷ price',
            'Value: your chance above that',
            '',
            'At the market\'s fair chance,',
            'in proportion:',
            '  EV = −margin × stake'
          ] }
        ] },
        { recap: [
          'EV = stake × (chance × price − 1); value means a chance above 1 ÷ price.',
          'At the market\'s own chance, in proportion, every bet is worth minus the margin.',
          'The opening problem: {{myEV}} to you, {{friendEV}} to your friend, {{fairEV}} at the market\'s chance.'
        ] }
      ]
    }
  ],

  practice: [
    { q: 'You stake {{stake|gbp}} at {{away|dec2}} on a result you give a {{myP|pct0}} chance. What is the expected value?', answer: 'myEV', explain: '{{stake|gbp}} × ({{myP|pct0}} × {{away|dec2}} − {{whole}}) = {{myEV}}.' },
    { q: 'What chance does a bet at {{away|dec2}} need to break even?', answer: 'breakEven', explain: '{{whole}} ÷ {{away|dec2}} = {{breakEven}}.' },
    { q: 'You give the away win at {{away|dec2}} a {{friendP|pct0}} chance. Is it a value bet?', options: ['Yes', 'No'], answer: 'No', explain: '{{friendP|pct0}} is below the break-even chance, {{breakEven}}: the expected value of {{stake|gbp}} is {{friendEV}}.' },
    { q: 'What profit does a winning {{stake|gbp}} bet at {{away|dec2}} make?', answer: 'profitWin', explain: '{{stake|gbp}} × ({{away|dec2}} − {{whole}}) = {{profitWin}}.' },
    { q: 'At the market\'s own fair chance for the away win ({{aFair}}, with the book at {{book|pct2}}), what is a {{stake|gbp}} bet at {{away|dec2}} worth?', answer: 'fairEV', explain: 'Fair chance × price = {{whole}} ÷ book, so: {{stake|gbp}} × ({{whole}} ÷ {{book|pct2}} − {{whole}}) = {{fairEV}}, minus the margin.' },
    { q: 'You stake {{stake|gbp}} at {{home|dec2}} on a result you give a {{halfP|pct0}} chance. What is the expected value?', answer: 'homeEV', explain: '{{stake|gbp}} × ({{halfP|pct0}} × {{home|dec2}} − {{whole}}) = {{homeEV}}.' },
    { q: 'Your bet at {{away|dec2}} won. What does that tell you about whether it was a value bet?', options: ['Very little on its own', 'It was a value bet', 'It was not a value bet'], answer: 'Very little on its own', explain: 'Value is the chance and the price before the event. A bet with a {{friendP|pct0}} chance at {{away|dec2}} was worth {{friendEV}} whether or not it won.' }
  ]
};
