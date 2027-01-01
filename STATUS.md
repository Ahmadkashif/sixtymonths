# Status

Sixty Months, first version. Checked January 1, 2027. Port 5202.

**No lawyer has checked the rules, the wording or the papers.**

## Acceptance criteria

| # | Criterion (full text in `docs/PRODUCT.md`) | State | Proof |
|---|---|---|---|
| 1 | Sign-up to a printed worksheet without help | Met | `tests/e2e/journey.spec.ts`, laptop and 360 px. No attorney has tried it yet |
| 2 | Sample cases show the days worked by hand | Met | Browser test, `tests/unit/paper.test.ts` |
| 3 | Five families by hand agree, to the dollar and the day | Met | `docs/PAPER-CASES.md`, `tests/unit/paper.test.ts`. The first run got one wrong and was fixed |
| 4 | The manuals' worked examples come out the same | Met | 22 of 22, `tests/unit/official.test.ts` |
| 5 | Every figure has a source, a date and a last day. No plan starts after it, and a route that runs past it says so | Met | `tests/unit/product.test.ts` |
| 6 | A month with no figures gives no date. An owner can add one | Met | Browser test, `tests/api/cases.test.ts` |
| 7 | Every step has its sum, section and link | Met | Browser test, `tests/unit/product.test.ts` |
| 8 | Never says someone will qualify, or what to do | Met | `tests/unit/product.test.ts` reads every paper of every sample for such words. A person should read them too |
| 9 | "Draft" until a named attorney checks. A change takes it away | Met | Browser test, `tests/api/cases.test.ts` |
| 10 | Correct, undo one step at a time, history in words | Met | Browser test, `tests/api/cases.test.ts` |
| 11 | Isolation, and no public links | Met | `tests/api/isolation.test.ts` calls every route as another office. `tests/api/share.test.ts` |
| 12 | axe WCAG 2.1 AA, 360 px, keyboard | Met | Browser tests visit every page and every tab at both sizes |
| 13 | When savings run out before the day, the route, the case list, the filing line and the family's sheet say how much is missing and from which month | Met | Browser test, `tests/unit/product.test.ts`, which also follows the money apart from the engine for 120 made-up families |

## Measured

On January 1, 2027, from a clean copy after `npm ci`:

- 141 unit and API tests pass. 22 browser runs pass (11 journeys, laptop and 360 px phone). In this run each workspace had its own time zone, and `npm ci` was not run again.
- Lighthouse on a phone profile: home page performance 95, 99 and 98; How it works 97. Accessibility, best practices and search 100 on both.
- Home page: 247 KB before pictures.
- `docker compose up --build` starts, answers its health check, opens the sample and prints a worksheet.
- `npm audit`: no known problems.
- The method: `docs/BENCHMARK.md`. 22 of 22 worked examples, against 7 for a simple short cut.

## Not done, and limits

- **The examples come from the manuals we took the rules from.** They show that we understood the text. We found no public set of real decisions.
- **Two states and one year.** Florida and Virginia, plans starting in 2027. Some figures end on March 31, June 30 and September 30, 2027, and someone must read the new ones: `docs/UPDATING-RULES.md`.
- **Virginia's January 2027 figures come from a document marked draft,** and its utility amounts differ from the manual's.
- **Later months use today's figures.** When a route runs past a figure's last day, it says so beside the date and on the family's sheet.
- **No interest, tax, price rises or living costs,** so a real family's savings will move differently.
- **A page left open during this update can't mark a case as checked.** The case goes back to "Draft, not checked" and no message says why. Reload the page, then mark it again. Other changes made on that page are saved.
- Care at home, assisted living, couples who both need care, estate recovery and veterans' benefits are left out.
- Email, Stripe and the contact address are off until the owner sets them. Without them, mail waits in the outbox and the site offers only the free trial.

## Needed from the owner

See the end of `docs/MARKET.md`. Before launch: an elder law attorney in each state, a lawyer for `src/app/privacy/page.tsx` and `src/app/terms/page.tsx`, a trademark search for the name, and a person to read the manuals four times a year.
