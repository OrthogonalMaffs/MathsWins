/* The tools hub's one list: every calculator under tools/, in the order the
 * hub shows them. scripts/build-tool-cards.js writes the cards and every tool
 * count on tools/index.html from it; scripts/test-tool-cards.js fails if this
 * list and the tools/ folders disagree. Build-time only (scripts/ is not
 * published).
 *
 *   slug     the folder: tools/<slug>/index.html
 *   section  the hub section the card sits in (one of SECTIONS)
 *   alsoIn   other filters that also show the card (optional)
 *   icon, accent, badge ('New' or 'Live'), title, desc
 *   course   the related-course line on the card (text only; the whole card
 *            is one link to the tool)
 *   lessons  the lesson modules that teach the tool's maths (optional, at most
 *            three), each '<course-or-topic>/<module number>' ('sports-betting/5',
 *            'tax/1'). scripts/build-lesson-links.js links the tool page to them
 *            and scripts/build-lessons.js links each back (scripts/lesson-links.js).
 *
 * After editing, run: node scripts/build.js
 */
'use strict';

var SECTIONS = ['popular', 'self-employment', 'home-family', 'debt-savings', 'lifestyle', 'betting', 'crypto'];

var TOOLS = [
  // popular
  { slug: "take-home-pay", section: "popular", alsoIn: ['home-family'], icon: "💰", accent: 'var(--gold)', badge: 'New',
    title: "UK take home pay calculator",
    desc: "Enter your salary. See exactly what you take home after tax, NI, pension and student loan — plus how pension contributions could reduce your tax.",
    course: "→ Tax maths",
    lessons: ['tax/1', 'tax/2'] },
  { slug: "student-loan", section: "popular", alsoIn: ['debt-savings'], icon: "🎓", accent: 'var(--gold)', badge: 'Live',
    title: "UK student loan calculator",
    desc: "All 5 plan types. Year-by-year repayment breakdown, write-off analysis, marginal rates, and total cost comparison.",
    course: "→ Tax maths",
    lessons: ['tax/4'] },
  { slug: "stamp-duty", section: "popular", alsoIn: ['home-family'], icon: "🏡", accent: 'var(--gold)', badge: 'New',
    title: "Stamp duty calculator",
    desc: "Enter property price. First-time buyer relief, additional property surcharge, Scotland LBTT, Wales LTT. Instant and accurate.",
    course: "→ Mortgage maths" },
  { slug: "pension-gap", section: "popular", icon: "🏖️", accent: 'var(--gold)', badge: 'New',
    title: "Pension gap calculator",
    desc: "Are you saving enough to retire? Enter your age, salary and contributions — see your projected pot and the gap you need to close.",
    course: "→ Pension maths",
    lessons: ['pensions/2', 'pensions/4'] },
  { slug: "mortgage-overpayment", section: "popular", alsoIn: ['home-family'], icon: "🏠", accent: 'var(--gold)', badge: 'Live',
    title: "Mortgage overpayment calculator",
    desc: "Enter your mortgage details. See how overpayments reduce your term and total interest. Year-by-year amortisation table.",
    course: "→ Mortgage maths",
    lessons: ['mortgages/4', 'mortgages/2'] },
  { slug: "savings-goal", section: "popular", alsoIn: ['debt-savings'], icon: "🎯", accent: 'var(--gold)', badge: 'New',
    title: "Savings goal calculator",
    desc: "Set a target amount and date. See exactly how much to save each month — or enter what you can afford and see when you'll get there.",
    course: "→ Compound interest",
    lessons: ['compound-interest/1', 'inflation/2'] },

  // self-employment
  { slug: "self-employment-tax", section: "self-employment", icon: "📋", accent: 'var(--cyan)', badge: 'New',
    title: "Self-employment tax calculator",
    desc: "Full sole trader tax breakdown. Income tax, Class 4 NI, payment on account schedule, and monthly set-aside amount.",
    course: "→ Tax maths",
    lessons: ['tax/1'] },
  { slug: "side-hustle-tax", section: "self-employment", icon: "🧾", accent: 'var(--cyan)', badge: 'New',
    title: "Side hustle tax calculator",
    desc: "Got a side income? Enter your salary and side earnings — see exactly how much tax, NI and student loan you'll owe on it.",
    course: "→ Tax maths",
    lessons: ['tax/1'] },
  { slug: "invoice-tax-reserve", section: "self-employment", icon: "🧮", accent: 'var(--cyan)', badge: 'New',
    title: "Invoice tax reserve",
    desc: "Just got paid? Enter the invoice amount — see exactly how much to put aside for tax. Use it every time you invoice.",
    course: "→ Tax maths" },
  { slug: "ir35-calculator", section: "self-employment", icon: "⚖️", accent: 'var(--cyan)', badge: 'New',
    title: "IR35 calculator",
    desc: "Compare take-home inside vs outside IR35. Enter your day rate — see the exact difference through umbrella vs limited company.",
    course: "→ Tax maths" },
  { slug: "dividend-vs-salary", section: "self-employment", icon: "💼", accent: 'var(--cyan)', badge: 'New',
    title: "Dividend vs salary calculator",
    desc: "Find the most tax-efficient way to pay yourself from your limited company. Optimal salary + dividend split calculated instantly.",
    course: "→ Tax maths" },
  { slug: "vat-threshold", section: "self-employment", icon: "📊", accent: 'var(--cyan)', badge: 'New',
    title: "VAT threshold monitor",
    desc: "Track your turnover against the £90,000 threshold. See when you'll cross it and what VAT registration means for your pricing.",
    course: "→ Tax maths" },
  { slug: "mileage-expenses", section: "self-employment", icon: "🚗", accent: 'var(--cyan)', badge: 'New',
    title: "Mileage & expenses calculator",
    desc: "Calculate HMRC-approved deductions. Mileage rates, home office, phone, and common expenses — see exactly how much tax you save.",
    course: "→ Tax maths" },

  // home-family
  { slug: "rent-vs-buy", section: "home-family", icon: "🏘️", accent: 'var(--sky)', badge: 'New',
    title: "Rent vs buy calculator",
    desc: "Should you rent or buy? True cost comparison over 5-25 years including mortgage interest, maintenance, and investment returns on your deposit.",
    course: "→ Mortgage maths",
    lessons: ['mortgages/1', 'mortgages/3'] },
  { slug: "childcare-costs", section: "home-family", icon: "👶", accent: 'var(--sky)', badge: 'New',
    title: "Childcare cost calculator",
    desc: "See how much you save with Tax-Free Childcare. The government adds 20% — up to £2,000 per child per year. Are you using it?",
    course: "→ Tax maths" },
  { slug: "child-benefit", section: "home-family", icon: "👨‍👩‍👧", accent: 'var(--sky)', badge: 'New',
    title: "Child Benefit calculator",
    desc: "Child Benefit and the High Income Child Benefit Charge at your income: what a claim pays, what the charge takes back, and the National Insurance credits a claim gives.",
    course: "→ Tax maths",
    lessons: ['tax/2'] },
  { slug: "salary-sacrifice", section: "home-family", icon: "💷", accent: 'var(--sky)', badge: 'Live',
    title: "Salary sacrifice calculator",
    desc: "Enter salary and sacrifice amount. See your tax saving, NI saving, net cost, and whether you cross a threshold trap.",
    course: "→ Tax maths",
    lessons: ['tax/2', 'tax/1', 'pensions/1'] },
  { slug: "life-insurance", section: "home-family", icon: "🛡️", accent: 'var(--sky)', badge: 'New',
    title: "Life insurance calculator",
    desc: "How much cover do you actually need? Factor in mortgage, income, children, debts and existing cover — get your number in 60 seconds.",
    course: "→ Financial planning" },

  // debt-savings
  { slug: "debt-snowball", section: "debt-savings", icon: "☃️", accent: 'var(--green)', badge: 'New',
    title: "Debt snowball calculator",
    desc: "Compare snowball vs avalanche methods. Enter your debts, add extra payments, see exactly how much money and time you'll save.",
    course: "→ Compound interest",
    lessons: ['compound-interest/2'] },
  { slug: "compound-interest", section: "debt-savings", icon: "📈", accent: 'var(--green)', badge: 'Live',
    title: "Compound interest calculator",
    desc: "See how compound interest grows savings or destroys debt. Monthly contributions, inflation adjustment, and the Rule of 72.",
    course: "→ Compound interest",
    lessons: ['compound-interest/1', 'compound-interest/4'] },
  { slug: "emergency-fund", section: "debt-savings", icon: "🆘", accent: 'var(--green)', badge: 'New',
    title: "Emergency fund calculator",
    desc: "How many months could you survive without income? Set your 3, 6 or 12 month target and see how long it takes to build.",
    course: "→ Financial planning" },

  // lifestyle
  { slug: "habit-cost", section: "lifestyle", icon: "🚬", accent: 'var(--orange)', badge: 'New',
    title: "Habit cost calculator",
    desc: "What does smoking, drinking or daily coffee actually cost? Not a lecture — just the maths. See what it could become if invested.",
    course: "→ Compound interest" },

  // betting
  { slug: "free-bet-calculator", section: "betting", icon: "🎰", accent: 'var(--purple)', badge: 'Live',
    title: "Free bet calculator",
    desc: "What a free bet is worth, with the stake returned or not: the qualifying bet's cost, and the lay-off on an exchange that fixes the result.",
    course: "→ Sports betting",
    lessons: ['sports-betting/14', 'sports-betting/13'] },
  { slug: "accumulator-calculator", section: "betting", icon: "📊", accent: 'var(--purple)', badge: 'Live',
    title: "Accumulator calculator",
    desc: "Enter the price of each leg. See the combined price, what it pays, and how the bookmaker's margin is taken again on every leg.",
    course: "→ Sports betting",
    lessons: ['sports-betting/5', 'sports-betting/2'] },
  { slug: "overround", section: "betting", icon: "⚖️", accent: 'var(--purple)', badge: 'Live',
    title: "Overround calculator",
    desc: "Enter the odds for every outcome in a market and see the bookmaker's built-in margin: what it costs you on every pound you stake.",
    course: "→ Sports betting",
    lessons: ['sports-betting/2', 'sports-betting/3'] },
  { slug: "each-way-calculator", section: "betting", icon: "🏇", accent: 'var(--purple)', badge: 'New',
    title: "Each way calculator",
    desc: "What an each-way bet returns if the horse wins or is placed, with the place terms set by the runners and the race type.",
    course: "→ Horse racing",
    lessons: ['horse-racing/3', 'horse-racing/4'] },
  { slug: "rule-4-calculator", section: "betting", icon: "✂️", accent: 'var(--purple)', badge: 'New',
    title: "Rule 4 calculator",
    desc: "A withdrawn horse's Rule 4 deduction from the Tattersalls scale, for one or two non-runners, and what a winning bet returns.",
    course: "→ Horse racing",
    lessons: ['horse-racing/5'] },
  { slug: "lucky-15-calculator", section: "betting", icon: "🧮", accent: 'var(--purple)', badge: 'New',
    title: "Lucky 15 calculator",
    desc: "Count the bets in a Lucky 15, Yankee, Trixie, Heinz or Goliath, see the cost, and settle it from the winners' prices.",
    course: "→ Horse racing",
    lessons: ['horse-racing/10'] },
  { slug: "dutching-calculator", section: "betting", icon: "🎯", accent: 'var(--purple)', badge: 'New',
    title: "Dutching calculator",
    desc: "Split a total stake across several runners so any of them winning pays about the same, and see the chance none does.",
    course: "→ Horse racing",
    lessons: ['horse-racing/8'] },
  { slug: "poker-odds", section: "betting", icon: "🃏", accent: 'var(--purple)', badge: 'Live',
    title: "Poker odds calculator",
    desc: "Enter your hand and the board. See your equity, outs, and the pot odds you need to make a mathematically correct call.",
    course: "→ Poker School",
    lessons: ['poker/2', 'poker/5', 'poker/1'] },

  // crypto
  { slug: "impermanent-loss", section: "crypto", icon: "🔄", accent: 'var(--orange)', badge: 'Live',
    title: "Impermanent loss calculator",
    desc: "Enter token prices before and after. See your impermanent loss, fee income needed to break even, and hold-vs-LP comparison.",
    course: "→ Crypto trading",
    lessons: ['crypto-trading/4'] },
  { slug: "crypto-liquidation", section: "crypto", icon: "⚡", accent: 'var(--orange)', badge: 'Live',
    title: "Crypto liquidation calculator",
    desc: "Enter leverage and entry price. See your liquidation price, margin of safety, and the probability of liquidation at that volatility.",
    course: "→ Crypto trading",
    lessons: ['crypto-trading/3'] }
];

module.exports = { SECTIONS: SECTIONS, TOOLS: TOOLS };
