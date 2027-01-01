import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import type { Doc } from "@/product/doc";
import { harold } from "@/product/seed";
import { db } from "@/server/db";
import { join, type Person, signUp } from "./helpers";

type Made = { id: string; version: number; doc: Doc; closed: boolean };
const review = { by: "Lee Sample", on: "2026-12-31", note: "", seen: "" };
const team = async () => { const o = await signUp(); return { o, m: await join(o) }; };
const make = async (p: Person): Promise<Made> => { const d = { ...harold(), review: null }, c = (await p.ok("POST", "/api/cases", { name: "New", state: d.state, start: d.start, married: d.married })).case; return (await p.ok("PUT", `/api/cases/${c.id}`, { version: 1, doc: d })).case; };
const save = async (p: Person, c: Made, change: Partial<Doc>): Promise<Made> => (await p.ok("PUT", `/api/cases/${c.id}`, { version: c.version, doc: { ...c.doc, ...change }, check: !!change.review })).case;
const undo = async (p: Person, c: Made): Promise<Made> => (await p.ok("POST", `/api/cases/${c.id}/undo`, { version: c.version })).case;
const close = (p: Person, c: Made, closed = true) => p.ok("PATCH", `/api/cases/${c.id}`, { closed });
const said = async (p: Person, c: Made) => ((await p.ok("GET", `/api/cases/${c.id}/changes`)).changes as { what: string }[]).map(x => x.what);
const kept = (c: Made) => (db().prepare("select doc from case_before where case_id = ?").all(c.id) as { doc: string }[]).map(r => JSON.parse(r.doc) as Doc);
async function refused(m: Person, c: Made) { const r = await m.call("DELETE", `/api/cases/${c.id}`); expect([r.status, (await r.json()).error]).toEqual([403, expect.stringMatching(/^This case was checked by an attorney or closed\. Only an owner can delete it\. Ask person\d+\.$/)]); await m.ok("GET", `/api/cases/${c.id}`); }

test("a member can delete a case that was never checked or closed", async () => {
  const { m } = await team(), c = await make(m); await m.ok("DELETE", `/api/cases/${c.id}`);
});
test("a checked case can only be deleted by an owner, also after the check is taken away or undone", async () => {
  const { o, m } = await team(), c = await save(m, await make(m), { review }); await refused(m, c);
  const back = await undo(m, c); expect(back.doc.review).toBeNull(); await refused(m, back);
  await save(m, await save(m, back, { review }), { review: null }); await refused(m, c); await o.ok("DELETE", `/api/cases/${c.id}`);
});
test("a closed case can only be deleted by an owner, also after it is opened again", async () => {
  const { o, m } = await team(), c = await make(m); await close(m, c); await refused(m, c); await close(m, c, false); await refused(m, c); await o.ok("DELETE", `/api/cases/${c.id}`);
});
test("nothing is undone in a closed case", async () => {
  const { o, m } = await team(), c = await save(m, await make(m), { cost: 12000 }); await close(m, c);
  for (const p of [o, m]) { const r = await p.post(`/api/cases/${c.id}/undo`, { version: c.version }); expect([r.status, (await r.json()).error]).toEqual([409, "This case is closed. Open it again first."]); }
  await close(m, c, false); expect((await undo(m, c)).doc.cost).toBe(harold().cost);
});
test("after a check, Undo still goes back one step at a time and keeps what it replaces", async () => {
  const { m } = await team(), c = await make(m), one = await save(m, c, { cost: 12000 }), checked = await save(m, one, { review });
  const noted = await save(m, checked, { notes: "Called the bank" }), a = await undo(m, noted); expect([a.doc.notes, a.doc.review?.by]).toEqual([c.doc.notes, "Lee Sample"]);
  const b = await undo(m, a); expect([b.doc.review, b.doc.cost]).toEqual([null, 12000]); const d = await undo(m, b); expect(d.doc.cost).toBe(c.doc.cost);
  expect((await said(m, c)).slice(0, 6)).toEqual([expect.stringMatching(/^Undone: Private monthly cost/), expect.stringMatching(/^Undone: Checked by Lee Sample/), expect.stringMatching(/^Undone: /), expect.any(String), expect.stringMatching(/^Checked by Lee Sample/), expect.stringMatching(/^Private monthly cost/)]);
  expect(kept(c).some(x => x.notes === "Called the bank" && x.review?.by === "Lee Sample")).toBe(true);
  const again = await save(m, d, { cost: 13000 }); expect((await undo(m, again)).doc.cost).toBe(c.doc.cost);
});
test("in a case that was never finished, an undone change leaves no trace, as before", async () => {
  const { m } = await team(), c = await make(m), n = (await said(m, c)).length; await undo(m, await save(m, c, { cost: 12000 })); expect(await said(m, c)).toHaveLength(n);
});
test("a version that was checked is kept after 200 more changes, and Undo never jumps to it", async () => {
  const { m } = await team(), checked = await save(m, await make(m), { review }), open = await save(m, checked, { cost: 12000 }); expect(open.doc.review).toBeNull();
  db().prepare("update client_case set version = 300 where id = ?").run(open.id); const late = await save(m, { ...open, version: 300 }, { cost: 12500 });
  expect(kept(open).filter(d => d.review)).toHaveLength(1); const back = await undo(m, late); expect(back.doc.cost).toBe(12000);
  const r = await m.post(`/api/cases/${open.id}/undo`, { version: back.version }); expect([r.status, (await r.json()).error]).toEqual([400, "There is nothing to undo."]);
});
test("cases from before this change get the mark too", async () => {
  const { m } = await team(), closed = await make(m), checked = await save(m, await make(m), { review }), once = await save(m, await save(m, await make(m), { review }), { review: null }), free = await make(m); await close(m, closed);
  const d = db(); for (const t of ["client_case_added", "client_case_finished"]) d.exec(`drop trigger ${t}`); d.exec("alter table client_case drop column finished_at; alter table case_before drop column kept"); d.exec(readFileSync("migrations/0101_finished.sql", "utf8"));
  for (const c of [closed, checked, once]) await refused(m, c); await m.ok("DELETE", `/api/cases/${free.id}`);
});
