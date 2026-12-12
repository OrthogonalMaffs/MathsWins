/* Baccarat, Module 1: how it's dealt.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/baccarat/module-1/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * The drawing rules here are the casino engine's (playerDraws, bankerDraws),
 * checked cell by cell against the printed table by scripts/test-casino-engine.js.
 * The chances of each result need every order the shoe can deal the cards in,
 * more than a formula on this page can show; they are worked out by the casino
 * engine's shoe(8) and typed below with this note. The engine's figures are
 * checked against a second count, a simulation and the published edges.
 */
'use strict';

var inputs = {
  // shoe(8): Banker, Player and Tie (casino engine)
  bankerWins: 0.4586, playerWins: 0.4462, tieChance: 0.0952,
  perDeck: 52, tensPerDeck: 16,
  seven: 7, eight: 8, two: 2, three: 3, ten: 10, whole: 1, hundred: 100
};

var results = {
  raw: { is: 'seven + eight', as: 'int' },
  total: { is: 'raw - ten', as: 'int' },
  zeroCard: { is: 'tensPerDeck / perDeck', as: 'pct2' },
  p3raw: { is: 'two + three + seven', as: 'int' },
  p3: { is: 'p3raw - ten', as: 'int' },
  ahead: { is: 'bankerWins - playerWins', as: 'pct2', sign: 'positive' },
  perHundred: { is: 'hundred * (bankerWins - playerWins)', as: 'dec1', sign: 'positive' }
};

module.exports = {
  course: 'baccarat',
  module: 1,
  title: 'How it\'s dealt',
  sub: 'How cards count, when each hand takes a third card, and why the rules make Banker win a little more often than Player.',
  description: 'How baccarat is dealt: card values, totals, the Player\'s rule and the Banker\'s drawing table, and why Banker wins 45.86% of hands to Player\'s 44.62%.',
  next: 'Next: Module 2, the three bets: Banker, Player and Tie, what each pays, and what each costs on average.',

  inputs: inputs,
  results: results,

  problem: [
    'Two hands are dealt, called Player and Banker. Neither belongs to anyone at the table: you bet on which will finish closer to 9, or on a tie, and the cards are drawn by fixed rules.',
    'If no one makes a decision, should each hand win equally often? If not, which wins more, and by how much?',
    'By the end of this module you\'ll be able to deal a hand by the rules and say why. (The answers are in section 4.)'
  ],
  one: 'Each hand counts the last digit of its total; the Player draws on 0 to 5 and the Banker\'s drawing depends on the Player\'s third card, and that second look is why Banker wins {{bankerWins|pct2}} of hands to Player\'s {{playerWins|pct2}}.',
  outcomes: [
    'Count a baccarat hand: card values and the last digit of the total.',
    'Apply the Player\'s rule and the naturals.',
    'Apply the Banker\'s drawing table.',
    'Explain why Banker wins more often than Player.'
  ],
  why: 'Every figure in the rest of the course comes from these rules. They are the one part of the game that isn\'t chance, and the reason the Banker bet is priced as it is.',

  sections: [
    {
      title: 'How cards count',
      body: [
        { term: '<dfn>Player</dfn> and <dfn>Banker</dfn>: the two hands dealt each round. They are names, not people: anyone can bet on either. <dfn>Coup</dfn>: one round of play.' },
        'An ace counts 1, two to nine count their number, and tens and court cards count 0. A hand\'s total is the last digit of the sum of its cards, so it is always from 0 to 9.',
        { box: 'example', tag: 'Worked example: a seven and an eight', body: [
          { mb: [
            'Sum: {{seven}} + {{eight}} = {{raw}}',
            'Last digit: {{raw}} − {{ten}} = <span class="hl">{{total}}</span>'
          ] },
          { pln: 'A seven and an eight make {{raw}}, which counts as {{total}}. A hand can\'t bust: it just drops the tens.' }
        ] },
        { mb: [
          'Cards counting 0, per deck: {{tensPerDeck}}',
          'Share: {{tensPerDeck}} ÷ {{perDeck}} = {{zeroCard}}'
        ] },
        { pln: 'Nearly a third of the cards, {{zeroCard}}, count nothing at all, which is why so many hands stay where their first cards put them.' },
        { recap: [
          'Ace 1, two to nine their number, tens and court cards 0.',
          'A hand counts the last digit of its sum.'
        ] }
      ]
    },
    {
      title: 'Naturals and the Player\'s rule',
      body: [
        { term: '<dfn>Natural</dfn>: a two-card total of 8 or 9 in either hand. The coup stops there: no more cards for either hand.' },
        'Otherwise the Player goes first: on 0 to 5 the Player hand draws one more card; on 6 or 7 it stands. Nobody chooses: the dealer follows the rule.',
        { box: 'example', tag: 'Worked example: Player 2 and 3, then a 7', body: [
          { mb: [
            'Two cards: {{two}} + {{three}}, the Player draws',
            'Three cards: {{two}} + {{three}} + {{seven}} = {{p3raw}}',
            'Last digit: {{p3raw}} − {{ten}} = <span class="hl">{{p3}}</span>'
          ] },
          { pln: 'The Player hand has 5, so it draws. A 7 takes the sum to {{p3raw}}, which counts as {{p3}}.' }
        ] },
        { recap: [
          'Natural, 8 or 9: no more cards.',
          'Player: draws on 0 to 5, stands on 6 or 7.'
        ] }
      ]
    },
    {
      title: 'The Banker\'s table',
      body: [
        'The Banker goes second. If the Player stood, the Banker draws on 0 to 5 and stands on 6 or 7, the same rule. If the Player drew, the Banker\'s choice depends on its own total and on the Player\'s third card:',
        { table: {
          head: ['Banker\'s total', 'Draws when the Player\'s third card is', 'Stands when it is'],
          rows: [
            ['0, 1 or 2', 'anything', 'never'],
            ['3', 'anything but 8', '8'],
            ['4', '2 to 7', '0, 1, 8 or 9'],
            ['5', '4 to 7', '0 to 3, 8 or 9'],
            ['6', '6 or 7', 'anything else'],
            ['7', 'never', 'anything']
          ]
        } },
        { pln: 'The Banker sees the Player\'s third card before it decides. A third card of 6 or 7 most often means the Player has a good total now, so the Banker draws more often to catch up; a third card of 8, 9 or 0 often leaves the Player weak, so the Banker stands more often.' },
        { box: 'trap', tag: 'Trap question', body: [
          'A gambler betting on Banker is offered the chance to decide whether the Banker hand draws. Does the table let anyone choose?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> In standard baccarat every draw is fixed by the rules above, whichever hand you bet on and however much. Some private games once gave a player that choice; casino baccarat (punto banco) doesn\'t.'
          ] } }
        ] },
        { recap: [
          'Player stood: Banker draws on 0 to 5.',
          'Player drew: the table above decides, using the Player\'s third card.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Banker wins: {{bankerWins|pct2}}',
            'Player wins: {{playerWins|pct2}}',
            'Tie: {{tieChance|pct2}}',
            'Banker ahead by: {{bankerWins|pct2}} − {{playerWins|pct2}}',
            '= <span class="hl">{{ahead}}</span>'
          ] },
          { pln: 'With an 8-deck shoe, Banker wins {{bankerWins|pct2}} of coups and Player {{playerWins|pct2}}; {{tieChance|pct2}} are ties. Banker comes out ahead by {{ahead}}: about {{perHundred}} more wins in every hundred coups, because it draws second, knowing the Player\'s third card. These figures come from going through every order the shoe can deal the cards in (Module 2 has a tool for any number of decks).' }
        ] },
        { box: 'think', body: [
          '"Last digit. Player on five or less. Banker sees the Player\'s card, so Banker wins a bit more."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'A king and a 9: what is the total?',
              verdict: '9, a natural.',
              a: 'A king counts 0, so the sum is 9. Two cards making 8 or 9 is a natural, and no more cards are dealt.',
              think: '"Court cards are nothing."'
            },
            {
              q: 'The Player stands on 7. The Banker has 5. Does the Banker draw?',
              verdict: 'Yes.',
              a: 'When the Player stands, the Banker draws on 0 to 5.',
              think: '"Player stood: same rule for Banker."'
            },
            {
              q: 'The Player draws an 8. The Banker has 3. Does the Banker draw?',
              verdict: 'No.',
              a: 'On 3 the Banker draws on any third card except 8.',
              think: '"Three stands on an eight."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'a hand of 15 is bust.', right: 'it counts as 5; only the last digit matters.' },
            { wrong: 'a player at the table decides whether to draw.', right: 'every draw is fixed by the rules.' },
            { wrong: 'the Banker hand belongs to the casino.', right: 'Banker and Player are just names; anyone can bet on either.' },
            { wrong: 'Banker and Player win equally often.', right: 'Banker wins {{bankerWins|pct2}} to Player\'s {{playerWins|pct2}}, because it draws second.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Total = last digit of the sum',
            'Natural, eight or nine: stop',
            'Player: draws on five or less',
            'Banker: the table, or five or less',
            '  if the Player stood'
          ] }
        ] },
        { recap: [
          'A hand counts the last digit of its sum.',
          'The Player\'s rule is fixed; the Banker\'s uses the Player\'s third card.',
          'Banker wins {{bankerWins|pct2}}, Player {{playerWins|pct2}}, ties {{tieChance|pct2}}.'
        ] }
      ]
    }
  ],

  tool: { name: 'coup', intro: 'Choose six cards in the order the shoe deals them. It applies the rules step by step and gives the result.' },

  practice: [
    { q: 'A 7 and an 8 count as:', answer: 'total', explain: '{{seven}} + {{eight}} = {{raw}}; the last digit is {{total}}.' },
    { q: 'What share of a deck\'s cards count 0?', answer: 'zeroCard', explain: '{{tensPerDeck}} ÷ {{perDeck}} = {{zeroCard}}: the tens, jacks, queens and kings.' },
    { q: 'The Player has 2 and 3 and draws a 7. What is the Player\'s total?', answer: 'p3', explain: '{{two}} + {{three}} + {{seven}} = {{p3raw}}, which counts as {{p3}}.' },
    { q: 'The Player has 6. What does the Player hand do?', options: ['Draws', 'Stands'], answer: 'Stands', explain: 'The Player stands on 6 or 7.' },
    { q: 'The Player drew a 6. The Banker has 6. What does the Banker do?', options: ['Draws', 'Stands'], answer: 'Draws', explain: 'On 6 the Banker draws when the Player\'s third card is 6 or 7.' },
    { q: 'By how much does Banker\'s chance of winning beat Player\'s, with 8 decks?', answer: 'ahead', explain: '{{bankerWins|pct2}} − {{playerWins|pct2}} = {{ahead}}.' }
  ]
};
