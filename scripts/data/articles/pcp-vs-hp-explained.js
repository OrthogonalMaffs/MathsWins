/* Article: PCP against hire purchase, what each costs.
 *
 * Content only. scripts/build-articles.js turns this into
 * learn/pcp-vs-hp-explained/index.html; the standard is
 * .claude/rules/article-standard.md.
 *
 * Every figure is Car finance maths Modules 3, 4 and 5's
 * (scripts/data/everyday/car-finance/03.js to 05.js), read from those content
 * files, so the article follows the modules if their example changes: the
 * invented £18,000 car, £2,000 deposit, 9.9% APR over four years, a £7,500
 * balloon a month after the 48th payment (Jon's decision of 21 Dec 2026), a £10
 * option fee, and the invented end values. The modules' payments are the money
 * engine's payment() and paymentWithBalloon() (scripts/test-money-engine.js).
 * No lender, dealer or car is named. Written 22 Dec 2026 (Q77).
 */
'use strict';

var m3 = require('../everyday/car-finance/03.js');
var m4 = require('../everyday/car-finance/04.js');
var m5 = require('../everyday/car-finance/05.js');

// The three modules' inputs and results as one set. A name the modules share
// must mean the same in each; if a module changes one, the build stops here.
function merge(key) {
  var out = {};
  [m3, m4, m5].forEach(function (m) {
    Object.keys(m[key]).forEach(function (k) {
      if (k in out && JSON.stringify(out[k]) !== JSON.stringify(m[key][k])) throw new Error('pcp-vs-hp-explained: Car finance modules disagree on "' + k + '"');
      out[k] = m[key][k];
    });
  });
  return out;
}

module.exports = {
  slug: 'pcp-vs-hp-explained',
  title: 'PCP vs HP explained: what each costs',
  description: 'PCP against hire purchase on one invented car: the payments and totals side by side, why PCP charges more interest, ending early and net cost.',
  checked: '22 December 2026',
  hub: { topic: 'finance', eyebrow: 'Car finance', order: 4 },
  sub: 'The same car, deposit and APR on hire purchase and on a personal contract purchase: what each pays a month, what each costs in all, and why the lower payment is not the cheaper deal.',
  one: 'At the same APR a PCP has a lower monthly payment than hire purchase because the balloon is left to the end, but the balloon is owed and charged interest for the whole term, so the PCP costs more interest.',

  inputs: merge('inputs'),
  results: merge('results'),

  sections: [
    {
      title: 'What each agreement is',
      body: [
        { term: 'Under <dfn>hire purchase</dfn> (HP) you pay a deposit, then monthly payments, and hire the car until the end; a final <dfn>option-to-purchase fee</dfn> makes it yours. Until then the finance company owns it.' },
        'Under HP the car is yours only once the last payment and the option fee are paid; until then you can\'t sell it without the finance company\'s permission.^[mh-hp]',
        { term: 'A <dfn>personal contract purchase</dfn> (PCP) has a deposit, smaller monthly payments and a large final payment, the <dfn>balloon</dfn>, set at the start as the car\'s <dfn>minimum future value</dfn>: the least the lender says the car will be worth at the end.' },
        'A PCP\'s balloon is set at the start, from what the lender expects the car to be worth.^[mh-pcp] Everything below uses one invented example, worked in the Car finance maths modules: a {{price|gbp}} car, a {{deposit|gbp}} deposit, so a {{loan}} loan, at an APR of {{apr|pct1}} over {{n|count}} monthly payments, with a {{fee|gbp}} option fee. The PCP\'s balloon is {{balloon|gbp}}, paid one month after the last monthly payment. Both agreements are assumed to charge exactly the APR.'
      ]
    },
    {
      title: 'The payments and totals side by side',
      body: [
        { box: 'example', tag: 'Worked example: HP and PCP totals', body: [
          { mb: [
            'HP: {{M}} × {{n|count}} = {{hpRepaid}}',
            'HP total:',
            '  {{deposit|gbp}} + {{hpRepaid}} + {{fee|gbp}}',
            '  = {{hpTotal}}',
            'PCP: {{P}} × {{n|count}} = {{pcpRepaid}}',
            'PCP total:',
            '  {{deposit|gbp}} + {{pcpRepaid}} + {{balloon|gbp}} + {{fee|gbp}}',
            '  = <span class="hl">{{pcpTotal}}</span>'
          ] },
          { pln: 'The PCP\'s payment is {{lower}} a month lower, {{P}} against {{M}}, but counting the balloon its total amount payable is {{pcpTotal}}, against the HP\'s {{hpTotal}}.' }
        ] },
        'The PCP\'s payment is lower because the monthly payments clear only the part of the loan the balloon does not: the {{balloon|gbp}} due at the end is worth {{pvb}} today, at the APR, so the payments clear the other {{rest}}.'
      ]
    },
    {
      title: 'Why PCP charges more interest at the same APR',
      body: [
        { box: 'example', tag: 'Worked example: the interest', body: [
          { mb: [
            'HP interest:',
            '  {{hpRepaid}} − {{loan}} = {{hpInterest}}',
            'PCP interest:',
            '  {{pcpRepaid}} + {{balloon|gbp}} − {{loan}}',
            '  = {{pcpInterest}}',
            'More: {{pcpInterest}} − {{hpInterest}}',
            '  = <span class="hl">{{more}}</span>'
          ] },
          { pln: 'At the same APR, the PCP charges {{more}} more interest than the HP.' }
        ] },
        'The rate is the same; what differs is how much is owed, and for how long. Under HP the whole loan falls month by month. Under a PCP the balloon\'s share stays owed in full until the end, and is charged interest all that time: {{balloonInt}} of the PCP\'s interest is the interest on the balloon.',
        { box: 'trap', tag: 'Trap question', body: [
          'The PCP is {{P}} a month and the HP {{M}}, at the same APR. Is the PCP the cheaper way to borrow?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> It charges {{more}} more interest. The payment is lower because {{balloon|gbp}} is left to pay at the end.'
          ] } }
        ] }
      ]
    },
    {
      title: 'The three choices at the end of a PCP',
      body: [
        'At the end of a PCP you can pay the balloon (and any option fee) and keep the car; hand the car back and pay nothing more, if it is within the agreed miles and in fair condition; or part-exchange it.^[mh-pcp]',
        { term: 'The <dfn>equity</dfn> in the car at the end is what it is worth, less the balloon. When it is worth less than the balloon, the gap is <dfn>negative equity</dfn>.' },
        'No one knows at the start what the car will be worth in four years; the two values below are invented, to show both cases.',
        { box: 'example', tag: 'Worked example: two end values', body: [
          { mb: [
            'Worth {{endHigh|gbp}}:',
            '  {{endHigh|gbp}} − {{balloon|gbp}} = {{equityHigh}}',
            'Worth {{endLow|gbp}}:',
            '  {{balloon|gbp}} − {{endLow|gbp}} = {{shortLow}}'
          ] },
          { pln: 'Worth {{endHigh|gbp}}, the car has {{equityHigh}} of equity once the balloon is paid. Worth {{endLow|gbp}}, it is {{shortLow}} short of the balloon, and handing it back costs nothing more: the lender, not you, bears that shortfall.' }
        ] }
      ]
    },
    {
      title: 'Ending early: the half rule',
      body: [
        'You can end a regulated hire purchase agreement, which most PCPs are too, at any time before the final payment falls due, and hand the car back.^[s99] You then pay whatever brings what you have paid, plus anything due and unpaid, up to half the total price, unless the agreement asks for less.^[s100] The total price includes the deposit and the option fee^[s189], and on a PCP the balloon, so a PCP reaches half much later.^[mh-pcp] This assumes every payment was made on time and the car is in reasonable condition.',
        { box: 'example', tag: 'Worked example: when each reaches half', body: [
          { mb: [
            'HP half: {{hpTotal}} × {{half|pct0}}',
            '  = {{hpHalf}}',
            'HP payments needed:',
            '  ({{hpHalf}} − {{deposit|gbp}}) ÷ {{M}}',
            '  = {{hpRatio}}',
            'PCP half: {{pcpTotal}} × {{half|pct0}}',
            '  = {{pcpHalf}}',
            'PCP payments needed:',
            '  ({{pcpHalf}} − {{deposit|gbp}}) ÷ {{P}}',
            '  = {{pcpRatio}}'
          ] },
          { pln: 'The HP reaches half with payment {{hpK}} of {{n|count}}; the PCP not until payment {{pcpK}}. After a year, handing the car back costs {{hpLeave}} more on the HP and {{pcpLeave}} more on the PCP.' }
        ] }
      ]
    },
    {
      title: 'Comparing by net cost, not the monthly payment',
      body: [
        { term: 'The <dfn>net cost</dfn> of having a car for a time is everything paid, less what the car is worth to you at the end if you own it.' },
        'Take the car to be worth {{endValue|gbp}} after four years, an invented figure, whichever way it was paid for, and leave aside the month before the balloon and what the money could have earned elsewhere.',
        { box: 'example', tag: 'Worked example: net cost over four years', body: [
          { mb: [
            'Cash: {{price|gbp}} − {{endValue|gbp}}',
            '  = {{cashNet}}',
            'HP: {{hpTotal}} − {{endValue|gbp}}',
            '  = {{hpNet}}',
            'PCP, keep: {{pcpTotal}} − {{endValue|gbp}}',
            '  = {{keepNet}}',
            'PCP, hand back:',
            '  {{deposit|gbp}} + {{pcpRepaid}}',
            '  = {{handBack}}'
          ] },
          { pln: 'Kept, the PCP costs {{keepMore}} more than the HP over the four years. Handed back, it costs {{handBack}} and leaves no car: a car worth {{endValue|gbp}} is given up to avoid a {{balloon|gbp}} balloon.' }
        ] },
        'A lower monthly payment usually comes from a longer term or a bigger balloon, and both mean more owed for longer, so more interest. Over {{years5}} years instead of {{years}}, the same HP payment falls by {{lower60}} and the interest rises by {{more60}}.'
      ]
    }
  ],

  faq: [
    { q: 'Is PCP cheaper than HP?', a: 'Not at the same APR. In the example the PCP\'s payment is {{P}} against the HP\'s {{M}}, but it charges {{pcpInterest}} of interest against {{hpInterest}}, because the {{balloon|gbp}} balloon is owed for the whole term.' },
    { q: 'Why is the PCP monthly payment lower?', a: 'The payments clear only the part of the loan the balloon does not. The {{balloon|gbp}} balloon is worth {{pvb}} today at the APR, so the payments clear the other {{rest}}.' },
    { q: 'What happens at the end of a PCP?', a: 'You can pay the balloon and keep the car, hand it back and pay nothing more if it is within the agreed miles and in fair condition, or part-exchange it.' },
    { q: 'When can I hand an HP or PCP car back?', a: 'At any time before the final payment falls due, under section 99 of the Consumer Credit Act 1974. You then bring what you have paid up to half the total price, unless the agreement asks for less. In the example the HP reaches half with payment {{hpK}}, the PCP with payment {{pcpK}}.' },
    { q: 'Does the balloon count in a PCP\'s total amount payable?', a: 'Yes. The example PCP\'s total is {{pcpTotal}}, the balloon and the option fee included.' }
  ],

  sources: {
    'mh-hp': { publisher: 'MoneyHelper', title: 'Buying a car with hire purchase', url: 'https://www.moneyhelper.org.uk/en/everyday-money/buying-and-running-a-car/buying-a-car-through-hire-purchase', checked: '21 December 2026' },
    'mh-pcp': { publisher: 'MoneyHelper', title: 'Personal contract purchase (PCP)', url: 'https://www.moneyhelper.org.uk/en/everyday-money/buying-and-running-a-car/financing-buying-car-personal-contract-purchase-pcp', checked: '21 December 2026' },
    s99: { publisher: 'legislation.gov.uk', title: 'Consumer Credit Act 1974, section 99: right to terminate hire-purchase etc. agreements', url: 'https://www.legislation.gov.uk/ukpga/1974/39/section/99', checked: '21 December 2026' },
    s100: { publisher: 'legislation.gov.uk', title: 'Consumer Credit Act 1974, section 100: liability of debtor on termination of hire-purchase etc. agreement', url: 'https://www.legislation.gov.uk/ukpga/1974/39/section/100', checked: '21 December 2026' },
    s189: { publisher: 'legislation.gov.uk', title: 'Consumer Credit Act 1974, section 189: definitions', url: 'https://www.legislation.gov.uk/ukpga/1974/39/section/189', checked: '21 December 2026' }
  },
  related: { tools: ['car-finance-calculator'], lessons: ['car-finance/2', 'car-finance/3', 'car-finance/5'] },
  closing: 'This is a mathematical education article, not financial advice. The car, prices, rates and values on this page are invented.'
};
