/* Crypto Trading, Module 8: correlation.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/crypto-trading/module-8/index.html; the format and the teaching
 * standard are in .claude/rules/lesson-standard.md.
 *
 * Rebuilt from the old in-page Module 8 ("Correlation & portfolio
 * mathematics"). Kept: the two-asset spread formula, the equal-correlation
 * "effective number of independent bets" (its 30 at 0.80 giving 1.24 is
 * right), and rebalancing a coin against a stablecoin through a rise and a
 * fall. Dropped, for want of a source: every table of correlations between
 * named coins and markets, the betas of named coins, the FTX-period
 * correlations, the "historical backtests" (85% a year, Sharpe ratios), "the
 * rebalancing bonus can add 5-15%", "most quantitative funds allocate 5-20%"
 * and the claim that rebalancing always buys low and sells high. Added: a
 * trending path, on which rebalancing ends with less. Every spread and
 * correlation is a supposition, and correlations measured over one period
 * need not hold in another. The crypto engine (/assets/crypto-engine.js) does
 * the same sums for the tool, and scripts/test-crypto-engine.js checks the
 * lesson's figures against it.
 */
'use strict';

var inputs = {
  w: 0.5, sA: 0.7, sB: 0.9, rho: 0.8,
  sC: 0.16, rhoC: 0.4,
  n: 30, sN: 0.8, rhoN: 0.8,
  start: 10000, up: 0.3, down: 0.3,
  whole: 1, two: 2
};

var results = {
  wB: { is: 'whole - w', as: 'dec2' },
  a2: { is: 'w * w * sA * sA', as: 'dec6' },
  b2: { is: '(whole - w) * (whole - w) * sB * sB', as: 'dec6' },
  ab: { is: 'two * w * (whole - w) * rho * sA * sB', as: 'dec6' },
  v1: { is: 'w * w * sA * sA + (whole - w) * (whole - w) * sB * sB + two * w * (whole - w) * rho * sA * sB', as: 'dec6' },
  sd1: { is: 'sqrt(w * w * sA * sA + (whole - w) * (whole - w) * sB * sB + two * w * (whole - w) * rho * sA * sB)', as: 'pct2' },
  avg1: { is: 'w * sA + (whole - w) * sB', as: 'pct0' },
  c2: { is: '(whole - w) * (whole - w) * sC * sC', as: 'dec6' },
  ac: { is: 'two * w * (whole - w) * rhoC * sA * sC', as: 'dec6' },
  v2: { is: 'w * w * sA * sA + (whole - w) * (whole - w) * sC * sC + two * w * (whole - w) * rhoC * sA * sC', as: 'dec6' },
  sd2: { is: 'sqrt(w * w * sA * sA + (whole - w) * (whole - w) * sC * sC + two * w * (whole - w) * rhoC * sA * sC)', as: 'pct2' },
  avg2: { is: 'w * sA + (whole - w) * sC', as: 'pct0' },
  inside: { is: 'rhoN + (whole - rhoN) / n', as: 'dec6' },
  sdN: { is: 'sN * sqrt(rhoN + (whole - rhoN) / n)', as: 'pct2' },
  floorN: { is: 'sN * sqrt(rhoN)', as: 'pct2' },
  eff: { is: 'n / (whole + (n - whole) * rhoN)', as: 'dec2' },
  nLess: { is: 'n - whole', as: 'int' },
  coin0: { is: 'start * w', as: 'gbpAbs', sign: 'positive' },
  cash0: { is: 'start * (whole - w)', as: 'gbpAbs', sign: 'positive' },
  coin1: { is: 'start * w * (whole + up)', as: 'gbpAbs', sign: 'positive' },
  tot1: { is: 'start * w * (whole + up) + start * (whole - w)', as: 'gbpAbs', sign: 'positive' },
  each1: { is: '(start * w * (whole + up) + start * (whole - w)) * w', as: 'gbpAbs', sign: 'positive' },
  heldDown: { is: 'start * w * (whole + up) * (whole - down) + start * (whole - w)', as: 'gbpAbs', sign: 'positive' },
  rebDown: { is: '(start * w * (whole + up) + start * (whole - w)) * w * (whole - down) + (start * w * (whole + up) + start * (whole - w)) * (whole - w)', as: 'gbpAbs', sign: 'positive' },
  gainDown: { is: '(start * w * (whole + up) + start * (whole - w)) * w * (whole - down) + (start * w * (whole + up) + start * (whole - w)) * (whole - w) - (start * w * (whole + up) * (whole - down) + start * (whole - w))', as: 'gbpAbs', sign: 'positive' },
  heldUp: { is: 'start * w * (whole + up) * (whole + up) + start * (whole - w)', as: 'gbpAbs', sign: 'positive' },
  rebUp: { is: '(start * w * (whole + up) + start * (whole - w)) * w * (whole + up) + (start * w * (whole + up) + start * (whole - w)) * (whole - w)', as: 'gbpAbs', sign: 'positive' },
  lossUp: { is: 'start * w * (whole + up) * (whole + up) + start * (whole - w) - ((start * w * (whole + up) + start * (whole - w)) * w * (whole + up) + (start * w * (whole + up) + start * (whole - w)) * (whole - w))', as: 'gbpAbs', sign: 'positive' }
};

module.exports = {
  course: 'crypto-trading',
  module: 8,
  title: 'Correlation',
  sub: 'How much holding two or more coins together spreads the swings, why coins that move together spread them little, what the most it can do is, and what rebalancing does on a path that turns and on one that doesn\'t.',
  description: 'The spread of a portfolio of coins, why correlation limits what holding several does, the effective number of bets, and what rebalancing does.',
  next: 'Module 9 turns to yield: APR and APY, yield paid in a falling token, and compounding against a fixed cost.',

  inputs: inputs,
  results: results,

  problem: [
    'Suppose a coin swings by {{sA|pct0}} a year (one standard deviation, Module 2) and another by {{sB|pct0}}, with a correlation of {{rho|dec2}} between them. Half in each: how much does the pair swing?',
    'And {{n}} coins, each swinging {{sN|pct0}}, every pair correlated {{rhoN|dec2}}: how many independent coins are they worth?',
    'By the end of this module you\'ll be able to work it out. (The answers are in section 4.)'
  ],
  one: 'Holding several coins spreads the swings only as far as they move separately: when they move together, many coins swing almost as much as one, and rebalancing between them helps on a path that turns and costs on one that runs.',
  outcomes: [
    'Work out the spread of a two-asset portfolio from the spreads and the correlation.',
    'Work out the spread of many equally correlated coins, and the least it can come to.',
    'Work out the effective number of independent bets.',
    'Work out what rebalancing does on a path that turns and on one that runs.'
  ],
  why: 'Holding many coins looks like spreading the risk. The arithmetic of correlation shows how much it really does, before a fall that takes them all together.',

  sections: [
    {
      title: 'Two assets',
      body: [
        { term: '<dfn>Correlation</dfn>: a number from −1 to 1 saying how far two returns move together: 1, always in step; 0, unrelated in a straight line; −1, always opposite. <dfn>Spread</dfn> of a portfolio: the standard deviation of its return, as in Module 2.' },
        'For weights w and 1 − w, spreads s₁ and s₂ and correlation ρ, the portfolio\'s variance (its spread squared) is w² s₁² + (1 − w)² s₂² + 2 w (1 − w) ρ s₁ s₂. Suppose half in each, spreads of {{sA|pct0}} and {{sB|pct0}}, and a correlation of {{rho|dec2}}; every figure here is a supposition, and a correlation measured over one period need not hold in the next.',
        { box: 'example', tag: 'Worked example: two coins', body: [
          { mb: [
            'First: {{w|dec2}} × {{w|dec2}} × {{sA|dec2}} × {{sA|dec2}}',
            '= {{a2}}',
            'Second: {{wB}} × {{wB}} × {{sB|dec2}} × {{sB|dec2}}',
            '= {{b2}}',
            'Together: {{two}} × {{w|dec2}} × {{wB}} × {{rho|dec2}}',
            '  × {{sA|dec2}} × {{sB|dec2}} = {{ab}}',
            'Variance:',
            '  {{a2}} + {{b2}} + {{ab}}',
            '= {{v1}}',
            'Spread: square root of {{v1}}',
            '= <span class="hl">{{sd1}}</span>'
          ] },
          { pln: 'Half in each swings {{sd1}}, against an average of the two spreads of {{avg1}}: at a correlation of {{rho|dec2}}, holding both takes little off.' }
        ] },
        { box: 'example', tag: 'Worked example: a coin and a share index', body: [
          { mb: [
            'First: {{a2}}',
            'Second: {{wB}} × {{wB}} × {{sC|dec2}} × {{sC|dec2}}',
            '= {{c2}}',
            'Together: {{two}} × {{w|dec2}} × {{wB}} × {{rhoC|dec2}}',
            '  × {{sA|dec2}} × {{sC|dec2}} = {{ac}}',
            'Variance:',
            '  {{a2}} + {{c2}} + {{ac}}',
            '= {{v2}}',
            'Spread: square root of {{v2}}',
            '= <span class="hl">{{sd2}}</span>'
          ] },
          { pln: 'Suppose instead the other half is in a share index swinging {{sC|pct0}}, correlated {{rhoC|dec2}} with the coin: the pair swings {{sd2}}, against an average of {{avg2}}.' }
        ] },
        { box: 'think', body: [
          '"Each one\'s share squared, then the cross term with the correlation. The lower the correlation, the smaller the cross term."'
        ] },
        { recap: [
          'Variance = w² s₁² + (1 − w)² s₂² + 2 w (1 − w) ρ s₁ s₂.',
          'The higher the correlation, the less holding two takes off.'
        ] }
      ]
    },
    {
      title: 'Many coins',
      body: [
        'With n coins in equal shares, each with spread s and every pair correlated ρ, the spread is s × the square root of (ρ + (1 − ρ) ÷ n). As n grows, (1 − ρ) ÷ n shrinks, but ρ stays: however many coins, the spread never goes below s × the square root of ρ.',
        { term: '<dfn>Effective number of bets</dfn>: how many unrelated coins, each with the same spread, would swing as little as the portfolio does: n ÷ (1 + (n − 1) ρ).' },
        { box: 'example', tag: 'Worked example: {{n}} coins at {{rhoN|dec2}}', body: [
          { mb: [
            'Inside: {{rhoN|dec2}} + ({{whole}} − {{rhoN|dec2}}) ÷ {{n}}',
            '= {{inside}}',
            'Spread: {{sN|pct0}} × square root of {{inside}}',
            '= {{sdN}}',
            'The least, for any number:',
            '  {{sN|pct0}} × square root of {{rhoN|dec2}}',
            '= {{floorN}}',
            'Effective bets:',
            '  {{n}} ÷ ({{whole}} + {{nLess}} × {{rhoN|dec2}})',
            '= <span class="hl">{{eff}}</span>'
          ] },
          { pln: 'Thirty coins swinging {{sN|pct0}} each, correlated {{rhoN|dec2}}, swing {{sdN}} together, and no number of such coins gets below {{floorN}}. They are worth {{eff}} unrelated coins.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'Do {{n}} different coins spread the risk {{n}} ways?',
          { details: { summary: 'Show the answer', body: [
            '<strong>Not if they move together.</strong> At a correlation of {{rhoN|dec2}} they are worth {{eff}} unrelated coins, and their spread, {{sdN}}, is close to one coin\'s {{sN|pct0}}.'
          ] } }
        ] },
        { recap: [
          'Spread of n equal coins = s × √(ρ + (1 − ρ) ÷ n), never below s × √ρ.',
          'Effective bets = n ÷ (1 + (n − 1) ρ).'
        ] }
      ]
    },
    {
      title: 'Rebalancing',
      body: [
        { term: '<dfn>Rebalancing</dfn>: trading back to fixed shares after prices move, for example half in a coin and half in a stablecoin that stays at £1.' },
        'Suppose {{start|gbp}}, half in a coin and half in a stablecoin. The coin rises {{up|pct0}}, then either falls {{down|pct0}} or rises {{up|pct0}} again. One portfolio is held as bought; the other is put back to half and half after the first move.',
        { box: 'example', tag: 'Worked example: up, then down', body: [
          { mb: [
            'Coin after the rise:',
            '  {{coin0}} × ({{whole}} + {{up|pct0}}) = {{coin1}}',
            'Total: {{coin1}} + {{cash0}}',
            '= {{tot1}}',
            'Rebalanced, each half:',
            '  {{tot1}} × {{w|pct0}} = {{each1}}',
            'Held, after the fall:',
            '  {{coin1}} × ({{whole}} − {{down|pct0}}) + {{cash0}}',
            '= {{heldDown}}',
            'Rebalanced, after the fall:',
            '  {{tot1}} × ({{whole}} − {{w|pct0}} × {{down|pct0}})',
            '= <span class="hl">{{rebDown}}</span>'
          ] },
          { pln: 'After a rise and a fall, the rebalanced portfolio has {{rebDown}} and the held one {{heldDown}}: rebalancing sold some of the coin before it fell, and is {{gainDown}} ahead.' }
        ] },
        { box: 'example', tag: 'Worked example: up, then up', body: [
          { mb: [
            'Held, after the second rise:',
            '  {{coin1}} × ({{whole}} + {{up|pct0}}) + {{cash0}}',
            '= {{heldUp}}',
            'Rebalanced:',
            '  {{tot1}} × ({{whole}} + {{w|pct0}} × {{up|pct0}})',
            '= <span class="hl">{{rebUp}}</span>'
          ] },
          { pln: 'When the coin keeps rising, the rebalanced portfolio has {{rebUp}} and the held one {{heldUp}}: rebalancing sold the coin before it rose again, and is {{lossUp}} behind.' }
        ] },
        { wonder: {
          title: 'Then does rebalancing buy low and sell high?',
          body: [
            'It sells what has risen and buys what has fallen. That gains when prices turn back, as in the first path, and loses when they keep going, as in the second. Which path comes is not known in advance, so it is not a gain that can be counted on.'
          ]
        } },
        { recap: [
          'Rebalancing gains on a path that turns, and loses on one that runs.',
          'It keeps the shares fixed; it doesn\'t forecast.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Two coins at {{rho|dec2}}: {{sd1}}',
            '{{n}} coins at {{rhoN|dec2}}: {{eff}} bets'
          ] },
          { pln: 'Half in each of the two coins swings {{sd1}}, little less than their average of {{avg1}}. The {{n}} coins, correlated {{rhoN|dec2}}, are worth {{eff}} unrelated coins.' }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'Half in the coin and half in the share index: what is the spread?',
              verdict: '{{sd2}}.',
              a: 'Variance {{a2}} + {{c2}} + {{ac}} = {{v2}}; its square root is {{sd2}}.',
              think: '"Lower correlation, smaller cross term."'
            },
            {
              q: 'What is the least that any number of coins swinging {{sN|pct0}}, every pair correlated {{rhoN|dec2}}, can swing together?',
              verdict: '{{floorN}}.',
              a: '{{sN|pct0}} × the square root of {{rhoN|dec2}} = {{floorN}}.',
              think: '"The correlation part never shrinks."'
            },
            {
              q: 'After a rise of {{up|pct0}} and another of {{up|pct0}}, is the rebalanced portfolio ahead or behind the held one?',
              verdict: 'Behind, by {{lossUp}}.',
              a: 'Held: {{heldUp}}; rebalanced: {{rebUp}}.',
              think: '"It sold the coin that kept rising."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'averaging the spreads to get the portfolio\'s.', right: 'use the formula: {{sd1}} here, not {{avg1}}.' },
            { wrong: 'counting coins as independent bets.', right: '{{n}} at {{rhoN|dec2}} are worth {{eff}}.' },
            { wrong: 'thinking enough coins remove the swings.', right: 'the spread never goes below {{floorN}} here.' },
            { wrong: 'thinking rebalancing always wins.', right: 'it lost {{lossUp}} on the path that kept rising.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Variance = w²s₁² + ({{whole}} − w)²s₂²',
            '  + {{two}}w({{whole}} − w)ρs₁s₂',
            'n equal coins:',
            '  s × √(ρ + ({{whole}} − ρ) ÷ n)',
            'The least: s × √ρ',
            'Effective bets:',
            '  n ÷ ({{whole}} + (n − {{whole}})ρ)'
          ] }
        ] },
        { recap: [
          'Correlation decides how much holding several helps.',
          'Rebalancing pays on turns and costs on runs.'
        ] }
      ]
    }
  ],

  tool: { name: 'cryptomix', intro: 'Type two spreads, a correlation and the share in the first; then a number of coins with one spread and one correlation. It works out the spreads, the least they can come to and the effective number of bets.' },

  practice: [
    { q: 'What is the variance of half in each of the two coins?', answer: 'v1', explain: '{{a2}} + {{b2}} + {{ab}} = {{v1}}.' },
    { q: 'What is the spread of half in each of the two coins?', answer: 'sd1', explain: 'The square root of {{v1}} is {{sd1}}.' },
    { q: 'How many unrelated coins are {{n}} coins correlated {{rhoN|dec2}} worth?', answer: 'eff', explain: '{{n}} ÷ ({{whole}} + {{nLess}} × {{rhoN|dec2}}) = {{eff}}.' },
    { q: 'After a rise of {{up|pct0}} then a fall of {{down|pct0}}, what does the rebalanced portfolio hold?', answer: 'rebDown', explain: '{{tot1}} × ({{whole}} − {{w|pct0}} × {{down|pct0}}) = {{rebDown}}: half falls {{down|pct0}}, half stays.' },
    { q: 'Two coins correlated 1, half in each, with spreads {{sA|pct0}} and {{sB|pct0}}. The pair swings:', options: ['less than the average of the two', 'the average of the two', 'more than the average of the two'], answer: 'the average of the two', explain: 'With correlation 1 the cross term makes the variance a perfect square: the spread is w s₁ + (1 − w) s₂, {{avg1}} here.' },
    { q: 'Rebalancing between a coin and a stablecoin:', options: ['always ends ahead of holding', 'ends ahead when prices turn back and behind when they keep going', 'always ends behind holding'], answer: 'ends ahead when prices turn back and behind when they keep going', explain: 'Up then down: {{rebDown}} against {{heldDown}}. Up then up: {{rebUp}} against {{heldUp}}.' }
  ]
};
