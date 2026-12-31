/** Small questions about a case. Kept apart from the checks in doc.ts, so a web page can use them without loading those. */
import type { Facts } from "../engine/index.ts";
import type { Doc } from "./doc.ts";
/** The facts without the review, for telling whether a review still stands. */
export const factsOf = ({ review: _r, notes: _n, name: _m, ref: _f, ...facts }: Doc): Facts => facts;
/** What the routes can't do without, and what is probably forgotten. */
export function missing(d: Doc): string[] {
  return [!d.assets.length && "what the family owns", !d.cost && "the private monthly cost of care", !d.admitted && "the first day in the nursing home, or the day you expect it", !d.a.income && "the applicant's monthly income", d.married && !d.s.income && "the spouse's monthly income"].filter((x): x is string => !!x);
}
/** Without these there is nothing to compare yet. An income of zero is possible, so it is only a reminder. */
export const ready = (d: Doc) => d.assets.length > 0 && d.cost > 0 && !!d.admitted;
export const nameA = (d: Doc) => d.a.name || "The applicant";
export const nameS = (d: Doc) => d.s.name || "The spouse";
