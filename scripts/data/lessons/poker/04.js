/* Poker School, Module 4: Post-flop Fundamentals.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/poker/module-4/index.html; the format and the teaching standard are
 * in .claude/rules/lesson-standard.md.
 *
 * Every number here is counting: no simulated inputs.
 */
'use strict';

var inputs = {
  deck: 52, held: 2, half: 2, order3: 6, suits: 4, suit: 13,
  rankLeft: 3, pairLeft: 2,
  pot: 10, bet: 6,
  sizePot: 12, quarter: 3, third: 4, halfPot: 6, threeQ: 9,
  // Board texture example: you hold A♦A♣; board J♥T♠9♥
  straightHands: 3, heartsOnBoard: 2, overlap: 3, boardCards: 3,
  // Your turn
  q1pot: 10, q1bet: 5, q3pot: 8, q3bet: 4, q3fold: 0.6
};

var results = {
  whole: { is: '1', as: 'int' },
  unseen: { is: 'deck - held', as: 'int' },
  u1: { is: 'deck - held - 1', as: 'int' },
  u2: { is: 'deck - held - 2', as: 'int' },
  flops: { is: '(deck - held) * (deck - held - 1) * (deck - held - 2) / order3', as: 'count' },
  // Two unpaired cards
  outsPair: { is: 'rankLeft + rankLeft', as: 'int' },
  blanks: { is: 'deck - held - rankLeft - rankLeft', as: 'int' },
  b1: { is: 'deck - held - rankLeft - rankLeft - 1', as: 'int' },
  b2: { is: 'deck - held - rankLeft - rankLeft - 2', as: 'int' },
  missFlops: { is: 'blanks * (blanks - 1) * (blanks - 2) / order3', as: 'count' },
  hitFlops: { is: 'flops - missFlops', as: 'count' },
  missPct: { is: 'missFlops / flops', as: 'pct1' },
  hitPct: { is: 'whole - missFlops / flops', as: 'pct1' },
  // A pocket pair
  setBlanks: { is: 'deck - held - pairLeft', as: 'int' },
  s1: { is: 'deck - held - pairLeft - 1', as: 'int' },
  s2: { is: 'deck - held - pairLeft - 2', as: 'int' },
  noSet: { is: 'setBlanks * (setBlanks - 1) * (setBlanks - 2) / order3', as: 'count' },
  setPct: { is: 'whole - noSet / flops', as: 'pct1' },
  setOneIn: { is: '(flops - noSet) / flops', as: 'oneIn' },
  // Two suited cards
  suitLeft: { is: 'suit - held', as: 'int' },
  offSuit: { is: 'deck - suit', as: 'int' },
  flushFlops: { is: '(suit - held) * (suit - held - 1) * (suit - held - 2) / order3', as: 'int' },
  flushPct: { is: 'flushFlops / flops', as: 'pct2' },
  drawFlops: { is: '(suit - held) * (suit - held - 1) / half * (deck - suit)', as: 'count' },
  drawPct: { is: 'drawFlops / flops', as: 'pct1' },
  // Board texture
  oppDeals: { is: '(deck - held - boardCards) * (deck - held - boardCards - 1) / half', as: 'count' },
  oppRest: { is: 'deck - held - boardCards', as: 'int' },
  oppRest1: { is: 'deck - held - boardCards - 1', as: 'int' },
  perHand: { is: 'suits * suits', as: 'int' },
  straightDeals: { is: 'straightHands * suits * suits', as: 'int' },
  heartsLeft: { is: 'suit - heartsOnBoard', as: 'int' },
  heartsLeft1: { is: 'suit - heartsOnBoard - 1', as: 'int' },
  drawDeals: { is: '(suit - heartsOnBoard) * (suit - heartsOnBoard - 1) / half', as: 'int' },
  wetDeals: { is: 'straightDeals + drawDeals - overlap', as: 'int' },
  wetPct: { is: 'wetDeals / oppDeals', as: 'pct1' },
  // Bluff maths
  inMiddle: { is: 'pot + bet', as: 'gbp' },
  foldNeed: { is: 'bet / (pot + bet)', as: 'pct1' },
  qNeed: { is: 'quarter / (sizePot + quarter)', as: 'pct1' },
  tNeed: { is: 'third / (sizePot + third)', as: 'pct1' },
  hNeed: { is: 'halfPot / (sizePot + halfPot)', as: 'pct1' },
  tqNeed: { is: 'threeQ / (sizePot + threeQ)', as: 'pct1' },
  pNeed: { is: 'sizePot / (sizePot + sizePot)', as: 'pct1' },
  // The opening problem
  works: { is: 'missFlops / flops > bet / (pot + bet)', as: 'cmp' },
  winPart: { is: 'missFlops * pot', as: 'gbp' },
  losePart: { is: 'hitFlops * bet', as: 'gbp' },
  ev: { is: '(missFlops * pot - hitFlops * bet) / flops', as: 'gbpSigned', sign: 'positive' },
  // Your turn
  q1need: { is: 'q1bet / (q1pot + q1bet)', as: 'pct1' },
  q3win: { is: 'q3fold * q3pot', as: 'gbpAbs', sign: 'positive' },
  q3lose: { is: '(1 - q3fold) * q3bet', as: 'gbpAbs', sign: 'positive' },
  q3ev: { is: 'q3fold * q3pot - (1 - q3fold) * q3bet', as: 'gbpSigned' },
  // Practice set
  p4fold: { is: '20 / (30 + 20)', as: 'pct1' },
  p4quarter: { is: '10 / (40 + 10)', as: 'pct1' },
  p4win: { is: '0.45 * 50', as: 'gbpAbs', sign: 'positive' },
  p4lose: { is: '0.55 * 25', as: 'gbpAbs', sign: 'positive' },
  p4ev: { is: '0.45 * 50 - 0.55 * 25', as: 'gbpSigned' },
  p4need: { is: '25 / (50 + 25)', as: 'pct1' },
  hitSet: { is: 'flops - noSet', as: 'count' }
};

module.exports = {
  course: 'poker',
  module: 4,
  title: 'Post-flop fundamentals',
  sub: 'What the flop usually gives you, and the price of a bluff.',
  description: 'What the poker flop usually gives you, counted exactly: pairs, sets and flush draws, wet and dry boards, and how often a bluff must work.',
  next: 'Next: Module 5, where you stop guessing one hand and work out your chances against everything an opponent might hold.',

  inputs: inputs,
  results: results,

  hands: {
    miss: { hole: ['As', 'Kc'], board: ['8h', '7d', '2c'] },
    wet: { hole: ['Ad', 'Ac'], board: ['Jh', 'Ts', '9h'] },
    dry: { hole: ['Ad', 'Ac'], board: ['Kd', '7c', '2s'] }
  },

  problem: [
    'You raised before the flop with ace-king and one player called. The flop misses you completely.',
    { felt: { hand: 'miss' } },
    'Your opponent checks to you. Should you bet {{bet|gbp}} into the {{pot|gbp}} pot, with nothing?',
    'Assume your opponent has two cards that don\'t make a pair, and will fold whenever the flop has missed both of them and call otherwise; and that when they call, you lose your bet.',
    'Most players either always bet here or never do. By the end of this module you\'ll work out whether this bet makes money, and how much. (It\'s in section 4.)'
  ],
  one: 'Most flops miss most hands, so a bet often wins the pot on its own, and the bet only has to work often enough to pay for itself.',
  outcomes: [
    'Work out how often the flop gives you a pair, a set or a flush draw.',
    'Tell a dry board from a wet one, and count how many hands a wet board helps.',
    'Work out how often a bet must make an opponent fold to break even.',
    'Decide whether a bet with nothing is worth it, and say what it wins or loses on average.'
  ],
  why: 'Most of the money in poker changes hands after the flop. These counts tell you what your opponent probably has, and what your bets have to achieve.',

  sections: [
    {
      title: 'What the flop usually gives you',
      body: [
        { term: '<dfn>The flop</dfn>: the first three shared cards, dealt face up together after the first round of betting.' },
        'You hold two cards, so {{unseen}} are unseen. The flop is three of them, in any order:',
        { mb: [
          'Flops:  {{unseen}} × {{u1}} × {{u2}} ÷ {{order3}} = <span class="hl">{{flops}}</span>'
        ] },
        { pln: 'Nearly twenty thousand flops are possible. Count the ones that help you, and you know how often you\'ll be helped.' },
        { box: 'example', tag: 'Worked example: two cards that don\'t pair', body: [
          { felt: { rows: [[{ label: 'You', cards: ['As', 'Kc'] }]] } },
          'Any of the {{rankLeft}} other aces or {{rankLeft}} other kings would give you a pair. The other {{blanks}} cards miss. Count the flops that are all misses:',
          { mb: [
            'Miss:   {{blanks}} × {{b1}} × {{b2}} ÷ {{order3}} = {{missFlops}}',
            'Share:  {{missFlops}} ÷ {{flops}} = <span class="hl">{{missPct}}</span>'
          ] },
          { pln: 'Ace-king misses the flop about two times in three. So does any other pair of unpaired cards: the count only depends on there being {{outsPair}} cards that pair you.' }
        ] },
        { term: '<dfn>A set</dfn>: three of a kind made with a pair in your hand and one matching card on the board.' },
        { term: '<dfn>A flush draw</dfn>: four cards of one suit between your hand and the board. One more of that suit makes a flush.' },
        { mb: [
          'A pocket pair:',
          'No set:  {{setBlanks}} × {{s1}} × {{s2}} ÷ {{order3}} = {{noSet}}',
          'Set or better:',
          '  = {{whole}} − {{noSet}} ÷ {{flops}}',
          '  = <span class="hl">{{setPct}}</span>',
          '',
          'Two suited cards:',
          'Flush:       {{flushFlops}} ÷ {{flops}} = {{flushPct}}',
          'Flush draw:  {{drawFlops}} ÷ {{flops}} = {{drawPct}}'
        ] },
        { pln: 'A pocket pair flops a set {{setOneIn}}. Two suited cards flop a flush less than once in a hundred, and four to a flush about one time in nine.' },
        { box: 'trap', tag: 'Trap question: does a strong hand usually hit?', body: [
          'Ace-king is one of the best starting hands. Surely it usually hits the flop?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: it misses {{missPct}} of the time.</strong> Strength before the flop is about which cards you hold, not how often they connect. Every two unpaired cards, ace-king included, pair the flop only {{hitPct}} of the time.'
          ] } }
        ] },
        { wonder: {
          title: 'Is it the same for my opponent?',
          body: [
            'Yes. If they hold two cards that don\'t make a pair, the flop misses both of them about two times in three as well. Most of the time, neither of you has much. That\'s why betting matters so much after the flop.'
          ]
        } },
        { recap: [
          'There are {{flops}} possible flops for your two cards.',
          'Two unpaired cards miss the flop {{missPct}} of the time; a pocket pair flops a set {{setPct}}.',
          'Two suited cards flop a flush {{flushPct}}, four to a flush {{drawPct}}.'
        ] }
      ]
    },
    {
      title: 'Dry boards and wet boards',
      body: [
        { term: '<dfn>Dry, wet.</dfn> A <strong>dry</strong> board has cards that don\'t work together: different suits, far apart in rank. A <strong>wet</strong> board has cards close in rank or of one suit, so many hands already make something strong or are one card away.' },
        { box: 'example', tag: 'Worked example: how many hands does a wet board help?', body: [
          { felt: { hand: 'wet' } },
          'You hold two aces. The board is jack, ten, nine, two of them hearts. Your opponent can hold any two of the {{oppRest}} cards you can\'t see: {{oppRest}} × {{oppRest1}} ÷ {{half}} = {{oppDeals}} deals. How many of them already have a straight, or hold two hearts and need one more for a flush?',
          { mb: [
            'Straights (KQ, Q8, 87): {{straightHands}} × {{perHand}} = {{straightDeals}}',
            'Two hearts:  {{heartsLeft}} × {{heartsLeft1}} ÷ {{half}} = {{drawDeals}}',
            'Counted twice:  {{overlap}}',
            'Together:  {{straightDeals}} + {{drawDeals}} − {{overlap}} = {{wetDeals}}',
            'Share:  {{wetDeals}} ÷ {{oppDeals}} = <span class="hl">{{wetPct}}</span>'
          ] },
          { pln: 'About one opponent hand in eleven already beats your aces or is one heart from a flush, before you count all the other straight draws. On a dry board like king, seven, two of three suits, none does.' }
        ] },
        { felt: { hand: 'dry' } },
        { pln: 'Dry: no straight is possible with two cards, and no flush draw. A pair of aces here is very rarely behind.' },
        { why: 'a bet with nothing works when your opponent has nothing too. That happens far more often on a dry board than a wet one.' },
        { recap: [
          'Dry boards: cards that don\'t connect. Few hands improve.',
          'Wet boards: close ranks, two of a suit. Many hands are strong or drawing.',
          'Count the hands a board helps, and remove the ones counted twice.'
        ] }
      ]
    },
    {
      title: 'The price of a bluff',
      body: [
        { term: '<dfn>A bluff</dfn>: a bet made with a hand that will probably lose if called, to make a better hand fold.' },
        { term: '<dfn>A continuation bet</dfn>: a bet on the flop by the player who raised before it, carrying on as if the flop helped, whether it did or not.' },
        { box: 'met', body: [
          'A shop that sells £6 umbrellas and makes £10 on every sale it makes. It doesn\'t need everyone to buy; it needs enough of them to cover the umbrellas that don\'t sell. A bluff is the same: it costs the bet when it fails and wins the pot when it works. Where the analogy stops: a poker opponent can see you coming, and adjusts.'
        ] },
        'A bluff that\'s called loses your bet. One that works wins the pot that\'s already there. So it breaks even when:',
        { mb: [
          'Folds needed = bet ÷ (pot + bet)',
          '',
          '{{bet|gbp}} into {{pot|gbp}}:  {{bet|gbp}} ÷ ({{pot|gbp}} + {{bet|gbp}}) = <span class="hl">{{foldNeed}}</span>'
        ] },
        { pln: 'You risk {{bet|gbp}} to win {{pot|gbp}}, so the bluff pays if they fold more than {{foldNeed}} of the time.' },
        'The smaller the bet, the less often it needs to work. With a {{sizePot|gbp}} pot:',
        { table: {
          head: ['Bet', 'Size', 'Folds needed'],
          numeric: [1, 2],
          rows: [
            ['A quarter of the pot', '{{quarter|gbp}}', '{{qNeed}}'],
            ['A third of the pot', '{{third|gbp}}', '{{tNeed}}'],
            ['Half the pot', '{{halfPot|gbp}}', '{{hNeed}}'],
            ['Three-quarters of the pot', '{{threeQ|gbp}}', '{{tqNeed}}'],
            ['The whole pot', '{{sizePot|gbp}}', '{{pNeed}}']
          ]
        } },
        { box: 'trap', tag: 'Trap question: a third of the pot, a third of the time?', body: [
          'You bet a third of the pot. Your friend says it has to work a third of the time. Right?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: a quarter.</strong> You risk {{third|gbp}} to win the {{sizePot|gbp}} already there, so it pays when {{third|gbp}} ÷ ({{sizePot|gbp}} + {{third|gbp}}) = {{tNeed}} of opponents fold. Divide by the pot plus your bet, not by the pot.'
          ] } }
        ] },
        { recap: [
          'A bluff needs folds more often than bet ÷ (pot + bet).',
          'Half-pot needs {{hNeed}}; a pot-sized bet needs {{pNeed}}.',
          'Smaller bets need to work less often, which suits dry boards where they usually will.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { felt: { hand: 'miss', money: { pot: 'pot', bet: 'bet' } } },
          'Under the assumption, they fold whenever the flop missed both their cards, which a flop does {{missPct}} of the time. Your bet needs {{foldNeed}}.',
          { mb: [
            'Folds:   {{missFlops}} ÷ {{flops}} = {{missPct}}',
            'Needed:  {{bet|gbp}} ÷ ({{pot|gbp}} + {{bet|gbp}}) = {{foldNeed}}',
            '{{missPct}} {{works}} {{foldNeed}}  →  <span class="hl">Bet</span>',
            '',
            'Folds win:   {{missFlops}} × {{pot|gbp}} = {{winPart}}',
            'Calls lose:  {{hitFlops}} × {{bet|gbp}} = {{losePart}}',
            'EV:  ({{winPart}} − {{losePart}}) ÷ {{flops}}',
            '  = <span class="hl">{{ev}}</span>'
          ] },
          { pln: 'They fold about two times in three; you need a bit over one in three. On average the bet makes about {{ev|gbpAbs}} each time, even though you hold nothing.' }
        ] },
        { box: 'think', body: [
          '"Most flops miss most hands. They need to fold more than six out of sixteen; they\'ll miss about two times in three. Bet, and keep it small on a dry board like this."'
        ] },
        { wonder: {
          title: 'Won\'t a real opponent sometimes call with nothing, or fold a pair?',
          body: [
            'Yes. The assumption makes the arithmetic clear, but real players don\'t follow it exactly. The method doesn\'t change: estimate how often they\'ll fold, compare it with bet ÷ (pot + bet), and bet only when the first is bigger. How to estimate that for a particular player is Module 8.'
          ]
        } },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'You bet {{q1bet|gbp}} into a {{q1pot|gbp}} pot with nothing. How often must your opponent fold for it to break even?',
              assumes: ['loseWhenCalled'],
              verdict: '{{q1need}}.',
              a: '{{q1bet|gbp}} ÷ ({{q1pot|gbp}} + {{q1bet|gbp}}) = {{q1need}}.',
              think: '"Half the pot. I risk one to win two: I need one fold in three."'
            },
            {
              q: 'You hold a pocket pair. How often does the flop give you a set or better?',
              verdict: '{{setPct}}, {{setOneIn}}.',
              a: 'No set: {{setBlanks}} × {{s1}} × {{s2}} ÷ {{order3}} = {{noSet}} of {{flops}} flops. So a set or better {{setPct}}.',
              think: '"Two cards left of my rank, three chances: about two times three, just under twelve per cent. One in eight or so."'
            },
            {
              q: 'You bet {{q3bet|gbp}} into an {{q3pot|gbp}} pot with nothing, and you expect a fold {{q3fold|pct0}} of the time. What does the bet make on average?',
              assumes: ['loseWhenCalled'],
              verdict: '{{q3ev}}.',
              a: 'Folds win {{q3fold|pct0}} × {{q3pot|gbp}} = {{q3win}}; calls lose (1 − {{q3fold|dec3}}) × {{q3bet|gbp}} = {{q3lose}}. {{q3win}} − {{q3lose}} = {{q3ev}}.',
              think: '"Six times in ten I win eight, four times in ten I lose four. Forty-eight minus sixteen over ten: three pounds twenty."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: '"I have ace-king, I\'ll usually hit."', right: 'it misses the flop {{missPct}} of the time, like any two unpaired cards.' },
            { wrong: 'a bluff of a third of the pot needs a third of folds.', right: 'bet ÷ (pot + bet): {{tNeed}}.' },
            { wrong: 'bluffing a wet board as often as a dry one.', right: 'count the hands it helps: on J♥T♠9♥ about one in eleven already beat aces or draw to a flush.' },
            { wrong: 'counting a hand twice when it\'s both a straight and a flush draw.', right: 'add the counts, then take away the overlap.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Flops (two cards held):  {{flops}}',
            'Two unpaired cards miss:  {{missPct}}',
            'Pocket pair flops a set:  {{setPct}}',
            'Suited: flush {{flushPct}}, draw {{drawPct}}',
            'Folds needed = bet ÷ (pot + bet)',
            'EV of a bluff = folds × pot',
            '              − ({{whole}} − folds) × bet'
          ] }
        ] },
        { recap: [
          'Most flops miss most hands: {{missPct}} for any two unpaired cards.',
          'A bluff needs folds more often than bet ÷ (pot + bet).',
          'The opening bet makes about {{ev|gbpAbs}} on average under the assumption: bet.'
        ] }
      ]
    }
  ],
  practice: [
    { q: 'You hold two unpaired cards. What share of flops pairs neither of them?', answer: 'missPct', explain: '{{missFlops}} of the {{flops}} flops miss both cards: {{missFlops}} ÷ {{flops}} = {{missPct}}.' },
    { q: 'You hold a pocket pair. How many of the {{flops}} flops contain at least one of the two other cards of your rank, giving you a set or better?', answer: 'hitSet', explain: '{{flops}} − {{noSet}} flops without your rank = {{hitSet}}.' },
    { q: 'You hold two cards of one suit. What is the chance the flop brings exactly two more of that suit?', answer: 'drawPct', explain: '{{drawFlops}} ÷ {{flops}} = {{drawPct}}.' },
    { q: 'The pot is £30 and you bluff £20. How often must your opponent fold for the bluff to break even?', assumes: ['loseWhenCalled'], answer: 'p4fold', explain: 'You risk £20 to win £30: £20 ÷ (£30 + £20) = {{p4fold}}.' },
    { q: 'You bluff £10 into a £40 pot. How often must they fold?', assumes: ['loseWhenCalled'], answer: 'p4quarter', explain: '£10 ÷ (£40 + £10) = {{p4quarter}}. A small bet needs few folds.' },
    { q: 'The pot is £50 and you bluff £25. They fold 45% of the time. What does the bluff make on average?', assumes: ['loseWhenCalled'], answer: 'p4ev', explain: 'Folds: 0.45 × £50 = {{p4win}}. Calls: 0.55 × £25 = {{p4lose}}. {{p4win}} − {{p4lose}} = {{p4ev}}.' },
    { q: 'Same bluff, £25 into £50, but this opponent folds only 30% of the time. Does it make money?', assumes: ['loseWhenCalled'], options: ['Yes', 'No'], answer: 'No', explain: 'It needs £25 ÷ (£50 + £25) = {{p4need}} folds to break even, and 30% is less.' }
  ]
};
