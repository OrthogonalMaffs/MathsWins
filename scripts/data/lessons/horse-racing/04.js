/* Horse Racing Maths, Module 4: Chances of a place.
 *
 * Content only; built by scripts/build-lessons.js into
 * academy/horse-racing/module-4/index.html.
 *
 * The invented race of Module 2 again. Each runner's chance of finishing in
 * the first three is worked out with the Harville model, written below as a
 * formula over the fair chances (every order of the first three finishers),
 * so the builder and the test both work it out; /assets/racing-engine.js
 * (placeChances) gives the same figures. Source, cited in the page:
 * D. A. Harville, Journal of the American Statistical Association 68 (1973).
 */
'use strict';

var N = [5, 7, 4, 6, 8, 10, 14, 20], D = [2, 2, 1, 1, 1, 1, 1, 1];

var inputs = { pay: 1000, whole: 1 };
N.forEach(function (n, i) { inputs['n' + (i + 1)] = n; inputs['d' + (i + 1)] = D[i]; });

var results = {};
for (var i = 1; i <= 8; i++) results['i' + i] = { is: 'd' + i + ' / (n' + i + ' + d' + i + ')', as: 'pct2' };
results.book = { is: 'i1 + i2 + i3 + i4 + i5 + i6 + i7 + i8', as: 'pct2' };
for (i = 1; i <= 8; i++) results['p' + i] = { is: 'i' + i + ' / book', as: 'pct2' };

// Harville: the chance runner k finishes in the first three.
function placeFormula(k) {
  var terms = ['p' + k], a, b;
  for (a = 1; a <= 8; a++) if (a !== k) terms.push('p' + a + ' * p' + k + ' / (whole - p' + a + ')');
  for (a = 1; a <= 8; a++) for (b = 1; b <= 8; b++) {
    if (a === k || b === k || a === b) continue;
    terms.push('p' + a + ' * p' + b + ' / (whole - p' + a + ') * p' + k + ' / (whole - p' + a + ' - p' + b + ')');
  }
  return terms.join(' + ');
}
for (i = 1; i <= 8; i++) results['pl' + i] = { is: placeFormula(i), as: 'pct2' };

// Section 1: the 10/1 runner second behind the favourite
results.notFav = { is: 'whole - p1', as: 'pct2' };
results.cond = { is: 'p6 / notFav', as: 'pct2' };
results.favThen = { is: 'p1 * cond', as: 'pct1' };
// Section 2: the value of each part, per £1, at these chances
for (i = 1; i <= 8; i++) results['s' + i] = { is: 'pence(pay * d' + i + ' / (n' + i + ' + d' + i + '))', as: 'gbpAbs', sign: 'positive' };
results.cost = { is: 's1 + s2 + s3 + s4 + s5 + s6 + s7 + s8', as: 'gbpAbs', sign: 'positive' };
results.back = { is: 'pay / cost', as: 'pct2' };
results.winV = { is: 'back - whole', as: 'pct2' };
results.dec6 = { is: 'n6 / d6 + whole', as: 'int' };
results.pNum = { is: 'n6 / (d6 * five)', as: 'int' };
results.pDec = { is: 'pNum + whole', as: 'int' };
results.placeV = { is: 'pl6 * pDec - whole', as: 'pct2' };
// The trap: three times the win chance
results.triple = { is: 'three * p6', as: 'pct1' };
results.tripleFav = { is: 'three * p1', as: 'pct1' };
inputs.three = 3; inputs.five = 5;

module.exports = {
  course: 'horse-racing',
  module: 4,
  title: 'Chances of a place',
  sub: 'From each runner\'s chance of winning to its chance of finishing in the places, with the Harville model, and what that says about each part of an each-way bet.',
  description: 'Place chances in horse racing: the Harville model from win chances on an invented race, what each part of an each-way bet is worth, and the limits.',
  next: 'Next: Module 5, where a horse is withdrawn before the off and Rule 4 takes a deduction from your winnings.',

  inputs: inputs,
  results: results,

  problem: [
    'In Module 2\'s invented race, the {{n6}}/{{d6}} runner has a fair chance of winning of {{p6}}. It is an eight-runner race, so each-way pays three places.',
    'What is its chance of finishing in the first three? Three times {{p6}}? And at a fifth the odds, is the place part of an each-way bet on it any better value than the win part?',
    'Section 1 answers the first question, section 3 the trap in the second, and section 2 the value.'
  ],
  one: 'A runner\'s chance of a place adds up its chance of finishing first, second and third, and the Harville model gives each from the win chances alone.',
  outcomes: [
    'Work out the chance a runner finishes second, given which horse wins, with the Harville model.',
    'Read each runner\'s place chance in a race from the model.',
    'Work out what each part of an each-way bet is worth per pound at those chances.',
    'Say what the model leaves out.'
  ],
  why: 'The place part of an each-way bet is priced by a fixed fraction of the win odds, not by the horse\'s chance of a place. Only a place chance tells you what that part is worth.',

  sections: [
    {
      title: 'From winning to placing',
      body: [
        'The fair chances of Module 2 say how likely each runner is to win. To be placed, a runner must finish first, second or third, so we need the chance of each.',
        { term: '<dfn>The Harville model</dfn>: a way to work out the chance of any finishing order from the win chances alone. Once a horse has won, each remaining horse\'s chance of coming next is its win chance as a share of the win chances of the horses left.' },
        { box: 'example', tag: 'Worked example: second behind the favourite', body: [
          'The favourite\'s fair chance is {{p1}}. If it wins, the other seven share the rest: {{whole|pct0}} − {{p1}} = {{notFav}}. The {{n6}}/{{d6}} runner\'s share of that:',
          { mb: [
            'If the favourite wins, {{n6}}/{{d6}} next:',
            '  {{p6|pct3}} ÷ {{notFav|pct3}} = {{cond}}'
          ] },
          { pln: 'Given that the favourite wins, the {{n6}}/{{d6}} runner is second {{cond}} of the time, so the chance of that one order is {{p1}} times {{cond}}, about {{favThen}}. Add up every way the runner can finish second, and every way it can finish third, and you have its place chance.' }
        ] },
        { box: 'think', body: [
          '"If the favourite is out of the way, my horse\'s chance of the next place is its share of what\'s left."'
        ] },
        'Done for every order of the first three, the model gives these place chances for the invented race. (Source for the model: D. A. Harville, "Assigning probabilities to the outcomes of multi-entry competitions", <em>Journal of the American Statistical Association</em> 68, 1973.)',
        { table: { head: ['Price', 'Win', 'Placed (first three)'], numeric: [1, 2], rows: [
          ['{{n1}}/{{d1}}', '{{p1}}', '{{pl1}}'], ['{{n2}}/{{d2}}', '{{p2}}', '{{pl2}}'], ['{{n3}}/{{d3}}', '{{p3}}', '{{pl3}}'], ['{{n4}}/{{d4}}', '{{p4}}', '{{pl4}}'],
          ['{{n5}}/{{d5}}', '{{p5}}', '{{pl5}}'], ['{{n6}}/{{d6}}', '{{p6}}', '<strong>{{pl6}}</strong>'], ['{{n7}}/{{d7}}', '{{p7}}', '{{pl7}}'], ['{{n8}}/{{d8}}', '{{p8}}', '{{pl8}}']
        ] } },
        { recap: [
          'Harville: the next place goes to a remaining runner in proportion to its win chance.',
          'In the invented race the {{n6}}/{{d6}} runner wins {{p6}} of the time and is placed {{pl6}} of the time.'
        ] }
      ]
    },
    {
      title: 'What each part is worth',
      body: [
        'A bet\'s value per pound is the chance it wins times what it returns, less the pound staked. For the win part, Module 2 showed that stakes paying {{pay|gbp}} on every runner cost {{cost}}, so every win bet at these prices gets back the same share of its stake.',
        { box: 'example', tag: 'Worked example: each-way at {{n6}}/{{d6}}, a fifth, three places', body: [
          { mb: [
            'Win part, per £1:',
            '  {{pay|gbp}} ÷ {{cost}} = {{back}}',
            '  {{back}} − {{whole|pct0}} = <span class="hl">{{winV}}</span>',
            '',
            'Place part: {{n6}}/{{d6}} × a fifth',
            '  = {{pNum}}/{{whole}}, decimal {{pDec}}',
            'Place part, per £1:',
            '  {{pl6|pct3}} × {{pDec}} − {{whole|pct0}}',
            '  = <span class="hl">{{placeV}}</span>'
          ] },
          { pln: 'At these chances the win part loses {{winV}} of each pound on average, the margin, and the place part loses {{placeV}}. Here the place part is the worse of the two.' }
        ] },
        { box: 'think', body: [
          '"The place part pays a fixed fifth of the odds. Whether that\'s generous depends on the real chance of a place, not on the win price."'
        ] },
        'That isn\'t a rule. The place part\'s price is fixed by the terms, while its chance depends on the whole field, so in some races, often ones where the betting is lopsided or the field is just big enough for an extra place, the place part can be the better of the two. The tool works it out for any race.',
        { recap: [
          'Win part per £1: chance × decimal − 1. At proportional chances it is minus the margin, {{winV}} here.',
          'Place part per £1: place chance × place decimal − 1: {{placeV}} for the {{n6}}/{{d6}} runner.'
        ] }
      ]
    },
    {
      title: 'What the model leaves out',
      body: [
        { box: 'trap', tag: 'Trap question: three places, three times the chance?', body: [
          'With three places paid, a runner\'s place chance is three times its win chance. Right?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> Three times would be {{triple}} for the {{n6}}/{{d6}} runner and {{tripleFav}} for the favourite. The model gives {{pl6}} and {{pl1}}: more than triple for the outsider, much less for the favourite, whose chance of finishing first is already counted once.',
            { mb: [
              '{{n6}}/{{d6}}:  {{three}} × {{p6|pct3}} = {{triple}}',
              'Favourite:  {{three}} × {{p1|pct3}} = {{tripleFav}}'
            ] },
            { pln: 'Tripling ignores that the places are shared: every horse placed is one place fewer for the rest.' }
          ] } }
        ] },
        'The model is simple, and it is a model. Studies that have compared it with real results have found that it tends to overstate favourites\' chances of being placed and understate outsiders\'. It also takes the prices as the only information about the runners, so it knows nothing about a horse that runs on late or one that only ever wins or finishes nowhere.',
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'In the invented race, what is the {{n8}}/{{d8}} shot\'s chance of finishing in the first three?',
              assumes: ['pricesOnly', 'harville'],
              verdict: '{{pl8}}.',
              a: 'From the model\'s table: its win chance, {{p8}}, plus every order in which it finishes second or third, comes to {{pl8}}.',
              think: '"Read it off the model: the outsider\'s place chance is several times its win chance."'
            },
            {
              q: 'If the favourite wins, what is the chance the {{n6}}/{{d6}} runner finishes second?',
              assumes: ['pricesOnly', 'harville'],
              verdict: '{{cond}}.',
              a: 'Its win chance as a share of the chances left once the favourite has won: {{p6|pct3}} ÷ {{notFav|pct3}} = {{cond}}.',
              think: '"Take the favourite out; my horse\'s share of what\'s left."'
            },
            {
              q: 'At these chances, what is the place part of an each-way bet at {{n6}}/{{d6}}, a fifth the odds, worth per pound?',
              assumes: ['pricesOnly', 'harville'],
              verdict: '{{placeV}}.',
              a: 'The place part pays {{pNum}}/{{whole}}, decimal {{pDec}}. Value: {{pl6|pct3}} × {{pDec}} − {{whole|pct0}} = {{placeV}}.',
              think: '"Place chance times what the place part returns, less the pound."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: three to avoid',
          items: [
            { wrong: 'a place chance is the win chance times the number of places.', right: 'add up every way to finish first, second or third: {{pl6}}, not {{triple}}.' },
            { wrong: 'the place part is always the safer, better-value half.', right: 'it can be worse: {{placeV}} against {{winV}} per pound here.' },
            { wrong: 'treating the model\'s figures as facts about a race.', right: 'they are a model from the prices alone, and it tends to flatter favourites\' place chances.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Harville, next place for runner k:',
            '  p(k) ÷ (sum of p of those left)',
            'Place chance = chance of first',
            '  + of second + of third',
            '  (every order counted)',
            '',
            'Value per £1 of a part:',
            '  chance × decimal − {{whole}}',
            'Place decimal:',
            '  win odds × fraction + {{whole}}'
          ] }
        ] },
        { recap: [
          'A place chance is not a multiple of the win chance.',
          'The model uses only the prices and is known to flatter favourites\' place chances.'
        ] }
      ]
    }
  ],

  tool: { name: 'rplace', intro: 'Type every runner\'s price and the number of places paid; it gives each runner\'s place chance by the Harville model and the value per pound of each part of an each-way bet.' },

  practice: [
    { q: 'In the invented race, what is the favourite\'s chance of finishing in the first three?', assumes: ['pricesOnly', 'harville'], answer: 'pl1', explain: 'From the model: {{pl1}}, against a win chance of {{p1}}.' },
    { q: 'What is the {{n6}}/{{d6}} runner\'s chance of finishing in the first three?', assumes: ['pricesOnly', 'harville'], answer: 'pl6', explain: 'From the model: {{pl6}}, against a win chance of {{p6}}.' },
    { q: 'If the favourite wins, what is the chance the {{n6}}/{{d6}} runner is second?', assumes: ['pricesOnly', 'harville'], answer: 'cond', explain: 'Its win chance as a share of the chances left: {{p6|pct3}} ÷ {{notFav|pct3}} = {{cond}}.' },
    { q: 'At these chances, what is the win part of any bet in this race worth per pound?', assumes: ['pricesOnly'], answer: 'winV', explain: 'Stakes paying {{pay|gbp}} on every runner cost {{cost}}: {{pay|gbp}} ÷ {{cost}} = {{back}}, and {{back}} − {{whole|pct0}} = {{winV}}.' },
    { q: 'At these chances, what is the place part at {{n6}}/{{d6}}, a fifth the odds, worth per pound?', assumes: ['pricesOnly', 'harville'], answer: 'placeV', explain: '{{pl6|pct3}} × {{pDec}} − {{whole|pct0}} = {{placeV}}.' },
    { q: 'With three places, is the {{n6}}/{{d6}} runner\'s place chance more or less than three times its win chance?', assumes: ['pricesOnly', 'harville'], options: ['More than three times', 'Exactly three times', 'Less than three times'], answer: 'More than three times', explain: 'Three times is {{three}} × {{p6|pct3}} = {{triple}}; the model gives {{pl6}}.' }
  ]
};
