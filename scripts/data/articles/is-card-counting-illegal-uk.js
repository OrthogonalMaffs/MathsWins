/* Article: is card counting illegal in the UK?
 *
 * Content only. scripts/build-articles.js turns this into
 * learn/is-card-counting-illegal-uk/index.html; the standard is
 * .claude/rules/article-standard.md.
 *
 * The edge at each true count is Blackjack Module 8's, read from that
 * lesson's content file so there is one copy: the blackjack engine works it
 * out (houseEdge(rules(), atCount(4, trueCount))) and
 * scripts/test-blackjack-engine.js checks it. The overall advantage of a
 * counter is the Wizard of Odds' published simulation, typed here with its
 * conditions (Jon's decision, 14 Dec 2026: the engine's figures plus a
 * published figure with its source). The page this replaces gave "0.5–1.5%"
 * and "0.5–1.0%" with no source, said split aces make "two blackjacks", and
 * said casinos "cannot call the police" and share an industry database, with
 * no source; all are gone.
 */
'use strict';

var m8 = require('../lessons/blackjack/08.js').inputs;

module.exports = {
  slug: 'is-card-counting-illegal-uk',
  title: 'Is card counting illegal in the UK?',
  description: 'What the Gambling Act 2005 says about cheating, what the Ivey case decided, and what card counting is worth in numbers, with the sources.',
  checked: '14 December 2026',
  // The Learn index: which group the card sits in, its label, and its place in the group.
  hub: { topic: 'betting', eyebrow: 'Blackjack', order: 4 },
  sub: 'What the law in Great Britain says about cheating, what counting cards in your head involves, and how much it is worth in a game, worked through.',
  one: 'No law in Great Britain names card counting as an offence; the edge it gives is small, depends on the game and the bets, and comes with large swings.',

  inputs: {
    running: m8.running, decksLeft: m8.decksLeft,
    edge0: m8.edge0, player2: m8.player2, player3: m8.player3, three: m8.three,
    // Wizard of Odds, High-Low statistics: six decks, dealer stands on soft 17,
    // surrender and doubling after a split allowed, one betting spot,
    // Illustrious 18 and Fab 4 index plays (see sources).
    spreadA: 5, dealtA: 4, advA: 0.00157,
    spreadB: 10, dealtB: 4.5, advB: 0.00587,
    spreadC: 15, dealtC: 5, advC: 0.01147,
    wagered: 1000, decks: 6
  },
  results: {
    trueCount: { is: 'running / decksLeft', as: 'int' },
    perCount: { is: '(edge0 + player3) / three', as: 'pct2', sign: 'positive' },
    perA: { is: 'wagered * advA', as: 'gbpAbs', sign: 'positive' },
    perB: { is: 'wagered * advB', as: 'gbpAbs', sign: 'positive' },
    perC: { is: 'wagered * advC', as: 'gbpAbs', sign: 'positive' }
  },

  sections: [
    {
      title: 'What the law says',
      body: [
        'Gambling in Great Britain is governed by the Gambling Act 2005. Section 42 makes it an offence to cheat at gambling, or to help someone else cheat, and says that cheating may in particular consist of actual or attempted deception or interference in connection with the process by which gambling is conducted.^[leg-s42] The section extends to England, Wales and Scotland; Northern Ireland is outside it, and this article does not cover the law there.^[leg-s42]',
        'The Act does not list what counts as cheating, and the Supreme Court declined to define it when it decided Ivey v Genting Casinos in 2017.^[ivey] That case was about edge sorting at baccarat, not counting. The court held that the player had cheated because he had taken steps that changed the cards he was dealt, by persuading the croupier to turn some of them, and that cheating need not involve dishonesty.^[ivey] It was a claim for winnings under a betting contract, not a prosecution under section 42.^[ivey]',
        'Counting cards in your head uses only cards dealt face up, and does nothing to the cards or to how they are dealt. Whether a casino keeps dealing to someone it thinks is counting is a separate matter from the criminal law, and this article does not cover the rules a casino sets for its own tables.',
        { wonder: {
          title: 'Is this legal advice?',
          body: [ 'No. It sets out what the statute and the Supreme Court\'s judgment say, with links to both. A question about a particular situation is one for a lawyer.' ]
        } }
      ]
    },
    {
      title: 'What counting tracks',
      body: [
        { term: 'The <dfn>Hi-Lo count</dfn>: as each card is seen, add one for a 2 to 6, nothing for a 7, 8 or 9, and take one away for a ten-value card or an ace. The total so far is the <dfn>running count</dfn>.' },
        'A high running count means more low cards than high ones have gone, so the cards left are rich in tens and aces, which help the player. The same running count means less when more decks are left, so it is divided by the decks left to deal: the <dfn>true count</dfn>.',
        { box: 'example', tag: 'Worked example: the true count', body: [
          { mb: [ 'True count:', '  {{running|int}} ÷ {{decksLeft|int}} = {{trueCount}}' ] },
          { pln: 'A running count of {{running|int}} with {{decksLeft|int}} decks left is a true count of {{trueCount}}.' }
        ] }
      ]
    },
    {
      title: 'What it is worth',
      body: [
        'In the game the Blackjack Maths course uses (six decks, the dealer stands on soft 17, no hole card), with four decks left to deal, the blackjack engine gives these edges for the average shoe at each true count:',
        { table: {
          head: ['True count', 'Edge'],
          numeric: [1],
          rows: [
            ['0', 'house {{edge0|pct2}}'],
            ['+2', 'player {{player2|pct2}}'],
            ['+3', 'player {{player3|pct2}}']
          ]
        } },
        { box: 'example', tag: 'Worked example: the edge per true count', body: [
          { mb: [ 'From 0 to +3:', '  ({{edge0|pct2}} + {{player3|pct2}}) ÷ {{three|int}}', '  = {{perCount}}' ] },
          { pln: 'Each true count moves the edge about {{perCount}} towards the player, so the player is ahead only at higher counts, and those come up a small share of the time.' }
        ] },
        'A counter\'s advantage over a whole session therefore depends on how often high counts come up (how deep into the shoe the dealer goes before reshuffling) and on how much more they bet at high counts than low (the <dfn>spread</dfn>, the largest bet as a multiple of the smallest). The Wizard of Odds\' published simulation of Hi-Lo, in a six-deck game where the dealer stands on soft 17 and doubling after a split is allowed, as in the course\'s game, but surrender is also allowed, gives:^[wizard]',
        { table: {
          head: ['Spread', 'Decks dealt of six', 'Player advantage', 'Per {{wagered|gbp}} bet'],
          numeric: [1, 2, 3],
          rows: [
            ['1 to {{spreadA|int}}', '{{dealtA|dec1}}', '{{advA|pct3}}', '{{perA}}'],
            ['1 to {{spreadB|int}}', '{{dealtB|dec1}}', '{{advB|pct3}}', '{{perB}}'],
            ['1 to {{spreadC|int}}', '{{dealtC|dec1}}', '{{advC|pct3}}', '{{perC}}']
          ]
        } },
        { box: 'example', tag: 'Worked example: per {{wagered|gbp}} bet', body: [
          { mb: [ 'At 1 to {{spreadB|int}}:', '  {{wagered|gbp}} × {{advB|pct3}}', '  = {{perB}}' ] },
          { pln: 'At a spread of 1 to {{spreadB|int}} with {{dealtB|dec1}} of {{decks|int}} decks dealt, a counter wins on average about {{perB}} for every {{wagered|gbp}} bet: an average, around which results swing by far more.' }
        ] },
        'The swings come from the size of each round\'s result against so small an average edge; Blackjack Maths Module 6 works out the chance of losing a bankroll before an edge shows, and Module 8 the count itself.'
      ]
    }
  ],

  faq: [
    { q: 'Is card counting illegal in the UK?', a: 'In Great Britain, the Gambling Act 2005 makes cheating an offence, and describes cheating as deception or interference in connection with the process of gambling. It does not name card counting, and counting in your head uses only cards dealt face up. Section 42 does not extend to Northern Ireland, which this page does not cover.^[leg-s42] This is not legal advice.' },
    { q: 'How much does card counting win?', a: 'In the Wizard of Odds\' six-deck simulation of Hi-Lo, from {{advA|pct3}} to {{advC|pct3}} of the amount bet, depending on the spread and how deep the shoe is dealt: about {{perB}} per {{wagered|gbp}} bet at a spread of 1 to {{spreadB|int}}, around which results swing widely.' },
    { q: 'What is the true count?', a: 'The running count divided by the decks left to deal. A running count of {{running|int}} with {{decksLeft|int}} decks left is a true count of {{trueCount}}.' }
  ],

  sources: {
    'leg-s42': { publisher: 'legislation.gov.uk', title: 'Gambling Act 2005, section 42: Cheating', url: 'https://www.legislation.gov.uk/ukpga/2005/19/section/42', checked: '14 December 2026' },
    ivey: { publisher: 'The Supreme Court (The National Archives)', title: 'Ivey v Genting Casinos (UK) Ltd t/a Crockfords [2017] UKSC 67', url: 'https://caselaw.nationalarchives.gov.uk/uksc/2017/67', checked: '14 December 2026' },
    wizard: { publisher: 'Wizard of Odds', title: 'The High-Low card counting strategy: High-Low statistics', url: 'https://wizardofodds.com/games/blackjack/card-counting/high-low/', checked: '14 December 2026' }
  },

  related: { courses: ['blackjack'], lessons: ['blackjack/8', 'blackjack/1'] },
  closing: 'This is a mathematical education article. It is not legal advice and not betting advice.'
};
