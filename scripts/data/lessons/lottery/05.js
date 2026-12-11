/* Lottery Maths, Module 5: what £2 a week costs.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/lottery/module-5/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * A line's value, £0.9066, is Module 2's. The growth rates (4% and 7% a year)
 * are illustrations, stated as such on the page: not forecasts, not advice.
 */
'use strict';

var inputs = {
  stake: 2, weeks: 52, years: 50,
  // Module 2: what a £2 line is worth on average
  value: 0.9066, price: 2,
  // Illustrative yearly growth rates for the same money saved
  rate1: 0.04, rate2: 0.07,
  whole: 1
};

var results = {
  perYear: { is: 'stake * weeks', as: 'gbpRound' },
  spent:   { is: 'perYear * years', as: 'gbpRound' },
  bought:  { is: 'spent / price', as: 'count' },
  back:    { is: 'bought * value', as: 'gbpRound' },
  lost:    { is: 'spent - back', as: 'gbpRound', sign: 'positive' },
  backShare: { is: 'value / price', as: 'pct1' },
  plus1:   { is: 'whole + rate1', as: 'dec2' },
  plus2:   { is: 'whole + rate2', as: 'dec2' },
  growth1: { is: 'exp(years * ln(plus1))', as: 'dec2' },
  growth2: { is: 'exp(years * ln(plus2))', as: 'dec2' },
  pot1:    { is: 'perYear * (growth1 - whole) / rate1', as: 'gbpRound' },
  pot2:    { is: 'perYear * (growth2 - whole) / rate2', as: 'gbpRound' },
  // The first £104 saved, alone, at 4%: it grows for 49 years
  firstGrows: { is: 'perYear * exp((years - whole) * ln(plus1))', as: 'gbpRound' }
};

module.exports = {
  course: 'lottery',
  module: 5,
  title: 'What £2 a week costs',
  sub: 'One line a week over a lifetime: what it costs, what comes back on average, and what the same money could have become.',
  description: 'One £2 Lotto line a week for fifty years: the total spent, the average paid back, the average lost, and what the money would grow to if saved.',
  next: 'Next: Module 6, on Powerball: two drums, the biggest jackpots, and what a jackpot paid over thirty years is worth today.',

  inputs: inputs,
  results: results,

  problem: [
    'Someone plays one {{stake|gbp}} Lotto line every week from 18 to 68: {{years}} years.',
    'How much do they spend? How much comes back as prizes, on average? And what would the same money have grown to if it had been saved instead?',
    'By the end of this module you\'ll work out all three. (The answers are in section 3.)'
  ],
  one: 'A small, regular cost adds up, and the cost of a habit is what the money would otherwise have become, not just what it costs.',
  outcomes: [
    'Work out the total spent, the average paid back and the average lost over many years of play.',
    'Explain opportunity cost: what money spent could otherwise have become.',
    'Work out what regular saving grows to at a given rate, and why later years add the most.',
    'Say why a growth rate used for an illustration is not a forecast.'
  ],
  why: 'Most people judge £2 a week as trivial, and on any one week it is. The maths shows what it adds up to over the years a habit lasts, so the choice is made with the numbers in view.',

  sections: [
    {
      title: 'The direct cost',
      body: [
        'Start with what goes out. One line a week is {{weeks}} lines a year:',
        { box: 'example', tag: 'Worked example: fifty years', body: [
          { mb: [
            'A year: {{stake|gbp}} × {{weeks}} = {{perYear}}',
            'Spent: {{perYear}} × {{years}} = {{spent}}',
            'Lines: {{spent}} ÷ {{price|gbp}} = {{bought}}',
            'Back: {{bought}} × {{value|gbp4}}',
            '= {{back}}',
            'Lost: {{spent}} − {{back}}',
            '= <span class="hl">{{lost}}</span>'
          ] },
          { pln: 'Fifty years of one line a week costs {{spent}}. On average {{back}} comes back as prizes, {{backShare}} of it, and {{lost}} is lost.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'Someone has played for years and won £10 or £50 now and then. Are they roughly breaking even?',
          { details: { summary: 'Show the answer', body: [
            '<strong>Almost certainly not.</strong> Those wins are already counted: they are part of the {{backShare}} that comes back on average. The small prizes are the reason a line is worth {{value|gbp4}} rather than nothing; they don\'t close the gap to {{price|gbp}}.'
          ] } }
        ] },
        { recap: [
          'One line a week for {{years}} years: {{spent}} spent.',
          'About {{backShare}} comes back on average: {{back}}; {{lost}} is lost.'
        ] }
      ]
    },
    {
      title: 'What the money could become',
      body: [
        { term: '<dfn>Opportunity cost</dfn>: what you give up by using money one way rather than another. The opportunity cost of {{stake|gbp}} a week on Lotto is what that money would have become if it had been used some other way, here saved.' },
        { term: '<dfn>Compound growth</dfn>: growth on growth. Money that grows by a rate each year also earns that rate on what it has already gained, so the longer it is left, the faster it grows.' },
        'Suppose the {{perYear}} a year were saved instead, paid in at the end of each year, growing at a fixed rate. The rates below are illustrations, not forecasts: real savings rates change, and investments can fall as well as rise.',
        { box: 'example', tag: 'Worked example: two rates', body: [
          { mb: [
            'Pot = yearly × (growth − {{whole}}) ÷ rate',
            'Growth: the rate\'s multiplier,',
            '  multiplied {{years}} times',
            'At {{rate1|pct0}}: {{plus1}}, {{years}} times',
            '= {{growth1}}',
            'Pot: about <span class="hl">{{pot1}}</span>',
            'At {{rate2|pct0}}: {{plus2}}, {{years}} times',
            '= {{growth2}}',
            'Pot: about <span class="hl">{{pot2}}</span>'
          ] },
          { pln: 'At {{rate1|pct0}} a year the {{spent}} would grow to about {{pot1}}; at {{rate2|pct0}}, about {{pot2}}. The direct cost is {{spent}}; what is given up is somewhere around these figures, depending on the rate.' }
        ] },
        { wonder: {
          title: 'Why does the pot grow so much more than the money paid in?',
          body: [
            'The first {{perYear}} saved grows for {{years}} years less one, and at {{rate1|pct0}} it alone becomes {{firstGrows}}. The last {{perYear}} doesn\'t grow at all. Early money does most of the work, which is why the pot is so much bigger than the {{spent}} paid in.'
          ]
        } },
        { box: 'trap', tag: 'Trap question', body: [
          'So saving the money instead would definitely have produced {{pot2}}?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> {{rate2|pct0}} a year is an illustration. Nobody knows what rate money will earn over fifty years; savings rates change, and investments can fall as well as rise. The point is the size of the gap between what is spent and what the same money could become, not a promise.'
          ] } }
        ] },
        { recap: [
          'Opportunity cost: what the money could otherwise have become.',
          'At {{rate1|pct0}}, {{perYear}} a year for {{years}} years is about {{pot1}}; at {{rate2|pct0}}, about {{pot2}}.',
          'The rates are illustrations, not forecasts.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Spent: {{perYear}} × {{years}} = {{spent}}',
            'Back, on average: {{back}}',
            'Lost, on average: {{lost}}',
            'Saved instead, at {{rate1|pct0}}: {{pot1}}'
          ] },
          { pln: 'Fifty years of one line a week costs {{spent}}, pays back about {{back}} on average and loses about {{lost}}. Saved at {{rate1|pct0}} a year instead, the same money would come to about {{pot1}}. Whether the line is worth it to you is your decision; these are the figures.' }
        ] },
        { box: 'think', body: [
          '"Two pounds, fifty-two weeks: about a hundred a year. Fifty years: five thousand two hundred. Less than half comes back. Saved, it would have tripled."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'How much do {{years}} years of one {{stake|gbp}} line a week cost?',
              verdict: '{{spent}}.',
              a: '{{stake|gbp}} × {{weeks}} = {{perYear}} a year; {{perYear}} × {{years}} = {{spent}}.',
              think: '"A hundred and four a year, times fifty."'
            },
            {
              q: 'A line is worth {{value|gbp4}} on average. How much of the {{spent}} comes back as prizes on average?',
              verdict: '{{back}}.',
              a: '{{spent}} ÷ {{price|gbp}} = {{bought}} lines; {{bought}} × {{value|gbp4}} = {{back}}.',
              think: '"Two thousand six hundred lines at about ninety-one pence each."'
            },
            {
              q: 'Is the money lost on the lottery the whole cost of the habit?',
              verdict: 'No.',
              a: 'The full cost also includes what the money could have become: its opportunity cost. At {{rate1|pct0}} a year, the {{spent}} spent could have grown to about {{pot1}}.',
              think: '"What it costs, and what it could have been: two different numbers."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: '{{stake|gbp}} a week is too small to matter.', right: 'over {{years}} years it is {{spent}}, and about {{lost}} of it is lost on average.' },
            { wrong: 'the small wins along the way cover it.', right: 'they are already in the {{backShare}} paid back.' },
            { wrong: 'the cost is only what\'s lost.', right: 'the opportunity cost is what the money could have become: about {{pot1}} at {{rate1|pct0}}.' },
            { wrong: 'an illustrative growth rate is what you\'d have got.', right: 'it is an illustration; real rates change, and investments can fall.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Spent: weekly × {{weeks}} × years',
            'Back on average: lines × value',
            'Lost: spent − back',
            'Saved yearly at rate r for n years:',
            '  yearly × (({{whole}} + r)ⁿ − {{whole}}) ÷ r'
          ] }
        ] },
        { recap: [
          '{{years}} years of one line a week: {{spent}} spent, about {{back}} back, about {{lost}} lost.',
          'Opportunity cost: saved at {{rate1|pct0}}, about {{pot1}}.',
          'Growth rates are illustrations, not forecasts.'
        ] }
      ]
    }
  ],

  tool: { name: 'cost', intro: 'Type a weekly spend, the years, the share paid back and an illustrative growth rate, and see the total spent, the average lost and what the same money saved would come to.' },

  practice: [
    { q: 'One {{stake|gbp}} line a week: how much is that a year?', answer: 'perYear', explain: '{{stake|gbp}} × {{weeks}} = {{perYear}}.' },
    { q: 'How much is spent in {{years}} years?', answer: 'spent', explain: '{{perYear}} × {{years}} = {{spent}}.' },
    { q: 'How many lines is that?', answer: 'bought', explain: '{{spent}} ÷ {{price|gbp}} = {{bought}}.' },
    { q: 'At {{value|gbp4}} a line, how much comes back as prizes on average?', answer: 'back', explain: '{{bought}} × {{value|gbp4}} = {{back}}.' },
    { q: 'How much is lost on average?', answer: 'lost', explain: '{{spent}} − {{back}} = {{lost}}.' },
    { q: 'What is the opportunity cost of the habit?', options: ['Only the money lost', 'What the money could have become if used another way', 'Nothing, if you enjoy it'], answer: 'What the money could have become if used another way', explain: 'Opportunity cost is what you give up: here, what the {{spent}} could have grown to, about {{pot1}} at {{rate1|pct0}} a year.' },
    { q: 'Does a {{rate2|pct0}} illustration mean the money would have grown to {{pot2}}?', options: ['Yes', 'No, it is an illustration, not a forecast'], answer: 'No, it is an illustration, not a forecast', explain: 'Real rates change, and investments can fall as well as rise.' }
  ]
};
