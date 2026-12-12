/* Craps, Module 5: the cost of play.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/craps/module-5/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * A pass decision takes 557/165 rolls on average, worked out by the casino
 * engine's rollsPerDecision and typed here with this note;
 * scripts/test-casino-engine.js checks it exactly and by simulation.
 */
'use strict';

var inputs = {
  rolls: 60, stake: 5, times: 3,
  // rollsPerDecision = 557 / 165 (casino engine)
  perRolls: 557, perDecisions: 165,
  lost: 7, share: 495, hours: 4,
  whole: 1, two: 2, six: 6
};

var results = {
  outcomes: { is: 'six * six', as: 'int' },
  point: { is: 'outcomes - six - two - whole - two - whole', as: 'int' },
  perDecision: { is: 'perRolls / perDecisions', as: 'dec1' },
  decisions: { is: 'rolls * perDecisions / perRolls', as: 'dec2' },
  passHour: { is: 'decisions * stake * lost / share', as: 'gbpAbs', sign: 'positive' },
  passStakedHour: { is: 'rolls * stake * perDecisions / perRolls', as: 'gbpAbs', sign: 'positive' },
  oddsWagered: { is: 'decisions * stake * (whole + times * point / outcomes)', as: 'gbpAbs', sign: 'positive' },
  combined: { is: 'lost / share / (whole + times * point / outcomes)', as: 'pct2' },
  // The field settles every roll: 2 ways in 36 lost on average (Module 4)
  fieldHour: { is: 'rolls * stake * two / outcomes', as: 'gbpAbs', sign: 'positive' },
  // Any seven settles every roll: 1 in 6 lost on average (Module 4)
  any7Hour: { is: 'rolls * stake / six', as: 'gbpAbs', sign: 'positive' },
  passNight: { is: 'hours * passHour', as: 'gbpAbs', sign: 'positive' },
  fieldNight: { is: 'hours * fieldHour', as: 'gbpAbs', sign: 'positive' }
};

module.exports = {
  course: 'craps',
  module: 5,
  title: 'The cost of play',
  sub: 'What an hour at the table costs with each bet, why bets settled every roll cost far more, and what the odds bet does to the hourly cost.',
  description: 'What an hour of craps costs: about £1.26 on a £5 pass line at 60 rolls an hour, with or without odds, against £16.67 on the field.',
  next: 'That is the end of the course. Its formula cards together are a summary of everything it has covered.',

  inputs: inputs,
  results: results,

  problem: [
    'Three players stand at a table that sees {{rolls}} rolls an hour. One bets {{stake|gbp}} on the pass line. One does the same and adds {{times}}× odds. One bets {{stake|gbp}} on the field every roll.',
    'What does an hour cost each of them on average?',
    'By the end of this module you\'ll be able to work out the cost of an hour, or a night, with any bet. (The answers are in section 4.)'
  ],
  one: 'An hour costs the edge times everything staked in the hour; a pass bet is settled only every 3.4 rolls and the field every roll, so the field costs over ten times as much an hour, and odds add stake but no cost.',
  outcomes: [
    'Work out how many pass decisions an hour brings.',
    'Work out what an hour costs on the pass line, with and without odds.',
    'Explain why bets settled every roll cost more an hour, even at a similar edge.',
    'Scale an hourly cost to a night\'s play.'
  ],
  why: 'The edge says what a bet costs per pound; what a player feels is what a night costs. That depends as much on how often a bet is settled as on its edge.',

  sections: [
    {
      title: 'Decisions an hour',
      body: [
        { term: '<dfn>Decision</dfn>: a bet being settled, won or lost. A pass bet is settled on the come-out a third of the time; otherwise it waits for the point or a 7.' },
        'Worked out over every way a round can go (the casino engine does this), a pass decision takes {{perRolls}} ÷ {{perDecisions}} rolls on average: about {{perDecision}}.',
        { mb: [
          'Decisions an hour:',
          '  {{rolls}} × {{perDecisions}} ÷ {{perRolls}} = {{decisions}}',
          'Staked on the pass line:',
          '  {{rolls}} × {{stake|gbp}} × {{perDecisions}} ÷ {{perRolls}}',
          '  = {{passStakedHour}}'
        ] },
        { pln: 'At {{rolls}} rolls an hour there are about {{decisions}} pass decisions, so a {{stake|gbp}} pass bet stakes {{passStakedHour}} an hour.' },
        { recap: [
          'A pass decision takes about {{perDecision}} rolls.',
          'Decisions an hour = rolls ÷ {{perDecision}}.'
        ] }
      ]
    },
    {
      title: 'The pass line an hour, with and without odds',
      body: [
        { box: 'example', tag: 'Worked example: £5 on the pass line', body: [
          { mb: [
            'Cost an hour:',
            '  {{passStakedHour}} × {{lost}} ÷ {{share}}',
            '= <span class="hl">{{passHour}}</span>',
            'With {{times}}× odds, wagered an hour:',
            '  {{oddsWagered}}; cost still {{passHour}}'
          ] },
          { pln: 'A {{stake|gbp}} pass bet costs about {{passHour}} an hour on average. With {{times}}× odds the money wagered rises to {{oddsWagered}} an hour, the edge per pound falls to {{combined}}, and the cost an hour is still {{passHour}}: the odds bet has no edge (Module 3).' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'With {{times}}× odds the edge falls from 1.41% to {{combined}}. So an hour with odds costs about a third as much?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: the same, {{passHour}}.</strong> The lower edge is spread over more money wagered. The cost an hour depends on the pass bet alone.'
          ] } }
        ] },
        { recap: [
          'Pass line, {{stake|gbp}}, {{rolls}} rolls: about {{passHour}} an hour.',
          'Odds raise the money wagered, not the cost.'
        ] }
      ]
    },
    {
      title: 'Bets settled every roll',
      body: [
        'The field and the one-roll bets are settled on every roll, so a player who bets them each roll stakes far more an hour, and at a higher edge.',
        { mb: [
          'Field, every roll:',
          '  {{rolls}} × {{stake|gbp}} × {{two}} ÷ {{outcomes}} = {{fieldHour}}',
          'Any seven, every roll:',
          '  {{rolls}} × {{stake|gbp}} ÷ {{six}} = {{any7Hour}}'
        ] },
        { pln: '{{stake|gbp}} on the field every roll costs {{fieldHour}} an hour on average; {{stake|gbp}} on any seven every roll costs {{any7Hour}}. The same {{stake|gbp}} on the pass line costs {{passHour}}.' },
        { recap: [
          'Cost an hour = rolls settled × stake × edge.',
          'Every-roll bets settle more often and cost more per pound.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Pass line: {{passHour}} an hour',
            'Pass with {{times}}× odds: {{passHour}} an hour',
            'Field every roll: <span class="hl">{{fieldHour}}</span> an hour',
            'Over {{hours}} hours: {{passNight}} or {{fieldNight}}'
          ] },
          { pln: 'The pass player and the odds player both lose about {{passHour}} an hour on average; the odds player just has more money moving. The field player loses {{fieldHour}} an hour. Over a {{hours}}-hour night that is {{passNight}} against {{fieldNight}}.' }
        ] },
        { box: 'think', body: [
          '"How often is it settled, and what does it keep each time? Multiply."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'About how many pass decisions are there in {{rolls}} rolls?',
              verdict: '{{decisions}}.',
              a: '{{rolls}} × {{perDecisions}} ÷ {{perRolls}} = {{decisions}}.',
              think: '"Sixty rolls, three and a bit each."'
            },
            {
              q: 'Does taking odds change what an hour on the pass line costs?',
              verdict: 'No.',
              a: 'The odds have no edge, so the cost stays {{passHour}} an hour; only the money wagered rises, to {{oddsWagered}}.',
              think: '"No edge, no cost."'
            },
            {
              q: 'What does {{stake|gbp}} on the field every roll cost over {{hours}} hours?',
              verdict: '{{fieldNight}}.',
              a: '{{hours}} × {{rolls}} × {{stake|gbp}} × {{two}} ÷ {{outcomes}} = {{fieldNight}}.',
              think: '"Two pounds in thirty-six, every roll."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'odds cut what an hour costs.', right: 'they cut the edge per pound; the cost an hour stays {{passHour}}.' },
            { wrong: 'comparing bets by edge alone.', right: 'how often a bet is settled matters too: the field costs {{fieldHour}} an hour, the pass line {{passHour}}.' },
            { wrong: 'a pass bet is settled every roll.', right: 'it takes about {{perDecision}} rolls on average.' },
            { wrong: 'a faster table costs the same.', right: 'more rolls an hour means more decisions and more cost, in proportion.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Per hour: decisions × stake × edge',
            'Pass decisions = rolls ÷ {{perDecision}}',
            'Odds add wagered, not cost'
          ] }
        ] },
        { recap: [
          'An hour costs the edge times everything settled in it.',
          'The pass line costs little an hour; the field and one-roll bets much more.',
          'Odds change the money moving, not the cost.'
        ] }
      ]
    }
  ],

  tool: { name: 'crapshour', intro: 'Type the rolls an hour at your table, a pass stake and the odds you take. It works out the decisions an hour, the money wagered and the cost on average.' },

  practice: [
    { q: 'About how many pass decisions are there in {{rolls}} rolls?', answer: 'decisions', explain: '{{rolls}} × {{perDecisions}} ÷ {{perRolls}} = {{decisions}}.' },
    { q: 'What does {{stake|gbp}} on the pass line cost an hour on average?', answer: 'passHour', explain: '{{passStakedHour}} staked × {{lost}} ÷ {{share}} = {{passHour}}.' },
    { q: 'What does {{stake|gbp}} on the field every roll cost an hour?', answer: 'fieldHour', explain: '{{rolls}} × {{stake|gbp}} × {{two}} ÷ {{outcomes}} = {{fieldHour}}.' },
    { q: 'What does {{stake|gbp}} on any seven every roll cost an hour?', answer: 'any7Hour', explain: '{{rolls}} × {{stake|gbp}} ÷ {{six}} = {{any7Hour}}.' },
    { q: 'With {{times}}× odds, the cost an hour on the pass line is:', options: ['Lower', 'The same', 'Higher'], answer: 'The same', explain: 'The odds have no edge: still {{passHour}}.' },
    { q: 'What does {{stake|gbp}} on the pass line cost over {{hours}} hours?', answer: 'passNight', explain: '{{hours}} × {{passStakedHour}} × {{lost}} ÷ {{share}} = {{passNight}}.' }
  ]
};
