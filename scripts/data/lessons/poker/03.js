/* Poker School, Module 3: Position and Pre-flop.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/poker/module-3/index.html; the format and the teaching standard are
 * in .claude/rules/lesson-standard.md.
 *
 * Sources for inputs that are not counting rules:
 * - behind*: chance that at least one of N opponents holds AA, KK, QQ, JJ,
 *   AK, AJ or KQ when you hold K♠J♦; 1 million simulated deals each with
 *   eval7, 8 Dec 2026, good to about ±0.1 of a point.
 * - vs*: the opponent's equity against K♠J♦, one representative combination
 *   each, every board dealt out exactly with eval7, 8 Dec 2026.
 */
'use strict';

var inputs = {
  deck: 52, held: 2, suits: 4, half: 2,
  seats: 6, hands: 100, sb: 1, bb: 2,
  behindBtn: 2, behindCo: 3, behindUtg: 5, behindHj: 4, behindSb: 1, behindBb: 0,
  behind2: 0.0866, behind3: 0.1274, behind5: 0.206,
  vsAA: 0.859, vsKK: 0.903, vsQQ: 0.714, vsJJ: 0.684, vsAK: 0.738, vsAJ: 0.740, vsKQ: 0.736,
  // The example range: 77+, ATs+, KQs, AQo+
  rPairTypes: 8, rSuitedTypes: 5, rOffTypes: 2,
  // Your turn range: TT+, AKs, AKo
  qPairTypes: 5, qSuitedTypes: 1, qOffTypes: 1
};

var results = {
  rest: { is: 'deck - held', as: 'int' },
  restLess: { is: 'deck - held - 1', as: 'int' },
  oppDeals: { is: '(deck - held) * (deck - held - 1) / half', as: 'count' },
  pairCombos: { is: 'suits * (suits - 1) / half', as: 'int' },
  offCombos: { is: 'suits * suits - suits', as: 'int' },
  deals: { is: 'deck * (deck - 1) / half', as: 'count' },
  // Hands that have K♠J♦ in bad shape, with your king and jack removed
  badAA: { is: 'suits * (suits - 1) / half', as: 'int' },
  badKK: { is: '(suits - 1) * (suits - 2) / half', as: 'int' },
  badQQ: { is: 'suits * (suits - 1) / half', as: 'int' },
  badJJ: { is: '(suits - 1) * (suits - 2) / half', as: 'int' },
  badAK: { is: 'suits * (suits - 1)', as: 'int' },
  badAJ: { is: 'suits * (suits - 1)', as: 'int' },
  badKQ: { is: '(suits - 1) * suits', as: 'int' },
  badPairs: { is: 'badAA + badKK + badQQ + badJJ', as: 'int' },
  badOthers: { is: 'badAK + badAJ + badKQ', as: 'int' },
  bad: { is: 'badAA + badKK + badQQ + badJJ + badAK + badAJ + badKQ', as: 'int' },
  badShare: { is: 'bad / oppDeals', as: 'pct1' },
  // Blinds
  perOrbit: { is: 'sb + bb', as: 'gbp' },
  posted: { is: 'hands * (sb + bb) / seats', as: 'gbp' },
  postedBB: { is: 'hands * (sb + bb) / seats / bb', as: 'int' },
  // The example range
  rPairs: { is: 'rPairTypes * pairCombos', as: 'int' },
  rSuited: { is: 'rSuitedTypes * suits', as: 'int' },
  rOff: { is: 'rOffTypes * offCombos', as: 'int' },
  rAll: { is: 'rPairs + rSuited + rOff', as: 'int' },
  rShare: { is: 'rAll / deals', as: 'pct1' },
  // Your turn range
  qPairs: { is: 'qPairTypes * pairCombos', as: 'int' },
  qSuited: { is: 'qSuitedTypes * suits', as: 'int' },
  qOff: { is: 'qOffTypes * offCombos', as: 'int' },
  qAll: { is: 'qPairs + qSuited + qOff', as: 'int' },
  qShare: { is: 'qAll / deals', as: 'pct1' },
  // Practice set
  p3posted: { is: '90 * (1 + 2) / 9', as: 'gbp' },
  p3orbit: { is: '2 + 4', as: 'gbp' },
  p3range: { is: '4 * 6 + 4 + 12', as: 'int' },
  p3share: { is: '(4 * 6 + 4 + 12) / deals', as: 'pct1' }
};

module.exports = {
  course: 'poker',
  module: 3,
  title: 'Position and pre-flop',
  sub: 'Why the same two cards are worth less in some seats than others.',
  description: 'Poker position explained with numbers: what the blinds cost, why more players behind you means more danger, and how to count a range.',
  next: 'Next: Module 4, where the flop arrives and you learn what it usually gives you.',

  inputs: inputs,
  results: results,

  hands: {},

  problem: [
    'Six players at the table. You look down at king-jack.',
    { felt: { rows: [[{ label: 'You', cards: ['Ks', 'Jd'] }]] } },
    'In one hand you\'re the first to act, with five players still to come after you. In another you\'re the last to act before the blinds, with two still to come. Nobody has bet yet either time.',
    'Same cards. Should it matter where you sit? Most players say no: "king-jack is king-jack". By the end of this module you\'ll put a number on how much it matters. (It\'s in section 5.)'
  ],
  one: 'Every player still to act after you is another chance that someone holds a better hand, and the players who act last see the most before they decide.',
  outcomes: [
    'Name the six seats at the table and say who acts when.',
    'Work out what the blinds cost you over a hundred hands.',
    'Explain, with a number, why a hand is weaker with more players still to act behind you.',
    'Read a range written in shorthand and count what share of all hands it is.'
  ],
  why: 'Where you sit changes which hands are worth playing. Players who ignore it play the same cards everywhere, and pay for it in the worst seats.',

  sections: [
    {
      title: 'The seats at the table',
      body: [
        'Six players sit round the table. A marker moves one place to the left after every hand, so everyone takes every seat in turn.',
        { term: '<dfn>The blinds</dfn>: two forced bets made before any cards are dealt, so there\'s always something to play for. The <strong>small blind</strong> (SB) puts in half a big blind; the <strong>big blind</strong> (BB) puts in one. In this module the big blind is {{bb|gbp}} and the small blind {{sb|gbp}}.' },
        { term: '<dfn>The button</dfn> (BTN): the seat with the marker, just to the right of the small blind. After the flop, the button acts last.' },
        { term: '<dfn>Position</dfn>: where you sit relative to the others, and so when you act. Acting after an opponent is being <strong>in position</strong> on them; acting before them is being <strong>out of position</strong>.' },
        'Before the flop, the first to act is the player to the left of the big blind, then round to the left. The seats have names:',
        { table: {
          head: ['Seat', 'Short name', 'Before the flop, acts', 'Still to act behind it'],
          numeric: [3],
          rows: [
            ['Under the gun', 'UTG', '1st', '{{behindUtg}}'],
            ['Hijack', 'HJ', '2nd', '{{behindHj}}'],
            ['Cutoff', 'CO', '3rd', '{{behindCo}}'],
            ['Button', 'BTN', '4th', '{{behindBtn}}'],
            ['Small blind', 'SB', '5th', '{{behindSb}}'],
            ['Big blind', 'BB', '6th', '{{behindBb}}']
          ]
        } },
        { pln: 'After the flop the order changes: the small blind acts first and the button last, in every round of betting that\'s left.' },
        { recap: [
          'Six seats: UTG, HJ, CO, BTN, SB, BB. Everyone takes each in turn.',
          'Before the flop, UTG acts first; after it, the button acts last.',
          'Acting after someone is being in position on them.'
        ] }
      ]
    },
    {
      title: 'What the blinds cost',
      body: [
        'The blinds are paid whatever cards you\'re dealt. Every six hands you pay each blind once.',
        { mb: [
          'Every six hands:    {{sb|gbp}} + {{bb|gbp}} = {{perOrbit}}',
          'Per hundred hands:  {{hands}} × {{perOrbit}} ÷ {{seats}} = <span class="hl">{{posted}}</span>'
        ] },
        { pln: 'Over a hundred hands you put in about {{posted}}, {{postedBB}} big blinds, before you\'ve looked at a single card.' },
        { box: 'trap', tag: 'Trap question: is the big blind a good seat?', body: [
          'Your big blind is already in. When everyone folds to you, you win the small blind. Doesn\'t that make the big blind a good seat?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> You win the small blind when everyone folds, but you pay a full big blind every orbit whatever happens, and when someone does play, you act before them after the flop. Even strong players lose money from the blinds over time. The aim there is to lose less, by defending sensibly, not to make a profit.'
          ] } }
        ] },
        { why: 'the blinds are the reason there\'s anything to win before the flop. They\'re also a steady cost you can\'t avoid, so the seats where you play most hands have to make up for it.' },
        { recap: [
          'You pay {{perOrbit}} every six hands at {{sb|gbp}}/{{bb|gbp}} blinds: {{postedBB}} big blinds per hundred hands.',
          'The blinds are forced: you pay them with any cards.',
          'The blinds also act first after the flop, which makes them the hardest seats to play.'
        ] }
      ]
    },
    {
      title: 'Players still to act',
      body: [
        'When you open the betting, everyone still to act after you gets to look at their cards and decide. Each of them is another chance that someone holds something better.',
        { box: 'example', tag: 'Worked example: who has king-jack beaten?', body: [
          'Say the hands that leave K♠J♦ in bad shape are AA, KK, QQ, JJ, AK, AJ and KQ: against each of them, king-jack wins less than a third of the time. Your own king and jack mean there are fewer of some of them:',
          { mb: [
            'AA KK QQ JJ: {{badAA}} + {{badKK}} + {{badQQ}} + {{badJJ}} = {{badPairs}}',
            'AK AJ KQ:    {{badAK}} + {{badAJ}} + {{badKQ}} = {{badOthers}}',
            'Total:       {{badPairs}} + {{badOthers}} = {{bad}}',
            'Their deals:  {{rest}} × {{restLess}} ÷ {{half}} = {{oppDeals}}',
            'One player:  {{bad}} ÷ {{oppDeals}} = <span class="hl">{{badShare}}</span>'
          ] },
          { pln: 'Any one opponent has one of those hands about one time in twenty-three. Small, until you remember there may be several of them.' }
        ] },
        'More players means more chances. Dealing a million hands for each case:',
        { table: {
          head: ['Players still to act', 'Chance at least one holds AA, KK, QQ, JJ, AK, AJ or KQ'],
          numeric: [0, 1],
          rows: [
            ['{{behindBtn}} (you\'re on the button)', '{{behind2|pct1}}'],
            ['{{behindCo}} (cutoff)', '{{behind3|pct1}}'],
            ['{{behindUtg}} (under the gun)', '{{behind5|pct1}}']
          ]
        } },
        { pln: 'With five players behind you, someone has you in bad shape about one time in five; with two, it\'s less than one in eleven. That\'s more than twice the risk with exactly the same cards.' },
        { wonder: {
          title: 'Why not just multiply {{badShare}} by five?',
          body: [
            'Because two players can both hold one. Adding the chances counts those deals twice. The right question is "how often does nobody have one?", which is why the table comes from dealing the hands out. For small chances, multiplying is close, but it always overstates.'
          ]
        } },
        { box: 'think', body: [
          '"Who\'s still to act? Five players. Each one is a small chance of a big hand, and five small chances add up. King-jack isn\'t strong enough to take that on. On the button, with two left, it is."'
        ] },
        { recap: [
          'Each player still to act is another chance someone has you beaten.',
          'For K♠J♦: about {{behind5|pct0}} with five behind, {{behind2|pct0}} with two.',
          'So the same hand is worth playing in some seats and not in others.'
        ] }
      ]
    },
    {
      title: 'Information and ranges',
      body: [
        { box: 'met', body: [
          'A sealed-bid auction where you bid last and can see every other bid first. You never overpay, and you know when you can win cheaply. Acting last after the flop is that advantage, every round. Where the analogy stops: your opponents can still bluff, so what you see isn\'t always the truth.'
        ] },
        'Because you can\'t see your opponents\' cards, you think about the whole set of hands they might have.',
        { term: '<dfn>A range</dfn>: all the hands a player might hold, given what they\'ve done. Players write ranges in shorthand: <strong>77+</strong> means sevens or any higher pair; <strong>ATs+</strong> means ace-ten suited or a better ace suited (AJs, AQs, AKs); <strong>AQo+</strong> means AQ or AK offsuit.' },
        { box: 'example', tag: 'Worked example: how big is a range?', body: [
          'Assume a careful player opens only these hands when first to act from under the gun: <strong>77+, ATs+, KQs, AQo+</strong>. Count the deals, using {{pairCombos}} for each pair, {{suits}} for each suited hand and {{offCombos}} for each offsuit hand:',
          { mb: [
            'Pairs 77 to AA:     {{rPairTypes}} × {{pairCombos}} = {{rPairs}}',
            'ATs+ and KQs:       {{rSuitedTypes}} × {{suits}} = {{rSuited}}',
            'AQo and AKo:        {{rOffTypes}} × {{offCombos}} = {{rOff}}',
            'In all:  {{rPairs}} + {{rSuited}} + {{rOff}} = {{rAll}}',
            'Share:   {{rAll}} ÷ {{deals}} = <span class="hl">{{rShare}}</span>'
          ] },
          { pln: 'That range is {{rAll}} of the {{deals}} possible deals: under one hand in fourteen.' }
        ] },
        { box: 'trap', tag: 'Trap question: what share is "77+, ATs+, KQs, AQo+"?', body: [
          'Some charts call a range like this "about 13% of hands". Is that right?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: it\'s {{rShare}}.</strong> Count it and there are {{rAll}} deals out of {{deals}}. A chart\'s percentage is only as good as its counting. Count it yourself before you trust it.'
          ] } }
        ] },
        { why: 'every later module talks in ranges. Counting one is the first skill: a range\'s size tells you how tight or loose a player is.' },
        { recap: [
          'Acting last means seeing what everyone else does first.',
          'A range is every hand a player might hold; read 77+, ATs+, AQo+ as shorthand.',
          'Size of a range: pairs × {{pairCombos}}, suited × {{suits}}, offsuit × {{offCombos}}, out of {{deals}}.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { felt: { rows: [[{ label: 'You', cards: ['Ks', 'Jd'] }]] } },
          { mb: [
            'One opponent:        {{badShare}}',
            'Five still to act:   {{behind5|pct1}}',
            'Two still to act:    {{behind2|pct1}}'
          ] },
          { pln: 'Under the gun, someone behind you holds a hand that has king-jack in bad shape about one time in five. With two still to act it\'s less than one time in eleven. That\'s more than twice the risk for the same cards, before you count what it costs to act first after the flop.' }
        ] },
        { box: 'think', body: [
          '"Count the players behind me. Each one is a chance of a big hand. The more of them, the better my hand has to be. Late in the order I can play more hands, because fewer players can wake up with something, and I\'ll act last after the flop."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'At {{sb|gbp}}/{{bb|gbp}} blinds, how much do the blinds cost you over a hundred hands at a six-player table?',
              verdict: '{{posted}}.',
              a: 'You pay {{perOrbit}} every six hands: {{hands}} × {{perOrbit}} ÷ {{seats}} = {{posted}}, which is {{postedBB}} big blinds.',
              think: '"Three pounds a lap, a lap is six hands, about sixteen and a bit laps in a hundred hands: fifty pounds."'
            },
            {
              q: 'How many deals is the range <strong>TT+, AKs, AKo</strong>, and what share of all hands is it?',
              verdict: '{{qAll}} deals, {{qShare}}.',
              a: 'Pairs TT to AA: {{qPairTypes}} × {{pairCombos}} = {{qPairs}}. AKs: {{qSuited}}. AKo: {{qOff}}. In all {{qAll}}, out of {{deals}}.',
              think: '"Five pairs at six each is thirty, plus sixteen ace-kings: forty-six. Out of thirteen hundred and something, about three and a half per cent."'
            },
            {
              q: 'You hold K♠J♦ in the cutoff. Roughly how often does one of the three players behind you hold AA, KK, QQ, JJ, AK, AJ or KQ?',
              verdict: 'About {{behind3|pct0}}.',
              a: 'One player: {{badShare}}. Three players: {{behind3|pct1}}, from the table. Between the button\'s {{behind2|pct1}} and under the gun\'s {{behind5|pct1}}.',
              think: '"One in twenty-three each, three of them: about one in eight."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'playing the same hands from every seat.', right: 'more players behind you means more chances someone is ahead: play fewer hands early, more late.' },
            { wrong: '"the big blind is already in, so it\'s a good seat."', right: 'it costs a big blind every orbit and you act early after the flop. The aim there is to lose less.' },
            { wrong: 'multiplying one player\'s chance by five.', right: 'deal it out, or ask how often nobody has one. Adding counts some deals twice.' },
            { wrong: 'trusting a chart\'s "13% of hands".', right: 'count the deals: pairs × {{pairCombos}}, suited × {{suits}}, offsuit × {{offCombos}}, out of {{deals}}.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Seats, first to act before the flop:',
            '  UTG, HJ, CO, BTN, SB, BB',
            'After the flop: SB first, BTN last',
            'Blinds per hundred hands (six seats):',
            '  hundred × (SB + BB) ÷ six',
            'Deals: pair {{pairCombos}}, suited {{suits}}, offsuit {{offCombos}}',
            'Share of a range = deals ÷ {{deals}}',
            'More players behind → play fewer hands'
          ] }
        ] },
        { recap: [
          'The blinds cost {{postedBB}} big blinds every hundred hands, whatever your cards.',
          'Each player behind you is another chance of a better hand: K♠J♦ faces about {{behind5|pct0}} risk under the gun, {{behind2|pct0}} on the button.',
          'Count a range\'s deals before you trust its percentage.'
        ] }
      ]
    }
  ],
  practice: [
    { q: 'Six players, blinds £2 and £4. What does one trip round the table cost you in blinds?', answer: 'p3orbit', explain: 'You post each blind once a round: £2 + £4 = {{p3orbit}}.' },
    { q: 'Nine players, blinds £1 and £2. How much do you post in blinds over 90 hands?', answer: 'p3posted', explain: '90 hands is 10 rounds of the table, and each round costs £1 + £2: 90 × £3 ÷ 9 = {{p3posted}}.' },
    { q: 'You hold two cards. How many different two-card hands can one opponent hold?', answer: 'oppDeals', explain: '{{rest}} cards are left: {{rest}} × {{restLess}} ÷ 2 = {{oppDeals}}.' },
    { q: 'You hold K♠ J♦. How many combinations of ace-king can one opponent hold?', answer: 'badAK', explain: 'Four aces × three kings left = {{badAK}}.' },
    { q: 'You hold K♠ J♦. How many combinations of a pair of kings can one opponent hold?', answer: 'badKK', explain: 'Three kings left, choose two: 3 × 2 ÷ 2 = {{badKK}}.' },
    { q: 'You hold K♠ J♦ with one player still to act. What is the chance they hold one of the module\'s seven better hands?', answer: 'badShare', explain: '{{bad}} combinations out of {{oppDeals}}: {{bad}} ÷ {{oppDeals}} = {{badShare}}.' },
    { q: 'A player raises only with jacks or better, or ace-king. How many combinations is that, before you look at your own cards?', answer: 'p3range', explain: 'Four pairs at 6 each, plus 4 suited and 12 offsuit ace-kings: 24 + 4 + 12 = {{p3range}}.' },
    { q: 'What share of all starting hands is that range?', answer: 'p3share', explain: '{{p3range}} ÷ {{deals}} = {{p3share}}.' },
    { q: 'You hold K♠ J♦ at a six-player table. In which seat is it more likely that someone still to act holds a better hand?', options: ['First to act, five behind', 'On the button, two behind'], answer: 'First to act, five behind', explain: 'Each player behind is another chance of a better hand: about {{behind5|pct1}} with five behind, {{behind2|pct1}} with two.' }
  ]
};
