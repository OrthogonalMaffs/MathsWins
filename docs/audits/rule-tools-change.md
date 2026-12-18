# Mileage, childcare vouchers and VAT: figures before and after Q54

Grid: `node scripts/tax-tools-baseline.js --set 3`. Mileage: 8,000 car miles, £5,000 of other expenses, simplified home working at 20, 60 and 120 hours a month, profits of £30,000, £52,000 and £80,000 (the old page's tax-rate choice set to match: 20% at £30,000, 40% above). Childcare: one child at £250 a week for 50 weeks, aged 3–4 or 5–11, at four sets of incomes. VAT: three yearly totals. Before: branch q/ir35-order (Q53). After: this branch. Compared with `--compare`.

| Tool | Grid points changed |
|---|---|
| mileage-expenses | 9 |
| childcare-costs | 8 (every point) |
| vat-threshold | 0 (spans only; no figure moved) |

## Mileage and expenses

Home working was a flat £312 a year; it is now 12 × the monthly flat rate for the hours (nothing under 25 hours, £216 at 60 hours, £312 at 101 hours or more, the one place the two agree). The tax saving was the expenses times one income tax rate and one Class 4 rate; it is now the tax and Class 4 NI at the profit less that at the profit less the expenses. At £52,000 the old page charged the whole £9,712 at 40% + 2%; £7,982 of it (all but the £1,730 above £50,270) is in the basic band.

| Profit | Hours a month | Total claimable | Income tax saved | Class 4 NI saved | Tax you save |
|---|---|---|---|---|---|
| £30,000 | 20 | £9,712.00 → £9,400.00 | £1,942.40 → £1,880.00 | £582.72 → £564.00 | £2,525.12 → £2,444.00 |
| £30,000 | 60 | £9,712.00 → £9,616.00 | £1,942.40 → £1,923.20 | £582.72 → £576.96 | £2,525.12 → £2,500.16 |
| £30,000 | 120 | £9,712.00 → £9,712.00 | £1,942.40 → £1,942.40 | £582.72 → £582.72 | £2,525.12 → £2,525.12 |
| £52,000 | 20 | £9,712.00 → £9,400.00 | £3,884.80 → £2,226.00 | £194.24 → £494.80 | £4,079.04 → £2,720.80 |
| £52,000 | 60 | £9,712.00 → £9,616.00 | £3,884.80 → £2,269.20 | £194.24 → £507.76 | £4,079.04 → £2,776.96 |
| £52,000 | 120 | £9,712.00 → £9,712.00 | £3,884.80 → £2,288.40 | £194.24 → £513.52 | £4,079.04 → £2,801.92 |
| £80,000 | 20 | £9,712.00 → £9,400.00 | £3,884.80 → £3,760.00 | £194.24 → £188.00 | £4,079.04 → £3,948.00 |
| £80,000 | 60 | £9,712.00 → £9,616.00 | £3,884.80 → £3,846.40 | £194.24 → £192.32 | £4,079.04 → £4,038.72 |
| £80,000 | 120 | £9,712.00 → £9,712.00 | £3,884.80 → £3,884.80 | £194.24 → £194.24 | £4,079.04 → £4,079.04 |


## Childcare costs, the voucher row

The voucher row was a typed £933 a parent, capped at 20% of the cost and ignoring free hours. Its saving is now the free hours plus the income tax and NI the vouchers save at each parent's income, with each parent's weekly limit by their band. Where a child has free hours the row now counts them, as the Tax-Free Childcare row does, so its saving rose; for a school-age child it is the tax and NI alone.

| Incomes | Child's age | Voucher row: you pay | Voucher row: saving |
|---|---|---|---|
| £35,000 | 3-4 | £11,567 → £5,999 | £933 → £6,501 |
| £35,000 | 5-11 | £11,567 → £11,699 | £933 → £801 |
| £60,000 and £130,000 | 3-4 | £10,634 → £5,577 | £1,866 → £6,923 |
| £60,000 and £130,000 | 5-11 | £10,634 → £11,277 | £1,866 → £1,223 |
| £35,000 and £35,000 | 3-4 | £10,634 → £5,198 | £1,866 → £7,302 |
| £35,000 and £35,000 | 5-11 | £10,634 → £10,898 | £1,866 → £1,602 |
| £110,000 | 3-4 | £11,567 → £5,897 | £933 → £6,603 |
| £110,000 | 5-11 | £11,567 → £11,597 | £933 → £903 |

## Every changed grid point (the comparison script's output)

The script pairs money figures by their position on the page; where a row was added or dropped the pairs after it are offset, so read the tables above for like-for-like figures.


## mileage-expenses {"profit":30000,"hours":20,"miles":8000,"other":5000}

- `results`: …claimable **£9,712.00** → **£9,400.00**
- `results`: …£9,400.00 Annual expense deductions Tax you save **£2,525.12** → **£2,444.00**
- `results`: …£2,444.00 Income tax + Class 4 NI Monthly saving **£210.43** → **£203.67**
- `results`: …office Under 25 hours a month: use actual costs **£6** → **£0.00**
- `results`: …£0.00 Other expenses Professional insurance **£312.00** → **£5,000.00**
- `results`: …Total other £5,000.00 Total claimable expenses **£5,000.00** → **£9,400.00**
- `results`: …expenses £9,400.00 Tax saving on a profit of **£9,712.00** → **£30,000**
- `results`: …saving on a profit of £30,000 Income tax saved **£1,942.40** → **£1,880.00**
- `results`: …Income tax saved £1,880.00 Class 4 NI saved **£582.72** → **£564.00**
- `results`: …£1,880.00 Class 4 NI saved £564.00 Total saved **£2,525.12** → **£2,444.00**
- `results`: …NI saved £564.00 Total saved £2,444.00 You'd pay **£2,525.12** → **£2,444.00**

## mileage-expenses {"profit":30000,"hours":60,"miles":8000,"other":5000}

- `results`: …claimable **£9,712.00** → **£9,616.00**
- `results`: …£9,616.00 Annual expense deductions Tax you save **£2,525.12** → **£2,500.16**
- `results`: …£2,500.16 Income tax + Class 4 NI Monthly saving **£210.43** → **£208.35**
- `results`: …Home office 60 hours a month: 12 months × **£6** → **£18**
- `results`: …Home office 60 hours a month: 12 months × £18 **£312.00** → **£216.00**
- `results`: …Total other £5,000.00 Total claimable expenses **£9,712.00** → **£9,616.00**
- `results`: …expenses £9,616.00 Tax saving on a profit of **£1,942.40** → **£30,000**
- `results`: …saving on a profit of £30,000 Income tax saved **£582.72** → **£1,923.20**
- `results`: …Income tax saved £1,923.20 Class 4 NI saved **£2,525.12** → **£576.96**
- `results`: …£1,923.20 Class 4 NI saved £576.96 Total saved **£2,525.12** → **£2,500.16**
- `results`: …NI saved £576.96 Total saved £2,500.16 You'd pay **(none)** → **£2,500.16**

## mileage-expenses {"profit":30000,"hours":120,"miles":8000,"other":5000}

- `results`: …Home office 120 hours a month: 12 months × **£6** → **£26**
- `results`: …expenses £9,712.00 Tax saving on a profit of **£1,942.40** → **£30,000**
- `results`: …saving on a profit of £30,000 Income tax saved **£582.72** → **£1,942.40**
- `results`: …Income tax saved £1,942.40 Class 4 NI saved **£2,525.12** → **£582.72**
- `results`: …NI saved £582.72 Total saved £2,525.12 You'd pay **(none)** → **£2,525.12**

## mileage-expenses {"profit":52000,"hours":20,"miles":8000,"other":5000}

- `results`: …claimable **£9,712.00** → **£9,400.00**
- `results`: …£9,400.00 Annual expense deductions Tax you save **£4,079.04** → **£2,720.80**
- `results`: …£2,720.80 Income tax + Class 4 NI Monthly saving **£339.92** → **£226.73**
- `results`: …office Under 25 hours a month: use actual costs **£6** → **£0.00**
- `results`: …£0.00 Other expenses Professional insurance **£312.00** → **£5,000.00**
- `results`: …Total other £5,000.00 Total claimable expenses **£5,000.00** → **£9,400.00**
- `results`: …expenses £9,400.00 Tax saving on a profit of **£9,712.00** → **£52,000**
- `results`: …saving on a profit of £52,000 Income tax saved **£3,884.80** → **£2,226.00**
- `results`: …Income tax saved £2,226.00 Class 4 NI saved **£194.24** → **£494.80**
- `results`: …£2,226.00 Class 4 NI saved £494.80 Total saved **£4,079.04** → **£2,720.80**
- `results`: …NI saved £494.80 Total saved £2,720.80 You'd pay **£4,079.04** → **£2,720.80**

## mileage-expenses {"profit":52000,"hours":60,"miles":8000,"other":5000}

- `results`: …claimable **£9,712.00** → **£9,616.00**
- `results`: …£9,616.00 Annual expense deductions Tax you save **£4,079.04** → **£2,776.96**
- `results`: …£2,776.96 Income tax + Class 4 NI Monthly saving **£339.92** → **£231.41**
- `results`: …Home office 60 hours a month: 12 months × **£6** → **£18**
- `results`: …Home office 60 hours a month: 12 months × £18 **£312.00** → **£216.00**
- `results`: …Total other £5,000.00 Total claimable expenses **£9,712.00** → **£9,616.00**
- `results`: …expenses £9,616.00 Tax saving on a profit of **£3,884.80** → **£52,000**
- `results`: …saving on a profit of £52,000 Income tax saved **£194.24** → **£2,269.20**
- `results`: …Income tax saved £2,269.20 Class 4 NI saved **£4,079.04** → **£507.76**
- `results`: …£2,269.20 Class 4 NI saved £507.76 Total saved **£4,079.04** → **£2,776.96**
- `results`: …NI saved £507.76 Total saved £2,776.96 You'd pay **(none)** → **£2,776.96**

## mileage-expenses {"profit":52000,"hours":120,"miles":8000,"other":5000}

- `results`: …£9,712.00 Annual expense deductions Tax you save **£4,079.04** → **£2,801.92**
- `results`: …£2,801.92 Income tax + Class 4 NI Monthly saving **£339.92** → **£233.49**
- `results`: …Home office 120 hours a month: 12 months × **£6** → **£26**
- `results`: …expenses £9,712.00 Tax saving on a profit of **£3,884.80** → **£52,000**
- `results`: …saving on a profit of £52,000 Income tax saved **£194.24** → **£2,288.40**
- `results`: …Income tax saved £2,288.40 Class 4 NI saved **£4,079.04** → **£513.52**
- `results`: …£2,288.40 Class 4 NI saved £513.52 Total saved **£4,079.04** → **£2,801.92**
- `results`: …NI saved £513.52 Total saved £2,801.92 You'd pay **(none)** → **£2,801.92**

## mileage-expenses {"profit":80000,"hours":20,"miles":8000,"other":5000}

- `results`: …claimable **£9,712.00** → **£9,400.00**
- `results`: …£9,400.00 Annual expense deductions Tax you save **£4,079.04** → **£3,948.00**
- `results`: …£3,948.00 Income tax + Class 4 NI Monthly saving **£339.92** → **£329.00**
- `results`: …office Under 25 hours a month: use actual costs **£6** → **£0.00**
- `results`: …£0.00 Other expenses Professional insurance **£312.00** → **£5,000.00**
- `results`: …Total other £5,000.00 Total claimable expenses **£5,000.00** → **£9,400.00**
- `results`: …expenses £9,400.00 Tax saving on a profit of **£9,712.00** → **£80,000**
- `results`: …saving on a profit of £80,000 Income tax saved **£3,884.80** → **£3,760.00**
- `results`: …Income tax saved £3,760.00 Class 4 NI saved **£194.24** → **£188.00**
- `results`: …£3,760.00 Class 4 NI saved £188.00 Total saved **£4,079.04** → **£3,948.00**
- `results`: …NI saved £188.00 Total saved £3,948.00 You'd pay **£4,079.04** → **£3,948.00**

## mileage-expenses {"profit":80000,"hours":60,"miles":8000,"other":5000}

- `results`: …claimable **£9,712.00** → **£9,616.00**
- `results`: …£9,616.00 Annual expense deductions Tax you save **£4,079.04** → **£4,038.72**
- `results`: …£4,038.72 Income tax + Class 4 NI Monthly saving **£339.92** → **£336.56**
- `results`: …Home office 60 hours a month: 12 months × **£6** → **£18**
- `results`: …Home office 60 hours a month: 12 months × £18 **£312.00** → **£216.00**
- `results`: …Total other £5,000.00 Total claimable expenses **£9,712.00** → **£9,616.00**
- `results`: …expenses £9,616.00 Tax saving on a profit of **£3,884.80** → **£80,000**
- `results`: …saving on a profit of £80,000 Income tax saved **£194.24** → **£3,846.40**
- `results`: …Income tax saved £3,846.40 Class 4 NI saved **£4,079.04** → **£192.32**
- `results`: …£3,846.40 Class 4 NI saved £192.32 Total saved **£4,079.04** → **£4,038.72**
- `results`: …NI saved £192.32 Total saved £4,038.72 You'd pay **(none)** → **£4,038.72**

## mileage-expenses {"profit":80000,"hours":120,"miles":8000,"other":5000}

- `results`: …Home office 120 hours a month: 12 months × **£6** → **£26**
- `results`: …expenses £9,712.00 Tax saving on a profit of **£3,884.80** → **£80,000**
- `results`: …saving on a profit of £80,000 Income tax saved **£194.24** → **£3,884.80**
- `results`: …Income tax saved £3,884.80 Class 4 NI saved **£4,079.04** → **£194.24**
- `results`: …NI saved £194.24 Total saved £4,079.04 You'd pay **(none)** → **£4,079.04**

## childcare-costs {"incomes":[35000],"age":"3-4","weekly":250}

- `results`: …£5,440 £7,060 Childcare vouchers* £12,500 **£11,567** → **£5,999**
- `results`: …£5,440 £7,060 Childcare vouchers* £12,500 £5,999 **£933** → **£6,501**
- `results`: …help £12,500 £1,875 £10,625 Childcare vouchers: **£15,000** → **£2,860.00**
- `results`: …vouchers: £2,860.00 a year in vouchers saves **£15,000** → **£800.80**
- `results`: …(from Sept 2025) 2 years 30 hrs/week ~ **£1,041.67** → **£15,000**
- `results`: …30 hrs/week ~£15,000/year 3-4 years 30 hrs/week ~ **£453.33** → **£15,000**
- `results`: …offer the full 30 hours. Your childcare costs **£588.33** → **£1,041.67**
- `results`: …With Tax-Free Childcare + free hours, you pay **£7,060** → **£453.33**
- `results`: …+ free hours, you pay £453.33/month That's **£7,060** → **£588.33**
- `results`: …That's £588.33/month back in your pocket &mdash; **£208,545** → **£7,060**
- `results`: …year. The compound effect If you invested the **(none)** → **£7,060**
- `results`: …(until your child turns 18), it would grow to **(none)** → **£208,545**

## childcare-costs {"incomes":[35000],"age":"5-11","weekly":250}

- `results`: …£10,500 £2,000 Childcare vouchers* £12,500 **£11,567** → **£11,699**
- `results`: …£2,000 Childcare vouchers* £12,500 £11,699 **£933** → **£801**
- `results`: …help £12,500 £1,875 £10,625 Childcare vouchers: **£15,000** → **£2,860.00**
- `results`: …vouchers: £2,860.00 a year in vouchers saves **£15,000** → **£800.80**
- `results`: …(from Sept 2025) 2 years 30 hrs/week ~ **£1,041.67** → **£15,000**
- `results`: …30 hrs/week ~£15,000/year 3-4 years 30 hrs/week ~ **£875.00** → **£15,000**
- `results`: …offer the full 30 hours. Your childcare costs **£166.67** → **£1,041.67**
- `results`: …£1,041.67/month With Tax-Free Childcare, you pay **£2,000** → **£875.00**
- `results`: …Tax-Free Childcare, you pay £875.00/month That's **£2,000** → **£166.67**
- `results`: …That's £166.67/month back in your pocket &mdash; **£59,078** → **£2,000**
- `results`: …year. The compound effect If you invested the **(none)** → **£2,000**
- `results`: …(until your child turns 18), it would grow to **(none)** → **£59,078**

## childcare-costs {"incomes":[60000,130000],"age":"3-4","weekly":250}

- `results`: …£5,440 £7,060 Childcare vouchers* £12,500 **£10,634** → **£5,577**
- `results`: …£5,440 £7,060 Childcare vouchers* £12,500 £5,577 **£1,866** → **£6,923**
- `results`: …help £12,500 £1,875 £10,625 Childcare vouchers: **£15,000** → **£2,756.00**
- `results`: …vouchers: £2,756.00 a year in vouchers saves **£15,000** → **£1,222.52**
- `results`: …(from Sept 2025) 2 years 30 hrs/week ~ **£1,041.67** → **£15,000**
- `results`: …30 hrs/week ~£15,000/year 3-4 years 30 hrs/week ~ **£453.33** → **£15,000**
- `results`: …offer the full 30 hours. Your childcare costs **£588.33** → **£1,041.67**
- `results`: …With Tax-Free Childcare + free hours, you pay **£7,060** → **£453.33**
- `results`: …+ free hours, you pay £453.33/month That's **£7,060** → **£588.33**
- `results`: …That's £588.33/month back in your pocket &mdash; **£208,545** → **£7,060**
- `results`: …year. The compound effect If you invested the **(none)** → **£7,060**
- `results`: …(until your child turns 18), it would grow to **(none)** → **£208,545**

## childcare-costs {"incomes":[60000,130000],"age":"5-11","weekly":250}

- `results`: …£10,500 £2,000 Childcare vouchers* £12,500 **£10,634** → **£11,277**
- `results`: …£2,000 Childcare vouchers* £12,500 £11,277 **£1,866** → **£1,223**
- `results`: …help £12,500 £1,875 £10,625 Childcare vouchers: **£15,000** → **£2,756.00**
- `results`: …vouchers: £2,756.00 a year in vouchers saves **£15,000** → **£1,222.52**
- `results`: …(from Sept 2025) 2 years 30 hrs/week ~ **£1,041.67** → **£15,000**
- `results`: …30 hrs/week ~£15,000/year 3-4 years 30 hrs/week ~ **£875.00** → **£15,000**
- `results`: …offer the full 30 hours. Your childcare costs **£166.67** → **£1,041.67**
- `results`: …£1,041.67/month With Tax-Free Childcare, you pay **£2,000** → **£875.00**
- `results`: …Tax-Free Childcare, you pay £875.00/month That's **£2,000** → **£166.67**
- `results`: …That's £166.67/month back in your pocket &mdash; **£59,078** → **£2,000**
- `results`: …year. The compound effect If you invested the **(none)** → **£2,000**
- `results`: …(until your child turns 18), it would grow to **(none)** → **£59,078**

## childcare-costs {"incomes":[35000,35000],"age":"3-4","weekly":250}

- `results`: …£5,440 £7,060 Childcare vouchers* £12,500 **£10,634** → **£5,198**
- `results`: …£5,440 £7,060 Childcare vouchers* £12,500 £5,198 **£1,866** → **£7,302**
- `results`: …help £12,500 £1,875 £10,625 Childcare vouchers: **£15,000** → **£5,720.00**
- `results`: …vouchers: £5,720.00 a year in vouchers saves **£15,000** → **£1,601.60**
- `results`: …(from Sept 2025) 2 years 30 hrs/week ~ **£1,041.67** → **£15,000**
- `results`: …30 hrs/week ~£15,000/year 3-4 years 30 hrs/week ~ **£453.33** → **£15,000**
- `results`: …offer the full 30 hours. Your childcare costs **£588.33** → **£1,041.67**
- `results`: …With Tax-Free Childcare + free hours, you pay **£7,060** → **£453.33**
- `results`: …+ free hours, you pay £453.33/month That's **£7,060** → **£588.33**
- `results`: …That's £588.33/month back in your pocket &mdash; **£208,545** → **£7,060**
- `results`: …year. The compound effect If you invested the **(none)** → **£7,060**
- `results`: …(until your child turns 18), it would grow to **(none)** → **£208,545**

## childcare-costs {"incomes":[35000,35000],"age":"5-11","weekly":250}

- `results`: …£10,500 £2,000 Childcare vouchers* £12,500 **£10,634** → **£10,898**
- `results`: …£2,000 Childcare vouchers* £12,500 £10,898 **£1,866** → **£1,602**
- `results`: …help £12,500 £1,875 £10,625 Childcare vouchers: **£15,000** → **£5,720.00**
- `results`: …vouchers: £5,720.00 a year in vouchers saves **£15,000** → **£1,601.60**
- `results`: …(from Sept 2025) 2 years 30 hrs/week ~ **£1,041.67** → **£15,000**
- `results`: …30 hrs/week ~£15,000/year 3-4 years 30 hrs/week ~ **£875.00** → **£15,000**
- `results`: …offer the full 30 hours. Your childcare costs **£166.67** → **£1,041.67**
- `results`: …£1,041.67/month With Tax-Free Childcare, you pay **£2,000** → **£875.00**
- `results`: …Tax-Free Childcare, you pay £875.00/month That's **£2,000** → **£166.67**
- `results`: …That's £166.67/month back in your pocket &mdash; **£59,078** → **£2,000**
- `results`: …year. The compound effect If you invested the **(none)** → **£2,000**
- `results`: …(until your child turns 18), it would grow to **(none)** → **£59,078**

## childcare-costs {"incomes":[110000],"age":"3-4","weekly":250}

- `results`: …£5,440 £7,060 Childcare vouchers* £12,500 **£11,567** → **£5,897**
- `results`: …£5,440 £7,060 Childcare vouchers* £12,500 £5,897 **£933** → **£6,603**
- `results`: …help £12,500 £1,875 £10,625 Childcare vouchers: **£15,000** → **£1,456.00**
- `results`: …vouchers: £1,456.00 a year in vouchers saves **£15,000** → **£902.72**
- `results`: …(from Sept 2025) 2 years 30 hrs/week ~ **£1,041.67** → **£15,000**
- `results`: …30 hrs/week ~£15,000/year 3-4 years 30 hrs/week ~ **£453.33** → **£15,000**
- `results`: …offer the full 30 hours. Your childcare costs **£588.33** → **£1,041.67**
- `results`: …With Tax-Free Childcare + free hours, you pay **£7,060** → **£453.33**
- `results`: …+ free hours, you pay £453.33/month That's **£7,060** → **£588.33**
- `results`: …That's £588.33/month back in your pocket &mdash; **£208,545** → **£7,060**
- `results`: …year. The compound effect If you invested the **(none)** → **£7,060**
- `results`: …(until your child turns 18), it would grow to **(none)** → **£208,545**

## childcare-costs {"incomes":[110000],"age":"5-11","weekly":250}

- `results`: …£10,500 £2,000 Childcare vouchers* £12,500 **£11,567** → **£11,597**
- `results`: …£2,000 Childcare vouchers* £12,500 £11,597 **£933** → **£903**
- `results`: …help £12,500 £1,875 £10,625 Childcare vouchers: **£15,000** → **£1,456.00**
- `results`: …vouchers: £1,456.00 a year in vouchers saves **£15,000** → **£902.72**
- `results`: …(from Sept 2025) 2 years 30 hrs/week ~ **£1,041.67** → **£15,000**
- `results`: …30 hrs/week ~£15,000/year 3-4 years 30 hrs/week ~ **£875.00** → **£15,000**
- `results`: …offer the full 30 hours. Your childcare costs **£166.67** → **£1,041.67**
- `results`: …£1,041.67/month With Tax-Free Childcare, you pay **£2,000** → **£875.00**
- `results`: …Tax-Free Childcare, you pay £875.00/month That's **£2,000** → **£166.67**
- `results`: …That's £166.67/month back in your pocket &mdash; **£59,078** → **£2,000**
- `results`: …year. The compound effect If you invested the **(none)** → **£2,000**
- `results`: …(until your child turns 18), it would grow to **(none)** → **£59,078**

