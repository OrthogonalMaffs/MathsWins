/* Poker School, Module 16: Advanced Bet Sizing.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/poker/module-16/index.html; the format and the teaching standard are
 * in .claude/rules/lesson-standard.md.
 *
 * How a called bet grows the pot, and the one bet fraction that puts a whole
 * stack in over the streets left (geometric sizing). The lesson's examples are
 * chosen so the fraction is exact (a half, or the whole pot); the tool finds
 * it for any pot and stack. The call rates in section 4 (calls*) are
 * assumptions for illustration, and the lesson says so. Every bet is assumed
 * to be called, with one opponent, and the lesson says that too.
 */
'use strict';

var inputs = {
  pot: 20, stack: 70, streets: 3, whole: 1, two: 2,
  halfF: 0.5, potF: 1, quarterF: 0.25,
  // Two streets, pot-sized bets
  stack2: 80,
  // The trap: half pot three times with more behind
  deep: 100,
  // Value by size, on the last card
  riverPot: 60, smallB: 20, midB: 60, bigB: 120,
  callsSmall: 0.8, callsMid: 0.5, callsBig: 0.2,
  // Practice
  qPot: 30, qStack: 45
};

var results = {
  spr: { is: 'stack / pot', as: 'dec1' },
  spr2: { is: 'stack2 / pot', as: 'dec1' },
  // How a called bet grows the pot
  growQuarter: { is: 'whole + two * quarterF', as: 'dec1' },
  growHalf: { is: 'whole + two * halfF', as: 'dec1' },
  growPot: { is: 'whole + two * potF', as: 'dec1' },
  halfBet: { is: 'halfF * pot', as: 'gbp' },
  afterHalf: { is: 'pot + two * halfF * pot', as: 'gbp' },
  potBet: { is: 'potF * pot', as: 'gbp' },
  afterPot: { is: 'pot + two * potF * pot', as: 'gbp' },
  // Geometric sizing: three streets, stack 70
  finalPot: { is: 'pot + stack + stack', as: 'gbp' },
  times: { is: '(pot + stack + stack) / pot', as: 'int' },
  perStreet: { is: 'whole + two * halfF', as: 'int' },
  check3: { is: '(whole + two * halfF) * (whole + two * halfF) * (whole + two * halfF)', as: 'int' },
  f3: { is: 'halfF', as: 'pct0' },
  b1: { is: 'halfF * pot', as: 'gbp' },
  pot2: { is: 'pot * (whole + two * halfF)', as: 'gbp' },
  b2: { is: 'halfF * pot * (whole + two * halfF)', as: 'gbp' },
  pot3: { is: 'pot * (whole + two * halfF) * (whole + two * halfF)', as: 'gbp' },
  b3: { is: 'halfF * pot * (whole + two * halfF) * (whole + two * halfF)', as: 'gbp' },
  total3: { is: 'halfF * pot + halfF * pot * (whole + two * halfF) + halfF * pot * (whole + two * halfF) * (whole + two * halfF)', as: 'gbp' },
  // Two streets, stack 80
  finalPot2: { is: 'pot + stack2 + stack2', as: 'gbp' },
  times2: { is: '(pot + stack2 + stack2) / pot', as: 'int' },
  perStreet2: { is: 'whole + two * potF', as: 'int' },
  check2: { is: '(whole + two * potF) * (whole + two * potF)', as: 'int' },
  c1: { is: 'potF * pot', as: 'gbp' },
  cPot2: { is: 'pot * (whole + two * potF)', as: 'gbp' },
  c2: { is: 'potF * pot * (whole + two * potF)', as: 'gbp' },
  cTotal: { is: 'potF * pot + potF * pot * (whole + two * potF)', as: 'gbp' },
  // The trap
  left: { is: 'deep - (halfF * pot + halfF * pot * (whole + two * halfF) + halfF * pot * (whole + two * halfF) * (whole + two * halfF))', as: 'gbp' },
  // Value by size
  evSmall: { is: 'callsSmall * smallB', as: 'gbpAbs', sign: 'positive' },
  evMid: { is: 'callsMid * midB', as: 'gbpAbs', sign: 'positive' },
  evBig: { is: 'callsBig * bigB', as: 'gbpAbs', sign: 'positive' },
  bigNeeds: { is: 'callsMid * midB / bigB', as: 'pct0' },
  // Practice: pot 30, stack 45, two streets
  qFinal: { is: 'qPot + qStack + qStack', as: 'gbp' },
  qTimes: { is: '(qPot + qStack + qStack) / qPot', as: 'int' },
  qSpr: { is: 'qStack / qPot', as: 'dec1' },
  qB1: { is: 'halfF * qPot', as: 'gbp' },
  qPot2: { is: 'qPot * (whole + two * halfF)', as: 'gbp' },
  qB2: { is: 'halfF * qPot * (whole + two * halfF)', as: 'gbp' }
};

module.exports = {
  course: 'poker',
  module: 16,
  title: 'Advanced bet sizing',
  sub: 'Planning bets across the flop, turn and river so the money goes in when you want it to.',
  description: 'Bet sizing across streets: stack-to-pot ratio, how a called bet grows the pot, and the geometric bet size that gets a whole stack in by the river.',
  next: 'Next: Module 17, leaving balanced play to exploit the mistakes a particular opponent makes.',

  inputs: inputs,
  results: results,

  hands: {
    set: { hole: ['9s', '9h'], board: ['9d', '6c', '2s'] }
  },

  problem: [
    'You hold a pair of nines and the flop gives you three of a kind. There is {{pot|gbp}} in the middle, and you and your one opponent each have {{stack|gbp}} left.',
    { felt: { hand: 'set' } },
    'You want all {{stack|gbp}} in by the last card. There are three rounds of betting left: now, after the fourth card, and after the fifth. Assume your opponent calls each bet.',
    'You\'d like to bet the same fraction of the pot each time, so no single bet looks unusual. What fraction? Most players guess, and find themselves with chips left over on the last card. (It\'s worked out in section 3.)'
  ],
  one: 'Every called bet multiplies the pot, so the size you choose now decides how much can go in later; one fraction, repeated, puts in exactly the whole stack.',
  outcomes: [
    'Work out a stack-to-pot ratio.',
    'Work out how much a called bet grows the pot.',
    'Find the equal bet fraction that gets a stack in over two or three streets.',
    'Compare what different bet sizes earn from a value hand.'
  ],
  why: 'A strong hand that wins a small pot is a wasted hand. Planning the sizes from the flop is how the whole stack gets in.',

  sections: [
    {
      title: 'Stack-to-pot ratio',
      body: [
        { term: '<dfn>A street</dfn>: one round of betting. After the flop there are three: the flop, the turn (fourth card) and the river (fifth card).' },
        { term: '<dfn>Stack-to-pot ratio</dfn> (SPR): the smaller of the two stacks divided by the pot. It tells you how many pot-sized chunks are left to bet.' },
        { mb: [
          'SPR = stack ÷ pot',
          '  = {{stack|gbp}} ÷ {{pot|gbp}} = {{spr}}'
        ] },
        { pln: 'There is three and a half times the pot left to bet. A low SPR means the stacks go in easily; a high one means it takes big bets or several streets.' },
        { recap: [
          'A street is one round of betting; three are left after the flop.',
          'SPR = the smaller stack ÷ the pot.',
          'Here it\'s {{spr}}.'
        ] }
      ]
    },
    {
      title: 'How a called bet grows the pot',
      body: [
        'A bet that is called adds two bets to the pot: yours and theirs. Betting a fraction of the pot therefore multiplies it:',
        { mb: [
          'New pot = pot × ({{whole}} + {{two}} × fraction)',
          'Half pot:  {{pot|gbp}} + {{halfBet}} + {{halfBet}} = {{afterHalf}}',
          'Pot:       {{pot|gbp}} + {{potBet}} + {{potBet}} = {{afterPot}}'
        ] },
        { pln: 'A called half-pot bet doubles the pot. A called pot-sized bet triples it.' },
        { table: {
          head: ['Bet', 'Pot is multiplied by'],
          numeric: [1],
          rows: [
            ['A quarter of the pot', '{{growQuarter}}'],
            ['Half the pot', '{{growHalf}}'],
            ['The pot', '{{growPot}}']
          ]
        } },
        { pln: 'Small differences compound. Over three streets, half-pot bets multiply the pot by {{check3}}; pot-sized bets by far more.' },
        { recap: [
          'A called bet adds twice the bet to the pot.',
          'Betting a fraction multiplies the pot by 1 + 2 × fraction.',
          'Half pot doubles it; a pot-sized bet triples it.'
        ] }
      ]
    },
    {
      title: 'Geometric sizing',
      body: [
        { term: '<dfn>Geometric sizing</dfn>: betting the same fraction of the pot on every street left, chosen so that the last bet is exactly all-in.' },
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          'If all {{stack|gbp}} goes in from each player, the final pot is the pot now plus both stacks. Find how many times bigger that is, then what each street must multiply by:',
          { mb: [
            'Final pot:  {{pot|gbp}} + {{stack|gbp}} + {{stack|gbp}} = {{finalPot}}',
            'Growth:  {{finalPot}} ÷ {{pot|gbp}} = {{times}} times',
            'Per street:  {{perStreet}} × {{perStreet}} × {{perStreet}} = {{check3}}',
            'So each street doubles the pot:',
            '  fraction = <span class="hl">{{f3}}</span> of the pot'
          ] },
          { pln: 'The pot must grow {{times}} times over three streets. Doubling three times does that, and a half-pot bet doubles the pot. Bet half the pot each time.' },
          { mb: [
            'Flop:   {{b1}} into {{pot|gbp}}',
            'Turn:   {{b2}} into {{pot2}}',
            'River:  {{b3}} into {{pot3}}',
            'Total:  {{b1}} + {{b2}} + {{b3}} = {{total3}}'
          ] },
          { pln: 'Bets of {{b1}}, {{b2}} and {{b3}} add up to exactly your {{stack|gbp}}.' }
        ] },
        { box: 'think', body: [
          '"Final pot is the pot plus both stacks. How many times the pot is that? What number, multiplied by itself once per street, gives it? That number is one plus twice my fraction."'
        ] },
        { box: 'example', tag: 'Worked example: two streets left', body: [
          'On the turn, the pot is {{pot|gbp}} and you each have {{stack2|gbp}}. Two streets are left.',
          { mb: [
            'Final pot:  {{pot|gbp}} + {{stack2|gbp}} + {{stack2|gbp}} = {{finalPot2}}',
            'Growth:  {{finalPot2}} ÷ {{pot|gbp}} = {{times2}} times',
            'Per street:  {{perStreet2}} × {{perStreet2}} = {{check2}}',
            'Turn:   {{c1}} into {{pot|gbp}}',
            'River:  {{c2}} into {{cPot2}}',
            'Total:  {{c1}} + {{c2}} = {{cTotal}}'
          ] },
          { pln: 'The pot must grow {{times2}} times in two streets, so each street triples it: bet the pot twice, {{c1}} and then {{c2}}.' }
        ] },
        { box: 'trap', tag: 'Trap question: is half pot always enough?', body: [
          'The pot is {{pot|gbp}} and you each have {{deep|gbp}}. You bet half the pot on all three streets and are called each time. Are you all-in?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> The three bets are {{b1}}, {{b2}} and {{b3}}: {{total3}} in all. You have {{left}} left over. With deeper stacks the fraction has to be bigger from the start.'
          ] } }
        ] },
        { wonder: {
          title: 'What if the numbers don\'t come out so neatly?',
          body: [
            'Usually they don\'t: the growth won\'t be a tidy number like {{times}} or {{times2}}, and finding what multiplies by itself to give it needs a root. The method is the same, and the tool at the end of this module does that step for any pot and stack.'
          ]
        } },
        { recap: [
          'Final pot = pot + both stacks; divide by the pot for the growth.',
          'Each street multiplies the pot by the same number: 1 + 2 × fraction.',
          'Here: half pot three times, {{b1}}, {{b2}}, {{b3}}.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        'Getting stacks in is one reason to choose a size. The other is how often each size gets called. On the last card with the best hand, a bet earns its size whenever it\'s called:',
        { box: 'example', tag: 'Worked example: three sizes on the river', body: [
          'The pot is {{riverPot|gbp}}. Assume your opponent calls a {{smallB|gbp}} bet {{callsSmall|pct0}} of the time, a {{midB|gbp}} bet {{callsMid|pct0}}, and a {{bigB|gbp}} bet {{callsBig|pct0}}.',
          { mb: [
            'Small:   {{callsSmall|pct0}} × {{smallB|gbp}} = {{evSmall}}',
            'Pot:     {{callsMid|pct0}} × {{midB|gbp}} = {{evMid}}',
            'Twice:   {{callsBig|pct0}} × {{bigB|gbp}} = {{evBig}}'
          ] },
          { pln: 'With these call rates the pot-sized bet earns most: {{evMid}} a time. The double-pot bet would need to be called {{bigNeeds}} of the time to match it.' }
        ] },
        { box: 'trap', tag: 'Trap question: is bigger always better with the best hand?', body: [
          'You have the best possible hand. Should you always make the biggest bet?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> A bet earns its size times how often it\'s called. Here the double-pot bet earns {{evBig}}, less than the pot-sized bet\'s {{evMid}}, because it is called so rarely. The answer depends on the call rates, and those are a judgement about your opponent.'
          ] } }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'The pot is {{qPot|gbp}} and you each have {{qStack|gbp}}. What is the stack-to-pot ratio?',
              verdict: '{{qSpr}}.',
              a: '{{qStack|gbp}} ÷ {{qPot|gbp}} = {{qSpr}}.',
              think: '"One and a half pots left to bet."'
            },
            {
              q: 'Same pot and stacks, two streets left. How many times must the pot grow for the stacks to go in?',
              verdict: '{{qTimes}} times.',
              a: '({{qPot|gbp}} + {{qStack|gbp}} + {{qStack|gbp}}) ÷ {{qPot|gbp}} = {{qFinal}} ÷ {{qPot|gbp}} = {{qTimes}}.',
              think: '"Pot plus both stacks, over the pot."'
            },
            {
              q: 'So what do you bet on each of the two streets?',
              assumes: ['sameShare', 'eachCalled'],
              verdict: '{{qB1}}, then {{qB2}}.',
              a: 'Growing {{qTimes}} times in two streets means doubling twice: half the pot each time. {{qB1}} into {{qPot|gbp}}, then {{qB2}} into {{qPot2}}.',
              think: '"Two times two is four, and half pot doubles."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'choosing a flop bet without looking at the stacks.', right: 'work out the growth needed first, then the fraction.' },
            { wrong: '"half pot each street gets it all in."', right: 'only when the pot needs to grow 8 times; with {{deep|gbp}} behind you\'d have {{left}} left.' },
            { wrong: 'forgetting the call adds to the pot too.', right: 'a called bet adds twice the bet.' },
            { wrong: 'always betting biggest with the best hand.', right: 'compare size × how often it\'s called.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'SPR = smaller stack ÷ pot',
            'New pot = pot × ({{whole}} + {{two}} × fraction)',
            'Growth = (pot + both stacks) ÷ pot',
            'Per street: the number that,',
            '  multiplied once per street,',
            '  gives the growth',
            'Fraction = (per street − {{whole}}) ÷ {{two}}',
            'Value bet earns size × call rate'
          ] }
        ] },
        { recap: [
          'A called bet multiplies the pot by 1 + 2 × fraction.',
          'The opening problem: half the pot on each street, {{b1}}, {{b2}}, {{b3}}.',
          'Between sizes, compare the bet times how often it\'s called.'
        ] }
      ]
    }
  ],

  tool: { name: 'sizing', intro: 'Type the pot, the smaller stack and the streets left; it finds the equal bet fraction that puts the stack in, and each street\'s bet.' },

  practice: [
    { q: 'The pot is {{pot|gbp}} and you each have {{stack|gbp}}. What is the stack-to-pot ratio?', answer: 'spr', explain: '{{stack|gbp}} ÷ {{pot|gbp}} = {{spr}}.' },
    { q: 'You bet half of a {{pot|gbp}} pot and are called. How big is the pot now, in pounds?', answer: 'afterHalf', explain: '{{pot|gbp}} + {{halfBet}} + {{halfBet}} = {{afterHalf}}.' },
    { q: 'You bet the whole of a {{pot|gbp}} pot and are called. How big is the pot now, in pounds?', answer: 'afterPot', explain: '{{pot|gbp}} + {{potBet}} + {{potBet}} = {{afterPot}}.' },
    { q: 'A called pot-sized bet multiplies the pot by what?', answer: 'perStreet2', explain: '1 + 2 × 1 = {{perStreet2}}.' },
    { q: 'Pot {{pot|gbp}}, stacks {{stack|gbp}}. If both stacks go in, how big is the final pot, in pounds?', answer: 'finalPot', explain: '{{pot|gbp}} + {{stack|gbp}} + {{stack|gbp}} = {{finalPot}}.' },
    { q: 'How many times bigger than {{pot|gbp}} is that final pot?', answer: 'times', explain: '{{finalPot}} ÷ {{pot|gbp}} = {{times}}.' },
    { q: 'Over three streets, which equal bet makes the pot grow {{times}} times?', assumes: ['eachCalled'], options: ['A quarter of the pot', 'Half the pot', 'The pot'], answer: 'Half the pot', explain: 'Half pot doubles the pot each street: {{perStreet}} × {{perStreet}} × {{perStreet}} = {{check3}}.' },
    { q: 'Betting half the pot each street from a {{pot|gbp}} pot, how much is the bet on the river, in pounds?', assumes: ['eachCalled'], answer: 'b3', explain: 'The pot is {{pot3}} by the river; half of it is {{b3}}.' },
    { q: 'Pot {{pot|gbp}}, stacks {{stack2|gbp}}, two streets left. How many times must the pot grow?', answer: 'times2', explain: '{{finalPot2}} ÷ {{pot|gbp}} = {{times2}}.' },
    { q: 'For that, which equal bet on both streets?', assumes: ['eachCalled'], options: ['Half the pot', 'The pot', 'Twice the pot'], answer: 'The pot', explain: 'A pot-sized bet triples the pot: {{perStreet2}} × {{perStreet2}} = {{check2}}.' },
    { q: 'Pot {{pot|gbp}}, stacks {{deep|gbp}}. You bet half the pot on three streets and are called each time. How much do you have left, in pounds?', answer: 'left', explain: 'You bet {{b1}} + {{b2}} + {{b3}} = {{total3}}, leaving {{left}}.' },
    { q: 'A {{midB|gbp}} bet is called {{callsMid|pct0}} of the time. What does it earn on average, in pounds?', assumes: ['lastCard', 'neverRaises', 'winWhenCalled'], answer: 'evMid', explain: '{{callsMid|pct0}} × {{midB|gbp}} = {{evMid}}.' },
    { q: 'A {{bigB|gbp}} bet is called {{callsBig|pct0}} of the time. What does it earn on average, in pounds?', assumes: ['lastCard', 'neverRaises', 'winWhenCalled'], answer: 'evBig', explain: '{{callsBig|pct0}} × {{bigB|gbp}} = {{evBig}}.' },
    { q: 'With those call rates, which bet earns more?', assumes: ['lastCard', 'neverRaises', 'winWhenCalled'], options: ['The pot-sized bet', 'The double-pot bet'], answer: 'The pot-sized bet', explain: '{{evMid}} beats {{evBig}}.' },
    { q: 'Pot {{qPot|gbp}}, stacks {{qStack|gbp}}, two streets left. What is the first bet with geometric sizing, in pounds?', assumes: ['eachCalled'], answer: 'qB1', explain: 'The pot must grow {{qTimes}} times: half pot twice. Half of {{qPot|gbp}} is {{qB1}}.' }
  ]
};
