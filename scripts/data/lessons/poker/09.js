/* Poker School, Module 9: GTO Fundamentals.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/poker/module-9/index.html; the format and the teaching standard are
 * in .claude/rules/lesson-standard.md.
 *
 * Every number is arithmetic on the inputs. The bluffing rates of the two
 * unbalanced opponents (bluffs*) are assumptions for illustration, and the
 * lesson says so.
 */
'use strict';

var inputs = {
  pot: 60, potB: 60, thirdB: 20, halfB: 30, twoThirdB: 40, overB: 120, whole: 1,
  bluffCombos: 1, valueCombos: 2,
  bluffsHigh: 0.5, bluffsLow: 0.1,
  // Your turn
  q1pot: 100, q1bet: 50, q2pot: 90, q2bet: 30
};

var results = {
  potWin: { is: 'pot + potB', as: 'gbp' },
  potFinal: { is: 'pot + potB + potB', as: 'gbp' },
  bluffShare: { is: 'potB / (pot + potB + potB)', as: 'pct1' },
  allCombos: { is: 'bluffCombos + valueCombos', as: 'int' },
  callWin: { is: 'bluffCombos * (pot + potB)', as: 'gbp' },
  callLose: { is: 'valueCombos * potB', as: 'gbp' },
  callEv: { is: '(bluffCombos * (pot + potB) - valueCombos * potB) / (bluffCombos + valueCombos)', as: 'gbp' },
  // Minimum defence
  mdfThird: { is: 'pot / (pot + thirdB)', as: 'pct1' },
  mdfHalf: { is: 'pot / (pot + halfB)', as: 'pct1' },
  mdfTwoThird: { is: 'pot / (pot + twoThirdB)', as: 'pct1' },
  mdfPot: { is: 'pot / (pot + potB)', as: 'pct1' },
  mdfOver: { is: 'pot / (pot + overB)', as: 'pct1' },
  foldMaxPot: { is: 'potB / (pot + potB)', as: 'pct1' },
  // Exploiting unbalanced bettors
  evHigh: { is: 'bluffsHigh * (pot + potB) - (1 - bluffsHigh) * potB', as: 'gbpSigned', sign: 'positive' },
  evLow: { is: 'bluffsLow * (pot + potB) - (1 - bluffsLow) * potB', as: 'gbpSigned', sign: 'negative' },
  valueHigh: { is: '1 - bluffsHigh', as: 'dec3' },
  valueLow: { is: '1 - bluffsLow', as: 'dec3' },
  // Your turn
  q1mdf: { is: 'q1pot / (q1pot + q1bet)', as: 'pct1' },
  q1bluffs: { is: 'q1bet / (q1pot + q1bet + q1bet)', as: 'pct1' },
  q1final: { is: 'q1pot + q1bet + q1bet', as: 'gbp' },
  q1win: { is: 'q1pot + q1bet', as: 'gbp' },
  q2mdf: { is: 'q2pot / (q2pot + q2bet)', as: 'pct1' },
  q2win: { is: 'q2pot + q2bet', as: 'gbp' },
  // Practice set
  p9third: { is: '30 / (90 + 30 + 30)', as: 'pct1' },
  p9over: { is: '200 / (100 + 200 + 200)', as: 'pct1' },
  p9mdfSmall: { is: '100 / (100 + 25)', as: 'pct1' },
  p9mdfOver: { is: '100 / (100 + 150)', as: 'pct1' },
  p9evHigh: { is: '0.4 * (60 + 60) - 0.6 * 60', as: 'gbpSigned' },
  p9evLow: { is: '0.2 * (60 + 60) - 0.8 * 60', as: 'gbpSigned' }
};

module.exports = {
  course: 'poker',
  module: 9,
  title: 'GTO fundamentals',
  sub: 'The balanced strategy no opponent can beat, and why it\'s only a starting point.',
  description: 'Game theory optimal poker explained with arithmetic: balanced bluffing, minimum defence frequency, and when to leave balance to exploit.',
  next: 'Next: Module 10, where tournament prizes make chips worth something other than their face value.',

  inputs: inputs,
  results: results,

  hands: {},

  problem: [
    'Last card dealt, {{pot|gbp}} in the middle. You bet the pot, {{potB|gbp}}, whenever you hold the best hand.',
    'Your opponent is strong and watches everything you do. If you only ever bet good hands, they\'ll fold every time you bet. If you bluff a lot, they\'ll call every time.',
    'Assume your bets are either the best hand or a bluff, nothing in between. How often should you bluff so they can\'t gain whatever they do? Most players say "now and then" or "about half". By the end of this module you\'ll have the exact share, and see what it costs a caller who guesses wrong. (It\'s in section 4.)'
  ],
  one: 'A balanced strategy mixes bluffs and value bets, and calls and folds, in exactly the proportions the bet size sets, so no opponent can profit by adjusting to it.',
  outcomes: [
    'Explain what "unexploitable" means, and what it doesn\'t promise.',
    'Work out the balanced share of bluffs for any bet size, and check it leaves a caller nothing to gain.',
    'Work out how often you must defend against a bet so that bluffing you can\'t pay.',
    'Say when to leave the balanced strategy to exploit an opponent.'
  ],
  why: 'Against a player you can\'t read yet, balance is the strategy that can\'t be punished. Knowing exactly where balance lies also tells you how far an opponent has strayed from it.',

  sections: [
    {
      title: 'A strategy that can\'t be beaten',
      body: [
        { box: 'met', body: [
          'Rock, paper, scissors. Pick each one a third of the time, at random, and no opponent can beat you on average, whatever they do. But you can\'t beat them either: against someone who always plays rock, the random third still only breaks even. Where the analogy stops: in poker, unlike this game, balance can still win against opponents who make other mistakes.'
        ] },
        { term: '<dfn>Exploit</dfn>: to change your play to profit from an opponent\'s predictable mistake.' },
        { term: '<dfn>GTO</dfn> (game theory optimal): a strategy that can\'t be exploited. Whatever the opponent does, they can\'t do better than break even against its choices.' },
        { box: 'trap', tag: 'Trap question: does GTO win the most?', body: [
          'If GTO is the "optimal" strategy, surely it makes the most money?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> It\'s optimal against an opponent who also plays perfectly: it protects you from being exploited. Against a player with clear mistakes, exploiting them earns more. "Optimal" means unbeatable, not most profitable.'
          ] } }
        ] },
        { recap: [
          'GTO can\'t be exploited: no counter-strategy beats it.',
          'It doesn\'t maximise profit against weak opponents.',
          'Exploiting means leaving balance to punish a mistake.'
        ] }
      ]
    },
    {
      title: 'Balanced bluffing',
      body: [
        { term: '<dfn>Indifferent</dfn>: when two choices have the same expected value, so a player can\'t gain by picking one over the other.' },
        'You bet the pot, {{potB|gbp}} into {{pot|gbp}}. A caller holding a hand that only beats bluffs risks {{potB|gbp}} to win {{potWin}}. So they need to win {{bluffShare}} of the time. Make exactly that share of your bets bluffs:',
        { box: 'example', tag: 'Worked example: checking the balance', body: [
          'Say you bet with {{valueCombos}} strong hands for every {{bluffCombos}} bluff. A caller wins {{callWin}} against the bluff and loses {{potB|gbp}} to each strong hand:',
          { mb: [
            'Bluffs:  {{bluffCombos}} of {{allCombos}}',
            'Calling, per bet you make:',
            '  = ({{callWin}} − {{callLose}}) ÷ {{allCombos}}',
            '  = <span class="hl">{{callEv}}</span>'
          ] },
          { pln: 'Calling earns nothing and folding earns nothing: the caller is indifferent. Whatever they do, they can\'t gain.' }
        ] },
        { box: 'one', body: ['Balanced bluffs = bet ÷ (pot + 2 × bet): the same share the caller needs to win.'] },
        { recap: [
          'Bluffs should be bet ÷ (pot + 2 × bet) of your bets.',
          'For a pot-sized bet that\'s {{bluffShare}}: one bluff for every two strong hands.',
          'Then calling and folding are worth the same to your opponent.'
        ] }
      ]
    },
    {
      title: 'Defending against bets',
      body: [
        { term: '<dfn>Minimum defence frequency</dfn> (MDF): the share of hands you must call or raise with, facing a bet, so that a bluff with any two cards can\'t make money.' },
        'A bluff pays when you fold more often than bet ÷ (pot + bet). So you must keep going with at least the rest:',
        { mb: [
          'MDF = pot ÷ (pot + bet)',
          'Pot bet:  {{pot|gbp}} ÷ {{potWin}} = {{mdfPot}}'
        ] },
        { pln: 'Facing a pot-sized bet, continue with at least half your hands, or any bluff they make shows a profit.' },
        { table: {
          head: ['Bet faced', 'Size', 'Continue with at least'],
          numeric: [1, 2],
          rows: [
            ['A third of the pot', '{{thirdB|gbp}}', '{{mdfThird}}'],
            ['Half the pot', '{{halfB|gbp}}', '{{mdfHalf}}'],
            ['Two-thirds', '{{twoThirdB|gbp}}', '{{mdfTwoThird}}'],
            ['The pot', '{{potB|gbp}}', '{{mdfPot}}'],
            ['Twice the pot', '{{overB|gbp}}', '{{mdfOver}}']
          ]
        } },
        { box: 'trap', tag: 'Trap question: must I call that often with any hand?', body: [
          'Facing a pot-sized bet, MDF is {{mdfPot}}. Does that mean you should call half the time, whatever you hold?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> MDF is about your whole range: keep going with your best {{mdfPot}} of hands and fold the rest. And it only protects you against an opponent who might be bluffing in balance. Against a player who never bluffs, fold more; against one who bluffs too much, call more.'
          ] } }
        ] },
        { recap: [
          'MDF = pot ÷ (pot + bet): the least you can continue with.',
          'Fold more than that and any bluff profits.',
          'It\'s about your range, and it assumes the bettor could be balanced.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Caller risks:  {{potB|gbp}}',
            'To win:        {{potWin}}',
            'Bluffs:  {{potB|gbp}} ÷ {{potFinal}}',
            '  = <span class="hl">{{bluffShare}}</span>'
          ] },
          { pln: 'Bluff with one bet in three. Then your opponent gains nothing by calling more or folding more.' }
        ] },
        'Now see what balance gives up. Assume one opponent bluffs half their pot-sized bets and another a tenth, and you hold a hand that only beats bluffs:',
        { box: 'example', tag: 'Worked example: leaving balance to exploit', body: [
          { mb: [
            'Bluffs {{bluffsHigh|pct0}}: call',
            '  {{bluffsHigh|dec3}} × {{potWin}} − {{valueHigh}} × {{potB|gbp}}',
            '  = {{evHigh}}',
            'Bluffs {{bluffsLow|pct0}}: call',
            '  {{bluffsLow|dec3}} × {{potWin}} − {{valueLow}} × {{potB|gbp}}',
            '  = {{evLow}}'
          ] },
          { pln: 'Against the over-bluffer, calling wins {{evHigh|gbpAbs}} a time; against the under-bluffer it loses {{evLow|gbpAbs}}. A balanced player would call or fold at random here. Knowing their mistake, you always call one and always fold against the other.' }
        ] },
        { box: 'think', body: [
          '"Do I know how this player bluffs? If not, play balanced and I can\'t be hurt. If I\'ve seen enough to trust a lean, move away from balance, towards calling the bluffers and folding to the honest ones."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'You bet {{q1bet|gbp}} into {{q1pot|gbp}}. What share of these bets should be bluffs to be balanced?',
              assumes: ['lastCard', 'polarised'],
              verdict: '{{q1bluffs}}.',
              a: '{{q1bet|gbp}} ÷ ({{q1pot|gbp}} + {{q1bet|gbp}} + {{q1bet|gbp}}) = {{q1bet|gbp}} ÷ {{q1final}} = {{q1bluffs}}: three strong hands per bluff.',
              think: '"Half pot: the caller pays one to win three, so one bet in four can be a bluff."'
            },
            {
              q: 'Facing {{q1bet|gbp}} into {{q1pot|gbp}}, what\'s the least you must continue with?',
              assumes: ['lastCard'],
              verdict: '{{q1mdf}}.',
              a: '{{q1pot|gbp}} ÷ ({{q1pot|gbp}} + {{q1bet|gbp}}) = {{q1pot|gbp}} ÷ {{q1win}} = {{q1mdf}}.',
              think: '"Pot over pot plus bet: a hundred over a hundred and fifty, two-thirds."'
            },
            {
              q: 'Facing {{q2bet|gbp}} into {{q2pot|gbp}}, what\'s the least you must continue with?',
              assumes: ['lastCard'],
              verdict: '{{q2mdf}}.',
              a: '{{q2pot|gbp}} ÷ {{q2win}} = {{q2mdf}}.',
              think: '"A third-pot bet: continue with three-quarters."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: '"GTO wins the most against everyone."', right: 'it can\'t be beaten; exploiting a weak player wins more.' },
            { wrong: 'bluffing half your pot-sized bets.', right: 'balanced is one in three: bet ÷ (pot + 2 × bet).' },
            { wrong: 'calling MDF\'s share with any hand.', right: 'continue with your best {{mdfPot}} of hands against a pot bet; fold the rest.' },
            { wrong: 'defending by MDF against a player who never bluffs.', right: 'MDF guards against balance; against honest bettors, fold more.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Balanced bluffs:',
            '  bet ÷ (pot + bet + bet)',
            'Minimum defence:',
            '  pot ÷ (pot + bet)',
            'Pot bet: bluff {{bluffShare}},',
            '  defend {{mdfPot}}',
            'Unknown opponent: balance',
            'Known mistake: exploit it'
          ] }
        ] },
        { recap: [
          'GTO can\'t be beaten, but it doesn\'t punish mistakes.',
          'Balanced pot-sized betting bluffs {{bluffShare}}; defending needs at least {{mdfPot}}.',
          'Leave balance only for a mistake you trust.'
        ] }
      ]
    }
  ],
  practice: [
    { q: 'You bet £30 into £90. What share of your bets should be bluffs, so your opponent gains nothing by calling or folding?', assumes: ['lastCard', 'polarised'], answer: 'p9third', explain: '£30 ÷ (£90 + £30 + £30) = {{p9third}}.' },
    { q: 'You bet £200 into £100. What share of your bets should be bluffs?', assumes: ['lastCard', 'polarised'], answer: 'p9over', explain: '£200 ÷ (£100 + £200 + £200) = {{p9over}}. A bigger bet can carry more bluffs.' },
    { q: 'Your opponent bets £25 into £100, and any bluff they make loses when you continue. What share of your hands must you continue with, so a bluff with any two cards can\'t profit?', assumes: ['lastCard'], answer: 'p9mdfSmall', explain: '£100 ÷ (£100 + £25) = {{p9mdfSmall}}.' },
    { q: 'The same spot, but they bet £150 into £100. What share of your hands must you continue with?', assumes: ['lastCard'], answer: 'p9mdfOver', explain: '£100 ÷ (£100 + £150) = {{p9mdfOver}}.' },
    { q: 'The pot is £60 and your opponent bets £60. Your hand beats a bluff and nothing else. They are bluffing 40% of the time. What does calling make on average?', assumes: ['lastCard'], answer: 'p9evHigh', explain: '0.4 × £120 − 0.6 × £60 = £48 − £36 = {{p9evHigh}}.' },
    { q: 'The same bet and the same hand, against a player who bluffs only 20% of the time. What does calling make on average?', assumes: ['lastCard'], answer: 'p9evLow', explain: '0.2 × £120 − 0.8 × £60 = £24 − £48 = {{p9evLow}}.' },
    { q: 'Is the balanced strategy the one that wins the most against a player who makes clear mistakes?', options: ['Yes', 'No'], answer: 'No', explain: 'It can\'t be beaten, but it doesn\'t punish mistakes either. Against a player who folds too much, bluffing more than the balanced share earns more.' }
  ]
};
