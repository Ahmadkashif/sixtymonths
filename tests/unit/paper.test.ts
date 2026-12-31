/** The five cases of docs/PAPER-CASES.md, worked by hand before the engine was written. */
import { expect, test } from "vitest";
import { compare, monthOf, usd } from "../../src/engine/index.ts";
import { edna, harold, luis, nora, ruth } from "../../bench/families.ts";
const m = (s: string) => monthOf(s);

test("A. Florida, married, no gifts", () => {
  const r = compare(ruth()), [spend, annuity, trust] = r.routes;
  expect([r.total, r.share, r.limit, r.excess, r.gap]).toEqual([361000, 168720, 2000, 190280, 9530]);
  expect([spend.pay, spend.paid, spend.after.allowance, spend.after.pays]).toEqual(["2028-09-01", 190280, 1528, 0]);
  expect([annuity.pay, annuity.paid, annuity.annuity]).toEqual(["2027-03-01", 9530, { price: 180750, term: 60, monthly: 3012.5, life: 7.92 }]);
  expect([annuity.after.allowance, annuity.after.pays]).toEqual([0, 1510]);
  expect(trust.ok).toBe(false); expect(trust.why).toContain("April 2032"); expect(trust.why).toContain("$590,860");
});
test("B. Virginia, married, one gift", () => {
  const r = compare(harold()), [spend, annuity] = r.routes;
  expect([r.total, r.share, r.excess, r.gap, r.divisor]).toEqual([208000, 118000, 88000, 9990, 9703]);
  expect([r.start + spend.met, spend.penalty.months, spend.penalty.days, spend.pay]).toEqual([m("2027-11"), 3, 2, "2028-02-03"]);
  expect(spend.paid).toBe(120568.97);
  expect([r.start + annuity.file, annuity.annuity!.price, annuity.annuity!.monthly, annuity.annuity!.life, annuity.pay]).toEqual([m("2027-04"), 68020, 1133.67, 11.6, "2027-07-03"]);
  expect([spend.after.allowance, spend.after.pays]).toEqual([1641.5, 728.5]);
  expect([annuity.after.allowance, annuity.after.pays]).toEqual([507.83, 1862.17]);
});
test("C. Virginia, single, a home, income over the limit", () => {
  const kept = compare(edna()), sold = compare(edna("sold")), [spend, both] = sold.routes;
  expect(kept.routes.map((x) => x.ok)).toEqual([false, false, false]); expect(kept.routes[0].why).toContain("June 2027");
  expect(kept.notes.some((n) => n.text.includes(usd(2914.42)) && n.text.includes(usd(7378)))).toBe(true);
  expect([sold.total, sold.excess, sold.gap]).toEqual([304000, 302000, 6140]);
  expect([spend.pay, spend.paid]).toEqual(["2031-04-01", 307000]);
  expect([both.annuity!.price, both.annuity!.term, both.gift, both.penalty.months, both.penalty.days, both.pay]).toEqual([135080, 22, 154640, 21, 3, "2029-01-04"]);
  expect(spend.after.pays).toBe(3120);
});
test("D. Florida, single, two gifts, income over the limit", () => {
  const r = compare(luis()), [spend, both] = r.routes;
  expect(r.income.trust).toBe(true); expect([r.total, r.excess, r.gap]).toEqual([150000, 148000, 7750]);
  expect([spend.penalty.value, spend.penalty.months, spend.penalty.days, spend.pay, spend.paid, spend.short]).toEqual([18000, 1, 21, "2028-10-22", 160250, 10250]);
  expect([r.start + both.file, both.annuity!.price, both.annuity!.term, both.gift, both.penalty.months, both.penalty.days, both.pay]).toEqual([m("2027-04"), 69750, 9, 62750, 7, 15, "2027-11-16"]);
  expect(spend.after.pays).toBe(2990);
});
test("E. Virginia, single, care four years away", () => {
  const r = compare(nora()), [spend, , trust] = r.routes;
  expect([r.start + trust.file, trust.trust!.heldBack, trust.trust!.amount, trust.trust!.early.months]).toEqual([m("2032-04"), 100800, 317200, 43]);
  expect([trust.pay, spend.pay]).toEqual(["2032-04-01", "2036-01-01"]);
});
