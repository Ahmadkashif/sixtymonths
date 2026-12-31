# Five cases worked by hand

These were worked on paper from the text of the rules on December 31, 2026, before the program was written. `tests/unit/paper.test.ts` holds the program to them. Every family is made up. No lawyer has checked them.

What the hand calculation takes for granted, and the program too:
- Balances are those at the start of the first month. Nothing earns interest and no price rises.
- **Monthly gap** = private cost of care + health premiums - the applicant's own income. Savings fall by the gap each month until Medicaid could pay.
- A gift counts as inside the look-back for the whole of the month in which it turns 60 months old.
- "Paid by month 2" means the papers for an annuity, gift or trust are signed in the month after the start.

## A. Florida, married, no gifts
Ruth is 82 and in a nursing home. Walter is 80 and at home. Start February 2027. Ruth's income is $1,850, Walter's $1,420. Care costs $11,200, her premium $180. They own a home worth $340,000 where Walter lives, a car, joint savings of $212,000, CDs of $88,000, and Walter's IRA of $61,000 that pays nothing out yet.

| Step | Rule | Working |
|---|---|---|
| Counted | 1640.0534, .0591, .0505.04 | Home out, one car out. 212,000 + 88,000 + 61,000 = **361,000** |
| Spouse's share | 1640.0205, A-9 | Florida takes off the whole 168,720, not half |
| Allowed | A-9 | Income 1,850 is over 1,213, so 2,000. 168,720 + 2,000 = 170,720 |
| Over by | | 361,000 - 170,720 = **190,280** |
| Monthly gap | | 11,200 + 180 - 1,850 = **9,530** |
| Spend down | 1640.0405 | 19 x 9,530 = 181,070. The other 9,210 goes in the 20th month. Eligible on any day counts for the month, so month 20, **September 2028**. Spent: 190,280 |
| Annuity for Walter | 1640.0609.03, A-14 | February's gap is paid. 190,280 - 9,530 = **180,750** buys the annuity in March. **March 2027**. Life expectancy of a man of 80 is 7.92 years, or 95 whole months, so 60 months passes. 180,750 / 60 = **3,012.50** a month |
| Allowance, spend down | 2640.0119 | Taxes and insurance 610 + utilities 445 = 1,055. Less 812 = 243. 2,705 + 243 = 2,948. Less 1,420 = **1,528** |
| Ruth pays, spend down | 2640.0117 | 1,850 - 160 - 1,528 - 180 is below zero, so **0** |
| Ruth pays, annuity | | Walter's income is now 4,432.50, over 2,948. No allowance. 1,850 - 160 - 180 = **1,510** |
| Trust | 1640.0608 | Signed March 2027, outside the look-back from April 2032. That is 62 months at 9,530 = 590,860. They have 190,280. **Not enough to wait** |

## B. Virginia, married, one gift
Harold is 79, admitted October 14, 2026. Joan is 76 and at home in Loudoun County. On October 1, 2026 they held $236,000. On February 1, 2027 they hold $203,500 in savings and a second car worth $4,500. The home and the first car don't count. Harold gave $30,000 to a daughter on May 9, 2024. His income is $2,640, hers $1,180. Care costs $12,400, his premium $230.

| Step | Rule | Working |
|---|---|---|
| Spouse's share | M1480.232 | Half of 236,000 = **118,000**. Between 33,744 and 168,720 |
| Over by | M1480.230 | 208,000 - 118,000 - 2,000 = **88,000** |
| Monthly gap | | 12,400 + 230 - 2,640 = **9,990** |
| Assets meet the limit | M1480.230 | Tested on the first moment of the month. 8 months = 79,920, 9 months = 89,910. **November 1, 2027** |
| Penalty | M1450.630 | Loudoun is Northern Virginia: 9,703. 30,000 - 3 x 9,703 = 891. 891 / (9,703 / 31) = 2.85, down to 2 days. **3 months and 2 days** |
| Medicaid could pay from | | **February 3, 2028** |
| Paid until then | | 12 x 9,990 + 2/29 x 9,990 = **120,568.97** |
| Annuity for Joan | M1450.520, App. 2 | February and March are paid, 19,980. 88,000 - 19,980 = **68,020**. Limit met April 1. Penalty to July 1 and 2 days: **July 3, 2027**. Over 60 months: 1,133.67 a month. A woman of 76 has 11.60 years |
| Allowance, spend down | M1480.410, .430 | 540 + 388 = 928. Less 811.50 = 116.50. 2,705 + 116.50 = 2,821.50. Less 1,180 = **1,641.50** |
| Harold pays | M1480.430 | 2,640 - 40 - 1,641.50 - 230 = **728.50** |
| With the annuity | | 2,821.50 - 2,313.67 = 507.83. 2,640 - 40 - 507.83 - 230 = **1,862.17** |

## C. Virginia, single, a home, income over the limit
Edna is 86, admitted November 20, 2026, from the city of Richmond. Income $3,420. Savings $64,000. A home worth $240,000 where nobody lives. Care costs $9,300, her premium $260. The home's Medicaid rate for her is $238 a day. Start February 2027.

| Step | Rule | Working |
|---|---|---|
| Income | M1460.700, .710 | 3,420 is over 3,087. Spenddown: 3,420 - 20 - 485.58 (Group II) = **2,914.42**. Medicaid rate 238 x 31 = 7,378. Met for the whole month |
| Home | M1460.530 | Left out for six months: December 1, 2026 to May 31, 2027. **Counts from June 1, 2027** |
| Monthly gap | | 9,300 + 260 - 3,420 = **6,140** |
| Spend down, home kept and not for sale | | Savings run out long after June 1, and the home counts. **No month meets the limit** |
| Spend down, home sold | | 64,000 + 240,000 - 2,000 = 302,000. 49 months = 300,860, 50 months = 307,000. **April 1, 2031** |
| Gift and annuity, home kept (row added after the first run) | M1460.530 | Filed April 1 with 49,720 over: annuity 4 x 6,140 = 24,560, gift 25,160, penalty 3 months 13 days, to July 14. The home counts from June 1, before the penalty ends. **No**. The program first gave July 14 here, and this case showed the mistake |
| Gift and annuity, home sold | M1450.520, .630 | February and March are paid: 302,000 - 12,280 = 289,720 on April 1. An annuity of 22 x 6,140 = **135,080** over 22 months. Gift **154,640**. 154,640 - 21 x 7,324 = 836. 836 / 236.26 = 3.5, down to 3 days. 21 months and 3 days: **January 4, 2029**. With 21 months the penalty would be 21.95 months, too long |
| Edna pays after | M1470 | 3,420 - 40 - 260 = **3,120** |

## D. Florida, single, two gifts, income over the limit
Luis is 78 and in a nursing home. Income $3,350. Savings $150,000. A home worth $300,000 that he intends to go back to. He gave $22,000 on March 3, 2022 and $18,000 on August 10, 2024. Care costs $10,900, his premium $200. Start February 2027.

| Step | Rule | Working |
|---|---|---|
| Income | 1840.0110 | 3,350 is over 3,087. A qualified income trust is needed |
| Home | 1640.0543.01, .0307.04 | Not counted. Worth less than 780,000 |
| Monthly gap | | 10,900 + 200 - 3,350 = **7,750** |
| Spend down | | 148,000 over. 19 x 7,750 = 147,250. The 20th month, September 2028 |
| Gifts then | 1640.0608 | 60 months back is September 2023. Only the 18,000 is inside |
| Penalty | 1640.0618 | 18,000 / 10,775 = 1.67053. 0.67053 x 30 = 20.1, up to 21 days. September 1, 2028 + 1 month + 21 days = **October 22, 2028** |
| Paid until then | | 20 x 7,750 + 21/31 x 7,750 = **160,250**. He has 150,000. **10,250 short** |
| Gift and annuity, filed in March 2027 | | The 22,000 is still inside. 10 months: Medicaid from December 2027 |
| Gift and annuity, filed in April 2027 | | The 22,000 is out. 148,000 - 15,500 = 132,500. Annuity 9 x 7,750 = **69,750**, gift **62,750**. (62,750 + 18,000) / 10,775 = 7.4942. 7 months and 14.8 days, up to 15. **November 16, 2027**. The month's wait is worth it |
| Luis pays after | 2640.0117 | 3,350 - 160 - 200 = **2,990** |

## E. Virginia, single, care four years away
Nora is 71 and well. Income $2,100. Savings $420,000. Start February 2027, care expected in February 2031 at $9,300 a month. No premium. She lives in Roanoke County.

| Step | Rule | Working |
|---|---|---|
| Trust signed | M1450.550 C, .630 | March 2027. Outside the look-back from **April 2032** |
| Care to pay before then | | February 2031 to March 2032 is 14 months. Gap 9,300 - 2,100 = 7,200. **100,800** kept back |
| Into the trust | | 420,000 - 2,000 - 100,800 = **317,200** |
| If she files early | M1450.630 | 317,200 / 7,324 = 43.3 months of penalty |
| Spend down instead | | 418,000 / 7,200 = 58.06, so 59 months from February 2031: **January 2036** |
