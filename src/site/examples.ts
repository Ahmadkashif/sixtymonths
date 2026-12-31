/** Worked examples printed in the two states' own manuals, with the state's answer. Old examples use the figures of their own year. */
import { compare, countAssets, type Figure, type Kind, lifeLeft, monthOf, penaltyFor, type State, viewGifts } from "../engine/index.ts";
import { asset, base, gift } from "./blank.ts";
import { simple } from "./simple.ts";

const old = (state: State, l: Partial<Record<Kind, number>>): Figure[] => Object.entries(l).map(([kind, value]) => ({ state, kind: kind as Kind, value, from: "2027-01-01", to: "2027-12-31", source: null, where: "The example's own year", firm: { source: "Example", by: "Example", on: "" } }));
const money = (value: number) => [asset("money", "All counted assets", value, { owner: "both" })];
export type Example = { state: State; at: string; about: string; answer: string; ours: () => string; simple: () => string };
const m = (p: { months: number; days: number }) => `${p.months} months ${p.days} days`;
/** Virginia, married: spousal share, and what is left over it. */
const couple = (held: number, now: number, max: number, min: number) => { const r = compare(base({ state: "VA", place: "", married: true, held, assets: money(now), cost: 9000 }), old("VA", { shareMax: max, shareMin: min })); return { share: r.share, left: now - r.share, ok: r.excess === 0 }; };
const said = (left: number) => `${left} left, ${left <= 2000 ? "within" : "over"} the limit`;
const pay = (o: { needs: number; shelter: number; std: number; util: number; pna: number; spouse: number; income: number; premium?: number; max?: number }) => {
  const r = compare(base({ state: "VA", married: true, a: { name: "", sex: "m", age: 80, income: o.income }, s: { name: "", sex: "f", age: 78, income: o.spouse }, shelter: o.shelter, premium: o.premium ?? 0, cost: 9000, held: 0, assets: money(1000) }),
    old("VA", { needs: o.needs, shelter: o.std, utility: o.util, pna: o.pna, needsMax: o.max ?? 9999, incomeLimit: 9999 })).routes[0].after;
  return `allowance ${r.allowance}, pays ${r.pays}`;
};
const inside = (given: string, filed: string) => (monthOf(filed) < viewGifts("VA", [gift(given, 50000)])[0].clear ? "inside" : "outside");
const sound = (state: State, sex: "m" | "f", age: number, years: number) => (years <= lifeLeft(state, sex, age) ? "sound" : "not sound");
const homeFrom = (admitted: string) => { const x = countAssets(base({ state: "VA", start: admitted.slice(0, 7), admitted, assets: [asset("home", "Home", 100000)] }))[0].from!; return `counts from ${Math.floor(x / 12)}-${(x % 12) + 1}`; };

export const examples: Example[] = [
  { state: "VA", at: "M1450.630, Example 19", about: "A gift of $48,294 with a monthly cost of $6,422", answer: "7 months 16 days", ours: () => m(penaltyFor("VA", 48294, 6422)), simple: () => m(simple.penalty(48294, 6422)) },
  { state: "FL", at: "Appendix A-8, step 16 on", about: "A penalty with a part month of 0.7", answer: "0 months 21 days", ours: () => m(penaltyFor("FL", 7542.5, 10775)), simple: () => m(simple.penalty(7542.5, 10775)) },
  { state: "VA", at: "M1450.640, Example 21", about: "Half of a $40,000 transfer is paid back", answer: "20000", ours: () => String(viewGifts("VA", [gift("2026-10-10", 40000, { got: 20000 })])[0].lost), simple: () => "40000" },
  { state: "VA", at: "M1450.640, Example 20", about: "A $46,404 transfer is paid back in full", answer: "0", ours: () => String(viewGifts("VA", [gift("2026-10-10", 46404, { got: 47000 })])[0].lost), simple: () => "46404" },
  { state: "VA", at: "M1450.610, Example 13a", about: "A home assessed at $200,000 sold for $125,000", answer: "75000", ours: () => String(viewGifts("VA", [gift("2026-10-10", 200000, { got: 125000 })])[0].lost), simple: () => "75000" },
  { state: "VA", at: "M1450.610, Example 13b", about: "A home assessed at $100,000 sold for $70,000, loan paid at closing", answer: "30000", ours: () => String(viewGifts("VA", [gift("2026-07-10", 100000, { got: 70000 })])[0].lost), simple: () => "30000" },
  { state: "VA", at: "M1450.610, Example 11", about: "A transfer on May 30, 1996, filed on February 15, 1998", answer: "inside", ours: () => inside("1996-05-30", "1998-02"), simple: () => "inside" },
  { state: "VA", at: "M1450.520, Example 2", about: "A ten-year annuity for a man of 65", answer: "sound", ours: () => sound("VA", "m", 65, 10), simple: () => "sound" },
  { state: "VA", at: "M1450.520, Example 3", about: "A ten-year annuity for a man of 80", answer: "not sound", ours: () => sound("VA", "m", 80, 10), simple: () => "sound" },
  { state: "FL", at: "1640.0609.03, Example 1", about: "A ten-year annuity at 65", answer: "sound", ours: () => sound("FL", "m", 65, 10), simple: () => "sound" },
  { state: "FL", at: "1640.0609.03, Example 2", about: "A ten-year annuity at 80", answer: "not sound", ours: () => sound("FL", "m", 80, 10), simple: () => "sound" },
  { state: "FL", at: "1640.0514, Example", about: "A burial fund of $3,500", answer: "1000", ours: () => String(countAssets(base({ assets: [asset("burialFund", "Burial account", 3500)] }))[0].counted), simple: () => "3500" },
  { state: "VA", at: "M1460.530, Example 1", about: "A home left on June 20, 1998", answer: "counts from 1999-1", ours: () => homeFrom("1998-06-20"), simple: () => "never counts" },
  { state: "VA", at: "M1460.530, Example 2", about: "A home left on January 20, 1999", answer: "counts from 1999-8", ours: () => homeFrom("1999-01-20"), simple: () => "never counts" },
  { state: "VA", at: "M1460.710, Example 4", about: "Income of $2,800 with a limit of $457.63 and a rate of $100 a day", answer: "2322.37 owed, met",
    ours: () => { const n = compare(base({ state: "VA", place: "Hampton", a: { name: "", sex: "m", age: 60, income: 2800 }, rate: 100, assets: money(1000), cost: 9000 }), old("VA", { incomeLimit: 2199, mn3: 457.63 })); return n.notes.some((x) => x.text.includes("$2,322.37") && x.level === "note") && n.income.ok ? "2322.37 owed, met" : "wrong"; }, simple: () => "over the income limit" },
  { state: "VA", at: "M1480.210, Example 2", about: "A couple with $131,000 at admission", answer: "65500", ours: () => String(couple(131000, 131000, 79020, 15804).share), simple: () => String(simple.share(131000, 79020)) },
  { state: "VA", at: "M1480.232, Example 4", about: "$130,000 at admission, $67,000 when they apply", answer: said(2000), ours: () => said(couple(130000, 67000, 79020, 15804).left), simple: () => said(67000 - simple.share(67000, 79020)) },
  { state: "VA", at: "M1480.232, Example 5", about: "$150,000 at admission, $80,000 when they apply", answer: said(5000), ours: () => said(couple(150000, 80000, 76740, 16152).left), simple: () => said(80000 - simple.share(80000, 76740)) },
  { state: "VA", at: "M1480.233, Example 8", about: "$200,000 at admission, $96,000 when they apply, most allowed $80,760", answer: said(15240), ours: () => said(couple(200000, 96000, 80760, 16152).left), simple: () => said(96000 - simple.share(96000, 80760)) },
  { state: "VA", at: "M1480.241, Example 9", about: "$50,000 at admission", answer: "25000", ours: () => String(couple(50000, 26500, 104400, 20880).share), simple: () => String(simple.share(26500, 104400)) },
  { state: "VA", at: "M1480.430, Example 22", about: "Spouse with $900 a month and $502 for the house, applicant with $700", answer: "allowance 670, pays 0", ours: () => pay({ needs: 1383, shelter: 502, std: 415, util: 168, pna: 30, spouse: 900, income: 700 }), simple: () => { const a = simple.allowance(1383, 900); return `allowance ${a}, pays ${simple.pays(700, 30, a)}`; } },
  { state: "VA", at: "M1480.450, Example 26", about: "Spouse with $500 a month, applicant with $1,935 and premiums of $120.50", answer: "allowance 906.25, pays 878.25", ours: () => pay({ needs: 1406.25, shelter: 0, std: 422, util: 168, pna: 30, spouse: 500, income: 1935, premium: 120.5 }), simple: () => { const a = simple.allowance(1406.25, 500); return `allowance ${a}, pays ${simple.pays(1935, 30, a)}`; } },
];
