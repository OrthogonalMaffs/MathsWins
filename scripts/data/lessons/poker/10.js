/* Poker School, Module 10: Tournaments and ICM.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/poker/module-10/index.html; the format and the teaching standard are
 * in .claude/rules/lesson-standard.md.
 *
 * Every number is arithmetic on the inputs, using the Independent Chip Model
 * (finishing chances in proportion to chips; second place from the
 * remaining players' chips in the same way).
 */
'use strict';

var inputs = {
  A: 5000, B: 3000, C: 2000,
  p1: 500, p2: 300, p3: 200,
  whole: 1, even: 0.5,
  wta: 1000
};

var results = {
  T: { is: 'A + B + C', as: 'count' },
  pool: { is: 'p1 + p2 + p3', as: 'gbp' },
  // Chip value
  aChips: { is: 'A / (A + B + C)', as: 'pct1' },
  bChips: { is: 'B / (A + B + C)', as: 'pct1' },
  cChips: { is: 'C / (A + B + C)', as: 'pct1' },
  aCev: { is: 'A / (A + B + C) * (p1 + p2 + p3)', as: 'gbpAbs', sign: 'positive' },
  bCev: { is: 'B / (A + B + C) * (p1 + p2 + p3)', as: 'gbpAbs', sign: 'positive' },
  cCev: { is: 'C / (A + B + C) * (p1 + p2 + p3)', as: 'gbpAbs', sign: 'positive' },
  // ICM for B
  bFirst: { is: 'B / (A + B + C)', as: 'pct1' },
  aFirst: { is: 'A / (A + B + C)', as: 'pct1' },
  cFirst: { is: 'C / (A + B + C)', as: 'pct1' },
  bOfBC: { is: 'B / (B + C)', as: 'pct1' },
  bOfAB: { is: 'B / (A + B)', as: 'pct1' },
  bSecond: { is: 'A / (A + B + C) * B / (B + C) + C / (A + B + C) * B / (A + B)', as: 'pct1' },
  bThird: { is: '1 - B / (A + B + C) - (A / (A + B + C) * B / (B + C) + C / (A + B + C) * B / (A + B))', as: 'pct1' },
  b1v: { is: 'p1 * B / (A + B + C)', as: 'gbpAbs', sign: 'positive' },
  b2v: { is: 'p2 * (A / (A + B + C) * B / (B + C) + C / (A + B + C) * B / (A + B))', as: 'gbpAbs', sign: 'positive' },
  b3v: { is: 'p3 * (1 - B / (A + B + C) - (A / (A + B + C) * B / (B + C) + C / (A + B + C) * B / (A + B)))', as: 'gbpAbs', sign: 'positive' },
  bIcm: { is: 'p1 * B / (A + B + C) + p2 * (A / (A + B + C) * B / (B + C) + C / (A + B + C) * B / (A + B)) + p3 * (1 - B / (A + B + C) - (A / (A + B + C) * B / (B + C) + C / (A + B + C) * B / (A + B)))', as: 'gbpAbs', sign: 'positive' },
  // ICM for A and C (table)
  aIcm: { is: 'p1 * A / (A + B + C) + p2 * (B / (A + B + C) * A / (A + C) + C / (A + B + C) * A / (A + B)) + p3 * (1 - A / (A + B + C) - (B / (A + B + C) * A / (A + C) + C / (A + B + C) * A / (A + B)))', as: 'gbpAbs', sign: 'positive' },
  cIcm: { is: 'p1 * C / (A + B + C) + p2 * (A / (A + B + C) * C / (B + C) + B / (A + B + C) * C / (A + C)) + p3 * (1 - C / (A + B + C) - (A / (A + B + C) * C / (B + C) + B / (A + B + C) * C / (A + C)))', as: 'gbpAbs', sign: 'positive' },
  aIcmShare: { is: '(p1 * A / (A + B + C) + p2 * (B / (A + B + C) * A / (A + C) + C / (A + B + C) * A / (A + B)) + p3 * (1 - A / (A + B + C) - (B / (A + B + C) * A / (A + C) + C / (A + B + C) * A / (A + B)))) / (p1 + p2 + p3)', as: 'pct1' },
  // B calls A's all-in and wins: stacks A - B, 2B, C
  wA: { is: 'A - B', as: 'count' },
  wB: { is: 'B + B', as: 'count' },
  wFirst: { is: '(B + B) / (A + B + C)', as: 'pct1' },
  wSecond: { is: '(A - B) / (A + B + C) * (B + B) / (B + B + C) + C / (A + B + C) * (B + B) / (A - B + B + B)', as: 'pct1' },
  wThird: { is: '1 - (B + B) / (A + B + C) - ((A - B) / (A + B + C) * (B + B) / (B + B + C) + C / (A + B + C) * (B + B) / (A - B + B + B))', as: 'pct1' },
  wIcm: { is: 'p1 * (B + B) / (A + B + C) + p2 * ((A - B) / (A + B + C) * (B + B) / (B + B + C) + C / (A + B + C) * (B + B) / (A - B + B + B)) + p3 * (1 - (B + B) / (A + B + C) - ((A - B) / (A + B + C) * (B + B) / (B + B + C) + C / (A + B + C) * (B + B) / (A - B + B + B)))', as: 'gbpAbs', sign: 'positive' },
  lose: { is: 'p3', as: 'gbpAbs', sign: 'positive' },
  gainIfWin: { is: 'p1 * (B + B) / (A + B + C) + p2 * ((A - B) / (A + B + C) * (B + B) / (B + B + C) + C / (A + B + C) * (B + B) / (A - B + B + B)) + p3 * (1 - (B + B) / (A + B + C) - ((A - B) / (A + B + C) * (B + B) / (B + B + C) + C / (A + B + C) * (B + B) / (A - B + B + B))) - (p1 * B / (A + B + C) + p2 * (A / (A + B + C) * B / (B + C) + C / (A + B + C) * B / (A + B)) + p3 * (1 - B / (A + B + C) - (A / (A + B + C) * B / (B + C) + C / (A + B + C) * B / (A + B))))', as: 'gbpAbs', sign: 'positive' },
  lossIfLose: { is: '(p1 * B / (A + B + C) + p2 * (A / (A + B + C) * B / (B + C) + C / (A + B + C) * B / (A + B)) + p3 * (1 - B / (A + B + C) - (A / (A + B + C) * B / (B + C) + C / (A + B + C) * B / (A + B)))) - p3', as: 'gbpAbs', sign: 'positive' },
  need: { is: '((p1 * B / (A + B + C) + p2 * (A / (A + B + C) * B / (B + C) + C / (A + B + C) * B / (A + B)) + p3 * (1 - B / (A + B + C) - (A / (A + B + C) * B / (B + C) + C / (A + B + C) * B / (A + B)))) - p3) / ((p1 * (B + B) / (A + B + C) + p2 * ((A - B) / (A + B + C) * (B + B) / (B + B + C) + C / (A + B + C) * (B + B) / (A - B + B + B)) + p3 * (1 - (B + B) / (A + B + C) - ((A - B) / (A + B + C) * (B + B) / (B + B + C) + C / (A + B + C) * (B + B) / (A - B + B + B)))) - p3)', as: 'pct1' },
  premium: { is: '((p1 * B / (A + B + C) + p2 * (A / (A + B + C) * B / (B + C) + C / (A + B + C) * B / (A + B)) + p3 * (1 - B / (A + B + C) - (A / (A + B + C) * B / (B + C) + C / (A + B + C) * B / (A + B)))) - p3) / ((p1 * (B + B) / (A + B + C) + p2 * ((A - B) / (A + B + C) * (B + B) / (B + B + C) + C / (A + B + C) * (B + B) / (A - B + B + B)) + p3 * (1 - (B + B) / (A + B + C) - ((A - B) / (A + B + C) * (B + B) / (B + B + C) + C / (A + B + C) * (B + B) / (A - B + B + B)))) - p3) - even', as: 'pp1' },
  // Winner takes all
  wtaFold: { is: 'wta * B / (A + B + C)', as: 'gbpAbs', sign: 'positive' },
  wtaWin: { is: 'wta * (B + B) / (A + B + C)', as: 'gbpAbs', sign: 'positive' },
  wtaNeed: { is: '(wta * B / (A + B + C)) / (wta * (B + B) / (A + B + C))', as: 'pct1' },
  // Practice set
  p10gap: { is: 'aCev - aIcm', as: 'gbpAbs', sign: 'positive' },
  p10hu: { is: '0.3 * 600 + 0.7 * 400', as: 'gbpAbs', sign: 'positive' }
};

module.exports = {
  course: 'poker',
  module: 10,
  title: 'Tournaments and ICM',
  sub: 'Why tournament chips aren\'t worth their face value, and what that does to an all-in call.',
  description: 'The Independent Chip Model worked out: what tournament chips are really worth in prize money, and how much extra equity an all-in call needs.',
  next: 'Next: Module 11, counting the combinations left once cards are on the board.',

  inputs: inputs,
  results: results,

  hands: {},

  problem: [
    'Three players are left in a tournament. The prizes are {{p1|gbp}} for first, {{p2|gbp}} for second and {{p3|gbp}} for third. The chips:',
    { table: {
      head: ['Player', 'Chips'],
      numeric: [1],
      rows: [['A', '{{A|count}}'], ['B (you)', '{{B|count}}'], ['C', '{{C|count}}']]
    } },
    'A goes all-in. You can call with all your chips or fold. Assume C has folded, and there are no blinds or antes, so folding costs nothing.',
    'In a cash game you\'d call with any hand that wins more than half the time. Here? Most players say the same. By the end of this module you\'ll work out the share you really need. (It\'s in section 4.)'
  ],
  one: 'In a tournament your chips buy a share of the prize money, not money itself, and losing all of them costs more than doubling them gains.',
  outcomes: [
    'Explain why a tournament chip isn\'t worth a fixed amount of money.',
    'Work out a player\'s share of the prize money from the chip counts, with ICM.',
    'Work out the equity you need to call an all-in when your tournament life is at stake.',
    'Say when tournament pressure disappears.'
  ],
  why: 'Tournament players lose money by playing chips as if they were cash. ICM is the arithmetic that stops it.',

  sections: [
    {
      title: 'Chips aren\'t money',
      body: [
        { term: '<dfn>The payout structure</dfn>: how the prize money is split between finishing places.' },
        { term: '<dfn>Chip value</dfn>: your share of all the chips, times the prize money. It treats every chip as worth the same.' },
        { mb: [
          'All chips:',
          '  = {{A|count}} + {{B|count}} + {{C|count}}',
          '  = {{T}}',
          'A:  {{aChips}} × {{pool}} = {{aCev}}'
        ] },
        { pln: 'On chip value, A\'s half of the chips is worth half the prize money. But nobody can win more than {{p1|gbp}}, and A can still finish third.' },
        { box: 'trap', tag: 'Trap question: are chips worth the same to everyone?', body: [
          'A has {{aChips}} of the chips. Is A\'s share of the prize money {{aChips}}?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> First place pays only {{p1|gbp}}, half the pool, and A wins it only half the time. The rest of the time A finishes second or third. Section 2 works out A\'s real share: {{aIcmShare}}.'
          ] } }
        ] },
        { recap: [
          'Chip value assumes every chip is worth the same money.',
          'It overstates big stacks and understates small ones.',
          'Prize money depends on where you finish, not how many chips you hold.'
        ] }
      ]
    },
    {
      title: 'The Independent Chip Model',
      body: [
        { term: '<dfn>ICM</dfn> (Independent Chip Model): a way to turn chip counts into prize money. Each player\'s chance of finishing first is their share of the chips; given who finishes first, each other player\'s chance of second is their share of the chips that are left, and so on.' },
        { box: 'example', tag: 'Worked example: what B is really worth', body: [
          'B finishes first in proportion to B\'s chips. B finishes second if A wins and B beats C, or if C wins and B beats A:',
          { mb: [
            'B first:  {{B|count}} ÷ {{T}} = {{bFirst}}',
            'B second:',
            '  = {{aFirst}} × {{bOfBC}} + {{cFirst}} × {{bOfAB}}',
            '  = {{bSecond}}',
            'B third:  {{whole}} − {{bFirst}} − {{bSecond}} = {{bThird}}'
          ] },
          { pln: 'B wins about one time in three, comes second a bit more often, and third the rest.' },
          { mb: [
            'First:   {{p1|gbp}} × {{bFirst}} = {{b1v}}',
            'Second:  {{p2|gbp}} × {{bSecond}} = {{b2v}}',
            'Third:   {{p3|gbp}} × {{bThird}} = {{b3v}}',
            'B is worth:',
            '  = {{b1v}} + {{b2v}} + {{b3v}}',
            '  = <span class="hl">{{bIcm}}</span>'
          ] },
          { pln: 'B\'s {{bChips}} of the chips is worth {{bIcm}}, more than the {{bCev}} chip value says.' }
        ] },
        'The same sums for every player:',
        { table: {
          head: ['Player', 'Chips', 'Chip value', 'ICM value'],
          numeric: [1, 2, 3],
          rows: [
            ['A', '{{aChips}}', '{{aCev}}', '{{aIcm}}'],
            ['B', '{{bChips}}', '{{bCev}}', '{{bIcm}}'],
            ['C', '{{cChips}}', '{{cCev}}', '{{cIcm}}']
          ]
        } },
        { pln: 'The big stack is worth less than its chips; the small stacks are worth more. The three ICM values add up to the whole {{pool}}.' },
        { wonder: {
          title: 'A guide gives the big stack £433 here. Who\'s right?',
          body: [
            'Work it out and you get {{aIcm}}. Check any ICM figure by adding up all the players\' values: they must make the prize pool exactly. Trust the working, not the number.'
          ]
        } },
        { recap: [
          'ICM: first place in proportion to chips; then second from the chips left.',
          'Here A is worth {{aIcm}}, B {{bIcm}}, C {{cIcm}}.',
          'Big stacks are worth less than their chips; small stacks more.'
        ] }
      ]
    },
    {
      title: 'Calling an all-in',
      body: [
        { term: '<dfn>Risk premium</dfn>: the extra equity, above what chips alone would need, that a tournament call needs because losing your chips costs more than doubling them gains.' },
        { box: 'example', tag: 'Worked example: the three outcomes', body: [
          'If you fold, you keep your ICM value. If you call and win, you have {{wB}} chips and A has {{wA}}. If you call and lose, you\'re out in third.',
          { mb: [
            'Fold:  {{bIcm}}',
            'Call and win:',
            '  first {{wFirst}}, second {{wSecond}},',
            '  third {{wThird}}',
            '  = {{wIcm}}',
            'Call and lose:  {{lose}}'
          ] },
          { pln: 'Winning gains you {{gainIfWin}}; losing costs you {{lossIfLose}}. The loss is bigger, so you need to win more than half the time.' }
        ] },
        { mb: [
          'Loss if you lose:  {{lossIfLose}}',
          'Gain if you win:   {{gainIfWin}}',
          'Need = loss ÷ (loss + gain)',
          '  = {{lossIfLose}} ÷ ({{lossIfLose}} + {{gainIfWin}})',
          '  = <span class="hl">{{need}}</span>'
        ] },
        { pln: 'You need to win often enough that the gains pay for the bigger losses: about three times in five.' },
        { recap: [
          'Compare three ICM values: fold, call and win, call and lose.',
          'Busting costs more than doubling up gains.',
          'So a tournament call needs more equity than chips alone suggest.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Fold:          {{bIcm}}',
            'Win:           {{wIcm}}',
            'Lose:          {{lose}}',
            'Need:  {{need}}'
          ] },
          { pln: 'You need a hand that wins about {{need}} of the time, not half. The extra {{premium}} is the price of risking your place in the prizes.' }
        ] },
        { box: 'think', body: [
          '"Folding keeps three hundred and twenty-odd. Winning takes me to four-ten; losing drops me to two hundred. I gain about eighty, I could lose about one-twenty-five. I need to win about three times in five."'
        ] },
        { wonder: {
          title: 'When does the pressure disappear?',
          body: [
            'When the money only goes to first place. Then prize money is just chip share times the pool, and a call needs exactly half, as in a cash game. The closer second prize is to first, compared with third, the more a bust costs next to what winning gains, and the tighter you should call.'
          ]
        } },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What is C\'s chance of finishing first?',
              assumes: ['chipChance'],
              verdict: '{{cFirst}}.',
              a: '{{C|count}} ÷ {{T}} = {{cFirst}}.',
              think: '"Two thousand of ten thousand: a fifth."'
            },
            {
              q: 'What is C worth on chip value, and on ICM?',
              verdict: '{{cCev}} on chips; {{cIcm}} on ICM.',
              a: 'Chip value: {{cChips}} × {{pool}} = {{cCev}}. ICM adds up C\'s chances of each place; see the table in section 2.',
              think: '"The short stack is worth more than its chips: survival pays."'
            },
            {
              q: 'Same stacks, but first place takes the whole {{wta|gbp}}. What equity does B need to call A\'s all-in?',
              assumes: ['chipChance'],
              verdict: '{{wtaNeed}}.',
              a: 'Fold: {{wtaFold}}. Win: {{wtaWin}}. Lose: nothing. {{wtaFold}} ÷ {{wtaWin}} = {{wtaNeed}}.',
              think: '"Winner takes all: chips are money again. Half."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'treating tournament chips as cash.', right: 'convert them with ICM: big stacks are worth less, small stacks more.' },
            { wrong: 'calling an all-in with just over half the equity.', right: 'compare fold, win and lose: here you need {{need}}.' },
            { wrong: 'trusting a quoted ICM figure.', right: 'add up all players\' values: they must make the prize pool.' },
            { wrong: 'playing a winner-takes-all like a spread payout.', right: 'with one prize, chips are money and the risk premium vanishes.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'First = your chips ÷ all chips',
            'Second = sum over each winner:',
            '  their first × your share',
            '  of the chips left',
            'ICM value = sum of',
            '  prize × chance of that place',
            'Call needs:',
            '  (fold − lose) ÷ (win − lose)'
          ] }
        ] },
        { recap: [
          'Chips buy a share of the prizes, not money.',
          'ICM turns chips into prize money, place by place.',
          'The opening call needs {{need}}, not half: a risk premium of {{premium}}.'
        ] }
      ]
    }
  ],
  practice: [
    { q: 'In the module\'s tournament, what is B\'s chance of finishing second under ICM?', answer: 'bSecond', explain: 'A first, then B beats C: {{aFirst}} × {{bOfBC}}. C first, then B beats A: {{cFirst}} × {{bOfAB}}. Together: {{bSecond}}.' },
    { q: 'What is B\'s stack worth in prize money under ICM?', answer: 'bIcm', explain: '{{b1v}} + {{b2v}} + {{b3v}} = {{bIcm}}.' },
    { q: 'A holds half the chips. How much less is A\'s stack worth under ICM than half the prize pool?', answer: 'p10gap', explain: '{{aCev}} − {{aIcm}} = {{p10gap}}. A can\'t win more than first prize, however many chips A has.' },
    { q: 'B is all-in against A for B\'s whole stack. What chance of winning does B need for the call to break even in prize money?', assumes: ['icmPrize'], answer: 'need', explain: 'Losing costs {{lossIfLose}}; winning gains {{gainIfWin}}. {{lossIfLose}} ÷ ({{lossIfLose}} + {{gainIfWin}}) = {{need}}.' },
    { q: 'B expects to win that all-in 55% of the time. Call or fold?', assumes: ['icmPrize'], options: ['Call', 'Fold'], answer: 'Fold', explain: 'In chips 55% is a winning call. In prize money B needs {{need}}.' },
    { q: 'If the winner took the whole prize pool, what chance would B need?', assumes: ['chipChance'], answer: 'wtaNeed', explain: '{{wtaFold}} ÷ {{wtaWin}} = {{wtaNeed}}. With one prize, chips and money move together.' },
    { q: 'Two players are left with 7,000 and 3,000 chips. First prize is £600 and second is £400. What is the 3,000 stack worth?', assumes: ['chipChance'], answer: 'p10hu', explain: 'It wins 30% of the time: 0.3 × £600 + 0.7 × £400 = £180 + £280 = {{p10hu}}.' }
  ]
};
