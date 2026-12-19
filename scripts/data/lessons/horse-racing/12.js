/* Horse Racing Maths, Module 12: A season of bets.
 *
 * Content only; built by scripts/build-lessons.js into
 * academy/horse-racing/module-12/index.html. Started from Sports Betting
 * Modules 10 and 11; the tool uses losingRun(), roiSpread() and luckChance()
 * in /assets/betting-engine.js. Every bet here is invented, and the module
 * makes no claim about anyone's real results.
 *
 * The chance of at least one run of `run` or more losers in `bets` bets is
 * worked exactly, by the closed form for runs in independent trials (W.
 * Feller, An Introduction to Probability Theory and Its Applications, vol. 1,
 * chapter XIII): with q the chance of a loser and x = (1 − q) × q^run,
 *   no run = β(bets) − q^run × β(bets − run),
 *   β(m) = Σ over l from 0 to ⌊m ÷ (run + 1)⌋ of (−1)^l × C(m − l × run, l) × x^l.
 * The formula below is that sum written out over the inputs; it agrees with
 * losingRun() in the betting engine, which goes through the season bet by bet.
 */
'use strict';

var inputs = {
  bets: 200, n: 8, d: 1, run: 20, roi: 0.2, evens: 2,
  whole: 1, two: 2
};

var Q = '(n / (n + d))', P = '(d / (n + d))';
var QR = 'exp(run * ln' + Q + ')';
function beta(m, mNumber) {
  var terms = [], lMax = Math.floor(mNumber / (inputs.run + 1));
  for (var l = 0; l <= lMax; l++) {
    var c = [];
    for (var i = 0; i < l; i++) c.push('(' + m + ' - ' + l + ' * run - ' + i + ') / ' + (i + 1));
    var x = l ? ' * exp(' + l + ' * ln(' + P + ' * ' + QR + '))' : '';
    terms.push((l % 2 ? '- ' : '+ ') + (c.length ? c.join(' * ') : '1') + x);
  }
  return '(0 ' + terms.join(' ') + ')';
}
var noRun = beta('bets', inputs.bets) + ' - ' + QR + ' * ' + beta('(bets - run)', inputs.bets - inputs.run);

var results = {
  dec: { is: 'n / d + whole', as: 'int' },
  winP: { is: 'd / (n + d)', as: 'pct2' },
  loseP: { is: 'n / (n + d)', as: 'pct2' },
  winners: { is: 'bets * d / (n + d)', as: 'dec1' },
  stretch: { is: QR, as: 'pct2' },
  gap: { is: 'bets - run', as: 'int' },
  expRuns: { is: QR + ' * (whole + (bets - run) * ' + P + ')', as: 'dec2' },
  runChance: { is: 'whole - (' + noRun + ')', as: 'pct2' },
  // How far luck moves a record
  spread: { is: 'sqrt((n / d) / bets)', as: 'pct1' },
  evensSpread: { is: 'sqrt((evens - whole) / bets)', as: 'pct1' },
  spreads: { is: 'roi / sqrt((n / d) / bets)', as: 'dec2' },
  luck: { is: 'whole - phi(roi / sqrt((n / d) / bets))', as: 'pct1' },
  luck2: { is: 'whole - phi(two * roi / sqrt((n / d) / bets))', as: 'pct1' },
  profit: { is: 'roi * bets', as: 'gbp' }
};

module.exports = {
  course: 'horse-racing',
  module: 12,
  title: 'A season of bets',
  sub: 'What a long run of bets at long prices can look like with no edge at all: losing runs, how far luck alone moves a record, and why a short record says little.',
  description: 'A season of horse racing bets: how likely long losing runs are at long prices, and how far luck alone moves a record of bets with no edge.',
  next: 'This is the last module of Horse Racing Maths.',

  inputs: inputs,
  results: results,

  problem: [
    'Over an invented season you place {{bets}} bets of £1, each at <strong>{{n}}/{{d}}</strong>, each with a 1-in-{{dec}} chance of winning: no edge either way.',
    'How likely is a run of {{run}} or more losers in a row? And if the season ends {{roi|pct0}} up, does that show you had an edge?',
    'Section 1 answers the first question; section 2 the second.'
  ],
  one: 'At long prices luck dominates: with no edge at all, long losing runs are almost certain over a season, and a record can sit well above or below break-even by chance alone.',
  outcomes: [
    'Work out the chance of a given stretch of bets all losing.',
    'Read the chance of at least one long losing run in a season.',
    'Work out how far luck alone typically moves a record of bets.',
    'Judge how much a season\'s profit says about an edge.'
  ],
  why: 'Long prices win rarely. Knowing what luck alone does over a season stops a losing run being read as proof of anything, and a winning season being read as proof of skill.',

  sections: [
    {
      title: 'Losing runs',
      body: [
        { term: '<dfn>A losing run</dfn>: losers one after another, with no winner between them.' },
        'Each bet in the opening problem wins {{winP}} of the time and loses {{loseP}} of the time. Over {{bets}} bets that is about {{winners}} winners, on average. This module assumes every bet is independent of the others.',
        { box: 'example', tag: 'Worked example: runs of {{run}} losers', body: [
          { mb: [
            'One stretch of {{run}} bets, all losing:',
            '  {{loseP}}, {{run}} times over',
            '  = {{stretch}}',
            'Runs to expect in {{bets}} bets:',
            '  {{stretch|pct3}} × ({{whole}} + {{gap}} × {{winP|pct3}})',
            '  = {{expRuns}}',
            'Chance of at least one run:',
            '  <span class="hl">{{runChance}}</span>'
          ] },
          { pln: 'Any given {{run}} bets all lose {{stretch}} of the time. A run can start at the first bet or just after any winner, so a season holds about {{expRuns}} such runs on average, and has at least one {{runChance}} of the time.' }
        ] },
        'The last figure is exact: the tool works it out by going through the season bet by bet. Runs that common overlap, so it is not simply the expected number of runs.',
        { box: 'think', body: [
          '"Eight in nine lose. Twenty of those in a row is about one chance in ten for any one stretch, and a season has around two runs on average. A long losing run is what normal looks like."'
        ] },
        { box: 'trap', tag: 'Trap question: something wrong?', body: [
          'After {{run}} losers in a row at {{n}}/{{d}}, a friend decides the bets must be bad. Does the run show that?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> Even with no edge either way, a season of {{bets}} such bets has a run of {{run}} or more losers {{runChance}} of the time. The run is what long prices do, and says almost nothing about the bets.'
          ] } }
        ] },
        { recap: [
          'Any given {{run}} bets at {{n}}/{{d}} all lose {{stretch}} of the time.',
          'Over {{bets}} bets, a run of {{run}} or more losers happens {{runChance}} of the time, with no edge at all.'
        ] }
      ]
    },
    {
      title: 'How far luck moves a record',
      body: [
        { term: '<dfn>The spread</dfn> (a standard error): how far luck typically moves the profit per £1 over a number of bets. About two records in three land within one spread of the true value.' },
        'Sports Betting Module 11 works this out in full. For bets with no edge, the spread of the profit per £1 is the square root of (decimal price − {{whole}}) ÷ bets.',
        { box: 'example', tag: 'Worked example: {{bets}} bets', body: [
          { mb: [
            'Spread of profit per pound:',
            '  square root of',
            '  (price − {{whole}}) ÷ bets',
            '',
            'At {{dec}}:  {{spread}}',
            'At evens:  {{evensSpread}}',
            '',
            'Spreads above nothing:',
            '  {{roi|pct2}} ÷ {{spread|pct2}} = {{spreads}}',
            'By luck alone, this or better:',
            '  about <span class="hl">{{luck}}</span>'
          ] },
          { pln: 'At {{n}}/{{d}}, {{bets}} bets with no edge typically end within about {{spread}} of break-even, up or down; at evens, within {{evensSpread}}. A season {{roi|pct0}} up, {{profit}} on {{bets}} £1 bets, is {{spreads}} spreads clear, which luck alone does about {{luck}} of the time.' }
        ] },
        { box: 'think', body: [
          '"Eight over two hundred is one twenty-fifth; its square root is a fifth. Twenty per cent up is one spread. One in six seasons does that by luck."'
        ] },
        'A season twice as far up, twice as many spreads clear, still happens by luck alone about {{luck2}} of the time. This module makes no claim about any real bettor\'s results: it shows only what luck alone can do.',
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What is the chance that one given stretch of {{run}} bets at {{n}}/{{d}} all lose, with no edge?',
              verdict: '{{stretch}}.',
              a: 'Each loses {{loseP}} of the time; {{run}} times over that is {{stretch}}.',
              think: '"Eight in nine, twenty times."'
            },
            {
              q: 'Over {{bets}} bets at {{n}}/{{d}} with no edge, what is the spread of the profit per £1?',
              verdict: '{{spread}}.',
              a: 'The square root of ({{dec}} − {{whole}}) ÷ {{bets}} is {{spread}}.',
              think: '"Eight over two hundred, then the square root."'
            },
            {
              q: 'A season of {{bets}} such bets ends {{roi|pct0}} up. How often does luck alone do that well?',
              verdict: 'About {{luck}}.',
              a: '{{roi|pct2}} ÷ {{spread|pct2}} = {{spreads}} spreads above nothing, which luck alone reaches about {{luck}} of the time.',
              think: '"One spread up: about one season in six."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'reading a long losing run as proof the bets are bad.', right: 'with no edge, a run of {{run}} happens {{runChance}} of the time here.' },
            { wrong: 'reading a winning season as proof of an edge.', right: 'luck alone ends {{roi|pct0}} up about {{luck}} of the time.' },
            { wrong: 'judging long-price bets on as few bets as short-price ones.', right: 'the spread is {{spread}} at {{dec}}, against {{evensSpread}} at evens.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'A stretch of r bets all losing:',
            '  (chance of losing), r times over',
            'Spread of profit per pound:',
            '  square root of',
            '  (price − {{whole}}) ÷ bets',
            'Spreads = profit per pound ÷ spread'
          ] }
        ] },
        { recap: [
          'Luck\'s spread grows with the price and shrinks with the square root of the bets.',
          'At {{n}}/{{d}} over {{bets}} bets it is {{spread}}: a season {{roi|pct0}} up is about one spread, which luck does about {{luck}} of the time.'
        ] }
      ]
    }
  ],

  tool: { name: 'rseason', intro: 'Type the price, the chance of winning, the number of bets and a run length; it gives the chance of a losing run that long, and how far luck alone moves the record.' },

  practice: [
    { q: 'Each bet at {{n}}/{{d}} wins one time in {{dec}}. What is the chance one given stretch of {{run}} bets all lose?', answer: 'stretch', explain: 'Each loses {{loseP}} of the time; {{run}} times over, {{stretch}}.' },
    { q: 'Over {{bets}} bets like that, how often is there a run of {{run}} or more losers?', answer: 'runChance', explain: 'Worked out bet by bet, as the tool does: {{runChance}}. A long losing run is almost certain, with no edge at all.' },
    { q: 'Over {{bets}} bets at {{n}}/{{d}} with no edge, what is the spread of the profit per £1?', answer: 'spread', explain: 'The square root of ({{dec}} − {{whole}}) ÷ {{bets}}: {{spread}}.' },
    { q: 'Which moves a record more by luck alone, over the same number of bets?', options: ['Bets at evens', 'Bets at a long price'], answer: 'Bets at a long price', explain: 'The spread grows with the price: {{spread}} at {{dec}}, against {{evensSpread}} at evens.' },
    { q: 'A season of {{bets}} bets at {{n}}/{{d}} ends {{roi|pct0}} up. Does that show an edge?', options: ['Yes', 'No, luck alone does it about one season in six'], answer: 'No, luck alone does it about one season in six', explain: '{{roi|pct2}} ÷ {{spread|pct2}} = {{spreads}} spreads; luck alone does that about {{luck}} of the time.' }
  ]
};
