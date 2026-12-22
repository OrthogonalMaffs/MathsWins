/* Borrowing maths, Module 3: balance transfers and 0% cards.
 *
 * Content only. scripts/build-lessons.js turns this into
 * everyday/borrowing/module-3/index.html (a free series:
 * .claude/rules/lesson-standard.md, "Free series").
 *
 * Written 22 Dec 2026 (Q78). Every figure is invented: a £4,800 balance on a
 * card charging 22.9% APR, moved to a card at 0% for 24 months for a fee of 3%
 * of the balance, and a 24.9% APR when the 0% ends. What the old card would
 * still be owed is the engine's balanceAfter(), checked in
 * scripts/test-money-engine.js. Paying only the minimum is Compound interest
 * Module 2; this module links to it and does not repeat it.
 */
'use strict';

var inputs = {
  bal: 4800, apr: 0.229, share: 0.03, m: 24, twelve: 12, whole: 1, two: 2,
  low: 150, after: 0.249, small: 500
};

var results = {
  fee: { is: 'bal * share', as: 'gbpAbs', sign: 'positive' },
  owe: { is: 'bal + fee', as: 'gbpAbs', sign: 'positive' },
  pay: { is: 'pence(owe / m)', as: 'gbpAbs', sign: 'positive' },
  i: { is: 'exp(ln(whole + apr) / twelve) - whole', as: 'pct3' },
  first: { is: 'bal * i', as: 'gbpAbs', sign: 'positive' },
  G: { is: 'exp(two * ln(whole + apr))', as: 'dec6' },
  S: { is: '(G - whole) / i', as: 'dec6' },
  balG: { is: 'pence(bal * G)', as: 'gbpAbs', sign: 'positive' },
  payG: { is: 'pence(pay * S)', as: 'gbpAbs', sign: 'positive' },
  left: { is: 'balG - payG', as: 'gbpAbs', sign: 'positive' },
  paid: { is: 'pay * m', as: 'gbpAbs', sign: 'positive' },
  oldInt: { is: 'paid + left - bal', as: 'gbpAbs', sign: 'positive' },
  saving: { is: 'oldInt - fee', as: 'gbpAbs', sign: 'positive' },
  lowPaid: { is: 'low * m', as: 'gbpAbs', sign: 'positive' },
  leftEnd: { is: 'owe - lowPaid', as: 'gbpAbs', sign: 'positive' },
  i3: { is: 'exp(ln(whole + after) / twelve) - whole', as: 'pct3' },
  int3: { is: 'leftEnd * i3', as: 'gbpAbs', sign: 'positive' },
  smallFee: { is: 'small * share', as: 'gbpAbs', sign: 'positive' },
  smallInt: { is: 'small * i', as: 'gbpAbs', sign: 'positive' },
  smallLoss: { is: 'smallFee - smallInt', as: 'gbpAbs', sign: 'positive' }
};

module.exports = {
  course: 'borrowing',
  module: 3,
  title: 'Balance transfers',
  sub: 'What a balance transfer fee buys against the interest it saves, the payment that clears the balance before 0% ends, and what is left if you pay less.',
  description: 'Balance transfer maths: a 3% fee against a 22.9% card\'s interest, the payment that clears it within 0%, and what paying less leaves.',
  next: 'Module 4 turns to overdrafts: interest by the day, and what a few weeks overdrawn costs against a card.',

  inputs: inputs,
  results: results,

  problem: [
    'You owe {{bal|gbp}} on a card charging {{apr|pct1}} APR. Another card offers 0% for {{m}} months on a balance moved to it, for a fee of {{share|pct0}} of the balance.',
    'Is the fee worth paying, what must you pay each month to clear the balance before the 0% ends, and what is left if you pay less?',
    'By the end of this module you\'ll be able to work out all three. (The answers are in sections 1 and 2.)'
  ],
  one: 'A transfer fee is paid at once on the whole balance and saves the interest the old card would have charged, so it pays when the balance is large and the time is long; at 0%, the balance divided by the months is the payment that clears it.',
  outcomes: [
    'Work out a balance transfer fee from its share of the balance.',
    'Work out the interest the old card would charge over the same months, and compare.',
    'Work out the monthly payment that clears a balance within a 0% period.',
    'Work out what is left when the 0% ends if you pay less.'
  ],
  why: 'A 0% offer is not free: the fee is charged at once, and the interest starts again on whatever is left when the offer ends. Whether it saves money is a sum you can do before you apply.',

  sections: [
    {
      title: 'The fee against the interest',
      body: [
        { term: 'A <dfn>balance transfer</dfn> moves what you owe on one card to another, usually at a low or 0% rate for a set number of months. A <dfn>transfer fee</dfn> is charged for it: a share of the balance moved, added to what you owe on the new card.' },
        'In this module every rate, fee and balance is invented, and no card is named or recommended. We assume nothing new is spent on either card, the payment is the same every month, and the old card\'s APR is the yearly rate it charges, compounded monthly.',
        { box: 'example', tag: 'Worked example: the fee and the new payment', body: [
          { mb: [
            'Fee: {{bal|gbp}} × {{share|pct0}} = {{fee}}',
            'Owed on the new card:',
            '  {{bal|gbp}} + {{fee}} = {{owe}}',
            'To clear in {{m}} months:',
            '  {{owe}} ÷ {{m}} = <span class="hl">{{pay}}</span>'
          ] },
          { pln: 'The fee is {{fee}}, so you owe {{owe}} at 0%. {{pay}} a month clears it in {{m}} months, rounded to the penny.' }
        ] },
        'To compare, pay the same {{pay}} a month on the old card for the same {{m}} months, and see what is left and what it cost. What is owed is worked as for a loan (<a href="/everyday/borrowing/module-2/">Module 2</a>): the balance grown, less each payment grown.',
        { box: 'example', tag: 'Worked example: the old card over {{m}} months', body: [
          { mb: [
            'Monthly rate: {{i}}',
            'Growth over {{two}} years:',
            '  ({{whole}} + {{apr|pct1}}) to the power {{two}}',
            'Growth: {{G}}',
            'Each £1 a month, grown:',
            '  ({{G}} − {{whole}}) ÷ monthly rate',
            'Per £1: {{S}}',
            'Balance grown: {{bal|gbp}} × {{G}}',
            '  = {{balG}}',
            'Payments grown: {{pay}} × {{S}}',
            '  = {{payG}}',
            'Still owed: {{balG}} − {{payG}}',
            '  = {{left}}',
            'Paid: {{pay}} × {{m}} = {{paid}}',
            'Interest:',
            '  {{paid}} + {{left}} − {{bal|gbp}}',
            '  = {{oldInt}}',
            'Fee saves: {{oldInt}} − {{fee}}',
            '  = <span class="hl">{{saving}}</span>'
          ] },
          { pln: 'Paying {{pay}} a month on the old card leaves {{left}} still owed after {{m}} months, and costs {{oldInt}} in interest. The {{fee}} fee saves {{saving}}.' }
        ] },
        { wonder: {
          title: 'Why is what is still owed the same as the saving?',
          body: [
            'Still owed, {{left}}, is the balance plus the interest, less what you paid. The saving, {{saving}}, is the interest less the fee. Take the saving from what is still owed and the interest cancels: what is left is the balance plus the fee, less what you paid, which is what you owe on the new card less your payments.',
            'The payment was set to clear what you owe on the new card, so the two figures match whenever the payments add up to it exactly. When the payment has to be rounded to the penny, they differ by the few pence the payments miss it by.'
          ]
        } },
        { box: 'trap', tag: 'Trap question', body: [
          'You owe {{small|gbp}} and will clear it next month. Is a {{share|pct0}} transfer fee worth it to save a month\'s interest at {{apr|pct1}}?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> The fee is {{small|gbp}} × {{share|pct0}} = {{smallFee}}; a month\'s interest is {{small|gbp}} × {{i}} = {{smallInt}}. The fee costs {{smallLoss}} more than it saves: on a small balance, or a short time, it can.'
          ] } }
        ] },
        { recap: [
          'The fee is a share of the balance, paid at once.',
          'Here it costs {{fee}} and saves {{oldInt}} of interest: {{saving}} better off.'
        ] }
      ]
    },
    {
      title: 'When the 0% ends',
      body: [
        'At 0% nothing is added, so the balance falls by exactly what you pay. Pay less than {{pay}} and some of it is still owed when the offer ends, when the card\'s own rate starts.',
        { box: 'example', tag: 'Worked example: paying {{low|gbp}} a month', body: [
          { mb: [
            'Paid at 0%: {{low|gbp}} × {{m}} = {{lowPaid}}',
            'Left: {{owe}} − {{lowPaid}}',
            '  = <span class="hl">{{leftEnd}}</span>',
            'At {{after|pct1}} APR, monthly: {{i3}}',
            'First month\'s interest:',
            '  {{leftEnd}} × monthly rate',
            '  = {{int3}}'
          ] },
          { pln: 'Paying {{low|gbp}} a month leaves {{leftEnd}} when the 0% ends. At the card\'s own rate, the first month adds {{int3}} of interest, and it keeps adding until the balance is cleared.' }
        ] },
        { box: 'think', body: [
          '"At 0% the sum is plain division: what I owe, over the months I have. Anything I pay below that is still there when the offer ends, and then it costs interest again."'
        ] },
        { wonder: {
          title: 'What if I only pay the minimum?',
          body: [
            'Then the balance falls far more slowly. How long a minimum payment takes to clear a card, and what it costs, is worked in <a href="/everyday/compound-interest/module-2/">Compound interest &amp; debt, Module 2</a>.'
          ]
        } },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What is a {{share|pct0}} fee on {{bal|gbp}}?',
              verdict: '{{fee}}.',
              a: '{{bal|gbp}} × {{share|pct0}} = {{fee}}.',
              think: '"A share of the balance moved."'
            },
            {
              q: 'What monthly payment clears {{owe}} in {{m}} months at 0%?',
              verdict: '{{pay}}.',
              a: '{{owe}} ÷ {{m}} = {{pay}}.',
              think: '"No interest, so the balance over the months."'
            },
            {
              q: 'Paying {{low|gbp}} a month, what is left when the {{m}} months end?',
              verdict: '{{leftEnd}}.',
              a: '{{low|gbp}} × {{m}} = {{lowPaid}}, and {{owe}} − {{lowPaid}} = {{leftEnd}}.',
              think: '"What I owe, less what I paid."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'treating a 0% offer as free.', right: 'the fee is paid at once: {{fee}} here.' },
            { wrong: 'paying what feels affordable without checking the end date.', right: 'divide what you owe by the months: {{pay}} clears it; {{low|gbp}} leaves {{leftEnd}}.' },
            { wrong: 'moving a small balance you will soon clear.', right: 'compare the fee with the interest it saves; on {{small|gbp}} for a month the fee costs more.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Fee = balance × fee share',
            'Owed = balance + fee',
            'Clears in time = owed ÷ months',
            'Left at the end =',
            '  owed − payment × months',
            'Worth it if the old card\'s',
            '  interest is more than the fee'
          ] }
        ] },
        { recap: [
          'At 0%, owed ÷ months is the payment that clears it.',
          'Pay less, and what is left starts costing interest again.'
        ] }
      ]
    }
  ],

  practice: [
    { q: 'What is the transfer fee on {{bal|gbp}} at {{share|pct0}}?', answer: 'fee', explain: '{{bal|gbp}} × {{share|pct0}} = {{fee}}.' },
    { q: 'What monthly payment clears {{owe}} within {{m}} months at 0%?', answer: 'pay', explain: '{{owe}} ÷ {{m}} = {{pay}}, to the penny.' },
    { q: 'Paying {{pay}} a month on the old card, how much would still be owed after {{m}} months?', answer: 'left', explain: '{{bal|gbp}} × {{G}} = {{balG}}; {{pay}} × {{S}} = {{payG}}; {{balG}} − {{payG}} = {{left}}.' },
    { q: 'How much interest does the old card charge over those {{m}} months?', answer: 'oldInt', explain: '{{paid}} + {{left}} − {{bal|gbp}} = {{oldInt}}.' },
    { q: 'Paying {{low|gbp}} a month on the 0% card, what is left when the offer ends?', answer: 'leftEnd', explain: '{{low|gbp}} × {{m}} = {{lowPaid}}, and {{owe}} − {{lowPaid}} = {{leftEnd}}.' },
    { q: 'When can a transfer fee cost more than it saves?', options: ['On a small balance or a short time', 'Only on a large balance', 'Never, at 0%'], answer: 'On a small balance or a short time', explain: 'The fee is a share of the balance, charged at once; the interest saved grows with the time. On {{small|gbp}} for a month the fee is {{smallFee}} and the interest {{smallInt}}.' }
  ]
};
