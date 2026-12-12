/* Blackjack, Module 8: card counting.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/blackjack/module-8/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * The house edge at each true count comes from the blackjack engine:
 * houseEdge(rules(), atCount(4, trueCount)), the average shoe at that count
 * with 4 decks left. The figures are typed below with this note;
 * scripts/test-blackjack-engine.js checks each, and checks that the edge falls
 * about half a point per true count.
 */
'use strict';

var inputs = {
  perKind: 4, lowKinds: 5, highKinds: 5,
  // a run of cards: 5, K, 2, 9, A, 6, 3, 10 (Hi-Lo tags)
  t1: 1, t2: -1, t3: 1, t4: 0, t5: -1, t6: 1, t7: 1, t8: -1,
  running: 8, early: 5, late: 1, decksLeft: 4,
  // houseEdge(rules(), atCount(4, trueCount)) (blackjack engine), as the house's edge
  edgeMinus1: 0.0100, edge0: 0.0051, edge1: 0.0001,
  // the same at +2 and +3, where the player has the edge (as the player's edge)
  player2: 0.0048, player3: 0.0096,
  three: 3
};

var results = {
  lowPerDeck: { is: 'perKind * lowKinds', as: 'int' },
  highPerDeck: { is: 'perKind * highKinds', as: 'int' },
  deckCount: { is: 'lowPerDeck - highPerDeck', as: 'int' },
  runSum: { is: 't1 + t2 + t3 + t4 + t5 + t6 + t7 + t8', as: 'int' },
  trueEarly: { is: 'running / early', as: 'dec1' },
  trueLate: { is: 'running / late', as: 'int' },
  trueMid: { is: 'running / decksLeft', as: 'int' },
  perCount: { is: '(edge0 + player3) / three', as: 'pct2', sign: 'positive' }
};

module.exports = {
  course: 'blackjack',
  module: 8,
  title: 'Card counting',
  sub: 'Why the cards already dealt change the edge, how the Hi-Lo count measures it, and what the true count is.',
  description: 'Card counting as mathematics: why high cards left help the player, the Hi-Lo running and true count, and the house edge at each true count.',
  next: 'Next: Module 9, counting practice: counting quickly and accurately, estimating the decks left, and what errors cost.',

  inputs: inputs,
  results: results,

  problem: [
    'You have counted the cards seen so far and reached a running count of +{{running}}. In one shoe that happens with {{early}} decks still to deal; in another, with only {{late}} deck left.',
    'Is the player\'s position the same in both? What is the house edge in each case?',
    'By the end of this module you\'ll be able to answer that from the count. (The answers are in section 4.)'
  ],
  one: 'Cards dealt change what is left: a shoe rich in tens and aces helps the player; the Hi-Lo count tracks the balance, and dividing by the decks left gives the true count, each point of which moves the edge about {{perCount}}.',
  outcomes: [
    'Explain why the cards left in the shoe change the edge.',
    'Keep a Hi-Lo running count.',
    'Turn a running count into a true count.',
    'Read the house edge at a true count.'
  ],
  why: 'Counting is the one way the edge in blackjack can move in the player\'s favour, and it is entirely arithmetic. Seeing how small and how variable that edge is matters as much as the method.',

  sections: [
    {
      title: 'Why the cards left matter',
      body: [
        { term: '<dfn>Shoe</dfn>: the box the shuffled decks are dealt from. Cards dealt are not put back until the shoe is reshuffled.' },
        'After some cards have gone, the rest of the shoe is no longer an ordinary mix. More tens and aces left help the player: blackjacks come more often and are paid 3 to 2, doubles on 10 and 11 land better, and the dealer, who must draw to 16, busts more. More small cards left help the dealer.',
        { pln: 'Counting doesn\'t change the cards; it measures which way the cards left lean. Each hand is still dealt from a shuffled shoe, so a favourable count makes good results more likely, never certain.' },
        { recap: [
          'Tens and aces left help the player; small cards left help the dealer.'
        ] }
      ]
    },
    {
      title: 'The Hi-Lo running count',
      body: [
        { term: '<dfn>Hi-Lo</dfn>: a count that adds 1 for each 2 to 6 seen, nothing for 7 to 9, and takes 1 away for each ten-value card or ace. <dfn>Running count</dfn>: the total so far.' },
        { mb: [
          'Low cards per deck: {{perKind}} × {{lowKinds}} = {{lowPerDeck}}',
          'High cards per deck: {{perKind}} × {{highKinds}} = {{highPerDeck}}',
          'A whole deck: {{lowPerDeck}} − {{highPerDeck}} = {{deckCount}}'
        ] },
        { pln: 'A whole deck counts to {{deckCount}}, so a count above zero means more low cards have gone than high ones: the cards left are rich in tens and aces.' },
        { box: 'example', tag: 'Worked example: 5, K, 2, 9, A, 6, 3, 10', body: [
          { mb: [
            'Tags: {{t1}}, {{t2}}, {{t3}}, {{t4}}, {{t5}}, {{t6}}, {{t7}}, {{t8}}',
            'Running count:',
            '  {{t1}} + {{t2}} + {{t3}} + {{t4}} + {{t5}} + {{t6}} + {{t7}} + {{t8}} = <span class="hl">{{runSum}}</span>'
          ] },
          { pln: 'Five low cards and four high ones, and one 9 that counts nothing: the running count is {{runSum}}.' }
        ] },
        { recap: [
          '2 to 6: +1. 7 to 9: 0. Tens and aces: −1.',
          'A whole deck counts to {{deckCount}}.'
        ] }
      ]
    },
    {
      title: 'The true count',
      body: [
        { term: '<dfn>True count</dfn>: the running count divided by the decks left to deal. It measures how rich in high cards each deck that is left is.' },
        'The same running count means more with fewer decks left: the extra high cards are packed into fewer cards.',
        { mb: [
          'Running count {{running}}, {{decksLeft}} decks left:',
          '  {{running}} ÷ {{decksLeft}} = {{trueMid}}'
        ] },
        { pln: 'In the course\'s game, for an average shoe at each true count with 4 decks left, the house edge is:' },
        { table: {
          head: ['True count', 'Edge'],
          numeric: [1],
          rows: [
            ['−1', 'House {{edgeMinus1|pct2}}'],
            ['0', 'House {{edge0|pct2}}'],
            ['+1', 'House {{edge1|pct2}}'],
            ['+2', 'Player {{player2|pct2}}'],
            ['+3', 'Player {{player3|pct2}}']
          ]
        } },
        { mb: [
          'From 0 to +3: ({{edge0|pct2}} + {{player3|pct2}}) ÷ {{three}}',
          '  = {{perCount}} a point'
        ] },
        { pln: 'Each point of true count moves the edge about {{perCount}} towards the player. The player is ahead only from a true count a little above +1.' },
        { recap: [
          'True count = running count ÷ decks left.',
          'Each point moves the edge about {{perCount}}.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            '{{early}} decks left: {{running}} ÷ {{early}} = {{trueEarly}}',
            '{{late}} deck left: {{running}} ÷ {{late}} = <span class="hl">{{trueLate}}</span>'
          ] },
          { pln: 'With {{early}} decks left, a running count of +{{running}} is a true count of only about {{trueEarly}}: close to break-even. With {{late}} deck left it is a true count of {{trueLate}}, a large edge for the player. The same running count, very different shoes.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'Counting gives the player the edge, so a counter wins?',
          { details: { summary: 'Show the answer', body: [
            '<strong>Not reliably.</strong> The player is ahead only at higher counts, by around one point at +3, and results swing by more than a stake a round (Module 6). Casinos can also decline to deal to a player they think is counting, and a game reshuffled before every hand, as computer-dealt games are, resets the count every hand, so counting does nothing there.'
          ] } }
        ] },
        { box: 'think', body: [
          '"Count the cards, divide by the decks left. Half a point a count."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What does a full deck count to in Hi-Lo?',
              verdict: '{{deckCount}}.',
              a: '{{lowPerDeck}} low cards count +1 and {{highPerDeck}} high cards count −1: {{lowPerDeck}} − {{highPerDeck}} = {{deckCount}}.',
              think: '"Balanced: twenty up, twenty down."'
            },
            {
              q: 'A running count of {{running}} with {{decksLeft}} decks left: what is the true count?',
              verdict: '{{trueMid}}.',
              a: '{{running}} ÷ {{decksLeft}} = {{trueMid}}.',
              think: '"Divide by the decks."'
            },
            {
              q: 'What is the player\'s edge at a true count of +3?',
              verdict: '{{player3|pct2}}.',
              a: 'From the table, for the average shoe at +3 with 4 decks left: the player is {{player3|pct2}} ahead.',
              think: '"About a point."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'acting on the running count.', right: 'divide by the decks left: the true count.' },
            { wrong: 'thinking counting means memorising cards.', right: 'it keeps one running total.' },
            { wrong: 'thinking a high count guarantees a win.', right: 'it moves the average; the swings stay.' },
            { wrong: 'counting a game reshuffled every hand.', right: 'the count resets every hand there.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Hi-Lo: two to six add one,',
            '  seven to nine nothing,',
            '  tens and aces take one away',
            'True count = running ÷ decks left',
            'Edge moves about {{perCount}} a point'
          ] }
        ] },
        { recap: [
          'The cards left change the edge.',
          'Hi-Lo keeps a running count; the true count divides it by the decks left.',
          'Each true count moves the edge about {{perCount}}.'
        ] }
      ]
    }
  ],

  tool: { name: 'bjcount', intro: 'Type a running count and the decks left. It works out the true count and the house edge at that count.' },

  practice: [
    { q: 'What does a full deck count to in Hi-Lo?', answer: 'deckCount', explain: '{{lowPerDeck}} − {{highPerDeck}} = {{deckCount}}.' },
    { q: 'What is the running count of 5, K, 2, 9, A, 6, 3, 10?', answer: 'runSum', explain: '{{t1}} + {{t2}} + {{t3}} + {{t4}} + {{t5}} + {{t6}} + {{t7}} + {{t8}} = {{runSum}}.' },
    { q: 'A running count of {{running}} with {{early}} decks left: what is the true count?', answer: 'trueEarly', explain: '{{running}} ÷ {{early}} = {{trueEarly}}.' },
    { q: 'About how far does each point of true count move the edge?', answer: 'perCount', explain: '({{edge0|pct2}} + {{player3|pct2}}) ÷ {{three}} = {{perCount}}.' }
  ]
};
