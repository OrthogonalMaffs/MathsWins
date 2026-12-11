/* Sports Betting Maths, Module 3: Fair chances.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/sports-betting/module-3/index.html; the format and the teaching
 * standard are in .claude/rules/lesson-standard.md. Numbers work as in
 * Module 1.
 *
 * The prices are examples chosen for the arithmetic, not quotes from any
 * bookmaker. The research is cited where it is used.
 */
'use strict';

var inputs = {
  // The match from Modules 1 and 2
  home: 2.10, draw: 3.40, away: 3.60,
  // A one-sided match: a strong favourite and a longshot
  fav: 1.25, mid: 6.00, long: 11.00,
  results3: 3,
  whole: 1
};

var results = {
  hImp: { is: 'whole / home', as: 'pct1' },
  dImp: { is: 'whole / draw', as: 'pct1' },
  aImp: { is: 'whole / away', as: 'pct1' },
  book: { is: 'hImp + dImp + aImp', as: 'pct1' },
  over: { is: 'book - whole', as: 'pct1' },
  // In proportion: each implied probability divided by the book
  hFair: { is: 'hImp / book', as: 'pct1' },
  dFair: { is: 'dImp / book', as: 'pct1' },
  aFair: { is: 'aImp / book', as: 'pct1' },
  // Fair price: the price times the book
  hOdds: { is: 'home * book', as: 'dec2' },
  dOdds: { is: 'draw * book', as: 'dec2' },
  aOdds: { is: 'away * book', as: 'dec2' },
  // Equal points: the same cut from each
  cut: { is: 'over / results3', as: 'pct2' },
  hEq: { is: 'hImp - cut', as: 'pct1' },
  dEq: { is: 'dImp - cut', as: 'pct1' },
  aEq: { is: 'aImp - cut', as: 'pct1' },
  // The one-sided match
  fImp: { is: 'whole / fav', as: 'pct1' },
  mImp: { is: 'whole / mid', as: 'pct1' },
  lImp: { is: 'whole / long', as: 'pct1' },
  lBook: { is: 'whole / fav + whole / mid + whole / long', as: 'pct1' },
  lOver: { is: 'lBook - whole', as: 'pct1' },
  lCut: { is: 'lOver / results3', as: 'pct2' },
  fProp: { is: 'fImp / lBook', as: 'pct1' },
  lProp: { is: 'lImp / lBook', as: 'pct1' },
  fEq: { is: 'fImp - lCut', as: 'pct1' },
  lEq: { is: 'lImp - lCut', as: 'pct1' },
  lPropOdds: { is: 'long * lBook', as: 'dec2' },
  lEqOdds: { is: 'whole / lEq', as: 'dec2' },
  // What £1 comes back as, on average, under each method
  retProp: { is: 'whole / lBook', as: 'gbpAbs', sign: 'positive' },
  fRetEq: { is: 'fEq * fav', as: 'gbpAbs', sign: 'positive' },
  lRetEq: { is: 'lEq * long', as: 'gbpAbs', sign: 'positive' },
  propTake: { is: 'lImp - lProp', as: 'pp1' },
  eqTake: { is: 'lCut', as: 'pp1' }
};

module.exports = {
  course: 'sports-betting',
  module: 3,
  title: 'Fair chances',
  sub: 'Taking the margin out: turning a set of prices into chances that add up to 100%, and the favourite–longshot bias that decides how.',
  description: 'Taking the bookmaker\'s margin out of a set of prices: fair probabilities, fair prices, two ways of sharing the overround, and the favourite–longshot bias.',
  next: 'Next: Module 4, where a chance and a price together tell you what a bet is worth: expected value.',

  inputs: inputs,
  results: results,

  problem: [
    'The match from Module 2 again: home <strong>{{home|dec2}}</strong>, draw <strong>{{draw|dec2}}</strong>, away <strong>{{away|dec2}}</strong>. The prices add up to {{book}}, so none of them is the true chance.',
    'Take the overround out. What chance do these prices really give the away win?',
    'There are two sensible ways to do it, and they don\'t agree. By the end of this module you\'ll know both, how far apart they can be, and what research on football betting says about which way the truth leans. (The answer is in section 4.)'
  ],
  one: 'Taking the overround out of a market means deciding where the bookmaker put it; evidence from football betting suggests more of it sits on the long prices than on the short ones.',
  outcomes: [
    'Turn a market\'s prices into fair probabilities that add up to 100%, in proportion and by equal points.',
    'Work out a fair price from a bookmaker\'s price and the book.',
    'Explain the favourite–longshot bias and what it means for long prices.',
    'Say how much a fair probability depends on the method used to get it.'
  ],
  why: 'Every judgement about whether a price is good starts from an estimate of the true chance. If the market\'s own estimate is your starting point, you need to get the margin out of it first.',

  sections: [
    {
      title: 'Fair probabilities',
      body: [
        { term: '<dfn>A fair probability</dfn>: a chance worked out from a bookmaker\'s price with the overround taken out, so that the chances of every result in the market add up to exactly 100%.' },
        'The simplest way is to shrink every implied probability by the same proportion: divide each by the book.',
        { term: '<dfn>In proportion</dfn>: taking the overround out by dividing each implied probability by the book. Each result gives up the same share of its implied probability.' },
        { box: 'example', tag: 'Worked example: in proportion', body: [
          { mb: [
            'Book: {{book|pct2}}',
            '',
            'Home:  {{hImp|pct2}} ÷ {{book|pct2}} = {{hFair}}',
            'Draw:  {{dImp|pct2}} ÷ {{book|pct2}} = {{dFair}}',
            'Away:  {{aImp|pct2}} ÷ {{book|pct2}} = <span class="hl">{{aFair}}</span>'
          ] },
          { pln: 'Each chance shrinks by the same proportion, so together they now add up to 100%. On this method, the prices give the away win a {{aFair}} chance.' }
        ] },
        { term: '<dfn>A fair price</dfn>: the decimal price that a fair probability stands for, with no overround in it: {{whole}} ÷ the fair probability.' },
        { mb: [
          'Fair price = {{whole}} ÷ fair probability',
          '           = price × book',
          '',
          'Home:  {{home|dec2}} × {{book|pct2}} = {{hOdds}}',
          'Draw:  {{draw|dec2}} × {{book|pct2}} = {{dOdds}}',
          'Away:  {{away|dec2}} × {{book|pct2}} = <span class="hl">{{aOdds}}</span>'
        ] },
        { pln: 'Dividing a chance by the book is the same as multiplying its price by the book. The fair prices are all a little bigger than the bookmaker\'s: that gap is the overround, shared out.' },
        { recap: [
          'Fair probabilities are implied probabilities with the overround taken out, adding up to 100%.',
          'In proportion: divide each implied probability by the book. The fair price is the price times the book.'
        ] }
      ]
    },
    {
      title: 'Sharing out the overround',
      body: [
        'Dividing by the book assumes the bookmaker put its overround on every result in proportion to its chance. Nothing forces it to. Here\'s another way of sharing the same overround out.',
        { term: '<dfn>Equal points</dfn>: taking the overround out by subtracting the same number of percentage points from every result\'s implied probability.' },
        { box: 'example', tag: 'Worked example: equal points', body: [
          { mb: [
            'Overround: {{over|pct2}}, over {{results3}} results',
            'Each:  {{over|pct2}} ÷ {{results3}} = {{cut}}',
            '',
            'Home:  {{hImp|pct2}} − {{cut}} = {{hEq}}',
            'Draw:  {{dImp|pct2}} − {{cut}} = {{dEq}}',
            'Away:  {{aImp|pct2}} − {{cut}} = <span class="hl">{{aEq}}</span>'
          ] },
          { pln: 'These add up to 100% too. They\'re close to the proportional figures ({{hFair}}, {{dFair}}, {{aFair}}) because no price in this match is very long.' }
        ] },
        'The two methods only part company when a market has a very short price and a very long one. Take a one-sided match: favourite {{fav|dec2}}, draw {{mid|dec2}}, outsider {{long|dec2}}.',
        { mb: [
          'Book:',
          '{{whole}} ÷ {{fav|dec2}} + {{whole}} ÷ {{mid|dec2}} + {{whole}} ÷ {{long|dec2}}',
          '  = {{lBook|pct2}}',
          '',
          'Outsider, in proportion:',
          '  {{lImp|pct2}} ÷ {{lBook|pct2}} = {{lProp}}',
          'Outsider, equal points:',
          '  {{lOver|pct2}} ÷ {{results3}} = {{lCut}}',
          '  {{lImp|pct2}} − {{lCut}} = <span class="hl">{{lEq}}</span>'
        ] },
        { pln: 'In proportion takes {{propTake}} from the outsider; equal points takes {{eqTake}}. Same prices, same overround, but one method gives the outsider a fair price of {{lPropOdds}} and the other {{lEqOdds}}.' },
        'The difference is easiest to see as what each £1 staked comes back as, on average, if a method\'s fair probabilities were the true chances.',
        { mb: [
          'In proportion, any result:',
          '  {{whole}} ÷ {{lBook|pct2}} = {{retProp}}',
          'Equal points, favourite:',
          '  {{fEq|pct2}} × {{fav|dec2}} = {{fRetEq}}',
          'Equal points, outsider:',
          '  {{lEq|pct2}} × {{long|dec2}} = <span class="hl">{{lRetEq}}</span>'
        ] },
        { pln: 'In proportion says every bet in the market loses the same share, the margin. Equal points says a bet on the favourite loses only a little and a bet on the outsider loses much more. The prices alone can\'t tell you which is right.' },
        { recap: [
          'Equal points takes the same number of points from every result, so it takes a bigger share of a long price.',
          'The methods agree on a balanced match and disagree on a one-sided one.'
        ] }
      ]
    },
    {
      title: 'The favourite–longshot bias',
      body: [
        'Prices can\'t settle which method is right, but results can: record thousands of matches and check how often each price actually won.',
        { term: '<dfn>The favourite–longshot bias</dfn>: the pattern, found in many betting markets, that money staked on long prices loses a bigger share, on average, than money staked on short ones. A longshot wins less often than even its fair price in proportion would suggest.' },
        { box: 'rule', tag: 'What the research found', body: [
          'Studies of football betting have often found it. Cain, Law and Peel found it in UK fixed-odds football betting (<em>Scottish Journal of Political Economy</em>, 2000). Hegarty and Whelan found a strong favourite–longshot bias in home, draw and away prices across 84,230 European matches from 2011 to 2022, and little in the Asian handicap market on the same matches (<em>International Journal of Forecasting</em>, 2025).',
          'Not every study finds it, and its size varies with the market and the period. Elaad, Reade and Singleton studied the prices of 51 online bookmakers on over 16,000 English matches from 2010 and found them generally unbiased, favourite–longshot included (<em>Finance Research Letters</em>, 2020). It\'s a tendency across many bets, not a law for any one match.'
        ] },
        'Where the bias holds, the proportional method gives the outsiders too much: it assumes they carry the same share of the margin as everything else, when they carry more. Equal points leans the other way. Which is closer for a given market is a question only results can answer.',
        { wonder: {
          title: 'Why would long prices carry more of the margin?',
          body: [
            'Researchers disagree, and there may be more than one reason. Explanations that have been put forward include bettors liking the chance of a big win enough to accept a worse price for it, and bookmakers protecting themselves against bettors who know more than they do, which costs most on long prices. This course doesn\'t take a side; it only measures the effect.'
          ]
        } },
        { box: 'trap', tag: 'Trap question', body: [
          'A long price pays a lot when it wins, so long prices must be where the good bets are. Right?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> A long price pays a lot because it wins rarely. Where the favourite–longshot bias holds, it wins even less often than its fair chance in proportion suggests, so a bet on it loses a bigger share than the margin on average, not a smaller one. In the one-sided match above, equal points puts the outsider\'s return at {{lRetEq}} per £1 against {{fRetEq}} for the favourite.'
          ] } }
        ] },
        { box: 'one', body: ['How you take the margin out decides the fair chance you get. On long prices the methods disagree most, and studies have often found that long prices carry more of the margin.'] },
        { recap: [
          'The favourite–longshot bias: long prices lose a bigger share of the money staked on them, on average.',
          'Found often in football home, draw and away markets; not everywhere, and not for any one match.',
          'Where it holds, the proportional method overstates a longshot\'s fair chance.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'In proportion:',
            '  {{aImp|pct2}} ÷ {{book|pct2}} = {{aFair}}',
            'Equal points:',
            '  {{aImp|pct2}} − {{cut}} = {{aEq}}'
          ] },
          { pln: 'These prices give the away win between {{aEq}} and {{aFair}}, depending on how the overround is shared out. The away win is the longest of the three prices, so where the favourite–longshot bias holds, the lower figure is the better guide. For this one match, nobody can say which is right.' }
        ] },
        { box: 'think', body: [
          '"Away\'s implied is about twenty-seven point eight. The overround is about four point eight: take a bit under five per cent of it in proportion, or a third of it by equal points. Twenty-six and a half, or twenty-six and a bit."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'With the overround taken out in proportion, what fair probability do the prices give the draw at {{draw|dec2}}?',
              verdict: '{{dFair}}.',
              a: '{{dImp|pct2}} ÷ {{book|pct2}} = {{dFair}}.',
              think: '"Implied about twenty-nine point four; divide by one point oh four eight. A bit over twenty-eight."'
            },
            {
              q: 'What fair price, in proportion, stands for the home win at {{home|dec2}}?',
              verdict: '{{hOdds}}.',
              a: 'Fair price = price × book: {{home|dec2}} × {{book|pct2}} = {{hOdds}}.',
              think: '"Two ten, plus about five per cent of it: two twenty."'
            },
            {
              q: 'In the one-sided match ({{fav|dec2}}, {{mid|dec2}}, {{long|dec2}}), what fair probability does equal points give the outsider?',
              verdict: '{{lEq}}.',
              a: 'Overround: {{lOver|pct2}}; each: {{lOver|pct2}} ÷ {{results3}} = {{lCut}}. Outsider: {{lImp|pct2}} − {{lCut}} = {{lEq}}.',
              think: '"Nine point one implied, less a third of the five point eight overround: about seven point two."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'treating an implied probability as the true chance.', right: 'take the overround out first; the implied probabilities add up to more than 100%.' },
            { wrong: 'assuming the proportional method gives the true chance.', right: 'it\'s one assumption about where the margin sits. Equal points is another, and they disagree most on long prices.' },
            { wrong: 'long prices pay more, so they\'re better bets.', right: 'where the favourite–longshot bias holds, they lose a bigger share on average.' },
            { wrong: 'the bias says this longshot will lose.', right: 'it\'s an average over many bets. Any one longshot can win.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'In proportion:',
            '  fair = implied ÷ book',
            '  fair price = price × book',
            '',
            'Equal points, n results:',
            '  cut = overround ÷ n',
            '  fair = implied − cut',
            '',
            'Methods disagree most on',
            'long prices. Evidence: long',
            'prices often carry more margin.'
          ] }
        ] },
        { recap: [
          'Fair probabilities take the overround out; how you share it out changes the answer.',
          'The favourite–longshot bias, where it holds, puts more of the margin on long prices.',
          'The opening problem: the away win\'s fair chance is between {{aEq}} and {{aFair}}.'
        ] }
      ]
    }
  ],

  tool: { name: 'fair', intro: 'Type the price of every result in one market; it takes the overround out in proportion and by equal points, and shows the fair probability and fair price each method gives.' },

  practice: [
    { q: 'Home {{home|dec2}}, draw {{draw|dec2}}, away {{away|dec2}}: what fair probability does the home win have, in proportion?', answer: 'hFair', explain: '{{hImp|pct2}} ÷ {{book|pct2}} = {{hFair}}.' },
    { q: 'For the same match, what fair price stands for the away win, in proportion?', answer: 'aOdds', explain: '{{away|dec2}} × {{book|pct2}} = {{aOdds}}.' },
    { q: 'For the same match, how many percentage points does equal points take from each result?', answer: 'cut', explain: '{{over|pct2}} ÷ {{results3}} = {{cut}}.' },
    { q: 'For the same match, what fair probability does equal points give the draw?', answer: 'dEq', explain: '{{dImp|pct2}} − {{cut}} = {{dEq}}.' },
    { q: 'In the one-sided match ({{fav|dec2}}, {{mid|dec2}}, {{long|dec2}}), what fair probability does the outsider have, in proportion?', answer: 'lProp', explain: '{{lImp|pct2}} ÷ {{lBook|pct2}} = {{lProp}}.' },
    { q: 'Which method gives a longshot the bigger fair probability?', options: ['In proportion', 'Equal points', 'They always agree'], answer: 'In proportion', explain: 'In proportion takes {{propTake}} from the outsider; equal points takes {{eqTake}}: {{lProp}} against {{lEq}}.' },
    { q: 'Where the favourite–longshot bias holds, which loses a bigger share of the money staked on it, on average?', options: ['Bets on long prices', 'Bets on short prices', 'Neither'], answer: 'Bets on long prices', explain: 'In the one-sided match, equal points puts the outsider\'s return at {{lRetEq}} per £1 against {{fRetEq}} for the favourite.' }
  ]
};
