/* Horse Racing Maths, Module 6: Dead heats.
 *
 * Content only; built by scripts/build-lessons.js into
 * academy/horse-racing/module-6/index.html.
 *
 * Source, cited in the page: Tattersalls Committee, Rules on Betting and
 * Racecourse Each Way Terms, Rule 10 (issued 1 January 2015, published by The
 * Jockey Club). The settlement is deadHeat() in /assets/racing-engine.js.
 * Every race and price is invented.
 */
'use strict';

var inputs = {
  stake: 10, n: 6, d: 1,
  tied: 2,
  // Three dead-heat for the last two paid places
  three: 3, placesLeft: 2, placeStake: 6, pn: 2, pd: 1,
  // Each-way: £5 at 10/1, a fifth, three places
  unit: 5, en: 10, ed: 1, fracDen: 5,
  two: 2, whole: 1
};

var results = {
  // Win bet, two-way dead heat for first
  share:    { is: 'pence(stake / tied)', as: 'gbpAbs', sign: 'positive' },
  shareWin: { is: 'share * n / d', as: 'gbpAbs', sign: 'positive' },
  dhRet:    { is: 'share + shareWin', as: 'gbpAbs', sign: 'positive' },
  fullRet:  { is: 'stake + stake * n / d', as: 'gbpAbs', sign: 'positive' },
  // The trap: half the odds on the whole stake
  halfOdds: { is: 'n / (d * tied)', as: 'int' },
  wrongRet: { is: 'stake + stake * halfOdds', as: 'gbpAbs', sign: 'positive' },
  wrongGap: { is: 'wrongRet - dhRet', as: 'gbpAbs', sign: 'positive' },
  // Three for two places
  share3:   { is: 'pence(placeStake * placesLeft / three)', as: 'gbpAbs', sign: 'positive' },
  ret3:     { is: 'share3 + share3 * pn / pd', as: 'gbpAbs', sign: 'positive' },
  // Each-way, dead heat for first: win part halved, place part in full
  epn:      { is: 'en / fracDen', as: 'int' },
  ewWinShare: { is: 'pence(unit / tied)', as: 'gbpAbs', sign: 'positive' },
  ewWinRet: { is: 'ewWinShare + ewWinShare * en / ed', as: 'gbpAbs', sign: 'positive' },
  ewPlaceRet: { is: 'unit + unit * epn', as: 'gbpAbs', sign: 'positive' },
  ewTotal:  { is: 'ewWinRet + ewPlaceRet', as: 'gbpAbs', sign: 'positive' },
  // Each-way, two-way dead heat for third (the last place)
  ewThirdShare: { is: 'pence(unit / tied)', as: 'gbpAbs', sign: 'positive' },
  ewThirdRet: { is: 'ewThirdShare + ewThirdShare * epn', as: 'gbpAbs', sign: 'positive' },
  staked:   { is: 'two * unit', as: 'gbpAbs', sign: 'positive' }
};

module.exports = {
  course: 'horse-racing',
  module: 6,
  title: 'Dead heats',
  sub: 'When two or more horses cannot be separated: the stake is divided, the odds are paid in full, and each-way bets are settled part by part.',
  description: 'Dead heats in horse racing: why a dead heat pays full odds on part of the stake, ties for the last paid places, and settling each-way bets.',
  next: 'Next: Module 7, the Starting Price: what it is, who returns it, and how it compares with a price taken earlier.',

  inputs: inputs,
  results: results,

  problem: [
    'You have {{stake|gbp}} to win on a horse at <strong>{{n}}/{{d}}</strong> in an invented race. The photo can\'t separate it from another horse: a dead heat for first.',
    'A friend says a dead heat pays half the odds, so you\'ll get {{halfOdds}}/{{d}}. Is that how it works, and what do you actually get back?',
    'Section 1 settles it.'
  ],
  one: 'In a dead heat the stake is divided by the number of horses tied and multiplied by the number of paid places they share, and that part is paid at full odds; the rest is lost.',
  outcomes: [
    'Settle a win bet on a horse that dead-heats for first.',
    'Settle a bet when more horses tie than there are paid places left.',
    'Settle each part of an each-way bet in a dead heat.',
    'Explain why a dead heat is full odds on part of the stake, not part of the odds.'
  ],
  why: 'Dead heats are rare but not very rare, and the settlement surprises people. The sum is short once you see what is being divided.',

  sections: [
    {
      title: 'Full odds on part of the stake',
      body: [
        { term: '<dfn>A dead heat</dfn>: two or more horses finish together and the judge cannot separate them, so they share the place.' },
        'Tattersalls\' rules say a bet on a horse in a dead heat loses half its stake, and full odds are paid on the other half; with three or more horses tied, the stake is divided in proportion. (Source: Tattersalls Committee, <em>Rules on Betting and Racecourse Each Way Terms</em>, Rule 10, issued 1 January 2015, published by The Jockey Club.)',
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Stake kept:  {{stake|gbp}} ÷ {{tied}} = {{share}}',
            'Winnings:  {{share}} × {{n}} ÷ {{d}} = {{shareWin}}',
            'Returns:  {{share}} + {{shareWin}} = <span class="hl">{{dhRet}}</span>'
          ] },
          { pln: 'You get {{dhRet}} back, half of the {{fullRet}} an outright win would have paid. The other {{share}} of the stake is lost.' }
        ] },
        { box: 'think', body: [
          '"Two horses share first: half my tenner counts, at the full six to one. Five pounds at six to one is thirty, plus the five back."'
        ] },
        { box: 'trap', tag: 'Trap question: half the odds?', body: [
          'Your friend says a dead heat pays half the odds: {{stake|gbp}} at {{halfOdds}}/{{d}}. Is that the same thing?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> Half the odds on the whole stake would pay more:',
            { mb: [
              'Half the odds:  {{stake|gbp}} + {{stake|gbp}} × {{halfOdds}}',
              '  = {{wrongRet}}',
              'Full odds, half the stake:',
              '  {{share}} + {{shareWin}} = {{dhRet}}'
            ] },
            { pln: 'Halving the stake halves the stake that comes back too, so the true settlement is {{wrongGap}} less than "half the odds" would give.' }
          ] } }
        ] },
        { recap: [
          'A dead heat for first between two horses: half the stake, at full odds.',
          '{{stake|gbp}} at {{n}}/{{d}} returns {{dhRet}}, not {{wrongRet}}.'
        ] }
      ]
    },
    {
      title: 'More horses than places',
      body: [
        'The same idea covers any tie: divide the stake by the number of horses tied, and multiply by the number of paid places they share between them.',
        { box: 'example', tag: 'Worked example: three horses tie for the last two places', body: [
          'In an eight-runner race, three horses dead-heat for second. Places two and three are paid, so three horses share two places. Your place bet is {{placeStake|gbp}} at {{pn}}/{{pd}}.',
          { mb: [
            'Stake kept:  {{placeStake|gbp}} × {{placesLeft}} ÷ {{three}} = {{share3}}',
            'Returns:  {{share3}} + {{share3}} × {{pn}} ÷ {{pd}}',
            '  = <span class="hl">{{ret3}}</span>'
          ] },
          { pln: 'Two thirds of the stake counts, at the full place odds. A horse that ties for a place everyone gets paid on, such as a tie for first when two places are paid, keeps its whole stake: the places cover all the horses tied.' }
        ] },
        { box: 'think', body: [
          '"How many horses tied, and how many paid places do they cover? Stake times places, divided by horses."'
        ] },
        { recap: [
          'Stake kept = stake × paid places shared ÷ horses tied, paid at full odds.',
          'Three horses for two places keep two thirds of the stake: {{share3}} of {{placeStake|gbp}}.'
        ] }
      ]
    },
    {
      title: 'Each-way dead heats',
      body: [
        'An each-way bet is two bets (Module 3), and each part is settled on its own.',
        { box: 'example', tag: 'Worked example: {{unit|gbp}} each-way at {{en}}/{{ed}}, a fifth, three places', body: [
          { mb: [
            'Dead heat for first, two horses:',
            'Win part:  {{unit|gbp}} ÷ {{tied}} = {{ewWinShare}}',
            '  {{ewWinShare}} + {{ewWinShare}} × {{en}} ÷ {{ed}} = {{ewWinRet}}',
            'Place part, in full at {{epn}}/{{whole}}:',
            '  {{unit|gbp}} + {{unit|gbp}} × {{epn}} = {{ewPlaceRet}}',
            'Total:  {{ewWinRet}} + {{ewPlaceRet}}',
            '  = <span class="hl">{{ewTotal}}</span>',
            '',
            'Dead heat for third, two horses:',
            'Place part:  {{unit|gbp}} ÷ {{tied}} = {{ewThirdShare}}',
            '  {{ewThirdShare}} + {{ewThirdShare}} × {{epn}} = {{ewThirdRet}}'
          ] },
          { pln: 'A tie for first halves the win part only: both horses are placed, so the place part is paid in full. A tie for the last paid place halves the place part, and the win part has already lost.' }
        ] },
        { box: 'think', body: [
          '"Settle the win bet, then the place bet. For each, ask: did the tie share a place this part pays on?"'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: '{{stake|gbp}} to win at {{n}}/{{d}}; a two-way dead heat for first. What comes back?',
              verdict: '{{dhRet}}.',
              a: 'Stake kept: {{stake|gbp}} ÷ {{tied}} = {{share}}. Returns: {{share}} + {{shareWin}} = {{dhRet}}.',
              think: '"Half the stake at full odds."'
            },
            {
              q: 'Three horses dead-heat for the last two paid places. Your place stake is {{placeStake|gbp}} at {{pn}}/{{pd}}. What comes back?',
              verdict: '{{ret3}}.',
              a: 'Stake kept: {{placeStake|gbp}} × {{placesLeft}} ÷ {{three}} = {{share3}}. Returns: {{share3}} + {{share3}} × {{pn}} ÷ {{pd}} = {{ret3}}.',
              think: '"Two places among three horses: two thirds of the stake."'
            },
            {
              q: '{{unit|gbp}} each-way at {{en}}/{{ed}}, a fifth the odds, three places; a two-way dead heat for third. What comes back?',
              verdict: '{{ewThirdRet}}.',
              a: 'The win part is lost. Place part: {{unit|gbp}} ÷ {{tied}} = {{ewThirdShare}}, at {{epn}}/{{whole}}: {{ewThirdShare}} + {{ewThirdShare}} × {{epn}} = {{ewThirdRet}}.',
              think: '"Third is the last place, so the place part is shared."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'a dead heat pays half the odds on the whole stake.', right: 'it pays full odds on part of the stake: {{dhRet}}, not {{wrongRet}}.' },
            { wrong: 'halving every part of an each-way bet in a dead heat for first.', right: 'only the win part is shared; the place part is paid in full.' },
            { wrong: 'always halving, whatever the number tied.', right: 'stake × places shared ÷ horses tied: two thirds when three share two places.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Stake kept = stake × places shared',
            '  ÷ horses tied',
            'Paid at full odds on the stake kept',
            'Each-way: settle each part',
            '  on its own'
          ] }
        ] },
        { recap: [
          'Each part of an each-way bet is settled on its own.',
          'A tie for first shares the win part; a tie for the last place shares the place part.'
        ] }
      ]
    }
  ],

  tool: { name: 'deadheat', intro: 'Type the stake and price, how many horses tied and how many paid places they share; it gives the stake kept and the returns.' },

  practice: [
    { q: '{{stake|gbp}} to win at {{n}}/{{d}}; two horses dead-heat for first. What comes back?', answer: 'dhRet', explain: 'Stake kept: {{stake|gbp}} ÷ {{tied}} = {{share}}. Winnings: {{share}} × {{n}} ÷ {{d}} = {{shareWin}}. Returns: {{share}} + {{shareWin}} = {{dhRet}}.' },
    { q: 'Three horses dead-heat for the last two paid places. How much of a {{placeStake|gbp}} place stake is kept?', answer: 'share3', explain: '{{placeStake|gbp}} × {{placesLeft}} ÷ {{three}} = {{share3}}.' },
    { q: '{{unit|gbp}} each-way at {{en}}/{{ed}}, a fifth the odds, three places; two horses dead-heat for first. What comes back in all?', answer: 'ewTotal', explain: 'Win part: {{ewWinShare}} + {{ewWinShare}} × {{en}} ÷ {{ed}} = {{ewWinRet}}. Place part in full: {{unit|gbp}} + {{unit|gbp}} × {{epn}} = {{ewPlaceRet}}. Total: {{ewWinRet}} + {{ewPlaceRet}} = {{ewTotal}}.' },
    { q: 'The same each-way bet, but a two-way dead heat for third. What comes back?', answer: 'ewThirdRet', explain: 'Place part only, halved: {{ewThirdShare}} + {{ewThirdShare}} × {{epn}} = {{ewThirdRet}}.' },
    { q: 'In a dead heat, is the stake divided or are the odds divided?', options: ['The stake', 'The odds', 'Both'], answer: 'The stake', explain: 'Part of the stake is kept and paid at full odds; the rest of the stake is lost.' }
  ]
};
