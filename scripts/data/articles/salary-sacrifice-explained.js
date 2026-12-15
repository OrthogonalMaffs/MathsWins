/* Article: how salary sacrifice works.
 *
 * Content only. scripts/build-articles.js turns this into
 * learn/salary-sacrifice-explained/index.html; the standard is
 * .claude/rules/article-standard.md.
 *
 * Every tax figure comes from /assets/tax-rates.js (`tax` below), so the page
 * follows the tax year. The comparison keeps what reaches the pension the same
 * both ways (£3,000), which is the only fair comparison: the page this replaces
 * compared £2,400 sacrificed with £2,400 paid personally (which the pension
 * receives as £3,000) and counted the difference in take-home pay as a gain.
 */
'use strict';

module.exports = {
  slug: 'salary-sacrifice-explained',
  title: 'How salary sacrifice works, with the maths',
  description: 'Salary sacrifice against a personal pension contribution, like for like: the saving is National Insurance, worked through at basic and higher rate.',
  checked: '14 December 2026',
  // The Learn index: which group the card sits in, its label, and its place in the group.
  hub: { topic: 'finance', eyebrow: 'Pensions and tax', order: 1 },
  sub: 'What salary sacrifice saves, compared fairly with paying into a pension yourself, and what else a lower salary changes. Figures for {tax year}, England, Wales and Northern Ireland.',
  one: 'For the same amount reaching your pension, salary sacrifice saves the National Insurance on it, and nothing more in tax; what else it changes comes with a lower salary.',

  tax: {
    pa: 'incomeTax.personalAllowance', basic: 'incomeTax.basic', higher: 'incomeTax.higher',
    pt: 'employeeNI.primaryThreshold', niMain: 'employeeNI.main', niUpper: 'employeeNI.upper', lel: 'employeeNI.lowerEarningsLimit',
    erRate: 'employerNI.rate',
    plan2: 'studentLoan.plan2.threshold', slRate: 'studentLoan.plan2.rate'
  },
  inputs: { salary: 35000, pension: 3000, high: 60000, cap: 2000, whole: 1 },
  results: {
    taxBefore: { is: '(salary - pa) * basic', as: 'gbpAbs', sign: 'positive' },
    niBefore: { is: '(salary - pt) * niMain', as: 'gbpAbs', sign: 'positive' },
    netPaid: { is: 'pension * (whole - basic)', as: 'gbpAbs', sign: 'positive' },
    relief: { is: 'pension - netPaid', as: 'gbpAbs', sign: 'positive' },
    dedBefore: { is: 'taxBefore + niBefore', as: 'gbpAbs', sign: 'positive' },
    homePersonal: { is: 'salary - dedBefore - netPaid', as: 'gbpAbs', sign: 'positive' },
    salaryAfter: { is: 'salary - pension', as: 'gbp' },
    taxAfter: { is: '(salaryAfter - pa) * basic', as: 'gbpAbs', sign: 'positive' },
    niAfter: { is: '(salaryAfter - pt) * niMain', as: 'gbpAbs', sign: 'positive' },
    dedAfter: { is: 'taxAfter + niAfter', as: 'gbpAbs', sign: 'positive' },
    homeSacrifice: { is: 'salaryAfter - dedAfter', as: 'gbpAbs', sign: 'positive' },
    gain: { is: 'homeSacrifice - homePersonal', as: 'gbpAbs', sign: 'positive' },
    niSaved: { is: 'pension * niMain', as: 'gbpAbs', sign: 'positive' },
    hiClaim: { is: 'pension * (higher - basic)', as: 'gbpAbs', sign: 'positive' },
    hiCost: { is: 'netPaid - hiClaim', as: 'gbpAbs', sign: 'positive' },
    hiSacCost: { is: 'pension * (whole - higher - niUpper)', as: 'gbpAbs', sign: 'positive' },
    hiGain: { is: 'hiCost - hiSacCost', as: 'gbpAbs', sign: 'positive' },
    erSaved: { is: 'pension * erRate', as: 'gbpAbs', sign: 'positive' },
    slBefore: { is: '(salary - plan2) * slRate', as: 'gbpAbs', sign: 'positive' },
    slAfter: { is: '(salaryAfter - plan2) * slRate', as: 'gbpAbs', sign: 'positive' },
    slLess: { is: 'slBefore - slAfter', as: 'gbpAbs', sign: 'positive' },
    over: { is: 'pension - cap', as: 'gbp' },
    capGain: { is: 'cap * niMain', as: 'gbpAbs', sign: 'positive' },
    capNi: { is: 'over * niMain', as: 'gbpAbs', sign: 'positive' }
  },

  sections: [
    {
      title: 'What salary sacrifice is',
      body: [
        { term: '<dfn>Salary sacrifice</dfn>: an agreed change to your employment contract in which you give up part of your salary and your employer pays the same amount into your workplace pension.' },
        'Because the sacrificed part is no longer salary, no income tax or employee National Insurance is charged on it, and your employer pays no employer National Insurance on it either.^[hmrc-ss] Your contractual salary is the lower figure.',
        'The other way to put money into a pension is a personal contribution from pay you have already been taxed on. With <dfn>relief at source</dfn>, you pay in the contribution less basic-rate tax, and the pension provider claims that tax back from the government and adds it.^[govuk-relief]'
      ]
    },
    {
      title: 'Comparing them fairly',
      body: [
        'A fair comparison puts the same amount into the pension both ways. Take a salary of {{salary|gbp}} and {{pension|gbp}} a year reaching the pension.',
        { box: 'example', tag: 'Worked example: a personal contribution', body: [
          { mb: [
            'Tax:',
            '  ({{salary|gbp}} − {{pa|gbp}}) × {{basic|pct0}}',
            '  = {{taxBefore}}',
            'NI:',
            '  ({{salary|gbp}} − {{pt|gbp}}) × {{niMain|pct0}}',
            '  = {{niBefore}}',
            'You pay in:',
            '  {{pension|gbp}} × ({{whole|int}} − {{basic|pct0}}) = {{netPaid}}',
            'Tax and NI:',
            '  {{taxBefore}} + {{niBefore}} = {{dedBefore}}',
            'Take-home after it:',
            '  {{salary|gbp}} − {{dedBefore}} − {{netPaid}}',
            '  = {{homePersonal}}'
          ] },
          { pln: 'You pay {{netPaid}} in; the provider claims {{relief}} of basic-rate relief, so {{pension|gbp}} reaches the pension, and {{homePersonal}} is left to spend.' }
        ] },
        { box: 'example', tag: 'Worked example: salary sacrifice', body: [
          { mb: [
            'Salary:',
            '  {{salary|gbp}} − {{pension|gbp}} = {{salaryAfter}}',
            'Tax:',
            '  ({{salaryAfter}} − {{pa|gbp}}) × {{basic|pct0}}',
            '  = {{taxAfter}}',
            'NI:',
            '  ({{salaryAfter}} − {{pt|gbp}}) × {{niMain|pct0}}',
            '  = {{niAfter}}',
            'Tax and NI:',
            '  {{taxAfter}} + {{niAfter}} = {{dedAfter}}',
            'Take-home:',
            '  {{salaryAfter}} − {{dedAfter}}',
            '  = {{homeSacrifice}}'
          ] },
          { pln: 'Your employer pays {{pension|gbp}} into the pension, and {{homeSacrifice}} is left to spend.' }
        ] },
        { box: 'example', tag: 'Worked example: the difference', body: [
          { mb: [
            'Sacrifice − personal:',
            '  {{homeSacrifice}} − {{homePersonal}}',
            '  = <span class="hl">{{gain}}</span>',
            'NI on the pension money:',
            '  {{pension|gbp}} × {{niMain|pct0}} = {{niSaved}}'
          ] },
          { pln: 'The same {{pension|gbp}} reaches the pension both ways, and sacrifice leaves {{gain}} more to spend: exactly the National Insurance on the money that went into the pension. The income tax relief is the same either way.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'Someone sacrifices {{netPaid}}, compares it with paying {{netPaid}} in personally, and finds their take-home is higher with sacrifice. Is that the saving?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> A personal payment of {{netPaid}} reaches the pension as {{pension|gbp}} once the provider adds {{relief}} of relief, while a sacrifice of {{netPaid}} reaches it as {{netPaid}}. The two leave different amounts in the pension, so the gap in take-home pay is not a saving. Compared with the same amount reaching the pension, the saving is the National Insurance alone.'
          ] } }
        ] }
      ]
    },
    {
      title: 'At the higher rate',
      body: [
        'A higher-rate taxpayer who pays into a pension personally gets basic-rate relief added by the provider and can claim the rest of the relief at their top rate, through a Self Assessment tax return or by asking HMRC.^[govuk-relief] So the income tax relief is the same as with sacrifice here too. The difference is again National Insurance, now at {{niUpper|pct0}} on earnings above the upper earnings limit. Take a salary of {{high|gbp}}, still above that limit after a {{pension|gbp}} sacrifice.',
        { box: 'example', tag: 'Worked example: higher rate', body: [
          { mb: [
            'Personal, net of the claim:',
            '  {{netPaid}} − {{hiClaim}} = {{hiCost}}',
            'Sacrifice, out of take-home:',
            '  {{pension|gbp}} × ({{whole|int}} − {{higher|pct0}} − {{niUpper|pct0}})',
            '  = {{hiSacCost}}',
            'Difference:',
            '  {{hiCost}} − {{hiSacCost}} = {{hiGain}}'
          ] },
          { pln: 'Once the extra relief of {{hiClaim}} is claimed, {{pension|gbp}} in the pension costs {{hiCost}} personally and {{hiSacCost}} by sacrifice: {{hiGain}} less, the {{niUpper|pct0}} National Insurance.' }
        ] },
        { wonder: {
          title: 'What if the extra relief is never claimed?',
          body: [
            'Then a personal contribution gets only the basic-rate relief, and a higher-rate taxpayer pays {{hiClaim}} more than they need to on {{pension|gbp}}. Sacrifice gives the full relief without a claim. The relief is still owed; it is the claim that is missing.'
          ]
        } }
      ]
    },
    {
      title: 'Employer National Insurance',
      body: [
        'Your employer also stops paying employer National Insurance on the sacrificed amount, at {{erRate|pct0}}.^[govuk-employer]',
        { box: 'example', tag: 'Worked example: the employer\'s saving', body: [
          { mb: [ 'Employer NI saved:', '  {{pension|gbp}} × {{erRate|pct0}} = {{erSaved}}' ] },
          { pln: 'On {{pension|gbp}} sacrificed, your employer saves {{erSaved}} a year.' }
        ] },
        'Some employers add some or all of that saving to your pension; others keep it.^[moneyhelper-ss] Whether yours does is a term of its scheme, so the figure to use is the one your employer states.'
      ]
    },
    {
      title: 'Student loan repayments',
      body: [
        'Plan 2 repayments are {{slRate|pct0}} of earnings above {{plan2|gbp}} a year, worked out on your pay after the sacrifice.^[govuk-loan]',
        { box: 'example', tag: 'Worked example: Plan 2', body: [
          { mb: [
            'Before:',
            '  ({{salary|gbp}} − {{plan2|gbp}}) × {{slRate|pct0}}',
            '  = {{slBefore}}',
            'After:',
            '  ({{salaryAfter}} − {{plan2|gbp}}) × {{slRate|pct0}}',
            '  = {{slAfter}}',
            'Less repaid:',
            '  {{slBefore}} − {{slAfter}} = {{slLess}}'
          ] },
          { pln: 'Sacrificing {{pension|gbp}} cuts this year\'s Plan 2 repayment by {{slLess}}.' }
        ] },
        'Whether a smaller repayment is money saved depends on the loan. If the balance would be written off before it was repaid, a smaller repayment is money never paid. If it would be repaid in full, the money is repaid later instead, with interest added meanwhile. The student loan calculator works out which applies to a given balance.'
      ]
    },
    {
      title: 'What else a lower salary changes',
      body: [
        'Your contractual salary is the lower figure, and anything worked out from it follows it down:^[hmrc-ss]',
        { ul: [
          'Statutory maternity, paternity, adoption and sick pay are worked out from average weekly earnings, so they can fall; if those earnings fall below the lower earnings limit ({{lel|gbp}} a year in {tax year}), there is no statutory pay.',
          'A year counts towards the State Pension only if earnings reach the lower earnings limit.',
          'Mortgage lenders may assess the lower salary, and life cover paid as a multiple of salary may fall, unless the employer uses the salary before the sacrifice.',
          'A sacrifice may not take pay below the National Minimum Wage.'
        ] }
      ]
    },
    {
      title: 'From April 2029: a cap on the National Insurance saving',
      body: [
        'From 6 April 2029, only the first {{cap|gbp}} a year of pension contributions made through salary sacrifice will be free of National Insurance; above that, employee and employer National Insurance will be charged as on salary.^[govuk-2029] The income tax treatment does not change.',
        { box: 'example', tag: 'Worked example: after the cap', body: [
          { mb: [
            'Above the cap:',
            '  {{pension|gbp}} − {{cap|gbp}} = {{over}}',
            'NI still saved:',
            '  {{cap|gbp}} × {{niMain|pct0}} = {{capGain}}',
            'NI now charged:',
            '  {{over}} × {{niMain|pct0}} = {{capNi}}'
          ] },
          { pln: 'With {{pension|gbp}} sacrificed at the basic rate, {{over}} is above the cap: the saving falls from {{niSaved}} to {{capGain}}.' }
        ] }
      ]
    }
  ],

  faq: [
    { q: 'Does salary sacrifice save more income tax than a personal contribution?', a: 'No. For the same amount reaching the pension, the income tax relief is the same, once a higher-rate taxpayer claims the extra relief. The difference is National Insurance: {{niMain|pct0}} of the amount at the basic rate, {{niUpper|pct0}} above the upper earnings limit.' },
    { q: 'How much does salary sacrifice save on {{pension|gbp}} a year?', a: 'At the basic rate, {{niSaved}} of National Insurance a year compared with a personal contribution of the same size, and {{hiGain}} above the upper earnings limit. Your employer saves {{erSaved}} of employer National Insurance, which it may or may not add to your pension.' },
    { q: 'What changes in April 2029?', a: 'Only the first {{cap|gbp}} a year sacrificed into a pension will be free of National Insurance. Income tax relief is unchanged.' }
  ],

  sources: {
    'hmrc-ss': { publisher: 'HMRC (GOV.UK)', title: 'Salary sacrifice for employers', url: 'https://www.gov.uk/guidance/salary-sacrifice-and-the-effects-on-paye', checked: '14 December 2026' },
    'govuk-relief': { publisher: 'GOV.UK', title: 'Tax on your private pension contributions: tax relief', url: 'https://www.gov.uk/tax-on-your-private-pension/pension-tax-relief', checked: '14 December 2026' },
    'govuk-employer': { publisher: 'HMRC (GOV.UK)', title: 'Rates and thresholds for employers 2026 to 2027', url: 'https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027', checked: '14 December 2026' },
    'moneyhelper-ss': { publisher: 'MoneyHelper', title: 'Salary sacrifice and your pension', url: 'https://www.moneyhelper.org.uk/en/pensions-and-retirement/building-your-retirement-pot/salary-sacrifice-and-your-pension', checked: '14 December 2026' },
    'govuk-loan': { publisher: 'GOV.UK', title: 'Repaying your student loan: what you pay', url: 'https://www.gov.uk/repaying-your-student-loan/what-you-pay', checked: '14 December 2026' },
    'govuk-2029': { publisher: 'HM Treasury and HMRC (GOV.UK)', title: 'Changes to salary sacrifice for pensions from April 2029', url: 'https://www.gov.uk/government/publications/changes-to-salary-sacrifice-for-pensions-from-april-2029/changes-to-salary-sacrifice-for-pensions-from-april-2029', checked: '14 December 2026' }
  },

  related: { tools: ['salary-sacrifice', 'take-home-pay', 'student-loan'], lessons: ['tax/2', 'tax/1', 'pensions/1'] },
  closing: 'This is a mathematical education article, not financial advice. Tax figures are for {tax year} in England, Wales and Northern Ireland; Scotland has its own income tax bands.'
};
