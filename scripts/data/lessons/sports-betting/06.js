/* Sports Betting Maths, Module 6: Poisson goals.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/sports-betting/module-6/index.html; the format and the teaching
 * standard are in .claude/rules/lesson-standard.md. Numbers work as in
 * Module 1.
 *
 * The teams and their records are invented for the arithmetic. The home win,
 * draw and away win add up every score to 10 goals a side; the chance left
 * beyond that is below one in a million at these averages.
 */
'use strict';

var MOST = 10;
// The chance of exactly k goals at average rate `rate`, as a formula: e^(−rate) × rate^k ÷ k!
function goals(k, rate) {
  var f = 'exp(0 - ' + rate + ')', fact = 1;
  for (var i = 1; i <= k; i++) { f += ' * ' + rate; fact *= i; }
  return '(' + f + (fact > 1 ? ' / ' + fact : '') + ')';
}
// Adds up the chance of every score (h, a) to MOST goals a side that passes `keep`.
function scores(keep) {
  var terms = [];
  for (var h = 0; h <= MOST; h++) for (var a = 0; a <= MOST; a++) if (keep(h, a)) terms.push(goals(h, 'lh') + ' * ' + goals(a, 'la'));
  return terms.join(' + ');
}

var inputs = {
  // League averages per game
  leagueHome: 1.50, leagueAway: 1.10,
  // The home side, at home: goals scored and conceded per game
  hScored: 1.80, hConceded: 1.21,
  // The away side, away: goals scored and conceded per game
  aScored: 0.88, aConceded: 1.35,
  // Your turn: another away side
  tScored: 1.32, five: 5,
  whole: 1
};

var results = {
  hAtt: { is: 'hScored / leagueHome', as: 'dec3' },
  hAttUp: { is: 'hAtt - whole', as: 'pct0', sign: 'positive' },
  aDef: { is: 'aConceded / leagueHome', as: 'dec3' },
  aDefDown: { is: 'whole - aDef', as: 'pct0', sign: 'positive' },
  aAtt: { is: 'aScored / leagueAway', as: 'dec3' },
  hDef: { is: 'hConceded / leagueAway', as: 'dec3' },
  lh: { is: 'hScored * aConceded / leagueHome', as: 'dec3' },
  la: { is: 'aScored * hConceded / leagueAway', as: 'dec3' },
  tla: { is: 'tScored * hConceded / leagueAway', as: 'dec3' },
  // Home goals
  ph0: { is: goals(0, 'lh'), as: 'pct1' },
  ph1: { is: goals(1, 'lh'), as: 'pct1' },
  ph2: { is: goals(2, 'lh'), as: 'pct1' },
  ph3: { is: goals(3, 'lh'), as: 'pct1' },
  ph4: { is: goals(4, 'lh'), as: 'pct1' },
  ph5: { is: 'whole - ' + [0, 1, 2, 3, 4].map(function (k) { return goals(k, 'lh'); }).join(' - '), as: 'pct1' },
  // Away goals
  pa0: { is: goals(0, 'la'), as: 'pct1' },
  pa1: { is: goals(1, 'la'), as: 'pct1' },
  pa2: { is: goals(2, 'la'), as: 'pct1' },
  pa3: { is: goals(3, 'la'), as: 'pct1' },
  pa4: { is: goals(4, 'la'), as: 'pct1' },
  pa5: { is: 'whole - ' + [0, 1, 2, 3, 4].map(function (k) { return goals(k, 'la'); }).join(' - '), as: 'pct1' },
  tpa0: { is: goals(0, 'tla'), as: 'pct1' },
  // Single scores
  s00: { is: goals(0, 'lh') + ' * ' + goals(0, 'la'), as: 'pct1' },
  s10: { is: goals(1, 'lh') + ' * ' + goals(0, 'la'), as: 'pct1' },
  s11: { is: goals(1, 'lh') + ' * ' + goals(1, 'la'), as: 'pct1' },
  s21: { is: goals(2, 'lh') + ' * ' + goals(1, 'la'), as: 'pct1' },
  // The match result: every score added up
  home: { is: scores(function (h, a) { return h > a; }), as: 'pct1' },
  draw: { is: scores(function (h, a) { return h === a; }), as: 'pct1' },
  away: { is: scores(function (h, a) { return h < a; }), as: 'pct1' },
  homeFair: { is: 'whole / home', as: 'dec2' },
  drawFair: { is: 'whole / draw', as: 'dec2' },
  awayFair: { is: 'whole / away', as: 'dec2' }
};

module.exports = {
  course: 'sports-betting',
  module: 6,
  title: 'Poisson goals',
  sub: 'Goals and the Poisson distribution: building average goals from a ratings model, and turning them into the chance of every score and result.',
  description: 'Football goals and the Poisson distribution: attack and defence ratings, expected goals for each side, the chance of each score, and the match result.',
  next: 'Next: Module 7, where the same score grid prices under and over, both teams to score, and correct scores.',

  inputs: inputs,
  results: results,

  problem: [
    'At home, a team scores {{hScored|dec2}} goals a game and concedes {{hConceded|dec2}}. Away, its opponents score {{aScored|dec2}} and concede {{aConceded|dec2}}. Across the league, home sides average {{leagueHome|dec2}} goals a game and away sides {{leagueAway|dec2}}.',
    'From those figures alone, what chance does each result have: home win, draw, away win? And what fair price does each chance stand for?',
    'Modules 2 to 4 borrowed the market\'s chances. This module builds chances of your own, from goals. (The answer is in section 4.)'
  ],
  one: 'If goals come independently at a steady average rate, the Poisson distribution turns each side\'s average into the chance of every score, and the scores add up to the result.',
  outcomes: [
    'Work out each side\'s expected goals from attack and defence ratings.',
    'Use the Poisson distribution to find the chance of a team scoring 0, 1, 2 or more goals.',
    'Work out the chance of a score, assuming the two teams\' goals are independent.',
    'Explain how the chances of every score add up to a home win, draw and away win.'
  ],
  why: 'A chance of your own is the only way a price can ever look like value (Module 4). This is the standard first model for football, and every later module that prices goals builds on it.',

  sections: [
    {
      title: 'Average goals into chances',
      body: [
        { term: '<dfn>Expected goals</dfn> (here): the average number of goals a side would score if this match were played many times. It\'s written λ (lambda). (Statistics sites use "expected goals" for a measure built from shots; this course doesn\'t.)' },
        { term: '<dfn>The Poisson distribution</dfn>: the chances of 0, 1, 2, … events when the events happen independently of each other at a steady average rate. If a side\'s goals behave like that, its chance of scoring exactly k goals is e^(−λ) × λ^k ÷ k!.' },
        { box: 'met', body: [
          'The number of emails that arrive in a quiet hour, or raindrops on one paving slab in a minute: things that happen one at a time, at random, at a fairly steady rate. You can know the average without knowing when the next one comes. Where the comparison stops: a football match isn\'t steady. A team that goes behind may attack harder, which is one reason the model is an approximation.'
        ] },
        { box: 'example', tag: 'Worked example: the home side\'s goals', body: [
          { mb: [
            'P(k goals) = e^(−λ) × λ^k ÷ k!',
            'λ = {{lh}}',
            '',
            '0 goals:  {{ph0}}',
            '1 goal:   {{ph1}}',
            '2 goals:  {{ph2}}',
            '3 goals:  {{ph3}}',
            '4 goals:  {{ph4}}',
            '5 or more:  {{ph5}}'
          ] },
          { pln: 'A side expected to score {{lh}} draws a blank {{ph0}} of the time and scores exactly once {{ph1}} of the time. One goal is the single likeliest count, though two or more together is likelier still.' }
        ] },
        { box: 'rule', tag: 'What the research found', body: [
          'Maher set the scores this model expects beside real English league results and found the fit reasonably good, with small but consistent gaps; letting the two sides\' goals be slightly linked fitted better still (<em>Statistica Neerlandica</em>, 1982). It\'s a model, not the truth: a good first approximation that later work has refined.'
        ] },
        { recap: [
          'λ is a side\'s expected goals in this match.',
          'Poisson: P(k goals) = e^(−λ) × λ^k ÷ k!, if goals come independently at a steady rate.'
        ] }
      ]
    },
    {
      title: 'Building the averages',
      body: [
        'Each side\'s λ needs two things: how well it scores and how well its opponent stops goals. Both are measured against the league.',
        { term: '<dfn>Attack strength</dfn>: a side\'s goals scored per game divided by the league average. Above 1 scores more than average.' },
        { term: '<dfn>Defence strength</dfn>: a side\'s goals conceded per game divided by the league average. Above 1 concedes more than average, so a bigger number is a weaker defence.' },
        { box: 'example', tag: 'Worked example: the home side\'s λ', body: [
          { mb: [
            'Home attack (at home):',
            '  {{hScored|dec2}} ÷ {{leagueHome|dec2}} = {{hAtt}}',
            'Away defence (away):',
            '  {{aConceded|dec2}} ÷ {{leagueHome|dec2}} = {{aDef}}',
            'λ = attack × defence × league average',
            '  = {{hScored|dec2}} ÷ {{leagueHome|dec2}} × {{aConceded|dec2}} ÷ {{leagueHome|dec2}} × {{leagueHome|dec2}}',
            '  = <span class="hl">{{lh}}</span>'
          ] },
          { pln: 'The home side scores {{hAttUp}} more than an average home side, and its opponents concede {{aDefDown}} less than average away from home. The league\'s {{leagueHome|dec2}}, adjusted both ways, gives {{lh}}.' }
        ] },
        'The league average appears twice, once in each strength, and once more at the end, so one of them cancels. The shortcut:',
        { mb: [
          'λ = scored × conceded ÷ league average',
          '',
          'Home:  {{hScored|dec2}} × {{aConceded|dec2}} ÷ {{leagueHome|dec2}} = {{lh}}',
          'Away:  {{aScored|dec2}} × {{hConceded|dec2}} ÷ {{leagueAway|dec2}}',
          '     = <span class="hl">{{la}}</span>'
        ] },
        { pln: 'The away side\'s attack is {{aAtt}} of the away average and the home side concedes {{hDef}} of it, so the away side is expected to score {{la}}.' },
        { box: 'trap', tag: 'Trap question', body: [
          'The model gives the home side {{lh}} goals, so it will score once or twice. Right?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> λ is an average over many imaginary replays, not a forecast of this match. The home side scores once or twice in about {{ph1}} + {{ph2}} of them, and draws a blank in {{ph0}}.'
          ] } }
        ] },
        { wonder: {
          title: 'How good is a model built from season averages?',
          body: [
            'Only as good as its figures. A handful of games gives averages that luck can move a long way; form, injuries and fixture lists all change what a side\'s true rate is. Professional models weight recent games more and estimate every team\'s strengths together, but they start from the same idea. Module 11 shows how to tell whether any model\'s chances are better than the market\'s.'
          ]
        } },
        { recap: [
          'Attack and defence strengths compare a side with the league average.',
          'λ = attack × defence × league average, or scored × conceded ÷ league average.'
        ] }
      ]
    },
    {
      title: 'From goals to results',
      body: [
        'If the two sides\' goals are independent, the chance of a score is the chance of the home side\'s goals times the chance of the away side\'s.',
        { mb: [
          'Away side, λ = {{la}}:',
          '0 goals:  {{pa0}}',
          '1 goal:   {{pa1}}',
          '2 goals:  {{pa2}}',
          '3 goals:  {{pa3}}',
          '4 goals:  {{pa4}}',
          '5 or more:  {{pa5}}',
          '',
          '1–0:  {{ph1|pct2}} × {{pa0|pct2}} = {{s10}}',
          '0–0:  {{ph0|pct2}} × {{pa0|pct2}} = {{s00}}',
          '1–1:  {{ph1|pct2}} × {{pa1|pct2}} = {{s11}}',
          '2–1:  {{ph2|pct2}} × {{pa1|pct2}} = {{s21}}'
        ] },
        { pln: '1–0 is the likeliest single score at these averages, but even it happens only {{s10}} of the time: there are many scores, and none is likely on its own.' },
        { term: '<dfn>The score grid</dfn>: the chance of every score, home goals down the side and away goals across the top. Every cell below the diagonal is a home win, every cell on it a draw, every cell above it an away win.' },
        { mb: [
          'Every score added up:',
          'Home win:  <span class="hl">{{home}}</span>, fair price {{homeFair}}',
          'Draw:      <span class="hl">{{draw}}</span>, fair price {{drawFair}}',
          'Away win:  <span class="hl">{{away}}</span>, fair price {{awayFair}}'
        ] },
        { pln: 'Add up the chance of every home win (1–0, 2–0, 2–1, …), every draw and every away win: the three come to 100%. The fair price of each is 1 ÷ its chance, as in Module 3.' },
        { wonder: {
          title: 'Are the two sides\' goals really independent?',
          body: [
            'Not quite. Dixon and Coles built a model on the same Poisson idea, fitted to English league and cup results from 1992 to 1995, with a correction to the chances of the four lowest scores, 0–0, 1–0, 0–1 and 1–1, where independence fits least well (<em>Journal of the Royal Statistical Society: Series C</em>, 1997). It also gave recent matches more weight.'
          ]
        } },
        { box: 'one', body: ['Expected goals from ratings, Poisson chances for each side, multiply for each score, and add the scores up into the result.'] },
        { recap: [
          'P(score) = P(home goals) × P(away goals), if the two are independent.',
          'Home win, draw and away win are the scores below, on and above the diagonal, added up.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Home λ:  {{hScored|dec2}} × {{aConceded|dec2}} ÷ {{leagueHome|dec2}} = {{lh}}',
            'Away λ:  {{aScored|dec2}} × {{hConceded|dec2}} ÷ {{leagueAway|dec2}}',
            '       = {{la}}',
            '',
            'Home win:  {{home}}, fair price {{homeFair}}',
            'Draw:      {{draw}}, fair price {{drawFair}}',
            'Away win:  {{away}}, fair price {{awayFair}}'
          ] },
          { pln: 'On this model the home side wins {{home}} of the time, a fair price of {{homeFair}}. Whether that beats a bookmaker\'s price is Module 4\'s question, and whether the model deserves to be trusted over the market\'s chances is Module 11\'s.' }
        ] },
        { box: 'think', body: [
          '"One-eighty times one-thirty-five is two-forty-three; over one-fifty, one-six-two. The away side: a shade under one. A home side expected to score about two-thirds of a goal more than its opponents wins a bit over half the time."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'A different away side scores {{tScored|dec2}} goals a game away from home. Against the same home side (conceding {{hConceded|dec2}} at home, league away average {{leagueAway|dec2}}), what is its λ?',
              verdict: '{{tla}}.',
              a: '{{tScored|dec2}} × {{hConceded|dec2}} ÷ {{leagueAway|dec2}} = {{tla}}.',
              think: '"It scores twenty per cent above the away average, and the home side lets in ten per cent above it. One-ten, up twenty per cent and ten per cent."'
            },
            {
              q: 'At λ = {{tla}}, what chance does that side have of not scoring?',
              verdict: '{{tpa0}}.',
              a: 'The chance of no goals is e^(−λ): e^(−{{tla}}) = {{tpa0}}.',
              think: '"e to the minus one and a bit: about a quarter."'
            },
            {
              q: 'With λ = {{lh}} and {{la}}, what is the chance of 1–1?',
              verdict: '{{s11}}.',
              a: '{{ph1|pct2}} × {{pa1|pct2}} = {{s11}}.',
              think: '"About a third for each side scoring exactly once. A third of a third: about eleven or twelve per cent."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'reading λ as the score the model predicts.', right: 'it\'s an average; the chance of any one score is small: {{s10}} for the likeliest here.' },
            { wrong: 'treating a bigger defence strength as a better defence.', right: 'it\'s goals conceded against the average, so bigger is worse.' },
            { wrong: 'adding the two sides\' chances to get a score\'s chance.', right: 'multiply them, if the goals are independent.' },
            { wrong: 'trusting the model\'s chances over the market\'s.', right: 'they\'re only as good as the averages, and the model is an approximation (Module 11).' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Attack = scored ÷ league average',
            'Defence = conceded ÷ league average',
            'λ = attack × defence × league avg',
            '  = scored × conceded ÷ league avg',
            '',
            'P(k goals) = e^(−λ) × λ^k ÷ k!',
            'P(score) = P(home) × P(away)',
            '',
            'Result: add the scores below,',
            '  on and above the diagonal'
          ] }
        ] },
        { recap: [
          'Ratings give each side\'s λ; Poisson gives the chance of each count of goals.',
          'Scores multiply; results add up the scores.',
          'The opening problem: home {{home}}, draw {{draw}}, away {{away}}.'
        ] }
      ]
    }
  ],

  tool: { name: 'goals', intro: 'Type each side\'s expected goals; it gives the chance of each number of goals, the match result with fair prices, and the likeliest scores.' },

  practice: [
    { q: 'A home side scores {{hScored|dec2}} goals a game at home; home sides in the league average {{leagueHome|dec2}}. What is its attack strength?', answer: 'hAtt', explain: '{{hScored|dec2}} ÷ {{leagueHome|dec2}} = {{hAtt}}.' },
    { q: 'Its opponents concede {{aConceded|dec2}} a game away. Using the shortcut, what is the home side\'s λ?', answer: 'lh', explain: '{{hScored|dec2}} × {{aConceded|dec2}} ÷ {{leagueHome|dec2}} = {{lh}}.' },
    { q: 'At λ = {{lh}}, what is the chance the home side doesn\'t score?', answer: 'ph0', explain: 'e^(−{{lh}}) = {{ph0}}.' },
    { q: 'At λ = {{lh}}, what is the chance the home side scores exactly once?', answer: 'ph1', explain: 'e^(−λ) × λ: {{ph1}}.' },
    { q: 'With λ = {{lh}} and {{la}}, what is the chance of 1–0?', answer: 's10', explain: '{{ph1|pct2}} × {{pa0|pct2}} = {{s10}}.' },
    { q: 'With λ = {{lh}} and {{la}}, what is the chance of a home win?', answer: 'home', explain: 'Every home-win score added up: {{home}}.' },
    { q: 'What does a defence strength above 1 mean?', options: ['The side concedes more than average', 'The side concedes less than average', 'The side scores more than average'], answer: 'The side concedes more than average', explain: 'Defence strength is goals conceded ÷ the league average: above 1 lets in more than average, as the home side\'s {{hDef}} does.' }
  ]
};
