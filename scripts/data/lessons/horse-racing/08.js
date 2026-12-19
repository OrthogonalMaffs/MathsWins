/* Horse Racing Maths, Module 8: Several runners (dutching).
 *
 * Content only; built by scripts/build-lessons.js into
 * academy/horse-racing/module-8/index.html. Started from Sports Betting
 * Module 2's equal-return stakes; the tool uses spread() in
 * /assets/betting-engine.js. Every race and price is invented.
 *
 * The stakes are found the way a bettor would by hand: first stakes that pay
 * the same amount, any amount (here a sum every price divides), then scaled
 * to the money to be staked, to the penny.
 */
'use strict';

var inputs = {
  total: 100,
  n1: 3, d1: 1, n2: 4, d2: 1, n3: 6, d3: 1,
  pay: 140,
  hundred: 100, whole: 1
};

var results = {
  dec1: { is: 'n1 / d1 + whole', as: 'int' },
  dec2: { is: 'n2 / d2 + whole', as: 'int' },
  dec3: { is: 'n3 / d3 + whole', as: 'int' },
  // Stakes that pay `pay` on any of the three
  a1: { is: 'pence(pay / dec1)', as: 'gbpAbs', sign: 'positive' },
  a2: { is: 'pence(pay / dec2)', as: 'gbpAbs', sign: 'positive' },
  a3: { is: 'pence(pay / dec3)', as: 'gbpAbs', sign: 'positive' },
  aSum: { is: 'a1 + a2 + a3', as: 'gbpAbs', sign: 'positive' },
  // Scaled to `total`
  s1: { is: 'pence(a1 * total / aSum)', as: 'gbpAbs', sign: 'positive' },
  s2: { is: 'pence(a2 * total / aSum)', as: 'gbpAbs', sign: 'positive' },
  s3: { is: 'pence(a3 * total / aSum)', as: 'gbpAbs', sign: 'positive' },
  back: { is: 'pence(total * pay / aSum)', as: 'gbpAbs', sign: 'positive' },
  chance: { is: 'aSum / pay', as: 'pct2' },
  profit: { is: 'back - total', as: 'gbpAbs', sign: 'positive' },
  asOne: { is: 'back / total', as: 'dec2' }
};

module.exports = {
  course: 'horse-racing',
  module: 8,
  title: 'Several runners',
  sub: 'Backing more than one horse in a race with stakes that pay the same whichever of them wins: dutching, and the one price it adds up to.',
  description: 'Dutching in horse racing: equal-return stakes across several runners, worked by hand, the combined chance, and why it guarantees nothing.',
  next: 'Next: Module 9, where you bet on the order the horses finish in: forecasts and tricasts.',

  inputs: inputs,
  results: results,

  problem: [
    'You think one of three horses in an invented race will win, priced at <strong>{{n1}}/{{d1}}</strong>, <strong>{{n2}}/{{d2}}</strong> and <strong>{{n3}}/{{d3}}</strong>. You have {{total|gbp}} and want the same amount back whichever of the three wins.',
    'How much goes on each, what comes back, and is that a guaranteed profit?',
    'Section 1 finds the stakes; section 2 answers the last question.'
  ],
  one: 'Stake on each runner in proportion to its implied chance and every winner pays the same; the three together are one bet at a shorter price, and lose everything if none of them wins.',
  outcomes: [
    'Work out stakes on several runners that return the same whichever wins.',
    'Find what comes back, and the combined chance the prices imply.',
    'Turn a dutched bet into the single price it amounts to.',
    'Explain why dutching does not guarantee a profit.'
  ],
  why: 'Backing two or three horses is common, and getting the stakes right by hand is quick once you see the shortcut. It also shows exactly what the combined bet is worth.',

  sections: [
    {
      title: 'Stakes that pay the same',
      body: [
        { term: '<dfn>Dutching</dfn>: backing several runners in one race with stakes chosen so that each returns the same amount if it wins.' },
        'A stake that returns an amount P at a decimal price is P ÷ the price. So first pick any P that the decimal prices divide into ({{dec1}}, {{dec2}} and {{dec3}} all divide {{pay|gbp}}), then scale the stakes to the money you have.',
        { box: 'example', tag: 'Worked example: {{total|gbp}} across three runners', body: [
          { mb: [
            'To return {{pay|gbp}}:',
            '{{n1}}/{{d1}}:  {{pay|gbp}} ÷ {{dec1}} = {{a1}}',
            '{{n2}}/{{d2}}:  {{pay|gbp}} ÷ {{dec2}} = {{a2}}',
            '{{n3}}/{{d3}}:  {{pay|gbp}} ÷ {{dec3}} = {{a3}}',
            'Total:  {{a1}} + {{a2}} + {{a3}}',
            '  = {{aSum}}',
            '',
            'Scaled to {{total|gbp}}:',
            '{{n1}}/{{d1}}:  {{a1}} × {{total}} ÷ {{aSum}} = {{s1}}',
            '{{n2}}/{{d2}}:  {{a2}} × {{total}} ÷ {{aSum}} = {{s2}}',
            '{{n3}}/{{d3}}:  {{a3}} × {{total}} ÷ {{aSum}} = {{s3}}',
            'Back:  {{total|gbp}} × {{pay}} ÷ {{aSum}}',
            '  = <span class="hl">{{back}}</span>'
          ] },
          { pln: 'Stakes of {{s1}}, {{s2}} and {{s3}} return about {{back}} whichever of the three wins: the stakes are rounded to the penny, so the returns can differ by a penny or two.' }
        ] },
        { box: 'think', body: [
          '"Four, five and seven all go into a hundred and forty. Thirty-five, twenty-eight and twenty: eighty-three pounds to get a hundred and forty back. Scale that to a hundred."'
        ] },
        { recap: [
          'Each stake is the same return ÷ that runner\'s decimal price.',
          '{{total|gbp}} across {{n1}}/{{d1}}, {{n2}}/{{d2}} and {{n3}}/{{d3}}: {{s1}}, {{s2}} and {{s3}}, for {{back}} back.'
        ] }
      ]
    },
    {
      title: 'One bet at a shorter price',
      body: [
        'The {{aSum}} that returns {{pay|gbp}} is the combined implied chance of the three, as a share of the return.',
        { mb: [
          'Chance:  {{aSum}} ÷ {{pay|gbp}} = {{chance}}',
          'As one price:  {{back}} ÷ {{total|gbp}} = {{asOne}}'
        ] },
        { pln: 'Together the three runners are one bet at a decimal price of {{asOne}}, that the prices say wins {{chance}} of the time. The margin is in every one of the three prices, so it is in the combined price too.' },
        { box: 'trap', tag: 'Trap question: a guaranteed profit?', body: [
          'Whichever of the three wins, you get {{back}} for {{total|gbp}}. So dutching guarantees a {{profit}} profit. Right?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> The profit comes only if one of the three wins. If any of the other runners wins, all {{total|gbp}} is lost. The prices say one of the three wins {{chance}} of the time, so they say the bet loses everything about two times in five.'
          ] } }
        ] },
        { box: 'think', body: [
          '"Dutching doesn\'t remove the risk; it turns three bets into one shorter one."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'Stakes that return {{pay|gbp}} on {{n1}}/{{d1}}, {{n2}}/{{d2}} and {{n3}}/{{d3}} come to {{aSum}}. What stake on the {{n2}}/{{d2}} runner, scaled to {{total|gbp}}?',
              verdict: '{{s2}}.',
              a: '{{a2}} × {{total}} ÷ {{aSum}} = {{s2}}.',
              think: '"Its share of the eighty-three, scaled to a hundred."'
            },
            {
              q: 'What comes back if any of the three wins?',
              verdict: '{{back}}.',
              a: '{{total|gbp}} × {{pay}} ÷ {{aSum}} = {{back}}.',
              think: '"Eighty-three gets a hundred and forty; a hundred gets proportionally more."'
            },
            {
              q: 'What combined chance do the three prices imply?',
              verdict: '{{chance}}.',
              a: '{{aSum}} ÷ {{pay|gbp}} = {{chance}}.',
              think: '"The share of the return the stakes cost."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'splitting the money equally between the runners.', right: 'stake in proportion to each runner\'s implied chance, or the returns differ.' },
            { wrong: 'calling the {{profit}} a guaranteed profit.', right: 'it is paid only if one of the three wins: {{chance}} of the time, going by the prices.' },
            { wrong: 'thinking dutching gets round the margin.', right: 'every price carries it, so the combined price does too.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Stake to return P = P ÷ decimal',
            'Scale: stake × money ÷ total',
            'Back = money × P ÷ total',
            'Combined chance = total ÷ P',
            'As one price = back ÷ money'
          ] }
        ] },
        { recap: [
          'A dutched bet is one bet at the combined price: {{asOne}} here.',
          'It loses everything if none of the runners backed wins.'
        ] }
      ]
    }
  ],

  tool: { name: 'dutch', intro: 'Type the prices of the runners you want to back and the money to stake; it gives each stake, what comes back and the combined chance.' },

  practice: [
    { q: 'What stake on {{n1}}/{{d1}} returns {{pay|gbp}}?', answer: 'a1', explain: '{{pay|gbp}} ÷ {{dec1}} = {{a1}}.' },
    { q: 'Scaled to {{total|gbp}}, what goes on the {{n1}}/{{d1}} runner?', answer: 's1', explain: '{{a1}} × {{total}} ÷ {{aSum}} = {{s1}}.' },
    { q: 'And on the {{n3}}/{{d3}} runner?', answer: 's3', explain: '{{a3}} × {{total}} ÷ {{aSum}} = {{s3}}.' },
    { q: 'What comes back if one of the three wins?', answer: 'back', explain: '{{total|gbp}} × {{pay}} ÷ {{aSum}} = {{back}}.' },
    { q: 'What combined chance do the three prices imply?', answer: 'chance', explain: '{{aSum}} ÷ {{pay|gbp}} = {{chance}}.' },
    { q: 'A horse you did not back wins. What do you get back from the dutched {{total|gbp}}?', options: ['Nothing', 'Your stakes back', 'The smallest return'], answer: 'Nothing', explain: 'All three bets lose: the whole {{total|gbp}} is gone.' }
  ]
};
