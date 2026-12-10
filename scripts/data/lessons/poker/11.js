/* Poker School, Module 11: Combinatorics and Hand Counting.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/poker/module-11/index.html; the format and the teaching standard are
 * in .claude/rules/lesson-standard.md.
 *
 * Every number is counting. Each count is built from the cards left of each
 * rank or suit, so a changed example changes every answer that uses it.
 */
'use strict';

var inputs = {
  deck: 52, suits: 4, ranks: 13, half: 2, whole: 1, none: 0,
  // Board removal: K♠ 7♦ 2♣
  boardK: 1, boardSeven: 1,
  // Blockers and board: you hold A♥ K♥ on Q♠ J♦ 3♣
  heldAce: 1, heldKing: 1,
  // River: you hold A♥ K♥; board K♠ 7♠ 7♦ 2♣ 9♥ (two spades on the flop, so
  // the spade bluffs are flush draws that missed)
  rvKingsGone: 2, rvSevensGone: 2, rvNinesGone: 1, rvTwosGone: 1,
  bluffQJ: 1, bluffJT: 1, bluffT8: 1, bluffAQ: 1, bluffAJ: 1, bluffAT: 1,
  potBet: 100, pot: 100,
  // Practice
  pFlushSpadesGone: 5, pKingsGone: 3, pJacksGone: 1
};

function pairsFrom(left) { return '(' + left + ') * (' + left + ' - 1) / half'; }

var results = {
  pair: { is: pairsFrom('suits'), as: 'int' },
  suited: { is: 'suits', as: 'int' },
  offsuit: { is: 'suits * suits - suits', as: 'int' },
  unpaired: { is: 'suits * suits', as: 'int' },
  deals: { is: 'deck * (deck - 1) / half', as: 'count' },
  // Board removal
  kLeft: { is: 'suits - boardK', as: 'int' },
  sevenLeft: { is: 'suits - boardSeven', as: 'int' },
  kkBoard: { is: pairsFrom('suits - boardK'), as: 'int' },
  k7Board: { is: '(suits - boardK) * (suits - boardSeven)', as: 'int' },
  k7sBoard: { is: 'suits - boardK - boardSeven', as: 'int' },
  k7oBoard: { is: '(suits - boardK) * (suits - boardSeven) - (suits - boardK - boardSeven)', as: 'int' },
  // Your blockers
  aLeft: { is: 'suits - heldAce', as: 'int' },
  kLeftHeld: { is: 'suits - heldKing', as: 'int' },
  akHeld: { is: '(suits - heldAce) * (suits - heldKing)', as: 'int' },
  akCut: { is: 'suits * suits - (suits - heldAce) * (suits - heldKing)', as: 'int' },
  akCutPct: { is: '(suits * suits - (suits - heldAce) * (suits - heldKing)) / (suits * suits)', as: 'pct1' },
  // River count
  rvK: { is: 'suits - rvKingsGone', as: 'int' },
  rv7: { is: 'suits - rvSevensGone', as: 'int' },
  rv9: { is: 'suits - rvNinesGone', as: 'int' },
  rv2: { is: 'suits - rvTwosGone', as: 'int' },
  v77: { is: pairsFrom('suits - rvSevensGone'), as: 'int' },
  vK7: { is: '(suits - rvKingsGone) * (suits - rvSevensGone)', as: 'int' },
  v99: { is: pairsFrom('suits - rvNinesGone'), as: 'int' },
  v22: { is: pairsFrom('suits - rvTwosGone'), as: 'int' },
  vK9: { is: '(suits - rvKingsGone) * (suits - rvNinesGone)', as: 'int' },
  value: { is: pairsFrom('suits - rvSevensGone') + ' + (suits - rvKingsGone) * (suits - rvSevensGone) + ' + pairsFrom('suits - rvNinesGone') + ' + ' + pairsFrom('suits - rvTwosGone') + ' + (suits - rvKingsGone) * (suits - rvNinesGone)', as: 'int' },
  bluffs: { is: 'bluffQJ + bluffJT + bluffT8 + bluffAQ + bluffAJ + bluffAT', as: 'int' },
  betting: { is: pairsFrom('suits - rvSevensGone') + ' + (suits - rvKingsGone) * (suits - rvSevensGone) + ' + pairsFrom('suits - rvNinesGone') + ' + ' + pairsFrom('suits - rvTwosGone') + ' + (suits - rvKingsGone) * (suits - rvNinesGone) + bluffQJ + bluffJT + bluffT8 + bluffAQ + bluffAJ + bluffAT', as: 'int' },
  bluffShare: { is: '(bluffQJ + bluffJT + bluffT8 + bluffAQ + bluffAJ + bluffAT) / (' + pairsFrom('suits - rvSevensGone') + ' + (suits - rvKingsGone) * (suits - rvSevensGone) + ' + pairsFrom('suits - rvNinesGone') + ' + ' + pairsFrom('suits - rvTwosGone') + ' + (suits - rvKingsGone) * (suits - rvNinesGone) + bluffQJ + bluffJT + bluffT8 + bluffAQ + bluffAJ + bluffAT)', as: 'pct1' },
  need: { is: 'potBet / (pot + potBet + potBet)', as: 'pct1' },
  cmp: { is: '(bluffQJ + bluffJT + bluffT8 + bluffAQ + bluffAJ + bluffAT) / (' + pairsFrom('suits - rvSevensGone') + ' + (suits - rvKingsGone) * (suits - rvSevensGone) + ' + pairsFrom('suits - rvNinesGone') + ' + ' + pairsFrom('suits - rvTwosGone') + ' + (suits - rvKingsGone) * (suits - rvNinesGone) + bluffQJ + bluffJT + bluffT8 + bluffAQ + bluffAJ + bluffAT) > potBet / (pot + potBet + potBet)', as: 'cmp' },
  verdict: { is: '(bluffQJ + bluffJT + bluffT8 + bluffAQ + bluffAJ + bluffAT) / (' + pairsFrom('suits - rvSevensGone') + ' + (suits - rvKingsGone) * (suits - rvSevensGone) + ' + pairsFrom('suits - rvNinesGone') + ' + ' + pairsFrom('suits - rvTwosGone') + ' + (suits - rvKingsGone) * (suits - rvNinesGone) + bluffQJ + bluffJT + bluffT8 + bluffAQ + bluffAJ + bluffAT) > potBet / (pot + potBet + potBet)', as: 'callFold' },
  // Practice answers
  pAA1: { is: pairsFrom('suits - 1'), as: 'int' },
  pJJ2: { is: pairsFrom('suits - 2'), as: 'int' },
  pNone: { is: pairsFrom('suits - 3'), as: 'int' },
  pAKboard: { is: '(suits - 1) * (suits - 1)', as: 'int' },
  pKQs: { is: 'suits - 2', as: 'int' },
  pKJ: { is: '(suits - pKingsGone) * (suits - pJacksGone)', as: 'int' },
  pSpades: { is: '(ranks - pFlushSpadesGone) * (ranks - pFlushSpadesGone - 1) / half', as: 'int' },
  pSpadesLeft: { is: 'ranks - pFlushSpadesGone', as: 'int' },
  pT9: { is: '(suits - 1) * (suits - 1)', as: 'int' },
  pJT: { is: 'suits * (suits - 1)', as: 'int' },
  p87s: { is: 'suits', as: 'int' },
  pAA0: { is: pairsFrom('suits - 3'), as: 'int' }
};

module.exports = {
  course: 'poker',
  module: 11,
  title: 'Combinatorics',
  sub: 'Counting exactly how many ways an opponent can hold each hand, once the cards you can see are taken out.',
  description: 'Poker combinatorics worked through: combinations of every hand, how the board and your own cards remove them, and counting value hands against bluffs.',
  next: 'Next: Module 12, where short stacks turn every decision into all-in or fold, and the arithmetic of a shove.',

  inputs: inputs,
  results: results,

  hands: {
    board1: { hole: [], board: ['Ks', '7d', '2c'] },
    river: { hole: ['Ah', 'Kh'], board: ['Ks', '7s', '7d', '2c', '9h'] }
  },

  problem: [
    'Last card dealt. You hold ace-king, and you have two pair: kings and sevens, ace kicker.',
    { felt: { hand: 'river' } },
    'Your opponent bets the pot. Assume that when they bet like this they hold one of these: a hand that beats you (77, K7, 99, 22 or K9), or a missed spade draw (Q♠J♠, J♠T♠, T♠8♠, A♠Q♠, A♠J♠ or A♠T♠), and nothing else.',
    'Call or fold? "They could be bluffing" isn\'t an answer: by the end of this module you\'ll count exactly how often they are. (It\'s in section 4.)'
  ],
  one: 'Count the ways each hand can be dealt, take away the cards you can see, and compare the hands that beat you with the ones that don\'t.',
  outcomes: [
    'Count the combinations of any hand before the flop.',
    'Take away combinations the board makes impossible.',
    'Take away combinations your own cards make impossible.',
    'Count value hands against bluffs, and decide whether a call pays.'
  ],
  why: 'A guess like "they probably have it" can\'t be checked. A count can, and it\'s the basis of every range decision in the rest of the course.',

  sections: [
    {
      title: 'Counting combinations',
      body: [
        { term: '<dfn>A combination</dfn> (combo): one particular pair of cards. [[Ah]][[Kd]] is one combination of ace-king.' },
        'Each kind of hand can be dealt a fixed number of ways:',
        { mb: [
          'Pair:     {{suits}} × ({{suits}} − {{whole}}) ÷ {{half}} = {{pair}}',
          'Suited:   one per suit = {{suited}}',
          'Offsuit:  {{suits}} × {{suits}} − {{suits}} = {{offsuit}}',
          'All deals:',
          '  = {{deck}} × ({{deck}} − {{whole}}) ÷ {{half}}',
          '  = {{deals}}'
        ] },
        { pln: 'A pair has {{pair}} combinations, an unpaired hand {{unpaired}} ({{suited}} suited and {{offsuit}} offsuit), out of {{deals}} deals in all.' },
        { recap: [
          'Pair {{pair}}, suited {{suited}}, offsuit {{offsuit}}, any unpaired hand {{unpaired}}.',
          'A pair\'s count is left × (left − 1) ÷ 2; an unpaired hand\'s is first rank left × second rank left.',
          'There are {{deals}} two-card deals.'
        ] }
      ]
    },
    {
      title: 'What the board removes',
      body: [
        { term: '<dfn>Card removal</dfn>: a card you can see can\'t be in anyone\'s hand, so every combination that needs it is gone.' },
        { box: 'example', tag: 'Worked example: one king on the flop', body: [
          { felt: { rows: [[{ label: 'Board', cards: ['Ks', '7d', '2c'] }]] } },
          'Three kings and three sevens are left.',
          { mb: [
            'KK:   {{kLeft}} × ({{kLeft}} − {{whole}}) ÷ {{half}} = {{kkBoard}}',
            'K7:   {{kLeft}} × {{sevenLeft}} = {{k7Board}}',
            'K7 suited:   {{k7sBoard}}',
            'K7 offsuit:  {{k7Board}} − {{k7sBoard}} = {{k7oBoard}}'
          ] },
          { pln: 'One king on the board halves the kings, from {{pair}} to {{kkBoard}}. King-seven suited keeps only the two suits that have both cards left: hearts and clubs.' }
        ] },
        { box: 'trap', tag: 'Trap question: how many pairs of jacks?', body: [
          'The board is J♠ J♥ 4♦. How many combinations of JJ can your opponent hold?',
          { details: { summary: 'Show the answer', body: [
            '<strong>{{pJJ2}}.</strong> Two jacks are left, J♦ and J♣, and there\'s only one way to hold both. A paired board makes the pair that matches it very unlikely.'
          ] } }
        ] },
        { recap: [
          'Count only the cards still unseen.',
          'One board card of a rank: a pair drops from {{pair}} to {{kkBoard}}.',
          'Suited combinations need both cards of the same suit still unseen.'
        ] }
      ]
    },
    {
      title: 'What your own cards remove',
      body: [
        { term: '<dfn>A blocker</dfn>: a card in your hand that an opponent\'s hand would need.' },
        { box: 'example', tag: 'Worked example: holding ace-king', body: [
          { felt: { rows: [[{ label: 'You', cards: ['Ah', 'Kh'] }, { label: 'Board', cards: ['Qs', 'Jd', '3c'] }]] } },
          { mb: [
            'Aces left:   {{aLeft}}',
            'Kings left:  {{kLeftHeld}}',
            'Their AK:    {{aLeft}} × {{kLeftHeld}} = {{akHeld}}',
            'Removed:  {{unpaired}} − {{akHeld}} = {{akCut}}'
          ] },
          { pln: 'Your ace and king remove {{akCut}} of the {{unpaired}} ace-kings, {{akCutPct}} of them, before the opponent has done anything.' }
        ] },
        { why: 'blockers move whole ranges. Holding a card that their strong hands need makes those hands less likely, and their bluffs relatively more likely.' },
        { recap: [
          'Your cards are unseen to them but known to you: remove them too.',
          'Holding one ace and one king leaves {{akHeld}} ace-kings, not {{unpaired}}.',
          'Remove board cards and your cards before counting.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { felt: { hand: 'river' } },
          'Count each value hand with the board and your cards removed. Two kings are gone (K♠ on the board, K♥ in your hand), two sevens, one nine and one deuce:',
          { mb: [
            '77:  {{rv7}} × ({{rv7}} − {{whole}}) ÷ {{half}} = {{v77}}',
            'K7:  {{rvK}} × {{rv7}} = {{vK7}}',
            '99:  {{rv9}} × ({{rv9}} − {{whole}}) ÷ {{half}} = {{v99}}',
            '22:  {{rv2}} × ({{rv2}} − {{whole}}) ÷ {{half}} = {{v22}}',
            'K9:  {{rvK}} × {{rv9}} = {{vK9}}',
            'Value:  {{value}}',
            'Bluffs (one each):  {{bluffs}}'
          ] },
          { pln: 'They beat you with {{value}} combinations and bluff with {{bluffs}}, so they bet with {{betting}} in all.' },
          { mb: [
            'Bluffs:  {{bluffs}} ÷ {{betting}} = {{bluffShare}}',
            'Need:  {{potBet|gbp}} ÷ ({{pot|gbp}} + {{potBet|gbp}} + {{potBet|gbp}})',
            '  = {{need}}',
            '{{bluffShare}} {{cmp}} {{need}}  →  <span class="hl">{{verdict}}</span>'
          ] },
          { pln: 'Only {{bluffs}} of their {{betting}} betting combinations are bluffs, about one in four. A pot-sized bet needs one in three to make calling pay. Fold.' }
        ] },
        { box: 'think', body: [
          '"Which hands beat me, and how many of each are left after my cards and the board? Which bluffs could they have, and how many? Bluffs over everything they bet with, against bet over pot plus two bets."'
        ] },
        { wonder: {
          title: 'What if I\'m wrong about their bluffs?',
          body: [
            'Then the count moves, and so might the answer. That\'s the point of counting: you can see exactly which assumption matters. Here, three more bluff combinations would make it {{bluffs}} plus three over {{betting}} plus three: a third, and a call.'
          ]
        } },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'You hold 5♣ 5♦. The board is T♠ 7♥ 2♦. How many combinations of TT can your opponent hold?',
              verdict: '{{pAA1}}.',
              a: 'Three tens are left: 3 × 2 ÷ 2 = {{pAA1}}.',
              think: '"One ten gone: half the pairs."'
            },
            {
              q: 'You hold K♥ K♦. The board is K♠ J♥ 7♦. How many combinations of KJ can your opponent hold?',
              verdict: '{{pKJ}}.',
              a: 'Only K♣ is left of the kings; three jacks are left (J♠, J♦, J♣): 1 × 3 = {{pKJ}}.',
              think: '"I hold two kings and one is on the board, so they need the last king."'
            },
            {
              q: 'You hold A♠ 2♠. The board is Q♠ J♠ 4♦ 8♣ T♠. How many combinations of two spades can your opponent hold?',
              verdict: '{{pSpades}}.',
              a: 'Five spades are gone (three on the board, two in your hand), so {{pSpadesLeft}} are left: {{pSpadesLeft}} × 7 ÷ 2 = {{pSpades}}.',
              think: '"Thirteen spades, five gone: eight left, eight times seven over two."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'forgetting your own cards when counting their hands.', right: 'remove board cards and your hole cards.' },
            { wrong: 'counting suited combinations as one per suit after board cards fall.', right: 'a suit counts only if both its cards are still unseen.' },
            { wrong: '"they could be bluffing, so I call."', right: 'count the bluffs and compare their share with the price.' },
            { wrong: 'counting a hand that beats you twice in two lists.', right: 'each combination goes in one list only.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Pair:  left × (left − {{whole}}) ÷ {{half}}',
            'Unpaired:  first left × second left',
            'Suited:  suits with both cards left',
            'Offsuit = unpaired − suited',
            'Remove: board cards and your cards',
            'Call when bluffs ÷ all bets',
            '  > bet ÷ (pot + bet + bet)'
          ] }
        ] },
        { recap: [
          'Count combinations, then remove what you can see.',
          'Your cards are blockers: they change their range too.',
          'The opening river: {{bluffs}} bluffs in {{betting}} combinations, {{bluffShare}}, against {{need}} needed: fold.'
        ] }
      ]
    }
  ],

  tool: { name: 'combos', intro: 'Type a hand or a range and the cards you can see; it counts the combinations left, with the working.' },

  practice: [
    { q: 'How many combinations of pocket aces are there before the flop?', answer: 'pair', explain: 'Four aces, choose two: 4 × 3 ÷ 2 = {{pair}}.' },
    { q: 'How many combinations of ace-king are there before the flop, suited and offsuit together?', answer: 'unpaired', explain: 'Four aces times four kings: {{unpaired}} ({{suited}} suited, {{offsuit}} offsuit).' },
    { q: 'How many combinations of 8♣7♣-type hands, eight-seven suited, are there before the flop?', answer: 'p87s', explain: 'One per suit: {{p87s}}.' },
    { q: 'You hold Q♣ J♣. The board is A♠ 8♦ 3♣. How many combinations of AA can your opponent hold?', answer: 'pAA1', explain: 'Three aces left: 3 × 2 ÷ 2 = {{pAA1}}.' },
    { q: 'You hold 9♦ 9♣. The board is K♥ Q♦ 5♠. How many combinations of king-queen suited can your opponent hold?', answer: 'pKQs', explain: 'K♥ and Q♦ are gone, so hearts and diamonds can\'t make it suited: spades and clubs are left, {{pKQs}}.' },
    { q: 'You hold A♣ K♣. The board is J♠ J♥ 4♦. How many combinations of JJ can your opponent hold?', answer: 'pJJ2', explain: 'Two jacks left: one way to hold both, {{pJJ2}}.' },
    { q: 'You hold Q♥ Q♦. The board is A♠ K♦ 8♣. How many combinations of ace-king can your opponent hold?', answer: 'pAKboard', explain: 'Three aces and three kings left: 3 × 3 = {{pAKboard}}.' },
    { q: 'You hold A♥ K♥ on Q♠ J♦ 3♣. How many combinations of ace-king can your opponent hold?', answer: 'akHeld', explain: '{{aLeft}} aces × {{kLeftHeld}} kings = {{akHeld}}.' },
    { q: 'You hold K♥ K♦. The board is K♠ J♥ 7♦. How many combinations of KJ can your opponent hold?', answer: 'pKJ', explain: 'One king left × three jacks left = {{pKJ}}.' },
    { q: 'You hold T♥ 9♥. The board is A♠ K♥ Q♦ J♣. How many combinations of T9 can your opponent hold?', answer: 'pT9', explain: 'Three tens and three nines left: 3 × 3 = {{pT9}}.' },
    { q: 'You hold T♥ 6♥. The board is 9♠ 8♥ 3♦ 2♣ 7♠. How many combinations of JT can your opponent hold?', answer: 'pJT', explain: 'Four jacks × three tens (you hold T♥) = {{pJT}}.' },
    { q: 'You hold A♠ 2♠. The board is Q♠ J♠ 4♦ 8♣ T♠. How many combinations of two spades can your opponent hold?', answer: 'pSpades', explain: '{{pSpadesLeft}} spades left: {{pSpadesLeft}} × 7 ÷ 2 = {{pSpades}}.' },
    { q: 'You hold A♦ K♥. The board is A♠ A♥ 8♦ 5♣ K♠. How many combinations of AA can your opponent hold?', answer: 'pAA0', explain: 'Only one ace is left, so nobody can hold two: {{pAA0}}.' },
    { q: 'In the opening problem, how many of the opponent\'s betting combinations are bluffs?', answer: 'bluffs', explain: 'One each of Q♠J♠, J♠T♠, T♠8♠, A♠Q♠, A♠J♠ and A♠T♠: {{bluffs}}.' },
    { q: 'In the opening problem, call or fold?', assumes: [], options: ['Call', 'Fold'], answer: 'Fold', explain: 'Bluffs are {{bluffShare}} of their bets; a pot-sized bet needs {{need}}.' }
  ]
};
