# Company and property tax tools: figures before and after Q46

Every grid point (scripts/tax-tools-baseline.js) where a money figure the tool shows changed by more than £0.01, after the four tools (dividend-vs-salary, ir35-calculator, stamp-duty, rent-vs-buy) were moved onto the shared functions in /assets/tax-rates.js.

| Tool | Grid points changed |
|---|---|
| dividend-vs-salary | 0 |
| ir35-calculator | 0 |
| stamp-duty | 0 |
| rent-vs-buy | 0 |

No figure changed. Every page writes exactly the same text as before at all 146 grid points (`node scripts/tax-tools-baseline.js --set 2`).

## Found on the way, not changed (outside Q46)

- **ir35-calculator, outside IR35:** corporation tax is worked on the profit *before* the salary and its employer NI, which the company can deduct, and the salary is then paid out of the profit after tax. At £500 a day for 220 days with £5,000 of expenses, the page shows corporation tax of £24,075 on £105,000. With the £12,570 salary and its £1,136 employer NI deducted first, the profit is £91,294.50 and the corporation tax £20,443.04 (both from `MW_TAX.corporationTaxOn`). The take-home outside IR35 is understated.
- **ir35-calculator, inside IR35:** employer NI is taken on the whole pot after the umbrella margin (`employerNICost(afterUmbrella)`), not on the salary the pot pays (salary + NI on the salary = pot, as dividend-vs-salary's `maxSalaryFor` does). This overstates employer NI slightly.
- **stamp-duty and tax-rates.js:** in England the additional-home surcharge applies at any price. GOV.UK starts it at £40,000, as the table does for Scotland. This is a figure in the table, outside this contract.
