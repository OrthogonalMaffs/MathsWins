/* Article: each-way bets, place terms and settling one.
 *
 * Content only. scripts/build-articles.js turns this into
 * learn/each-way-bets-explained/index.html; the standard is
 * .claude/rules/article-standard.md.
 *
 * The figures are Horse Racing Maths Module 3's (scripts/data/lessons/
 * horse-racing/03.js) and the each-way calculator's
 * (tools/each-way-calculator/): £5 each-way at 10/1, a fifth the odds, three
 * places. The place terms are those of racing-engine.js's eachWayTerms(), from
 * Tattersalls' Rule 3 and the SPRC's customary terms. Every race and price is
 * an example. Written 21 Dec 2026 (Q63).
 */
'use strict';

module.exports = {
  slug: 'each-way-bets-explained',
  title: 'Each-way bets explained: place terms, returns',
  description: 'How an each-way bet works: the win and place parts, place terms by field size, what a winner and a placed horse return, and when a place loses money.',
  checked: '21 December 2026',
  hub: { topic: 'betting', eyebrow: 'Horse racing', order: 5 },
  sub: 'Two bets in one: what each part pays, which place terms apply to a race, and the price below which a placed horse returns less than the stake.',
  one: 'An each-way bet is a win bet and a place bet of the same stake; a winner collects both, a placed horse only the place part, which pays a fraction of the odds.',

  inputs: {
    unit: 5,
    // 10/1, a fifth the odds, three places
    n: 10, d: 1, fracNum: 1, fracDen: 5, places: 3,
    // A quarter the odds
    qNum: 1, qDen: 4,
    two: 2, whole: 1
  },
  results: {
    staked: { is: 'two * unit', as: 'gbpAbs', sign: 'positive' },
    pNum: { is: 'n * fracNum', as: 'int' },
    pDen: { is: 'd * fracDen', as: 'int' },
    winProfit: { is: 'unit * n / d', as: 'gbpAbs', sign: 'positive' },
    winRet: { is: 'unit + winProfit', as: 'gbpAbs', sign: 'positive' },
    placeProfit: { is: 'unit * pNum / pDen', as: 'gbpAbs', sign: 'positive' },
    placeRet: { is: 'unit + placeProfit', as: 'gbpAbs', sign: 'positive' },
    wonRet: { is: 'winRet + placeRet', as: 'gbpAbs', sign: 'positive' },
    placedUp: { is: 'placeRet - staked', as: 'gbpAbs', sign: 'positive' },
    // Break-even when placed: place odds of evens
    beFifth: { is: 'fracDen / fracNum', as: 'int' },
    beQuarter: { is: 'qDen / qNum', as: 'int' },
    bePlaceF: { is: 'beFifth * fracNum / fracDen', as: 'int' },
    bePlaceQ: { is: 'beQuarter * qNum / qDen', as: 'int' },
    beRetF: { is: 'unit + unit * bePlaceF', as: 'gbpAbs', sign: 'positive' },
    beRetQ: { is: 'unit + unit * bePlaceQ', as: 'gbpAbs', sign: 'positive' }
  },

  sections: [
    {
      title: 'Two bets in one',
      body: [
        { term: 'An <dfn>each-way</dfn> bet is two bets of the same stake on one horse: a <dfn>win part</dfn>, paid at the full price if it wins, and a <dfn>place part</dfn>, paid at a fraction of the price if it finishes in one of the paid places, winning included.' },
        'So {{unit|gbp}} each-way costs {{staked}}. The fraction of the odds and the number of places paid are the <dfn>place terms</dfn>.'
      ]
    },
    {
      title: 'Place terms by field size',
      body: [
        'The terms depend on the number of runners and on whether the race is a handicap, a race in which horses carry different weights to even out their chances. On the racecourse, Tattersalls\' rules set them.^[tatts] Off the course, most bookmakers use the customary terms that the Starting Price Regulatory Commission sets out, which are the same except in handicaps of 16 to 21 runners.^[sprc]',
        { table: {
          head: ['Runners', 'On course (Tattersalls)', 'Off course (customary)'],
          rows: [
            ['Fewer than 5', 'Win only', 'Win only'],
            ['5 to 7', 'A quarter, 2 places', 'A quarter, 2 places'],
            ['8 or more', 'A fifth, 3 places', 'A fifth, 3 places'],
            ['Handicap, 12 to 15', 'A quarter, 3 places', 'A quarter, 3 places'],
            ['Handicap, 16 to 21', 'A fifth, 4 places', 'A quarter, 4 places'],
            ['Handicap, 22 or more', 'A quarter, 4 places', 'A quarter, 4 places']
          ]
        } },
        'A bookmaker can offer other terms, and must show any terms that differ from the rules.^[tatts] These are the defaults, not a promise.'
      ]
    },
    {
      title: 'Settling a winner and a placed horse',
      body: [
        'Take {{unit|gbp}} each-way at {{n}}/{{d}} in a race of ten runners that is not a handicap: a fifth the odds, {{places}} places. The place part pays at {{n}}/{{d}} × {{fracNum}}/{{fracDen}}, which is {{pNum}}/{{pDen}}.',
        { box: 'example', tag: 'Worked example: a winner', body: [
          { mb: [
            'Win:   {{unit|gbp}} × {{n}} ÷ {{d}} = {{winProfit}}',
            '  back {{unit|gbp}} + {{winProfit}} = {{winRet}}',
            'Place: {{unit|gbp}} × {{pNum}} ÷ {{pDen}} = {{placeProfit}}',
            '  back {{unit|gbp}} + {{placeProfit}} = {{placeRet}}',
            'Total: {{winRet}} + {{placeRet}}',
            '  = {{wonRet}}'
          ] },
          { pln: 'A winner returns {{wonRet}} for {{staked}} staked: both parts pay.' }
        ] },
        { box: 'example', tag: 'Worked example: placed second or third', body: [
          { mb: [
            'Win part: lost',
            'Place: {{unit|gbp}} + {{placeProfit}} = {{placeRet}}'
          ] },
          { pln: 'A horse placed but not first returns {{placeRet}}, {{placedUp}} more than the {{staked}} staked, because only the place part pays.' }
        ] }
      ]
    },
    {
      title: 'When a placed horse still loses money',
      body: [
        'A placed horse returns only the place part, so it shows a profit only if the place part pays more than both stakes. That needs place odds longer than evens.',
        { box: 'example', tag: 'Worked example: the break-even prices', body: [
          { mb: [
            'A fifth:',
            '  {{beFifth}}/{{whole}} × {{fracNum}}/{{fracDen}} = {{bePlaceF}}/{{whole}}',
            '  {{unit|gbp}} + {{unit|gbp}} × {{bePlaceF}} = {{beRetF}}',
            'A quarter:',
            '  {{beQuarter}}/{{whole}} × {{qNum}}/{{qDen}} = {{bePlaceQ}}/{{whole}}',
            '  {{unit|gbp}} + {{unit|gbp}} × {{bePlaceQ}} = {{beRetQ}}'
          ] },
          { pln: 'Placed at {{beFifth}}/{{whole}} with a fifth the odds, or {{beQuarter}}/{{whole}} with a quarter, the bet returns exactly the {{staked}} staked. At a shorter price on those terms, a placed horse returns less than was staked.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'Your horse at {{beQuarter}}/{{whole}} is placed, on terms of a fifth the odds. Have you made money?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> The place part pays at less than evens, so it returns less than the two stakes together. The win part is lost, and the place part does not make it up.'
          ] } }
        ] }
      ]
    },
    {
      title: 'Rule 4 and dead heats',
      body: [
        'If a horse is withdrawn after the bet is struck, a Rule 4 deduction comes off the winnings of both parts.^[tatts] If the horse dead-heats for the last paid place, the place part is settled as a dead heat: its stake is shared between the horses that tied.^[tatts]'
      ]
    }
  ],

  faq: [
    { q: 'How does an each-way bet work?', a: 'It is two bets of the same stake: one for the horse to win and one for it to be placed. {{unit|gbp}} each-way costs {{staked}}. A winner collects both parts; a horse placed but not first collects only the place part.' },
    { q: 'What does {{unit|gbp}} each-way at {{n}}/{{d}} return?', a: 'With a fifth the odds and {{places}} places, {{wonRet}} if the horse wins and {{placeRet}} if it is placed but does not win.' },
    { q: 'What are the place terms in a race of eight or more runners?', a: 'In a race that is not a handicap, a fifth the odds, three places, on course and off. Handicaps of twelve or more runners have their own terms.' },
    { q: 'Can a placed horse lose money on an each-way bet?', a: 'Yes. Placed, the bet breaks even at {{beFifth}}/{{whole}} with a fifth the odds and {{beQuarter}}/{{whole}} with a quarter; at shorter prices on those terms, it returns less than was staked.' },
    { q: 'Does Rule 4 apply to each-way bets?', a: 'Yes, to both parts: the deduction comes off the winnings of the win part and the place part.' }
  ],

  sources: {
    tatts: { publisher: 'Tattersalls Committee (The Jockey Club)', title: 'Rules on Betting and Racecourse Each Way Terms, issued 1 January 2015', url: 'https://int.thejockeyclub.co.uk/globalassets/racecourses/sandown-park/plan-your-day/tatts_rules_each_way_betting_terms_jan_2015.pdf', checked: '19 December 2026' },
    sprc: { publisher: 'Starting Price Regulatory Commission', title: 'Rules for Returning the SP, from 1 May 2022', url: 'https://www.thesprc.org/wp-content/uploads/2022/04/Rules-for-Returning-the-SP-Final-Clean.pdf', checked: '19 December 2026' }
  },
  related: { courses: ['horse-racing'], tools: ['each-way-calculator', 'rule-4-calculator'], lessons: ['horse-racing/3', 'horse-racing/4'] },
  closing: 'This is a mathematical education article, not betting advice. Every race and price on this page is an example.'
};
