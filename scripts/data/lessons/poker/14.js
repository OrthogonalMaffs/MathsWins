/* Poker School, Module 14: Bubble Pressure.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/poker/module-14/index.html; the format and the teaching standard are
 * in .claude/rules/lesson-standard.md.
 *
 * Four players, three prizes. Every money figure is the Independent Chip Model
 * of Module 10, written out by icmOf() below as a formula over the stacks and
 * prizes, so a changed stack changes every figure. All-ins are between two
 * players with nothing else in the pot (no blinds or antes), and the lesson
 * says so. The win rate in the opening problem (eqHand) is an assumption.
 */
'use strict';

var inputs = {
  A: 200000, B: 100000, C: 60000, D: 40000,
  p1: 5000, p2: 3000, p3: 2000,
  none: 0, whole: 1, even: 0.5,
  eqHand: 0.65
};

// The ICM value of the player with stack `me`, among `stacks` (formula strings),
// for prizes p1, p2, p3: the chance of each place times its prize.
function sumOf(list) { return '(' + list.join(' + ') + ')'; }
function placeChance(stacks, me, place) {
  if (place === 0) return '(' + stacks[me] + ') / ' + sumOf(stacks);
  var terms = [];
  stacks.forEach(function (s, k) {
    if (k === me) return;
    var rest = stacks.filter(function (x, j) { return j !== k; });
    terms.push('(' + s + ') / ' + sumOf(stacks) + ' * (' + placeChance(rest, me > k ? me - 1 : me, place - 1) + ')');
  });
  return terms.join(' + ');
}
function icmOf(stacks, me) {
  return ['p1', 'p2', 'p3'].slice(0, stacks.length).map(function (p, place) {
    return p + ' * (' + placeChance(stacks, me, place) + ')';
  }).join(' + ');
}

var NOW = ['A', 'B', 'C', 'D'];
var aNow = icmOf(NOW, 0), bNow = icmOf(NOW, 1), cNow = icmOf(NOW, 2), dNow = icmOf(NOW, 3);
// B doubles through A; C doubles through A; D doubles through A.
var bWin = icmOf(['A - B', 'B + B', 'C', 'D'], 1);
var cWin = icmOf(['A - C', 'B', 'C + C', 'D'], 2);
var dWin = icmOf(['A - D', 'B', 'C', 'D + D'], 3);
// A against B: A wins and B is out (three left); A loses and B doubles.
var aWin = icmOf(['A + B', 'C', 'D'], 0);
var aLose = icmOf(['A - B', 'B + B', 'C', 'D'], 0);
// A knocks out D: three left.
var bAfter = icmOf(['A + D', 'B', 'C'], 1), cAfter = icmOf(['A + D', 'B', 'C'], 2), aAfter = icmOf(['A + D', 'B', 'C'], 0);

function factor(now, win, lose) { return '((' + now + ') - (' + lose + ')) / ((' + win + ') - (' + now + '))'; }
function need(now, win, lose) { return '((' + now + ') - (' + lose + ')) / ((' + win + ') - (' + lose + '))'; }

var results = {
  chips: { is: 'A + B + C + D', as: 'count' },
  pool: { is: 'p1 + p2 + p3', as: 'gbp' },
  aShare: { is: 'A / (A + B + C + D)', as: 'pct1' },
  bShare: { is: 'B / (A + B + C + D)', as: 'pct1' },
  cShare: { is: 'C / (A + B + C + D)', as: 'pct1' },
  dShare: { is: 'D / (A + B + C + D)', as: 'pct1' },
  aNow: { is: aNow, as: 'gbpRound' },
  bNow: { is: bNow, as: 'gbpRound' },
  cNow: { is: cNow, as: 'gbpRound' },
  dNow: { is: dNow, as: 'gbpRound', sign: 'positive' },
  // B against A
  bWin: { is: bWin, as: 'gbpRound' },
  bLose: { is: 'none', as: 'gbpRound' },
  bLoss: { is: '(' + bNow + ') - none', as: 'gbpRound' },
  bGain: { is: '(' + bWin + ') - (' + bNow + ')', as: 'gbpRound' },
  bFactor: { is: factor(bNow, bWin, 'none'), as: 'dec1' },
  bNeed: { is: need(bNow, bWin, 'none'), as: 'pct1' },
  bChipsAfter: { is: 'B + B', as: 'count' },
  aChipsAfter: { is: 'A - B', as: 'count' },
  // C and D against A
  cWin: { is: cWin, as: 'gbpRound' },
  cGain: { is: '(' + cWin + ') - (' + cNow + ')', as: 'gbpRound' },
  cFactor: { is: factor(cNow, cWin, 'none'), as: 'dec1' },
  cNeed: { is: need(cNow, cWin, 'none'), as: 'pct1' },
  dWin: { is: dWin, as: 'gbpRound' },
  dGain: { is: '(' + dWin + ') - (' + dNow + ')', as: 'gbpRound', sign: 'positive' },
  dFactor: { is: factor(dNow, dWin, 'none'), as: 'dec1' },
  dNeed: { is: need(dNow, dWin, 'none'), as: 'pct1' },
  // A against B
  aWin: { is: aWin, as: 'gbpRound' },
  aLose: { is: aLose, as: 'gbpRound' },
  aLoss: { is: '(' + aNow + ') - (' + aLose + ')', as: 'gbpRound' },
  aGain: { is: '(' + aWin + ') - (' + aNow + ')', as: 'gbpRound' },
  aFactor: { is: factor(aNow, aWin, aLose), as: 'dec1' },
  aNeed: { is: need(aNow, aWin, aLose), as: 'pct1' },
  needGap: { is: need(bNow, bWin, 'none') + ' - (' + need(aNow, aWin, aLose) + ')', as: 'pp1' },
  // A knocks out D
  aAfter: { is: aAfter, as: 'gbpRound' },
  bAfter: { is: bAfter, as: 'gbpRound' },
  cAfter: { is: cAfter, as: 'gbpRound' },
  bFree: { is: '(' + bAfter + ') - (' + bNow + ')', as: 'gbpRound' },
  cFree: { is: '(' + cAfter + ') - (' + cNow + ')', as: 'gbpRound' },
  // The opening problem
  cmp: { is: 'eqHand > ' + need(bNow, bWin, 'none'), as: 'cmp' },
  verdict: { is: 'eqHand > ' + need(bNow, bWin, 'none'), as: 'callFold' },
  callValue: { is: 'eqHand * (' + bWin + ') + (1 - eqHand) * none', as: 'gbpRound' },
  callCost: { is: '(' + bNow + ') - (eqHand * (' + bWin + ') + (1 - eqHand) * none)', as: 'gbpRound', sign: 'positive' },
  // With one prize, chips are money again
  evenNeed: { is: 'even', as: 'pct1' }
};

module.exports = {
  course: 'poker',
  module: 14,
  title: 'Bubble pressure',
  sub: 'Near the prizes, the same all-in costs each player a different amount. The bubble factor measures it.',
  description: 'Bubble factor worked out with ICM: what an all-in risks and gains for each stack near the money, and why the second stack folds strong hands.',
  next: 'Next: Module 15, how often to bluff: the fold rate a bluff needs, and how many bluffs a bet size allows.',

  inputs: inputs,
  results: results,

  hands: {},

  problem: [
    'Four players are left in a tournament and only three are paid: {{p1|gbp}}, {{p2|gbp}} and {{p3|gbp}}. Fourth gets nothing.',
    { table: {
      head: ['Player', 'Chips'],
      numeric: [1],
      rows: [['A', '{{A|count}}'], ['B (you)', '{{B|count}}'], ['C', '{{C|count}}'], ['D', '{{D|count}}']]
    } },
    'A, the chip leader, goes all-in. Everyone else folds to you. Suppose your hand wins {{eqHand|pct0}} of the time against the hands A does this with. Assume there are no blinds or antes, so folding costs nothing.',
    'Winning two times in three sounds like an easy call. Is it? (It\'s worked out in section 4.)'
  ],
  one: 'Near the prizes, losing your chips costs more than winning the same chips gains, and the ratio of the two (the bubble factor) sets how often you must win to call.',
  outcomes: [
    'Work out what each stack is worth before and after an all-in.',
    'Work out a bubble factor, and the win rate a call needs from it.',
    'Compare the pressure on the leader, the middle stacks and the short stack.',
    'Explain why another player\'s knockout pays you.'
  ],
  why: 'This is where tournament money is won and lost. Players who call here as they would in a cash game give their prize money to the players who fold.',

  sections: [
    {
      title: 'The bubble',
      body: [
        { term: '<dfn>The bubble</dfn>: the point in a tournament where the next player knocked out gets nothing and everyone left gets paid.' },
        'Module 10 turned chips into prize money with ICM. The same sums for four players and three prizes:',
        { mb: [
          'Prizes: {{p1|gbp}} + {{p2|gbp}} + {{p3|gbp}}',
          '  = {{pool}}'
        ] },
        { pln: 'There is {{pool}} to share between four players, and one of them will get none of it.' },
        { table: {
          head: ['Player', 'Chips', 'Share of chips', 'Worth (ICM)'],
          numeric: [1, 2, 3],
          rows: [
            ['A', '{{A|count}}', '{{aShare}}', '{{aNow}}'],
            ['B (you)', '{{B|count}}', '{{bShare}}', '{{bNow}}'],
            ['C', '{{C|count}}', '{{cShare}}', '{{cNow}}'],
            ['D', '{{D|count}}', '{{dShare}}', '{{dNow}}']
          ]
        } },
        { pln: 'A has half the chips but is worth well under half the money. D has a tenth of the chips and is worth far more than a tenth. The four values add up to the {{pool}}.' },
        { recap: [
          'On the bubble, the next player out gets nothing.',
          'ICM gives each stack its worth in prize money.',
          'Here: A {{aNow}}, B {{bNow}}, C {{cNow}}, D {{dNow}}.'
        ] }
      ]
    },
    {
      title: 'The bubble factor',
      body: [
        { term: '<dfn>Bubble factor</dfn>: what you lose in prize money if you lose an all-in, divided by what you gain if you win it. In a cash game it is exactly 1.' },
        { box: 'example', tag: 'Worked example: you call A and win, or lose', body: [
          'If you win, you have {{bChipsAfter}} chips and A has {{aChipsAfter}}. If you lose, you are out in fourth with nothing.',
          { mb: [
            'Now:   {{bNow}}',
            'Win:   {{bWin}}',
            'Lose:  {{bLose}}',
            'Loss:  {{bNow}} − {{bLose}} = {{bLoss}}',
            'Gain:  {{bWin}} − {{bNow}} = {{bGain}}',
            'Factor:  {{bLoss}} ÷ {{bGain}} = {{bFactor}}'
          ] },
          { pln: 'Losing costs you {{bLoss}}; winning gains only {{bGain}}. Losing hurts about {{bFactor}} times as much as winning helps.' },
          { mb: [
            'Need = loss ÷ (loss + gain)',
            '  = {{bLoss}} ÷ ({{bLoss}} + {{bGain}})',
            '  = <span class="hl">{{bNeed}}</span>'
          ] },
          { pln: 'To call, your hand must win {{bNeed}} of the time. In a cash game the same call needs {{evenNeed}}.' }
        ] },
        { box: 'think', body: [
          '"What am I worth now? What am I worth if I win, and if I lose? The loss over the loss plus the gain is how often I have to win."'
        ] },
        'The same sums for C and for D, each calling an all-in from A:',
        { table: {
          head: ['Caller', 'Now', 'If they win', 'Factor', 'Must win'],
          numeric: [1, 2, 3, 4],
          rows: [
            ['B (you)', '{{bNow}}', '{{bWin}}', '{{bFactor}}', '{{bNeed}}'],
            ['C', '{{cNow}}', '{{cWin}}', '{{cFactor}}', '{{cNeed}}'],
            ['D', '{{dNow}}', '{{dWin}}', '{{dFactor}}', '{{dNeed}}']
          ]
        } },
        { pln: 'All three lose everything if they lose. The more a player is worth now, the more there is to lose, so the pressure is greatest on you, the second stack.' },
        { box: 'trap', tag: 'Trap question: who is under the most pressure?', body: [
          'D has the fewest chips. Is D the one who should be most afraid of calling A?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> D has the least to lose ({{dNow}}) and needs {{dNeed}}. You have the most to lose ({{bNow}}) and need {{bNeed}}. Against the leader, the bigger of the stacks at risk feels the bubble most.'
          ] } }
        ] },
        { recap: [
          'Bubble factor = loss ÷ gain, in prize money.',
          'A call must win loss ÷ (loss + gain) of the time.',
          'Calling A: you need {{bNeed}}, C {{cNeed}}, D {{dNeed}}.'
        ] }
      ]
    },
    {
      title: 'The leader\'s edge',
      body: [
        'Now sit in A\'s seat for the same all-in against you. If A wins, you are out and three players are left, all paid. If A loses, A still has {{aChipsAfter}} chips.',
        { mb: [
          'A now:   {{aNow}}',
          'A wins:  {{aWin}}',
          'A loses: {{aLose}}',
          'Loss:  {{aNow}} − {{aLose}} = {{aLoss}}',
          'Gain:  {{aWin}} − {{aNow}} = {{aGain}}',
          'Need:  {{aLoss}} ÷ ({{aLoss}} + {{aGain}})',
          '  = {{aNeed}}'
        ] },
        { pln: 'A needs to win {{aNeed}} of the time; you need {{bNeed}}. The same pot, the same chips, and a gap of {{needGap}} between what each player needs.' },
        { why: 'that gap is the leader\'s edge. A can go all-in with hands you can\'t call, because being wrong costs A a little and costs you everything.' },
        { box: 'example', tag: 'Worked example: someone else\'s knockout', body: [
          'Suppose A knocks out D while you and C watch. Three are left, all paid.',
          { table: {
            head: ['Player', 'Before', 'After D is out', 'Change'],
            numeric: [1, 2, 3],
            rows: [
              ['B (you)', '{{bNow}}', '{{bAfter}}', '{{bFree}}'],
              ['C', '{{cNow}}', '{{cAfter}}', '{{cFree}}']
            ]
          } },
          { mb: [
            'You:  {{bAfter}} − {{bNow}} = {{bFree}}',
            'C:    {{cAfter}} − {{cNow}} = {{cFree}}'
          ] },
          { pln: 'You gain {{bFree}} and C gains {{cFree}} without playing a hand, because third prize is now certain.' }
        ] },
        { wonder: {
          title: 'So should the leader go all-in every hand?',
          body: [
            'No. A still loses prize money every time a call beats A, and players who see A doing it every hand will call with more hands. The sums here say who can afford to be called, not how often to shove; that depends on how often they fold, as in Module 12.'
          ]
        } },
        { recap: [
          'The leader risks part of a stack; the caller risks all of theirs.',
          'Here A needs {{aNeed}} and you need {{bNeed}}.',
          'A knockout you take no part in still pays you: {{bFree}} here.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Need:  {{bLoss}} ÷ ({{bLoss}} + {{bGain}})',
            '  = {{bNeed}}',
            '{{eqHand|pct1}} {{cmp}} {{bNeed}}  →  <span class="hl">{{verdict}}</span>',
            'Fold:  {{bNow}}',
            'Call:  {{eqHand|pct0}} × {{bWin}} = {{callValue}}'
          ] },
          { pln: 'Fold. Folding keeps {{bNow}}; calling is worth {{callValue}} on average, {{callCost}} less, even though you win two times in three.' }
        ] },
        { box: 'trap', tag: 'Trap question: when does this stop?', body: [
          'The same four stacks, but the whole {{pool}} goes to first place. What share must you win to call A?',
          { details: { summary: 'Show the answer', body: [
            '<strong>{{evenNeed}}.</strong> With one prize, your worth is your share of the chips times the prize, so doubling gains exactly what busting loses. The bubble factor is 1 and the pressure is gone.'
          ] } }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'C calls an all-in from A. C is worth {{cNow}} now and {{cWin}} after winning. What is C\'s bubble factor?',
              verdict: '{{cFactor}}.',
              a: 'Loss {{cNow}}; gain {{cWin}} − {{cNow}} = {{cGain}}; {{cNow}} ÷ {{cGain}} = {{cFactor}}.',
              think: '"Lose it all, or gain the difference: loss over gain."'
            },
            {
              q: 'What share of the time must D win to call an all-in from A?',
              assumes: [],
              verdict: '{{dNeed}}.',
              a: 'Loss {{dNow|gbpAbs}}; gain {{dGain|gbpAbs}}; {{dNow|gbpAbs}} ÷ ({{dNow|gbpAbs}} + {{dGain|gbpAbs}}) = {{dNeed}}.',
              think: '"The short stack has least to lose, so it needs the least."'
            },
            {
              q: 'A knocks out D. How much prize money does C gain without playing?',
              verdict: '{{cFree}}.',
              a: '{{cAfter}} − {{cNow}} = {{cFree}}.',
              think: '"Three left, three paid: third prize is now certain."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'calling an all-in on the bubble with anything that wins over half the time.', right: 'work out loss ÷ (loss + gain): here you need {{bNeed}}.' },
            { wrong: '"the short stack is under the most pressure."', right: 'against the leader, the bigger stack at risk has more to lose.' },
            { wrong: 'multiplying a cash-game win rate by the bubble factor.', right: 'the win rate needed is loss ÷ (loss + gain).' },
            { wrong: 'gambling with a middle stack while a shorter stack is about to go out.', right: 'their knockout pays you for nothing.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Worth = prize money by ICM',
            'Loss = worth now − worth if you lose',
            'Gain = worth if you win − worth now',
            'Bubble factor = loss ÷ gain',
            'Need = loss ÷ (loss + gain)',
            'One prize only: factor is {{whole}}'
          ] }
        ] },
        { recap: [
          'Near the prizes, a loss costs more than a win gains.',
          'The opening call needs {{bNeed}}; a {{eqHand|pct0}} hand folds.',
          'The pressure falls hardest on stacks with the most to lose, and least on the leader.'
        ] }
      ]
    }
  ],

  tool: { name: 'bubble', intro: 'Type the stacks and the prizes, then choose two players; it works out what an all-in between them risks and gains for each, as in sections 2 and 3.' },

  practice: [
    { q: 'Prizes of {{p1|gbp}}, {{p2|gbp}} and {{p3|gbp}}. How much prize money is there in all?', answer: 'pool', explain: '{{p1|gbp}} + {{p2|gbp}} + {{p3|gbp}} = {{pool}}.' },
    { q: 'A has {{A|count}} of the {{chips}} chips. What is A\'s share of the chips?', answer: 'aShare', explain: '{{A|count}} ÷ {{chips}} = {{aShare}}.' },
    { q: 'Is A worth more or less than half the prize money?', options: ['More', 'Less', 'Exactly half'], answer: 'Less', explain: 'A is worth {{aNow}} of the {{pool}}: first prize is capped at {{p1|gbp}} and A can still finish lower.' },
    { q: 'You (B) are worth {{bNow}} now and {{bWin}} if you double through A. How much does winning gain you?', answer: 'bGain', explain: '{{bWin}} − {{bNow}} = {{bGain}}.' },
    { q: 'If you lose that all-in you get nothing. What is your bubble factor, to one decimal place?', answer: 'bFactor', explain: '{{bLoss}} ÷ {{bGain}} = {{bFactor}}.' },
    { q: 'What share of the time must you win to call A\'s all-in?', assumes: [], answer: 'bNeed', explain: '{{bLoss}} ÷ ({{bLoss}} + {{bGain}}) = {{bNeed}}.' },
    { q: 'Your hand wins {{eqHand|pct0}} of the time against A\'s all-in. Call or fold?', assumes: [], options: ['Call', 'Fold'], answer: 'Fold', explain: '{{eqHand|pct0}} is below the {{bNeed}} needed.' },
    { q: 'C is worth {{cNow}} now and {{cWin}} after doubling through A. What is C\'s bubble factor, to one decimal place?', answer: 'cFactor', explain: '{{cNow}} ÷ {{cGain}} = {{cFactor}}.' },
    { q: 'What share of the time must C win to call A\'s all-in?', assumes: [], answer: 'cNeed', explain: '{{cNow}} ÷ ({{cNow}} + {{cGain}}) = {{cNeed}}.' },
    { q: 'What share of the time must D win to call A\'s all-in?', assumes: [], answer: 'dNeed', explain: 'To the penny: {{dNow|gbpAbs}} ÷ ({{dNow|gbpAbs}} + {{dGain|gbpAbs}}) = {{dNeed}}.' },
    { q: 'Calling an all-in from A, who needs the highest win rate?', assumes: [], options: ['B, the second stack', 'C', 'D, the short stack'], answer: 'B, the second stack', explain: 'B needs {{bNeed}}, C {{cNeed}}, D {{dNeed}}: B has the most to lose.' },
    { q: 'A is all-in against you. A is worth {{aNow}} now, {{aWin}} after winning and {{aLose}} after losing. What share of the time must A win?', assumes: [], answer: 'aNeed', explain: '{{aLoss}} ÷ ({{aLoss}} + {{aGain}}) = {{aNeed}}.' },
    { q: 'A knocks out D. You were worth {{bNow}}; now you are worth {{bAfter}}. How much did you gain?', answer: 'bFree', explain: '{{bAfter}} − {{bNow}} = {{bFree}}, without playing a hand.' },
    { q: 'If first place took the whole prize pool, what share must you win to call A\'s all-in?', assumes: [], answer: 'evenNeed', explain: 'With one prize, chips are money: the bubble factor is 1 and you need {{evenNeed}}.' }
  ]
};
