/* Compound interest & debt, Module 2: paying the minimum.
 *
 * Content only. scripts/build-lessons.js turns this into
 * everyday/compound-interest/module-2/index.html (a free series). The balance
 * and the card's monthly rate are the example's own, stated as suppositions.
 *
 * Rebuilt 15 Dec 2026 from the hand-written page. The legal floor for a credit
 * card minimum is now worked: at least the interest, fees and charges plus 1% of
 * the balance (FCA, CONC 6.7.5R; FCA Credit Card Market Study, interim report
 * annex 2, 2015; FCA research note on helping credit card users repay: "or £5,
 * whichever is larger"). Paying exactly that floor, the balance falls by 1% a
 * month, so the module can work it in closed form. Dropped as unsourced: "most
 * UK credit cards… 2–3%", "the design is deliberate", the "28 years, £4,800"
 * figures (on the old 2.5% assumption, not checked), and "Never pay the minimum"
 * (advice). The old page divided an APR by 12 for the monthly rate; this module
 * gives the monthly rate directly (Module 3 explains the difference).
 */
'use strict';

var inputs = {
  bal: 3000, r: 0.016, one: 0.01, floor: 5, whole: 1, twelve: 12, hundred: 100, fixed: 100
};

var results = {
  int1: { is: 'bal * r', as: 'gbpAbs', sign: 'positive' },
  cap1: { is: 'bal * one', as: 'gbpAbs', sign: 'positive' },
  min1: { is: 'int1 + cap1', as: 'gbpAbs', sign: 'positive' },
  ratio: { is: 'r / one', as: 'dec1' },
  left100: { is: 'bal * exp(hundred * ln(whole - one))', as: 'gbpRound', sign: 'positive' },
  floorBal: { is: 'floor / one', as: 'gbp' },
  repaidToFloor: { is: 'bal - floorBal', as: 'gbp', sign: 'positive' },
  kF: { is: 'ln(floorBal / bal) / ln(whole - one)', as: 'dec1' },
  yF: { is: 'kF / twelve', as: 'dec1' },
  intToFloor: { is: 'repaidToFloor * r / one', as: 'gbpAbs', sign: 'positive' },
  nFixed: { is: 'ln(fixed / (fixed - int1)) / ln(whole + r)', as: 'dec6' },
  yFixed: { is: 'nFixed / twelve', as: 'dec1' },
  intFixed: { is: 'nFixed * fixed - bal', as: 'gbpRound', sign: 'positive' }
};

module.exports = {
  course: 'compound-interest',
  module: 2,
  title: 'The minimum',
  sub: 'How a credit card\'s minimum payment is set, why paying only the minimum makes the balance fall so slowly, and what a fixed payment does instead.',
  description: 'A £3,000 card balance at a supposed 1.6% a month: the legal minimum payment, how slowly it clears the debt, and what a fixed £100 a month does instead.',
  next: 'Module 3 looks at how a card\'s yearly rate and its monthly rate are related, and what an APR includes.',

  inputs: inputs,
  results: results,

  problem: [
    'You owe {{bal|gbp}} on a credit card charging {{r|pct1}} a month, and you pay exactly the minimum the rules allow each month, with no new spending.',
    'How long until less than {{floorBal}} is owed, and how much interest is paid by then?',
    'By the end of this module you\'ll be able to work it out. (The answer is in section 2.)'
  ],
  one: 'A minimum payment of the interest plus 1% of the balance repays only 1% of what is owed each month, so the balance shrinks by a fixed share, ever more slowly in pounds.',
  outcomes: [
    'Work out a month\'s interest and the minimum payment on a card balance.',
    'Work out what is still owed after paying the minimum for some months.',
    'Work out the interest paid while paying the minimum.',
    'Compare that with a fixed monthly payment.'
  ],
  why: 'Paying the minimum keeps an account in order, but it is set to clear the debt very slowly; knowing what it costs lets you compare it with any other payment you could make.',

  sections: [
    {
      title: 'The minimum payment',
      body: [
        'In this module the balance and the card\'s monthly rate are suppositions, with no fees and no new spending.',
        { term: 'A card\'s <dfn>minimum payment</dfn> must cover at least the month\'s interest, fees and charges plus {{one|pct0}} of the balance, or {{floor|gbp}} if that is more (Financial Conduct Authority). A card may set its minimum higher.' },
        { box: 'example', tag: 'Worked example: the first month', body: [
          { mb: [
            'Interest: {{bal|gbp}} × {{r|pct1}} = {{int1}}',
            'Repaid: {{bal|gbp}} × {{one|pct0}} = {{cap1}}',
            'Minimum: {{int1}} + {{cap1}}',
            '  = <span class="hl">{{min1}}</span>'
          ] },
          { pln: 'Of the {{min1}} minimum, {{int1}} is interest and only {{cap1}} repays the debt.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'Each minimum repays {{one|pct0}} of the balance. So is the debt cleared after {{hundred}} months?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> It is {{one|pct0}} of a balance that keeps shrinking, so each month repays fewer pounds. After {{hundred}} months about {{left100}} is still owed.'
          ] } }
        ] },
        { recap: [
          'The legal minimum is interest + {{one|pct0}} of the balance.',
          'It repays a share of the balance, not a fixed amount.'
        ] }
      ]
    },
    {
      title: 'How slowly it falls',
      body: [
        'Paying exactly that minimum, the balance falls by {{one|pct0}} a month, and each month\'s interest is {{ratio}} times the pounds repaid that month.',
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Floor reached at:',
            '  {{floor|gbp}} ÷ {{one|pct0}} = {{floorBal}}',
            'Months: ln({{floorBal}} ÷ {{bal|gbp}}) ÷ ln({{whole}} − {{one|pct0}})',
            'Months: {{kF}}',
            'In years: {{kF}} ÷ {{twelve}} = {{yF}}',
            'Repaid by then: {{bal|gbp}} − {{floorBal}}',
            '  = {{repaidToFloor}}',
            'Interest:',
            '  {{repaidToFloor}} × {{r|pct1}} ÷ {{one|pct0}}',
            '  = <span class="hl">{{intToFloor}}</span>'
          ] },
          { pln: 'It takes {{kF}} months, {{yF}} years, for the balance to fall to {{floorBal}}, where the {{floor|gbp}} floor starts to apply. By then {{repaidToFloor}} has been repaid and {{intToFloor}} paid in interest, and {{floorBal}} is still owed.' }
        ] },
        { box: 'think', body: [
          '"Every month the interest is {{r|pct1}} of the balance and the repayment is {{one|pct0}} of it. So whatever is repaid, {{ratio}} times as much goes on interest alongside it."'
        ] },
        { recap: [
          'At the legal minimum, interest is {{ratio}} times the pounds repaid here.',
          'Reaching {{floorBal}} takes {{yF}} years.'
        ] }
      ]
    },
    {
      title: 'A fixed payment instead',
      body: [
        'A payment that stays the same while the balance falls repays more each month, not less. The months it takes follow from the same formula as a mortgage (Mortgage maths, Module 4).',
        { box: 'example', tag: 'Worked example: £100 a month', body: [
          { mb: [
            'Months:',
            '  ln({{fixed|gbp}} ÷ ({{fixed|gbp}} − {{int1}}))',
            '  ÷ ln({{whole}} + {{r|pct1}})',
            'Months: {{nFixed}}',
            'Interest: {{nFixed}} × {{fixed|gbp}} − {{bal|gbp}}',
            '  = <span class="hl">{{intFixed}}</span>'
          ] },
          { pln: 'Paying {{fixed|gbp}} a month, the whole {{bal|gbp}} is cleared in {{nFixed}} months, about {{yFixed}} years, with about {{intFixed}} of interest in all.' }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What is the first month\'s interest on {{bal|gbp}} at {{r|pct1}} a month?',
              verdict: '{{int1}}.',
              a: '{{bal|gbp}} × {{r|pct1}} = {{int1}}.',
              think: '"The month\'s rate times the balance."'
            },
            {
              q: 'What is the first minimum payment?',
              verdict: '{{min1}}.',
              a: '{{int1}} + {{cap1}} = {{min1}}.',
              think: '"Interest, plus one per cent of the balance."'
            },
            {
              q: 'Paying the minimum, how much interest is paid while {{repaidToFloor}} is repaid?',
              verdict: '{{intToFloor}}.',
              a: '{{repaidToFloor}} × {{r|pct1}} ÷ {{one|pct0}} = {{intToFloor}}.',
              think: '"Interest is the same multiple of each month\'s repayment."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'thinking the minimum repays a fixed amount.', right: 'it repays {{one|pct0}} of a shrinking balance: {{cap1}} at first, less after.' },
            { wrong: 'thinking {{one|pct0}} a month clears a debt in {{hundred}} months.', right: 'about {{left100}} is still owed then.' },
            { wrong: 'comparing payments by the first month alone.', right: 'compare the interest in all: {{intToFloor}} to reach {{floorBal}}, against about {{intFixed}} to clear it at {{fixed|gbp}}.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Interest = balance × monthly rate',
            'Minimum = interest + one per cent',
            '  of the balance',
            'At the minimum: interest paid',
            '  = repaid × monthly rate',
            '  ÷ one per cent',
            'Months at a fixed payment P:',
            '  ln(P ÷ (P − interest))',
            '  ÷ ln(one + monthly rate)'
          ] }
        ] },
        { recap: [
          'A fixed payment clears the debt in months, not decades.',
          'It also costs a fraction of the interest.'
        ] }
      ]
    }
  ],

  practice: [
    { q: 'What is the first minimum payment on {{bal|gbp}} at {{r|pct1}} a month?', answer: 'min1', explain: '{{int1}} + {{cap1}} = {{min1}}.' },
    { q: 'Paying the minimum, how many months until {{floorBal}} is owed?', answer: 'kF', explain: 'ln({{floorBal}} ÷ {{bal|gbp}}) ÷ ln({{whole}} − {{one|pct0}}) gives {{kF}} months.' },
    { q: 'And how much interest is paid by then?', answer: 'intToFloor', explain: '{{repaidToFloor}} × {{r|pct1}} ÷ {{one|pct0}} = {{intToFloor}}.' },
    { q: 'At a fixed {{fixed|gbp}} a month, how many months to clear the {{bal|gbp}}?', answer: 'nFixed', explain: 'ln({{fixed|gbp}} ÷ ({{fixed|gbp}} − {{int1}})) ÷ ln({{whole}} + {{r|pct1}}) gives {{nFixed}} months.' },
    { q: 'As the balance falls, what happens to the minimum payment?', options: ['It falls', 'It rises', 'It stays the same'], answer: 'It falls', explain: 'It is the interest plus a share of the balance, and both shrink as the balance does.' }
  ]
};
