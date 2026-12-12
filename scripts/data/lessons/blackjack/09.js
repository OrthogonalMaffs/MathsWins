/* Blackjack, Module 9: counting practice.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/blackjack/module-9/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * The edge per true count is the blackjack engine's (Module 8: from true
 * count 0 to +3, houseEdge(rules(), atCount(4, trueCount))) and is typed
 * below with this note; scripts/test-blackjack-engine.js checks it.
 */
'use strict';

var inputs = {
  decks: 6, discarded: 2.5, running: 7, miscount: 2, fewDecks: 2,
  // edge moved per point of true count (blackjack engine, Module 8)
  perCount: 0.0049,
  two: 2
};

var results = {
  left: { is: 'decks - discarded', as: 'dec1' },
  trueCount: { is: 'running / (decks - discarded)', as: 'dec1' },
  tcError: { is: 'miscount / fewDecks', as: 'int' },
  edgeError: { is: 'miscount / fewDecks * perCount', as: 'pct2' }
};

module.exports = {
  course: 'blackjack',
  module: 9,
  title: 'Counting practice',
  sub: 'Counting quickly and accurately, estimating the decks left, turning the count into a true count, and what mistakes cost.',
  description: 'Card counting practice: count in pairs and groups, estimate the decks left from the discards, convert to a true count, and see what an error of two costs.',
  next: 'Next: Module 10, count deviations: the plays that change with the count, and why.',

  inputs: inputs,
  results: results,

  problem: [
    'Halfway through a shoe you have counted to +{{running}}. The discard tray holds about {{discarded|dec1}} decks of a {{decks}}-deck shoe.',
    'What is the true count? And if your running count was {{miscount}} off with {{fewDecks}} decks left, how much would that error matter?',
    'By the end of this module you\'ll be able to work both out, and practise counting with the tool. (The answers are in section 4.)'
  ],
  one: 'Count in pairs that cancel and in small groups, estimate the decks left from the discards, divide; an error in the running count is divided by the decks left too, so the same error matters more late in the shoe.',
  outcomes: [
    'Count a run of cards quickly by cancelling pairs.',
    'Estimate the decks left from the discard tray.',
    'Convert a running count to a true count.',
    'Work out what an error in the count costs.'
  ],
  why: 'Module 8 showed what the count measures. A count is only useful if it\'s right, and the step that most often goes wrong is the division.',

  sections: [
    {
      title: 'Counting quickly',
      body: [
        { term: '<dfn>Cancelling pair</dfn>: a low card (2 to 6) and a high card (ten-value or ace) seen together: they add to nothing, so they can be skipped.' },
        'Most counters look at the cards on the table a hand at a time rather than one by one. A 5 and a king cancel; two 4s and a queen add one; a 7, 8 and 9 add nothing.',
        { pln: 'Counting by cancelling pairs means far fewer steps: a hand of 5, K, 2, 9 is just "+1", not four separate steps. The tool below counts any run of cards in groups of eight, so you can check yourself.' },
        { recap: [
          'Cancel low and high pairs; count what\'s left.'
        ] }
      ]
    },
    {
      title: 'Decks left, and the true count',
      body: [
        { term: '<dfn>Discard tray</dfn>: where dealt cards go until the reshuffle. Its height shows how much of the shoe has gone.' },
        { box: 'example', tag: 'Worked example: a {{decks}}-deck shoe', body: [
          { mb: [
            'Decks left: {{decks}} − {{discarded|dec1}} = {{left}}',
            'True count: {{running}} ÷ {{left}} = <span class="hl">{{trueCount}}</span>'
          ] },
          { pln: 'With about {{discarded|dec1}} decks in the tray, about {{left}} are left, so a running count of +{{running}} is a true count of about {{trueCount}}. Estimating to the nearest half deck is accurate enough: the count itself is only an estimate of the shoe.' }
        ] },
        { recap: [
          'Decks left = shoe − tray.',
          'True count = running count ÷ decks left.'
        ] }
      ]
    },
    {
      title: 'What an error costs',
      body: [
        'An error in the running count is divided by the decks left, like the count itself.',
        { mb: [
          'Off by {{miscount}}, {{fewDecks}} decks left:',
          '  {{miscount}} ÷ {{fewDecks}} = {{tcError}} point of true count',
          'Edge error: {{tcError}} × {{perCount|pct2}} = {{edgeError}}'
        ] },
        { pln: 'Miscounting by {{miscount}} with {{fewDecks}} decks left puts the true count {{tcError}} point out, which misjudges the edge by about {{edgeError}}: roughly the whole edge a counter is trying to find. Rounding a true count to a whole number puts it out by up to half a point.' },
        { box: 'trap', tag: 'Trap question', body: [
          'An error of {{miscount}} in the running count is small. Does it matter?',
          { details: { summary: 'Show the answer', body: [
            '<strong>It depends when.</strong> Early in a six-deck shoe it shifts the true count by about a third of a point; with {{fewDecks}} decks left, by {{tcError}}. Errors matter more as the shoe runs down, when the count matters most.'
          ] } }
        ] },
        { recap: [
          'Count errors are divided by the decks left.',
          'Late in the shoe, an error of {{miscount}} can be a whole point.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'True count: {{running}} ÷ {{left}} = {{trueCount}}',
            'Error of {{miscount}}, {{fewDecks}} decks left: <span class="hl">{{edgeError}}</span>'
          ] },
          { pln: 'With {{left}} decks left, +{{running}} is a true count of about {{trueCount}}. An error of {{miscount}} with {{fewDecks}} decks left would misjudge the edge by about {{edgeError}}. Accuracy matters more than speed.' }
        ] },
        { box: 'think', body: [
          '"Cancel the pairs, read the tray, divide. Check late in the shoe."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'A {{decks}}-deck shoe with {{discarded|dec1}} decks in the tray: how many decks are left?',
              verdict: '{{left}}.',
              a: '{{decks}} − {{discarded|dec1}} = {{left}}.',
              think: '"Shoe minus tray."'
            },
            {
              q: 'A running count of +{{running}} with {{left}} decks left: what is the true count?',
              verdict: 'About {{trueCount}}.',
              a: '{{running}} ÷ {{left}} = {{trueCount}}.',
              think: '"Divide by what\'s left."'
            },
            {
              q: 'An error of {{miscount}} with {{fewDecks}} decks left: how far off is the edge?',
              verdict: 'About {{edgeError}}.',
              a: '{{miscount}} ÷ {{fewDecks}} = {{tcError}} point of true count; {{tcError}} × {{perCount|pct2}} = {{edgeError}}.',
              think: '"One point, half a per cent."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'counting every card separately.', right: 'cancel low and high pairs.' },
            { wrong: 'dividing by the decks in the shoe at the start.', right: 'divide by the decks left.' },
            { wrong: 'thinking small errors don\'t matter.', right: 'late in the shoe an error of {{miscount}} is a point of true count.' },
            { wrong: 'practising speed before accuracy.', right: 'a fast wrong count is worse than none.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Decks left = shoe − tray',
            'True count = running ÷ decks left',
            'True count error = error ÷ decks left'
          ] }
        ] },
        { recap: [
          'Cancel pairs; count in groups.',
          'Estimate the decks left, then divide.',
          'Errors grow as the shoe runs down.'
        ] }
      ]
    }
  ],

  tool: { name: 'bjdrill', intro: 'Press "Deal me cards", count them in your head, then press "Check my count", or type cards of your own.' },

  practice: [
    { q: 'A {{decks}}-deck shoe with {{discarded|dec1}} decks in the tray: how many decks are left?', answer: 'left', explain: '{{decks}} − {{discarded|dec1}} = {{left}}.' },
    { q: 'What is the true count for +{{running}} with {{left}} decks left?', answer: 'trueCount', explain: '{{running}} ÷ {{left}} = {{trueCount}}.' },
    { q: 'An error of {{miscount}} with {{fewDecks}} decks left: by how much is the edge misjudged?', answer: 'edgeError', explain: '{{miscount}} ÷ {{fewDecks}} × {{perCount|pct2}} = {{edgeError}}.' }
  ]
};
