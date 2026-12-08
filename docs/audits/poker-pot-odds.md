# Poker pot-odds audit (P0)

Audited 8 Dec 2026 against `academy/poker/index.html` as it stands on `main`. Nothing was changed; this file is the only output.

## What was checked

`calcPotOdds(pot, toCall)` (line 483) returns `toCall ÷ (pot + toCall)` and a ratio of `pot : toCall`. It has one caller, `loadSc()` (line 5668), which passes each card scenario's stored `pot` and `bet`. The correct required equity is the call divided by everything in the pot after the call: `call ÷ (money already in, including the opponent's bet + call)`.

## How the scenarios were counted

The page's main script was parsed with a JavaScript parser (acorn), not read by eye. Every `SCENARIOS.<set> = [...]` assignment was found in the syntax tree, each element evaluated as the browser would (the last of any duplicate key wins), and those with `bet > 0` counted. Nothing else in the script assigns to or pushes into `SCENARIOS`.

| Set | Scenarios | Format | With `bet > 0` |
|---|---|---|---|
| p1 | 20 | cards | 14 |
| p3 | 15 | cards | 8 |
| p4 | 19 | cards | 11 |
| p11, p12 | 25 each | question and typed answer | 0 |
| p13, p14, p15, p16, p17 | 20 each | question and typed answer | 0 |
| p18, p19, p20, p21 | 15 each | question and typed answer | 0 |
| **Total** | | | **33** |

Sets p11–p21 hold `question`, `answer` and `explanation` only. They have no `pot` or `bet` field, never reach `calcPotOdds`, and show no Pot Odds figure. p5–p10 have no scenarios. p2 is excluded by the contract.

## Summary

| Set | Rows | Answer flips | Figure wrong, answer stands | Figure already right | Answer unclear | Convention: excludes / includes / unclear |
|---|---|---|---|---|---|---|
| p1 | 14 | 0 | 14 | 0 | 0 | 11 / 0 / 3 |
| p3 | 8 | 0 | 6 | 2 | 0 | 3 / 3 / 2 |
| p4 | 11 | 0 | 8 | 1 | 2 | 10 / 1 / 0 |
| **All** | **33** | **0** | **28** | **3** | **2** | **24 / 4 / 5** |

- **No answer flips.** There are no "yes" rows.
- **30 of 33 displayed figures are wrong** (28 where the answer stands, plus the 2 unclear rows). The typical error is large: 40% shown where 28.6% is correct.
- **None of the 33 scenarios has an `equity` or `potOddsNeeded` field.** Those fields exist only in p2. So in the audited sets the damage is the figure on the felt and three pieces of prose, not stored answers.

### Findings that change the shape of the fix

1. **Adding the bet inside `calcPotOdds` would break four scenarios.** p3[6], p3[10], p3[14] and p4[16] store a pot that already includes the bet. For three of them the page is right today and would become wrong. The data uses two conventions, so the function cannot be made right for all rows on its own.
2. **Three re-raise scenarios need more than pot + bet + call.** p1[7], p1[12] and p1[16] store pot 15 and bet 30 for "raised to 10, re-raised to 30". The first raise of 10 is in neither field, so the corrected formula gives 40.0% where 35.3% is correct. p3[12] has the same shape with a stored pot of 30 that matches nothing in its setup.
3. **In five scenarios the hero is in a blind, so the call is smaller than the stored `bet`** (p1[12], p1[16], p1[19], p3[9], p3[10]). Only p3[10] states the call (5); the page shows To Call 10 for it. The blind sizes are never stated, and p3[10]'s "posted 5 as BB" does not fit blinds totalling 15.
4. **Prose with the same mistake:** p4[4] why ("40/100 = 40%") and p4[9] why ("120/300 = 40%"). p4[9]'s plain text says "2.5:1", which is correct and contradicts its own why.
5. **Prose that is right while the page figure beside it is wrong:** p1[19] ("~3:1 requiring 25%" against 40% (1.5:1) shown) and p3[10] ("5:1 … ~17%" against 29% (2.5:1) shown).

A fix that holds for every row needs one stored convention (for example: `pot` = everything in the middle before the hero acts, and a separate amount to call), with the function and the data moved to it together.

## Duplicate keys (from the parse)

Every object literal inside every `SCENARIOS` set, p2 included, was checked in the syntax tree. Seven duplicate keys in four objects:

| Object | Line | Key | First value | Second value (the one the browser uses) | Effect |
|---|---|---|---|---|---|
| p2[1] | 724 | `correct` | `'call'` | `'fold'` | The marked answer is fold |
| p2[2] | 731 | `correct` | `'call'` | `'fold'` | The marked answer is fold |
| p2[5] | 751 | `outs` | `'4 gutshot outs (any 3 or 8... wait, open-ended: any 3 or 8)'` | `'8 open-ended outs'` | Drafting note overwritten; harmless |
| p2[5] | 751 | `outsEquity` | `'16'` | `'16'` | Same value; harmless |
| p4[16] | 1169 | `pot` | `80` | `190` | Page shows Pot 190 |
| p4[16] | 1169 | `bet` | `0` | `60` | Page shows To Call 60; this is why p4[16] is in the table |
| p4[16] | 1172 | `correct` | `'fold'` | `'fold'` | Same value; harmless |

The contract named one object in p2. There are two with a duplicate `correct` (p2[1] and p2[2]), and p4[16] is outside p2.

## The table

Conventions: **excludes** = the setup text gives a pot and the bet is on top of it ("bets 40 into 80"). **excludes (inferred)** = the setup gives no pot figure; the stored 15 is the blinds alone, with the raise on top. **includes** / **includes (inferred)** = the stored pot already contains the bet. **unclear** = the stored figures cannot be matched to the setup without a guess (noted per row); the correct figure shown is the best reading and is marked in the note.

"Changes the answer": **yes** only if the scenario's stated equity is on the other side of the corrected price. **no** if it is on the same side, or the answer does not depend on the price (a raise, a fold of a hand with no equity, a call the cheaper price only supports). **unclear** if a fold rests on an unquantified read and the price falls a long way.

"Page shows" uses the page's own rounding. No scenario has a stored equity; "stated equity" is what its text says.

| Scenario | Line | Pot | Bet | Convention | Page shows | Correct required equity (ratio) | Stated equity | Stated answer | Changes the answer? | Note |
|---|---|---|---|---|---|---|---|---|---|---|
| p1[1] | 592 | 15 | 10 | excludes (inferred) | 40% (1.5:1) | 10 ÷ (15+10+10) = 28.6% (2.5:1) | none | fold | no | Fold is on hand strength, not price. |
| p1[2] | 594 | 15 | 10 | excludes (inferred) | 40% (1.5:1) | 10 ÷ (15+10+10) = 28.6% (2.5:1) | ~46% vs raising range | raise | no | Answer is raise. |
| p1[4] | 598 | 15 | 10 | excludes (inferred) | 40% (1.5:1) | 10 ÷ (15+10+10) = 28.6% (2.5:1) | none | fold | no | Fold is on domination, not price. |
| p1[5] | 600 | 15 | 10 | excludes (inferred) | 40% (1.5:1) | 10 ÷ (15+10+10) = 28.6% (2.5:1) | ~57% | raise | no | Answer is raise. |
| p1[7] | 604 | 15 | 30 | excludes (inferred) | 67% (0.5:1) | 30 ÷ (15+10+30+30) = 35.3% (1.8:1) | ~18% | fold | no | 18% is below 35.3%. Stored pot also omits the first raise of 10, so pot + bet + call (40.0%) is still wrong here. |
| p1[8] | 606 | 15 | 10 | excludes (inferred) | 40% (1.5:1) | 10 ÷ (15+10+10) = 28.6% (2.5:1) | none | raise | no | Answer is raise. |
| p1[10] | 610 | 15 | 10 | excludes (inferred) | 40% (1.5:1) | 10 ÷ (15+10+10) = 28.6% (2.5:1) | ~48% | raise | no | Answer is raise. |
| p1[12] | 614 | 15 | 30 | unclear | 67% (0.5:1) | 30 ÷ (15+10+30+30) = 35.3% (1.8:1) | ~40–46% | raise | no | Hero is in the big blind, so the real call is under 30; blind size not stated. Stored pot omits the first raise. Figure shown is wrong on any reading. |
| p1[13] | 616 | 15 | 10 | excludes | 40% (1.5:1) | 10 ÷ (15+10+10) = 28.6% (2.5:1) | none (set ~12%, needs implied odds ~8:1) | call | no | Setup says "The pot is 25"; the page shows Pot 15. Call rests on implied odds. |
| p1[14] | 618 | 15 | 10 | excludes (inferred) | 40% (1.5:1) | 10 ÷ (15+10+10) = 28.6% (2.5:1) | none | fold | no | Raise size not in the setup. Fold is on hand strength. |
| p1[15] | 620 | 15 | 10 | excludes (inferred) | 40% (1.5:1) | 10 ÷ (15+10+10) = 28.6% (2.5:1) | none | fold | no | Raise size not in the setup. Fold is on position and stack depth. |
| p1[16] | 622 | 15 | 30 | unclear | 67% (0.5:1) | 30 ÷ (15+10+30+30) = 35.3% (1.8:1) | ~82% | raise | no | Hero is in the small blind, so the real call is under 30. Stored pot omits the first raise. Answer is raise. |
| p1[18] | 626 | 15 | 10 | excludes (inferred) | 40% (1.5:1) | 10 ÷ (15+10+10) = 28.6% (2.5:1) | none | raise | no | Answer is raise. |
| p1[19] | 628 | 15 | 10 | unclear | 40% (1.5:1) | 10 ÷ (15+10+10) = 28.6% (2.5:1) | ~32% | fold | no | Hero is in the big blind; the text says "~3:1 requiring 25%", the page shows 40% (1.5:1). The fold is argued on playability, with equity above the price on every reading. |
| p3[5] | 945 | 15 | 10 | excludes (inferred) | 40% (1.5:1) | 10 ÷ (15+10+10) = 28.6% (2.5:1) | none | raise | no | Answer is raise. |
| p3[6] | 950 | 25 | 10 | includes (inferred) | 29% (2.5:1) | 10 ÷ (25+10) = 28.6% (2.5:1) | none | raise | no | Stored pot 25 = blinds 15 + the raise 10. The page figure is already correct. |
| p3[7] | 955 | 15 | 10 | excludes (inferred) | 40% (1.5:1) | 10 ÷ (15+10+10) = 28.6% (2.5:1) | none | call | no | Call is on playability in position. |
| p3[9] | 965 | 15 | 10 | unclear | 40% (1.5:1) | 10 ÷ (15+10+10) = 28.6% (2.5:1) | none | raise | no | Hero is in the small blind, so the real call is under 10. Answer is raise. |
| p3[10] | 970 | 25 | 10 | includes | 29% (2.5:1) | 5 ÷ (25+5) = 16.7% (5:1) | ~37% | call | no | Text: pot 25 includes the raise, call is 5, "5:1 … ~17%" (correct). Stored bet is 10, so the page shows To Call 10 and 29% (2.5:1). "Posted 5 as BB" does not fit blinds totalling 15. |
| p3[11] | 975 | 15 | 10 | excludes (inferred) | 40% (1.5:1) | 10 ÷ (15+10+10) = 28.6% (2.5:1) | ~48% | raise | no | Answer is raise. |
| p3[12] | 980 | 30 | 30 | unclear | 50% (1:1) | 30 ÷ (15+10+30+30) = 35.3% (1.8:1) | ~32% | fold | no | Stored pot 30 matches neither the blinds (15) nor the money in (55). 32% is below 35.3%, and below 33.3% on pot + bet + call; the fold stands by about 3 points. |
| p3[14] | 990 | 25 | 10 | includes (inferred) | 29% (2.5:1) | 10 ÷ (25+10) = 28.6% (2.5:1) | none (set ~12%, needs implied odds ~8:1) | call | no | Stored pot 25 = blinds 15 + the raise 10. The page figure is already correct. |
| p4[3] | 1095 | 80 | 40 | excludes | 33% (2:1) | 40 ÷ (80+40+40) = 25.0% (3:1) | none | raise | no | Answer is raise. |
| p4[4] | 1100 | 60 | 40 | excludes | 40% (1.5:1) | 40 ÷ (60+40+40) = 28.6% (2.5:1) | 16% (4 outs × 4) | fold | no | Text says "Pot odds: 40/100 = 40%" (the same mistake). 16% is below 28.6%. |
| p4[5] | 1105 | 80 | 60 | excludes | 43% (1.3:1) | 60 ÷ (80+60+60) = 30.0% (2.3:1) | none | call | no | A cheaper price only supports the call. |
| p4[6] | 1111 | 120 | 80 | excludes | 40% (1.5:1) | 80 ÷ (120+80+80) = 28.6% (2.5:1) | none | call | no | A cheaper price only supports the call. |
| p4[7] | 1116 | 100 | 75 | excludes | 43% (1.3:1) | 75 ÷ (100+75+75) = 30.0% (2.3:1) | none | fold | unclear | Fold rests on a read ("they very likely have a Jack") with no number. The price falls from 43% to 30%; whether the fold survives depends on how often they have the Jack. |
| p4[8] | 1122 | 200 | 150 | excludes | 43% (1.3:1) | 150 ÷ (200+150+150) = 30.0% (2.3:1) | none | fold | unclear | Fold rests on a read ("they have a flush") with no number. The price falls from 43% to 30%. |
| p4[9] | 1127 | 180 | 120 | excludes | 40% (1.5:1) | 120 ÷ (180+120+120) = 28.6% (2.5:1) | none ("bluff often enough") | call | no | Why says "120/300 = 40% … right 40% of the time" (the same mistake); Plain says "2.5:1" (correct, = 28.6%). The two contradict. A cheaper price only supports the call. |
| p4[13] | 1149 | 90 | 45 | excludes | 33% (2:1) | 45 ÷ (90+45+45) = 25.0% (3:1) | none | fold | no | Fold is on hand strength (two outs). |
| p4[16] | 1167 | 190 | 60 | includes | 24% (3.2:1) | 60 ÷ (80+30+90+60) = 23.1% (3.3:1) | none | fold | no | Duplicate keys: pot 80 then 190, bet 0 then 60. Text: 80 + 30 + raise to 90 = 200 in, 60 to call. Stored pot 190 is 10 short. The page figure is right to within a point, so the correction changes nothing. |
| p4[17] | 1174 | 120 | 60 | excludes | 33% (2:1) | 60 ÷ (120+60+60) = 25.0% (3:1) | none | raise | no | Answer is raise. |
| p4[18] | 1179 | 200 | 100 | excludes | 33% (2:1) | 100 ÷ (200+100+100) = 25.0% (3:1) | none | call | no | A cheaper price only supports the call. |

## Seen while auditing, outside this contract

Reported, not fixed and not investigated further.

- **Other pot-odds formulas exist, in tools, not scenario sets.** `TOOLS.p15` (line 4078, `B / (P + 2B)`) and `TOOLS.p17` (line 4506, `betFrac / (1 + 2·betFrac)`) compute pot odds themselves and are correct. No scenario set uses them, so STOP IF was not triggered; the course currently shows the wrong formula in Modules 1–4 and the right one in Modules 15 and 17.
- **Question-format sets (p11–p21) carry pot-odds arithmetic in prose**, which this contract does not cover. The ones read in passing are correct (p12[11]: 7 ÷ 16.5 = 42.4%; p15[7]: 2/7 = 28.6%; p21[6]: 49 ÷ 100.5 = 48.8%). They were not audited line by line.
- **Tutorials were not audited.** `TUTORIALS.p4` and others may teach the same formula as the function.
- **p1[7]:** the hero is "under the gun" yet faces a raise and a re-raise, which cannot happen (under the gun acts first). Its "about 18%" equity for 88 against QQ+ and AK looks low: 88 is about 19% against the overpairs but about 54% against AK, which puts the range figure near 35%, level with the corrected price of 35.3%. Worth Jon's check before this scenario is kept; the fold could be marginal rather than clear.
- **p4[18]:** the text says an opponent "would need two" sevens for quads and "can't have quads". With 7-7-7 on the board, one seven makes quads. The call still stands.
- **p1 and p3 setups say "raised to 10"** over blinds that total 15, and p3[10] says the big blind posted 5. The stakes are never stated consistently.
