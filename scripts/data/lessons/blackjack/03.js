/* Blackjack, Module 3: pairs.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/blackjack/module-3/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * The course's game, as in Module 1: 6 decks, the dealer stands on soft 17,
 * double on any two cards and after a split, blackjack 3 to 2, no hole card.
 * One split is allowed; split aces take one card each. The values of plays
 * come from the blackjack engine (hand() with rules(), and with
 * rules({ holeCard: true }) for the hole-card game) and are typed below with
 * this note; scripts/test-blackjack-engine.js checks each typed figure against
 * the engine. Each value is per £1 of the first stake: a split's value covers
 * both hands.
 */
'use strict';

var inputs = {
  stake: 100,
  // hand(rules(), 8, 8, 6): split gains, standing loses
  split88v6: 0.3264, stand88v6: 0.1575,
  // hand(rules(), 8, 8, 10): both lose (no hole card)
  split88v10: 0.6102, hit88v10: 0.5712,
  // hand(rules({ holeCard: true }), 8, 8, 10): both lose (hole card)
  split88v10Hole: 0.4840, hit88v10Hole: 0.5351,
  // hand(rules(), ace, ace, 6): gains
  splitAAv6: 0.6800, doubleAAv6: 0.1900,
  // hand(rules(), 10, 10, 6): gains
  stand1010v6: 0.7028, split1010v6: 0.5655,
  // hand(rules(), 5, 5, 6): gains
  double55v6: 0.5977, split55v6: 0.1342,
  // hand(rules(), ace, ace, ace): losses (no hole card)
  hitAAvA: 0.3247, splitAAvA: 0.5362,
  whole: 1, two: 2
};

var results = {
  split88Gain: { is: 'stake * split88v6', as: 'gbpAbs', sign: 'positive' },
  stand88Loss: { is: 'stake * stand88v6', as: 'gbpAbs', sign: 'positive' },
  swingPct: { is: 'split88v6 + stand88v6', as: 'pct2', sign: 'positive' },
  swing88: { is: 'stake * (split88v6 + stand88v6)', as: 'gbpAbs', sign: 'positive' },
  splitAAGain: { is: 'stake * splitAAv6', as: 'gbpAbs', sign: 'positive' },
  doubleAAGain: { is: 'stake * doubleAAv6', as: 'gbpAbs', sign: 'positive' },
  stand1010Gain: { is: 'stake * stand1010v6', as: 'gbpAbs', sign: 'positive' },
  split1010Gain: { is: 'stake * split1010v6', as: 'gbpAbs', sign: 'positive' },
  give1010: { is: 'stake * (stand1010v6 - split1010v6)', as: 'gbpAbs', sign: 'positive' },
  split88v10Loss: { is: 'stake * split88v10', as: 'gbpAbs', sign: 'positive' },
  hit88v10Loss: { is: 'stake * hit88v10', as: 'gbpAbs', sign: 'positive' },
  gap88v10: { is: 'stake * (split88v10 - hit88v10)', as: 'gbpAbs', sign: 'positive' },
  gap88v10Hole: { is: 'stake * (hit88v10Hole - split88v10Hole)', as: 'gbpAbs', sign: 'positive' },
  bothStakes: { is: 'two * stake', as: 'gbp' }
};

module.exports = {
  course: 'blackjack',
  module: 3,
  title: 'Pairs',
  sub: 'When splitting a pair into two hands is worth more than playing it as one, and the few pairs a game with no hole card plays differently.',
  description: 'Blackjack pairs: why 8s are split against a 6, aces nearly always, 10s and 5s never, and why 8s against a 10 are hit with no hole card.',
  next: 'Next: Module 4, insurance: what the insurance bet and even money pay, how often they win, and what they cost.',

  inputs: inputs,
  results: results,

  problem: [
    'You have two 8s: hard 16, the worst total in the game. The dealer shows a 10. The usual advice is "always split 8s".',
    'In this course\'s game, where the dealer takes a second card only after you\'ve played, is splitting really worth more than hitting? What does each cost on a {{stake|gbp}} stake?',
    'By the end of this module you\'ll be able to answer that, and say which pairs are split against which upcards. (The answers are in section 4.)'
  ],
  one: 'Splitting puts a second stake on the table and makes two hands, each starting from one card of the pair; it is worth doing when two such hands are worth more on average than the pair as one hand, and with no hole card a dealer blackjack takes both stakes.',
  outcomes: [
    'Explain what splitting does to the stake and the hands.',
    'Compare splitting with the best way to play the pair as one hand.',
    'Explain why aces and 8s are usually split, and 5s and 10s never.',
    'Explain how the no-hole-card rule changes a few pairs.'
  ],
  why: 'Pairs are the hands where the choice changes the most money: the wrong choice can cost more than a third of the stake on average.',

  sections: [
    {
      title: 'What splitting does',
      body: [
        { term: '<dfn>Split</dfn>: separate a pair into two hands, put a second stake equal to the first on the new hand, and play each hand on from one card. Here a split hand may be doubled, a pair may be split only once, and split aces take one card each.' },
        'So a split risks {{bothStakes}} where the pair alone risks {{stake|gbp}}. The value of a split below is for both hands together, per £1 of the first stake.',
        { box: 'example', tag: 'Worked example: two 8s against a 6', body: [
          { mb: [
            'Split: {{stake|gbp}} × {{split88v6|pct2}} = {{split88Gain}}',
            'Stand: {{stake|gbp}} × {{stand88v6|pct2}} = {{stand88Loss}} lost',
            'Difference: {{split88v6|pct2}} + {{stand88v6|pct2}}',
            '  = {{swingPct}} of the stake',
            'On {{stake|gbp}}: <span class="hl">{{swing88}}</span>'
          ] },
          { pln: 'Against a 6, two hands that each start from an 8 gain {{split88Gain}} on average, where 16 played as one hand loses {{stand88Loss}}. Splitting is worth {{swing88}} more per {{stake|gbp}} first stake.' }
        ] },
        { recap: [
          'A split doubles the money at stake and makes two hands.',
          'Split when the two hands are worth more on average than the pair as one.'
        ] }
      ]
    },
    {
      title: 'Aces, 10s and 5s',
      body: [
        'Two aces as one hand are soft 12; split, each ace starts on 11 and a ten-value card makes 21.',
        { mb: [
          'Aces against a 6, on {{stake|gbp}}:',
          '  Split: {{splitAAGain}} gained',
          '  Double as soft 12: {{doubleAAGain}} gained'
        ] },
        { pln: 'Splitting aces against a 6 gains {{splitAAGain}} on average, more than three times the best one-hand play. A split ace and a ten-value card count as 21, not blackjack, and are paid even money.' },
        'Two 10s are 20, already a strong hand; two 5s are 10, a good hand to double.',
        { mb: [
          '10s against a 6: stand {{stand1010v6|pct2}},',
          '  split {{split1010v6|pct2}}',
          '5s against a 6: double {{double55v6|pct2}},',
          '  split {{split55v6|pct2}}'
        ] },
        { pln: 'Splitting 10s against a 6 gives up {{give1010}} per {{stake|gbp}} on average compared with standing on 20. Splitting 5s throws away a 10 that is worth doubling.' },
        { recap: [
          'Aces: split (they start on 11).',
          '10s: stand on 20. 5s: play as 10.'
        ] }
      ]
    },
    {
      title: 'No hole card',
      body: [
        'With no hole card, the dealer takes the second card after you have split. If it makes blackjack, both stakes are lost. Against a 10 or an ace that risk is real, and it changes a few plays.',
        { mb: [
          '8s against a 10, on {{stake|gbp}}:',
          '  Split: {{split88v10Loss}} lost',
          '  Hit 16: {{hit88v10Loss}} lost'
        ] },
        { pln: 'In this game, splitting 8s against a 10 loses {{split88v10Loss}} on average and hitting 16 loses {{hit88v10Loss}}: hitting saves {{gap88v10}}. Where the dealer checks for blackjack first (a hole card), splitting is worth {{gap88v10Hole}} more than hitting, which is where "always split 8s" comes from. Aces against an ace are hit, not split, for the same reason.' },
        { recap: [
          'No hole card: a dealer blackjack takes both split stakes.',
          'In this game: hit 8s against a 10 or an ace; hit aces against an ace.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Split: {{stake|gbp}} × {{split88v10|pct2}} = {{split88v10Loss}} lost',
            'Hit: {{stake|gbp}} × {{hit88v10|pct2}} = {{hit88v10Loss}} lost',
            'Hitting saves <span class="hl">{{gap88v10}}</span>'
          ] },
          { pln: 'In this course\'s game, two 8s against a 10 are better hit than split: both lose more than half the stake on average, and hitting loses {{gap88v10}} less per {{stake|gbp}}. "Always split 8s" is right only where the dealer checks for blackjack before you play.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'Splitting 10s against a 6 gives two hands that each start from 10 against a weak dealer. Isn\'t that two good hands instead of one?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: standing on 20 is worth more.</strong> Standing gains {{stand1010v6|pct2}} of the stake on average; splitting gains {{split1010v6|pct2}} over both hands. Twenty already wins most of the time, and each new hand will usually end lower.'
          ] } }
        ] },
        { box: 'think', body: [
          '"Two hands from one card each: are they worth more than the pair? Check the dealer\'s card, and whether there\'s a hole card."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'Two 8s against a 6: how much more is splitting worth than standing, on {{stake|gbp}}?',
              verdict: '{{swing88}}.',
              a: 'Splitting gains {{split88v6|pct2}} of the stake on average and standing loses {{stand88v6|pct2}}: {{split88v6|pct2}} + {{stand88v6|pct2}} = {{swingPct}}, which is {{swing88}} on {{stake|gbp}}.',
              think: '"Sixteen is bad; two eights against a six are good."'
            },
            {
              q: 'Is a split ace and a ten-value card paid as blackjack?',
              verdict: 'No: as 21, at even money.',
              a: 'Blackjack is only an ace and a ten-value card as the first two cards of a hand that wasn\'t split.',
              think: '"Split hands don\'t get the bonus."'
            },
            {
              q: 'Two aces against an ace, no hole card: split or hit?',
              verdict: 'Hit.',
              a: 'Hitting loses {{hitAAvA|pct2}} of the stake on average, splitting {{splitAAvA|pct2}}: a dealer blackjack would take both stakes.',
              think: '"Ace up, no hole card: don\'t add a stake."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'splitting 10s against a weak dealer.', right: 'standing on 20 is worth {{give1010}} more per {{stake|gbp}}.' },
            { wrong: 'splitting 5s.', right: 'play them as 10: double against 2 to 9.' },
            { wrong: 'always splitting 8s, whatever the game.', right: 'with no hole card, hit them against a 10 or an ace.' },
            { wrong: 'counting a split ace and a 10 as blackjack.', right: 'it is 21, paid even money.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Split if two hands are worth more',
            '  than the pair as one',
            'A split puts a second stake in',
            'No hole card: blackjack takes both'
          ] }
        ] },
        { recap: [
          'Split when the two hands are worth more on average than the pair.',
          'Aces and 8s are usually split; 10s and 5s never.',
          'With no hole card, 8s against a 10 or an ace, and aces against an ace, are hit.'
        ] }
      ]
    }
  ],

  tool: { name: 'bjsplit', intro: 'Choose a pair and the dealer\'s upcard. It compares splitting with the best way to play the pair as one hand.' },

  practice: [
    { q: 'If you split with {{stake|gbp}} on the first hand, how much is at stake in all?', answer: 'bothStakes', explain: '{{two}} × {{stake|gbp}} = {{bothStakes}}.' },
    { q: 'Two 8s against a 6: what does splitting gain on average, on {{stake|gbp}}?', answer: 'split88Gain', explain: '{{stake|gbp}} × {{split88v6|pct2}} = {{split88Gain}}.' },
    { q: 'Two 10s against a 6: what does splitting give up compared with standing, on {{stake|gbp}}?', answer: 'give1010', explain: '{{stake|gbp}} × ({{stand1010v6|pct2}} − {{split1010v6|pct2}}) = {{give1010}}.' },
    { q: 'Two 8s against a 10, no hole card: how much does hitting save over splitting, on {{stake|gbp}}?', answer: 'gap88v10', explain: '{{stake|gbp}} × ({{split88v10|pct2}} − {{hit88v10|pct2}}) = {{gap88v10}}.' },
    { q: 'Two 5s against a 6: what is the best play?', options: ['Split', 'Double', 'Stand'], answer: 'Double', explain: 'Doubling gains {{double55v6|pct2}} of the stake on average, splitting {{split55v6|pct2}}.' }
  ]
};
