import { expect, test } from "vitest";
import { answer, checkedStill } from "@/product/answer";
import type { Doc } from "@/product/doc";
import { harold, luis, ruth } from "@/product/seed";
import { join, signUp } from "./helpers";

const make = async (p: Awaited<ReturnType<typeof signUp>>, d: Doc) => { const c = (await p.ok("POST", "/api/cases", { name: "New", state: d.state, start: d.start, married: d.married })).case; return (await p.ok("PUT", `/api/cases/${c.id}`, { version: 1, doc: d })).case as { id: string; version: number; doc: Doc }; };

test("a case saves, says what changed, and goes back one step at a time", async () => {
  const p = await signUp(), c = await make(p, ruth());
  const two = (await p.ok("PUT", `/api/cases/${c.id}`, { version: 2, doc: { ...c.doc, cost: 12000 } })).case;
  expect(two.version).toBe(3);
  expect((await p.ok("GET", `/api/cases/${c.id}/changes`)).changes[0].what).toBe("Private monthly cost changed from $11,200 to $12,000");
  expect((await p.ok("POST", `/api/cases/${c.id}/undo`, { version: 3 })).case.doc.cost).toBe(11200);
});
test("two people can't overwrite each other", async () => {
  const p = await signUp(), other = await join(p), c = await make(p, luis());
  await other.ok("PUT", `/api/cases/${c.id}`, { version: 2, doc: { ...c.doc, premium: 1 } });
  const late = await p.call("PUT", `/api/cases/${c.id}`, { version: 2, doc: { ...c.doc, premium: 2 } });
  expect([late.status, (await late.json()).error]).toEqual([409, expect.stringContaining("Someone else changed this case")]);
});
test("changing a fact takes the attorney's check away, and a note doesn't", async () => {
  const p = await signUp(), c = await make(p, { ...harold(), review: null }), review = { by: "Lee Sample", on: "2026-12-31", note: "", seen: "made up by the browser" };
  const checked = (await p.ok("PUT", `/api/cases/${c.id}`, { version: 2, doc: { ...c.doc, review }, check: true })).case;
  expect(checked.doc.review.seen).toContain("/");
  const noted = (await p.ok("PUT", `/api/cases/${c.id}`, { version: 3, doc: { ...checked.doc, notes: "Called the bank" } })).case;
  expect(noted.doc.review?.by).toBe("Lee Sample");
  expect((await p.ok("PUT", `/api/cases/${c.id}`, { version: 4, doc: { ...noted.doc, cost: 1 } })).case.doc.review).toBeNull();
});
test("a firm's own figure is used in every case, only an owner adds it, and an old check stops standing", async () => {
  const p = await signUp(), m = await join(p), c = await make(p, { ...harold(), review: null }), fig = { state: "VA", kind: "divisorNorth", value: 10000, from: "2027-01-01", to: "2027-12-31", source: "Broadcast 2027-1, page 2" };
  await p.ok("PUT", `/api/cases/${c.id}`, { version: 2, doc: { ...c.doc, review: { by: "Lee Sample", on: "2026-12-31", note: "", seen: "" } }, check: true });
  const sheet = async () => (await import("../pdf-text")).words(new Uint8Array(await (await p.post(`/api/cases/${c.id}/print`, { what: "worksheet" })).arrayBuffer()));
  expect(await sheet()).toContain("Checked by Lee Sample");
  expect((await m.post("/api/figures", fig)).status).toBe(403);
  const made = (await p.ok("POST", "/api/figures", fig)).figure, t = await sheet();
  for (const s of ["The figures have changed since Lee Sample checked", "$10,000", "Broadcast 2027-1, page 2"]) expect(t).toContain(s);
  await p.ok("DELETE", `/api/figures/${made.id}`); expect(await sheet()).toContain("Checked by Lee Sample");
});
test("figures that make no sense are refused", async () => {
  const p = await signUp(), ok = { state: "FL", kind: "divisor", value: 11000, from: "2028-01-01", to: "2028-12-31", source: "A real page" };
  for (const bad of [{ value: 0 }, { value: -5 }, { to: "2027-01-01" }, { from: "2026-01-01" }, { to: "2035-12-31" }, { source: "" }, { kind: "shareMin" }, { from: "2028-02-31" }]) expect([bad, (await p.post("/api/figures", { ...ok, ...bad })).status]).toEqual([bad, 400]);
});
test("facts out of range are refused in plain words", async () => {
  const p = await signUp(), c = await make(p, luis());
  for (const bad of [{ cost: -1 }, { start: "2027-13" }, { a: { ...c.doc.a, age: 12 } }, { state: "TX" }, { gifts: [{ id: "x", name: "G", date: "2026-02-30", value: 1 }] }]) expect([bad, (await p.call("PUT", `/api/cases/${c.id}`, { version: 2, doc: { ...c.doc, ...bad } })).status]).toEqual([bad, 400]);
});
test("nothing is printed before the facts or the state's figures are there", async () => {
  const p = await signUp(), empty = (await p.ok("POST", "/api/cases", { name: "Empty", state: "FL", start: "2027-02" })).case, late = await make(p, { ...ruth(), start: "2028-02" });
  const a = await p.post(`/api/cases/${empty.id}/print`, { what: "family" }), b = await p.post(`/api/cases/${late.id}/print`, { what: "worksheet" });
  expect([a.status, (await a.json()).error]).toEqual([409, expect.stringContaining("Fill in first: what the family owns")]);
  expect([b.status, (await b.json()).error]).toEqual([409, expect.stringContaining("There are no figures for February 2028")]);
  expect((await p.post(`/api/cases/${empty.id}/print`, { what: "papers" })).status).toBe(200);
});
test("a closed case makes room, and opening it again needs room", async () => {
  const p = await signUp(), ids: string[] = []; for (let i = 0; i < 10; i++) ids.push((await p.ok("POST", "/api/cases", { name: `C${i}`, state: "FL", start: "2027-02" })).case.id);
  const more = { name: "One more", state: "VA", start: "2027-02" };
  expect((await p.post("/api/cases", more)).status).toBe(402); await p.ok("PATCH", `/api/cases/${ids[0]}`, { closed: true }); await p.ok("POST", "/api/cases", more);
  expect((await p.call("PATCH", `/api/cases/${ids[0]}`, { closed: false })).status).toBe(402);
});
test("a check stands when the next change comes from a page that has not seen the answer, and only the server says what was seen", async () => {
  const p = await signUp(), c = await make(p, { ...harold(), review: null }), put = async (version: number, doc: object, check?: boolean) => (await p.ok("PUT", `/api/cases/${c.id}`, { version, doc, check })).case as { doc: Doc };
  const mine = { ...c.doc, review: { by: "Lee Sample", on: "2027-01-01", note: "", seen: "" } }, seen = (await put(2, mine, true)).doc.review?.seen;
  expect(seen).toContain("/");
  // The page sends its next changes before the answer to the first one is back, so it knows nothing of what the server noted.
  const noted = (await put(3, { ...mine, notes: "Called the bank", ref: "F-9" })).doc;
  expect([noted.notes, noted.ref, noted.review?.seen, checkedStill(answer(noted))]).toEqual(["Called the bank", "F-9", seen, true]);
  expect((await put(4, { ...noted, notes: "", review: { ...noted.review, seen: "made up by the browser" } })).doc.review?.seen).toBe(seen);
  // A changed fact still takes the check away, whatever the page says was seen.
  expect((await put(5, { ...noted, cost: noted.cost + 100, review: { ...noted.review, seen } })).doc.review).toBeNull();
});
test("a check that a changed fact took away never comes back unless the page asks for a new one", async () => {
  const p = await signUp(), c = await make(p, { ...harold(), review: null }), review = { by: "Lee Sample", on: "2027-01-01", note: "", seen: "" };
  const put = async (version: number, doc: object, check?: boolean) => (await p.ok("PUT", `/api/cases/${c.id}`, { version, doc, check })).case.doc as Doc;
  // A whole check that nobody asked for makes none.
  expect((await put(2, { ...c.doc, notes: "One", review })).review).toBeNull();
  const checked = await put(3, { ...c.doc, notes: "One", review }, true); expect(checked.review?.by).toBe("Lee Sample");
  // A page that has not seen the answer, or an older page, still sends the old check after the fact that took it away.
  const dearer = { ...checked, cost: checked.cost + 100 }; expect((await put(4, dearer)).review).toBeNull();
  for (const [i, more] of [{ notes: "Two" }, { premium: 5 }, { name: "Another name" }, { cost: checked.cost, notes: "Three" }].entries()) expect([more, (await put(5 + i, { ...dearer, ...more })).review]).toEqual([more, null]);
  // While a check stands, a save that doesn't ask can't change who made it or what it says.
  const again = await put(9, { ...dearer, review }, true); expect(checkedStill(answer(again))).toBe(true);
  expect((await put(10, { ...again, notes: "Four", review: { ...again.review, by: "Somebody else", note: "Changed" } })).review).toEqual(again.review);
});
