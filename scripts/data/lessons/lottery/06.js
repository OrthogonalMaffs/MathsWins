/* Lottery Maths, Module 6: Powerball.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/lottery/module-6/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * Sources, cited in the page: the UK Powerball licence under section 6 of the
 * National Lottery etc. Act 1993 (July 2026): £4 a line, 5 from 69 plus 1 from
 * 26, Match 5 £1 million and Match 2 £8 fixed, the shares of sales to the other
 * tiers (the jackpot's at 80p = $1), a 41.2% average payout. The jackpot is
 * paid over 30 years with no lump sum (reported at launch, July 2026). The US
 * Powerball annuity's payments rise 5% a year; the module uses 5% as an
 * illustration for the rising case, and 4% as an illustrative rate.
 */
'use strict';

var inputs = {
  n1: 69, k: 5, n2: 26, price: 4,
  // Lotto, from Modules 1 and 2
  lottoLines: 45057474, lottoPrice: 2, two: 2,
  // Shares of UK sales to the shared tiers (licence)
  sJack: 0.136, s4p: 0.014, s4: 0.008, s3p: 0.009, s3: 0.023, s2p: 0.011, s1p: 0.042, s0p: 0.078,
  // Fixed UK prizes
  p5: 1000000, p2: 8,
  licencePayout: 0.412,
  // A jackpot paid over 30 years
  headline: 100000000, payments: 30, step: 0.05, rate: 0.04,
  whole: 1, million: 1000000
};

var results = {
  a1: { is: 'n1 - 1', as: 'int' }, a2: { is: 'n1 - 2', as: 'int' }, a3: { is: 'n1 - 3', as: 'int' }, a4: { is: 'n1 - 4', as: 'int' },
  k1: { is: 'k - 1', as: 'int' }, k2: { is: 'k - 2', as: 'int' }, k3: { is: 'k - 3', as: 'int' }, k4: { is: 'k - 4', as: 'int' },
  mainLines: { is: 'n1 * a1 * a2 * a3 * a4 / (k * k1 * k2 * k3 * k4)', as: 'count' },
  allLines:  { is: 'mainLines * n2', as: 'count' },
  // Tiers: lines matching j main numbers, with the Powerball (× 1) or without (× 25)
  rest: { is: 'n1 - k', as: 'int' },
  other: { is: 'n2 - 1', as: 'int' },
  w5:  { is: 'other', as: 'count' },
  w4p: { is: 'k * rest', as: 'count' },
  w4:  { is: 'w4p * other', as: 'count' },
  w3p: { is: '(k * k1 / 2) * (rest * (rest - 1) / 2)', as: 'count' },
  w3:  { is: 'w3p * other', as: 'count' },
  w2p: { is: '(k * k1 / 2) * (rest * (rest - 1) * (rest - 2) / 6)', as: 'count' },
  w2:  { is: 'w2p * other', as: 'count' },
  w1p: { is: 'k * (rest * (rest - 1) * (rest - 2) * (rest - 3) / 24)', as: 'count' },
  w0p: { is: 'rest * (rest - 1) * (rest - 2) * (rest - 3) * (rest - 4) / 120', as: 'count' },
  o5:  { is: 'allLines / w5', as: 'countRound' },
  o4p: { is: 'allLines / w4p', as: 'countRound' },
  o4:  { is: 'allLines / w4', as: 'countRound' },
  o3p: { is: 'allLines / w3p', as: 'countRound' },
  o3:  { is: 'allLines / w3', as: 'dec1' },
  o2p: { is: 'allLines / w2p', as: 'dec1' },
  o1p: { is: 'allLines / w1p', as: 'dec1' },
  o0p: { is: 'allLines / w0p', as: 'dec1' },
  o2:  { is: 'allLines / w2', as: 'dec1' },
  // A line's value
  shared:   { is: 'sJack + s4p + s4 + s3p + s3 + s2p + s1p + s0p', as: 'pct1' },
  sharedV:  { is: 'shared * price', as: 'gbp4' },
  v5:       { is: 'p5 * w5 / allLines', as: 'gbp4' },
  v2:       { is: 'p2 * w2 / allLines', as: 'gbp4' },
  value:    { is: 'sharedV + v5 + v2', as: 'gbpAbs', sign: 'positive' },
  loss:     { is: 'price - value', as: 'gbpAbs', sign: 'positive' },
  edge:     { is: 'loss / price', as: 'pct0' },
  payout:   { is: 'value / price', as: 'pct1' },
  // The jackpot, per pound
  pbPerPound:    { is: 'allLines * price', as: 'count' },
  lottoPerPound: { is: 'lottoLines / two * lottoPrice', as: 'count' },
  times:         { is: 'pbPerPound / lottoPerPound', as: 'countRound' },
  // £100m over 30 years
  each:    { is: 'headline / payments', as: 'gbpRound' },
  pvLevelM: { is: 'each * (whole - exp(0 - payments * ln(whole + rate))) / rate * (whole + rate) / million', as: 'dec1' },
  first:   { is: 'headline * step / (exp(payments * ln(whole + step)) - whole)', as: 'gbpRound' },
  last:    { is: 'first * exp((payments - whole) * ln(whole + step))', as: 'gbpRound' },
  ratio:   { is: '(whole + step) / (whole + rate)', as: 'dec3' },
  pvRiseM: { is: 'first * (exp(payments * ln(ratio)) - whole) / (ratio - whole) / million', as: 'dec1' },
  firstM:  { is: 'first / million', as: 'dec2' },
  lastM:   { is: 'last / million', as: 'dec2' }
};

module.exports = {
  course: 'lottery',
  module: 6,
  title: 'Powerball',
  sub: 'Two drums, the biggest jackpots on sale in the UK, and what a jackpot paid over thirty years is worth in today\'s money.',
  description: 'UK Powerball: the odds from two drums, what a £4 line is worth, the jackpot per pound against Lotto, and what a 30-year jackpot is worth today.',
  next: 'That is the end of the course. Its formula cards together are a summary of everything it has covered.',

  inputs: inputs,
  results: results,

  problem: [
    'Since July 2026 the National Lottery has sold Powerball, the American game, at {{price|gbp}} a line. Its jackpots run to hundreds of millions, paid over 30 years.',
    'What are the odds? What is a {{price|gbp}} line worth, and how does that compare with Lotto? And what is a "£100 million" jackpot paid over 30 years really worth?',
    'By the end of this module you\'ll work out all three. (The answers are in section 4.)'
  ],
  one: 'Two drums multiply the odds, the bigger jackpot buys a far smaller chance per pound, and money paid over thirty years is worth well under its headline today.',
  outcomes: [
    'Count the lines of a two-drum game and work out the odds of each prize.',
    'Work out what a Powerball line is worth from its prizes and shares of sales.',
    'Compare the jackpot chance per pound with Lotto\'s.',
    'Work out what a jackpot paid in yearly instalments is worth today.'
  ],
  why: 'Powerball sells on the size of its jackpot. The maths puts that number in proportion: the chance of winning it, what a line is worth, and what the money is worth when it arrives over thirty years.',

  sections: [
    {
      title: 'Two drums',
      body: [
        'A Powerball line is {{k}} numbers from 1 to {{n1}}, drawn from one drum, plus one Powerball from 1 to {{n2}}, drawn from a second. Count each drum as in Module 1, then multiply: any main set goes with any Powerball.',
        { box: 'example', tag: 'Worked example: the jackpot', body: [
          { mb: [
            'Main numbers:',
            '  {{n1}} × {{a1}} × {{a2}} × {{a3}} × {{a4}}',
            '  ÷ ({{k}} × {{k1}} × {{k2}} × {{k3}} × {{k4}})',
            '= {{mainLines}}',
            'Lines: {{mainLines}} × {{n2}}',
            '= <span class="hl">{{allLines}}</span>'
          ] },
          { pln: 'There are {{allLines}} Powerball lines, so the jackpot is 1 in {{allLines}}: more than six times as unlikely as the Lotto jackpot in one round.' }
        ] },
        'Every other tier works the same way: count the lines that match j main numbers, then multiply by 1 if the Powerball matches as well, or by the {{other}} other Powerballs if it doesn\'t.',
        { table: {
          head: ['Tier', 'Lines', '1 in', 'Prize'],
          numeric: [1, 2],
          rows: [
            ['Match 5 + Powerball', '{{whole|count}}', '{{allLines}}', 'Jackpot ({{sJack|pct1}} of sales)'],
            ['Match 5', '{{w5}}', '{{o5}}', '{{p5|gbp}}'],
            ['Match 4 + Powerball', '{{w4p}}', '{{o4p}}', '{{s4p|pct1}} of sales, shared'],
            ['Match 4', '{{w4}}', '{{o4}}', '{{s4|pct1}} of sales, shared'],
            ['Match 3 + Powerball', '{{w3p}}', '{{o3p}}', '{{s3p|pct1}} of sales, shared'],
            ['Match 3', '{{w3}}', '{{o3}}', '{{s3|pct1}} of sales, shared'],
            ['Match 2 + Powerball', '{{w2p}}', '{{o2p}}', '{{s2p|pct1}} of sales, shared'],
            ['Match 2', '{{w2}}', '{{o2}}', '{{p2|gbp}}'],
            ['Match 1 + Powerball', '{{w1p}}', '{{o1p}}', '{{s1p|pct1}} of sales, shared'],
            ['Powerball only', '{{w0p}}', '{{o0p}}', '{{s0p|pct1}} of sales, shared']
          ]
        } },
        { pln: 'Two UK prizes are fixed: {{p5|gbp}} for Match 5 and {{p2|gbp}} for Match 2. The others are a share of UK sales, divided equally between the lines that win them, so they change from draw to draw. Published odds sometimes round up, so you may see 1 in 913,130 for Match 4 + Powerball where the exact figure is just over {{o4p}}.' },
        { recap: [
          'Two drums: multiply the counts. {{mainLines}} × {{n2}} = {{allLines}}.',
          'Each tier: lines matching j main numbers × (1 with the Powerball, or {{other}} without).'
        ] }
      ]
    },
    {
      title: 'What a line is worth',
      body: [
        'Use Module 2\'s method. The shared tiers pay out their shares of sales in the end, so a line gets those shares of its {{price|gbp}}; the two fixed prizes are worth prize × lines ÷ every line.',
        { box: 'example', tag: 'Worked example: a £4 line', body: [
          { mb: [
            'Shared tiers: {{shared}} × {{price|gbp}}',
            '= {{sharedV}}',
            'Match 5:',
            '  {{p5|gbp}} × {{w5}} ÷ {{allLines}}',
            '= {{v5}}',
            'Match 2:',
            '  {{p2|gbp}} × {{w2}} ÷ {{allLines}}',
            '= {{v2}}',
            'Value: {{sharedV}} + {{v5}} + {{v2}}',
            '= <span class="hl">{{value}}</span>'
          ] },
          { pln: 'A {{price|gbp}} Powerball line is worth about {{value}} and loses about {{loss}} on average: an edge of about {{edge}}, against Lotto\'s 55%. That is {{payout}} of the price. The licence gives the average payout as {{licencePayout|pct1}}; it publishes the shares rounded to one decimal place, which is enough to account for the small difference.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'Powerball\'s jackpot is far bigger than Lotto\'s, so surely a line is better value?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> The jackpot is bigger because many more people, in the US and the UK, pay into it, not because a line gets more of it. A UK line puts {{sJack|pct1}} of its price towards the jackpot and is worth about {{value}} for {{price|gbp}}, a smaller share than a Lotto line\'s.'
          ] } }
        ] },
        'Compare the chance of a jackpot per pound spent. A Lotto line costs {{lottoPrice|gbp}} and has about two chances in {{lottoLines|count}}; a Powerball line costs {{price|gbp}} and has one in {{allLines}}.',
        { mb: [
          'Lotto, per £1: {{whole}} in {{lottoPerPound}}',
          'Powerball, per £1:',
          '  {{allLines}} × {{price|gbp}}',
          '= {{whole}} in {{pbPerPound}}'
        ] },
        { pln: 'Pound for pound, the Powerball jackpot is about {{times}} times less likely than Lotto\'s.' },
        { recap: [
          'A Powerball line is worth about {{value}}: an edge of about {{edge}}.',
          'Per pound, its jackpot is about {{times}} times less likely than Lotto\'s.'
        ] }
      ]
    },
    {
      title: 'A jackpot paid over 30 years',
      body: [
        'A UK Powerball jackpot isn\'t paid as a lump sum: it is paid over {{payments}} years. Lotto pays its jackpot all at once.',
        { term: '<dfn>Present value</dfn>: what money paid in the future is worth today. If money held today can grow at a rate r a year, a payment k years away is worth the payment ÷ (1 + r)<sup>k</sup> now, because that is what you would need today to have it then.' },
        { box: 'example', tag: 'Worked example: £100 million in 30 equal payments', body: [
          { mb: [
            'Each: {{headline|gbp}} ÷ {{payments}}',
            '= {{each}}',
            'Worth today, at {{rate|pct0}} a year:',
            '  each payment ÷ ({{whole}} + rate)ᵏ, added',
            '= about £<span class="hl">{{pvLevelM}}</span> million'
          ] },
          { pln: 'Thirty payments of {{each}}, the first now and the last in 29 years, are worth about £{{pvLevelM}} million today at {{rate|pct0}} a year, not £100 million.' }
        ] },
        'The US Powerball annuity\'s payments rise by 5% a year, so later payments are bigger. Using that as an illustration:',
        { box: 'example', tag: 'Worked example: payments rising 5% a year', body: [
          { mb: [
            'First payment: £{{firstM}} million',
            'Last payment: £{{lastM}} million',
            'Worth today, at {{rate|pct0}} a year:',
            '= about £<span class="hl">{{pvRiseM}}</span> million'
          ] },
          { pln: 'When the payments rise, more of the money arrives later, so it is worth less today: about £{{pvRiseM}} million of the £100 million headline.' }
        ] },
        { box: 'think', body: [
          '"Money in thirty years is worth about a third of money now at four per cent. Spread evenly, the whole thing averages out at about sixty per cent. Back-loaded, nearer half."'
        ] },
        { recap: [
          'Present value: a payment k years away is worth payment ÷ (1 + r)ᵏ today.',
          '£100 million over 30 years at {{rate|pct0}}: about £{{pvLevelM}} million in equal payments, about £{{pvRiseM}} million rising 5% a year.',
          'The rate is an illustration: what money held today could earn.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Jackpot: {{whole}} in {{allLines}}',
            'A {{price|gbp}} line is worth {{value}}',
            '£100m, rising, worth today:',
            '  about £{{pvRiseM}} million'
          ] },
          { pln: 'The jackpot is 1 in {{allLines}}. A {{price|gbp}} line is worth about {{value}}, an edge of about {{edge}}, and per pound its jackpot is about {{times}} times less likely than Lotto\'s. A "£100 million" jackpot paid over 30 years is worth something like £{{pvRiseM}} million to £{{pvLevelM}} million today.' }
        ] },
        'Sources: UK Powerball licence under section 6 of the National Lottery etc. Act 1993 (July 2026): prices, prizes and shares of sales (the jackpot\'s at 80p to the dollar), {{licencePayout|pct1}} average payout. Jackpot paid over 30 years, as reported at the UK launch in July 2026.',
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'How many lines match five main numbers but not the Powerball?',
              verdict: '{{w5}}.',
              a: 'All {{k}} main numbers match in one way; the Powerball can be any of the {{other}} that weren\'t drawn: {{w5}} lines.',
              think: '"One main set, twenty-five wrong Powerballs."'
            },
            {
              q: 'The shared tiers get {{shared}} of sales. What are they worth to a {{price|gbp}} line?',
              verdict: '{{sharedV}}.',
              a: '{{shared}} × {{price|gbp}} = {{sharedV}}.',
              think: '"About a third of four pounds."'
            },
            {
              q: 'Thirty equal payments add up to {{headline|gbp}}. How much is each?',
              verdict: '{{each}}.',
              a: '{{headline|gbp}} ÷ {{payments}} = {{each}}.',
              think: '"A hundred million over thirty years: three and a third million a year."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'adding the drums: {{mainLines}} + {{n2}} lines.', right: 'any main set goes with any Powerball, so multiply: {{allLines}}.' },
            { wrong: 'a bigger jackpot means better value.', right: 'a line is worth about {{value}} for {{price|gbp}}; the jackpot is big because more people pay into it.' },
            { wrong: 'a £100 million jackpot is worth £100 million.', right: 'paid over 30 years, it is worth about £{{pvRiseM}} million to £{{pvLevelM}} million today at {{rate|pct0}}.' },
            { wrong: 'comparing jackpot odds per line.', right: 'compare per pound: Powerball\'s is about {{times}} times less likely than Lotto\'s.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Two drums: C(n, k) × m',
            'Powerball: {{mainLines}} × {{n2}}',
            '  = {{allLines}}',
            'Value: shares × price',
            '  + fixed prizes × lines ÷ all lines',
            'Present value of a payment',
            '  k years away: ÷ ({{whole}} + r)ᵏ'
          ] }
        ] },
        { recap: [
          'Powerball\'s jackpot is 1 in {{allLines}}: two drums multiply.',
          'A {{price|gbp}} line is worth about {{value}}, an edge of about {{edge}}.',
          'A jackpot paid over 30 years is worth well under its headline today.'
        ] }
      ]
    }
  ],

  tool: { name: 'annuity', intro: 'Type a headline jackpot, the number of yearly payments, how much each rises and a rate, and see the first and last payments and what they are worth today.' },

  practice: [
    { q: 'How many ways are there to choose {{k}} main numbers from {{n1}}?', answer: 'mainLines', explain: '{{n1}} × {{a1}} × {{a2}} × {{a3}} × {{a4}} ÷ ({{k}} × {{k1}} × {{k2}} × {{k3}} × {{k4}}) = {{mainLines}}.' },
    { q: 'How many Powerball lines are there?', answer: 'allLines', explain: '{{mainLines}} × {{n2}} = {{allLines}}.' },
    { q: 'How many lines match four main numbers and the Powerball?', answer: 'w4p', explain: '{{k}} ways to choose the four, {{rest}} ways for the fifth number, and the Powerball must match: {{k}} × {{rest}} = {{w4p}}.' },
    { q: 'What is the Match 2 prize worth to a line ({{p2|gbp}}, {{w2}} lines out of {{allLines}})? Answer in pounds to four places.', answer: 'v2', explain: '{{p2|gbp}} × {{w2}} ÷ {{allLines}} = {{v2}}.' },
    { q: 'A line is worth {{value}}. What is the edge?', answer: 'edge', explain: 'It loses about {{loss}} of its {{price|gbp}} on average, which is {{edge}} of the price.' },
    { q: 'Thirty equal payments add up to {{headline|gbp}}. How much is each?', answer: 'each', explain: '{{headline|gbp}} ÷ {{payments}} = {{each}}.' },
    { q: 'Is a jackpot paid over 30 years worth its headline today?', options: ['Yes', 'No, it is worth less', 'It is worth more'], answer: 'No, it is worth less', explain: 'Later payments are worth less today: £100 million over 30 years is about £{{pvLevelM}} million in equal payments at {{rate|pct0}}.' }
  ]
};
