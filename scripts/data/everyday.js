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
    description: 'How UK income tax works: bands, marginal and effective rates, the 60% band above £100,000, Scotland, student loans and frozen thresholds.',
    notices: [], related: { tools: ['take-home-pay', 'salary-sacrifice', 'student-loan'] }
  },
  {
    slug: 'pensions', title: 'Pension maths', modules: 4,
    description: 'How pension tax relief works, the workplace minimum, starting ten years earlier, the tax-free quarter and its limits, and annuity against drawdown.',
    notices: [], related: { tools: ['pension-gap', 'salary-sacrifice'] }
  },
  {
    slug: 'mortgages', title: 'Mortgage maths', modules: 5,
    description: 'How a repayment mortgage works: the payment formula, what is still owed year by year, longer terms, overpaying, and what a change of rate costs.',
    notices: ['mortgage-notice'], related: { tools: ['mortgage-overpayment', 'stamp-duty', 'rent-vs-buy'] }
  },
  {
    slug: 'compound-interest', title: 'Compound interest & debt', modules: 4,
    description: 'Compound interest for and against you: interest on interest, what paying a card\'s minimum costs, monthly and yearly rates, and the Rule of 72.',
    notices: ['debt-notice'], related: { tools: ['compound-interest', 'debt-snowball', 'savings-goal'] }
  },
  {
    slug: 'inflation', title: 'Inflation & real returns', modules: 3,
    description: 'What inflation does to what money buys, real returns on savings, and smaller packs at the same price, worked from the ONS price index and stated rates.',
    notices: [], related: { tools: ['savings-goal'] }
  },
  {
    slug: 'probability', title: 'Everyday probability', modules: 4,
    description: 'Base rates and false positives, Bayes\' theorem, the Monty Hall problem and shared birthdays, worked by counting every case.',
    notices: [], related: { tools: [] }
  },
  {
    slug: 'premium-bonds', title: 'Premium Bonds maths', modules: 4,
    description: 'How NS&I Premium Bonds work: the prize fund rate, the chance of a prize, why most holders get less than the average, and prizes against taxed interest.',
    notices: [], related: { tools: ['savings-goal'] }
  },
  {
    slug: 'car-finance', title: 'Car finance maths', modules: 5,
    description: 'How car finance is priced: the HP payment, a PCP\'s balloon and why it costs more interest, ending early at the half point, and comparing deals.',
    notices: ['debt-notice'], related: { tools: ['car-finance-calculator'] }
  },
  {
    slug: 'borrowing', title: 'Borrowing maths', modules: 4,
    description: 'What borrowing costs: a representative APR, personal loans and paying off early, balance transfers and 0% cards, and overdraft interest by the day.',
    notices: ['debt-notice'], related: { tools: ['car-finance-calculator', 'debt-snowball', 'compound-interest'] }
  },
  {
    slug: 'isas', title: 'ISAs and savings tax', modules: 4,
    description: 'How savings interest is taxed, when an ISA makes a difference, how a Lifetime ISA\'s bonus and charges work, and tax-free growth over years.',
    notices: [], related: { tools: ['savings-goal', 'compound-interest'] }
  }
];
