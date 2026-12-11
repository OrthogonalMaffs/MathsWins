/* Poker School, Module 6: Implied Odds.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/poker/module-6/index.html; the format and the teaching standard are
 * in .claude/rules/lesson-standard.md.
 *
 * Sources for inputs that are not counting rules: aj* are exact. A♣J♦ was
 * played against A♥K♠ over every flop, turn and river with eval7, 8 Dec 2026.
 * ajHitW/T/N cover only the 1,600 flops with an ace and no jack or king.
 */
'use strict';

var inputs = {
  deck: 52, held: 2, half: 2, order3: 6, pairLeft: 2, whole: 1,
  middle: 25, call: 10,
  shortStack: 40,
  // Reverse implied odds: A♣J♦ v A♥K♠
  bothHeld: 4, acesLeft: 2, jkLeft: 6,
  ajHitW: 221403, ajHitT: 42122, ajHitN: 1584000,
  ajEq: 0.2631,
  // Your turn
  q1middle: 15, q1call: 5, q2stack: 15,
  flushOuts: 9, unseenTurn: 46, q3middle: 60, q3call: 20
};

var results = {
  unseen: { is: 'deck - held', as: 'int' },
  flops: { is: '(deck - held) * (deck - held - 1) * (deck - held - 2) / order3', as: 'count' },
  setBlanks: { is: 'deck - held - pairLeft', as: 'int' },
  noSet: { is: '(deck - held - pairLeft) * (deck - held - pairLeft - 1) * (deck - held - pairLeft - 2) / order3', as: 'count' },
  setFlops: { is: 'flops - noSet', as: 'count' },
  setPct: { is: 'setFlops / flops', as: 'pct1' },
  // Pot odds alone
  need: { is: 'call / (middle + call)', as: 'pct1' },
  potOddsCmp: { is: 'setFlops / flops > call / (middle + call)', as: 'cmp' },
  // Break-even future winnings
  missShare: { is: 'noSet * call / setFlops', as: 'gbpAbs', sign: 'positive' },
  later: { is: 'noSet * call / setFlops - middle', as: 'gbpAbs', sign: 'positive' },
  stackOk: { is: 'shortStack > noSet * call / setFlops - middle', as: 'cmp' },
  // Reverse implied odds
  oppFlops: { is: '(deck - bothHeld) * (deck - bothHeld - 1) * (deck - bothHeld - 2) / order3', as: 'count' },
  others: { is: 'deck - bothHeld - acesLeft - jkLeft', as: 'int' },
  aceFlops: { is: '(acesLeft + others) * (acesLeft + others - 1) * (acesLeft + others - 2) / order3 - others * (others - 1) * (others - 2) / order3', as: 'count' },
  acePct: { is: 'aceFlops / oppFlops', as: 'pct1' },
  ajHitEq: { is: '(ajHitW + ajHitT / half) / ajHitN', as: 'pct1' },
  // Your turn
  q1setNeed: { is: 'noSet * q1call / setFlops - q1middle', as: 'gbpAbs', sign: 'positive' },
  q1miss: { is: 'noSet * q1call / setFlops', as: 'gbpAbs', sign: 'positive' },
  missTurn: { is: 'unseenTurn - flushOuts', as: 'int' },
  q3miss: { is: '(unseenTurn - flushOuts) * q3call / flushOuts', as: 'gbpAbs', sign: 'positive' },
  q3later: { is: '(unseenTurn - flushOuts) * q3call / flushOuts - q3middle', as: 'gbpAbs', sign: 'positive' },
  // Practice set
  p6need: { is: '10 / (30 + 10)', as: 'pct1' },
  p6miss: { is: 'noSet * 5 / setFlops', as: 'gbpAbs', sign: 'positive' },
  p6later: { is: 'noSet * 5 / setFlops - 20', as: 'gbpAbs', sign: 'positive' },
  p6fl: { is: '(unseenTurn - flushOuts) * 20 / flushOuts - 40', as: 'gbpAbs', sign: 'positive' }
};

module.exports = {
  course: 'poker',
  module: 6,
  title: 'Implied odds',
  sub: 'When the money you might win later changes what a call is worth now.',
  description: 'Poker implied odds worked out: how much more you must win later to justify a call, the stack that caps it, and when hitting still loses.',
  next: 'Next: Module 7, where you choose the size of your own bets and see what each size asks of your opponent.',

  inputs: inputs,
  results: results,

  hands: {},

  problem: [
    'Your opponent raises before the flop. You hold a small pair.',
    { felt: { rows: [[{ label: 'You', cards: ['4s', '4d'] }]] } },
    'There\'s {{middle|gbp}} in the middle and it costs {{call|gbp}} to call. You\'re hoping to flop a third four, a set, which would very likely win a big pot. Assume you\'ll fold on the flop whenever it doesn\'t come, losing nothing more.',
    'Module 2 says compare your chance with the price. You\'ll flop a set about one time in eight-and-a-half; the price needs better than one in four. Fold? Many players call anyway, "for the set". By the end of this module you\'ll know exactly what has to be true for that call to make money. (It\'s in section 4.)'
  ],
  one: 'If hitting your hand wins you more money later, a call can be worth it even when the pot alone says fold, but only if that money is really there.',
  outcomes: [
    'Work out how much more you need to win later for a call to break even.',
    'Use the stacks to check whether that money can exist.',
    'Spot when hitting your hand will still often lose.',
    'Decide whether a draw is worth calling once future money is counted.'
  ],
  why: 'Pot odds only count what\'s in the middle now. Many calls are won or lost on the money that goes in afterwards.',

  sections: [
    {
      title: 'What the pot doesn\'t count',
      body: [
        'Module 2 compared your chance of winning with the price of a call. That\'s right when the money in the middle is all you can win. Often it isn\'t: if you hit, your opponent may keep betting into you.',
        { term: '<dfn>Implied odds</dfn>: the money you expect to win on later betting rounds when your hand comes in, counted as if it were already in the pot.' },
        { term: '<dfn>A set</dfn>: three of a kind made with a pair in your hand and one matching card on the board.' },
        { box: 'example', tag: 'Worked example: pot odds alone', body: [
          { felt: { rows: [[{ label: 'You', cards: ['4s', '4d'] }]] } },
          'Two fours are left among the {{unseen}} unseen cards. The flop misses both in {{noSet}} of the {{flops}} possible flops:',
          { mb: [
            'Set:   {{setFlops}} ÷ {{flops}} = {{setPct}}',
            'Need:  {{call|gbp}} ÷ ({{middle|gbp}} + {{call|gbp}})',
            '  = {{need}}',
            '{{setPct}} {{potOddsCmp}} {{need}}'
          ] },
          { pln: 'On the money in the middle alone, the call loses: you hit far less often than the price needs.' }
        ] },
        { recap: [
          'Pot odds count only what\'s in the middle now.',
          'Implied odds add what you expect to win later when you hit.',
          'A pocket pair flops a set {{setPct}} of the time.'
        ] }
      ]
    },
    {
      title: 'How much more you need to win',
      body: [
        { box: 'met', body: [
          'Buying a ticket for a raffle where the prize grows after you\'ve bought in. The ticket can be worth it even if today\'s prize isn\'t enough, as long as the prize really will grow. Where the analogy stops: in poker the "growth" is your opponent\'s money, and they decide whether to add it.'
        ] },
        'When you miss, you lose your call. When you hit, you win what\'s in the middle plus whatever comes later. The call breaks even when the wins pay for the losses:',
        { mb: [
          'Later winnings needed',
          '  = misses × call ÷ hits − middle',
          '',
          'Fours, {{call|gbp}} to call, {{middle|gbp}} in:',
          '  = {{noSet}} × {{call|gbp}} ÷ {{setFlops}} − {{middle|gbp}}',
          '  = {{missShare}} − {{middle|gbp}}',
          '  = <span class="hl">{{later}}</span>'
        ] },
        { pln: 'You need to win about {{later}} more, on average, every time you flop a set: about five times what the call cost. Win less than that and the call loses money over time.' },
        { box: 'trap', tag: 'Trap question: is a set always worth chasing?', body: [
          'You\'ll win a big pot when the set comes, so isn\'t calling with any small pair always right?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> Only if the money is there to win. You need about {{later}} more when you hit. If your opponent has less than that left, or won\'t pay off, the call loses however good the set is.'
          ] } }
        ] },
        { term: '<dfn>The effective stack</dfn>: the smaller of your stack and your opponent\'s. It\'s the most either of you can win from the other in this hand.' },
        { why: 'the effective stack caps your implied odds. You can\'t win money your opponent doesn\'t have.' },
        { recap: [
          'Break-even later winnings = misses × call ÷ hits − middle.',
          'Small pairs need about five times the call back when the set comes.',
          'Check the effective stack: the money has to exist.'
        ] }
      ]
    },
    {
      title: 'When hitting still loses',
      body: [
        { term: '<dfn>Reverse implied odds</dfn>: money you expect to <em>lose</em> later because your hand improves but is still second best, so you keep putting money in.' },
        { box: 'example', tag: 'Worked example: the ace that hurts', body: [
          { felt: { rows: [
            [{ label: 'You', cards: ['Ac', 'Jd'] }],
            [{ label: 'Opponent', cards: ['Ah', 'Ks'] }]
          ] } },
          'You\'d love an ace on the flop. But if an ace comes without a jack or a king, you both have a pair of aces, and their king beats your jack.',
          { mb: [
            'Flops (four cards out):  {{oppFlops}}',
            'Ace, no jack or king:  {{aceFlops}}',
            'Share:  {{aceFlops}} ÷ {{oppFlops}} = {{acePct}}',
            'You win then:  {{ajHitEq}}'
          ] },
          { pln: 'About one flop in eleven gives you your ace with nothing else, and from there you win only about one time in seven. Your "hit" mostly makes you pay more to lose. (Over all boards, ace-jack wins {{ajEq|pct1}} against ace-king.)' }
        ] },
        { wonder: {
          title: 'Which draws have good implied odds?',
          body: [
            'Hands that win big when they hit: a set, or a flush with the ace of the suit, because nobody can hold a better flush. Hands that often lose when they hit: a flush draw without the ace (someone may hold a bigger one), the low end of a straight, and a hand whose kicker is outranked, like ace-jack against ace-king.'
          ]
        } },
        { recap: [
          'Reverse implied odds: hitting, but still losing, and paying more on the way.',
          'A♣J♦ v A♥K♠: an ace with no jack or king comes {{acePct}} of the time, and you win {{ajHitEq}}.',
          'Ask "if I hit, is it the best hand?" before counting future money.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { felt: { rows: [[{ label: 'You', cards: ['4s', '4d'] }]] } },
          { mb: [
            'Set:     {{setPct}}',
            'Need on pot odds:  {{need}}',
            'Later winnings needed:  {{later}}'
          ] },
          { pln: 'Call if you can expect to win about {{later}} or more after flopping a set; fold if you can\'t. With {{shortStack|gbp}} left behind, your opponent can\'t pay you that much: fold.' }
        ] },
        { box: 'think', body: [
          '"Seven-and-a-half to one against the set, and I\'m paying ten. I need about five times my call back when I hit. Do they have it, and will they pay it? If yes, call. If they\'re short or careful, fold."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'You hold a small pair. It costs {{q1call|gbp}} to call, with {{q1middle|gbp}} in the middle. How much more must you win when you flop a set?',
              assumes: ['foldOnMiss'],
              verdict: 'About {{q1setNeed}}.',
              a: '{{noSet}} × {{q1call|gbp}} ÷ {{setFlops}} = {{q1miss}}; take away the {{q1middle|gbp}} already in: {{q1setNeed}}.',
              think: '"Same seven-and-a-half to one. Five times seven and a half is thirty-seven fifty, less the fifteen: about twenty-two."'
            },
            {
              q: 'Same spot, but your opponent has only {{q2stack|gbp}} left after calling. Should you call?',
              assumes: ['foldOnMiss'],
              verdict: 'No.',
              a: 'You need about {{q1setNeed}} later, but you can win at most {{q2stack|gbp}} more: the effective stack caps your implied odds.',
              think: '"They can\'t pay me what I need. Fold."'
            },
            {
              q: 'On the turn you have a flush draw ({{flushOuts}} outs, {{unseenTurn}} unseen). It costs {{q3call|gbp}} with {{q3middle|gbp}} in the middle. How much more must you win on the river when it comes?',
              assumes: ['foldOnMiss'],
              verdict: 'About {{q3later}}.',
              a: '{{missTurn}} × {{q3call|gbp}} ÷ {{flushOuts}} = {{q3miss}}; less the {{q3middle|gbp}} in the middle: {{q3later}}.',
              think: '"About four to one against. Four twenties is eighty, a bit more; take off sixty: twenty-odd pounds."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: '"I\'m calling for the set": always, any stack.', right: 'work out the money you need later, and check it\'s there.' },
            { wrong: 'counting money the opponent doesn\'t have.', right: 'the effective stack caps what you can win.' },
            { wrong: 'treating every hit as a win.', right: 'ask whether the hand you hit is the best one; second best costs most.' },
            { wrong: 'calling non-nut flush draws for implied odds.', right: 'when they hit, a bigger flush may be waiting.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Later winnings needed',
            '  = misses × call ÷ hits',
            '    − middle now',
            'Small pair flops a set:  {{setPct}}',
            'Cap: the effective stack',
            'Reverse implied odds:',
            '  hit, but second best'
          ] }
        ] },
        { recap: [
          'Implied odds: future money you\'ll win when you hit.',
          'Small pairs need about {{later}} back for a {{call|gbp}} call into {{middle|gbp}}.',
          'The money must exist, and your hit must be the best hand.'
        ] }
      ]
    }
  ],
  practice: [
    { q: 'There is £30 in the middle and it costs £10 to call. On pot odds alone, how often must you win?', assumes: ['noMoreBetting'], answer: 'p6need', explain: '£10 ÷ (£30 + £10) = {{p6need}}.' },
    { q: 'You hold a pocket pair. What is the chance that the flop brings at least one more card of your rank?', answer: 'setPct', explain: '{{setFlops}} of the {{flops}} flops do: {{setFlops}} ÷ {{flops}} = {{setPct}}.' },
    { q: 'Small pair, £20 in the middle, £5 to call. How much more must you win, on average, each time you hit?', assumes: ['foldOnMiss'], answer: 'p6later', explain: 'You miss {{noSet}} flops for every {{setFlops}} you hit, at £5 a time: {{noSet}} × £5 ÷ {{setFlops}} = {{p6miss}} per hit. £20 of that is already in the middle: {{p6miss}} − £20 = {{p6later}}.' },
    { q: 'Same call, but your opponent has only £12 left to bet. Can the call pay?', assumes: ['foldOnMiss'], options: ['Yes', 'No'], answer: 'No', explain: 'You need {{p6later}} more each time you hit, and there is only £12 to win.' },
    { q: 'Flush draw on the turn: {{flushOuts}} outs, {{unseenTurn}} unseen cards. There is £40 in the middle, and it costs £20 to call. How much more must you win on the river, on average, when you hit?', assumes: ['foldOnMiss'], answer: 'p6fl', explain: '{{missTurn}} misses × £20 ÷ {{flushOuts}} hits = {{q3miss}} per hit. {{q3miss}} − £40 = {{p6fl}}.' },
    { q: 'Which hand has reverse implied odds?', assumes: [], options: ['One that often improves but is still second best', 'One that rarely hits but wins a big pot when it does'], answer: 'One that often improves but is still second best', explain: 'It keeps paying after it hits. In the module, ace-jack that pairs its ace against ace-king wins only {{ajHitEq}} of the time.' }
  ]
};
