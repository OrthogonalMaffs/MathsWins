/* Poker School, Module 7: Bet Sizing.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/poker/module-7/index.html; the format and the teaching standard are
 * in .claude/rules/lesson-standard.md.
 *
 * Every number is arithmetic on the inputs. The call rates in the value-bet
 * example (call*) are assumptions for illustration, and the lesson says so.
 */
'use strict';

var inputs = {
  pot: 60, whole: 1,
  thirdB: 20, halfB: 30, twoThirdB: 40, potB: 60, overB: 120,
  callHalf: 0.6, callPot: 0.35, callOver: 0.15,
  // Your turn
  q1pot: 80, q1bet: 40, q3pot: 100, q3bet: 50
};

function needs(b) { return b + ' / (pot + ' + b + ' + ' + b + ')'; }
function folds(b) { return b + ' / (pot + ' + b + ')'; }

var results = {
  thirdNeed: { is: needs('thirdB'), as: 'pct1' },
  halfNeed: { is: needs('halfB'), as: 'pct1' },
  twoThirdNeed: { is: needs('twoThirdB'), as: 'pct1' },
  potNeed: { is: needs('potB'), as: 'pct1' },
  overNeed: { is: needs('overB'), as: 'pct1' },
  thirdFold: { is: folds('thirdB'), as: 'pct1' },
  halfFold: { is: folds('halfB'), as: 'pct1' },
  twoThirdFold: { is: folds('twoThirdB'), as: 'pct1' },
  potFold: { is: folds('potB'), as: 'pct1' },
  overFold: { is: folds('overB'), as: 'pct1' },
  potFinal: { is: 'pot + potB + potB', as: 'gbp' },
  potWin: { is: 'pot + potB', as: 'gbp' },
  // Balance
  valuePerBluffPot: { is: '(pot + potB) / potB', as: 'int' },
  valuePerBluffHalf: { is: '(pot + halfB) / halfB', as: 'int' },
  valuePerBluffThird: { is: '(pot + thirdB) / thirdB', as: 'int' },
  // Value bets
  evHalf: { is: 'callHalf * halfB', as: 'gbpAbs', sign: 'positive' },
  evPot: { is: 'callPot * potB', as: 'gbpAbs', sign: 'positive' },
  evOver: { is: 'callOver * overB', as: 'gbpAbs', sign: 'positive' },
  // Your turn
  q1need: { is: 'q1bet / (q1pot + q1bet + q1bet)', as: 'pct1' },
  q1final: { is: 'q1pot + q1bet + q1bet', as: 'gbp' },
  q3fold: { is: 'q3bet / (q3pot + q3bet)', as: 'pct1' },
  q3need: { is: 'q3bet / (q3pot + q3bet + q3bet)', as: 'pct1' },
  q3final: { is: 'q3pot + q3bet + q3bet', as: 'gbp' },
  q3win: { is: 'q3pot + q3bet', as: 'gbp' },
  // Practice set
  p7third: { is: '30 / (90 + 30 + 30)', as: 'pct1' },
  p7over: { is: '100 / (50 + 100 + 100)', as: 'pct1' },
  p7fold: { is: '45 / (90 + 45)', as: 'pct1' },
  p7foldOver: { is: '150 / (100 + 150)', as: 'pct1' },
  p7small: { is: '0.5 * 40', as: 'gbpAbs', sign: 'positive' },
  p7big: { is: '0.3 * 80', as: 'gbpAbs', sign: 'positive' },
  p7value: { is: '0.45 * 50', as: 'gbpAbs', sign: 'positive' }
};

module.exports = {
  course: 'poker',
  module: 7,
  title: 'Bet sizing',
  sub: 'What each size of bet asks of your opponent, and of you.',
  description: 'Poker bet sizing worked out: the price a bet gives a caller, how often a bluff must work, balanced value and bluffs, and sizing value bets.',
  next: 'Next: Module 8, where you estimate how a particular opponent plays, and how much a few hands can really tell you.',

  inputs: inputs,
  results: results,

  hands: {},

  problem: [
    'Last card dealt. There\'s {{pot|gbp}} in the middle and your opponent bets {{potB|gbp}}, the size of the pot.',
    'Your hand beats a bluff and nothing else. Assume their bet is either a hand that beats you or a bluff, with no hands in between.',
    'How often must they be bluffing for a call to break even? Many players say "half the time: it\'s a pot-sized bet". By the end of this module you\'ll work it out exactly, and see why the answer isn\'t a half. (It\'s in section 4.)'
  ],
  one: 'Every bet sets two prices: how often a caller must win, and how often a bluff must make them fold. They\'re different numbers, and both follow from the size.',
  outcomes: [
    'Work out the share of the time a caller must win, for any bet size.',
    'Work out how often a bluff of any size must succeed.',
    'Say what mix of strong hands and bluffs makes a bet impossible to exploit.',
    'Compare value bets of different sizes when you know roughly how often they\'re called.'
  ],
  why: 'Players pick bet sizes from habit. Each size has an exact price, and knowing it tells you when to call, when to bluff and how much to bet.',

  sections: [
    {
      title: 'Two prices for one bet',
      body: [
        { term: '<dfn>A value bet</dfn>: a bet made with a hand you expect to be best, hoping a worse hand calls.' },
        { term: '<dfn>A bluff</dfn>: a bet made with a hand that will probably lose if called, hoping a better hand folds.' },
        'Say there\'s a pot and someone bets. Two people are doing arithmetic:',
        { mb: [
          'Caller needs to win',
          '  = bet ÷ (pot + bet + bet)',
          'Pot bet:  {{potB|gbp}} ÷ {{potFinal}} = {{potNeed}}',
          '',
          'Bluff must work',
          '  = bet ÷ (pot + bet)',
          'Pot bet:  {{potB|gbp}} ÷ {{potWin}} = {{potFold}}'
        ] },
        { pln: 'The caller risks the bet to win the pot, the bet and their own call back. The bluffer risks the bet to win only the pot already there.' },
        'With a {{pot|gbp}} pot:',
        { table: {
          head: ['Bet', 'Size', 'Caller must win', 'Bluff must work'],
          numeric: [1, 2, 3],
          rows: [
            ['A third of the pot', '{{thirdB|gbp}}', '{{thirdNeed}}', '{{thirdFold}}'],
            ['Half the pot', '{{halfB|gbp}}', '{{halfNeed}}', '{{halfFold}}'],
            ['Two-thirds', '{{twoThirdB|gbp}}', '{{twoThirdNeed}}', '{{twoThirdFold}}'],
            ['The pot', '{{potB|gbp}}', '{{potNeed}}', '{{potFold}}'],
            ['Twice the pot', '{{overB|gbp}}', '{{overNeed}}', '{{overFold}}']
          ]
        } },
        { box: 'trap', tag: 'Trap question: a pot-sized bet, a fifty-fifty call?', body: [
          'A chart says that facing a pot-sized bet you need to win half the time to call. Is that right?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: {{potNeed}}.</strong> You call {{potB|gbp}} into a pot that will then be {{potFinal}}, so you need {{potB|gbp}} out of {{potFinal}}. The 50% is how often the <em>bettor\'s bluff</em> must work, a different question. Charts that mix the two columns up are common.'
          ] } }
        ] },
        { recap: [
          'Caller needs bet ÷ (pot + 2 × bet). Bluff needs bet ÷ (pot + bet).',
          'Pot-sized bet: caller {{potNeed}}, bluff {{potFold}}.',
          'Bigger bets ask more of both.'
        ] }
      ]
    },
    {
      title: 'Balancing value bets and bluffs',
      body: [
        { term: '<dfn>Polarised</dfn>: a set of bets made only with very strong hands and bluffs, nothing in the middle.' },
        'Suppose a player\'s bets are polarised and you hold a hand that only beats their bluffs. Calling breaks even exactly when the share of bluffs among their bets equals the price you need:',
        { mb: [
          'Pot-sized bet:',
          '  bluffs = {{potNeed}} of bets',
          '  = {{valuePerBluffPot}} value bets per bluff',
          'Half-pot bet:',
          '  bluffs = {{halfNeed}} of bets',
          '  = {{valuePerBluffHalf}} value bets per bluff'
        ] },
        { pln: 'Bet the pot with two strong hands for every bluff, and a caller can\'t gain by calling or by folding. Bluff more and they should always call; bluff less and they should always fold.' },
        { box: 'met', body: [
          'A penalty taker choosing a side. If they always go left, the keeper always dives left. Mixing sides in the right proportion means the keeper can\'t gain by guessing. Where the analogy stops: in poker the right mix comes straight from the bet size.'
        ] },
        { wonder: {
          title: 'So should I always bet with exactly that mix?',
          body: [
            'Against a strong opponent who would punish any lean, that mix protects you. Against a player who calls too much or folds too much, you earn more by leaning the other way: that\'s Module 8. Why the balanced mix is the starting point is Module 9.'
          ]
        } },
        { recap: [
          'Polarised bets: strong hands and bluffs only.',
          'Bluffs should make up bet ÷ (pot + 2 × bet) of them.',
          'Pot-sized: {{valuePerBluffPot}} to 1. Half-pot: {{valuePerBluffHalf}} to 1. A third: {{valuePerBluffThird}} to 1.'
        ] }
      ]
    },
    {
      title: 'Sizing a value bet',
      body: [
        'With a strong hand you want to be called. A bigger bet wins more when it\'s called, but it\'s called less often.',
        { box: 'example', tag: 'Worked example: which size earns most?', body: [
          'Assume you win whenever you\'re called, your opponent never raises, and they call a half-pot bet {{callHalf|pct0}} of the time, a pot-sized bet {{callPot|pct0}} and twice the pot {{callOver|pct0}}.',
          { mb: [
            'Half:   {{callHalf|pct0}} × {{halfB|gbp}} = {{evHalf}}',
            'Pot:    {{callPot|pct0}} × {{potB|gbp}} = {{evPot}}',
            'Twice:  {{callOver|pct0}} × {{overB|gbp}} = {{evOver}}'
          ] },
          { pln: 'Here the pot-sized bet earns most on average. Change how often they call and the answer changes: the best size depends on the opponent, not on a rule.' }
        ] },
        { box: 'think', body: [
          '"How often will they call each size? Multiply by the bet. Pick the biggest number. If I don\'t know how they call, I don\'t know the best size yet."'
        ] },
        { why: 'the same hand earns different amounts at different sizes. In this example the best size earns about a sixth more than the worst, on average, and small differences add up over many hands.' },
        { recap: [
          'Value bet earns (how often called) × bet, on these assumptions.',
          'Bigger isn\'t always better: it\'s called less.',
          'The best size depends on how this opponent calls.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'You call:   {{potB|gbp}}',
            'Pot after:  {{pot|gbp}} + {{potB|gbp}} + {{potB|gbp}} = {{potFinal}}',
            'You need:   {{potB|gbp}} ÷ {{potFinal}}',
            '  = <span class="hl">{{potNeed}}</span>'
          ] },
          { pln: 'You need them to be bluffing one time in three, not one time in two. If they bluff more often than that, call.' }
        ] },
        { box: 'think', body: [
          '"Pot-sized bet: I call one to win two. One in three. Do they bluff that often here? If I think so, call."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'Your opponent bets {{q1bet|gbp}} into {{q1pot|gbp}}. How often must you win to call?',
              assumes: ['lastCard'],
              verdict: '{{q1need}}.',
              a: '{{q1bet|gbp}} ÷ ({{q1pot|gbp}} + {{q1bet|gbp}} + {{q1bet|gbp}}) = {{q1bet|gbp}} ÷ {{q1final}} = {{q1need}}.',
              think: '"Half pot: I pay one to win three. One in four."'
            },
            {
              q: 'You want to bet the pot. How many bluffs should you have for every strong hand?',
              assumes: ['lastCard', 'polarised'],
              verdict: 'One bluff for every {{valuePerBluffPot}} strong hands.',
              a: 'Bluffs should be {{potNeed}} of your bets: one in three, so {{valuePerBluffPot}} strong hands per bluff.',
              think: '"Pot bet gives the caller one-in-three odds, so one in three of my bets can be bluffs."'
            },
            {
              q: 'You bluff {{q3bet|gbp}} into {{q3pot|gbp}}. How often must it work, and what does a caller need?',
              assumes: ['lastCard', 'loseWhenCalled'],
              verdict: 'Bluff {{q3fold}}; caller {{q3need}}.',
              a: 'Bluff: {{q3bet|gbp}} ÷ {{q3win}} = {{q3fold}}. Caller: {{q3bet|gbp}} ÷ {{q3final}} = {{q3need}}.',
              think: '"Half pot: a third for me, a quarter for them."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: '"pot-sized bet, I need 50% to call."', right: 'bet ÷ (pot + 2 × bet): {{potNeed}}.' },
            { wrong: 'mixing up the two prices.', right: 'caller: bet ÷ (pot + 2 × bet). Bluff: bet ÷ (pot + bet).' },
            { wrong: 'bluffing as often with big bets as small ones.', right: 'bigger bets need more folds: twice the pot needs {{overFold}}.' },
            { wrong: '"always bet big with a big hand."', right: 'value = how often called × bet. Bigger is called less.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Caller needs:',
            '  bet ÷ (pot + bet + bet)',
            'Bluff must work:',
            '  bet ÷ (pot + bet)',
            'Balanced bluffs = caller needs',
            '  pot bet {{valuePerBluffPot}} : {{whole}}, half pot {{valuePerBluffHalf}} : {{whole}}',
            'Value bet earns:',
            '  how often called × bet'
          ] }
        ] },
        { recap: [
          'Each bet sets two prices, from its size alone.',
          'Facing a pot-sized bet you need {{potNeed}}, not a half.',
          'Balance bluffs to the caller\'s price; size value bets to how often you\'re called.'
        ] }
      ]
    }
  ],
  practice: [
    { q: 'The pot is £90 and your opponent bets £30. What share of the time must you win to call?', assumes: ['lastCard'], answer: 'p7third', explain: '£30 ÷ (£90 + £30 + £30) = {{p7third}}.' },
    { q: 'The pot is £50 and your opponent bets £100. What share of the time must you win to call?', assumes: ['lastCard'], answer: 'p7over', explain: '£100 ÷ (£50 + £100 + £100) = {{p7over}}.' },
    { q: 'You bluff £45 into a £90 pot. How often must they fold for it to break even?', assumes: ['loseWhenCalled'], answer: 'p7fold', explain: '£45 ÷ (£90 + £45) = {{p7fold}}.' },
    { q: 'You bluff £150 into a £100 pot. How often must they fold?', assumes: ['loseWhenCalled'], answer: 'p7foldOver', explain: '£150 ÷ (£100 + £150) = {{p7foldOver}}.' },
    { q: 'You bet {{halfB|gbp}} into {{pot|gbp}}. How many value bets should you have for each bluff, so that calling and folding are worth the same to your opponent?', assumes: ['lastCard', 'polarised'], answer: 'valuePerBluffHalf', explain: '({{pot|gbp}} + {{halfB|gbp}}) ÷ {{halfB|gbp}} = {{valuePerBluffHalf}} value bets per bluff.' },
    { q: 'They call a £40 bet half the time and an £80 bet 30% of the time. Which bet earns more on average?', assumes: ['neverRaises', 'winWhenCalled'], options: ['The £40 bet', 'The £80 bet'], answer: 'The £80 bet', explain: '0.5 × £40 = {{p7small}}. 0.3 × £80 = {{p7big}}. The bigger bet is called less often but earns more.' },
    { q: 'They call a £50 bet 45% of the time. What does the bet earn on average?', assumes: ['neverRaises', 'winWhenCalled'], answer: 'p7value', explain: '0.45 × £50 = {{p7value}}.' }
  ]
};
