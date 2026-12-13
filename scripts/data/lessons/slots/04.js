/* Slots, Module 4: volatility.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/slots/module-4/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * The two games are the casino engine's (EXAMPLE_PAYS and SWINGY_PAYS on the
 * example reels). Figures that need a sum over every possible session are
 * worked out by the engine exactly (payTable for the spread of one spin,
 * slotSession for the chance of finishing ahead, slotOutlast for the chance
 * the money lasts) and typed here with this note; scripts/test-casino-engine.js
 * checks each against the engine, and the module's tool works them out for
 * any stake, spins and money brought.
 */
'use strict';

var inputs = {
  outcomes: 32768, w7: 1, wBar: 27, wBell: 125, wCherry: 343, wTwo: 3675, wOne: 13125,
  s7: 16400, sBar: 200, sBell: 20, sCherry: 10, sTwo: 1,
  stake: 1, spins: 200, bank: 50,
  // casino engine: payTable(...).sd, slotSession(..., 200).ahead, slotOutlast(..., 50, 200)
  sdSteady: 6.84, sdSwingy: 90.79, aheadSteady: 0.2440, aheadSwingy: 0.1572, lastSteady: 0.6530, lastSwingy: 0.0589,
  back: 31405
};

var results = {
  r7: { is: 'w7 * s7', as: 'count' },
  rBar: { is: 'wBar * sBar', as: 'count' },
  rBell: { is: 'wBell * sBell', as: 'count' },
  rCherry: { is: 'wCherry * sCherry', as: 'count' },
  rTwo: { is: 'wTwo * sTwo', as: 'count' },
  threes: { is: 'r7 + rBar + rBell + rCherry', as: 'count' },
  total: { is: 'threes + rTwo', as: 'count' },
  rtp: { is: 'total / outcomes', as: 'pct2' },
  kept: { is: 'outcomes - back', as: 'count' },
  hitSteadyWays: { is: 'w7 + wBar + wBell + wCherry + wTwo + wOne', as: 'count' },
  hitSteady: { is: 'hitSteadyWays / outcomes', as: 'pct2' },
  hitSwingyWays: { is: 'w7 + wBar + wBell + wCherry + wTwo', as: 'count' },
  hitSwingy: { is: 'hitSwingyWays / outcomes', as: 'pct2' },
  staked: { is: 'stake * spins', as: 'gbpAbs', sign: 'positive' },
  cost: { is: 'staked * kept / outcomes', as: 'gbpAbs', sign: 'positive' }
};

module.exports = {
  course: 'slots',
  module: 4,
  title: 'Volatility',
  sub: 'Two games with the same return to player that behave very differently: how far results spread, how often a session ends ahead, and how long the money lasts.',
  description: 'Two slot games with the same return to player: why one spreads results far more, ends ahead less often, and runs out of money sooner.',
  next: 'Module 5 looks inside a game\'s return to player at its bonus features: what free spins are worth, and where that value comes from.',

  inputs: inputs,
  results: results,

  problem: [
    'Two games use the course\'s example reels and both return {{rtp}}. The steady one is the example game from Module 2; the swingy one pays {{s7|count}} for three sevens but nothing for a single cherry.',
    'A player brings {{bank|gbp}} and plans {{spins}} spins at {{stake|gbp}}. On which game is the session more likely to end ahead, and the money more likely to last?',
    'By the end of this module you\'ll be able to answer it. (The answers are in section 4.)'
  ],
  one: 'The return to player sets the average cost; the volatility sets how results spread around it, and a game that pays in rare big lumps ends most sessions further behind.',
  outcomes: [
    'Show that two different pay tables can have the same return to player.',
    'Compare two games\' spread and hit rates.',
    'Explain why a more volatile game ends ahead less often over a session of this length.',
    'Compare the chance that a bankroll lasts a session on each game.'
  ],
  why: 'Games publish their return to player but rarely how widely they swing. Two games with the same figure can treat the same money in completely different ways.',

  sections: [
    {
      title: 'Same return, different games',
      body: [
        { term: '<dfn>Volatility</dfn>: how far a game\'s results spread around its average. A volatile game pays rarely but in big amounts; a steady one pays often but little.' },
        { table: {
          head: ['Line', 'Ways', 'Steady returns', 'Swingy returns'],
          numeric: [1, 2, 3],
          rows: [
            ['Three sevens', '{{w7}}', '1,000', '{{s7|count}}'],
            ['Three BARs', '{{wBar}}', '125', '{{sBar}}'],
            ['Three bells', '{{wBell}}', '25', '{{sBell}}'],
            ['Three cherries', '{{wCherry}}', '10', '{{sCherry}}'],
            ['Exactly two cherries', '{{wTwo|count}}', '2', '{{sTwo}}'],
            ['Exactly one cherry', '{{wOne|count}}', '1', 'nothing']
          ]
        } },
        'Module 2 counted the steady game\'s return: {{back|count}} stakes back for every {{outcomes|count}} staked. The swingy game, counted the same way:',
        { box: 'example', tag: 'Worked example: the swingy game\'s return', body: [
          { mb: [
            'Threes: {{r7}} + {{rBar}} + {{rBell}} + {{rCherry}}',
            '= {{threes}}',
            'All: {{threes}} + {{rTwo}} = {{total}}',
            'RTP: {{total}} ÷ {{outcomes|count}} = <span class="hl">{{rtp}}</span>'
          ] },
          { pln: 'The swingy game gives back {{total}} for every {{outcomes|count}} staked, exactly as the steady one does: the same return to player, {{rtp}}, and the same average cost.' }
        ] },
        { recap: [
          'Different pay tables can share a return to player.',
          'Same return to player, same average cost.'
        ] }
      ]
    },
    {
      title: 'How far results spread',
      body: [
        { term: '<dfn>Standard deviation</dfn>: a measure of how far a result usually lands from its average. <dfn>Hit rate</dfn>: the share of spins that pay something.' },
        { box: 'example', tag: 'Worked example: one spin, and 200 spins', body: [
          { mb: [
            'Steady hit rate:',
            '  {{hitSteadyWays}} ÷ {{outcomes|count}} = {{hitSteady}}',
            'Swingy hit rate:',
            '  {{hitSwingyWays}} ÷ {{outcomes|count}} = <span class="hl">{{hitSwingy}}</span>',
            'Average cost, {{spins}} spins at {{stake|gbp}}:',
            '  {{staked}} × {{kept}} ÷ {{outcomes|count}} = {{cost}}'
          ] },
          { pln: 'The steady game pays something on {{hitSteady}} of spins, the swingy one on {{hitSwingy}}. Both cost {{cost}} on average over {{spins}} spins at {{stake|gbp}}.' }
        ] },
        'Worked out exactly by the course\'s engine over every possible session (the module\'s tool does the same for any stake and spins):',
        { table: {
          head: ['£1 a spin, 200 spins', 'Spread of one spin', 'Average cost', 'Ends ahead'],
          numeric: [1, 2, 3],
          rows: [
            ['Steady', '{{sdSteady|gbpAbs}}', '{{cost}}', '{{aheadSteady|pct1}}'],
            ['Swingy', '{{sdSwingy|gbpAbs}}', '{{cost}}', '{{aheadSwingy|pct1}}']
          ]
        } },
        { pln: 'One spin of the swingy game spreads about {{sdSwingy|gbpAbs}} from its average against {{sdSteady|gbpAbs}} for the steady one. Over {{spins}} spins it ends ahead {{aheadSwingy|pct1}} of the time, against {{aheadSteady|pct1}}.' },
        { wonder: {
          title: 'Why does the game that spreads more end ahead less often?',
          body: [
            'Its return comes mostly from rare big prizes. Most {{spins}}-spin sessions don\'t meet one, and without it the game returns far less than its average, so those sessions end well behind. A few sessions hit a big prize and end far ahead. The average is the same; the typical session is worse.'
          ]
        } },
        { recap: [
          'Volatility: how far results spread from the average.',
          'The swingy game hits less often and ends ahead less often here.',
          'Its average cost is the same.'
        ] }
      ]
    },
    {
      title: 'Will the money last?',
      body: [
        'A spin needs a stake to play it. A session that runs out of money stops early, however good the next spin would have been.',
        { table: {
          head: ['£50 brought, 200 spins at £1', 'The money lasts'],
          numeric: [1],
          rows: [
            ['Steady', '{{lastSteady|pct1}}'],
            ['Swingy', '{{lastSwingy|pct1}}']
          ]
        } },
        { pln: 'With {{bank|gbp}} for {{spins}} spins of {{stake|gbp}}, the money lasts the whole session {{lastSteady|pct1}} of the time on the steady game and only {{lastSwingy|pct1}} on the swingy one.' },
        { box: 'trap', tag: 'Trap question', body: [
          'Both games return {{rtp}}. So is the money as likely to last on either?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: {{lastSteady|pct1}} against {{lastSwingy|pct1}}.</strong> The return to player is an average over everything staked. Whether the money lasts depends on the run of results on the way, and the swingy game\'s long dry spells empty a {{bank|gbp}} pot long before its rare big prizes arrive.'
          ] } }
        ] },
        { recap: [
          'The same return to player can give very different chances of lasting a session.',
          'Long dry spells end sessions early.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'Average cost, either game:',
            '  {{staked}} × {{kept}} ÷ {{outcomes|count}} = {{cost}}',
            'Ends ahead: {{aheadSteady|pct1}} steady,',
            '  {{aheadSwingy|pct1}} swingy',
            'Money lasts: {{lastSteady|pct1}} steady,',
            '  {{lastSwingy|pct1}} swingy'
          ] },
          { pln: 'Both games cost {{cost}} on average. The steady game is more likely to end ahead and much more likely to last the {{spins}} spins.' }
        ] },
        { box: 'think', body: [
          '"Same RTP: same average. Now, how does it pay? Often and small, or rarely and big? Rare and big means most sessions end worse than average, and the money runs out sooner."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'What do {{spins}} spins at {{stake|gbp}} cost on average on the swingy game?',
              verdict: '{{cost}}.',
              a: '{{staked}} × {{kept}} ÷ {{outcomes|count}} = {{cost}}, the same as the steady game.',
              think: '"Same return, same cost."'
            },
            {
              q: 'What is the swingy game\'s hit rate?',
              verdict: '{{hitSwingy}}.',
              a: '{{hitSwingyWays}} ÷ {{outcomes|count}} = {{hitSwingy}}: a single cherry pays nothing on it.',
              think: '"Take away the single cherries."'
            },
            {
              q: 'On which game is {{bank|gbp}} more likely to last {{spins}} spins at {{stake|gbp}}?',
              verdict: 'The steady one.',
              a: '{{lastSteady|pct1}} against {{lastSwingy|pct1}}.',
              think: '"Long dry spells empty the pot."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'the return to player tells you how a game behaves.', right: 'it gives the average; volatility gives the spread.' },
            { wrong: 'a volatile game is cheaper because it pays big prizes.', right: 'it costs the same on average: {{cost}} here.' },
            { wrong: 'spreading more means ending ahead more often.', right: 'here the swingy game ends ahead less often: {{aheadSwingy|pct1}}.' },
            { wrong: 'the same money lasts as long on any game with the same return.', right: '{{lastSteady|pct1}} against {{lastSwingy|pct1}} here.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Same RTP = same average cost',
            'Volatility = the spread around it',
            'Rare, big prizes: most sessions',
            '  end below average'
          ] }
        ] },
        { recap: [
          'The return to player sets the average; volatility sets the spread.',
          'A volatile game ends most sessions worse and runs out sooner.'
        ] }
      ]
    }
  ],

  tool: { name: 'volatility', intro: 'Type a stake, the spins and the money brought. It works out, for both games, the average cost, the spread, the chance of ending ahead and the chance the money lasts.' },

  practice: [
    { q: 'What is the swingy game\'s return to player?', answer: 'rtp', explain: '{{total}} ÷ {{outcomes|count}} = {{rtp}}.' },
    { q: 'What is the steady game\'s hit rate?', answer: 'hitSteady', explain: '{{hitSteadyWays}} ÷ {{outcomes|count}} = {{hitSteady}}.' },
    { q: 'What is the swingy game\'s hit rate?', answer: 'hitSwingy', explain: '{{hitSwingyWays}} ÷ {{outcomes|count}} = {{hitSwingy}}.' },
    { q: 'What do {{spins}} spins at {{stake|gbp}} cost on average, on either game?', answer: 'cost', explain: '{{staked}} × {{kept}} ÷ {{outcomes|count}} = {{cost}}.' },
    { q: 'Which game spreads one spin\'s result more?', options: ['Steady', 'Swingy', 'Neither: they have the same return to player'], answer: 'Swingy', explain: 'About {{sdSwingy|gbpAbs}} against {{sdSteady|gbpAbs}}: the same average, a much wider spread.' },
    { q: 'With {{bank|gbp}} for {{spins}} spins at {{stake|gbp}}, on which game does the money last more often?', options: ['Steady', 'Swingy', 'The same on both'], answer: 'Steady', explain: '{{lastSteady|pct1}} against {{lastSwingy|pct1}}.' }
  ]
};
