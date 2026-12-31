import { addCase, listCases } from "@/product/cases";
import { NewCase, readDoc } from "@/product/doc";
import { api } from "@/server/api";
import { assertRoom } from "@/server/plans";

export const GET = api(({ ws }) => ({ cases: listCases(ws.data) }));
export const POST = api(async ({ ws, body }) => {
  const doc = readDoc(await body(NewCase));
  assertRoom(ws.id, "open cases");
  const made = addCase(ws.data, doc);
  ws.record("case.added", made.name);
  return { case: made };
});
