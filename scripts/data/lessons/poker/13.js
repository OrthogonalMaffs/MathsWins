/* Poker School, Module 13: Deal Mathematics.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/poker/module-13/index.html; the format and the teaching standard are
 * in .claude/rules/lesson-standard.md.
 *
 * Deals: chip chop (straight, and with the next prize guaranteed first) and
 * ICM chop (Malmuth-Harville, as in Module 10). Satellites: a seat is worth the
 * same however many chips you hold. Progressive knockouts: the bounty cash a
 * knockout pays, turned into chips by cash x starting stack / prize-pool part
 * of the buy-in. Equities are simulated (eval7, at least 600,000 deals) and
 * enter as inputs; win and tie rates for the satellite example are separate.
 */
'use strict';

var inputs = {
  A: 150000, B: 100000, C: 50000,
  p1: 5000, p2: 3000, p3: 2000,
  whole: 1, players: 3,
  // Satellite: 6 left, 5 seats, equal stacks
  left: 6, seats: 5, seat: 500, halves: 2,
  aaWin: 0.850, aaTie: 0.005, kkWin: 0.822, kkTie: 0.006,
  // PKO
  buyIn: 10, poolPart: 5, bounty: 5, startStack: 10000,
  shove: 8000, sbChips: 500, bbChips: 1000,
  eqK9: 0.387
};

var T = '(A + B + C)';
function first(x) { return x + ' / ' + T; }
function second(x, y, z) { return y + ' / ' + T + ' * ' + x + ' / (' + x + ' + ' + z + ') + ' + z + ' / ' + T + ' * ' + x + ' / (' + x + ' + ' + y + ')'; }
function icm(x, y, z) {
  return 'p1 * ' + first(x) + ' + p2 * (' + second(x, y, z) + ') + p3 * (1 - ' + first(x) + ' - (' + second(x, y, z) + '))';
}
var pool = '(p1 + p2 + p3)';
var toCall = '(shove - bbChips)';
var potChips = '(shove + shove + sbChips)';
var koChips = '(bounty / halves * startStack / poolPart)';

var results = {
  Tot: { is: 'A + B + C', as: 'count' },
  pool: { is: 'p1 + p2 + p3', as: 'gbp' },
  // Chip chop
  aShare: { is: first('A'), as: 'pct2' },
  bShare: { is: first('B'), as: 'pct2' },
  cShare: { is: first('C'), as: 'pct2' },
  aChop: { is: first('A') + ' * ' + pool, as: 'gbpRound' },
  bChop: { is: first('B') + ' * ' + pool, as: 'gbpRound' },
  cChop: { is: first('C') + ' * ' + pool, as: 'gbpRound' },
  cShort: { is: 'p3 - ' + first('C') + ' * ' + pool, as: 'gbpRound', sign: 'positive' },
  // Guarantee third, chop the rest
  floor: { is: 'p3 * players', as: 'gbp' },
  restPool: { is: pool + ' - p3 * players', as: 'gbp' },
  aG: { is: 'p3 + ' + first('A') + ' * (' + pool + ' - p3 * players)', as: 'gbpRound' },
  bG: { is: 'p3 + ' + first('B') + ' * (' + pool + ' - p3 * players)', as: 'gbpRound' },
  cG: { is: 'p3 + ' + first('C') + ' * (' + pool + ' - p3 * players)', as: 'gbpRound' },
  cGextra: { is: first('C') + ' * (' + pool + ' - p3 * players)', as: 'gbpRound' },
  // ICM chop
  cFirst: { is: first('C'), as: 'pct2' },
  aFirst: { is: first('A'), as: 'pct2' },
  bFirst: { is: first('B'), as: 'pct2' },
  cOfBC: { is: 'C / (B + C)', as: 'pct2' },
  cOfAC: { is: 'C / (A + C)', as: 'pct2' },
  cSecond: { is: second('C', 'A', 'B'), as: 'pct2' },
  cThird: { is: '1 - ' + first('C') + ' - (' + second('C', 'A', 'B') + ')', as: 'pct2' },
  c1v: { is: 'p1 * ' + first('C'), as: 'gbpRound' },
  c2v: { is: 'p2 * (' + second('C', 'A', 'B') + ')', as: 'gbpRound' },
  c3v: { is: 'p3 * (1 - ' + first('C') + ' - (' + second('C', 'A', 'B') + '))', as: 'gbpRound' },
  aIcm: { is: icm('A', 'B', 'C'), as: 'gbpRound' },
  bIcm: { is: icm('B', 'A', 'C'), as: 'gbpRound' },
  cIcm: { is: icm('C', 'A', 'B'), as: 'gbpRound' },
  aGive: { is: first('A') + ' * ' + pool + ' - (' + icm('A', 'B', 'C') + ')', as: 'gbpRound' },
  // Satellite
  foldSeat: { is: 'seats / left', as: 'pct1' },
  foldVal: { is: 'seat * seats / left', as: 'gbpAbs', sign: 'positive' },
  flipVal: { is: 'seat / halves', as: 'gbpAbs', sign: 'positive' },
  flipLoss: { is: 'seat * seats / left - seat / halves', as: 'gbpAbs', sign: 'positive' },
  aaVal: { is: 'aaWin + aaTie * seats / left', as: 'pct1' },
  kkVal: { is: 'kkWin + kkTie * seats / left', as: 'pct1' },
  aaCmp: { is: 'aaWin + aaTie * seats / left > seats / left', as: 'cmp' },
  kkCmp: { is: 'kkWin + kkTie * seats / left > seats / left', as: 'cmp' },
  aaVerdict: { is: 'aaWin + aaTie * seats / left > seats / left', as: 'callFold' },
  kkVerdict: { is: 'kkWin + kkTie * seats / left > seats / left', as: 'callFold' },
  kkCallVal: { is: 'seat * (kkWin + kkTie * seats / left)', as: 'gbpAbs', sign: 'positive' },
  // PKO
  chipsPerPound: { is: 'startStack / poolPart', as: 'count' },
  koCash: { is: 'bounty / halves', as: 'gbpAbs', sign: 'positive' },
  koChips: { is: koChips, as: 'count' },
  toCall: { is: toCall, as: 'count' },
  potChips: { is: potChips, as: 'count' },
  needPlain: { is: toCall + ' / ' + potChips, as: 'pct1' },
  needKo: { is: toCall + ' / (' + potChips + ' + ' + koChips + ')', as: 'pct1' },
  k9Plain: { is: 'eqK9 > ' + toCall + ' / ' + potChips, as: 'cmp' },
  k9PlainV: { is: 'eqK9 > ' + toCall + ' / ' + potChips, as: 'callFold' },
  k9Ko: { is: 'eqK9 > ' + toCall + ' / (' + potChips + ' + ' + koChips + ')', as: 'cmp' },
  k9KoV: { is: 'eqK9 > ' + toCall + ' / (' + potChips + ' + ' + koChips + ')', as: 'callFold' },
  // Practice: equal stacks, and a heads-up deal
  pEqual: { is: pool + ' / players', as: 'gbpRound' },
  pBigBounty: { is: '(bounty + bounty) / halves * startStack / poolPart', as: 'count' }
};

module.exports = {
  course: 'poker',
  module: 13,
  title: 'Deal mathematics',
  sub: 'Chip chop or ICM chop, satellites where a seat is all that counts, and what a bounty is worth in chips.',
  description: 'Tournament deal maths: chip chop and ICM chop worked through, why satellites change which hands to play, and turning a knockout bounty into chips.',
  next: 'Next: Module 14, playing a big stack and a bubble when chips and prize money pull in different directions.',

  inputs: inputs,
  results: results,

  hands: {
    kings: { hole: ['Ks', 'Kh'], board: [] },
    k9: { hole: ['Ks', '9d'], board: [] }
  },

  problem: [
    'Three players are left in a tournament. A has {{A|count}} chips, B {{B|count}}, you (C) {{C|count}}. First pays {{p1|gbp}}, second {{p2|gbp}}, third {{p3|gbp}}.',
    'A suggests a deal: "Let\'s chip chop. Everyone takes their share of the chips as their share of the {{pool}}."',
    'Should you agree? A deal sounds fair because it\'s in proportion. (It\'s worked out in section 2.)'
  ],
  one: 'A deal is fair to you when it pays at least what your chips are worth in prize money, and chip share is not the same thing.',
  outcomes: [
    'Work out a chip chop, and a chop that guarantees the next prize first.',
    'Compare a chip chop with an ICM chop.',
    'Explain why satellites make even strong hands folds.',
    'Turn a knockout bounty into chips and reprice a call.'
  ],
  why: 'Deals are offered at most final tables, often fast and with pressure to agree. The short stack who takes a chip chop can walk away with less than the prize for finishing last.',

  sections: [
    {
      title: 'The chip chop',
      body: [
        { term: '<dfn>A deal</dfn> (or chop): the players left agree to share the remaining prize money instead of playing on.' },
        { term: '<dfn>Chip chop</dfn>: each player\'s share of the money equals their share of the chips.' },
        { mb: [
          'Chips: {{A|count}} + {{B|count}} + {{C|count}}',
          '  = {{Tot}}',
          'A:  {{aShare}} × {{pool}} = {{aChop}}',
          'B:  {{bShare}} × {{pool}} = {{bChop}}',
          'C:  {{cShare}} × {{pool}} = {{cChop}}'
        ] },
        { pln: 'You get {{cChop}}, which is {{cShort}} less than the {{p3|gbp}} you\'re guaranteed for finishing third.' },
        { box: 'example', tag: 'Worked example: guarantee third place first', body: [
          'A common variation pays everyone the smallest prize still to come, then chip chops the rest:',
          { mb: [
            'Floor:  {{p3|gbp}} × {{players}} = {{floor}}',
            'Rest:  {{pool}} − {{floor}} = {{restPool}}',
            'C:  {{p3|gbp}} + {{cShare}} × {{restPool}}',
            '  = {{cG}}',
            'A:  {{aG}}     B:  {{bG}}'
          ] },
          { pln: 'Now you get {{cG}}: at least third prize, plus your share of what\'s left.' }
        ] },
        { recap: [
          'A straight chip chop can pay a short stack less than last place.',
          'Guaranteeing the next prize first fixes that.',
          'Here: {{cChop}} straight, {{cG}} with third guaranteed.'
        ] }
      ]
    },
    {
      title: 'The ICM chop',
      body: [
        { term: '<dfn>ICM chop</dfn>: each player is paid their ICM value (Module 10), the money their chips are worth given everyone\'s chances of each place.' },
        { box: 'example', tag: 'Worked example: what your stack is worth', body: [
          { mb: [
            'C first:  {{C|count}} ÷ {{Tot}} = {{cFirst}}',
            'C second:',
            '  = {{aFirst}} × {{cOfBC}} + {{bFirst}} × {{cOfAC}}',
            '  = {{cSecond}}',
            'C third:  {{whole}} − {{cFirst}} − {{cSecond}} = {{cThird}}'
          ] },
          { pln: 'You win one time in six and finish third more often than not.' },
          { mb: [
            'First:  {{p1|gbp}} × {{C|count}} ÷ {{Tot}}',
            '  = {{c1v}}',
            'Second:  {{p2|gbp}} × {{cSecond}} = {{c2v}}',
            'Third:   {{p3|gbp}} × {{cThird}} = {{c3v}}',
            'C is worth:',
            '  = {{c1v}} + {{c2v}} + {{c3v}}',
            '  = <span class="hl">{{cIcm}}</span>'
          ] },
          { pln: 'Your chips are worth {{cIcm}} in prize money. The chip chop offers {{cChop}}.' }
        ] },
        { table: {
          head: ['Player', 'Chips', 'Chip chop', 'Third first', 'ICM chop'],
          numeric: [1, 2, 3, 4],
          rows: [
            ['A', '{{aShare}}', '{{aChop}}', '{{aG}}', '{{aIcm}}'],
            ['B', '{{bShare}}', '{{bChop}}', '{{bG}}', '{{bIcm}}'],
            ['C (you)', '{{cShare}}', '{{cChop}}', '{{cG}}', '{{cIcm}}']
          ]
        } },
        { pln: 'Each column adds up to the {{pool}}. The chip chop moves {{aGive}} to the chip leader compared with ICM.' },
        { box: 'trap', tag: 'Trap: an ICM figure that doesn\'t add up', body: [
          'Someone says ICM gives A {{p1|gbp}} minus a little, about £4,400. Right?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> A\'s ICM value is {{aIcm}}. Check: {{aIcm}} + {{bIcm}} + {{cIcm}} makes the {{pool}} exactly. A figure that breaks the total is wrong.'
          ] } }
        ] },
        { box: 'think', body: [
          '"What does the offer pay me? What does ICM say my chips are worth? What is the next prize? If the offer is below either, ask for more or play on."'
        ] },
        { why: 'the leader proposes the chip chop because it pays the leader most. Knowing the ICM numbers lets you answer with a figure, not a feeling.' },
        { recap: [
          'ICM pays a short stack more than its chips, a big stack less.',
          'Here you\'re worth {{cIcm}}; a chip chop offers {{cChop}}.',
          'Every column of a deal must add up to the prize pool.'
        ] }
      ]
    },
    {
      title: 'Satellites',
      body: [
        { term: '<dfn>A satellite</dfn>: a tournament whose prizes are identical seats in a bigger tournament. Extra chips beyond a seat are worth nothing.' },
        { box: 'example', tag: 'Worked example: six left, five seats', body: [
          'Six players with equal stacks; the top five each win a {{seat|gbp}} seat. One player shoves; you\'re next, with the same stack. If either of you is knocked out, everyone left wins a seat.',
          { mb: [
            'Fold share:  {{seats}} ÷ {{left}} = {{foldSeat}}',
            'Fold value:  {{seats}} ÷ {{left}} × {{seat|gbp}}',
            '  = {{foldVal}}',
            'Coin flip:  {{seat|gbp}} ÷ {{halves}} = {{flipVal}}',
            'Flip costs:  {{foldVal}} − {{flipVal}}',
            '  = {{flipLoss}}'
          ] },
          { pln: 'Folding is worth about {{foldVal}}, five-sixths of a seat. Calling a coin flip throws {{flipLoss}} of that away.' }
        ] },
        { box: 'example', tag: 'Worked example: pocket kings', body: [
          { felt: { hand: 'kings' } },
          'Say the shove could be any two cards. Kings win {{kkWin|pct1}} and tie {{kkTie|pct1}} (by simulation); a tie leaves everyone where they were.',
          { mb: [
            'KK:  {{kkWin|pct1}} + {{kkTie|pct1}} × {{seats}} ÷ {{left}}',
            '  = {{kkVal}}',
            '{{kkVal}} {{kkCmp}} {{foldSeat}}  →  <span class="hl">{{kkVerdict}}</span>',
            'AA:  {{aaWin|pct1}} + {{aaTie|pct1}} × {{seats}} ÷ {{left}}',
            '  = {{aaVal}}',
            '{{aaVal}} {{aaCmp}} {{foldSeat}}  →  <span class="hl">{{aaVerdict}}</span>'
          ] },
          { pln: 'Folding gives you {{foldSeat}} of a seat. Kings fall just short of that, against any two cards; only aces clear it.' }
        ] },
        { wonder: {
          title: 'Isn\'t folding kings ridiculous?',
          body: [
            'In a normal tournament, yes. Here there\'s no first prize to chase: a seat is a seat. Folding keeps your {{foldSeat}} chance without risking it. The odd-looking answer comes from the prize structure, not from the cards.'
          ]
        } },
        { recap: [
          'In a satellite every seat is worth the same.',
          'Folding is worth your share of the seats; a call must beat it.',
          'Six left, five seats, equal stacks: kings fold, aces call.'
        ] }
      ]
    },
    {
      title: 'Knockout bounties',
      body: [
        { term: '<dfn>Progressive knockout</dfn> (PKO): part of each buy-in is a bounty on that player. Knock someone out and you get half their bounty in cash; the other half goes on your own head.' },
        'To use a bounty in a pot-odds sum, turn the cash into chips at the rate the tournament sells chips for prize money:',
        { mb: [
          'Chips per £:',
          '  = {{startStack|count}} ÷ {{poolPart|gbp}}',
          '  = {{chipsPerPound}}',
          'KO cash:  {{bounty|gbp}} ÷ {{halves}} = {{koCash}}',
          'KO chips:  {{koCash}} × {{chipsPerPound}}',
          '  = {{koChips}}'
        ] },
        { pln: 'In a {{buyIn|gbp}} PKO, {{poolPart|gbp}} to the prize pool and {{bounty|gbp}} bounty, with {{startStack|count}} starting chips, knocking out a player on a starting bounty is worth about {{koChips}} chips.' },
        { box: 'example', tag: 'Worked example: king-nine against a shove', body: [
          { felt: { hand: 'k9' } },
          'Blinds {{sbChips|count}} and {{bbChips|count}}. A player with a starting bounty shoves {{shove|count}} from the button; the small blind folds. You\'re in the big blind and cover them. Against their range (any pair, any ace, two cards ten or higher) king-nine wins {{eqK9|pct1}} (by simulation).',
          { mb: [
            'To call:  {{shove|count}} − {{bbChips|count}} = {{toCall}}',
            'Pot:  {{shove|count}} + {{shove|count}} + {{sbChips|count}}',
            '  = {{potChips}}',
            'No bounty:  {{toCall}} ÷ {{potChips}} = {{needPlain}}',
            'Bounty:  {{toCall}} ÷ ({{potChips}} + {{koChips}})',
            '  = {{needKo}}',
            '{{eqK9|pct1}} {{k9Plain}} {{needPlain}}  →  {{k9PlainV}}',
            '{{eqK9|pct1}} {{k9Ko}} {{needKo}}  →  <span class="hl">{{k9KoV}}</span>'
          ] },
          { pln: 'Without the bounty, king-nine is a fold. The bounty adds {{koChips}} chips to what you win, the price drops to {{needKo}}, and it\'s a call.' }
        ] },
        { box: 'trap', tag: 'Trap: the bounty when you don\'t cover them', body: [
          'If the shover has more chips than you, does their bounty still count?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> You only collect a bounty by knocking the player out. If they cover you, winning the pot doesn\'t eliminate them, so the bounty adds nothing to your call.'
          ] } }
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'Three players have equal stacks, prizes {{p1|gbp}}, {{p2|gbp}} and {{p3|gbp}}. What does each get in an ICM chop?',
              verdict: '{{pEqual}}.',
              a: 'Equal stacks give equal chances of each place, so each gets a third of the {{pool}}.',
              think: '"Same chips, same chances, same money."'
            },
            {
              q: 'Same PKO as above. A player whose bounty has grown to £10 shoves, and you cover them. How many chips is knocking them out worth?',
              verdict: '{{pBigBounty}} chips.',
              a: 'Half of £10 is £5 cash; £5 × {{chipsPerPound}} = {{pBigBounty}}.',
              think: '"Half the bounty in cash, times the chip rate."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'accepting a chip chop as the short stack.', right: 'compare it with your ICM value, and with the next prize.' },
            { wrong: 'trusting a deal figure because it\'s close to a prize.', right: 'check every column adds up to the pool.' },
            { wrong: 'playing a satellite like a normal tournament.', right: 'a seat is a seat; extra chips are worth nothing.' },
            { wrong: 'counting a bounty you can\'t win.', right: 'it counts only if you cover the player.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Chip chop = chip share × pool',
            'Third first: prize + share × rest',
            'ICM: chance of each place × prize',
            'Satellite fold = seats ÷ players',
            'KO chips = half bounty',
            '  × starting stack ÷ pool part',
            'Need = call ÷ (pot + KO chips)'
          ] }
        ] },
        { recap: [
          'A bounty is extra chips in the pot, but only if you cover the player.',
          'Here it turns king-nine from a fold into a call.',
          'These are chip sums: near the money, prize money (Module 10) still counts.'
        ] }
      ]
    }
  ],

  tool: { name: 'deal', intro: 'Type the stacks and the prizes still to pay; it shows the chip chop, the chop with the last prize paid first, and the ICM chop side by side.' },

  practice: [
    { q: 'Stacks {{A|count}}, {{B|count}} and {{C|count}}; prizes {{p1|gbp}}, {{p2|gbp}}, {{p3|gbp}}. Under a chip chop, what does the {{C|count}} stack receive?', answer: 'cChop', explain: '{{cShare}} × {{pool}} = {{cChop}}.' },
    { q: 'Same table. Under a chip chop, what does the {{A|count}} stack receive?', answer: 'aChop', explain: '{{aShare}} × {{pool}} = {{aChop}}.' },
    { q: 'Same table. Everyone is first paid third prize, then the rest is chip chopped. What does the {{C|count}} stack receive?', answer: 'cG', explain: '{{p3|gbp}} + {{cShare}} × {{restPool}} = {{cG}}.' },
    { q: 'Same table. What is the {{C|count}} stack\'s chance of finishing first under ICM?', answer: 'cFirst', explain: '{{C|count}} ÷ {{Tot}} = {{cFirst}}.' },
    { q: 'Same table. What is the {{C|count}} stack worth under ICM?', answer: 'cIcm', explain: '{{c1v}} + {{c2v}} + {{c3v}} = {{cIcm}}.' },
    { q: 'Same table. What is the {{A|count}} stack worth under ICM?', answer: 'aIcm', explain: 'Worked the same way: {{aIcm}}. Check: {{aIcm}} + {{bIcm}} + {{cIcm}} = {{pool}}.' },
    { q: 'As the {{C|count}} stack, should you accept a straight chip chop?', options: ['Yes', 'No'], answer: 'No', explain: 'It pays {{cChop}}, less than third prize and far less than your ICM value of {{cIcm}}.' },
    { q: 'Three players with equal stacks; prizes {{p1|gbp}}, {{p2|gbp}}, {{p3|gbp}}. What does each receive in an ICM chop?', answer: 'pEqual', explain: '{{pool}} ÷ {{players}} = {{pEqual}}.' },
    { q: 'A satellite: six left, five equal seats worth {{seat|gbp}}, equal stacks. What is folding worth, in pounds?', answer: 'foldVal', explain: '{{seats}} ÷ {{left}} × {{seat|gbp}} = {{foldVal}}.' },
    { q: 'Same satellite. You call an all-in and it\'s a coin flip. How much is that worth, in pounds?', answer: 'flipVal', explain: '{{seat|gbp}} ÷ {{halves}} = {{flipVal}}: {{flipLoss}} less than folding.' },
    { q: 'Same satellite, against a shove with any two cards. Call or fold with pocket kings?', assumes: [], options: ['Call', 'Fold'], answer: 'Fold', explain: 'Kings are worth {{kkVal}} of a seat if you call, below the {{foldSeat}} for folding.' },
    { q: 'A {{buyIn|gbp}} PKO: {{poolPart|gbp}} to the prize pool, {{bounty|gbp}} bounty, {{startStack|count}} starting chips. How many chips is £1 of prize money worth?', answer: 'chipsPerPound', explain: '{{startStack|count}} ÷ {{poolPart|gbp}} = {{chipsPerPound}}.' },
    { q: 'Same PKO. How many chips is knocking out a player on a starting bounty worth?', answer: 'koChips', explain: '{{koCash}} × {{chipsPerPound}} = {{koChips}}.' },
    { q: 'In the king-nine example, what share must you win to call without counting the bounty?', assumes: [], answer: 'needPlain', explain: '{{toCall}} ÷ {{potChips}} = {{needPlain}}.' },
    { q: 'And counting the bounty?', assumes: [], answer: 'needKo', explain: '{{toCall}} ÷ ({{potChips}} + {{koChips}}) = {{needKo}}.' },
    { q: 'King-nine wins {{eqK9|pct1}} against that shove. Counting the bounty, call or fold?', assumes: [], options: ['Call', 'Fold'], answer: 'Call', explain: '{{eqK9|pct1}} is above the {{needKo}} needed once the bounty is counted.' }
  ]
};
