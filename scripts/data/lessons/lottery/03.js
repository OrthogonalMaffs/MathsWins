/* Lottery Maths, Module 3: lucky numbers.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/lottery/module-3/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * The draws, jackpot, sales and popular line are examples chosen for the
 * arithmetic, each stated as an assumption where it is used; none is a figure
 * from a real draw. The spread uses the normal curve (phi) for the share
 * outside two standard deviations; the module's tool works it out exactly.
 */
'use strict';

var inputs = {
  lines: 45057474,
  balls: 59, pick: 6,
  // A run of draws, for hot and cold numbers
  draws: 100,
  // Sharing a jackpot: an example jackpot, lines sold, and a line many people play
  jackpot: 5000000, sold: 15000000, popular: 1000,
  whole: 1, two: 2
};

var results = {
  rest: { is: 'balls - pick', as: 'int' },
  // Hot and cold numbers
  mean:     { is: 'draws * pick / balls', as: 'dec1' },
  variance: { is: 'draws * pick / balls * rest / balls', as: 'dec1' },
  sd:       { is: 'sqrt(variance)', as: 'dec1' },
  twoSd:    { is: 'two * sd', as: 'dec1' },
  low:      { is: 'mean - twoSd', as: 'dec1' },
  high:     { is: 'mean + twoSd', as: 'dec1' },
  outside:  { is: 'two * (whole - phi(two))', as: 'pct2' },
  ballsOut: { is: 'balls * outside', as: 'dec1' },
  // Sharing
  others:   { is: 'two * sold / lines', as: 'dec2' },
  share:    { is: '(whole - exp(0 - others)) / others', as: 'pct1' },
  keptM:    { is: 'jackpot * share / 1000000', as: 'dec2' },
  popShare: { is: 'jackpot / popular', as: 'gbpRound' }
};

module.exports = {
  course: 'lottery',
  module: 3,
  title: 'Lucky numbers',
  sub: 'Why no line is luckier than another, why "hot" numbers appear by chance, and the one choice that does change what you\'d win.',
  description: 'Why every Lotto line is equally likely, how far hot and cold numbers wander by chance alone, and how sharing changes what a jackpot is worth.',
  next: 'Next: Module 4, on syndicates, big rollovers and Must Be Won rolldowns: the draws where the value of a line changes.',

  inputs: inputs,
  results: results,

  problem: [
    'A friend has kept a record of {{draws}} draws. Ball 23 has come up 18 times and ball 41 only 3 times. "23 is hot," they say. "And 41 is due."',
    'Is either of them right? And is there anything about the numbers you choose that changes what a line is worth?',
    'By the end of this module you can answer both from the maths. (The answers are in section 4.)'
  ],
  one: 'Every line has the same chance in every draw, and uneven counts are what chance looks like; the only thing your choice of numbers changes is how many people you might share a jackpot with.',
  outcomes: [
    'Explain why every line, 1-2-3-4-5-6 included, has the same chance in every draw.',
    'Work out how far a ball\'s count usually wanders from its average over a run of draws.',
    'Spot the gambler\'s fallacy in a claim that a number is "due".',
    'Work out how sharing changes what a jackpot is worth to a popular line.'
  ],
  why: 'Systems, tip sheets and "hot number" charts are sold on the idea that the past predicts the draw. Knowing why it can\'t saves money; knowing the one thing that does matter is worth more.',

  sections: [
    {
      title: 'Every line is equally likely',
      body: [
        'The machine doesn\'t know which numbers are on your line. Each set of {{pick}} balls from {{balls}} is one of {{lines|count}} equally likely results, so every line has the same chance in a round: 1 in {{lines|count}}.',
        { box: 'trap', tag: 'Trap question', body: [
          'Surely 1-2-3-4-5-6 is less likely than a mixed-up line like 7-14-23-31-42-58?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> Each is one particular set of six, and each is 1 in {{lines|count}}. 1-2-3-4-5-6 looks special to us, so we notice that it never comes up; we don\'t notice that 7-14-23-31-42-58 never comes up either. Almost every particular line never does.'
          ] } }
        ] },
        { term: '<dfn>The gambler\'s fallacy</dfn>: believing that a result is more likely because it hasn\'t happened for a while, or less likely because it just has. Draws are independent, so neither is true.' },
        { box: 'met', body: [
          'A coin that has come up heads five times running is no more likely to come up tails next: it has no memory. Where the comparison stops: nowhere. The balls have no memory either, of last week or of the other round tonight.'
        ] },
        { recap: [
          'Every line is 1 in {{lines|count}} per round, whatever its numbers.',
          'Draws are independent: no number is ever "due".'
        ] }
      ]
    },
    {
      title: 'Hot and cold numbers',
      body: [
        'Even with every ball equally likely, the counts over a run of draws won\'t come out level. The question is how uneven chance alone makes them.',
        { term: '<dfn>Standard deviation</dfn>: a measure of how far a count usually lands from its average. For a count of how often something with chance p happens in n tries, it is the square root of n × p × (1 − p). About 95% of the time, a count lands within two standard deviations of its average.' },
        { box: 'example', tag: 'Worked example: one ball over 100 draws', body: [
          { mb: [
            'Average count:',
            '  {{draws}} × {{pick}} ÷ {{balls}} = {{mean}}',
            'n × p × (1 − p):',
            '  {{draws}} × {{pick}} ÷ {{balls}} × {{rest}} ÷ {{balls}}',
            '= {{variance}}',
            'Standard deviation:',
            '  square root of {{variance}}',
            '= <span class="hl">{{sd}}</span>'
          ] },
          { pln: 'Over {{draws}} draws each ball comes up {{mean}} times on average, give or take about {{sd}}. A count anywhere from about {{low}} to {{high}}, two standard deviations either side, is ordinary.' }
        ] },
        { box: 'think', body: [
          '"Six balls from fifty-nine, a hundred times: about ten each. The spread is the square root of about nine, so three. Anything from four to sixteen is nothing to notice."'
        ] },
        'With {{balls}} balls, some will land outside that range by chance alone. Each has about a {{outside}} chance of doing so:',
        { mb: [
          'Balls outside, on average:',
          '  {{balls}} × {{outside}} = <span class="hl">{{ballsOut}}</span>'
        ] },
        { pln: 'In a perfectly fair draw, two or three balls will look "hot" or "cold" over any {{draws}} draws. Which ones they are changes from one run of draws to the next.' },
        { box: 'rule', tag: 'The rule: uneven is what random looks like', body: [
          'A chart of hot and cold numbers shows how the past went, not how the next draw will go. A ball that has come up often isn\'t more likely next time, and one that hasn\'t isn\'t due.'
        ] },
        { recap: [
          'A ball\'s count over n draws averages n × {{pick}} ÷ {{balls}}, give or take √(n × p × (1 − p)).',
          'About {{outside}} of balls land more than two standard deviations out by chance alone.'
        ] }
      ]
    },
    {
      title: 'Sharing the jackpot',
      body: [
        'Your numbers can\'t change your chance of winning. They can change how many people you would share a jackpot with, because the Lotto jackpot is shared equally by every line that matches six, in both rounds.',
        { box: 'example', tag: 'Worked example: a popular line', body: [
          'Suppose a {{jackpot|gbp}} jackpot, and suppose {{popular|count}} people play 1-2-3-4-5-6. If it comes up, all {{popular|count}} share the jackpot.',
          { mb: [
            'Each: {{jackpot|gbp}} ÷ {{popular|count}}',
            '= <span class="hl">{{popShare}}</span>'
          ] },
          { pln: 'The line is as likely as any other to win, but if it does, each player gets {{popShare}}, not millions.' }
        ] },
        'A line picked at random can still be shared, by chance. Suppose {{sold|count}} lines are sold and each plays both rounds. If your line wins a round, the other lines matching six are random too:',
        { mb: [
          'Other winners, on average:',
          '  {{two}} × {{sold|count}} ÷ {{lines|count}}',
          '= {{others}}'
        ] },
        { pln: 'On average {{others}} other lines would share with you. That\'s an average: usually nobody, sometimes one, now and then two or more.' },
        { wonder: {
          title: 'So how much of the jackpot would a random line keep, on average?',
          body: [
            'When other winners turn up at random with an average of m, the average share kept is (1 − e<sup>−m</sup>) ÷ m. With m = {{others}} that is {{share}}: a {{jackpot|gbp}} jackpot is worth about £{{keptM}} million on average to a random winning line, against {{popShare}} to the popular one.'
          ]
        } },
        { box: 'one', body: ['Numbers can\'t change your chance of winning; they can change how many people you share with.'] },
        { recap: [
          'A winning line\'s share is the jackpot ÷ the number of winning lines.',
          'A line many people play is shared many ways; a random line is usually not shared at all.',
          'A Lucky Dip picks at random, so it is as unlikely to be shared as any random line.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Average over {{draws}} draws:',
            '  {{draws}} × {{pick}} ÷ {{balls}} = {{mean}}',
            'Standard deviation: {{sd}}',
            'Usual range: {{low}} to {{high}}'
          ] },
          { pln: 'Counts of 18 and 3 are a little outside {{low}} to {{high}}, but with {{balls}} balls about {{ballsOut}} land outside by chance alone. Ball 23 isn\'t hot and ball 41 isn\'t due: each has the same chance as every other ball in the next draw.' }
        ] },
        'The one thing your numbers change is how many people you\'d share a jackpot with. That makes a popular line worth less, never more, and no choice makes a line worth more than its price.',
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'Over {{draws}} draws of {{pick}} from {{balls}}, how many times would you expect one ball to come up?',
              verdict: '{{mean}} times.',
              a: '{{draws}} × {{pick}} ÷ {{balls}} = {{mean}}.',
              think: '"Six balls out of fifty-nine is about a tenth, so about ten times in a hundred draws."'
            },
            {
              q: 'Ball 41 hasn\'t come up in the last 30 draws. Is it more likely to come up in the next one?',
              verdict: 'No.',
              a: 'Each draw is independent: ball 41 has the same chance as every other ball in every draw, whatever happened before. Believing otherwise is the gambler\'s fallacy.',
              think: '"The machine doesn\'t remember. Same chance as always."'
            },
            {
              q: 'If {{popular|count}} people share a {{jackpot|gbp}} jackpot, how much does each get?',
              verdict: '{{popShare}}.',
              a: '{{jackpot|gbp}} ÷ {{popular|count}} = {{popShare}}.',
              think: '"Five million split a thousand ways: five thousand each."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: '1-2-3-4-5-6 is less likely than a mixed-up line.', right: 'every line is 1 in {{lines|count}} per round.' },
            { wrong: 'a number that hasn\'t come up for a while is due.', right: 'draws are independent; that is the gambler\'s fallacy.' },
            { wrong: 'a ball that has come up a lot is hot.', right: 'uneven counts are what chance looks like: about {{ballsOut}} of {{balls}} balls stray outside the usual range in any {{draws}} draws.' },
            { wrong: 'picking the right numbers makes a line worth more.', right: 'it can only avoid sharing; a popular line is worth less, and no line is worth its price.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Every line, one round:',
            '  {{whole}} in {{lines|count}}',
            'A ball over n draws of k from N:',
            '  average n × k ÷ N',
            '  standard deviation:',
            '  √(n × k ÷ N × ({{whole}} − k ÷ N))',
            'Usual range: average ± two s.d.',
            'Shared jackpot: jackpot ÷ winners'
          ] }
        ] },
        { recap: [
          'No line or number is luckier than another, and none is ever due.',
          'Hot and cold numbers are chance: a few always stray outside the usual range.',
          'Your numbers only change how many people you might share a jackpot with.'
        ] }
      ]
    }
  ],

  tool: { name: 'hot', intro: 'Type the balls, how many are drawn and how many draws, and see how far each ball\'s count wanders by chance alone, worked out exactly, with a run of random draws to compare.' },

  practice: [
    { q: 'What is the chance of 1-2-3-4-5-6 matching all six in one round?', options: ['Less than other lines', '1 in 45,057,474, like every line', 'More than other lines'], answer: '1 in 45,057,474, like every line', explain: 'Each set of six is one of {{lines|count}} equally likely results.' },
    { q: 'Over {{draws}} draws of {{pick}} from {{balls}}, how many times does each ball come up on average?', answer: 'mean', explain: '{{draws}} × {{pick}} ÷ {{balls}} = {{mean}}.' },
    { q: 'n × p × (1 − p) for one ball over {{draws}} draws is {{variance}}. What is the standard deviation?', answer: 'sd', explain: 'The square root of {{variance}} is {{sd}}.' },
    { q: 'About {{outside}} of balls land more than two standard deviations from the average by chance. Of {{balls}} balls, how many is that on average?', answer: 'ballsOut', explain: '{{balls}} × {{outside}} = {{ballsOut}}.' },
    { q: 'A number hasn\'t been drawn for 20 draws. What happens to its chance in the next draw?', options: ['It goes up', 'It stays the same', 'It goes down'], answer: 'It stays the same', explain: 'Draws are independent; believing it goes up is the gambler\'s fallacy.' },
    { q: '{{popular|count}} people play the same line and it wins a {{jackpot|gbp}} jackpot. How much does each get?', answer: 'popShare', explain: '{{jackpot|gbp}} ÷ {{popular|count}} = {{popShare}}.' },
    { q: 'With {{sold|count}} lines sold, each in two rounds, how many other lines would share a random winning line\'s jackpot on average?', answer: 'others', explain: '{{two}} × {{sold|count}} ÷ {{lines|count}} = {{others}}.' }
  ]
};
