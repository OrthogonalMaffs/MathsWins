/* Moved addresses: the one table.
 *
 * Each entry moves a page from `from` to `to` (site paths that begin and end
 * with "/"). scripts/build-redirects.js writes a forwarding page at every
 * `from` (noindex, canonical and an instant refresh to `to`, and a link), and
 * scripts/test-redirects.js checks the table against the site. Every entry also
 * needs a Cloudflare redirect rule (301, old path to new), set by Jon in the
 * dashboard once the move is live; the forwarding page is the fallback.
 * Never change a page's address any other way.
 */
'use strict';
module.exports = [
  {
    from: '/learn/why-your-pay-rise-is-making-you-poorer/',
    to: '/learn/pay-rises-prices-and-frozen-tax-thresholds/',
    date: '2026-12-15',
    reason: 'Address no longer matched the rebuilt article'
  }
];
