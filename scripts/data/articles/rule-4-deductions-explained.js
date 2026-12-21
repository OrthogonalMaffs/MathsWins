/* Article: Rule 4 deductions for withdrawn horses.
 *
 * Content only. scripts/build-articles.js turns this into
 * learn/rule-4-deductions-explained/index.html; the standard is
 * .claude/rules/article-standard.md.
 *
 * The scale of deductions is read from the racing engine's Tattersalls table
 * (RULE4 and RULE4_MOST in /assets/racing-engine.js, checked by
 * scripts/test-racing-engine.js), so the article and the Rule 4 calculator show
 * one table. The worked figures are Horse Racing Maths Module 5's
 * (scripts/data/lessons/horse-racing/05.js): £10 at 4/1 with a 2/1 non-runner.
 * Every race and price is an example. Written 21 Dec 2026 (Q63).
 */
'use strict';

var R = require('../../../assets/racing-engine.js');

function fraction(f) { return f[0] + '/' + f[1]; }
function band(b) { return b.from ? fraction(b.from) + ' to ' + fraction(b.to) : fraction(b.to) + ' or shorter'; }
// The pence for a price on the table, from the engine.
function pence(num, den) { return R.rule4(num, den).pence; }

var inputs = {
  stake: 10,
  // Your horse at 4/1; a 2/1 shot is withdrawn
  n: 4, d: 1, wn: 2, wd: 1, pen: pence(2, 1),
  // A second withdrawal at 6/1
  pen2: pence(6, 1),
  // Two short-priced withdrawals, 1/3 and 5/4: over the limit
  penA: pence(1, 3), penB: pence(5, 4), most: R.RULE4_MOST,
  hundred: 100, whole: 1
};
R.RULE4.forEach(function (b, i) { inputs['b' + i] = b.pence; });

module.exports = {
  slug: 'rule-4-deductions-explained',
  title: 'Rule 4 deductions explained: non-runners',
  description: 'What a Rule 4 deduction is: why a non-runner changes the other prices, the Tattersalls scale in full, settling a bet, and several withdrawals.',
  checked: '21 December 2026',
  hub: { topic: 'betting', eyebrow: 'Horse racing', order: 6 },
  sub: 'Why a horse withdrawn before the off cuts the winnings on bets already struck, how much the Tattersalls scale takes, and what it leaves out.',
  one: 'When a horse is withdrawn, the rest had better chances than their prices said, so Rule 4 takes a set number of pence from each pound of winnings, by the withdrawn horse\'s price.',

  inputs: inputs,
  results: {
    wImpl: { is: 'wd / (wn + wd)', as: 'pct1' },
    left: { is: 'whole - wImpl', as: 'pct1' },
    profit: { is: 'stake * n / d', as: 'gbpAbs', sign: 'positive' },
    ded: { is: 'profit * pen / hundred', as: 'gbpAbs', sign: 'positive' },
    after: { is: 'profit - ded', as: 'gbpAbs', sign: 'positive' },
    ret: { is: 'stake + after', as: 'gbpAbs', sign: 'positive' },
    full: { is: 'stake + profit', as: 'gbpAbs', sign: 'positive' },
    both: { is: 'pen + pen2', as: 'int' },
    after2: { is: 'profit * (hundred - both) / hundred', as: 'gbpAbs', sign: 'positive' },
    over: { is: 'penA + penB', as: 'int' },
    afterMost: { is: 'profit * (hundred - most) / hundred', as: 'gbpAbs', sign: 'positive' },
    keepShare: { is: 'hundred - most', as: 'int' }
  },

  sections: [
    {
      title: 'Why a withdrawal changes the other prices',
      body: [
        'A price says what chance the bookmaker gives a horse: at {{wn}}/{{wd}}, one in {{wn}} + {{wd}}, about {{wImpl}}. When a horse at {{wn}}/{{wd}} is withdrawn after the betting has formed, the horses left had, between them, only about {{left}} of the chances. Now they share all of it, so each one\'s chance has gone up, and the price it was backed at is longer than it would be now.',
        { term: '<dfn>Rule 4</dfn> puts that right for bets already struck at a fixed price: it takes a number of pence from each pound of winnings, set by the withdrawn horse\'s price at the time it was withdrawn.' },
        'The deduction comes off the winnings only. The stake is returned in full.^[tatts]'
      ]
    },
    {
      title: 'The Tattersalls scale',
      body: [
        'The scale is in Rule 4(C) of the Tattersalls Committee\'s rules.^[tatts]',
        { table: {
          head: ['Withdrawn horse\'s price', 'Deduction per pound of winnings'],
          rows: R.RULE4.map(function (b, i) { return [band(b), '{{b' + i + '}}p']; }).concat([['Longer than 14/1', 'None']])
        } }
      ]
    },
    {
      title: 'Settling a bet',
      body: [
        'Take {{stake|gbp}} at {{n}}/{{d}}. A horse at {{wn}}/{{wd}} is withdrawn after the bet is struck, and your horse wins. On the scale, {{wn}}/{{wd}} is {{pen}}p in the pound.',
        { box: 'example', tag: 'Worked example: one withdrawal', body: [
          { mb: [
            'Winnings:',
            '  {{stake|gbp}} × {{n}} ÷ {{d}} = {{profit}}',
            'Kept:',
            '  {{profit}} × ({{hundred}} − {{pen}}) ÷ {{hundred}}',
            '  = {{after}}',
            'Returns: {{stake|gbp}} + {{after}} = {{ret}}'
          ] },
          { pln: 'The deduction takes {{ded}} of the {{profit}} winnings. With the stake back, the bet returns {{ret}} instead of {{full}}.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'Does the {{pen}}p in the pound come off the {{full}} the bet would have returned?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> It comes off the winnings only, {{profit}} here. The stake comes back in full.'
          ] } }
        ] }
      ]
    },
    {
      title: 'Several withdrawals, and the limit',
      body: [
        'When more than one horse is withdrawn, the deductions are added together, up to a limit of {{most}}p in the pound.^[tatts]',
        { box: 'example', tag: 'Worked example: two withdrawals', body: [
          { mb: [
            'At {{pen}}p and {{pen2}}p:',
            '  {{pen}} + {{pen2}} = {{both}} pence',
            'Kept:',
            '  {{profit}} × ({{hundred}} − {{both}}) ÷ {{hundred}}',
            '  = {{after2}}'
          ] },
          { pln: 'Withdrawals at {{wn}}/{{wd}} and 6/1 take {{both}}p in the pound between them, leaving {{after2}} of the {{profit}} winnings.' }
        ] },
        { box: 'example', tag: 'Worked example: over the limit', body: [
          { mb: [
            '1/3 and 5/4 withdrawn:',
            '  {{penA}} + {{penB}} = {{over}} pence',
            'Most allowed: {{most}} pence',
            'Kept:',
            '  {{profit}} × ({{hundred}} − {{most}}) ÷ {{hundred}}',
            '  = {{afterMost}}'
          ] },
          { pln: 'The two deductions add up to {{over}}p, more than the limit, so {{most}}p is taken: {{keepShare}}p of each pound of winnings is kept.' }
        ] }
      ]
    },
    {
      title: 'Each-way bets and Starting Price bets',
      body: [
        'On an each-way bet, the deduction comes off the winnings of both parts, the win part and the place part.^[tatts]',
        'A bet struck at the Starting Price has no deduction, because the Starting Price is formed after the withdrawal and already reflects the smaller field; when there is no time to form a new market, the same scale applies.^[tatts]'
      ]
    },
    {
      title: 'What the table does not cover',
      body: [
        'Each row of the scale is a run of prices. A price that falls between two rows, such as 3/7, which is longer than 2/5 and shorter than 4/9, is on neither, and the table does not say how to settle it. How such a bet is settled is the bookmaker\'s to say; this article does not guess.'
      ]
    }
  ],

  faq: [
    { q: 'What is a Rule 4 deduction?', a: 'A cut in the winnings of a bet struck at a fixed price before a horse was withdrawn: a number of pence in each pound of winnings, set by the withdrawn horse\'s price on the Tattersalls scale.' },
    { q: 'Does Rule 4 come off the stake?', a: 'No. It comes off the winnings only. {{stake|gbp}} at {{n}}/{{d}} with a {{wn}}/{{wd}} non-runner keeps {{after}} of the {{profit}} winnings and returns {{ret}}.' },
    { q: 'How much is deducted for a {{wn}}/{{wd}} non-runner?', a: '{{pen}}p in each pound of winnings.' },
    { q: 'What happens if two horses are withdrawn?', a: 'Their deductions are added together, up to a limit of {{most}}p in the pound.' },
    { q: 'Does Rule 4 apply to Starting Price bets?', a: 'Not when there is time to form a new market: the Starting Price is formed after the withdrawal. When there is not, the same scale applies.' }
  ],

  sources: {
    tatts: { publisher: 'Tattersalls Committee (The Jockey Club)', title: 'Rules on Betting and Racecourse Each Way Terms, issued 1 January 2015', url: 'https://int.thejockeyclub.co.uk/globalassets/racecourses/sandown-park/plan-your-day/tatts_rules_each_way_betting_terms_jan_2015.pdf', checked: '19 December 2026' }
  },
  related: { courses: ['horse-racing'], tools: ['rule-4-calculator', 'each-way-calculator'], lessons: ['horse-racing/5'] },
  closing: 'This is a mathematical education article, not betting advice. Every race and price on this page is an example.'
};
