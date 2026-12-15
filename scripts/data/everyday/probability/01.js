/* Everyday probability, Module 1: base rates.
 *
 * Content only. scripts/build-lessons.js turns this into
 * everyday/probability/module-1/index.html (a free series). The condition, its
 * rate and the test's accuracy are the example's own, stated as suppositions;
 * no real test or condition is named.
 *
 * Rebuilt 15 Dec 2026 from the hand-written page. Its 1-in-1,000, "99% accurate"
 * example (9.0%) reproduces and is kept, with "99% accurate" now stated as what
 * it has to mean for the sum: 99% of people with the condition test positive and
 * 99% without it test negative. Dropped: "almost everyone, including many
 * doctors, gets this wrong" and "your brain is wired to get probability wrong"
 * (unsourced).
 */
'use strict';

var inputs = {
  pop: 100000, prev: 0.001, sens: 0.99, spec: 0.99, whole: 1, common: 0.2
};

var results = {
  ill: { is: 'pop * prev', as: 'countRound' },
  well: { is: 'pop - ill', as: 'countRound' },
  truePos: { is: 'ill * sens', as: 'countRound' },
  falsePos: { is: 'well * (whole - spec)', as: 'countRound' },
  allPos: { is: 'truePos + falsePos', as: 'countRound' },
  post: { is: 'truePos / allPos', as: 'pct1' },
  cIll: { is: 'pop * common', as: 'countRound' },
  cTrue: { is: 'cIll * sens', as: 'countRound' },
  cFalse: { is: '(pop - cIll) * (whole - spec)', as: 'countRound' },
  cPost: { is: 'cTrue / (cTrue + cFalse)', as: 'pct1' }
};

module.exports = {
  course: 'probability',
  module: 1,
  title: 'Base rates',
  sub: 'Why a positive result from an accurate test can still mean you probably don\'t have the condition, worked by counting people.',
  description: 'Base rate neglect worked: a test 99% right on a condition 1 in 1,000 have, and why only about 9% of positive results are true, counted in people.',
  next: 'Module 2 turns the counting into a formula, Bayes\' theorem, and uses it to see what a second positive test does.',

  inputs: inputs,
  results: results,

  problem: [
    'Suppose a condition affects {{prev|pct1}} of people, one in a thousand. A test for it gives the right answer for {{sens|pct0}} of people who have it and {{spec|pct0}} of people who don\'t. You test positive.',
    'What is the chance you have the condition?',
    'By the end of this module you\'ll be able to work it out. (The answer is in section 1.)'
  ],
  one: 'When a condition is rare, the few true positives are outnumbered by false positives from the many people without it, so a positive result is usually wrong.',
  outcomes: [
    'Count true and false positives in a population.',
    'Work out the chance that a positive result is right.',
    'Explain why the answer depends on how common the condition is.'
  ],
  why: 'Screening, security checks and fraud alerts all test many people for something few have. Reading a positive result as near-certain leads to needless alarm and wrong decisions.',

  sections: [
    {
      title: 'Count the people',
      body: [
        'In this module the condition, how common it is and how accurate the test is are suppositions; nothing here is about a real test.',
        { term: 'The <dfn>base rate</dfn> is how common something is before any test: here, {{prev|pct1}} of people. A <dfn>false positive</dfn> is a positive result for someone who doesn\'t have the condition.' },
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Have it: {{pop|count}} × {{prev|pct1}} = {{ill}}',
            'Don\'t: {{pop|count}} − {{ill}} = {{well}}',
            'True positives: {{ill}} × {{sens|pct0}} = {{truePos}}',
            'False positives:',
            '  {{well}} × ({{whole}} − {{spec|pct0}}) = {{falsePos}}',
            'All positives: {{truePos}} + {{falsePos}} = {{allPos}}',
            'Right: {{truePos}} ÷ {{allPos}}',
            '  = <span class="hl">{{post}}</span>'
          ] },
          { pln: 'Of {{pop|count}} people, {{ill}} have the condition and {{truePos}} of them test positive. But {{falsePos}} of the {{well}} without it test positive too. Of {{allPos}} positive results, only {{truePos}} are right: {{post}}.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'The test is right {{sens|pct0}} of the time. Is a positive result right {{sens|pct0}} of the time?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: {{post}} here.</strong> The {{sens|pct0}} is the chance of a positive result if you have the condition, not the chance of having the condition if you test positive.'
          ] } }
        ] },
        { recap: [
          'Count true and false positives in a large group.',
          'The chance a positive is right = true ÷ all positives.'
        ] }
      ]
    },
    {
      title: 'When it is common',
      body: [
        { box: 'example', tag: 'Worked example: the same test, a common condition', body: [
          { mb: [
            'Have it: {{pop|count}} × {{common|pct0}} = {{cIll}}',
            'True: {{cIll}} × {{sens|pct0}} = {{cTrue}}',
            'False: ({{pop|count}} − {{cIll}}) × ({{whole}} − {{spec|pct0}})',
            '  = {{cFalse}}',
            'Right: {{cTrue}} ÷ ({{cTrue}} + {{cFalse}})',
            '  = <span class="hl">{{cPost}}</span>'
          ] },
          { pln: 'If {{common|pct0}} had the condition, the same test\'s positive results would be right {{cPost}} of the time. Same test; a different base rate.' }
        ] },
        { box: 'think', body: [
          '"Before the test, how likely was it? A rare thing stays fairly unlikely even after a good test says yes; a common thing becomes nearly certain."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'Of {{pop|count}} people, how many false positives does the test give?',
              verdict: '{{falsePos}}.',
              a: '{{well}} × ({{whole}} − {{spec|pct0}}) = {{falsePos}}.',
              think: '"One per cent of the many who don\'t have it."'
            },
            {
              q: 'What share of positive results are right?',
              verdict: '{{post}}.',
              a: '{{truePos}} ÷ {{allPos}} = {{post}}.',
              think: '"True positives over all positives."'
            },
            {
              q: 'And if {{common|pct0}} had the condition?',
              verdict: '{{cPost}}.',
              a: '{{cTrue}} ÷ ({{cTrue}} + {{cFalse}}) = {{cPost}}.',
              think: '"The base rate changes everything."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'reading a test\'s accuracy as the chance a positive is right.', right: 'here a positive is right {{post}} of the time.' },
            { wrong: 'ignoring how common the condition is.', right: 'at {{common|pct0}} the same test\'s positives are right {{cPost}} of the time.' },
            { wrong: 'counting only the people who have it.', right: 'the false positives come from the many who don\'t: {{falsePos}} here.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'True positives = have it × hit rate',
            'False positives = don\'t × miss rate',
            'Right = true ÷ (true + false)'
          ] }
        ] },
        { recap: [
          'A positive result means more when the condition is common.',
          'For rare conditions, most positives are false.'
        ] }
      ]
    }
  ],

  practice: [
    { q: 'Of {{pop|count}} people, how many have the condition?', answer: 'ill', explain: '{{pop|count}} × {{prev|pct1}} = {{ill}}.' },
    { q: 'How many test positive in all?', answer: 'allPos', explain: '{{truePos}} + {{falsePos}} = {{allPos}}.' },
    { q: 'What is the chance a positive result is right?', answer: 'post', explain: '{{truePos}} ÷ {{allPos}} = {{post}}.' },
    { q: 'The same test, a much more common condition: positives are right…', options: ['More often', 'Less often', 'Equally often'], answer: 'More often', explain: 'More true positives, fewer people to give false ones.' }
  ]
};
