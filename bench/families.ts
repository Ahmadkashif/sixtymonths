/** The five made-up families of docs/PAPER-CASES.md. */
import type { Asset } from "../src/engine/index.ts";
import { asset, base, gift } from "../src/site/blank.ts";
export { asset, base, gift };
export const ruth = () => base({ married: true, a: { name: "Ruth", sex: "f", age: 82, income: 1850 }, s: { name: "Walter", sex: "m", age: 80, income: 1420 }, cost: 11200, premium: 180, shelter: 610,
  assets: [asset("home", "Home", 340000, { owner: "both", lives: "spouse" }), asset("car", "Car", 14000, { year: 2021 }), asset("money", "Savings", 212000, { owner: "both" }), asset("money", "CDs", 88000), asset("retirement", "Walter's IRA", 61000, { owner: "s" })] });
export const harold = () => base({ state: "VA", place: "Loudoun County", married: true, a: { name: "Harold", sex: "m", age: 79, income: 2640 }, s: { name: "Joan", sex: "f", age: 76, income: 1180 }, admitted: "2026-10-14", held: 236000, cost: 12400, premium: 230, shelter: 540,
  assets: [asset("home", "Home", 410000, { owner: "both", lives: "spouse" }), asset("car", "Car", 9000, { owner: "both" }), asset("car", "Truck", 4500), asset("money", "Savings", 203500, { owner: "both" })], gifts: [gift("2024-05-09", 30000)] });
export const edna = (plan: Asset["plan"] = "keep") => base({ state: "VA", place: "Richmond (city)", a: { name: "Edna", sex: "f", age: 86, income: 3420 }, admitted: "2026-11-20", cost: 9300, premium: 260, rate: 238,
  assets: [asset("home", "Home", 240000, { plan }), asset("money", "Savings", 64000)] });
export const luis = () => base({ a: { name: "Luis", sex: "m", age: 78, income: 3350 }, cost: 10900, premium: 200, assets: [asset("home", "Home", 300000, { back: true }), asset("money", "Savings", 150000)], gifts: [gift("2022-03-03", 22000), gift("2024-08-10", 18000)] });
export const nora = () => base({ state: "VA", place: "Roanoke County", a: { name: "Nora", sex: "f", age: 71, income: 2100 }, admitted: "2031-02-01", cost: 9300, assets: [asset("money", "Savings", 420000)] });
