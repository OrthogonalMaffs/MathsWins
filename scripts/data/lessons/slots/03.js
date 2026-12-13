/* Slots, Module 3: near misses.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/slots/module-3/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * The reels are the casino engine's example game (EXAMPLE_STRIP): one seven
 * among 32 stops, with a blank either side of it. scripts/test-casino-engine.js
 * counts every combination of stops, with the stops shown above and below the
 * line, and checks the 1 jackpot and 6 near misses this module works out. The
 * rules quoted are the Gambling Commission's Remote gambling and software
 * technical standards (RTS 7A and 7C).
 */
'use strict';

var inputs = {
  stops: 32, sevens: 1, two: 2, three: 3
};

var results = {
  outcomes: { is: 'stops * stops * stops', as: 'count' },
  jack: { is: 'sevens * sevens * sevens', as: 'count' },
  beside: { is: 'two * sevens', as: 'int' },
  near: { is: 'three * sevens * sevens * beside', as: 'count' },
  ratio: { is: 'near / jack', as: 'int' },
  jackEvery: { is: 'outcomes / jack', as: 'count' },
  nearEvery: { is: 'outcomes / near', as: 'countRound' },
  onChance: { is: 'sevens / stops', as: 'pct2' },
  besideChance: { is: 'beside / stops', as: 'pct2' }
};

module.exports = {
  course: 'slots',
  module: 3,
  title: 'Near misses',
  sub: 'How often the jackpot symbol stops just above or below the line on fair reels, counted, and what a near miss is worth.',
  description: 'How often a slot shows a near miss on fair reels, counted exactly; what a near miss is worth; and the GB rules on random results and near misses.',
  next: 'Module 4 compares two games with the same return to player that behave very differently: volatility.',

  inputs: inputs,
  results: results,

  problem: [
    'On the example game, each reel has {{stops}} stops and {{sevens}} seven, with a blank either side of it. A player sees two sevens on the line and the third just above it.',
    'How often does that happen, compared with three sevens? And what does it say about the next spin?',
    'By the end of this module you\'ll be able to count it. (The answers are in section 3.)'
  ],
  one: 'On fair reels a seven stops beside the line twice as often as on it, so near misses come several times as often as the jackpot by chance alone, and each one is just a losing spin.',
  outcomes: [
    'Work out the chance of a symbol landing on the line, and beside it.',
    'Count the jackpots and near misses of a three-reel game.',
    'Explain what a near miss returns and what it says about the next spin.',
    'State what the GB rules require of random results and near misses.'
  ],
  why: 'A near miss feels like nearly winning. Counting how often fair reels produce one shows that the feeling measures nothing: it is built into the geometry of the reels.',

  sections: [
    {
      title: 'On the line, and beside it',
      body: [
        { term: '<dfn>Near miss</dfn>: here, two sevens on the line and the third reel\'s seven one stop above or below it.' },
        'A reel shows three stops: the one drawn, on the line, and its neighbours above and below. The seven is on the line when its own stop is drawn, and beside the line when either neighbour is drawn.',
        { box: 'example', tag: 'Worked example: one reel', body: [
          { mb: [
            'Seven on the line: {{sevens}} ÷ {{stops}} = {{onChance}}',
            'Stops beside a seven: {{two}} × {{sevens}} = {{beside}}',
            'Seven beside the line:',
            '  {{beside}} ÷ {{stops}} = <span class="hl">{{besideChance}}</span>'
          ] },
          { pln: 'Every seven has two neighbours, so a seven shows just above or below the line twice as often as on it: {{besideChance}} of spins against {{onChance}}, on reels that stop fairly at random.' }
        ] },
        { recap: [
          'A symbol is on the line with chance its stops ÷ all stops.',
          'It is beside the line twice as often: it has two neighbours.'
        ] }
      ]
    },
    {
      title: 'Jackpots and near misses, counted',
      body: [
        'Over the {{outcomes}} outcomes, three sevens need the seven drawn on every reel. A near miss needs it on two reels and a neighbour of it on the third, and the third can be any of the three reels.',
        { box: 'example', tag: 'Worked example: every outcome', body: [
          { mb: [
            'Outcomes: {{stops}} × {{stops}} × {{stops}}',
            '= {{outcomes}}',
            'Jackpots: {{sevens}} × {{sevens}} × {{sevens}} = {{jack}}',
            'Near misses:',
            '  {{three}} × {{sevens}} × {{sevens}} × {{beside}} = {{near}}',
            'Per jackpot: {{near}} ÷ {{jack}} = <span class="hl">{{ratio}}</span>'
          ] },
          { pln: 'Of the {{outcomes}} outcomes, {{jack}} is three sevens and {{near}} are near misses: {{ratio}} near misses for every jackpot, on fair reels, by chance alone.' }
        ] },
        { box: 'think', body: [
          '"One way on, two ways beside. Two reels on and one beside, and any reel can be the one beside: three times two, six."'
        ] },
        { recap: [
          'Near misses = 3 reels × on × on × beside.',
          'On these reels, {{ratio}} near misses for every jackpot.'
        ] }
      ]
    },
    {
      title: 'What a near miss is worth',
      body: [
        'On the example strip the stops beside the seven are blanks, so a near miss shows seven, seven, blank on the line. No line pays that: a near miss returns nothing, like any other losing spin.',
        'Nor does it say anything about the next spin. Each spin draws its stops afresh, and every stop is as likely as before, so the chance of three sevens on the next spin is still one in {{jackEvery}}.',
        { box: 'trap', tag: 'Trap question', body: [
          'A player gets three near misses in ten spins. Is the jackpot close?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> The next spin has the same {{jackEvery}} outcomes, one of them the jackpot, as every spin. Near misses come {{ratio}} times as often as jackpots on fair reels; a run of them is chance, and the reels don\'t remember it.'
          ] } }
        ] },
        'The rules in Great Britain cover both points. The Gambling Commission\'s technical standards require results to be acceptably random and do not allow a compensated game, one that changes its chances to make up for earlier results (requirement 7A). They also prohibit designs that mislead players about the likelihood of a result: a game may not falsely display near-miss results, and a simulated reel must show the real chances (requirement 7C).',
        { recap: [
          'A near miss returns what any losing spin returns: nothing here.',
          'It changes nothing about the next spin.',
          'GB rules: results random, no compensation, no false near misses.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'A jackpot every:',
            '  {{outcomes}} ÷ {{jack}} = {{jackEvery}} spins',
            'A near miss every:',
            '  {{outcomes}} ÷ {{near}} = {{nearEvery}} spins',
            'Per jackpot: {{near}} ÷ {{jack}} = {{ratio}}'
          ] },
          { pln: 'On average a near miss comes once in {{nearEvery}} spins and the jackpot once in {{jackEvery}}: {{ratio}} near misses for each jackpot. The next spin\'s chance of the jackpot is one in {{jackEvery}} whatever came before.' }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'On one reel of the example game, what is the chance that the seven shows just above or below the line?',
              verdict: '{{besideChance}}.',
              a: '{{beside}} stops beside it, out of {{stops}}: {{beside}} ÷ {{stops}} = {{besideChance}}.',
              think: '"Two neighbours out of thirty-two."'
            },
            {
              q: 'How many near misses does the example game have among its {{outcomes}} outcomes?',
              verdict: '{{near}}.',
              a: '{{three}} × {{sevens}} × {{sevens}} × {{beside}} = {{near}}.',
              think: '"Any of three reels misses, two ways each."'
            },
            {
              q: 'After a near miss, is the next spin more likely to hit the jackpot?',
              verdict: 'No.',
              a: 'Every spin draws its stops afresh: one in {{jackEvery}}, as always.',
              think: '"The reels don\'t remember."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'a near miss means the game nearly paid.', right: 'it is a losing spin; fair reels give {{ratio}} of them per jackpot.' },
            { wrong: 'near misses mean the jackpot is due.', right: 'each spin is drawn afresh: one in {{jackEvery}}, every time.' },
            { wrong: 'a seven beside the line is as rare as one on it.', right: 'it is twice as common: {{besideChance}} against {{onChance}}.' },
            { wrong: 'games may show near misses as often as they like.', right: 'GB rules forbid falsely displayed near misses.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'On the line = its stops ÷ all stops',
            'Beside the line = twice that',
            'Near misses = {{three}} × on × on × beside',
            'Next spin: unchanged'
          ] }
        ] },
        { recap: [
          'Near misses are built into fair reels.',
          'Each is a losing spin and predicts nothing.'
        ] }
      ]
    }
  ],

  tool: { name: 'nearmiss', intro: 'Type the stops on each reel and the sevens on each. It counts the jackpots and near misses among every outcome.' },

  practice: [
    { q: 'What is the chance that one reel of the example game shows the seven on the line?', answer: 'onChance', explain: '{{sevens}} ÷ {{stops}} = {{onChance}}.' },
    { q: 'And just above or below the line?', answer: 'besideChance', explain: '{{beside}} ÷ {{stops}} = {{besideChance}}.' },
    { q: 'How many near misses does the example game have?', answer: 'near', explain: '{{three}} × {{sevens}} × {{sevens}} × {{beside}} = {{near}}.' },
    { q: 'How many near misses come for each jackpot, on average?', answer: 'ratio', explain: '{{near}} ÷ {{jack}} = {{ratio}}.' },
    { q: 'What does a near miss on the example game return?', options: ['Nothing', 'The stake', 'Half the jackpot'], answer: 'Nothing', explain: 'Seven, seven, blank is on no line of the pay table: it is a losing spin.' },
    { q: 'Under the GB technical standards, may a game display a near miss that isn\'t its real result?', options: ['Yes', 'No'], answer: 'No', explain: 'Requirement 7C: a game may not falsely display near-miss results.' }
  ]
};
