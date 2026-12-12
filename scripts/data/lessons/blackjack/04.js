/* Blackjack, Module 4: insurance.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/blackjack/module-4/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * Everything here is counted from a 6-deck shoe. The 21+3 counts (sets of
 * three cards making each hand) come from the blackjack engine's threeCard(6)
 * and are typed below with this note; scripts/test-blackjack-engine.js checks
 * the engine against the published chances, and checks each typed count.
 */
'use strict';

var inputs = {
  stake: 10, decks: 6, perKind: 4, tenKinds: 4, kinds: 13,
  pays: 2, blackjackPays: 1.5,
  pairPerfect: 25, pairColoured: 12, pairMixed: 6, otherPerfect: 30, otherColoured: 10, otherMixed: 5,
  // threeCard(6).counts (blackjack engine): sets of three cards from 6 decks
  setsOfThree: 5013320, suitedTrips: 1040, straightFlush: 10368, trips: 25272, straight: 155520, flush: 292896,
  plusPays: 9,
  whole: 1, two: 2, three: 3
};

var results = {
  shoeCards: { is: 'decks * perKind * kinds', as: 'count' },
  // Insurance: the dealer's ace is out; the player's cards are not counted
  left: { is: 'shoeCards - whole', as: 'count' },
  tens: { is: 'decks * perKind * tenKinds', as: 'count' },
  notTens: { is: 'left - tens', as: 'count' },
  pTen: { is: 'tens / left', as: 'pct2' },
  insWon: { is: 'pays * tens', as: 'count' },
  insEdge: { is: '(notTens - insWon) / left', as: 'pct2' },
  insLoss: { is: 'stake * (notTens - insWon) / left', as: 'gbpAbs', sign: 'positive' },
  // Even money: the dealer's ace and the player's ace and ten-value card are out
  emLeft: { is: 'shoeCards - three', as: 'count' },
  emTens: { is: 'tens - whole', as: 'count' },
  emNot: { is: 'emLeft - emTens', as: 'count' },
  decline: { is: 'blackjackPays * emNot / emLeft', as: 'pct2' },
  declineValue: { is: 'stake * blackjackPays * emNot / emLeft', as: 'gbpAbs', sign: 'positive' },
  emGap: { is: 'stake * (blackjackPays * emNot / emLeft - whole)', as: 'gbpAbs', sign: 'positive' },
  // Perfect pairs: after the first card, cards making each pair
  ppLeft: { is: 'shoeCards - whole', as: 'count' },
  perfect: { is: 'decks - whole', as: 'count' },
  coloured: { is: 'decks', as: 'count' },
  mixed: { is: 'two * decks', as: 'count' },
  ppNone: { is: 'ppLeft - perfect - coloured - mixed', as: 'count' },
  ppWon: { is: 'pairPerfect * perfect + pairColoured * coloured + pairMixed * mixed', as: 'count' },
  ppEdge: { is: '(ppNone - ppWon) / ppLeft', as: 'pct2' },
  ppOtherWon: { is: 'otherPerfect * perfect + otherColoured * coloured + otherMixed * mixed', as: 'count' },
  ppOtherEdge: { is: '(ppNone - ppOtherWon) / ppLeft', as: 'pct2' },
  ppLoss: { is: 'stake * (ppNone - ppWon) / ppLeft', as: 'gbpAbs', sign: 'positive' },
  // 21+3 at 9 to 1 on a straight flush, three of a kind, straight or flush
  plusHands: { is: 'suitedTrips + straightFlush + trips + straight + flush', as: 'count' },
  plusNone: { is: 'setsOfThree - plusHands', as: 'count' },
  plusWon: { is: 'plusPays * plusHands', as: 'count' },
  plusEdge: { is: '(plusNone - plusWon) / setsOfThree', as: 'pct2' },
  plusLoss: { is: 'stake * (plusNone - plusWon) / setsOfThree', as: 'gbpAbs', sign: 'positive' }
};

module.exports = {
  course: 'blackjack',
  module: 4,
  title: 'Insurance',
  sub: 'Insurance, even money and two common side bets: how often each pays, what each costs on average, and why.',
  description: 'Blackjack insurance worked out: with 6 decks it costs 7.40% of the insurance stake; even money, perfect pairs and 21+3 counted card by card.',
  next: 'Next: Module 5, myths, tested: other players, "due" cards, seats, decks and betting systems, each worked out or dealt for real.',

  inputs: inputs,
  results: results,

  problem: [
    'The dealer shows an ace and offers insurance: half your stake again, paid 2 to 1 if the dealer\'s other card is a ten-value card. With 16 of every 52 cards counting ten, it sounds close to a fair bet.',
    'What does a {{stake|gbp}} insurance bet cost on average? And if you have blackjack, is "even money" worth taking?',
    'By the end of this module you\'ll be able to work both out, and price any side bet from its pay table. (The answers are in section 4.)'
  ],
  one: 'A side bet\'s value is what it wins times how often, less what it loses times how often; insurance pays 2 to 1 on a ten-value card that turns up {{pTen}} of the time, so it costs {{insEdge}} of its stake, and the side bets cost more.',
  outcomes: [
    'Work out the chance the dealer\'s ace is joined by a ten-value card.',
    'Work out the value of insurance and of even money.',
    'Count perfect pairs and 21+3 hands and price them from a pay table.',
    'Explain why the pay table, not the name, decides what a side bet costs.'
  ],
  why: 'Insurance is offered on every dealer ace, and side bets sit on most tables. Each is simple to count, and counting shows what each costs.',

  sections: [
    {
      title: 'Insurance',
      body: [
        { term: '<dfn>Insurance</dfn>: a side bet, offered when the dealer shows an ace, that the dealer\'s other card is a ten-value card (ten, jack, queen or king). It pays 2 to 1. <dfn>Side bet</dfn>: a bet beside the main hand, settled on its own.' },
        'A {{decks}}-deck shoe has {{shoeCards}} cards, {{tens}} of them ten-value. With the dealer\'s ace out and nothing else counted, {{left}} cards are left.',
        { box: 'example', tag: 'Worked example: insurance, 6 decks', body: [
          { mb: [
            'Ten-value: {{tens}} of {{left}} = {{pTen}}',
            'Won: {{pays}} × {{tens}} = {{insWon}}',
            'Lost: {{left}} − {{tens}} = {{notTens}}',
            'Value: ({{insWon}} − {{notTens}}) ÷ {{left}}',
            '  = −<span class="hl">{{insEdge}}</span>'
          ] },
          { pln: 'Taken {{left}} times, once for each card left, an insurance bet of £1 would win {{insWon}} pounds and lose {{notTens}}. It costs {{insEdge}} of the insurance stake on average: {{insLoss}} on {{stake|gbp}}. A fair payout would need ten-value cards a third of the time; they are {{pTen}}.' }
        ] },
        { recap: [
          'Insurance wins {{pTen}} of the time and pays 2 to 1.',
          'It costs {{insEdge}} of the insurance stake.'
        ] }
      ]
    },
    {
      title: 'Even money',
      body: [
        { term: '<dfn>Even money</dfn>: when you have blackjack and the dealer shows an ace, the offer to be paid 1 to 1 at once instead of waiting. It is the same as insuring your blackjack.' },
        'Your ace and ten-value card are out too, so {{emLeft}} cards are left and {{emTens}} of them ten-value.',
        { mb: [
          'Take it: {{stake|gbp}} for certain',
          'Decline: no dealer blackjack',
          '  {{emNot}} of {{emLeft}} times',
          'Value of declining:',
          '  {{blackjackPays|dec1}} × {{emNot}} ÷ {{emLeft}} = {{decline}}'
        ] },
        { pln: 'Declining pays {{declineValue}} on average on {{stake|gbp}}: {{emGap}} more than taking even money. Taking it trades that for certainty.' },
        { recap: [
          'Even money is insurance on a blackjack.',
          'Declining is worth {{decline}} of the stake; taking it, exactly 100%.'
        ] }
      ]
    },
    {
      title: 'Two side bets',
      body: [
        { term: '<dfn>Perfect pairs</dfn>: pays if your first two cards are a pair: same suit (perfect), same colour (coloured) or different colours (mixed). <dfn>21+3</dfn>: pays if your two cards and the dealer\'s upcard make a three-card poker hand: a flush, straight, three of a kind, or better.' },
        'Each depends on its pay table, which differs from table to table. Two common ones:',
        { box: 'example', tag: 'Worked example: perfect pairs, paying 25, 12 and 6', body: [
          { mb: [
            'After your first card: {{ppLeft}} left',
            'Perfect {{perfect}}, coloured {{coloured}}, mixed {{mixed}}',
            'Won: {{pairPerfect}} × {{perfect}} + {{pairColoured}} × {{coloured}} + {{pairMixed}} × {{mixed}} = {{ppWon}}',
            'Lost: {{ppNone}}',
            'Value: ({{ppWon}} − {{ppNone}}) ÷ {{ppLeft}}',
            '  = −{{ppEdge}}'
          ] },
          { pln: 'Whatever your first card, {{perfect}} of the cards left are the same card in the same suit, {{coloured}} the same rank in the other suit of that colour, and {{mixed}} the same rank in the other colour. Paying 25, 12 and 6 to 1, the bet costs {{ppEdge}} of the stake.' }
        ] },
        { mb: [
          '21+3, paying 9 to 1, sets of three:',
          '  {{setsOfThree|count}} in all, {{plusHands}} paying',
          'Won: {{plusPays}} × {{plusHands}} = {{plusWon}}',
          'Lost: {{plusNone}}',
          'Value: ({{plusWon}} − {{plusNone}})',
          '  ÷ {{setsOfThree|count}} = −{{plusEdge}}'
        ] },
        { pln: 'Of the {{setsOfThree|count}} ways three cards can come from the shoe, {{plusHands}} make a paying hand. At 9 to 1 the bet costs {{plusEdge}} of the stake on average. Other pay tables give other figures: the tool below works out two.' },
        { box: 'trap', tag: 'Trap question', body: [
          'One perfect pairs table pays 25 to 1 for a perfect pair. Another pays 30 to 1. So the second is the better bet?',
          { details: { summary: 'Show the answer', body: [
            '<strong>Not necessarily.</strong> The second table (30, 10, 5) pays less for coloured and mixed pairs, which are far more common. Count the whole table: with 6 decks, 25/12/6 costs {{ppEdge}} and 30/10/5 costs {{ppOtherEdge}}.'
          ] } }
        ] },
        { recap: [
          'A side bet\'s cost comes from its whole pay table.',
          'The perfect pairs bet at 25/12/6: {{ppEdge}}. 21+3 at 9 to 1: {{plusEdge}}.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Insurance on {{stake|gbp}}: {{insLoss}} lost',
            'Even money: declining is worth',
            '  <span class="hl">{{emGap}}</span> more on {{stake|gbp}}'
          ] },
          { pln: 'A {{stake|gbp}} insurance bet costs {{insLoss}} on average, because ten-value cards come {{pTen}} of the time and a fair price would need a third. With blackjack, declining even money is worth {{emGap}} more on average than taking it. These are averages: taking even money guarantees the win on that hand.' }
        ] },
        { box: 'think', body: [
          '"Count the cards that win, times the pay; take away the cards that lose. Then divide."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'With 6 decks and an ace showing, how often is the dealer\'s other card ten-value?',
              verdict: '{{pTen}}.',
              a: '{{tens}} ten-value cards among the {{left}} left: {{tens}} ÷ {{left}} = {{pTen}}.',
              think: '"Ninety-six in three hundred and eleven."'
            },
            {
              q: 'What does insurance cost, as a share of the insurance stake?',
              verdict: '{{insEdge}}.',
              a: '({{notTens}} − {{insWon}}) ÷ {{left}} = {{insEdge}}.',
              think: '"Pays two, needs a third; gets less."'
            },
            {
              q: 'What does 21+3 at 9 to 1 cost on {{stake|gbp}}?',
              verdict: '{{plusLoss}} on average.',
              a: 'It costs {{plusEdge}} of the stake on average, which on {{stake|gbp}} is {{plusLoss}}.',
              think: '"Count the hands, check the pay."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'thinking insurance protects your hand.', right: 'it is a separate bet on the dealer\'s card, costing {{insEdge}}.' },
            { wrong: 'counting 16 tens in every 52 cards when an ace is showing.', right: 'the ace is out: {{tens}} of {{left}}.' },
            { wrong: 'judging a side bet by its top payout.', right: 'count the whole pay table.' },
            { wrong: 'thinking even money is free money.', right: 'declining is worth {{decline}} of the stake on average.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Value = (won − lost) ÷ ways',
            'Insurance: {{insEdge}} (six decks)',
            'Even money = insurance on blackjack',
            'Side bets: count the whole pay table'
          ] }
        ] },
        { recap: [
          'Insurance costs {{insEdge}} of its stake with 6 decks.',
          'Declining even money is worth more on average than taking it.',
          'Side bets cost what their pay tables say: count them.'
        ] }
      ]
    }
  ],

  tool: { name: 'bjside', intro: 'Choose insurance, even money or a side bet, the decks and a stake. It counts every way the cards can come and works out what the bet costs.' },

  practice: [
    { q: 'How many cards are left when the dealer shows an ace, 6 decks, nothing else counted?', answer: 'left', explain: '{{shoeCards}} − {{whole}} = {{left}}.' },
    { q: 'What is the chance the dealer\'s other card is ten-value?', answer: 'pTen', explain: '{{tens}} ÷ {{left}} = {{pTen}}.' },
    { q: 'What does insurance cost, as a share of its stake?', answer: 'insEdge', explain: '({{notTens}} − {{insWon}}) ÷ {{left}} = {{insEdge}}.' },
    { q: 'With blackjack against an ace, what is declining even money worth, as a share of the stake?', answer: 'decline', explain: '{{blackjackPays|dec1}} × {{emNot}} ÷ {{emLeft}} = {{decline}}.' },
    { q: 'What does the perfect pairs bet paying 25, 12 and 6 cost?', answer: 'ppEdge', explain: '({{ppNone}} − {{ppWon}}) ÷ {{ppLeft}} = {{ppEdge}}.' }
  ]
};
