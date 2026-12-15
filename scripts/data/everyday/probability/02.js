/* Everyday probability, Module 2: Bayes' theorem.
 *
 * Content only. scripts/build-lessons.js turns this into
 * everyday/probability/module-2/index.html (a free series). Same supposed
 * condition and test as Module 1.
 *
 * Rebuilt 15 Dec 2026 from the hand-written page. Its 9.02% reproduces and is
 * kept. Added: a second positive test, worked by Bayes' theorem, with the
 * assumption it rests on (the two results are independent given the condition)
 * stated where it is used. Kept: the wet-ground example of confusing the two
 * conditional chances, in words.
 */
'use strict';

var inputs = {
  prev: 0.001, sens: 0.99, falseRate: 0.01, whole: 1
};

var results = {
  top: { is: 'sens * prev', as: 'dec6' },
  other: { is: 'falseRate * (whole - prev)', as: 'dec6' },
  bottom: { is: 'top + other', as: 'dec6' },
  post: { is: 'top / bottom', as: 'pct2' },
  top2: { is: 'sens * post', as: 'dec6' },
  other2: { is: 'falseRate * (whole - post)', as: 'dec6' },
  post2: { is: 'top2 / (top2 + other2)', as: 'pct2' }
};

module.exports = {
  course: 'probability',
  module: 2,
  title: 'Bayes\' theorem',
  sub: 'The formula behind Module 1\'s counting, how to read it, and what a second positive test does to the chance.',
  description: 'Bayes\' theorem worked: the 9.02% from a positive test for a rare condition, and the 90.75% after a second, independent positive test.',
  next: 'Module 3 is a famous puzzle where new information changes the chances: three doors and a car.',

  inputs: inputs,
  results: results,

  problem: [
    'After one positive result from Module 1\'s test, the chance of having the condition is {{post}}. Suppose you take a second, independent test, and it is positive too.',
    'What is the chance now?',
    'By the end of this module you\'ll be able to work it out. (The answer is in section 2.)'
  ],
  one: 'Bayes\' theorem turns the chance of the evidence given a cause into the chance of the cause given the evidence, by weighing it against every other way the evidence could arise.',
  outcomes: [
    'Write Bayes\' theorem in words and use it.',
    'Tell the chance of A given B from the chance of B given A.',
    'Update a chance with a second piece of evidence.'
  ],
  why: 'Mixing up "how likely is the evidence if this is true" with "how likely is this given the evidence" is a common error in reading tests, alarms and arguments.',

  sections: [
    {
      title: 'The formula',
      body: [
        { term: '<dfn>Bayes\' theorem</dfn>: the chance of A given B = the chance of B given A × the chance of A ÷ the chance of B. The chance of A before the evidence is the <dfn>prior</dfn>; after it, the <dfn>posterior</dfn>.' },
        { box: 'example', tag: 'Worked example: one positive test', body: [
          { mb: [
            'Ill and positive: {{sens|pct0}} × {{prev|pct1}}',
            '  = {{top}}',
            'Well and positive:',
            '  {{falseRate|pct0}} × ({{whole}} − {{prev|pct1}}) = {{other}}',
            'Any positive: {{top}} + {{other}}',
            '  = {{bottom}}',
            'Posterior: {{top}} ÷ {{bottom}}',
            '  = <span class="hl">{{post}}</span>'
          ] },
          { pln: 'The chance of a positive result is {{bottom}}, from both kinds of people. The share of it that comes from people with the condition is {{post}}: Module 1\'s answer, without counting people.' }
        ] },
        'The two chances people mix up are different: if it is raining the ground is almost surely wet, but wet ground has other causes, so the chance it is raining given wet ground is lower.',
        { recap: [
          'Posterior = chance of evidence if true × prior ÷ chance of evidence.',
          'Chance of B given A is not chance of A given B.'
        ] }
      ]
    },
    {
      title: 'A second test',
      body: [
        'The posterior from one test becomes the prior for the next. This assumes the two results are independent once you know whether someone has the condition: a second test that tends to err in the same people would not count twice.',
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Ill and positive: {{sens|pct0}} × {{post|dec6}}',
            '  = {{top2}}',
            'Well and positive:',
            '  {{falseRate|pct0}} × ({{whole}} − {{post|dec6}}) = {{other2}}',
            'Posterior:',
            '  {{top2}} ÷ ({{top2}} + {{other2}})',
            '  = <span class="hl">{{post2}}</span>'
          ] },
          { pln: 'Starting from {{post}}, a second positive result raises the chance to {{post2}}. That is why a positive screening result is usually checked with another test.' }
        ] },
        { box: 'think', body: [
          '"Each result is evidence. One positive moved me from {{prev|pct1}} to {{post}}; a second, independent one moves me from there."'
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'Two positive results from the same test, taken on the same day from the same sample. Does the chance go to {{post2}}?',
          { details: { summary: 'Show the answer', body: [
            '<strong>Not necessarily.</strong> The {{post2}} assumes the second result is independent. A repeat on the same sample can share the first one\'s error, so it adds less.'
          ] } }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What is the chance of any positive result?',
              verdict: '{{bottom}}.',
              a: '{{top}} + {{other}} = {{bottom}}.',
              think: '"Both ways a positive can happen."'
            },
            {
              q: 'What is the posterior after one positive?',
              verdict: '{{post}}.',
              a: '{{top}} ÷ {{bottom}} = {{post}}.',
              think: '"The true share of the positives."'
            },
            {
              q: 'And after a second, independent positive?',
              verdict: '{{post2}}.',
              a: '{{top2}} ÷ ({{top2}} + {{other2}}) = {{post2}}.',
              think: '"Yesterday\'s posterior is today\'s prior."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'swapping the chance of B given A for the chance of A given B.', right: '{{sens|pct0}} positive if ill is not {{sens|pct0}} ill if positive.' },
            { wrong: 'leaving out the other ways the evidence arises.', right: 'the {{other}} from people without the condition is most of the {{bottom}}.' },
            { wrong: 'treating repeat results as independent when they may not be.', right: 'independence is an assumption; say when you make it.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Posterior = P(B given A) × prior',
            '  ÷ P(B)',
            'P(B) = P(B given A) × prior',
            '  + P(B given not A) × (one − prior)',
            'Next prior = this posterior'
          ] }
        ] },
        { recap: [
          'Evidence updates a chance; it doesn\'t replace it.',
          'Independent evidence can be applied again and again.'
        ] }
      ]
    }
  ],

  practice: [
    { q: 'What is the chance of being well and testing positive?', answer: 'other', explain: '{{falseRate|pct0}} × ({{whole}} − {{prev|pct1}}) = {{other}}.' },
    { q: 'What is the posterior after one positive result?', answer: 'post', explain: '{{top}} ÷ {{bottom}} = {{post}}.' },
    { q: 'What is it after a second, independent positive?', answer: 'post2', explain: '{{top2}} ÷ ({{top2}} + {{other2}}) = {{post2}}.' },
    { q: 'If it is raining the ground is almost surely wet. Given wet ground, is it almost surely raining?', options: ['No: wet ground has other causes', 'Yes: the two are the same', 'Yes, if it rained yesterday'], answer: 'No: wet ground has other causes', explain: 'The chance of B given A is not the chance of A given B; Bayes\' theorem weighs every cause of B.' }
  ]
};
