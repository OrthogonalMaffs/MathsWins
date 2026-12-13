/* Options, Module 5: delta.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/options/module-5/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * Rewritten from the old in-page Module 5 (13 Dec 2026), on Module 4's
 * example (S £100, K £100, three months, 4%, 20%). Kept: delta as the change
 * in the price per £1 of share price and as the hedge ratio, N(d₁) for a call
 * and N(d₁) − 1 for a put, how delta changes with the strike and with time,
 * a sold call hedged with shares and rebalanced, and that deltas add up.
 * Corrected:
 *  - delta is not "the approximate chance of finishing in the money": the
 *    risk-neutral chance is N(d₂), which differs from N(d₁) (here 52.0%
 *    against 56.0%), and neither is a real-world forecast;
 *  - a long at-the-money straddle's delta is not nought: with interest above
 *    nought N(d₁) is above a half, so call delta + put delta = 2N(d₁) − 1,
 *    here 0.1192 (the old table had 0.50 + (−0.50) = 0.00);
 *  - the old figures "might jump from 0.50 to 0.70", "barely shifts from 0.50
 *    to 0.53", "maybe 0.60" and the market-maker profit story are replaced by
 *    deltas the formula works out.
 * Dropped: "the most important Greek", and the claims about how market
 * makers make money. Every figure is worked by the builder's own formulas;
 * scripts/test-options-engine.js checks those in engineChecks against the
 * options engine.
 */
'use strict';

function d1Of(S, K, r, v, T) { return '((ln(' + S + ' / ' + K + ') + (' + r + ' + ' + v + ' * ' + v + ' / two) * ' + T + ') / (' + v + ' * sqrt(' + T + ')))'; }
function callOf(S, K, r, v, T) {
  var d1 = d1Of(S, K, r, v, T);
  return S + ' * phi(' + d1 + ') - ' + K + ' * exp(none - ' + r + ' * ' + T + ') * phi(' + d1 + ' - ' + v + ' * sqrt(' + T + '))';
}
function deltaOf(S, K, r, v, T) { return 'phi(' + d1Of(S, K, r, v, T) + ')'; }

var inputs = {
  price: 100, strike: 100, years: 0.25, rate: 0.04, vol: 0.20, whole: 1, two: 2, none: 0,
  options: 1000, perContract: 100, moveBig: 5,
  month: 0.083333333333, year: 1,
  k80: 80, k90: 90, k110: 110, k120: 120
};

var results = {
  d1: { is: d1Of('price', 'strike', 'rate', 'vol', 'years'), as: 'dec4' },
  d2: { is: 'd1 - vol * sqrt(years)', as: 'dec4' },
  delta: { is: 'phi(d1)', as: 'dec4' },
  putDelta: { is: 'delta - whole', as: 'dec4' },
  n2: { is: 'phi(d2)', as: 'dec4' },
  call6: { is: callOf('price', 'strike', 'rate', 'vol', 'years'), as: 'dec6' },
  priceUp: { is: 'price + whole', as: 'gbp' },
  priceDown: { is: 'price - whole', as: 'gbp' },
  priceBig: { is: 'price + moveBig', as: 'gbp' },
  callUp6: { is: callOf('priceUp', 'strike', 'rate', 'vol', 'years'), as: 'dec6' },
  callDown6: { is: callOf('priceDown', 'strike', 'rate', 'vol', 'years'), as: 'dec6' },
  callBig6: { is: callOf('priceBig', 'strike', 'rate', 'vol', 'years'), as: 'dec6' },
  estUp: { is: 'delta * whole', as: 'gbp4' },
  riseUp: { is: 'callUp6 - call6', as: 'gbp4' },
  fallDown: { is: 'call6 - callDown6', as: 'gbp4' },
  estBig: { is: 'delta * moveBig', as: 'gbpAbs', sign: 'positive' },
  riseBig: { is: 'callBig6 - call6', as: 'gbpAbs', sign: 'positive' },
  gapBig: { is: 'riseBig - estBig', as: 'gbpAbs', sign: 'positive' },
  // The hedge of one sold call: hold delta shares.
  lossUp: { is: 'riseUp - estUp', as: 'gbp4', sign: 'positive' },
  lossDown: { is: 'estUp - fallDown', as: 'gbp4', sign: 'positive' },
  hedge: { is: 'options * delta', as: 'dec1' },
  lossUpAll: { is: 'options * lossUp', as: 'gbpAbs', sign: 'positive' },
  lossDownAll: { is: 'options * lossDown', as: 'gbpAbs', sign: 'positive' },
  deltaDown: { is: deltaOf('priceDown', 'strike', 'rate', 'vol', 'years'), as: 'dec4' },
  deltaUp: { is: deltaOf('priceUp', 'strike', 'rate', 'vol', 'years'), as: 'dec4' },
  hedgeDown: { is: 'options * deltaDown', as: 'dec1' },
  sellShares: { is: 'hedge - hedgeDown', as: 'dec1', sign: 'positive' },
  contracts: { is: 'options / perContract', as: 'int' },
  // Positions.
  covered: { is: 'whole - delta', as: 'dec4' },
  straddle: { is: 'delta + putDelta', as: 'dec4' },
  // Delta across strikes, a month and a year from expiry.
  m80: { is: deltaOf('price', 'k80', 'rate', 'vol', 'month'), as: 'dec4' },
  m90: { is: deltaOf('price', 'k90', 'rate', 'vol', 'month'), as: 'dec4' },
  m100: { is: deltaOf('price', 'strike', 'rate', 'vol', 'month'), as: 'dec4' },
  m110: { is: deltaOf('price', 'k110', 'rate', 'vol', 'month'), as: 'dec4' },
  m120: { is: deltaOf('price', 'k120', 'rate', 'vol', 'month'), as: 'dec4' },
  y80: { is: deltaOf('price', 'k80', 'rate', 'vol', 'year'), as: 'dec4' },
  y90: { is: deltaOf('price', 'k90', 'rate', 'vol', 'year'), as: 'dec4' },
  y100: { is: deltaOf('price', 'strike', 'rate', 'vol', 'year'), as: 'dec4' },
  y110: { is: deltaOf('price', 'k110', 'rate', 'vol', 'year'), as: 'dec4' },
  y120: { is: deltaOf('price', 'k120', 'rate', 'vol', 'year'), as: 'dec4' }
};

module.exports = {
  course: 'options',
  module: 5,
  title: 'Delta and hedging',
  sub: 'How far an option\'s price moves with the share, how many shares hedge it, how delta changes with the strike and with time, and what delta is not.',
  description: 'Delta: how far an option\'s price moves with the share, hedging a sold call with shares, how delta changes, and why it is not a chance.',
  next: 'Module 6 takes the other four Greeks: gamma, which measures how fast delta changes, then theta, vega and rho.',

  inputs: inputs,
  results: results,

  engineChecks: [
    { name: 'delta', greek: 'delta', args: ['call', 'price', 'strike', 'rate', 'vol', 'years'] },
    { name: 'putDelta', greek: 'delta', args: ['put', 'price', 'strike', 'rate', 'vol', 'years'] },
    { name: 'deltaDown', greek: 'delta', args: ['call', 'priceDown', 'strike', 'rate', 'vol', 'years'] },
    { name: 'm110', greek: 'delta', args: ['call', 'price', 'k110', 'rate', 'vol', 'month'] },
    { name: 'y80', greek: 'delta', args: ['call', 'price', 'k80', 'rate', 'vol', 'year'] },
    { name: 'callUp6', greek: 'price', args: ['call', 'priceUp', 'strike', 'rate', 'vol', 'years'] },
    { name: 'callBig6', greek: 'price', args: ['call', 'priceBig', 'strike', 'rate', 'vol', 'years'] }
  ],

  problem: [
    'A trader sells {{options|count}} of Module 4\'s calls ({{contracts}} contracts of {{perContract}}): share {{price|gbp}}, strike {{strike|gbp}}, three months, volatility {{vol|pct0}}, interest {{rate|pct0}}. They want a small move in the share, either way, to leave them where they are.',
    'How many shares should they hold? What happens to them if the share then rises {{whole|gbp}}, or falls {{whole|gbp}}? And if it falls, how many shares should they sell?',
    'By the end of this module you\'ll be able to work it out. (The answers are in section 4.)'
  ],
  one: 'Delta is how much an option\'s price moves for each pound the share moves, N(d₁) for a call; holding delta shares for each call sold cancels small moves, but not big ones, and delta is not the chance the option pays.',
  outcomes: [
    'Work out a call\'s and a put\'s delta, and use it to estimate a price change.',
    'Hedge a sold option with shares, and say what a move does to the hedge.',
    'Explain how delta changes with the strike and with time to expiry.',
    'Add the deltas of a position, and say why delta is not a chance.'
  ],
  why: 'Delta turns an option into an equivalent number of shares. That is how anyone holding options measures how much a move in the share will cost or make them, and how they hedge it.',

  sections: [
    {
      title: 'What delta measures',
      body: [
        { term: '<dfn>Delta</dfn>: how much an option\'s price changes for each £1 the share price changes, for small changes. In the Black-Scholes model a call\'s delta is N(d₁) and a put\'s is N(d₁) − 1.' },
        'Module 4\'s call had d₁ = {{d1}}.',
        { box: 'example', tag: 'Worked example: delta and a £1 move', body: [
          { mb: [
            'Call delta: N({{d1}}) = {{delta}}',
            'Put delta: {{delta}} − {{whole}} = {{putDelta}}',
            'Estimate for a rise of {{whole|gbp}}:',
            '  {{delta}} × {{whole|gbp}} = {{estUp}}',
            'Call at {{priceUp|gbp}}, by Module 4:',
            '  £{{callUp6}}; at {{price|gbp}}, £{{call6}}',
            'Rise: £{{callUp6}} − £{{call6}}',
            '= <span class="hl">{{riseUp}}</span>'
          ] },
          { pln: 'Delta estimates that a {{whole|gbp}} rise lifts the call by {{estUp}}; the formula, worked again at {{priceUp|gbp}}, gives {{riseUp}}. The put\'s delta is negative: it loses about {{putDelta}} of a pound for each pound the share rises.' }
        ] },
        { box: 'think', body: [
          '"Delta is shares\' worth: this call moves like {{delta}} of a share, for now."'
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'The call\'s delta is {{delta}}. Does it have a {{delta|pct2}} chance of finishing in the money?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> The risk-neutral chance of finishing in the money is N(d₂), {{n2}}, not N(d₁). Neither is a forecast of what the share will do. Delta is a rate of change: pounds of option per pound of share.'
          ] } }
        ] },
        { recap: [
          'Call delta = N(d₁); put delta = N(d₁) − 1.',
          'Change in price ≈ delta × change in share price.',
          'Delta is not the chance of ending in the money.'
        ] }
      ]
    },
    {
      title: 'How delta changes',
      body: [
        'Delta depends on where the share is against the strike and on the time left. The table works the call\'s delta with the share at {{price|gbp}} for five strikes, a month and a year from expiry.',
        { table: {
          head: ['Strike', 'A month', 'A year'],
          numeric: [1, 2],
          rows: [
            ['{{k80|gbp}}', '{{m80}}', '{{y80}}'],
            ['{{k90|gbp}}', '{{m90}}', '{{y90}}'],
            ['{{strike|gbp}}', '{{m100}}', '{{y100}}'],
            ['{{k110|gbp}}', '{{m110}}', '{{y110}}'],
            ['{{k120|gbp}}', '{{m120}}', '{{y120}}']
          ]
        } },
        { pln: 'Deep in the money delta is close to 1 and far out of the money close to nought. A month from expiry delta goes from {{m90}} to {{m110}} across a {{k90|gbp}} to {{k110|gbp}} strike; a year out the change is gentler, from {{y90}} to {{y110}}, because there is time for the share to move either way.' },
        { box: 'trap', tag: 'Trap question', body: [
          'Delta is {{delta}}. Will a {{moveBig|gbp}} rise in the share lift the call by {{delta}} × {{moveBig|gbp}} = {{estBig}}?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No, by more.</strong> The formula gives {{riseBig}} at {{priceBig|gbp}}, {{gapBig}} more, because delta itself rises as the share rises. Delta is accurate for small moves only; how fast it changes is gamma, in Module 6.'
          ] } }
        ] },
        { recap: [
          'Delta runs from nought (far out of the money) to 1 (deep in).',
          'Near expiry it changes sharply around the strike.',
          'For big moves delta alone underestimates the change.'
        ] }
      ]
    },
    {
      title: 'Hedging with delta',
      body: [
        { term: '<dfn>Delta hedge</dfn>: holding shares so that the position\'s total delta is nought, so a small move in the share leaves its value where it was.' },
        'Someone who sells a call has delta −{{delta}} on it: they lose when the share rises. Holding {{delta}} of a share for each call sold cancels that.',
        { box: 'example', tag: 'Worked example: one sold call, hedged', body: [
          { mb: [
            'Share up {{whole|gbp}}: shares gain {{estUp}}',
            'Call rises {{riseUp}}, a loss',
            'Lost: £{{riseUp|dec6}} − £{{estUp|dec6}}',
            '= <span class="hl">{{lossUp}}</span>',
            'Share down {{whole|gbp}}: shares lose {{estUp}}',
            'Call falls: £{{call6}} − £{{callDown6}}',
            '= {{fallDown}}, a gain',
            'Lost: £{{estUp|dec6}} − £{{fallDown|dec6}}',
            '= <span class="hl">{{lossDown}}</span>'
          ] },
          { pln: 'The hedge leaves almost nothing either way, but a little is lost on both moves, {{lossUp}} and {{lossDown}} a call: the call moves more than the shares on the way up and less on the way down. On {{options|count}} calls, holding {{hedge}} shares, that is {{lossUpAll}} after a {{whole|gbp}} rise and {{lossDownAll}} after a {{whole|gbp}} fall.' }
        ] },
        'After a move, delta is different, so the hedge is out of date. If the share falls to {{priceDown|gbp}}, delta falls to {{deltaDown}}.',
        { box: 'example', tag: 'Worked example: rebalancing', body: [
          { mb: [
            'Shares now: {{options|count}} × {{delta|dec6}}',
            '= {{hedge}}',
            'Shares needed:',
            '  {{options|count}} × {{deltaDown|dec6}}',
            '= {{hedgeDown}}',
            'Sell: {{options|count}} × ({{delta|dec6}}',
            '  − {{deltaDown|dec6}}) = {{sellShares}}'
          ] },
          { pln: 'At {{priceDown|gbp}} the {{options|count}} calls are worth {{hedgeDown}} shares\' worth of delta, so the hedger sells {{sellShares}} shares. Rebalancing again and again as the share moves is called dynamic hedging; each trade costs a spread.' }
        ] },
        { wonder: {
          title: 'Why does the hedge lose on both moves?',
          body: [
            'Because the seller is short an option whose delta rises as the share rises and falls as it falls. A position whose delta works against it in both directions loses on any large move and gains only as time passes, when nothing happens. Module 6 measures both sides: gamma and theta.'
          ]
        } },
        { recap: [
          'Hedge: hold delta shares per option sold.',
          'Small moves then barely matter; large ones still do.',
          'Delta changes with the share, so the hedge must be redone.'
        ] }
      ]
    },
    {
      title: 'Positions, and putting it together',
      body: [
        'Deltas add up. A share has delta 1, so a share held against a sold call, a covered call, has delta 1 − {{delta}}; a bought call and a bought put at the same strike, a straddle, has the call\'s delta plus the put\'s.',
        { box: 'example', tag: 'Worked example: two positions', body: [
          { mb: [
            'Covered call: {{whole}} − {{delta}} = {{covered}}',
            'Straddle: {{delta|dec6}}',
            '  + ({{putDelta|dec6}})',
            '= <span class="hl">{{straddle}}</span>'
          ] },
          { pln: 'The covered call moves like {{covered}} of a share. The at-the-money straddle is not quite delta-neutral: {{straddle}}, because with interest above nought N(d₁) is above a half.' }
        ] },
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Hold: {{options|count}} × {{delta|dec6}}',
            '= {{hedge}}',
            'Up {{whole|gbp}}, lost a call:',
            '  £{{riseUp|dec6}} − £{{estUp|dec6}}',
            '= {{lossUp}}',
            'Down {{whole|gbp}}, lost a call:',
            '  £{{estUp|dec6}} − £{{fallDown|dec6}}',
            '= {{lossDown}}',
            'Sell: {{options|count}} × ({{delta|dec6}}',
            '  − {{deltaDown|dec6}}) = {{sellShares}}'
          ] },
          { pln: 'The trader holds {{hedge}} shares. A {{whole|gbp}} rise costs them {{lossUpAll}} in all and a {{whole|gbp}} fall {{lossDownAll}}: small, but a loss both ways. After the fall they sell {{sellShares}} shares to be hedged again.' }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'A call has delta {{delta}}. Roughly how much does it rise if the share rises {{whole|gbp}}?',
              verdict: '{{estUp}}.',
              a: '{{delta}} × {{whole|gbp}} = {{estUp}}; the formula gives {{riseUp}}.',
              think: '"Delta pounds per pound."'
            },
            {
              q: 'What is the put\'s delta, with the call\'s at {{delta}}?',
              verdict: '{{putDelta}}.',
              a: '{{delta}} − {{whole}} = {{putDelta}}.',
              think: '"Call delta minus one."'
            },
            {
              q: 'Is a call with delta {{delta}} in the money {{delta|pct2}} of the time?',
              verdict: 'No.',
              a: 'Delta is a rate of change. The risk-neutral chance is N(d₂), {{n2}}, and the real one is unknown.',
              think: '"Delta is not a chance."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'delta is the chance of finishing in the money.', right: 'it is N(d₁); the risk-neutral chance is N(d₂), {{n2}}.' },
            { wrong: 'delta × a big move gives the change.', right: 'a {{moveBig|gbp}} rise gives {{riseBig}}, not {{estBig}}.' },
            { wrong: 'an at-the-money straddle has delta nought.', right: 'here it is {{straddle}}.' },
            { wrong: 'a delta hedge, once set, stays right.', right: 'after a {{whole|gbp}} fall, sell {{sellShares}} shares.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Call delta = N(d₁)',
            'Put delta = N(d₁) − {{whole}}',
            'Change ≈ delta × change in share',
            'Hedge = options sold × delta',
            'Position delta = sum of deltas'
          ] }
        ] },
        { recap: [
          'Delta is the share-equivalent of an option.',
          'Hedging cancels small moves, not big ones.',
          'Deltas add across a position.'
        ] }
      ]
    }
  ],

  tool: { name: 'optdelta', intro: 'Type an option and a move in the share. It works out delta, the estimate from delta, the change the formula gives, and the shares that hedge a number of options.' },

  practice: [
    { q: 'What is the call\'s delta?', answer: 'delta', explain: 'N({{d1}}) = {{delta}}.' },
    { q: 'What is the put\'s delta?', answer: 'putDelta', explain: '{{delta}} − {{whole}} = {{putDelta}}.' },
    { q: 'How many shares hedge {{options|count}} sold calls?', answer: 'hedge', explain: '{{options|count}} × {{delta|dec6}} = {{hedge}}.' },
    { q: 'After the share falls to {{priceDown|gbp}}, how many shares does the hedger sell?', answer: 'sellShares', explain: '{{options|count}} × ({{delta|dec6}} − {{deltaDown|dec6}}) = {{sellShares}}: {{hedge}} shares held, {{hedgeDown}} needed.' },
    { q: 'What is the delta of a covered call?', answer: 'covered', explain: '{{whole}} − {{delta}} = {{covered}}.' },
    { q: 'A month from expiry, compared with a year, delta around the strike changes:', options: ['more sharply', 'less sharply', 'the same'], answer: 'more sharply', explain: 'A month out: {{m90}} to {{m110}} between the {{k90|gbp}} and {{k110|gbp}} strikes; a year out: {{y90}} to {{y110}}.' }
  ]
};
