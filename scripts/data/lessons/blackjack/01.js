/* Blackjack, Module 1: hard hands.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/blackjack/module-1/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * The course's game: 6 decks, the dealer stands on soft 17, double on any two
 * cards and after a split, blackjack pays 3 to 2, and no hole card (the
 * dealer's second card comes after the players act, and doubles and splits
 * lose in full to a dealer blackjack). The values of plays and the dealer's
 * bust chances need every way the rest of a hand can go, more than a formula
 * on this page can show: they come from the blackjack engine
 * (/assets/blackjack-engine.js: hand(), dealerBust(), houseEdge() with
 * rules()) and are typed below with this note. scripts/test-blackjack-engine.js
 * checks each typed figure against the engine.
 */
'use strict';

var inputs = {
  stake: 10, decks: 6, perKind: 4, tenKinds: 4, seen: 3, bustKinds: 4,
  // dealerBust(rules(), upcard) (blackjack engine)
  bust2: 0.3535, bust5: 0.4184, bust6: 0.4228, bust10: 0.2125,
  // hand(rules(), 10, 6, upcard): average results per £1, as losses (blackjack engine)
  stand16v10: 0.5766, hit16v10: 0.5706, stand16v6: 0.1575, hit16v6: 0.4258,
  // hand(rules(), 5, 6, upcard): average results per £1, as gains (blackjack engine)
  hit11v6: 0.3402, double11v6: 0.6803, hit11v10: 0.0330, double11v10: 0.0115,
  // houseEdge(rules()) (blackjack engine)
  edge: 0.0057,
  whole: 1, two: 2, six: 6, ten: 10
};

var results = {
  shoeCards: { is: 'decks * perKind * (ten + tenKinds - whole)', as: 'count' },
  tens: { is: 'decks * perKind * tenKinds', as: 'count' },
  perValue: { is: 'decks * perKind', as: 'count' },
  // Hitting 10 and 6 against a dealer 10: busts on any 6, 7, 8, 9 or ten-value card
  left: { is: 'shoeCards - seen', as: 'count' },
  sixToNine: { is: 'perValue * bustKinds - whole', as: 'count' },
  tensLeft: { is: 'tens - two', as: 'count' },
  bustCards: { is: 'sixToNine + tensLeft', as: 'count' },
  bustHit16: { is: 'bustCards / left', as: 'pct2' },
  stand16v10Loss: { is: 'stake * stand16v10', as: 'gbpAbs', sign: 'positive' },
  hit16v10Loss: { is: 'stake * hit16v10', as: 'gbpAbs', sign: 'positive' },
  gap16v10: { is: 'stake * (stand16v10 - hit16v10)', as: 'gbpAbs', sign: 'positive' },
  gap16v6: { is: 'stake * (hit16v6 - stand16v6)', as: 'gbpAbs', sign: 'positive' },
  double11Gain: { is: 'stake * double11v6', as: 'gbpAbs', sign: 'positive' },
  hit11Gain: { is: 'stake * hit11v6', as: 'gbpAbs', sign: 'positive' },
  edgeLoss: { is: 'stake * edge', as: 'gbp4' }
};

module.exports = {
  course: 'blackjack',
  module: 1,
  title: 'Hard hands',
  sub: 'The dealer\'s fixed rule, how often each upcard busts, and how to work out whether to stand, hit or double with a hand that has no ace counted as 11.',
  description: 'Blackjack hard hands worked out: dealer bust chances by upcard, why 16 against a 10 is hit and 16 against a 6 stood on, and when doubling pays.',
  next: 'Next: Module 2, soft hands: hands with an ace counted as 11, why they can be hit more boldly, and when to double them.',

  inputs: inputs,
  results: results,

  problem: [
    'You have a 10 and a 6: hard 16. The dealer shows a 10. Hit, and any card from 6 up busts you. Stand, and the dealer will often beat 16 anyway.',
    'Which loses less on average, and by how much on a {{stake|gbp}} stake? Does the answer change if the dealer shows a 6?',
    'By the end of this module you\'ll be able to answer both. (The answers are in section 4.)'
  ],
  one: 'The dealer must draw to 16 and stand on 17, so a weak upcard busts often; every play\'s value is its average result over all the ways the hand can go, and the best play is the one with the highest value, even when every play loses.',
  outcomes: [
    'State the dealer\'s rule and how often each upcard busts.',
    'Work out the chance of busting when you hit.',
    'Compare standing and hitting by their average results.',
    'Explain when doubling is worth more than hitting.'
  ],
  why: 'Hard hands are most of the hands you are dealt. Choosing the play with the best average result for each one is the whole of basic strategy for them, and the difference between choosing well and badly is larger than any table rule.',

  sections: [
    {
      title: 'The game and the dealer\'s rule',
      body: [
        { term: '<dfn>Hard hand</dfn>: a hand with no ace, or with an ace that has to count as 1. <dfn>Bust</dfn>: going over 21, which loses at once. <dfn>Upcard</dfn>: the dealer\'s card that you can see. <dfn>Double</dfn>: double your stake and take exactly one more card. <dfn>Split</dfn>: turn a pair into two hands, each with its own stake (Module 3). <dfn>Value</dfn>: a play\'s average result per £1 staked, over every way the hand can go.' },
        'This course uses one game throughout: {{decks}} decks shuffled together, the dealer stands on soft 17, you may double on any two cards and after a split, blackjack pays 3 to 2, and the dealer takes a second card only after every player has finished (no hole card), so doubles and splits lose in full to a dealer blackjack. The tools let you change the rules.',
        'The dealer has no choices: they draw until they reach 17 or more. So the dealer\'s chance of busting depends only on the upcard and the cards that come.',
        { table: {
          head: ['Dealer shows', 'Dealer busts'],
          numeric: [1],
          rows: [
            ['2', '{{bust2|pct2}}'],
            ['5', '{{bust5|pct2}}'],
            ['6', '{{bust6|pct2}}'],
            ['10', '{{bust10|pct2}}']
          ]
        } },
        { pln: 'A dealer showing a 5 or 6 busts about four times in ten; one showing a 10 only about twice in ten. These come from following every way the dealer\'s cards can fall in a {{decks}}-deck shoe (the hand calculator below shows any upcard).' },
        { recap: [
          'The dealer draws to 16 and stands on 17.',
          'A 5 or 6 up busts about {{bust6|pct0}} of the time; a 10 up about {{bust10|pct0}}.'
        ] }
      ]
    },
    {
      title: 'The chance of busting',
      body: [
        'A {{decks}}-deck shoe holds {{shoeCards}} cards: {{tens}} count ten (the tens, jacks, queens and kings) and {{perValue}} of each other kind of card. Three cards are out: your 10 and 6, and the dealer\'s 10. Any card from 6 up busts you, and one 6 and two ten-value cards are already gone.',
        { box: 'example', tag: 'Worked example: hitting 16', body: [
          { mb: [
            'Cards left: {{shoeCards}} − {{seen}} = {{left}}',
            'Sixes to nines left:',
            '  {{perValue}} × {{bustKinds}} − {{whole}} = {{sixToNine}}',
            'Ten-value cards left: {{tens}} − {{two}} = {{tensLeft}}',
            'Bust cards: {{sixToNine}} + {{tensLeft}} = {{bustCards}}',
            'Chance: {{bustCards}} ÷ {{left}} = <span class="hl">{{bustHit16}}</span>'
          ] },
          { pln: 'Hitting 16 busts you {{bustHit16}} of the time. That sounds decisive, but it is only half the comparison: standing loses too whenever the dealer finishes on 17 or more.' }
        ] },
        { recap: [
          'Bust chance = cards that bust you ÷ cards left.',
          'Hitting 16 busts {{bustHit16}} of the time.'
        ] }
      ]
    },
    {
      title: 'Doubling',
      body: [
        'Doubling suits hands that one card is likely to make strong, against a dealer likely to do badly. With 5 and 6 (hard 11) against a 6:',
        { mb: [
          'Hit: {{stake|gbp}} × {{hit11v6|pct2}} = {{hit11Gain}}',
          'Double: {{stake|gbp}} × {{double11v6|pct2}} = {{double11Gain}}'
        ] },
        { pln: 'Hitting 11 against a 6 gains {{hit11Gain}} on average per {{stake|gbp}}; doubling gains {{double11Gain}}, twice as much, because the stake is twice as big and one card is all 11 needs. Against a dealer 10 in this game, hitting 11 gains {{hit11v10|pct2}} of the stake and doubling only {{double11v10|pct2}}: a dealer blackjack would take the whole doubled stake.' },
        { recap: [
          'Double when one card is likely to make a strong hand against a weak upcard.',
          '11 against a 6: double. 11 against a 10, with no hole card: hit.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            '16 against a 10, on {{stake|gbp}}:',
            '  Stand: {{stake|gbp}} × {{stand16v10|pct2}} = {{stand16v10Loss}} lost',
            '  Hit: {{stake|gbp}} × {{hit16v10|pct2}} = {{hit16v10Loss}} lost',
            '  Hitting saves {{gap16v10}}',
            '16 against a 6: standing saves <span class="hl">{{gap16v6}}</span>'
          ] },
          { pln: 'Against a 10, both plays lose more than half the stake on average, and hitting loses {{gap16v10}} less on {{stake|gbp}}: a small margin, but the better play. Against a 6 the answer flips and the gap is large: the dealer busts {{bust6|pct0}} of the time, so standing loses only {{stand16v6|pct2}} of the stake against {{hit16v6|pct2}} for hitting.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'Hitting 16 busts you {{bustHit16}} of the time. So standing must be better?',
          { details: { summary: 'Show the answer', body: [
            '<strong>Not against a 10.</strong> Standing on 16 only wins when the dealer busts, about {{bust10|pct0}} of the time. Hitting busts often, but when it doesn\'t you can still win. Compare the plays by their average results, not by one way of losing.'
          ] } }
        ] },
        { box: 'think', body: [
          '"Compare the plays, not the dangers. Weak upcard: let the dealer bust. Strong upcard: improve your hand."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'How often does a dealer showing a 6 bust?',
              verdict: '{{bust6|pct2}}.',
              a: 'Following every way the dealer\'s cards can fall: {{bust6|pct2}}, the most of any upcard.',
              think: '"Six: four times in ten."'
            },
            {
              q: 'What does hitting 16 against a 10 cost on average, on {{stake|gbp}}?',
              verdict: '{{hit16v10Loss}}.',
              a: '{{stake|gbp}} × {{hit16v10|pct2}} = {{hit16v10Loss}}, against {{stand16v10Loss}} for standing.',
              think: '"Both bad; hitting slightly less bad."'
            },
            {
              q: 'With 11 against a 6, how much more does doubling gain than hitting, on {{stake|gbp}}?',
              verdict: 'Twice as much: {{double11Gain}} against {{hit11Gain}}.',
              a: 'Doubling puts twice the stake on one card, and one card is all 11 needs.',
              think: '"Strong hand, weak dealer: more money in."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'never hitting a hand that could bust.', right: 'against a strong upcard, standing on 12 to 16 loses more on average.' },
            { wrong: 'judging a play by its bust chance alone.', right: 'compare the average results of the plays.' },
            { wrong: 'doubling 11 against a 10 in a game with no hole card.', right: 'a dealer blackjack takes the doubled stake; hitting is worth more there.' },
            { wrong: 'playing differently because of the last few hands.', right: 'the best play depends only on your cards, the upcard and the rules.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Bust chance = bust cards ÷ cards left',
            'Value of a play = its average result',
            'Best play = the highest value',
            'Double: two stakes, one card'
          ] }
        ] },
        { recap: [
          'The dealer draws to 16 and stands on 17; a 5 or 6 up busts most often.',
          'Choose the play with the best average result, even if every play loses.',
          'Played this way, the course\'s game has a house edge of {{edge|pct2}}: {{edgeLoss}} per {{stake|gbp}} hand on average.'
        ] }
      ]
    }
  ],

  tool: { name: 'bjplay', intro: 'Choose your two cards and the dealer\'s upcard. It works out the average result of every play and shows the best one.' },

  practice: [
    { q: 'How many cards in a {{decks}}-deck shoe count ten?', answer: 'tens', explain: '{{decks}} × {{perKind}} × {{tenKinds}} = {{tens}}: the tens, jacks, queens and kings.' },
    { q: 'With 10 and 6 against a dealer 10, what is the chance that hitting busts you?', answer: 'bustHit16', explain: '{{bustCards}} ÷ {{left}} = {{bustHit16}}.' },
    { q: 'How much does hitting 16 against a 10 save over standing, on {{stake|gbp}}?', answer: 'gap16v10', explain: '{{stake|gbp}} × ({{stand16v10|pct2}} − {{hit16v10|pct2}}) = {{gap16v10}}.' },
    { q: '16 against a dealer 6: what is the better play?', options: ['Stand', 'Hit'], answer: 'Stand', explain: 'Standing loses {{stand16v6|pct2}} of the stake on average, hitting {{hit16v6|pct2}}.' },
    { q: 'With 11 against a 6, what does doubling gain on average, on {{stake|gbp}}?', answer: 'double11Gain', explain: '{{stake|gbp}} × {{double11v6|pct2}} = {{double11Gain}}.' },
    { q: '11 against a dealer 10, no hole card: what is the better play?', options: ['Double', 'Hit'], answer: 'Hit', explain: 'Hitting gains {{hit11v10|pct2}} of the stake on average, doubling {{double11v10|pct2}}: a dealer blackjack takes the doubled stake.' }
  ]
};
