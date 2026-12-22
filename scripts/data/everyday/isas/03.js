/* ISAs and savings tax, Module 3: Lifetime ISAs.
 *
 * Content only. scripts/build-lessons.js turns this into
 * everyday/isas/module-3/index.html (a free series:
 * .claude/rules/lesson-standard.md, "Free series").
 *
 * Written 22 Dec 2026 (Q81). Every Lifetime ISA figure (the yearly limit, the
 * bonus, the withdrawal charge, the price cap for a first home and the charge
 * above it) is named by path into /assets/tax-rates.js. The home's price is
 * invented. We assume no interest or growth, so the charges are worked on
 * what was paid in and the bonus alone. Source: GOV.UK, Lifetime ISA
 * (gov.uk/lifetime-isa), checked 22 Dec 2026.
 */
'use strict';

var inputs = {
  price: 480000, whole: 1
};

var results = {
  bonusAmt: { is: 'limit * bonus', as: 'gbp' },
  fund: { is: 'limit + bonusAmt', as: 'gbp' },
  chargeAmt: { is: 'fund * charge', as: 'gbp' },
  back: { is: 'fund - chargeAmt', as: 'gbp' },
  lost: { is: 'limit - back', as: 'gbp', sign: 'positive' },
  lostShare: { is: 'lost / limit', as: 'pct2' },
  capAmt: { is: 'fund * capCharge', as: 'gbp' },
  capBack: { is: 'fund - capAmt', as: 'gbp' }
};

module.exports = {
  course: 'isas',
  module: 3,
  title: 'Lifetime ISAs',
  sub: 'The Lifetime ISA: the government\'s bonus on a year\'s payments, why the charge for taking money out early returns less than was paid in, and a first home above the price cap.',
  description: 'Lifetime ISA maths: the bonus on a year\'s limit, why a withdrawal charge at the same rate returns less than was paid in, and a first home above the cap.',
  next: 'Module 4 follows the same deposit for ten years in an ISA and in a taxed account, with the tax worked each year.',
  taxYear: '2026/27',

  tax: {
    limit: 'lifetimeIsa.limit', bonus: 'lifetimeIsa.bonus', charge: 'lifetimeIsa.withdrawalCharge',
    cap: 'lifetimeIsa.propertyCap', capCharge: 'lifetimeIsa.aboveCapCharge', isa: 'isa.allowance'
  },

  inputs: inputs,
  results: results,

  problem: [
    'You pay {{limit|gbp}} into a Lifetime ISA in a year, and the government adds its bonus.',
    'If you take it all out a year later for something other than a first home, do you get back what you paid in? And what if you use it for a first home costing {{price|gbp}}?',
    'By the end of this module you\'ll be able to work out both. (The answers are in sections 2 and 3.)'
  ],
  one: 'A Lifetime ISA adds a bonus to what you pay in, and charges a share of the whole fund, bonus included, if you take money out for anything else, so the same share in and out leaves you with less than you paid.',
  outcomes: [
    'Work out the bonus on a year\'s payments.',
    'Work out what an early withdrawal returns after the charge.',
    'Explain why a charge equal to the bonus rate returns less than was paid in.',
    'Work out what is left after the charge for a first home above the price cap.'
  ],
  why: 'The bonus and the charge are both quoted as round shares, which makes them easy to misread as cancelling out. They do not, and the difference is a sum worth doing before paying in.',

  sections: [
    {
      title: 'The bonus',
      body: [
        { term: 'A <dfn>Lifetime ISA</dfn> is an ISA for buying a first home or for later life. You can open one from 18 until 40 and pay in until 50, up to {{limit|gbp}} a tax year, and the government adds a bonus of {{bonus|pct0}} of each payment. Its payments count towards the {{isa|gbp}} ISA allowance.' },
        'In this module the rules are those GOV.UK gave on 22 December 2026, as held in the site\'s tax table for {tax year} (<a href="https://www.gov.uk/lifetime-isa">GOV.UK, Lifetime ISA</a>). The home\'s price is invented, and we assume the money earns no interest or growth, so every figure comes from what is paid in and the bonus.',
        { box: 'example', tag: 'Worked example: a year\'s limit', body: [
          { mb: [
            'Bonus: {{limit|gbp}} × {{bonus|pct0}} = {{bonusAmt}}',
            'In the account:',
            '  {{limit|gbp}} + {{bonusAmt}} = <span class="hl">{{fund}}</span>'
          ] },
          { pln: 'Paying in the year\'s limit of {{limit|gbp}} brings a bonus of {{bonusAmt}}, so {{fund}} is in the account.' }
        ] },
        { recap: [
          'Bonus = payments × {{bonus|pct0}}, up to {{bonusAmt}} a year.',
          'Here {{limit|gbp}} paid in becomes {{fund}}.'
        ] }
      ]
    },
    {
      title: 'Taking money out early',
      body: [
        { term: 'An <dfn>unauthorised withdrawal</dfn> is money taken out of a Lifetime ISA for anything other than a first home, reaching 60, or terminal illness. It is charged {{charge|pct0}} of the amount taken out.' },
        { box: 'example', tag: 'Worked example: taking it all out', body: [
          { mb: [
            'Charge: {{fund}} × {{charge|pct0}} = {{chargeAmt}}',
            'Back: {{fund}} − {{chargeAmt}} = {{back}}',
            'Paid in: {{limit|gbp}}',
            'Short: {{limit|gbp}} − {{back}}',
            '  = <span class="hl">{{lost}}</span>'
          ] },
          { pln: 'The charge is on the whole {{fund}}, bonus included, so you get back {{back}}: {{lost}} less than the {{limit|gbp}} you paid in, a loss of {{lostShare}} of it.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'The bonus is {{bonus|pct0}} and the charge is {{charge|pct0}}. Does the charge just take the bonus back?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> The bonus is a share of what you paid; the charge is a share of what you paid plus the bonus. On {{limit|gbp}}, the bonus is {{bonusAmt}} but the charge is {{chargeAmt}}.'
          ] } }
        ] },
        { box: 'think', body: [
          '"The charge is on the bigger number. A quarter of the fund is more than a quarter of what I paid, so I come out behind."'
        ] },
        { recap: [
          'The charge is on the whole fund, bonus included.',
          'Here {{limit|gbp}} paid in comes back as {{back}}.'
        ] }
      ]
    },
    {
      title: 'A first home above the cap',
      body: [
        'Money used for a first home costing up to {{cap|gbp}} is taken out with no charge. Above that price, GOV.UK says a charge of {{capCharge|pct0}} applies instead.',
        { box: 'example', tag: 'Worked example: a home at {{price|gbp}}', body: [
          { mb: [
            'Above the cap: {{price|gbp}} > {{cap|gbp}}',
            'Charge: {{fund}} × {{capCharge|pct0}} = {{capAmt}}',
            'Back: {{fund}} − {{capAmt}}',
            '  = <span class="hl">{{capBack}}</span>'
          ] },
          { pln: 'For a first home at {{price|gbp}}, above the {{cap|gbp}} cap, the charge is {{capAmt}} and {{capBack}} goes towards the home, against {{limit|gbp}} paid in. At or below the cap, all {{fund}} would.' }
        ] },
        { wonder: {
          title: 'Can two buyers each use a Lifetime ISA for the same home?',
          body: [
            'Yes, GOV.UK says, if both are first-time buyers and the purchase meets the same conditions.'
          ]
        } },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'You pay {{limit|gbp}} into a Lifetime ISA in a year. What is the bonus?',
              verdict: '{{bonusAmt}}.',
              a: '{{limit|gbp}} × {{bonus|pct0}} = {{bonusAmt}}.',
              think: '"A quarter of what I pay in."'
            },
            {
              q: 'You take the whole {{fund}} out for something other than a home. What do you get back?',
              verdict: '{{back}}.',
              a: '{{fund}} × {{charge|pct0}} = {{chargeAmt}}, and {{fund}} − {{chargeAmt}} = {{back}}.',
              think: '"The charge is on the whole fund."'
            },
            {
              q: 'You use the {{fund}} for a first home costing {{price|gbp}}. What goes towards the home?',
              verdict: '{{capBack}}.',
              a: 'The price is above {{cap|gbp}}: {{fund}} × {{capCharge|pct0}} = {{capAmt}}, and {{fund}} − {{capAmt}} = {{capBack}}.',
              think: '"Above the cap the lower charge applies, still on the whole fund."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'thinking the withdrawal charge only takes the bonus back.', right: 'it is a share of the whole fund: {{back}} comes back from {{limit|gbp}} paid in.' },
            { wrong: 'thinking a home above {{cap|gbp}} cannot be bought with the money.', right: 'it can, with a {{capCharge|pct0}} charge on what is taken out.' },
            { wrong: 'paying more than {{limit|gbp}} a year to get a bigger bonus.', right: 'the bonus is on up to {{limit|gbp}} a tax year: at most {{bonusAmt}}.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Bonus = payments × bonus rate',
            'Fund = payments + bonus',
            'Early withdrawal back =',
            '  fund × (one − charge)',
            'Home above the cap: back =',
            '  fund × (one − cap charge)'
          ] }
        ] },
        { recap: [
          'Above the cap, the charge is {{capCharge|pct0}} of the fund.',
          'Here {{capBack}} of {{fund}} goes towards the home.'
        ] }
      ]
    }
  ],

  practice: [
    { q: 'You pay {{limit|gbp}} into a Lifetime ISA. What is in the account with the bonus?', answer: 'fund', explain: '{{limit|gbp}} × {{bonus|pct0}} = {{bonusAmt}}, and {{limit|gbp}} + {{bonusAmt}} = {{fund}}.' },
    { q: 'You take all {{fund}} out early, for something other than a home. What is the charge?', answer: 'chargeAmt', explain: '{{fund}} × {{charge|pct0}} = {{chargeAmt}}.' },
    { q: 'How much less than the {{limit|gbp}} you paid in do you get back?', answer: 'lost', explain: '{{fund}} − {{chargeAmt}} = {{back}}, and {{limit|gbp}} − {{back}} = {{lost}}.' },
    { q: 'What share of what you paid in is that?', answer: 'lostShare', explain: '{{lost}} ÷ {{limit|gbp}} = {{lostShare}}.' },
    { q: 'You use the {{fund}} for a first home costing {{price|gbp}}. What goes towards it?', answer: 'capBack', explain: '{{fund}} × {{capCharge|pct0}} = {{capAmt}}, and {{fund}} − {{capAmt}} = {{capBack}}.' },
    { q: 'What is the withdrawal charge taken from?', options: ['The whole fund, bonus included', 'The bonus only', 'What you paid in only'], answer: 'The whole fund, bonus included', explain: 'It is {{charge|pct0}} of the amount taken out, which includes the bonus: {{chargeAmt}} on {{fund}}.' }
  ]
};
