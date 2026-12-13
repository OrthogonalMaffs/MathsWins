/* Slots, Module 2: reels and pay tables.
 *
 * Content only. scripts/build-lessons.js turns this into
 * academy/slots/module-2/index.html; the format and the teaching standard
 * are in .claude/rules/lesson-standard.md.
 *
 * The example game is the casino engine's (EXAMPLE_STRIP, EXAMPLE_PAYS):
 * scripts/test-casino-engine.js counts all 32,768 combinations of stops and
 * checks the ways, the return to player and the hit rate this module works
 * out. The rules quoted are the Gambling Commission's Remote gambling and
 * software technical standards (RTS 7A; RTS 14 on spin-stop features).
 */
'use strict';

var inputs = {
  sevens: 1, bars: 3, bells: 5, cherries: 7, blanks: 16,
  p7: 1000, pBar: 125, pBell: 25, pCherry: 10, pTwo: 2, pOne: 1,
  three: 3, whole: 1
};

var results = {
  stops: { is: 'sevens + bars + bells + cherries + blanks', as: 'int' },
  outcomes: { is: 'stops * stops * stops', as: 'count' },
  w7: { is: 'sevens * sevens * sevens', as: 'count' },
  wBar: { is: 'bars * bars * bars', as: 'count' },
  wBell: { is: 'bells * bells * bells', as: 'count' },
  wCherry: { is: 'cherries * cherries * cherries', as: 'count' },
  others: { is: 'stops - cherries', as: 'int' },
  wTwo: { is: 'three * cherries * cherries * others', as: 'count' },
  wOne: { is: 'three * cherries * others * others', as: 'count' },
  r7: { is: 'w7 * p7', as: 'count' },
  rBar: { is: 'wBar * pBar', as: 'count' },
  rBell: { is: 'wBell * pBell', as: 'count' },
  rCherry: { is: 'wCherry * pCherry', as: 'count' },
  rTwo: { is: 'wTwo * pTwo', as: 'count' },
  rOne: { is: 'wOne * pOne', as: 'count' },
  threes: { is: 'r7 + rBar + rBell + rCherry', as: 'count' },
  cherryBack: { is: 'rTwo + rOne', as: 'count' },
  total: { is: 'threes + cherryBack', as: 'count' },
  rtp: { is: 'total / outcomes', as: 'pct2' },
  edge: { is: 'whole - total / outcomes', as: 'pct2' },
  hitWays: { is: 'w7 + wBar + wBell + wCherry + wTwo + wOne', as: 'count' },
  hit: { is: 'hitWays / outcomes', as: 'pct2' },
  oneShare: { is: 'wOne / outcomes', as: 'pct1' },
  moreWays: { is: 'hitWays - wOne', as: 'count' },
  moreShare: { is: 'moreWays / outcomes', as: 'pct1' }
};

module.exports = {
  course: 'slots',
  module: 2,
  title: 'Reels and pay tables',
  sub: 'How a slot\'s return to player is built: the stops on its reels, the lines it pays, and a count of every outcome.',
  description: 'How a slot machine\'s return to player is counted from its reels and pay table, and how often a spin wins anything, or more than its stake.',
  next: 'Module 3 uses the same reels to count near misses: how often the jackpot symbol stops just off the line, by chance alone.',

  inputs: inputs,
  results: results,

  problem: [
    'A slot has three reels. Each has {{stops}} stops: {{sevens}} seven, {{bars}} BARs, {{bells}} bells, {{cherries}} cherries and {{blanks}} blanks. Three sevens on the line return {{p7|count}} times the stake; three BARs {{pBar}}; three bells {{pBell}}; three cherries {{pCherry}}; exactly two cherries {{pTwo}}; exactly one cherry {{pOne}}, the stake back.',
    'What is its return to player? How often does a spin win something, and how often more than its stake?',
    'By the end of this module you\'ll be able to count it. (The answers are in section 4.)'
  ],
  one: 'Every combination of stops is equally likely, so a slot\'s return to player is what all of them return added up, divided by how many there are.',
  outcomes: [
    'Explain how a slot\'s result is drawn and shown.',
    'Count the outcomes of a three-reel slot, and the ways to make each winning line.',
    'Work out a slot\'s return to player from its reels and pay table.',
    'Work out how often a spin wins, and how often it returns more than its stake.'
  ],
  why: 'The return to player in a game\'s rules is the result of exactly this count. Doing it once for a small game shows where the figure comes from and what it leaves out.',

  sections: [
    {
      title: 'Reels, stops and the draw',
      body: [
        { term: '<dfn>Reel strip</dfn>: the symbols around one reel, in order. <dfn>Stop</dfn>: one position on the strip where the reel can come to rest. The <dfn>line</dfn> is the row that pays.' },
        'For each reel the game draws a stop at random, and the reels are drawn to show it. The spinning is the picture of a result already drawn: pressing the button sooner or later doesn\'t change it.',
        'The course\'s example game has the same strip on all three reels:',
        { table: {
          head: ['Symbol', 'Stops on each reel'],
          numeric: [1],
          rows: [
            ['Seven', '{{sevens}}'], ['BAR', '{{bars}}'], ['Bell', '{{bells}}'], ['Cherry', '{{cherries}}'], ['Blank', '{{blanks}}']
          ]
        } },
        'In Great Britain, the Gambling Commission\'s technical standards require a game\'s results to be "acceptably random", shown by statistical tests, and do not allow a compensated game: one whose chances change during play to make up for earlier results. (Remote gambling and software technical standards, requirement 7A.) Features that let a player stop the reels early were banned for online slots from 31 October 2021, because they give an illusion of control (requirement 14).',
        { box: 'trap', tag: 'Trap question', body: [
          'A player presses the button at the moment the seven passes the line. Does that make three sevens more likely?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No.</strong> Each reel\'s stop is drawn at random when the spin starts, and every stop is as likely as any other whenever the button is pressed. The seven passing the line is the animation, not the draw.'
          ] } }
        ] },
        { recap: [
          'Each reel\'s stop is drawn at random; the spin shows it.',
          'Every stop is equally likely, whatever came before.'
        ] }
      ]
    },
    {
      title: 'Counting the outcomes',
      body: [
        { term: '<dfn>Outcome</dfn>: one combination of a stop on each reel. <dfn>Ways</dfn>: the number of outcomes that make a line.' },
        'Each reel has {{stops}} stops, and the three reels stop independently, so the outcomes multiply. Three of a symbol needs that symbol on every reel; the cherry lines count which reels show a cherry.',
        { box: 'example', tag: 'Worked example: outcomes and ways', body: [
          { mb: [
            'Outcomes: {{stops}} × {{stops}} × {{stops}}',
            '= {{outcomes}}',
            'Three BARs: {{bars}} × {{bars}} × {{bars}} = {{wBar}}',
            'Not a cherry: {{stops}} − {{cherries}} = {{others}}',
            'Exactly two cherries:',
            '  {{three}} × {{cherries}} × {{cherries}} × {{others}}',
            '= <span class="hl">{{wTwo}}</span>'
          ] },
          { pln: 'The game has {{outcomes}} outcomes, all equally likely. {{wBar}} of them show three BARs. Exactly two cherries can happen {{wTwo}} ways: two reels with a cherry and one with any of the {{others}} other stops.' }
        ] },
        { wonder: {
          title: 'Why multiply by three for two cherries?',
          body: [
            'The reel without a cherry can be the first, the second or the third. Each choice gives {{cherries}} × {{cherries}} × {{others}} outcomes, and no outcome is counted twice, so there are three times as many. The same goes for exactly one cherry: {{three}} × {{cherries}} × {{others}} × {{others}} = {{wOne}}.'
          ]
        } },
        { box: 'think', body: [
          '"Thirty-two each way, three reels: thirty-two cubed. Three BARs: three cubed. Two cherries: pick the odd reel, three ways, then seven, seven, twenty-five."'
        ] },
        { recap: [
          'Outcomes = stops × stops × stops.',
          'Three of a symbol: its stops, cubed.',
          'Count the reels a line can be made on, and multiply.'
        ] }
      ]
    },
    {
      title: 'From ways to return to player',
      body: [
        'Stake one unit on every outcome once. Each line returns its ways times what it pays; everything else returns nothing. What comes back, divided by the outcomes staked, is the return to player.',
        { table: {
          head: ['Line', 'Ways', 'Returns (× stake)', 'Returned'],
          numeric: [1, 2, 3],
          rows: [
            ['Three sevens', '{{w7}}', '{{p7|count}}', '{{r7}}'],
            ['Three BARs', '{{wBar}}', '{{pBar}}', '{{rBar}}'],
            ['Three bells', '{{wBell}}', '{{pBell}}', '{{rBell}}'],
            ['Three cherries', '{{wCherry}}', '{{pCherry}}', '{{rCherry}}'],
            ['Exactly two cherries', '{{wTwo}}', '{{pTwo}}', '{{rTwo}}'],
            ['Exactly one cherry', '{{wOne}}', '{{pOne}}', '{{rOne}}']
          ]
        } },
        { box: 'example', tag: 'Worked example: the return to player', body: [
          { mb: [
            'Threes: {{r7}} + {{rBar}} + {{rBell}} + {{rCherry}}',
            '= {{threes}}',
            'Cherries: {{rTwo}} + {{rOne}} = {{cherryBack}}',
            'All: {{threes}} + {{cherryBack}} = {{total}}',
            'RTP: {{total}} ÷ {{outcomes}} = <span class="hl">{{rtp}}</span>',
            'Edge: {{whole|pct0}} − {{rtp}} = {{edge}}'
          ] },
          { pln: 'Staking one unit on each of the {{outcomes}} outcomes gets {{total}} back, so the game returns {{rtp}} of what is staked on average and keeps {{edge}}.' }
        ] },
        { box: 'trap', tag: 'Trap question', body: [
          'Three sevens return {{p7|count}} times the stake. Is that where most of the return to player comes from?',
          { details: { summary: 'Show the answer', body: [
            '<strong>No: the jackpot is {{r7}} of the {{total}} returned.</strong> The single cherry, returning just the stake, gives back {{rOne}}, more than any other line, because it happens so often.'
          ] } }
        ] },
        { recap: [
          'Returned by a line = ways × what it returns.',
          'RTP = all returned ÷ outcomes.',
          'Small, frequent lines carry much of the return.'
        ] }
      ]
    },
    {
      title: 'How often it wins',
      body: [
        { term: '<dfn>Hit rate</dfn>: the share of spins on which some line wins, whatever it returns.' },
        { box: 'example', tag: 'Worked example: hits, and more than the stake', body: [
          { mb: [
            'Ways to win: {{hitWays}}',
            'Hit rate: {{hitWays}} ÷ {{outcomes}} = <span class="hl">{{hit}}</span>',
            'Just the stake back:',
            '  {{wOne}} ÷ {{outcomes}} = {{oneShare}}',
            'More than the stake:',
            '  {{hitWays}} − {{wOne}} = {{moreWays}}',
            '  {{moreWays}} ÷ {{outcomes}} = {{moreShare}}'
          ] },
          { pln: 'Some line wins on {{hit}} of spins, but on {{oneShare}} of spins that "win" is a single cherry returning the stake and no more. A spin returns more than its stake only {{moreShare}} of the time.' }
        ] },
        { recap: [
          'Hit rate = ways to win ÷ outcomes.',
          'A hit is not a profit: here most hits just return the stake.'
        ] }
      ]
    },
    {
      title: 'Putting it together',
      body: [
        { box: 'example', tag: 'Worked example: the opening problem', body: [
          { mb: [
            'RTP: {{total}} ÷ {{outcomes}} = {{rtp}}',
            'Hit rate: {{hitWays}} ÷ {{outcomes}} = {{hit}}',
            'More than the stake:',
            '  {{moreWays}} ÷ {{outcomes}} = {{moreShare}}'
          ] },
          { pln: 'The game returns {{rtp}} of what is staked. A spin wins something {{hit}} of the time, and more than its stake {{moreShare}} of the time.' }
        ] },
        { box: 'think', body: [
          '"Count the outcomes. Count the ways for each line. Multiply by what each returns, add, divide."'
        ] },
        { turn: {
          summary: 'Show the answers, and how to think them through',
          questions: [
            {
              q: 'How many ways are there to make three bells?',
              verdict: '{{wBell}}.',
              a: '{{bells}} × {{bells}} × {{bells}} = {{wBell}}.',
              think: '"Five cubed."'
            },
            {
              q: 'What do three cherries return in all, staking one unit on every outcome?',
              verdict: '{{rCherry}}.',
              a: '{{wCherry}} ways × {{pCherry}} = {{rCherry}}.',
              think: '"Seven cubed, times ten."'
            },
            {
              q: 'Does pressing the button at a different moment change the result?',
              verdict: 'No.',
              a: 'Each reel\'s stop is drawn at random; every stop is as likely whenever the button is pressed.',
              think: '"The draw is made; the reels only show it."'
            }
          ]
        } },
        { mistakes: {
          tag: 'Common mistakes: four to avoid',
          items: [
            { wrong: 'the big prize sets the return to player.', right: 'it is {{r7}} of {{total}} here; frequent small lines carry more.' },
            { wrong: 'a hit rate of {{hit}} means winning about half the time.', right: 'most hits return only the stake; more than the stake comes {{moreShare}} of the time.' },
            { wrong: 'timing the button changes where the reels stop.', right: 'the stops are drawn at random, whatever the timing.' },
            { wrong: 'two cherries can happen {{cherries}} × {{cherries}} × {{others}} ways.', right: 'times {{three}}, for the three reels that can miss.' }
          ]
        } },
        { box: 'card-sheet', tag: 'Formula card: keep this', body: [
          { mb: [
            'Outcomes = stops × stops × stops',
            'Three of a symbol = its stops, cubed',
            'RTP = Σ(ways × returns) ÷ outcomes',
            'Hit rate = ways to win ÷ outcomes'
          ] }
        ] },
        { recap: [
          'Every outcome is equally likely; count them.',
          'The return to player is the count of what all of them return.',
          'Winning something is not winning more than the stake.'
        ] }
      ]
    }
  ],

  tool: { name: 'paytable', intro: 'Type the stops of each symbol on a reel and what each line returns. It counts every outcome and works out the return to player and the hit rate.' },

  practice: [
    { q: 'How many outcomes does the example game have?', answer: 'outcomes', explain: '{{stops}} × {{stops}} × {{stops}} = {{outcomes}}.' },
    { q: 'How many ways are there to make three BARs?', answer: 'wBar', explain: '{{bars}} × {{bars}} × {{bars}} = {{wBar}}.' },
    { q: 'How many ways are there to make exactly one cherry?', answer: 'wOne', explain: '{{three}} × {{cherries}} × {{others}} × {{others}} = {{wOne}}.' },
    { q: 'What is the example game\'s return to player?', answer: 'rtp', explain: '{{total}} ÷ {{outcomes}} = {{rtp}}.' },
    { q: 'What is its hit rate?', answer: 'hit', explain: '{{hitWays}} ÷ {{outcomes}} = {{hit}}.' },
    { q: 'Which line gives back the most in all, staking one unit on every outcome?', options: ['Three sevens', 'Three BARs', 'Exactly one cherry'], answer: 'Exactly one cherry', explain: 'It returns {{rOne}}, against {{rBar}} for three BARs and {{r7}} for three sevens.' }
  ]
};
