/* Crypto Trading, Module 6: token supply and signals found by chance.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/crypto-trading/module-6/index.html; the format and the teaching
 * standard are in .claude/rules/lesson-standard.md.
 *
 * Rebuilt from the old in-page Module 6 ("Token supply & on-chain
 * analytics"). Kept: market value against fully diluted value, unlock
 * schedules with a cliff and vesting, Bitcoin's halving schedule, and the
 * warning that testing many signals finds some by chance. Dropped, for want
 * of a source: the FDV ratios "across crypto", the vesting periods said to be
 * typical, "40-60% of unlocked tokens are sold within 30 days", the share of
 * months Ethereum's supply shrank, the correlations quoted for exchange flows
 * and whale transfers, the MVRV thresholds and named years, and "tokens drop
 * 15-40% around major unlock events". Bitcoin's rules (a subsidy of 50 coins
 * a block, halved every 210,000 blocks; a ten-minute target) are the
 * protocol's; its supply now is a supposition, stated as such. Every token,
 * price and schedule is a supposition. Token supplies and values are in
 * millions. The crypto engine
 * (/assets/crypto-engine.js) does the same sums for the tool, and
 * scripts/test-crypto-engine.js checks the lesson's figures against it.
 */
'use strict';

var inputs = {
  price: 5, circ: 100, maxSupply: 500,
  cliff: 150, cliffMonth: 6, monthly: 12.5, vestMonths: 12, atMonth: 12,
  subsidy0: 50, era: 210000, subsidyNow: 3.125, blocksDay: 144, year: 365, supplyNow: 19900000,
  tests: 100, alpha: 0.05, tops: 3, half: 0.5,
  whole: 1, two: 2
};

var results = {
  cap: { is: 'price * circ', as: 'gbp' },
  fdv: { is: 'price * maxSupply', as: 'gbp' },
  ratio: { is: 'maxSupply / circ', as: 'dec1' },
  locked: { is: 'whole - circ / maxSupply', as: 'pct0' },
  afterCliff: { is: 'circ + cliff', as: 'count' },
  priceAfter: { is: 'price * circ / (circ + cliff)', as: 'gbpAbs', sign: 'positive' },
  fallAfter: { is: 'whole - circ / (circ + cliff)', as: 'pct0', sign: 'positive' },
  sinceCliff: { is: 'atMonth - cliffMonth', as: 'int' },
  vested: { is: 'monthly * (atMonth - cliffMonth)', as: 'count' },
  atTwelve: { is: 'circ + cliff + monthly * (atMonth - cliffMonth)', as: 'count' },
  shareTwelve: { is: '(circ + cliff + monthly * (atMonth - cliffMonth)) / maxSupply', as: 'pct0' },
  firstEra: { is: 'era * subsidy0', as: 'count' },
  limit: { is: 'era * subsidy0 * two', as: 'count' },
  perDayNow: { is: 'subsidyNow * blocksDay', as: 'count' },
  perYearNow: { is: 'subsidyNow * blocksDay * year', as: 'count' },
  issueRate: { is: 'subsidyNow * blocksDay * year / supplyNow', as: 'pct2', sign: 'positive' },
  expectedFalse: { is: 'tests * alpha', as: 'countRound' },
  anyFalse: { is: 'whole - exp(tests * ln(whole - alpha))', as: 'pct1' },
  allTops: { is: 'exp(tops * ln(half))', as: 'pct1' }
};

module.exports = {
  course: 'crypto-trading',
  module: 6,
  title: 'Token supply',
  sub: 'Market value against fully diluted value, what an unlock does to the value of each token, Bitcoin\'s issuance and its limit, and why signals found by testing many ideas are often chance.',
  description: 'Market value and fully diluted value, what token unlocks do to each token\'s share, Bitcoin\'s issuance and limit, and signals found by chance.',
  next: 'Module 7 turns to how prices move against leveraged positions: liquidation cascades, worked as arithmetic.',

  inputs: inputs,
  results: results,

  problem: [
    'A token trades at {{price|gbp}}. {{circ}} million of them are in circulation and {{maxSupply}} million will exist. In {{cliffMonth}} months {{cliff}} million more are released at once.',
    'What is the market value, and the value of every token that will exist? If the market value of all the tokens stayed the same after the release, what would each be worth? And if someone tests {{tests}} signals that mean nothing, how many look as if they work?',
    'By the end of this module you\'ll be able to work it out. (The answers are in section 5.)'
  ],
  one: 'A token\'s price means little without its supply: a release of new tokens shares the same market value among more of them, and a schedule written in code can be worked out years ahead, while signals found by trying many ideas are often chance.',
  outcomes: [
    'Work out a token\'s market value and fully diluted value, and their ratio.',
    'Work out the circulating supply under an unlock schedule, and each token\'s share of an unchanged market value.',
    'Work out Bitcoin\'s issuance from its protocol rules, and why it stops short of 21 million.',
    'Work out how many signals that mean nothing pass a test by chance.'
  ],
  why: 'Supply is the part of a token that can be read in advance. Knowing it, and knowing how easily a pattern appears by chance, separates what can be worked out from what is only claimed.',

  sections: [
    {
      title: 'Market value and fully diluted value',
      body: [
        { term: '<dfn>Circulating supply</dfn>: the tokens that exist and can be traded now. <dfn>Maximum supply</dfn>: all that will ever exist, if the token has a limit. <dfn>Market value</dfn>: price × circulating supply. <dfn>Fully diluted value</dfn>: price × maximum supply.' },
        'Suppose a token at {{price|gbp}}, {{circ}} million in circulation and {{maxSupply}} million in all.',
        { box: 'example', tag: 'Worked example: the two values', body: [
          { mb: [
            'Market value:',
            '  {{price|gbp}} × {{circ}} million = {{cap}} million',
            'Fully diluted:',
            '  {{price|gbp}} × {{maxSupply}} million = {{fdv}} million',
            'Ratio: {{maxSupply}} million ÷ {{circ}} million',
            '= {{ratio}}'
          ] },
          { pln: 'At {{price|gbp}}, the tokens in circulation are worth {{cap}} million, but all the tokens that will exist would be worth {{fdv}} million: {{ratio}} times as much. {{locked}} of them are not yet in circulation.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'A token costs a few pence. Is it cheap?',
          { details: { summary: 'Show the answer', body: [
            '<strong>Not on that alone.</strong> A price per token says nothing until it is multiplied by the supply. A low price on a huge supply can be a large value.'
          ] } }
        ] },
        { recap: [
          'Market value = price × circulating supply; fully diluted = price × maximum supply.',
          'Their ratio shows how much of the supply is still to come.'
        ] }
      ]
    },
    {
      title: 'Unlocks',
      body: [
        { term: '<dfn>Unlock</dfn>: tokens held back, often for a project\'s team or early investors, becoming free to trade. <dfn>Cliff</dfn>: a date before which none are released, often with a block released on it. <dfn>Vesting</dfn>: release in equal parts, month by month, after it.' },
        'Suppose {{cliff}} million tokens are released at month {{cliffMonth}}, then {{monthly|dec1}} million a month for {{vestMonths}} months. The schedule is public, so the supply at any month can be worked out now.',
        { box: 'example', tag: 'Worked example: the supply at month {{atMonth}}', body: [
          { mb: [
            'Months since the cliff:',
            '  {{atMonth}} − {{cliffMonth}} = {{sinceCliff}}',
            'Vested: {{monthly|dec1}} million × {{sinceCliff}}',
            '= {{vested}} million',
            'In circulation, in millions:',
            '  {{circ}} + {{cliff}} + {{vested}}',
            '= {{atTwelve}}'
          ] },
          { pln: 'By month {{atMonth}}, {{atTwelve}} million tokens are in circulation, {{shareTwelve}} of all there will be, against {{circ}} million now.' }
        ] },
        'What the release does to the price depends on who buys the new tokens and at what price, which no sum can tell. One case can be worked out: if the market value of all the tokens stays the same, each token is worth the old supply ÷ the new supply as much.',
        { box: 'example', tag: 'Worked example: the same value, more tokens', body: [
          { mb: [
            'After the cliff, in millions:',
            '  {{circ}} + {{cliff}} = {{afterCliff}}',
            'Each worth:',
            '  {{price|gbp}} × {{circ}} million ÷ {{afterCliff}} million',
            '= {{priceAfter}}',
            'Less: {{whole}} − {{circ}} million ÷ {{afterCliff}} million',
            '= {{fallAfter}}'
          ] },
          { pln: 'If the {{cap}} million market value is shared among {{afterCliff}} million tokens instead of {{circ}} million, each is worth {{priceAfter}}, {{fallAfter}} less. It is a case, not a forecast: the market value can rise or fall too.' }
        ] },
        { recap: [
          'Supply under a schedule = what is out + cliff + monthly × months since.',
          'At the same market value, each token is worth old supply ÷ new supply as much.'
        ] }
      ]
    },
    {
      title: 'Bitcoin\'s issuance',
      body: [
        { term: '<dfn>Block subsidy</dfn>: the new coins created with each block of transactions. <dfn>Halving</dfn>: the halving of that subsidy; in Bitcoin\'s rules it happens every {{era|count}} blocks.' },
        'Bitcoin\'s rules began the subsidy at {{subsidy0}} coins a block. Each era of {{era|count}} blocks issues half as many coins as the one before, so the whole issuance is a halving series.',
        { box: 'example', tag: 'Worked example: the limit', body: [
          { mb: [
            'First era:',
            '  {{era|count}} × {{subsidy0}} = {{firstEra}}',
            'Every era after: half the one before',
            'All of them: {{firstEra}} × {{two}}',
            '= {{limit}}'
          ] },
          { pln: 'The first era issues {{firstEra}} coins and each one after it half as many, so together they approach twice the first era, {{limit}}, and never quite reach it: the subsidy is counted in whole hundred-millionths of a coin, so the last halvings round down to nothing.' }
        ] },
        'The rules aim for a block every ten minutes, {{blocksDay}} a day; real blocks come faster or slower. Suppose exactly {{blocksDay}} a day, at the subsidy of {{subsidyNow|dec3}} coins that followed the April 2024 halving, and suppose a supply of {{supplyNow|count}} coins.',
        { box: 'example', tag: 'Worked example: a year\'s issuance', body: [
          { mb: [
            'A day: {{subsidyNow|dec3}} × {{blocksDay}} = {{perDayNow}}',
            'A year: {{perDayNow}} × {{year}} = {{perYearNow}}',
            'Of the supply:',
            '  {{perYearNow}} ÷ {{supplyNow|count}}',
            '= {{issueRate}}'
          ] },
          { pln: 'At {{blocksDay}} blocks a day, {{perYearNow}} new coins a year add {{issueRate}} to a supply of {{supplyNow|count}}, and the next halving halves that.' }
        ] },
        { recap: [
          'Each era issues half the one before, so the total approaches twice the first era.',
          'Issuance a year = subsidy × blocks a day × days.'
        ] }
      ]
    },
    {
      title: 'Signals found by chance',
      body: [
        { term: '<dfn>Signal</dfn>: a figure said to come before price moves, such as tokens moving to exchanges. <dfn>False positive</dfn>: a test that says a signal works when it doesn\'t. <dfn>Significance level</dfn>: the chance of a false positive for one test, often {{alpha|pct0}}.' },
        'Suppose someone tests {{tests}} signals that in fact mean nothing, each at a significance level of {{alpha|pct0}}, the tests independent.',
        { box: 'example', tag: 'Worked example: {{tests}} tests of nothing', body: [
          { mb: [
            'Passing on average:',
            '  {{tests}} × {{alpha|pct0}} = {{expectedFalse}}',
            'At least one passes:',
            '  {{whole}} − ({{whole}} − {{alpha|pct0}}) ^ {{tests}}',
            '= <span class="hl">{{anyFalse}}</span>'
          ] },
          { pln: 'About {{expectedFalse}} of the {{tests}} meaningless signals pass by chance, and at least one passes {{anyFalse}} of the time. A list of signals that "worked" is what testing many ideas produces, whether or not any of them works.' }
        ] },
        { box: 'think', body: [
          '"How many ideas were tried before this one, and how many times has it been tested? Three market tops is three tests."'
        ] },
        { wonder: {
          title: 'What about a signal that called the last three tops?',
          body: [
            'A signal that is right half the time by chance calls all three with a chance of {{half|pct0}} × {{half|pct0}} × {{half|pct0}} = {{allTops}}. Among many signals, several will have done it. Three is too few to tell skill from chance.'
          ]
        } },
        { recap: [
          'Tests of nothing pass at the significance level: {{tests}} × {{alpha|pct0}} = {{expectedFalse}} here.',
          'Ask how many ideas were tried and how many times each was tested.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Market value: {{cap}} million',
            'Fully diluted: {{fdv}} million',
            'Each, same value: {{priceAfter}}',
            'Meaningless signals passing: {{expectedFalse}}'
          ] },
          { pln: 'The tokens in circulation are worth {{cap}} million, all of them {{fdv}} million. Shared among {{afterCliff}} million tokens, an unchanged market value gives {{priceAfter}} each. Of {{tests}} meaningless signals, about {{expectedFalse}} pass by chance.' }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'How many tokens are in circulation at month {{atMonth}}?',
              verdict: '{{atTwelve}} million.',
              a: '{{circ}} million + {{cliff}} million + {{vested}} million = {{atTwelve}} million.',
              think: '"Out now, plus the cliff, plus the months since."'
            },
            {
              q: 'How many coins does Bitcoin issue in a year of {{blocksDay}} blocks a day at {{subsidyNow|dec3}} a block?',
              verdict: '{{perYearNow}}.',
              a: '{{subsidyNow|dec3}} × {{blocksDay}} × {{year}} = {{perYearNow}}.',
              think: '"Subsidy, blocks a day, days."'
            },
            {
              q: 'Of {{tests}} meaningless signals tested at {{alpha|pct0}}, how likely is at least one to pass?',
              verdict: '{{anyFalse}}.',
              a: '{{whole}} − ({{whole}} − {{alpha|pct0}}) ^ {{tests}} = {{anyFalse}}.',
              think: '"One minus the chance that none passes."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'judging a token by its price alone.', right: 'multiply by the supply: {{cap}} million in circulation here.' },
            { wrong: 'ignoring the tokens still to come.', right: 'the fully diluted value is {{ratio}} times the market value here.' },
            { wrong: 'thinking Bitcoin issues exactly 21 million.', right: 'the halvings approach it and stop just short.' },
            { wrong: 'trusting a signal because it passed a test.', right: 'of {{tests}} tests of nothing, about {{expectedFalse}} pass.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Market value = price × circulating',
            'Fully diluted = price × maximum',
            'Same value: × old ÷ new supply',
            'Halving series: {{two}} × first era',
            'At least one: {{whole}} − ({{whole}} − α) ^ n'
          ] }
        ] },
        { recap: [
          'Supply turns a price into a value, and schedules can be read ahead.',
          'Testing many ideas finds some by chance.'
        ] }
      ]
    }
  ],

  tool: { name: 'tokensupply', intro: 'Type a price, the circulating and maximum supply and an unlock, then a number of tests and their significance level. It works out the two values, each token\'s share of an unchanged market value, and the signals passing by chance.' },

  practice: [
    { q: 'What is the market value of {{circ}} million tokens at {{price|gbp}}, in millions of pounds?', answer: 'cap', explain: '{{price|gbp}} × {{circ}} million = {{cap}} million.' },
    { q: 'What is the ratio of fully diluted value to market value?', answer: 'ratio', explain: '{{maxSupply}} million ÷ {{circ}} million = {{ratio}}.' },
    { q: 'If the market value stays the same after the cliff, what is each token worth?', answer: 'priceAfter', explain: '{{price|gbp}} × {{circ}} million ÷ {{afterCliff}} million = {{priceAfter}}.' },
    { q: 'How many coins did Bitcoin\'s first era of {{era|count}} blocks issue?', answer: 'firstEra', explain: '{{era|count}} × {{subsidy0}} = {{firstEra}}.' },
    { q: 'What share of a supply of {{supplyNow|count}} is a year\'s issuance of {{perYearNow}}?', answer: 'issueRate', explain: '{{perYearNow}} ÷ {{supplyNow|count}} = {{issueRate}}.' },
    { q: 'Of {{tests}} signals that mean nothing, tested at {{alpha|pct0}}, about how many pass?', answer: 'expectedFalse', explain: '{{tests}} × {{alpha|pct0}} = {{expectedFalse}}.' }
  ]
};
