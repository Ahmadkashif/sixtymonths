import { readFileSync } from "node:fs";
import { afterEach, expect, test, vi } from "vitest";
import { ownFigures } from "@/product/own-figures";
import { db } from "@/server/db";
import { scoped } from "@/server/scoped";
import { signUp } from "./helpers";

const fig = { state: "FL", kind: "divisor", value: 11000, from: "2028-01-01", to: "2028-12-31", source: "A real page" };
const shown = (ws: string) => ownFigures(scoped(ws)).map((f) => f.firm?.on);
afterEach(() => { vi.useRealTimers(); });

test("a firm's own figure keeps the day where the person was, not the day in UTC", async () => {
  for (const [now, today] of [["2027-01-15T01:00:00Z", "2027-01-14"], ["2027-01-14T20:00:00Z", "2027-01-15"]] as const) {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date(now) }); const p = await signUp(); await p.ok("POST", "/api/figures", { ...fig, today }); expect(shown(p.ws)).toEqual([today]);
  }
});
test("a day that is today nowhere on earth is refused", async () => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2027-01-15T01:00:00Z") }); const p = await signUp();
  for (const today of ["2027-01-13", "2027-01-17", "2027-02-30", "soon"]) expect([today, (await p.post("/api/figures", { ...fig, today })).status]).toEqual([today, 400]);
});
test("figures from before this change keep the day that was shown", async () => {
  const p = await signUp(); await p.ok("POST", "/api/figures", fig); const d = db(); d.prepare("update own_figure set created_at = '2026-12-31T02:00:00.000Z' where workspace_id = ?").run(p.ws);
  d.exec("alter table own_figure drop column added_on"); d.exec(readFileSync("migrations/0102_added_on.sql", "utf8")); expect(shown(p.ws)).toEqual(["2026-12-31"]);
});
