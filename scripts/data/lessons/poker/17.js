/* Poker School, Module 17: Exploitative Maths.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/poker/module-17/index.html; the format and the teaching standard are
 * in .claude/rules/lesson-standard.md.
 *
 * Bayes' rule with counts, then what an opponent's mistake is worth. Every
 * number is arithmetic on the inputs. How often the example opponents hold a
 * strong hand, bet, fold or call are assumptions for illustration, and the
 * lesson says so each time. All bets are on the last card, against one
 * opponent, with a calling hand that beats only a bluff.
 */
'use strict';

var inputs = {
  rivers: 1000, strongShare: 0.3, betStrong: 0.85, betWeak: 0.2,
  pot: 100, bet: 100, whole: 1,
  // A second opponent who rarely bluffs
  betWeakTight: 0.1,
  // What a mistake is worth: fold rates against a pot-sized bet
  foldsBalanced: 0.5, foldsTooMuch: 0.6, foldsTooLittle: 0.35,
  // Your turn
  qStrong: 0.5, qBetStrong: 0.8, qBetWeak: 0.4, qRivers: 100
};

var strong = 'rivers * strongShare';
var weak = 'rivers * (whole - strongShare)';
var valueBets = '(' + strong + ' * betStrong)';
var bluffs = '(' + weak + ' * betWeak)';
var share = bluffs + ' / (' + valueBets + ' + ' + bluffs + ')';
var bluffsTight = '(' + weak + ' * betWeakTight)';
var shareTight = bluffsTight + ' / (' + valueBets + ' + ' + bluffsTight + ')';
var need = 'bet / (pot + bet + bet)';
function callEv(s) { return '(' + s + ') * (pot + bet) - (whole - (' + s + ')) * bet'; }
function bluffEv(f) { return f + ' * pot - (whole - ' + f + ') * bet'; }
var qValue = '(qRivers * qStrong * qBetStrong)', qBluffs = '(qRivers * (whole - qStrong) * qBetWeak)';

var results = {
  weakShare: { is: 'whole - strongShare', as: 'pct0' },
  strong: { is: strong, as: 'count' },
  weak: { is: weak, as: 'count' },
  valueBets: { is: valueBets, as: 'count' },
  bluffs: { is: bluffs, as: 'count' },
  allBets: { is: valueBets + ' + ' + bluffs, as: 'count' },
  share: { is: share, as: 'pct1' },
  need: { is: need, as: 'pct1' },
  cmp: { is: share + ' > ' + need, as: 'cmp' },
  verdict: { is: share + ' > ' + need, as: 'callFold' },
  win: { is: 'pot + bet', as: 'gbp' },
  valueShare: { is: 'whole - (' + share + ')', as: 'pct1' },
  callEv: { is: callEv(share), as: 'gbpSigned', sign: 'positive' },
  // The tight opponent
  bluffsTight: { is: bluffsTight, as: 'count' },
  allBetsTight: { is: valueBets + ' + ' + bluffsTight, as: 'count' },
  shareTight: { is: shareTight, as: 'pct1' },
  cmpTight: { is: shareTight + ' > ' + need, as: 'cmp' },
  verdictTight: { is: shareTight + ' > ' + need, as: 'callFold' },
  valueShareTight: { is: 'whole - (' + shareTight + ')', as: 'pct1' },
  callEvTight: { is: callEv(shareTight), as: 'gbpSigned', sign: 'negative' },
  // What a mistake is worth
  staysBalanced: { is: 'whole - foldsBalanced', as: 'pct0' },
  staysTooMuch: { is: 'whole - foldsTooMuch', as: 'pct0' },
  callsTooMuch: { is: 'whole - foldsTooLittle', as: 'pct0' },
  bluffBalanced: { is: bluffEv('foldsBalanced'), as: 'gbpSigned' },
  bluffVsFolder: { is: bluffEv('foldsTooMuch'), as: 'gbpSigned', sign: 'positive' },
  bluffVsCaller: { is: bluffEv('foldsTooLittle'), as: 'gbpSigned', sign: 'negative' },
  valueBalanced: { is: '(whole - foldsBalanced) * bet', as: 'gbpAbs', sign: 'positive' },
  valueVsCaller: { is: '(whole - foldsTooLittle) * bet', as: 'gbpAbs', sign: 'positive' },
  valueVsFolder: { is: '(whole - foldsTooMuch) * bet', as: 'gbpAbs', sign: 'positive' },
  valueExtra: { is: '(whole - foldsTooLittle) * bet - (whole - foldsBalanced) * bet', as: 'gbpAbs', sign: 'positive' },
  // Your turn
  qValue: { is: qValue, as: 'count' },
  qBluffs: { is: qBluffs, as: 'count' },
  qAll: { is: qValue + ' + ' + qBluffs, as: 'count' },
  qShare: { is: qBluffs + ' / (' + qValue + ' + ' + qBluffs + ')', as: 'pct1' },
  qWeak: { is: 'qRivers * (whole - qStrong)', as: 'count' },
  qStrongN: { is: 'qRivers * qStrong', as: 'count' }
};

module.exports = {
  course: 'poker',
  module: 17,
  title: 'Exploitative maths',
  sub: 'Turning what you\'ve seen an opponent do into a number, and the number into a decision.',
  description: 'Exploitative poker maths: Bayes\' rule worked with counts to find how often a bet is a bluff, and what an opponent\'s folding or calling mistake is worth.',
  next: 'Next: Module 18, how big a bankroll a winning player needs, and the Kelly criterion.',

  inputs: inputs,
  results: results,

  hands: {},

  problem: [
    'Last card dealt, {{pot|gbp}} in the middle. Your opponent bets {{bet|gbp}}, and your hand beats only a bluff.',
    'You\'ve watched this player for hours. Assume that by the last card they hold a strong hand {{strongShare|pct0}} of the time and nothing {{weakShare}} of the time. With a strong hand they bet {{betStrong|pct0}} of the time. With nothing they bet only {{betWeak|pct0}} of the time: they mostly give up.',
    'So this is a player who usually doesn\'t bluff when they\'ve missed. Fold? (It\'s worked out in section 2.)'
  ],
  one: 'A bet is evidence: count how often each kind of hand makes that bet, and the share that are bluffs tells you whether to call.',
  outcomes: [
    'Work out how often a bet is a bluff from how an opponent plays strong and weak hands.',
    'Turn that share into a call or a fold, and into pounds.',
    'Work out what an opponent\'s folding or calling mistake is worth.',
    'Explain the risk in leaving balanced play.'
  ],
  why: 'Module 9\'s balanced play can\'t be beaten, but it wins nothing extra from a player who makes mistakes. Most of your profit comes from players who do.',

  sections: [
    {
      title: 'What a bet tells you',
      body: [
        { term: '<dfn>Bayes\' rule</dfn>: a way to update a share when new evidence arrives. Count how often each possibility produces the evidence, then take each one\'s share of the total.' },
        { box: 'met', body: [
          'A smoke alarm goes off. Fires nearly always set it off, and burnt toast only sometimes does. But toast is burnt far more often than houses catch fire, so most alarms are toast. Where the analogy stops: at the table you have to estimate how often your opponent holds each kind of hand; nobody gives you the numbers.'
        ] },
        'The easiest way to use it is to imagine many hands and count. Take {{rivers|count}} times this opponent reaches the last card:',
        { mb: [
          'Strong:  {{strongShare|pct0}} of {{rivers|count}} = {{strong}}',
          'Nothing: {{weakShare}} of {{rivers|count}} = {{weak}}',
          'Strong and bets:  {{betStrong|pct0}} of {{strong}} = {{valueBets}}',
          'Nothing and bets: {{betWeak|pct0}} of {{weak}} = {{bluffs}}',
          'All bets:  {{valueBets}} + {{bluffs}} = {{allBets}}'
        ] },
        { pln: 'They bet {{allBets}} times in {{rivers|count}}. Of those bets, {{valueBets}} are strong hands and {{bluffs}} are bluffs.' },
        { recap: [
          'Imagine many hands and count how often each kind of hand bets.',
          'Here: {{valueBets}} value bets and {{bluffs}} bluffs in {{allBets}} bets.',
          'How often they hold nothing matters as much as how often they bet with it.'
        ] }
      ]
    },
    {
      title: 'From the count to the call',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          'Of the bets, what share are bluffs? And what share does a pot-sized bet need (Module 9)?',
          { mb: [
            'Bluff share:  {{bluffs}} ÷ {{allBets}} = {{share}}',
            'Need:  {{bet|gbp}} ÷ ({{pot|gbp}} + {{bet|gbp}} + {{bet|gbp}})',
            '  = {{need}}',
            '{{share}} {{cmp}} {{need}}  →  <span class="hl">{{verdict}}</span>'
          ] },
          { pln: 'They bluff with nothing only {{betWeak|pct0}} of the time, but they hold nothing so often that {{share}} of their bets are still bluffs. That beats the {{need}} a call needs.' },
          { mb: [
            'Calling, per bet they make:',
            '  = ({{bluffs}} × {{win}} − {{valueBets}} × {{bet|gbp}}) ÷ {{allBets}}',
            '  = {{callEv}}'
          ] },
          { pln: 'You win {{win}} from each of the {{bluffs}} bluffs and lose {{bet|gbp}} to each of the {{valueBets}} strong hands. Calling makes about {{callEv|gbpAbs}} a time: a small profit, but folding gives it away.' }
        ] },
        { box: 'think', body: [
          '"How often do they get here with a strong hand, and with nothing? How often does each one bet? Bluffs over all bets, against the price I\'m being offered."'
        ] },
        { box: 'example', tag: 'Worked example: a player who bluffs half as often', body: [
          'Now assume a different opponent, the same in every way except that they bet with nothing only {{betWeakTight|pct0}} of the time.',
          { mb: [
            'Bluffs:  {{betWeakTight|pct0}} of {{weak}} = {{bluffsTight}}',
            'All bets:  {{valueBets}} + {{bluffsTight}} = {{allBetsTight}}',
            'Bluff share:  {{bluffsTight}} ÷ {{allBetsTight}} = {{shareTight}}',
            '{{shareTight}} {{cmpTight}} {{need}}  →  <span class="hl">{{verdictTight}}</span>',
            'Calling, per bet they make:',
            '  = ({{bluffsTight}} × {{win}} − {{valueBets}} × {{bet|gbp}}) ÷ {{allBetsTight}}',
            '  = {{callEvTight}}'
          ] },
          { pln: 'Against this player only {{shareTight}} of bets are bluffs, and calling loses about {{callEvTight|gbpAbs}} a time. One number changed, and the answer flipped from call to fold.' }
        ] },
        { box: 'trap', tag: 'Trap question: they bluff a fifth of the time, so fold?', body: [
          '"They only bluff {{betWeak|pct0}} of the time, and I need {{need}}. Fold." What\'s wrong with that?',
          { details: { summary: 'Show the answer', body: [
            '<strong>It mixes up two different shares.</strong> {{betWeak|pct0}} is how often they bet when they hold nothing. What you need is how often they hold nothing when they bet: {{share}}. The second depends on how often they hold nothing in the first place.'
          ] } }
        ] },
        { recap: [
          'Bluff share = bluffs ÷ all bets, from the count.',
          'Compare it with bet ÷ (pot + bet + bet).',
          'First opponent: {{share}}, call. Second: {{shareTight}}, fold.'
        ] }
      ]
    },
    {
      title: 'What a mistake is worth',
      body: [
        { term: '<dfn>A leak</dfn>: something a player does too often or not often enough, compared with balanced play.' },
        'Module 9 showed that against a pot-sized bet, a balanced player continues half the time, and then your bluffs break even. Assume one opponent folds {{foldsTooMuch|pct0}} of the time instead, and another only {{foldsTooLittle|pct0}}. You bluff {{bet|gbp}} into {{pot|gbp}}:',
        { mb: [
          'Balanced: {{foldsBalanced|pct0}} × {{pot|gbp}} − {{staysBalanced}} × {{bet|gbp}}',
          '  = {{bluffBalanced}}',
          'Folds {{foldsTooMuch|pct0}}: {{foldsTooMuch|pct0}} × {{pot|gbp}} − {{staysTooMuch}} × {{bet|gbp}}',
          '  = {{bluffVsFolder}}',
          'Folds {{foldsTooLittle|pct0}}: {{foldsTooLittle|pct0}} × {{pot|gbp}} − {{callsTooMuch}} × {{bet|gbp}}',
          '  = {{bluffVsCaller}}'
        ] },
        { pln: 'Ten points of extra folding turns a break-even bluff into {{bluffVsFolder|gbpAbs}} profit a time. Against the player who calls too much, the same bluff loses {{bluffVsCaller|gbpAbs}}.' },
        'The player who calls too much pays you another way. Bet {{bet|gbp}} with the best hand:',
        { mb: [
          'Balanced caller: {{staysBalanced}} × {{bet|gbp}} = {{valueBalanced}}',
          'Calls {{callsTooMuch}}:  {{callsTooMuch}} × {{bet|gbp}} = {{valueVsCaller}}',
          'Extra:  {{valueVsCaller}} − {{valueBalanced}} = {{valueExtra}}'
        ] },
        { pln: 'Every value bet earns {{valueExtra}} more against the player who calls too much. Their leak costs them on your good hands, not your bluffs.' },
        { table: {
          head: ['Their leak', 'Your adjustment'],
          rows: [
            ['Folds too much', 'Bluff more'],
            ['Calls too much', 'Stop bluffing; bet more hands for value'],
            ['Bluffs too much', 'Call more, as in section 2'],
            ['Rarely bluffs', 'Fold more to their bets']
          ]
        } },
        { pln: 'The adjustment is always the opposite of the mistake.' },
        { recap: [
          'Measure a leak against balance: half, for a pot-sized bet.',
          'Folding {{foldsTooMuch|pct0}} makes each bluff worth {{bluffVsFolder}}.',
          'Calling {{callsTooMuch}} makes each value bet worth {{valueExtra}} more, and each bluff {{bluffVsCaller}}.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        'Exploiting has a cost: it makes you predictable too. If you never bluff the player who calls too much, your bets there are always strong hands, and anyone watching can see it.',
        { wonder: {
          title: 'How many hands before I can trust a read?',
          body: [
            'More than most players think. A player who folds half the time, as a balanced player does against a pot-sized bet, folds three times running one time in eight by chance alone. Until you have seen far more than a handful, lean a little, not all the way: bluff somewhat more against the suspected folder, not every time.'
          ]
        } },
        { box: 'trap', tag: 'Trap question: is the read all that matters?', body: [
          'A player you know calls too much bets the pot into you. Does "they call too much" tell you whether to call them?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> How they respond to your bets and how they choose their own bets are different habits. To call, you need the share of their bets that are bluffs, as in section 2. A player can call too much and still almost never bluff.'
          ] } }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'Assume an opponent reaches the last card with a strong hand {{qStrong|pct0}} of the time and nothing the rest. They bet {{qBetStrong|pct0}} of strong hands and {{qBetWeak|pct0}} of nothing. In {{qRivers}} hands, how many bets are bluffs?',
              verdict: '{{qBluffs}}.',
              a: '{{qWeak}} hands with nothing, {{qBetWeak|pct0}} of them bet: {{qBluffs}}.',
              think: '"Half of a hundred hold nothing; four in ten of those bet."'
            },
            {
              q: 'What share of that opponent\'s bets are bluffs?',
              verdict: '{{qShare}}.',
              a: 'Value bets: {{qBetStrong|pct0}} of {{qStrongN}} = {{qValue}}. {{qBluffs}} ÷ ({{qValue}} + {{qBluffs}}) = {{qBluffs}} ÷ {{qAll}} = {{qShare}}.',
              think: '"Twenty bluffs in sixty bets: a third."'
            },
            {
              q: 'Your opponent folds {{foldsTooMuch|pct0}} of the time to a {{bet|gbp}} bet into {{pot|gbp}}. What is a bluff worth?',
              assumes: ['loseWhenCalled'],
              verdict: '{{bluffVsFolder}}.',
              a: '{{foldsTooMuch|pct0}} × {{pot|gbp}} − {{staysTooMuch}} × {{bet|gbp}} = {{bluffVsFolder}}.',
              think: '"Win the pot six times in ten, lose the bet four times in ten."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: '"they rarely bluff when they miss, so their bets are rarely bluffs."', right: 'count: it depends on how often they miss.' },
            { wrong: 'bluffing a player who calls too much.', right: 'stop bluffing them and bet more hands for value.' },
            { wrong: 'acting on a read from a handful of hands.', right: 'lean a little until you have more evidence.' },
            { wrong: 'using one read for everything a player does.', right: 'how they call and how they bet are separate habits.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Value bets = strong × how often',
            '  strong hands bet',
            'Bluffs = nothing × how often',
            '  nothing bets',
            'Bluff share = bluffs ÷ all bets',
            'Call when bluff share',
            '  > bet ÷ (pot + bet + bet)',
            'Leak: do the opposite of it'
          ] }
        ] },
        { recap: [
          'A bet is evidence; count what makes it.',
          'The opening problem: {{share}} of bets are bluffs, {{need}} needed, so call.',
          'Exploit a leak by doing the opposite, and no further than your evidence supports.'
        ] }
      ]
    }
  ],

  tool: { name: 'reads', intro: 'Type how often an opponent holds a strong hand and how often they bet with each kind of hand; it counts the bluffs among their bets and prices the call, as in sections 1 and 2.' },

  practice: [
    { q: 'An opponent holds a strong hand {{strongShare|pct0}} of the time by the last card. In {{rivers|count}} hands, how many times do they hold nothing?', answer: 'weak', explain: '{{weakShare}} of {{rivers|count}} = {{weak}}.' },
    { q: 'They bet {{betStrong|pct0}} of their {{strong}} strong hands. How many value bets is that?', answer: 'valueBets', explain: '{{betStrong|pct0}} of {{strong}} = {{valueBets}}.' },
    { q: 'They bet {{betWeak|pct0}} of the {{weak}} times they hold nothing. How many bluffs is that?', answer: 'bluffs', explain: '{{betWeak|pct0}} of {{weak}} = {{bluffs}}.' },
    { q: 'What share of this opponent\'s bets are bluffs?', answer: 'share', explain: '{{bluffs}} ÷ {{allBets}} = {{share}}.' },
    { q: 'They bet {{bet|gbp}} into {{pot|gbp}}, and your hand beats a bluff and nothing else. What share of bluffs does your call need?', assumes: ['lastCard'], answer: 'need', explain: '{{bet|gbp}} ÷ ({{pot|gbp}} + {{bet|gbp}} + {{bet|gbp}}) = {{need}}.' },
    { q: 'With a hand that beats only a bluff, call or fold against this opponent?', assumes: ['lastCard'], options: ['Call', 'Fold'], answer: 'Call', explain: '{{share}} of their bets are bluffs, more than the {{need}} needed.' },
    { q: 'What is that call worth on average, in pounds?', assumes: ['lastCard'], answer: 'callEv', explain: '({{bluffs}} × {{win}} − {{valueBets}} × {{bet|gbp}}) ÷ {{allBets}} = {{callEv}}.' },
    { q: 'A second opponent is the same but bets with nothing only {{betWeakTight|pct0}} of the time. What share of their bets are bluffs?', answer: 'shareTight', explain: '{{bluffsTight}} ÷ {{allBetsTight}} = {{shareTight}}.' },
    { q: 'Call or fold against the second opponent?', assumes: ['lastCard'], options: ['Call', 'Fold'], answer: 'Fold', explain: '{{shareTight}} is below the {{need}} needed; calling loses {{callEvTight|gbpAbs}} a time.' },
    { q: '"They bet with nothing {{betWeak|pct0}} of the time" and "{{betWeak|pct0}} of their bets are bluffs" mean the same thing. True or false?', options: ['True', 'False'], answer: 'False', explain: 'The first is how often nothing bets; the second is the share of bets that are nothing. Here the second is {{share}}.' },
    { q: 'An opponent folds {{foldsTooMuch|pct0}} of the time to a {{bet|gbp}} bet into {{pot|gbp}}. What is each bluff worth, in pounds?', assumes: ['loseWhenCalled'], answer: 'bluffVsFolder', explain: '{{foldsTooMuch|pct0}} × {{pot|gbp}} − {{staysTooMuch}} × {{bet|gbp}} = {{bluffVsFolder}}.' },
    { q: 'An opponent folds only {{foldsTooLittle|pct0}} of the time to the same bet. What is each bluff worth, in pounds?', assumes: ['loseWhenCalled'], answer: 'bluffVsCaller', explain: '{{foldsTooLittle|pct0}} × {{pot|gbp}} − {{callsTooMuch}} × {{bet|gbp}} = {{bluffVsCaller}}.' },
    { q: 'That opponent calls {{callsTooMuch}} of the time. What does a {{bet|gbp}} bet earn on average, in pounds?', assumes: ['neverRaises', 'winWhenCalled'], answer: 'valueVsCaller', explain: '{{callsTooMuch}} × {{bet|gbp}} = {{valueVsCaller}}.' },
    { q: 'Against a player who calls too much, what should you do?', assumes: [], options: ['Bluff more', 'Stop bluffing and bet more hands for value', 'Play exactly as against anyone'], answer: 'Stop bluffing and bet more hands for value', explain: 'Bluffs lose {{bluffVsCaller|gbpAbs}} each; value bets earn {{valueExtra}} more than against a balanced caller.' }
  ]
};
