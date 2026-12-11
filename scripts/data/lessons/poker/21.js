/* Poker School, Module 21: Bluffing in Practice.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/poker/module-21/index.html; the format and the teaching standard are
 * in .claude/rules/lesson-standard.md.
 *
 * Semi-bluff equities are exact: of the 990 ways the turn and river can fall
 * on K-7-2 with two spades against K-Q, the flush draw wins 394, the nut draw
 * 454 and four-three 47 (counted by /assets/poker-engine.js, which
 * scripts/test-poker-engine.js checks). "Top 40%" ranks starting hands by their
 * exact equity against one random hand (docs/audits/poker-ranking.md); it is
 * 536 combinations. Equities against it are exact, every board counted: A9o
 * 54.99%, KJo 51.40%, 55 52.77%, QTs 46.56%. The bully's fold rates are exact
 * counts (97.68% and 80.18%) and his equities when called are simulated, 40
 * million deals each (27.23% and 43.35%, good to about 0.02 of a point). All
 * enter as inputs.
 * Three Card Brag hand counts are worked from the cards.
 */
'use strict';

var inputs = {
  // Semi-bluff: pot, bet, and wins out of the boards that can come
  pot: 100, bet: 75, boards: 990, winsDraw: 394, winsNut: 454, winsAir: 47,
  foldsHere: 0.3, whole: 1, two: 2,
  // Several players
  foldEach: 0.6, potBluffNeeds: 0.5,
  // The all-in bully: stacks and blinds in big blinds
  stack: 50, sb: 0.5, bbPost: 1,
  eqA9: 0.550, eqKJ: 0.514, eq55: 0.528, eqQT: 0.466,
  foldScared: 0.977, eqScared: 0.272, foldSensible: 0.802, eqSensible: 0.433,
  // Three Card Brag
  deck: 52, ranks: 13, suits: 4, runs: 12, six: 6, pairWays: 6, others: 48,
  // Your turn
  qFold: 0.4, qStack: 20
};

function eq(w) { return w + ' / boards'; }
function called(w) { return '(' + eq(w) + ') * (pot + bet + bet) - bet'; }
function betEv(w, f) { return f + ' * pot + (whole - ' + f + ') * (' + called(w) + ')'; }
function checkEv(w) { return '(' + eq(w) + ') * pot'; }
function needFolds(w) { return '(bet - two * bet * (' + eq(w) + ')) / (pot + bet - (' + eq(w) + ') * (pot + bet + bet))'; }
var finalPot = '(stack + stack + sb)';
var toCall = '(stack - bbPost)';
var need = toCall + ' / ' + finalPot;
function shoveEv(f, e) { return f + ' * (sb + bbPost) + (whole - ' + f + ') * (' + e + ' * ' + finalPot + ' - stack)'; }
var deals = 'deck * (deck - 1) * (deck - 2) / six';
var prial = 'ranks * suits', runFlush = 'runs * suits', run = 'runs * suits * suits * suits - runs * suits';
var flush = 'suits * ranks * (ranks - 1) * (ranks - 2) / six - runs * suits';
var pair = 'ranks * pairWays * others';
var high = deals + ' - (' + prial + ') - (' + runFlush + ') - (' + run + ') - (' + flush + ') - (' + pair + ')';

var results = {
  // Semi-bluff
  eqDraw: { is: eq('winsDraw'), as: 'pct1' },
  eqNut: { is: eq('winsNut'), as: 'pct1' },
  eqAir: { is: eq('winsAir'), as: 'pct1' },
  potIfCalled: { is: 'pot + bet + bet', as: 'gbp' },
  calledDraw: { is: called('winsDraw'), as: 'gbpSigned' },
  stay: { is: 'whole - foldsHere', as: 'pct0' },
  foldPart: { is: 'foldsHere * pot', as: 'gbpAbs', sign: 'positive' },
  callPart: { is: '(whole - foldsHere) * (' + called('winsDraw') + ')', as: 'gbpAbs', sign: 'positive' },
  betDraw: { is: betEv('winsDraw', 'foldsHere'), as: 'gbpSigned' },
  checkDraw: { is: checkEv('winsDraw'), as: 'gbpSigned' },
  betAir: { is: betEv('winsAir', 'foldsHere'), as: 'gbpSigned' },
  checkAir: { is: checkEv('winsAir'), as: 'gbpSigned' },
  calledAir: { is: called('winsAir'), as: 'gbpSigned' },
  drawGain: { is: betEv('winsDraw', 'foldsHere') + ' - ' + checkEv('winsDraw'), as: 'gbpAbs', sign: 'positive' },
  airLoss: { is: checkEv('winsAir') + ' - (' + betEv('winsAir', 'foldsHere') + ')', as: 'gbpAbs', sign: 'positive' },
  needDraw: { is: needFolds('winsDraw'), as: 'pct1' },
  needNut: { is: needFolds('winsNut'), as: 'pct1' },
  needAir: { is: needFolds('winsAir'), as: 'pct1' },
  // Several players
  fold2: { is: 'foldEach * foldEach', as: 'pct1' },
  fold3: { is: 'foldEach * foldEach * foldEach', as: 'pct1' },
  fold1: { is: 'foldEach', as: 'pct1' },
  // The bully
  blinds: { is: 'sb + bbPost', as: 'dec1' },
  bullyNeeds: { is: 'stack / (stack + sb + bbPost)', as: 'pct1' },
  toCall: { is: toCall, as: 'count' },
  finalPot: { is: finalPot, as: 'dec1' },
  need: { is: need, as: 'pct1' },
  cA9: { is: 'eqA9 > ' + need, as: 'cmp' }, vA9: { is: 'eqA9 > ' + need, as: 'callFold' },
  cKJ: { is: 'eqKJ > ' + need, as: 'cmp' }, vKJ: { is: 'eqKJ > ' + need, as: 'callFold' },
  c55: { is: 'eq55 > ' + need, as: 'cmp' }, v55: { is: 'eq55 > ' + need, as: 'callFold' },
  cQT: { is: 'eqQT > ' + need, as: 'cmp' }, vQT: { is: 'eqQT > ' + need, as: 'callFold' },
  callA9: { is: 'eqA9 * ' + finalPot + ' - ' + toCall, as: 'signed2' },
  callsScared: { is: 'whole - foldScared', as: 'pct1' },
  callsSensible: { is: 'whole - foldSensible', as: 'pct1' },
  calledScared: { is: 'eqScared * ' + finalPot + ' - stack', as: 'signed2' },
  calledSensible: { is: 'eqSensible * ' + finalPot + ' - stack', as: 'signed2' },
  evScared: { is: shoveEv('foldScared', 'eqScared'), as: 'signed2' },
  evSensible: { is: shoveEv('foldSensible', 'eqSensible'), as: 'signed2' },
  // Three Card Brag
  deckLess1: { is: 'deck - 1', as: 'count' },
  deckLess2: { is: 'deck - 2', as: 'count' },
  deals: { is: deals, as: 'count' },
  prial: { is: prial, as: 'count' },
  runFlush: { is: runFlush, as: 'count' },
  run: { is: run, as: 'count' },
  flush: { is: flush, as: 'count' },
  pair: { is: pair, as: 'count' },
  high: { is: high, as: 'count' },
  prialIn: { is: '(' + prial + ') / (' + deals + ')', as: 'oneIn' },
  runFlushIn: { is: '(' + runFlush + ') / (' + deals + ')', as: 'oneIn' },
  runIn: { is: '(' + run + ') / (' + deals + ')', as: 'oneIn' },
  flushIn: { is: '(' + flush + ') / (' + deals + ')', as: 'oneIn' },
  pairShare: { is: '(' + pair + ') / (' + deals + ')', as: 'pct1' },
  highShare: { is: '(' + high + ') / (' + deals + ')', as: 'pct1' },
  // Your turn
  qBet: { is: betEv('winsDraw', 'qFold'), as: 'gbpSigned' },
  qFoldPart: { is: 'qFold * pot', as: 'gbpAbs', sign: 'positive' },
  qStay: { is: 'whole - qFold', as: 'pct0' },
  qToCall: { is: 'qStack - bbPost', as: 'count' },
  qPot: { is: 'qStack + qStack + sb', as: 'dec1' },
  qNeed: { is: '(qStack - bbPost) / (qStack + qStack + sb)', as: 'pct1' }
};

module.exports = {
  course: 'poker',
  module: 21,
  title: 'Bluffing in practice',
  sub: 'Bluffs that can still win when called, why crowds kill bluffs, and how to stand up to the player who shoves every hand.',
  description: 'Bluffing in practice: the semi-bluff worked out, why bluffs fail against several players, the price of calling an all-in bully, and Three Card Brag odds.',
  next: 'That is the end of Poker School. The tools in Modules 11 to 21 are there to use with your own hands and numbers.',

  inputs: inputs,
  results: results,

  hands: {
    draw: { hole: ['9s', '8s'], board: ['Ks', '7s', '2d'] },
    air: { hole: ['4c', '3d'], board: ['Ks', '7s', '2d'] },
    a9: { hole: ['Ac', '9d'], board: [] }
  },

  problem: [
    'A cash game, {{stack}} big blinds each. One player has gone all-in before the flop on almost every hand tonight, and everyone keeps folding to him.',
    'He does it again from the button. The small blind folds. You are in the big blind, with one big blind already posted.',
    { felt: { hand: 'a9' } },
    'Ace-nine offsuit is not a hand you\'d normally risk {{stack}} big blinds with. Fold and wait for aces? Assume he is shoving the best 40% of his hands, where "best" means the hands that beat a single random hand most often: one fair way to rank hands, not the only one. (It\'s worked out in section 3.)'
  ],
  one: 'A bluff is a bet priced like any other: add what you win when they fold to what you win or lose when they don\'t, and the same sum tells you when to call someone else\'s.',
  outcomes: [
    'Work out the value of a semi-bluff, and the fold rate it needs.',
    'Work out how the chance of a bluff working falls with each extra player.',
    'Work out the price of calling an all-in, and which hands meet it.',
    'Work out what an all-in bully makes against players who fold too much.'
  ],
  why: 'Module 15 gave the theory of how often to bluff. This is the practice: which bluffs to make, which to skip, and what to do when you are the one being bluffed.',

  sections: [
    {
      title: 'The semi-bluff',
      body: [
        { term: '<dfn>Fold equity</dfn>: the share of the time your bet makes the other player fold.' },
        { term: '<dfn>Semi-bluff</dfn>: a bet with a hand that is behind now but can still become the best hand. It wins when they fold, and some of the time when they call.' },
        { box: 'example', tag: 'Worked example: a flush draw against top pair', body: [
          { felt: { hand: 'draw' } },
          'Your opponent holds [[Kd]][[Qc]], a pair of kings. The pot is {{pot|gbp}} and you bet {{bet|gbp}}. Two cards are still to come, which can fall {{boards}} ways, and your flush draw ends up best in {{winsDraw}} of them.',
          { mb: [
            'Equity:  {{winsDraw}} ÷ {{boards}} = {{eqDraw}}',
            'If called, the pot is {{potIfCalled}}:',
            '  {{winsDraw}} ÷ {{boards}} × {{potIfCalled}} − {{bet|gbp}}',
            '  = {{calledDraw}}'
          ] },
          { pln: 'Even when called, the bet makes money: you win {{eqDraw}} of a {{potIfCalled}} pot for {{bet|gbp}}. In this example we assume all the betting is done once the bet is called.' },
          'Now add the folds. Assume they fold {{foldsHere|pct0}} of the time:',
          { mb: [
            'Folds:  {{foldsHere|pct0}} × {{pot|gbp}} = {{foldPart}}',
            'Calls:',
            '  = {{stay}} × ({{winsDraw}} ÷ {{boards}} × {{potIfCalled}} − {{bet|gbp}})',
            '  = {{callPart}}',
            'Bet:  {{foldPart}} + {{callPart}} = {{betDraw}}',
            'Check:  {{winsDraw}} ÷ {{boards}} × {{pot|gbp}} = {{checkDraw}}'
          ] },
          { pln: 'Betting is worth {{betDraw}}; checking, and seeing both cards for nothing, is worth {{checkDraw}}. The bet adds {{drawGain}}.' }
        ] },
        { box: 'think', body: [
          '"What do I win when they fold? What is my share of the bigger pot when they call, less my bet? Weight the two. Then compare with just checking."'
        ] },
        'The same sums with nothing at all, [[4c]][[3d]], which wins only {{winsAir}} of the {{boards}}:',
        { table: {
          head: ['Your hand', 'Equity', 'Folds needed for a bet to beat a check'],
          numeric: [1, 2],
          rows: [
            ['9♠ 8♠ (flush draw)', '{{eqDraw}}', '{{needDraw}}'],
            ['A♠ 5♠ (best flush draw)', '{{eqNut}}', '{{needNut}}'],
            ['4♣ 3♦ (nothing)', '{{eqAir}}', '{{needAir}}']
          ]
        } },
        { pln: 'With a draw, folds a little over one time in five are enough to make betting better than checking. With nothing you need more than two in five.' },
        { box: 'trap', tag: 'Trap question: bluff with your worst hand?', body: [
          'You want to bluff. Isn\'t the hand with no chance the natural one to do it with, since it can\'t win any other way?',
          { details: { summary: 'Show the answer', body: [
            '<strong>Not while cards are still to come.</strong> At a {{foldsHere|pct0}} fold rate the draw\'s bet gains {{drawGain}} over checking, and the four-three\'s bet loses {{airLoss}}. The draw has a second way to win. (On the last card there are no draws left, and Module 15\'s rules take over.)'
          ] } }
        ] },
        { recap: [
          'Bet value = folds × pot + calls × (equity × pot if called − bet).',
          'A flush draw here: bet {{betDraw}}, check {{checkDraw}}.',
          'The more equity a bluff has, the fewer folds it needs.'
        ] }
      ]
    },
    {
      title: 'More players, fewer folds',
      body: [
        'A bluff only works if everyone folds. Assume each opponent folds {{foldEach|pct0}} of the time, and that they decide separately:',
        { mb: [
          'One player:    {{fold1}}',
          'Two players:   {{foldEach|pct0}} × {{foldEach|pct0}} = {{fold2}}',
          'Three players: {{foldEach|pct0}} × {{foldEach|pct0}} × {{foldEach|pct0}}',
          '  = {{fold3}}'
        ] },
        { pln: 'A pot-sized bluff needs folds {{potBluffNeeds|pct0}} of the time (Module 15). Against one such player it gets them; against two it doesn\'t, and against three it is far short.' },
        { wonder: {
          title: 'Do players really decide separately?',
          body: [
            'Not quite, and it makes things worse. Once one player has called, the next is getting a better price and tends to call more, not less. Treat the figures above as the best case.'
          ]
        } },
        { recap: [
          'Everyone must fold: multiply the fold rates.',
          '{{foldEach|pct0}} each: {{fold1}}, {{fold2}}, {{fold3}}.',
          'Bluff one opponent; against several, bet your good hands.'
        ] }
      ]
    },
    {
      title: 'The all-in bully',
      body: [
        'Now the opening problem. First see it from his side. A shove with a hand that can\'t win risks {{stack}} big blinds to win the blinds:',
        { mb: [
          'Blinds:  {{sb|dec1}} + {{bbPost}} = {{blinds}}',
          'Folds he needs:',
          '  = {{stack}} ÷ ({{stack}} + {{blinds}}) = {{bullyNeeds}}'
        ] },
        { pln: 'As a pure bluff, his shove needs you to fold {{bullyNeeds}} of the time. It only works because people do.' },
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { felt: { hand: 'a9' } },
          'You have {{bbPost}} big blind in already. If you call and win, you take his {{stack}}, your own {{stack}} and the small blind.',
          { mb: [
            'To call:  {{stack}} − {{bbPost}} = {{toCall}}',
            'Pot:  {{stack}} + {{stack}} + {{sb|dec1}} = {{finalPot}}',
            'Need:  {{toCall}} ÷ {{finalPot}} = {{need}}'
          ] },
          { pln: 'You need a hand that wins {{need}} of the time against the hands he shoves.' },
          'Against the best 40% of hands, every board counted:',
          { mb: [
            'A9:  {{eqA9|pct1}} {{cA9}} {{need}}  →  <span class="hl">{{vA9}}</span>',
            'KJ:  {{eqKJ|pct1}} {{cKJ}} {{need}}  →  {{vKJ}}',
            '55:  {{eq55|pct1}} {{c55}} {{need}}  →  {{v55}}',
            'QT suited:  {{eqQT|pct1}} {{cQT}} {{need}}  →  {{vQT}}'
          ] },
          { pln: 'Ace-nine is a clear call, worth about {{callA9}} big blinds a time. So are king-jack and a pair of fives. You don\'t need aces; you need a hand that beats his average one.' }
        ] },
        'Whether his shoving pays depends on who is behind him. To keep the sum simple, assume the small blind always folds, as in the opening hand, so only the big blind can call. (With two players who might call he gets fewer folds, so shoving pays him less than this.) Compare a player who only calls with queens or better and ace-king, with one who calls with the best 20% of hands (by simulation):',
        { table: {
          head: ['Caller', 'Folds', 'His equity when called', 'His result per shove'],
          numeric: [1, 2, 3],
          rows: [
            ['Waits for big hands', '{{foldScared|pct1}}', '{{eqScared|pct1}}', '{{evScared}}'],
            ['Calls with the best 20%', '{{foldSensible|pct1}}', '{{eqSensible|pct1}}', '{{evSensible}}']
          ]
        } },
        { mb: [
          'Against the waiter:',
          '  folds:  {{foldScared|pct1}} × {{blinds}}',
          '  calls:  {{callsScared}} × ({{calledScared}})',
          '  total:  {{evScared}} big blinds',
          'Against the caller:',
          '  folds:  {{foldSensible|pct1}} × {{blinds}}',
          '  calls:  {{callsSensible}} × ({{calledSensible}})',
          '  total:  {{evSensible}} big blinds'
        ] },
        { pln: 'Against players who wait for big hands he makes nearly a big blind every shove. Against a player who calls properly he loses. His profit comes from your folds, not from his cards.' },
        { box: 'trap', tag: 'Trap question: is shoving always a mistake?', body: [
          'So is going all-in before the flop always bad play?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> With a short stack it is correct (Module 12): the blinds are a big prize next to what you risk. The bully\'s mistake is doing it with {{stack}} big blinds, risking {{stack}} to win {{blinds}}.'
          ] } }
        ] },
        { recap: [
          'His bluff needs {{bullyNeeds}} folds; your call needs {{need}} equity.',
          'Against the best 40% of hands, A9, KJ and 55 all call.',
          'He makes {{evScared}} a shove from players who wait, {{evSensible}} from those who call.'
        ] }
      ]
    },
    {
      title: 'Beyond poker: Three Card Brag',
      body: [
        { term: '<dfn>Three Card Brag</dfn>: a British card game of three cards each, where you bet or fold and bluffing is most of the game. Its hands, best first: a prial (three of a kind), a running flush, a run, a flush, a pair, a high card.' },
        'With three cards the counts change, and so does what is rare:',
        { mb: [
          'All hands:  {{deck}} × {{deckLess1}} × {{deckLess2}} ÷ {{six}}',
          '  = {{deals}}',
          'Prial:  {{ranks}} × {{suits}} = {{prial}}',
          'Running flush:  {{runs}} × {{suits}} = {{runFlush}}'
        ] },
        { pln: 'There are {{deals}} three-card hands. Only {{prial}} are prials and only {{runFlush}} are running flushes.' },
        { table: {
          head: ['Hand', 'How many', 'How often'],
          numeric: [1, 2],
          rows: [
            ['Prial', '{{prial}}', '{{prialIn}}'],
            ['Running flush', '{{runFlush}}', '{{runFlushIn}}'],
            ['Run', '{{run}}', '{{runIn}}'],
            ['Flush', '{{flush}}', '{{flushIn}}'],
            ['Pair', '{{pair}}', '{{pairShare}}'],
            ['High card', '{{high}}', '{{highShare}}']
          ]
        } },
        { pln: 'A running flush is slightly rarer than a prial, yet ranks below it: the order is tradition, not arithmetic. A run beats a flush, the reverse of poker, and here the counts agree.' },
        { recap: [
          '{{deals}} three-card hands; {{highShare}} of them are just a high card.',
          'Any pair is already a strong hand: only {{pairShare}} of hands are pairs.',
          'With so few made hands, most bets are bluffs or near it.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        'Every decision in this module is the same sum from a different seat: what you win when they fold, plus what you win or lose when they don\'t.',
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'The flush draw from section 1, but they fold {{qFold|pct0}} of the time. What is the {{bet|gbp}} bet worth?',
              assumes: ['noMoreBetting'],
              verdict: '{{qBet}}.',
              a: '{{qFold|pct0}} × {{pot|gbp}} + {{qStay}} × ({{winsDraw}} ÷ {{boards}} × {{potIfCalled}} − {{bet|gbp}}) = {{qBet}}.',
              think: '"More folds, more of the pot won outright."'
            },
            {
              q: 'Two opponents each fold {{foldEach|pct0}} of the time. How often do both fold?',
              assumes: ['separately'],
              verdict: '{{fold2}}.',
              a: '{{foldEach|pct0}} × {{foldEach|pct0}} = {{fold2}}.',
              think: '"Both must fold, so multiply."'
            },
            {
              q: 'The same all-in from the button, but with {{qStack}} big blinds each. What equity do you need to call from the big blind?',
              assumes: [],
              verdict: '{{qNeed}}.',
              a: '({{qStack}} − {{bbPost}}) ÷ ({{qStack}} + {{qStack}} + {{sb|dec1}}) = {{qToCall}} ÷ {{qPot}} = {{qNeed}}.',
              think: '"Shorter stacks: my posted blind is a bigger part of the pot, so the price drops."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'bluffing with the hand that has no chance, while cards are still to come.', right: 'bluff with a draw: it can still win when called.' },
            { wrong: 'bluffing into three players.', right: 'multiply the fold rates first: {{fold3}} is not enough.' },
            { wrong: 'folding everything but aces to a player who shoves every hand.', right: 'call with hands that beat {{need}} against his range.' },
            { wrong: 'copying the bully with a deep stack.', right: 'risking {{stack}} to win {{blinds}} needs {{bullyNeeds}} folds.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Bet = folds × pot',
            '  + calls × (equity × pot if',
            '  called − bet)',
            'All fold = each fold rate multiplied',
            'Call an all-in when equity',
            '  > to call ÷ final pot',
            'Pure bluff shove needs folds of',
            '  stack ÷ (stack + blinds)'
          ] }
        ] },
        { recap: [
          'A bluff is priced like any bet: folds, plus what happens when called.',
          'The opening problem: ace-nine needs {{need}}, has {{eqA9|pct1}}, and calls.',
          'The best bluffs can still win; the worst are into a crowd.'
        ] }
      ]
    }
  ],

  tool: { name: 'bully', intro: 'Type your hand, the stacks and the range the other player shoves; it works out the equity you need and the equity you have, as in section 3.' },

  practice: [
    { q: 'A flush draw wins {{winsDraw}} of the {{boards}} ways the last two cards can fall. What is its equity?', assumes: [], answer: 'eqDraw', explain: '{{winsDraw}} ÷ {{boards}} = {{eqDraw}}.' },
    { q: 'You bet {{bet|gbp}} into {{pot|gbp}} and are called. How big is the pot, in pounds?', answer: 'potIfCalled', explain: '{{pot|gbp}} + {{bet|gbp}} + {{bet|gbp}} = {{potIfCalled}}.' },
    { q: 'With the flush draw, what is the bet worth when it is called, in pounds?', assumes: ['noMoreBetting'], answer: 'calledDraw', explain: '{{winsDraw}} ÷ {{boards}} × {{potIfCalled}} − {{bet|gbp}} = {{calledDraw}}.' },
    { q: 'They fold {{foldsHere|pct0}} of the time. What is the bet with the flush draw worth overall, in pounds?', assumes: ['noMoreBetting'], answer: 'betDraw', explain: '{{foldsHere|pct0}} × {{pot|gbp}} + {{stay}} × ({{winsDraw}} ÷ {{boards}} × {{potIfCalled}} − {{bet|gbp}}) = {{betDraw}}.' },
    { q: 'What is checking the flush draw worth, in pounds, if both cards come for nothing?', assumes: [], answer: 'checkDraw', explain: '{{winsDraw}} ÷ {{boards}} × {{pot|gbp}} = {{checkDraw}}.' },
    { q: 'What fold rate does the flush draw need for betting to beat checking?', assumes: ['noMoreBetting'], answer: 'needDraw', explain: 'Set the bet equal to the check and solve for the fold rate: {{needDraw}}.' },
    { q: 'At a {{foldsHere|pct0}} fold rate, which is the better bluff with two cards to come?', assumes: ['noMoreBetting'], options: ['The flush draw', 'Four-three with nothing'], answer: 'The flush draw', explain: 'Its bet gains {{drawGain}} over checking; the four-three\'s loses {{airLoss}}.' },
    { q: 'Each of two opponents folds {{foldEach|pct0}} of the time. How often do both fold?', assumes: ['separately'], answer: 'fold2', explain: '{{foldEach|pct0}} × {{foldEach|pct0}} = {{fold2}}.' },
    { q: 'And each of three?', assumes: ['separately'], answer: 'fold3', explain: '{{foldEach|pct0}} × {{foldEach|pct0}} × {{foldEach|pct0}} = {{fold3}}.' },
    { q: 'A pot-sized bluff needs {{potBluffNeeds|pct0}} folds. Against three such players, does it pay?', assumes: ['loseWhenCalled', 'separately'], options: ['Yes', 'No'], answer: 'No', explain: 'All three fold only {{fold3}} of the time.' },
    { q: 'With {{stack}} big blinds each, what share of the time must a shove from the button get folds, if it is a pure bluff?', assumes: ['loseWhenCalled'], answer: 'bullyNeeds', explain: '{{stack}} ÷ ({{stack}} + {{blinds}}) = {{bullyNeeds}}.' },
    { q: 'In the big blind, facing that shove, what equity do you need to call?', assumes: [], answer: 'need', explain: '{{toCall}} ÷ {{finalPot}} = {{need}}.' },
    { q: 'King-jack offsuit has {{eqKJ|pct1}} against the best 40% of hands. Call or fold?', assumes: [], options: ['Call', 'Fold'], answer: 'Call', explain: '{{eqKJ|pct1}} is above the {{need}} needed.' },
    { q: 'Queen-ten suited has {{eqQT|pct1}}. Call or fold?', assumes: [], options: ['Call', 'Fold'], answer: 'Fold', explain: '{{eqQT|pct1}} is below the {{need}} needed.' },
    { q: 'How many three-card hands are there in Three Card Brag?', answer: 'deals', explain: '{{deck}} × {{deckLess1}} × {{deckLess2}} ÷ {{six}} = {{deals}}.' },
    { q: 'In Brag, which is rarer?', options: ['A prial (three of a kind)', 'A running flush'], answer: 'A running flush', explain: '{{runFlush}} running flushes against {{prial}} prials, though the prial ranks higher.' }
  ]
};
