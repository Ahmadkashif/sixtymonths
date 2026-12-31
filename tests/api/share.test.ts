import { expect, test } from "vitest";
import { db } from "@/server/db";
import { signUp } from "./helpers";
test("nothing in a case can be put behind a public link", async () => {
  const p = await signUp(), c = (await p.ok("POST", "/api/cases", { name: "Private", state: "FL", start: "2027-02" })).case;
  for (const kind of ["client_case", "case", "file", "own_figure"]) expect((await p.post("/api/shares", { kind, id: c.id, do: "make" })).ok).toBe(false);
  expect(db().prepare("select count(*) n from share").get()).toEqual({ n: 0 });
});
