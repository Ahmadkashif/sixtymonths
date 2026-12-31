# Sixty Months

**No lawyer has checked this program or the rules in it.** It is a worksheet for attorneys. It is not legal advice, and it doesn't decide who gets Medicaid.

For elder law attorneys in Florida and Virginia. A parent needs a nursing home at $10,000 a month or more. Sixty Months lays out three legal routes to Medicaid side by side, each with the day Medicaid could begin, what is paid for care first, and what is left.

![A made-up couple: spend down, annuity and trust side by side](docs/screenshots/main.png)

Every step shows its sum and the section of the state's manual, with a link. Every figure shows its source and the last day it may be used. A plan can only start in a month whose figures we have read. For any other month the program gives no date. A plan that starts in 2027 can still show a date in 2028 or later. That date rests on 2027 figures, and the program says so beside it. It never says that someone will qualify, or which route to take.

All families in it are made up.

## What it covers

| | Covered | Left out |
|---|---|---|
| States | Florida, Virginia | All others |
| Months | Plans that start in 2027 | Any month whose figures we haven't read |
| Care | A nursing home, for one person, with or without a spouse at home | Care at home, assisted living, couples who both need care |
| Routes | Spend down; annuity for the spouse, or a part gift with an annuity; irrevocable trust | Others in the rules are listed with their section, not worked out |
| Money | Assets, income, gifts, the penalty, the spouse's share and allowance | Tax, interest, price rises, estate recovery, veterans' benefits |

**Virginia's 2027 figures come from a state document still marked draft** when we read it on December 31, 2026. The screen marks each one.

## Run it

```sh
npm ci
npm run dev          # http://127.0.0.1:5202
```

or `docker compose up --build`. The home page opens three sample cases with no account. `npm run seed` makes a sample workspace you can sign in to and prints its sign-in. Nothing in `.env.example` is needed on your own computer.

| Command | Does |
|---|---|
| `npm test` | Unit and API tests |
| `npm run test:e2e` | Whole journeys in a browser, at 1280 and 360 px, with axe on every page. First time: `npx playwright install chromium`, or set `PW_CHANNEL=chrome` to use your own Chrome |
| `npm run bench` | Compares the method with a simple short cut and writes `docs/BENCHMARK.md` |
| `npm run outbox` | Shows emails that were kept because no email account is set |
| `npm run backup` | Copies the database and files safely while running |
| `node tests/shots.mjs` | Takes the website's pictures of the product again, with the server running |

## How well it works

| | Sixty Months | Simple short cut |
|---|---:|---:|
| Worked examples in the two states' manuals, same answer | 22 of 22 | 7 of 22 |

**Read that with care.** We took our rules from the same manuals, so it shows that we understood them, and not what a caseworker decides. We found no public set of real decisions to test on.

We also worked five whole families on paper from the rules, before looking at the program's answer. The first run got one wrong, and it was fixed: [docs/PAPER-CASES.md](docs/PAPER-CASES.md).

The short cut is half the savings for the spouse, gifts divided by the monthly cost, and homes never counted. On 4,000 made-up families its spend-down date was within a month of ours for 55%, more than a month later for 35%, and for 10% it gave a date where the rules give none while the home is kept. The full account: [docs/BENCHMARK.md](docs/BENCHMARK.md).

## How it is built

- `src/engine` is plain TypeScript with no framework. `figures.ts` holds every amount with its source and last day, `assets.ts` says what counts and why, `penalty.ts` works out gifts, `life.ts` holds the states' life tables, and `routes.ts` lays out the routes.
- `src/product` is what a case holds, and the PDFs and spreadsheet.
- `src/server` is account, workspace and file code. `src/app` and `src/client` are the pages.
- Data is one SQLite file and a folder, both in `DATA_DIR`. Cases hold health and money details, so there are no public links to them.

To restore a backup, stop the app, put the backup's files into `DATA_DIR`, and start it.

**The figures need a reader.** They change in January, April, July and October: [docs/UPDATING-RULES.md](docs/UPDATING-RULES.md).

`src/app/privacy/page.tsx` and `src/app/terms/page.tsx` are drafts and **need a lawyer's review before launch**. What it is for and what it leaves out: [docs/PRODUCT.md](docs/PRODUCT.md). Data and font licenses: [DATA_LICENSES.md](DATA_LICENSES.md).

## Licence

Copyright (c) 2026 Ahmad Kashif. AGPL-3.0, see `LICENSE`: if you host a changed version for others, you must share your changes. Fonts, data and packages by others keep their own licences, listed in `DATA_LICENSES.md`.
