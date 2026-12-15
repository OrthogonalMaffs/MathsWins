/* The free lesson series: the Everyday Maths topics, one per folder under
 * everyday/. This is the one list of them. Build-time only (scripts/ is not
 * published).
 *
 * A topic's modules are content files scripts/data/everyday/<slug>/<NN>.js,
 * built by scripts/build-lessons.js as everyday/<slug>/module-<N>/: free, with
 * no buy panel and no locking. scripts/build-everyday.js writes the topic page
 * everyday/<slug>/index.html only once every module 1..modules has a content
 * file, so a topic is never published half-rebuilt; until then the topic's
 * hand-written page stays as it is.
 *
 *   slug         the folder: everyday/<slug>/
 *   title        the topic's name, shown on its pages
 *   description  the topic page's meta description (under 155 characters)
 *   modules      the number of modules planned
 *   notices      notice partials (names from PAGE_PARTIALS in
 *                scripts/build-partials.js) every page of the topic carries
 *   related      { tools: [slug, ...] }: up to three tools from
 *                scripts/data/tools.js, shown on the topic page
 *
 * Titles and descriptions are those of the hand-written pages (15 Dec 2026).
 * After editing, run: node scripts/build.js
 */
'use strict';

module.exports = [
  {
    slug: 'tax', title: 'UK tax maths', modules: 5,
    description: 'How UK income tax maths works: marginal rates, why £50,271 doesn\'t mean 40% on everything, and the 60% trap between £100k and £125k. Free, with calculators.',
    notices: [], related: { tools: ['take-home-pay', 'salary-sacrifice', 'student-loan'] }
  },
  {
    slug: 'pensions', title: 'Pension maths', modules: 4,
    description: 'How pension tax relief works, why starting at 25 rather than 35 nearly doubles your pot, the 25% tax-free lump sum, and shopping around at retirement. Free.',
    notices: [], related: { tools: ['pension-gap', 'salary-sacrifice'] }
  },
  {
    slug: 'mortgages', title: 'Mortgage maths', modules: 5,
    description: 'How your mortgage payment splits between interest and capital: amortisation, overpayment savings, 25 vs 30 years, with interactive calculators. Free.',
    notices: [], related: { tools: ['mortgage-overpayment', 'stamp-duty', 'rent-vs-buy'] }
  },
  {
    slug: 'compound-interest', title: 'Compound interest & debt', modules: 4,
    description: 'Why minimum payments on a £3,000 credit card cost over £7,000. Compound interest for and against you, APR decoded, the Rule of 72. Free.',
    notices: [], related: { tools: ['compound-interest', 'debt-snowball', 'savings-goal'] }
  },
  {
    slug: 'inflation', title: 'Inflation & real returns', modules: 3,
    description: 'Your 4% savings account at 3% inflation grows 1% in real terms. Nominal vs real returns, shrinkflation maths and why cash loses value. Free.',
    notices: [], related: { tools: ['savings-goal'] }
  },
  {
    slug: 'probability', title: 'Everyday probability', modules: 4,
    description: 'A 99% accurate test doesn\'t mean a 99% chance you\'re ill. Conditional probability, Bayes\' theorem, Monty Hall and base rate neglect. Free course.',
    notices: [], related: { tools: [] }
  }
];
