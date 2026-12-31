# Keeping the figures current

Every dollar figure is one line in `src/engine/figures.ts`: state, kind, amount, first day, last day, source and the place in it. The website, the case screen and the papers all read that file. When a last day passes, the figure is no longer used and the program gives no date for later months.

## When to look

| When | What changes |
|---|---|
| December, for January 1 | Florida: Appendix A-9. Virginia: the January transmittal. Income limit, most and least a spouse may keep, home equity, highest allowance, penalty divisor |
| March, for April 1 | Florida's income line for the higher asset limit |
| June, for July 1 | Monthly maintenance needs and shelter standard, both states. Virginia's medically needy limits |
| September, for October 1 | Utility amounts, both states |
| Any time | A changed chapter. Compare its date with the one in `sources` |

**Next dates: March 31, June 30, September 30 and December 31, 2027.**

## How

1. Open the source yourself. Never copy a figure from a newsletter, a calculator or memory.
2. Add a new line beside the old one. Don't change the old line: saved cases use it.
3. If the source gives no last day, set one no more than a year ahead and mark it `ours`.
4. If the state's copy is a draft, mark it `draft`. The page shows that.
5. If a rule changed, and not only a number, work a case on paper first and add it to `docs/PAPER-CASES.md` and the tests.
6. Run `npm test` and `npm run bench`, and have a second person read the new lines against the source.

A changed figure takes the check off every case that used it, so the attorney sees it.

A firm can't wait for us? An owner can type a new figure in under Figures, with its source. It counts for that firm only.

## Still to confirm

- **Virginia's January 2027 transmittal, DMAS-41, was marked "draft"** when we read it. Read the final one.
- That draft lists utility amounts of $375 and $476. The manual says $388 and $493 from October 2026, and we use the manual's.
- Virginia prints no last day for its penalty divisors, dated January 2025. We stop using them on December 31, 2027.

## Adding a state

Read its whole long-term care chapter first: what counts, the spouse's share, the penalty and how a part month is handled, the income test, the home, annuities. States differ on each. Then the figures, then two cases on paper, then the code.

We could not read these states' rules with our tools, because the site refused or did not answer: **Texas, Ohio, Georgia, Washington, Pennsylvania and South Carolina.** Someone can download their manuals by hand. North Carolina's manual opened, and we have not read it.
