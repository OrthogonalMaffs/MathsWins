/* Options, Module 1: calls and puts.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/options/module-1/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * Rewritten from the old in-page Module 1 (13 Dec 2026). Kept: the house
 * analogy, the payoffs, the call and put examples, break-even, intrinsic and
 * time value, the seller as the mirror image. Corrected: buying a call and
 * selling a put pays S − K at expiry, which is a share bought with borrowed
 * money, not "owning the shares"; and parity is stated with interest left out
 * as a stated assumption, with the exact form (call − put = S − K e^(−rT),
 * European options, no dividends) named and left to Module 3. Removed: the
 * marketing opening, "limited downside, unlimited upside: that's why options
 * exist", and the unsourced claim that most out-of-the-money options expire
 * worthless. All prices are suppositions, stated in the text.
 */
'use strict';

var inputs = {
  price: 100, strike: 100, callPrem: 4, putPrem: 4,
  upPrice: 115, downPrice: 95, putLow: 82, high: 120, low: 80,
  itmPrice: 105, itmCall: 8, none: 0,
  house: 300000, houseFee: 5000, houseUp: 350000
};

var results = {
  houseGain: { is: 'houseUp - house - houseFee', as: 'gbp', sign: 'positive' },
  callPayUp: { is: 'upPrice - strike', as: 'gbp' },
  callProfitUp: { is: 'callPayUp - callPrem', as: 'gbp', sign: 'positive' },
  callReturn: { is: 'callProfitUp / callPrem', as: 'pct0' },
  shareGain: { is: 'upPrice - price', as: 'gbp' },
  shareReturn: { is: 'shareGain / price', as: 'pct0' },
  shareLoss: { is: 'price - downPrice', as: 'gbp' },
  shareFall: { is: 'shareLoss / price', as: 'pct0' },
  callBE: { is: 'strike + callPrem', as: 'gbp' },
  hiCall: { is: 'high - strike', as: 'gbp' },
  hiProfit: { is: 'hiCall - callPrem', as: 'gbp', sign: 'positive' },
  putPayLow: { is: 'strike - putLow', as: 'gbp' },
  putProfitLow: { is: 'putPayLow - putPrem', as: 'gbp' },
  putBE: { is: 'strike - putPrem', as: 'gbp' },
  itmIntrinsic: { is: 'itmPrice - strike', as: 'gbp', sign: 'positive' },
  itmTime: { is: 'itmCall - itmIntrinsic', as: 'gbp' },
  loPut: { is: 'strike - low', as: 'gbp' },
  itmPut: { is: 'itmCall - (itmPrice - strike)', as: 'gbp' }
};

module.exports = {
  course: 'options',
  module: 1,
  title: 'Calls and puts',
  sub: 'What an option is, what calls and puts pay at expiry, the price at which a buyer breaks even, intrinsic and time value, and why a call and a put are tied together.',
  description: 'What calls and puts pay at expiry, profit and break-even for buyer and seller, intrinsic and time value, and how a call and a put are tied together.',
  next: 'Module 2 turns to the price before expiry: expected values, how far a share price spreads, what volatility measures, and why an average payoff is not the price.',

  inputs: inputs,
  results: results,

  problem: [
    'A share trades at {{price|gbp}}. A call on it with a strike of {{strike|gbp}}, expiring in a month, costs {{callPrem|gbp}}. A month later the share is at {{upPrice|gbp}}.',
    'What did the call make, and how does that compare with buying the share? What happens if the share ends at {{downPrice|gbp}} instead? And if a call costs {{itmCall|gbp}} with the share at {{itmPrice|gbp}}, what must the put with the same strike cost?',
    'By the end of this module you\'ll be able to work it out. (The answers are in section 4.)'
  ],
  one: 'A call pays the share price less the strike when that is positive and nothing otherwise, a put the other way round; the premium is the price of that right, and a call and a put with the same strike differ by what the share is worth against the strike.',
  outcomes: [
    'Work out what a call or a put pays at expiry, and the buyer\'s and the seller\'s profit.',
    'Work out the share price at which a buyer breaks even.',
    'Split an option\'s price into intrinsic value and time value.',
    'Use the tie between a call and a put to find one price from the other, with interest left out.'
  ],
  why: 'Every later idea in this course, from the binomial model to Black-Scholes, is a way of putting a price on these payoffs. Get the payoffs exact first.',

  sections: [
    {
      title: 'Rights, not duties',
      body: [
        { term: '<dfn>Option</dfn>: a contract giving its buyer the right, but not the duty, to buy or sell something at a fixed price up to a fixed date. A <dfn>call</dfn> is the right to buy; a <dfn>put</dfn>, the right to sell. The <dfn>strike</dfn> is the fixed price, the <dfn>expiry</dfn> the fixed date, the <dfn>premium</dfn> the price paid for the option, and to <dfn>exercise</dfn> is to use the right.' },
        { box: 'met', body: [
          'Suppose you pay a seller {{houseFee|gbp}} for the right to buy a house at {{house|gbp}} within three months, the fee kept either way. If houses like it rise to {{houseUp|gbp}}, you buy and come out {{houseGain}} ahead after the fee. If they fall, you walk away and lose the fee, however far they fall. Where the comparison stops: a house is a one-off deal between two people; a share option is usually a standard contract, traded on an exchange, that buyer and seller can each sell on before expiry.'
        ] },
        'Suppose a share trades at {{price|gbp}}, and a call on it with a strike of {{strike|gbp}}, expiring in a month, costs {{callPrem|gbp}}. In this module the options are European: they can be exercised only at expiry, and each is for one share.',
        { box: 'example', tag: 'Worked example: the share ends at £115', body: [
          { mb: [
            'Call pays: {{upPrice|gbp}} − {{strike|gbp}} = {{callPayUp}}',
            'Profit: {{callPayUp}} − {{callPrem|gbp}} = {{callProfitUp}}',
            'Return: {{callProfitUp}} ÷ {{callPrem|gbp}} = <span class="hl">{{callReturn}}</span>',
            'The share instead:',
            '  {{shareGain}} ÷ {{price|gbp}} = {{shareReturn}}'
          ] },
          { pln: 'At {{upPrice|gbp}} the call is exercised: it buys at {{strike|gbp}} something worth {{upPrice|gbp}}, a gain of {{callPayUp}}, and {{callProfitUp}} after the premium. That is {{callReturn}} of the {{callPrem|gbp}} paid, against {{shareReturn}} for the share bought outright.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'The call returned {{callReturn}} and the share {{shareReturn}}. So is the call the better buy?',
          { details: { summary: 'Show the answer', body: [
            '<strong>Not on that evidence.</strong> At {{downPrice|gbp}} the call is not exercised and the whole {{callPrem|gbp}} is lost, a return of minus one hundred per cent, while the share loses {{shareLoss}}, {{shareFall}} of its price. The call makes every percentage bigger, losses as well as gains; which is better depends on the chances of each price, which this module has not yet touched.'
          ] } }
        ] },
        { recap: [
          'A call is the right to buy at the strike; a put, the right to sell.',
          'The buyer pays the premium and need not exercise.',
          'An option makes percentage gains and losses bigger than the share\'s.'
        ] }
      ]
    },
    {
      title: 'Payoffs and break-even',
      body: [
        { term: '<dfn>Payoff</dfn>: what an option is worth at expiry, before taking off the premium. <dfn>Break-even price</dfn>: the share price at expiry at which a buyer\'s payoff exactly repays the premium.' },
        'A call is exercised only when the share is above the strike, and then pays the difference; a put only when the share is below it. In symbols, with S the share price at expiry and K the strike:',
        { box: 'example', tag: 'Worked example: the call at five prices', body: [
          { mb: [
            'Call payoff: the larger of',
            '  S − K and {{none|gbp}}',
            'Put payoff: the larger of',
            '  K − S and {{none|gbp}}',
            'Call break-even:',
            '  {{strike|gbp}} + {{callPrem|gbp}} = <span class="hl">{{callBE}}</span>'
          ] },
          { pln: 'The call pays nothing below {{strike|gbp}} and a pound more for each pound above it. It repays its {{callPrem|gbp}} premium at {{callBE}}; above that it is in profit.' }
        ] },
        { table: {
          head: ['Share at expiry', 'Call pays', 'Buyer\'s profit'],
          numeric: [0, 1, 2],
          rows: [
            ['{{downPrice|gbp}}', '{{none|gbp}}', '−{{callPrem|gbp}}'],
            ['{{strike|gbp}}', '{{none|gbp}}', '−{{callPrem|gbp}}'],
            ['{{callBE}}', '{{callPrem|gbp}}', '{{none|gbp}}'],
            ['{{upPrice|gbp}}', '{{callPayUp}}', '+{{callProfitUp}}'],
            ['{{high|gbp}}', '{{hiCall}}', '+{{hiProfit}}']
          ]
        } },
        'A put works the same way downwards. Suppose a put with a strike of {{strike|gbp}} and a month to run costs {{putPrem|gbp}}, and the share ends at {{putLow|gbp}}.',
        { box: 'example', tag: 'Worked example: a put', body: [
          { mb: [
            'Put pays: {{strike|gbp}} − {{putLow|gbp}} = {{putPayLow}}',
            'Profit: {{putPayLow}} − {{putPrem|gbp}} = <span class="hl">{{putProfitLow}}</span>',
            'Break-even:',
            '  {{strike|gbp}} − {{putPrem|gbp}} = {{putBE}}'
          ] },
          { pln: 'The put sells at {{strike|gbp}} a share worth {{putLow|gbp}}, a payoff of {{putPayLow}} and a profit of {{putProfitLow}}. It breaks even with the share at {{putBE}}; above {{strike|gbp}} it is not exercised and the buyer loses the {{putPrem|gbp}}.' }
        ] },
        { box: 'think', body: [
          '"Is it a call or a put? A call: is the share above the strike? Then it pays the gap; if not, nothing. Take off what I paid."'
        ] },
        { wonder: {
          title: 'Who sells an option, and what can they lose?',
          body: [
            'The seller takes the premium and must pay the payoff. Their profit is the buyer\'s profit turned round: at {{upPrice|gbp}} the call seller is {{callProfitUp}} down, and at {{high|gbp}} {{hiProfit}} down. A call seller\'s loss has no limit, because a share price has none; a put seller\'s is at most the strike less the premium, if the share falls to nothing. Whether selling pays on average depends on the chances of each price, which no payoff table shows.'
          ]
        } },
        { recap: [
          'Call payoff: the larger of S − K and nothing; put payoff: the larger of K − S and nothing.',
          'Break-even: strike + premium for a call, strike − premium for a put.',
          'The seller\'s profit is the buyer\'s, turned round.'
        ] }
      ]
    },
    {
      title: 'Intrinsic value and time value',
      body: [
        { term: '<dfn>Intrinsic value</dfn>: what an option would pay if it were exercised now: the larger of S − K and nothing for a call. <dfn>Time value</dfn>: the rest of its price. An option with intrinsic value is <dfn>in the money</dfn>; one whose strike equals the share price is at the money; one with none, and a strike away from the price, is out of the money.' },
        { box: 'example', tag: 'Worked example: a call in the money', body: [
          { mb: [
            'Share {{itmPrice|gbp}}, strike {{strike|gbp}}, call {{itmCall|gbp}}',
            'Intrinsic:',
            '  {{itmPrice|gbp}} − {{strike|gbp}} = {{itmIntrinsic}}',
            'Time value:',
            '  {{itmCall|gbp}} − {{itmIntrinsic}} = <span class="hl">{{itmTime}}</span>'
          ] },
          { pln: 'Of the {{itmCall|gbp}} price, {{itmIntrinsic}} could be had now by exercising; the other {{itmTime}} is paid for the chance that the share moves further before expiry.' }
        ] },
        'At expiry there is no time left, so the time value is nothing and the price is the payoff. The opening call, at the money with the share at {{price|gbp}}, is all time value: {{callPrem|gbp}}.',
        { box: 'rule', tag: 'The rule: five things set an option\'s price', body: [
          'The share price against the strike; the time to expiry; how much the share price moves about (its volatility, Module 2); the rate of interest; and any dividends the share pays before expiry. Modules 3 and 4 turn these into a price.'
        ] },
        { recap: [
          'Price = intrinsic value + time value.',
          'At expiry, time value is nothing.',
          'An at-the-money option is all time value.'
        ] }
      ]
    },
    {
      title: 'A call and a put together',
      body: [
        'Buy the call with a strike of {{strike|gbp}} and sell the put with the same strike and expiry. At expiry exactly one of them pays, whatever the share does.',
        { box: 'example', tag: 'Worked example: the pair at expiry', body: [
          { mb: [
            'Share at {{high|gbp}}:',
            '  call pays {{hiCall}}; put pays nothing',
            'Share at {{low|gbp}}:',
            '  call pays nothing; you pay {{loPut}}',
            'Either way: S − K'
          ] },
          { pln: 'At {{high|gbp}} you collect {{hiCall}} on the call; at {{low|gbp}} you pay {{loPut}} on the put you sold. Every pound the share ends above or below {{strike|gbp}} is a pound to you or from you: the pair pays S − K.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'The pair pays S − K at expiry. Is buying a call and selling a put the same as owning the share?',
          { details: { summary: 'Show the answer', body: [
            '<strong>Not quite.</strong> Owning the share pays S at expiry and costs {{price|gbp}} today. The pair pays S − K: it is the share bought with K borrowed and repaid at expiry. It leaves out dividends, too, which the owner of the share gets and the pair does not.'
          ] } }
        ] },
        'Two things that pay the same at expiry must cost the same today, or someone could buy the cheaper, sell the dearer and keep the difference whatever happens. So call − put = today\'s price of S − K. Leave out interest and dividends, and that is S − K at today\'s share price. This tie is called put-call parity.',
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Call {{upPrice|gbp}}: {{callProfitUp}} profit, {{callReturn}}',
            'Share {{upPrice|gbp}}: {{shareGain}}, {{shareReturn}}',
            'Call at {{downPrice|gbp}}: loses {{callPrem|gbp}}',
            'Put, no interest:',
            '  {{itmCall|gbp}} − ({{itmPrice|gbp}} − {{strike|gbp}})',
            '= <span class="hl">{{itmPut}}</span>'
          ] },
          { pln: 'The call makes {{callProfitUp}}, {{callReturn}} of its price, where the share makes {{shareReturn}}; at {{downPrice|gbp}} the call loses all {{callPrem|gbp}}. With the share at {{itmPrice|gbp}} and the call at {{itmCall|gbp}}, parity with interest left out puts the put at {{itmPut}}: the call is worth {{itmIntrinsic}} more because the share is {{itmIntrinsic}} above the strike.' }
        ] },
        { wonder: {
          title: 'What does interest change?',
          body: [
            'Borrowing K until expiry costs less than K today, because the loan earns interest; so the pair is worth S less today\'s value of K, a little more than S − K. For European options on a share with no dividends the exact tie is call − put = S − K × e to the power −rT, with r the yearly rate taken continuously and T the years to expiry (J. C. Hull, Options, Futures, and Other Derivatives, the chapter on properties of stock options). Module 3 shows where today\'s value of K comes from.'
          ]
        } },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'A call with a strike of {{strike|gbp}} cost {{callPrem|gbp}}. The share ends at {{high|gbp}}. What is the buyer\'s profit?',
              verdict: '{{hiProfit}}.',
              a: '{{high|gbp}} − {{strike|gbp}} = {{hiCall}}; {{hiCall}} − {{callPrem|gbp}} = {{hiProfit}}.',
              think: '"Twenty above the strike, less the four I paid."'
            },
            {
              q: 'At what share price does a put with a strike of {{strike|gbp}}, bought for {{putPrem|gbp}}, break even?',
              verdict: '{{putBE}}.',
              a: '{{strike|gbp}} − {{putPrem|gbp}} = {{putBE}}.',
              think: '"A put pays below the strike, so its break-even is below it."'
            },
            {
              q: 'A call with a strike of {{strike|gbp}} costs {{itmCall|gbp}} with the share at {{itmPrice|gbp}}. What is its time value?',
              verdict: '{{itmTime}}.',
              a: '{{itmPrice|gbp}} − {{strike|gbp}} = {{itmIntrinsic}}; {{itmCall|gbp}} − {{itmIntrinsic}} = {{itmTime}}.',
              think: '"Five is there now; the rest is for what might happen."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'a call with a {{callReturn}} return is the better buy.', right: 'it also loses all its premium where the share loses {{shareFall}}.' },
            { wrong: 'a call breaks even at the strike.', right: 'it must repay its premium too: {{callBE}} here.' },
            { wrong: 'an option is worth only what it would pay now.', right: 'before expiry it has time value as well: {{itmTime}} in the example.' },
            { wrong: 'a bought call and a sold put are the same as owning the share.', right: 'they pay S − K: the share bought with K borrowed, without its dividends.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Call payoff: larger of S − K and {{none|gbp}}',
            'Put payoff: larger of K − S and {{none|gbp}}',
            'Buyer\'s profit = payoff − premium',
            'Seller\'s profit = premium − payoff',
            'Break-even: call K + premium,',
            '  put K − premium',
            'Price = intrinsic + time value',
            'Call − put = S − K, no interest'
          ] }
        ] },
        { recap: [
          'A bought call and a sold put pay S − K at expiry.',
          'So the call and the put differ in price by today\'s value of S − K.',
          'With interest, K is replaced by its value today.'
        ] }
      ]
    }
  ],

  tool: { name: 'optpayoff', intro: 'Choose a call or a put, bought or sold, and type the strike, the premium and a share price at expiry. It works out the payoff, the profit, the break-even price and the most the position can make and lose.' },

  practice: [
    { q: 'A call with a strike of {{strike|gbp}} cost {{callPrem|gbp}}. What does it pay with the share at {{upPrice|gbp}} at expiry?', answer: 'callPayUp', explain: '{{upPrice|gbp}} − {{strike|gbp}} = {{callPayUp}}.' },
    { q: 'And what is the buyer\'s profit?', answer: 'callProfitUp', explain: '{{callPayUp}} − {{callPrem|gbp}} = {{callProfitUp}}.' },
    { q: 'At what share price does that call break even?', answer: 'callBE', explain: '{{strike|gbp}} + {{callPrem|gbp}} = {{callBE}}.' },
    { q: 'A put with a strike of {{strike|gbp}} cost {{putPrem|gbp}}. What is the buyer\'s profit with the share at {{putLow|gbp}} at expiry?', answer: 'putProfitLow', explain: '{{strike|gbp}} − {{putLow|gbp}} = {{putPayLow}}; {{putPayLow}} − {{putPrem|gbp}} = {{putProfitLow}}.' },
    { q: 'With interest left out, a call costs {{itmCall|gbp}} with the share at {{itmPrice|gbp}} and a strike of {{strike|gbp}}. What does the put with the same strike and expiry cost?', answer: 'itmPut', explain: 'Call − put = S − K, so the put is {{itmCall|gbp}} − ({{itmPrice|gbp}} − {{strike|gbp}}) = {{itmPut}}.' },
    { q: 'What is the most the seller of a call can lose?', options: ['The premium', 'The strike', 'There is no limit'], answer: 'There is no limit', explain: 'The seller pays S − K above the strike, and a share price has no ceiling.' }
  ]
};
