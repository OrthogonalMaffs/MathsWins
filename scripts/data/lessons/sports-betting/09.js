/* Sports Betting Maths, Module 9: Asian handicaps.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/sports-betting/module-9/index.html; the format and the teaching
 * standard are in .claude/rules/lesson-standard.md. Numbers work as in
 * Module 1.
 *
 * The match is Module 6's: the same expected goals. Goal differences are added
 * up to 10 goals a side; the chance left beyond that is below one in a million
 * at these averages. The bookmaker's price is an example chosen for the
 * arithmetic.
 */
'use strict';

var MOST = 10;
// The chance of exactly k goals at average rate `rate`, as a formula: e^(−rate) × rate^k ÷ k!
function goals(k, rate) {
  var f = 'exp(0 - ' + rate + ')', fact = 1;
  for (var i = 1; i <= k; i++) { f += ' * ' + rate; fact *= i; }
  return '(' + f + (fact > 1 ? ' / ' + fact : '') + ')';
}
// The chance the home side's goals minus the away side's is d.
function diff(d) {
  var terms = [];
  for (var a = 0; a <= MOST; a++) if (a + d >= 0 && a + d <= MOST) terms.push(goals(a + d, 'lh') + ' * ' + goals(a, 'la'));
  return '(' + terms.join(' + ') + ')';
}
function diffs(keep) {
  var t = [];
  for (var d = -MOST; d <= MOST; d++) if (keep(d)) t.push(diff(d));
  return t.join(' + ');
}

var inputs = {
  // Module 6's expected goals
  lh: 1.620, la: 0.968,
  // A bookmaker's price for the home side at −0.75, and a stake
  price: 2.05, stake: 10,
  two: 2,
  whole: 1
};

var results = {
  // The home side's winning margin
  by2: { is: diffs(function (d) { return d >= 2; }), as: 'pct1' },
  by1: { is: diff(1), as: 'pct1' },
  level: { is: diff(0), as: 'pct1' },
  behind: { is: diffs(function (d) { return d < 0; }), as: 'pct1' },
  win: { is: 'by2 + by1', as: 'pct1' },
  // Level ball (0): draw no bet
  lbFair: { is: '(whole - level) / win', as: 'dec2' },
  winFair: { is: 'whole / win', as: 'dec2' },
  // −1: wins by 2 or more; by exactly 1 is a push
  m1Fair: { is: '(whole - by1) / by2', as: 'dec2' },
  // −0.75: half at −0.5, half at −1
  qWon: { is: '(win + by2) / two', as: 'pct2' },
  qPush: { is: 'by1 / two', as: 'pct2' },
  qLost: { is: 'whole - qWon - qPush', as: 'pct2' },
  qFair: { is: '(whole - qPush) / qWon', as: 'dec2' },
  // Settling £10 at −0.75 and 2.05
  halfStake: { is: 'stake / two', as: 'gbpAbs', sign: 'positive' },
  backBy2: { is: 'stake * price', as: 'gbpAbs', sign: 'positive' },
  backBy1: { is: 'stake / two * price + stake / two', as: 'gbpAbs', sign: 'positive' },
  // Value on the model's chances, per £1
  ev: { is: 'qWon * price + qPush - whole', as: 'gbpSigned', sign: 'negative' },
  // +0.5: win or draw
  plusHalf: { is: 'whole - behind', as: 'pct1' },
  plusHalfFair: { is: 'whole / plusHalf', as: 'dec2' },
  // Your turn: the away side at +0.75 is the other side of −0.75
  awayQLost: { is: 'qWon', as: 'pct2' }
};

module.exports = {
  course: 'sports-betting',
  module: 9,
  title: 'Asian handicaps',
  sub: 'Asian handicap betting: handicaps that take the draw away, whole lines that give your stake back, and quarter lines that split it in two.',
  description: 'Asian handicap maths: level ball, half, whole and quarter lines, how each is settled, and fair prices from the goal difference.',
  next: 'Next: Module 10, on staking: how much of a bankroll to put on a bet, why the Kelly stake is the most, and how long losing runs get.',

  inputs: inputs,
  results: results,

  problem: [
    'Module 6\'s match: the home side is expected to score {{lh|dec3}} goals, the away side {{la|dec3}}.',
    'A bookmaker offers the home side at a handicap of <strong>−0.75</strong>, at a price of <strong>{{price|dec2}}</strong>. You stake {{stake|gbp}}. What comes back if the home side wins by one? And on the model\'s chances, what is each £1 worth on average?',
    'A quarter-goal handicap can\'t be settled as one bet. (The answer is in section 4.)'
  ],
  one: 'An Asian handicap adds goals to one side before the result is settled; a whole-goal line can push and give the stake back, and a quarter line is two half-stakes on the lines either side.',
  outcomes: [
    'Settle a bet at a level-ball, half-goal, whole-goal or quarter-goal handicap for any final score.',
    'Work out the chance of winning, pushing and losing from the goal difference.',
    'Work out a fair price for any line, including a quarter line.',
    'Value an Asian handicap price against the model\'s chances.'
  ],
  why: 'Asian handicaps are a common football market, and the quarter lines confuse people about what they\'ve won. Settling them is mechanical once you see the rule; pricing them needs the goal difference, which Module 6\'s grid gives.',

  sections: [
    {
      title: 'Taking the draw away',
      body: [
        { term: '<dfn>Asian handicap</dfn>: a bet on one side with goals added to or taken from its score before the bet is settled. A handicap of −1 means the side\'s score counts one goal less; +1 means one goal more.' },
        { term: '<dfn>A push</dfn>: a result where, after the handicap, the two sides are level; the stake comes back and nothing is won or lost.' },
        'Everything depends on the home side\'s winning margin, its goals minus the away side\'s. Module 6\'s grid gives it:',
        { mb: [
          'Home margin, λ {{lh|dec3}} and {{la|dec3}}:',
          'Wins by 2 or more:  {{by2}}',
          'Wins by exactly 1:  {{by1}}',
          'Draw:               {{level}}',
          'Loses:              {{behind}}'
        ] },
        { pln: 'The home side wins {{win}} of the time: by two or more {{by2}}, by exactly one {{by1}}.' },
        { term: '<dfn>Level ball</dfn> (a handicap of 0): a bet that wins if the side wins and pushes if the match is drawn. It\'s also sold as "draw no bet".' },
        { mb: [
          'Level ball, home:',
          '  win {{win}}, push {{level}}',
          'Fair price = ({{whole}} − push) ÷ win',
          '  ({{whole}} − {{level|pct2}}) ÷ {{win|pct2}}',
          '  = <span class="hl">{{lbFair}}</span>'
        ] },
        { pln: 'At the fair price, £1 comes back as £1 on average. The win pays the price, the push returns the stake: win × price + push = 1, so price = (1 − push) ÷ win. With the draw returned, the fair price falls from {{winFair}} for the plain win to {{lbFair}}.' },
        { box: 'met', body: [
          'A half-goal handicap is something you already know. The home side at −0.5 can\'t push: it wins only if the home side wins, so it\'s the plain home win, fair price {{winFair}}. At +0.5 it wins on a home win or a draw, {{plusHalf}} of the time, fair price {{plusHalfFair}}.'
        ] },
        { recap: [
          'Add the handicap to the side\'s goals; ahead wins, level pushes, behind loses.',
          'Fair price = (1 − push) ÷ win.'
        ] }
      ]
    },
    {
      title: 'Whole-goal lines',
      body: [
        'At −1, the home side has to win by two to win the bet. Winning by exactly one leaves it level after the handicap: a push.',
        { mb: [
          'Home −1:',
          '  win {{by2}}, push {{by1}}',
          'Fair price:',
          '  ({{whole}} − {{by1|pct2}}) ÷ {{by2|pct2}}',
          '  = <span class="hl">{{m1Fair}}</span>'
        ] },
        { pln: 'Only wins by two or more pay; a one-goal win gives the stake back. That\'s why −1 is priced well above the plain win: {{m1Fair}} against {{winFair}}.' },
        { box: 'trap', tag: 'Trap question', body: [
          'At −1, a one-goal home win loses the bet. Right?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> After the handicap the score is level, so it\'s a push: the stake comes back. Only at −1.5 does a one-goal win lose.'
          ] } }
        ] },
        { recap: [
          'A whole-goal line can push; a half-goal line can\'t.',
          'Price it with the same rule: (1 − push) ÷ win.'
        ] }
      ]
    },
    {
      title: 'Quarter lines',
      body: [
        { term: '<dfn>A quarter line</dfn> (such as −0.25, −0.75 or +1.25): the stake is split in half, one half on the half-goal or whole-goal line a quarter below, the other on the line a quarter above. Each half is settled on its own.' },
        'Home −0.75 is half the stake at −0.5 and half at −1.',
        { mb: [
          '{{stake|gbp}} at −0.75, price {{price|dec2}}:',
          'Wins by 2+: both halves win',
          '  {{stake|gbp}} × {{price|dec2}} = {{backBy2}}',
          'Wins by 1: half wins, half pushes',
          '  {{stake|gbp}} ÷ {{two}} × {{price|dec2}} + {{stake|gbp}} ÷ {{two}}',
          '  = <span class="hl">{{backBy1}}</span>',
          'Draw or loses: both halves lose'
        ] },
        { pln: 'A one-goal win pays {{halfStake}} at {{price|dec2}} on the −0.5 half and gives {{halfStake}} back on the −1 half: {{backBy1}} in all, sometimes called a half win.' },
        'Its chances are the two halves\' chances, each counted at half weight:',
        { mb: [
          'Won:',
          '  ({{win|pct2}} + {{by2|pct2}}) ÷ {{two}} = {{qWon}}',
          'Pushed:  {{by1|pct2}} ÷ {{two}} = {{qPush}}',
          'Lost:    {{qLost}}',
          'Fair price:',
          '  ({{whole}} − {{qPush|pct2}}) ÷ {{qWon|pct2}}',
          '  = <span class="hl">{{qFair}}</span>'
        ] },
        { pln: 'The −0.5 half wins {{win}} of the time and the −1 half {{by2}}; on average {{qWon}} of the stake wins and {{qPush}} comes back. The fair price, {{qFair}}, sits between the two lines\' fair prices, {{winFair}} and {{m1Fair}}.' },
        { box: 'one', body: ['Settle each part of the stake on its own line: ahead after the handicap wins, level pushes, behind loses. A fair price is where the wins and pushes bring £1 back on average.'] },
        { recap: [
          'A quarter line is half the stake on each neighbouring line.',
          'A one-goal win at −0.75 is half won, half pushed.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'One-goal home win:',
            '  {{stake|gbp}} ÷ {{two}} × {{price|dec2}} + {{stake|gbp}} ÷ {{two}}',
            '  = {{backBy1}}',
            '',
            'Per £1, on the model\'s chances:',
            '  {{qWon|pct2}} × {{price|dec2}} + {{qPush|pct2}} − £{{whole}}',
            '  = <span class="hl">{{ev}}</span>'
          ] },
          { pln: 'A one-goal win brings back {{backBy1}}. On the model\'s chances each £1 loses about {{ev|gbpAbs}} on average at {{price|dec2}}, against a fair price of {{qFair}}. As in Modules 4 and 7, that compares the price with this model; it doesn\'t show which is right.' }
        ] },
        { box: 'think', body: [
          '"Half on the plain win, half needing two goals. Two-oh-five against a fair two-seventeen: a bit short."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'You back the home side at −1 and it wins 2–1. What happens to the stake?',
              verdict: 'It comes back: a push.',
              a: 'A one-goal win minus one goal is level, so the stake is returned and nothing is won or lost.',
              think: '"Two minus one is one; take the handicap\'s goal off and it\'s level."'
            },
            {
              q: 'What fair price does the model give the home side at level ball?',
              verdict: '{{lbFair}}.',
              a: '({{whole}} − {{level|pct2}}) ÷ {{win|pct2}} = {{lbFair}}.',
              think: '"Take the draw out of the top line: three-quarters over a bit more than half."'
            },
            {
              q: 'The away side at +0.75 is the other side of home −0.75. What share of its stake loses, on the model\'s chances?',
              verdict: '{{awayQLost}}.',
              a: 'It loses exactly where home −0.75 wins: {{awayQLost}}. The pushes are the same on both sides.',
              think: '"Same match, same line, other side."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'treating a one-goal win at −1 as a loss.', right: 'it\'s a push: the stake comes back.' },
            { wrong: 'settling a quarter line as one bet.', right: 'split the stake; each half is settled on its own line.' },
            { wrong: 'pricing level ball as 1 ÷ the win chance.', right: 'the push returns the stake: (1 − push) ÷ win.' },
            { wrong: 'adding the handicap to the wrong side.', right: 'it\'s added to the side you back.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Add the handicap to your side:',
            '  ahead wins, level pushes,',
            '  behind loses',
            'Quarter line: half the stake',
            '  on each neighbouring line',
            '',
            'Fair price = ({{whole}} − push) ÷ win',
            '  (shares of the stake)'
          ] }
        ] },
        { recap: [
          'Half lines can\'t push; whole lines can; quarter lines split the stake.',
          'Fair price = (1 − push) ÷ win, with the chances from the goal difference.',
          'The opening problem: {{backBy1}} back on a one-goal win; {{ev}} per £1 on the model\'s chances.'
        ] }
      ]
    }
  ],

  tool: { name: 'asian', intro: 'Type the handicap, the price and your stake; it settles the bet for every winning margin from −3 to +3. With each side\'s expected goals, it also gives the model\'s chances and fair price.' },

  practice: [
    { q: 'What is the chance the home side wins by exactly one goal?', answer: 'by1', explain: 'The goal difference of one: {{by1}}.' },
    { q: 'What fair price does the model give the home side at −1?', answer: 'm1Fair', explain: '({{whole}} − {{by1|pct2}}) ÷ {{by2|pct2}} = {{m1Fair}}.' },
    { q: 'You stake {{stake|gbp}} on the home side at −0.75 and a price of {{price|dec2}}. It wins by one. How much comes back?', answer: 'backBy1', explain: '{{stake|gbp}} ÷ {{two}} × {{price|dec2}} + {{stake|gbp}} ÷ {{two}} = {{backBy1}}.' },
    { q: 'At −0.75, what share of the stake wins on average?', answer: 'qWon', explain: '({{win|pct2}} + {{by2|pct2}}) ÷ {{two}} = {{qWon}}.' },
    { q: 'What fair price does the model give the home side at −0.75?', answer: 'qFair', explain: '({{whole}} − {{qPush|pct2}}) ÷ {{qWon|pct2}} = {{qFair}}.' },
    { q: 'What is the chance the home side at +0.5 wins?', answer: 'plusHalf', explain: 'A home win or a draw: {{whole|pct0}} − {{behind|pct2}} = {{plusHalf}}.' },
    { q: 'You back the home side at −0.25 and the match is drawn. What happens?', options: ['Half the stake is lost and half comes back', 'All the stake comes back', 'All the stake is lost'], answer: 'Half the stake is lost and half comes back', explain: '−0.25 is half at 0, which pushes on a draw, and half at −0.5, which loses.' }
  ]
};
