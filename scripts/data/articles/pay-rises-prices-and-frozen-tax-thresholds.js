/* Article: pay rises against prices and frozen tax thresholds.
 *
 * Content only. scripts/build-articles.js turns this into
 * learn/pay-rises-prices-and-frozen-tax-thresholds/index.html (moved there on
 * 15 Dec 2026; its old address forwards to it through
 * scripts/data/redirects.js); the standard is .claude/rules/article-standard.md.
 *
 * Rebased 14 Dec 2026 (Jon's decision: the latest published pay and CPI
 * figures, the freeze to April 2031, no political verdicts). The page this
 * replaces spliced pay points: its teacher series began with the Outer London
 * main-range maximum (£40,035, 2019/20) and continued with the rest of
 * England's upper-range maximum (£46,525 in 2023/24, £49,084 in 2024/25); its
 * nurse series put 2025/26's Band 5 top (£37,796) in 2024/25; several year-on-
 * year percentages did not match its own figures; its CPI rates compounded to
 * 29.7%, not the "approximately 26%" it used; its NI figures did not
 * reproduce at the published rates; and it said the freeze ends in 2028.
 *
 * Here each worker is one pay point from one official table at each end:
 * the upper pay range maximum for teachers in England outside London (DfE)
 * and Band 5's top point in England (NHS Employers), against the ONS CPI
 * index for the month each pay year starts. 2019/20 tax and NI are typed with
 * their GOV.UK sources; 2026/27's come from /assets/tax-rates.js.
 */
'use strict';

module.exports = {
  slug: 'pay-rises-prices-and-frozen-tax-thresholds',
  title: 'Pay rises, prices and frozen tax thresholds',
  description: 'A teacher\'s and a nurse\'s pay from 2019/20 to 2026/27 against prices, before and after tax, and what the frozen thresholds cost, from official figures.',
  checked: '14 December 2026',
  // The Learn index: which group the card sits in, its label, and its place in the group.
  hub: { topic: 'finance', eyebrow: 'Tax and inflation', order: 2 },
  sub: 'Two pay points from official pay tables, from 2019/20 to {tax year}, set against the prices index: before tax, after tax, and with the tax thresholds frozen.',
  one: 'Both pay points rose less than prices; after tax the gap is small, because employee National Insurance fell, while the frozen thresholds take more of every rise.',

  // The pay points and prices are 2026/27's: the build stops when the tax table moves on.
  taxYear: '2026/27',
  tax: {
    pa: 'incomeTax.personalAllowance', basicBand: 'incomeTax.basicBand', basic: 'incomeTax.basic', higher: 'incomeTax.higher',
    pt: 'employeeNI.primaryThreshold', uel: 'employeeNI.upperEarningsLimit', niMain: 'employeeNI.main', niUpper: 'employeeNI.upper'
  },
  inputs: {
    // Pay (sources: dfe-2019, stpcd-2026, afc-2019, afc-2026)
    teacherThen: 40490, teacherNow: 52835, nurseThen: 30112, nurseNow: 39043,
    // ONS CPI index, 2015 = 100 (source: ons-cpi)
    cpiSep19: 108.5, cpiSep26: 144.1, cpiApr19: 107.6, cpiApr26: 142.1, cpiSep21: 112.4, cpiSep25: 139.3,
    // 2019/20 income tax and employee NI (sources: hmrc-1920, pa-1920)
    pa19: 12500, basic19: 0.2, pt19: 8632, ni19: 0.12,
    whole: 1
  },
  results: {
    // Pay against prices
    teacherRise: { is: 'teacherNow / teacherThen - whole', as: 'pct1' },
    pricesSep: { is: 'cpiSep26 / cpiSep19 - whole', as: 'pct1' },
    teacherNeed: { is: 'teacherThen * cpiSep26 / cpiSep19', as: 'gbpAbs', sign: 'positive' },
    teacherShort: { is: 'teacherNeed - teacherNow', as: 'gbpAbs', sign: 'positive' },
    nurseRise: { is: 'nurseNow / nurseThen - whole', as: 'pct1' },
    pricesApr: { is: 'cpiApr26 / cpiApr19 - whole', as: 'pct1' },
    nurseNeed: { is: 'nurseThen * cpiApr26 / cpiApr19', as: 'gbpAbs', sign: 'positive' },
    nurseShort: { is: 'nurseNeed - nurseNow', as: 'gbpAbs', sign: 'positive' },
    // 2019/20 take-home
    tTax19: { is: '(teacherThen - pa19) * basic19', as: 'gbpAbs', sign: 'positive' },
    tNi19: { is: '(teacherThen - pt19) * ni19', as: 'gbpAbs', sign: 'positive' },
    tHome19: { is: 'teacherThen - tTax19 - tNi19', as: 'gbpAbs', sign: 'positive' },
    nTax19: { is: '(nurseThen - pa19) * basic19', as: 'gbpAbs', sign: 'positive' },
    nNi19: { is: '(nurseThen - pt19) * ni19', as: 'gbpAbs', sign: 'positive' },
    nHome19: { is: 'nurseThen - nTax19 - nNi19', as: 'gbpAbs', sign: 'positive' },
    // Now
    higherFrom: { is: 'pa + basicBand', as: 'gbp' },
    tBasicTax: { is: 'basicBand * basic', as: 'gbpAbs', sign: 'positive' },
    tOver: { is: 'teacherNow - higherFrom', as: 'gbp' },
    tHigherTax: { is: 'tOver * higher', as: 'gbpAbs', sign: 'positive' },
    tTaxNow: { is: 'tBasicTax + tHigherTax', as: 'gbpAbs', sign: 'positive' },
    tNiMain: { is: '(uel - pt) * niMain', as: 'gbpAbs', sign: 'positive' },
    tNiUpper: { is: '(teacherNow - uel) * niUpper', as: 'gbpAbs', sign: 'positive' },
    tNiNow: { is: 'tNiMain + tNiUpper', as: 'gbpAbs', sign: 'positive' },
    tHomeNow: { is: 'teacherNow - tTaxNow - tNiNow', as: 'gbpAbs', sign: 'positive' },
    tHomeReal: { is: 'tHomeNow * cpiSep19 / cpiSep26', as: 'gbpAbs', sign: 'positive' },
    tHomeGap: { is: 'tHome19 - tHomeReal', as: 'gbpAbs', sign: 'positive' },
    nTaxNow: { is: '(nurseNow - pa) * basic', as: 'gbpAbs', sign: 'positive' },
    nNiNow: { is: '(nurseNow - pt) * niMain', as: 'gbpAbs', sign: 'positive' },
    nHomeNow: { is: 'nurseNow - nTaxNow - nNiNow', as: 'gbpAbs', sign: 'positive' },
    nHomeReal: { is: 'nHomeNow * cpiApr19 / cpiApr26', as: 'gbpAbs', sign: 'positive' },
    nHomeGap: { is: 'nHome19 - nHomeReal', as: 'gbpAbs', sign: 'positive' },
    // Frozen thresholds
    paIndexed: { is: 'pa * cpiSep25 / cpiSep21', as: 'gbpAbs', sign: 'positive' },
    paGap: { is: 'paIndexed - pa', as: 'gbpAbs', sign: 'positive' },
    paCost: { is: 'paGap * basic', as: 'gbpAbs', sign: 'positive' },
    hrIndexed: { is: 'higherFrom * cpiSep25 / cpiSep21', as: 'gbpAbs', sign: 'positive' },
    hrCost: { is: 'tOver * (higher - basic)', as: 'gbpAbs', sign: 'positive' }
  },

  sections: [
    {
      title: 'Two pay points against prices',
      body: [
        'Take two people at the top of their pay scales, so that each year\'s rise is the national award alone: a teacher at the top of the upper pay range in England outside London, and a nurse at the top of Agenda for Change Band 5 in England. Teachers\' pay years start on 1 September and the NHS\'s on 1 April, so each is set against the prices index for the month its pay year starts.',
        { table: {
          head: ['', '2019/20', '{tax year}'],
          numeric: [1, 2],
          rows: [
            ['Teacher, top of upper pay range', '{{teacherThen|gbp}}^[dfe-2019]', '{{teacherNow|gbp}}^[stpcd-2026]'],
            ['Nurse, top of Band 5', '{{nurseThen|gbp}}^[afc-2019]', '{{nurseNow|gbp}}^[afc-2026]'],
            ['CPI index, September', '{{cpiSep19|dec1}}', '{{cpiSep26|dec1}}^[ons-cpi]'],
            ['CPI index, April', '{{cpiApr19|dec1}}', '{{cpiApr26|dec1}}']
          ]
        } },
        { box: 'example', tag: 'Worked example: pay to keep pace', body: [
          { mb: [
            'Teacher, to keep pace:',
            '  {{teacherThen|gbp}} × {{cpiSep26|dec1}} ÷ {{cpiSep19|dec1}}',
            '  = {{teacherNeed}}',
            'Short by:',
            '  {{teacherNeed}} − {{teacherNow|gbp}} = {{teacherShort}}',
            'Nurse, to keep pace:',
            '  {{nurseThen|gbp}} × {{cpiApr26|dec1}} ÷ {{cpiApr19|dec1}}',
            '  = {{nurseNeed}}',
            'Short by:',
            '  {{nurseNeed}} − {{nurseNow|gbp}} = {{nurseShort}}'
          ] },
          { pln: 'The teacher\'s pay rose {{teacherRise}} while prices rose {{pricesSep}}, leaving it {{teacherShort}} a year short of 2019/20\'s buying power; the nurse\'s rose {{nurseRise}} against {{pricesApr}}, {{nurseShort}} short.' }
        ] }
      ]
    },
    {
      title: 'After tax and National Insurance',
      body: [
        'In 2019/20 the personal allowance was {{pa19|gbp}} and employee National Insurance was {{ni19|pct0}} above {{pt19|gbp}}.^[hmrc-1920] ^[pa-1920] In {tax year} the allowance is {{pa|gbp}}, the higher rate starts at {{higherFrom}}, and employee National Insurance is {{niMain|pct0}} above {{pt|gbp}} and {{niUpper|pct0}} above {{uel|gbp}}.',
        { box: 'example', tag: 'Worked example: the teacher', body: [
          { mb: [
            '2019/20 tax:',
            '  ({{teacherThen|gbp}} − {{pa19|gbp}}) × {{basic19|pct0}}',
            '  = {{tTax19}}',
            '2019/20 NI:',
            '  ({{teacherThen|gbp}} − {{pt19|gbp}}) × {{ni19|pct0}}',
            '  = {{tNi19}}',
            'Take-home then:',
            '  {{teacherThen|gbp}} − {{tTax19}} − {{tNi19}}',
            '  = {{tHome19}}',
            'Now, basic rate:',
            '  {{basicBand|gbp}} × {{basic|pct0}} = {{tBasicTax}}',
            'Now, higher rate:',
            '  {{tOver}} × {{higher|pct0}} = {{tHigherTax}}',
            'Now, NI:',
            '  ({{uel|gbp}} − {{pt|gbp}}) × {{niMain|pct0}}',
            '  = {{tNiMain}}',
            '  ({{teacherNow|gbp}} − {{uel|gbp}}) × {{niUpper|pct0}}',
            '  = {{tNiUpper}}',
            'Take-home now:',
            '  {{teacherNow|gbp}} − {{tTaxNow}} − {{tNiNow}}',
            '  = {{tHomeNow}}',
            'In 2019/20 prices:',
            '  {{tHomeNow}} × {{cpiSep19|dec1}} ÷ {{cpiSep26|dec1}}',
            '  = {{tHomeReal}}'
          ] },
          { pln: 'After tax and National Insurance the teacher takes home {{tHomeNow}}, worth {{tHomeReal}} at 2019/20 prices against {{tHome19}} then: {{tHomeGap}} less. The higher rate now applies to {{tOver}} of their pay, which in 2019/20 it did not.' }
        ] },
        { box: 'example', tag: 'Worked example: the nurse', body: [
          { mb: [
            '2019/20 tax:',
            '  ({{nurseThen|gbp}} − {{pa19|gbp}}) × {{basic19|pct0}}',
            '  = {{nTax19}}',
            '2019/20 NI:',
            '  ({{nurseThen|gbp}} − {{pt19|gbp}}) × {{ni19|pct0}}',
            '  = {{nNi19}}',
            'Take-home then:',
            '  {{nurseThen|gbp}} − {{nTax19}} − {{nNi19}}',
            '  = {{nHome19}}',
            'Now, tax:',
            '  ({{nurseNow|gbp}} − {{pa|gbp}}) × {{basic|pct0}}',
            '  = {{nTaxNow}}',
            'Now, NI:',
            '  ({{nurseNow|gbp}} − {{pt|gbp}}) × {{niMain|pct0}}',
            '  = {{nNiNow}}',
            'Take-home now:',
            '  {{nurseNow|gbp}} − {{nTaxNow}} − {{nNiNow}}',
            '  = {{nHomeNow}}',
            'In 2019/20 prices:',
            '  {{nHomeNow}} × {{cpiApr19|dec1}} ÷ {{cpiApr26|dec1}}',
            '  = {{nHomeReal}}'
          ] },
          { pln: 'The nurse takes home {{nHomeNow}}, worth {{nHomeReal}} at 2019/20 prices against {{nHome19}} then: {{nHomeGap}} less.' }
        ] }
      ]
    },
    {
      title: 'The frozen thresholds',
      body: [
        'The personal allowance and the higher-rate threshold have stood at {{pa|gbp}} and {{higherFrom}} since April 2021, and are to stay there until 5 April 2031.^[govuk-freeze]',
        { box: 'example', tag: 'Worked example: had they risen with prices', body: [
          { mb: [
            'Allowance, risen with CPI:',
            '  {{pa|gbp}} × {{cpiSep25|dec1}} ÷ {{cpiSep21|dec1}}',
            '  = {{paIndexed}}',
            'Taxed that would not be:',
            '  {{paIndexed}} − {{pa|gbp}} = {{paGap}}',
            'Cost at the basic rate:',
            '  {{paGap}} × {{basic|pct0}} = {{paCost}}',
            'Higher rate, risen with CPI:',
            '  {{higherFrom}} × {{cpiSep25|dec1}} ÷ {{cpiSep21|dec1}}',
            '  = {{hrIndexed}}'
          ] },
          { pln: 'Had the allowance risen in line with the CPI index from September 2021 to September 2025, it would be {{paIndexed}}: anyone earning above it pays {{paCost}} a year more at the basic rate. A higher-rate threshold risen the same way would be {{hrIndexed}}, above the teacher\'s pay, so their higher-rate tax would be nothing instead of {{tHigherTax}}.' }
        ] }
      ]
    }
  ],

  faq: [
    { q: 'Have teachers\' and nurses\' pay kept up with prices since 2019?', a: 'Not at these pay points. From 2019/20 to {tax year} the top of the teachers\' upper pay range rose {{teacherRise}} against prices up {{pricesSep}}, and the top of Band 5 rose {{nurseRise}} against {{pricesApr}}.' },
    { q: 'What is fiscal drag?', a: 'More of a rising income being taxed, or taxed at a higher rate, because the thresholds stay put. With the allowance frozen at {{pa|gbp}}, a basic-rate taxpayer pays {{paCost}} a year more than if it had risen with the CPI index since September 2021.' },
    { q: 'How long are the thresholds frozen?', a: 'The personal allowance and the higher-rate threshold are to stay at {{pa|gbp}} and {{higherFrom}} until 5 April 2031.' }
  ],

  sources: {
    'dfe-2019': { publisher: 'Department for Education (GOV.UK)', title: 'School teachers\' pay to rise by 2.75%', url: 'https://www.gov.uk/government/news/school-teachers-pay-to-rise-by-275', checked: '14 December 2026' },
    'stpcd-2026': { publisher: 'Department for Education (GOV.UK)', title: 'School teachers\' pay and conditions document 2026, Table 9: upper pay range', url: 'https://assets.publishing.service.gov.uk/media/6ad21656dfa45fcb6753cb0b/School_teachers_pay_and_conditions_document_and_guidance_2026.pdf', checked: '14 December 2026' },
    'afc-2019': { publisher: 'NHS Employers', title: 'NHS terms and conditions 2019/20 pay poster (England)', url: 'https://www.nhsemployers.org/system/files/media/NHS-TCS-2019-pay-poster_0.pdf', checked: '14 December 2026' },
    'afc-2026': { publisher: 'NHS Employers', title: 'Pay scales for 2026/27', url: 'https://www.nhsemployers.org/articles/pay-scales-202627', checked: '14 December 2026' },
    'ons-cpi': { publisher: 'Office for National Statistics', title: 'CPI index 00: all items, 2015 = 100 (D7BT)', url: 'https://www.ons.gov.uk/economy/inflationandpriceindices/timeseries/d7bt/mm23', checked: '14 December 2026' },
    'hmrc-1920': { publisher: 'HMRC (GOV.UK)', title: 'Rates and thresholds for employers 2019 to 2020', url: 'https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2019-to-2020', checked: '14 December 2026' },
    'pa-1920': { publisher: 'HM Treasury (GOV.UK)', title: 'Income Tax: Personal Allowance and basic rate limit from 2019-20', url: 'https://www.gov.uk/government/publications/income-tax-personal-allowance-and-basic-rate-limit-from-2019-to-2020/income-tax-personal-allowance-and-basic-rate-limit-from-2019-20', checked: '14 December 2026' },
    'govuk-freeze': { publisher: 'HMRC (GOV.UK)', title: 'Maintaining the Personal Allowance and the basic rate limit until 5 April 2031', url: 'https://www.gov.uk/government/publications/maintaining-income-tax-and-equivalent-national-insurance-contributions-thresholds-until-5-april-2031/income-tax-maintaining-the-personal-allowance-and-the-basic-rate-limit-for-income-tax-and-equivalent-national-insurance-contributions-thresholds-unt', checked: '14 December 2026' }
  },

  related: { tools: ['take-home-pay', 'salary-sacrifice'], lessons: ['tax/5', 'tax/1'] },
  closing: 'This is a mathematical education article, not financial advice. Figures are full-time basic pay before pension contributions, for England, Wales and Northern Ireland tax; Scotland has its own income tax bands.'
};
