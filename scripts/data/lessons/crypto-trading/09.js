/* Crypto Trading, Module 9: APR and APY.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/crypto-trading/module-9/index.html; the format and the teaching
 * standard are in .claude/rules/lesson-standard.md.
 *
 * Rebuilt from the old in-page Module 9 ("Stablecoin & yield mathematics").
 * Kept: APY from APR and the number of payments, a yield paid in a token
 * whose price falls (its -46% and its break-even falls of 44.4%, 66.7%,
 * 83.3% and 90.9% are right), fee yield against yield paid in new tokens,
 * and compounding against a fixed cost each time. Corrected: 100% APR
 * compounded quarterly is 144.14%, not 114.4%; monthly is 161.30%, not
 * 126.8%; 500% APR compounded daily is 14,246%, not 14,641%. Dropped: the
 * "optimal frequency = √(2 × annual gas cost × APR)" rule (its units don't
 * work, and the best number of compoundings is found here by working each
 * one out), every named protocol, platform and network with its costs, the
 * "Ponzi test" and Anchor Protocol paragraph (no source), the "smart contract
 * risk premium" figures and the "true LP return" built from them. Every rate,
 * size and cost is a supposition. The crypto engine (/assets/crypto-engine.js)
 * does the same sums for the tool, and scripts/test-crypto-engine.js checks
 * the lesson's figures against it, including the best number of compoundings
 * (`best`, found by the engine and typed here with this note).
 */
'use strict';

var inputs = {
  apr: 1, n1: 1, n4: 4, n12: 12, n365: 365,
  tokY: 0.8, fall: 0.7, y2: 2, y5: 5, y10: 10,
  tvl: 100, fees: 5, emit: 25,
  dep: 10000, rate: 0.1, cost: 5,
  // compoundings a year that give the most after costs: bestCompounding(10000, 0.1, 5, 365), crypto engine
  best: 3,
  whole: 1
};

var results = {
  m12: { is: 'whole + apr / n12', as: 'dec6' },
  g12: { is: 'exp(n12 * ln(whole + apr / n12))', as: 'dec4' },
  q12: { is: 'exp(n12 * ln(whole + apr / n12)) - whole', as: 'pct2' },
  q1: { is: 'apr', as: 'pct2' },
  q4: { is: 'exp(n4 * ln(whole + apr / n4)) - whole', as: 'pct2' },
  q365: { is: 'exp(n365 * ln(whole + apr / n365)) - whole', as: 'pct2' },
  qLim: { is: 'exp(apr) - whole', as: 'pct2' },
  tokEnd: { is: '(whole + tokY) * (whole - fall)', as: 'dec2' },
  tokLoss: { is: 'whole - (whole + tokY) * (whole - fall)', as: 'pct0' },
  bef: { is: 'whole - whole / (whole + tokY)', as: 'pct2' },
  bef2: { is: 'whole - whole / (whole + y2)', as: 'pct2' },
  bef5: { is: 'whole - whole / (whole + y5)', as: 'pct2' },
  bef10: { is: 'whole - whole / (whole + y10)', as: 'pct2' },
  head: { is: '(fees + emit) / tvl', as: 'pct0' },
  feeY: { is: 'fees / tvl', as: 'pct0' },
  emitY: { is: 'emit / tvl', as: 'pct0' },
  m3: { is: 'whole + rate / best', as: 'dec6' },
  g3: { is: 'exp(best * ln(whole + rate / best))', as: 'dec6' },
  gain3: { is: 'dep * (exp(best * ln(whole + rate / best)) - whole - rate)', as: 'gbpRound' },
  c3: { is: 'best * cost', as: 'gbp' },
  net3: { is: 'dep * (exp(best * ln(whole + rate / best)) - whole - rate) - best * cost', as: 'gbpRound', sign: 'positive' },
  g365: { is: 'exp(n365 * ln(whole + rate / n365))', as: 'dec6' },
  gain365: { is: 'dep * (exp(n365 * ln(whole + rate / n365)) - whole - rate)', as: 'gbpRound' },
  c365: { is: 'n365 * cost', as: 'gbp' },
  loss365: { is: 'n365 * cost - dep * (exp(n365 * ln(whole + rate / n365)) - whole - rate)', as: 'gbpRound', sign: 'positive' },
  g12b: { is: 'exp(n12 * ln(whole + rate / n12))', as: 'dec6' },
  gain12: { is: 'dep * (exp(n12 * ln(whole + rate / n12)) - whole - rate)', as: 'gbpRound' },
  c12: { is: 'n12 * cost', as: 'gbp' },
  loss12: { is: 'n12 * cost - dep * (exp(n12 * ln(whole + rate / n12)) - whole - rate)', as: 'gbpRound', sign: 'positive' }
};

module.exports = {
  course: 'crypto-trading',
  module: 9,
  title: 'APR and APY',
  sub: 'What the same rate comes to when it is paid once a year, monthly or daily and reinvested, what a yield paid in a falling token is worth in pounds, where a headline yield comes from, and when compounding more often costs more than it earns.',
  description: 'APR against APY, a yield paid in a token whose price falls, fee yield against new tokens, and when compounding more often costs more than it earns.',
  next: 'Module 10 turns to the worst days: value at risk, expected shortfall, fat tails and the Kelly fraction.',

  inputs: inputs,
  results: results,

  problem: [
    'A rate of {{apr|pct0}} a year, paid monthly and reinvested: what does it come to over a year? And a yield of {{tokY|pct0}} a year paid in a token that falls {{fall|pct0}}: what is that in pounds?',
    'Separately: {{dep|gbp}} at {{rate|pct0}} a year, where each reinvestment costs {{cost|gbp}}. How often is it worth reinvesting?',
    'By the end of this module you\'ll be able to work it out. (The answers are in section 4.)'
  ],
  one: 'APY is APR with its payments reinvested, a yield is only worth what its token fetches, a headline yield can be mostly new tokens, and compounding more often pays only while each compounding earns more than it costs.',
  outcomes: [
    'Work out APY from APR and the number of payments a year.',
    'Work out what a yield paid in a falling token is worth, and the fall that wipes it out.',
    'Split a headline yield into fees and new tokens.',
    'Work out the gain from compounding after a fixed cost each time, and find the best number.'
  ],
  why: 'Yields are advertised as one large number. Which rate it is, what it is paid in and what each compounding costs decide what it is worth.',

  sections: [
    {
      title: 'APR and APY',
      body: [
        { term: '<dfn>APR</dfn> (annual percentage rate): a year\'s rate before any payment is reinvested. <dfn>APY</dfn> (annual percentage yield): what that rate comes to over a year when each payment is reinvested: (1 + APR ÷ n) to the power n, less 1, for n payments a year.' },
        { box: 'example', tag: 'Worked example: {{apr|pct0}} APR paid monthly', body: [
          { mb: [
            'Each month: {{whole}} + {{apr|pct0}} ÷ {{n12}} = {{m12}}',
            'A year: {{m12}} to the power {{n12}}',
            '= {{g12}}',
            'APY: {{g12}} − {{whole}} = <span class="hl">{{q12}}</span>'
          ] },
          { pln: 'Paid monthly and reinvested, {{apr|pct0}} APR comes to {{q12}} APY. It is the same rate, quoted after compounding.' }
        ] },
        { table: {
          head: ['Payments a year', 'APY at {{apr|pct0}} APR'],
          numeric: [0, 1],
          rows: [
            ['{{n1}}', '{{q1}}'], ['{{n4}}', '{{q4}}'], ['{{n12}}', '{{q12}}'], ['{{n365}}', '{{q365}}']
          ]
        } },
        { box: 'trap', tag: 'Trap question', body: [
          'Paid more and more often, can {{apr|pct0}} APR grow without limit?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> It approaches e to the power APR, less 1: {{qLim}} at {{apr|pct0}}. Daily payment, {{q365}}, is already close.'
          ] } }
        ] },
        { recap: [
          'APY = (1 + APR ÷ n) to the power n − 1.',
          'An APY is larger than its APR; ask which is quoted.'
        ] }
      ]
    },
    {
      title: 'A yield paid in a token',
      body: [
        'A yield paid in the token being held is a number of tokens. In pounds it is worth what those tokens fetch. Suppose {{tokY|pct0}} a year in tokens, and the token\'s price falls {{fall|pct0}} over the year.',
        { box: 'example', tag: 'Worked example: {{tokY|pct0}} in a token that falls {{fall|pct0}}', body: [
          { mb: [
            'Worth at the end, per £1:',
            '  ({{whole}} + {{tokY|pct0}}) × ({{whole}} − {{fall|pct0}}) = {{tokEnd}}',
            'Loss: {{whole}} − {{tokEnd}} = <span class="hl">{{tokLoss}}</span>',
            'Fall that wipes out the yield:',
            '  {{whole}} − {{whole}} ÷ ({{whole}} + {{tokY|pct0}})',
            '= {{bef}}'
          ] },
          { pln: 'The holder ends with more tokens, each worth less: {{tokEnd}} for every £1, a loss of {{tokLoss}}. Any fall beyond {{bef}} leaves them with less than they started with.' }
        ] },
        { table: {
          head: ['Yield in tokens', 'Fall that wipes it out'],
          numeric: [0, 1],
          rows: [
            ['{{tokY|pct0}}', '{{bef}}'], ['{{y2|pct0}}', '{{bef2}}'], ['{{y5|pct0}}', '{{bef5}}'], ['{{y10|pct0}}', '{{bef10}}']
          ]
        } },
        { box: 'think', body: [
          '"More tokens times a lower price. If the price falls by more than one minus one over (one plus the yield), I\'m behind."'
        ] },
        { term: '<dfn>Emissions</dfn>: new tokens a project creates and pays out as yield, as opposed to fees, which come from people paying to use it.' },
        'Suppose a pool holds £{{tvl}}m and pays out £{{fees}}m a year from fees and £{{emit}}m in new tokens. The headline yield is {{head}}; {{feeY}} comes from fees and {{emitY}} from emissions, which are worth what the new tokens fetch, and more tokens in circulation weigh on their price (Module 6).',
        { recap: [
          'In pounds: (1 + yield) × (1 + price change) − 1.',
          'A headline yield can be mostly new tokens.'
        ] }
      ]
    },
    {
      title: 'Compounding against a cost',
      body: [
        'On a blockchain, each reinvestment is a transaction with a fee. Suppose {{dep|gbp}} at {{rate|pct0}} a year, and {{cost|gbp}} for each compounding. Compounding n times a year gains {{dep|gbp}} × ((1 + rate ÷ n) to the power n − 1 − rate) over simple interest, and costs n × {{cost|gbp}}. Worked out for every n from 1 to {{n365}}, the most after costs comes at {{best}} times a year.',
        { box: 'example', tag: 'Worked example: {{best}} times a year', body: [
          { mb: [
            'Each period: {{whole}} + {{rate|pct0}} ÷ {{best}} = {{m3}}',
            'A year: {{m3}} to the power {{best}}',
            '= {{g3}}',
            'Gain over simple interest:',
            '  {{dep|gbp}} × ({{g3}} − {{whole}} − {{rate|pct0}})',
            '= {{gain3}}',
            'Costs: {{best}} × {{cost|gbp}} = {{c3}}',
            'After costs: {{gain3}} − {{c3}}',
            '= <span class="hl">{{net3}}</span>'
          ] },
          { pln: 'Compounding {{best}} times a year gains {{gain3}} over simple interest and costs {{c3}}, leaving {{net3}}: the most of any number of compoundings at these figures.' }
        ] },
        { box: 'example', tag: 'Worked example: daily', body: [
          { mb: [
            'Gain over simple interest:',
            '  {{dep|gbp}} × ({{g365}} − {{whole}} − {{rate|pct0}})',
            '= {{gain365}}',
            'Costs: {{n365}} × {{cost|gbp}} = {{c365}}',
            'Behind: {{c365}} − {{gain365}}',
            '= <span class="hl">{{loss365}}</span>'
          ] },
          { pln: 'Daily compounding gains {{gain365}} and costs {{c365}}: {{loss365}} behind simple interest. More often is not better when each time costs the same.' }
        ] },
        { wonder: {
          title: 'Then is compounding ever worth it at small sizes?',
          body: [
            'It depends on the deposit, the rate and the cost together. The gain grows with the deposit; the cost doesn\'t. At {{dep|gbp}} and {{rate|pct0}}, even monthly compounding is {{loss12}} behind; on a larger deposit, or with a smaller cost, the best number rises. The tool works it out for any figures.'
          ]
        } },
        { recap: [
          'Compounding gains on the deposit and costs per time.',
          'The best number is where the next compounding would earn less than it costs.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'APY, monthly: {{q12}}',
            'Token yield in pounds: loss {{tokLoss}}',
            'Best: {{best}} times, {{net3}}'
          ] },
          { pln: '{{apr|pct0}} APR paid monthly is {{q12}} APY. A {{tokY|pct0}} yield in a token that falls {{fall|pct0}} loses {{tokLoss}} in pounds. On {{dep|gbp}} at {{rate|pct0}} with {{cost|gbp}} a compounding, {{best}} times a year gives the most, {{net3}} over simple interest.' }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What is {{apr|pct0}} APR paid daily, as APY?',
              verdict: '{{q365}}.',
              a: '(1 + {{apr|pct0}} ÷ {{n365}}) to the power {{n365}}, less 1, is {{q365}}.',
              think: '"Reinvested every day: close to the limit of {{qLim}}."'
            },
            {
              q: 'A yield of {{y2|pct0}} in tokens: what fall in the token wipes it out?',
              verdict: '{{bef2}}.',
              a: '{{whole}} − {{whole}} ÷ ({{whole}} + {{y2|pct0}}) = {{bef2}}.',
              think: '"One over one plus the yield."'
            },
            {
              q: 'On {{dep|gbp}} at {{rate|pct0}} with {{cost|gbp}} a time, is monthly compounding ahead of simple interest?',
              verdict: 'No: {{loss12}} behind.',
              a: 'It gains {{gain12}} and costs {{c12}}.',
              think: '"Twelve fees against a small gain."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'comparing an APY with an APR.', right: '{{apr|pct0}} APR is {{q12}} APY paid monthly.' },
            { wrong: 'counting a token yield in tokens.', right: 'in pounds it lost {{tokLoss}} here.' },
            { wrong: 'treating new tokens as income like fees.', right: '{{emitY}} of the {{head}} here is emissions.' },
            { wrong: 'compounding as often as possible.', right: 'daily is {{loss365}} behind here; {{best}} times a year is best.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'APY = ({{whole}} + APR ÷ n)ⁿ − {{whole}}',
            'Limit: e to the power APR − {{whole}}',
            'Token yield in pounds:',
            '  ({{whole}} + y)({{whole}} + change) − {{whole}}',
            'Wiped out by a fall of:',
            '  {{whole}} − {{whole}} ÷ ({{whole}} + y)',
            'Compounding: gain − n × cost'
          ] }
        ] },
        { recap: [
          'Ask which rate, paid in what, compounded at what cost.',
          'The number advertised is rarely the number received.'
        ] }
      ]
    }
  ],

  tool: { name: 'apycalc', intro: 'Type an APR and the payments a year; a yield in tokens and the token\'s change in price; then a deposit, a rate and the cost of each compounding. It works out the APY, the yield in pounds, and the best number of compoundings.' },

  practice: [
    { q: 'What is {{apr|pct0}} APR paid quarterly, as APY?', answer: 'q4', explain: '(1 + {{apr|pct0}} ÷ {{n4}}) to the power {{n4}}, less 1, is {{q4}}.' },
    { q: 'What is the most that {{apr|pct0}} APR can come to, however often it is paid?', answer: 'qLim', explain: 'e to the power {{apr|pct0}}, less 1: {{qLim}}.' },
    { q: 'A {{tokY|pct0}} yield in a token that falls {{fall|pct0}}: what share of the money is lost in pounds?', answer: 'tokLoss', explain: '{{whole}} − ({{whole}} + {{tokY|pct0}}) × ({{whole}} − {{fall|pct0}}) = {{tokLoss}}.' },
    { q: 'What fall in the token wipes out a {{y5|pct0}} yield?', answer: 'bef5', explain: '{{whole}} − {{whole}} ÷ ({{whole}} + {{y5|pct0}}) = {{bef5}}.' },
    { q: 'A pool of £{{tvl}}m pays out £{{fees}}m a year from fees and £{{emit}}m in new tokens. What yield comes from fees?', answer: 'feeY', explain: '£{{fees}}m ÷ £{{tvl}}m = {{feeY}}.' },
    { q: 'Each compounding costs the same fixed fee. Compounding more often:', options: ['always earns more', 'earns more only while each extra compounding gains more than its fee', 'never earns more'], answer: 'earns more only while each extra compounding gains more than its fee', explain: 'Here {{best}} times a year leaves {{net3}}; daily is {{loss365}} behind.' }
  ]
};
