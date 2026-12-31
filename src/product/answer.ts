/** The comparison in words, the same on the screen and on paper. It says what the figures give, never what a family should do. */
import { compare, type Figure, longDay, monthName, type Result, type Route, usd } from "../engine/index.ts";
import type { Doc } from "./doc.ts";
import { factsOf } from "./facts.ts";
import { count } from "./words.ts";

export type Answer = Result & { d: Doc };
export const answer = (d: Doc, firm: Figure[] = []): Answer => ({ ...compare(factsOf(d), firm), d });
/** The dates and sums an attorney checked, in a short line that can be compared later. */
export const mark = (a: Answer) => (a.blocked.length ? a.blocked.join("|") : a.routes.map((r) => (r.ok ? `${r.pay}/${r.paid}/${r.kept}/${r.short}` : "none")).join("|")).slice(0, 400);
/** Checked, and nothing has moved since. */
export const checkedStill = (a: Answer) => !!a.d.review && a.d.review.seen === mark(a);
export const waits = (r: Route) => { const m = Math.round(r.wait); return r.wait === 0 ? "from the start" : m < 1 ? "within the first month" : m < 24 ? count(m, "month") : `${(r.wait / 12).toFixed(1)} years`; };
export const whole = (n: number) => usd(Math.round(n));
/** Savings that run out before the day, in one sentence. Empty when they last. Every place that shows the day or the sum uses it. */
export const gapSays = (start: number, r: Pick<Route, "short" | "dry" | "paid">) => (r.short > 0 ? `Savings run out in ${monthName(start + r.dry)}. They pay ${whole(r.paid - r.short)}, and ${whole(r.short)} of care is not covered. Somebody else would have to pay it.` : "");
/** Warnings that change what a route's date or sums mean, in plain words. */
export const warnings = (r: Pick<Route, "notes">) => r.notes.flatMap((n) => (n.plain ? [n.plain] : []));
/** One line that names a route's result. */
export const oneLine = (r: Route) => (r.ok ? `${r.name}: Medicaid could begin ${longDay(r.pay)}, with ${whole(r.paid)} of care to pay first.${r.short > 0 ? ` ${whole(r.short)} of that is not covered by savings.` : ""}` : `${r.name}: no date. ${r.why}`);
/** The short facts under each date. */
export function points(a: Answer, r: Route): [string, string][] {
  const out: [string, string][] = [...(r.short > 0 ? [["Care to pay before that day", whole(r.paid)], ["Paid from savings", whole(r.paid - r.short)], ["Not covered by savings", `${whole(r.short)}, from ${monthName(a.start + r.dry)}`]] as [string, string][] : [["Paid for care before that day", whole(r.paid)]] as [string, string][]), [a.d.married ? "Left for the couple on that day" : "Left on that day", whole(r.kept)]];
  if (r.annuity && a.d.married) out.push(["Annuity bought for the spouse", `${whole(r.annuity.price)}, back as ${usd(r.annuity.monthly)} a month for ${r.annuity.term} months`]);
  if (r.annuity && !a.d.married) out.push(["Of that, given away", whole(r.gift!)], ["Annuity that pays for the penalty months", `${whole(r.annuity.price)} over ${count(r.annuity.term, "month")}`]);
  if (r.trust) out.push(["Of that, in the trust", whole(r.trust.amount)], ["Kept out to pay for care", whole(r.trust.heldBack)]);
  if (r.penalty.value) out.push(["Penalty for gifts", `${[r.penalty.months && count(r.penalty.months, "month"), r.penalty.days && count(r.penalty.days, "day")].filter(Boolean).join(" and ")}, on ${whole(r.penalty.value)}`]);
  if (a.d.married) out.push(["Spouse's income after that", r.after.spouse === null ? "Not worked out. See the figures" : `${usd(r.after.spouse)} a month`]);
  out.push(["Applicant pays the home after that", r.after.pays === null ? "Not worked out. See the figures" : `${usd(r.after.pays)} a month`]);
  if (r.fees) out.push(["Attorney's fee, taken off", whole(r.fees)]);
  return out;
}
export const headline = (a: Answer) => (a.excess > 0 ? `${whole(a.excess)} over the limit` : "Already within the asset limit");
/** Papers to gather, from what is in the case. */
export function papersToBring(a: Answer): { head: string; items: string[] }[] {
  const d = a.d, from = monthName(a.start - 60), of = (k: string[]) => d.assets.filter((x) => k.includes(x.kind)).map((x) => x.name);
  const each = (l: string[], f: (n: string) => string) => l.map(f);
  return [
    { head: "Money and property", items: [...each(of(["money", "burialFund"]), (n) => `${n}: every statement from ${from} to today`), ...each(of(["retirement"]), (n) => `${n}: latest statement, and the payment schedule if it pays out`), ...each(of(["home", "land"]), (n) => `${n}: deed, latest tax assessment and any loan balance`), ...each(of(["car"]), (n) => `${n}: title and what is owed on it`), ...each(of(["life"]), (n) => `${n}: the policy, with its face value and today's cash value`), ...each(of(["burialContract"]), (n) => `${n}: the signed contract`), ...each(of(["other"]), (n) => `${n}: papers that show its value`), "Any account closed since then, with where the money went"] },
    { head: `Gifts and sales since ${from}`, items: d.gifts.length ? d.gifts.map((g) => `${g.name}, ${longDay(g.date)}, ${usd(g.value)}: check, transfer or deed, and anything that came back`) : [`A list of every gift, loan or sale under value since ${from}, or a note that there were none`] },
    { head: "Income", items: ["This year's Social Security letter", "Pension and annuity statements", ...(d.married ? ["The same for the spouse at home"] : []), "Health insurance bills, with the monthly premium"] },
    { head: "Care", items: ["The nursing home's private rate and its Medicaid rate", "The date of admission, or of the first 30 days in a row in care", ...(d.married ? ["Rent or mortgage, property tax, home insurance and condo fee of the spouse at home"] : [])] },
    { head: "Papers signed before", items: ["Powers of attorney, wills and trusts", "Marriage certificate, or a spouse's death certificate"] },
  ];
}
