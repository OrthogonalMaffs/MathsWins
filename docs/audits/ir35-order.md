# IR35 order and England's £40,000 surcharge floor: figures before and after Q53

Grid: `node scripts/tax-tools-baseline.js --set 2` (day rates £300, £500 and £750 for 220 days, £5,000 expenses, 5% umbrella margin; stamp duty at the old prices plus £30,000, £39,999 and £40,000). Before: main at ead6b2b. After: this branch. Compared with `--compare`.

| Tool | Grid points changed |
|---|---|
| dividend-vs-salary | 0 |
| ir35-calculator | 12 (every point) |
| stamp-duty | 2: England, additional home, £30,000 and £39,999 (after April 2025), £1,500 and £2,000 → £0 |
| rent-vs-buy | 0 |

Stamp duty changes only for additional homes in England under £40,000. At £40,000 it is £2,000 before and after.

## ir35-calculator, the main figures

The result cards now show pence, so every figure on the cards moved in the comparison below; this table gives the ones the change is about. Inside: employer NI and taxable salary. Outside: corporation tax. Then each side's yearly take-home and the equivalent inside day rate.

| Point | Inside employer NI | Taxable salary | Corporation tax | Inside take-home | Outside take-home | Equivalent day rate |
|---|---|---|---|---|---|---|
| £300, rest of UK, none | £8,655 → £7,526.09 | £54,045 → £55,173.91 | £12,415 → £8,985.96 | £41,904 → £42,558.27 | £43,754 → £46,661.99 | £318 → £339 |
| £300, rest of UK, plan2 | £8,655 → £7,526.09 | £54,045 → £55,173.91 | £12,415 → £8,985.96 | £39,684 → £40,237.27 | £42,128 → £44,727.57 | £329 → £351 |
| £300, Scotland, none | £8,655 → £7,526.09 | £54,045 → £55,173.91 | £12,415 → £8,985.96 | £40,273 → £40,904.74 | £43,754 → £46,661.99 | £335 → £357 |
| £300, Scotland, plan2 | £8,655 → £7,526.09 | £54,045 → £55,173.91 | £12,415 → £8,985.96 | £38,053 → £38,583.74 | £42,128 → £44,727.57 | £349 → £372 |
| £500, rest of UK, none | £14,925 → £12,978.26 | £89,575 → £91,521.74 | £24,075 → £20,443.04 | £62,511 → £63,640.01 | £65,237 → £67,570.81 | £527 → £538 |
| £500, rest of UK, plan2 | £14,925 → £12,978.26 | £89,575 → £91,521.74 | £24,075 → £20,443.04 | £57,094 → £58,047.70 | £60,701 → £62,707.53 | £542 → £557 |
| £500, Scotland, none | £14,925 → £12,978.26 | £89,575 → £91,521.74 | £24,075 → £20,443.04 | £59,732 → £60,763.87 | £65,237 → £67,570.81 | £559 → £589 |
| £500, Scotland, plan2 | £14,925 → £12,978.26 | £89,575 → £91,521.74 | £24,075 → £20,443.04 | £54,315 → £55,171.57 | £60,701 → £62,707.53 | £606 → £645 |
| £750, rest of UK, none | £22,763 → £19,793.48 | £133,988 → £136,956.52 | £38,650 → £35,018.04 | £82,800 → £84,373.36 | £91,210 → £93,543.87 | £840 → £846 |
| £750, rest of UK, plan2 | £22,763 → £19,793.48 | £133,988 → £136,956.52 | £38,650 → £35,018.04 | £73,386 → £74,691.92 | £83,036 → £85,042.34 | £874 → £880 |
| £750, Scotland, none | £22,763 → £19,793.48 | £133,988 → £136,956.52 | £38,650 → £35,018.04 | £77,349 → £78,833.31 | £91,210 → £93,543.87 | £907 → £912 |
| £750, Scotland, plan2 | £22,763 → £19,793.48 | £133,988 → £136,956.52 | £38,650 → £35,018.04 | £67,935 → £69,151.87 | £83,036 → £85,042.34 | £958 → £964 |

## Every changed grid point (the comparison script's output)

The script pairs figures by their position on the page. The IR35 cards gained rows (salary and its employer NI before corporation tax, profit for corporation tax), so after the first new row its pairs are offset: read the table above for like-for-like figures.


## ir35-calculator {"dayRate":300,"days":220,"scotland":false,"plan":"none"}

- `results`: …(5.0%) -£3,300.00 Employer NI on the salary **-£8,655** → **-£7,526.09**
- `results`: …NI on the salary -£7,526.09 Taxable salary **£54,045** → **£55,173.91**
- `results`: …-£7,526.09 Taxable salary £55,173.91 Income tax **-£9,050** → **-£9,501.57**
- `results`: …£55,173.91 Income tax -£9,501.57 Employee NI **-£3,092** → **-£3,114.08**
- `results`: …Employee NI -£3,114.08 Annual take-home **£41,904** → **£42,558.27**
- `results`: …Annual take-home £42,558.27 Monthly take-home **£3,492** → **£3,546.52**
- `results`: …-£5,000.00 Less salary (personal allowance) **-£12,415** → **-£12,570.00**
- `results`: …-£12,570.00 Less employer NI on salary **£48,585** → **-£1,135.50**
- `results`: …on salary -£1,135.50 Profit for corporation tax **£12,570** → **£47,294.50**
- `results`: …for corporation tax £47,294.50 Corporation tax **£1,136** → **-£8,985.96**
- `results`: …Dividends (profit after corporation tax) **£34,880** → **£38,308.55**
- `results`: …corporation tax) £38,308.55 Salary paid to you **£0** → **£12,570.00**
- `results`: …paid to you £12,570.00 Income tax on salary **-£3,696** → **£0.00**
- `results`: …Income tax on salary £0.00 Tax on dividends **£43,754** → **-£4,216.55**
- `results`: …Tax on dividends -£4,216.55 Annual take-home **£3,646** → **£46,661.99**
- `results`: …Annual take-home £46,661.99 Monthly take-home **£1,850** → **£3,888.50**
- `results`: …Monthly take-home £3,888.50 Effective rate 29.3% **£1,850** → **£4,104**
- `results`: …29.3% £4,104/year more Outside IR35 you keep **£154** → **£4,104**
- `results`: …Outside IR35 you keep £4,104 more per year ( **£318** → **£342**
- `results`: …take-home inside IR35, you'd need a day rate of **£18** → **£339**
- `results`: …you'd need a day rate of £339 &mdash; that's **(none)** → **£39**

## ir35-calculator {"dayRate":300,"days":220,"scotland":false,"plan":"plan2"}

- `results`: …(5.0%) -£3,300.00 Employer NI on the salary **-£8,655** → **-£7,526.09**
- `results`: …NI on the salary -£7,526.09 Taxable salary **£54,045** → **£55,173.91**
- `results`: …-£7,526.09 Taxable salary £55,173.91 Income tax **-£9,050** → **-£9,501.57**
- `results`: …£55,173.91 Income tax -£9,501.57 Employee NI **-£3,092** → **-£3,114.08**
- `results`: …-£9,501.57 Employee NI -£3,114.08 Student loan **-£2,219** → **-£2,321.00**
- `results`: …Student loan -£2,321.00 Annual take-home **£39,684** → **£40,237.27**
- `results`: …Annual take-home £40,237.27 Monthly take-home **£3,307** → **£3,353.11**
- `results`: …-£5,000.00 Less salary (personal allowance) **-£12,415** → **-£12,570.00**
- `results`: …-£12,570.00 Less employer NI on salary **£48,585** → **-£1,135.50**
- `results`: …on salary -£1,135.50 Profit for corporation tax **£12,570** → **£47,294.50**
- `results`: …for corporation tax £47,294.50 Corporation tax **£1,136** → **-£8,985.96**
- `results`: …Dividends (profit after corporation tax) **£34,880** → **£38,308.55**
- `results`: …corporation tax) £38,308.55 Salary paid to you **£0** → **£12,570.00**
- `results`: …paid to you £12,570.00 Income tax on salary **-£3,696** → **£0.00**
- `results`: …Income tax on salary £0.00 Tax on dividends **-£1,626** → **-£4,216.55**
- `results`: …£0.00 Tax on dividends -£4,216.55 Student loan **£42,128** → **-£1,934.42**
- `results`: …Student loan -£1,934.42 Annual take-home **£3,511** → **£44,727.57**
- `results`: …Annual take-home £44,727.57 Monthly take-home **£2,444** → **£3,727.30**
- `results`: …Monthly take-home £3,727.30 Effective rate 32.2% **£2,444** → **£4,490**
- `results`: …32.2% £4,490/year more Outside IR35 you keep **£204** → **£4,490**
- `results`: …Outside IR35 you keep £4,490 more per year ( **£329** → **£374**
- `results`: …take-home inside IR35, you'd need a day rate of **£29** → **£351**
- `results`: …you'd need a day rate of £351 &mdash; that's **(none)** → **£51**

## ir35-calculator {"dayRate":300,"days":220,"scotland":true,"plan":"none"}

- `results`: …(5.0%) -£3,300.00 Employer NI on the salary **-£8,655** → **-£7,526.09**
- `results`: …NI on the salary -£7,526.09 Taxable salary **£54,045** → **£55,173.91**
- `results`: …-£7,526.09 Taxable salary £55,173.91 Income tax **-£10,681** → **-£11,155.09**
- `results`: …£55,173.91 Income tax -£11,155.09 Employee NI **-£3,092** → **-£3,114.08**
- `results`: …Employee NI -£3,114.08 Annual take-home **£40,273** → **£40,904.74**
- `results`: …Annual take-home £40,904.74 Monthly take-home **£3,356** → **£3,408.73**
- `results`: …-£5,000.00 Less salary (personal allowance) **-£12,415** → **-£12,570.00**
- `results`: …-£12,570.00 Less employer NI on salary **£48,585** → **-£1,135.50**
- `results`: …on salary -£1,135.50 Profit for corporation tax **£12,570** → **£47,294.50**
- `results`: …for corporation tax £47,294.50 Corporation tax **£1,136** → **-£8,985.96**
- `results`: …Dividends (profit after corporation tax) **£34,880** → **£38,308.55**
- `results`: …corporation tax) £38,308.55 Salary paid to you **£0** → **£12,570.00**
- `results`: …paid to you £12,570.00 Income tax on salary **-£3,696** → **£0.00**
- `results`: …Income tax on salary £0.00 Tax on dividends **£43,754** → **-£4,216.55**
- `results`: …Tax on dividends -£4,216.55 Annual take-home **£3,646** → **£46,661.99**
- `results`: …Annual take-home £46,661.99 Monthly take-home **£3,481** → **£3,888.50**
- `results`: …Monthly take-home £3,888.50 Effective rate 29.3% **£3,481** → **£5,757**
- `results`: …29.3% £5,757/year more Outside IR35 you keep **£290** → **£5,757**
- `results`: …Outside IR35 you keep £5,757 more per year ( **£335** → **£480**
- `results`: …take-home inside IR35, you'd need a day rate of **£35** → **£357**
- `results`: …you'd need a day rate of £357 &mdash; that's **(none)** → **£57**

## ir35-calculator {"dayRate":300,"days":220,"scotland":true,"plan":"plan2"}

- `results`: …(5.0%) -£3,300.00 Employer NI on the salary **-£8,655** → **-£7,526.09**
- `results`: …NI on the salary -£7,526.09 Taxable salary **£54,045** → **£55,173.91**
- `results`: …-£7,526.09 Taxable salary £55,173.91 Income tax **-£10,681** → **-£11,155.09**
- `results`: …£55,173.91 Income tax -£11,155.09 Employee NI **-£3,092** → **-£3,114.08**
- `results`: …-£11,155.09 Employee NI -£3,114.08 Student loan **-£2,219** → **-£2,321.00**
- `results`: …Student loan -£2,321.00 Annual take-home **£38,053** → **£38,583.74**
- `results`: …Annual take-home £38,583.74 Monthly take-home **£3,171** → **£3,215.31**
- `results`: …-£5,000.00 Less salary (personal allowance) **-£12,415** → **-£12,570.00**
- `results`: …-£12,570.00 Less employer NI on salary **£48,585** → **-£1,135.50**
- `results`: …on salary -£1,135.50 Profit for corporation tax **£12,570** → **£47,294.50**
- `results`: …for corporation tax £47,294.50 Corporation tax **£1,136** → **-£8,985.96**
- `results`: …Dividends (profit after corporation tax) **£34,880** → **£38,308.55**
- `results`: …corporation tax) £38,308.55 Salary paid to you **£0** → **£12,570.00**
- `results`: …paid to you £12,570.00 Income tax on salary **-£3,696** → **£0.00**
- `results`: …Income tax on salary £0.00 Tax on dividends **-£1,626** → **-£4,216.55**
- `results`: …£0.00 Tax on dividends -£4,216.55 Student loan **£42,128** → **-£1,934.42**
- `results`: …Student loan -£1,934.42 Annual take-home **£3,511** → **£44,727.57**
- `results`: …Annual take-home £44,727.57 Monthly take-home **£4,075** → **£3,727.30**
- `results`: …Monthly take-home £3,727.30 Effective rate 32.2% **£4,075** → **£6,144**
- `results`: …32.2% £6,144/year more Outside IR35 you keep **£340** → **£6,144**
- `results`: …Outside IR35 you keep £6,144 more per year ( **£349** → **£512**
- `results`: …take-home inside IR35, you'd need a day rate of **£49** → **£372**
- `results`: …you'd need a day rate of £372 &mdash; that's **(none)** → **£72**

## ir35-calculator {"dayRate":500,"days":220,"scotland":false,"plan":"none"}

- `results`: …(5.0%) -£5,500.00 Employer NI on the salary **-£14,925** → **-£12,978.26**
- `results`: …NI on the salary -£12,978.26 Taxable salary **£89,575** → **£91,521.74**
- `results`: …-£12,978.26 Taxable salary £91,521.74 Income tax **-£23,262** → **-£24,040.70**
- `results`: …£91,521.74 Income tax -£24,040.70 Employee NI **-£3,802** → **-£3,841.03**
- `results`: …Employee NI -£3,841.03 Annual take-home **£62,511** → **£63,640.01**
- `results`: …Annual take-home £63,640.01 Monthly take-home **£5,209** → **£5,303.33**
- `results`: …-£5,000.00 Less salary (personal allowance) **-£24,075** → **-£12,570.00**
- `results`: …-£12,570.00 Less employer NI on salary **£80,925** → **-£1,135.50**
- `results`: …on salary -£1,135.50 Profit for corporation tax **£12,570** → **£91,294.50**
- `results`: …for corporation tax £91,294.50 Corporation tax **£1,136** → **-£20,443.04**
- `results`: …Dividends (profit after corporation tax) **£67,220** → **£70,851.46**
- `results`: …corporation tax) £70,851.46 Salary paid to you **£0** → **£12,570.00**
- `results`: …paid to you £12,570.00 Income tax on salary **-£14,552** → **£0.00**
- `results`: …Income tax on salary £0.00 Tax on dividends **£65,237** → **-£15,850.65**
- `results`: …Tax on dividends -£15,850.65 Annual take-home **£5,436** → **£67,570.81**
- `results`: …Annual take-home £67,570.81 Monthly take-home **£2,726** → **£5,630.90**
- `results`: …Monthly take-home £5,630.90 Effective rate 38.6% **£2,726** → **£3,931**
- `results`: …38.6% £3,931/year more Outside IR35 you keep **£227** → **£3,931**
- `results`: …Outside IR35 you keep £3,931 more per year ( **£527** → **£328**
- `results`: …take-home inside IR35, you'd need a day rate of **£27** → **£538**
- `results`: …you'd need a day rate of £538 &mdash; that's **(none)** → **£38**

## ir35-calculator {"dayRate":500,"days":220,"scotland":false,"plan":"plan2"}

- `results`: …(5.0%) -£5,500.00 Employer NI on the salary **-£14,925** → **-£12,978.26**
- `results`: …NI on the salary -£12,978.26 Taxable salary **£89,575** → **£91,521.74**
- `results`: …-£12,978.26 Taxable salary £91,521.74 Income tax **-£23,262** → **-£24,040.70**
- `results`: …£91,521.74 Income tax -£24,040.70 Employee NI **-£3,802** → **-£3,841.03**
- `results`: …-£24,040.70 Employee NI -£3,841.03 Student loan **-£5,417** → **-£5,592.31**
- `results`: …Student loan -£5,592.31 Annual take-home **£57,094** → **£58,047.70**
- `results`: …Annual take-home £58,047.70 Monthly take-home **£4,758** → **£4,837.31**
- `results`: …-£5,000.00 Less salary (personal allowance) **-£24,075** → **-£12,570.00**
- `results`: …-£12,570.00 Less employer NI on salary **£80,925** → **-£1,135.50**
- `results`: …on salary -£1,135.50 Profit for corporation tax **£12,570** → **£91,294.50**
- `results`: …for corporation tax £91,294.50 Corporation tax **£1,136** → **-£20,443.04**
- `results`: …Dividends (profit after corporation tax) **£67,220** → **£70,851.46**
- `results`: …corporation tax) £70,851.46 Salary paid to you **£0** → **£12,570.00**
- `results`: …paid to you £12,570.00 Income tax on salary **-£14,552** → **£0.00**
- `results`: …Income tax on salary £0.00 Tax on dividends **-£4,536** → **-£15,850.65**
- `results`: …£0.00 Tax on dividends -£15,850.65 Student loan **£60,701** → **-£4,863.28**
- `results`: …Student loan -£4,863.28 Annual take-home **£5,058** → **£62,707.53**
- `results`: …Annual take-home £62,707.53 Monthly take-home **£3,607** → **£5,225.63**
- `results`: …Monthly take-home £5,225.63 Effective rate 43.0% **£3,607** → **£4,660**
- `results`: …43.0% £4,660/year more Outside IR35 you keep **£301** → **£4,660**
- `results`: …Outside IR35 you keep £4,660 more per year ( **£542** → **£388**
- `results`: …take-home inside IR35, you'd need a day rate of **£42** → **£557**
- `results`: …you'd need a day rate of £557 &mdash; that's **(none)** → **£57**

## ir35-calculator {"dayRate":500,"days":220,"scotland":true,"plan":"none"}

- `results`: …(5.0%) -£5,500.00 Employer NI on the salary **-£14,925** → **-£12,978.26**
- `results`: …NI on the salary -£12,978.26 Taxable salary **£89,575** → **£91,521.74**
- `results`: …-£12,978.26 Taxable salary £91,521.74 Income tax **-£26,041** → **-£26,916.83**
- `results`: …£91,521.74 Income tax -£26,916.83 Employee NI **-£3,802** → **-£3,841.03**
- `results`: …Employee NI -£3,841.03 Annual take-home **£59,732** → **£60,763.87**
- `results`: …Annual take-home £60,763.87 Monthly take-home **£4,978** → **£5,063.66**
- `results`: …-£5,000.00 Less salary (personal allowance) **-£24,075** → **-£12,570.00**
- `results`: …-£12,570.00 Less employer NI on salary **£80,925** → **-£1,135.50**
- `results`: …on salary -£1,135.50 Profit for corporation tax **£12,570** → **£91,294.50**
- `results`: …for corporation tax £91,294.50 Corporation tax **£1,136** → **-£20,443.04**
- `results`: …Dividends (profit after corporation tax) **£67,220** → **£70,851.46**
- `results`: …corporation tax) £70,851.46 Salary paid to you **£0** → **£12,570.00**
- `results`: …paid to you £12,570.00 Income tax on salary **-£14,552** → **£0.00**
- `results`: …Income tax on salary £0.00 Tax on dividends **£65,237** → **-£15,850.65**
- `results`: …Tax on dividends -£15,850.65 Annual take-home **£5,436** → **£67,570.81**
- `results`: …Annual take-home £67,570.81 Monthly take-home **£5,505** → **£5,630.90**
- `results`: …Monthly take-home £5,630.90 Effective rate 38.6% **£5,505** → **£6,807**
- `results`: …38.6% £6,807/year more Outside IR35 you keep **£459** → **£6,807**
- `results`: …Outside IR35 you keep £6,807 more per year ( **£559** → **£567**
- `results`: …take-home inside IR35, you'd need a day rate of **£59** → **£589**
- `results`: …you'd need a day rate of £589 &mdash; that's **(none)** → **£89**

## ir35-calculator {"dayRate":500,"days":220,"scotland":true,"plan":"plan2"}

- `results`: …(5.0%) -£5,500.00 Employer NI on the salary **-£14,925** → **-£12,978.26**
- `results`: …NI on the salary -£12,978.26 Taxable salary **£89,575** → **£91,521.74**
- `results`: …-£12,978.26 Taxable salary £91,521.74 Income tax **-£26,041** → **-£26,916.83**
- `results`: …£91,521.74 Income tax -£26,916.83 Employee NI **-£3,802** → **-£3,841.03**
- `results`: …-£26,916.83 Employee NI -£3,841.03 Student loan **-£5,417** → **-£5,592.31**
- `results`: …Student loan -£5,592.31 Annual take-home **£54,315** → **£55,171.57**
- `results`: …Annual take-home £55,171.57 Monthly take-home **£4,526** → **£4,597.63**
- `results`: …-£5,000.00 Less salary (personal allowance) **-£24,075** → **-£12,570.00**
- `results`: …-£12,570.00 Less employer NI on salary **£80,925** → **-£1,135.50**
- `results`: …on salary -£1,135.50 Profit for corporation tax **£12,570** → **£91,294.50**
- `results`: …for corporation tax £91,294.50 Corporation tax **£1,136** → **-£20,443.04**
- `results`: …Dividends (profit after corporation tax) **£67,220** → **£70,851.46**
- `results`: …corporation tax) £70,851.46 Salary paid to you **£0** → **£12,570.00**
- `results`: …paid to you £12,570.00 Income tax on salary **-£14,552** → **£0.00**
- `results`: …Income tax on salary £0.00 Tax on dividends **-£4,536** → **-£15,850.65**
- `results`: …£0.00 Tax on dividends -£15,850.65 Student loan **£60,701** → **-£4,863.28**
- `results`: …Student loan -£4,863.28 Annual take-home **£5,058** → **£62,707.53**
- `results`: …Annual take-home £62,707.53 Monthly take-home **£6,386** → **£5,225.63**
- `results`: …Monthly take-home £5,225.63 Effective rate 43.0% **£6,386** → **£7,536**
- `results`: …43.0% £7,536/year more Outside IR35 you keep **£532** → **£7,536**
- `results`: …Outside IR35 you keep £7,536 more per year ( **£606** → **£628**
- `results`: …take-home inside IR35, you'd need a day rate of **£106** → **£645**
- `results`: …you'd need a day rate of £645 &mdash; that's **(none)** → **£145**

## ir35-calculator {"dayRate":750,"days":220,"scotland":false,"plan":"none"}

- `results`: …(5.0%) -£8,250.00 Employer NI on the salary **-£22,763** → **-£19,793.48**
- `results`: …NI on the salary -£19,793.48 Taxable salary **£133,988** → **£136,956.52**
- `results`: …Taxable salary £136,956.52 Income tax **-£46,497** → **-£47,833.43**
- `results`: …£136,956.52 Income tax -£47,833.43 Employee NI **-£4,690** → **-£4,749.73**
- `results`: …Employee NI -£4,749.73 Annual take-home **£82,800** → **£84,373.36**
- `results`: …Annual take-home £84,373.36 Monthly take-home **£6,900** → **£7,031.11**
- `results`: …-£5,000.00 Less salary (personal allowance) **-£38,650** → **-£12,570.00**
- `results`: …-£12,570.00 Less employer NI on salary **£121,350** → **-£1,135.50**
- `results`: …on salary -£1,135.50 Profit for corporation tax **£12,570** → **£146,294.50**
- `results`: …for corporation tax £146,294.50 Corporation tax **£1,136** → **-£35,018.04**
- `results`: …Dividends (profit after corporation tax) **£107,645** → **£111,276.46**
- `results`: …corporation tax) £111,276.46 Salary paid to you **£0** → **£12,570.00**
- `results`: …paid to you £12,570.00 Income tax on salary **-£29,004** → **£0.00**
- `results`: …Income tax on salary £0.00 Tax on dividends **£91,210** → **-£30,302.58**
- `results`: …Tax on dividends -£30,302.58 Annual take-home **£7,601** → **£93,543.87**
- `results`: …Annual take-home £93,543.87 Monthly take-home **£8,411** → **£7,795.32**
- `results`: …Monthly take-home £7,795.32 Effective rate 43.3% **£8,411** → **£9,171**
- `results`: …43.3% £9,171/year more Outside IR35 you keep **£701** → **£9,171**
- `results`: …Outside IR35 you keep £9,171 more per year ( **£840** → **£764**
- `results`: …take-home inside IR35, you'd need a day rate of **£90** → **£846**
- `results`: …you'd need a day rate of £846 &mdash; that's **(none)** → **£96**

## ir35-calculator {"dayRate":750,"days":220,"scotland":false,"plan":"plan2"}

- `results`: …(5.0%) -£8,250.00 Employer NI on the salary **-£22,763** → **-£19,793.48**
- `results`: …NI on the salary -£19,793.48 Taxable salary **£133,988** → **£136,956.52**
- `results`: …Taxable salary £136,956.52 Income tax **-£46,497** → **-£47,833.43**
- `results`: …£136,956.52 Income tax -£47,833.43 Employee NI **-£4,690** → **-£4,749.73**
- `results`: …-£47,833.43 Employee NI -£4,749.73 Student loan **-£9,414** → **-£9,681.44**
- `results`: …Student loan -£9,681.44 Annual take-home **£73,386** → **£74,691.92**
- `results`: …Annual take-home £74,691.92 Monthly take-home **£6,115** → **£6,224.33**
- `results`: …-£5,000.00 Less salary (personal allowance) **-£38,650** → **-£12,570.00**
- `results`: …-£12,570.00 Less employer NI on salary **£121,350** → **-£1,135.50**
- `results`: …on salary -£1,135.50 Profit for corporation tax **£12,570** → **£146,294.50**
- `results`: …for corporation tax £146,294.50 Corporation tax **£1,136** → **-£35,018.04**
- `results`: …Dividends (profit after corporation tax) **£107,645** → **£111,276.46**
- `results`: …corporation tax) £111,276.46 Salary paid to you **£0** → **£12,570.00**
- `results`: …paid to you £12,570.00 Income tax on salary **-£29,004** → **£0.00**
- `results`: …Income tax on salary £0.00 Tax on dividends **-£8,175** → **-£30,302.58**
- `results`: …£0.00 Tax on dividends -£30,302.58 Student loan **£83,036** → **-£8,501.53**
- `results`: …Student loan -£8,501.53 Annual take-home **£6,920** → **£85,042.34**
- `results`: …Annual take-home £85,042.34 Monthly take-home **£9,650** → **£7,086.86**
- `results`: …Monthly take-home £7,086.86 Effective rate 48.5% **£9,650** → **£10,350**
- `results`: …48.5% £10,350/year more Outside IR35 you keep **£804** → **£10,350**
- `results`: …Outside IR35 you keep £10,350 more per year ( **£874** → **£863**
- `results`: …take-home inside IR35, you'd need a day rate of **£124** → **£880**
- `results`: …you'd need a day rate of £880 &mdash; that's **(none)** → **£130**

## ir35-calculator {"dayRate":750,"days":220,"scotland":true,"plan":"none"}

- `results`: …(5.0%) -£8,250.00 Employer NI on the salary **-£22,763** → **-£19,793.48**
- `results`: …NI on the salary -£19,793.48 Taxable salary **£133,988** → **£136,956.52**
- `results`: …Taxable salary £136,956.52 Income tax **-£51,948** → **-£53,373.48**
- `results`: …£136,956.52 Income tax -£53,373.48 Employee NI **-£4,690** → **-£4,749.73**
- `results`: …Employee NI -£4,749.73 Annual take-home **£77,349** → **£78,833.31**
- `results`: …Annual take-home £78,833.31 Monthly take-home **£6,446** → **£6,569.44**
- `results`: …-£5,000.00 Less salary (personal allowance) **-£38,650** → **-£12,570.00**
- `results`: …-£12,570.00 Less employer NI on salary **£121,350** → **-£1,135.50**
- `results`: …on salary -£1,135.50 Profit for corporation tax **£12,570** → **£146,294.50**
- `results`: …for corporation tax £146,294.50 Corporation tax **£1,136** → **-£35,018.04**
- `results`: …Dividends (profit after corporation tax) **£107,645** → **£111,276.46**
- `results`: …corporation tax) £111,276.46 Salary paid to you **£0** → **£12,570.00**
- `results`: …paid to you £12,570.00 Income tax on salary **-£29,004** → **£0.00**
- `results`: …Income tax on salary £0.00 Tax on dividends **£91,210** → **-£30,302.58**
- `results`: …Tax on dividends -£30,302.58 Annual take-home **£7,601** → **£93,543.87**
- `results`: …Annual take-home £93,543.87 Monthly take-home **£13,862** → **£7,795.32**
- `results`: …Monthly take-home £7,795.32 Effective rate 43.3% **£13,862** → **£14,711**
- `results`: …43.3% £14,711/year more Outside IR35 you keep **£1,155** → **£14,711**
- `results`: …Outside IR35 you keep £14,711 more per year ( **£907** → **£1,226**
- `results`: …take-home inside IR35, you'd need a day rate of **£157** → **£912**
- `results`: …you'd need a day rate of £912 &mdash; that's **(none)** → **£162**

## ir35-calculator {"dayRate":750,"days":220,"scotland":true,"plan":"plan2"}

- `results`: …(5.0%) -£8,250.00 Employer NI on the salary **-£22,763** → **-£19,793.48**
- `results`: …NI on the salary -£19,793.48 Taxable salary **£133,988** → **£136,956.52**
- `results`: …Taxable salary £136,956.52 Income tax **-£51,948** → **-£53,373.48**
- `results`: …£136,956.52 Income tax -£53,373.48 Employee NI **-£4,690** → **-£4,749.73**
- `results`: …-£53,373.48 Employee NI -£4,749.73 Student loan **-£9,414** → **-£9,681.44**
- `results`: …Student loan -£9,681.44 Annual take-home **£67,935** → **£69,151.87**
- `results`: …Annual take-home £69,151.87 Monthly take-home **£5,661** → **£5,762.66**
- `results`: …-£5,000.00 Less salary (personal allowance) **-£38,650** → **-£12,570.00**
- `results`: …-£12,570.00 Less employer NI on salary **£121,350** → **-£1,135.50**
- `results`: …on salary -£1,135.50 Profit for corporation tax **£12,570** → **£146,294.50**
- `results`: …for corporation tax £146,294.50 Corporation tax **£1,136** → **-£35,018.04**
- `results`: …Dividends (profit after corporation tax) **£107,645** → **£111,276.46**
- `results`: …corporation tax) £111,276.46 Salary paid to you **£0** → **£12,570.00**
- `results`: …paid to you £12,570.00 Income tax on salary **-£29,004** → **£0.00**
- `results`: …Income tax on salary £0.00 Tax on dividends **-£8,175** → **-£30,302.58**
- `results`: …£0.00 Tax on dividends -£30,302.58 Student loan **£83,036** → **-£8,501.53**
- `results`: …Student loan -£8,501.53 Annual take-home **£6,920** → **£85,042.34**
- `results`: …Annual take-home £85,042.34 Monthly take-home **£15,101** → **£7,086.86**
- `results`: …Monthly take-home £7,086.86 Effective rate 48.5% **£15,101** → **£15,890**
- `results`: …48.5% £15,890/year more Outside IR35 you keep **£1,258** → **£15,890**
- `results`: …Outside IR35 you keep £15,890 more per year ( **£958** → **£1,324**
- `results`: …take-home inside IR35, you'd need a day rate of **£208** → **£964**
- `results`: …you'd need a day rate of £964 &mdash; that's **(none)** → **£214**

## stamp-duty {"price":30000,"buyer":"additional","nation":"england","date":"after"}

- `results`: …Duty Land Tax (SDLT) **£1,500** → **£0**
- `results`: …Band breakdown Band Rate Taxable amount Tax **£1,500** → **£0**
- `results`: …Band Rate Taxable amount Tax £0 &ndash; **£8.77** → **£125,000**
- `results`: …Rate Taxable amount Tax £0 &ndash; £125,000 0% **£0** → **£30,000**
- `results`: …amount Tax £0 &ndash; £125,000 0% £30,000 **£125,000** → **£0**
- `results`: …Tax £0 &ndash; £125,000 0% £30,000 £0 Total: **£30,000** → **£0**
- `results`: …amount Tax £0 &ndash; £125,000 0% £30,000 **£0** → **(none)**
- `results`: …0% £30,000 £0 Additional property surcharge 5% **£30,000** → **(none)**
- `results`: …£0 Additional property surcharge 5% £30,000 **£1,500** → **(none)**
- `results`: …property surcharge 5% £30,000 £1,500 Total: **£1,500** → **(none)**

## stamp-duty {"price":39999,"buyer":"additional","nation":"england","date":"after"}

- `results`: …Duty Land Tax (SDLT) **£2,000** → **£0**
- `results`: …Band breakdown Band Rate Taxable amount Tax **£2,000** → **£0**
- `results`: …Band Rate Taxable amount Tax £0 &ndash; **£11.69** → **£125,000**
- `results`: …Rate Taxable amount Tax £0 &ndash; £125,000 0% **£0** → **£39,999**
- `results`: …amount Tax £0 &ndash; £125,000 0% £39,999 **£125,000** → **£0**
- `results`: …Tax £0 &ndash; £125,000 0% £39,999 £0 Total: **£39,999** → **£0**
- `results`: …amount Tax £0 &ndash; £125,000 0% £39,999 **£0** → **(none)**
- `results`: …0% £39,999 £0 Additional property surcharge 5% **£39,999** → **(none)**
- `results`: …£0 Additional property surcharge 5% £39,999 **£2,000** → **(none)**
- `results`: …property surcharge 5% £39,999 £2,000 Total: **£2,000** → **(none)**

