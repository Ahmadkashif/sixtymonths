import { afterEach, expect, test, vi } from "vitest";
import CasePage from "@/app/app/cases/[id]/page";
import { harold } from "@/product/seed";
import { db } from "@/server/db";
import { words } from "../pdf-text";
import { type Person, signUp } from "./helpers";

const now = vi.hoisted(() => ({ headers: new Headers() }));
vi.mock("next/headers", () => ({ headers: async () => now.headers }));
// No case can be shared in this product, so the test opens one table to see the days of a link.
vi.mock("@/product/shares", () => ({ shareable: ["client_case"] }));

afterEach(() => { vi.useRealTimers(); });
const at = (moment: string) => vi.useFakeTimers({ toFake: ["Date"], now: new Date(moment) });
const as = (p: Person) => { now.headers = new Headers({ "x-forwarded-for": p.address, cookie: [...p.cookies].map(([k, v]) => `${k}=${v}`).join("; ") }); };
const fig = { state: "FL", kind: "divisor", value: 11000, from: "2028-01-01", to: "2028-12-31", source: "A real page" };
const review = { by: "Lee Sample", on: "2030-01-01", note: "", seen: "" };
const start = async (zone: string) => {
  const p = await signUp(); await p.ok("PUT", "/api/workspace/zone", { zone });
  const made = (await p.ok("POST", "/api/cases", { name: "File 9", state: "VA", start: "2027-02", married: true })).case, url = `/api/cases/${made.id}`;
  const put = async (version: number, doc: object, check?: boolean) => (await p.ok("PUT", url, { version, doc, check })).case;
  return { p, url, id: made.id as string, put, c: await put(1, { ...harold(), review: null }) };
};
const sheet = async (p: Person, url: string, more = {}) => words(new Uint8Array(await (await p.post(`${url}/print`, { what: "worksheet", ...more })).arrayBuffer()));

// In the first two the day in UTC is one ahead, and in the last one it is one behind.
test.each([["America/New_York", "2027-01-15T01:00:00Z", "2027-01-14", "January 14, 2027"], ["America/Los_Angeles", "2027-01-15T01:00:00Z", "2027-01-14", "January 14, 2027"], ["Asia/Tokyo", "2027-01-14T20:00:00Z", "2027-01-15", "January 15, 2027"]])("%s: figures, checks, papers and files carry the day there", async (zone, moment, day, said) => {
  at(moment);
  const { p, url, id, put, c } = await start(zone); as(p);
  // A day sent by the browser is not used.
  expect((await p.ok("POST", "/api/figures", { ...fig, today: "2030-01-01" })).figure.added_on).toBe(day);
  expect((await put(2, { ...c.doc, review }, true)).doc.review.on).toBe(day);
  const paper = await sheet(p, url, { today: "2030-01-01" });
  expect(paper).toContain(`Made ${said}.`); expect(paper).toContain(`Checked by Lee Sample on ${said}`); expect(paper).not.toContain("2030");
  expect((await CasePage({ params: Promise.resolve({ id }), searchParams: Promise.resolve({}) } as never)).props.today).toBe(day);
  expect((await p.get("/api/workspace/export")).headers.get("content-disposition")).toContain(day);
});

test("a new zone moves no saved day, and a later change keeps the day of the check", async () => {
  at("2027-01-14T20:00:00Z");
  const { p, url, put, c } = await start("Asia/Tokyo"), checked = await put(2, { ...c.doc, review }, true);
  await p.ok("POST", "/api/figures", fig);
  const saved = () => ["client_case", "own_figure", "case_before"].map((t) => db().prepare(`select * from ${t} where workspace_id = ? order by id`).all(p.ws)), before = saved();
  for (const zone of ["Pacific/Honolulu", "America/New_York"]) { await p.ok("PUT", "/api/workspace/zone", { zone }); expect(saved()).toEqual(before); }
  at("2027-01-18T20:00:00Z");
  const noted = await put(3, { ...checked.doc, notes: "Called the bank", review: { ...checked.doc.review, on: "2030-01-01" } });
  expect(noted.doc).toEqual({ ...checked.doc, notes: "Called the bank" });
  expect(await sheet(p, url)).toContain("Checked by Lee Sample on January 15, 2027");
});

test("times of changes and the days of a link are shown in the workspace's zone", async () => {
  const { p, url, id } = await start("America/Chicago");
  db().prepare("update case_before set created_at = '2027-01-15T01:05:00.000Z' where workspace_id = ?").run(p.ws);
  const when = async () => (await p.ok("GET", `${url}/changes`)).changes[0].when, ask = async () => (await p.ok("POST", "/api/shares", { kind: "client_case", id, do: "make" })).link;
  await ask(); db().prepare("update share set expires_at = '2099-01-15T01:00:00.000Z', opened_at = '2027-01-15T01:00:00.000Z'").run();
  expect(await when()).toMatch(/^January 14, 2027, 7:05\sPM CST$/); expect(await ask()).toMatchObject({ until: "2099-01-14", opened: "2027-01-14" });
  await p.ok("PUT", "/api/workspace/zone", { zone: "Asia/Tokyo" });
  expect(await when()).toMatch(/^January 15, 2027, 10:05\sAM /); expect(await ask()).toMatchObject({ until: "2099-01-15", opened: "2027-01-15" });
});
