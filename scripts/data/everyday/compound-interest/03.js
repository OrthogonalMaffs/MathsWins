/* Compound interest & debt, Module 3: yearly and monthly rates.
 *
 * Content only. scripts/build-lessons.js turns this into
 * everyday/compound-interest/module-3/index.html (a free series). The rates are
 * the example's own, stated as suppositions.
 *
 * Rebuilt 15 Dec 2026 from the hand-written page. The old page took a 21.9% APR,
 * divided it by 12 for a monthly rate, compounded that back to 24.2%, and said
 * the APR "understates the true cost". That treats the APR as a rate that
 * leaves compounding out. A yearly rate can be quoted either way, so the module
 * teaches both conversions. Which kind a UK APR is was settled on 17 Dec 2026,
 * from a card statement (its yearly rate is the monthly rate compounded) and the
 * FCA Handbook, CONC App 1.2, whose APR equation discounts over intervals in
 * years: a UK APR is an effective rate, and section 3 says so. Kept as fact:
 * an APR includes compulsory fees as well as interest, but not charges such as
 * late-payment fees (Lloyds Bank, Halifax, Bank of Scotland: What is APR?).
 * Dropped as unsourced: the "£3,000 four ways" table (its balance transfer fee
 * and loan rate were invented without saying so), and "the cheapest option by far".
 */
'use strict';

var inputs = {
  m: 0.015, twelve: 12, whole: 1, q: 0.219, debt: 1000,
  mS: 0.025
};

var results = {
  nominal: { is: 'm * twelve', as: 'pct1' },
  eff: { is: 'exp(twelve * ln(whole + m)) - whole', as: 'pct1' },
  mNom: { is: 'q / twelve', as: 'pct3' },
  mEff: { is: 'exp(ln(whole + q) / twelve) - whole', as: 'pct3' },
  yearNom: { is: 'debt * (exp(twelve * ln(whole + q / twelve)) - whole)', as: 'gbpAbs', sign: 'positive' },
  yearEff: { is: 'debt * q', as: 'gbpAbs', sign: 'positive' },
  gapYear: { is: 'yearNom - yearEff', as: 'gbpAbs', sign: 'positive' },
  aprS: { is: 'exp(twelve * ln(whole + mS)) - whole', as: 'pct1' },
  nomS: { is: 'mS * twelve', as: 'pct1' }
};

module.exports = {
  course: 'compound-interest',
  module: 3,
  title: 'Rates a year',
  sub: 'How a monthly rate and a yearly rate are related, the two ways a yearly rate can be quoted, and what an APR includes.',
  description: 'A monthly rate as a yearly rate two ways: times twelve, or compounded. What 1.5% a month is in a year, and what an APR includes and leaves out.',
  next: 'Module 4 gives a quick way to see how long compounding takes to double money, or a debt: the Rule of 72.',

  inputs: inputs,
  results: results,

  problem: [
    'A card charges {{m|pct1}} a month on what you owe. Someone says that is {{nominal}} a year.',
    'If nothing is paid for a year, what share of the balance is added in interest?',
    'By the end of this module you\'ll be able to work it out. (The answer is in section 1.)'
  ],
  one: 'A monthly rate times twelve leaves out interest on interest; compounding it twelve times gives the share a balance really grows by in a year.',
  outcomes: [
    'Turn a monthly rate into a yearly rate, both ways.',
    'Turn a yearly rate into a monthly rate, both ways.',
    'Say what an APR includes and what it leaves out.'
  ],
  why: 'Rates are quoted monthly on statements and yearly in adverts. Converting one wrongly understates or overstates what a debt costs.',

  sections: [
    {
      title: 'Monthly to yearly',
      body: [
        'In this module the rates are suppositions, and no payments are made during the year.',
        { term: 'A <dfn>nominal rate</dfn> is a monthly rate times twelve. An <dfn>effective rate</dfn> is what a balance really grows by in a year when the monthly rate is compounded twelve times.' },
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Nominal: {{m|pct1}} × {{twelve}} = {{nominal}}',
            'Effective:',
            '  ({{whole}} + {{m|pct1}}) to the power {{twelve}}, less one',
            'Effective: <span class="hl">{{eff}}</span>'
          ] },
          { pln: 'Twelve months of {{m|pct1}} is {{nominal}} if you just add them, but each month\'s interest is charged on the last month\'s interest too, so the balance grows by {{eff}} in a year.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'Is {{m|pct1}} a month the same as {{nominal}} a year?',
          { details: { summary: 'Show the answer', body: [
            '<strong>Only as a nominal rate.</strong> Left unpaid, the balance grows by {{eff}}, not {{nominal}}.'
          ] } }
        ] },
        { recap: [
          'Nominal = monthly × twelve.',
          'Effective = (one + monthly) to the power twelve, less one.'
        ] }
      ]
    },
    {
      title: 'Yearly to monthly',
      body: [
        'A yearly rate can mean either. The yearly rate a UK card or loan quotes is the effective kind (section 3). Turned back into a monthly rate, the two give different answers.',
        { box: 'example', tag: 'Worked example: a yearly rate of {{q|pct1}}', body: [
          { mb: [
            'As nominal: {{q|pct1}} ÷ {{twelve}} = {{mNom}}',
            'As effective:',
            '  ({{whole}} + {{q|pct1}}) to the power',
            '  one twelfth, less one',
            'Monthly: {{mEff}}'
          ] },
          { pln: 'If {{q|pct1}} is a nominal rate, the card charges {{mNom}} a month. If it is an effective rate, it charges {{mEff}} a month. On {{debt|gbp}} left unpaid for a year, that is {{yearNom}} of interest against {{yearEff}}: {{gapYear}} more.' }
        ] },
        { box: 'think', body: [
          '"Which kind of rate is this? The statement shows the monthly rate, so I can check: multiply it by twelve, and compound it, and see which matches the yearly figure."'
        ] },
        { recap: [
          'From a nominal rate: divide by twelve.',
          'From an effective rate: take the twelfth root of one plus it, less one.'
        ] }
      ]
    },
    {
      title: 'What an APR includes',
      body: [
        { term: 'An <dfn>APR</dfn> (annual percentage rate) is a yearly rate that includes the interest and any compulsory fees, such as an annual card fee, so that products can be compared. It leaves out charges that depend on how the card is used, such as late-payment or cash-withdrawal fees.' },
        'In the UK, an APR on a credit card or loan is an effective rate: the rules for working it out compound the monthly charges (<a href="https://handbook.fca.org.uk/handbook/concapp1/concapp1s2">FCA Handbook, CONC App 1.2</a>).',
        'So two cards with the same interest rate can have different APRs if one has a yearly fee, and the APR says nothing about what late payments would add.',
        { wonder: {
          title: 'Can I check this on my own statement?',
          body: [
            'Yes, if it shows a monthly rate beside the yearly rate. Suppose a statement shows {{mS|pct1}} a month. Compound it, as in section 1:',
            { mb: [
              'Compounded:',
              '  ({{whole}} + {{mS|pct1}}) to the power {{twelve}},',
              '  less one',
              'Yearly: <span class="hl">{{aprS}}</span>',
              'Times twelve: {{mS|pct1}} × {{twelve}} = {{nomS}}'
            ] },
            { pln: 'Compounded, {{mS|pct1}} a month gives {{aprS}} a year, which is the APR you would expect beside it. Times twelve it falls short, at {{nomS}}. The monthly rate on a statement is rounded, so the compounded figure lands close to the APR rather than exactly on it; a compulsory fee would push the APR a little higher.' }
          ]
        } },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What nominal yearly rate is {{m|pct1}} a month?',
              verdict: '{{nominal}}.',
              a: '{{m|pct1}} × {{twelve}} = {{nominal}}.',
              think: '"Just add the twelve months."'
            },
            {
              q: 'What monthly rate is {{q|pct1}} a year, as a nominal rate?',
              verdict: '{{mNom}}.',
              a: '{{q|pct1}} ÷ {{twelve}} = {{mNom}}.',
              think: '"Divide by twelve."'
            },
            {
              q: 'On {{debt|gbp}}, how much more interest does a year at {{mNom}} a month charge than {{q|pct1}}?',
              verdict: '{{gapYear}}.',
              a: '{{yearNom}} − {{yearEff}} = {{gapYear}}.',
              think: '"Compound the monthly rate, then compare."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'treating a monthly rate × twelve as what a balance grows by.', right: '{{m|pct1}} a month grows a balance by {{eff}} in a year, not {{nominal}}.' },
            { wrong: 'assuming every yearly rate is quoted the same way.', right: 'check the monthly rate on the statement against it.' },
            { wrong: 'treating the APR as every cost of a card.', right: 'it leaves out fees that depend on how you use it.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Nominal = monthly × twelve',
            'Effective = (one + monthly)',
            '  to the twelve, less one',
            'Monthly from nominal = yearly ÷ twelve',
            'Monthly from effective =',
            '  (one + yearly) to one twelfth,',
            '  less one'
          ] }
        ] },
        { recap: [
          'An APR includes compulsory fees, not every fee.',
          'The monthly rate tells you how the yearly one was worked.'
        ] }
      ]
    }
  ],

  practice: [
    { q: 'What effective yearly rate is {{m|pct1}} a month?', answer: 'eff', explain: '({{whole}} + {{m|pct1}}) to the power {{twelve}}, less one, is {{eff}}.' },
    { q: 'What monthly rate is {{q|pct1}} a year, as an effective rate?', answer: 'mEff', explain: 'The twelfth root of ({{whole}} + {{q|pct1}}), less one, is {{mEff}}.' },
    { q: 'On {{debt|gbp}}, what is a year\'s interest at {{mNom}} a month, compounded?', answer: 'yearNom', explain: '{{debt|gbp}} × (({{whole}} + {{mNom}}) to the power {{twelve}}, less one) = {{yearNom}}.' },
    { q: 'Which of these does an APR include?', options: ['A compulsory annual fee', 'A late-payment fee', 'A cash-withdrawal fee'], answer: 'A compulsory annual fee', explain: 'An APR includes the interest and compulsory fees; fees that depend on how the card is used are left out.' },
    { q: 'A UK credit card\'s APR is…', options: ['An effective rate', 'A monthly rate times twelve', 'The monthly rate'], answer: 'An effective rate', explain: 'The FCA Handbook\'s APR rules (CONC App 1.2) compound the charges over the year, so the APR is the monthly rate compounded, not multiplied by twelve.' }
  ]
};
