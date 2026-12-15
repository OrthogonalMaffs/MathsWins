/* Article: how to calculate poker odds.
 *
 * Content only. scripts/build-articles.js turns this into
 * learn/how-to-calculate-poker-odds/index.html; the standard is
 * .claude/rules/article-standard.md.
 *
 * Scope (Jon's decision, 14 Dec 2026): this article is outs, the chance of
 * hitting and the Rule of 2 and 4; the price of a call (pot odds, ratios,
 * implied odds) is the pot-odds article's, and each links to the other. Every
 * chance is counted exactly from the unseen cards. Dropped from the page this
 * replaces for want of a source: "Poker is not a game of luck", "the player who
 * relies on gut feeling donates money", "experienced players routinely shave
 * 1–2 outs" and "the most commonly overestimated factor in amateur poker".
 */
'use strict';

function missBoth(outs) { return '(unseen - ' + outs + ') * (unseenRiver - ' + outs + ') / (unseen * unseenRiver)'; }

module.exports = {
  slug: 'how-to-calculate-poker-odds',
  title: 'How to calculate poker odds, step by step',
  description: 'Counting unseen cards and outs, the exact chance of hitting a draw by the river, and how close the Rule of 2 and 4 comes, worked through.',
  checked: '14 December 2026',
  // The Learn index: which group the card sits in, its label, and its place in the group.
  hub: { topic: 'betting', eyebrow: 'Poker', order: 1 },
  sub: 'Counting the cards you can\'t see, counting the ones that help, and turning that into a chance: exactly, and by the quick rule players use at the table.',
  one: 'The chance of hitting a draw is the cards that help divided by the cards you can\'t see; the Rule of 2 and 4 is a quick estimate of it that runs high for big draws.',

  inputs: {
    deck: 52, hole: 2, flop: 3, turn: 1, suit: 13, suitSeen: 4,
    gut: 4, over: 6, oesd: 8, flush: 9, flushGut: 12, flushOesd: 15, set: 2,
    twoPct: 0.02, fourPct: 0.04
  },
  results: {
    unseen: { is: 'deck - hole - flop', as: 'int' },
    unseenRiver: { is: 'unseen - turn', as: 'int' },
    flushOuts: { is: 'suit - suitSeen', as: 'int' },
    nextFlush: { is: 'flush / unseen', as: 'pct1' },
    missTurn: { is: 'unseen - flush', as: 'int' },
    missRiver: { is: 'unseenRiver - flush', as: 'int' },
    pairs: { is: 'unseen * unseenRiver', as: 'count' },
    missPairs: { is: 'missTurn * missRiver', as: 'count' },
    hitPairs: { is: 'pairs - missPairs', as: 'count' },
    byRiverFlush: { is: 'hitPairs / pairs', as: 'pct1' },
    ruleFlush: { is: 'flush * fourPct', as: 'pct0' },
    rule2Flush: { is: 'flush * twoPct', as: 'pct0' },
    turnFlush: { is: 'flush / unseenRiver', as: 'pct1' },
    xGut: { is: '1 - ' + missBoth('gut'), as: 'pct1' }, xOver: { is: '1 - ' + missBoth('over'), as: 'pct1' },
    xOesd: { is: '1 - ' + missBoth('oesd'), as: 'pct1' }, xFlush: { is: '1 - ' + missBoth('flush'), as: 'pct1' },
    xFg: { is: '1 - ' + missBoth('flushGut'), as: 'pct1' }, xFo: { is: '1 - ' + missBoth('flushOesd'), as: 'pct1' },
    rGut: { is: 'gut * fourPct', as: 'pct0' }, rOver: { is: 'over * fourPct', as: 'pct0' }, rOesd: { is: 'oesd * fourPct', as: 'pct0' },
    rFg: { is: 'flushGut * fourPct', as: 'pct0' }, rFo: { is: 'flushOesd * fourPct', as: 'pct0' },
    tGut: { is: 'gut / unseenRiver', as: 'pct1' }, tOver: { is: 'over / unseenRiver', as: 'pct1' }, tOesd: { is: 'oesd / unseenRiver', as: 'pct1' },
    tFg: { is: 'flushGut / unseenRiver', as: 'pct1' }, tFo: { is: 'flushOesd / unseenRiver', as: 'pct1' },
    sGut: { is: 'gut * twoPct', as: 'pct0' }, sOver: { is: 'over * twoPct', as: 'pct0' }, sOesd: { is: 'oesd * twoPct', as: 'pct0' },
    sFg: { is: 'flushGut * twoPct', as: 'pct0' }, sFo: { is: 'flushOesd * twoPct', as: 'pct0' },
    overBy: { is: 'rFo - xFo', as: 'pct1', sign: 'positive' }
  },

  sections: [
    {
      title: 'The cards you can\'t see',
      body: [
        'In Texas Hold\'em you hold two cards, and five shared cards come in three steps: three on the flop, one on the turn and one on the river. Every chance in poker starts from the cards you haven\'t seen. Your opponents\' cards count as unseen, because you don\'t know what they are.',
        { box: 'example', tag: 'Worked example: unseen cards after the flop', body: [
          { mb: [ 'Unseen after the flop:', '  {{deck|int}} − {{hole|int}} − {{flop|int}} = {{unseen}}', 'After the turn:', '  {{unseen}} − {{turn|int}} = {{unseenRiver}}' ] },
          { pln: 'After the flop you have seen {{hole|int}} plus {{flop|int}} cards, so {{unseen}} are unseen; after the turn, {{unseenRiver}}.' }
        ] }
      ]
    },
    {
      title: 'Counting outs',
      body: [
        { term: 'An <dfn>out</dfn> is an unseen card that would make your hand into one you expect to win with.' },
        { box: 'example', tag: 'Worked example: a flush draw', body: [
          { mb: [ 'Hearts left:', '  {{suit|int}} − {{suitSeen|int}} = {{flushOuts}}' ] },
          { pln: 'With two hearts in your hand and two on the board, {{suitSeen|int}} of the {{suit|int}} hearts are seen, so {{flushOuts}} are outs.' }
        ] },
        'The usual draws and their outs:',
        { table: {
          head: ['Draw', 'Outs'],
          numeric: [1],
          rows: [
            ['A pocket pair hoping for three of a kind', '{{set|int}}'],
            ['Gutshot straight (one card fills the middle)', '{{gut|int}}'],
            ['Two cards higher than the board, hoping to pair either', '{{over|int}}'],
            ['Open-ended straight (either end fills it)', '{{oesd|int}}'],
            ['Flush', '{{flush|int}}'],
            ['Flush and gutshot', '{{flushGut|int}}'],
            ['Flush and open-ended straight', '{{flushOesd|int}}']
          ]
        } },
        'Combined draws have fewer outs than their parts added together, because a card that completes both is one card, counted once. And a card that completes your hand but gives an opponent a better one is not an out.'
      ]
    },
    {
      title: 'The exact chance by the river',
      body: [
        'With two cards to come, the draw misses only if both miss. Counting every pair of turn and river cards gives the exact chance.',
        { box: 'example', tag: 'Worked example: a flush draw on the flop', body: [
          { mb: [
            'Turn and river pairs:',
            '  {{unseen}} × {{unseenRiver}} = {{pairs}}',
            'Both miss:',
            '  {{missTurn}} × {{missRiver}} = {{missPairs}}',
            'Hit by the river:',
            '  ({{pairs}} − {{missPairs}}) ÷ {{pairs}}',
            '  = <span class="hl">{{byRiverFlush}}</span>'
          ] },
          { pln: 'Of the {{pairs}} ways the turn and river can come, {{missPairs}} miss both times, so a flush draw on the flop hits by the river {{byRiverFlush}} of the time. On the turn alone it is {{flushOuts}} in {{unseen}}: {{nextFlush}}.' }
        ] }
      ]
    },
    {
      title: 'The Rule of 2 and 4',
      body: [
        'At the table, players estimate the same chances quickly: with two cards to come, outs × {{fourPct|pct0}}; with one card to come, outs × {{twoPct|pct0}}.',
        { box: 'example', tag: 'Worked example: the rule for a flush draw', body: [
          { mb: [ 'Two to come:', '  {{flush|int}} × {{fourPct|pct0}} = {{ruleFlush}}', 'One to come:', '  {{flush|int}} × {{twoPct|pct0}} = {{rule2Flush}}' ] },
          { pln: 'The rule gives {{ruleFlush}} against the exact {{byRiverFlush}} with two cards to come, and {{rule2Flush}} against {{turnFlush}} with one.' }
        ] },
        { table: {
          head: ['Outs', 'Rule, two to come', 'Exact', 'Rule, one to come', 'Exact'],
          numeric: [0, 1, 2, 3, 4],
          rows: [
            ['{{gut|int}}', '{{rGut}}', '{{xGut}}', '{{sGut}}', '{{tGut}}'],
            ['{{over|int}}', '{{rOver}}', '{{xOver}}', '{{sOver}}', '{{tOver}}'],
            ['{{oesd|int}}', '{{rOesd}}', '{{xOesd}}', '{{sOesd}}', '{{tOesd}}'],
            ['{{flush|int}}', '{{ruleFlush}}', '{{xFlush}}', '{{rule2Flush}}', '{{turnFlush}}'],
            ['{{flushGut|int}}', '{{rFg}}', '{{xFg}}', '{{sFg}}', '{{tFg}}'],
            ['{{flushOesd|int}}', '{{rFo}}', '{{xFo}}', '{{sFo}}', '{{tFo}}']
          ]
        } },
        { box: 'trap', tag: 'Trap question', body: [
          'Does the Rule of 4 work as well for {{flushOesd|int}} outs as for {{flush|int}}?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> It runs high as the outs grow, because it counts a hit on the turn and a hit on the river as if both could happen. With {{flushOesd|int}} outs it gives {{rFo}} against the exact {{xFo}}: {{overBy}} too high.'
          ] } }
        ] },
        'Whether a chance is good enough to call a bet depends on the price the pot offers: that is <a href="/learn/how-to-calculate-pot-odds/">how to calculate pot odds</a>.'
      ]
    }
  ],

  faq: [
    { q: 'How many outs does a flush draw have?', a: '{{flushOuts}}: of the {{suit|int}} cards in the suit, {{suitSeen|int}} are in your hand and on the board.' },
    { q: 'What is the Rule of 2 and 4?', a: 'An estimate of the chance of hitting: outs × {{fourPct|pct0}} with two cards to come, outs × {{twoPct|pct0}} with one. For a flush draw it gives {{ruleFlush}} and {{rule2Flush}}, against the exact {{byRiverFlush}} and {{turnFlush}}.' },
    { q: 'What is the exact chance of hitting a flush by the river?', a: '{{byRiverFlush}} from the flop: of the {{pairs}} ways the turn and river can come, {{missPairs}} miss both times.' }
  ],

  sources: {},
  related: { courses: ['poker'], tools: ['poker-odds'], lessons: ['poker/1', 'poker/2', 'poker/11'] },
  closing: 'This is a mathematical education article. Every chance here is counted from the unseen cards, with nothing assumed about the cards your opponents hold.'
};
