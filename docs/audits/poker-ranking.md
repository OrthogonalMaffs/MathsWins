# Poker: the 169-hand ranking, checked exactly (9 Dec 2026)

## Why
`RANKING` in `assets/poker-engine.js` decides what "top N%" means in the tools for Modules 11, 12 and 21 and in Module 21's lesson. It was built on 8 Dec 2026 from a simulation (300,000 deals a hand) and had not been checked against anything independent.

## Method
`poker-ranking/rank.c` counts, for each of the 169 starting hands, its exact equity against one random hand: all 2,598,960 boards, and for each board all 990 opposing hands that share no card. It was written separately from the site's engine and shares no code with it.

Checks on the program itself:
- `./rank cats` gives the known counts of seven-card hands exactly (straight flush 41,584; four of a kind 224,848; full house 3,473,184; flush 4,047,644; straight 6,180,020; three of a kind 6,461,620; two pair 31,433,400; pair 58,627,800; high card 23,294,460).
- Weighted by combinations, the 169 equities average 50.0000%, as they must.
- Aces 85.2037% and three-two offsuit 32.3032%.

The figures are in `scripts/data/poker-preflop-equity.js`; the order is `poker-ranking/order.txt`.

## What it found
- The simulated list was close but not exact: 65 of 169 positions differed, none by more than three places, and no two hands in the wrong order were more than 0.36 of a percentage point apart. Thirty neighbouring pairs were the wrong way round (for example AKo above AJs: 65.32% v 65.39%).
- "Top N%" changed for 25 of the 100 whole percentages, by one to three hands each. "Top 20%" did not change (276 combinations). "Top 40%" lost J7s: 536 combinations, not 540.
- No exact ties.

## Module 21's figures, recomputed (`poker-ranking/ranges.c`)
| Figure | Was (simulated) | Now | How |
|---|---|---|---|
| A9o v top 40% | 55.1% | 55.0% (54.99) | exact |
| KJo v top 40% | 51.5% | 51.4% (51.40) | exact |
| 55 v top 40% | 52.7% | 52.8% (52.77) | exact |
| QTs v top 40% | 46.8% | 46.6% (46.56) | exact |
| Folds, caller QQ+ and AK | 97.7% | 97.7% (97.68) | exact count |
| Folds, caller top 20% | 80.2% | 80.2% (80.18) | exact count |
| Shover's equity when called, QQ+ and AK | 27.2% | 27.2% (27.23) | 40 million deals |
| Shover's equity when called, top 20% | 43.3% | 43.3% (43.35) | 40 million deals |

No verdict changes: A9, KJ and 55 still call, QTs still folds, and the bully still makes +0.94 against the waiter and −0.08 against the caller. The ace-nine call is worth +6.28 big blinds, not +6.38.

## To run it again
```
gcc -O2 -o rank rank.c && ./rank cats
seq 0 47 | xargs -P 2 -I{} sh -c './rank {} > o{}.txt'      # about 6 minutes on 2 cores
cat o*.txt | awk '{w[$1]+=$2; t[$1]+=$3} END {for (k in w) printf "%s %.6f\n", k, 100*w[k]/t[k]}' | sort -k2 -nr
```
