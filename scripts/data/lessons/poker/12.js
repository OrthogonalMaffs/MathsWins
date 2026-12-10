/* Poker School, Module 12: Short Stack Maths.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/poker/module-12/index.html; the format and the teaching standard are
 * in .claude/rules/lesson-standard.md.
 *
 * Chip expected value of moving all-in, with no ICM (prize money comes in
 * Module 10 and Module 13). Calling ranges are stated, never claimed as
 * "correct". Combination counts are worked from the cards; equities were
 * computed by simulation (eval7, at least 400,000 deals each, 1,000,000 for
 * the worked examples) and enter as inputs rounded to 0.1%.
 */
'use strict';

var inputs = {
  sb: 500, bb: 1000, stack: 10000,
  deals: 1225, ranks: 13, pairWays: 6, offWays: 16,
  pairHit: 3, aceHit: 4, hitRanks: 2, kingRanks: 3, aceRanks: 12,
  // Equity against the calling range 22+, A2+, KT+ (simulated)
  eq76: 0.393, eq72: 0.283,
  // Equity against any two cards (simulated)
  eqK4: 0.524, eqT5: 0.444, eqQ9: 0.576, eqAJ: 0.636, eq72any: 0.347,
  // Practice: a bigger stack
  big: 20000
};

var callers = 'ranks * pairWays - hitRanks * pairHit + aceRanks * offWays - hitRanks * aceHit + kingRanks * offWays';
var fold = '(deals - (' + callers + ')) / deals';
var call = '(' + callers + ') / deals';
var pot = '(stack + stack)';
function evShove(eq) { return 'bb * ' + fold + ' + ' + call + ' * (' + eq + ' * ' + pot + ' - stack)'; }

var results = {
  bbs: { is: 'stack / bb', as: 'int' },
  dead: { is: 'sb + bb', as: 'count' },
  // Who calls
  pairsC: { is: 'ranks * pairWays - hitRanks * pairHit', as: 'int' },
  acesC: { is: 'aceRanks * offWays - hitRanks * aceHit', as: 'int' },
  kingsC: { is: 'kingRanks * offWays', as: 'int' },
  callers: { is: callers, as: 'int' },
  folders: { is: 'deals - (' + callers + ')', as: 'int' },
  foldP: { is: fold, as: 'pct1' },
  callP: { is: call, as: 'pct1' },
  // Called
  potAll: { is: pot, as: 'count' },
  winBack: { is: 'eq76 * ' + pot, as: 'count' },
  calledEv: { is: 'eq76 * ' + pot + ' - stack', as: 'chipsSigned' },
  stealEv: { is: 'bb', as: 'chipsSigned' },
  foldEv: { is: '0 - sb', as: 'chipsSigned' },
  foldPart: { is: 'bb * ' + fold, as: 'chipsSigned' },
  callPart: { is: call + ' * (eq76 * ' + pot + ' - stack)', as: 'chipsSigned' },
  callPart72: { is: call + ' * (eq72 * ' + pot + ' - stack)', as: 'chipsSigned' },
  shoveEv: { is: evShove('eq76'), as: 'chipsSigned' },
  cmp: { is: evShove('eq76') + ' > 0 - sb', as: 'cmp' },
  gain: { is: evShove('eq76') + ' + sb', as: 'chipsSigned' },
  // 7-2
  calledEv72: { is: 'eq72 * ' + pot + ' - stack', as: 'chipsSigned' },
  shoveEv72: { is: evShove('eq72'), as: 'chipsSigned' },
  cmp72: { is: evShove('eq72') + ' > 0 - sb', as: 'cmp' },
  // Break-even fold rate for 7-6 suited
  needFold: { is: '(stack - eq76 * ' + pot + ' - sb) / (bb + stack - eq76 * ' + pot + ')', as: 'pct1' },
  // Calling a shove from the big blind
  toCall: { is: 'stack - bb', as: 'count' },
  need: { is: '(stack - bb) / ' + pot, as: 'pct1' },
  cK4: { is: 'eqK4 > (stack - bb) / ' + pot, as: 'cmp' },
  vK4: { is: 'eqK4 > (stack - bb) / ' + pot, as: 'callFold' },
  cT5: { is: 'eqT5 > (stack - bb) / ' + pot, as: 'cmp' },
  vT5: { is: 'eqT5 > (stack - bb) / ' + pot, as: 'callFold' },
  callEvK4: { is: 'eqK4 * ' + pot + ' - (stack - bb)', as: 'chipsSigned' },
  // Practice
  pNeedBig: { is: '(big - bb) / (big + big)', as: 'pct1' },
  pCalledQ9: { is: 'eqQ9 * ' + pot + ' - (stack - bb)', as: 'chipsSigned' },
  pCallAJ: { is: 'eqAJ * ' + pot + ' - (stack - bb)', as: 'chipsSigned' },
  pCall72: { is: 'eq72any * ' + pot + ' - (stack - bb)', as: 'chipsSigned' }
};

module.exports = {
  course: 'poker',
  module: 12,
  title: 'Short stack maths',
  sub: 'With ten big blinds or fewer, every decision is all-in or fold. Here is how to price both.',
  description: 'Short-stack poker maths: the expected value of moving all-in, fold equity counted from a stated calling range, and the price of calling a shove.',
  next: 'Next: Module 13, the maths of a deal: chip chop, ICM chop, and what each player gives up.',

  inputs: inputs,
  results: results,

  hands: {
    shove: { hole: ['7s', '6s'], board: [] },
    trash: { hole: ['7s', '2c'], board: [] }
  },

  problem: [
    'A tournament, blinds {{sb|count}} and {{bb|count}}, no antes. Everyone folds to you in the small blind. You and the big blind each have {{stack|count}} chips: {{bbs}} big blinds.',
    { felt: { hand: 'shove' } },
    'You hold seven-six suited. The big blind will call an all-in with any pair, any ace, or king-ten or better, and fold everything else.',
    'Move all-in, or fold? You can\'t raise small and see a flop with ten big blinds: a raise to two and a half big blinds puts a quarter of your stack in, and it\'s lost if they shove and you fold. So this module prices the two clean choices. (It\'s worked out in section 2.)'
  ],
  one: 'An all-in wins the blinds every time they fold, and your share of the pot when they call; add the two and compare with folding.',
  outcomes: [
    'Count how often a stated calling range folds.',
    'Work out the expected value of moving all-in.',
    'Find the fold rate a shove needs to beat folding.',
    'Price a call against an all-in from the big blind.'
  ],
  why: 'Most tournaments are decided short-stacked. A guess loses chips every orbit; the sum takes a minute once you\'ve seen it.',

  sections: [
    {
      title: 'Why short stacks shove',
      body: [
        { term: '<dfn>A shove</dfn>: moving all-in before the flop.' },
        { term: '<dfn>Fold equity</dfn>: the chips you win because the other player folds, without needing a showdown.' },
        'In the small blind with {{bbs}} big blinds, folding costs you the {{sb|count}} you\'ve posted. A shove puts {{stack|count}} at risk. If the big blind folds, you take the {{dead|count}} in the middle, but {{sb|count}} of it was yours: you are {{bb|count}} up on the hand.',
        { mb: [
          'Dead money: {{sb|count}} + {{bb|count}} = {{dead|count}}',
          'Fold:  {{foldEv}}'
        ] },
        { pln: 'If you fold you\'re {{sb|count}} chips down on the hand. Any shove that loses less than that on average is the better play.' },
        { recap: [
          'With about ten big blinds, shove or fold is the usual choice.',
          'Folding the small blind costs {{sb|count}} chips; a shove they fold to wins {{bb|count}}.',
          'A shove wins without a fight whenever they fold.'
        ] }
      ]
    },
    {
      title: 'The value of a shove',
      body: [
        { term: '<dfn>A calling range</dfn>: the hands an opponent calls with. Here it\'s stated; at the table it\'s your read.' },
        { box: 'example', tag: 'Worked example: seven-six suited', body: [
          { felt: { hand: 'shove' } },
          'First count the hands that call, taking out the cards you hold (one seven, one six):',
          { mb: [
            'Pairs:  {{ranks}} × {{pairWays}} − {{hitRanks}} × {{pairHit}} = {{pairsC}}',
            'Aces:  {{aceRanks}} × {{offWays}} − {{hitRanks}} × {{aceHit}} = {{acesC}}',
            'KT, KJ, KQ:  {{kingRanks}} × {{offWays}} = {{kingsC}}',
            'Calls:  {{callers}} of {{deals|count}}',
            'Folds:  {{folders}} ÷ {{deals|count}} = {{foldP}}'
          ] },
          { pln: 'They fold {{foldP}} of the time and call {{callP}}.' },
          'When they call, the pot is {{potAll|count}} and your hand wins it {{eq76|pct1}} of the time against those hands (by simulation):',
          { mb: [
            'Called:  {{eq76|pct1}} × {{potAll|count}}',
            '  − {{stack|count}} = {{calledEv}}',
            'They fold:  {{stealEv}}',
            'Folds:  {{folders}} ÷ {{deals|count}} × {{stealEv}} = {{foldPart}}',
            'Calls:  {{callers}} ÷ {{deals|count}} × {{calledEv}} = {{callPart}}',
            'Shove:  {{foldPart}} + ({{callPart}})',
            '  = {{shoveEv}}',
            '{{shoveEv}} {{cmp}} {{foldEv}}  →  <span class="hl">shove</span>'
          ] },
          { pln: 'You lose chips when called, but they fold three times in four. On average the shove gains {{shoveEv}} chips a time; folding loses {{sb|count}}.' }
        ] },
        { box: 'think', body: [
          '"How often do they fold? What do I make when they fold, and what do I make when they call? Weight each by how often it happens, and compare with folding."'
        ] },
        { recap: [
          'Shove = fold rate × big blind + call rate × (equity × pot − stack).',
          'Count the calling range with your own cards taken out.',
          'Seven-six suited against this range: {{shoveEv}} against {{foldEv}} for folding.'
        ] }
      ]
    },
    {
      title: 'When fold equity carries the hand',
      body: [
        { box: 'example', tag: 'Worked example: seven-deuce', body: [
          { felt: { hand: 'trash' } },
          'The same calling range folds just as often: seven-deuce blocks the same number of calling hands. Called, it wins only {{eq72|pct1}}.',
          { mb: [
            'Called:  {{eq72|pct1}} × {{potAll|count}}',
            '  − {{stack|count}} = {{calledEv72}}',
            'Folds:  {{folders}} ÷ {{deals|count}} × {{stealEv}} = {{foldPart}}',
            'Calls:  {{callers}} ÷ {{deals|count}} × {{calledEv72}} = {{callPart72}}',
            'Shove:  {{foldPart}} + ({{callPart72}})',
            '  = {{shoveEv72}}',
            '{{shoveEv72}} {{cmp72}} {{foldEv}}'
          ] },
          { pln: 'Even the worst starting hand loses less by shoving ({{shoveEv72}}) than by folding ({{foldEv}}) when the big blind calls this tightly.' }
        ] },
        { box: 'trap', tag: 'Trap: "any two cards" is not a rule', body: [
          'Does this mean you should always shove with any hand from the small blind?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> It depends on the calling range. If the big blind calls more widely, the fold rate drops and the sum changes. Seven-six suited needs them to fold at least {{needFold}} of the time to beat folding.'
          ] } }
        ] },
        { wonder: {
          title: 'Where does {{needFold}} come from?',
          body: [
            'Set the shove equal to folding and solve for the fold rate. With fold rate f: f × {{bb|count}} + (1 − f) × ({{calledEv}}) = {{foldEv}}. That gives f = {{needFold}} for seven-six suited.'
          ]
        } },
        { recap: [
          'The weaker your hand, the more the fold rate has to do.',
          'Against a tight caller, even seven-deuce shoves for more than folding.',
          'Change the calling range and you must redo the sum.'
        ] }
      ]
    },
    {
      title: 'Calling a shove',
      body: [
        'Now the other seat. The small blind shoves {{stack|count}}; you\'re in the big blind, and you\'ve posted {{bb|count}}.',
        { mb: [
          'To call:  {{stack|count}} − {{bb|count}} = {{toCall|count}}',
          'Pot if you call:  {{potAll|count}}',
          'Need:  {{toCall|count}} ÷ {{potAll|count}} = {{need}}'
        ] },
        { pln: 'Calling pays when your hand wins more than {{need}} of the time against the hands they shove.' },
        { box: 'example', tag: 'Worked example: they shove any two cards', body: [
          'Against a random hand (by simulation), king-four offsuit wins {{eqK4|pct1}}, ten-five offsuit {{eqT5|pct1}}.',
          { mb: [
            'K4:  {{eqK4|pct1}} {{cK4}} {{need}}  →  <span class="hl">{{vK4}}</span>',
            'T5:  {{eqT5|pct1}} {{cT5}} {{need}}  →  <span class="hl">{{vT5}}</span>',
            'K4 call:  {{eqK4|pct1}} × {{potAll|count}}',
            '  − {{toCall|count}} = {{callEvK4}}'
          ] },
          { pln: 'King-four is a call worth {{callEvK4}} chips on average; ten-five misses the price by a hair and is a fold.' }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'Both stacks are {{big|count}} chips, blinds {{sb|count}} and {{bb|count}}. The small blind shoves. What share of the time must your hand win to call from the big blind?',
              assumes: [],
              verdict: '{{pNeedBig}}.',
              a: 'You call {{big|count}} − {{bb|count}} into a pot of {{big|count}} + {{big|count}}.',
              think: '"Bigger stacks: the blind I\'ve posted matters less, so the price climbs towards half."'
            },
            {
              q: 'With {{stack|count}} chips each, the small blind shoves any two cards. You hold queen-nine suited, which wins {{eqQ9|pct1}} against a random hand. What is calling worth?',
              assumes: [],
              verdict: '{{pCalledQ9}} chips.',
              a: '{{eqQ9|pct1}} × {{potAll|count}} − {{toCall|count}} = {{pCalledQ9}}.',
              think: '"Win share of the whole pot, minus what I put in now."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'judging a shove only by what happens when called.', right: 'add the chips won when they fold.' },
            { wrong: 'forgetting your own cards when counting their calling hands.', right: 'take them out, exactly as in Module 11.' },
            { wrong: 'using the stack, not the amount still to call, in the big blind\'s price.', right: 'the blind already posted is already in the pot.' },
            { wrong: 'treating a shove chart as fact.', right: 'every chart assumes a calling range; check whose.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Fold rate = folds ÷ all combos',
            'Called = equity × pot − stack',
            'Shove = fold rate × big blind',
            '  + call rate × called',
            'Shove beats fold: > −small blind',
            'Call need = to call ÷ final pot'
          ] }
        ] },
        { recap: [
          'From the big blind, the price is what\'s left to call over the final pot.',
          'With {{bbs}} big blinds each, that\'s {{need}}.',
          'All of this is chips; prize money changes it (Modules 10 and 13).'
        ] }
      ]
    }
  ],

  tool: { name: 'shove', intro: 'Choose your seat, your cards, the stacks and the other player\'s range; it works out the shove or the call, as in sections 2 and 4.' },

  practice: [
    { q: 'Blinds {{sb|count}} and {{bb|count}}, no antes. How many chips are in the middle before anyone acts?', answer: 'dead', explain: '{{sb|count}} + {{bb|count}} = {{dead|count}}.' },
    { q: 'You hold seven-six suited. How many combinations of any pair can the big blind hold?', answer: 'pairsC', explain: '{{ranks}} pairs × {{pairWays}}, minus three each for sevens and sixes: {{pairsC}}.' },
    { q: 'You hold seven-six suited. How many combinations of any ace can the big blind hold (ace-ace aside)?', answer: 'acesC', explain: '{{aceRanks}} ranks × {{offWays}}, minus four each for ace-seven and ace-six: {{acesC}}.' },
    { q: 'Against the calling range 22+, any ace, KT+, what share of the time does the big blind fold when you hold seven-six suited?', assumes: [], answer: 'foldP', explain: '{{folders}} of {{deals|count}} = {{foldP}}.' },
    { q: 'Called, seven-six suited wins {{eq76|pct1}} of a {{potAll|count}} pot, having put in {{stack|count}}. What is being called worth, in chips?', assumes: [], answer: 'calledEv', explain: '{{eq76|pct1}} × {{potAll|count}} − {{stack|count}} = {{calledEv}}.' },
    { q: 'What is the shove with seven-six suited worth, in chips, against that calling range?', assumes: [], answer: 'shoveEv', explain: '{{folders}} ÷ {{deals|count}} × {{stealEv}} + {{callers}} ÷ {{deals|count}} × ({{calledEv}}) = {{foldPart}} + ({{callPart}}) = {{shoveEv}}.' },
    { q: 'Shove seven-six suited, or fold?', assumes: [], options: ['Shove', 'Fold'], answer: 'Shove', explain: 'Shoving is worth {{shoveEv}}; folding is worth {{foldEv}}.' },
    { q: 'What is the shove with seven-deuce worth, in chips, against the same range?', assumes: [], answer: 'shoveEv72', explain: '{{folders}} ÷ {{deals|count}} × {{stealEv}} + {{callers}} ÷ {{deals|count}} × ({{calledEv72}}) = {{foldPart}} + ({{callPart72}}) = {{shoveEv72}}.' },
    { q: 'Against the same range, shove seven-deuce or fold?', assumes: [], options: ['Shove', 'Fold'], answer: 'Shove', explain: '{{shoveEv72}} beats {{foldEv}}: the fold rate carries it.' },
    { q: 'What fold rate does seven-six suited need for a shove to beat folding?', assumes: [], answer: 'needFold', explain: 'Solve f × {{bb|count}} + (1 − f) × ({{calledEv}}) = {{foldEv}}: f = {{needFold}}.' },
    { q: 'The small blind shoves {{stack|count}}; you posted {{bb|count}} in the big blind. How many chips must you put in to call?', answer: 'toCall', explain: '{{stack|count}} − {{bb|count}} = {{toCall|count}}.' },
    { q: 'What share of the time must your hand win for that call to pay?', assumes: [], answer: 'need', explain: '{{toCall|count}} ÷ {{potAll|count}} = {{need}}.' },
    { q: 'Against a small blind shoving any two cards, you hold ten-five offsuit ({{eqT5|pct1}}). Call or fold?', assumes: [], options: ['Call', 'Fold'], answer: 'Fold', explain: '{{eqT5|pct1}} is below the {{need}} you need.' },
    { q: 'Against the same shove, ace-jack offsuit wins {{eqAJ|pct1}}. What is calling worth, in chips?', assumes: [], answer: 'pCallAJ', explain: '{{eqAJ|pct1}} × {{potAll|count}} − {{toCall|count}} = {{pCallAJ}}.' },
    { q: 'Seven-deuce offsuit wins {{eq72any|pct1}} against a random hand. What is calling that shove with it worth, in chips?', assumes: [], answer: 'pCall72', explain: '{{eq72any|pct1}} × {{potAll|count}} − {{toCall|count}} = {{pCall72}}: a fold.' },
    { q: 'Stacks of {{big|count}} each, same blinds. What share must you win to call a small-blind shove from the big blind?', assumes: [], answer: 'pNeedBig', explain: '({{big|count}} − {{bb|count}}) ÷ ({{big|count}} + {{big|count}}) = {{pNeedBig}}.' }
  ]
};
