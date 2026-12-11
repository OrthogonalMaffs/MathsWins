/* Poker School, Module 8: Opponent Profiling.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/poker/module-8/index.html; the format and the teaching standard are
 * in .claude/rules/lesson-standard.md.
 *
 * Sources: the lo and hi inputs are exact binomial 2.5% and 97.5% points for a player who
 * plays 25% of hands, and shows25to35/shows35to25 exact binomial tail
 * chances over 30 hands, worked out 8 Dec 2026. The fold and call rates in
 * the examples are assumptions for illustration, and the lesson says so.
 */
'use strict';

var inputs = {
  whole: 1,
  // A sample of hands
  dealt: 30, played: 12, raised: 3,
  tagBets: 9, tagCalls: 3, stationBets: 3, stationCalls: 12,
  // Sample size for a true 25% player
  trueRate: 0.25,
  n30: 30, lo30: 3, hi30: 12,
  n100: 100, lo100: 17, hi100: 34,
  n500: 500, lo500: 106, hi500: 144,
  n1000: 1000, lo1000: 223, hi1000: 277,
  shows25to35: 0.1057, shows35to25: 0.1238,
  // Exploiting
  pot: 10, bet: 10,
  foldsStation: 0.2, foldsTight: 0.6,
  callsWorseStation: 0.7, callsWorseTight: 0.3
};

var results = {
  vpip: { is: 'played / dealt', as: 'pct1' },
  pfr: { is: 'raised / dealt', as: 'pct1' },
  tagAf: { is: 'tagBets / tagCalls', as: 'int' },
  stationRatio: { is: 'stationCalls / stationBets', as: 'int' },
  r30lo: { is: 'lo30 / n30', as: 'pct0' }, r30hi: { is: 'hi30 / n30', as: 'pct0' },
  r100lo: { is: 'lo100 / n100', as: 'pct0' }, r100hi: { is: 'hi100 / n100', as: 'pct0' },
  r500lo: { is: 'lo500 / n500', as: 'pct1' }, r500hi: { is: 'hi500 / n500', as: 'pct1' },
  r1000lo: { is: 'lo1000 / n1000', as: 'pct1' }, r1000hi: { is: 'hi1000 / n1000', as: 'pct1' },
  foldNeed: { is: 'bet / (pot + bet)', as: 'pct1' },
  evBluffStation: { is: 'foldsStation * pot - (1 - foldsStation) * bet', as: 'gbpSigned', sign: 'negative' },
  evBluffTight: { is: 'foldsTight * pot - (1 - foldsTight) * bet', as: 'gbpSigned', sign: 'positive' },
  evValueStation: { is: 'callsWorseStation * bet', as: 'gbpSigned' },
  evValueTight: { is: 'callsWorseTight * bet', as: 'gbpSigned' },
  missStation: { is: '1 - foldsStation', as: 'dec3' },
  missTight: { is: '1 - foldsTight', as: 'dec3' },
  // Practice set
  p8vpip: { is: '14 / 50', as: 'pct1' },
  p8pfr: { is: '9 / 50', as: 'pct1' },
  p8af: { is: '10 / 4', as: 'dec1' },
  p8bluff: { is: '0.25 * 20 - 0.75 * 10', as: 'gbpSigned' },
  p8bluffTight: { is: '0.6 * 20 - 0.4 * 10', as: 'gbpSigned' },
  p8value: { is: '0.6 * 15', as: 'gbpSigned' }
};

module.exports = {
  course: 'poker',
  module: 8,
  title: 'Opponent profiling',
  sub: 'Measuring how an opponent plays, and how little a few hands can tell you.',
  description: 'Poker opponent profiling with numbers: VPIP, PFR and aggression, how many hands a stat needs to mean anything, and the arithmetic of exploiting it.',
  next: 'Next: Module 9, where you see why a balanced strategy is the safe starting point against players you can\'t yet read.',

  inputs: inputs,
  results: results,

  hands: {},

  problem: [
    'You\'ve watched a player for {{dealt}} hands. They\'ve put money in before the flop in {{played}} of them, mostly by calling.',
    'Your friend says: "That\'s {{vpip}} of hands. Classic calling station: never bluff them, bet every good hand." Assume every hand you saw was dealt fairly, and nothing else is known about them.',
    'How sure can you be that this player really plays that many hands? Most people say "pretty sure, I\'ve watched for half an hour". By the end of this module you\'ll put a number on it. (It\'s in section 4.)'
  ],
  one: 'Count what opponents do, then ask how much those counts can really tell you, and only bet on the differences you can trust.',
  outcomes: [
    'Work out VPIP, PFR and an aggression ratio from hands you\'ve watched.',
    'Say how far a stat can be from the truth after a given number of hands.',
    'Work out what a bluff or a value bet earns against players who fold or call different amounts.',
    'Decide when you\'ve seen enough to change your play.'
  ],
  why: 'Most profit in poker comes from other players\' mistakes. You can only use a mistake you\'ve measured, and a measurement from too few hands can point the wrong way.',

  sections: [
    {
      title: 'Counting how a player plays',
      body: [
        'Three counts describe most of a player\'s style before the flop and after it.',
        { term: '<dfn>VPIP</dfn> (voluntarily put money in pot): the share of hands in which a player chooses to put money in before the flop, by calling or raising. Paying a blind doesn\'t count; it isn\'t a choice.' },
        { term: '<dfn>PFR</dfn> (pre-flop raise): the share of hands in which they raise before the flop.' },
        { term: '<dfn>Aggression factor</dfn>: after the flop, their bets and raises divided by their calls. Above 1, they bet more than they call.' },
        { box: 'example', tag: 'Worked example: one player\'s counts', body: [
          { mb: [
            'Dealt:   {{dealt}} hands',
            'VPIP:    {{played}} ÷ {{dealt}} = {{vpip}}',
            'PFR:     {{raised}} ÷ {{dealt}} = {{pfr}}'
          ] },
          { pln: 'They play {{vpip}} of hands but raise with only {{pfr}}: most of the time they call. A big gap between VPIP and PFR means a player who calls a lot.' },
          { mb: [
            'Player A: {{tagBets}} ÷ {{tagCalls}} = {{tagAf}}',
            'Player B calls {{stationRatio}}× as often',
            '  as they bet or raise'
          ] },
          { pln: 'Player A bets or raises three times for every call: aggressive. Player B calls four times for every bet: passive.' }
        ] },
        { table: {
          head: ['Label players use', 'What it means in counts'],
          rows: [
            ['Tight', 'low VPIP: plays few hands'],
            ['Loose', 'high VPIP: plays many hands'],
            ['Aggressive', 'aggression factor above 1; PFR close to VPIP'],
            ['Passive', 'aggression factor below 1; VPIP well above PFR'],
            ['Calling station', 'loose and passive: calls a lot, rarely folds'],
            ['Nit', 'very tight: plays very few hands']
          ]
        } },
        { recap: [
          'VPIP: hands they choose to play. PFR: hands they raise.',
          'Aggression factor: bets and raises ÷ calls after the flop.',
          'A wide gap between VPIP and PFR means a caller.'
        ] }
      ]
    },
    {
      title: 'How much a few hands can tell you',
      body: [
        { term: '<dfn>A sample</dfn>: the hands you\'ve actually seen, as opposed to how the player plays in the long run.' },
        { box: 'example', tag: 'Worked example: a player who plays a quarter of hands', body: [
          'Suppose a player really does choose to play {{trueRate|pct0}} of hands. Their VPIP over the hands you see still bounces about. Here is the range it falls in 95% of the time, worked out exactly:',
          { table: {
            head: ['Hands seen', 'VPIP you\'ll see'],
            numeric: [0, 1],
            rows: [
              ['{{n30}}', '{{r30lo}} to {{r30hi}}'],
              ['{{n100}}', '{{r100lo}} to {{r100hi}}'],
              ['{{n500}}', '{{r500lo}} to {{r500hi}}'],
              ['{{n1000|count}}', '{{r1000lo}} to {{r1000hi}}']
            ]
          } },
          { pln: 'After {{n30}} hands, a real {{trueRate|pct0}} player can look like anything from a nit to a calling station. It takes hundreds of hands before the number settles near the truth.' }
        ] },
        { box: 'trap', tag: 'Trap question: half an hour is enough?', body: [
          'A guide says you can classify every player at the table within thirty minutes. Is that right?',
          { details: { summary: 'Show the answer', body: [
            '<strong>Not from their VPIP.</strong> Over {{n30}} hands, a player who really plays a quarter of hands shows 35% or more about {{shows25to35|pct0}} of the time, and a player who really plays 35% shows a quarter or less about {{shows35to25|pct0}} of the time. Big, repeated habits show up quickly; a few percentage points don\'t.'
          ] } }
        ] },
        { wonder: {
          title: 'Why does it settle so slowly?',
          body: [
            'Because the spread shrinks with the square root of the number of hands: to halve the range you need four times as many hands. Going from {{n100}} hands to {{n1000|count}} only narrows it about three times over.'
          ]
        } },
        { recap: [
          'A stat from a few hands is a rough guess, not a fact.',
          'A real {{trueRate|pct0}} player shows {{r30lo}} to {{r30hi}} over {{n30}} hands, {{r500lo}} to {{r500hi}} over {{n500}}.',
          'Halving the uncertainty takes four times the hands.'
        ] }
      ]
    },
    {
      title: 'Using what you\'ve measured',
      body: [
        'Once you trust a count, the arithmetic of Modules 4 and 7 tells you what to do with it.',
        { box: 'example', tag: 'Worked example: bluffing two different players', body: [
          'You bluff {{bet|gbp}} into a {{pot|gbp}} pot; it must work {{foldNeed}} of the time. Assume one player folds {{foldsStation|pct0}} of the time here and another {{foldsTight|pct0}}.',
          { mb: [
            'Folds {{foldsStation|pct0}}:',
            '  {{foldsStation|dec3}} × {{pot|gbp}} − {{missStation}} × {{bet|gbp}}',
            '  = {{evBluffStation}}',
            'Folds {{foldsTight|pct0}}:',
            '  {{foldsTight|dec3}} × {{pot|gbp}} − {{missTight}} × {{bet|gbp}}',
            '  = {{evBluffTight}}'
          ] },
          { pln: 'Against the player who rarely folds, the bluff loses {{evBluffStation|gbpAbs}} each time; against the one who folds often, it wins {{evBluffTight|gbpAbs}}. Same bet, opposite answers.' }
        ] },
        { box: 'example', tag: 'Worked example: value betting the same two players', body: [
          'Now you hold the best hand and bet {{bet|gbp}}. Assume you win whenever called and they never raise; one player calls with worse {{callsWorseStation|pct0}} of the time, the other {{callsWorseTight|pct0}}.',
          { mb: [
            'Calls {{callsWorseStation|pct0}}:  {{callsWorseStation|dec3}} × {{bet|gbp}} = {{evValueStation}}',
            'Calls {{callsWorseTight|pct0}}:  {{callsWorseTight|dec3}} × {{bet|gbp}} = {{evValueTight}}'
          ] },
          { pln: 'The player who calls a lot is the one to value bet. Bluff the folders; value bet the callers.' }
        ] },
        { why: 'the right play against one player is the wrong play against another. That\'s why measuring them, carefully, is worth the effort.' },
        { recap: [
          'Bluff EV = folds × pot − (1 − folds) × bet.',
          'Value EV = calls with worse × bet, if you win when called.',
          'Bluff players who fold; value bet players who call.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Seen:   {{played}} of {{dealt}} = {{vpip}}',
            'A real {{trueRate|pct0}} player,',
            '  over {{n30}} hands, shows',
            '  {{r30lo}} to {{r30hi}}'
          ] },
          { pln: 'A player who really plays a quarter of hands could easily show {{vpip}} over {{n30}} hands. You can\'t yet call them a calling station; keep watching, and look for big, repeated habits, not one number.' }
        ] },
        { box: 'think', body: [
          '"How many hands is this based on? Thirty is nothing for VPIP. I\'ll lean a little on what I\'ve seen, but I won\'t stop bluffing them altogether until the sample is much bigger or the habit is obvious."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'In {{dealt}} hands a player raises before the flop {{raised}} times and plays {{played}} hands. What are their PFR and VPIP?',
              verdict: 'PFR {{pfr}}, VPIP {{vpip}}.',
              a: 'PFR: {{raised}} ÷ {{dealt}} = {{pfr}}. VPIP: {{played}} ÷ {{dealt}} = {{vpip}}.',
              think: '"Three raises in thirty is ten per cent; twelve hands played is forty."'
            },
            {
              q: 'After {{n100}} hands, a real {{trueRate|pct0}} player could show what range of VPIP, 95% of the time?',
              verdict: '{{r100lo}} to {{r100hi}}.',
              a: 'Worked out exactly from the chances of each count: {{lo100}} to {{hi100}} hands played out of {{n100}}.',
              think: '"A hundred hands still leaves about eight points either way."'
            },
            {
              q: 'You bluff {{bet|gbp}} into {{pot|gbp}} against a player who folds {{foldsStation|pct0}} of the time. What does it earn on average?',
              assumes: ['loseWhenCalled'],
              verdict: '{{evBluffStation}}.',
              a: '{{foldsStation|dec3}} × {{pot|gbp}} − {{missStation}} × {{bet|gbp}} = {{evBluffStation}}. They needed to fold {{foldNeed}}.',
              think: '"Two pounds won, eight lost. Don\'t bluff this player."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'labelling a player after thirty hands.', right: 'over {{n30}} hands a real {{trueRate|pct0}} player shows {{r30lo}} to {{r30hi}}.' },
            { wrong: 'counting the blinds in VPIP.', right: 'only money they choose to put in counts.' },
            { wrong: 'bluffing players who rarely fold.', right: 'they need to fold more than bet ÷ (pot + bet).' },
            { wrong: 'checking good hands against players who call a lot.', right: 'value bet them: they pay you.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'VPIP = hands played ÷ hands dealt',
            'PFR  = hands raised ÷ hands dealt',
            'Aggression = (bets + raises)',
            '             ÷ calls',
            'Real {{trueRate|pct0}}: {{n30}} hands {{r30lo}}–{{r30hi}},',
            '  {{n500}} hands {{r500lo}}–{{r500hi}}',
            'Bluff EV = folds × pot',
            '  − ({{whole}} − folds) × bet'
          ] }
        ] },
        { recap: [
          'VPIP, PFR and aggression describe a style.',
          'Thirty hands says little: a real {{trueRate|pct0}} player shows {{r30lo}} to {{r30hi}}.',
          'Bluff the folders, value bet the callers, once you trust the counts.'
        ] }
      ]
    }
  ],
  practice: [
    { q: 'A player is dealt 50 hands and puts money in before the flop, by choice, in 14 of them. What share of hands do they play?', answer: 'p8vpip', explain: '14 ÷ 50 = {{p8vpip}}.' },
    { q: 'The same player raises before the flop in 9 of the 50 hands. What share is that?', answer: 'p8pfr', explain: '9 ÷ 50 = {{p8pfr}}.' },
    { q: 'After the flop a player has bet or raised 10 times and called 4 times. How many bets or raises do they make per call?', answer: 'p8af', explain: '10 ÷ 4 = {{p8af}}.' },
    { q: 'You have seen a player put money in on {{played}} of {{dealt}} hands. Is that enough to be sure they play far more hands than a typical {{trueRate|pct0}} player?', options: ['Yes', 'No'], answer: 'No', explain: 'Over {{n30}} hands a player who truly plays {{trueRate|pct0}} of them shows anything from {{r30lo}} to {{r30hi}}, 95 times in 100. Over {{n1000|count}} hands the range narrows to {{r1000lo}} to {{r1000hi}}.' },
    { q: 'The pot is £20 and you bluff £10. This player folds 25% of the time. What does the bluff make on average?', assumes: ['loseWhenCalled'], answer: 'p8bluff', explain: '0.25 × £20 − 0.75 × £10 = £5 − £7.50 = {{p8bluff}}.' },
    { q: 'The same £10 bluff into £20, against a player who folds 60% of the time. What does it make on average?', assumes: ['loseWhenCalled'], answer: 'p8bluffTight', explain: '0.6 × £20 − 0.4 × £10 = £12 − £4 = {{p8bluffTight}}.' },
    { q: 'You bet £15, and a worse hand calls 60% of the time. What does the bet earn on average?', assumes: ['neverRaises', 'winWhenCalled'], answer: 'p8value', explain: '0.6 × £15 = {{p8value}}.' },
    { q: 'Against a player who calls far too often, what should change?', options: ['Bluff less, and bet your good hands more', 'Bluff more, because they call with weak hands'], answer: 'Bluff less, and bet your good hands more', explain: 'A bluff needs folds and this player doesn\'t fold; a value bet needs calls from worse hands and this player supplies them.' }
  ]
};
