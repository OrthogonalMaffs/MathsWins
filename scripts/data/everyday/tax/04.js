/* UK tax maths, Module 4: student loans and the marriage allowance.
 *
 * Content only. scripts/build-lessons.js turns this into
 * everyday/tax/module-4/index.html (free series; .claude/rules/lesson-standard.md).
 * Student loan thresholds, rates and write-off terms are named by path into
 * /assets/tax-rates.js. The marriage allowance transfer (£1,260, a tenth of
 * the personal allowance rounded up to the next £10) is not in the table and
 * is typed here, from GOV.UK "Marriage Allowance", checked 15 Dec 2026.
 *
 * Rebuilt 15 Dec 2026. Jon's decision (15 Dec): pension tax relief moves to
 * Pension maths and is linked from here. Plan 4 (Scotland), missing from the
 * old page, is added. The old page's write-off term for Plan 1 is dropped,
 * because Plan 1's rule depends on when the loan was taken out.
 */
'use strict';

var inputs = {
  salary: 35000, months: 12, maTransfer: 1260, backYears: 4
};

var results = {
  over: { is: 'salary - p2t', as: 'gbp', sign: 'positive' },
  repay: { is: 'over * p2r', as: 'gbpAbs', sign: 'positive' },
  monthly: { is: 'repay / months', as: 'gbpAbs', sign: 'positive' },
  wrong: { is: 'salary * p2r', as: 'gbp' },
  margBasic: { is: 'basic + niMain + p2r', as: 'pct0' },
  margHigher: { is: 'higher + niUpper + p2r', as: 'pct0' },
  higherFrom: { is: 'pa + basicBand', as: 'gbp' },
  maSaving: { is: 'maTransfer * basic', as: 'gbp' },
  maBack: { is: 'maSaving * backYears', as: 'gbp' },
  maUp: { is: 'pa + maTransfer', as: 'gbp' },
  maDown: { is: 'pa - maTransfer', as: 'gbp' }
};

module.exports = {
  course: 'tax',
  module: 4,
  title: 'Loans and marriage',
  sub: 'Two more things that change the tax on a pound: student loan repayments, which work like an extra band, and the marriage allowance, which moves part of one partner\'s allowance to the other.',
  description: 'How UK student loan repayments work like an extra tax band, all five plans, the combined marginal rate, and what the marriage allowance is worth.',
  next: 'Module 5 asks what happens to all these bands when they stay frozen while pay and prices rise.',
  taxYear: '2026/27',
  tax: {
    pa: 'incomeTax.personalAllowance', basicBand: 'incomeTax.basicBand', basic: 'incomeTax.basic', higher: 'incomeTax.higher',
    niMain: 'employeeNI.main', niUpper: 'employeeNI.upper',
    p1t: 'studentLoan.plan1.threshold', p2t: 'studentLoan.plan2.threshold', p4t: 'studentLoan.plan4.threshold',
    p5t: 'studentLoan.plan5.threshold', pgt: 'studentLoan.postgrad.threshold',
    p1r: 'studentLoan.plan1.rate', p2r: 'studentLoan.plan2.rate', p4r: 'studentLoan.plan4.rate', p5r: 'studentLoan.plan5.rate', pgr: 'studentLoan.postgrad.rate',
    p2w: 'studentLoan.plan2.writeOff', p4w: 'studentLoan.plan4.writeOff', p5w: 'studentLoan.plan5.writeOff', pgw: 'studentLoan.postgrad.writeOff'
  },

  inputs: inputs,
  results: results,

  problem: [
    'Jo earns {{salary|gbp}} and has a Plan 2 student loan. A friend says Jo must be repaying {{p2r|pct0}} of {{salary|gbp}}: {{wrong}} a year.',
    'How much does Jo really repay a year, and a month? And what is the rate on Jo\'s next pound, once income tax and National Insurance are added?',
    'By the end of this module you\'ll be able to work it out. (The answers are in section 1.)'
  ],
  one: 'A student loan is repaid as a share of income above a threshold, so it behaves like an extra tax band; the marriage allowance moves a fixed slice of allowance from one partner to the other.',
  outcomes: [
    'Work out a student loan repayment for any plan and salary.',
    'Work out the combined rate on the next pound with a student loan.',
    'Explain why the balance and interest don\'t change the repayment.',
    'Work out what the marriage allowance is worth, and who can claim it.'
  ],
  why: 'A student loan repayment is often the largest deduction on a young graduate\'s payslip after income tax and NI, and it changes the rate on every extra pound they earn.',

  sections: [
    {
      title: 'Student loans as a band',
      body: [
        'In this module we take an employee in England, Wales or Northern Ireland in the {tax year} tax year, paid the same each month.',
        { term: 'A <dfn>repayment threshold</dfn> is the income above which a student loan is repaid. Repayment is a fixed share of income above it, taken through the payslip, whatever is still owed.' },
        { table: {
          head: ['Plan', 'Threshold', 'Rate', 'Written off after (most loans)'],
          numeric: [1, 2],
          rows: [
            ['Plan 1', '{{p1t|gbp}}', '{{p1r|pct0}}', 'depends on when the loan began'],
            ['Plan 2', '{{p2t|gbp}}', '{{p2r|pct0}}', '{{p2w}} years'],
            ['Plan 4 (Scotland)', '{{p4t|gbp}}', '{{p4r|pct0}}', '{{p4w}} years'],
            ['Plan 5', '{{p5t|gbp}}', '{{p5r|pct0}}', '{{p5w}} years'],
            ['Postgraduate', '{{pgt|gbp}}', '{{pgr|pct0}}', '{{pgw}} years']
          ]
        } },
        'The write-off counts from the April after the loan first became due for repayment. Someone with a postgraduate loan and an undergraduate loan repays both.',
        { box: 'example', tag: 'Worked example: Jo on Plan 2', body: [
          { mb: [
            'Above: {{salary|gbp}} − {{p2t|gbp}} = {{over}}',
            'Year: {{over}} × {{p2r|pct0}} = <span class="hl">{{repay}}</span>',
            'Month: {{repay}} ÷ {{months}} = {{monthly}}'
          ] },
          { pln: 'Jo repays {{p2r|pct0}} of the {{over}} above the threshold: {{repay}} a year, about {{monthly}} a month. Not {{wrong}}.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'Between {{p2t|gbp}} and {{higherFrom}}, what share of each extra pound does Jo lose to income tax, NI and the loan?',
          { details: { summary: 'Show the answer', body: [
            '<strong>{{margBasic}}: {{basic|pct0}} + {{niMain|pct0}} + {{p2r|pct0}}.</strong> Above {{higherFrom}} it is {{margHigher}}.'
          ] } }
        ] },
        { wonder: {
          title: 'Doesn\'t the interest on the loan change what I repay?',
          body: [
            'Not the monthly amount: that depends only on income above the threshold. Interest changes the balance, and so how long you repay and how much is left to be written off. For someone who never clears the loan, interest never changes what leaves the payslip.'
          ]
        } },
        { recap: [
          'Repayment = (income − threshold) × rate.',
          'It adds to the rate on the next pound, like a band.'
        ] }
      ]
    },
    {
      title: 'The marriage allowance',
      body: [
        { term: 'The <dfn>marriage allowance</dfn> lets a married couple or civil partners move {{maTransfer|gbp}} of personal allowance from one partner to the other, if the one giving it has income no higher than the personal allowance and the one receiving it pays income tax at the basic rate (in Scotland, the starter, basic or intermediate rate).' },
        { box: 'example', tag: 'Worked example: what it is worth', body: [
          { mb: [
            'Receiver: {{pa|gbp}} + {{maTransfer|gbp}} = {{maUp}}',
            'Giver: {{pa|gbp}} − {{maTransfer|gbp}} = {{maDown}}',
            'Saved: {{maTransfer|gbp}} × {{basic|pct0}} = <span class="hl">{{maSaving}}</span>',
            'Four years back: {{maSaving}} × {{backYears}}',
            '  = {{maBack}}'
          ] },
          { pln: 'The receiver\'s tax-free amount rises to {{maUp}}, saving {{maSaving}} a year. The giver\'s falls to {{maDown}}, which costs nothing while their income stays below it. A claim can also be backdated for up to {{backYears}} earlier tax years; with the allowance frozen at {{pa|gbp}} in each of them, that is {{maBack}}.' }
        ] },
        { box: 'think', body: [
          '"Is one of us at or below the allowance and the other a basic-rate taxpayer? Then a tenth of the allowance moves across, and it saves that tenth at the basic rate."'
        ] },
        'Pension contributions also change the tax on a pound, through tax relief. How relief is given, and what it is worth at each rate, is in <a href="/everyday/pensions/module-1/">Pension maths, Module 1</a>.',
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What does Jo repay a year on Plan 2?',
              verdict: '{{repay}}.',
              a: '({{salary|gbp}} − {{p2t|gbp}}) × {{p2r|pct0}} = {{repay}}.',
              think: '"Only the part above the threshold."'
            },
            {
              q: 'What is the rate on Jo\'s next pound above {{higherFrom}}?',
              verdict: '{{margHigher}}.',
              a: '{{higher|pct0}} + {{niUpper|pct0}} + {{p2r|pct0}} = {{margHigher}}.',
              think: '"Higher rate, upper NI, plus the loan."'
            },
            {
              q: 'What is the marriage allowance worth a year?',
              verdict: '{{maSaving}}.',
              a: '{{maTransfer|gbp}} × {{basic|pct0}} = {{maSaving}}.',
              think: '"The slice moved, at the basic rate."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'repaying the plan\'s rate on the whole salary.', right: 'only on income above the threshold: {{repay}}, not {{wrong}}.' },
            { wrong: 'the balance or interest sets the monthly repayment.', right: 'income alone sets it.' },
            { wrong: 'a higher-rate taxpayer can receive the marriage allowance.', right: 'the receiver must pay income tax at the basic rate.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Loan = (income − threshold) × rate',
            'Next pound = tax + NI + loan rate',
            'Marriage = {{maTransfer|gbp}} × basic rate'
          ] }
        ] },
        { recap: [
          'A student loan is an extra band above its threshold.',
          'The marriage allowance saves {{maSaving}} a year.'
        ] }
      ]
    }
  ],

  practice: [
    { q: 'What does Jo repay a year on Plan 2?', answer: 'repay', explain: '{{over}} × {{p2r|pct0}} = {{repay}}.' },
    { q: 'What is that a month?', answer: 'monthly', explain: '{{repay}} ÷ {{months}} = {{monthly}}.' },
    { q: 'What is Jo\'s combined rate on a pound between {{p2t|gbp}} and {{higherFrom}}?', answer: 'margBasic', explain: '{{basic|pct0}} + {{niMain|pct0}} + {{p2r|pct0}} = {{margBasic}}.' },
    { q: 'What is the receiver\'s tax-free amount with the marriage allowance?', answer: 'maUp', explain: '{{pa|gbp}} + {{maTransfer|gbp}} = {{maUp}}.' },
    { q: 'What is the marriage allowance worth a year?', answer: 'maSaving', explain: '{{maTransfer|gbp}} × {{basic|pct0}} = {{maSaving}}.' },
    { q: 'What sets a student loan repayment?', options: ['Income above the threshold', 'The balance owed', 'The interest rate'], answer: 'Income above the threshold', explain: 'Repayment is the plan\'s rate on income above its threshold; the balance and interest only change how long it lasts.' }
  ]
};
