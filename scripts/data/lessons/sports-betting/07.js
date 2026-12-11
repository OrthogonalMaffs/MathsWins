/* Sports Betting Maths, Module 7: Score grid.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/sports-betting/module-7/index.html; the format and the teaching
 * standard are in .claude/rules/lesson-standard.md. Numbers work as in
 * Module 1.
 *
 * The match is Module 6's: the same invented teams and the same expected
 * goals. The bookmaker's prices are examples chosen for the arithmetic.
 */
'use strict';

// The chance of exactly k goals at average rate `rate`, as a formula: e^(−rate) × rate^k ÷ k!
function goals(k, rate) {
  var f = 'exp(0 - ' + rate + ')', fact = 1;
  for (var i = 1; i <= k; i++) { f += ' * ' + rate; fact *= i; }
  return '(' + f + (fact > 1 ? ' / ' + fact : '') + ')';
}

var inputs = {
  // Module 6's expected goals
  lh: 1.620, la: 0.968,
  // A bookmaker's prices
  uPrice: 1.85, bPrice: 1.95, csPrice: 7.00,
  whole: 1
};

var results = {
  lt: { is: 'lh + la', as: 'dec3' },
  ph0: { is: goals(0, 'lh'), as: 'pct1' },
  pa0: { is: goals(0, 'la'), as: 'pct1' },
  // Total goals, a Poisson count at lh + la
  t0: { is: goals(0, 'lt'), as: 'pct1' },
  t1: { is: goals(1, 'lt'), as: 'pct1' },
  t2: { is: goals(2, 'lt'), as: 'pct1' },
  under25: { is: goals(0, 'lt') + ' + ' + goals(1, 'lt') + ' + ' + goals(2, 'lt'), as: 'pct1' },
  over25: { is: 'whole - under25', as: 'pct1' },
  btts: { is: '(whole - ' + goals(0, 'lh') + ') * (whole - ' + goals(0, 'la') + ')', as: 'pct1' },
  bttsNo: { is: 'whole - btts', as: 'pct1' },
  // Fair prices
  underFair: { is: 'whole / under25', as: 'dec2' },
  bttsFair: { is: 'whole / btts', as: 'dec2' },
  // Expected value per £1 at the bookmaker's prices, on the model's chances
  evU: { is: 'under25 * uPrice - whole', as: 'gbpSigned' },
  evB: { is: 'btts * bPrice - whole', as: 'gbpSigned' },
  evCs: { is: 'c10 * csPrice - whole', as: 'gbpSigned' },
  csFair: { is: 'whole / c10', as: 'dec2' },
  c00Fair: { is: 'whole / c00', as: 'dec2' }
};
// The grid, 0 to 3 goals a side
for (var h = 0; h <= 3; h++) for (var a = 0; a <= 3; a++) results['c' + h + a] = { is: goals(h, 'lh') + ' * ' + goals(a, 'la'), as: 'pct1' };
// evCs and c00Fair use cells: keep them after the grid so the builder sees the cells first
['evCs', 'csFair', 'c00Fair'].forEach(function (k) { var v = results[k]; delete results[k]; results[k] = v; });

function row(h) { return 'Home ' + h + ':  {{c' + h + '0}}   {{c' + h + '1}}   {{c' + h + '2}}   {{c' + h + '3}}'; }

module.exports = {
  course: 'sports-betting',
  module: 7,
  title: 'Score grid',
  sub: 'Markets from the score grid: correct scores, under and over, and both teams to score, all priced from the same two expected-goals figures.',
  description: 'Pricing football markets from a Poisson score grid: correct score, under and over 2.5 goals, both teams to score, and their fair prices.',
  next: 'Next: Module 8, where the score grid is split at half-time to price half-time/full-time bets, using conditional probability.',

  inputs: inputs,
  results: results,

  problem: [
    'Module 6\'s match: the home side is expected to score {{lh|dec3}} goals, the away side {{la|dec3}}.',
    'A bookmaker offers under 2.5 goals at <strong>{{uPrice|dec2}}</strong>, both teams to score at <strong>{{bPrice|dec2}}</strong>, and a 1–0 home win at <strong>{{csPrice|dec2}}</strong>. On the model\'s chances, what is each £1 staked worth on average?',
    'Three different markets, one set of figures. (The answer is in section 4.)'
  ],
  one: 'Once you have the chance of every score, any market on goals is a matter of adding up the right scores.',
  outcomes: [
    'Read a score grid and find the chance of any correct score.',
    'Work out the chance of under or over a goal line from the total expected goals.',
    'Work out the chance that both teams score.',
    'Value a bookmaker\'s price on goals against the model\'s chance, and say what that does and doesn\'t show.'
  ],
  why: 'Bookmakers offer dozens of goal markets on every match, and they\'re all priced from the same few figures. Seeing how they connect stops any one of them looking like a separate puzzle.',

  sections: [
    {
      title: 'The grid',
      body: [
        'In Module 6, each score\'s chance was the home side\'s chance of its goals times the away side\'s. Laid out together, those chances make the score grid.',
        { mb: [
          'Away 0, 1, 2, 3 goals across:',
          row(0), row(1), row(2), row(3)
        ] },
        { pln: 'Each cell is one score: home goals down the side, away goals across. The biggest is 1–0 at {{c10}}; 1–1 is close behind at {{c11}}.' },
        { term: '<dfn>A correct score bet</dfn>: a bet on the exact final score. Its chance is one cell of the grid.' },
        { mb: [
          '1–0:  {{c10}}, fair price {{csFair}}',
          '0–0:  {{c00}}, fair price {{c00Fair}}'
        ] },
        { pln: 'Even the likeliest score happens only about one match in eight. Correct scores have long prices because no single score is likely.' },
        { recap: [
          'Every cell of the grid is a score\'s chance; together they come to 100%.',
          'A correct score bet is one cell; its fair price is 1 ÷ that cell.'
        ] }
      ]
    },
    {
      title: 'Under and over',
      body: [
        { term: '<dfn>Under and over</dfn> (a goal line): a bet on the total goals in the match being below or above a line such as 2.5. A half-goal line means there\'s no tie: two goals is under 2.5, three is over.' },
        'You could add up every cell with two goals or fewer. There\'s a shortcut: if both sides\' goals are independent Poisson counts, the total is a Poisson count too, at the two rates added together.',
        { mb: [
          'Total λ:  {{lh|dec3}} + {{la|dec3}} = {{lt}}',
          '',
          '0 goals:  {{t0}}',
          '1 goal:   {{t1}}',
          '2 goals:  {{t2}}',
          'Under 2.5:  {{t0|pct2}} + {{t1|pct2}} + {{t2|pct2}}',
          '         = <span class="hl">{{under25}}</span>',
          'Over 2.5:  {{whole|pct0}} − {{under25|pct2}} = {{over25}}'
        ] },
        { pln: 'At {{lt}} goals expected in all, the match has two goals or fewer {{under25}} of the time, a fair price of {{underFair}} for under 2.5.' },
        { box: 'trap', tag: 'Trap question', body: [
          'The model expects {{lt}} goals, which is above 2.5, so over 2.5 must be the likelier side. Right?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> Goals are counted in whole numbers, and a Poisson count at {{lt}} is two or fewer {{under25}} of the time. The average can sit above a line while most matches finish below it, because the big scores pull the average up.'
          ] } }
        ] },
        { recap: [
          'Total goals: a Poisson count at both sides\' λ added together.',
          'Under 2.5 is the chance of 0, 1 or 2 goals in all.'
        ] }
      ]
    },
    {
      title: 'Both teams to score',
      body: [
        { term: '<dfn>Both teams to score</dfn> (BTTS): a bet that each side scores at least once. "No" wins if either side, or both, fails to score.' },
        'Each side scores at least once with chance 1 minus its chance of not scoring, and with independent goals the two multiply.',
        { mb: [
          'Home scores:  {{whole|pct0}} − {{ph0|pct2}}',
          'Away scores:  {{whole|pct0}} − {{pa0|pct2}}',
          'Both:',
          '  ({{whole}} − {{ph0|pct2}}) × ({{whole}} − {{pa0|pct2}})',
          '  = <span class="hl">{{btts}}</span>',
          'No:  {{whole|pct0}} − {{btts|pct2}} = {{bttsNo}}'
        ] },
        { pln: 'Both sides score in {{btts}} of matches like this one: close to a coin-flip, a fair price of {{bttsFair}}.' },
        { box: 'trap', tag: 'Trap question', body: [
          '"Both teams to score: no" is a bet on 0–0. Right?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> It wins whenever either side fails to score: every 1–0, 2–0, 0–1 and so on, as well as 0–0. That\'s why it has a {{bttsNo}} chance here while 0–0 alone has {{c00}}.'
          ] } }
        ] },
        { wonder: {
          title: 'Does independence matter more for some markets?',
          body: [
            'Yes. Both teams to score and correct scores lean hardest on the low scores, which is where Module 6\'s Dixon–Coles correction applies: if 0–0 and 1–1 are a little more or less common than independent Poisson goals suggest, these markets move most. Maher found small systematic differences between the model and real scores; for low-scoring markets they\'re worth remembering.'
          ]
        } },
        { box: 'one', body: ['Every goal market is a set of cells in the score grid: one cell for a correct score, everything below a line for under, everything away from the zero row and column for both teams to score.'] },
        { recap: [
          'Both teams to score = (1 − home blank) × (1 − away blank).',
          '"No" covers every score where either side fails to score.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          'Expected value per £1 staked, as in Module 4, using the model\'s chances:',
          { mb: [
            'Under 2.5 at {{uPrice|dec2}}:',
            '  {{under25|pct2}} × {{uPrice|dec2}} − £{{whole}}',
            '  = <span class="hl">{{evU}}</span>',
            'BTTS at {{bPrice|dec2}}:',
            '  {{btts|pct2}} × {{bPrice|dec2}} − £{{whole}}',
            '  = <span class="hl">{{evB}}</span>',
            '1–0 at {{csPrice|dec2}}:',
            '  {{c10|pct2}} × {{csPrice|dec2}} − £{{whole}}',
            '  = <span class="hl">{{evCs}}</span>'
          ] },
          { pln: 'On the model\'s chances, all three lose on average, and the correct score loses most: its price is a long way short of the fair {{csFair}}. That says the prices are below this model\'s fair prices; it doesn\'t say the model is right.' }
        ] },
        { box: 'think', body: [
          '"Under 2.5 is about fifty-two per cent; one-eighty-five pays back about ninety-six pence per pound. Both teams to score, about fifty per cent at one-ninety-five: ninety-seven pence. 1–0 is about one in eight at seven: eighty-five pence."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'With {{lt}} goals expected in all, what is the chance of over 2.5 goals?',
              verdict: '{{over25}}.',
              a: 'Under 2.5: {{t0|pct2}} + {{t1|pct2}} + {{t2|pct2}} = {{under25}}. Over: {{whole|pct0}} − {{under25|pct2}} = {{over25}}.',
              think: '"Under is a bit over half, so over is a bit under half."'
            },
            {
              q: 'What fair price does the model give a 0–0?',
              verdict: '{{c00Fair}}.',
              a: '0–0 is {{c00}} of the grid, and its fair price is 1 ÷ that chance: {{c00Fair}}.',
              think: '"Both blanks: about a fifth times about two-fifths, seven or eight per cent. One over that is about thirteen."'
            },
            {
              q: 'What is the chance of "both teams to score: no"?',
              verdict: '{{bttsNo}}.',
              a: 'Both score: ({{whole}} − {{ph0|pct2}}) × ({{whole}} − {{pa0|pct2}}) = {{btts}}. No: {{whole|pct0}} − {{btts|pct2}} = {{bttsNo}}.',
              think: '"Both scoring is about a half, so no is about a half too."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'expected goals above 2.5 means over is likelier.', right: 'here {{lt}} expected still gives under 2.5 {{under25}}.' },
            { wrong: '"both teams to score: no" means 0–0.', right: 'it covers every score where either side blanks: {{bttsNo}} against {{c00}} for 0–0.' },
            { wrong: 'treating the likeliest score as likely.', right: '1–0 is the likeliest here at {{c10}}: roughly one match in eight.' },
            { wrong: 'a price below the model\'s fair price proves the bookmaker wrong.', right: 'it only shows the two disagree; Module 11 is about which to trust.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Correct score: one cell,',
            '  P(home) × P(away)',
            'Total goals: Poisson at',
            '  λ home + λ away',
            'Under a line: add the chances',
            '  of each total below it',
            'BTTS = ({{whole}} − home blank)',
            '     × ({{whole}} − away blank)',
            '',
            'Fair price = {{whole}} ÷ chance'
          ] }
        ] },
        { recap: [
          'Every goal market adds up cells of the same grid.',
          'Total goals are Poisson at the two λ added; both teams to score multiplies the two chances of scoring.',
          'The opening problem, on the model\'s chances: {{evU}}, {{evB}} and {{evCs}} per £1 staked.'
        ] }
      ]
    }
  ],

  tool: { name: 'goals', intro: 'Type each side\'s expected goals; it gives the match result, under and over for each goal line, both teams to score, and the likeliest scores, with fair prices.' },

  practice: [
    { q: 'With λ = {{lh|dec3}} and {{la|dec3}}, what is the chance of 0–0?', answer: 'c00', explain: '{{ph0|pct2}} × {{pa0|pct2}} = {{c00}}.' },
    { q: 'What is the total expected goals in the match?', answer: 'lt', explain: '{{lh|dec3}} + {{la|dec3}} = {{lt}}.' },
    { q: 'What is the chance of under 2.5 goals?', answer: 'under25', explain: '{{t0|pct2}} + {{t1|pct2}} + {{t2|pct2}} = {{under25}}.' },
    { q: 'What is the chance both teams score?', answer: 'btts', explain: '({{whole}} − {{ph0|pct2}}) × ({{whole}} − {{pa0|pct2}}) = {{btts}}.' },
    { q: 'What fair price does the model give under 2.5 goals?', answer: 'underFair', explain: '{{whole}} ÷ {{under25|pct2}} = {{underFair}}.' },
    { q: 'On the model\'s chances, what is each £1 staked on under 2.5 at {{uPrice|dec2}} worth on average?', answer: 'evU', explain: '{{under25|pct2}} × {{uPrice|dec2}} − £{{whole}} = {{evU}}.' },
    { q: '"Both teams to score: no" wins on which of these scores?', options: ['2–0', '1–1', '2–1'], answer: '2–0', explain: 'The away side doesn\'t score in a 2–0, so "no" wins; in 1–1 and 2–1 both sides score.' }
  ]
};
