/* Baccarat, Module 4: scorecards.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/baccarat/module-4/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * Banker and Player per ten million coups come from the casino engine's
 * shoe(8) and shoe(1). The chance of at least one run, and the runs on
 * average, need more than a formula on this page can show: they are the
 * casino engine's runChance(70, 6, q) and runsExpected(70, 6, q), with q
 * Banker's share of decided hands, typed below with this note.
 * scripts/test-casino-engine.js checks both against every sequence and a
 * simulation.
 */
'use strict';

var inputs = {
  million: 10000000,
  // shoe(8), per ten million coups (casino engine)
  bankerN: 4585974, playerN: 4462466,
  // shoe(1), per ten million coups (casino engine)
  bankerOne: 4596242, playerOne: 4467604,
  hands: 70, run: 6, keep: 0.95,
  // runChance(70, 6, q) and runsExpected(70, 6, q) (casino engine)
  atLeastOne: 0.4418, runsOnAverage: 0.55,
  whole: 1
};

var results = {
  decided: { is: 'bankerN + playerN', as: 'count' },
  q: { is: 'bankerN / decided', as: 'pct2' },
  given: { is: 'exp(run * ln(bankerN / decided))', as: 'pct2' },
  oneIn: { is: 'whole / given', as: 'countRound' },
  qOne: { is: 'bankerOne / (bankerOne + playerOne)', as: 'pct2' },
  edge8: { is: '(playerN - bankerN * keep) / million', as: 'pct2' },
  edge1: { is: '(playerOne - bankerOne * keep) / million', as: 'pct2' }
};

module.exports = {
  course: 'baccarat',
  module: 4,
  title: 'Scorecards',
  sub: 'What the runs on a baccarat scorecard are, how often they turn up by chance, and what they say about the next hand.',
  description: 'Baccarat scorecards: six Banker wins in a row turns up in 44% of 70-hand stretches by chance, and says nothing about the next hand.',
  next: 'That is the end of the course. Its formula cards together are a summary of everything it has covered.',

  inputs: inputs,
  results: results,

  problem: [
    'Tables hand out scorecards and show the results on a screen, often as columns called the Big Road. A player sees six Banker wins in a row and thinks either "Banker is hot" or "Player is due".',
    'How unusual is a run of six in a shoe? And does it change the next hand?',
    'By the end of this module you\'ll be able to work out how often runs turn up, and say what they mean. (The answers are in section 4.)'
  ],
  one: 'Banker wins {{q}} of decided hands, so a run of {{run}} from a given hand is 1 in {{oneIn}}, but over {{hands}} decided hands at least one such run turns up {{atLeastOne|pct2}} of the time; the next hand is still {{q}} Banker either way.',
  outcomes: [
    'Explain what a scorecard records.',
    'Work out the chance of a run from a given hand.',
    'Explain why runs over many hands are common.',
    'Explain why a run doesn\'t change the next hand, and how little the cards dealt do.'
  ],
  why: 'Scorecards are the most visible thing at a baccarat table, and the easiest to misread. Knowing how often runs happen by chance is the way to read one.',

  sections: [
    {
      title: 'What a scorecard records',
      body: [
        { term: '<dfn>Scorecard</dfn>: a record of each coup\'s result. Banker and Player wins are marked; ties are noted but don\'t break a run. <dfn>Decided hand</dfn>: a coup that isn\'t a tie.' },
        'Leaving ties out, the share of decided hands that go Banker is its wins out of all the decided hands (Module 2\'s counts, ten million coups from 8 decks).',
        { mb: [
          'Decided: {{bankerN|count}} + {{playerN|count}}',
          '  = {{decided}}',
          'Banker: {{bankerN|count}} ÷ {{decided}}',
          '  = <span class="hl">{{q}}</span>'
        ] },
        { pln: 'Banker takes {{q}} of decided hands, a little over half; Player the rest.' },
        { recap: [
          'A scorecard records results; ties don\'t break a run.',
          'Banker: {{q}} of decided hands.'
        ] }
      ]
    },
    {
      title: 'A run from a given hand',
      body: [
        'A run of {{run}} means {{run}} decided hands in a row going the same way. Starting from one particular hand, each must go Banker:',
        { box: 'example', tag: 'Worked example: six Banker wins in a row', body: [
          { mb: [
            '{{q}}, multiplied {{run}} times',
            '= {{given}}',
            'About {{whole}} in {{oneIn}}'
          ] },
          { pln: 'Any particular {{run}} decided hands all go Banker about once in {{oneIn}}. That sounds rare, but a shoe gives many hands for a run to start from.' }
        ] },
        { recap: [
          'From a given hand: {{q}} to the power {{run}}, 1 in {{oneIn}}.'
        ] }
      ]
    },
    {
      title: 'Runs over a shoe',
      body: [
        'Over {{hands}} decided hands, a run can start at almost any of them. Counting every way the hands can go (the casino engine does this exactly), the chance of at least one Banker run of {{run}} or more is {{atLeastOne|pct2}}, and there are {{runsOnAverage|dec2}} such runs on average.',
        { pln: 'A run of {{run}} Banker wins somewhere in {{hands}} decided hands happens nearly half the time by chance alone. Seeing one on the card is ordinary.' },
        { box: 'trap', tag: 'Trap question', body: [
          'Banker has won six decided hands in a row. Is the next hand more likely to go Player?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: still about {{q}} Banker.</strong> The cards don\'t know the scorecard. The few cards a coup uses barely change the shoe: even going from eight decks to one only moves Banker\'s share of decided hands from {{q}} to {{qOne}}.'
          ] } }
        ] },
        { recap: [
          'A run of {{run}} in {{hands}} decided hands: {{atLeastOne|pct2}}.',
          'The next hand is about {{q}} Banker, whatever the card shows.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Six from a given hand: {{whole}} in {{oneIn}}',
            'At least one in {{hands}} hands: <span class="hl">{{atLeastOne|pct2}}</span>',
            'Next hand Banker: {{q}}'
          ] },
          { pln: 'A run of six Banker wins happens in nearly half of all {{hands}}-hand stretches, so it isn\'t unusual. It says nothing about the next hand, which goes Banker {{q}} of the time, as every hand does. Banker\'s edge stays {{edge8}} whatever the card shows.' }
        ] },
        { box: 'think', body: [
          '"Long cards make long runs. The next hand hasn\'t read the card."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What share of decided hands go Banker?',
              verdict: '{{q}}.',
              a: '{{bankerN|count}} ÷ ({{bankerN|count}} + {{playerN|count}}) = {{q}}.',
              think: '"A shade over half."'
            },
            {
              q: 'How likely is a Banker run of {{run}} from a given hand?',
              verdict: 'About 1 in {{oneIn}}.',
              a: '{{q}} multiplied {{run}} times is {{given}}.',
              think: '"Half, six times, and a bit."'
            },
            {
              q: 'Does a long Banker run make Player more likely next?',
              verdict: 'No.',
              a: 'Each hand is dealt by the same rules from a shoe that barely changes; the next hand is about {{q}} Banker.',
              think: '"No such thing as due."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'a run of six is too rare to be chance.', right: 'in {{hands}} decided hands it happens {{atLeastOne|pct2}} of the time.' },
            { wrong: 'after a Banker run, Player is due.', right: 'the next hand is still about {{q}} Banker.' },
            { wrong: 'a "hot" side will keep winning.', right: 'past results don\'t change the cards to come.' },
            { wrong: 'the cards dealt so far change the edge a lot.', right: 'even one deck against eight moves Banker\'s edge only from {{edge8}} to {{edge1}}.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Banker, of decided hands: {{q}}',
            'Run from a given hand:',
            '  {{q}} to the power of its length',
            'Next hand: the same, whatever the card'
          ] }
        ] },
        { recap: [
          'Runs are common over a shoe.',
          'They don\'t change the next hand.',
          'The edge on every bet is the same after any run.'
        ] }
      ]
    }
  ],

  tool: { name: 'scorecard', intro: 'Choose a side and type the decided hands and a run length. It works out the chance of at least one run that long, and how many there are on average.' },

  practice: [
    { q: 'What share of decided hands go Banker, with 8 decks?', answer: 'q', explain: '{{bankerN|count}} ÷ {{decided}} = {{q}}.' },
    { q: 'What is the chance of {{run}} Banker wins in a row from a given hand?', answer: 'given', explain: '{{q}} multiplied {{run}} times = {{given}}.' },
    { q: 'About 1 in how many?', answer: 'oneIn', explain: '{{whole}} ÷ {{given}} = {{oneIn}}.' },
    { q: 'Banker has won six in a row. The chance the next decided hand goes Banker is:', options: ['Higher than usual', 'Lower than usual', 'About the same'], answer: 'About the same', explain: 'Still about {{q}}: the cards don\'t follow the scorecard.' },
    { q: 'What is Banker\'s share of decided hands with one deck?', answer: 'qOne', explain: '{{bankerOne|count}} ÷ ({{bankerOne|count}} + {{playerOne|count}}) = {{qOne}}.' }
  ]
};
