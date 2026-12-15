/* Mortgage maths, Module 4: overpaying.
 *
 * Content only. scripts/build-lessons.js turns this into
 * everyday/mortgages/module-4/index.html (a free series). £200,000 at a supposed
 * 5% over 25 years, with a fixed extra amount paid each month.
 *
 * Rebuilt 15 Dec 2026 from the hand-written page. Corrected: at 4.5% its
 * overpayment savings were wrong (£200 a month saves about £36,281 and clears the
 * loan about 73 months early, not £23,275 and 4 years 5 months; £50 saves about
 * £11,534, not £6,800); its "doubling from £100 to £200 nearly doubles the
 * saving" is false at these figures. Dropped: the "47% return… guaranteed,
 * tax-free, and risk-free" framing (it compares interest saved with money that
 * also repaid the loan), "Most UK fixed-rate mortgages allow overpayments of up
 * to 10%" (unsourced; the module says the limit is in the mortgage offer), and
 * "two takeaway coffees". The months to clear the loan come from the closed form
 * n = ln(P ÷ (P − interest)) ÷ ln(1 + monthly rate), the part month counted as a fraction.
 */
'use strict';

var inputs = {
  loan: 200000, a: 0.05, years: 25, twelve: 12, whole: 1, over: 200, o50: 50, o100: 100, o500: 500
};

function months(extra) {
  return 'ln((M + ' + extra + ') / (M + ' + extra + ' - interest1)) / ln(whole + a / twelve)';
}

var results = {
  n: { is: 'years * twelve', as: 'count' },
  interest1: { is: 'loan * a / twelve', as: 'gbpAbs', sign: 'positive' },
  F: { is: 'exp(n * ln(whole + a / twelve))', as: 'dec6' },
  M: { is: 'pence(interest1 * F / (F - whole))', as: 'gbpAbs', sign: 'positive' },
  base: { is: 'n * M - loan', as: 'gbpAbs', sign: 'positive' },
  Mo: { is: 'M + over', as: 'gbpAbs', sign: 'positive' },
  left: { is: 'Mo - interest1', as: 'gbp4', sign: 'positive' },
  ratio: { is: 'Mo / left', as: 'dec6' },
  mOver: { is: 'ln(ratio) / ln(whole + a / twelve)', as: 'dec6' },
  intOver: { is: 'mOver * Mo - loan', as: 'gbpRound', sign: 'positive' },
  saved: { is: 'base - intOver', as: 'gbpRound', sign: 'positive' },
  monthsSaved: { is: 'n - mOver', as: 'dec1', sign: 'positive' },
  yearsSaved: { is: 'monthsSaved / twelve', as: 'dec1', sign: 'positive' },
  m50: { is: months('o50'), as: 'dec1' },
  s50: { is: 'base - (' + months('o50') + ') * (M + o50) + loan', as: 'gbpRound', sign: 'positive' },
  m100: { is: months('o100'), as: 'dec1' },
  s100: { is: 'base - (' + months('o100') + ') * (M + o100) + loan', as: 'gbpRound', sign: 'positive' },
  m500: { is: months('o500'), as: 'dec1' },
  s500: { is: 'base - (' + months('o500') + ') * (M + o500) + loan', as: 'gbpRound', sign: 'positive' },
  savedRound: { is: 'saved', as: 'gbpRound', sign: 'positive' },
  twice100: { is: 's100 * (over / o100)', as: 'gbpRound', sign: 'positive' }
};

module.exports = {
  course: 'mortgages',
  module: 4,
  title: 'Overpaying',
  sub: 'What paying a fixed amount more than the mortgage payment each month does to the term and to the interest, and why each extra pound saves less than the one before.',
  description: '£200,000 at a supposed 5% over 25 years with £50 to £500 a month overpaid: how many months sooner it is cleared, and the interest saved.',
  next: 'Module 5 lets the rate change: trackers, the rate a deal reverts to when it ends, and what a change does to the payment.',

  inputs: inputs,
  results: results,

  problem: [
    'On the {{loan|gbp}} mortgage from Module 1, paying {{M}} a month, you pay {{over|gbp}} a month more from the start.',
    'How much sooner is the loan cleared, and how much interest does that save?',
    'By the end of this module you\'ll be able to work it out. (The answer is in section 2.)'
  ],
  one: 'Every pound overpaid comes straight off what is owed, so no interest is charged on it again; the earlier it is paid, the more months of interest it avoids.',
  outcomes: [
    'Work out how many months a loan takes to clear at a higher payment.',
    'Work out the interest an overpayment saves.',
    'Explain why doubling an overpayment saves less than twice as much.'
  ],
  why: 'An overpayment changes both how long the debt lasts and what it costs, and the arithmetic is often quoted wrongly in both directions.',

  sections: [
    {
      title: 'Where an overpayment goes',
      body: [
        'In this module the loan is {{loan|gbp}} at a supposed {{a|pct0}} a year, fixed, over {{years}} years, with the same extra amount paid every month from the first, and the lender shortening the term rather than lowering the payment. Many deals limit how much extra can be paid each year without an early repayment charge; the limit is in the mortgage offer.',
        { term: 'An <dfn>overpayment</dfn> is money paid on top of the monthly payment. All of it repays the loan, because the month\'s interest is already covered by the payment.' },
        { box: 'example', tag: 'Worked example: the first month', body: [
          { mb: [
            'Paying: {{M}} + {{over|gbp}} = {{Mo}}',
            'After interest:',
            '  {{Mo}} − {{interest1|gbp4}} = {{left}}'
          ] },
          { pln: 'With {{Mo}} paid, {{left}} of it repays the loan in the first month, against {{M}} − {{interest1}} without the overpayment. Next month\'s interest is charged on less, and so on.' }
        ] },
        { recap: [
          'An overpayment repays the loan in full.',
          'It saves the interest that would have been charged on it for the rest of the term.'
        ] }
      ]
    },
    {
      title: 'Months sooner, interest saved',
      body: [
        'The months a loan takes to clear at a payment follow from one formula: ln(payment ÷ (payment − first month\'s interest)) ÷ ln(one + the monthly rate). A part month at the end is counted as a fraction.',
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Ratio: {{Mo}} ÷ {{left}}',
            '  = {{ratio}}',
            'Months: ln(ratio) ÷ ln({{whole}} + {{a|pct0}} ÷ {{twelve}})',
            'Months: {{mOver}}',
            'Sooner: {{n|count}} − {{mOver}}',
            '  = <span class="hl">{{monthsSaved}}</span>'
          ] },
          { pln: 'At {{Mo}} a month the loan clears in {{mOver|dec1}} months, {{monthsSaved}} months ({{yearsSaved}} years) sooner. The interest, months × payment − loan, falls from {{base}} to about {{intOver}}: about {{saved}} saved.' }
        ] },
        { box: 'think', body: [
          '"The overpayment doesn\'t earn anything: it stops interest being charged. The pounds I pay in the first year would have had interest charged on them for years; the ones near the end, for a month or two."'
        ] },
        { recap: [
          '{{over|gbp}} a month here clears the loan {{yearsSaved}} years sooner.',
          'It saves about {{savedRound}} of interest.'
        ] }
      ]
    },
    {
      title: 'More is not proportionally more',
      body: [
        { table: {
          head: ['Overpaid a month', 'Months to clear', 'Interest saved'],
          numeric: [1, 2],
          rows: [
            ['{{o50|gbp}}', '{{m50}}', '{{s50}}'],
            ['{{o100|gbp}}', '{{m100}}', '{{s100}}'],
            ['{{over|gbp}}', '{{mOver|dec1}}', '{{savedRound}}'],
            ['{{o500|gbp}}', '{{m500}}', '{{s500}}']
          ]
        } },
        { box: 'trap', tag: 'Trap question', body: [
          'Overpaying {{o100|gbp}} a month saves {{s100}}. Does overpaying {{over|gbp}} save twice that?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: it saves {{savedRound}}, less than {{twice100}}.</strong> The bigger overpayment clears the loan sooner, so there are fewer months left for each extra pound to save interest in.'
          ] } }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'With {{over|gbp}} overpaid, how much of the first payment repays the loan?',
              verdict: '{{left}}.',
              a: '{{Mo}} − {{interest1|gbp4}} = {{left}}.',
              think: '"The interest is the same; everything else repays."'
            },
            {
              q: 'How many months sooner is the loan cleared?',
              verdict: '{{monthsSaved}}.',
              a: '{{n|count}} − {{mOver}} = {{monthsSaved}}.',
              think: '"Months at the old payment, less months at the new."'
            },
            {
              q: 'How much interest does {{over|gbp}} a month save?',
              verdict: 'About {{savedRound}}.',
              a: 'Interest falls from {{base}} to about {{intOver}}.',
              think: '"Interest before, less interest after."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'calling the interest saved a return on the overpayment.', right: 'the overpayment also repaid the loan; it saved {{savedRound}} of interest, it didn\'t earn it.' },
            { wrong: 'expecting twice the overpayment to save twice the interest.', right: '{{over|gbp}} saves {{savedRound}}, not {{twice100}}.' },
            { wrong: 'overpaying without reading the deal\'s limit.', right: 'above it, an early repayment charge can apply.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Months = ln(P ÷ (P − interest))',
            '  ÷ ln(one + rate ÷ twelve)',
            'P: the payment with the overpayment',
            'Interest = months × P − loan',
            'Saved = old interest − new interest'
          ] }
        ] },
        { recap: [
          'Each extra pound overpaid saves less than the one before.',
          'Early overpayments save the most interest.'
        ] }
      ]
    }
  ],

  practice: [
    { q: 'What is paid each month with {{over|gbp}} overpaid?', answer: 'Mo', explain: '{{M}} + {{over|gbp}} = {{Mo}}.' },
    { q: 'How many months does the loan take to clear at {{Mo}} a month?', answer: 'mOver', explain: 'ln({{ratio}}) ÷ ln of one plus the monthly rate gives {{mOver}} months.' },
    { q: 'How many months sooner is the loan cleared?', answer: 'monthsSaved', explain: '{{n|count}} − {{mOver}} = {{monthsSaved}}.' },
    { q: 'About how much interest does the overpayment save?', answer: 'saved', explain: 'Months × payment − loan: the interest falls from {{base}} to about {{intOver}}, a saving of about {{saved}}.' },
    { q: 'When does a pound overpaid save the most interest?', options: ['Early in the term', 'Late in the term', 'It makes no difference'], answer: 'Early in the term', explain: 'A pound repaid early would otherwise have had interest charged on it for the most months.' }
  ]
};
