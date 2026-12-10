/* MathsWins tax rates: the single source of truth for the figures the tools use.
 *
 * - Every tool that needs one of these figures loads this file
 *   (<script src="/assets/tax-rates.js"></script>, before the page's own script)
 *   and reads window.MW_TAX. No tool keeps its own copy of a figure that is here.
 * - Each figure is for the tax year in `year`, and carries the GOV.UK page it
 *   was checked against and the date it was checked. When a new tax year starts,
 *   change the figures here, move the old values into RETIRED in
 *   scripts/test-tax-rates.js, and correct any page text the test then flags.
 * - Figures not yet moved here (income tax bands, employee NI, corporation tax,
 *   stamp duty, Scottish and Welsh rates) still live in each tool; they move in
 *   a later change.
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
    incomeTax: { personalAllowance: 12570, basicBand: 37700, additionalFrom: 125140 },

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
    employeeNI: { lowerEarningsLimit: 6708 },

    // Self-employed Class 2 National Insurance: no longer payable from 6 April 2024;
    // profits at or above the small profits threshold are treated as paid.
    // Source: gov.uk/hmrc-internal-manuals/national-insurance-manual/nim70300.
    // Checked 10 Dec 2026.
    class2: { payable: false },

    // Child Benefit, weekly. Source: gov.uk/government/publications/rates-and-
    // allowances-tax-credits-child-benefit-and-guardians-allowance. Checked 10 Dec 2026.
    childBenefit: { eldest: 27.05, other: 17.90 }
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
    if (v < 1 && /rate|ordinary|upper|additional/.test(path)) {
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
