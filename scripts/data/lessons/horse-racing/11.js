/* Horse Racing Maths, Module 11: Pool betting.
 *
 * Content only; built by scripts/build-lessons.js into
 * academy/horse-racing/module-11/index.html. The tool uses dividend() in
 * /assets/racing-engine.js. Every race, pool and deduction is invented.
 *
 * No pool operator's dated deduction was found during the build, so, as the
 * course spec requires, the deduction here is a supposed one and the page says
 * so.
 */
'use strict';

var inputs = {
  pool: 10000, ded: 0.2, win: 2000, late: 500,
  sel: 2, sel3: 3, lineStake: 1,
  whole: 1
};

var results = {
  keep: { is: 'whole - ded', as: 'pct0' },
  net: { is: 'pool * (whole - ded)', as: 'gbp' },
  div: { is: 'pool * (whole - ded) / win', as: 'gbpAbs', sign: 'positive' },
  win2: { is: 'win + late', as: 'gbp' },
  div2: { is: 'pool * (whole - ded) / (win + late)', as: 'gbpAbs', sign: 'positive' },
  share: { is: 'win / pool', as: 'pct2' },
  divImpl: { is: 'win / (pool * (whole - ded))', as: 'pct2' },
  pbook: { is: 'whole / (whole - ded)', as: 'pct2' },
  lines: { is: 'sel * sel * sel * sel * sel * sel', as: 'count' },
  lines3: { is: 'sel3 * sel3 * sel3 * sel3 * sel3 * sel3', as: 'count' },
  ppCost: { is: 'lineStake * sel * sel * sel * sel * sel * sel', as: 'gbp' }
};

module.exports = {
  course: 'horse-racing',
  module: 11,
  title: 'Pool betting',
  sub: 'Bets where every stake goes into one pool and the winners share it: the deduction, the dividend per pound, why the price is not known until the off, and counting placepot lines.',
  description: 'Pool betting in horse racing: how a dividend is worked out from the pool, the deduction and the winning stakes, and counting placepot lines.',
  next: 'Next: Module 12, the last: what a whole season of bets can look like, and how far luck moves a record.',

  inputs: inputs,
  results: results,

  problem: [
    'In an invented race, {{pool|gbp}} is bet into a win pool, and {{win|gbp}} of it is on the horse that wins. The pool keeps a deduction of {{ded|pct0}}.',
    'What does each £1 on the winner get back? And why could you not know that when you placed the bet?',
    'Section 1 works out the dividend; section 2 counts placepot lines.'
  ],
  one: 'A pool pays out what is left after its deduction, shared among the winning stakes, so the dividend depends on how much was bet on every horse, and is known only when betting closes.',
  outcomes: [
    'Work out a pool\'s dividend per £1 from the pool, the deduction and the winning stakes.',
    'Explain why a pool\'s price is not fixed when you bet.',
    'Turn a deduction into the book it amounts to.',
    'Count the lines in a placepot.'
  ],
  why: 'A pool bet has no price when you place it. Knowing how the dividend is made shows what the deduction costs, and why the same bet can pay very different amounts.',

  sections: [
    {
      title: 'The dividend',
      body: [
        { term: '<dfn>A pool</dfn> (pari-mutuel betting): every stake on a race goes into one pot. The operator keeps a share, <dfn>the deduction</dfn>, and the rest is shared among the stakes on the winner.' },
        { term: '<dfn>A dividend</dfn>: what a winning £1 gets back from a pool, stake included.' },
        'Pool operators publish their deductions, which differ from one kind of bet to another. No dated figure could be checked for this course, so this module uses a <strong>supposed</strong> deduction of {{ded|pct0}}. It is not any operator\'s figure.',
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Left to share:',
            '  {{pool|gbp}} × {{keep}} = {{net}}',
            'Each £1 on the winner:',
            '  {{net}} ÷ {{win|gbp}} = <span class="hl">{{div}}</span>'
          ] },
          { pln: 'After the deduction, {{net}} is shared among {{win|gbp}} of winning stakes: a dividend of {{div}} for each £1, stake included.' }
        ] },
        { box: 'think', body: [
          '"Take the deduction off the pot, then share what\'s left among the winning pounds."'
        ] },
        { box: 'trap', tag: 'Trap question: the price when you bet?', body: [
          'The screen showed a dividend of {{div}} when you bet. Then {{late|gbp}} more went on the same horse before the off. What does each £1 get now?',
          { details: { summary: 'Show the answer', body: [
            '<strong>Less: {{div2}}.</strong> A pool has no fixed price. The winning stakes are now {{win2}}, so {{net}} ÷ {{win2}} = {{div2}}. A figure shown before the off is only what the pool would pay if betting stopped then.'
          ] } }
        ] },
        { recap: [
          'Dividend per £1 = the pool less the deduction, divided by the stakes on the winner.',
          'It changes with every stake until betting closes: {{div}} here, {{div2}} after {{late|gbp}} more on the winner.'
        ] }
      ]
    },
    {
      title: 'What the deduction costs',
      body: [
        'Module 2\'s book measured a bookmaker\'s margin. A pool has one too. Here {{share}} of the money was on the winner, but its dividend implies a bigger chance than that, because the deduction comes out first.',
        { box: 'example', tag: 'Worked example: a pool\'s book', body: [
          { mb: [
            'Share of the pool on it:',
            '  {{win|gbp}} ÷ {{pool|gbp}} = {{share}}',
            'Chance its dividend implies:',
            '  {{win|gbp}} ÷ {{net}} = {{divImpl}}',
            'The book of the pool:',
            '  {{whole|pct0}} ÷ {{keep}} = <span class="hl">{{pbook}}</span>'
          ] },
          { pln: 'Every runner\'s implied chance is its share of the money divided by {{keep}}, so the implied chances add up to {{pbook}}, whatever was bet on whom.' }
        ] },
        'So a deduction of {{ded|pct0}} works like a book of {{pbook}}, spread over the runners in proportion to the money on them.',
        { recap: [
          'A pool\'s implied chances add up to {{whole|pct0}} ÷ (one less the deduction): {{pbook}} here.'
        ] }
      ]
    },
    {
      title: 'Placepot lines',
      body: [
        { term: '<dfn>A placepot</dfn>: a pool bet that needs a horse placed in each of six races at one meeting. Choosing more than one horse in a race makes more lines, each one horse per race.' },
        { box: 'example', tag: 'Worked example: two horses in each race', body: [
          { mb: [
            'Lines:',
            '  {{sel}} × {{sel}} × {{sel}} × {{sel}} × {{sel}} × {{sel}}',
            '  = <span class="hl">{{lines}}</span>',
            'At {{lineStake|gbp}} a line:',
            '  {{lineStake|gbp}} × {{lines}} = {{ppCost}}'
          ] },
          { pln: 'Any of the two in race one, with any of the two in race two, and so on: {{lines}} lines, so {{ppCost}} at {{lineStake|gbp}} a line.' }
        ] },
        { box: 'think', body: [
          '"Two choices, six times: two, four, eight, sixteen, thirty-two, sixty-four."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'A pool of {{pool|gbp}}, a deduction of {{ded|pct0}}, and {{win2}} on the winner. What is the dividend per £1?',
              verdict: '{{div2}}.',
              a: '{{pool|gbp}} × {{keep}} = {{net}}, and {{net}} ÷ {{win2}} = {{div2}}.',
              think: '"Deduction off, then share among the winning pounds."'
            },
            {
              q: 'How many lines is a placepot with {{sel3}} horses in each of the six races?',
              verdict: '{{lines3}}.',
              a: '{{sel3}} × {{sel3}} × {{sel3}} × {{sel3}} × {{sel3}} × {{sel3}} = {{lines3}}.',
              think: '"Three, nine, twenty-seven, eighty-one, two hundred and forty-three, seven hundred and twenty-nine."'
            },
            {
              q: 'With a deduction of {{ded|pct0}}, what do a pool\'s implied chances add up to?',
              verdict: '{{pbook}}.',
              a: '{{whole|pct0}} ÷ {{keep}} = {{pbook}}.',
              think: '"What\'s paid out is {{keep}} of what\'s bet, so every chance is scaled up by one over that."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'treating a dividend shown before the off as fixed.', right: 'it changes until betting closes.' },
            { wrong: 'thinking the dividend is the pool divided by the winning stakes.', right: 'the deduction comes off first.' },
            { wrong: 'thinking a placepot with two horses a race is twelve lines.', right: 'the choices multiply: {{lines}}.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Dividend per £1:',
            '  pool × (one − deduction)',
            '  ÷ stakes on the winner',
            'Book of a pool:',
            '  {{whole|pct0}} ÷ (one − deduction)',
            'Placepot lines:',
            '  horses in each race, multiplied'
          ] }
        ] },
        { recap: [
          'Placepot lines multiply: {{sel}} horses in each of six races is {{lines}} lines.',
          'A pool\'s dividend is known only when betting closes.'
        ] }
      ]
    }
  ],

  tool: { name: 'pool', intro: 'Type the pool, the deduction and the stakes on the winner; it gives the dividend per £1 and the book the deduction amounts to.' },

  practice: [
    { q: 'A pool of {{pool|gbp}}, a deduction of {{ded|pct0}}, {{win|gbp}} on the winner. What does each £1 get back?', answer: 'div', explain: '{{pool|gbp}} × {{keep}} = {{net}}, and {{net}} ÷ {{win|gbp}} = {{div}}.' },
    { q: 'Then {{late|gbp}} more goes on the winner before the off. What does each £1 get back now?', answer: 'div2', explain: 'The winning stakes are {{win2}}: {{net}} ÷ {{win2}} = {{div2}}.' },
    { q: 'Is a pool\'s dividend fixed when you place the bet?', options: ['Yes', 'No, it changes until betting closes'], answer: 'No, it changes until betting closes', explain: 'Every stake placed before the off changes the pool and the winning stakes.' },
    { q: 'How many lines is a placepot with {{sel}} horses in each of the six races?', answer: 'lines', explain: '{{sel}} × {{sel}} × {{sel}} × {{sel}} × {{sel}} × {{sel}} = {{lines}}.' },
    { q: 'With a deduction of {{ded|pct0}}, what do a pool\'s implied chances add up to?', answer: 'pbook', explain: '{{whole|pct0}} ÷ {{keep}} = {{pbook}}.' }
  ]
};
