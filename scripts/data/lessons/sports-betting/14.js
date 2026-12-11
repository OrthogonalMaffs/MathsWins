/* Sports Betting Maths, Module 14: Free bets.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/sports-betting/module-14/index.html; the format and the teaching
 * standard are in .claude/rules/lesson-standard.md. Numbers work as in
 * Module 1.
 *
 * Offers are taught as things to value, once, under their terms (Jon's decision,
 * 10 December 2026): no "income", no sign-up schedules. Prices, the book and the
 * commission rate are examples chosen for the arithmetic.
 */
'use strict';

var inputs = {
  // A £10 free bet (stake not returned)
  free: 10,
  // A long price and a short one, each with an exchange lay price
  longBack: 6.00, longLay: 6.20,
  shortBack: 2.00, shortLay: 2.06,
  // The bookmaker's book on each market, and the exchange's commission
  book: 1.05, comm: 0.05,
  // A qualifying bet: £10 backed at 2.10, laid at 2.16
  qStake: 10, qBack: 2.10, qLay: 2.16,
  whole: 1
};

var results = {
  // Value on the market's fair chance (Module 3, in proportion)
  fairLong: { is: 'whole / (longBack * book)', as: 'pct2' },
  valueLong: { is: 'free * (longBack - whole) * fairLong', as: 'gbpAbs', sign: 'positive' },
  fairShort: { is: 'whole / (shortBack * book)', as: 'pct2' },
  valueShort: { is: 'free * (shortBack - whole) * fairShort', as: 'gbpAbs', sign: 'positive' },
  // Laying the free bet off
  layLong: { is: 'free * (longBack - whole) / (longLay - comm)', as: 'gbpAbs', sign: 'positive' },
  keptLong: { is: 'layLong * (whole - comm)', as: 'gbpAbs', sign: 'positive' },
  backWinsLong: { is: 'free * (longBack - whole) - layLong * (longLay - whole)', as: 'gbpAbs', sign: 'positive' },
  layShort: { is: 'free * (shortBack - whole) / (shortLay - comm)', as: 'gbpAbs', sign: 'positive' },
  keptShort: { is: 'layShort * (whole - comm)', as: 'gbpAbs', sign: 'positive' },
  keptShare: { is: 'keptLong / free', as: 'pct0' },
  // Kept against the value: commission costs, and the lay price against the fair price gains or loses
  fairPriceLong: { is: 'longBack * book', as: 'dec2' },
  keptNoComm: { is: 'free * (longBack - whole) / longLay', as: 'gbpAbs', sign: 'positive' },
  commCost: { is: 'keptNoComm - keptLong', as: 'gbpAbs', sign: 'positive' },
  layGain: { is: 'keptNoComm - valueLong', as: 'gbpAbs', sign: 'positive' },
  // The qualifying bet
  qLayStake: { is: 'qStake * qBack / (qLay - comm)', as: 'gbpAbs', sign: 'positive' },
  qLoss: { is: 'qStake - qLayStake * (whole - comm)', as: 'gbpAbs', sign: 'positive' },
  // The offer as a whole
  offer: { is: 'keptLong - qLoss', as: 'gbpAbs', sign: 'positive' }
};

module.exports = {
  course: 'sports-betting',
  module: 14,
  title: 'Free bets',
  sub: 'Free bets and offers: what a free bet is worth, why the price it goes on matters, and the maths of laying one off on an exchange.',
  description: 'Free bet maths: the value of a stake-not-returned free bet, choosing its price, laying it off on an exchange, and qualifying bets.',
  next: 'Next: Module 15, on hedging and cash-out: locking in a result partway, and what a cash-out offer is worth.',

  inputs: inputs,
  results: results,

  problem: [
    'A bookmaker offers a <strong>{{free|gbp}} free bet</strong> if you first place a {{qStake|gbp}} bet at evens or longer. The free bet\'s stake isn\'t returned if it wins.',
    'What is the free bet worth? Does it matter whether you put it on a price of {{shortBack|dec2}} or {{longBack|dec2}}? And what is the whole offer worth once the qualifying bet is counted?',
    '(The answers are in section 4.)'
  ],
  one: 'A free bet pays only the profit, stake × (price − 1), so it\'s worth more at longer prices; laying it off on an exchange fixes what it keeps, which differs from its value by the commission and by where the lay price sits against the fair price.',
  outcomes: [
    'Work out what a free bet is worth on the market\'s fair chance.',
    'Explain why a stake-not-returned free bet is worth more at a longer price.',
    'Work out the lay stake that locks in a free bet\'s value, and what it keeps.',
    'Work out the cost of a qualifying bet, and so the value of a whole offer.'
  ],
  why: 'Offers are priced to bring customers in, and their value is easy to overrate or underrate. The maths is the same as the rest of the course: a price, a chance and a margin, applied once to an offer\'s terms.',

  sections: [
    {
      title: 'What a free bet is worth',
      body: [
        { term: '<dfn>A free bet</dfn> (stake not returned): a bet you didn\'t pay for. If it wins, you get the profit, stake × (price − 1), but not the stake. If it loses, you lose nothing.' },
        'Its value is the profit times the chance of winning. The fair chance is the market\'s, with the margin taken out (Module 3):',
        { mb: [
          'At {{longBack|dec2}}, book {{book|pct0}}:',
          '  fair chance:',
          '  {{whole}} ÷ ({{longBack|dec2}} × {{book|pct0}}) = {{fairLong}}',
          '  value {{free|gbp}} × ({{longBack|dec2}} − {{whole}}) × {{fairLong|pct2}}',
          '  = <span class="hl">{{valueLong}}</span>',
          'At {{shortBack|dec2}}:',
          '  {{free|gbp}} × ({{shortBack|dec2}} − {{whole}}) × {{fairShort|pct2}}',
          '  = {{valueShort}}'
        ] },
        { pln: 'The same {{free|gbp}} free bet is worth {{valueLong}} at {{longBack|dec2}} but only {{valueShort}} at {{shortBack|dec2}}. Losing the stake from the pay-out costs more at short prices, where the stake is a big share of what comes back.' },
        { box: 'trap', tag: 'Trap question', body: [
          'A {{free|gbp}} free bet is worth {{free|gbp}}. Right?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> The stake never comes back, so it\'s worth the profit times the chance: {{valueLong}} at {{longBack|dec2}}, {{valueShort}} at {{shortBack|dec2}}, and always less than {{free|gbp}}.'
          ] } }
        ] },
        { recap: [
          'Free bet value = stake × (price − 1) × fair chance.',
          'Longer prices keep more of the value; it\'s always less than the stake.'
        ] }
      ]
    },
    {
      title: 'Laying it off',
      body: [
        'A free bet\'s value is an average; one free bet either pays or doesn\'t. Laying the same selection on an exchange (Module 13) turns it into a fixed amount.',
        { mb: [
          'Lay stake for the free bet at {{longBack|dec2}},',
          'laid at {{longLay|dec2}}, {{comm|pct0}} commission:',
          '  {{free|gbp}} × ({{longBack|dec2}} − {{whole}}) ÷ ({{longLay|dec2}} − {{comm|pct0}})',
          '  = {{layLong}}',
          'Kept if the selection loses:',
          '  {{free|gbp}} × ({{longBack|dec2}} − {{whole}})',
          '  ÷ ({{longLay|dec2}} − {{comm|pct0}}) × ({{whole}} − {{comm|pct0}})',
          '  = <span class="hl">{{keptLong}}</span>',
          'Kept if it wins: {{backWinsLong}}'
        ] },
        { pln: 'Laying {{layLong}} makes the result the same whichever way the match goes: about {{keptLong}}, {{keptShare}} of the free bet. Against its value of {{valueLong}}, commission costs {{commCost}}, and laying at {{longLay|dec2}}, below the fair price of {{fairPriceLong}}, gains {{layGain}}; a lay price above the fair price would cost instead. At {{shortBack|dec2}} the same method keeps only {{keptShort}}.' },
        { box: 'met', body: [
          'It\'s the same idea as Module 2\'s stakes that pay the same whatever happens, with the free bet as one side and the exchange as the other.'
        ] },
        { recap: [
          'Lay stake = free stake × (back price − 1) ÷ (lay price − commission).',
          'It keeps the lay stake × (1 − commission) either way.'
        ] }
      ]
    },
    {
      title: 'The qualifying bet and the terms',
      body: [
        { term: '<dfn>A qualifying bet</dfn>: the bet an offer requires first, with your own money. Laid off the same way, it usually costs a little.' },
        { mb: [
          'Back {{qStake|gbp}} at {{qBack|dec2}}, lay at {{qLay|dec2}}:',
          '  lay {{qStake|gbp}} × {{qBack|dec2}} ÷ ({{qLay|dec2}} − {{comm|pct0}})',
          '  = {{qLayStake}}',
          'Cost either way:',
          '  {{qStake|gbp}} − {{qLayStake}} × ({{whole}} − {{comm|pct0}})',
          '  = <span class="hl">{{qLoss}}</span>'
        ] },
        { pln: 'The qualifying bet costs about {{qLoss}} whichever way it goes: the gap between back and lay prices, and commission.' },
        { box: 'rule', tag: 'An offer is worth a fixed amount, once', body: [
          'An offer\'s value is set by its terms: the minimum price, the qualifying bet, whether the stake comes back, and when it expires. Work it out from those, once. It isn\'t income: each offer is a one-off on the bookmaker\'s terms, and the terms can change or the offer can be withdrawn.'
        ] },
        { wonder: {
          title: 'Why do bookmakers give free bets away?',
          body: [
            'To win customers who then bet with their own money, where every price carries the margin (Module 2). A free bet worth a few pounds is cheap if it brings in a customer who stakes hundreds at a margin of a few per cent.'
          ]
        } },
        { box: 'one', body: ['A free bet is worth stake × (price − 1) × fair chance, so longer prices keep more; laying it off fixes what it keeps, which differs from that value by the commission and by where the lay price sits against the fair price, and the qualifying bet\'s small cost comes off the total.'] },
        { recap: [
          'Qualifying bet cost = the gap between prices plus commission.',
          'Value an offer once, from its terms.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Free bet value at {{longBack|dec2}}: {{valueLong}}',
            '  at {{shortBack|dec2}}: {{valueShort}}',
            '',
            'Laid off at {{longLay|dec2}}: {{keptLong}}',
            'Qualifying bet cost: {{qLoss}}',
            'Whole offer, kept less the cost:',
            '  about <span class="hl">{{offer}}</span>'
          ] },
          { pln: 'The free bet is worth about {{valueLong}} at {{longBack|dec2}} and {{valueShort}} at {{shortBack|dec2}}. Laid off, it keeps {{keptLong}}; less the qualifying bet\'s {{qLoss}}, the whole offer is worth about {{offer}}, once.' }
        ] },
        { box: 'think', body: [
          '"A tenner free at six: fifty profit about one time in six, about eight pounds. At evens: ten profit half the time, five pounds. Laying off keeps a bit less, about seven seventy, then about fifty pence comes off to qualify."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What is a {{free|gbp}} free bet worth at {{shortBack|dec2}} on a book of {{book|pct0}}?',
              verdict: '{{valueShort}}.',
              a: 'Fair chance {{whole}} ÷ ({{shortBack|dec2}} × {{book|pct0}}) = {{fairShort}}; {{free|gbp}} × ({{shortBack|dec2}} − {{whole}}) × {{fairShort|pct2}} = {{valueShort}}.',
              think: '"Ten pounds of profit, a bit under half the time."'
            },
            {
              q: 'Laid off at {{shortLay|dec2}} with {{comm|pct0}} commission, what does that free bet keep?',
              verdict: '{{keptShort}}.',
              a: 'Lay {{free|gbp}} × ({{shortBack|dec2}} − {{whole}}) ÷ ({{shortLay|dec2}} − {{comm|pct0}}) = {{layShort}}; it keeps that × ({{whole}} − {{comm|pct0}}): {{keptShort}}.',
              think: '"Under half: short prices waste a free bet."'
            },
            {
              q: 'Why does the qualifying bet cost money even when laid off?',
              verdict: 'The lay price is above the back price, and commission is taken.',
              a: 'Backing at {{qBack|dec2}} and laying at {{qLay|dec2}} gives up the gap, and the exchange takes commission on what the lay wins: about {{qLoss}} here.',
              think: '"Buy at one price, sell at a worse one, pay a fee."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'valuing a free bet at its stake.', right: 'it\'s the profit times the chance: {{valueLong}} at {{longBack|dec2}}.' },
            { wrong: 'putting a free bet on a short price.', right: 'it loses the stake from the pay-out; {{valueShort}} at {{shortBack|dec2}} against {{valueLong}} at {{longBack|dec2}}.' },
            { wrong: 'forgetting the qualifying bet.', right: 'it usually costs a little: {{qLoss}} here.' },
            { wrong: 'treating offers as income.', right: 'each is a one-off, worth a fixed amount under its terms.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Free bet value =',
            '  stake × (price − {{whole}}) × fair chance',
            '',
            'Lay stake = stake × (back − {{whole}})',
            '  ÷ (lay − commission)',
            'Kept = lay stake × ({{whole}} − commission)',
            '',
            'Qualifying lay = stake × back',
            '  ÷ (lay − commission)'
          ] }
        ] },
        { recap: [
          'A free bet is worth the profit times the fair chance; longer prices keep more.',
          'Laying off fixes the value; the qualifying bet costs a little.',
          'The opening problem: about {{offer}} for the whole offer, once.'
        ] }
      ]
    }
  ],

  tool: { name: 'freebet', intro: 'Type the free bet\'s stake and type, the price you back it at and that market\'s book; it gives the free bet\'s value on the fair chance. With a lay price, commission and a qualifying bet, it also gives the lay-off and what the whole offer is worth.' },

  practice: [
    { q: 'What is the fair chance of a selection at {{longBack|dec2}} in a market whose book is {{book|pct0}}?', answer: 'fairLong', explain: '{{whole}} ÷ ({{longBack|dec2}} × {{book|pct0}}) = {{fairLong}}.' },
    { q: 'What is a {{free|gbp}} free bet worth at {{longBack|dec2}}, on that chance?', answer: 'valueLong', explain: '{{free|gbp}} × ({{longBack|dec2}} − {{whole}}) × {{fairLong|pct2}} = {{valueLong}}.' },
    { q: 'What lay stake at {{longLay|dec2}}, with {{comm|pct0}} commission, locks in that free bet?', answer: 'layLong', explain: '{{free|gbp}} × ({{longBack|dec2}} − {{whole}}) ÷ ({{longLay|dec2}} − {{comm|pct0}}) = {{layLong}}.' },
    { q: 'How much does the free bet keep, laid off that way?', answer: 'keptLong', explain: '{{free|gbp}} × ({{longBack|dec2}} − {{whole}}) ÷ ({{longLay|dec2}} − {{comm|pct0}}) × ({{whole}} − {{comm|pct0}}) = {{keptLong}}.' },
    { q: 'What lay stake at {{qLay|dec2}} matches a {{qStake|gbp}} qualifying bet at {{qBack|dec2}}?', answer: 'qLayStake', explain: '{{qStake|gbp}} × {{qBack|dec2}} ÷ ({{qLay|dec2}} − {{comm|pct0}}) = {{qLayStake}}.' },
    { q: 'How much does that qualifying bet cost, either way?', answer: 'qLoss', explain: '{{qStake|gbp}} − {{qLayStake}} × ({{whole}} − {{comm|pct0}}) = {{qLoss}}.' },
    { q: 'A stake-not-returned free bet: where is it worth most?', options: ['At a longer price', 'At a shorter price', 'It\'s worth the same anywhere'], answer: 'At a longer price', explain: 'The lost stake is a smaller share of the pay-out at longer prices: {{valueLong}} at {{longBack|dec2}} against {{valueShort}} at {{shortBack|dec2}}.' }
  ]
};
