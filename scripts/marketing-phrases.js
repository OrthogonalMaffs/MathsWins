/* The one list of marketing phrases the site's copy may not use: the standing
 * rules forbid marketing language, and each of these has had to be removed by
 * hand before. Read by scripts/test-course-copy.js (course copy in
 * assets/pricing.js) and scripts/test-articles.js (article prose).
 * ADVICE lists wording that tells a reader what to do with their money or
 * their bets; articles state the arithmetic and leave the decision to them.
 * Matching is case-insensitive. Build-time only.
 */
'use strict';
var BANNED = ['!', 'secret', 'guarantee', "they don't want", 'truth', 'kills', 'exposing', 'evaporate', 'demolish', 'brutal', 'taught by', 'scenarios', 'of traders lose', "Here's what"];
var ADVICE = ['no-brainer', 'you should', 'we recommend', 'consult a qualified', 'smart strategy', 'optimal extraction'];
module.exports = { BANNED: BANNED, ADVICE: ADVICE };
