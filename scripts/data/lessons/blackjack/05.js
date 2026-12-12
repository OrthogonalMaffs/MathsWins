/* Blackjack, Module 5: myths, tested.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/blackjack/module-5/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * The house edge of the course's game comes from the blackjack engine
 * (houseEdge(rules())) and is typed below with this note;
 * scripts/test-blackjack-engine.js checks it, and checks the engine's rounds
 * dealt with other players at the table (simulate) against it. The effect of
 * one or two decks is outside the engine's range (4 to 8 decks), so it is the
 * published figure: Wizard of Odds, "Blackjack rule variations", effects
 * measured from 8 decks (one deck 0.48 points, six decks 0.02).
 */
'use strict';

var inputs = {
  // houseEdge(rules()) (blackjack engine)
  edge: 0.0057,
  // published (Wizard of Odds): change in the house edge from 8 decks, in points
  oneDeck: 0.48, sixDecks: 0.02,
  first: 10, two: 2, hundred: 100
};

var results = {
  edgePct: { is: 'edge', as: 'pct2' },
  perHundred: { is: 'hundred * edge', as: 'dec2' },
  deckGap: { is: 'oneDeck - sixDecks', as: 'dec2', sign: 'positive' },
  second: { is: 'two * first', as: 'gbp' },
  third: { is: 'two * second', as: 'gbp' },
  staked: { is: 'first + second + third', as: 'gbp' },
  won: { is: 'third - first - second', as: 'gbp' },
  systemLoss: { is: 'staked * edge', as: 'gbpAbs', sign: 'positive' }
};

module.exports = {
  course: 'blackjack',
  module: 5,
  title: 'Myths, tested',
  sub: 'Other players\' choices, "due" cards, the number of decks and betting systems: each claim worked out, or dealt for real.',
  description: 'Blackjack myths tested: other players don\'t change your average, nothing is "due", decks matter less than thought, and no system beats the edge.',
  next: 'Next: Module 6, swings and ruin: how far results spread around the average, and the chance of losing a whole bankroll.',

  inputs: inputs,
  results: results,

  problem: [
    'A player at your table hits a 13 against a dealer 6, takes the 10 that would have busted the dealer, and the dealer makes 21. Everyone loses. "He cost us the hand."',
    'Did he? Does a bad player at the table change what you win on average? And can a way of sizing bets beat the edge?',
    'By the end of this module you\'ll be able to answer both. (The answers are in section 4.)'
  ],
  one: 'The cards other players take are unseen before they are dealt, so they don\'t change the chances of the cards you get; past results don\'t make anything due; and every way of sizing bets loses the same share of what it stakes, the house edge.',
  outcomes: [
    'Explain why other players\' choices don\'t change your average result.',
    'Explain why no card or result is "due".',
    'State how much the number of decks changes the house edge.',
    'Work out what a betting system costs on average.'
  ],
  why: 'These beliefs shape how people play and how much they bet. Each one can be tested, and the tests don\'t depend on anyone\'s experience at the table.',

  sections: [
    {
      title: 'Other players',
      body: [
        { term: '<dfn>House edge</dfn>: what the casino keeps on average, as a share of each first stake. For the course\'s game, playing the strategy table, it is {{edgePct}}.' },
        'Before a card is dealt, nobody knows what it is. When another player takes a card, it is equally likely to be any card left, and so is the card after it. The cards you and the dealer get are just as likely to be good as before: some hands a bad player\'s card helps you, some it hurts you, and on average it does neither.',
        { pln: 'You remember the hand where a bad play took the dealer\'s bust card, and forget the ones where it took the dealer\'s 21. On average the two balance. The tool below deals tens of thousands of rounds, alone and with two players before you who play well, who always hit to 16, or who never take a card: your average stays within the margin of the exact {{perHundred}} stakes lost per 100 rounds each time.' },
        { box: 'trap', tag: 'Trap question', body: [
          'Third base is the last seat to play before the dealer. Is that seat\'s play more important to the rest of the table?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> The last player\'s card is as unknown before it\'s dealt as anyone\'s. Whatever they do changes which cards the dealer gets, not their chances.'
          ] } }
        ] },
        { recap: [
          'Other players change which cards you get, not their chances.',
          'Your average stays {{edgePct}} of each stake lost.'
        ] }
      ]
    },
    {
      title: 'Nothing is due',
      body: [
        'After five dealer bust-free hands, is a bust due? The dealer\'s chance of busting depends on the upcard and the cards left in the shoe, not on what the dealer did before. The same goes for your wins and losses: a run of losses doesn\'t make a win more likely.',
        { pln: 'The one way the past matters is through the cards it used: if many small cards have gone, more ten-value cards are left, which changes the chances a little. That is what card counting measures (Module 8), and it has nothing to do with how the last hands came out.' },
        { recap: [
          'No result is due; only the cards left matter.'
        ] }
      ]
    },
    {
      title: 'Decks, and betting systems',
      body: [
        'Fewer decks do help the player, but not by much. The published effects, measured from 8 decks: a single deck lowers the house edge by {{oneDeck|dec2}} points, six decks by {{sixDecks|dec2}}.',
        { mb: [
          'One deck against six:',
          '  {{oneDeck|dec2}} − {{sixDecks|dec2}} = {{deckGap}} points'
        ] },
        { pln: 'Going from six decks to one lowers the house edge by about {{deckGap}} percentage points. Rules such as whether the dealer hits soft 17 or blackjack pays 6 to 5 can matter as much or more (Module 7).' },
        { term: '<dfn>Betting system</dfn>: a rule for sizing each bet from the results before, such as doubling after a loss (the Martingale).' },
        { box: 'example', tag: 'Worked example: doubling after two losses', body: [
          { mb: [
            'Bets: {{first|gbp}}, {{second}}, {{third}}',
            'Staked: {{first|gbp}} + {{second}} + {{third}} = {{staked}}',
            'Third wins: {{third}} − {{first|gbp}} − {{second}} = {{won}}',
            'Average loss: {{staked}} × {{edgePct}} = <span class="hl">{{systemLoss}}</span>'
          ] },
          { pln: 'Each bet loses {{edgePct}} of its stake on average, whatever came before, so the sequence loses {{edgePct}} of the {{staked}} it staked: {{systemLoss}}. The system wins {{won}} often and loses a lot rarely; it doesn\'t change the average.' }
        ] },
        { recap: [
          'One deck against six: about {{deckGap}} points.',
          'Any betting system loses the edge times what it stakes.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Your average, any other players:',
            '  {{perHundred}} stakes lost per {{hundred}} rounds',
            'A system staking {{staked}}: {{systemLoss}} lost'
          ] },
          { pln: 'The bad player took a card that would have busted the dealer this time; on another hand the same play takes the dealer\'s 21. On average your result doesn\'t change: {{perHundred}} stakes lost per 100 rounds. And no way of sizing bets changes the share of each stake lost: a system that stakes {{staked}} loses {{systemLoss}} on average.' }
        ] },
        { box: 'think', body: [
          '"Unseen cards are unseen for everyone. The edge applies to every pound staked."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'Does a player who never hits change your average result?',
              verdict: 'No.',
              a: 'The cards they leave are as likely to help you as to hurt you; on average your result is the same.',
              think: '"Unknown before dealt."'
            },
            {
              q: 'By about how many points does one deck lower the house edge, against six?',
              verdict: '{{deckGap}}.',
              a: 'From the published effects: {{oneDeck|dec2}} − {{sixDecks|dec2}} = {{deckGap}}.',
              think: '"Half a point."'
            },
            {
              q: 'A system stakes {{staked}} in all. What does it lose on average?',
              verdict: '{{systemLoss}}.',
              a: '{{staked}} × {{edgePct}} = {{systemLoss}}.',
              think: '"Edge times what goes in."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'blaming other players for lost hands.', right: 'their choices help as often as they hurt.' },
            { wrong: 'betting more because a win is "due".', right: 'past results don\'t change the chances.' },
            { wrong: 'thinking decks don\'t matter at all.', right: 'one deck against six is worth about {{deckGap}} points.' },
            { wrong: 'thinking a betting system beats the edge.', right: 'it loses {{edgePct}} of everything it stakes.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Average loss = edge × total staked',
            'Others\' cards: unknown before dealt',
            'Nothing is due'
          ] }
        ] },
        { recap: [
          'Other players don\'t change your average.',
          'Nothing is due; only the cards left matter.',
          'Betting systems lose the edge on every pound.'
        ] }
      ]
    }
  ],

  tool: { name: 'bjmyth', intro: 'Deal rounds alone and with two other players before you, playing well, always hitting to 16, or never taking a card. Compare your averages.' },

  practice: [
    { q: 'What is the house edge of the course\'s game, playing the strategy table?', answer: 'edgePct', explain: 'Worked out over every starting hand: {{edgePct}}.' },
    { q: 'How much is lost on average per 100 rounds, in stakes?', answer: 'perHundred', explain: '{{hundred}} × {{edgePct}} = {{perHundred}}.' },
    { q: 'By how many points does one deck lower the house edge, against six?', answer: 'deckGap', explain: '{{oneDeck|dec2}} − {{sixDecks|dec2}} = {{deckGap}}.' },
    { q: 'Bets of {{first|gbp}}, {{second}} and {{third}}: what do they lose on average?', answer: 'systemLoss', explain: '{{staked}} × {{edgePct}} = {{systemLoss}}.' },
    { q: 'After five losses in a row, your chance of winning the next hand is:', options: ['Higher', 'Lower', 'The same'], answer: 'The same', explain: 'Past results don\'t change the cards left.' }
  ]
};
