/* Poker School, Module 1: Hand Rankings and Starting Hands.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/poker/module-1/index.html; the format and the teaching standard are
 * in .claude/rules/lesson-standard.md.
 *
 * Sources for the inputs that are not counting rules:
 * - race*: exact, every one of the 1,712,304 boards dealt out with eval7
 *   (A♠K♠ v 2♣2♦ and A♠K♥ v 2♣2♦), 8 Dec 2026.
 * - eq*: equity against one random hand, 1.5 million simulated deals each
 *   with eval7, 8 Dec 2026; within about ±0.1 of a percentage point.
 * - seven*: the exact number of seven-card deals of each type (standard
 *   enumeration; they sum to the 133,784,560 seven-card deals worked out in
 *   `results`), checked against 3 million simulated deals, 8 Dec 2026.
 */
'use strict';

var inputs = {
  deck: 52, ranks: 13, suits: 4, held: 2, half: 2,
  order5: 120, order7: 5040, order3: 6,
  seqs: 10,
  // The race: exact counts over every board
  akWins: 852207, twosWins: 849322, raceTies: 10775,
  offAkWins: 799119, offTwosWins: 903239, offTies: 9946,
  // Equity against one random hand (simulated)
  eqAA: 0.8525, eqAKs: 0.6708, eqAKo: 0.6538, eq22: 0.5029,
  eq76s: 0.4536, eq76o: 0.4238, eq72o: 0.3452,
  // Seven-card deals of each type (exact)
  sevenSF: 41584, sevenQuads: 224848, sevenFH: 3473184, sevenFlush: 4047644,
  sevenStraight: 6180020, sevenTrips: 6461620, sevenTwoPair: 31433400,
  sevenPair: 58627800, sevenHigh: 23294460
};

var results = {
  // The deck
  d51: { is: 'deck - 1', as: 'int' },
  d50: { is: 'deck - 2', as: 'int' },
  d49: { is: 'deck - 3', as: 'int' },
  d48: { is: 'deck - 4', as: 'int' },
  total: { is: 'deck * (deck - 1) * (deck - 2) * (deck - 3) * (deck - 4) / order5', as: 'count' },
  // Building blocks
  others: { is: 'deck - suits', as: 'int' },                       // cards not of one rank: 48
  threeOfRank: { is: 'suits * (suits - 1) * (suits - 2) / order3', as: 'int' }, // 4
  twoOfRank: { is: 'suits * (suits - 1) / half', as: 'int' },        // 6
  ranksLeft: { is: 'ranks - 1', as: 'int' },                        // 12
  fiveRanks: { is: 'ranks * (ranks - 1) * (ranks - 2) * (ranks - 3) * (ranks - 4) / order5', as: 'count' }, // 1,287
  anySuits: { is: 'suits * suits * suits * suits * suits', as: 'count' },  // 1,024
  // The nine hand types, five cards
  sf: { is: 'seqs * suits', as: 'count' },
  royal: { is: 'suits', as: 'count' },
  quads: { is: 'ranks * others', as: 'count' },
  fh: { is: 'ranks * threeOfRank * ranksLeft * twoOfRank', as: 'count' },
  flush: { is: 'fiveRanks * suits - sf', as: 'count' },
  straight: { is: 'seqs * anySuits - sf', as: 'count' },
  trips: { is: 'ranks * threeOfRank * (ranks - 1) * (ranks - 2) / half * suits * suits', as: 'count' },
  twoPair: { is: 'ranks * (ranks - 1) / half * twoOfRank * twoOfRank * (deck - suits - suits)', as: 'count' },
  pair: { is: 'ranks * twoOfRank * (ranks - 1) * (ranks - 2) * (ranks - 3) / order3 * suits * suits * suits', as: 'count' },
  high: { is: '(fiveRanks - seqs) * (anySuits - suits)', as: 'count' },
  allNine: { is: 'sf + quads + fh + flush + straight + trips + twoPair + pair + high', as: 'count' },
  // Seven cards
  total7: { is: 'deck * (deck - 1) * (deck - 2) * (deck - 3) * (deck - 4) * (deck - 5) * (deck - 6) / order7', as: 'count' },
  // Starting hands
  deals: { is: 'deck * (deck - 1) / half', as: 'count' },
  pairCombos: { is: 'twoOfRank', as: 'int' },
  suitedCombos: { is: 'suits', as: 'int' },
  offCombos: { is: 'suits * suits - suits', as: 'int' },
  pairTypes: { is: 'ranks', as: 'int' },
  suitedTypes: { is: 'ranks * (ranks - 1) / half', as: 'int' },
  offTypes: { is: 'ranks * (ranks - 1) / half', as: 'int' },
  types: { is: 'pairTypes + suitedTypes + offTypes', as: 'int' },
  pairDeals: { is: 'pairTypes * pairCombos', as: 'int' },
  suitedDeals: { is: 'suitedTypes * suitedCombos', as: 'int' },
  offDeals: { is: 'offTypes * offCombos', as: 'int' },
  dealsCheck: { is: 'pairDeals + suitedDeals + offDeals', as: 'count' },
  anyPair: { is: 'pairDeals / deals', as: 'pct1' },
  aces: { is: 'pairCombos / deals', as: 'oneIn' },
  akCombos: { is: 'suitedCombos + offCombos', as: 'int' },
  akChance: { is: 'akCombos / deals', as: 'oneIn' },
  akSuitGain: { is: 'eqAKs - eqAKo', as: 'pp1' },
  connSuitGain: { is: 'eq76s - eq76o', as: 'pp1' },
  aaLoses: { is: '1 - eqAA', as: 'pct0' },
  // The race
  boards: { is: '(deck - 4) * (deck - 5) * (deck - 6) * (deck - 7) * (deck - 8) / order5', as: 'count' },
  akEq: { is: '(akWins + raceTies / half) / boards', as: 'pct1' },
  twosEq: { is: '(twosWins + raceTies / half) / boards', as: 'pct1' },
  offAkEq: { is: '(offAkWins + offTies / half) / boards', as: 'pct1' },
  offTwosEq: { is: '(offTwosWins + offTies / half) / boards', as: 'pct1' },
  raceTie: { is: 'raceTies / boards', as: 'pct1' },
  akWinPct: { is: 'akWins / boards', as: 'pct2' },
  twosWinPct: { is: 'twosWins / boards', as: 'pct2' },
  tiePct: { is: 'raceTies / boards', as: 'pct2' },
  offAkWinPct: { is: 'offAkWins / boards', as: 'pct2' },
  offTwosWinPct: { is: 'offTwosWins / boards', as: 'pct2' },
  offTiePct: { is: 'offTies / boards', as: 'pct2' },
  akOuts: { is: 'suits - 1 + suits - 1', as: 'int' }
};

// The ranking table: best first.
var types = [
  ['Straight flush', 'Five in a row, all one suit. The best of all, ace-high, is a <strong>royal flush</strong>.', 'sf', 'sevenSF'],
  ['Four of a kind', 'Four cards of one rank.', 'quads', 'sevenQuads'],
  ['Full house', 'Three of one rank and two of another.', 'fh', 'sevenFH'],
  ['Flush', 'Five of one suit, not in a row.', 'flush', 'sevenFlush'],
  ['Straight', 'Five in a row, not all one suit.', 'straight', 'sevenStraight'],
  ['Three of a kind', 'Three of one rank.', 'trips', 'sevenTrips'],
  ['Two pair', 'Two of one rank and two of another.', 'twoPair', 'sevenTwoPair'],
  ['One pair', 'Two of one rank.', 'pair', 'sevenPair'],
  ['High card', 'None of the above: your highest card counts.', 'high', 'sevenHigh']
];
types.forEach(function (t) {
  results[t[2] + 'In'] = { is: t[2] + ' / total', as: 'oneIn' };
  results[t[3] + 'Pct'] = { is: t[3] + ' / total7', as: 'pct2' };
});

module.exports = {
  course: 'poker',
  module: 1,
  title: 'Hand Rankings',
  sub: 'Which hand beats which, why, and what your two cards are really worth.',
  description: 'Poker hand rankings and why rarer hands win, best five of seven, kickers and split pots, and how often you are dealt each starting hand.',
  next: 'Next: Module 2, where you work out whether a call is worth its price.',

  inputs: inputs,
  results: results,

  hands: {},

  problem: [
    'You\'re dealt the best two cards that don\'t make a pair. Your opponent has the worst pair there is.',
    { felt: { rows: [
      [{ label: 'You', cards: ['As', 'Ks'] }],
      [{ label: 'Your opponent', cards: ['2c', '2d'] }]
    ] } },
    'You\'re both all-in before any shared cards are dealt, so there\'s nothing more to decide: the five cards in the middle will simply be dealt, and the best hand wins.',
    'Who\'s ahead, and what are your chances? Most players say "ace-king, easily". By the end of this lesson you\'ll know the exact answer, and why. (It\'s in section 5.)'
  ],
  one: 'Rarer hands beat commoner ones; your hand is the best five of seven cards; and before the flop, even a great start is only a chance.',
  outcomes: [
    'Name the nine kinds of hand in order, and explain the order by counting.',
    'Find the best five cards out of seven, and settle a tie with kickers.',
    'Count starting hands: how many there are, and how often you\'re dealt a pair, aces or ace-king.',
    'Say how much a starting hand is worth before the flop, and why suits matter a little but never decide a tie.'
  ],
  why: 'Every later module assumes you can tell at a glance who has won. And the counting you learn here is the same counting that turns into pot odds, equity and every decision after.',

  sections: [
    {
      title: 'The cards and the table',
      body: [
        'Texas Hold\'em, the game this course teaches, uses an ordinary pack of {{deck}} playing cards.',
        { term: '<dfn>Rank, suit.</dfn> Every card has a <strong>rank</strong> (2, 3, … 10, jack, queen, king, ace: {{ranks}} in all, ace highest) and a <strong>suit</strong> (spades, hearts, diamonds, clubs: {{suits}} in all). On this site the suits have four colours: [[As]] [[Ah]] [[Ad]] [[Ac]]. Suits are never better or worse than each other.' },
        { term: '<dfn>Hole cards</dfn>: the two cards dealt face down to you. Only you see them.' },
        {
          term: '<dfn>The board</dfn>: the five shared cards dealt face up in the middle, which every player uses. They come in three stages: the <strong>flop</strong> (three cards at once), the <strong>turn</strong> (a fourth) and the <strong>river</strong> (a fifth), with a round of betting after each.',
          more: [
            { felt: { rows: [[{ label: 'Flop', cards: ['Kh', '7h', '2c'] }, { label: 'Turn', cards: ['4s'] }, { label: 'River', cards: ['9d'] }]] } }
          ]
        },
        { term: '<dfn>Your hand</dfn>: the best five cards you can make from your two hole cards plus the five on the board. You may use both of your cards, one of them, or neither.' },
        { term: '<dfn>Showdown</dfn>: the end of a hand, when the players still in turn their cards over and the best hand takes the money in the middle.' },
        { recap: [
          '{{deck}} cards: {{ranks}} ranks × {{suits}} suits. No suit beats another.',
          'You get two hole cards; five board cards are shared.',
          'Your hand is the best five of those seven.'
        ] }
      ]
    },
    {
      title: 'Which hand beats which, and why',
      body: [
        'There are nine kinds of hand. The order isn\'t tradition: it\'s arithmetic. <strong>The rarer a kind of hand, the higher it ranks.</strong>',
        { term: '<dfn>A combination</dfn>: one particular set of cards, ignoring the order they arrive in. [[Ah]][[Kd]] and [[Kd]][[Ah]] are the same combination.' },
        'How many different five-card hands are there? There are {{deck}} choices for the first card, {{d51}} for the second, and so on. Each set of five arrives in {{order5|count}} different orders, so divide those out:',
        { mb: [
          'Five-card hands:',
          '  = {{deck}} × {{d51}} × {{d50}} × {{d49}} × {{d48}} ÷ {{order5}}',
          '  = <span class="hl">{{total}}</span>'
        ] },
        { pln: 'There are about two and a half million different five-card hands. Every kind of hand is some share of them.' },
        { box: 'example', tag: 'Worked example: counting two kinds of hand', body: [
          'Four of a kind: pick the rank ({{ranks}} ways), take all {{suits}} of it, then any fifth card from the {{others}} left.',
          { mb: [
            'Four of a kind:  {{ranks}} × {{others}} = <span class="hl">{{quads}}</span>'
          ] },
          { pln: 'Only {{quads}} of the {{total}} hands are four of a kind: {{quadsIn}}.' },
          'A full house: pick the rank of the three ({{ranks}} ways) and which three of its four suits ({{threeOfRank}} ways), then the rank of the pair ({{ranksLeft}} left) and which two of its four suits ({{twoOfRank}} ways).',
          { mb: [
            'Full house:  {{ranks}} × {{threeOfRank}} × {{ranksLeft}} × {{twoOfRank}} = <span class="hl">{{fh}}</span>'
          ] },
          { pln: 'About six times as many full houses as four of a kinds, so four of a kind ranks higher.' }
        ] },
        { box: 'think', body: [
          '"How many ways can this happen? Pick the ranks, pick the suits, multiply. Fewer ways means rarer, and rarer means it ranks higher."'
        ] },
        'Count every kind the same way and you get the whole ranking, best first:',
        { table: {
          head: ['Hand', 'What it is', 'Five-card hands', 'How rare'],
          numeric: [2, 3],
          rows: types.map(function (t) { return [t[0], t[1], '{{' + t[2] + '}}', '{{' + t[2] + 'In}}']; })
        } },
        { mb: [
          'All nine together:  {{allNine}}'
        ] },
        { pln: 'The nine counts add up to exactly {{total}}: every five-card hand is one kind, and only one.' },
        { box: 'trap', tag: 'Trap question: flush or straight?', body: [
          'A flush is just "five of one suit", which sounds easy. A straight needs five ranks in a row. Surely the straight is harder to make, so it should rank higher?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: a flush beats a straight.</strong> Count them: there are {{straight}} straights but only {{flush}} flushes. Five ranks in a row can come in any mix of suits, which gives a straight about twice as many ways to happen. Feeling hard isn\'t the test. Counting is.'
          ] } }
        ] },
        { wonder: {
          title: 'In Hold\'em I see seven cards, not five. Does the order still hold?',
          body: [
            'The order is fixed by five-card hands and never changes. With seven cards to choose from, everything gets more common, and a few kinds swap places in how often they turn up. Across all {{total7}} seven-card deals:',
            { table: {
              head: ['Best hand from seven cards', 'How often'],
              numeric: [1],
              rows: types.map(function (t) { return [t[0], '{{' + t[3] + 'Pct}}']; })
            } },
            'With seven cards you\'ll end up with one pair far more often than nothing at all. The ranking doesn\'t move to match: a pair still beats high card, because the ranking is about which five-card hand is rarer.'
          ]
        } },
        { recap: [
          'Nine kinds of hand. Rarer ranks higher.',
          'Count a kind of hand by picking ranks and suits and multiplying.',
          'A flush beats a straight; a full house beats a flush; four of a kind beats a full house.'
        ] }
      ]
    },
    {
      title: 'Best five of seven, and ties',
      body: [
        'Two players with the same kind of hand don\'t split the money straight away. They compare their five cards, highest first.',
        { term: '<dfn>A kicker</dfn>: a card in your five that isn\'t part of the pair, two pair or three of a kind, but still counts when two hands are otherwise level.' },
        { box: 'example', tag: 'Worked example: the kicker decides', body: [
          { felt: { rows: [
            [{ label: 'You', cards: ['Ac', '7h'] }, { label: 'Opponent', cards: ['Qc', 'Jd'] }],
            [{ label: 'The board', cards: ['Ks', 'Kd', '9c', '5h', '2s'] }]
          ] } },
          'You both have a pair of kings from the board. So line up each best five, highest first, and compare card by card:',
          { felt: { rows: [
            [{ label: 'Your five', cards: ['Ks', 'Kd', 'Ac', '9c', '7h'] }],
            [{ label: 'Their five', cards: ['Ks', 'Kd', 'Qc', 'Jd', '9c'] }]
          ] } },
          'The kings tie. The next card decides it: your ace beats their queen. <strong>You win</strong>, with an ace kicker. The rest of the cards never get looked at.'
        ] },
        { term: '<dfn>A split pot</dfn>: when the best five cards are exactly equal, the money in the middle is shared equally. Suits never break a tie.' },
        { box: 'trap', tag: 'Trap question: does the bigger card always help?', body: [
          { felt: { rows: [
            [{ label: 'You', cards: ['Qc', 'Jh'] }, { label: 'Opponent', cards: ['3d', '2c'] }],
            [{ label: 'The board', cards: ['9s', '9h', '6d', '6c', 'Ks'] }]
          ] } },
          'You hold a queen and a jack; they hold a three and a two. Surely you win?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: it\'s a split pot.</strong> The best five cards for both of you are on the board: two nines, two sixes and the king. Your queen would only count if it beat the king, and it doesn\'t. When neither player can improve on the board, the board plays, and the money is shared.'
          ] } }
        ] },
        { box: 'rule', tag: 'The rule: settling a showdown', body: [
          'First compare the kind of hand. If it\'s the same kind, compare the cards that make it (the pair, the three, the higher pair first), then the kickers, one at a time, highest first. If all five match, split. Suits never count.'
        ] },
        { why: 'misreading a showdown costs real money, and the kicker is where most misreads happen.' },
        { recap: [
          'Your hand is the best five of seven; the board may play for everyone.',
          'Same kind of hand: compare card by card, highest first. The first difference wins.',
          'Exactly equal five cards: split pot. Suits never break ties.'
        ] }
      ]
    },
    {
      title: 'Starting hands: what you\'re dealt',
      body: [
        { term: '<dfn>A pocket pair</dfn>: hole cards of the same rank, such as [[7s]][[7d]].' },
        { term: '<dfn>Suited, offsuit.</dfn> Two hole cards of the same suit are <strong>suited</strong> ([[As]][[Ks]], written AKs); of different suits, <strong>offsuit</strong> ([[As]][[Kh]], written AKo).' },
        'How many different pairs of hole cards can you be dealt?',
        { mb: [
          'Starting hands:  {{deck}} × {{d51}} ÷ {{half}} = <span class="hl">{{deals}}</span>'
        ] },
        { pln: '{{deals}} different deals. Many are the same for playing purposes ([[As]][[Ks]] plays exactly like [[Ah]][[Kh]]), so players group them into {{types}} types.' },
        { table: {
          head: ['Type', 'Types', 'Deals of each', 'Deals in all'],
          numeric: [1, 2, 3],
          rows: [
            ['Pocket pair (AA, 77)', '{{pairTypes}}', '{{pairCombos}}', '{{pairDeals}}'],
            ['Suited (AKs)', '{{suitedTypes}}', '{{suitedCombos}}', '{{suitedDeals}}'],
            ['Offsuit (AKo)', '{{offTypes}}', '{{offCombos}}', '{{offDeals}}'],
            ['All', '{{types}}', '', '{{dealsCheck}}']
          ]
        } },
        { mb: [
          'Any pocket pair:  {{pairDeals}} ÷ {{deals}} = <span class="hl">{{anyPair}}</span>',
          'Pocket aces:      {{pairCombos}} ÷ {{deals}}',
          'Ace-king, any suits:  ({{suitedCombos}} + {{offCombos}}) ÷ {{deals}}'
        ] },
        { pln: 'You\'re dealt a pocket pair about one hand in seventeen, aces {{aces}}, and ace-king {{akChance}}. That\'s why folding is most of poker.' },
        { term: '<dfn>Equity</dfn>: your share of the money in the middle, on average, if the hand is played to the end with no more betting: your chance of winning, plus half your chance of a tie.' },
        { box: 'met', body: [
          'A head start in a race. The runner who starts ahead usually wins, but not always, and how often depends on how big the lead is. A starting hand is a head start, not a result.'
        ] },
        'Against one opponent holding two random cards, with all five board cards to come:',
        { table: {
          head: ['Your hand', 'Equity v a random hand'],
          numeric: [1],
          rows: [
            ['[[As]][[Ah]] pocket aces', '{{eqAA|pct1}}'],
            ['[[As]][[Ks]] ace-king suited', '{{eqAKs|pct1}}'],
            ['[[As]][[Kh]] ace-king offsuit', '{{eqAKo|pct1}}'],
            ['[[2c]][[2d]] pocket twos', '{{eq22|pct1}}'],
            ['[[7s]][[6s]] seven-six suited', '{{eq76s|pct1}}'],
            ['[[7s]][[6h]] seven-six offsuit', '{{eq76o|pct1}}'],
            ['[[7c]][[2d]] seven-two offsuit', '{{eq72o|pct1}}']
          ]
        } },
        { pln: 'Even the best start loses about {{aaLoses}} of the time against one random hand. Being suited adds only a little: {{akSuitGain}} for ace-king, {{connSuitGain}} for seven-six, because it only helps when a flush comes. (These figures come from simulating 1.5 million deals each, so they are good to about a tenth of a point.)' },
        { why: 'which of these hands to play, and from which seat, is Module 3. It starts from these numbers.' },
        { recap: [
          '{{deals}} deals, {{types}} types: {{pairTypes}} pairs, {{suitedTypes}} suited, {{offTypes}} offsuit.',
          'A pair has {{pairCombos}} deals, a suited hand {{suitedCombos}}, an offsuit hand {{offCombos}}.',
          'Before the flop, a hand is a share of the pot, not a result.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { felt: { rows: [
            [{ label: 'You', cards: ['As', 'Ks'] }],
            [{ label: 'Your opponent', cards: ['2c', '2d'] }]
          ] } },
          'Right now your opponent is ahead: a pair of twos beats ace-high. You need help from the board: an ace or a king ({{akOuts}} of them left) to make a bigger pair, or a straight or a flush. They need the board to give you nothing.',
          'There are {{boards}} possible boards. Dealing out every one of them exactly:',
          { mb: [
            'Boards:    {{boards}}',
            'You win:   {{akWinPct}}',
            'They win:  {{twosWinPct}}',
            'Tie:       {{tiePct}}',
            'You:   {{akWinPct}} + {{tiePct}} ÷ {{half}} = <span class="hl">{{akEq}}</span>',
            'Them:  {{twosWinPct}} + {{tiePct}} ÷ {{half}} = <span class="hl">{{twosEq}}</span>'
          ] },
          { pln: 'It\'s a coin toss: you\'re ahead by the width of a hair. "Ace-king, easily" is wrong, but so is "a pair is always ahead".' }
        ] },
        { box: 'think', body: [
          '"They have a pair; I have two big cards. They\'re ahead now, but I have five cards to catch up. Big unpaired cards against a small pair: that\'s a coin toss, give or take."'
        ] },
        'Change one thing, the suits, and the answer moves:',
        { box: 'example', tag: 'Worked example: ace-king offsuit', body: [
          { felt: { rows: [
            [{ label: 'You', cards: ['As', 'Kh'] }],
            [{ label: 'Your opponent', cards: ['2c', '2d'] }]
          ] } },
          { mb: [
            'You win:   {{offAkWinPct}}',
            'They win:  {{offTwosWinPct}}',
            'Tie:       {{offTiePct}}',
            'You:   {{offAkWinPct}} + {{offTiePct}} ÷ {{half}} = <span class="hl">{{offAkEq}}</span>',
            'Them:  {{offTwosWinPct}} + {{offTiePct}} ÷ {{half}} = <span class="hl">{{offTwosEq}}</span>'
          ] },
          { pln: 'Without the flush chances, ace-king falls a few points behind. Suits never break a tie, but they do change how often you get there.' }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'The board is [[Ah]][[Jc]][[8d]][[5s]][[3h]]. You hold [[Ac]][[9d]]; your opponent holds [[Ad]][[Kc]]. Who wins?',
              verdict: 'Your opponent.',
              a: 'You both have a pair of aces. Your five: A A J 9 8. Theirs: A A K J 8. After the aces, their king beats your jack.',
              think: '"Same pair, so it\'s kickers. Their best side card is a king; mine is the jack on the board. They win."'
            },
            {
              q: 'The board is [[8s]][[8h]][[8d]][[Qc]][[Qs]]. You hold [[Ah]][[Kh]]; your opponent holds [[3c]][[2d]]. Who wins?',
              verdict: 'Split pot.',
              a: 'The board is already a full house, eights full of queens, and neither of you can beat it: your ace and king can\'t be part of a better full house. The board plays for both of you.',
              think: '"Full house on the board. Can either of us make a bigger one? No. Board plays: split."'
            },
            {
              q: 'How many different deals give you ace-king, and how often does it come?',
              verdict: '{{akCombos}} deals, {{akChance}}.',
              a: '{{suitedCombos}} suited (one for each suit) plus {{offCombos}} offsuit ({{suits}} × {{suits}} − {{suits}}): {{akCombos}} out of {{deals}}.',
              think: '"Four aces times four kings is sixteen. Out of thirteen hundred or so, that\'s about one in eighty."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: '"my spades beat your hearts."', right: 'suits never rank. Equal five cards split the pot.' },
            { wrong: 'a straight beats a flush because it\'s harder to make.', right: 'count them: {{straight}} straights, {{flush}} flushes. The rarer flush ranks higher.' },
            { wrong: '"my hand is my two cards."', right: 'your hand is the best five of seven. You may use both hole cards, one, or neither.' },
            { wrong: '"aces can\'t lose."', right: 'against one random hand they lose about {{aaLoses}} of the time. A starting hand is a chance, not a result.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Ranking, best first:',
            '  straight flush, four of a kind,',
            '  full house, flush, straight,',
            '  three of a kind, two pair,',
            '  one pair, high card',
            'Rule:  rarer ranks higher',
            'Ties:  card by card, highest first;',
            '       no suits; all equal → split',
            'Five-card hands:   {{total}}',
            'Starting hands:  {{deals}} deals,',
            '                 {{types}} types',
            'Deals: pair {{pairCombos}}, suited {{suitedCombos}}, offsuit {{offCombos}}',
            'Equity = win% + half of tie%'
          ] }
        ] },
        { recap: [
          'Rarer hands rank higher; count them by choosing ranks and suits.',
          'Your hand is the best five of seven; settle ties card by card, never by suit.',
          'The opening problem was a coin toss: {{akEq}} to {{twosEq}}. A starting hand is a head start, not a result.'
        ] }
      ]
    }
  ],
  practice: [
    { q: 'Which hand wins: a flush or a straight?', options: ['The flush', 'The straight'], answer: 'The flush', explain: 'There are {{flush}} flushes and {{straight}} straights among the {{total}} five-card hands. The rarer hand wins.' },
    { q: 'Which hand wins: three of a kind or two pair?', options: ['Three of a kind', 'Two pair'], answer: 'Three of a kind', explain: 'There are {{trips}} hands with three of a kind and {{twoPair}} with two pair. The rarer hand wins.' },
    { q: 'How many different two-card starting hands can you be dealt?', answer: 'deals', explain: '52 × 51 ÷ 2 = {{deals}}. Divide by 2 because the order of your two cards doesn\'t matter.' },
    { q: 'How many ways can you be dealt a pair of kings?', answer: 'pairCombos', explain: 'Four kings, choose two: 4 × 3 ÷ 2 = {{pairCombos}}.' },
    { q: 'How many ways can you be dealt ace-king, suited or not?', answer: 'akCombos', explain: '{{suitedCombos}} suited (one per suit) + {{offCombos}} offsuit = {{akCombos}}.' },
    { q: 'What is the chance of being dealt a pair, of any rank?', answer: 'anyPair', explain: '{{pairTypes}} ranks × {{pairCombos}} ways each = {{pairDeals}} deals. {{pairDeals}} ÷ {{deals}} = {{anyPair}}.' },
    { q: 'How many types of starting hand are there, counting pairs, suited hands and offsuit hands?', answer: 'types', explain: '{{pairTypes}} pairs + {{suitedTypes}} suited + {{offTypes}} offsuit = {{types}}.' },
    { q: 'You hold A♥ K♦. The board is Q♠ J♠ T♠ 4♠ 2♠. What is your best hand?', options: ['A straight, ace high', 'A flush', 'Ace high'], answer: 'A flush', explain: 'The five spades on the board are a flush, and a flush beats your ace-high straight. Your best five cards are the board itself, so any opponent with a spade higher than the two beats you.' }
  ]
};
