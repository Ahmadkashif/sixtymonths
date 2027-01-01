import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { ownFigures } from "@/product/own-figures";
import { db } from "@/server/db";
import { scoped } from "@/server/scoped";
import { signUp } from "./helpers";

const fig = { state: "FL", kind: "divisor", value: 11000, from: "2028-01-01", to: "2028-12-31", source: "A real page" };
const shown = (ws: string) => ownFigures(scoped(ws)).map((f) => f.firm?.on);

// tests/api/today.test.ts checks the day that a new figure gets.
test("figures from before this change keep the day that was shown", async () => {
  const p = await signUp(); await p.ok("POST", "/api/figures", fig); const d = db(); d.prepare("update own_figure set created_at = '2026-12-31T02:00:00.000Z' where workspace_id = ?").run(p.ws);
  d.exec("alter table own_figure drop column added_on"); d.exec(readFileSync("migrations/0102_added_on.sql", "utf8")); expect(shown(p.ws)).toEqual(["2026-12-31"]);
});
