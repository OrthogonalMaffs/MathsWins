/* MathsWins tax rates: the single source of truth for the figures the tools use.
 *
 * - Every tool that needs one of these figures loads this file
 *   (<script src="/assets/tax-rates.js"></script>, before the page's own script)
 *   and reads window.MW_TAX. No tool keeps its own copy of a figure that is here.
 * - Each figure is for the tax year in `year`, and carries the GOV.UK page it
 *   was checked against and the date it was checked. When a new tax year starts,
 *   change the figures here, move the old values into RETIRED in
 *   scripts/test-tax-rates.js, and correct any page text the test then flags.
 * - Learn articles take their tax figures from here too, at build time
 *   (scripts/build-articles.js: an article names each figure by its path).
 * - Any element with data-tax="<path>" gets its text filled from this table,
 *   formatted as money or a percentage (e.g. data-tax="studentLoan.plan2.threshold").
 *   The page's own text inside the element must already be the right figure, so
 *   search engines and visitors without scripts see it too; the fill only
 *   guards against drift.
 */
(function () {
  var T = {
    year: '2026/27',
    yearLong: '6 April 2026 to 5 April 2027',

    // Student loan repayment thresholds (annual) and rates.
    // Source: gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027
    // and gov.uk/repaying-your-student-loan. Checked 10 Dec 2026.
    // Interest: RPI 4.1% for 1 Sep 2026 to 31 Aug 2027; Plan 2 and Plan 3 capped
    // at 6% for that period. Source: gov.uk/government/news/student-loans-
    // interest-rates-and-repayment-threshold-announcement--7. Checked 10 Dec 2026.
    studentLoan: {
      plan1:    { name: 'Plan 1', threshold: 26900, rate: 0.09, writeOff: 25, interest: 4.1 },
      plan2:    { name: 'Plan 2', threshold: 29385, rate: 0.09, writeOff: 30, interest: 6.0, interestMin: 4.1, upperInterestThreshold: 52885 },
      plan4:    { name: 'Plan 4 (Scotland)', threshold: 33795, rate: 0.09, writeOff: 30, interest: 4.1 },
      plan5:    { name: 'Plan 5', threshold: 25000, rate: 0.09, writeOff: 40, interest: 4.1 },
      postgrad: { name: 'Postgraduate', threshold: 21000, rate: 0.06, writeOff: 30, interest: 6.0 },
      rpi: 4.1
    },

    // Income tax bands, England, Wales and Northern Ireland, in taxable income
    // (after the personal allowance). Dividends use these bands in Scotland too.
    // Source: gov.uk/government/publications/rates-and-allowances-income-tax/
    // income-tax-rates-and-allowances-current-and-past. Checked 10 Dec 2026.
    // taperFrom: the personal allowance falls by 1 for every 2 of income above it.
    incomeTax: { personalAllowance: 12570, taperFrom: 100000, basicBand: 37700, additionalFrom: 125140,
                 basic: 0.20, higher: 0.40, additional: 0.45 },

    // Scottish income tax on earnings, pensions and other non-savings, non-dividend
    // income, as limits of taxable income (after the personal allowance). gov.uk
    // gives the same bands as income with a standard allowance: starter to 16,537,
    // basic to 29,526, intermediate to 43,662, higher to 75,000, advanced to 125,140.
    // Source: gov.uk/scottish-income-tax and gov.scot/publications/scottish-income-
    // tax-rates-and-bands/pages/rates-and-bands-2026-to-2027. Checked 10 Dec 2026.
    scottishIncomeTax: { bands: [
      { name: 'Starter', to: 3967, rate: 0.19 },
      { name: 'Basic', to: 16956, rate: 0.20 },
      { name: 'Intermediate', to: 31092, rate: 0.21 },
      { name: 'Higher', to: 62430, rate: 0.42 },
      { name: 'Advanced', to: 125140, rate: 0.45 },
      { name: 'Top', to: Infinity, rate: 0.48 }
    ] },

    // Dividend tax. Source: gov.uk/government/publications/rates-and-allowances-
    // income-tax/income-tax-rates-and-allowances-current-and-past. Checked 10 Dec 2026.
    dividend: { allowance: 500, ordinary: 0.1075, upper: 0.3575, additional: 0.3935 },

    // Employer (secondary) Class 1 National Insurance.
    // Source: gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027.
    // Checked 10 Dec 2026.
    employerNI: { rate: 0.15, threshold: 5000 },

    // Employee Class 1 NI: the lower earnings limit (a year above it counts
    // towards the State Pension).
    // Source: gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027. Checked 10 Dec 2026.
    employeeNI: { lowerEarningsLimit: 6708, primaryThreshold: 12570, upperEarningsLimit: 50270, main: 0.08, upper: 0.02 },

    // Self-employed Class 4 National Insurance.
    // Source: gov.uk/self-employed-national-insurance-rates. Checked 10 Dec 2026.
    class4: { lowerProfitsLimit: 12570, upperProfitsLimit: 50270, main: 0.06, upper: 0.02 },

    // Corporation tax, financial year from 1 April 2026.
    // Source: gov.uk/government/publications/rates-and-allowances-corporation-tax.
    // Checked 10 Dec 2026.
    corporationTax: { smallRate: 0.19, mainRate: 0.25, lowerLimit: 50000, upperLimit: 250000, fraction: 3 / 200 },

    // VAT. Source: gov.uk/how-vat-works/vat-thresholds. Checked 10 Dec 2026.
    vat: { registration: 90000, deregistration: 88000, standardRate: 0.20 },

    // Approved mileage rates per business mile (cars and vans rose from 45p on
    // 6 April 2026). Source: gov.uk/government/publications/rates-and-allowances-
    // travel-mileage-and-fuel-allowances. Checked 10 Dec 2026. bicycle is an
    // employee's approved rate only: the self-employed simplified vehicle rates
    // cover cars, goods vehicles and motorcycles, so a self-employed person claims
    // cycling as actual costs (gov.uk/simpler-income-tax-simplified-expenses/vehicles).
    mileage: { carMiles: 10000, carFirst10000: 0.55, carAfter10000: 0.25, motorcycle: 0.24, bicycle: 0.20, passenger: 0.05 },

    // Self-employed simplified expenses for working from home: a flat amount a
    // month by the hours of business use at home that month; none under minHours
    // (actual costs instead). Source: gov.uk/simpler-income-tax-simplified-expenses/working-from-home.
    // Checked 17 Dec 2026.
    homeWorking: { minHours: 25, bands: [
      { from: 25, to: 50, month: 10 }, { from: 51, to: 100, month: 18 }, { from: 101, to: Infinity, month: 26 }
    ] },

    // Property purchase taxes on a residential home, by nation. Bands are { from, to, rate% }.
    // England and Northern Ireland, Stamp Duty Land Tax: rates from 1 April 2025.
    // Source: gov.uk/stamp-duty-land-tax/residential-property-rates. Checked 10 Dec 2026.
    // Scotland, LBTT: Source: gov.scot/publications/scottish-budget-2026-2027/pages/4
    // (Table 2.03, ADS 8% on purchases of 40,000 or more, first-time buyer nil band 175,000).
    // Checked 10 Dec 2026.
    // Wales, LTT: main rates from 10 October 2022; higher rates (a separate table, not a
    // surcharge) from 11 December 2024. Source: gov.wales/land-transaction-tax-rates-and-bands.
    // Checked 10 Dec 2026.
    propertyTax: {
      england: {
        standard: [
          { from: 0, to: 125000, rate: 0 }, { from: 125000, to: 250000, rate: 2 },
          { from: 250000, to: 925000, rate: 5 }, { from: 925000, to: 1500000, rate: 10 },
          { from: 1500000, to: Infinity, rate: 12 }
        ],
        firstTime: { maxPrice: 500000, bands: [ { from: 0, to: 300000, rate: 0 }, { from: 300000, to: 500000, rate: 5 } ] },
        // Higher rates for an additional home start at a price of 40,000.
        // Source: gov.uk/guidance/stamp-duty-land-tax-buying-an-additional-residential-property
        // ("for £40,000 or more"). Checked 17 Dec 2026.
        additionalSurcharge: 5, additionalMinPrice: 40000, nonResidentSurcharge: 2
      },
      scotland: {
        standard: [
          { from: 0, to: 145000, rate: 0 }, { from: 145000, to: 250000, rate: 2 },
          { from: 250000, to: 325000, rate: 5 }, { from: 325000, to: 750000, rate: 10 },
          { from: 750000, to: Infinity, rate: 12 }
        ],
        firstTime: { maxPrice: Infinity, bands: [
          { from: 0, to: 175000, rate: 0 }, { from: 175000, to: 250000, rate: 2 },
          { from: 250000, to: 325000, rate: 5 }, { from: 325000, to: 750000, rate: 10 },
          { from: 750000, to: Infinity, rate: 12 }
        ] },
        additionalSurcharge: 8, additionalMinPrice: 40000
      },
      wales: {
        standard: [
          { from: 0, to: 225000, rate: 0 }, { from: 225000, to: 400000, rate: 6 },
          { from: 400000, to: 750000, rate: 7.5 }, { from: 750000, to: 1500000, rate: 10 },
          { from: 1500000, to: Infinity, rate: 12 }
        ],
        firstTime: null,
        higher: [
          { from: 0, to: 180000, rate: 5 }, { from: 180000, to: 250000, rate: 8.5 },
          { from: 250000, to: 400000, rate: 10 }, { from: 400000, to: 750000, rate: 12.5 },
          { from: 750000, to: 1500000, rate: 15 }, { from: 1500000, to: Infinity, rate: 17 }
        ]
      }
    },

    // Self-employed Class 2 National Insurance: no longer payable from 6 April 2024;
    // profits at or above the small profits threshold are treated as paid.
    // Source: gov.uk/hmrc-internal-manuals/national-insurance-manual/nim70300.
    // Checked 10 Dec 2026.
    // smallProfitsThreshold: at or above it, Class 2 is treated as paid.
    // Source: gov.uk/self-employed-national-insurance-rates. Checked 10 Dec 2026.
    class2: { payable: false, smallProfitsThreshold: 7105 },

    // Trading allowance: the first 1,000 of trading income is tax-free, or it can be
    // deducted instead of expenses. Source: gov.uk/guidance/tax-free-allowances-on-
    // property-and-trading-income. Checked 10 Dec 2026.
    tradingAllowance: 1000,

    // Child Benefit, weekly. Source: gov.uk/government/publications/rates-and-
    // allowances-tax-credits-child-benefit-and-guardians-allowance. Checked 10 Dec 2026.
    // High Income Child Benefit Charge: 1% of the benefit for every 200 of adjusted
    // net income above hicbcFrom, all of it from hicbcTo. Source: gov.uk/child-benefit-tax-charge.
    // Checked 10 Dec 2026.
    childBenefit: { eldest: 27.05, other: 17.90, hicbcFrom: 60000, hicbcTo: 80000 },
    // Pensions. annualAllowance: the most that can go in a year (yours and your
    // employer's) with tax relief kept; mpaa: the money purchase annual allowance,
    // once taxable money has been taken flexibly from a defined contribution pot;
    // taper: the annual allowance falls by 1 for every 2 of adjusted income above
    // taperAdjusted (when threshold income is above taperThreshold), to no less
    // than taperMinimum. lumpSumAllowance: the most that can be taken tax-free in
    // lump sums across all pensions; taxFreeShare: the share of each pension
    // usually tax-free. minimumAge: the normal minimum pension age, rising to
    // minimumAgeFrom2028 on 6 April 2028.
    // Source: gov.uk/tax-on-your-private-pension/annual-allowance,
    // gov.uk/guidance/pension-schemes-work-out-your-tapered-annual-allowance,
    // gov.uk/tax-on-your-private-pension/lump-sum-allowance and
    // gov.uk/hmrc-internal-manuals/pensions-tax-manual/ptm171000. Checked 15 Dec 2026.
    pension: { annualAllowance: 60000, mpaa: 10000, taperThreshold: 200000, taperAdjusted: 260000, taperMinimum: 10000,
               lumpSumAllowance: 268275, taxFreeShare: 0.25, minimumAge: 55, minimumAgeFrom2028: 57 },
    // Workplace pension automatic enrolment: the earnings trigger, the qualifying
    // earnings band, and the legal minimum contributions on qualifying earnings
    // (8% in all, at least 3% from the employer), unchanged for 2026/27.
    // Source: gov.uk/government/publications/review-of-the-automatic-enrolment-
    // earnings-trigger-and-qualifying-earnings-band-for-202627 and
    // gov.uk/workplace-pensions/what-you-your-employer-and-the-government-pay. Checked 15 Dec 2026.
    autoEnrolment: { trigger: 10000, lower: 6240, upper: 50270, minimumTotal: 0.08, minimumEmployer: 0.03 },
    // The full new State Pension: fullWeekly a week for 2026/27; a year is weeks
    // of it (yearly() below). Source: gov.uk/new-state-pension/what-youll-get and
    // gov.uk/government/publications/benefit-and-pension-rates-2026-to-2027
    // (Full rate, 2025/26 230.25, 2026/27 241.30). Checked 19 Dec 2026.
    statePension: { fullWeekly: 241.30, weeks: 52 },
    // Savings interest. personalSavingsAllowance: the interest a year taxed at
    // nothing, by the band of the saver's income (basic, higher, additional).
    // savingsStartingRate: up to `limit` of interest taxed at `rate`, the limit
    // cut by every pound of other income above the personal allowance. Savings
    // interest is otherwise taxed at incomeTax's basic, higher and additional
    // rates, in every part of the UK (the Scottish rates are not for savings).
    // Source: gov.uk/apply-tax-free-interest-on-savings. Checked 20 Dec 2026.
    personalSavingsAllowance: { basic: 1000, higher: 500, additional: 0 },
    savingsStartingRate: { limit: 5000, rate: 0 },
    // ISAs: the most a person may pay into ISAs in the tax year, all types
    // together (a Lifetime ISA's payments count towards it).
    // Source: gov.uk/individual-savings-accounts. Checked 22 Dec 2026.
    isa: { allowance: 20000 },
    // Lifetime ISA: up to `limit` paid in a tax year (from 18 until 50, the first
    // payment before 40); the government adds `bonus` of each payment. Withdrawn
    // for anything but a first home, at 60 or over, or terminal illness: a
    // `withdrawalCharge` share of the amount withdrawn. For a first home costing
    // more than `propertyCap`, an `aboveCapCharge` share instead.
    // Source: gov.uk/lifetime-isa (withdrawing money). Checked 22 Dec 2026.
    lifetimeIsa: { limit: 4000, bonus: 0.25, withdrawalCharge: 0.25, propertyCap: 450000, aboveCapCharge: 0.20 },
    // NS&I Premium Bonds, from the December 2026 draw (variable; NS&I changes
    // them). prizeFundRate a year; odds: one chance in odds for each £1 Bond in
    // each monthly draw (eligible ÷ prizeCount, rounded); holdings from minimum
    // to maximum; eligible: the £1 Bonds in the draw; prizes: the draw's prize
    // table, adding up to prizeCount prizes and prizeTotal pounds
    // (scripts/test-tax-rates.js checks the totals, the odds and the rate).
    // Source: nsandi.com/about-us/press-releases/2026/december-premium-bonds-two-
    // millionaires-east-riding-yorkshire-and-wiltshire and
    // nsandi.com/products/premium-bonds. Checked 20 Dec 2026.
    premiumBonds: {
      draw: 'December 2026', prizeFundRate: 0.0435, odds: 21000, minimum: 25, maximum: 50000,
      eligible: 138883679429, prizeCount: 6613509, prizeTotal: 503453350,
      prizes: [
        { value: 1000000, count: 2 }, { value: 100000, count: 97 }, { value: 50000, count: 193 },
        { value: 25000, count: 386 }, { value: 10000, count: 968 }, { value: 5000, count: 1933 },
        { value: 1000, count: 20138 }, { value: 500, count: 60414 }, { value: 100, count: 2395289 },
        { value: 50, count: 2395289 }, { value: 25, count: 1738800 }
      ]
    },
    // Childcare, England. taxFree: Tax-Free Childcare adds rate (£2 for every £8
    // paid in) up to cap a year (quarterCap a quarter) for each child, or
    // disabledCap (disabledQuarterCap) for a disabled child; a child counts until
    // the September after turning ageLimit (disabledAgeLimit if disabled); no
    // parent may expect adjusted net income above incomeLimit, and each must
    // expect to earn at least minimumEarnings a year (the National Minimum Wage
    // for 16 hours a week, aged 21 or over: £2,643.68 every 3 months). freeHours:
    // free hours a week by the child's age for working parents who qualify (from 9
    // months, since September 2025), and universal, the hours every 3 and 4 year old
    // gets, for weeks of the year (term time). universalCredit: share of
    // childcare costs paid back, up to oneChild or twoOrMore a month.
    // Source: gov.uk/tax-free-childcare, gov.uk/tax-free-childcare/check-if-youre-eligible,
    // gov.uk/free-childcare-if-working and gov.uk/help-with-childcare-costs/universal-credit.
    // Checked 17 Dec 2026.
    childcare: {
      taxFree: { rate: 0.20, cap: 2000, quarterCap: 500, disabledCap: 4000, disabledQuarterCap: 1000,
                 ageLimit: 11, disabledAgeLimit: 16, incomeLimit: 100000, minimumEarnings: 10574.72 },
      freeHours: { under2: 30, two: 30, threeFour: 30, schoolAge: 0, universal: 15, weeks: 38 },
      universalCredit: { share: 0.85, oneChild: 1071.09, twoOrMore: 1836.16 },
      // Employer-supported childcare vouchers, for those who joined from 6 April
      // 2011: the most a week that is free of tax and NI, by the rate of income
      // tax the parent pays (basic, higher, additional). The scheme closed to new
      // members in October 2018. Source: gov.uk/expenses-and-benefits-childcare/whats-exempt.
      // Checked 17 Dec 2026.
      vouchers: { basicWeek: 55, higherWeek: 28, additionalWeek: 25 }
    }
  };

  // The sums every tool shares. Each takes yearly amounts in pounds.

  // Personal allowance after the taper: 1 lost for every 2 of adjusted net income
  // above taperFrom. `base` is a different starting allowance (a tax code), if any.
  T.personalAllowance = function (adjustedNetIncome, base) {
    var pa = base == null ? T.incomeTax.personalAllowance : base;
    if (pa <= 0) return pa; // a K code's negative allowance, or none, does not taper
    var over = Math.max(0, adjustedNetIncome - T.incomeTax.taperFrom);
    return Math.max(0, pa - Math.floor(over / 2));
  };

  // Income tax on earnings, pensions and other non-savings, non-dividend income,
  // given taxable income (after the personal allowance).
  T.incomeTaxOn = function (taxable, scottish) {
    var t = Math.max(0, taxable), tax = 0, from = 0;
    var bands = scottish ? T.scottishIncomeTax.bands : [
      { to: T.incomeTax.basicBand, rate: T.incomeTax.basic },
      { to: T.incomeTax.additionalFrom, rate: T.incomeTax.higher },
      { to: Infinity, rate: T.incomeTax.additional }
    ];
    for (var i = 0; i < bands.length && t > from; i++) {
      tax += (Math.min(t, bands[i].to) - from) * bands[i].rate;
      from = bands[i].to;
    }
    return tax;
  };

  // Employee Class 1 National Insurance on yearly earnings.
  T.employeeNIOn = function (earnings) {
    var n = T.employeeNI, e = Math.max(0, earnings);
    return Math.max(0, Math.min(e, n.upperEarningsLimit) - n.primaryThreshold) * n.main +
      Math.max(0, e - n.upperEarningsLimit) * n.upper;
  };

  // Employer Class 1 National Insurance on yearly earnings.
  T.employerNICost = function (earnings) {
    return Math.max(0, earnings - T.employerNI.threshold) * T.employerNI.rate;
  };

  // The salary an employer's budget pays when the budget must cover the salary
  // and the employer NI on it: S + employerNICost(S) = budget. At or below the
  // threshold no NI is due, so the salary is the budget; above it,
  // S + rate × (S − threshold) = budget, so S = (budget + rate × threshold) ÷ (1 + rate).
  T.salaryFromEmployerBudget = function (budget) {
    var n = T.employerNI, b = Math.max(0, budget);
    if (b <= n.threshold) return b;
    return (b + n.rate * n.threshold) / (1 + n.rate);
  };

  // Self-employed Class 4 National Insurance on yearly profit.
  T.class4NI = function (profit) {
    var c = T.class4, p = Math.max(0, profit);
    return Math.max(0, Math.min(p, c.upperProfitsLimit) - c.lowerProfitsLimit) * c.main +
      Math.max(0, p - c.upperProfitsLimit) * c.upper;
  };

  // Student loan repayment on a year's income, for one plan (a key of
  // studentLoan: plan1, plan2, plan4, plan5, postgrad). Any other key, such as
  // 'none', repays nothing.
  T.studentLoanRepayment = function (income, planKey) {
    var p = planKey && planKey !== 'rpi' ? T.studentLoan[planKey] : null;
    return p ? Math.max(0, income - p.threshold) * p.rate : 0;
  };

  // High Income Child Benefit Charge on a year's benefit: 1% of it for every
  // whole 200 of adjusted net income above hicbcFrom, all of it from hicbcTo.
  T.childBenefitCharge = function (adjustedNetIncome, benefit) {
    var c = T.childBenefit;
    if (adjustedNetIncome <= c.hicbcFrom) return 0;
    var pct = adjustedNetIncome >= c.hicbcTo ? 100 : Math.min(100, Math.floor((adjustedNetIncome - c.hicbcFrom) / 200));
    return benefit * pct / 100;
  };

  // The share of the next pound of income taken by income tax, National
  // Insurance and student loan, worked from the sums above over the next 2
  // pounds (the allowance tapers by whole pounds, 1 for every 2).
  // opts: scottish; allowance (a tax code's starting allowance); ni: 'employee'
  // or 'class4' (none if left out); studentLoan: a plan key, or a list of them;
  // pensionShare: the share of each pound paid into a pension, which comes off
  // the income taxed, and off the earnings NI is on too when sacrifice is true.
  // Returns { tax, ni, sl, total }.
  T.marginalRate = function (income, opts) {
    var o = opts || {}, share = o.pensionShare || 0, plans = [].concat(o.studentLoan || []);
    function parts(g) {
      var taxable = g * (1 - share);
      var tax = T.incomeTaxOn(taxable - T.personalAllowance(taxable, o.allowance), o.scottish);
      var niOn = o.sacrifice ? taxable : g;
      var ni = o.ni === 'employee' ? T.employeeNIOn(niOn) : o.ni === 'class4' ? T.class4NI(niOn) : 0;
      var sl = plans.reduce(function (a, k) { return a + T.studentLoanRepayment(g, k); }, 0);
      return { tax: tax, ni: ni, sl: sl };
    }
    var a = parts(income), b = parts(income + 2);
    var r = { tax: (b.tax - a.tax) / 2, ni: (b.ni - a.ni) / 2, sl: (b.sl - a.sl) / 2 };
    r.total = r.tax + r.ni + r.sl;
    return r;
  };

  // The change in income tax, National Insurance and student loan when income
  // moves from incomeBefore to incomeAfter: each worked at both incomes with the
  // sums above, after less before. A sum of money that moves income across a
  // band, or away from a band's edge, is priced here, never as the amount times
  // one marginal rate (the rate of the next pound is right only for the next
  // pound). opts: scottish; allowance (a tax code's starting allowance); ni:
  // 'employee' or 'class4' (none if left out); studentLoan: a plan key, or a
  // list of them. Returns { before, after, tax, ni, sl, total }, before and
  // after each { tax, ni, sl, total }; tax, ni, sl and total are after less before.
  T.taxChange = function (incomeBefore, incomeAfter, opts) {
    var o = opts || {}, plans = [].concat(o.studentLoan || []);
    function at(g) {
      var tax = T.incomeTaxOn(g - T.personalAllowance(g, o.allowance), o.scottish);
      var ni = o.ni === 'employee' ? T.employeeNIOn(g) : o.ni === 'class4' ? T.class4NI(g) : 0;
      var sl = plans.reduce(function (a, k) { return a + T.studentLoanRepayment(g, k); }, 0);
      return { tax: tax, ni: ni, sl: sl, total: tax + ni + sl };
    }
    var b = at(incomeBefore), a = at(incomeAfter);
    return { before: b, after: a, tax: a.tax - b.tax, ni: a.ni - b.ni, sl: a.sl - b.sl, total: a.total - b.total };
  };

  // Corporation tax on a year's profit, with marginal relief between the limits
  // (one company, no associated companies).
  T.corporationTaxOn = function (profit) {
    var c = T.corporationTax, p = Math.max(0, profit);
    if (p <= c.lowerLimit) return p * c.smallRate;
    if (p >= c.upperLimit) return p * c.mainRate;
    return p * c.mainRate - (c.upperLimit - p) * c.fraction;
  };

  // Tax on buying a home, band by band: nation is 'england', 'scotland' or 'wales'.
  // opts: firstTime, additional (you will own more than one home), nonResident (England only).
  // rates: a rate set shaped like an entry of propertyTax (standard, firstTime,
  // higher, additionalSurcharge, additionalMinPrice, nonResidentSurcharge); the
  // table's own for the nation if left out. Returns
  // { rows: [{ from, to, rate, taxable, tax }], firstTime: 'applied' | 'lost' | null,
  //   surcharge: { rate, tax } | null, nonResident: { rate, tax } | null, total }.
  T.propertyTaxBands = function (nation, price, opts, rates) {
    var r = rates || T.propertyTax[nation], o = opts || {}, bands = r.standard, firstTime = null;
    var surcharge = null, nonResident = null;
    if (o.additional) {
      if (r.higher) bands = r.higher;
      else if (price >= (r.additionalMinPrice || 0)) surcharge = { rate: r.additionalSurcharge, tax: price * r.additionalSurcharge / 100 };
    } else if (o.firstTime && r.firstTime) {
      if (price <= r.firstTime.maxPrice) { bands = r.firstTime.bands; firstTime = 'applied'; }
      else firstTime = 'lost';
    }
    if (o.nonResident && nation === 'england') nonResident = { rate: r.nonResidentSurcharge, tax: price * r.nonResidentSurcharge / 100 };
    var rows = [], total = 0;
    for (var i = 0; i < bands.length; i++) {
      if (price <= bands[i].from) continue;
      var taxable = Math.min(price, bands[i].to) - bands[i].from;
      var tax = taxable * bands[i].rate / 100;
      rows.push({ from: bands[i].from, to: bands[i].to, rate: bands[i].rate, taxable: taxable, tax: tax });
      total += tax;
    }
    total += (surcharge ? surcharge.tax : 0) + (nonResident ? nonResident.tax : 0);
    return { rows: rows, firstTime: firstTime, surcharge: surcharge, nonResident: nonResident, total: total };
  };

  // The full new State Pension for a year: the weekly rate times the weeks,
  // to the penny.
  T.statePensionYearly = function () {
    return Math.round(T.statePension.fullWeekly * T.statePension.weeks * 100) / 100;
  };

  // Income tax on a year's savings interest, stacked on top of other income
  // (earnings, pensions: gross, before the personal allowance). The personal
  // allowance (tapered on the two together) covers other income first, then
  // interest. Interest in the first savingsStartingRate.limit of taxable income,
  // less other taxable income, is taxed at its rate; the next
  // personalSavingsAllowance (by the band the two together reach: higher above
  // basicBand of taxable income, additional above additionalFrom) at nothing;
  // the rest at the band rates. Both nil bands still use up band, as HMRC
  // applies them. Returns { tax, band, allowance, startingRate, nil, taxable,
  // slices: [{ rate, amount, tax }] for the interest taxed at each rate above nothing }.
  T.savingsTax = function (interest, otherIncome) {
    var s = Math.max(0, interest || 0), o = Math.max(0, otherIncome || 0);
    var pa = T.personalAllowance(o + s);
    var otherTaxable = Math.max(0, o - pa), taxable = Math.max(0, s - Math.max(0, pa - o));
    var top = otherTaxable + taxable, it = T.incomeTax;
    var band = top > it.additionalFrom ? 'additional' : top > it.basicBand ? 'higher' : 'basic';
    var starting = Math.min(taxable, Math.max(0, T.savingsStartingRate.limit - otherTaxable));
    var nil = Math.min(taxable - starting, T.personalSavingsAllowance[band]);
    var bands = [{ to: it.basicBand, rate: it.basic }, { to: it.additionalFrom, rate: it.higher }, { to: Infinity, rate: it.additional }];
    var pos = otherTaxable + starting + nil, left = taxable - starting - nil, tax = starting * T.savingsStartingRate.rate, slices = [];
    if (starting && T.savingsStartingRate.rate) slices.push({ rate: T.savingsStartingRate.rate, amount: starting, tax: starting * T.savingsStartingRate.rate });
    for (var i = 0; i < bands.length && left > 0; i++) {
      if (pos >= bands[i].to) continue;
      var take = Math.min(left, bands[i].to - pos);
      tax += take * bands[i].rate;
      slices.push({ rate: bands[i].rate, amount: take, tax: take * bands[i].rate });
      pos += take; left -= take;
    }
    return { tax: tax, band: band, allowance: T.personalSavingsAllowance[band], startingRate: starting, nil: nil, taxable: taxable, slices: slices };
  };

  // Tax on buying a home: the total of propertyTaxBands.
  T.propertyTaxOn = function (nation, price, opts) {
    return T.propertyTaxBands(nation, price, opts).total;
  };

  // Dividend tax on `dividends`, stacked on top of `otherTaxable` (other income
  // after the personal allowance). `unusedAllowance` is personal allowance the
  // other income did not use; it covers dividends first. The dividend allowance
  // is taxed at nothing but still uses up band, as HMRC applies it.
  T.dividendTax = function (dividends, otherTaxable, unusedAllowance) {
    var d = Math.max(0, dividends - Math.max(0, unusedAllowance || 0));
    var at = Math.max(0, otherTaxable || 0);
    var bands = [
      { to: T.incomeTax.basicBand, rate: T.dividend.ordinary },
      { to: T.incomeTax.additionalFrom, rate: T.dividend.upper },
      { to: Infinity, rate: T.dividend.additional }
    ];
    function slice(from, amount, nil) {
      var tax = 0, pos = from, left = amount;
      for (var i = 0; i < bands.length && left > 0; i++) {
        if (pos >= bands[i].to) continue;
        var take = Math.min(left, bands[i].to - pos);
        if (!nil) tax += take * bands[i].rate;
        pos += take; left -= take;
      }
      return tax;
    }
    var free = Math.min(d, T.dividend.allowance);
    return slice(at + free, d - free, false);
  };

  function get(path) {
    return path.split('.').reduce(function (o, k) { return o == null ? undefined : o[k]; }, T);
  }
  function show(path, v) {
    if (typeof v !== 'number') return String(v);
    if (/freeHours|AgeLimit|ageLimit|minHours|homeWorking\.bands\.\d+\.(from|to)$/.test(path)) return String(v);
    if (/Miles$/.test(path)) return v.toLocaleString('en-GB');
    if (/^premiumBonds\.(odds|eligible|prizeCount|prizes\.\d+\.count)$/.test(path)) return v.toLocaleString('en-GB');
    if (/^mileage\./.test(path) && v < 1) return Math.round(v * 100) + 'p';
    if (v < 1 && (/rate|ordinary|upper|additional|share|main|basic|higher/i.test(path) || /^autoEnrolment\.minimum/.test(path))) {
      return (Math.round(v * 10000) / 100).toString() + '%';
    }
    return '£' + v.toLocaleString('en-GB', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 });
  }
  T.get = get;
  T.show = function (path) { return show(path, get(path)); };

  window.MW_TAX = T;

  function fill() {
    var els = document.querySelectorAll('[data-tax]');
    for (var i = 0; i < els.length; i++) {
      var p = els[i].getAttribute('data-tax');
      if (get(p) !== undefined) els[i].textContent = show(p, get(p));
    }
  }
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fill);
    else fill();
  }
})();
