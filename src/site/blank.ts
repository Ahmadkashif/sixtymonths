/** Blank facts for one made-up case, filled in by the examples and the tests. */
import type { Asset, AssetKind, Facts, Gift } from "../engine/index.ts";
export const asset = (kind: AssetKind, name: string, value: number, more: Partial<Asset> = {}): Asset =>
  ({ id: name.toLowerCase().replace(/\W+/g, "-"), kind, name, value, debt: 0, owner: "a", lives: "none", plan: "keep", back: false, year: 0, special: false, pays: false, cash: true, face: 0, fixed: true, earns: false, treat: "rule", why: "", ...more });
export const gift = (date: string, value: number, more: Partial<Gift> = {}): Gift => ({ id: `g${date}`, name: "Gift", date, value, got: 0, exempt: "", ...more });
export const base = (more: Partial<Facts> = {}): Facts => ({
  state: "FL", place: "", start: "2027-02", married: false, a: { name: "A", sex: "f", age: 80, income: 2000 }, s: { name: "S", sex: "m", age: 78, income: 0 },
  admitted: "2027-01-10", cost: 10000, premium: 0, rate: 0, held: null, assets: [], gifts: [], shelter: 0, utilities: true, large: false, buys: [], sign: 1, term: 60, fees: { spend: 0, annuity: 0, trust: 0 }, ...more,
});
