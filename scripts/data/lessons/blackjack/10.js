/* Blackjack, Module 10: count deviations.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/blackjack/module-10/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * The Illustrious 18 index numbers are published (Wizard of Odds, "High-Low",
 * Schlesinger's list, for games with a hole card). The values of 16 against
 * 10 at each count come from the blackjack engine:
 * hand(rules({ holeCard: true }), 10, 6, 10, atCount(4, trueCount)), and are
 * typed below with this note; scripts/test-blackjack-engine.js checks them,
 * and checks the engine's indices against the published ones.
 */
'use strict';

var inputs = {
  stake: 10,
  // hand(rules({ holeCard: true }), 10, 6, 10, atCount(4, t)) (blackjack engine), as losses
  stand0: 0.5412, hit0: 0.5317, stand3: 0.5543, hit3: 0.5666,
  // insurance at true count +3, 4 decks left: the dealer's ace is out
  decksLeft: 4, perKind: 4, tenKinds: 4, kinds: 13, trueCount: 3, tenShare: 0.4,
  whole: 1, two: 2
};

var results = {
  gap0: { is: 'stake * (stand0 - hit0)', as: 'gbpAbs', sign: 'positive' },
  gap3: { is: 'stake * (hit3 - stand3)', as: 'gbpAbs', sign: 'positive' },
  running: { is: 'trueCount * decksLeft', as: 'int' },
  tensUsual: { is: 'decksLeft * perKind * tenKinds', as: 'int' },
  tensAt3: { is: 'tensUsual + tenShare * running', as: 'dec2' },
  left: { is: 'decksLeft * perKind * kinds - whole', as: 'count' },
  notTens: { is: 'left - tensAt3', as: 'dec2' },
  tenChance: { is: 'tensAt3 / left', as: 'pct2' },
  insValue: { is: '(two * tensAt3 - (left - tensAt3)) / left', as: 'pct2', sign: 'negative' }
};

module.exports = {
  course: 'blackjack',
  module: 10,
  title: 'Count deviations',
  sub: 'The plays that change with the count, how an index number arises, the Illustrious 18, and which apply in a game with no hole card.',
  description: 'Blackjack count deviations: how an index number arises, the published Illustrious 18, and why insurance pays only above a true count of about +3.',
  next: 'Next: Module 11, session review: a dealt session, with each decision\'s real cost worked out.',

  inputs: inputs,
  results: results,

  problem: [
    'Basic strategy says hit 16 against a 10. Counters say stand when the true count is 0 or more. Both can\'t always be right.',
    'Why would the count change the play, and how much does it matter? And when does insurance, which costs {{stake|gbp}}-stake players money every time in Module 4, become worth taking?',
    'By the end of this module you\'ll be able to explain both. (The answers are in section 4.)'
  ],
  one: 'A play\'s value changes with the cards left; the index number is the true count at which another play becomes worth as much, and near it the two plays are worth almost the same, so the gain from deviating is small.',
  outcomes: [
    'Explain how the count changes the value of a play.',
    'Explain what an index number is.',
    'Read the Illustrious 18.',
    'Work out when insurance breaks even.'
  ],
  why: 'Index plays are where counting changes decisions, not just bets. Seeing how close the two plays are near an index shows how much, and how little, they are worth.',

  sections: [
    {
      title: 'How the count changes a play',
      body: [
        { term: '<dfn>Index number</dfn>: the true count at or above which a different play is worth more than the basic-strategy one. <dfn>Deviation</dfn>: making that different play.' },
        'With a hole card, 16 against a 10, for the average shoe at each count with 4 decks left:',
        { mb: [
          'True count 0, as losses per £1:',
          '  stand {{stand0|pct2}}, hit {{hit0|pct2}}',
          'True count +3:',
          '  stand {{stand3|pct2}}, hit {{hit3|pct2}}'
        ] },
        { pln: 'A rich count means more ten-value cards to bust a hit 16, and more to give the dealer a stiff total that might bust. At 0 hitting loses less; by +3 standing does. Somewhere between, the two cross: that count is the index.' },
        { recap: [
          'The count changes plays as well as bets.',
          'An index is where two plays\' values cross.'
        ] }
      ]
    },
    {
      title: 'The Illustrious 18',
      body: [
        'The best-known list of index plays, worked out by Don Schlesinger by simulating real shoes, for games with a hole card. Stand, double or split when the true count is at the index or above; otherwise play basic strategy.',
        { table: {
          head: ['Play', 'Index'],
          rows: [
            ['Insurance', '+3'], ['16 v 10 (stand)', '0'], ['15 v 10 (stand)', '+4'],
            ['10,10 v 5 (split)', '+5'], ['10,10 v 6 (split)', '+4'], ['10 v 10 (double)', '+4'],
            ['12 v 3 (stand)', '+2'], ['12 v 2 (stand)', '+3'], ['11 v A (double)', '+1'],
            ['9 v 2 (double)', '+1'], ['10 v A (double)', '+4'], ['9 v 7 (double)', '+3'],
            ['16 v 9 (stand)', '+5'], ['13 v 2 (stand)', '−1'], ['12 v 4 (stand)', '0'],
            ['12 v 5 (stand)', '−2'], ['12 v 6 (stand)', '−1'], ['13 v 3 (stand)', '−2']
          ]
        } },
        { pln: 'Some indices are negative: at low counts, small cards left make hitting a stiff hand safer, so 13 against a 2 is hit below −1 and 13 against a 3 below −2. In the course\'s game, with no hole card, the three doubles against a 10 or an ace (10 v 10, 11 v A, 10 v A) never become worth it: a dealer blackjack would take the doubled stake, and high counts make one more likely.' },
        { recap: [
          'Stand, double or split at the index or above.',
          'No hole card: the doubles against a 10 or an ace don\'t apply.'
        ] }
      ]
    },
    {
      title: 'Insurance by the count',
      body: [
        'Insurance pays 2 to 1, so it breaks even when a third of the cards left are ten-value. At true count +3 with {{decksLeft}} decks left, the running count is {{running}}, and the shoe has about {{tenShare|dec1}} of a ten-value card extra for each point of it:',
        { mb: [
          'Ten-value cards: {{tensUsual}} + {{tenShare|dec1}} × {{running}} = {{tensAt3}}',
          'Cards left: {{left}}',
          'Chance: {{tensAt3}} ÷ {{left}} = {{tenChance}}',
          'Not ten-value: {{left}} − {{tensAt3}} = {{notTens}}',
          'Value: ({{two}} × {{tensAt3}} − {{notTens}}) ÷ {{left}}',
          '  = <span class="hl">{{insValue}}</span>'
        ] },
        { pln: 'At exactly +3 insurance still loses {{insValue}} of its stake on average: ten-value cards are {{tenChance}}, just short of a third. It pays a little above +3, and the published index rounds that to +3.' },
        { box: 'trap', tag: 'Trap question', body: [
          'Insurance is a bad bet (Module 4). Can it ever be a good one?',
          { details: { summary: 'Show the answer', body: [
            '<strong>Yes, at high counts.</strong> Its cost depends only on the share of ten-value cards left. Above a true count of about +3 that share passes a third, and insurance gains on average.'
          ] } }
        ] },
        { recap: [
          'Insurance breaks even when a third of the cards left are ten-value: about +3.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Count 0: hitting saves {{gap0}}',
            'Count +3: standing saves <span class="hl">{{gap3}}</span>'
          ] },
          { pln: 'At a true count of 0, hitting 16 against a 10 loses {{gap0}} less per {{stake|gbp}} than standing; at +3, standing loses {{gap3}} less. Near the index the two are worth almost the same, so the published 0 and the engine\'s crossing a point or two higher cost very little either way. Insurance becomes worth taking a little above +3.' }
        ] },
        { box: 'think', body: [
          '"At the index, both plays are worth the same. Far from it, the count decides."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What is the published index for standing on 16 against a 10?',
              verdict: '0.',
              a: 'Stand when the true count is 0 or more; otherwise hit.',
              think: '"Sixteen against ten: zero."'
            },
            {
              q: 'At what true count is 13 against a 3 hit?',
              verdict: 'Below −2.',
              a: 'Its index is −2: stand at −2 or above, hit below.',
              think: '"Low count, small cards left: hit."'
            },
            {
              q: 'At +3 with {{decksLeft}} decks left, what is the chance the dealer\'s ace has a ten-value card underneath?',
              verdict: '{{tenChance}}.',
              a: '{{tensAt3}} ÷ {{left}} = {{tenChance}}.',
              think: '"Just short of a third."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'using the running count for an index.', right: 'indices use the true count.' },
            { wrong: 'thinking a deviation gains a lot.', right: 'near the index the plays are worth almost the same.' },
            { wrong: 'using hole-card indices for doubles in a no-hole-card game.', right: 'doubles against a 10 or an ace don\'t apply there.' },
            { wrong: 'treating insurance as always bad.', right: 'above about +3 it gains on average.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'At or above the index: deviate',
            'Insurance: worth it when tens',
            '  are over a third of the cards left'
          ] }
        ] },
        { recap: [
          'An index is where two plays\' values cross.',
          'The Illustrious 18 lists the plays that matter most.',
          'Insurance pays above a true count of about +3.'
        ] }
      ]
    }
  ],

  tool: { name: 'bjindex', intro: 'Choose one of the Illustrious 18 and the game. It shows the two plays\' values at each true count and where they cross.' },

  practice: [
    { q: 'At true count +3 with {{decksLeft}} decks left, what is the running count?', answer: 'running', explain: '{{trueCount}} × {{decksLeft}} = {{running}}.' },
    { q: 'How many ten-value cards are left, on average, at +3 with {{decksLeft}} decks left?', answer: 'tensAt3', explain: '{{tensUsual}} + {{tenShare|dec1}} × {{running}} = {{tensAt3}}.' },
    { q: 'What is insurance worth at exactly +3, as a share of its stake?', answer: 'insValue', explain: '({{two}} × {{tensAt3}} − {{notTens}}) ÷ {{left}} = {{insValue}}.' },
    { q: 'In a game with no hole card, is 11 against an ace ever doubled by count?', options: ['Yes, from +1', 'Not at any count the engine checks'], answer: 'Not at any count the engine checks', explain: 'A dealer blackjack takes the doubled stake, and high counts make one more likely.' }
  ]
};
