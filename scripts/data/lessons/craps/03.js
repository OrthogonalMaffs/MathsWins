/* Craps, Module 3: odds bets.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/craps/module-3/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * Odds bets pay true odds, so they have no edge. scripts/test-casino-engine.js
 * checks the casino engine's odds payouts, that each has no edge, and the
 * combined edge of pass plus odds against the published figures.
 */
'use strict';

var inputs = {
  stake: 10, times: 3, share: 495, lost: 7, hundred: 100,
  whole: 1, two: 2, six: 6
};

var results = {
  outcomes: { is: 'six * six', as: 'int' },
  ways7: { is: 'six', as: 'int' },
  w4: { is: 'two + whole', as: 'int' },
  w6: { is: 'six - whole', as: 'int' },
  // True odds on a point: the 7's ways to the point's ways
  pays4: { is: 'ways7 / w4', as: 'dec1' },
  pays6: { is: 'ways7 / w6', as: 'dec1' },
  win4: { is: 'w4 / (w4 + ways7)', as: 'pct2' },
  win6: { is: 'w6 / (w6 + ways7)', as: 'pct2' },
  back4: { is: 'stake * w4 / (w4 + ways7) * (whole + ways7 / w4)', as: 'gbp' },
  back6: { is: 'stake * w6 / (w6 + ways7) * (whole + ways7 / w6)', as: 'gbp' },
  // A point is set on 24 come-out rolls in 36
  point: { is: 'outcomes - six - two - whole - two - whole', as: 'int' },
  pPoint: { is: 'point / outcomes', as: 'pct2' },
  oddsBet: { is: 'times * stake', as: 'gbp' },
  oddsOnAverage: { is: 'times * stake * point / outcomes', as: 'gbp' },
  wagered: { is: 'stake + oddsOnAverage', as: 'gbp' },
  loss: { is: 'stake * lost / share', as: 'gbp4' },
  passEdge: { is: 'lost / share', as: 'pct2' },
  combined: { is: 'loss / wagered', as: 'pct2' },
  combined100: { is: 'lost / share / (whole + hundred * point / outcomes)', as: 'pct2' }
};

module.exports = {
  course: 'craps',
  module: 3,
  title: 'Odds bets',
  sub: 'The bet behind the pass line that pays true odds: why it has no edge, what it does to the edge per pound, and what it doesn\'t change.',
  description: 'Craps odds bets pay true odds and have no edge. Taking 3× odds cuts the edge per pound wagered to 0.47%, but not the pounds lost.',
  next: 'Next: Module 4, every bet ranked: the edge on every other bet at the table, from place bets to one-roll bets.',

  inputs: inputs,
  results: results,

  problem: [
    'A player bets {{stake|gbp}} on the pass line and, whenever a point is set, adds {{times}} times that in odds. The odds bet has no edge, so the edge on the whole bet falls a long way.',
    'Does the player lose less money than with the pass line alone?',
    'By the end of this module you\'ll be able to say exactly what the odds bet changes and what it doesn\'t. (The answers are in section 4.)'
  ],
  one: 'An odds bet is paid at the true odds, so it has no edge: it adds money wagered without adding cost, which cuts the edge per pound wagered but leaves the pounds lost on average exactly where they were.',
  outcomes: [
    'Explain what an odds bet is and when it can be made.',
    'Work out the true odds on each point and show that an odds bet has no edge.',
    'Work out the combined edge of pass plus odds per pound wagered.',
    'Explain why odds don\'t change the average loss per round.'
  ],
  why: 'The odds bet is often called the best bet in the casino, and "the edge falls to under half a per cent" is true. What that figure means for a player\'s money is less obvious, and it is easy to draw the wrong conclusion from it.',

  sections: [
    {
      title: 'True odds',
      body: [
        { term: '<dfn>Odds bet</dfn>: an extra bet placed behind a pass bet once a point is set. It wins if the point comes before a 7 and is paid at the true odds. <dfn>True odds</dfn>: a payout that makes a bet break even on average: the ways it loses to the ways it wins.' },
        'A point of 4 has {{w4}} ways against the 7\'s {{ways7}}, so it loses two times for every win, and true odds are 2 to 1. Points of 5 and 9 pay 3 to 2, and 6 and 8 pay 6 to 5.',
        { box: 'example', tag: 'Worked example: odds on a point of 4', body: [
          { mb: [
            'Pays: {{ways7}} ÷ {{w4}} = {{pays4}} to {{whole}}',
            'Wins: {{w4}} ÷ ({{w4}} + {{ways7}}) = {{win4}}',
            'Back on average, {{stake|gbp}} bet:',
            '  {{stake|gbp}} × {{w4}} ÷ ({{w4}} + {{ways7}}) × ({{whole}} + {{ways7}} ÷ {{w4}})',
            '= <span class="hl">{{back4}}</span>'
          ] },
          { pln: 'A {{stake|gbp}} odds bet on a 4 wins {{win4}} of the time and returns its stake and {{pays4}} times it when it does: {{back4}} back on average, exactly the stake. It has no edge.' }
        ] },
        { term: '<dfn>Laying odds</dfn>: the odds bet behind don\'t pass. It wins if the 7 comes first and is paid the other way round: 1 to 2 on a 4 or 10. It has no edge either.' },
        { recap: [
          'Odds pay true odds: 2 to 1 on 4 or 10, 3 to 2 on 5 or 9, 6 to 5 on 6 or 8.',
          'Taking or laying odds: no edge.'
        ] }
      ]
    },
    {
      title: 'The edge per pound',
      body: [
        'An odds bet is only made when a point is set, {{pPoint}} of rounds. So with {{times}}× odds a round wagers the pass bet plus, on average, {{pPoint}} of the odds bet.',
        { mb: [
          'Odds, on average:',
          '  {{times}} × {{stake|gbp}} × {{point}} ÷ {{outcomes}} = {{oddsOnAverage}}',
          'Wagered: {{stake|gbp}} + {{oddsOnAverage}} = {{wagered}}',
          'Loss: {{stake|gbp}} × {{lost}} ÷ {{share}} = {{loss}}',
          'Per pound: {{loss}} ÷ {{wagered}}',
          '= <span class="hl">{{combined}}</span>'
        ] },
        { pln: 'Each round wagers {{wagered}} on average and loses {{loss}} on average, all of it on the pass bet. Per pound wagered that is {{combined}}, against {{passEdge}} for the pass line alone. With {{hundred}}× odds, offered at a few casinos, it falls to {{combined100}}.' },
        { box: 'trap', tag: 'Trap question', body: [
          'The edge per pound falls from {{passEdge}} to {{combined}}. So the player loses about a third as much?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: the same, {{loss}} a round.</strong> The edge per pound falls because the odds add pounds wagered that cost nothing, not because the pass bet costs less. The loss on average stays {{loss}} a round; only the money at risk goes up.'
          ] } }
        ] },
        { recap: [
          'Pass + {{times}}× odds: {{combined}} per pound wagered.',
          'The loss a round doesn\'t change: {{loss}} on a {{stake|gbp}} pass bet.'
        ] }
      ]
    },
    {
      title: 'What odds do change',
      body: [
        'With no edge, the odds bet changes only how far results spread. A {{oddsBet}} odds bet on a 4 wins {{oddsBet}} × {{pays4}} or loses {{oddsBet}}, so each round\'s result can be several times larger than the pass bet alone.',
        { pln: 'Odds make a session swing more, up and down, for the same average cost. Whether that is worth it is a question of taste, not of edge: a player who wants more at stake for no more cost takes odds; one who wants smaller swings doesn\'t.' },
        { recap: [
          'Odds add spread, not cost.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Pass alone: loss {{loss}}, edge {{passEdge}}',
            'With {{times}}× odds:',
            '  wagered {{wagered}}, loss {{loss}}',
            '  per pound <span class="hl">{{combined}}</span>'
          ] },
          { pln: 'With {{times}}× odds the player wagers {{wagered}} a round on average instead of {{stake|gbp}}, and the edge per pound falls to {{combined}}. The loss on average is {{loss}} a round either way: odds don\'t make the player lose less, they make the stakes bigger at no extra cost.' }
        ] },
        { box: 'think', body: [
          '"The odds are free money on the table, not money off the bill."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What are the true odds on a point of 6?',
              verdict: '6 to 5.',
              a: 'A 6 has {{w6}} ways against the 7\'s {{ways7}}: {{ways7}} ÷ {{w6}} = {{pays6}} to {{whole}}, which is 6 to 5.',
              think: '"Six ways to lose, five to win."'
            },
            {
              q: 'What does a {{stake|gbp}} odds bet on a 6 give back on average?',
              verdict: '{{back6}}.',
              a: '{{stake|gbp}} × {{w6}} ÷ ({{w6}} + {{ways7}}) × ({{whole}} + {{ways7}} ÷ {{w6}}) = {{back6}}: its stake, so no edge.',
              think: '"True odds: breaks even."'
            },
            {
              q: 'A {{stake|gbp}} pass bet with {{times}}× odds: what is lost a round on average?',
              verdict: '{{loss}}.',
              a: 'All the cost is on the pass bet: {{stake|gbp}} × {{lost}} ÷ {{share}} = {{loss}}. The odds add nothing to it.',
              think: '"Same as without them."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'a lower edge per pound means losing less.', right: 'the loss a round stays {{loss}}; more is wagered at no cost.' },
            { wrong: 'the odds bet is the only bet with no edge.', right: 'laying odds behind don\'t pass has no edge too.' },
            { wrong: 'odds can be bet on their own.', right: 'they can only go behind a pass or don\'t pass bet once a point is set.' },
            { wrong: 'odds make a session safer.', right: 'they make results swing more for the same cost.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'True odds = sevens\' ways ÷ point\'s',
            'Odds edge: none',
            'Per pound = pass loss ÷ wagered',
            'Loss a round: pass loss only'
          ] }
        ] },
        { recap: [
          'Odds pay true odds and have no edge.',
          'They cut the edge per pound, not the pounds lost.',
          'They add spread.'
        ] }
      ]
    }
  ],

  tool: { name: 'oddsbet', intro: 'Type a pass stake and how many times it you take in odds. It works out the money wagered a round on average, the loss, and the edge per pound wagered.' },

  practice: [
    { q: 'What do odds on a point of 4 pay, to {{whole}}?', answer: 'pays4', explain: '{{ways7}} ÷ {{w4}} = {{pays4}}: 2 to 1.' },
    { q: 'What is the chance a point is set on the come-out?', answer: 'pPoint', explain: '{{point}} ÷ {{outcomes}} = {{pPoint}}.' },
    { q: 'With {{times}}× odds on a {{stake|gbp}} pass bet, how much is wagered a round on average?', answer: 'wagered', explain: '{{stake|gbp}} + {{times}} × {{stake|gbp}} × {{point}} ÷ {{outcomes}} = {{wagered}}.' },
    { q: 'What is the combined edge per pound wagered?', answer: 'combined', explain: '{{loss}} ÷ {{wagered}} = {{combined}}.' },
    { q: 'Compared with the pass line alone, the loss a round with odds is:', options: ['Lower', 'The same', 'Higher'], answer: 'The same', explain: 'The odds have no edge, so the loss stays {{loss}} a round.' },
    { q: 'Which of these has no edge?', options: ['Laying odds behind don\'t pass', 'Don\'t pass', 'Place 6'], answer: 'Laying odds behind don\'t pass', explain: 'Laid odds are paid at true odds, the other way round.' }
  ]
};
