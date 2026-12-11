/* Sports Betting Maths, Module 12: Partial Kelly.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/sports-betting/module-12/index.html; the format and the teaching
 * standard are in .claude/rules/lesson-standard.md. Numbers work as in
 * Module 1.
 *
 * The bettor, chances and prices are Module 10's examples. Growth is the
 * typical (geometric) growth, as in Module 10.
 */
'use strict';

// Average of ln(bankroll) per bet at stake share f, chance q, price `price`.
function logGrowth(f, q) { return '(' + q + ' * ln(whole + ' + f + ' * (price - whole)) + (whole - ' + q + ') * ln(whole - ' + f + '))'; }

var inputs = {
  p: 0.55, price: 2.00,
  // A chance that is too high: the true one
  trueP: 0.52,
  two: 2,
  whole: 1
};

var results = {
  lose: { is: 'whole - p', as: 'pct0' },
  edge: { is: 'p * price - whole', as: 'dec2' },
  kelly: { is: 'edge / (price - whole)', as: 'pct0' },
  halfK: { is: 'kelly / two', as: 'pct1' },
  // Growth per bet (typical, as a percentage) at Kelly and half Kelly
  gK: { is: 'exp(' + logGrowth('kelly', 'p') + ') - whole', as: 'pct2' },
  gH: { is: 'exp(' + logGrowth('halfK', 'p') + ') - whole', as: 'pct2' },
  share: { is: logGrowth('halfK', 'p') + ' / ' + logGrowth('kelly', 'p'), as: 'pct0' },
  rule: { is: '(whole / two) * (two - whole / two)', as: 'pct0' },
  // Swings: the spread of ln(bankroll) per bet is in proportion to the stake share (very nearly)
  swingK: { is: 'sqrt(p * (whole - p)) * (ln(whole + kelly * (price - whole)) - ln(whole - kelly))', as: 'pct2' },
  swingH: { is: 'sqrt(p * (whole - p)) * (ln(whole + halfK * (price - whole)) - ln(whole - halfK))', as: 'pct2' },
  swingShare: { is: 'swingH / swingK', as: 'pct0' },
  // If the chance is too high
  trueEdge: { is: 'trueP * price - whole', as: 'dec2' },
  trueKelly: { is: 'trueEdge / (price - whole)', as: 'pct0' },
  overBy: { is: 'kelly / trueKelly', as: 'dec1' },
  safeShare: { is: 'trueKelly / kelly', as: 'pct0' },
  // Two independent even-money bets at once
  twoEach: { is: '(p * p - (whole - p) * (whole - p)) / (two * (p * p + (whole - p) * (whole - p)))', as: 'pct1' },
  twoTotal: { is: 'two * twoEach', as: 'pct1' },
  // The same bet twice: one Kelly shared
  sameEach: { is: 'kelly / two', as: 'pct0' },
  // Selectivity: Kelly growth ≈ edge² ÷ (2 × (price − 1))
  approxK: { is: 'edge * edge / (two * (price - whole))', as: 'pct2' },
  halfEdge: { is: 'edge / two', as: 'dec3' },
  approxHalfEdge: { is: 'halfEdge * halfEdge / (two * (price - whole))', as: 'pct2' }
};

module.exports = {
  course: 'sports-betting',
  module: 12,
  title: 'Partial Kelly',
  sub: 'Fractional Kelly, several bets at once and selectivity: staking less than Kelly, sharing one bankroll between bets, and why small edges add little.',
  description: 'Fractional Kelly staking, Kelly for several bets at once, correlated bets, and why growth depends on the square of the edge.',
  next: 'Next: Module 13, on betting exchanges: backing, laying, liability and commission.',

  inputs: inputs,
  results: results,

  problem: [
    'Module 10\'s bettor thinks a bet at <strong>{{price|dec2}}</strong> wins {{p|pct0}} of the time; Kelly says stake {{kelly}}. Many people stake half that.',
    'How much growth does half Kelly give up, and what does it buy? And if two such bets run at the same time, on different matches, what should each get?',
    '(The answers are in section 4.)'
  ],
  one: 'Half Kelly keeps about three-quarters of Kelly\'s growth with half the swings and room for a chance that\'s too high; bets at the same time share one bankroll, and bets that depend on each other share one Kelly.',
  outcomes: [
    'Work out what a fraction of Kelly gives up in growth and gains in steadiness.',
    'Choose a fraction of Kelly that protects against an overestimated chance.',
    'Work out Kelly stakes for two independent bets at once, and for two bets that depend on each other.',
    'Explain why growth depends on the square of the edge, and what that means for small edges.'
  ],
  why: 'Kelly assumes one bet at a time and a chance you know. Real betting breaks both: several bets run at once, and every chance is an estimate. This module adjusts Kelly for both.',

  sections: [
    {
      title: 'A fraction of Kelly',
      body: [
        { term: '<dfn>Fractional Kelly</dfn>: staking a fixed share of the Kelly stake every time, such as half Kelly.' },
        { mb: [
          'Kelly: {{kelly}}   Half Kelly: {{halfK}}',
          '',
          'Typical growth per bet:',
          'Kelly:       {{gK}}',
          'Half Kelly:  {{gH}}',
          'Half Kelly keeps: <span class="hl">{{share}}</span>'
        ] },
        { pln: 'Half Kelly keeps about {{share}} of Kelly\'s growth. There\'s a rule of thumb behind it: a fraction c of Kelly keeps about c × (2 − c) of the growth, which for a half is {{rule}}.' },
        'What it buys is steadiness. The size of a bankroll\'s swings goes up in proportion to the stake:',
        { mb: [
          'Spread of the bankroll\'s swings',
          'per bet (in its logarithm):',
          'Kelly:       {{swingK}}',
          'Half Kelly:  {{swingH}}, which is {{swingShare}}'
        ] },
        { pln: 'Half the stake, half the swings, for a quarter of the growth given up. Module 10\'s ten-loss run cost Kelly about two-thirds of the bankroll and half Kelly about two-fifths.' },
        { recap: [
          'A fraction c of Kelly keeps about c × (2 − c) of the growth.',
          'Swings shrink in proportion to the stake: half Kelly, half the swings.'
        ] }
      ]
    },
    {
      title: 'When your chance is too high',
      body: [
        'Kelly is only right if your chance is. A chance that\'s a little too high makes the edge, and the Kelly stake, a lot too big.',
        { mb: [
          'Your chance {{p|pct0}}: edge {{edge}}, Kelly {{kelly}}',
          'True chance {{trueP|pct0}}: edge {{trueEdge}},',
          '  Kelly {{trueKelly}}',
          'Your Kelly is {{overBy}} times too big',
          'Safe share of your Kelly:',
          '  ({{trueP|pct0}} × {{price|dec2}} − {{whole}})',
          '  ÷ ({{p|pct0}} × {{price|dec2}} − {{whole}})',
          '  = <span class="hl">{{safeShare}}</span>'
        ] },
        { pln: 'Three points too high on the chance makes the edge {{overBy}} times too big. Staking {{safeShare}} of your Kelly would be exactly Kelly on the true chance. You can\'t know the true chance, so a fraction of Kelly is a guess at how far off you might be.' },
        { box: 'trap', tag: 'Trap question', body: [
          'If you stake half Kelly, you can afford to be a bit optimistic about your chances. Right?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> The fraction is there to cover the error you can\'t see. Being optimistic on purpose uses it up: here a three-point overestimate already needs {{safeShare}} of Kelly, less than half.'
          ] } }
        ] },
        { recap: [
          'A small error in the chance is a big error in the edge.',
          'Staking a fraction of Kelly covers an edge estimate up to 1 ÷ that fraction too big.'
        ] }
      ]
    },
    {
      title: 'Several bets at once',
      body: [
        { term: '<dfn>Independent bets</dfn>: bets whose results don\'t affect each other, such as bets on different matches. <dfn>Correlated bets</dfn> are bets whose results go together, such as a home win and the home side to score.' },
        'Two bets on different matches, settled together, share one bankroll. Kelly then stakes each a little less than on its own, because both can lose at once:',
        { mb: [
          'Two independent bets, {{p|pct0}} at {{price|dec2}}:',
          'Each:',
          '  ({{p|pct0}} × {{p|pct0}} − {{lose}} × {{lose}})',
          '  ÷ ({{two}} × ({{p|pct0}} × {{p|pct0}} + {{lose}} × {{lose}}))',
          '  = <span class="hl">{{twoEach}}</span>',
          'Together: {{twoTotal}}'
        ] },
        { pln: 'Each gets {{twoEach}} rather than {{kelly}}, so {{twoTotal}} is staked in all: nearly twice one bet\'s Kelly, because two independent bets both lose less often than either one loses.' },
        'Bets that depend on each other are different. Two bets on the same thing are really one bet, and share one Kelly stake:',
        { mb: [
          'The same bet twice:',
          '  each {{kelly}} ÷ {{two}} = {{sameEach}}'
        ] },
        { pln: 'Staking Kelly on each of two bets that win and lose together is twice Kelly on one bet, which Module 10 showed barely grows the bankroll at all.' },
        { term: '<dfn>Selectivity</dfn>: betting only where the edge is biggest. At Kelly, growth per bet is close to edge² ÷ (2 × (price − 1)).' },
        { mb: [
          'Growth at Kelly ≈ edge × edge',
          '  ÷ ({{two}} × (price − {{whole}}))',
          'Edge {{edge}}: about {{approxK}} per bet',
          'Edge {{halfEdge}}: about {{approxHalfEdge}} per bet'
        ] },
        { pln: 'Halve the edge and the growth falls to a quarter. Many small edges add little; one overestimated "edge" that\'s really negative takes away more than it seems to add.' },
        { box: 'one', body: ['Stake a fraction of Kelly to cover a chance that\'s too high; independent bets each get a little less than Kelly, bets that depend on each other share one Kelly, and growth goes with the square of the edge.'] },
        { recap: [
          'Independent bets: each a little under its own Kelly.',
          'Correlated bets: one Kelly between them.',
          'Growth ≈ edge² ÷ (2 × (price − 1)): small edges add little.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Half Kelly: {{halfK}}',
            'Keeps {{share}} of the growth,',
            '  with {{swingShare}} of the swings',
            '',
            'Two bets at once, different matches:',
            '  each <span class="hl">{{twoEach}}</span>, {{twoTotal}} in all'
          ] },
          { pln: 'Half Kelly gives up about a quarter of the growth for half the swings, and covers a chance that\'s too high by up to double the edge. Two independent bets at once each get {{twoEach}}. If the two bets depended on each other, they would share one {{kelly}}.' }
        ] },
        { box: 'think', body: [
          '"Half of Kelly: a half times one and a half, three-quarters of the growth. Two different matches: about Kelly each, a shade less."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What share of Kelly\'s growth does a third of Kelly keep, by the rule of thumb?',
              verdict: 'About 56%.',
              a: 'c × (2 − c) with c a third: a third of five-thirds, five-ninths, about 56%.',
              think: '"A third of one and two-thirds."'
            },
            {
              q: 'Your chance is {{p|pct0}} but the true chance is {{trueP|pct0}}. What share of your Kelly would be right?',
              verdict: '{{safeShare}}.',
              a: 'True edge ÷ your edge, at the same price: ({{trueP|pct0}} × {{price|dec2}} − {{whole}}) ÷ ({{p|pct0}} × {{price|dec2}} − {{whole}}) = {{safeShare}}.',
              think: '"A four-pence edge, not ten: four-tenths."'
            },
            {
              q: 'You want to back the home win and, separately, the home side to score, at Kelly on each. What\'s wrong?',
              verdict: 'They\'re correlated: they share one Kelly.',
              a: 'A home win needs the home side to score, so the two bets win together much of the time. Kelly on each over-stakes the one position they make together.',
              think: '"Same match, same direction: one bet in two pieces."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'thinking half Kelly halves the growth.', right: 'it keeps about {{share}} of it, with half the swings.' },
            { wrong: 'using a fraction of Kelly as licence to be optimistic.', right: 'the fraction covers error you can\'t see; optimism uses it up.' },
            { wrong: 'staking Kelly on each of several bets on one match.', right: 'correlated bets share one Kelly stake.' },
            { wrong: 'adding every small edge you find.', right: 'growth goes with the square of the edge; a wrong small edge costs more than a right one adds.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Fraction c of Kelly keeps about',
            '  c × ({{two}} − c) of the growth,',
            '  with c times the swings',
            '',
            'Two independent bets, chance p:',
            '  each (p × p − q × q)',
            '  ÷ ({{two}} × (p × p + q × q))',
            'Correlated bets: one Kelly shared',
            '',
            'Growth at Kelly ≈ edge × edge',
            '  ÷ ({{two}} × (price − {{whole}}))'
          ] }
        ] },
        { recap: [
          'Half Kelly: about three-quarters of the growth, half the swings.',
          'Several independent bets: each a little under its own Kelly; correlated bets share one.',
          'The opening problem: {{share}} of the growth kept; {{twoEach}} on each of two bets.'
        ] }
      ]
    }
  ],

  tool: { name: 'kellymulti', intro: 'Type the chances and prices of up to eight independent bets settled together, and a share of Kelly; it gives each bet\'s stake on its own and together, and the typical growth.' },

  practice: [
    { q: 'What is the Kelly stake for a bet at {{price|dec2}} that wins {{p|pct0}} of the time?', answer: 'kelly', explain: '({{p|pct0}} × {{price|dec2}} − {{whole}}) ÷ ({{price|dec2}} − {{whole}}) = {{kelly}}.' },
    { q: 'By the rule of thumb, what share of Kelly\'s growth does half Kelly keep?', answer: 'rule', explain: 'c × (2 − c) with c a half: a half times one and a half, {{rule}}.' },
    { q: 'If the true chance is {{trueP|pct0}}, what is the true Kelly stake?', answer: 'trueKelly', explain: '({{trueP|pct0}} × {{price|dec2}} − {{whole}}) ÷ ({{price|dec2}} − {{whole}}) = {{trueKelly}}.' },
    { q: 'What share of your {{kelly}} Kelly stake would be right if the true chance is {{trueP|pct0}}?', answer: 'safeShare', explain: 'True edge ÷ your edge: ({{trueP|pct0}} × {{price|dec2}} − {{whole}}) ÷ ({{p|pct0}} × {{price|dec2}} − {{whole}}) = {{safeShare}}.' },
    { q: 'Two independent bets at {{price|dec2}}, each winning {{p|pct0}} of the time, are settled together. What does Kelly stake on each?', answer: 'twoEach', explain: '({{p|pct0}} × {{p|pct0}} − {{lose}} × {{lose}}) ÷ ({{two}} × ({{p|pct0}} × {{p|pct0}} + {{lose}} × {{lose}})) = {{twoEach}}.' },
    { q: 'At Kelly, roughly what typical growth per bet does an edge of {{edge}} at {{price|dec2}} give?', answer: 'approxK', explain: 'Edge × edge ÷ (2 × (price − 1)), with an edge of {{edge}} at {{price|dec2}}: about {{approxK}}.' },
    { q: 'You find a bet with half the edge of another at the same price. Roughly how much growth does it add at Kelly, compared with the other?', options: ['About a quarter', 'About a half', 'About the same'], answer: 'About a quarter', explain: 'Growth goes with the square of the edge: half the edge, a quarter of the growth, {{approxHalfEdge}} against {{approxK}} per bet.' }
  ]
};
