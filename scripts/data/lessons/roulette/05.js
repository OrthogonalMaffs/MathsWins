/* Roulette, Module 5: session costs.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/roulette/module-5/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * Figures that need a sum over every possible session are worked out by the
 * casino engine's flatSession (exactly, from the binomial distribution) and
 * typed here with this note: the spread and the chances of finishing ahead.
 * scripts/test-casino-engine.js checks the £5, 50-spin red session against
 * them, and the module's tool works them out for any inputs.
 */
'use strict';

var inputs = {
  stake: 5, spins: 50, longSpins: 1000, pockets: 37,
  // flatSession, European wheel, £5 a spin (casino engine)
  sd50: 35.34, ahead50: 0.3695, sdStraight50: 206.40, aheadStraight50: 0.3929, sd1000: 158.06, ahead1000: 0.1876,
  whole: 1, two: 2
};

var results = {
  red: { is: '(pockets - whole) / two', as: 'int' },
  kept: { is: 'pockets - two * red', as: 'int' },
  edge: { is: 'kept / pockets', as: 'pct2' },
  staked: { is: 'stake * spins', as: 'gbpAbs', sign: 'positive' },
  loss: { is: 'staked * kept / pockets', as: 'gbpAbs', sign: 'positive' },
  stakedLong: { is: 'stake * longSpins', as: 'gbpAbs', sign: 'positive' },
  lossLong: { is: 'stakedLong * kept / pockets', as: 'gbpAbs', sign: 'positive' },
  // La partage: half of an even-money stake back when the zero comes up
  partage: { is: 'kept / pockets / two', as: 'pct2' }
};

module.exports = {
  course: 'roulette',
  module: 5,
  title: 'Session costs',
  sub: 'What a session at the wheel costs on average, how far results spread around that, and how often a session ends ahead.',
  description: 'What a roulette session costs on average, how far results spread, and how the chance of finishing ahead falls as the spins add up.',
  next: 'That is the end of the course. Its formula cards together are a summary of everything it has covered.',

  inputs: inputs,
  results: results,

  problem: [
    'A player bets {{stake|gbp}} on red, {{spins}} times. Another bets {{stake|gbp}} on a single number, {{spins}} times. A third bets {{stake|gbp}} on red all night: {{longSpins|count}} spins.',
    'What does each session cost on average? How often does each end ahead?',
    'By the end of this module you\'ll be able to work it out for any session. (The answers are in section 4.)'
  ],
  one: 'A session costs the edge times what it stakes on average; the spread around that grows more slowly than the cost, so the longer the session, the less often it ends ahead.',
  outcomes: [
    'Work out what a session costs on average from its stake and spins.',
    'Explain what the spread of session results means, and why some bets spread more than others.',
    'Explain why the chance of finishing ahead falls as a session gets longer.',
    'Work out the edge on an even-money bet when half the stake comes back on a zero.'
  ],
  why: 'The average cost is the one figure that matters most over time, and it is the one easiest to forget during a session. Putting it next to the spread shows why short sessions often end ahead and long ones rarely do.',

  sections: [
    {
      title: 'The average cost',
      body: [
        'Every bet loses the edge on average, whatever came before, so a session costs the edge times everything it stakes.',
        { box: 'example', tag: 'Worked example: £5 on red, 50 spins', body: [
          { mb: [
            'Staked: {{stake|gbp}} × {{spins}} = {{staked}}',
            'Average cost:',
            '  {{staked}} × {{kept}} ÷ {{pockets}}',
            '= <span class="hl">{{loss}}</span>'
          ] },
          { pln: 'Fifty spins at {{stake|gbp}} stake {{staked}} and cost {{loss}} on average, the edge, {{edge}}, of what is staked. Betting the same {{stake|gbp}} on a single number instead costs exactly the same on average.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'A player bets {{stake|gbp}} on red {{spins}} times and finishes £15 ahead. So the session cost nothing?',
          { details: { summary: 'Show the answer', body: [
            '<strong>It cost {{loss}} on average; this one happened to land above it.</strong> The average cost is what the session costs over many sessions like it. Any one session lands somewhere around that, ahead or behind; the next section shows how far.'
          ] } }
        ] },
        { recap: [
          'Average cost = stake × spins × edge.',
          'The bet chosen doesn\'t change the average cost.'
        ] }
      ]
    },
    {
      title: 'The spread',
      body: [
        { term: '<dfn>Standard deviation</dfn>: a measure of how far a result usually lands from its average. Most sessions finish within about one standard deviation of the average cost, either way, and nearly all within two.' },
        'Worked out exactly over every possible session (the module\'s tool does this):',
        { table: {
          head: ['£5 a spin, European wheel', 'Average cost', 'Standard deviation', 'Ends ahead'],
          numeric: [1, 2, 3],
          rows: [
            ['Red, 50 spins', '{{loss}}', '{{sd50|gbpAbs}}', '{{ahead50|pct1}}'],
            ['One number, 50 spins', '{{loss}}', '{{sdStraight50|gbpAbs}}', '{{aheadStraight50|pct1}}'],
            ['Red, 1,000 spins', '{{lossLong}}', '{{sd1000|gbpAbs}}', '{{ahead1000|pct1}}']
          ]
        } },
        { pln: 'After {{spins}} spins on red the average cost is {{loss}}, but results usually land within about {{sd50|gbpAbs}} of it, so {{ahead50|pct1}} of sessions end ahead. A single number spreads far more, because it wins rarely and pays a lot.' },
        { wonder: {
          title: 'Why does a long session end ahead so much less often?',
          body: [
            'The average cost grows in step with the spins: twenty times the spins, twenty times the cost. The spread grows only with the square root of the spins: twenty times the spins, about four and a half times the spread. Over {{longSpins|count}} spins the average cost, {{lossLong}}, catches up with the spread, {{sd1000|gbpAbs}}, and only {{ahead1000|pct1}} of sessions end ahead.'
          ]
        } },
        { recap: [
          'Spread: most sessions end within one standard deviation of the average cost.',
          'Cost grows with the spins; spread with their square root.',
          'The longer the session, the less often it ends ahead.'
        ] }
      ]
    },
    {
      title: 'Half back on a zero',
      body: [
        { term: '<dfn>La partage</dfn>: a rule on some European tables: when the zero comes up, an even-money bet loses only half its stake.' },
        'The zero is what costs an even-money bet its edge: the bet is fair on the other 36 pockets. Halve what the zero takes, and the edge halves:',
        { mb: [
          'Edge, no rule: {{kept}} ÷ {{pockets}} = {{edge}}',
          'Half back on a zero:',
          '  {{kept}} ÷ {{pockets}} ÷ {{two}} = <span class="hl">{{partage}}</span>'
        ] },
        { pln: 'Where the rule applies, an even-money bet\'s edge is {{partage}}. It applies only to even-money bets; every other bet keeps the {{edge}} edge.' },
        { recap: [
          'La partage halves the edge on even-money bets: {{partage}}.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Red, {{spins}} spins: {{loss}}; ahead {{ahead50|pct1}}',
            'One number, {{spins}} spins: {{loss}};',
            '  ahead {{aheadStraight50|pct1}}',
            'Red, {{longSpins|count}} spins: {{lossLong}};',
            '  ahead {{ahead1000|pct1}}'
          ] },
          { pln: 'Both {{spins}}-spin sessions cost {{loss}} on average; the single number ends ahead a little more often because its results spread more. The all-night session costs {{lossLong}} on average and ends ahead only {{ahead1000|pct1}} of the time.' }
        ] },
        { box: 'think', body: [
          '"Cost: stake times spins over thirty-seven. Spread: grows slower. Short sessions are a coin toss; long ones aren\'t."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What does {{longSpins|count}} spins at {{stake|gbp}} cost on average on a European wheel?',
              verdict: '{{lossLong}}.',
              a: '{{stake|gbp}} × {{longSpins|count}} = {{stakedLong}} staked; {{stakedLong}} × {{kept}} ÷ {{pockets}} = {{lossLong}}.',
              think: '"Five thousand staked, a thirty-seventh of it."'
            },
            {
              q: 'Does betting a single number instead of red change the average cost of a session?',
              verdict: 'No.',
              a: 'Every bet has the same edge, {{edge}}, so the average cost is the same; only the spread changes.',
              think: '"Same edge, same cost."'
            },
            {
              q: 'What is the edge on an even-money bet with la partage?',
              verdict: '{{partage}}.',
              a: 'Half of what the zero takes: {{kept}} ÷ {{pockets}} ÷ {{two}} = {{partage}}.',
              think: '"Half of two point seven."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'a winning session means the maths didn\'t apply.', right: 'over {{spins}} spins, {{ahead50|pct1}} of red sessions end ahead; the cost shows over many sessions.' },
            { wrong: 'a longer session gives the luck time to turn.', right: 'the longer it runs, the less often it ends ahead: {{ahead1000|pct1}} over {{longSpins|count}} spins.' },
            { wrong: 'some bets cost less.', right: 'every bet costs {{edge}} of its stake; only the spread differs.' },
            { wrong: 'la partage helps every bet.', right: 'it halves the edge on even-money bets only.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Average cost = stake × spins × edge',
            'Spread grows with √spins',
            'La partage, even money:',
            '  edge ÷ {{two}} = {{partage}}'
          ] }
        ] },
        { recap: [
          'A session costs the edge times what it stakes, whatever the bet.',
          'Short sessions often end ahead; long ones rarely do.',
          'La partage halves the edge on even-money bets.'
        ] }
      ]
    }
  ],

  tool: { name: 'session', intro: 'Choose a wheel and a bet, and type a stake and the spins. It works out exactly the average cost, the spread and the chance of finishing ahead.' },

  practice: [
    { q: 'How much do {{spins}} spins at {{stake|gbp}} stake?', answer: 'staked', explain: '{{stake|gbp}} × {{spins}} = {{staked}}.' },
    { q: 'What do they cost on average on a European wheel?', answer: 'loss', explain: '{{staked}} × {{kept}} ÷ {{pockets}} = {{loss}}.' },
    { q: 'What do {{longSpins|count}} spins at {{stake|gbp}} cost on average?', answer: 'lossLong', explain: '{{stakedLong}} × {{kept}} ÷ {{pockets}} = {{lossLong}}.' },
    { q: 'What is the edge on an even-money bet with la partage?', answer: 'partage', explain: '{{kept}} ÷ {{pockets}} ÷ {{two}} = {{partage}}.' },
    { q: 'As a session gets longer, what happens to the chance of ending ahead?', options: ['It rises', 'It falls', 'It stays the same'], answer: 'It falls', explain: 'The average cost grows with the spins, the spread only with their square root.' },
    { q: 'Which bet costs the least on average per pound staked on a European wheel?', options: ['Red', 'A single number', 'They all cost the same'], answer: 'They all cost the same', explain: 'Every European bet has the same edge, {{edge}}.' }
  ]
};
