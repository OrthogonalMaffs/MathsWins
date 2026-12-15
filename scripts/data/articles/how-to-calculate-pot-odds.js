/* Article: how to calculate pot odds.
 *
 * Content only. scripts/build-articles.js turns this into
 * learn/how-to-calculate-pot-odds/index.html; the standard is
 * .claude/rules/article-standard.md.
 *
 * Scope (Jon's decision, 14 Dec 2026): this article is the price of a call:
 * pot odds, ratios, what a call is worth and implied odds; outs and the chance
 * of hitting are the poker-odds article's, and each links to the other.
 * Corrected from the page this replaces: its implied-odds example worked
 * £15 ÷ £105 = 14.3% from a pot it had just put at £90 (£15 ÷ £90 = 16.7%), and
 * it compared a chance for one card (9 ÷ 47) with a chance "after the turn"
 * (9 ÷ 46). Dropped: "You will win the war", "variance will destroy you" and
 * "you are probably calling too much".
 */
'use strict';

module.exports = {
  slug: 'how-to-calculate-pot-odds',
  title: 'How to calculate pot odds in poker',
  description: 'The price of a call as a share of the pot, as a ratio, against your chance of winning, and with implied odds: worked through with the arithmetic.',
  checked: '14 December 2026',
  // The Learn index: which group the card sits in, its label, and its place in the group.
  hub: { topic: 'betting', eyebrow: 'Poker', order: 3 },
  sub: 'What share of the final pot a call puts in, how that compares with the chance of winning it, what the call is worth on average, and what implied odds add.',
  one: 'A call pays its way on average when your chance of winning is more than the share of the final pot your call makes up.',

  inputs: {
    pot: 40, bet: 10, outs: 9, unseen: 46, ratioA: 3, ratioB: 4, whole: 1,
    pot2: 30, bet2: 15, extra: 30
  },
  results: {
    potBefore: { is: 'pot + bet', as: 'gbp' },
    finalPot: { is: 'potBefore + bet', as: 'gbp' },
    price: { is: 'bet / finalPot', as: 'pct1' },
    ratio: { is: 'potBefore / bet', as: 'int' },
    ratioPrice: { is: 'whole / (ratio + whole)', as: 'pct1' },
    pctA: { is: 'whole / (ratioA + whole)', as: 'pct0' },
    pctB: { is: 'whole / (ratioB + whole)', as: 'pct0' },
    chance: { is: 'outs / unseen', as: 'pct1' },
    miss: { is: 'unseen - outs', as: 'int' },
    winPart: { is: 'outs * potBefore', as: 'gbp' },
    losePart: { is: 'miss * bet', as: 'gbp' },
    ev: { is: '(winPart - losePart) / unseen', as: 'gbpAbs', sign: 'positive' },
    potBefore2: { is: 'pot2 + bet2', as: 'gbp' },
    final2: { is: 'potBefore2 + bet2', as: 'gbp' },
    price2: { is: 'bet2 / final2', as: 'pct1' },
    implied: { is: 'final2 + extra', as: 'gbp' },
    impliedPrice: { is: 'bet2 / implied', as: 'pct1' }
  },

  sections: [
    {
      title: 'The price of a call',
      body: [
        { term: '<dfn>Pot odds</dfn>: the share of the final pot your call would make up, which is the share of the time you need to win for the call to break even.' },
        'Suppose there is {{pot|gbp}} in the pot and your opponent bets {{bet|gbp}}. To stay in you call {{bet|gbp}}.',
        { box: 'example', tag: 'Worked example: pot odds', body: [
          { mb: [
            'Final pot:',
            '  {{pot|gbp}} + {{bet|gbp}} + {{bet|gbp}} = {{finalPot}}',
            'Your share:',
            '  {{bet|gbp}} ÷ {{finalPot}} = <span class="hl">{{price}}</span>'
          ] },
          { pln: 'Your {{bet|gbp}} would be {{price}} of a {{finalPot}} pot, so the call breaks even if you win {{price}} of the time.' }
        ] }
      ]
    },
    {
      title: 'As a ratio',
      body: [
        'Players also say pot odds as a ratio: what you could win against what you put in. Here the pot holds {{potBefore}} when you call {{bet|gbp}}: {{ratio}} to {{whole|int}}.',
        { box: 'example', tag: 'Worked example: a ratio to a share', body: [
          { mb: [
            '{{ratio}} to {{whole|int}}:',
            '  {{whole|int}} ÷ ({{ratio}} + {{whole|int}}) = {{ratioPrice}}',
            '{{ratioA|int}} to {{whole|int}}:',
            '  {{whole|int}} ÷ ({{ratioA|int}} + {{whole|int}}) = {{pctA}}',
            '{{ratioB|int}} to {{whole|int}}:',
            '  {{whole|int}} ÷ ({{ratioB|int}} + {{whole|int}}) = {{pctB}}'
          ] },
          { pln: 'A ratio of {{ratio}} to {{whole|int}} is the same price as {{ratioPrice}}: you put in one part of {{ratio}} plus {{whole|int}}.' }
        ] }
      ]
    },
    {
      title: 'Against your chance of winning',
      body: [
        'Suppose this is the turn, with one card to come and no more betting after your call, and that you win only if you make a flush: {{outs|int}} outs among {{unseen|int}} unseen cards (<a href="/learn/how-to-calculate-poker-odds/">how to count them</a>).',
        { box: 'example', tag: 'Worked example: the call, on average', body: [
          { mb: [
            'Chance of winning:',
            '  {{outs|int}} ÷ {{unseen|int}} = {{chance}}',
            'Average result of the call:',
            '  ({{outs|int}} × {{potBefore}} − {{miss}} × {{bet|gbp}}) ÷ {{unseen|int}}',
            '  = {{ev|gbpSigned}}'
          ] },
          { pln: 'In {{outs|int}} of every {{unseen|int}} rivers you win the {{potBefore}} already in the pot, and in the other {{miss}} you lose your {{bet|gbp}}: on average the call gains {{ev}}, because the chance of winning, {{chance}}, is more than the price, {{price}}.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'On the flop, with two cards to come, the same flush draw has {{outs|int}} outs. Is its chance of winning by the river the right figure to compare with the price of calling this one bet?',
          { details: { summary: 'Show the answer', body: [
            '<strong>Only if no more money goes in on the turn.</strong> A call now buys the next card at this price. If the turn brings another bet, the river costs more, so the chance by the river is not what this price buys.'
          ] } }
        ] }
      ]
    },
    {
      title: 'Implied odds',
      body: [
        { term: '<dfn>Implied odds</dfn>: the price of a call counting money you expect to win later in the hand if your card comes, as well as the pot now.' },
        'Suppose instead the pot is {{pot2|gbp}}, your opponent bets {{bet2|gbp}}, and you think that when your flush comes they will call a further {{extra|gbp}} on the river.',
        { box: 'example', tag: 'Worked example: implied odds', body: [
          { mb: [
            'Pot odds:',
            '  {{bet2|gbp}} ÷ {{final2}} = {{price2}}',
            'Counting the {{extra|gbp}} river call:',
            '  {{bet2|gbp}} ÷ ({{final2}} + {{extra|gbp}})',
            '  = {{impliedPrice}}'
          ] },
          { pln: 'On the pot alone the call needs {{price2}}, more than the flush draw\'s {{chance}}; if the extra {{extra|gbp}} does come when you hit, it needs {{impliedPrice}}, less than {{chance}}.' }
        ] },
        'The {{extra|gbp}} is a guess about your opponent, not a sum, and the answer is only as good as the guess: an opponent who won\'t call when the flush comes adds nothing. Reverse implied odds are the other side: making your hand and still losing more to a better one.'
      ]
    }
  ],

  faq: [
    { q: 'How do you calculate pot odds?', a: 'Divide the call by the pot after your call. Calling {{bet|gbp}} when the pot holds {{potBefore}} makes a {{finalPot}} pot: {{bet|gbp}} ÷ {{finalPot}} = {{price}}.' },
    { q: 'How do you turn a ratio into a percentage?', a: 'One divided by the two parts added together: {{ratioA|int}} to {{whole|int}} is {{whole|int}} ÷ ({{ratioA|int}} + {{whole|int}}) = {{pctA}}.' },
    { q: 'What are implied odds?', a: 'The price of a call counting money you expect to win later if your card comes. With {{extra|gbp}} more expected on the river, a {{bet2|gbp}} call into {{potBefore2}} needs {{impliedPrice}} instead of {{price2}}.' }
  ],

  sources: {},
  related: { courses: ['poker'], tools: ['poker-odds'], lessons: ['poker/2', 'poker/6'] },
  closing: 'This is a mathematical education article. Each example states what it assumes; real hands rarely hold them all.'
};
