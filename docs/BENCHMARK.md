# Benchmark

Run it with `npm run bench`. Last run 2026-12-31.

"The simple way" is a short cut that we wrote for comparison, not another company's product (`src/site/simple.ts`): half of today's savings for the spouse, up to the most allowed; homes and cars never counted; every gift in the last 60 months divided by the monthly cost and rounded to one decimal; application in the first month the savings are low enough.

## 1. The states' own worked examples

22 examples printed in the Florida and Virginia manuals, each run with the figures of its own year.

| State | Example | What it asks | The manual's answer | Ours | Simple way |
|---|---|---|---|---|---|
| VA | M1450.630, Example 19 | A gift of $48,294 with a monthly cost of $6,422 | 7 months 16 days | same | **different** |
| FL | Appendix A-8, step 16 on | A penalty with a part month of 0.7 | 0 months 21 days | same | same |
| VA | M1450.640, Example 21 | Half of a $40,000 transfer is paid back | $20,000 | same | **different** |
| VA | M1450.640, Example 20 | A $46,404 transfer is paid back in full | $0 | same | **different** |
| VA | M1450.610, Example 13a | A home assessed at $200,000 sold for $125,000 | $75,000 | same | same |
| VA | M1450.610, Example 13b | A home assessed at $100,000 sold for $70,000, loan paid at closing | $30,000 | same | same |
| VA | M1450.610, Example 11 | A transfer on May 30, 1996, filed on February 15, 1998 | Inside | same | same |
| VA | M1450.520, Example 2 | A ten-year annuity for a man of 65 | Sound | same | same |
| VA | M1450.520, Example 3 | A ten-year annuity for a man of 80 | Not sound | same | **different** |
| FL | 1640.0609.03, Example 1 | A ten-year annuity at 65 | Sound | same | same |
| FL | 1640.0609.03, Example 2 | A ten-year annuity at 80 | Not sound | same | **different** |
| FL | 1640.0514, Example | A burial fund of $3,500 | $1,000 | same | **different** |
| VA | M1460.530, Example 1 | A home left on June 20, 1998 | Counts from January 1999 | same | **different** |
| VA | M1460.530, Example 2 | A home left on January 20, 1999 | Counts from August 1999 | same | **different** |
| VA | M1460.710, Example 4 | Income of $2,800 with a limit of $457.63 and a rate of $100 a day | $2,322.37 owed, met | same | **different** |
| VA | M1480.210, Example 2 | A couple with $131,000 at admission | $65,500 | same | same |
| VA | M1480.232, Example 4 | $130,000 at admission, $67,000 when they apply | $2,000 left, within the limit | same | **different** |
| VA | M1480.232, Example 5 | $150,000 at admission, $80,000 when they apply | $5,000 left, over the limit | same | **different** |
| VA | M1480.233, Example 8 | $200,000 at admission, $96,000 when they apply, most allowed $80,760 | $15,240 left, over the limit | same | **different** |
| VA | M1480.241, Example 9 | $50,000 at admission | $25,000 | same | **different** |
| VA | M1480.430, Example 22 | Spouse with $900 a month and $502 for the house, applicant with $700 | Allowance $670 pays $0 | same | **different** |
| VA | M1480.450, Example 26 | Spouse with $500 a month, applicant with $1,935 and premiums of $120.50 | Allowance $906.25, pays $878.25 | same | **different** |
| **Same, of 22** | | | | **22** | **7** |

**Read this with care.** We read our rules from the same manuals, so this shows that we understood them. It is not an independent check, and it does not show what a caseworker decides. We found no public set of real decisions with the facts behind them.

## 2. Five families worked out by hand first

The working is in [PAPER-CASES.md](PAPER-CASES.md). The first run got one of the five wrong (case C: a date after the home had begun to count). It was fixed, and the five are tests now.

| Case | Family | Spend down, our day | Months to it | Simple way, months |
|---|---|---|---|---|
| A | Ruth and Walter, Florida | September 1, 2028 | 19.0 | 20.0 |
| B | Harold and Joan, Virginia | February 3, 2028 | 12.1 | 13.1 |
| C | Edna, Virginia, home listed for sale | January 1, 2028 | 11.0 | 11.0 |
| D | Luis, Florida | October 22, 2028 | 20.7 | 23.7 |
| E | Nora, Virginia, care four years ahead | January 1, 2036 | 107.0 | 107.0 |

## 3. How often the short cut goes wrong

4,000 made-up families, half in each state, all already in care. This compares two methods with each other. Our figure is not known to be right just because it differs, and the mix of families is ours, not a sample of real ones.

| The simple way's spend-down date is | Share of families |
|---|---|
| Within a month of ours | 54.8% |
| More than a month later | 34.8% |
| More than a month sooner | 0.0% |
| A date, where the rules give none while the home is kept | 10.4% |

- Where both give a date, the middle difference is 1.0 months, and one family in ten is off by 5.6 months or more.
- In 168 of the 1,595 families with a gift that matters, waiting to file until a gift leaves the look-back gives an earlier day than filing at once. The simple way never sees that.
