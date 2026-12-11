/* Poker School, Module 2: Pot Odds and Outs.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/poker/module-2/index.html; the format and the teaching standard are
 * in .claude/rules/lesson-standard.md.
 *
 * Numbers: `inputs` are the facts of the examples. `results` are worked out by
 * the builder from the formula in `is` and shown in the format in `as`. In the
 * text, {{name}} prints a value and {{name|format}} prints it in another
 * format. No number is typed inside a maths box (`mb`): change an input here
 * and every box that uses it follows. [[Ah]] prints a small card.
 */
'use strict';

var inputs = {
  deck: 52, suit: 13, suitSeen: 4, perRank: 4, sharedPerRank: 1, ends: 2,
  seenTurn: 6, seenFlop: 5,
  pot: 100, bet: 50, smallBet: 20,
  q1pot: 60, q1bet: 30,
  plays: 4, wins: 1,
  whole: 1, ruleOne: 2, ruleTwo: 4
};

var results = {
  // Outs
  flushOuts:  { is: 'suit - suitSeen', as: 'int' },
  gutOuts:    { is: 'perRank', as: 'int' },
  strOuts:    { is: 'perRank * ends', as: 'int' },
  offSuit:    { is: 'perRank - sharedPerRank', as: 'int' },
  sideOuts:   { is: 'offSuit * ends', as: 'int' },
  comboOuts:  { is: 'flushOuts + sideOuts', as: 'int' },
  naiveOuts:  { is: 'flushOuts + strOuts', as: 'int' },
  // Chances
  unseenTurn: { is: 'deck - seenTurn', as: 'int' },
  unseenFlop: { is: 'deck - seenFlop', as: 'int' },
  hit:        { is: 'flushOuts / unseenTurn', as: 'pct1' },
  miss:       { is: 'whole - hit', as: 'dec3' },
  missTurn:   { is: 'unseenFlop - flushOuts', as: 'int' },
  missRiver:  { is: 'unseenTurn - flushOuts', as: 'int' },
  missBoth:   { is: '(missTurn / unseenFlop) * (missRiver / unseenTurn)', as: 'dec3' },
  hitTwo:     { is: 'whole - missBoth', as: 'pct1' },
  missBothNum: { is: 'missTurn * missRiver', as: 'count' },
  missBothDen: { is: 'unseenFlop * unseenTurn', as: 'count' },
  // The price of a call
  inMiddle:   { is: 'pot + bet', as: 'gbp' },
  finalPot:   { is: 'pot + bet + bet', as: 'gbp' },
  need:       { is: 'bet / finalPot', as: 'pct1' },
  needPotBet: { is: 'pot / (pot + pot + pot)', as: 'pct1' },
  paid:       { is: 'plays * bet', as: 'gbp' },
  won:        { is: 'wins * finalPot', as: 'gbp' },
  net:        { is: 'won - paid', as: 'gbp' },
  // The opening problem
  beats:      { is: 'hit > need', as: 'cmp' },
  verdict:    { is: 'hit > need', as: 'callFold' },
  ev:         { is: 'hit * inMiddle - miss * bet', as: 'gbpSigned', sign: 'negative' },
  // The same sum as fractions over the unseen cards: (evWin - evLose) / unseenTurn
  evWin:      { is: 'flushOuts * inMiddle', as: 'gbp' },
  evLose:     { is: 'missRiver * bet', as: 'gbp' },
  // A smaller bet
  smallFinal: { is: 'pot + smallBet + smallBet', as: 'gbp' },
  smallNeed:  { is: 'smallBet / smallFinal', as: 'pct1' },
  smallBeats: { is: 'hit > smallNeed', as: 'cmp' },
  smallVerdict: { is: 'hit > smallNeed', as: 'callFold' },
  smallEv:    { is: 'hit * (pot + smallBet) - miss * smallBet', as: 'gbpSigned' },
  maxBet:     { is: 'pot * hit / (whole - hit - hit)', as: 'gbpRound' },
  // A big draw
  comboHit:   { is: 'comboOuts / unseenTurn', as: 'pct1' },
  comboBeats: { is: 'comboHit > need', as: 'cmp' },
  comboVerdict: { is: 'comboHit > need', as: 'callFold' },
  comboEv:    { is: 'comboHit * inMiddle - (whole - comboHit) * bet', as: 'gbpSigned' },
  // Your turn
  q1final:    { is: 'q1pot + q1bet + q1bet', as: 'gbp' },
  q1need:     { is: 'q1bet / q1final', as: 'pct1' }
};

// The shortcut table: one row per draw, each cell worked out.
var draws = [
  { key: 'gut', label: 'Gutshot straight draw', outs: 'gutOuts' },
  { key: 'str', label: 'Open-ended straight draw', outs: 'strOuts' },
  { key: 'flush', label: 'Flush draw', outs: 'flushOuts' },
  { key: 'combo', label: 'Flush draw + straight draw', outs: 'comboOuts' }
];
draws.forEach(function (d) {
  results[d.key + 'By2'] = { is: d.outs + ' * ruleOne / 100', as: 'pct0' };
  results[d.key + 'One'] = { is: d.outs + ' / unseenTurn', as: 'pct1' };
  results[d.key + 'By4'] = { is: d.outs + ' * ruleTwo / 100', as: 'pct0' };
  results[d.key + 'Two'] = { is: 'whole - ((unseenFlop - ' + d.outs + ') / unseenFlop) * ((unseenTurn - ' + d.outs + ') / unseenTurn)', as: 'pct1' };
});

var MONEY = { pot: 'pot', bet: 'bet' };

module.exports = {
  course: 'poker',
  module: 2,
  title: 'Pot odds and outs',
  sub: 'How to tell, with arithmetic, whether a call is worth it.',
  description: 'How to tell, with arithmetic, whether a poker call is worth it: counting outs, the Rule of 2 and 4, pot odds and expected value.',
  next: 'Next: Module 3, where your seat at the table changes how much information you have before you decide.',

  inputs: inputs,
  results: results,

  hands: {
    flush: { hole: ['Ah', '8h'], board: ['Kh', '7h', '2c', '4s'] },
    combo: { hole: ['8s', '7s'], board: ['6d', '9c', 'Ks', '2s'] }
  },

  problem: [
    'You\'re one card away from a flush. Your opponent bets. Every instinct says <em>"I might hit it — call."</em>',
    { felt: { hand: 'flush', money: MONEY } },
    'Assume one opponent is left, and their bet tells you they already have you beaten: say they hold a king. So you win only if a heart comes.',
    'Call or fold? By the end of this module you\'ll answer that in under a minute, with a number to back it up. (The answer is in section 5. Most players get it wrong.)'
  ],
  one: 'Work out how often you\'ll win, work out how often you <em>need</em> to win for the call to pay, and compare the two.',
  outcomes: [
    'Count your outs, without counting any card twice.',
    'Turn outs into a percentage, exactly and with the quick Rule of 2 and 4, and say when the quick rule is wrong.',
    'Work out the share of the time you need to win for a call to break even.',
    'Decide call or fold by comparing the two, and say how much each choice wins or loses on average.'
  ],
  why: 'Almost every decision in the rest of this course is this comparison, dressed up differently.',

  sections: [
    {
      title: 'The words on the table',
      body: [
        'Poker has a lot of jargon. Here are the only words this module needs. Each one is defined before it\'s used, and none is used without being defined.',
        { term: '<dfn>The pot</dfn>: all the money put in so far this hand. Whoever wins the hand takes the whole pot.' },
        { term: '<dfn>Bet, call, fold.</dfn> To <strong>bet</strong> is to put money in and challenge the others. Facing a bet, you can <strong>call</strong> (put in the same amount and stay in) or <strong>fold</strong> (give up the hand and lose nothing more than you\'ve already put in).' },
        {
          term: '<dfn>The board</dfn>: the shared cards dealt face up in the middle, which everyone uses. They come in three stages: the <strong>flop</strong> (three cards at once), the <strong>turn</strong> (a fourth card) and the <strong>river</strong> (a fifth). There\'s a round of betting after each.',
          more: [
            { felt: { rows: [[{ label: 'Flop', cards: ['Kh', '7h', '2c'] }, { label: 'Turn', cards: ['4s'] }, { label: 'River', cards: ['back'] }]] } },
            'Your own two cards are dealt face down; only you see them. Your hand is the best five cards from your two plus the board.'
          ]
        },
        { term: '<dfn>A draw</dfn>: a hand that isn\'t good yet but could become very good with the right card. Four cards of one suit is a <strong>flush draw</strong>: one more of that suit makes a flush (five of a suit), which wins most hands.' },
        { recap: [
          'The pot is the prize. Calling costs the bet; folding costs nothing more.',
          'The board arrives in three stages: flop (3), turn (1), river (1).',
          'A draw is a hand waiting for one good card.'
        ] }
      ]
    },
    {
      title: 'Outs: the cards that save you',
      body: [
        { term: '<dfn>An out</dfn>: a card still to come that would turn your hand into the winner. You count them by asking "which cards finish my hand?" and removing any you can already see.' },
        { box: 'example', tag: 'Worked example: a flush draw', body: [
          { felt: { hand: 'flush' } },
          'You can see four hearts: two in your hand ([[Ah]][[8h]]) and two on the board ([[Kh]][[7h]]).',
          { mb: [
            'Hearts in a deck:            {{suit}}',
            'Hearts you can see:           {{suitSeen}}',
            'Hearts to come:   {{suit}} − {{suitSeen}} = <span class="hl">{{flushOuts}} outs</span>'
          ] },
          { pln: 'There are nine hearts you haven\'t seen. Any one of them gives you a flush.' }
        ] },
        { term: '<dfn>A straight</dfn>: five cards in a row, such as 5-6-7-8-9. An <strong>open-ended straight draw</strong> has four in a row and can be finished at either end (6-7-8-9 needs a 5 or a 10: 4 + 4 = 8 outs). A <strong>gutshot</strong> is missing a card in the middle (6-7-9-10 needs an 8: 4 outs).' },
        { box: 'trap', tag: 'Trap question: don\'t count a card twice', body: [
          'You hold [[8s]][[7s]]. The board is [[6d]][[9c]][[Ks]][[2s]]. You have a flush draw (9 spades) <em>and</em> an open-ended straight draw (four 5s and four 10s). Is that 9 + 8 = 17 outs?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: {{comboOuts}}.</strong> The [[5s]] and the [[Ts]] are spades <em>and</em> they finish the straight, so they\'ve been counted in both lists. Count each card once:',
            { mb: [
              'Spades left:            {{flushOuts}}',
              '5s and 10s, not spades: {{offSuit}} + {{offSuit}} = {{sideOuts}}',
              'Total outs:             {{flushOuts}} + {{sideOuts}} = <span class="hl">{{comboOuts}}</span>'
            ] },
            { pln: 'When two draws share cards, add them, then take away the cards you counted twice.' }
          ] } }
        ] },
        { why: 'every percentage in the next section starts from this count. Get the outs wrong and everything after it is wrong.' },
        { recap: [
          'An out is a card that makes you the winner.',
          'Flush draw {{flushOuts}}, open-ended straight draw {{strOuts}}, gutshot {{gutOuts}}.',
          'Two draws together: add them, then remove the cards counted twice.'
        ] }
      ]
    },
    {
      title: 'From outs to a chance',
      body: [
        { term: '<dfn>Unseen cards</dfn>: the cards you haven\'t seen. On the turn you\'ve seen six (your two and four on the board), so {{deck}} − {{seenTurn}} = <strong>{{unseenTurn}}</strong> are unseen. Your opponent\'s two cards are among them: you don\'t know what they are, so each unseen card is equally likely to be the next one dealt.' },
        { term: '<dfn>Equity</dfn>: your chance of winning the hand if it\'s played to the end, as a percentage. In this module we assume you lose whenever you miss, so your equity is simply the chance your out arrives.' },
        { h3: 'One card to come' },
        { mb: [
          'Chance = outs ÷ unseen cards',
          '',
          'Flush draw, turn:  {{flushOuts}} ÷ {{unseenTurn}} = <span class="hl">{{hit}}</span>'
        ] },
        { pln: 'About one time in five the river is a heart. The other four times it isn\'t.' },
        { wonder: {
          title: 'Does it matter how many players are in?',
          body: [
            'Not for this sum. Your opponents\' cards are unseen too, and any one of them is as likely to be a heart as the river is. Against one player or eight, it\'s still 9 ÷ 46. Where it does matter: with more players, someone is more likely to beat you even when your card comes, and there\'s more money in the pot. Both come up in later modules.'
          ]
        } },
        { h3: 'Two cards to come' },
        'On the flop there are {{unseenFlop}} unseen cards and two still to deal. It\'s easiest to work out the chance you <em>miss</em> twice, then take that away from 1.',
        { mb: [
          'Miss on the turn:   {{missTurn}} ÷ {{unseenFlop}}',
          'Miss on the river:  {{missRiver}} ÷ {{unseenTurn}}',
          '  (one card fewer, one blank fewer)',
          'Miss both:  ({{missTurn}} × {{missRiver}}) ÷ ({{unseenFlop}} × {{unseenTurn}})',
          '         = {{missBothNum}} ÷ {{missBothDen}}',
          'Hit once or more:',
          '  = {{whole}} − {{missBothNum}} ÷ {{missBothDen}}',
          '  = <span class="hl">{{hitTwo}}</span>'
        ] },
        { pln: 'From the flop, a flush draw gets there about one time in three, but only if you get to see both cards. Hold on to that "if".' },
        { h3: 'The shortcut: the Rule of 2 and 4' },
        'At the table there\'s no time for fractions. Multiply your outs by <strong>2</strong> for one card to come, or by <strong>4</strong> for two. Here\'s how close the shortcut gets:',
        { table: {
          head: ['Draw', 'Outs', '×2', 'Exact, 1 card', '×4', 'Exact, 2 cards'],
          numeric: [1, 2, 3, 4, 5],
          rows: draws.map(function (d) {
            return [d.label, '{{' + d.outs + '}}', '{{' + d.key + 'By2}}', '{{' + d.key + 'One}}', '{{' + d.key + 'By4}}', '{{' + d.key + 'Two}}'];
          })
        } },
        { pln: 'The ×2 rule is always close. The ×4 rule is close for small draws but overshoots big ones: with {{comboOuts}} outs it says {{comboBy4}} when the truth is {{comboTwo}}.' },
        { box: 'rule', tag: 'The rule: when you may use ×4', body: [
          'Only when you\'ll definitely see both cards, which means no more betting can happen: someone is all-in (has bet everything they have). If your opponent can bet again on the turn, your call now only buys <strong>one</strong> card. Use ×2.'
        ] },
        { box: 'one', body: ['Outs ÷ unseen cards for one card; outs × 2 to estimate it; outs × 4 only when nobody can bet again.'] },
        { recap: [
          'One card: outs ÷ unseen. Flush draw on the turn: {{hit}}.',
          'Two cards: 1 − (chance of missing both). Flush draw from the flop: {{hitTwo}}.',
          '×2 is a safe shortcut; ×4 only when all the money is already in.'
        ] }
      ]
    },
    {
      title: 'Pot odds: the price of a call',
      body: [
        { box: 'met', body: [
          'A side bet with a friend. They put £150 on the table; you add £50; whoever wins takes all £200. If you win one time in four, you lose £50 three times (−£150) and win their £150 once (+£150): you break even. Win more often than one in four and the bet is good for you. A poker call is exactly this kind of bet: the money already in the pot is your friend\'s £150.'
        ] },
        'Back to the problem. The pot is {{pot|gbp}} and your opponent bets {{bet|gbp}}, so there\'s now {{inMiddle}} in the middle. To stay in, you put in {{bet|gbp}}. If you call and win, you take the lot: {{pot|gbp}} + {{bet|gbp}} + your {{bet|gbp}} = <strong>{{finalPot}}</strong>.',
        { h3: 'Play it four times' },
        'Imagine this exact spot four times, and you win exactly once.',
        { mb: [
          'You pay:   {{plays}} calls × {{bet|gbp}}     = {{paid}}',
          'You win:   {{wins}} pot   × {{finalPot}}    = {{won}}',
          'Result:                         {{net}}'
        ] },
        { pln: 'Winning one time in four exactly pays for your four calls. Win more often than that and calling makes money; less often and it loses money.' },
        { term: '<dfn>Pot odds</dfn> (here, as a percentage): the share of the time you need to win for a call to <strong>break even</strong> (neither win nor lose money on average). It\'s the price of your call compared with the whole pot you\'d win.' },
        { mb: [
          'Needed to break even',
          '  = your call ÷ the pot after you call',
          '  = {{bet|gbp}} ÷ ({{pot|gbp}} + {{bet|gbp}} + {{bet|gbp}})',
          '  = {{bet|gbp}} ÷ {{finalPot}} = <span class="hl">{{need}}</span>'
        ] },
        { pln: 'Count every pound that will be in the pot after your call, your own included, because if you win, all of it comes back to you.' },
        { term: '<dfn>Expected value (EV)</dfn>: how much a decision wins or loses <em>on average</em>, if you could make it many times. A positive EV makes money in the long run, even though any single hand can go either way.' },
        { mb: [
          'EV of calling',
          '  =  chance you win  × what you win',
          '   − chance you lose × what you lose',
          '  =  eq × (pot + bet)',
          '   − ({{whole}} − eq) × call'
        ] },
        { pln: 'When you win you collect the pot and their bet; when you lose you lose your call. Set EV to zero and you get the break-even formula above.' },
        { box: 'trap', tag: 'Trap question', body: [
          'A friend says: "Pot {{pot|gbp}}, they bet {{bet|gbp}}. I\'m paying {{bet|gbp}} to win {{pot|gbp}}, so I need to win a third of the time." Right?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> If they win, they collect {{inMiddle}} (the {{pot|gbp}} pot and the opponent\'s {{bet|gbp}}), not {{pot|gbp}}. And their own {{bet|gbp}} comes back too. The right comparison is {{bet|gbp}} out of a {{finalPot}} final pot: <strong>{{need|pct0}}</strong>, not 33%. Dividing by the pot plus the bet, and forgetting your own call, is the commonest slip in poker maths. It makes you fold hands you should call.'
          ] } }
        ] },
        { box: 'one', body: ['Your call ÷ the whole pot once you\'ve called = how often you need to win.'] },
        { recap: [
          'Break-even % = call ÷ (pot + bet + call).',
          'Pot {{pot|gbp}}, bet {{bet|gbp}}: you need {{need|pct0}}. A pot-sized bet ({{pot|gbp}} into {{pot|gbp}}): you need {{needPotBet}}.',
          'EV is the average result of a decision: positive is good.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { felt: { hand: 'flush', money: MONEY } },
          { mb: [
            'You win:      {{flushOuts}} ÷ {{unseenTurn}}      = {{hit}}',
            'You need:     {{bet|gbp}} ÷ {{finalPot}}  = {{need}}',
            '{{hit}} {{beats}} {{need}}  →  <span class="hl">{{verdict}}</span>',
            '',
            'EV of calling',
            '  = {{flushOuts}}/{{unseenTurn}} × {{inMiddle}} − {{missRiver}}/{{unseenTurn}} × {{bet|gbp}}',
            '  = ({{evWin}} − {{evLose}}) ÷ {{unseenTurn}}',
            '  = <span class="hl">{{ev}}</span>'
          ] },
          { pln: 'You hit about one time in five, but you need one time in four. Each time you make this call, you lose about {{ev|gbpAbs}} on average.' }
        ] },
        { box: 'think', body: [
          '"Nine outs, one card to come: nine times two is about 18%. They bet half the pot, so I need a quarter. 18 is less than 25. Fold. It doesn\'t matter that I\'ll sometimes hit; what matters is that I\'m being charged more than the hit is worth."'
        ] },
        'Change one thing, the bet, and the answer changes:',
        { box: 'example', tag: 'Worked example: a smaller bet', body: [
          { felt: { hand: 'flush', money: { pot: 'pot', bet: 'smallBet' } } },
          { mb: [
            'You win:   {{hit}}',
            'You need:  {{smallBet|gbp}} ÷ {{smallFinal}} = {{smallNeed}}',
            '{{hit}} {{smallBeats}} {{smallNeed}}  →  <span class="hl">{{smallVerdict}}</span>',
            'EV = <span class="hl">{{smallEv}}</span>'
          ] },
          { pln: 'Same cards, same chance. The price fell, so the call became profitable. With this draw you can call any bet up to about {{maxBet}} into a {{pot|gbp}} pot.' }
        ] },
        { box: 'example', tag: 'Worked example: a big draw', body: [
          { felt: { hand: 'combo', money: MONEY } },
          { mb: [
            'Outs: {{comboOuts}} (flush + straight, each once)',
            'You win:   {{comboOuts}} ÷ {{unseenTurn}} = {{comboHit}}',
            'You need:  {{need}}',
            '{{comboHit}} {{comboBeats}} {{need}}  →  <span class="hl">{{comboVerdict}}</span>',
            'EV = <span class="hl">{{comboEv}}</span>'
          ] },
          { pln: 'Two draws at once give you nearly a one-in-three shot, comfortably above the one in four you need.' }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'On the turn you have an open-ended straight draw (8 outs). Pot {{q1pot|gbp}}, your opponent bets {{q1bet|gbp}}. Call or fold?',
              assumes: ['noMoreBetting'],
              verdict: 'Fold.',
              a: 'You have {{strOuts}} ÷ {{unseenTurn}} = {{strOne}}. You need {{q1bet|gbp}} ÷ ({{q1pot|gbp}} + {{q1bet|gbp}} + {{q1bet|gbp}}) = {{q1need}}. {{strOne}} is less than {{q1need}}.',
              think: '"Half-pot bet again, so I need a quarter. Eight outs times two is 16. Not enough."'
            },
            {
              q: 'On the turn you have a flush draw. Pot {{pot|gbp}}, your opponent bets {{smallBet|gbp}}. What do you need, what do you have, and what do you do?',
              assumes: ['noMoreBetting'],
              verdict: 'Call.',
              a: 'You need {{smallBet|gbp}} ÷ {{smallFinal}} = {{smallNeed}}; you have {{hit}}.',
              think: '"A small bet is a cheap price. 18-ish beats 14. Call."'
            },
            {
              q: 'On the flop you have a flush draw. Pot {{pot|gbp}}, your opponent goes all-in for {{bet|gbp}}. Call or fold?',
              assumes: ['noMoreBetting'],
              verdict: 'Call.',
              a: 'All-in means you\'ll see both cards, so use two cards: {{hitTwo}}. You need {{bet|gbp}} ÷ {{finalPot}} = {{need}}.',
              think: '"Nobody can bet again, so ×4 is allowed: about 36%, exactly 35%. That beats 25% easily."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'need = bet ÷ (pot + bet) = 33.3%.', right: 'include your own call: bet ÷ (pot + bet + call) = {{need}}.' },
            { wrong: 'using ×4 on the flop when your opponent can bet again.', right: 'your call buys one card; use ×2 unless someone is all-in.' },
            { wrong: 'flush draw + straight draw = {{naiveOuts}} outs.', right: '{{comboOuts}}; two cards were counted twice.' },
            { wrong: '"I might hit, so I\'ll call."', right: 'you will sometimes hit; the question is whether the price is right.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Outs: cards that make you the winner,',
            '      each counted once',
            'One card to come:  outs ÷ unseen',
            '    ≈ outs × {{ruleOne}}',
            'Two cards to come: {{whole}} − miss × miss',
            '    ≈ outs × {{ruleTwo}}, if all-in',
            'Break-even:  call ÷ (pot + bet + call)',
            'Decide:  your % &gt; break-even → call',
            '         otherwise → fold',
            'EV of call:  eq × (pot + bet)',
            '             − ({{whole}} − eq) × call',
            '',
            'Outs: flush draw {{flushOuts}}, open-ended {{strOuts}},',
            '      gutshot {{gutOuts}}',
            'Need: half-pot bet {{need|pct0}}, pot bet {{needPotBet|pct0}}'
          ] }
        ] },
        { recap: [
          'Count your outs, once each, and turn them into a chance: outs ÷ unseen cards.',
          'Work out the price: call ÷ the pot after you call.',
          'Call when your chance beats the price; fold when it doesn\'t. The opening hand was a fold, losing about {{ev|gbpAbs}} each time it\'s called.'
        ] }
      ]
    }
  ],

  practice: [
    { q: 'Flush draw on the turn, one card to come. What\'s your chance of hitting?', answer: 'hit', explain: '{{flushOuts}} outs ÷ {{unseenTurn}} unseen cards = {{hit}}.' },
    { q: 'Pot {{pot|gbp}}, your opponent bets {{bet|gbp}}. What share of the time do you need to win to call?', assumes: ['noMoreBetting'], answer: 'need', explain: '{{bet|gbp}} ÷ ({{pot|gbp}} + {{bet|gbp}} + {{bet|gbp}}) = {{need}}.' },
    { q: 'Flush draw plus open-ended straight draw: how many outs?', answer: 'comboOuts', explain: '{{flushOuts}} spades plus {{sideOuts}} non-spade fives and tens: {{comboOuts}}. Two cards are in both lists, so they count once.' },
    { q: 'The opening problem: call or fold?', assumes: ['noMoreBetting'], options: ['Call', 'Fold'], answer: 'Fold', explain: 'You hit {{hit}}, but the price needs {{need}}.' },
    { q: 'The opening problem: what does calling make on average?', assumes: ['noMoreBetting'], answer: 'ev', explain: '{{flushOuts}}/{{unseenTurn}} × {{inMiddle}} − {{missRiver}}/{{unseenTurn}} × {{bet|gbp}} = {{ev}}.' }
  ]
};
