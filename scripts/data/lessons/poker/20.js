/* Poker School, Module 20: Tilt and Discipline.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/poker/module-20/index.html; the format and the teaching standard are
 * in .claude/rules/lesson-standard.md.
 *
 * What playing badly costs, in big blinds and pounds. Every number is
 * arithmetic on the inputs. The win rates (best game, on tilt, when tired, at
 * each table), the share of hands played on tilt and the hands played in a
 * year are all assumptions for illustration: the lesson says so each time,
 * and the tool lets a learner put in their own.
 */
'use strict';

var inputs = {
  best: 8, tiltLoss: 15, tiltShare: 0.3, whole: 1, per: 100,
  handsWeek: 2000, weeks: 52, bb: 2,
  // After a big loss, tilt is more likely
  stuckShare: 0.6,
  // A long session, in blocks of hands, with a falling win rate
  h1: 150, r1: 8, h2: 100, r2: 5, h3: 100, r3: 2, h4: 100, loss4: 3,
  // Two tables
  tough: 2, soft: 8, tableHands: 50000,
  // Your turn
  qShare: 0.2
};

function blend(share) { return '(whole - ' + share + ') * best - ' + share + ' * tiltLoss'; }
var year = 'handsWeek * weeks';
var cost = 'best - (' + blend('tiltShare') + ')';

var results = {
  bestShare: { is: 'whole - tiltShare', as: 'pct0' },
  bestPart: { is: '(whole - tiltShare) * best', as: 'signed1' },
  tiltPart: { is: '0 - tiltShare * tiltLoss', as: 'signed1' },
  blended: { is: blend('tiltShare'), as: 'signed1' },
  cost: { is: cost, as: 'dec1' },
  yearHands: { is: year, as: 'count' },
  yearHundreds: { is: year + ' / per', as: 'count' },
  costBb: { is: '(' + cost + ') * ' + year + ' / per', as: 'countRound' },
  costPounds: { is: '(' + cost + ') * ' + year + ' / per * bb', as: 'gbpRound' },
  gap: { is: 'best + tiltLoss', as: 'count' },
  breakEven: { is: 'best / (best + tiltLoss)', as: 'pct1' },
  // After a loss
  stuckBestShare: { is: 'whole - stuckShare', as: 'pct0' },
  stuckBestPart: { is: '(whole - stuckShare) * best', as: 'signed1' },
  stuckTiltPart: { is: '0 - stuckShare * tiltLoss', as: 'signed1' },
  stuckBlend: { is: blend('stuckShare'), as: 'signed1' },
  stuckLoss: { is: '0 - (' + blend('stuckShare') + ')', as: 'dec1' },
  // A long session
  s1: { is: 'r1 * h1 / per', as: 'signed1' },
  s2: { is: 'r2 * h2 / per', as: 'signed1' },
  s3: { is: 'r3 * h3 / per', as: 'signed1' },
  s4: { is: '0 - loss4 * h4 / per', as: 'signed1' },
  t1: { is: 'r1 * h1 / per', as: 'signed1' },
  t2: { is: 'r1 * h1 / per + r2 * h2 / per', as: 'signed1' },
  t3: { is: 'r1 * h1 / per + r2 * h2 / per + r3 * h3 / per', as: 'signed1' },
  t4: { is: 'r1 * h1 / per + r2 * h2 / per + r3 * h3 / per - loss4 * h4 / per', as: 'signed1' },
  lastCost: { is: 'loss4 * h4 / per', as: 'dec1' },
  // Two tables
  tableHundreds: { is: 'tableHands / per', as: 'count' },
  toughBb: { is: 'tough * tableHands / per', as: 'count' },
  softBb: { is: 'soft * tableHands / per', as: 'count' },
  toughPounds: { is: 'tough * tableHands / per * bb', as: 'gbp' },
  softPounds: { is: 'soft * tableHands / per * bb', as: 'gbp' },
  tableGap: { is: '(soft - tough) * tableHands / per * bb', as: 'gbp', sign: 'positive' },
  // Your turn
  qBestShare: { is: 'whole - qShare', as: 'pct0' },
  qBlend: { is: blend('qShare'), as: 'signed1' },
  qCost: { is: 'best - (' + blend('qShare') + ')', as: 'dec1' },
  qPounds: { is: '(best - (' + blend('qShare') + ')) * ' + year + ' / per * bb', as: 'gbpRound' },
  saved: { is: '(' + cost + ') * ' + year + ' / per * bb - (best - (' + blend('qShare') + ')) * ' + year + ' / per * bb', as: 'gbpRound' }
};

module.exports = {
  course: 'poker',
  module: 20,
  title: 'Tilt and discipline',
  sub: 'What your worst play costs you, when to stop, and why the table you choose matters more than how you play it.',
  description: 'Tilt in numbers: what playing badly part of the time does to a win rate, why past losses don\'t change the next hand, and when to stop.',
  next: 'Next: Module 21, bluffing in practice: semi-bluffs, pots with several players, and the player who goes all-in every hand.',

  inputs: inputs,
  results: results,

  hands: {},

  problem: [
    'You are a good player. Assume that at your best you win {{best}} big blinds per {{per}} hands. But after a bad loss you play angry for a while, and then you lose {{tiltLoss}} big blinds per {{per}}.',
    'Assume that happens on {{tiltShare|pct0}} of the hands you play. The other {{bestShare}} you play your best game.',
    'Seventy percent of the time you\'re winning {{best}}. So you\'re still a comfortable winner overall? (It\'s worked out in section 1.)'
  ],
  one: 'A win rate is an average over all your hands, so the hands you play badly are part of it, and cutting them is usually worth more than playing your good hands better.',
  outcomes: [
    'Work out a win rate that mixes good play and bad.',
    'Work out what tilt costs in a year.',
    'Explain why past losses don\'t change what the next hand is worth.',
    'Work out when a longer session or a tougher table costs money.'
  ],
  why: 'Most players study strategy to win a little more at their best. The bigger leak is usually the hands they play at their worst.',

  sections: [
    {
      title: 'What tilt costs',
      body: [
        { term: '<dfn>Tilt</dfn>: playing worse than you can because of how you feel, usually after losing.' },
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          'Weight each win rate by how often you play that way:',
          { mb: [
            'Best game:  {{bestShare}} × {{best}} = {{bestPart}}',
            'On tilt:    {{tiltShare|pct0}} × −{{tiltLoss}} = {{tiltPart}}',
            'Overall:  {{bestPart}} + ({{tiltPart}})',
            '  = <span class="hl">{{blended}}</span>'
          ] },
          { pln: 'Your real win rate is {{blended}} big blinds per {{per}} hands, not {{best}}. Tilt on three hands in ten takes away {{cost}} of the {{best}}.' }
        ] },
        { box: 'think', body: [
          '"What do I win at my best, and what do I lose at my worst? How often is each? Weight them and add: that is my real win rate."'
        ] },
        'Now put a year on it. Assume you play {{handsWeek|count}} hands a week, {{weeks}} weeks a year, in a game with a {{bb|gbp}} big blind:',
        { mb: [
          'Hands:  {{handsWeek|count}} × {{weeks}} = {{yearHands}}',
          'Cost:  {{cost}} × {{yearHundreds}} = {{costBb}} big blinds',
          'In pounds:  {{costBb}} × {{bb|gbp}} = {{costPounds}}'
        ] },
        { pln: 'On these assumptions tilt costs {{costPounds}} a year. No improvement to your best game is likely to be worth as much.' },
        { box: 'trap', tag: 'Trap question: how much tilt can a winner afford?', body: [
          'With these two win rates, what share of hands on tilt turns a winning player into a losing one?',
          { details: { summary: 'Show the answer', body: [
            '<strong>{{breakEven}}.</strong> Each hand moved from best to tilt costs {{best}} + {{tiltLoss}} = {{gap}} per {{per}}. The whole {{best}} is gone when the share reaches {{best}} ÷ {{gap}} = {{breakEven}}. At {{tiltShare|pct0}} you are already most of the way there.'
          ] } }
        ] },
        { recap: [
          'Real win rate = each win rate × how often you play that way, added up.',
          'Here: {{blended}}, not {{best}}.',
          'On these assumptions tilt costs {{costPounds}} a year.'
        ] }
      ]
    },
    {
      title: 'Money already lost',
      body: [
        { term: '<dfn>Sunk cost</dfn>: money already spent or lost, which no decision can bring back.' },
        'The cards have no memory. What you expect to win over the next {{per}} hands depends on how well you play them, not on whether you are ahead or behind. A good player at their best expects +{{best}} whether they are up five buy-ins or down five.',
        'What losing can change is you. Assume that when you are well behind, you play on tilt for {{stuckShare|pct0}} of hands, not {{tiltShare|pct0}}:',
        { mb: [
          'Best game:  {{stuckBestShare}} × {{best}} = {{stuckBestPart}}',
          'On tilt:    {{stuckShare|pct0}} × −{{tiltLoss}} = {{stuckTiltPart}}',
          'Overall:  {{stuckBestPart}} + ({{stuckTiltPart}})',
          '  = {{stuckBlend}}'
        ] },
        { pln: 'In that state you expect to lose {{stuckLoss}} big blinds for every {{per}} more hands you play. Stopping is worth nought, which is better.' },
        { box: 'trap', tag: 'Trap question: "I need to win it back"', body: [
          'You are down five buy-ins tonight. Does that make it more important to keep playing?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> The loss is the same whether you stop or go on. The only question is what the next hands are worth, and if you are tilting they are worth less than nothing. Tonight\'s result is fixed. The next session starts from nought, whenever you choose to play it.'
          ] } }
        ] },
        { wonder: {
          title: 'What if I can\'t stop when I\'m losing?',
          body: [
            'Then it is more than tilt. Chasing losses, and finding it hard to stop, are warning signs that gambling is causing harm. The support services listed at the foot of this page are there for exactly that, and talking to one of them is a strong move, not a weak one.'
          ]
        } },
        { recap: [
          'Past results don\'t change what the next hand is worth.',
          'Your state of mind does: on these assumptions, {{stuckBlend}} per {{per}} when well behind.',
          'When the next hands are worth less than nothing, stop.'
        ] }
      ]
    },
    {
      title: 'When to stop',
      body: [
        'Tiredness works the same way as tilt, only more slowly. Assume your win rate falls through a long session like this:',
        { table: {
          head: ['Part of the session', 'Hands', 'Win rate per {{per}}', 'Result', 'Running total'],
          numeric: [1, 2, 3, 4],
          rows: [
            ['Fresh', '{{h1}}', '+{{r1}}', '{{s1}}', '{{t1}}'],
            ['A little tired', '{{h2}}', '+{{r2}}', '{{s2}}', '{{t2}}'],
            ['Tired', '{{h3}}', '+{{r3}}', '{{s3}}', '{{t3}}'],
            ['Exhausted', '{{h4}}', '−{{loss4}}', '{{s4}}', '{{t4}}']
          ]
        } },
        { mb: [
          'After three parts:  {{t3}}',
          'Last part:  −{{loss4}} × {{h4}} ÷ {{per}} = {{s4}}',
          'After four:  {{t3}} + ({{s4}}) = {{t4}}'
        ] },
        { pln: 'The last {{h4}} hands cost {{lastCost}} big blinds. You played longer and went home with less.' },
        { why: 'the right time to stop is when your win rate for the next hands drops to nought, not when you are ahead, behind, or out of time.' },
        { recap: [
          'A falling win rate is still profit until it reaches nought.',
          'Past that point, every extra hand costs money.',
          'Here the last part turns {{t3}} into {{t4}}.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        'The same sum covers the choice of game. Assume two tables at the same stakes: at one, full of strong players, you win {{tough}} big blinds per {{per}}; at the other, with weaker players, {{soft}}. Over {{tableHands|count}} hands with a {{bb|gbp}} big blind:',
        { mb: [
          'Tough table:  {{tough}} × {{tableHundreds}} = {{toughBb}}',
          '  × {{bb|gbp}} = {{toughPounds}}',
          'Soft table:   {{soft}} × {{tableHundreds}} = {{softBb}}',
          '  × {{bb|gbp}} = {{softPounds}}'
        ] },
        { pln: 'The same player, the same hands, and {{tableGap}} more from sitting at the right table.' },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'You cut your tilt from {{tiltShare|pct0}} of hands to {{qShare|pct0}}. What is your win rate now?',
              verdict: '{{qBlend}}.',
              a: '{{qBestShare}} × {{best}} − {{qShare|pct0}} × {{tiltLoss}} = {{qBlend}}.',
              think: '"Eight tenths at plus eight, two tenths at minus fifteen."'
            },
            {
              q: 'On the same yearly hands and stakes, how much does that cut in tilt save in a year?',
              verdict: '{{saved}}.',
              a: 'Tilt now costs {{qCost}} per {{per}}: {{qPounds}} a year, down from {{costPounds}}.',
              think: '"Each tenth of my hands moved off tilt is worth 2.3 per hundred."'
            },
            {
              q: 'In the long session, after which part should you have stopped?',
              verdict: 'After the third.',
              a: 'The running total peaks at {{t3}}; the fourth part loses {{lastCost}}.',
              think: '"Stop when the next hands are worth nothing or less."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'judging yourself by your best game.', right: 'your win rate includes your worst hands, weighted by how often.' },
            { wrong: '"I\'m stuck, so I have to keep playing."', right: 'the loss is sunk; ask only what the next hands are worth.' },
            { wrong: 'playing on because the game is good, however tired you are.', right: 'stop when your own win rate reaches nought.' },
            { wrong: 'sitting at the first table with a seat.', right: 'the table can be worth more than any strategy change.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Real win rate = best × its share',
            '  + worst × its share',
            'Cost of tilt = best − real win rate',
            'Break-even tilt share',
            '  = best ÷ (best + tilt loss)',
            'Past losses: not in the sum',
            'Stop when the next hands',
            '  are worth nought or less'
          ] }
        ] },
        { recap: [
          'Your real win rate is an average over your best and your worst.',
          'The opening problem: {{blended}} per {{per}}, not {{best}}.',
          'Cutting bad hands, stopping in time and choosing the table are all worth money.'
        ] }
      ]
    }
  ],

  tool: { name: 'tilt', intro: 'Type your own win rates and how often you tilt; it works out your real win rate and what tilt costs in a year, as in section 1.' },

  practice: [
    { q: 'You win {{best}} per {{per}} at your best on {{bestShare}} of hands. How much does that part add to your win rate?', answer: 'bestPart', explain: '{{bestShare}} × {{best}} = {{bestPart}}.' },
    { q: 'You lose {{tiltLoss}} per {{per}} on tilt, on {{tiltShare|pct0}} of hands. How much does that part add (give a minus sign)?', answer: 'tiltPart', explain: '{{tiltShare|pct0}} × −{{tiltLoss}} = {{tiltPart}}.' },
    { q: 'What is your overall win rate, in big blinds per {{per}} hands?', answer: 'blended', explain: '{{bestPart}} + ({{tiltPart}}) = {{blended}}.' },
    { q: 'How many big blinds per {{per}} hands is tilt costing you?', answer: 'cost', explain: '{{best}} − {{blended|dec1}} = {{cost}}.' },
    { q: 'You play {{handsWeek|count}} hands a week for {{weeks}} weeks. How many hands a year?', answer: 'yearHands', explain: '{{handsWeek|count}} × {{weeks}} = {{yearHands}}.' },
    { q: 'At {{cost}} per {{per}} hands, with a {{bb|gbp}} big blind, what does tilt cost in a year, in pounds?', answer: 'costPounds', explain: '{{cost}} × {{yearHundreds}} × {{bb|gbp}} = {{costPounds}}.' },
    { q: 'At what share of hands on tilt does this player stop winning?', answer: 'breakEven', explain: '{{best}} ÷ ({{best}} + {{tiltLoss}}) = {{breakEven}}.' },
    { q: 'You are down five buy-ins. What is the next hand worth compared with when you were level, if you play it equally well?', options: ['More', 'The same', 'Less'], answer: 'The same', explain: 'The cards have no memory; past losses are sunk.' },
    { q: 'When well behind, this player tilts on {{stuckShare|pct0}} of hands. What is their win rate then (give a minus sign)?', answer: 'stuckBlend', explain: '{{stuckBestPart}} + ({{stuckTiltPart}}) = {{stuckBlend}}.' },
    { q: 'In that state, which is worth more: playing another {{per}} hands, or stopping?', options: ['Playing on', 'Stopping'], answer: 'Stopping', explain: 'Playing on is worth {{stuckBlend}} big blinds; stopping is worth nought.' },
    { q: 'In the long session, what is the running total after the first three parts, in big blinds?', answer: 't3', explain: '{{s1}}, {{s2}} and {{s3}}: {{t3}}.' },
    { q: 'And after the fourth part?', answer: 't4', explain: '{{t3}} + ({{s4}}) = {{t4}}.' },
    { q: 'At the soft table you win {{soft}} per {{per}}. Over {{tableHands|count}} hands with a {{bb|gbp}} big blind, how many pounds is that?', answer: 'softPounds', explain: '{{soft}} × {{tableHundreds}} × {{bb|gbp}} = {{softPounds}}.' },
    { q: 'How much more is that than the tough table, where you win {{tough}} per {{per}}?', answer: 'tableGap', explain: '{{softPounds}} − {{toughPounds}} = {{tableGap}}.' }
  ]
};
