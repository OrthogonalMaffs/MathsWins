/* Crypto Trading, Module 10: fat tails.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/crypto-trading/module-10/index.html; the format and the teaching
 * standard are in .claude/rules/lesson-standard.md.
 *
 * Rebuilt from the old in-page Module 10 ("Risk management for fat-tailed
 * markets"). Kept: one day's value at risk and expected shortfall under a
 * normal curve (its 5.76% and 7.2% at a 3.5% daily spread are right), that a
 * fat-tailed model puts far more weight on extreme days, and the continuous
 * Kelly fraction (μ − r) ÷ σ² with its sensitivity to μ (91.8% at 50%,
 * 30.6% at 20%). Dropped, for want of a source: the table of "observed"
 * extreme days for Bitcoin, the power-law exponent "α ≈ 2.5-3.5", "VaR is
 * underestimated by 40-60%", the "power law adjusted" VaR and shortfall
 * figures, "μ = 50% (historical average)", the claim that quantitative funds
 * allocate 5-20%, the "practical rule" to use half or quarter Kelly, and the
 * named crashes. In their place the fat-tailed figures come from one stated
 * model, Student's t with 3 degrees of freedom scaled to the same spread,
 * worked out exactly. Its quantiles and tail chance are typed here, with
 * this note, from the crypto engine (t3Quantile, fallT3), and
 * scripts/test-crypto-engine.js checks them; so are the normal z values.
 */
'use strict';

var inputs = {
  sd: 0.035, pos: 100000,
  // the normal curve's 95%, 99% and 99.9% points to six places: normQuantile, crypto engine
  z95: 1.644854, z99: 2.326348, z999: 3.090232,
  // Student's t, 3 degrees of freedom: its 95%, 99% and 99.9% points to six places (t3Quantile)
  q95: 2.353363, q99: 4.540703, q999: 10.214532,
  // chance of a day falling more than 15% in the t model at a 3.5% spread (fallT3)
  tFall: 0.0025294, fall: 0.15, days: 365,
  three: 3, tail95: 0.05, tail99: 0.01,
  pi: 3.141592653589793,
  mu: 0.5, r: 0.05, vol: 0.7, muLow: 0.2, lev: 5,
  whole: 1, two: 2, half: 0.5
};

var results = {
  v95: { is: 'z95 * sd', as: 'pct2' },
  v95gbp: { is: 'pos * z95 * sd', as: 'gbpAbs', sign: 'positive' },
  dens95: { is: 'exp(-z95 * z95 / two) / sqrt(two * pi)', as: 'dec6' },
  es95: { is: 'sd * exp(-z95 * z95 / two) / sqrt(two * pi) / tail95', as: 'pct2' },
  v99: { is: 'z99 * sd', as: 'pct2' },
  es99: { is: 'sd * exp(-z99 * z99 / two) / sqrt(two * pi) / tail99', as: 'pct2' },
  v999: { is: 'z999 * sd', as: 'pct2' },
  scale: { is: 'sd / sqrt(three)', as: 'dec6' },
  t95: { is: 'q95 * sd / sqrt(three)', as: 'pct2' },
  t99: { is: 'q99 * sd / sqrt(three)', as: 'pct2' },
  t999: { is: 'q999 * sd / sqrt(three)', as: 'pct2' },
  dens99t: { is: 'two * three * sqrt(three) / (pi * (three + q99 * q99) * (three + q99 * q99))', as: 'dec6' },
  tes99: { is: 'sd / sqrt(three) * (three + q99 * q99) / two * (two * three * sqrt(three) / (pi * (three + q99 * q99) * (three + q99 * q99))) / tail99', as: 'pct2' },
  nSd: { is: 'fall / sd', as: 'dec2' },
  nYear: { is: 'days * phi(-fall / sd)', as: 'dec4' },
  nOnce: { is: 'whole / (days * phi(-fall / sd))', as: 'countRound' },
  tYear: { is: 'days * tFall', as: 'dec2' },
  esLev: { is: 'lev * sd / sqrt(three) * (three + q99 * q99) / two * (two * three * sqrt(three) / (pi * (three + q99 * q99) * (three + q99 * q99))) / tail99', as: 'pct1' },
  kelly: { is: '(mu - r) / (vol * vol)', as: 'pct1' },
  kellyLow: { is: '(muLow - r) / (vol * vol)', as: 'pct1' },
  grow: { is: 'r + (mu - r) * (mu - r) / (two * vol * vol)', as: 'pct2' },
  growHalf: { is: 'r + half * (mu - r) * (mu - r) / (vol * vol) - half * half * (mu - r) * (mu - r) / (two * vol * vol)', as: 'pct2' },
  extra: { is: '(mu - r) * (mu - r) / (two * vol * vol)', as: 'pct2', sign: 'positive' },
  extraHalf: { is: 'half * (mu - r) * (mu - r) / (vol * vol) - half * half * (mu - r) * (mu - r) / (two * vol * vol)', as: 'pct2', sign: 'positive' },
  shrink: { is: '(mu - r) / (vol * vol) * (mu - r) / (vol * vol) * vol * vol / two - r - (mu - r) / (vol * vol) * (muLow - r)', as: 'pct2', sign: 'positive' }
};

module.exports = {
  course: 'crypto-trading',
  module: 10,
  title: 'Fat tails',
  sub: 'One day\'s value at risk and expected shortfall, what a fat-tailed model does to the worst days, and how the Kelly fraction depends on figures that are not known.',
  description: 'Value at risk and expected shortfall under a normal and a fat-tailed model, how far apart they are on the worst days, and the Kelly fraction\'s inputs.',
  next: 'That is the end of the course. Its formula cards together are a summary of everything it has covered.',

  inputs: inputs,
  results: results,

  problem: [
    'Suppose a coin\'s daily return has a spread of {{sd|pct1}} and no drift. On a {{pos|gbp}} holding, what is the loss exceeded on only one day in twenty under a normal curve? And on the worst one day in a hundred, how much worse does a fat-tailed model make it?',
    'By the end of this module you\'ll be able to work it out. (The answers are in section 4.)'
  ],
  one: 'The worst days depend on the shape of the tails, not just the spread: a fat-tailed model with the same spread puts far more weight on extreme days, and the Kelly fraction depends on an average return no one knows.',
  outcomes: [
    'Work out one day\'s value at risk and expected shortfall under a normal curve.',
    'Work out the same under a fat-tailed model with the same spread, and compare.',
    'Work out how often a large fall comes in each model.',
    'Work out the Kelly fraction and show how it moves with its inputs.'
  ],
  why: 'A risk figure from a normal curve can look reassuring and be badly wrong on exactly the days it matters. Knowing what each figure assumes shows how far to trust it.',

  sections: [
    {
      title: 'Value at risk and expected shortfall',
      body: [
        { term: '<dfn>Value at risk</dfn> (VaR) at 95%: the loss exceeded on only 5% of days, in a model. <dfn>Expected shortfall</dfn> at 95%: the average loss on those worst 5% of days.' },
        'Suppose a daily spread of {{sd|pct1}} and no drift, on a normal curve. Its 95% point is {{z95|dec6}} standard deviations from the middle.',
        { box: 'example', tag: 'Worked example: 95% on a normal curve', body: [
          { mb: [
            'VaR: {{z95|dec6}} × {{sd|pct1}} = {{v95}}',
            'In pounds: {{pos|gbp}} × {{z95|dec6}} × {{sd|pct1}}',
            '= {{v95gbp}}',
            'Curve height at {{z95|dec6}}: {{dens95}}',
            'Shortfall: {{sd|pct1}} × {{dens95}} ÷ {{tail95|pct0}}',
            '= <span class="hl">{{es95}}</span>'
          ] },
          { pln: 'On a normal curve, the loss is more than {{v95}} ({{v95gbp}}) on one day in twenty, and on those days it averages {{es95}}.' }
        ] },
        { box: 'think', body: [
          '"VaR says where the bad days start. Shortfall says how bad they are on average."'
        ] },
        { recap: [
          'Normal VaR = z × spread; normal shortfall = spread × curve height at z ÷ tail share.',
          'Both are only as good as the curve behind them.'
        ] }
      ]
    },
    {
      title: 'A fat-tailed model',
      body: [
        { term: '<dfn>Fat tails</dfn>: more of the chance in extreme outcomes than a normal curve with the same spread gives. <dfn>Student\'s t</dfn> with 3 degrees of freedom: a fat-tailed curve, used here as a model, scaled so its spread is the same {{sd|pct1}}.' },
        'This curve\'s own variance is {{three}}, so to give a spread of {{sd|pct1}} it is scaled by {{sd|pct1}} ÷ the square root of {{three}}. Its points are worked out exactly.',
        { box: 'example', tag: 'Worked example: 99% in the fat-tailed model', body: [
          { mb: [
            'Scale: {{sd|pct1}} ÷ square root of {{three}}',
            '= {{scale}}',
            'VaR: {{q99|dec4}} × {{scale}} = {{t99}}',
            'Normal VaR: {{z99|dec4}} × {{sd|pct1}} = {{v99}}'
          ] },
          { pln: 'At 99%, the fat-tailed model puts the loss exceeded on one day in a hundred at {{t99}}, against {{v99}} on a normal curve with the same spread.' }
        ] },
        { table: {
          head: ['Days exceeded', 'Normal VaR', 'Fat-tailed VaR'],
          numeric: [1, 2],
          rows: [
            ['1 in 20', '{{v95}}', '{{t95}}'],
            ['1 in 100', '{{v99}}', '{{t99}}'],
            ['1 in 1,000', '{{v999}}', '{{t999}}']
          ]
        } },
        { box: 'trap', tag: 'Trap question', body: [
          'Does a fat-tailed model give a bigger VaR at every level?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> At 95% it gives less, {{t95}} against {{v95}}: with the same spread, more weight in the extremes means less in the moderate losses. The difference shows further out: at 1 day in 1,000, {{t999}} against {{v999}}.'
          ] } }
        ] },
        'The average of the worst 1% of days shows it too: {{es99}} on a normal curve, {{tes99}} in the fat-tailed model. And a fall of more than {{fall|pct0}} in a day, {{nSd}} spreads, comes {{nYear}} times a year on a normal curve, about once in {{nOnce}} years; in the fat-tailed model, {{tYear}} times a year.',
        { wonder: {
          title: 'Then which model is right?',
          body: [
            'Neither is the market. Each is a stated shape; real returns are fitted to them, and the fit is checked against data the model wasn\'t fitted to. What the comparison shows is how much the answer on the worst days depends on the shape chosen, with the spread held the same. At {{lev}} times leverage, the fat-tailed model\'s average of the worst 1% of days is {{esLev}} of the margin.'
          ]
        } },
        { recap: [
          'Same spread, fatter tails: smaller moderate losses, much larger extreme ones.',
          'Risk figures on the worst days depend on the model\'s shape.'
        ] }
      ]
    },
    {
      title: 'The Kelly fraction',
      body: [
        { term: '<dfn>Kelly fraction</dfn>, for a holding with average yearly return μ, spread σ and a safe rate r: the share of capital that makes the long-run growth rate highest, (μ − r) ÷ σ², in a model where returns are smooth (no jumps). <dfn>Growth rate</dfn> at a share f: r + f (μ − r) − f² σ² ÷ 2.' },
        'Suppose μ = {{mu|pct0}}, r = {{r|pct0}} and σ = {{vol|pct0}}. Nobody knows μ: it is a supposition, and the fraction moves with it.',
        { box: 'example', tag: 'Worked example: the fraction and its growth', body: [
          { mb: [
            'Kelly: ({{mu|pct0}} − {{r|pct0}}) ÷ ({{vol|dec2}} × {{vol|dec2}})',
            '= {{kelly}}',
            'If μ is {{muLow|pct0}}:',
            '  ({{muLow|pct0}} − {{r|pct0}}) ÷ ({{vol|dec2}} × {{vol|dec2}})',
            '= <span class="hl">{{kellyLow}}</span>'
          ] },
          { pln: 'At μ = {{mu|pct0}} the fraction is {{kelly}}; at {{muLow|pct0}} it is {{kellyLow}}. A guess at μ decides the answer.' }
        ] },
        'In the model, the full Kelly fraction grows at {{grow}} a year, {{extra}} more than the safe rate. Half of it grows at {{growHalf}}, {{extraHalf}} more: three quarters of the extra growth, with half the swings. And if μ is really {{muLow|pct0}} but the fraction is set for {{mu|pct0}}, the account shrinks by {{shrink}} a year in the model: worse than the safe rate, and worse than holding nothing.',
        { box: 'think', body: [
          '"Kelly is excess return over variance. Halve the share and I keep three quarters of the extra growth. Overestimate μ and I can do worse than the safe rate."'
        ] },
        { recap: [
          'Kelly = (μ − r) ÷ σ², and μ is never known.',
          'Half Kelly keeps three quarters of the extra growth.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'VaR at 95%, normal: {{v95gbp}}',
            'Worst 1%, normal: {{es99}}',
            'Worst 1%, fat-tailed: {{tes99}}'
          ] },
          { pln: 'On {{pos|gbp}}, the normal curve puts the one-day-in-twenty loss at {{v95gbp}}. On the worst 1% of days, the average loss is {{es99}} on the normal curve and {{tes99}} in the fat-tailed model with the same spread.' }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What is the normal VaR at 99% on a {{sd|pct1}} daily spread?',
              verdict: '{{v99}}.',
              a: '{{z99|dec4}} × {{sd|pct1}} = {{v99}}.',
              think: '"z times the spread."'
            },
            {
              q: 'At 1 day in 1,000, what is the fat-tailed model\'s VaR?',
              verdict: '{{t999}}.',
              a: '{{q999|dec4}} × {{scale}} = {{t999}}, against {{v999}} on a normal curve.',
              think: '"Further out, the tails decide."'
            },
            {
              q: 'With μ = {{mu|pct0}}, r = {{r|pct0}} and σ = {{vol|pct0}}, what is the Kelly fraction?',
              verdict: '{{kelly}}.',
              a: '({{mu|pct0}} − {{r|pct0}}) ÷ ({{vol|dec2}} × {{vol|dec2}}) = {{kelly}}.',
              think: '"Excess return over variance, with a guessed μ."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'reading VaR as the worst loss.', right: 'it is where the worst days start; shortfall averages them.' },
            { wrong: 'assuming fat tails raise every risk figure.', right: 'at 95% the fat-tailed VaR is lower here, {{t95}}.' },
            { wrong: 'treating a model\'s rare day as rare in fact.', right: 'a {{fall|pct0}} fall is once in {{nOnce}} years on the normal curve, {{tYear}} a year in the other.' },
            { wrong: 'trusting a Kelly fraction\'s μ.', right: 'set for {{mu|pct0}} when μ is {{muLow|pct0}}, the account shrinks {{shrink}} a year.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Normal VaR = z × spread',
            'Normal shortfall:',
            '  spread × height at z ÷ tail share',
            't with three degrees:',
            '  scale = spread ÷ √{{three}}',
            'Kelly = (μ − r) ÷ σ²',
            'Growth = r + f(μ − r) − f²σ² ÷ {{two}}'
          ] }
        ] },
        { recap: [
          'The worst days depend on the shape of the tails.',
          'Sizing depends on an average no one knows.'
        ] }
      ]
    }
  ],

  tool: { name: 'fattail', intro: 'Type a daily spread, a holding and a fall; then an average return, a safe rate and a yearly spread. It works out value at risk and expected shortfall in both models, how often the fall comes, and the Kelly fraction.' },

  practice: [
    { q: 'What is the normal VaR at 95% on {{pos|gbp}} with a {{sd|pct1}} daily spread?', answer: 'v95gbp', explain: '{{pos|gbp}} × {{z95|dec6}} × {{sd|pct1}} = {{v95gbp}}.' },
    { q: 'What is the normal expected shortfall at 95%?', answer: 'es95', explain: '{{sd|pct1}} × {{dens95}} ÷ {{tail95|pct0}} = {{es95}}.' },
    { q: 'What is the fat-tailed model\'s VaR at 99%?', answer: 't99', explain: '{{q99|dec4}} × {{scale}} = {{t99}}.' },
    { q: 'If μ is {{muLow|pct0}}, what is the Kelly fraction?', answer: 'kellyLow', explain: '({{muLow|pct0}} − {{r|pct0}}) ÷ ({{vol|dec2}} × {{vol|dec2}}) = {{kellyLow}}.' },
    { q: 'Half the Kelly fraction gives, of the extra growth over the safe rate:', options: ['half', 'three quarters', 'all of it'], answer: 'three quarters', explain: 'Full Kelly: {{extra}} more than the safe rate; half: {{extraHalf}}.' },
    { q: 'With the same spread, a fat-tailed model\'s VaR at 95% is:', options: ['higher than the normal curve\'s', 'lower than the normal curve\'s', 'the same'], answer: 'lower than the normal curve\'s', explain: '{{t95}} against {{v95}}: more of the chance sits in the extremes.' }
  ]
};
