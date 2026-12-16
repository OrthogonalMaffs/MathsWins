# Personal-tax tools: figures before and after Q45

Every grid point (scripts/tax-tools-baseline.js) where a money figure the tool shows changed by more than £0.01, after the seven tools were moved onto the shared functions in /assets/tax-rates.js.

| Tool | Grid points changed |
|---|---|
| take-home-pay | 0 |
| salary-sacrifice | 96 |
| student-loan | 0 |
| child-benefit | 9 |
| side-hustle-tax | 0 |
| self-employment-tax | 0 |
| invoice-tax-reserve | 0 |

## What changed, and which figure is right

No tax, NI or student loan bill moved at any grid point. Two kinds of figure changed. The first is rates of the *next* pound, where the old hand-written band lookups were wrong; the shared `MW_TAX.marginalRate()` gives the step 2 figures (60% income tax at £110,000; 40% and 2% NI at £55,000; `scripts/test-tax-rates.js`, `scripts/test-tax-tools.js`). The second is child-benefit's tax saving on a sacrifice (below).

- **salary-sacrifice** (96 points; the "costs you only" figures follow the rate). The old combined rate ignored the allowance taper and Scotland's bands, and it read £0 at exactly £12,570 and 20% at exactly £50,270, which is the rate *below* those points. New, England: 28% at £12,570, 42% at £50,270, 62% at £100,000 and £110,000 (old 42%), 47% at £125,140 and £150,000. Scotland now uses Scottish bands, for example 69% to 70% in the taper (old 42%). The shared figure matches the hand-worked 60% + 2%.
- **child-benefit** (9 points: £110,000, £125,140 and £150,000, with 1–3 children). The tax saving on a pension sacrifice used to be the sacrifice × one marginal rate, which is wrong when the sacrifice spans bands. Under PC's ruling (Q45 amendment 2) it is now income tax at the income before less income tax at the income after, both from the shared sums. The saving on the sacrifice that brings income to £60,000:
  - £100,000: £27,432.00 − £11,432.00 = £16,000.00. Unchanged, because the old 40% happened to fit; checked in `scripts/test-tax-tools.js`.
  - £110,000: £22,000.00 (old £30,000.00).
  - £125,140: £31,084.00 (old £39,084.00).
  - £150,000: £42,271.00 (old £40,500.00).
  The "(N% marginal rate)" in the two "Tax saving" labels is gone, because no single rate produces the figure any more. No other of the seven tools multiplies an amount by one marginal rate to get a saving. The same shape remains in invoice-tax-reserve, but as a cost: its reserve is the invoice × the marginal rate at the year's income. It isn't a saving, so the amendment doesn't cover it, and it is reported, not changed.
- Rates only, no £ figure (not counted below):
  - **take-home-pay:** at £100,000 and £110,000 the next-£1 line now says 60% tax (Scotland 67–68%), where it said 40% (45%).
  - **side-hustle-tax:** with £10,000 of side income and no job, the marginal rate now says 0% (below the allowance), where it said 20%.
  - **invoice-tax-reserve:** its rates were already right at every grid point.

The full list of changed points follows.

## salary-sacrifice {"income":12570,"scotland":false,"plan":"none"}

- `results`: …rate: 28% Every £1 sacrificed costs you only **£1.00** → **£0.72**
- `results`: …every £100 into your pension costs you only **£100.00** → **£72.00**

## salary-sacrifice {"income":12570,"scotland":false,"plan":"plan1"}

- `results`: …rate: 28% Every £1 sacrificed costs you only **£1.00** → **£0.72**
- `results`: …every £100 into your pension costs you only **£100.00** → **£72.00**

## salary-sacrifice {"income":12570,"scotland":false,"plan":"plan2"}

- `results`: …rate: 28% Every £1 sacrificed costs you only **£1.00** → **£0.72**
- `results`: …every £100 into your pension costs you only **£100.00** → **£72.00**

## salary-sacrifice {"income":12570,"scotland":false,"plan":"plan4"}

- `results`: …rate: 28% Every £1 sacrificed costs you only **£1.00** → **£0.72**
- `results`: …every £100 into your pension costs you only **£100.00** → **£72.00**

## salary-sacrifice {"income":12570,"scotland":false,"plan":"plan5"}

- `results`: …rate: 28% Every £1 sacrificed costs you only **£1.00** → **£0.72**
- `results`: …every £100 into your pension costs you only **£100.00** → **£72.00**

## salary-sacrifice {"income":12570,"scotland":false,"plan":"pg"}

- `results`: …rate: 28% Every £1 sacrificed costs you only **£1.00** → **£0.72**
- `results`: …every £100 into your pension costs you only **£100.00** → **£72.00**

## salary-sacrifice {"income":12570,"scotland":true,"plan":"none"}

- `results`: …rate: 27% Every £1 sacrificed costs you only **£1.00** → **£0.73**
- `results`: …every £100 into your pension costs you only **£100.00** → **£73.00**

## salary-sacrifice {"income":12570,"scotland":true,"plan":"plan1"}

- `results`: …rate: 27% Every £1 sacrificed costs you only **£1.00** → **£0.73**
- `results`: …every £100 into your pension costs you only **£100.00** → **£73.00**

## salary-sacrifice {"income":12570,"scotland":true,"plan":"plan2"}

- `results`: …rate: 27% Every £1 sacrificed costs you only **£1.00** → **£0.73**
- `results`: …every £100 into your pension costs you only **£100.00** → **£73.00**

## salary-sacrifice {"income":12570,"scotland":true,"plan":"plan4"}

- `results`: …rate: 27% Every £1 sacrificed costs you only **£1.00** → **£0.73**
- `results`: …every £100 into your pension costs you only **£100.00** → **£73.00**

## salary-sacrifice {"income":12570,"scotland":true,"plan":"plan5"}

- `results`: …rate: 27% Every £1 sacrificed costs you only **£1.00** → **£0.73**
- `results`: …every £100 into your pension costs you only **£100.00** → **£73.00**

## salary-sacrifice {"income":12570,"scotland":true,"plan":"pg"}

- `results`: …rate: 27% Every £1 sacrificed costs you only **£1.00** → **£0.73**
- `results`: …every £100 into your pension costs you only **£100.00** → **£73.00**

## salary-sacrifice {"income":30000,"scotland":true,"plan":"none"}

- `results`: …rate: 29% Every £1 sacrificed costs you only **£0.72** → **£0.71**
- `results`: …every £100 into your pension costs you only **£72.00** → **£71.00**

## salary-sacrifice {"income":30000,"scotland":true,"plan":"plan1"}

- `results`: …rate: 29% Every £1 sacrificed costs you only **£0.72** → **£0.71**
- `results`: …every £100 into your pension costs you only **£72.00** → **£71.00**

## salary-sacrifice {"income":30000,"scotland":true,"plan":"plan2"}

- `results`: …rate: 29% Every £1 sacrificed costs you only **£0.72** → **£0.71**
- `results`: …every £100 into your pension costs you only **£72.00** → **£71.00**

## salary-sacrifice {"income":30000,"scotland":true,"plan":"plan4"}

- `results`: …rate: 29% Every £1 sacrificed costs you only **£0.72** → **£0.71**
- `results`: …every £100 into your pension costs you only **£72.00** → **£71.00**

## salary-sacrifice {"income":30000,"scotland":true,"plan":"plan5"}

- `results`: …rate: 29% Every £1 sacrificed costs you only **£0.72** → **£0.71**
- `results`: …every £100 into your pension costs you only **£72.00** → **£71.00**

## salary-sacrifice {"income":30000,"scotland":true,"plan":"pg"}

- `results`: …rate: 29% Every £1 sacrificed costs you only **£0.72** → **£0.71**
- `results`: …every £100 into your pension costs you only **£72.00** → **£71.00**

## salary-sacrifice {"income":50270,"scotland":false,"plan":"none"}

- `results`: …rate: 42% Every £1 sacrificed costs you only **£0.72** → **£0.58**
- `results`: …every £100 into your pension costs you only **£72.00** → **£58.00**

## salary-sacrifice {"income":50270,"scotland":false,"plan":"plan1"}

- `results`: …rate: 42% Every £1 sacrificed costs you only **£0.72** → **£0.58**
- `results`: …every £100 into your pension costs you only **£72.00** → **£58.00**

## salary-sacrifice {"income":50270,"scotland":false,"plan":"plan2"}

- `results`: …rate: 42% Every £1 sacrificed costs you only **£0.72** → **£0.58**
- `results`: …every £100 into your pension costs you only **£72.00** → **£58.00**

## salary-sacrifice {"income":50270,"scotland":false,"plan":"plan4"}

- `results`: …rate: 42% Every £1 sacrificed costs you only **£0.72** → **£0.58**
- `results`: …every £100 into your pension costs you only **£72.00** → **£58.00**

## salary-sacrifice {"income":50270,"scotland":false,"plan":"plan5"}

- `results`: …rate: 42% Every £1 sacrificed costs you only **£0.72** → **£0.58**
- `results`: …every £100 into your pension costs you only **£72.00** → **£58.00**

## salary-sacrifice {"income":50270,"scotland":false,"plan":"pg"}

- `results`: …rate: 42% Every £1 sacrificed costs you only **£0.72** → **£0.58**
- `results`: …every £100 into your pension costs you only **£72.00** → **£58.00**

## salary-sacrifice {"income":50270,"scotland":true,"plan":"none"}

- `results`: …rate: 44% Every £1 sacrificed costs you only **£0.72** → **£0.56**
- `results`: …every £100 into your pension costs you only **£72.00** → **£56.00**

## salary-sacrifice {"income":50270,"scotland":true,"plan":"plan1"}

- `results`: …rate: 44% Every £1 sacrificed costs you only **£0.72** → **£0.56**
- `results`: …every £100 into your pension costs you only **£72.00** → **£56.00**

## salary-sacrifice {"income":50270,"scotland":true,"plan":"plan2"}

- `results`: …rate: 44% Every £1 sacrificed costs you only **£0.72** → **£0.56**
- `results`: …every £100 into your pension costs you only **£72.00** → **£56.00**

## salary-sacrifice {"income":50270,"scotland":true,"plan":"plan4"}

- `results`: …rate: 44% Every £1 sacrificed costs you only **£0.72** → **£0.56**
- `results`: …every £100 into your pension costs you only **£72.00** → **£56.00**

## salary-sacrifice {"income":50270,"scotland":true,"plan":"plan5"}

- `results`: …rate: 44% Every £1 sacrificed costs you only **£0.72** → **£0.56**
- `results`: …every £100 into your pension costs you only **£72.00** → **£56.00**

## salary-sacrifice {"income":50270,"scotland":true,"plan":"pg"}

- `results`: …rate: 44% Every £1 sacrificed costs you only **£0.72** → **£0.56**
- `results`: …every £100 into your pension costs you only **£72.00** → **£56.00**

## salary-sacrifice {"income":55000,"scotland":true,"plan":"none"}

- `results`: …rate: 44% Every £1 sacrificed costs you only **£0.58** → **£0.56**
- `results`: …every £100 into your pension costs you only **£58.00** → **£56.00**

## salary-sacrifice {"income":55000,"scotland":true,"plan":"plan1"}

- `results`: …rate: 44% Every £1 sacrificed costs you only **£0.58** → **£0.56**
- `results`: …every £100 into your pension costs you only **£58.00** → **£56.00**

## salary-sacrifice {"income":55000,"scotland":true,"plan":"plan2"}

- `results`: …rate: 44% Every £1 sacrificed costs you only **£0.58** → **£0.56**
- `results`: …every £100 into your pension costs you only **£58.00** → **£56.00**

## salary-sacrifice {"income":55000,"scotland":true,"plan":"plan4"}

- `results`: …rate: 44% Every £1 sacrificed costs you only **£0.58** → **£0.56**
- `results`: …every £100 into your pension costs you only **£58.00** → **£56.00**

## salary-sacrifice {"income":55000,"scotland":true,"plan":"plan5"}

- `results`: …rate: 44% Every £1 sacrificed costs you only **£0.58** → **£0.56**
- `results`: …every £100 into your pension costs you only **£58.00** → **£56.00**

## salary-sacrifice {"income":55000,"scotland":true,"plan":"pg"}

- `results`: …rate: 44% Every £1 sacrificed costs you only **£0.58** → **£0.56**
- `results`: …every £100 into your pension costs you only **£58.00** → **£56.00**

## salary-sacrifice {"income":60000,"scotland":true,"plan":"none"}

- `results`: …rate: 44% Every £1 sacrificed costs you only **£0.58** → **£0.56**
- `results`: …every £100 into your pension costs you only **£58.00** → **£56.00**

## salary-sacrifice {"income":60000,"scotland":true,"plan":"plan1"}

- `results`: …rate: 44% Every £1 sacrificed costs you only **£0.58** → **£0.56**
- `results`: …every £100 into your pension costs you only **£58.00** → **£56.00**

## salary-sacrifice {"income":60000,"scotland":true,"plan":"plan2"}

- `results`: …rate: 44% Every £1 sacrificed costs you only **£0.58** → **£0.56**
- `results`: …every £100 into your pension costs you only **£58.00** → **£56.00**

## salary-sacrifice {"income":60000,"scotland":true,"plan":"plan4"}

- `results`: …rate: 44% Every £1 sacrificed costs you only **£0.58** → **£0.56**
- `results`: …every £100 into your pension costs you only **£58.00** → **£56.00**

## salary-sacrifice {"income":60000,"scotland":true,"plan":"plan5"}

- `results`: …rate: 44% Every £1 sacrificed costs you only **£0.58** → **£0.56**
- `results`: …every £100 into your pension costs you only **£58.00** → **£56.00**

## salary-sacrifice {"income":60000,"scotland":true,"plan":"pg"}

- `results`: …rate: 44% Every £1 sacrificed costs you only **£0.58** → **£0.56**
- `results`: …every £100 into your pension costs you only **£58.00** → **£56.00**

## salary-sacrifice {"income":80000,"scotland":true,"plan":"none"}

- `results`: …rate: 47% Every £1 sacrificed costs you only **£0.58** → **£0.53**
- `results`: …every £100 into your pension costs you only **£58.00** → **£53.00**

## salary-sacrifice {"income":80000,"scotland":true,"plan":"plan1"}

- `results`: …rate: 47% Every £1 sacrificed costs you only **£0.58** → **£0.53**
- `results`: …every £100 into your pension costs you only **£58.00** → **£53.00**

## salary-sacrifice {"income":80000,"scotland":true,"plan":"plan2"}

- `results`: …rate: 47% Every £1 sacrificed costs you only **£0.58** → **£0.53**
- `results`: …every £100 into your pension costs you only **£58.00** → **£53.00**

## salary-sacrifice {"income":80000,"scotland":true,"plan":"plan4"}

- `results`: …rate: 47% Every £1 sacrificed costs you only **£0.58** → **£0.53**
- `results`: …every £100 into your pension costs you only **£58.00** → **£53.00**

## salary-sacrifice {"income":80000,"scotland":true,"plan":"plan5"}

- `results`: …rate: 47% Every £1 sacrificed costs you only **£0.58** → **£0.53**
- `results`: …every £100 into your pension costs you only **£58.00** → **£53.00**

## salary-sacrifice {"income":80000,"scotland":true,"plan":"pg"}

- `results`: …rate: 47% Every £1 sacrificed costs you only **£0.58** → **£0.53**
- `results`: …every £100 into your pension costs you only **£58.00** → **£53.00**

## salary-sacrifice {"income":100000,"scotland":false,"plan":"none"}

- `results`: …rate: 62% Every £1 sacrificed costs you only **£0.58** → **£0.38**
- `results`: …every £100 into your pension costs you only **£58.00** → **£38.00**

## salary-sacrifice {"income":100000,"scotland":false,"plan":"plan1"}

- `results`: …rate: 62% Every £1 sacrificed costs you only **£0.58** → **£0.38**
- `results`: …every £100 into your pension costs you only **£58.00** → **£38.00**

## salary-sacrifice {"income":100000,"scotland":false,"plan":"plan2"}

- `results`: …rate: 62% Every £1 sacrificed costs you only **£0.58** → **£0.38**
- `results`: …every £100 into your pension costs you only **£58.00** → **£38.00**

## salary-sacrifice {"income":100000,"scotland":false,"plan":"plan4"}

- `results`: …rate: 62% Every £1 sacrificed costs you only **£0.58** → **£0.38**
- `results`: …every £100 into your pension costs you only **£58.00** → **£38.00**

## salary-sacrifice {"income":100000,"scotland":false,"plan":"plan5"}

- `results`: …rate: 62% Every £1 sacrificed costs you only **£0.58** → **£0.38**
- `results`: …every £100 into your pension costs you only **£58.00** → **£38.00**

## salary-sacrifice {"income":100000,"scotland":false,"plan":"pg"}

- `results`: …rate: 62% Every £1 sacrificed costs you only **£0.58** → **£0.38**
- `results`: …every £100 into your pension costs you only **£58.00** → **£38.00**

## salary-sacrifice {"income":100000,"scotland":true,"plan":"none"}

- `results`: …rate: 70% Every £1 sacrificed costs you only **£0.58** → **£0.30**
- `results`: …every £100 into your pension costs you only **£58.00** → **£30.50**

## salary-sacrifice {"income":100000,"scotland":true,"plan":"plan1"}

- `results`: …rate: 70% Every £1 sacrificed costs you only **£0.58** → **£0.30**
- `results`: …every £100 into your pension costs you only **£58.00** → **£30.50**

## salary-sacrifice {"income":100000,"scotland":true,"plan":"plan2"}

- `results`: …rate: 70% Every £1 sacrificed costs you only **£0.58** → **£0.30**
- `results`: …every £100 into your pension costs you only **£58.00** → **£30.50**

## salary-sacrifice {"income":100000,"scotland":true,"plan":"plan4"}

- `results`: …rate: 70% Every £1 sacrificed costs you only **£0.58** → **£0.30**
- `results`: …every £100 into your pension costs you only **£58.00** → **£30.50**

## salary-sacrifice {"income":100000,"scotland":true,"plan":"plan5"}

- `results`: …rate: 70% Every £1 sacrificed costs you only **£0.58** → **£0.30**
- `results`: …every £100 into your pension costs you only **£58.00** → **£30.50**

## salary-sacrifice {"income":100000,"scotland":true,"plan":"pg"}

- `results`: …rate: 70% Every £1 sacrificed costs you only **£0.58** → **£0.30**
- `results`: …every £100 into your pension costs you only **£58.00** → **£30.50**

## salary-sacrifice {"income":110000,"scotland":false,"plan":"none"}

- `results`: …rate: 62% Every £1 sacrificed costs you only **£0.58** → **£0.38**
- `results`: …every £100 into your pension costs you only **£58.00** → **£38.00**

## salary-sacrifice {"income":110000,"scotland":false,"plan":"plan1"}

- `results`: …rate: 62% Every £1 sacrificed costs you only **£0.58** → **£0.38**
- `results`: …every £100 into your pension costs you only **£58.00** → **£38.00**

## salary-sacrifice {"income":110000,"scotland":false,"plan":"plan2"}

- `results`: …rate: 62% Every £1 sacrificed costs you only **£0.58** → **£0.38**
- `results`: …every £100 into your pension costs you only **£58.00** → **£38.00**

## salary-sacrifice {"income":110000,"scotland":false,"plan":"plan4"}

- `results`: …rate: 62% Every £1 sacrificed costs you only **£0.58** → **£0.38**
- `results`: …every £100 into your pension costs you only **£58.00** → **£38.00**

## salary-sacrifice {"income":110000,"scotland":false,"plan":"plan5"}

- `results`: …rate: 62% Every £1 sacrificed costs you only **£0.58** → **£0.38**
- `results`: …every £100 into your pension costs you only **£58.00** → **£38.00**

## salary-sacrifice {"income":110000,"scotland":false,"plan":"pg"}

- `results`: …rate: 62% Every £1 sacrificed costs you only **£0.58** → **£0.38**
- `results`: …every £100 into your pension costs you only **£58.00** → **£38.00**

## salary-sacrifice {"income":110000,"scotland":true,"plan":"none"}

- `results`: …rate: 69% Every £1 sacrificed costs you only **£0.58** → **£0.31**
- `results`: …every £100 into your pension costs you only **£58.00** → **£30.50**

## salary-sacrifice {"income":110000,"scotland":true,"plan":"plan1"}

- `results`: …rate: 69% Every £1 sacrificed costs you only **£0.58** → **£0.31**
- `results`: …every £100 into your pension costs you only **£58.00** → **£30.50**

## salary-sacrifice {"income":110000,"scotland":true,"plan":"plan2"}

- `results`: …rate: 69% Every £1 sacrificed costs you only **£0.58** → **£0.31**
- `results`: …every £100 into your pension costs you only **£58.00** → **£30.50**

## salary-sacrifice {"income":110000,"scotland":true,"plan":"plan4"}

- `results`: …rate: 69% Every £1 sacrificed costs you only **£0.58** → **£0.31**
- `results`: …every £100 into your pension costs you only **£58.00** → **£30.50**

## salary-sacrifice {"income":110000,"scotland":true,"plan":"plan5"}

- `results`: …rate: 69% Every £1 sacrificed costs you only **£0.58** → **£0.31**
- `results`: …every £100 into your pension costs you only **£58.00** → **£30.50**

## salary-sacrifice {"income":110000,"scotland":true,"plan":"pg"}

- `results`: …rate: 69% Every £1 sacrificed costs you only **£0.58** → **£0.31**
- `results`: …every £100 into your pension costs you only **£58.00** → **£30.50**

## salary-sacrifice {"income":125140,"scotland":false,"plan":"none"}

- `results`: …rate: 47% Every £1 sacrificed costs you only **£0.58** → **£0.53**
- `results`: …every £100 into your pension costs you only **£58.00** → **£53.00**

## salary-sacrifice {"income":125140,"scotland":false,"plan":"plan1"}

- `results`: …rate: 47% Every £1 sacrificed costs you only **£0.58** → **£0.53**
- `results`: …every £100 into your pension costs you only **£58.00** → **£53.00**

## salary-sacrifice {"income":125140,"scotland":false,"plan":"plan2"}

- `results`: …rate: 47% Every £1 sacrificed costs you only **£0.58** → **£0.53**
- `results`: …every £100 into your pension costs you only **£58.00** → **£53.00**

## salary-sacrifice {"income":125140,"scotland":false,"plan":"plan4"}

- `results`: …rate: 47% Every £1 sacrificed costs you only **£0.58** → **£0.53**
- `results`: …every £100 into your pension costs you only **£58.00** → **£53.00**

## salary-sacrifice {"income":125140,"scotland":false,"plan":"plan5"}

- `results`: …rate: 47% Every £1 sacrificed costs you only **£0.58** → **£0.53**
- `results`: …every £100 into your pension costs you only **£58.00** → **£53.00**

## salary-sacrifice {"income":125140,"scotland":false,"plan":"pg"}

- `results`: …rate: 47% Every £1 sacrificed costs you only **£0.58** → **£0.53**
- `results`: …every £100 into your pension costs you only **£58.00** → **£53.00**

## salary-sacrifice {"income":125140,"scotland":true,"plan":"none"}

- `results`: …rate: 50% Every £1 sacrificed costs you only **£0.58** → **£0.50**
- `results`: …every £100 into your pension costs you only **£58.00** → **£50.00**

## salary-sacrifice {"income":125140,"scotland":true,"plan":"plan1"}

- `results`: …rate: 50% Every £1 sacrificed costs you only **£0.58** → **£0.50**
- `results`: …every £100 into your pension costs you only **£58.00** → **£50.00**

## salary-sacrifice {"income":125140,"scotland":true,"plan":"plan2"}

- `results`: …rate: 50% Every £1 sacrificed costs you only **£0.58** → **£0.50**
- `results`: …every £100 into your pension costs you only **£58.00** → **£50.00**

## salary-sacrifice {"income":125140,"scotland":true,"plan":"plan4"}

- `results`: …rate: 50% Every £1 sacrificed costs you only **£0.58** → **£0.50**
- `results`: …every £100 into your pension costs you only **£58.00** → **£50.00**

## salary-sacrifice {"income":125140,"scotland":true,"plan":"plan5"}

- `results`: …rate: 50% Every £1 sacrificed costs you only **£0.58** → **£0.50**
- `results`: …every £100 into your pension costs you only **£58.00** → **£50.00**

## salary-sacrifice {"income":125140,"scotland":true,"plan":"pg"}

- `results`: …rate: 50% Every £1 sacrificed costs you only **£0.58** → **£0.50**
- `results`: …every £100 into your pension costs you only **£58.00** → **£50.00**

## salary-sacrifice {"income":150000,"scotland":false,"plan":"none"}

- `results`: …rate: 47% Every £1 sacrificed costs you only **£0.58** → **£0.53**
- `results`: …every £100 into your pension costs you only **£58.00** → **£53.00**

## salary-sacrifice {"income":150000,"scotland":false,"plan":"plan1"}

- `results`: …rate: 47% Every £1 sacrificed costs you only **£0.58** → **£0.53**
- `results`: …every £100 into your pension costs you only **£58.00** → **£53.00**

## salary-sacrifice {"income":150000,"scotland":false,"plan":"plan2"}

- `results`: …rate: 47% Every £1 sacrificed costs you only **£0.58** → **£0.53**
- `results`: …every £100 into your pension costs you only **£58.00** → **£53.00**

## salary-sacrifice {"income":150000,"scotland":false,"plan":"plan4"}

- `results`: …rate: 47% Every £1 sacrificed costs you only **£0.58** → **£0.53**
- `results`: …every £100 into your pension costs you only **£58.00** → **£53.00**

## salary-sacrifice {"income":150000,"scotland":false,"plan":"plan5"}

- `results`: …rate: 47% Every £1 sacrificed costs you only **£0.58** → **£0.53**
- `results`: …every £100 into your pension costs you only **£58.00** → **£53.00**

## salary-sacrifice {"income":150000,"scotland":false,"plan":"pg"}

- `results`: …rate: 47% Every £1 sacrificed costs you only **£0.58** → **£0.53**
- `results`: …every £100 into your pension costs you only **£58.00** → **£53.00**

## salary-sacrifice {"income":150000,"scotland":true,"plan":"none"}

- `results`: …rate: 50% Every £1 sacrificed costs you only **£0.58** → **£0.50**
- `results`: …every £100 into your pension costs you only **£58.00** → **£50.00**

## salary-sacrifice {"income":150000,"scotland":true,"plan":"plan1"}

- `results`: …rate: 50% Every £1 sacrificed costs you only **£0.58** → **£0.50**
- `results`: …every £100 into your pension costs you only **£58.00** → **£50.00**

## salary-sacrifice {"income":150000,"scotland":true,"plan":"plan2"}

- `results`: …rate: 50% Every £1 sacrificed costs you only **£0.58** → **£0.50**
- `results`: …every £100 into your pension costs you only **£58.00** → **£50.00**

## salary-sacrifice {"income":150000,"scotland":true,"plan":"plan4"}

- `results`: …rate: 50% Every £1 sacrificed costs you only **£0.58** → **£0.50**
- `results`: …every £100 into your pension costs you only **£58.00** → **£50.00**

## salary-sacrifice {"income":150000,"scotland":true,"plan":"plan5"}

- `results`: …rate: 50% Every £1 sacrificed costs you only **£0.58** → **£0.50**
- `results`: …every £100 into your pension costs you only **£58.00** → **£50.00**

## salary-sacrifice {"income":150000,"scotland":true,"plan":"pg"}

- `results`: …rate: 50% Every £1 sacrificed costs you only **£0.58** → **£0.50**
- `results`: …every £100 into your pension costs you only **£58.00** → **£50.00**

## child-benefit {"income":110000,"children":1}

- `results`: …Benefit saved £1,406.60/year Tax saving **£30,000.00** → **£22,000.00**
- `results`: …Tax saving £22,000.00/year Combined gain **£31,406.60** → **£23,406.60**

## child-benefit {"income":110000,"children":2}

- `results`: …Benefit saved £2,337.40/year Tax saving **£30,000.00** → **£22,000.00**
- `results`: …Tax saving £22,000.00/year Combined gain **£32,337.40** → **£24,337.40**

## child-benefit {"income":110000,"children":3}

- `results`: …Benefit saved £3,268.20/year Tax saving **£30,000.00** → **£22,000.00**
- `results`: …Tax saving £22,000.00/year Combined gain **£33,268.20** → **£25,268.20**

## child-benefit {"income":125140,"children":1}

- `results`: …Benefit saved £1,406.60/year Tax saving **£39,084.00** → **£31,084.00**
- `results`: …Tax saving £31,084.00/year Combined gain **£40,490.60** → **£32,490.60**

## child-benefit {"income":125140,"children":2}

- `results`: …Benefit saved £2,337.40/year Tax saving **£39,084.00** → **£31,084.00**
- `results`: …Tax saving £31,084.00/year Combined gain **£41,421.40** → **£33,421.40**

## child-benefit {"income":125140,"children":3}

- `results`: …Benefit saved £3,268.20/year Tax saving **£39,084.00** → **£31,084.00**
- `results`: …Tax saving £31,084.00/year Combined gain **£42,352.20** → **£34,352.20**

## child-benefit {"income":150000,"children":1}

- `results`: …Benefit saved £1,406.60/year Tax saving **£40,500.00** → **£42,271.00**
- `results`: …Tax saving £42,271.00/year Combined gain **£41,906.60** → **£43,677.60**

## child-benefit {"income":150000,"children":2}

- `results`: …Benefit saved £2,337.40/year Tax saving **£40,500.00** → **£42,271.00**
- `results`: …Tax saving £42,271.00/year Combined gain **£42,837.40** → **£44,608.40**

## child-benefit {"income":150000,"children":3}

- `results`: …Benefit saved £3,268.20/year Tax saving **£40,500.00** → **£42,271.00**
- `results`: …Tax saving £42,271.00/year Combined gain **£43,768.20** → **£45,539.20**

