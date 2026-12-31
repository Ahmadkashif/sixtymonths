import { expect, test } from "vitest";
import { type AssetKind, compare, type Route, figureAt, figures, kinds, lifeLeft, longDay, monthName, monthOf, places, sources } from "@/engine";
import { answer, checkedStill, gapSays, papersToBring, points, warnings, whole } from "@/product/answer";
import { describe } from "@/product/describe";
import { type Doc, factsOf, readDoc } from "@/product/doc";
import { others } from "@/product/others";
import { print, prints } from "@/product/print";
import { harold, luis, ruth } from "@/product/seed";
import { kindsOf } from "@/product/words";
import { words } from "../pdf-text";

const get = async (what: (typeof prints)[number], d: Doc) => { const o = await print(what, d, [], "2026-12-31", "Sample Law Office"); return typeof o.data === "string" ? o.data : words(o.data); };
const samples = [ruth, harold, luis];

test.each(samples.map((f) => [f().name, f()] as const))("%s: every paper has the case's own facts", async (_, d) => {
  const a = answer(d), t = await get("family", d);
  for (const r of a.routes) if (r.ok) expect(t).toContain(`Medicaid could begin on ${longDay(r.pay)}`); else expect(t).toContain("These figures give no date");
  const w = await get("worksheet", d);
  for (const x of d.assets) expect(w).toContain(x.name);
  for (const f of a.figures) expect(w).toContain(kinds[f.kind].split(" (")[0]);
  for (const s of ["Good until", "Attorney", "not legal advice"]) expect(w).toContain(s);
  const l = await get("papers", d); for (const g of papersToBring(a)) expect(l).toContain(g.head);
  expect((await get("months", d)).split("\r\n")).toHaveLength(123);
});
test("a paper says draft until an attorney has checked it", async () => {
  expect(await get("family", harold())).toContain("Checked by Lee Sample"); expect(await get("family", ruth())).toContain("Draft. No attorney has checked this version");
  expect(checkedStill(answer({ ...harold(), cost: 13000 }))).toBe(false);
});
test("nothing we print or show says that someone will qualify, or what to do", async () => {
  const banned = /\b(will|would|does|do) qualify|\bis eligible|\bare eligible|\bwill be eligible|\bwill get Medicaid|\bwe recommend|\byou should (?!do)|\bguarantee/i;
  for (const f of samples) { for (const p of prints) expect(await get(p, f())).not.toMatch(banned); expect(JSON.stringify(answer(f()))).not.toMatch(banned); }
  expect(JSON.stringify(others)).not.toMatch(banned);
});
test("a spreadsheet can't run a formula", async () => { expect(await get("months", { ...ruth(), name: "=1+1" })).not.toMatch(/(^|,|\n)[=+@]/); });

test("a figure stops being used after its last day", () => {
  for (const f of figures) { const next = monthOf(f.to) + 1, m = `${Math.floor(next / 12)}-${String((next % 12) + 1).padStart(2, "0")}`; if (!figures.some((g) => g !== f && g.state === f.state && g.kind === f.kind && g.from <= `${m}-01` && g.to >= `${m}-01`)) expect(figureAt(f.state, f.kind, m)).toBeNull(); }
  const late = answer({ ...ruth(), start: "2028-01" }); expect(late.blocked.length).toBeGreaterThan(0); expect(late.routes).toEqual([]);
  const july = answer({ ...ruth(), start: "2027-07" }); expect(july.routes[0].ok).toBe(true); expect(july.routes[0].after.pays).toBeNull();
});
test("every figure has a source, a place in it and a day it ends", () => { for (const f of figures) { expect(f.where.length).toBeGreaterThan(3); expect(sources[f.source!].url).toMatch(/^https:/); expect(f.from <= f.to).toBe(true); } });

/** The ordinary case of every choice on offer. */
test.each((["FL", "VA"] as const).flatMap((s) => kindsOf.map(([k]) => [s, k] as [typeof s, AssetKind])))("%s: a %s gets an answer with a reason and a rule", (state, kind) => {
  for (const married of [false, true]) { const d = readDoc({ ...ruth(), state, married, assets: [{ id: "x", kind, name: "Thing", value: 9000, year: 2015, face: 1000 }, { id: "sav", kind: "money", name: "Savings", value: 90000 }] }), c = answer(d).counted[0]; expect(c.why.length).toBeGreaterThan(5); expect(c.counted).toBeGreaterThanOrEqual(0); expect(sources[c.cite!.source]).toBeTruthy(); }
});
test("every Virginia city and county on the list gives a comparison", () => { for (const p of places) expect(answer({ ...harold(), place: p.name }).routes[0].ok).toBe(true); });
test("every age and sex on offer has a life expectancy in both states", () => { for (const s of ["FL", "VA"] as const) for (const x of ["m", "f"] as const) for (let y = 40; y < 120; y++) { expect(lifeLeft(s, x, y)).toBeGreaterThan(0); if (y > 40) expect(lifeLeft(s, x, y)).toBeLessThanOrEqual(lifeLeft(s, x, y - 1) + 0.3); } });
test("every month on offer either works or says which figure is missing", () => { for (const f of samples) for (let m = monthOf("2027-01"); m < monthOf("2029-01"); m++) { const a = compare({ ...factsOf(f()), start: `${Math.floor(m / 12)}-${String((m % 12) + 1).padStart(2, "0")}` }); if (m < monthOf("2028-01")) expect([monthName(m), a.routes.length]).toEqual([monthName(m), 3]); else expect(a.blocked.length).toBeGreaterThan(0); } });
test("the history says what changed in words", () => {
  const a = luis(), b = { ...a, gifts: [{ ...a.gifts[0], got: 5000 }], a: { ...a.a, income: 3400 } };
  expect(describe(a, b)).toEqual(["Applicant's income changed from $3,350 to $3,400", "Truck for a grandson, came back, changed from $0 to $5,000", expect.stringContaining("Removed the gift \"Wedding gift\"")]);
});

/** Money followed one month at a time, apart from the engine: what is missing on the day Medicaid could begin. */
const missing$ = (a: ReturnType<typeof answer>, r: Route) => {
  let need = 0, worst = 0;
  for (let t = a.care; t < r.wait - 1e-9; t++) {
    need += Math.max(0, a.gap) * Math.min(1, r.wait - t);
    const back = r.annuity && t >= r.file ? r.annuity.monthly * Math.min(r.annuity.term, t - r.file + 1) - r.annuity.price - (r.gift ?? 0) : 0;
    worst = Math.max(worst, need - (a.total + back - (r.trust?.amount ?? 0) - (r.id === "spend" ? r.fees : 0)));
  }
  return worst;
};
test("when savings run out before the day, every route says how much is missing", async () => {
  let n = 0; const kinds$ = new Set<string>();
  for (const f of samples) for (const savings of [3000, 30000, 90000, 150000, 260000]) for (const value of [0, 20000, 60000, 140000]) for (const fee of [0, 6000]) {
    const d = { ...f(), assets: [{ ...f().assets.find((x) => x.kind === "money")!, value: savings }], gifts: value ? [{ id: "g", name: "Gift", date: "2025-06-10", value, got: 0, exempt: "" }] : [], fees: { spend: fee, annuity: 0, trust: 0 } }, a = answer(d);
    for (const r of a.routes) if (r.ok) {
      const want = missing$(a, r); if (want >= 1) expect(Math.abs(r.short - want)).toBeLessThan(0.02); else expect(r.short).toBeLessThan(1);
      expect(r.kept).toBeGreaterThanOrEqual(0);
      if (r.short > 0) { n++; kinds$.add(r.id); expect(gapSays(a.start, r)).toContain(`${whole(r.short)} of care is not covered`); expect(points(a, r).find(([k]) => k === "Not covered by savings")![1]).toContain(whole(r.short)); }
    }
  }
  expect(n).toBeGreaterThan(20); expect(kinds$.has("annuity")).toBe(true);
});
test("the family's sheet says what is missing, and every other warning that changes a route", async () => {
  const a = answer(luis()), t = await get("family", luis()), r = a.routes[0];
  expect([r.short, monthName(a.start + r.dry)]).toEqual([10250, "September 2028"]);
  expect(t).toContain("Savings run out in September 2028. They pay $150,000, and $10,250 of care is not covered. Somebody else would have to pay it.");
  expect(t).toContain("special trust for income");
  for (const f of [ruth, harold, luis, () => ({ ...luis(), rate: 50, a: { ...luis().a, income: 2900 } }), () => ({ ...harold(), married: false, gifts: [], assets: [{ ...harold().assets[0], lives: "none" as const, plan: "keep" as const }, { ...harold().assets[3], value: 20000 }] })]) {
    const x = answer(f()), page = await get("family", f()); for (const y of x.routes) if (y.ok) for (const w of warnings(y)) expect(page).toContain(w);
  }
});
test.each([["Some of the state's figures", () => ruth()], ["Medicaid would pay nothing toward the stay", () => ({ ...luis(), rate: 50, a: { ...luis().a, income: 2900 } })], ["the home counts, unless it is up for sale", () => ({ ...harold(), married: false, gifts: [], assets: [{ ...harold().assets[0], lives: "none" as const, plan: "keep" as const }, { ...harold().assets[3], value: 20000 }] })]] as [string, () => Doc][])("a route warns in plain words: %s", (words$, f) => {
  expect(answer(f()).routes.filter((r) => r.ok).flatMap(warnings).join(" ")).toContain(words$);
});
