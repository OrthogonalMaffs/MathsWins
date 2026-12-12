/* Blackjack, Module 2: soft hands.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/blackjack/module-2/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * The course's game, as in Module 1: 6 decks, the dealer stands on soft 17,
 * double on any two cards and after a split, blackjack 3 to 2, no hole card.
 * The values of plays come from the blackjack engine (hand() with rules()) and
 * are typed below with this note; scripts/test-blackjack-engine.js checks each
 * typed figure against the engine.
 */
'use strict';

var inputs = {
  stake: 10, perValue: 24, tensInShoe: 96, shoeCards: 312, seen: 3,
  // hand(rules(), ace, 6, upcard): average results per £1 (blackjack engine).
  // Against an 8, as losses:
  stand17v8: 0.3826, hit17v8: 0.0722,
  // Against a 5, as gains, except standing, a loss:
  double17v5: 0.1995, hit17v5: 0.0998, stand17v5: 0.0373,
  // hand(rules(), ace, 7, upcard): against a 9, as losses; against a 2, as gains
  stand18v9: 0.1826, hit18v9: 0.0992, stand18v2: 0.1240, double18v2: 0.1205,
  improveKinds: 4, worseKinds: 5,
  whole: 1, two: 2
};

var results = {
  left: { is: 'shoeCards - seen', as: 'count' },
  // Soft 17 (ace and 6) against a dealer 8, taking one card:
  // an ace, 2, 3 or 4 makes 18 to 21 (one ace is already out)
  better: { is: 'perValue * improveKinds - whole', as: 'count' },
  // a ten-value card makes hard 17 (one ten-value card is out, the dealer's 8 isn't one)
  same: { is: 'tensInShoe', as: 'count' },
  // a 5 to 9 makes hard 12 to 16 (one 6 and one 8 are out)
  worse: { is: 'perValue * worseKinds - two', as: 'count' },
  pBetter: { is: 'better / left', as: 'pct2' },
  pSame: { is: 'same / left', as: 'pct2' },
  pWorse: { is: 'worse / left', as: 'pct2' },
  standLoss: { is: 'stake * stand17v8', as: 'gbpAbs', sign: 'positive' },
  hitLoss: { is: 'stake * hit17v8', as: 'gbpAbs', sign: 'positive' },
  saved: { is: 'stake * (stand17v8 - hit17v8)', as: 'gbpAbs', sign: 'positive' },
  doubleGain: { is: 'stake * double17v5', as: 'gbpAbs', sign: 'positive' },
  hitGain: { is: 'stake * hit17v5', as: 'gbpAbs', sign: 'positive' },
  saved18: { is: 'stake * (stand18v9 - hit18v9)', as: 'gbpAbs', sign: 'positive' }
};

module.exports = {
  course: 'blackjack',
  module: 2,
  title: 'Soft hands',
  sub: 'Hands with an ace counted as 11: why one card can\'t bust them, why soft 17 is hit, and when soft hands are doubled.',
  description: 'Blackjack soft hands worked out: why soft 17 is hit, when soft 18 is hit or stood on, and when doubling a soft hand gains most.',
  next: 'Next: Module 3, pairs: when splitting a pair into two hands is worth more than playing it as one.',

  inputs: inputs,
  results: results,

  problem: [
    'You have an ace and a 6: soft 17. The dealer shows an 8. Seventeen sounds respectable, and many players stand.',
    'What does standing cost on average, on a {{stake|gbp}} stake, against hitting? And is it true, as often said, that hitting can only improve the hand?',
    'By the end of this module you\'ll be able to answer both. (The answers are in section 4.)'
  ],
  one: 'A soft hand can\'t bust on one card, because the ace drops to 1, but it can get worse; it is hit or doubled more often than a hard hand of the same total because the risk of hitting is lower, and the play is chosen by average result as always.',
  outcomes: [
    'Explain what makes a hand soft, and why one card can\'t bust it.',
    'Work out what one card does to soft 17.',
    'Compare standing, hitting and doubling soft hands by their average results.',
    'Explain why soft 18 is hit against a strong upcard.'
  ],
  why: 'Soft hands are where players most often stand too early. The play that loses least is often not the one that feels safe, and the gap can be large.',

  sections: [
    {
      title: 'What makes a hand soft',
      body: [
        { term: '<dfn>Soft hand</dfn>: a hand with an ace counted as 11, such as an ace and a 6 (soft 17). If a card would take it over 21, the ace counts as 1 instead, and the hand becomes hard.' },
        'So one card can never bust a soft hand. It can still make the hand worse: an ace and a 6 that draws a 5 becomes hard 12.',
        { box: 'example', tag: 'Worked example: one card on soft 17', body: [
          { mb: [
            'Cards left: {{shoeCards}} − {{seen}} = {{left}}',
            'Ace, 2, 3 or 4, making 18 to 21:',
            '  {{perValue}} × {{improveKinds}} − {{whole}} = {{better}}',
            'A ten-value card, making hard 17: {{same}}',
            '5 to 9, making hard 12 to 16:',
            '  {{perValue}} × {{worseKinds}} − {{two}} = {{worse}}',
            'Better {{pBetter}}, same {{pSame}},',
            '  worse <span class="hl">{{pWorse}}</span>'
          ] },
          { pln: 'With an ace and a 6 against a dealer 8, one card makes the hand better {{pBetter}} of the time, leaves it at 17 {{pSame}} of the time, and makes it worse {{pWorse}} of the time. Hitting can make a soft hand worse; the reason to hit is that a worse hand can keep drawing, and 17 wins too rarely to stand on.' }
        ] },
        { recap: [
          'One card can\'t bust a soft hand, but it can make it worse.',
          'Soft 17 plus one card: better {{pBetter}}, worse {{pWorse}}.'
        ] }
      ]
    },
    {
      title: 'Soft 17 and soft 18',
      body: [
        'Seventeen only wins when the dealer busts or finishes lower, and a dealer never finishes below 17. So standing on 17 wins only when the dealer busts.',
        { mb: [
          'Soft 17 against an 8, on {{stake|gbp}}:',
          '  Stand: {{stake|gbp}} × {{stand17v8|pct2}} = {{standLoss}} lost',
          '  Hit: {{stake|gbp}} × {{hit17v8|pct2}} = {{hitLoss}} lost'
        ] },
        { pln: 'Standing on soft 17 against an 8 loses {{standLoss}} on average; hitting loses {{hitLoss}}. Hitting saves {{saved}} per {{stake|gbp}} hand.' },
        'Soft 18 is stronger, but against a 9, a 10 or an ace the dealer often finishes on 19 or 20:',
        { mb: [
          'Soft 18 against a 9, as losses:',
          '  Stand {{stand18v9|pct2}}, hit {{hit18v9|pct2}}'
        ] },
        { pln: 'Against a 9, hitting soft 18 loses {{hit18v9|pct2}} of the stake on average and standing {{stand18v9|pct2}}: hitting saves {{saved18}} on {{stake|gbp}}. Against a 2, standing on soft 18 gains {{stand18v2|pct2}} of the stake, a little more than doubling ({{double18v2|pct2}}).' },
        { recap: [
          'Soft 17: always hit or double, never stand.',
          'Soft 18: stand against 2, 7 or 8; double against 3 to 6; hit against 9, 10 or an ace.'
        ] }
      ]
    },
    {
      title: 'Doubling soft hands',
      body: [
        'Against a 5 or 6 the dealer busts about four times in ten (Module 1), so a soft hand that one card can\'t bust is worth doubling.',
        { mb: [
          'Soft 17 against a 5, on {{stake|gbp}}:',
          '  Hit: {{stake|gbp}} × {{hit17v5|pct2}} = {{hitGain}}',
          '  Double: {{stake|gbp}} × {{double17v5|pct2}} = {{doubleGain}}'
        ] },
        { pln: 'Doubling soft 17 against a 5 gains {{doubleGain}} on average per {{stake|gbp}}, twice what hitting gains; standing would lose {{stand17v5|pct2}} of the stake. In this game soft 13 to 16 are doubled against 4, 5 or 6 (13 and 14 only against 5 and 6), and soft 17 and 18 against 3 to 6.' },
        { box: 'trap', tag: 'Trap question', body: [
          'Doubling means you take only one card. Isn\'t that a waste of a soft hand, which could keep drawing safely?',
          { details: { summary: 'Show the answer', body: [
            '<strong>Not against a 5 or 6.</strong> The dealer busts so often that the extra stake is worth more than the chance to draw again: soft 17 doubled against a 5 gains {{double17v5|pct2}} of the first stake on average, against {{hit17v5|pct2}} for hitting.'
          ] } }
        ] },
        { recap: [
          'Double soft hands against weak upcards.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Stand: {{standLoss}} lost on average',
            'Hit: {{hitLoss}} lost on average',
            'Hitting saves <span class="hl">{{saved}}</span>',
            'One card makes it worse: {{pWorse}}'
          ] },
          { pln: 'Standing on soft 17 against an 8 costs {{standLoss}} per {{stake|gbp}} on average, hitting {{hitLoss}}: hitting saves {{saved}}. And it isn\'t true that hitting can only improve the hand: {{pWorse}} of the time one card makes it worse. Hitting wins on average anyway, because 17 wins only when the dealer busts.' }
        ] },
        { box: 'think', body: [
          '"Seventeen wins only if the dealer busts. A soft hand can\'t bust on one card, so take it."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'An ace, a 6 and a 5: what is the total?',
              verdict: 'Hard 12.',
              a: 'Counting the ace as eleven would take the hand over twenty-one, so it counts as one: one, six and five make twelve, and the hand is hard.',
              think: '"Over 21? The ace drops to one."'
            },
            {
              q: 'Soft 18 against a dealer 10: stand or hit?',
              verdict: 'Hit.',
              a: 'Against a strong upcard the dealer often finishes on 19 or 20, and one card can\'t bust soft 18.',
              think: '"Eighteen isn\'t enough against a ten."'
            },
            {
              q: 'Soft 17 against a 5: what does doubling gain on {{stake|gbp}}?',
              verdict: '{{doubleGain}} on average.',
              a: '{{stake|gbp}} × {{double17v5|pct2}} = {{doubleGain}}, against {{hitGain}} for hitting.',
              think: '"Weak dealer, safe hand: double."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'standing on soft 17.', right: 'it wins only when the dealer busts; hitting or doubling is worth more.' },
            { wrong: 'saying every card improves soft 17.', right: '{{pWorse}} of the time one card makes it a worse hard hand.' },
            { wrong: 'standing on soft 18 against a 9, 10 or ace.', right: 'hitting loses less on average.' },
            { wrong: 'never doubling soft hands.', right: 'against a 4, 5 or 6 many soft hands are worth doubling.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Soft: an ace counted as eleven',
            'Over twenty-one? The ace counts one',
            'Soft seventeen: hit, or double',
            '  against a three to a six',
            'Soft eighteen: hit against a nine,',
            '  a ten or an ace'
          ] }
        ] },
        { recap: [
          'One card can\'t bust a soft hand, but it can make it worse.',
          'Soft 17 is never stood on; soft 18 is hit against strong upcards.',
          'Soft hands are doubled against weak upcards.'
        ] }
      ]
    }
  ],

  tool: { name: 'bjsoft', intro: 'Choose an ace and another card to make a soft hand, and the dealer\'s upcard. It works out the average result of every play and shows the best one.' },

  practice: [
    { q: 'Soft 17 against an 8: how many of the cards left make it 18 to 21?', answer: 'better', explain: '{{perValue}} × {{improveKinds}} − {{whole}} = {{better}}: the aces, 2s, 3s and 4s, one ace being out.' },
    { q: 'What is the chance one card makes soft 17 worse?', answer: 'pWorse', explain: '{{worse}} ÷ {{left}} = {{pWorse}}.' },
    { q: 'How much does hitting soft 17 against an 8 save over standing, on {{stake|gbp}}?', answer: 'saved', explain: '{{stake|gbp}} × ({{stand17v8|pct2}} − {{hit17v8|pct2}}) = {{saved}}.' },
    { q: 'Soft 18 against a 9: what is the better play?', options: ['Stand', 'Hit'], answer: 'Hit', explain: 'Hitting loses {{hit18v9|pct2}} of the stake on average, standing {{stand18v9|pct2}}.' },
    { q: 'Soft 17 against a 5: what does doubling gain on average, on {{stake|gbp}}?', answer: 'doubleGain', explain: '{{stake|gbp}} × {{double17v5|pct2}} = {{doubleGain}}.' }
  ]
};
