/* Article: converting odds between fractional and decimal, and the
 * probability a price implies.
 *
 * Content only. scripts/build-articles.js turns this into
 * learn/how-to-convert-odds/index.html; the standard is
 * .claude/rules/article-standard.md.
 *
 * Every figure is Sports Betting Maths Module 1's
 * (scripts/data/lessons/sports-betting/01.js): £10 on 11/4 against 3.70, 4/6,
 * 5/1, 10/11 and one match at 2.10, 3.40 and 3.60. The betting engine agrees:
 * simplestFraction(3.75) is 11/4 exactly, and simplestFraction(1.91) is 10/11,
 * not exact. American (moneyline) prices are left out: neither the module nor
 * the engine covers them. The prices are examples, not quotes from any
 * bookmaker. Written 21 Dec 2026 (Q70).
 */
'use strict';

module.exports = {
  slug: 'how-to-convert-odds',
  title: 'How to convert odds: fractional and decimal',
  description: 'Converting fractional odds to decimal and back, the probability inside a price, and the profit and returns on a stake, worked through.',
  checked: '21 December 2026',
  hub: { topic: 'betting', eyebrow: 'Sports betting', order: 7 },
  sub: 'What fractional and decimal prices each say, how to turn one into the other, and the chance of winning that every price assumes.',
  one: 'A decimal price is the fractional price plus one, the one being the stake coming back; and one divided by the decimal price is the chance the price assumes.',

  inputs: {
    stake: 10,
    // The same team at 11/4 with one bookmaker, 3.70 with another
    fNum: 11, fDen: 4, rival: 3.70,
    // Odds-on, a longshot, and a price that rounds
    onNum: 4, onDen: 6,
    fiveNum: 5, fiveDen: 1,
    tenNum: 10, tenDen: 11,
    evNum: 1, evDen: 1,
    // One match, three prices
    home: 2.10, draw: 3.40, away: 3.60,
    whole: 1
  },
  results: {
    fProfit: { is: 'stake * fNum / fDen', as: 'gbpAbs', sign: 'positive' },
    fReturns: { is: 'stake + fProfit', as: 'gbpAbs', sign: 'positive' },
    fDec: { is: 'fNum / fDen + whole', as: 'dec2', sign: 'positive' },
    fDecProfit: { is: 'fDec - whole', as: 'gbpAbs', sign: 'positive' },
    fBack: { is: 'fDec - whole', as: 'dec2' },
    fImpl: { is: 'fDen / (fNum + fDen)', as: 'pct1' },
    fImplDec: { is: 'whole / fDec', as: 'pct1' },
    rReturns: { is: 'stake * rival', as: 'gbpAbs', sign: 'positive' },
    rProfit: { is: 'rReturns - stake', as: 'gbpAbs', sign: 'positive' },
    rImpl: { is: 'whole / rival', as: 'pct1' },
    better: { is: 'fDec > rival', as: 'cmp' },
    gap: { is: 'fReturns - rReturns', as: 'gbpAbs', sign: 'positive' },
    evDec: { is: 'evNum / evDen + whole', as: 'dec2' },
    evImpl: { is: 'evDen / (evNum + evDen)', as: 'pct0' },
    onProfit: { is: 'stake * onNum / onDen', as: 'gbpAbs', sign: 'positive' },
    onDec: { is: 'onNum / onDen + whole', as: 'dec2' },
    onImpl: { is: 'onDen / (onNum + onDen)', as: 'pct1' },
    fiveDec: { is: 'fiveNum / fiveDen + whole', as: 'dec2' },
    fiveReturns: { is: 'stake * fiveDec', as: 'gbpAbs', sign: 'positive' },
    fiveImpl: { is: 'fiveDen / (fiveNum + fiveDen)', as: 'pct1' },
    fiveWrong: { is: 'fiveDen / fiveNum', as: 'pct1' },
    tenDec: { is: 'tenNum / tenDen + whole', as: 'dec3' },
    tenBack: { is: 'tenDec - whole', as: 'dec2' },
    hImp: { is: 'whole / home', as: 'pct1' },
    dImp: { is: 'whole / draw', as: 'pct1' },
    aImp: { is: 'whole / away', as: 'pct1' },
    book: { is: 'hImp + dImp + aImp', as: 'pct1' }
  },

  sections: [
    {
      title: 'Two ways of writing one price',
      body: [
        { term: 'A <dfn>stake</dfn> is the money bet. <dfn>Returns</dfn> are everything a winning bet pays back, the stake included; <dfn>profit</dfn> is the returns minus the stake.' },
        { term: '<dfn>Fractional odds</dfn>, written like {{fNum}}/{{fDen}}, give the profit for a stake: {{fNum|gbp}} profit for every {{fDen|gbp}} staked, with the stake coming back as well.' },
        { box: 'example', tag: 'Worked example: {{stake|gbp}} at {{fNum}}/{{fDen}}', body: [
          { mb: [
            'Profit:  {{stake|gbp}} × {{fNum}} ÷ {{fDen}} = {{fProfit}}',
            'Returns: {{stake|gbp}} + {{fProfit}} = {{fReturns}}'
          ] },
          { pln: 'Multiply the stake by the fraction for the profit, then add the stake back for what is collected.' }
        ] },
        { term: '<dfn>Decimal odds</dfn>, written like {{fDec}}, give the returns for each {{whole|gbp}} staked, that {{whole|gbp}} included. The stake times the decimal price is the returns.' },
        { box: 'example', tag: 'Worked example: {{stake|gbp}} at {{rival|dec2}}', body: [
          { mb: [
            'Returns: {{stake|gbp}} × {{rival|dec2}} = {{rReturns}}',
            'Profit:  {{rReturns}} − {{stake|gbp}} = {{rProfit}}'
          ] },
          { pln: 'A decimal price goes straight to the returns; take the stake off for the profit.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'A price of {{fDec}} means a win of {{fDec|gbpAbs}} for every {{whole|gbp}} bet. Right?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> {{fDec|gbpAbs}} is what comes back for each {{whole|gbp}}, and {{whole|gbp}} of it was the bettor\'s already. The profit is {{fDecProfit}} per {{whole|gbp}}. Reading a decimal price as profit makes every bet look one stake better than it is.'
          ] } }
        ] }
      ]
    },
    {
      title: 'Fractional to decimal, and back',
      body: [
        'The two formats differ only in whether the stake is counted. Fractional odds leave it out and decimal odds put it in, so the decimal price is the fraction plus one.',
        { box: 'example', tag: 'Worked example: three fractional prices', body: [
          { mb: [
            'Decimal = fraction + {{whole}}',
            '',
            '{{fNum}}/{{fDen}}: {{fNum}} ÷ {{fDen}} + {{whole}} = {{fDec}}',
            '{{onNum}}/{{onDen}}:  {{onNum}} ÷ {{onDen}} + {{whole}} = {{onDec}}',
            '{{evNum}}/{{evDen}}:  {{evNum}} ÷ {{evDen}} + {{whole}} = {{evDec}}'
          ] },
          { pln: '{{fNum}}/{{fDen}} is {{fDec}} in decimal. {{onNum}}/{{onDen}} is {{onDec}}: it pays less than the stake, because the price says the result is more likely than not.' }
        ] },
        { term: '<dfn>Evens</dfn> is {{evNum}}/{{evDen}}, or {{evDec}}: a win doubles the stake. A price above evens is <strong>odds-against</strong> and a win pays more than the stake; a price below evens is <strong>odds-on</strong> and pays less.' },
        'Going back, take one off the decimal price, and write what is left as a fraction.',
        { box: 'example', tag: 'Worked example: {{fDec}} back to a fraction', body: [
          { mb: [
            'Fraction = decimal − {{whole}}',
            '',
            '{{fDec}} − {{whole}} = {{fBack}}',
            '{{fNum}} ÷ {{fDen}} = {{fBack}}'
          ] },
          { pln: '{{fBack}} is {{fNum}} divided by {{fDen}}, so {{fDec}} is {{fNum}}/{{fDen}}.' }
        ] },
        { wonder: {
          title: 'What if the decimal price has no neat fraction?',
          body: [
            'Not every decimal price is a fraction with a small bottom number. A decimal price shown to two places, such as {{tenDec|dec2}}, may have come from a fraction whose decimal goes on for ever.',
            { mb: [
              '{{tenNum}}/{{tenDen}}:',
              '  {{tenNum}} ÷ {{tenDen}} + {{whole}} = {{tenDec}}'
            ] },
            { pln: '{{tenNum}}/{{tenDen}} is {{tenDec}} and more, which is {{tenDec|dec2}} to two places. Going back, {{tenDec|dec2}} − {{whole}} leaves {{tenBack}}: no fraction with a bottom number of 20 or less is exactly that, and {{tenNum}}/{{tenDen}} is the simplest one that rounds to it.' },
            'So a price converted from one format to the other can differ in the last decimal place. The difference is rounding, not a different bet.'
          ]
        } }
      ]
    },
    {
      title: 'The probability inside a price',
      body: [
        { term: 'The <dfn>implied probability</dfn> of a price is the chance of winning at which it would exactly break even: over many bets, what was staked would come back, no more and no less.' },
        { box: 'example', tag: 'Worked example: {{fNum}}/{{fDen}}, both ways', body: [
          { mb: [
            'From decimal odds:',
            '  implied = {{whole}} ÷ decimal',
            '{{fDec}}: {{whole}} ÷ {{fDec}} = {{fImplDec}}',
            '',
            'From fractional odds a/b:',
            '  implied = b ÷ (a + b)',
            '{{fNum}}/{{fDen}}: {{fDen}} ÷ ({{fNum}} + {{fDen}}) = {{fImpl}}'
          ] },
          { pln: 'Both routes give {{fImpl}}. A fraction counts losses against wins: {{fNum}}/{{fDen}} breaks even with {{fDen}} wins for every {{fNum}} losses, so {{fDen}} wins in {{fNum}} plus {{fDen}} bets.' }
        ] },
        'Evens breaks even when a bet wins half the time: {{evDen}} ÷ ({{evNum}} + {{evDen}}) is {{evImpl}}.',
        { box: 'trap', tag: 'Trap question: what does {{fiveNum}}/{{fiveDen}} mean?', body: [
          'Is {{fiveNum}}/{{fiveDen}} a one-in-five chance?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: one in six.</strong> {{fiveNum}}/{{fiveDen}} means {{fiveNum}} losses for every {{fiveDen}} win, which is six bets in all.',
            { mb: [
              '{{fiveDen}} ÷ ({{fiveNum}} + {{fiveDen}}) = {{fiveImpl}}',
              'Not {{fiveDen}} ÷ {{fiveNum}} = {{fiveWrong}}'
            ] },
            { pln: 'The fraction compares losses with wins, not wins with all the bets. Add the two numbers for the total.' }
          ] } }
        ] },
        'An implied probability is what the price assumes, not the true chance of the result. On its own it says nothing about whether a bet is worth making.'
      ]
    },
    {
      title: 'Comparing two prices',
      body: [
        'One bookmaker shows a team at {{fNum}}/{{fDen}} and another shows the same team at {{rival|dec2}}. Written in different formats, they can\'t be compared by eye; put both in decimal first.',
        { box: 'example', tag: 'Worked example: {{fNum}}/{{fDen}} against {{rival|dec2}}', body: [
          { mb: [
            '{{fNum}}/{{fDen}}: {{fNum}} ÷ {{fDen}} + {{whole}} = {{fDec}}',
            '{{fDec}} {{better}} {{rival|dec2}}',
            '',
            'Returns on {{stake|gbp}}:',
            '  {{stake|gbp}} × {{fDec}} = {{fReturns}}',
            '  {{stake|gbp}} × {{rival|dec2}} = {{rReturns}}',
            'Difference: {{gap}}',
            '',
            'Implied: {{fImplDec}} against {{rImpl}}'
          ] },
          { pln: '{{fNum}}/{{fDen}} is the bigger price and returns {{gap}} more on a {{stake|gbp}} winner. The bigger price implies the smaller chance, {{fImplDec}} against {{rImpl}}, because a price that pays more assumes the result is less likely.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'One match is priced at {{home|dec2}} for a home win, {{draw|dec2}} for a draw and {{away|dec2}} for an away win. One of the three must happen. Do their implied probabilities add up to {{whole|pct0}}?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> They are {{hImp}}, {{dImp}} and {{aImp}}, which add up to {{book}}. The excess over {{whole|pct0}} is how a bookmaker is paid: taken together, the prices pay less than true chances adding up to a whole would. What that excess is called, and what it costs per pound staked, is in <a href="/learn/overround-explained/">Overround explained</a>.'
          ] } }
        ] }
      ]
    }
  ],

  faq: [
    { q: 'How do you convert fractional odds to decimal?', a: 'Divide the top number by the bottom number and add one, for the stake coming back. {{fNum}}/{{fDen}} is {{fNum}} ÷ {{fDen}} + {{whole}} = {{fDec}}.' },
    { q: 'How do you convert decimal odds to fractional?', a: 'Take one off and write what is left as a fraction. {{fDec}} − {{whole}} = {{fBack}}, which is {{fNum}}/{{fDen}}. A decimal price shown to two places may have no exact short fraction: {{tenDec|dec2}} comes from {{tenNum}}/{{tenDen}}, which is {{tenDec}} and more.' },
    { q: 'How do you work out the implied probability of odds?', a: 'One divided by the decimal price, or for fractional odds a/b, b divided by a + b. Both give {{fImpl}} for {{fNum}}/{{fDen}}.' },
    { q: 'What chance does {{fiveNum}}/{{fiveDen}} imply?', a: 'One in six, {{fiveImpl}}: {{fiveNum}} losses for every {{fiveDen}} win, six bets in all. Not one in five.' },
    { q: 'What is the difference between returns and profit?', a: 'Returns are everything a winning bet pays back, the stake included; profit is the returns minus the stake. {{stake|gbp}} at {{rival|dec2}} returns {{rReturns}}, a profit of {{rProfit}}.' }
  ],

  sources: {},
  related: { courses: ['sports-betting'], tools: ['odds-converter', 'overround'], lessons: ['sports-betting/1', 'sports-betting/2'] },
  closing: 'This is a mathematical education article, not betting advice. Every price on this page is an example.'
};
