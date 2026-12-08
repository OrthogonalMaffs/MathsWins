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
 *
 * After editing, run: node scripts/build.js
 */
'use strict';

var SECTIONS = ['popular', 'self-employment', 'home-family', 'debt-savings', 'lifestyle', 'betting', 'crypto'];

var TOOLS = [
  // popular
  { slug: "take-home-pay", section: "popular", alsoIn: ['home-family'], icon: "💰", accent: 'var(--gold)', badge: 'New',
    title: "UK TAKE HOME PAY CALCULATOR",
    desc: "Enter your salary. See exactly what you take home after tax, NI, pension and student loan — plus how pension contributions could reduce your tax.",
    course: "→ Tax Maths" },
  { slug: "student-loan", section: "popular", alsoIn: ['debt-savings'], icon: "🎓", accent: 'var(--gold)', badge: 'Live',
    title: "UK STUDENT LOAN CALCULATOR",
    desc: "All 5 plan types. Year-by-year repayment breakdown, write-off analysis, marginal rates, and total cost comparison.",
    course: "→ Tax Maths" },
  { slug: "stamp-duty", section: "popular", alsoIn: ['home-family'], icon: "🏡", accent: 'var(--gold)', badge: 'New',
    title: "STAMP DUTY CALCULATOR",
    desc: "Enter property price. First-time buyer relief, additional property surcharge, Scotland LBTT, Wales LTT. Instant and accurate.",
    course: "→ Mortgage Maths" },
  { slug: "pension-gap", section: "popular", icon: "🏖️", accent: 'var(--gold)', badge: 'New',
    title: "PENSION GAP CALCULATOR",
    desc: "Are you saving enough to retire? Enter your age, salary and contributions — see your projected pot and the gap you need to close.",
    course: "→ Pension Maths" },
  { slug: "mortgage-overpayment", section: "popular", alsoIn: ['home-family'], icon: "🏠", accent: 'var(--gold)', badge: 'Live',
    title: "MORTGAGE OVERPAYMENT CALCULATOR",
    desc: "Enter your mortgage details. See how overpayments reduce your term and total interest. Year-by-year amortisation table.",
    course: "→ Mortgage Maths" },
  { slug: "savings-goal", section: "popular", alsoIn: ['debt-savings'], icon: "🎯", accent: 'var(--gold)', badge: 'New',
    title: "SAVINGS GOAL CALCULATOR",
    desc: "Set a target amount and date. See exactly how much to save each month — or enter what you can afford and see when you'll get there.",
    course: "→ Compound Interest" },

  // self-employment
  { slug: "self-employment-tax", section: "self-employment", icon: "📋", accent: 'var(--cyan)', badge: 'New',
    title: "SELF-EMPLOYMENT TAX CALCULATOR",
    desc: "Full sole trader tax breakdown. Income tax, Class 2 & 4 NI, payment on account schedule, and monthly set-aside amount.",
    course: "→ Tax Maths" },
  { slug: "side-hustle-tax", section: "self-employment", icon: "🧾", accent: 'var(--cyan)', badge: 'New',
    title: "SIDE HUSTLE TAX CALCULATOR",
    desc: "Got a side income? Enter your salary and side earnings — see exactly how much tax, NI and student loan you'll owe on it.",
    course: "→ Tax Maths" },
  { slug: "invoice-tax-reserve", section: "self-employment", icon: "🧮", accent: 'var(--cyan)', badge: 'New',
    title: "INVOICE TAX RESERVE",
    desc: "Just got paid? Enter the invoice amount — see exactly how much to put aside for tax. Use it every time you invoice.",
    course: "→ Tax Maths" },
  { slug: "ir35-calculator", section: "self-employment", icon: "⚖️", accent: 'var(--cyan)', badge: 'New',
    title: "IR35 CALCULATOR",
    desc: "Compare take-home inside vs outside IR35. Enter your day rate — see the exact difference through umbrella vs limited company.",
    course: "→ Tax Maths" },
  { slug: "dividend-vs-salary", section: "self-employment", icon: "💼", accent: 'var(--cyan)', badge: 'New',
    title: "DIVIDEND VS SALARY CALCULATOR",
    desc: "Find the most tax-efficient way to pay yourself from your limited company. Optimal salary + dividend split calculated instantly.",
    course: "→ Tax Maths" },
  { slug: "vat-threshold", section: "self-employment", icon: "📊", accent: 'var(--cyan)', badge: 'New',
    title: "VAT THRESHOLD MONITOR",
    desc: "Track your turnover against the £90,000 threshold. See when you'll cross it and what VAT registration means for your pricing.",
    course: "→ Tax Maths" },
  { slug: "mileage-expenses", section: "self-employment", icon: "🚗", accent: 'var(--cyan)', badge: 'New',
    title: "MILEAGE & EXPENSES CALCULATOR",
    desc: "Calculate HMRC-approved deductions. Mileage rates, home office, phone, and common expenses — see exactly how much tax you save.",
    course: "→ Tax Maths" },

  // home-family
  { slug: "rent-vs-buy", section: "home-family", icon: "🏘️", accent: 'var(--sky)', badge: 'New',
    title: "RENT VS BUY CALCULATOR",
    desc: "Should you rent or buy? True cost comparison over 5-25 years including mortgage interest, maintenance, and investment returns on your deposit.",
    course: "→ Mortgage Maths" },
  { slug: "childcare-costs", section: "home-family", icon: "👶", accent: 'var(--sky)', badge: 'New',
    title: "CHILDCARE COST CALCULATOR",
    desc: "See how much you save with Tax-Free Childcare. The government adds 20% — up to £2,000 per child per year. Are you using it?",
    course: "→ Tax Maths" },
  { slug: "child-benefit", section: "home-family", icon: "👨‍👩‍👧", accent: 'var(--sky)', badge: 'New',
    title: "CHILD BENEFIT CALCULATOR",
    desc: "Should you claim Child Benefit? See the High Income charge, how much you keep, and why you should ALWAYS claim for NI credits.",
    course: "→ Tax Maths" },
  { slug: "salary-sacrifice", section: "home-family", icon: "💷", accent: 'var(--sky)', badge: 'Live',
    title: "SALARY SACRIFICE CALCULATOR",
    desc: "Enter salary and sacrifice amount. See your tax saving, NI saving, net cost, and whether you cross a threshold trap.",
    course: "→ Tax Maths" },
  { slug: "life-insurance", section: "home-family", icon: "🛡️", accent: 'var(--sky)', badge: 'New',
    title: "LIFE INSURANCE CALCULATOR",
    desc: "How much cover do you actually need? Factor in mortgage, income, children, debts and existing cover — get your number in 60 seconds.",
    course: "→ Financial Planning" },

  // debt-savings
  { slug: "debt-snowball", section: "debt-savings", icon: "☃️", accent: 'var(--green)', badge: 'New',
    title: "DEBT SNOWBALL CALCULATOR",
    desc: "Compare snowball vs avalanche methods. Enter your debts, add extra payments, see exactly how much money and time you'll save.",
    course: "→ Compound Interest" },
  { slug: "compound-interest", section: "debt-savings", icon: "📈", accent: 'var(--green)', badge: 'Live',
    title: "COMPOUND INTEREST CALCULATOR",
    desc: "See how compound interest grows savings or destroys debt. Monthly contributions, inflation adjustment, and the Rule of 72.",
    course: "→ Compound Interest" },
  { slug: "emergency-fund", section: "debt-savings", icon: "🆘", accent: 'var(--green)', badge: 'New',
    title: "EMERGENCY FUND CALCULATOR",
    desc: "How many months could you survive without income? Set your 3, 6 or 12 month target and see how long it takes to build.",
    course: "→ Financial Planning" },

  // lifestyle
  { slug: "habit-cost", section: "lifestyle", icon: "🚬", accent: 'var(--orange)', badge: 'New',
    title: "HABIT COST CALCULATOR",
    desc: "What does smoking, drinking or daily coffee actually cost? Not a lecture — just the maths. See what it could become if invested.",
    course: "→ Compound Interest" },

  // betting
  { slug: "free-bet-calculator", section: "betting", icon: "🎰", accent: 'var(--purple)', badge: 'Live',
    title: "FREE BET CALCULATOR",
    desc: "Calculate the true value of any free bet. SNR and SR valuations, qualifying bet costs, exchange lay-off for guaranteed profit.",
    course: "→ Sports Betting" },
  { slug: "accumulator-calculator", section: "betting", icon: "📊", accent: 'var(--purple)', badge: 'Live',
    title: "ACCUMULATOR CALCULATOR",
    desc: "Enter your selections and odds. See combined odds, implied probability, and the bookmaker overround costing you edge.",
    course: "→ Sports Betting" },
  { slug: "overround", section: "betting", icon: "⚖️", accent: 'var(--purple)', badge: 'New',
    title: "OVERROUND CALCULATOR",
    desc: "Enter the odds for every outcome in a market and see the bookmaker's built-in margin: what it costs you on every pound you stake.",
    course: "→ Sports Betting Maths" },
  { slug: "poker-odds", section: "betting", icon: "🃏", accent: 'var(--purple)', badge: 'Live',
    title: "POKER ODDS CALCULATOR",
    desc: "Enter your hand and the board. See your equity, outs, and the pot odds you need to make a mathematically correct call.",
    course: "→ Poker School" },

  // crypto
  { slug: "impermanent-loss", section: "crypto", icon: "🔄", accent: 'var(--orange)', badge: 'Live',
    title: "IMPERMANENT LOSS CALCULATOR",
    desc: "Enter token prices before and after. See your impermanent loss, fee income needed to break even, and hold-vs-LP comparison.",
    course: "→ Crypto Trading" },
  { slug: "crypto-liquidation", section: "crypto", icon: "⚡", accent: 'var(--orange)', badge: 'Live',
    title: "CRYPTO LIQUIDATION CALCULATOR",
    desc: "Enter leverage and entry price. See your liquidation price, margin of safety, and the probability of liquidation at that volatility.",
    course: "→ Crypto Trading" }
];

module.exports = { SECTIONS: SECTIONS, TOOLS: TOOLS };
