/* Poker School, Module 15: Bluffing Frequency.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/poker/module-15/index.html; the format and the teaching standard are
 * in .claude/rules/lesson-standard.md.
 *
 * Builds on Module 9 (balanced bluff share, minimum defence) and Module 11
 * (counting combinations). Every number is arithmetic on the inputs. The fold
 * rates of the two example opponents (foldsOften, foldsRarely) are assumptions
 * for illustration, and the lesson says so. All bets are on the last card,
 * with a bluff that never wins if called.
 */
'use strict';

var inputs = {
  pot: 100, halfB: 50, potB: 100, overB: 200,
  value: 12, missed: 9, whole: 1, half: 2,
  foldsOften: 0.7, foldsRarely: 0.25,
  // Blockers: three spades on the board
  spades: 13, boardSpades: 3, yourSpade: 1,
  // Your turn and practice
  qPot: 80, qBet: 40, qValue: 15, qFold: 0.5
};

function alpha(bet) { return bet + ' / (pot + ' + bet + ')'; }
function share(bet) { return bet + ' / (pot + ' + bet + ' + ' + bet + ')'; }
function bluffs(bet) { return 'value * ' + bet + ' / (pot + ' + bet + ')'; }
function ev(rate, bet) { return rate + ' * pot - (1 - ' + rate + ') * ' + bet; }
var flushLeft = '(spades - boardSpades)';
var flushLeftYou = '(spades - boardSpades - yourSpade)';

var results = {
  // Break-even fold rate
  potAfterHalf: { is: 'pot + halfB', as: 'gbp' },
  potAfterPot: { is: 'pot + potB', as: 'gbp' },
  potAfterOver: { is: 'pot + overB', as: 'gbp' },
  alphaHalf: { is: alpha('halfB'), as: 'pct1' },
  alphaPot: { is: alpha('potB'), as: 'pct1' },
  alphaOver: { is: alpha('overB'), as: 'pct1' },
  // Against two opponents, pot-sized bluff
  stay: { is: '1 - foldsOften', as: 'pct0' },
  stayRarely: { is: '1 - foldsRarely', as: 'pct0' },
  winOften: { is: 'foldsOften * pot', as: 'gbpAbs', sign: 'positive' },
  loseOften: { is: '(1 - foldsOften) * potB', as: 'gbpAbs', sign: 'positive' },
  evOften: { is: ev('foldsOften', 'potB'), as: 'gbpSigned', sign: 'positive' },
  winRarely: { is: 'foldsRarely * pot', as: 'gbpAbs', sign: 'positive' },
  loseRarely: { is: '(1 - foldsRarely) * potB', as: 'gbpAbs', sign: 'positive' },
  evRarely: { is: ev('foldsRarely', 'potB'), as: 'gbpSigned', sign: 'negative' },
  // Balanced bluffs for a count of value hands
  shareHalf: { is: share('halfB'), as: 'pct1' },
  sharePot: { is: share('potB'), as: 'pct1' },
  shareOver: { is: share('overB'), as: 'pct1' },
  bluffsHalf: { is: bluffs('halfB'), as: 'int' },
  bluffsPot: { is: bluffs('potB'), as: 'int' },
  bluffsOver: { is: bluffs('overB'), as: 'int' },
  betsPot: { is: 'value + ' + bluffs('potB'), as: 'int' },
  checkShare: { is: bluffs('potB') + ' / (value + ' + bluffs('potB') + ')', as: 'pct1' },
  giveUp: { is: 'missed - ' + bluffs('potB'), as: 'int' },
  shortOver: { is: bluffs('overB') + ' - missed', as: 'int' },
  // Blockers
  flushLeft: { is: flushLeft, as: 'int' },
  flushLeftYou: { is: flushLeftYou, as: 'int' },
  flushes: { is: flushLeft + ' * (' + flushLeft + ' - 1) / half', as: 'int' },
  flushesYou: { is: flushLeftYou + ' * (' + flushLeftYou + ' - 1) / half', as: 'int' },
  blocked: { is: flushLeft + ' * (' + flushLeft + ' - 1) / half - ' + flushLeftYou + ' * (' + flushLeftYou + ' - 1) / half', as: 'int' },
  blockedShare: { is: '(' + flushLeft + ' * (' + flushLeft + ' - 1) / half - ' + flushLeftYou + ' * (' + flushLeftYou + ' - 1) / half) / (' + flushLeft + ' * (' + flushLeft + ' - 1) / half)', as: 'pct0' },
  // Your turn and practice
  qAfter: { is: 'qPot + qBet', as: 'gbp' },
  qAlpha: { is: 'qBet / (qPot + qBet)', as: 'pct1' },
  qBluffs: { is: 'qValue * qBet / (qPot + qBet)', as: 'int' },
  qEv: { is: 'qFold * qPot - (1 - qFold) * qBet', as: 'gbpSigned' },
  qCall: { is: 'whole - qFold', as: 'pct0' },
  qShare: { is: 'qBet / (qPot + qBet + qBet)', as: 'pct1' }
};

module.exports = {
  course: 'poker',
  module: 15,
  title: 'Bluffing frequency',
  sub: 'How often a bluff must work, how many bluffs a bet size allows, and which hands to bluff with.',
  description: 'Bluffing worked out: the fold rate a bluff needs for any bet size, how many bluffs balance your value bets, and choosing bluffs by the cards they block.',
  next: 'Next: Module 16, planning bet sizes across the flop, turn and river.',

  inputs: inputs,
  results: results,

  hands: {},

  problem: [
    'Last card dealt, {{pot|gbp}} in the middle, and it\'s your turn to bet. Looking at every hand you could hold here, {{value}} combinations are strong enough to bet for value, and {{missed}} are draws that missed and can only win by bluffing.',
    'You\'re going to bet the pot. Your opponent is a good player you have no read on, so you want a mix of bets they can\'t take advantage of.',
    'Do you bluff with all {{missed}} missed draws, none of them, or some? If some, how many? (It\'s worked out in section 2.)'
  ],
  one: 'The bet size fixes two numbers: how often a bluff must work to pay, and how many bluffs you can add to your value bets before calling you becomes profitable.',
  outcomes: [
    'Work out the fold rate a bluff needs for any bet size.',
    'Work out what a bluff is worth against a given fold rate.',
    'Turn a count of value hands into a count of bluffs.',
    'Choose which hands to bluff with by the cards they block.'
  ],
  why: '"Bluff more" and "bluff less" are both useless advice. The numbers tell you how many, with which hands, and when not to bother.',

  sections: [
    {
      title: 'When a bluff pays',
      body: [
        { term: '<dfn>A pure bluff</dfn>: a bet with a hand that can\'t win if it\'s called. On the last card, every bluff is a pure bluff.' },
        'A bluff risks the bet to win the pot. It breaks even when the folds pay for the calls:',
        { mb: [
          'Break-even fold rate',
          '  = bet ÷ (pot + bet)',
          'Half pot:   {{halfB|gbp}} ÷ {{potAfterHalf}} = {{alphaHalf}}',
          'Pot:        {{potB|gbp}} ÷ {{potAfterPot}} = {{alphaPot}}',
          'Twice pot:  {{overB|gbp}} ÷ {{potAfterOver}} = {{alphaOver}}'
        ] },
        { pln: 'A pot-sized bluff must work half the time to break even. A half-pot bluff only needs one fold in three; a double-pot bluff needs two in three.' },
        { box: 'example', tag: 'Worked example: two opponents', body: [
          'Assume one opponent folds {{foldsOften|pct0}} of the time to a pot-sized bet on the last card, and another only {{foldsRarely|pct0}}. You bluff {{potB|gbp}} into {{pot|gbp}}:',
          { mb: [
            'Folds {{foldsOften|pct0}}:',
            '  {{foldsOften|pct0}} × {{pot|gbp}} − {{stay}} × {{potB|gbp}}',
            '  = {{evOften}}',
            'Folds {{foldsRarely|pct0}}:',
            '  {{foldsRarely|pct0}} × {{pot|gbp}} − {{stayRarely}} × {{potB|gbp}}',
            '  = {{evRarely}}'
          ] },
          { pln: 'The same bluff makes {{evOften|gbpAbs}} a time against the first player and loses {{evRarely|gbpAbs}} a time against the second. Against a player who rarely folds, the right number of bluffs is none.' }
        ] },
        { recap: [
          'A bluff breaks even when they fold bet ÷ (pot + bet) of the time.',
          'Bigger bets need more folds: {{alphaHalf}}, {{alphaPot}}, {{alphaOver}}.',
          'If you know their fold rate, work out the bluff\'s value and follow it.'
        ] }
      ]
    },
    {
      title: 'How many bluffs',
      body: [
        'When you don\'t know their fold rate, use the balanced share from Module 9: bluffs should be bet ÷ (pot + bet + bet) of your bets, so a caller gains nothing. For a count of value hands, that works out as:',
        { mb: [
          'Bluffs = value hands',
          '  × bet ÷ (pot + bet)',
          'Pot bet:  {{value}} × {{potB|gbp}} ÷ {{potAfterPot}}',
          '  = {{bluffsPot}}'
        ] },
        { pln: 'With {{value}} value combinations and a pot-sized bet, bluff with {{bluffsPot}} combinations: one bluff for every two value bets.' },
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Value bets:  {{value}}',
            'Bluffs:      {{bluffsPot}}',
            'All bets:    {{value}} + {{bluffsPot}} = {{betsPot}}',
            'Check:  {{bluffsPot}} ÷ {{betsPot}} = {{checkShare}}',
            'Missed draws given up:',
            '  = {{missed}} − {{bluffsPot}} = <span class="hl">{{giveUp}}</span>'
          ] },
          { pln: 'Bluff with {{bluffsPot}} of your {{missed}} missed draws and give up with the other {{giveUp}}. Then {{checkShare}} of your bets are bluffs, exactly what a pot-sized bet allows.' }
        ] },
        { box: 'think', body: [
          '"How many value hands do I have? What does my bet size allow per value hand? That many bluffs, no more. The rest of my missed draws check and lose."'
        ] },
        'The bet size changes the answer:',
        { table: {
          head: ['Bet', 'Bluff share', 'Bluffs for {{value}} value hands'],
          numeric: [1, 2],
          rows: [
            ['Half pot ({{halfB|gbp}})', '{{shareHalf}}', '{{bluffsHalf}}'],
            ['Pot ({{potB|gbp}})', '{{sharePot}}', '{{bluffsPot}}'],
            ['Twice pot ({{overB|gbp}})', '{{shareOver}}', '{{bluffsOver}}']
          ]
        } },
        { pln: 'The bigger the bet, the more bluffs it carries. A double-pot bet would use {{bluffsOver}} of your {{missed}} missed draws; a half-pot bet only {{bluffsHalf}}.' },
        { box: 'trap', tag: 'Trap question: bluff them all?', body: [
          'You have {{missed}} missed draws and none can win by checking. Why not bluff with all {{missed}}?',
          { details: { summary: 'Show the answer', body: [
            '<strong>Because a good opponent then profits by always calling.</strong> With {{missed}} bluffs to {{value}} value hands, far more than {{sharePot}} of your pot-sized bets would be bluffs, and a caller needs only {{sharePot}}. The extra bluffs lose more than giving up does.'
          ] } }
        ] },
        { recap: [
          'Balanced bluffs = value hands × bet ÷ (pot + bet).',
          'Pot-sized bet, {{value}} value hands: {{bluffsPot}} bluffs.',
          'Bigger bets carry more bluffs; any left over should give up.'
        ] }
      ]
    },
    {
      title: 'Which hands to bluff with',
      body: [
        'If you bluff with {{bluffsPot}} missed draws out of {{missed}}, which {{bluffsPot}}? Module 11 has the answer: the ones holding a blocker, a card your opponent\'s calling hands need.',
        { box: 'example', tag: 'Worked example: holding the ace of spades', body: [
          { felt: { rows: [[{ label: 'Board', cards: ['Ks', '9s', '4s', '7d', '2c'] }]] } },
          'Three spades are on the board, so any two spades make a flush. Count your opponent\'s possible flushes, first if you hold no spade, then if you hold [[As]]:',
          { mb: [
            'Spades left:  {{spades}} − {{boardSpades}} = {{flushLeft}}',
            'Flushes:  {{flushLeft}} × ({{flushLeft}} − {{whole}}) ÷ {{half}} = {{flushes}}',
            'Holding one spade:  {{flushLeftYou}} left',
            'Flushes:  {{flushLeftYou}} × ({{flushLeftYou}} − {{whole}}) ÷ {{half}} = {{flushesYou}}',
            'Removed:  {{flushes}} − {{flushesYou}} = {{blocked}}'
          ] },
          { pln: 'Holding one spade removes {{blocked}} of their {{flushes}} flushes, {{blockedShare}} of them. Holding the ace removes the best ones: every ace-high flush, the hands that never fold.' }
        ] },
        { why: 'a bluff works when they fold. A blocker takes calling hands out of their range, so they fold more often to exactly the same bet.' },
        { wonder: {
          title: 'Shouldn\'t I bluff with my worst hands?',
          body: [
            'On the last card every missed draw is equally worthless at showdown, so "worst" doesn\'t help you choose. What differs is what each hand tells you about theirs. Bluff with the hands that block their calls, and give up with the hands that block their folds.'
          ]
        } },
        { recap: [
          'Choose bluffs that hold cards their calling hands need.',
          'One spade in your hand removes {{blocked}} of {{flushes}} possible flushes.',
          'Give up with the bluffs that block nothing.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        'Two different questions have come up, and they have different answers:',
        { table: {
          head: ['What you know', 'How many bluffs'],
          rows: [
            ['Nothing about this opponent', 'The balanced number: {{bluffsPot}} for {{value}} value hands at a pot-sized bet'],
            ['They fold more than {{alphaPot}} to a pot bet', 'More: every bluff makes money'],
            ['They fold less than {{alphaPot}} to a pot bet', 'Fewer, down to none']
          ]
        } },
        { pln: 'Balance is the answer when you have no read. With a read you trust, the fold rate decides.' },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'You bluff {{qBet|gbp}} into {{qPot|gbp}}. How often must they fold for it to break even?',
              assumes: ['loseWhenCalled'],
              verdict: '{{qAlpha}}.',
              a: '{{qBet|gbp}} ÷ ({{qPot|gbp}} + {{qBet|gbp}}) = {{qBet|gbp}} ÷ {{qAfter}} = {{qAlpha}}.',
              think: '"Half pot: I risk one to win two, so one fold in three."'
            },
            {
              q: 'You have {{qValue}} value combinations and bet {{qBet|gbp}} into {{qPot|gbp}}. How many bluffs balance them?',
              assumes: ['lastCard', 'polarised'],
              verdict: '{{qBluffs}}.',
              a: '{{qValue}} × {{qBet|gbp}} ÷ {{qAfter}} = {{qBluffs}}.',
              think: '"Half pot allows one bluff for every three value hands."'
            },
            {
              q: 'They fold {{qFold|pct0}} of the time to that bet. What is each bluff worth?',
              assumes: ['loseWhenCalled'],
              verdict: '{{qEv}}.',
              a: '{{qFold|pct0}} × {{qPot|gbp}} − {{qCall|pct0}} × {{qBet|gbp}} = {{qEv}}.',
              think: '"They fold more than a third, so it should be a profit."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'bluffing with every missed draw.', right: 'the bet size sets how many: value hands × bet ÷ (pot + bet).' },
            { wrong: 'bluffing a player who rarely folds "to stay balanced".', right: 'balance is for unknown opponents; against this one, don\'t bluff.' },
            { wrong: 'thinking a small bluff is safer.', right: 'it needs fewer folds, but gets fewer too: compare fold rates.' },
            { wrong: 'choosing bluffs at random.', right: 'pick the hands that block their calling hands.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Break-even folds = bet ÷ (pot + bet)',
            'Bluff value = folds × pot',
            '  − calls × bet',
            'Balanced bluff share',
            '  = bet ÷ (pot + bet + bet)',
            'Bluffs = value hands',
            '  × bet ÷ (pot + bet)',
            'Bluff with blockers; give up the rest'
          ] }
        ] },
        { recap: [
          'A bluff needs bet ÷ (pot + bet) folds to break even.',
          'The opening problem: bluff {{bluffsPot}} of the {{missed}}, give up {{giveUp}}.',
          'No read: balance. A trusted read: follow the fold rate.'
        ] }
      ]
    }
  ],

  tool: { name: 'bluff', intro: 'Type the pot and your bet; it shows the fold rate a bluff needs and how many bluffs balance your value bets, as in sections 1 and 2.' },

  practice: [
    { q: 'You bluff {{potB|gbp}} into {{pot|gbp}}. How often must they fold for the bluff to break even?', assumes: ['loseWhenCalled'], answer: 'alphaPot', explain: '{{potB|gbp}} ÷ {{potAfterPot}} = {{alphaPot}}.' },
    { q: 'You bluff {{halfB|gbp}} into {{pot|gbp}}. How often must they fold?', assumes: ['loseWhenCalled'], answer: 'alphaHalf', explain: '{{halfB|gbp}} ÷ {{potAfterHalf}} = {{alphaHalf}}.' },
    { q: 'You bluff {{overB|gbp}} into {{pot|gbp}}. How often must they fold?', assumes: ['loseWhenCalled'], answer: 'alphaOver', explain: '{{overB|gbp}} ÷ {{potAfterOver}} = {{alphaOver}}.' },
    { q: 'They fold {{foldsOften|pct0}} of the time to a {{potB|gbp}} bluff into {{pot|gbp}}. What is each bluff worth, in pounds?', assumes: ['loseWhenCalled'], answer: 'evOften', explain: '{{foldsOften|pct0}} × {{pot|gbp}} − {{stay}} × {{potB|gbp}} = {{evOften}}.' },
    { q: 'They fold only {{foldsRarely|pct0}} of the time to the same bluff. What is each bluff worth, in pounds?', assumes: ['loseWhenCalled'], answer: 'evRarely', explain: '{{foldsRarely|pct0}} × {{pot|gbp}} − {{stayRarely}} × {{potB|gbp}} = {{evRarely}}.' },
    { q: 'Against the player who folds {{foldsRarely|pct0}}, how many of your missed draws should you bluff with?', assumes: ['loseWhenCalled'], options: ['All of them', 'The balanced number', 'None'], answer: 'None', explain: 'Each bluff loses {{evRarely|gbpAbs}} on average. Balance is for opponents you can\'t read.' },
    { q: 'For a pot-sized bet, what share of your bets should be bluffs to be balanced?', assumes: ['lastCard', 'polarised'], answer: 'sharePot', explain: '{{potB|gbp}} ÷ ({{pot|gbp}} + {{potB|gbp}} + {{potB|gbp}}) = {{sharePot}}.' },
    { q: 'You have {{value}} value combinations and bet the pot. How many bluff combinations balance them?', assumes: ['lastCard', 'polarised'], answer: 'bluffsPot', explain: '{{value}} × {{potB|gbp}} ÷ {{potAfterPot}} = {{bluffsPot}}.' },
    { q: 'The same {{value}} value combinations, betting half the pot ({{halfB|gbp}} into {{pot|gbp}}). How many bluffs?', assumes: ['lastCard', 'polarised'], answer: 'bluffsHalf', explain: '{{value}} × {{halfB|gbp}} ÷ {{potAfterHalf}} = {{bluffsHalf}}.' },
    { q: 'The same {{value}} value combinations, betting twice the pot. How many bluffs?', assumes: ['lastCard', 'polarised'], answer: 'bluffsOver', explain: '{{value}} × {{overB|gbp}} ÷ {{potAfterOver}} = {{bluffsOver}}.' },
    { q: 'Which bet size lets you bluff with the most hands while staying balanced?', assumes: ['lastCard', 'polarised'], options: ['Half pot', 'Pot', 'Twice pot'], answer: 'Twice pot', explain: 'Bluff share grows with the bet: {{shareHalf}}, {{sharePot}}, {{shareOver}}.' },
    { q: 'Three spades are on the board. With no spade in your hand, how many flush combinations can your opponent hold?', answer: 'flushes', explain: '{{flushLeft}} spades left: {{flushLeft}} × ({{flushLeft}} − 1) ÷ 2 = {{flushes}}.' },
    { q: 'You hold one spade. How many flush combinations can they hold now?', answer: 'flushesYou', explain: '{{flushLeftYou}} spades left: {{flushLeftYou}} × ({{flushLeftYou}} − 1) ÷ 2 = {{flushesYou}}.' },
    { q: 'The board is K♠ 9♠ 4♠ 7♦ 2♣. You can bluff with one of two hands. Which is the better bluff?', options: ['A♠ 5♦', '8♦ 6♦'], answer: 'A♠ 5♦', explain: 'The ace of spades removes every ace-high flush from their hands, so they fold more often.' },
    { q: 'You have {{qValue}} value combinations and bet {{qBet|gbp}} into {{qPot|gbp}}. How many bluffs balance them?', assumes: ['lastCard', 'polarised'], answer: 'qBluffs', explain: '{{qValue}} × {{qBet|gbp}} ÷ {{qAfter}} = {{qBluffs}}.' }
  ]
};
