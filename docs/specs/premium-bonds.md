# Premium Bonds: Everyday Maths topic spec

Written by PC, 20 December 2026. Decided by Jon on 17 December 2026: Premium Bonds is a free Everyday Maths topic, built after Horse Racing Maths.

## What the topic is, and isn't

It covers the mathematics of NS&I Premium Bonds:
- what the prize fund rate means;
- the chance of winning;
- why most holders get less than the average;
- how prizes compare with taxed interest.

It gives no verdict on whether anyone should hold Premium Bonds. It is free, has no buy panel, and carries no gambling notice: Premium Bonds are a savings product backed by HM Treasury, not gambling. Any wording that calls them a lottery or a bet is avoided except where quoting.

## Figures (NS&I, December 2026 draw)

Source: NS&I press release, 1 December 2026, https://www.nsandi.com/about-us/press-releases/2026/december-premium-bonds-two-millionaires-east-riding-yorkshire-and-wiltshire, and the product page https://www.nsandi.com/products/premium-bonds (read 19–20 December 2026).

| | Figure |
|---|---|
| Prize fund rate | 4.35% a year, variable |
| Odds | 21,000 to 1 for each £1 Bond, each monthly draw, variable |
| Holdings | £25 minimum, £50,000 maximum |
| Eligible £1 Bonds | 138,883,679,429 |
| Prizes | 6,613,509 prizes, £503,453,350 in all |

| Prize | Number |
|---|---|
| £1,000,000 | 2 |
| £100,000 | 97 |
| £50,000 | 193 |
| £25,000 | 386 |
| £10,000 | 968 |
| £5,000 | 1,933 |
| £1,000 | 20,138 |
| £500 | 60,414 |
| £100 | 2,395,289 |
| £50 | 2,395,289 |
| £25 | 1,738,800 |

PC's checks: the table adds up to £503,453,350 and 6,613,509 prizes. Eligible bonds ÷ prizes = 21,000.0. Prize total × 12 ÷ eligible bonds = 4.35%.

These go into `assets/tax-rates.js` as `premiumBonds`, sourced and dated, with the draw named. The lessons read them by path (`premiumBonds.prizeFundRate`, `premiumBonds.prizes.8.count` and so on; `scripts/tax-figures.js` already walks arrays). A lesson that depends on these figures says which draw they come from. `scripts/test-tax-rates.js` checks the table's own totals: prize total, prize count, odds and rate.

## Figures PC worked out

| What | Figure |
|---|---|
| Average prizes a year on £1,000 | 12 × 1,000 ÷ 21,000 = 0.571 |
| Chance of no prize in a year on £1,000 | (1 − 1/21,000)^12,000 = 56.47% |
| Chance of no prize in a year on £10,000 | 0.33% |
| Average prizes a year on £50,000 | 28.6 |
| Share of the prize money paid as £25, £50 and £100 prizes | 80.00% (4.35% × 80.00% = 3.48% a year on average from those prizes alone) |

The median annual prize on a holding (£1,000, £10,000, £50,000) is to be worked exactly by the engine (below). PC's rough figure for £50,000 is about £1,760, about 3.5%, against the average of £2,175 (4.35%).

## Engine

Premium Bond arithmetic goes into `/assets/money-engine.js`, the savings engine, with tests in `scripts/test-money-engine.js`. It needs:
- `bondChances(holding, odds, draws)`: expected prizes, and the chance of none or at least one, through `atLeastOnce()` and `never()` in tool-numbers.js, never 1 − (1 − p)^n.
- `bondPrizeDistribution(holding, table, draws)`: the exact distribution of a year's total prize money. The prize values are all multiples of £25, so work it as a dynamic programme or convolution on £25 steps, truncated only where the remaining probability is below 1e-12, with the truncation reported. From it come the mean (which must equal holding × rate, the test's cross-check), the median, and the chance of getting at least the average.

The tests check it three ways:
- the mean against holding × rate;
- a seeded simulation of 100,000 years for £1,000 and £50,000;
- a brute-force enumeration on a small invented table.

## Modules (4)

Each module follows the lesson standard, Free series.

1. **The prize fund rate.**
   - What 4.35% a year means: a pool, not interest.
   - The monthly fund is eligible Bonds × rate ÷ 12.
   - Odds of 21,000 to 1 per £1 per draw.
   - Trap: "4.35% means my £1,000 earns £43.50 a year" (that's only the average).
2. **Chances of a prize.**
   - The chance of no prize in a year by holding: 56.47% on £1,000, 0.33% on £10,000.
   - Expected prizes.
   - The jackpot chance per £1 per draw: 2 ÷ 138,883,679,429.
   - Trap: "21,000 to 1 means one prize every 21,000 months" (per £1; a holding of £N has N chances).
3. **Average and typical.**
   - 80% of the prize money is paid as £25, £50 and £100 prizes.
   - The median against the mean (the engine's figures).
   - The chance of getting at least the average.
   - Trap: "everyone gets about the prize fund rate".
4. **Prizes and interest.**
   - Prizes are tax-free; savings interest beyond the Personal Savings Allowance is taxed. Add `personalSavingsAllowance` to tax-rates.js from GOV.UK: £1,000 at the basic rate, £500 at the higher rate, nothing at the additional rate.
   - Compare a holding's median and mean prizes with a supposed savings rate (stated as supposed) after tax at the reader's band, through `T.taxChange` or a shared savings-tax function added to tax-rates.js with a test.
   - The real value after inflation, linking to the Inflation topic.
   - No verdict. Trap: "tax-free means Premium Bonds always win for higher-rate taxpayers".
   - If GOV.UK states the April 2027 savings tax change, say so with its source and date. Otherwise leave it out.

**Tool:** each module may have a tool, `bondodds`, `bondspread` or `bondcompare`, in a new `/assets/bonds-tools.js` on the lesson tools runner, tested through the shared harness and working-check.js.

## Wiring

- `scripts/data/everyday.js`: slug `premium-bonds`, title "Premium Bonds maths", 4 modules, `notices: []`, a plain description, and related tools `savings-goal`.
- Hub cards, topic page, sitemap, PROJECT.md (§Catalogue, Everyday Maths, and §Content Currency: these figures change whenever NS&I changes them, so a dated check is needed), directory-structure.md, and lesson-standard.md's tools list.
