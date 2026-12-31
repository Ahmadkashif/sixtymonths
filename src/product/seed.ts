import type { Scoped } from "../server/scoped.ts";
import { answer, mark } from "./answer.ts";
import { addCase } from "./cases.ts";
import { type Doc, readDoc } from "./doc.ts";

/** A Florida couple with savings and a home. Every person here is made up. */
export const ruth = (): Doc => readDoc({
  name: "Sample: Ruth and Walter", ref: "SAMPLE-101", state: "FL", start: "2027-02", married: true, a: { name: "Ruth", sex: "f", age: 82, income: 1850 }, s: { name: "Walter", sex: "m", age: 80, income: 1420 },
  admitted: "2027-01-18", cost: 11200, premium: 180, shelter: 610, fees: { spend: 0, annuity: 0, trust: 0 },
  assets: [{ id: "home", kind: "home", name: "House on Sample Lane", value: 340000, owner: "both", lives: "spouse" }, { id: "car", kind: "car", name: "2021 sedan", value: 14000, year: 2021, owner: "both" }, { id: "sav", kind: "money", name: "Joint savings", value: 212000, owner: "both" }, { id: "cds", kind: "money", name: "Certificates of deposit", value: 88000 }, { id: "ira", kind: "retirement", name: "Walter's IRA", value: 61000, owner: "s" }],
  notes: "Made-up family. Walter wants to stay in the house. Ask what the IRA would pay each year if he started it.",
});
/** A Virginia couple with one gift inside the look-back, already checked by a made-up attorney. */
export const harold = (): Doc => { const d = readDoc({
  name: "Sample: Harold and Joan", ref: "SAMPLE-102", state: "VA", place: "Loudoun County", start: "2027-02", married: true, a: { name: "Harold", sex: "m", age: 79, income: 2640 }, s: { name: "Joan", sex: "f", age: 76, income: 1180 },
  admitted: "2026-10-14", held: 236000, cost: 12400, premium: 230, shelter: 540,
  assets: [{ id: "home", kind: "home", name: "House", value: 410000, owner: "both", lives: "spouse" }, { id: "car", kind: "car", name: "2020 wagon", value: 9000, year: 2020, owner: "both" }, { id: "truck", kind: "car", name: "2011 truck", value: 4500, year: 2011 }, { id: "sav", kind: "money", name: "Savings", value: 203500, owner: "both" }],
  gifts: [{ id: "g1", name: "Help with a daughter's house", date: "2024-05-09", value: 30000 }], notes: "Made-up family.",
  review: { by: "Lee Sample, attorney (made up)", on: "2026-12-30", note: "Admission date checked against the facility's letter." },
}); return { ...d, review: { ...d.review!, seen: mark(answer(d)) } }; };
/** A Florida man alone, with an old gift that is about to leave the look-back. */
export const luis = (): Doc => readDoc({
  name: "Sample: Luis", ref: "SAMPLE-103", state: "FL", start: "2027-02", a: { name: "Luis", sex: "m", age: 78, income: 3350 }, admitted: "2026-12-02", cost: 10900, premium: 200,
  assets: [{ id: "home", kind: "home", name: "House", value: 300000, back: true }, { id: "sav", kind: "money", name: "Savings", value: 150000 }],
  gifts: [{ id: "g1", name: "Truck for a grandson", date: "2022-03-03", value: 22000 }, { id: "g2", name: "Wedding gift", date: "2024-08-10", value: 18000 }], notes: "Made-up person.",
});
/** Fills a sample workspace. Used by "try it with sample data" and by `npm run seed`. */
export function seedSample({ data }: { id: string; data: Scoped }) { for (const d of [luis(), harold(), ruth()]) addCase(data, d); }
