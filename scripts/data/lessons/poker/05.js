/* Poker School, Module 5: Equity vs Range.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/poker/module-5/index.html; the format and the teaching standard are
 * in .claude/rules/lesson-standard.md.
 *
 * Sources: the *W (wins) and *T (ties) inputs are exact. J♠J♥ was played
 * against every combination of AA, KK, QQ, AKs and AKo, and every one of the
 * 1,712,304 boards dealt out for each, with eval7, 8 Dec 2026.
 */
'use strict';

var inputs = {
  deck: 52, held: 2, half: 2, suits: 4, order5: 120, whole: 1,
  handsInRange: 4, pairTypes: 3,
  aaW: 1915950, aaT: 41730, kkW: 1874550, kkT: 44856, qqW: 1830192, qqT: 45078,
  aksW: 3686838, aksT: 28790, akoW: 11639766, akoT: 83502,
  call: 40, potAfter: 100, cheapCall: 30,
  // Your turn
  qTypes: 5, qGroupA: 6, qGroupB: 12, qEqA: 0.8, qEqB: 0.3
};

var results = {
  pairCombos: { is: 'suits * (suits - 1) / half', as: 'int' },
  suitedCombos: { is: 'suits', as: 'int' },
  offCombos: { is: 'suits * suits - suits', as: 'int' },
  akCombos: { is: 'suits + suits * suits - suits', as: 'int' },
  pairsCombos: { is: 'pairTypes * suits * (suits - 1) / half', as: 'int' },
  rangeCombos: { is: 'pairsCombos + akCombos', as: 'int' },
  // Blockers: you hold A♠K♣
  aaLeft: { is: '(suits - 1) * (suits - 2) / half', as: 'int' },
  kkLeft: { is: '(suits - 1) * (suits - 2) / half', as: 'int' },
  akLeft: { is: '(suits - 1) * (suits - 1)', as: 'int' },
  akLost: { is: 'akCombos - akLeft', as: 'int' },
  // Boards
  boards: { is: '(deck - held - held) * (deck - held - held - 1) * (deck - held - held - 2) * (deck - held - held - 3) * (deck - held - held - 4) / order5', as: 'count' },
  // Equity of J♠J♥ against each hand
  eqAA: { is: '(aaW + aaT / half) / (pairCombos * boards)', as: 'pct1' },
  eqKK: { is: '(kkW + kkT / half) / (pairCombos * boards)', as: 'pct1' },
  eqQQ: { is: '(qqW + qqT / half) / (pairCombos * boards)', as: 'pct1' },
  eqAK: { is: '(aksW + akoW + (aksT + akoT) / half) / (akCombos * boards)', as: 'pct1' },
  // By group, to two places so the working reproduces
  pairsEq: { is: '(aaW + kkW + qqW + (aaT + kkT + qqT) / half) / (pairsCombos * boards)', as: 'pct2' },
  akEq: { is: '(aksW + akoW + (aksT + akoT) / half) / (akCombos * boards)', as: 'pct2' },
  rangeEq: { is: '(aaW + kkW + qqW + aksW + akoW + (aaT + kkT + qqT + aksT + akoT) / half) / (rangeCombos * boards)', as: 'pct1' },
  naive: { is: '(eqAA + eqKK + eqQQ + eqAK) / handsInRange', as: 'pct1' },
  akShare: { is: 'akCombos / rangeCombos', as: 'pct0' },
  // The decision
  need: { is: 'call / potAfter', as: 'pct1' },
  callNo: { is: 'rangeEq > call / potAfter', as: 'cmp' },
  verdict: { is: 'rangeEq > call / potAfter', as: 'callFold' },
  ev: { is: 'rangeEq * potAfter - call', as: 'gbpSigned', sign: 'negative' },
  cheapNeed: { is: 'cheapCall / potAfter', as: 'pct1' },
  cheapCmp: { is: 'rangeEq > cheapCall / potAfter', as: 'cmp' },
  cheapVerdict: { is: 'rangeEq > cheapCall / potAfter', as: 'callFold' },
  cheapEv: { is: 'rangeEq * potAfter - cheapCall', as: 'gbpSigned' },
  // Your turn
  qCombos: { is: 'qTypes * suits * (suits - 1) / half', as: 'int' },
  qAces: { is: '(suits - 1) * (suits - 2) / half', as: 'int' },
  qAk: { is: '(suits - 1) * suits', as: 'int' },
  qAll: { is: 'qGroupA + qGroupB', as: 'int' },
  qEq: { is: '(qGroupA * qEqA + qGroupB * qEqB) / (qGroupA + qGroupB)', as: 'pct1' },
  // Practice set
  p5range: { is: '6 + 6 + 16', as: 'int' },
  p5ak: { is: '3 * 4', as: 'int' },
  p5eq: { is: '(12 * 0.7 + 6 * 0.2) / (12 + 6)', as: 'pct1' },
  p5need: { is: '25 / 100', as: 'pct1' },
  p5ev: { is: '0.45 * 120 - 50', as: 'gbpSigned' }
};

module.exports = {
  course: 'poker',
  module: 5,
  title: 'Equity vs range',
  sub: 'Stop guessing their one hand. Work out your chances against all of them.',
  description: 'Poker equity against a range, counted exactly: combinations, blockers, and why your chance against a range is a weighted average.',
  next: 'Next: Module 6, where money you might win later changes what a call is worth now.',

  inputs: inputs,
  results: results,

  hands: {},

  problem: [
    'You hold a pair of jacks. A careful player moves all their chips in before the flop.',
    { felt: { rows: [[{ label: 'You', cards: ['Js', 'Jh'] }]] } },
    'You decide, from how they play, that they hold one of these: <strong>queens, kings, aces or ace-king</strong>, and nothing else. Calling costs {{call|gbp}}, and the pot will then be {{potAfter|gbp}}, so you need to win {{need}} of the time.',
    'Call or fold? Many players say "it\'s probably ace-king, call", or "I\'m behind three of the four hands, fold". By the end of this module you\'ll work out your exact chance. (It\'s in section 4.)'
  ],
  one: 'Count how many ways each hand in their range can be dealt, then average your chances against them, weighting each hand by its count.',
  outcomes: [
    'Count the combinations of any hand, and of a whole range.',
    'Take away the combinations your own cards make impossible.',
    'Work out your equity against a range as a weighted average.',
    'Decide whether to call by comparing that equity with the price.'
  ],
  why: 'You almost never know an opponent\'s exact hand. You can nearly always narrow it to a set of hands, and this is how you turn that into a number.',

  sections: [
    {
      title: 'Ranges and combinations',
      body: [
        { term: '<dfn>A range</dfn>: all the hands a player might hold, given what they\'ve done. <strong>QQ+</strong> means queens or a better pair; <strong>AK</strong> means ace-king of any suits.' },
        { term: '<dfn>A combination</dfn> (combo): one particular pair of cards. [[As]][[Ah]] and [[Ad]][[Ac]] are two combinations of the same hand, aces.' },
        'Each kind of hand comes in a fixed number of combinations:',
        { mb: [
          'Pair (AA):     {{suits}} × ({{suits}} − {{whole}}) ÷ {{half}} = {{pairCombos}}',
          'Suited (AKs):  {{suitedCombos}}',
          'Offsuit (AKo): {{suits}} × {{suits}} − {{suits}} = {{offCombos}}',
          'AK, any suits: {{suitedCombos}} + {{offCombos}} = {{akCombos}}'
        ] },
        { pln: 'A pair can be dealt {{pairCombos}} ways; ace-king {{akCombos}} ways. So in a range, ace-king counts for more than any one pair.' },
        { box: 'example', tag: 'Worked example: the opening range', body: [
          'Their range is QQ, KK, AA and AK. Your jacks don\'t use a queen, king or ace, so nothing is removed:',
          { mb: [
            'QQ, KK, AA:   {{pairTypes}} × {{pairCombos}} = {{pairsCombos}}',
            'AK:           {{akCombos}}',
            'Range:        {{pairsCombos}} + {{akCombos}} = <span class="hl">{{rangeCombos}}</span>'
          ] },
          { pln: '{{rangeCombos}} combinations in all, and {{akCombos}} of them are ace-king: almost half the range, though it\'s only one hand of the four.' }
        ] },
        { recap: [
          'A range is a set of hands; each hand is several combinations.',
          'Pair {{pairCombos}}, suited {{suitedCombos}}, offsuit {{offCombos}}, any-suit unpaired hand {{akCombos}}.',
          'QQ+ and AK: {{pairsCombos}} + {{akCombos}} = {{rangeCombos}} combinations.'
        ] }
      ]
    },
    {
      title: 'Blockers: your cards change theirs',
      body: [
        { term: '<dfn>A blocker</dfn>: a card in your hand that an opponent\'s hand would need. Holding it means fewer combinations of that hand are possible.' },
        { box: 'example', tag: 'Worked example: holding ace-king', body: [
          { felt: { rows: [[{ label: 'You', cards: ['As', 'Kc'] }]] } },
          'Three aces and three kings are left for your opponent:',
          { mb: [
            'AA left:  ({{suits}} − {{whole}}) × ({{suits}} − {{half}}) ÷ {{half}} = {{aaLeft}}',
            'KK left:  {{kkLeft}}',
            'AK left:  ({{suits}} − {{whole}}) × ({{suits}} − {{whole}}) = {{akLeft}}'
          ] },
          { pln: 'Your ace and king cut their aces and their kings from {{pairCombos}} combinations to {{aaLeft}} each, and their ace-king from {{akCombos}} to {{akLeft}}.' }
        ] },
        { box: 'trap', tag: 'Trap question: how much does one ace and one king block?', body: [
          'A common claim is that holding A♠K♣ cuts the combinations of ace-king from 16 to 6. Is that right?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: to {{akLeft}}.</strong> Three aces are left and three kings are left, and any ace goes with any king: {{akLeft}} combinations. Blockers matter, but count them rather than remember them.'
          ] } }
        ] },
        { why: 'blockers change the shape of a range, so they change your chances against it. They\'re also why some hands make better bluffs than others, which comes in later modules.' },
        { recap: [
          'Your own cards remove combinations from your opponent\'s range.',
          'Holding A♠K♣: AA {{aaLeft}}, KK {{kkLeft}}, AK {{akLeft}}.',
          'Count blocked combinations; don\'t guess them.'
        ] }
      ]
    },
    {
      title: 'Equity against a range',
      body: [
        { term: '<dfn>Equity</dfn>: your share of the pot, on average, if the hand is played to the end with no more betting: your chance of winning plus half your chance of a tie.' },
        'Against each hand in the range your jacks have a different chance. Dealing out every possible board for every combination:',
        { table: {
          head: ['They hold', 'Combinations', 'Your equity'],
          numeric: [1, 2],
          rows: [
            ['AA', '{{pairCombos}}', '{{eqAA}}'],
            ['KK', '{{pairCombos}}', '{{eqKK}}'],
            ['QQ', '{{pairCombos}}', '{{eqQQ}}'],
            ['AK', '{{akCombos}}', '{{eqAK}}']
          ]
        } },
        { wonder: {
          title: 'Why so bad against pairs and so good against ace-king?',
          body: [
            'Against a bigger pair you need one of the two jacks left, or something unusual: you\'re a big underdog. Against ace-king you\'re already ahead, and it needs an ace or a king to pass you: a slight favourite. It\'s Module 1\'s coin-toss race, with you holding the pair.'
          ]
        } },
        { box: 'example', tag: 'Worked example: weighting by combinations', body: [
          'Your equity against the range is the average over all {{rangeCombos}} combinations, so each hand counts as many times as it can be dealt:',
          { mb: [
            'QQ, KK, AA:  {{pairsCombos}} combos, {{pairsEq}}',
            'AK:          {{akCombos}} combos, {{akEq}}',
            'Range:',
            '  = ({{pairsCombos}} × {{pairsEq}} + {{akCombos}} × {{akEq}}) ÷ {{rangeCombos}}',
            '  = <span class="hl">{{rangeEq}}</span>'
          ] },
          { pln: 'You\'re a big underdog to {{pairsCombos}} of the combinations and a small favourite against {{akCombos}}. Together that\'s {{rangeEq}}: a bit better than one time in three.' }
        ] },
        { box: 'trap', tag: 'Trap question: just average the four hands?', body: [
          'There are four hands in the range. Why not add your four equities and divide by four?',
          { details: { summary: 'Show the answer', body: [
            '<strong>Because ace-king is {{akShare}} of the range, not a quarter of it.</strong> Averaging the four hands gives ({{eqAA}} + {{eqKK}} + {{eqQQ}} + {{eqAK}}) ÷ {{handsInRange}} = {{naive}}, far too low. Weight each hand by its combinations: {{rangeEq}}.'
          ] } }
        ] },
        { box: 'think', body: [
          '"Three pairs at six each is eighteen; ace-king is sixteen. So it\'s about half and half. I\'m about one in five against the pairs and a bit over half against ace-king: call it about 36%."'
        ] },
        { recap: [
          'Equity against a range = the average over every combination.',
          'Weight each hand by its combinations, never by one each.',
          'J♠J♥ against QQ+ and AK: {{rangeEq}}.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { felt: { rows: [[{ label: 'You', cards: ['Js', 'Jh'] }]] } },
          { mb: [
            'You have:   {{rangeEq}}',
            'You need:   {{call|gbp}} ÷ {{potAfter|gbp}} = {{need}}',
            '{{rangeEq}} {{callNo}} {{need}}  →  <span class="hl">{{verdict}}</span>',
            'EV:  {{rangeEq|pct2}} × {{potAfter|gbp}} − {{call|gbp}} = {{ev}}'
          ] },
          { pln: 'Against that range your jacks win a bit more than one time in three, and the price needs two in five. Calling would lose about {{ev|gbpAbs}} each time.' }
        ] },
        'Change one thing, the price, and the answer changes:',
        { box: 'example', tag: 'Worked example: a cheaper call', body: [
          { mb: [
            'You need:   {{cheapCall|gbp}} ÷ {{potAfter|gbp}} = {{cheapNeed}}',
            '{{rangeEq}} {{cheapCmp}} {{cheapNeed}}  →  <span class="hl">{{cheapVerdict}}</span>',
            'EV:  {{rangeEq|pct2}} × {{potAfter|gbp}} − {{cheapCall|gbp}} = {{cheapEv}}'
          ] },
          { pln: 'Same cards, same range. At this price the call makes money.' }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'How many combinations are there in the range <strong>TT+</strong> (tens or any higher pair), when you hold no ten, jack, queen, king or ace?',
              verdict: '{{qCombos}}.',
              a: 'Five pairs, {{pairCombos}} combinations each: {{qTypes}} × {{pairCombos}} = {{qCombos}}.',
              think: '"Five pairs times six."'
            },
            {
              q: 'You hold [[Ah]][[7c]]. How many combinations of AA and of AK can your opponent hold?',
              verdict: 'AA {{qAces}}, AK {{qAk}}.',
              a: 'Three aces left: AA is three choose two, {{qAces}}. AK: three aces times four kings, {{qAk}}.',
              think: '"One ace gone: aces halve to three; ace-king drops from sixteen to twelve."'
            },
            {
              q: 'A range has {{qGroupA}} combinations you beat {{qEqA|pct0}} of the time and {{qGroupB}} combinations you beat {{qEqB|pct0}} of the time. What\'s your equity?',
              assumes: [],
              verdict: '{{qEq}}.',
              a: '({{qGroupA}} × {{qEqA|pct0}} + {{qGroupB}} × {{qEqB|pct0}}) ÷ {{qAll}} = {{qEq}}.',
              think: '"Twice as many of the bad ones, so it\'s a third of the way from thirty up to eighty: just under half."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'guessing one hand: "it\'s probably ace-king".', right: 'list everything they might hold, and count it.' },
            { wrong: 'averaging the hands: ({{eqAA}} + {{eqKK}} + {{eqQQ}} + {{eqAK}}) ÷ {{handsInRange}}.', right: 'weight by combinations: {{rangeEq}}.' },
            { wrong: 'forgetting your own cards.', right: 'holding A♠K♣ leaves AA {{aaLeft}}, KK {{kkLeft}}, AK {{akLeft}}.' },
            { wrong: 'calling because your equity is "close".', right: 'compare it with the price: call only when equity beats call ÷ pot after the call.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Combos: pair {{pairCombos}}, suited {{suitedCombos}}, offsuit {{offCombos}}',
            'Blocked pair, one card held:  {{aaLeft}}',
            'Range equity =',
            '  sum of (combos × equity)',
            '  ÷ total combos',
            'Call when equity &gt;',
            '  call ÷ pot after the call'
          ] }
        ] },
        { recap: [
          'Count the combinations of every hand in the range, after your blockers.',
          'Weight your equity by those counts.',
          'The opening jacks have {{rangeEq}} against QQ+ and AK, less than the {{need}} needed: fold.'
        ] }
      ]
    }
  ],
  practice: [
    { q: 'A range of aces, kings and ace-king: how many combinations, before you look at your own cards?', answer: 'p5range', explain: '6 + 6 + 16 = {{p5range}}. Each pair has 6 combinations and ace-king has 16.' },
    { q: 'You hold A♠ Q♠. How many combinations of ace-king can your opponent hold?', answer: 'p5ak', explain: 'Three aces left × four kings = {{p5ak}}.' },
    { q: 'You hold A♠ K♠. How many combinations of ace-king can your opponent hold?', answer: 'akLeft', explain: 'Three aces left × three kings left = {{akLeft}}.' },
    { q: 'Their range is 12 combinations you beat 70% of the time and 6 combinations you beat 20% of the time. What is your equity against the range?', assumes: [], answer: 'p5eq', explain: '(12 × 0.7 + 6 × 0.2) ÷ 18 = (8.4 + 1.2) ÷ 18 = {{p5eq}}.' },
    { q: 'Calling costs £25, and the pot will then be £100. What equity do you need?', assumes: ['noMoreBetting'], answer: 'p5need', explain: '£25 ÷ £100 = {{p5need}}.' },
    { q: 'Your equity against their range is 45%. Calling costs £50, and the pot will then be £120. What does calling make on average?', assumes: ['noMoreBetting'], answer: 'p5ev', explain: '0.45 × £120 − £50 = £54 − £50 = {{p5ev}}.' },
    { q: 'The module\'s range was queens, kings, aces and ace-king. Is your equity against it the plain average of your equity against the four hands?', assumes: [], options: ['Yes', 'No: weight each by its combinations'], answer: 'No: weight each by its combinations', explain: 'Ace-king is {{akCombos}} of the {{rangeCombos}} combinations, not one hand in four. The plain average gives {{naive}}; weighting by combinations gives {{rangeEq}}.' }
  ]
};
