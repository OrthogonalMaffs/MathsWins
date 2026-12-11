/* Sports Betting Maths, Module 13: Exchanges.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/sports-betting/module-13/index.html; the format and the teaching
 * standard are in .claude/rules/lesson-standard.md. Numbers work as in
 * Module 1.
 *
 * Prices and commission rates are examples chosen for the arithmetic; each
 * exchange's rules give its own rates. The Expert Fee is cited in-page.
 */
'use strict';

var inputs = {
  // A bookmaker's price on the draw, and an exchange's back and lay prices
  bookie: 2.90, back: 3.06, lay: 3.10,
  // Commission rates on net winnings
  comm: 0.05, lowComm: 0.02,
  stake: 10,
  // An exchange market's best back prices: home, draw, away
  eHome: 2.26, eDraw: 3.10, eAway: 4.20,
  // A bookmaker's book for comparison (Module 2's match)
  bHome: 2.10, bDraw: 3.40, bAway: 3.60,
  whole: 1
};

var results = {
  // Backing on the exchange, after commission
  backAfter: { is: 'whole + (back - whole) * (whole - comm)', as: 'dec3' },
  backAfterLow: { is: 'whole + (back - whole) * (whole - lowComm)', as: 'dec3' },
  backProfit: { is: 'stake * (back - whole) * (whole - comm)', as: 'gbpAbs', sign: 'positive' },
  bookieProfit: { is: 'stake * (bookie - whole)', as: 'gbpAbs', sign: 'positive' },
  extra: { is: 'backProfit - bookieProfit', as: 'gbpAbs', sign: 'positive' },
  backBreak: { is: 'whole / backAfter', as: 'pct1' },
  bookieBreak: { is: 'whole / bookie', as: 'pct1' },
  // Laying
  liability: { is: 'stake * (lay - whole)', as: 'gbpAbs', sign: 'positive' },
  layWin: { is: 'stake * (whole - comm)', as: 'gbpAbs', sign: 'positive' },
  layBreak: { is: '(whole - comm) / ((lay - whole) + (whole - comm))', as: 'pct1' },
  layNot: { is: 'whole - layBreak', as: 'pct1' },
  // Books
  eBook: { is: 'whole / eHome + whole / eDraw + whole / eAway', as: 'pct1' },
  bBook: { is: 'whole / bHome + whole / bDraw + whole / bAway', as: 'pct1' }
};

module.exports = {
  course: 'sports-betting',
  module: 13,
  title: 'Exchanges',
  sub: 'Betting exchanges: backing and laying, liability, commission on net winnings, and how an exchange price compares with a bookmaker\'s.',
  description: 'Betting exchange maths: back and lay bets, lay liability, commission on net winnings, break-even chances, and comparing exchange and bookmaker prices.',
  next: 'Next: Module 14, on free bets and offers: what they are really worth, and the maths of laying one off.',

  inputs: inputs,
  results: results,

  problem: [
    'A bookmaker offers the draw at <strong>{{bookie|dec2}}</strong>. A betting exchange shows the draw to back at <strong>{{back|dec2}}</strong> and to lay at <strong>{{lay|dec2}}</strong>, and charges {{comm|pct0}} commission on net winnings.',
    'Which is the better price to back the draw at, once commission is paid? And if you lay the draw for {{stake|gbp}} instead, what can you win and what can you lose?',
    '(The answers are in section 4.)'
  ],
  one: 'An exchange price is worth 1 + (price − 1) × (1 − commission) as a bookmaker\'s price; a lay is a bet against the result, risking the liability, (price − 1) × stake, to win the stake.',
  outcomes: [
    'Work out what an exchange price is worth after commission, and compare it with a bookmaker\'s.',
    'Settle a back bet and a lay bet, and work out a lay\'s liability.',
    'Work out the break-even chance for a back and for a lay.',
    'Explain why an exchange\'s book is close to 100% and what it charges instead.'
  ],
  why: 'An exchange lets you bet against a result as well as on it, and its prices carry no bookmaker\'s margin. Its cost is commission instead, which changes how its prices compare.',

  sections: [
    {
      title: 'Backing and commission',
      body: [
        { term: '<dfn>A betting exchange</dfn>: a market where bettors bet with each other. One side backs a result; the other side lays it. The exchange matches them and charges a fee.' },
        { term: '<dfn>Commission</dfn>: a share of your net winnings on a market, taken when you win. A market where you lose costs no commission. Rates differ by exchange and by market; each market\'s rules give its rate.' },
        { box: 'example', tag: 'Worked example: backing at {{back|dec2}}', body: [
          { mb: [
            'Profit if it wins, {{comm|pct0}} commission:',
            '  {{stake|gbp}} × ({{back|dec2}} − {{whole}}) × ({{whole}} − {{comm|pct0}})',
            '  = {{backProfit}}',
            'As a bookmaker\'s price:',
            '  {{whole}} + ({{back|dec2}} − {{whole}}) × ({{whole}} − {{comm|pct0}})',
            '  = <span class="hl">{{backAfter}}</span>'
          ] },
          { pln: 'After commission, {{back|dec2}} on the exchange pays like {{backAfter}} at a bookmaker. That beats the bookmaker\'s {{bookie|dec2}}: {{extra}} more on a {{stake|gbp}} winner. At {{lowComm|pct0}} commission it would be worth {{backAfterLow}}.' }
        ] },
        { recap: [
          'Commission comes off net winnings only.',
          'Exchange price as a bookmaker\'s price: 1 + (price − 1) × (1 − commission).'
        ] }
      ]
    },
    {
      title: 'Laying',
      body: [
        { term: '<dfn>Laying</dfn>: betting that a result won\'t happen, by taking the other side of someone\'s back bet. If the result doesn\'t happen, you win their stake. If it does, you pay what they win.' },
        { term: '<dfn>Liability</dfn>: what a lay can lose: the backer\'s profit, (price − 1) × stake.' },
        { mb: [
          'Lay {{stake|gbp}} at {{lay|dec2}}:',
          'Draw doesn\'t happen: win',
          '  {{stake|gbp}} × ({{whole}} − {{comm|pct0}}) = {{layWin}}',
          'Draw happens: lose the liability',
          '  {{stake|gbp}} × ({{lay|dec2}} − {{whole}}) = <span class="hl">{{liability}}</span>'
        ] },
        { pln: 'Laying {{stake|gbp}} at {{lay|dec2}} risks {{liability}} to win {{layWin}}. The "stake" on a lay is the backer\'s stake; the money at risk is the liability, which is bigger whenever the price is above 2.00.' },
        { box: 'trap', tag: 'Trap question', body: [
          'Laying at a long price is safe, because the result probably won\'t happen. Right?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> It\'s probably a small win, with a big loss when it does happen. At {{lay|dec2}} the liability is already {{liability}} on a {{stake|gbp}} lay; at 10.00 it would be nine times the stake. Whether it\'s good depends on the chance, as every bet does.'
          ] } }
        ] },
        { recap: [
          'A lay wins the stake (less commission) if the result doesn\'t happen.',
          'It loses the liability, (price − 1) × stake, if it does.'
        ] }
      ]
    },
    {
      title: 'Break-even chances and the book',
      body: [
        'Every bet breaks even at some chance (Module 4). Commission moves it:',
        { mb: [
          'Back at {{back|dec2}}, {{comm|pct0}} commission:',
          '  {{whole}} ÷ {{backAfter}} = {{backBreak}}',
          'Back at the bookmaker\'s {{bookie|dec2}}:',
          '  {{whole}} ÷ {{bookie|dec2}} = {{bookieBreak}}',
          'Lay at {{lay|dec2}}: the draw must',
          '  happen less than {{layBreak}} of the time'
        ] },
        { pln: 'Backing on the exchange needs the draw at least {{backBreak}} of the time, against {{bookieBreak}} at the bookmaker. Laying at {{lay|dec2}} needs it to happen less than {{layBreak}} of the time. If the true chance is anywhere between {{layBreak}} and {{backBreak}}, neither backing nor laying has an edge.' },
        'An exchange takes no margin in its prices, so its book is close to 100%:',
        { mb: [
          'Exchange best back prices:',
          '  {{eHome|dec2}}, {{eDraw|dec2}}, {{eAway|dec2}}: book {{eBook}}',
          'Bookmaker (Module 2):',
          '  {{bHome|dec2}}, {{bDraw|dec2}}, {{bAway|dec2}}: book {{bBook}}'
        ] },
        { pln: 'The exchange\'s book is {{eBook}}, the bookmaker\'s {{bBook}}. The exchange\'s cost is the commission on winnings instead, plus the gap between back and lay prices.' },
        { box: 'rule', tag: 'Exchanges charge winners more', body: [
          'Exchanges don\'t limit winning customers\' stakes the way some bookmakers do, but they can charge them more. Betfair introduced an Expert Fee from 6 January 2025, based on gross profit over a rolling 52 weeks: nothing below £25,000, then 20%, and 40% above £100,000 (Racing Post, <em>Betfair to introduce new commission system for 2025 as premium charge is dropped</em>). Check an exchange\'s current terms for the rates that apply.'
        ] },
        { box: 'one', body: ['Commission turns an exchange price into 1 + (price − 1) × (1 − commission); a lay risks the liability to win the stake; compare every price at its break-even chance.'] },
        { recap: [
          'Break-even chance = 1 ÷ the price after commission.',
          'An exchange\'s book is near 100%; its cost is commission and the back–lay gap.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Back at {{back|dec2}}, {{comm|pct0}} commission:',
            '  worth <span class="hl">{{backAfter}}</span>, against {{bookie|dec2}}',
            '',
            'Lay {{stake|gbp}} at {{lay|dec2}}:',
            '  win {{layWin}} if no draw',
            '  lose <span class="hl">{{liability}}</span> if a draw'
          ] },
          { pln: 'To back the draw, the exchange\'s {{back|dec2}} is worth {{backAfter}} after commission, better than the bookmaker\'s {{bookie|dec2}}. Laying {{stake|gbp}} at {{lay|dec2}} wins {{layWin}} if there\'s no draw and loses {{liability}} if there is.' }
        ] },
        { box: 'think', body: [
          '"Three-oh-six: two-oh-six profit, less five per cent, about one-ninety-six. So about two-ninety-six, better than two-ninety. Laying at three-ten: lose two-ten per pound, win ninety-five pence."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What is {{back|dec2}} worth as a bookmaker\'s price at {{lowComm|pct0}} commission?',
              verdict: '{{backAfterLow}}.',
              a: '{{whole}} + ({{back|dec2}} − {{whole}}) × ({{whole}} − {{lowComm|pct0}}) = {{backAfterLow}}.',
              think: '"Two-oh-six less two per cent: about two-oh-two, plus one."'
            },
            {
              q: 'You lay {{stake|gbp}} at {{lay|dec2}}. What is your liability?',
              verdict: '{{liability}}.',
              a: '{{stake|gbp}} × ({{lay|dec2}} − {{whole}}) = {{liability}}.',
              think: '"Two-ten per pound of the backer\'s stake."'
            },
            {
              q: 'For the lay at {{lay|dec2}} to break even, how often must the draw not happen?',
              verdict: 'At least {{layNot}} of the time.',
              a: 'It must happen less than {{layBreak}} of the time, so not happen at least {{layNot}}.',
              think: '"Risking two-ten to win ninety-five: you need to win about seven times in ten."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'comparing an exchange price with a bookmaker\'s before commission.', right: 'take commission off the profit first: {{back|dec2}} is worth {{backAfter}} here.' },
            { wrong: 'thinking a lay of {{stake|gbp}} risks {{stake|gbp}}.', right: 'it risks the liability, {{liability}} at {{lay|dec2}}.' },
            { wrong: 'thinking commission is charged on every bet.', right: 'it\'s charged on net winnings in a market; a losing market costs none.' },
            { wrong: 'thinking an exchange can\'t charge a winner more.', right: 'Betfair\'s Expert Fee charges its most profitable customers more.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Exchange price after commission:',
            '  {{whole}} + (price − {{whole}}) × ({{whole}} − commission)',
            'Back break-even: {{whole}} ÷ that',
            '',
            'Lay: win stake × ({{whole}} − commission)',
            '  lose liability = stake × (price − {{whole}})',
            'Lay break-even: result happens',
            '  less than ({{whole}} − c) ÷ (price − c)'
          ] }
        ] },
        { recap: [
          'Compare an exchange price after commission.',
          'A lay risks the liability to win the stake.',
          'The opening problem: {{back|dec2}} is worth {{backAfter}}; laying {{stake|gbp}} at {{lay|dec2}} risks {{liability}} to win {{layWin}}.'
        ] }
      ]
    }
  ],

  tool: { name: 'exchange', intro: 'Type a decimal price, a stake and the commission rate; it settles a back bet and a lay bet both ways, with the liability and each one\'s break-even chance.' },

  practice: [
    { q: 'You back {{stake|gbp}} at {{back|dec2}} with {{comm|pct0}} commission and it wins. What is your profit?', answer: 'backProfit', explain: '{{stake|gbp}} × ({{back|dec2}} − {{whole}}) × ({{whole}} − {{comm|pct0}}) = {{backProfit}}.' },
    { q: 'What is {{back|dec2}} worth as a bookmaker\'s price at {{comm|pct0}} commission?', answer: 'backAfter', explain: '{{whole}} + ({{back|dec2}} − {{whole}}) × ({{whole}} − {{comm|pct0}}) = {{backAfter}}.' },
    { q: 'What chance does a back at {{back|dec2}} need to break even at {{comm|pct0}} commission?', answer: 'backBreak', explain: '{{whole}} ÷ {{backAfter}} = {{backBreak}}.' },
    { q: 'You lay {{stake|gbp}} at {{lay|dec2}}. What is your liability?', answer: 'liability', explain: '{{stake|gbp}} × ({{lay|dec2}} − {{whole}}) = {{liability}}.' },
    { q: 'The lay wins. What do you get, after {{comm|pct0}} commission?', answer: 'layWin', explain: '{{stake|gbp}} × ({{whole}} − {{comm|pct0}}) = {{layWin}}.' },
    { q: 'What is the exchange\'s book with back prices {{eHome|dec2}}, {{eDraw|dec2}} and {{eAway|dec2}}?', answer: 'eBook', explain: '{{whole}} ÷ {{eHome|dec2}} + {{whole}} ÷ {{eDraw|dec2}} + {{whole}} ÷ {{eAway|dec2}} = {{eBook}}.' },
    { q: 'On an exchange, when is commission charged?', options: ['On net winnings in a market', 'On every bet placed', 'On every winning bet\'s stake'], answer: 'On net winnings in a market', explain: 'It\'s a share of what you win in a market overall; a market where you lose costs nothing.' }
  ]
};
